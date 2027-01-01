# Kur'an mağaza görselleri: magaza_gorselleri.py'nin çerçevesi, simülatörün gerçek ekranıyla
# python3 gorsel.py <font klasörü> <simülatör görüntüleri> <çıktı>
import sys, pathlib, re
from PIL import Image
F, SRC, OUT = sys.argv[1:4]
k = (pathlib.Path(__file__).parent.parent / "magaza_gorselleri.py").read_text()
k = k.split("SRC=sys.argv[1]")[0].replace("F='/home/claude/magaza/fonts/'", f"F={F + '/'!r}")
exec(k)
def phone_kaynagi(ad):
    s = Image.open(f"{SRC}/{ad}.png").convert("RGB")           # 1320x2868
    s = s.crop((0, 186, s.width, s.height)); p = f"/tmp/_{ad}.png"
    s.resize((1290, 2619), Image.LANCZOS).save(p); return p
pathlib.Path(OUT).mkdir(parents=True, exist_ok=True)
slide(phone_kaynagi("iphone-02"), "Kur’an-ı Kerim", "114 sûre, kitap sayfasında", f"{OUT}/04-kuran-kitap.png", 4)
slide(phone_kaynagi("iphone-05"), "Türkçe Meal", "Her ayetin altında anlamı", f"{OUT}/05-kuran-meal.png", 9)
for a, b in (("ipad-03", "mihrab-ipad-3-kuran.png"), ("ipad-04", "mihrab-ipad-4-meal.png")): Image.open(f"{SRC}/{a}.png").convert("RGB").save(f"{OUT}/{b}")
