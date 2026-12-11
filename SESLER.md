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
- Spiker, `www/audio/spiker-1.mp3` … `spiker-6.mp3` ve `spiker-gol.mp3` dosyalarını çalar. Bu dosyalar henüz eklenmedi; yokken kod sessizce atlar, oyun etkilenmez.
- Kaynak: oyun sahibinin kendi ElevenLabs ses klonu ("selfmantrend"), sahibinin ücretli ElevenLabs Creator planıyla üretildi (ticari kullanım dahil). Başka bir kaynaktan ses eklenmez.
