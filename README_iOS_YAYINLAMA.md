# Lülülü Futbol — iOS (App Store) Derleme & Yayınlama Rehberi

Bu proje **Capacitor (WKWebView)** tabanlı olarak iOS'ta tam ekran, yatay (Landscape) ve çoklu dokunmatik (Multi-Touch) çalışacak şekilde yapılandırılmıştır.

## Adım Adım Xcode'a Aktarma
1. Bu klasörde terminali açıp bağımlılıkları kurun:
   ```bash
   npm install
   npx cap add ios
   npx cap sync ios
   npx cap open ios
   ```
2. Xcode'da **App** hedefini seçin:
   - **Signing & Capabilities** → Apple Developer Team hesabınızı seçin (`com.lululufutbol.app`).
   - **General → Device Orientation** → sadece **Landscape Left** ve **Landscape Right** işaretleyin.
   - **Requires full screen** kutucuğunu işaretleyin.
3. iPhone'unuzda **▶ Run** ile test edip **Product → Archive → Distribute App → App Store Connect** adımıyla yayınlayın.
