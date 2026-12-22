# Geliştirme önizlemesi: açılış, tanıtım sayfaları, ana ekran, bildirim ayarları
import asyncio, os
from playwright.async_api import async_playwright
OUT = os.environ.get("OUT", "/tmp/onizleme"); os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="tr-TR",
                                  timezone_id="Europe/Istanbul", is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        await pg.goto("http://localhost:8080/"); await pg.wait_for_timeout(1300)
        await pg.screenshot(path=f"{OUT}/0-acilis.png"); print("ok acilis")
        await pg.wait_for_timeout(2600)
        for i in range(1, 5):
            await pg.screenshot(path=f"{OUT}/{i}-tanitim.png"); print("ok", i)
            btn = "Başla" if i == 4 else "Devam"
            await pg.get_by_text(btn, exact=True).last.click(); await pg.wait_for_timeout(900)
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f"{OUT}/5-ana.png"); print("ok ana")
        await pg.mouse.wheel(0, 1400); await pg.wait_for_timeout(800)
        await pg.screenshot(path=f"{OUT}/6-ana-alt.png")
        await pg.get_by_text("İbadet", exact=True).last.click(); await pg.wait_for_timeout(800)
        await pg.get_by_text("Ayarlar", exact=True).last.click(); await pg.wait_for_timeout(800)
        await pg.mouse.wheel(0, 700); await pg.wait_for_timeout(800)
        await pg.screenshot(path=f"{OUT}/7-ayarlar.png"); print("ok ayarlar")
        await pg.get_by_text("Kur’an", exact=True).last.click(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=f"{OUT}/8-kuran.png"); print("ok kuran")
        await pg.mouse.wheel(0, 500); await pg.wait_for_timeout(600)
        await pg.screenshot(path=f"{OUT}/9-kuran-alt.png")
        await pg.mouse.wheel(0, -2000); await pg.wait_for_timeout(400)
        await pg.get_by_text("Tecvid", exact=True).last.click(); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f"{OUT}/10-tecvid.png"); print("ok tecvid")
        await b.close()
asyncio.run(main())
