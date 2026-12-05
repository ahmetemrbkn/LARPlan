// ================= NOT ORTALAMASI HESAPLAYICI =================
// Her dersin sınavlarını (vize, final, ödev...) ve ağırlıklarını girersin.
// Notları girdikçe ortalaman ve geçmek için kalan sınavlardan kaç alman gerektiği hesaplanır.

// Örnek: { ad: 'Fizik', kredi: 3, gecmeNotu: 50,
//          bilesenler: [{ ad: 'Vize', agirlik: 40, not: 65 }, { ad: 'Final', agirlik: 60, not: null }] }
const notDersleri = veriYukle('notDersleri', []);
let duzenlenenNotDersi = null;

const genelOrtalamaDiv = document.getElementById('genel-ortalama');
const notDersleriDiv = document.getElementById('not-dersleri');

// ---------- Hesaplama ----------
function notHesapla(ders) {
  let toplamAgirlik = 0;
  let girilenAgirlik = 0;
  let girilenPuan = 0; // ağırlık × not toplamı
  const eksikler = [];

  ders.bilesenler.forEach((bilesen) => {
    toplamAgirlik += bilesen.agirlik;

    if (bilesen.not === null) {
      eksikler.push(bilesen.ad);
    } else {
      girilenAgirlik += bilesen.agirlik;
      girilenPuan += bilesen.agirlik * bilesen.not;
    }
  });

  const eksikAgirlik = toplamAgirlik - girilenAgirlik;

  return {
    toplamAgirlik,
    eksikler,
    tamamlandi: eksikler.length === 0 && toplamAgirlik > 0,

    // Bütün notlar girildiyse dönem sonu ortalaması
    sonuc: toplamAgirlik > 0 ? girilenPuan / toplamAgirlik : 0,

    // Şimdiye kadar girilen notların ortalaması
    simdilik: girilenAgirlik > 0 ? girilenPuan / girilenAgirlik : null,

    // Geçmek için kalan sınavlardan alınması gereken not
    // (ortalama ≥ geçme notu olması için çözülen denklem)
    gereken: eksikAgirlik > 0
      ? (ders.gecmeNotu * toplamAgirlik - girilenPuan) / eksikAgirlik
      : null,
  };
}

// ---------- Çizim ----------
function genelOrtalamaCiz() {
  genelOrtalamaDiv.innerHTML = '';

  if (notDersleri.length === 0) return;

  const biten = notDersleri.filter((ders) => notHesapla(ders).tamamlandi);
  const toplamKredi = biten.reduce((toplam, ders) => toplam + ders.kredi, 0);

  if (biten.length === 0 || toplamKredi === 0) {
    genelOrtalamaDiv.appendChild(
      elemanOlustur('div', 'genel-ortalama-bos', 'Bir dersin bütün notlarını girince genel ortalaman burada görünecek 📈')
    );
    return;
  }

  // Kredi ağırlıklı ortalama
  const ortalama = biten.reduce((toplam, ders) => toplam + notHesapla(ders).sonuc * ders.kredi, 0) / toplamKredi;

  const kutu = elemanOlustur('div', 'genel-ortalama-kutu');
  const sol = elemanOlustur('div');
  sol.append(
    elemanOlustur('div', 'kucuk', 'Genel ortalama'),
    elemanOlustur('div', 'kucuk', `${biten.length} ders · ${toplamKredi} kredi`)
  );
  kutu.append(sol, elemanOlustur('div', 'buyuk', ortalama.toFixed(2)));
  genelOrtalamaDiv.appendChild(kutu);
}

