# PDF Reader — iOS App Store Connect Yayınlama ve ASO Rehberi

## Seçilen En Çok Aranan Uygulama Adı & ASO Bilgileri

App Store'da bu kategoride en yüksek arama hacmine sahip anahtar kelimeler (**PDF Reader**, **PDF Viewer**, **PDF Okuyucu**, **PDF Görüntüleyici**) hedeflenerek yapılandırıldı:

### Ana Ekran Adı (`app.json` → `CFBundleDisplayName`)
- **`PDF Reader`** *(iPhone ana ekranında kesilmeden temiz görünür)*

### App Store Connect — Türkçe (TR)
- **Uygulama Adı (30 karakter):** `PDF Okuyucu ve Görüntüleyici` *(28 karakter)*
- **Alt Başlık (30 karakter):** `Not Al, Ara ve Koyu Okuma Modu` *(30 karakter)*
- **Anahtar Kelimeler (100 karakter):** `pdf,belge,dosya,not,fosforlu,çizim,arama,gece,sepya,şifreli,kitap,yer imi,içindekiler,çevrimdışı`

### App Store Connect — İngilizce (EN-US / Global)
- **App Name (30 chars):** `PDF Reader & Document Viewer` *(28 chars)*
- **Subtitle (30 chars):** `Annotate, Search & Dark Mode` *(28 chars)*
- **Keywords (100 chars):** `pdf,books,offline,highlighter,notes,bookmarks,outline,night,sepia,encrypted,files,icloud,read,docs`

---

## Apple Developer Hesabına Derleme ve Gönderme (Windows'tan)

Mac veya Xcode gerekmeden Expo EAS bulut sunucularıyla doğrudan **App Store Connect / TestFlight** hesabınıza göndermek için PowerShell'de şu 3 komutu çalıştırın:

```powershell
cd C:\Users\LÜFER\.gemini\antigravity\scratch\LuminaPDF
npx.cmd eas-cli login
npx.cmd eas-cli init
npx.cmd eas-cli build --platform ios --profile production --auto-submit
```

> **Not:** `eas build` sırasında Apple Developer (Apple ID) girişi ve 2FA doğrulaması istenir. `com.pdfreader.viewerapp` Bundle ID'si Apple Developer Portal'da başka bir hesapta kayıtlıysa `app.json` içindeki `ios.bundleIdentifier` alanını kendi benzersiz kimliğinizle (örn. `com.<adiniz>.pdfreader`) güncelleyip komutu tekrar çalıştırın.
