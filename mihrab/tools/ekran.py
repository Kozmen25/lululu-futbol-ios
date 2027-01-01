# App Store ekran görüntüleri: web derlemesini 6.9" iPhone boyutunda (1320x2868) çeker
import asyncio, os
from playwright.async_api import async_playwright
OUT = os.environ.get("OUT", "ekran"); os.makedirs(OUT, exist_ok=True)
IPAD = os.environ.get("DEVICE") == "ipad"
VP = {"width": 1032, "height": 1376} if IPAD else {"width": 440, "height": 956}; DSF = 2 if IPAD else 3
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport=VP, device_scale_factor=DSF, locale="tr-TR", permissions=["geolocation"],
                                  geolocation={"latitude": 41.0082, "longitude": 28.9784},
                                  timezone_id="Europe/Istanbul", is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        await pg.goto("http://localhost:8080/", wait_until="networkidle"); await pg.wait_for_timeout(3000)
        HIDE = """() => { for (const el of document.querySelectorAll('div')) {
            if (el.childElementCount === 0) continue;
            const t = el.innerText || '';
            if (t.startsWith('Web önizleme') || (t.includes('Web önizleme') && t.length < 120 && el.parentElement && (el.parentElement.innerText||'').length > 200)) { el.style.display = 'none'; } } }"""
        WIDE = """() => { for (const el of document.querySelectorAll('div')) { if (getComputedStyle(el).maxWidth === '430px') el.style.maxWidth = 'none'; } }"""
        async def shot(name):
            await pg.wait_for_timeout(1500); await pg.evaluate(HIDE)
            if IPAD: await pg.evaluate(WIDE)
            await pg.wait_for_timeout(300); await pg.screenshot(path=f"{OUT}/{name}.png"); print("ok", name)
        await shot("1-vakitler")
        for i, label in enumerate(["Kıble", "Kur’an", "Takvim", "İbadet"], start=2):
            await pg.get_by_text(label, exact=True).last.click()
            await shot(f"{i}-{label}")
        await b.close()
asyncio.run(main())
