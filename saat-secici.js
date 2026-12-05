// Apple alarm saati tarzında kaydırmalı saat seçici

const SATIR = 36; // bir satırın yüksekliği (CSS'teki .cark-oge ile aynı olmalı)

function carkOlustur(adet, adim) {
  const eleman = document.createElement('div');
  eleman.className = 'cark';

  // Değerleri hazırla: adim 5 ise 00, 05, 10, ...
  const degerler = [];
  for (let i = 0; i < adet; i += adim) {
    degerler.push(String(i).padStart(2, '0'));
  }

  // Üstte boşluk: ilk sayı da ortaya gelebilsin
  const ustBosluk = document.createElement('div');
  ustBosluk.className = 'cark-bosluk';
  eleman.appendChild(ustBosluk);

  const ogeler = degerler.map((deger, sira) => {
    const oge = document.createElement('div');
    oge.className = 'cark-oge';
    oge.textContent = deger;
    oge.addEventListener('click', () => git(sira, true));
    eleman.appendChild(oge);
    return oge;
  });

  // Altta boşluk: son sayı da ortaya gelebilsin
  const altBosluk = document.createElement('div');
  altBosluk.className = 'cark-bosluk';
  eleman.appendChild(altBosluk);

  let hedef = 0;   // seçili sıra
  let birikim = 0; // touchpad için kaydırma birikimi

  function git(sira, yumusak) {
    hedef = Math.max(0, Math.min(sira, degerler.length - 1));
    eleman.scrollTo({ top: hedef * SATIR, behavior: yumusak ? 'smooth' : 'auto' });
  }

  // Ortadaki sayıyı büyüt ve beyaz yap
  function vurgula() {
    const ortadaki = Math.round(eleman.scrollTop / SATIR);
    ogeler.forEach((oge, sira) => {
      oge.classList.toggle('secili', sira === ortadaki);
    });
  }

  eleman.addEventListener('scroll', vurgula);

  // Fare tekerleği: her tıkta 1 satır
  eleman.addEventListener('wheel', (olay) => {
    olay.preventDefault();
    birikim += olay.deltaY;

    if (Math.abs(birikim) >= 50) {
      git(hedef + Math.sign(birikim), true);
      birikim = 0;
    }
  }, { passive: false });

  return {
    eleman,
    deger: () => degerler[hedef],
    ayarla: (metin) => {
      git(Math.round(Number(metin) / adim), false);
      vurgula();
    },
  };
}

function saatSeciciOlustur(kutu) {
  const saatCarki = carkOlustur(24, 1);
  const dakikaCarki = carkOlustur(60, 5); // dakikayı 1'er 1'er istersen 5'i 1 yap

  const ikiNokta = document.createElement('span');
  ikiNokta.className = 'iki-nokta';
  ikiNokta.textContent = ':';

  kutu.append(saatCarki.eleman, ikiNokta, dakikaCarki.eleman);

  return {
    deger: () => `${saatCarki.deger()}:${dakikaCarki.deger()}`,
    ayarla: (saatMetni) => {
      const [saat, dakika] = saatMetni.split(':');
      saatCarki.ayarla(saat);
      dakikaCarki.ayarla(dakika);
    },
  };
}
