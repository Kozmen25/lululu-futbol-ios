# Mihrab: Ezan Vakti & Takvim — iOS App Store Yayın Rehberi

Bu proje **Windows üzerinden, Mac'e ihtiyaç duymadan** Expo EAS (Expo Application Services) ile doğrudan Apple App Store'a derlenip gönderilecek şekilde hazırlanmıştır.

---

## 1. Yayın Öncesi Gereksinimler

1. **Apple Developer Hesabı** (`developer.apple.com`, yıllık 99 USD).
2. **Ücretsiz Expo Hesabı** (`expo.dev`).
3. **Gizlilik Politikası URL'si:** Hazır sayfanız `docs/privacy-policy.html` dosyasında. İçindeki e-posta adresini (`destek@mihrabtakvim.app`) kendi e-postanızla değiştirip GitHub Pages, Vercel veya Netlify üzerinden ücretsiz yayınlayın (Apple bu linki zorunlu tutar).
4. **Benzersiz Bundle ID (Gerekirse):** `app.json` içindeki `"bundleIdentifier": "com.mihrab.ezanvakti"` alanı Apple'da daha önce alınmışsa, örneğin `"com.adiniz.mihrabvakit"` şeklinde değiştirin.

---

## 2. Windows'tan iOS Derleme (.ipa) ve App Store'a Gönderme Komutları

PowerShell'i açıp proje klasörüne girin *(betik kısıtı nedeniyle `npx.cmd` kullanıyoruz)*:

```powershell
cd "C:\Users\LÜFER\.gemini\antigravity\scratch\mihrab-ezan-vakti"

# 1) Expo hesabınıza giriş yapın
npx.cmd eas-cli login

# 2) Projeyi Expo hesabınıza bağlayın (ilk seferde bir kez)
npx.cmd eas-cli init

# 3) Apple sunucularında üretim iOS (.ipa) paketini derleyin
# (İlk çalıştırmada Apple ID girişi isteyip sertifika ve provisioning profile'ı otomatik oluşturur)
npx.cmd eas-cli build --platform ios --profile production

# 4) Derleme bitince doğrudan App Store Connect / TestFlight'a gönderin
npx.cmd eas-cli submit --platform ios --latest
```

> **İpucu:** `eas submit` tamamlandıktan yaklaşık 10–15 dakika sonra derleme **App Store Connect → TestFlight** altında görünür. Önce kendi iPhone'unuzda TestFlight ile test edip ardından **İncelemeye Gönder (Submit for Review)** butonuna basabilirsiniz.

---

## 3. App Store Connect Kopyala-Yapıştır Metinleri (ASO Optimizasyonlu)

### Uygulama Adı (En fazla 30 karakter)
`Mihrab: Ezan Vakti & Takvim` *(27 karakter)*

### Alt Başlık / Subtitle (En fazla 30 karakter)
`Namaz Vakitleri, Kıble, Zikir` *(29 karakter)*

### Anahtar Kelimeler / Keywords (En fazla 100 karakter, boşluksuz virgülle)
`ezan,namaz,vakit,kıble,pusula,diyanet,imsakiye,ramazan,zikirmatik,kuran,kaza,hatim,hicri,dua,esma`

### Promosyon Metni (En fazla 170 karakter)
`Reklamsız, internetsiz ve Diyanet uyumlu ezan vakitleri. Klasik takvim yaprağı, canlı kıble pusulası, Kur’an sûreleri, Esmâü’l-Hüsnâ, hatim ve kaza takibi tek uygulamada.`

### Açıklama (Description)
```text
Mihrab: Ezan Vakti & Takvim, geleneksel duvar takvimi kültürünü modern, sade ve tamamen reklamsız bir iOS deneyimiyle birleştirir.

ÖNE ÇIKAN ÖZELLİKLER
• Çevrimdışı & Diyanet Uyumlu Vakitler: Türkiye'nin 81 ili, büyükşehir ilçeleri ve GPS konum desteğiyle internet bağlantısı olmadan hassas namaz vakitleri.
• Klasik Takvim Yaprağı: Miladi, Hicri ve Rumi tarih bir arada. Haftalık hızlı gün şeridi, günün ayeti, hadis-i şerifi, duası ve hikmetli sözü.
• Canlı Kıble Pusulası: Açılış ekranındaki anlık mini kıble göstergesi ve tam ekran sensörlü pusula ile Kâbe yönünü ve mesafesini hassas biçimde bulun.
• Kur’an Sûreleri, Esmâü’l-Hüsnâ & Hatim: Namaz sûreleri ve Âyetel Kürsî (Arapça, Türkçe okunuş, meal ve yazı boyutu ayarı), Esmâü’l-Hüsnâ’dan tek dokunuşla zikirmatik aktarımı ve 30 cüz hatim takibi.
• Kaza Namazı & İbadet Serisi: Günlük 5 vakit namaz çetelesi, 7 günlük seri özeti, kaza namazı ve oruç borcu takipçisi.
• Zikirmatik & Dini Günler: Dokunsal titreşimli zikirmatik, 7/30 günlük imsakiye çizelgesi, kandiller ve bayramlar için geri sayım.
• Yakındaki Camiler & Vakit Bildirimleri: Haritada en yakın camilere tek tıkla ulaşın, dilediğiniz vakitler için hatırlatma kurun.
• İki Özel Tema: Göz yormayan Klasik Kağıt (gündüz) ve Gece Sükûnu (koyu) teması.

GİZLİLİK VE SADE TASARIM
Mihrab hiçbir kişisel veri toplamaz, kullanıcı takibi yapmaz ve reklam göstermez. Konum bilginiz yalnızca cihazınızda vakit ve kıble hesabı için anlık kullanılır.
```

### App Store Connect Ayar Önerileri
- **Birincil Kategori:** Referans *(Reference)*
- **İkincil Kategori:** Yaşam Tarzı *(Lifestyle)*
- **Yaş Derecelendirmesi:** `4+`
- **App Privacy (Uygulama Gizliliği):** `Veri Toplanmıyor (Data Not Collected)`
- **İhracat Uyumluluğu (Export Compliance):** `app.json` içinde `ITSAppUsesNonExemptEncryption: false` tanımlı olduğu için Apple otomatik onaylar.
- **Konum İzni İnceleme Notu (App Review Notes):**
  > Uygulama konum iznini yalnızca cihaz üzerinde namaz vakitlerini ve kıble pusulasını hesaplamak için kullanır. İzin verilmeden de 81 il/ilçe listesinden manuel seçimle tüm özellikler eksiksiz çalışır. Hesap girişi gerekmez.
