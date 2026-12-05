const {
  app, BrowserWindow, screen, ipcMain, Tray, Menu, nativeImage, dialog, globalShortcut,
} = require('electron');
const path = require('path');
const fs = require('fs');

const UYGULAMA_ADI = 'LARPlan';
const KISAYOL = 'CommandOrControl+Shift+D';
const OK_GENISLIK = 46;
const OK_YUKSEKLIK = 56;
const PANEL_GENISLIK = 420;
const GENIS_PANEL_GENISLIK = 900; // haftalık tablo açıkken

// Verilerin (dersler, sınavlar, ödevler) saklandığı klasörü sabitliyoruz.
// Böylece uygulamanın adı değişse bile verilerin kaybolmaz.
app.setPath('userData', path.join(app.getPath('appData'), 'ders-takvimi'));

let pencere;
let tepsi; // global tutuyoruz, yoksa JavaScript onu "çöp" sanıp silebilir ve ikon kaybolur
let panelAcik = false;
let genisMod = false;
let diyalogAcik = false; // kaydet/aç pencereleri açıkken panel kapanmasın
let sonOtomatikKapanma = 0;

// ================= TEK KOPYA =================
if (!app.requestSingleInstanceLock()) {
  app.exit(0);
}

app.on('second-instance', () => {
  pencere.webContents.send('panel-ac');
});

// ================= AYARLAR (dosyaya kaydedilir) =================
const AYAR_DOSYASI = path.join(app.getPath('userData'), 'ayarlar.json');

const varsayilanAyarlar = {
  okKonumu: null,              // null = ekranın ortası
  disariTiklayincaKapan: true,
};

function ayarlariYukle() {
  try {
    const dosya = fs.readFileSync(AYAR_DOSYASI, 'utf8');
    return { ...varsayilanAyarlar, ...JSON.parse(dosya) };
  } catch {
    return { ...varsayilanAyarlar }; // dosya yoksa (ilk açılış) varsayılanlar
  }
}

function ayarlariKaydet() {
  fs.writeFileSync(AYAR_DOSYASI, JSON.stringify(ayarlar, null, 2));
}

const ayarlar = ayarlariYukle();

// ================= PENCERE =================
function ekranAlani() {
  return screen.getPrimaryDisplay().workArea;
}

// Butonun ekranın üstünden kaç piksel aşağıda duracağı
function okunYeri() {
  const ekran = ekranAlani();
  const ortasi = Math.round((ekran.height - OK_YUKSEKLIK) / 2);
  const y = ayarlar.okKonumu ?? ortasi;
  return Math.max(0, Math.min(y, ekran.height - OK_YUKSEKLIK)); // ekrandan taşmasın
}

function boyutAyarla(acik) {
  panelAcik = acik;
  const ekran = ekranAlani();

  if (acik) {
    const genislik = Math.min(genisMod ? GENIS_PANEL_GENISLIK : PANEL_GENISLIK, ekran.width);

    pencere.setBounds({
      x: ekran.x + ekran.width - genislik,
      y: ekran.y,
      width: genislik,
      height: ekran.height,
    });
    pencere.focus();
  } else {
    pencere.setBounds({
      x: ekran.x + ekran.width - OK_GENISLIK,
      y: ekran.y + okunYeri(),
      width: OK_GENISLIK,
      height: OK_YUKSEKLIK,
    });
  }
}

