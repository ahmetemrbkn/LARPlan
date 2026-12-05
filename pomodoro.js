// ================= POMODORO =================
// 25 dk çalış → 5 dk mola. Her 4 pomodoroda bir 15 dk uzun mola.

const SURELER = {
  calisma: 25, // dakika
  kisa: 5,
  uzun: 15,
};
const UZUN_MOLA_ARALIGI = 4;

const MOD_YAZILARI = {
  calisma: '🍅 Çalışma',
  kisa: '☕ Kısa mola',
  uzun: '🌴 Uzun mola',
};

let pomodoroModu = 'calisma';
let kalanSaniye = SURELER.calisma * 60;
let bitisZamani = null; // sayaç çalışıyorsa bitiş anı, duruyorsa null
let pomodoroZamanlayici = null;

// Bugün kaç pomodoro bitti (gün değişince sıfırlanır)
let pomodoroSayaci = veriYukle('pomodoro', { tarih: bugununTarihi(), sayi: 0 });

const pomodoroKutu = document.getElementById('pomodoro');
const pomodoroSure = document.getElementById('pomodoro-sure');
const pomodoroModButon = document.getElementById('pomodoro-mod');
const pomodoroSayacYazi = document.getElementById('pomodoro-sayac');
const pomodoroBaslat = document.getElementById('pomodoro-baslat');
const pomodoroDolgu = document.getElementById('pomodoro-dolgu');

function bugununSayisi() {
  if (pomodoroSayaci.tarih !== bugununTarihi()) {
    pomodoroSayaci = { tarih: bugununTarihi(), sayi: 0 };
  }
  return pomodoroSayaci.sayi;
}

function pomodoroyuYaz() {
  const dakika = String(Math.floor(kalanSaniye / 60)).padStart(2, '0');
  const saniye = String(kalanSaniye % 60).padStart(2, '0');
  const toplam = SURELER[pomodoroModu] * 60;
  const yuzde = (1 - kalanSaniye / toplam) * 100;

  pomodoroSure.textContent = `${dakika}:${saniye}`;
  pomodoroModButon.textContent = MOD_YAZILARI[pomodoroModu];
  pomodoroSayacYazi.textContent = `Bugün: ${bugununSayisi()} pomodoro`;
  pomodoroBaslat.textContent = bitisZamani ? '⏸' : '▶';
  pomodoroDolgu.style.width = `${yuzde}%`;
  pomodoroKutu.classList.toggle('mola', pomodoroModu !== 'calisma');

  // Kenardaki butonun altında da ince bir ilerleme çubuğu göster
  const basladi = bitisZamani || kalanSaniye < toplam;
  ok.style.setProperty('--pomodoro-yuzde', basladi ? `${yuzde}%` : '0%');
}

function moduAyarla(mod) {
  pomodoroModu = mod;
  kalanSaniye = SURELER[mod] * 60;
}

function pomodoroTik() {
  kalanSaniye = Math.max(0, Math.round((bitisZamani - Date.now()) / 1000));

  if (kalanSaniye === 0) {
    sureDoldu();
  }

  pomodoroyuYaz();
}

function baslatDuraklat() {
  if (bitisZamani) {
    // Duraklat
    clearInterval(pomodoroZamanlayici);
    bitisZamani = null;
  } else {
    // Başlat: bitiş anını hesapla, her 250 ms'de kalan süreye bak
    bitisZamani = Date.now() + kalanSaniye * 1000;
    pomodoroZamanlayici = setInterval(pomodoroTik, 250);
  }

  pomodoroyuYaz();
}

function sureDoldu() {
  clearInterval(pomodoroZamanlayici);
  bitisZamani = null;
  sesCal();

  if (pomodoroModu === 'calisma') {
    pomodoroSayaci = { tarih: bugununTarihi(), sayi: bugununSayisi() + 1 };
    localStorage.setItem('pomodoro', JSON.stringify(pomodoroSayaci));

    moduAyarla(pomodoroSayaci.sayi % UZUN_MOLA_ARALIGI === 0 ? 'uzun' : 'kisa');
  } else {
    moduAyarla('calisma');
  }

  // Haber ver: paneli aç ve pomodoro kutusunu yanıp söndür
  paneliAc(); // renderer.js'te
  pomodoroKutu.classList.add('bitti');
  setTimeout(() => pomodoroKutu.classList.remove('bitti'), 3000);
}

function pomodoroSifirla() {
  clearInterval(pomodoroZamanlayici);
  bitisZamani = null;
  moduAyarla('calisma');
  pomodoroyuYaz();
}

// Sayaç dururken moda tıklayınca sıradaki moda geç
pomodoroModButon.addEventListener('click', () => {
  if (bitisZamani) return;
  const sira = ['calisma', 'kisa', 'uzun'];
  moduAyarla(sira[(sira.indexOf(pomodoroModu) + 1) % sira.length]);
  pomodoroyuYaz();
});

pomodoroBaslat.addEventListener('click', baslatDuraklat);
document.getElementById('pomodoro-sifirla').addEventListener('click', pomodoroSifirla);

// Süre bitince 3 kısa "bip" sesi (ses dosyası gerekmeden, kodla üretiliyor)
function sesCal() {
  try {
    const ses = new AudioContext();

    [0, 0.3, 0.6].forEach((gecikme) => {
      const osilator = ses.createOscillator();
      const kazanc = ses.createGain();
      const an = ses.currentTime + gecikme;

      osilator.frequency.value = 880; // "La" notası
      osilator.connect(kazanc);
      kazanc.connect(ses.destination);

      kazanc.gain.setValueAtTime(0.25, an);
      kazanc.gain.exponentialRampToValueAtTime(0.001, an + 0.25);

      osilator.start(an);
      osilator.stop(an + 0.25);
    });
  } catch {
    // ses çalınamazsa sorun değil
  }
}
