<p align="center">
  <img src="ikon.png" width="110" alt="LARPlan logosu">
</p>

<h1 align="center">LARPlan</h1>

<p align="center">
  Ekranının kenarında duran, ders programını, sınavlarını, ödevlerini ve notlarını tek yerde tutan masaüstü widget'ı.<br>
  <i>Düzenli öğrenciyi larp'lıyorsun ama bu sefer gerçekten bir planın var.</i> 📅
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Windows-0b0b0b?style=flat-square">
  <img src="https://img.shields.io/badge/Electron-45-f97316?style=flat-square&logo=electron&logoColor=white">
  <img src="https://img.shields.io/badge/dil-Türkçe-f97316?style=flat-square">
</p>

---

## ✨ Özellikler

LARPlan ekranın sağ kenarında küçük bir turuncu sekme olarak durur. Tıklayınca panel açılır, dışarı tıklayınca kapanır.

### 📚 Dersler
- Gün gün liste görünümü ve okuldaki ders programı gibi **haftalık tablo görünümü**
- Her derse **renk**, **derslik** ve **hoca** bilgisi
- **Devamsızlık takibi:** sınırı gir, derse girmediğin gün `+`'ya bas. Sınıra yaklaşınca sarı, sınırı aşınca kırmızı olur
- Haftalık görünümde şu anki saati gösteren kırmızı çizgi

### 📝 Sınavlar ve ✅ Ödevler
- Tarih ve saatle ekle, konu/açıklama notları yaz
- **"3 gün kaldı"**, **"Yarın"**, **"Bugün! 🔥"** etiketleri
- Ödevleri tek tıkla tamamlandı olarak işaretle
- Teslimi geçen ödevlerde **"Gecikti ⚠️"** uyarısı

### 🎓 Not hesaplayıcı
- Her ders için sınavları ve ağırlıklarını gir (vize %40, final %60 gibi)
- Notları yazdıkça **"Geçmek için Final: en az 57"** gibi hesaplar
- Kredi ağırlıklı **genel ortalama**

### 🍅 Pomodoro
- 25 dk çalışma / 5 dk mola, her 4 pomodoroda 15 dk uzun mola
- Süre bitince sesli uyarı ve panel otomatik açılır
- Panel kapalıyken bile kenardaki sekmede ilerleme çubuğu görünür

### ⚙️ Diğer
- 🔴 **Rozet:** yaklaşan sınav ve acil ödev sayısı sekmenin köşesinde görünür
- ⌨️ **`Ctrl + Shift + D`** ile her yerden aç/kapat
- 🖱️ Sekmeyi sürükleyerek ekranın kenarında yukarı aşağı taşı
- 💾 **Yedekle / geri yükle:** bütün verileri tek bir `.json` dosyasına kaydet
- 🚀 Bilgisayar açılınca otomatik başlama
- Apple alarm saati tarzında kaydırmalı saat seçici

---

## 📸 Ekran görüntüleri

<!-- Ekran görüntülerini "ekran-goruntuleri" klasörüne koyup aşağıdaki satırları düzenleyebilirsin -->
<!--
<p align="center">
  <img src="ekran-goruntuleri/dersler.png" width="300">
  <img src="ekran-goruntuleri/haftalik.png" width="500">
</p>
-->

*Yakında*

---

## 📥 Kurulum

1. Bu sayfanın sağındaki **Releases** bölümünden en güncel `LARPlan Setup x.x.x.exe` dosyasını indir.
2. Çalıştır. Windows *"bilgisayarınızı korudu"* derse **Ek bilgi → Yine de çalıştır** de (uygulama imzalı değil).
3. Kurulum bitince LARPlan ekranın sağ kenarında görünür.
4. Bilgisayar açılınca başlaması için: tepsi ikonuna sağ tık → **Bilgisayar açılınca başlat**.

---

## 🛠️ Geliştirme

Gereken: [Node.js](https://nodejs.org) (LTS sürümü)

```bash
# Paketleri indir
npm install

# Uygulamayı geliştirme modunda başlat
npm start

# Windows kurulum dosyası (.exe) oluştur → dist/ klasörüne çıkar
npm run exe
```

### Proje yapısı

| Dosya | Görevi |
|---|---|
| `main.js` | Pencere, tepsi ikonu, kısayol tuşu, yedekleme, otomatik başlatma |
| `preload.js` | Arayüz ile `main.js` arasındaki güvenli köprü |
| `index.html` / `style.css` | Arayüz ve tema (renkler `style.css`'in başındaki `:root` içinde) |
| `renderer.js` | Panel aç/kapa, sekmeler, rozet, sürükleme |
| `ortak.js` | Her bölümün kullandığı yardımcı fonksiyonlar |
| `dersler.js` · `haftalik.js` | Ders listesi, devamsızlık, haftalık tablo |
| `sinavlar.js` · `odevler.js` · `notlar.js` | Sınavlar, ödevler, not hesaplayıcı |
| `pomodoro.js` · `saat-secici.js` | Pomodoro sayacı, kaydırmalı saat seçici |

### Veriler nerede saklanıyor?

Bütün veriler bilgisayarında kalır, internete hiçbir şey gönderilmez:

```
%APPDATA%\ders-takvimi\
```

---

## 🧰 Kullanılan teknolojiler

- [Electron](https://www.electronjs.org/): HTML, CSS ve JavaScript ile masaüstü uygulaması
- [electron-builder](https://www.electron.build/): Windows kurulum dosyası
- Saf JavaScript, framework yok

---

<p align="center">🧡 ile yapıldı</p>
