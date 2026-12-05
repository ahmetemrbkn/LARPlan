// ================= ÖDEVLER =================
const odevler = veriYukle('odevler', []);
let duzenlenenOdev = null;

const odevlerDiv = document.getElementById('odevler');

// ---------- Çizim ----------
function odevleriCiz() {
  odevlerDiv.innerHTML = '';

  if (odevler.length === 0) {
    bosMesajGoster(odevlerDiv, 'Hiç ödevin yok 😎');
    return;
  }

  // Önce yapılmamışlar (tarihe göre), en sonda yapılmışlar
  const sirali = [...odevler].sort((a, b) =>
    (a.tamamlandi - b.tamamlandi) ||
    (a.tarih + a.saat).localeCompare(b.tarih + b.saat)
  );

  sirali.forEach((odev) => {
    const kalan = kalanGun(odev.tarih);

    const kart = elemanOlustur('div', 'kart odev');
    if (odev.tamamlandi) kart.classList.add('tamamlandi');
    if (odev === duzenlenenOdev) kart.classList.add('duzenleniyor');

    // Yuvarlak tik butonu
    const tik = elemanOlustur('button', 'odev-tik', odev.tamamlandi ? '✓' : '');
    tik.title = odev.tamamlandi ? 'Yapılmadı olarak işaretle' : 'Yapıldı olarak işaretle';
    tik.addEventListener('click', (olay) => {
      olay.stopPropagation(); // kartın düzenle tıklaması çalışmasın
      odev.tamamlandi = !odev.tamamlandi;
      veriKaydet('odevler', odevler);
      odevleriCiz();
    });

    // Yazılar
    const icerik = elemanOlustur('div', 'odev-icerik');
    const dersMetni = odev.ders ? `${odev.ders} · ` : '';

    icerik.append(
      elemanOlustur('div', 'kart-ust', `${dersMetni}${tarihYaz(odev.tarih)} · ${odev.saat}`),
      elemanOlustur('div', 'kart-baslik', odev.baslik)
    );

    if (odev.aciklama) {
      icerik.appendChild(elemanOlustur('div', 'kart-alt', odev.aciklama));
    }

    if (!odev.tamamlandi) {
      const etiket = kalanEtiketiOlustur(kalan, 'Gecikti ⚠️');
      if (kalan < 0) etiket.classList.add('yakin');
      icerik.appendChild(etiket);
    }

    kart.append(
      tik,
      icerik,
      silButonuOlustur(() => {
        if (odev === duzenlenenOdev) odevFormunuKapat();
        odevler.splice(odevler.indexOf(odev), 1);
        veriKaydet('odevler', odevler);
        odevleriCiz();
      })
    );

    kart.addEventListener('click', () => odevFormunuAc(odev));

    odevlerDiv.appendChild(kart);
  });
}

// ---------- Form ----------
const odevEkleButon = document.getElementById('odev-ekle-buton');
const odevFormu = document.getElementById('odev-formu');
const odevFormBaslik = document.getElementById('odev-form-baslik');
const odevKaydetButon = document.getElementById('odev-kaydet');
const odevBaslik = document.getElementById('odev-baslik');
const odevDers = document.getElementById('odev-ders');
const odevDersListesi = document.getElementById('odev-ders-listesi');
const odevTarih = document.getElementById('odev-tarih');
const odevAciklama = document.getElementById('odev-aciklama');
const odevSaat = saatSeciciOlustur(document.getElementById('odev-saat'));

function odevFormunuAc(odev) {
  duzenlenenOdev = odev;
  odevFormu.style.display = 'flex';
  odevEkleButon.style.display = 'none';
  odevFormu.reset();
  dersOnerileriniDoldur(odevDersListesi);

  if (odev) {
    odevFormBaslik.textContent = 'Ödevi Düzenle';
    odevKaydetButon.textContent = 'Güncelle';
    odevBaslik.value = odev.baslik;
    odevDers.value = odev.ders || '';
    odevTarih.value = odev.tarih;
    odevAciklama.value = odev.aciklama || '';
    odevSaat.ayarla(odev.saat);
  } else {
    odevFormBaslik.textContent = 'Yeni Ödev';
    odevKaydetButon.textContent = 'Kaydet';
    odevTarih.value = bugununTarihi();
    odevSaat.ayarla('17:00');
  }

  odevleriCiz();
  odevBaslik.focus({ preventScroll: true });
  odevFormu.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function odevFormunuKapat() {
  duzenlenenOdev = null;
  odevFormu.style.display = 'none';
  odevEkleButon.style.display = 'block';
  odevleriCiz();
}

odevEkleButon.addEventListener('click', () => odevFormunuAc(null));
document.getElementById('odev-iptal').addEventListener('click', odevFormunuKapat);

odevFormu.addEventListener('submit', (olay) => {
  olay.preventDefault();

  const bilgiler = {
    baslik: odevBaslik.value.trim(),
    ders: odevDers.value.trim(),
    tarih: odevTarih.value,
    saat: odevSaat.deger(),
    aciklama: odevAciklama.value.trim(),
  };

  if (duzenlenenOdev) {
    Object.assign(duzenlenenOdev, bilgiler); // tamamlandi bilgisi korunur
  } else {
    odevler.push({ ...bilgiler, tamamlandi: false });
  }

  veriKaydet('odevler', odevler);
  odevFormunuKapat();
});
