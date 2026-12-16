import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    pg=await b.new_page(viewport={"width":390,"height":800},device_scale_factor=3); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(800)
    await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));const add=[[2,5],[12,5],[4,6],[110,6],[114,6]];add.forEach(([id,st],k)=>{const uid=900+k;s.units.push({uid,id,s:st,lvl:1,xp:0});s.squad[k+1]=uid});s.clr['vydos3']=1;localStorage.setItem('hds-braves-v1',JSON.stringify(s));}")
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.screenshot(path="home.png",clip={"x":0,"y":0,"width":390,"height":300})
    await pg.click('[data-a="world"][data-x="morn"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.wait_for_timeout(400)
    fp=await pg.query_selector('[data-a="fpick"]')
    if fp: await fp.click()
    await pg.wait_for_timeout(2500); await pg.screenshot(path="hd.png",clip={"x":0,"y":0,"width":390,"height":520})
    print(errs)
asyncio.run(main())