function pencereOlustur() {
  pencere = new BrowserWindow({
    title: UYGULAMA_ADI,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    icon: path.join(__dirname, 'ikon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Pencereyi kenarından tutup büyütmeyi engelle (kod ile boyut değiştirmek yine çalışır)
  pencere.on('will-resize', (olay) => olay.preventDefault());

  boyutAyarla(false);
  pencere.loadFile('index.html');
  // pencere.webContents.openDevTools({ mode: 'detach' });

  // Panel açıkken başka bir yere tıklanırsa kapat
  pencere.on('blur', () => {
    if (!panelAcik || !ayarlar.disariTiklayincaKapan || diyalogAcik) return;

    // Kısa bir süre bekle: odak hemen geri geldiyse (ör. tarih seçici açıldıysa) kapatma
    setTimeout(() => {
      if (panelAcik && !diyalogAcik && !pencere.isFocused()) {
        sonOtomatikKapanma = Date.now();
        pencere.webContents.send('panel-kapat');
      }
    }, 150);
  });
}

ipcMain.on('panel-degistir', (event, acik) => {
  boyutAyarla(acik);
});

ipcMain.on('panel-genis', (event, genis) => {
  genisMod = genis;
  if (panelAcik) boyutAyarla(true);
});
ipcMain.on('uygulamayi-kapat', () => {
  app.quit();
});

// ================= BUTONU SÜRÜKLEME =================
let suruklemeBaslangici = 0;

ipcMain.on('ok-surukle-basla', () => {
  suruklemeBaslangici = okunYeri();
});

ipcMain.on('ok-surukle', (event, fark) => {
  ayarlar.okKonumu = suruklemeBaslangici + fark;
  boyutAyarla(false);
});

ipcMain.on('ok-surukle-bitti', () => {
  ayarlar.okKonumu = okunYeri(); // ekran dışına taşmış değeri düzelt
  ayarlariKaydet();
});

// ================= YEDEKLE / GERİ YÜKLE =================
function bugununTarihi() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// 1) Tepsi menüsünden "Yedekle" → ekrandan verileri iste
function yedekAl() {
  pencere.webContents.send('yedek-iste');
}

// 2) Ekran verileri gönderince kaydetme penceresini aç
ipcMain.on('yedek-verisi', async (event, veriler) => {
  diyalogAcik = true;

  try {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Yedeği kaydet',
      defaultPath: path.join(app.getPath('documents'), `LARPlan-yedek-${bugununTarihi()}.json`),
      filters: [{ name: 'LARPlan yedeği', extensions: ['json'] }],
    });

    if (canceled || !filePath) return;

    const yedek = {
      uygulama: UYGULAMA_ADI,
      surum: 1,
      tarih: new Date().toISOString(),
      veriler,
    };

    fs.writeFileSync(filePath, JSON.stringify(yedek, null, 2));

    await dialog.showMessageBox({
      type: 'info',
      title: UYGULAMA_ADI,
      message: 'Yedek kaydedildi ✅',
      detail: filePath,
    });
  } catch (hata) {
    dialog.showErrorBox('Yedek kaydedilemedi', hata.message);
  } finally {
    diyalogAcik = false;
  }
});

async function yedektenYukle() {
  diyalogAcik = true;

  try {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: 'Yedek dosyasını seç',
      properties: ['openFile'],
      filters: [{ name: 'LARPlan yedeği', extensions: ['json'] }],
    });

    if (canceled || filePaths.length === 0) return;

    let yedek;
    try {
      yedek = JSON.parse(fs.readFileSync(filePaths[0], 'utf8'));
    } catch {
      throw new Error('Dosya okunamadı. Bozuk ya da JSON değil.');
    }

    if (yedek.uygulama !== UYGULAMA_ADI || typeof yedek.veriler !== 'object') {
      throw new Error('Bu dosya bir LARPlan yedeği değil.');
    }

    const { response } = await dialog.showMessageBox({
      type: 'warning',
      title: UYGULAMA_ADI,
      message: 'Yedek yüklensin mi?',
      detail: 'Şu anki derslerin, sınavların, ödevlerin ve notların silinip yedektekiler yüklenecek.',
      buttons: ['Vazgeç', 'Yükle'],
      defaultId: 1,
      cancelId: 0,
    });

    if (response === 1) {
      pencere.webContents.send('yedek-yukle', yedek.veriler);
    }
  } catch (hata) {
    dialog.showErrorBox('Yedek yüklenemedi', hata.message);
  } finally {
    diyalogAcik = false;
  }
}

// ================= OTOMATİK BAŞLATMA =================
// npm start ile çalışırken Windows'a proje klasörünü de söylememiz gerekiyor.
// .exe olunca buna gerek kalmıyor.
function baslangicAyarlari() {
  return app.isPackaged ? {} : { path: process.execPath, args: [__dirname] };
}

function otomatikBaslatmaAcikMi() {
  return app.getLoginItemSettings(baslangicAyarlari()).openAtLogin;
}

function otomatikBaslatmaAyarla(acik) {
  app.setLoginItemSettings({ ...baslangicAyarlari(), openAtLogin: acik });
}

// ================= KISAYOL TUŞU =================
function kisayolKaydet() {
  const basarili = globalShortcut.register(KISAYOL, () => {
    pencere.webContents.send('panel-ac-kapa');
  });

  if (!basarili) {
    console.log(`${KISAYOL} başka bir program tarafından kullanılıyor.`);
  }
}

app.on('will-quit', () => globalShortcut.unregisterAll());

// ================= TEPSİ İKONU =================
function tepsiOlustur() {
  const ikon = nativeImage
    .createFromPath(path.join(__dirname, 'ikon.png'))
    .resize({ width: 16, height: 16 });

  tepsi = new Tray(ikon);
  tepsi.setToolTip(`${UYGULAMA_ADI} (Ctrl + Shift + D)`);

  const menu = Menu.buildFromTemplate([
    { label: UYGULAMA_ADI, enabled: false },
    { type: 'separator' },
    {
      label: 'Paneli Göster',
      accelerator: KISAYOL,
      click: () => pencere.webContents.send('panel-ac'),
    },
    {
      label: 'Butonun yerini sıfırla',
      click: () => {
        ayarlar.okKonumu = null;
        ayarlariKaydet();
        if (!panelAcik) boyutAyarla(false);
      },
    },
    { type: 'separator' },
    { label: 'Yedekle...', click: yedekAl },
    { label: 'Yedekten geri yükle...', click: yedektenYukle },
    { type: 'separator' },
    {
      label: 'Dışarı tıklayınca kapan',
      type: 'checkbox',
      checked: ayarlar.disariTiklayincaKapan,
      click: (oge) => {
        ayarlar.disariTiklayincaKapan = oge.checked;
        ayarlariKaydet();
      },
    },
    {
      label: 'Bilgisayar açılınca başlat',
      type: 'checkbox',
      checked: otomatikBaslatmaAcikMi(),
      click: (oge) => otomatikBaslatmaAyarla(oge.checked),
    },
    { type: 'separator' },
    {
      label: 'Çıkış',
      click: () => app.quit(),
    },
  ]);

  tepsi.setContextMenu(menu);

  tepsi.on('click', () => {
    // İkona tıklamak paneli zaten "dışarı tıklama" ile kapattıysa tekrar açma
    if (Date.now() - sonOtomatikKapanma < 400) return;
    pencere.webContents.send('panel-ac-kapa');
  });
}

// ================= BAŞLAT =================
app.whenReady().then(() => {
  pencereOlustur();
  tepsiOlustur();
  kisayolKaydet();
});

app.on('window-all-closed', () => {
  app.quit();
});