// Kartın alt kısmındaki sonuç yazısı
function notOzetiniYaz(ozetDiv, ders) {
  ozetDiv.innerHTML = '';
  const h = notHesapla(ders);

  if (h.tamamlandi) {
    const gecti = h.sonuc >= ders.gecmeNotu;
    ozetDiv.append(
      elemanOlustur('span', 'not-sonuc', h.sonuc.toFixed(1)),
      elemanOlustur('span', gecti ? 'etiket-gecti' : 'etiket-kaldi', gecti ? 'Geçti ✓' : 'Kaldı ✗')
    );
  } else if (h.simdilik === null) {
    ozetDiv.appendChild(elemanOlustur('span', 'soluk', 'Notlarını girdikçe hesaplanacak'));
  } else {
    ozetDiv.appendChild(elemanOlustur('div', '', `Şu ana kadar: ${h.simdilik.toFixed(1)}`));

    const eksikMetni = h.eksikler.join(', ');
    let satir;

    if (h.gereken <= 0) {
      satir = elemanOlustur('div', 'iyi', `🎉 ${eksikMetni} için 0 alsan bile geçiyorsun`);
    } else if (h.gereken > 100) {
      satir = elemanOlustur('div', 'kotu', `😬 ${eksikMetni}: 100 alsan bile yetmiyor`);
    } else {
      satir = elemanOlustur('div', h.gereken > 70 ? 'dikkat' : '', `🎯 Geçmek için ${eksikMetni}: en az ${Math.ceil(h.gereken)}`);
    }

    ozetDiv.appendChild(satir);
  }

  if (h.toplamAgirlik !== 100) {
    ozetDiv.appendChild(elemanOlustur('div', 'uyari', `Ağırlıklar toplamı %${h.toplamAgirlik} (normalde %100 olmalı)`));
  }
}

function notDersleriniCiz() {
  notDersleriDiv.innerHTML = '';
  genelOrtalamaCiz();

  if (notDersleri.length === 0) {
    bosMesajGoster(notDersleriDiv, 'Not takibi için bir ders ekle 🎓');
    return;
  }

  notDersleri.forEach((ders) => {
    const kart = elemanOlustur('div', 'kart not-karti');
    if (ders === duzenlenenNotDersi) kart.classList.add('duzenleniyor');

    // Başlık
    const ust = elemanOlustur('div', 'not-ust');
    ust.append(
      elemanOlustur('span', 'kart-baslik', ders.ad),
      elemanOlustur('span', 'not-kredi', `${ders.kredi} kredi · geçme ${ders.gecmeNotu}`)
    );

    const ozet = elemanOlustur('div', 'not-ozet');

    // Her sınav için küçük bir not kutusu
    const bilesenlerDiv = elemanOlustur('div', 'bilesenler');

    ders.bilesenler.forEach((bilesen) => {
      const alan = elemanOlustur('label', 'bilesen');
      const kutu = document.createElement('input');
      kutu.type = 'number';
      kutu.min = 0;
      kutu.max = 100;
      kutu.placeholder = '–';
      kutu.value = bilesen.not ?? '';

      // Kutuya tıklamak kartın "düzenle" tıklamasını tetiklemesin
      alan.addEventListener('click', (olay) => olay.stopPropagation());

      // Not yazıldıkça kaydet ve sonucu güncelle
      kutu.addEventListener('input', () => {
        bilesen.not = kutu.value === '' ? null : Math.min(100, Math.max(0, Number(kutu.value)));
        veriKaydet('notDersleri', notDersleri);
        notOzetiniYaz(ozet, ders);
        genelOrtalamaCiz();
      });

      alan.append(elemanOlustur('span', '', `${bilesen.ad} %${bilesen.agirlik}`), kutu);
      bilesenlerDiv.appendChild(alan);
    });

    notOzetiniYaz(ozet, ders);

    kart.append(
      ust,
      bilesenlerDiv,
      ozet,
      silButonuOlustur(() => {
        if (ders === duzenlenenNotDersi) notFormunuKapat();
        notDersleri.splice(notDersleri.indexOf(ders), 1);
        veriKaydet('notDersleri', notDersleri);
        notDersleriniCiz();
      })
    );

    kart.addEventListener('click', () => notFormunuAc(ders));
    notDersleriDiv.appendChild(kart);
  });
}

// ---------- Form ----------
const notEkleButon = document.getElementById('not-ekle-buton');
const notFormu = document.getElementById('not-formu');
const notFormBaslik = document.getElementById('not-form-baslik');
const notKaydetButon = document.getElementById('not-kaydet');
const notAd = document.getElementById('not-ad');
const notDersListesi = document.getElementById('not-ders-listesi');
const notKredi = document.getElementById('not-kredi');
const notGecme = document.getElementById('not-gecme');
const bilesenListesi = document.getElementById('bilesen-listesi');

