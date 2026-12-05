// Ana dosya: paneli açıp kapatır, sekmeleri, rozeti ve yedeklemeyi yönetir.
// Bölümlerin kodları kendi dosyalarında (dersler.js, sinavlar.js ...).

// ================= AÇ / KAPA =================
const ok = document.getElementById('ok');
const takvimPanel = document.getElementById('panel');

let acik = false;

function paneliAcKapat() {
  acik = !acik;

  window.panel.degistir(acik);
  takvimPanel.style.display = acik ? 'flex' : 'none';

  if (acik) {
    // Tarihe bağlı yazılar ("3 gün kaldı", şu anki saat çizgisi) güncel olsun
    sinavlariCiz();
    odevleriCiz();
    if (haftaModu) haftalikCiz();
  }
}

function paneliAc() {
  if (!acik) paneliAcKapat();
}

function paneliKapat() {
  if (acik) paneliAcKapat();
}

// Main'den gelen mesajlar (tepsi ikonu, kısayol tuşu, dışarı tıklama)
window.panel.dinle('panel-ac-kapa', paneliAcKapat);
window.panel.dinle('panel-ac', paneliAc);
window.panel.dinle('panel-kapat', paneliKapat);

// Esc tuşu paneli kapatsın
document.addEventListener('keydown', (olay) => {
  if (olay.key === 'Escape') paneliKapat();
});

// ================= BUTONU SÜRÜKLEME =================
let surukleniyor = false;
let suruklendi = false; // gerçekten sürüklendi mi, yoksa sadece tıklandı mı?
let baslangicY = 0;

ok.addEventListener('pointerdown', (olay) => {
  if (acik) return; // panel açıkken sürükleme yok

  surukleniyor = true;
  suruklendi = false;
  baslangicY = olay.screenY;
  ok.setPointerCapture(olay.pointerId); // fare butondan kaçsa bile takip et
  window.panel.okSurukleBasla();
});

ok.addEventListener('pointermove', (olay) => {
  if (!surukleniyor) return;

  const fark = olay.screenY - baslangicY;

  // 4 pikselden az oynadıysa titreme sayılır, sürükleme değil
  if (Math.abs(fark) > 4) suruklendi = true;

  if (suruklendi) window.panel.okSurukle(fark);
});

ok.addEventListener('pointerup', () => {
  if (!surukleniyor) return;

  surukleniyor = false;
  if (suruklendi) window.panel.okSurukleBitti();
});

ok.addEventListener('click', () => {
  // Sürükleme bitince bırakmak "tıklama" sayılmasın
  if (suruklendi) {
    suruklendi = false;
    return;
  }
  paneliAcKapat();
});

// ================= SEKMELER =================
const sekmeler = document.querySelectorAll('.sekme');
const bolumler = document.querySelectorAll('.bolum');
let aktifBolum = 'ders-bolumu';

sekmeler.forEach((sekme) => {
  sekme.addEventListener('click', () => {
    aktifBolum = sekme.dataset.bolum;

    sekmeler.forEach((s) => s.classList.toggle('secili', s === sekme));
    bolumler.forEach((bolum) => {
      bolum.hidden = bolum.id !== aktifBolum;
    });

    panelGenisliginiGuncelle();
  });
});

// Haftalık tablo açıkken panel genişlesin, diğer sekmelerde normale dönsün
function panelGenisliginiGuncelle() {
  window.panel.genislik(haftaModu && aktifBolum === 'ders-bolumu');
}

// ================= ROZET =================
// Kenardaki butonun köşesindeki kırmızı sayı:
// 3 gün içinde teslimi olan (ya da gecikmiş) ödevler + 3 gün içindeki sınavlar
const rozet = document.getElementById('rozet');

function rozetGuncelle() {
  const acilOdev = odevler.filter((odev) => !odev.tamamlandi && kalanGun(odev.tarih) <= 3).length;
  const yakinSinav = sinavlar.filter((sinav) => {
    const kalan = kalanGun(sinav.tarih);
    return kalan >= 0 && kalan <= 3;
  }).length;

  const toplam = acilOdev + yakinSinav;

  rozet.hidden = toplam === 0;
  rozet.textContent = toplam > 9 ? '9+' : toplam;
  ok.title = toplam === 0
    ? 'LARPlan'
    : `LARPlan · ${acilOdev} acil ödev, ${yakinSinav} yaklaşan sınav`;
}

document.addEventListener('veri-degisti', rozetGuncelle); // veri değişince
setInterval(rozetGuncelle, 10 * 60 * 1000);                // gün değişebilir diye 10 dakikada bir

// ================= YEDEKLE / GERİ YÜKLE =================
// Main "yedek istiyorum" deyince bütün verileri toplayıp gönder
window.panel.dinle('yedek-iste', () => {
  const veriler = {};

  VERI_ANAHTARLARI.forEach((anahtar) => {
    const kayit = localStorage.getItem(anahtar);
    if (kayit) veriler[anahtar] = JSON.parse(kayit);
  });

  window.panel.yedekGonder(veriler);
});

// Main yedek dosyasını okuyup gönderince verileri değiştir ve sayfayı yenile
window.panel.dinle('yedek-yukle', (veriler) => {
  VERI_ANAHTARLARI.forEach((anahtar) => {
    if (anahtar in veriler) {
      localStorage.setItem(anahtar, JSON.stringify(veriler[anahtar]));
    } else {
      localStorage.removeItem(anahtar);
    }
  });

  location.reload();
});
// ================= KAPAT =================
document.getElementById('kapat-buton').addEventListener('click', () => {
  window.panel.kapat();
});

// ================= BAŞLAT =================
window.panel.degistir(false); // sayfa yenilendiyse pencere de kapalı hâle dönsün
window.panel.genislik(false);

gunleriCiz();
dersleriCiz();
sinavlariCiz();
odevleriCiz();
notDersleriniCiz();
pomodoroyuYaz();
rozetGuncelle();
