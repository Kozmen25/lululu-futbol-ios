# Önizleme + mağaza görseli kaynakları: açılış, tanıtım, açık/gece modu ekranları
import asyncio, os
from playwright.async_api import async_playwright
OUT = os.environ.get("OUT", "/tmp/onizleme"); os.makedirs(OUT, exist_ok=True)
async def shot(pg, name):
    await pg.screenshot(path=f"{OUT}/{name}.png"); print("ok", name)
async def tab(pg, t):
    await pg.get_by_text(t, exact=True).last.click(); await pg.wait_for_timeout(1000)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 430, "height": 932}, device_scale_factor=3, locale="tr-TR", permissions=["geolocation"],
                                  geolocation={"latitude": 41.0082, "longitude": 28.9784},
                                  timezone_id="Europe/Istanbul", is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        await pg.goto("http://localhost:8080/"); await pg.wait_for_timeout(600)
        await shot(pg, "00-acilis-erken")
        await pg.wait_for_timeout(1000); await shot(pg, "01-acilis")
        await pg.wait_for_timeout(2400)
        await shot(pg, "02-tanitim")
        for i in range(4):
            btn = "Başla" if i == 3 else "Devam"
            await pg.get_by_text(btn, exact=True).last.click(); await pg.wait_for_timeout(700)
        await pg.wait_for_timeout(1200)
        await shot(pg, "10-ana-acik")
        await tab(pg, "İbadet"); await shot(pg, "11-zikir-acik")
        await tab(pg, "Vakitler")
        await pg.get_by_label("Temayı değiştir").first.click(); await pg.wait_for_timeout(1200)
        await shot(pg, "20-ana-gece")
        await pg.mouse.wheel(0, 700); await pg.wait_for_timeout(800); await shot(pg, "21-ana-gece-alt")
        await pg.mouse.wheel(0, -3000); await pg.wait_for_timeout(500)
        await tab(pg, "İbadet"); await shot(pg, "22-zikir-gece")
        await pg.mouse.wheel(0, 500); await pg.wait_for_timeout(600); await shot(pg, "23-zikir-gece-alt")
        await pg.mouse.wheel(0, -3000)
        for _ in range(4):
            await pg.get_by_text("Zikirmatik", exact=True).last.click(); await pg.wait_for_timeout(150)
        await pg.get_by_label("Zikir sayacını artır").first.click(); await pg.wait_for_timeout(300)
        await pg.get_by_text("Ayarlar", exact=True).last.click(); await pg.wait_for_timeout(800)
        await pg.mouse.wheel(0, 600); await pg.wait_for_timeout(800); await shot(pg, "24-ayarlar-gece")
        await pg.mouse.wheel(0, 600); await pg.wait_for_timeout(800); await shot(pg, "25-ayarlar-gece-alt")
        await pg.mouse.wheel(0, 900); await pg.wait_for_timeout(600)
        await pg.get_by_text("Widget nasıl eklenir?", exact=True).last.click(); await pg.wait_for_timeout(500)
        await pg.mouse.wheel(0, 400); await pg.wait_for_timeout(600); await shot(pg, "25b-kilit-widget")
        await pg.mouse.wheel(0, -4000); await pg.wait_for_timeout(400)
        await pg.mouse.wheel(0, 900); await pg.wait_for_timeout(500)
        await pg.get_by_text("Vakit girince çalacak ses", exact=True).last.click(); await pg.wait_for_timeout(900); await shot(pg, "25c-ses-secimi")
        await pg.mouse.wheel(0, 1200); await pg.wait_for_timeout(600); await shot(pg, "25d-ses-secimi-alt")
        await pg.get_by_label("Kapat").last.click(); await pg.wait_for_timeout(600)
        await tab(pg, "Kur’an"); await shot(pg, "26-kuran-gece")
        await pg.get_by_text("Tecvid", exact=True).last.click(); await pg.wait_for_timeout(900); await shot(pg, "27-tecvid-gece")
        await tab(pg, "Kıble"); await shot(pg, "28-kible-gece")
        await tab(pg, "Takvim"); await shot(pg, "29-takvim-gece")
        # Mağaza görselleri: üstte 59 pt durum çubuğu için yer bırakan görünüm (1290x2619)
        ctx2 = await b.new_context(viewport={"width": 430, "height": 873}, device_scale_factor=3, locale="tr-TR", permissions=["geolocation"],
                                  geolocation={"latitude": 41.0082, "longitude": 28.9784},
                                   timezone_id="Europe/Istanbul", is_mobile=True, has_touch=True)
        g = await ctx2.new_page()
        await g.goto("http://localhost:8080/"); await g.wait_for_timeout(3500)
        for i in range(4):
            btn = "Başla" if i == 3 else "Devam"
            await g.get_by_text(btn, exact=True).last.click(); await g.wait_for_timeout(600)
        await g.wait_for_timeout(1200)
        await g.get_by_label("Temayı değiştir").first.click(); await g.wait_for_timeout(1200)
        await shot(g, "m1-vakitler")
        await tab(g, "İbadet")
        for _ in range(7):
            await g.get_by_label("Zikir sayacını artır").first.click(); await g.wait_for_timeout(120)
        await g.wait_for_timeout(500); await shot(g, "m3-zikir")
        await g.get_by_text("Ayarlar", exact=True).last.click(); await g.wait_for_timeout(800)
        await g.mouse.wheel(0, 640); await g.wait_for_timeout(900); await shot(g, "m2-ezan")
        await tab(g, "Kur’an"); await shot(g, "m4-kuran")
        await tab(g, "Kıble")
        # Yalnızca web önizlemesinde görünen bilgi kartını gizle (cihazda bu kart yok)
        await g.evaluate("""() => { for (const el of document.querySelectorAll('div')) {
            if (el.children.length < 4 && el.textContent && el.textContent.startsWith('Web önizleme')) { const c = el.parentElement; (c || el).style.display = 'none'; } } }""")
        await g.wait_for_timeout(300); await shot(g, "m5-kible")
        await tab(g, "Takvim"); await shot(g, "m6-takvim")
        await b.close()
asyncio.run(main())
