import asyncio
from playwright.async_api import async_playwright
async def run(pg, z, tag):
    await pg.click('#nav [data-v="monde"]'); await pg.wait_for_timeout(300)
    w=z.split('|')[0]
    await pg.click(f'[data-a="world"][data-x="{w}"]'); await pg.click(f'[data-a="zone"][data-x="{z}"]'); await pg.wait_for_timeout(300)
    await pg.click(f'[data-a="fpick"][data-x="{z}|-1"]'); await pg.wait_for_timeout(1200)
    await pg.click('#bauto')
    shots=0; txts=[]
    for i in range(160):
        await pg.wait_for_timeout(500)
        if await pg.is_hidden('#battle'): break
        t=await pg.inner_text('#cutin'); bw=await pg.inner_text('#bw')
        if t and t not in txts: txts.append(t.replace('\n',' / '))
        if bw.startswith('Vague 3') and shots<1: await pg.wait_for_timeout(600); await pg.screenshot(path=f"/home/claude/test/{tag}3.png"); shots+=1
    print(tag, txts)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));for(const w of ['morn','strates'])for(let z=0;z<3;z++)S.clr[w+z]=1;S.clr['morn3']=1;S.units.forEach(u=>{u.lvl=25});localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await run(pg,'morn|3','m'); await pg.wait_for_timeout(1500)
        if await pg.is_visible('[data-a="close"]'): await pg.click('[data-a="close"]')
        await run(pg,'strates|3','s')
        print(errs); await b.close()
asyncio.run(main())
