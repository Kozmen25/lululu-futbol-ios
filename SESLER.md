# Lülülü Futbol — Sesler ve müzik

Oyundaki tüm ses efektleri ve menü müziği **Web Audio API ile kodda, çalışma anında üretilir** (`www/index.html` içindeki `SFX` nesnesi).
Pakette hiçbir ses dosyası (mp3/wav) yoktur; bu yüzden üçüncü taraf lisansı veya atıf gerekmez. Tüm sesler bu projeye özgüdür.

| Ses | Fonksiyon | Ne zaman çalar |
|---|---|---|
| Hakem düdüğü (tek, uzun) | `SFX.whistle()` | Geri sayım bitince başlama, altın gol |
| Maç sonu üçlü düdük | `SFX.whistle('fulltime')` | Maç bitince |
| 3-2-1 bipi | `SFX.countBeep(n)` | Maç öncesi geri sayım |
| Son 5 saniye tik | `SFX.tick()` | Süre 5 sn ve altına inince her saniye |
| Alçak / yüksek şut | `SFX.kickLow()`, `SFX.kickHigh()` | Vuruşlar |
| Top sekmesi, direk | `SFX.bounce()`, `SFX.post()` | Fizik çarpışmaları |
| Gol + tribün coşkusu | `SFX.goal()`, `SFX.goalCrowdCelebration()` | Gol, penaltı golü |
| Stadyum ambiyansı | `SFX.startStadiumAmbience()` | Maç boyunca |
| Galibiyet / beraberlik / mağlubiyet | `SFX.matchEnd(result)` | Sonuç ekranı |
| Ödül (altın şıngırtısı) | `SFX.reward()` | Görev, satın alma, sandık, çark, günlük ödül, başarım |
| Menü müziği (stadyum marşı: davul, alkış, bando, tribün tezahüratı) | `SFX.startMusic()` / `SFX.stopMusic()` | Yalnızca ana menüde, kısık sesle; maçta durur |
| Maç spikeri | `SFX.startCommentary()`, `SFX.commentGoal()` | Maç sırasında arkadan, 5-11 sn arayla; golde ayrı bir anons |
| Süper güç sesleri | `SFX.freeze()`, `fireball()`, `bomb()` vb. | Güç kullanımı |

## Ayarlar
- Üstteki 🔊 düğmesi ve Ayarlar > "Oyun & Tribün Sesleri" tüm sesi açar/kapatır; seçim cihazda saklanır (`lululu_sound_on`).
- Ayarlar > "Menü Müziği" yalnızca müziği açar/kapatır (`lululu_music_on`).
- Ayarlar > "Maç Spikeri" spikeri açar/kapatır (`lululu_commentary_on`).
- Ayarlar > "Dokunsal Titreşim" artık gerçekten titreşimi kapatıyor.

## iOS notları
- `navigator.audioSession.type = 'ambient'` (iOS 17+): sessiz düğmesine uyar, kullanıcının dinlediği müziği kesmez.
- Uygulama arka plana geçince ses durur (`visibilitychange`), geri gelince devam eder.
- Tüm sesler tek bir sıkıştırıcıdan geçer; aynı anda çok ses çalınca cızırtı olmaz.
- iPhone'da `navigator.vibrate` yoktur. `haptic()` fonksiyonu, `@capacitor/haptics` eklentisi kurulursa onu otomatik kullanır; kurulu değilse sessizce hiçbir şey yapmaz.

## Spiker ses dosyaları
- Spiker, `www/audio/spiker-1.mp3` … `spiker-6.mp3`, `spiker-gol.mp3`, `spiker-son.mp3` (son 10 saniye) ve `spiker-buz.mp3` (rakip donunca) dosyalarını çalar. Dosya yoksa kod sessizce atlar, oyun etkilenmez.
- Olay anonsları (`SFX.commentEvent('son' | 'buz')`) spiker konuşurken araya girmez ve en az 2,5 saniye arayla çalar.
- 2026-12-12: Dokuz cümlelik kayıt tek seferde ElevenLabs'te üretildi (ses: selfmantrend, model eleven_v4, akış jkY4BrMBW8T1Lr4zaJxf). Kesim zamanları (saniye): spiker-1 0.04–1.40, spiker-2 1.86–4.20, spiker-3 4.68–7.12, spiker-4 7.64–9.58, spiker-5 10.04–11.86, spiker-6 12.06–13.86, spiker-gol 13.97–17.56, spiker-son 17.72–19.88, spiker-buz 20.30–22.24. Kesimde ses seviyesi eşitlenir (loudnorm -16 LUFS), 96 kbps mono mp3 yapılır.
- Kaynak: oyun sahibinin kendi ElevenLabs ses klonu ("selfmantrend"), sahibinin ücretli ElevenLabs Creator planıyla üretildi (ticari kullanım dahil). Başka bir kaynaktan ses eklenmez.

## Spiker sesleri nasıl üretilir (SesLab)
- Satırlar: `tools/spiker/lines.json` (her satır ayrı dosya: spiker-1..6, gol, son, buz, penalti, calim).
- Üretim GitHub Actions'ta çalışır (`.github/workflows/spiker-sesleri.yml`): `oyun-iyilestirme` dalında `tools/spiker/calistir.txt` değişince tetiklenir.
- Anahtar yalnızca repo gizli değişkeni `SESLAB_API_KEY` içindedir; koda yazılmaz.
- Ses: SesLab klonu "selfmantrend", her satır tek üretim. Çıktılar baş/son sessizliği kırpılıp ses seviyesi eşitlenerek `www/audio/` içine yazılır.
