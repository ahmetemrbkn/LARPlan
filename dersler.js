// ================= DERSLER =================
const GUN_KISA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const GUN_UZUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const VARSAYILAN_RENK = '#f97316';

const dersler = veriYukle('dersler', []);

// Devamsızlıklar ders ADINA göre tutulur. Haftada 2 kere Fizik varsa ikisi aynı sayacı kullanır.
// Örnek: { "Fizik": { sayi: 2, sinir: 4 } }
const devamsizliklar = veriYukle('devamsizliklar', {});

let seciliGun = (new Date().getDay() + 6) % 7; // Pazartesi = 0
let duzenlenenDers = null; // null ise yeni ders ekleniyor

const gunlerDiv = document.getElementById('gunler');
const derslerDiv = document.getElementById('dersler');

// ---------- Devamsızlık ----------
function devamsizlikBilgisi(ad) {
  return devamsizliklar[ad] || { sayi: 0, sinir: null };
}

function devamsizlikKaydet(ad, bilgi) {
  devamsizliklar[ad] = bilgi;
  veriKaydet('devamsizliklar', devamsizliklar);
}

function devamsizlikDegistir(ad, fark) {
  const bilgi = devamsizlikBilgisi(ad);
  devamsizlikKaydet(ad, { ...bilgi, sayi: Math.max(0, bilgi.sayi + fark) });
  dersleriCiz();
}

function devamsizlikSatiriOlustur(ders) {
  const bilgi = devamsizlikBilgisi(ders.ad);
  const satir = elemanOlustur('div', 'devamsizlik');

  let metin = `Devamsızlık: ${bilgi.sayi}`;

  if (bilgi.sinir) {
    metin += ` / ${bilgi.sinir}`;

    if (bilgi.sayi > bilgi.sinir) {
      satir.classList.add('asildi');
      metin += ' · Sınırı aştın! ⚠️';
    } else if (bilgi.sayi === bilgi.sinir) {
      satir.classList.add('asildi');
      metin += ' · Hakkın bitti!';
    } else if (bilgi.sayi === bilgi.sinir - 1) {
      satir.classList.add('sinirda');
      metin += ' · Son hakkın';
    }
  }

  const eksi = elemanOlustur('button', 'devamsizlik-buton', '−');
  const arti = elemanOlustur('button', 'devamsizlik-buton', '+');
  eksi.title = 'Devamsızlığı azalt';
  arti.title = 'Devamsızlık ekle';

  eksi.addEventListener('click', (olay) => {
    olay.stopPropagation(); // kartın "düzenle" tıklaması çalışmasın
    devamsizlikDegistir(ders.ad, -1);
  });

  arti.addEventListener('click', (olay) => {
    olay.stopPropagation();
    devamsizlikDegistir(ders.ad, +1);
  });

  satir.append(elemanOlustur('span', 'devamsizlik-yazi', metin), eksi, arti);
  return satir;
}

// ---------- Çizim ----------
function gunleriCiz() {
  gunlerDiv.innerHTML = '';

  GUN_KISA.forEach((isim, index) => {
    const buton = elemanOlustur('button', 'gun-buton', isim);

    if (index === seciliGun) {
      buton.classList.add('secili');
    }

    buton.addEventListener('click', () => {
      seciliGun = index;
      gunleriCiz();
      dersleriCiz();
    });

    gunlerDiv.appendChild(buton);
  });
}

function dersleriCiz() {
  derslerDiv.innerHTML = '';

  const gununDersleri = dersler
    .filter((ders) => ders.gun === seciliGun)
    .sort((a, b) => a.baslangic.localeCompare(b.baslangic));

  if (gununDersleri.length === 0) {
    bosMesajGoster(derslerDiv, 'Bu gün ders yok 🎉');
    return;
  }

  gununDersleri.forEach((ders) => {
    const kart = elemanOlustur('div', 'kart');
    kart.style.borderLeftColor = ders.renk || VARSAYILAN_RENK;

    if (ders === duzenlenenDers) {
      kart.classList.add('duzenleniyor');
    }

    kart.append(
      elemanOlustur('div', 'kart-ust', `${ders.baslangic} - ${ders.bitis}`),
      elemanOlustur('div', 'kart-baslik', ders.ad)
    );

    // Ek bilgiler (varsa)
    const ekBilgiler = [];
    if (ders.derslik) ekBilgiler.push(`📍 ${ders.derslik}`);
    if (ders.hoca) ekBilgiler.push(`👤 ${ders.hoca}`);

    if (ekBilgiler.length > 0) {
      kart.appendChild(elemanOlustur('div', 'kart-alt', ekBilgiler.join('   ')));
    }

    kart.appendChild(devamsizlikSatiriOlustur(ders));

    kart.appendChild(
      silButonuOlustur(() => {
        if (ders === duzenlenenDers) dersFormunuKapat();
        dersler.splice(dersler.indexOf(ders), 1);
        veriKaydet('dersler', dersler);
        dersleriCiz();
      })
    );

    // Karta tıklayınca düzenle
    kart.addEventListener('click', () => dersFormunuAc(ders));

    derslerDiv.appendChild(kart);
  });
}

