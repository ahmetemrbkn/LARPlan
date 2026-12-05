const { contextBridge, ipcRenderer } = require('electron');

// Main'den dinlenmesine izin verdiğimiz mesajlar
const izinliKanallar = ['panel-ac-kapa', 'panel-ac', 'panel-kapat', 'yedek-iste', 'yedek-yukle'];

contextBridge.exposeInMainWorld('panel', {
  // Ekran → main
  degistir: (acik) => ipcRenderer.send('panel-degistir', acik),
  genislik: (genis) => ipcRenderer.send('panel-genis', genis),
  okSurukleBasla: () => ipcRenderer.send('ok-surukle-basla'),
  okSurukle: (fark) => ipcRenderer.send('ok-surukle', fark),
  okSurukleBitti: () => ipcRenderer.send('ok-surukle-bitti'),
  yedekGonder: (veriler) => ipcRenderer.send('yedek-verisi', veriler),
    kapat: () => ipcRenderer.send('uygulamayi-kapat'),

  // Main → ekran
  dinle: (kanal, fonksiyon) => {
    if (izinliKanallar.includes(kanal)) {
      ipcRenderer.on(kanal, (olay, veri) => fonksiyon(veri));
    }
  },
});
