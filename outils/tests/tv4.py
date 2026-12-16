import asyncio
from playwright.async_api import async_playwright
async def setup(b,vw,vh):
    pg=await b.new_page(viewport={"width":vw,"height":vh},device_scale_factor=1.5); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds2/index.html"); await pg.wait_for_timeout(800)
    await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));s.gems=500;const u=s.units[0];u.lvl=999;s.zel=9e6;for(const k in s.mats)s.mats[k]=999;const d=JSON.parse(JSON.stringify(u));d.u=99999;d.lvl=1;s.units.push(d);localStorage.setItem('hds-braves-v1',JSON.stringify(s));}")
    await pg.reload(); await pg.wait_for_timeout(900); return pg,errs
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    pg,errs=await setup(b,390,800)
    await pg.click('#nav button[data-v="invoc"]'); await pg.wait_for_timeout(500)
    await pg.click('[data-a="pull"][data-x="11"]'); last=0
    for t in [900,1300,1700,2100,2600,3300,4400]:
      await pg.wait_for_timeout(t-last); last=t; await pg.screenshot(path=f"/tmp/shots/c{t}.png")
    print(errs); return
    pg2,e2=await setup(b,720,780)
    await pg2.click('#nav button[data-v="unites"]'); await pg2.wait_for_timeout(500)
    uid=await pg2.evaluate("()=>JSON.parse(localStorage.getItem('hds-braves-v1')).units[0].u")
    await pg2.click(f'.ugrid [data-x="{uid}"]'); await pg2.wait_for_timeout(400)
    await pg2.click('#sheet [data-a="evo"]'); await pg2.wait_for_timeout(400)
    await pg2.click('#sheet [data-a="evoGo"]'); await pg2.wait_for_timeout(1300)
    await pg2.screenshot(path="/tmp/shots/f0.png"); await pg2.wait_for_timeout(3600)
    await pg2.screenshot(path="/tmp/shots/f1.png")
    print(errs,e2)
asyncio.run(main())
