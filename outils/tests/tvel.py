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
    await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));s.clr=s.clr||{};s.clr['vydos3']=1;s.en={v:120,t:Date.now()};localStorage.setItem('hds-braves-v1',JSON.stringify(s));}")
    await pg.reload(); await pg.wait_for_timeout(900)
    t=await pg.inner_text('#view'); print('Velaris' in t)
    await pg.click('[data-a="world"][data-x="velaris"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="zone"][data-x="velaris|0"]'); await pg.wait_for_timeout(400)
    fp=await pg.query_selector('[data-a="fpick"]')
    if fp: await fp.click()
    await pg.wait_for_timeout(2000); await pg.screenshot(path="vel.png",clip={"x":0,"y":0,"width":390,"height":420})
    await pg.click('#bauto'); await pg.wait_for_timeout(500)
    print(errs)
asyncio.run(main())
