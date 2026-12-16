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
    # équipe costaude : 6 unités 6★ niv 100
    await pg.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));const ids=[1,2,5,7,8,13];s.units=s.units||[];let uid=9000;s.squad=[];for(const id of ids){const u={u:uid++,id,s:%s,lvl:%s,xp:0};s.units.push(u);s.squad.push(u.u);}localStorage.setItem('hds-braves-v1',JSON.stringify(s));}""" % (STARS, LVL))
    await pg.reload(); await pg.wait_for_timeout(800)
    await pg.click('#nav [data-v="donj"]'); await pg.wait_for_timeout(400)
    await pg.screenshot(path="/tmp/shots/r_donj.png")
    await pg.click('[data-x="raid"]'); await pg.wait_for_timeout(1500)
    await pg.screenshot(path="/tmp/shots/r_view.png", full_page=True)
    await pg.click('[data-a="raidgo"]'); await pg.wait_for_timeout(300)
    await pg.fill('#rnm','Berzy'); await pg.screenshot(path="/tmp/shots/r_name.png")
    await pg.click('[data-a="rnmok"]'); await pg.wait_for_timeout(400)
    await pg.get_by_text("Sans ami").click(); await pg.wait_for_timeout(2500)
    await pg.screenshot(path="/tmp/shots/r_bat.png")
    await pg.click('#bspd'); await pg.click('#bspd'); await pg.click('#bauto')
    for i in range(80):
      await pg.wait_for_timeout(1500)
      st=await pg.evaluate("()=>{const m=document.querySelector('#modal');return [!m.hidden, document.querySelector('#battle').hidden]}")
      if i==8: await pg.screenshot(path="/tmp/shots/r_mid.png")
      if st[1]: break
    await pg.wait_for_timeout(800)
    await pg.screenshot(path="/tmp/shots/r_end.png")
    print(await pg.evaluate("()=>JSON.parse(localStorage.getItem('hds-braves-v1')).raid"))
    print(errs)
asyncio.run(main())