// Formda bir "sınav adı + ağırlık" satırı ekler
function bilesenSatiriEkle(ad = '', agirlik = '') {
  const satir = elemanOlustur('div', 'bilesen-form-satir');

  const adKutusu = document.createElement('input');
  adKutusu.type = 'text';
  adKutusu.className = 'bilesen-ad';
  adKutusu.placeholder = 'ör. Vize';
  adKutusu.required = true;
  adKutusu.value = ad;

  const agirlikKutusu = document.createElement('input');
  agirlikKutusu.type = 'number';
  agirlikKutusu.className = 'bilesen-agirlik';
  agirlikKutusu.placeholder = '%';
  agirlikKutusu.min = 1;
  agirlikKutusu.max = 100;
  agirlikKutusu.required = true;
  agirlikKutusu.value = agirlik;

  const silButon = elemanOlustur('button', 'bilesen-sil', '✕');
  silButon.type = 'button';
  silButon.title = 'Bu satırı sil';
  silButon.addEventListener('click', () => satir.remove());

  satir.append(adKutusu, agirlikKutusu, silButon);
  bilesenListesi.appendChild(satir);
}

document.getElementById('bilesen-ekle').addEventListener('click', () => bilesenSatiriEkle());

function notFormunuAc(ders) {
  duzenlenenNotDersi = ders;
  notFormu.style.display = 'flex';
  notEkleButon.style.display = 'none';
  notFormu.reset();
  bilesenListesi.innerHTML = '';
  dersOnerileriniDoldur(notDersListesi);

  if (ders) {
    notFormBaslik.textContent = 'Dersi Düzenle';
    notKaydetButon.textContent = 'Güncelle';
    notAd.value = ders.ad;
    notKredi.value = ders.kredi;
    notGecme.value = ders.gecmeNotu;
    ders.bilesenler.forEach((b) => bilesenSatiriEkle(b.ad, b.agirlik));
  } else {
    notFormBaslik.textContent = 'Yeni Ders';
    notKaydetButon.textContent = 'Kaydet';
    notKredi.value = 3;
    notGecme.value = 50;
    bilesenSatiriEkle('Vize', 40);
    bilesenSatiriEkle('Final', 60);
  }

  notDersleriniCiz();
  notAd.focus({ preventScroll: true });
  notFormu.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function notFormunuKapat() {
  duzenlenenNotDersi = null;
  notFormu.style.display = 'none';
  notEkleButon.style.display = 'block';
  notDersleriniCiz();
}

notEkleButon.addEventListener('click', () => notFormunuAc(null));
document.getElementById('not-iptal').addEventListener('click', notFormunuKapat);

notFormu.addEventListener('submit', (olay) => {
  olay.preventDefault();

  const satirlar = bilesenListesi.querySelectorAll('.bilesen-form-satir');

  if (satirlar.length === 0) {
    hataGoster(bilesenListesi);
    return;
  }

  const eskiBilesenler = duzenlenenNotDersi ? duzenlenenNotDersi.bilesenler : [];

  const bilesenler = [...satirlar].map((satir) => {
    const ad = satir.querySelector('.bilesen-ad').value.trim();
    const eski = eskiBilesenler.find((b) => b.ad === ad); // daha önce girilen not kaybolmasın

    return {
      ad,
      agirlik: Number(satir.querySelector('.bilesen-agirlik').value),
      not: eski ? eski.not : null,
    };
  });

  const bilgiler = {
    ad: notAd.value.trim(),
    kredi: Number(notKredi.value),
    gecmeNotu: Number(notGecme.value),
    bilesenler,
  };

  if (duzenlenenNotDersi) {
    Object.assign(duzenlenenNotDersi, bilgiler);
  } else {
    notDersleri.push(bilgiler);
  }

  veriKaydet('notDersleri', notDersleri);
  notFormunuKapat();
});
