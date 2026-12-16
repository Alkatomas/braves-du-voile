import asyncio, json
from playwright.async_api import async_playwright
DB={"saves":{}, "scores":{}, "logins":[]}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        async def h(route):
            r=route.request; u=r.url; body=r.post_data
            if "/auth/v1/" in u:
                return await route.fulfill(status=200, content_type="application/json", body=json.dumps({"access_token":"AT","refresh_token":"RT","expires_in":3600,"user":{"id":"u1","user_metadata":{"pseudo":"berzy"}}}))
            t=u.split("/rest/v1/")[1].split("?")[0]
            if r.method=="POST":
                d=json.loads(body)
                if t=="logins": DB["logins"].append(d)
                elif t in DB: DB[t][d.get("user_id") or d.get("id")]=d
                return await route.fulfill(status=201, body="")
            if t=="saves": return await route.fulfill(status=200, content_type="application/json", body=json.dumps([{"data":v["data"],"updated_at":v["updated_at"]} for v in DB["saves"].values()]))
            if t=="scores": return await route.fulfill(status=200, content_type="application/json", body=json.dumps([{"pseudo":"mael","raid":2233842,"prog":40,"wins":300,"lvl":50}]+list(DB["scores"].values())))
            return await route.fulfill(status=200, body="[]")
        await pg.route("https://mock.supabase.co/**", h)
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/test/hdsT/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-a="nav"][data-x="plus"]'); await pg.wait_for_timeout(300)
        await pg.fill('#cpse','berzy'); await pg.fill('#cpwd','secret12'); await pg.click('[data-a="cloudUp"]'); await pg.wait_for_timeout(1200)
        print("saves:", list(DB["saves"].keys()), "scores:", list(DB["scores"].values())[:1], "logins:", len(DB["logins"]))
        await pg.click('[data-a="cloudBoard"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/cloud.png", full_page=True)
        print("errors:", errs); await b.close()
asyncio.run(main())
