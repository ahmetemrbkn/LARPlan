// ================= HAFTALIK GÖRÜNÜM =================
// Bütün haftayı okuldaki ders programı gibi tablo hâlinde gösterir.

const SAAT_YUKSEKLIGI = 48; // 1 saatlik dersin piksel cinsinden yüksekliği

let haftaModu = false;

const listeGorunumu = document.getElementById('liste-gorunumu');
const haftalikDiv = document.getElementById('haftalik');
const gorunumButonlari = document.querySelectorAll('.gorunum-buton');

function gorunumDegistir(hafta) {
  haftaModu = hafta;

  gorunumButonlari.forEach((buton) => {
    buton.classList.toggle('secili', (buton.dataset.gorunum === 'hafta') === hafta);
  });

  listeGorunumu.hidden = hafta;
  haftalikDiv.hidden = !hafta;

  if (hafta) haftalikCiz();

  panelGenisliginiGuncelle(); // renderer.js'te: tablo için panel genişlesin
}

gorunumButonlari.forEach((buton) => {
  buton.addEventListener('click', () => gorunumDegistir(buton.dataset.gorunum === 'hafta'));
});

// Ders eklenince / silinince tablo da güncellensin
document.addEventListener('veri-degisti', () => {
  if (haftaModu) haftalikCiz();
});

// Dakikayı tablodaki piksel konumuna çevirir
function piksele(dakika, ilkSaat) {
  return ((dakika - ilkSaat * 60) / 60) * SAAT_YUKSEKLIGI;
}

function haftalikCiz() {
  haftalikDiv.innerHTML = '';

  if (dersler.length === 0) {
    bosMesajGoster(haftalikDiv, 'Henüz ders eklemedin. Liste görünümünden ekleyebilirsin.');
    return;
  }

  // Hafta içi hep görünsün, hafta sonu sadece ders varsa
  const gunler = [0, 1, 2, 3, 4].concat([5, 6].filter((g) => dersler.some((d) => d.gun === g)));

  // Saat aralığı: en az 08:00–17:00, dersler taşarsa genişlet
  let ilkSaat = 8;
  let sonSaat = 17;
  dersler.forEach((ders) => {
    ilkSaat = Math.min(ilkSaat, Math.floor(dakikaya(ders.baslangic) / 60));
    sonSaat = Math.max(sonSaat, Math.ceil(dakikaya(ders.bitis) / 60));
  });

  const yukseklik = (sonSaat - ilkSaat) * SAAT_YUKSEKLIGI;
  const bugun = (new Date().getDay() + 6) % 7;

  const tablo = elemanOlustur('div', 'hafta-tablo');
  tablo.style.gridTemplateColumns = `44px repeat(${gunler.length}, 1fr)`;

  // --- Başlık satırı ---
  tablo.appendChild(elemanOlustur('div', 'hafta-kose'));

  gunler.forEach((gun) => {
    const baslik = elemanOlustur('div', 'hafta-gun-baslik', GUN_KISA[gun]);
    if (gun === bugun) baslik.classList.add('bugun');
    tablo.appendChild(baslik);
  });

  // --- Saat sütunu ---
  const saatSutunu = elemanOlustur('div', 'hafta-saatler');
  saatSutunu.style.height = `${yukseklik}px`;

  for (let saat = ilkSaat; saat < sonSaat; saat++) {
    const etiket = elemanOlustur('div', 'hafta-saat', `${String(saat).padStart(2, '0')}:00`);
    etiket.style.top = `${(saat - ilkSaat) * SAAT_YUKSEKLIGI}px`;
    saatSutunu.appendChild(etiket);
  }

  tablo.appendChild(saatSutunu);

  // --- Gün sütunları ---
  gunler.forEach((gun) => {
    const sutun = elemanOlustur('div', 'hafta-sutun');
    sutun.style.height = `${yukseklik}px`;
    sutun.style.backgroundSize = `100% ${SAAT_YUKSEKLIGI}px`; // her saate bir çizgi
    if (gun === bugun) sutun.classList.add('bugun');

    dersler
      .filter((ders) => ders.gun === gun)
      .forEach((ders) => {
        const baslangic = dakikaya(ders.baslangic);
        const bitis = dakikaya(ders.bitis);

        const blok = elemanOlustur('div', 'hafta-ders');
        blok.style.top = `${piksele(baslangic, ilkSaat)}px`;
        blok.style.height = `${piksele(bitis, ilkSaat) - piksele(baslangic, ilkSaat)}px`;
        blok.style.setProperty('--ders-rengi', ders.renk || VARSAYILAN_RENK);
        blok.title = `${ders.ad}\n${ders.baslangic} - ${ders.bitis}${ders.derslik ? '\n📍 ' + ders.derslik : ''}`;

        blok.append(
          elemanOlustur('div', 'hafta-ders-ad', ders.ad),
          elemanOlustur('div', 'hafta-ders-bilgi', `${ders.baslangic}-${ders.bitis}`)
        );

        if (ders.derslik) {
          blok.appendChild(elemanOlustur('div', 'hafta-ders-bilgi', ders.derslik));
        }

        // Derse tıklayınca liste görünümüne dön ve düzenle
        blok.addEventListener('click', () => {
          seciliGun = gun;
          gunleriCiz();
          gorunumDegistir(false);
          dersFormunuAc(ders);
        });

        sutun.appendChild(blok);
      });

    // Şu anki saati gösteren kırmızı çizgi
    if (gun === bugun) {
      const simdi = new Date();
      const dakika = simdi.getHours() * 60 + simdi.getMinutes();

      if (dakika >= ilkSaat * 60 && dakika <= sonSaat * 60) {
        const cizgi = elemanOlustur('div', 'simdi-cizgisi');
        cizgi.style.top = `${piksele(dakika, ilkSaat)}px`;
        sutun.appendChild(cizgi);
      }
    }

    tablo.appendChild(sutun);
  });

  haftalikDiv.appendChild(tablo);
}
