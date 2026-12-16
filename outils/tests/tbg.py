import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    pg=await b.new_page(viewport={"width":390,"height":800},device_scale_factor=2); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(800)
    await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(600)
    await pg.click('[data-a="world"][data-x="morn"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="fpick"][data-x="morn|0|0"]'); await pg.wait_for_timeout(2000)
    await pg.screenshot(path="bg.png"); print(errs)
asyncio.run(main())
