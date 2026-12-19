import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        ctx = await b.new_context(viewport={"width":390,"height":800}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(3000)
        sv = json.loads(await pg.evaluate("localStorage.getItem('hds-braves-v1')"))
        print("units", sv["units"][:2], sv.get("squad"))
        u0 = sv["units"][0]; ids=[1,12,14,3,10,22]
        for k,i in enumerate(ids): sv["units"].append(dict(u0, u=900+k, id=i, s=4))
        sv["squad"]=[u0["u"],900,901]; sv["teams"]=[sv["squad"][:],[],[],[]]; sv["noCloud"]=1
        await pg.close(); pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("localStorage.setItem('hds-braves-v1', %s)" % json.dumps(json.dumps(sv))); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{document.getElementById('modal').hidden=true}")
        await pg.click('#nav button[data-v="unites"]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/team1.png")
        cells = await pg.query_selector_all('#view .squad > div')
        r0 = await cells[0].bounding_box(); r2 = await cells[2].bounding_box(); r4 = await cells[4].bounding_box()
        async def drag(a,c):
            await pg.mouse.move(a['x']+a['width']/2, a['y']+a['height']/2); await pg.mouse.down()
            for t in range(1,11): await pg.mouse.move(a['x']+a['width']/2+(c['x']-a['x'])*t/10, a['y']+a['height']/2+(c['y']-a['y'])*t/10)
            await pg.mouse.up(); await pg.wait_for_timeout(400)
        order = lambda: pg.evaluate("JSON.parse(localStorage.getItem('hds-braves-v1')).squad")
        print("avant", await order()); pg.on("console", lambda m: print("LOG", m.text))
        await pg.evaluate("()=>{const c=document.querySelector(\"#view .squad > div\");c.addEventListener(\"pointerdown\",e=>console.log(\"pd\",e.pointerType));addEventListener(\"pointermove\",e=>console.log(\"pm\",e.clientX),{once:true})}")
        await drag(r0,r2); print("0->2", await order(), "modal hidden:", await pg.is_hidden('#modal'))
        cells = await pg.query_selector_all('#view .squad > div'); r0=await cells[0].bounding_box(); r4=await cells[4].bounding_box()
        await drag(r0,r4); print("0->vide", await order())
        cdp = await ctx.new_cdp_session(pg)
        cells = await pg.query_selector_all('#view .squad > div'); a=await cells[0].bounding_box(); c=await cells[1].bounding_box()
        x0,y0=a['x']+a['width']/2,a['y']+a['height']/2
        await cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":x0,"y":y0}]})
        for t in range(1,13): await cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":x0+(c['x']-a['x'])*t/12,"y":y0+t}]}); await pg.wait_for_timeout(16)
        await cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]}); await pg.wait_for_timeout(400)
        print("tactile 0->1", await order())
        # gérer l'équipe
        await pg.click('[data-a="tman"]'); await pg.wait_for_timeout(300)
        await pg.click('#view .ugrid [data-a="unit"][data-x="905"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/team2.png")
        await pg.click('[data-a="tplace"][data-x="905:0"]'); await pg.wait_for_timeout(300); print("905 chef", await order())
        await pg.click('#view .ugrid [data-a="unit"][data-x="905"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="tplace"][data-x="905:4"]'); await pg.wait_for_timeout(300); print("905 -> fin", await order())
        await pg.click('#view .ugrid [data-a="unit"][data-x="905"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="tunset"]'); await pg.wait_for_timeout(300); print("905 retiré", await order())
        # tap simple sur une place marche encore
        await pg.click('#view .squad [data-a="slot"][data-i="1"]'); await pg.wait_for_timeout(300); print("slot tap sec:", await pg.inner_text('#view .sec >> nth=1'))
        await pg.screenshot(path="/home/claude/test/team3.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
