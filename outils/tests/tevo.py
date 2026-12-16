import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    pg=await b.new_page(viewport={"width":390,"height":800},device_scale_factor=2); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds2/index.html"); await pg.wait_for_timeout(800)
    await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));const u=s.units[0];u.lvl=999;s.zel=9e6;for(const k in s.mats)s.mats[k]=999;s.mats.larme=999;const d=JSON.parse(JSON.stringify(u));d.u=99999;d.lvl=1;s.units.push(d);localStorage.setItem('hds-braves-v1',JSON.stringify(s));}")
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.click('#nav button[data-v="unites"]'); await pg.wait_for_timeout(500)
    uid=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hds-braves-v1')).units[0].u"); await pg.click(f'.ugrid [data-x="{uid}"]'); await pg.wait_for_timeout(400)
    await pg.click('#sheet [data-a="evo"]'); await pg.wait_for_timeout(400)
    await pg.click('#sheet [data-a="evoGo"]'); await pg.wait_for_timeout(700)
    await pg.screenshot(path="/tmp/shots/evo0.png"); await pg.wait_for_timeout(2200)
    await pg.screenshot(path="/tmp/shots/evo.png"); print(errs)
asyncio.run(main())
