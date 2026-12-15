# Lumina PDF — iOS PDF Görüntüleyici (Expo / React Native)

iPhone ve iPad için Apple Books / PDF Expert kalitesinde geliştirilmiş, Windows üzerinden geliştirilip **Expo Go** ile anında iOS cihazda çalıştırılabilen tam donanımlı PDF görüntüleyici.

## Özellikler

- **Yüksek Çözünürlüklü PDF Motoru**: Retina netliğinde sayfa işleme, akıllı lazy-loading, parça parça (chunked) büyük dosya aktarımı, iki parmakla yakınlaştırma (pinch-to-zoom) ve çift dokunuşla yakınlaştırma.
- **4 Okuma Teması**: Gündüz, Sepya, OLED Gece Modu (çizim ve fosforlu renklerini bozmadan sayfayı koyulaştırır) ve Akıllı Kontrast.
- **3 Sayfa Düzeni**: Dikey Akış, Yatay Sayfa (kaydırarak sayfa çevirme) ve Çift Sayfa Kitap Görünümü.
- **İşaretleme ve Notlar**: Vektör Kalem (6 renk, 3 kalınlık), Fosforlu Kalem (5 pastel renk), Yapışkan Notlar, Silgi, Geri Al / İleri Al ve sayfayı temizleme. Tüm çizimler yakınlaştırmadan bağımsız olarak kaydedilir.
- **Tam Metin Arama, İçindekiler ve Yer İmleri**: Türkçe karakter uyumlu tam metin arama ve sayfa içi vurgulama, gerçek PDF İçindekiler (Outline) ağacı, görsel sayfa önizleme ızgarası (Thumbnails) ve yer imleri.
- **PDF Kütüphanesi ve Şifreli PDF Desteği**: iOS Dosyalar / iCloud Drive içe aktarma, özel renk ve simgeli klasörler, favoriler, son okunanlar hero kartı, şifreli PDF kilit açma, iOS Quick Look önizleme ve not/yer imi raporu dışa aktarma.
- **Hazır Örnek Belgeler**: İlk açılışta tüm özellikleri hemen test edebilmeniz için 2 adet çok sayfalı, içindekiler tablosuna sahip örnek PDF otomatik oluşturulur.

## Windows'tan iPhone'da Çalıştırma (Expo Go)

1. iPhone'unuza App Store'dan **Expo Go** uygulamasını yükleyin.
2. Bilgisayarınız ve iPhone'unuz aynı Wi-Fi ağında olsun (veya `--tunnel` kullanın).
3. PowerShell'de proje klasörüne girin ve sunucuyu başlatın:

```powershell
cd C:\Users\LÜFER\.gemini\antigravity\scratch\LuminaPDF
npx.cmd expo start
```

> Not: Farklı ağdaysanız `npx.cmd expo start --tunnel` komutunu kullanabilirsiniz.

4. Terminalde çıkan **QR kodunu** iPhone kamerasıyla okutup **Expo Go** ile açın.

## Mac Olmadan Bağımsız iOS Uygulaması (TestFlight / IPA) Derleme

```powershell
npx.cmd eas-cli build --platform ios
```
