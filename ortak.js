// Bütün bölümlerin ortak kullandığı yardımcılar

// ================= KAYIT =================

// Yedeklenecek bütün veriler (localStorage anahtarları)
const VERI_ANAHTARLARI = ['dersler', 'devamsizliklar', 'sinavlar', 'odevler', 'notDersleri'];

function veriYukle(anahtar, varsayilan) {
  return JSON.parse(localStorage.getItem(anahtar)) || varsayilan;
}

function veriKaydet(anahtar, veri) {
  localStorage.setItem(anahtar, JSON.stringify(veri));

  // "Veri değişti" duyurusu: rozet ve haftalık görünüm bunu dinleyip kendini günceller
  document.dispatchEvent(new CustomEvent('veri-degisti'));
}

// ================= ARAYÜZ PARÇALARI =================

// Kısayol: elemanOlustur('div', 'kart-baslik', 'Matematik')
function elemanOlustur(etiket, sinif, metin) {
  const eleman = document.createElement(etiket);
  if (sinif) eleman.className = sinif;
  if (metin !== undefined) eleman.textContent = metin;
  return eleman;
}

function bosMesajGoster(kutu, metin) {
  kutu.appendChild(elemanOlustur('p', 'bos', metin));
}

function silButonuOlustur(silinince) {
  const kutu = elemanOlustur('div', 'sil-kutusu');
  const silButon = elemanOlustur('button', 'sil-buton', '✕');
  const vazgecButon = elemanOlustur('button', 'vazgec-buton', 'Vazgeç');
  silButon.title = 'Sil';

  let zamanlayici;

  function onayiKapat() {
    clearTimeout(zamanlayici);
    kutu.classList.remove('onay');
    silButon.textContent = '✕';
  }

  silButon.addEventListener('click', () => {
    if (kutu.classList.contains('onay')) {
      silinince();
    } else {
      kutu.classList.add('onay');
      silButon.textContent = 'Sil?';
      zamanlayici = setTimeout(onayiKapat, 5000);
    }
  });

  vazgecButon.addEventListener('click', onayiKapat);

  // Sil kutusuna tıklamak kartın "düzenle" tıklamasını tetiklemesin
  kutu.addEventListener('click', (olay) => olay.stopPropagation());

  kutu.append(silButon, vazgecButon);
  return kutu;
}

function hataGoster(kutu) {
  kutu.classList.add('hatali');
  setTimeout(() => kutu.classList.remove('hatali'), 1500);
}

// Ders adı kutularına (ödev, not) derslerinden öneri doldurur
function dersOnerileriniDoldur(datalist) {
  datalist.innerHTML = '';
  const dersAdlari = new Set(dersler.map((ders) => ders.ad)); // Set: tekrarları atar

  dersAdlari.forEach((ad) => {
    const secenek = document.createElement('option');
    secenek.value = ad;
    datalist.appendChild(secenek);
  });
}

// ================= RENK SEÇİCİ =================
const RENKLER = ['#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899', '#ef4444'];

function renkSeciciOlustur(kutu) {
  let secili = RENKLER[0];

  const noktalar = RENKLER.map((renk) => {
    const nokta = elemanOlustur('button', 'renk-nokta');
    nokta.type = 'button'; // yoksa tıklayınca formu gönderir!
    nokta.style.background = renk;
    nokta.addEventListener('click', () => ayarla(renk));
    kutu.appendChild(nokta);
    return nokta;
  });

  function ayarla(renk) {
    secili = renk;
    noktalar.forEach((nokta, sira) => {
      nokta.classList.toggle('secili', RENKLER[sira] === renk);
    });
  }

  ayarla(secili);

  return {
    deger: () => secili,
    ayarla,
  };
}

// ================= TARİH =================

// Bugünün tarihini "2026-12-05" formatında verir
function bugununTarihi() {
  const d = new Date();
  const ay = String(d.getMonth() + 1).padStart(2, '0');
  const gun = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${ay}-${gun}`;
}

function kalanGun(tarih) {
  const hedefGun = new Date(tarih + 'T00:00');
  const bugun = new Date(bugununTarihi() + 'T00:00');
  return Math.round((hedefGun - bugun) / (1000 * 60 * 60 * 24));
}

// "2026-12-20" → "20 Aralık Pazar"
function tarihYaz(tarih) {
  return new Date(tarih + 'T00:00').toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });
}

// "5 gün kaldı", "Yarın", "Bugün! 🔥" gibi etiket
function kalanEtiketiOlustur(kalan, gectiMetni) {
  const etiket = elemanOlustur('span', 'kalan');

  if (kalan < 0) {
    etiket.textContent = gectiMetni;
  } else if (kalan === 0) {
    etiket.textContent = 'Bugün! 🔥';
  } else if (kalan === 1) {
    etiket.textContent = 'Yarın';
  } else {
    etiket.textContent = `${kalan} gün kaldı`;
  }

  if (kalan >= 0 && kalan <= 3) {
    etiket.classList.add('yakin');
  }

  return etiket;
}

// "09:30" → 570 (gece yarısından beri geçen dakika)
function dakikaya(saat) {
  const [s, d] = saat.split(':').map(Number);
  return s * 60 + d;
}
