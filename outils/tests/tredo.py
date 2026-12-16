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
    await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));s.gems=500;s.zel=900000;localStorage.setItem('hds-braves-v1',JSON.stringify(s));}")
    await pg.reload(); await pg.wait_for_timeout(1000)
    await pg.screenshot(path="/tmp/shots/home.png")
    await pg.click('#nav button[data-v="invoc"]'); await pg.wait_for_timeout(600)
    await pg.screenshot(path="/tmp/shots/invoc.png")
    await pg.click('[data-a="pull"][data-x="11"]')
    for t in [300,900,1500,2100,2700,3300]:
      await pg.wait_for_timeout(300 if t==300 else 600); await pg.screenshot(path=f"/tmp/shots/b{t}.png")
    await pg.wait_for_timeout(1200); await pg.screenshot(path="/tmp/shots/brev.png")
    await pg.mouse.click(200,400); await pg.wait_for_timeout(600)
    for k in range(3):
      await pg.click('[data-a="pull"][data-x="11"]'); await pg.wait_for_timeout(300); await pg.click('.bx-skip'); await pg.wait_for_timeout(1300); await pg.mouse.click(200,400); await pg.wait_for_timeout(500)
    await pg.click('#nav button[data-v="unites"]'); await pg.wait_for_timeout(600)
    await pg.screenshot(path="/tmp/shots/unites.png", full_page=False)
    first = await pg.query_selector('.squad [data-a="unit"], .ugrid [data-a="unit"]')
    await first.click(); await pg.wait_for_timeout(500)
    await pg.screenshot(path="/tmp/shots/sheet.png")
    await pg.click('#sheet [data-a="fuse"]'); await pg.wait_for_timeout(500)
    await pg.click('[data-a="fall"]'); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{document.querySelector('#sheet').scrollTop=600}")
    await pg.wait_for_timeout(200)
    c=await pg.query_selector_all('#sheet .ugrid [data-a="fsel"]:not(.sel)')
    if c: await c[-1].click(); await pg.wait_for_timeout(300)
    print("scroll after select:", await pg.evaluate("()=>document.querySelector('#sheet').scrollTop"))
    await pg.screenshot(path="/tmp/shots/fuse.png")
    print("errors:", errs)
asyncio.run(main())
