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
    await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.wait_for_timeout(400)
    fp=await pg.query_selector('[data-a="fpick"]')
    if fp: await fp.click()
    await pg.wait_for_timeout(1500)
    await pg.click('#bauto')
    for k in range(40):
      await pg.screenshot(path=f"/tmp/f{k:02d}.png",clip={"x":60,"y":150,"width":220,"height":200}); await pg.wait_for_timeout(90)
    print(errs)
asyncio.run(main())