// ---------- Form ----------
const dersEkleButon = document.getElementById('ders-ekle-buton');
const dersFormu = document.getElementById('ders-formu');
const dersFormBaslik = document.getElementById('ders-form-baslik');
const dersKaydetButon = document.getElementById('ders-kaydet');
const dersAd = document.getElementById('ders-ad');
const dersGun = document.getElementById('ders-gun');
const dersDerslik = document.getElementById('ders-derslik');
const dersHoca = document.getElementById('ders-hoca');
const dersDevamsizlikSiniri = document.getElementById('ders-devamsizlik-siniri');
const dersBitisKutu = document.getElementById('ders-bitis');

const dersBaslangic = saatSeciciOlustur(document.getElementById('ders-baslangic'));
const dersBitis = saatSeciciOlustur(dersBitisKutu);
const dersRenk = renkSeciciOlustur(document.getElementById('ders-renk'));

GUN_UZUN.forEach((isim, index) => {
  const secenek = elemanOlustur('option', '', isim);
  secenek.value = index;
  dersGun.appendChild(secenek);
});

// ders verilirse düzenleme, null verilirse yeni ders
function dersFormunuAc(ders) {
  duzenlenenDers = ders;
  dersFormu.style.display = 'flex';
  dersEkleButon.style.display = 'none';
  dersFormu.reset();

  if (ders) {
    dersFormBaslik.textContent = 'Dersi Düzenle';
    dersKaydetButon.textContent = 'Güncelle';
    dersAd.value = ders.ad;
    dersGun.value = ders.gun;
    dersDerslik.value = ders.derslik || '';
    dersHoca.value = ders.hoca || '';
    dersDevamsizlikSiniri.value = devamsizlikBilgisi(ders.ad).sinir ?? '';
    dersBaslangic.ayarla(ders.baslangic);
    dersBitis.ayarla(ders.bitis);
    dersRenk.ayarla(ders.renk || VARSAYILAN_RENK);
  } else {
    dersFormBaslik.textContent = 'Yeni Ders';
    dersKaydetButon.textContent = 'Kaydet';
    dersGun.value = seciliGun;
    dersBaslangic.ayarla('09:00');
    dersBitis.ayarla('10:00');
    dersRenk.ayarla(VARSAYILAN_RENK);
  }

  dersleriCiz(); // düzenlenen kart vurgulansın
  dersAd.focus({ preventScroll: true });
  dersFormu.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function dersFormunuKapat() {
  duzenlenenDers = null;
  dersFormu.style.display = 'none';
  dersEkleButon.style.display = 'block';
  dersleriCiz();
}

dersEkleButon.addEventListener('click', () => dersFormunuAc(null));
document.getElementById('ders-iptal').addEventListener('click', dersFormunuKapat);

dersFormu.addEventListener('submit', (olay) => {
  olay.preventDefault();

  const bilgiler = {
    ad: dersAd.value.trim(),
    gun: Number(dersGun.value),
    baslangic: dersBaslangic.deger(),
    bitis: dersBitis.deger(),
    derslik: dersDerslik.value.trim(),
    hoca: dersHoca.value.trim(),
    renk: dersRenk.deger(),
  };

  if (bilgiler.bitis <= bilgiler.baslangic) {
    hataGoster(dersBitisKutu);
    return;
  }

  // Ders adı değiştiyse devamsızlık sayacını da yeni ada taşı
  // (aynı adlı başka ders yoksa)
  if (duzenlenenDers && duzenlenenDers.ad !== bilgiler.ad) {
    const eskiAd = duzenlenenDers.ad;
    const baskaDersVar = dersler.some((d) => d !== duzenlenenDers && d.ad === eskiAd);

    if (devamsizliklar[eskiAd] && !baskaDersVar && !devamsizliklar[bilgiler.ad]) {
      devamsizliklar[bilgiler.ad] = devamsizliklar[eskiAd];
      delete devamsizliklar[eskiAd];
    }
  }

  if (duzenlenenDers) {
    Object.assign(duzenlenenDers, bilgiler); // var olan dersi güncelle
  } else {
    dersler.push(bilgiler); // yeni ders ekle
  }

  // Devamsızlık sınırını kaydet
  const sinir = dersDevamsizlikSiniri.value === '' ? null : Number(dersDevamsizlikSiniri.value);
  devamsizlikKaydet(bilgiler.ad, { ...devamsizlikBilgisi(bilgiler.ad), sinir });

  veriKaydet('dersler', dersler);

  seciliGun = bilgiler.gun;
  gunleriCiz();
  dersFormunuKapat();
});
