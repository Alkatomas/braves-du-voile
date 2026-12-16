import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    pg=await b.new_page(viewport={"width":390,"height":800}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(800)
    await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));s.prog=s.prog||{};localStorage.setItem('hds-braves-v1',JSON.stringify(s));}")
    btn=await pg.query_selector('[data-a="world"]'); await btn.click(); await pg.wait_for_timeout(500)
    z=await pg.query_selector('[data-a="zone"]'); await z.click(); await pg.wait_for_timeout(600); await pg.get_by_text("Sans ami").click(); await pg.wait_for_timeout(2500)
    await pg.screenshot(path="/tmp/shots/bat.png"); print(errs)
asyncio.run(main())
