// ================= SINAVLAR =================
const sinavlar = veriYukle('sinavlar', []);
let duzenlenenSinav = null;

const sinavlarDiv = document.getElementById('sinavlar');

// ---------- Çizim ----------
function sinavlariCiz() {
  sinavlarDiv.innerHTML = '';

  if (sinavlar.length === 0) {
    bosMesajGoster(sinavlarDiv, 'Henüz sınav eklemedin 📭');
    return;
  }

  const sirali = [...sinavlar].sort((a, b) =>
    (a.tarih + a.saat).localeCompare(b.tarih + b.saat)
  );

  sirali.forEach((sinav) => {
    const kalan = kalanGun(sinav.tarih);

    const kart = elemanOlustur('div', 'kart sinav');
    if (kalan < 0) kart.classList.add('gecmis');
    if (sinav === duzenlenenSinav) kart.classList.add('duzenleniyor');

    kart.append(
      elemanOlustur('div', 'kart-ust', `${tarihYaz(sinav.tarih)} · ${sinav.saat}`),
      elemanOlustur('div', 'kart-baslik', sinav.ad)
    );

    if (sinav.notlar) {
      kart.appendChild(elemanOlustur('div', 'kart-alt', `📖 ${sinav.notlar}`));
    }

    kart.appendChild(kalanEtiketiOlustur(kalan, 'Geçti'));

    kart.appendChild(
      silButonuOlustur(() => {
        if (sinav === duzenlenenSinav) sinavFormunuKapat();
        sinavlar.splice(sinavlar.indexOf(sinav), 1);
        veriKaydet('sinavlar', sinavlar);
        sinavlariCiz();
      })
    );

    kart.addEventListener('click', () => sinavFormunuAc(sinav));

    sinavlarDiv.appendChild(kart);
  });
}

// ---------- Form ----------
const sinavEkleButon = document.getElementById('sinav-ekle-buton');
const sinavFormu = document.getElementById('sinav-formu');
const sinavFormBaslik = document.getElementById('sinav-form-baslik');
const sinavKaydetButon = document.getElementById('sinav-kaydet');
const sinavAd = document.getElementById('sinav-ad');
const sinavTarih = document.getElementById('sinav-tarih');
const sinavNotlar = document.getElementById('sinav-notlar');
const sinavSaat = saatSeciciOlustur(document.getElementById('sinav-saat'));

function sinavFormunuAc(sinav) {
  duzenlenenSinav = sinav;
  sinavFormu.style.display = 'flex';
  sinavEkleButon.style.display = 'none';
  sinavFormu.reset();

  if (sinav) {
    sinavFormBaslik.textContent = 'Sınavı Düzenle';
    sinavKaydetButon.textContent = 'Güncelle';
    sinavAd.value = sinav.ad;
    sinavTarih.value = sinav.tarih;
    sinavNotlar.value = sinav.notlar || '';
    sinavSaat.ayarla(sinav.saat);
  } else {
    sinavFormBaslik.textContent = 'Yeni Sınav';
    sinavKaydetButon.textContent = 'Kaydet';
    sinavTarih.value = bugununTarihi();
    sinavSaat.ayarla('10:00');
  }

  sinavlariCiz();
  sinavAd.focus({ preventScroll: true });
  sinavFormu.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function sinavFormunuKapat() {
  duzenlenenSinav = null;
  sinavFormu.style.display = 'none';
  sinavEkleButon.style.display = 'block';
  sinavlariCiz();
}

sinavEkleButon.addEventListener('click', () => sinavFormunuAc(null));
document.getElementById('sinav-iptal').addEventListener('click', sinavFormunuKapat);

sinavFormu.addEventListener('submit', (olay) => {
  olay.preventDefault();

  const bilgiler = {
    ad: sinavAd.value.trim(),
    tarih: sinavTarih.value,
    saat: sinavSaat.deger(),
    notlar: sinavNotlar.value.trim(),
  };

  if (duzenlenenSinav) {
    Object.assign(duzenlenenSinav, bilgiler);
  } else {
    sinavlar.push(bilgiler);
  }

  veriKaydet('sinavlar', sinavlar);
  sinavFormunuKapat();
});
