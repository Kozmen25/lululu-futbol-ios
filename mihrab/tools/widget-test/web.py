# Uygulamanın şehir bilinmiyor / biliniyor ekranlarını web derlemesinde çeker
import asyncio, os
from playwright.async_api import async_playwright
OUT = "/tmp/web-test"; os.makedirs(OUT, exist_ok=True)
async def run(b, name, **k):
    ctx = await b.new_context(viewport={"width": 402, "height": 874}, device_scale_factor=2, locale="tr-TR",
                              timezone_id="Europe/Istanbul", is_mobile=True, has_touch=True, **k)
    pg = await ctx.new_page()
    await pg.goto("http://localhost:8080/"); await pg.wait_for_timeout(4500)
    for i in range(4):
        if i == 2: await pg.screenshot(path=f"{OUT}/{name}-tanitim.png")
        await pg.get_by_text("Başla" if i == 3 else "Devam", exact=True).last.click(); await pg.wait_for_timeout(900)
    await pg.screenshot(path=f"{OUT}/{name}-ana.png")
    if name == "izinsiz":
        assert await pg.get_by_text("Hangi şehirdesin?").count() == 1
        for t in ("Kıble", "Takvim"):
            await pg.get_by_text(t, exact=True).last.click(); await pg.wait_for_timeout(600)
            assert await pg.get_by_text("Hangi şehirdesin?").count() == 1, t
        await pg.get_by_text("Listeden seç", exact=True).last.click(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=f"{OUT}/{name}-liste.png")
        await pg.locator("input").first.fill("bart"); await pg.wait_for_timeout(500)
        await pg.get_by_text("Bartın", exact=True).first.click(); await pg.wait_for_timeout(1000)
        await pg.get_by_text("Vakitler", exact=True).last.click(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=f"{OUT}/{name}-bartin.png")
    print(name, await pg.evaluate("JSON.stringify(localStorage)"))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await run(b, "izinsiz")
        await run(b, "izinli", permissions=["geolocation"], geolocation={"latitude": 41.636, "longitude": 32.34})
        await b.close()
asyncio.run(main())
