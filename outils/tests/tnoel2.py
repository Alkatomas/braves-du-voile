import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    pg=await b.new_page(viewport={"width":390,"height":900}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    async def fix(route):
      body=open('/home/claude/hds/art.js').read()+'\n'
      await route.fulfill(body=body,content_type="application/javascript")
    await pg.route("**/art.js",fix)
    await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(800)
    await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));s.gems=500;s.ev=s.ev||{};s.ev.flo=2000;localStorage.setItem('hds-braves-v1',JSON.stringify(s));}")
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.click('#nav button[data-v="invoc"]'); await pg.wait_for_timeout(500)
    for k in range(10):
      await pg.click('[data-a="pull"][data-x="noel"]'); await pg.wait_for_timeout(1600)
    await pg.screenshot(path="noel.png",full_page=False)
    s=await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));return [s.gems,s.ev.flo,s.ev.np,s.units.map(u=>u.id).filter(i=>i>=110)]}")
    print(s, errs)
asyncio.run(main())
