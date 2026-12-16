import asyncio, json
from playwright.async_api import async_playwright
CHK = """()=>[...document.querySelectorAll('#modal img, #view img')].filter(i=>i.getAttribute('src')&&(!i.complete||!i.naturalWidth)).map(i=>i.getAttribute('src'))"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    pg=await b.new_page(viewport={"width":390,"height":800}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(800)
    await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(600)
    ids = await pg.evaluate("()=>UNITS.map(u=>u.id)")
    await pg.evaluate("(ids)=>{const s=JSON.parse(localStorage.getItem('hds-braves-v1'));ids.forEach(i=>{s.seen[i]=1;s.maxs=s.maxs||{};s.maxs[i]=6});localStorage.setItem('hds-braves-v1',JSON.stringify(s));}", ids)
    await pg.reload(); await pg.wait_for_timeout(1200)
    for v in ["monde","unites","invoc","havre","donj","codex"]:
      await pg.click(f'#nav button[data-v="{v}"]'); await pg.wait_for_timeout(700)
      miss = await pg.evaluate(CHK)
      print("VIEW", v, "imgs manquantes:", miss[:5])
    shown = await pg.evaluate("()=>[...document.querySelectorAll('[data-a=\"codex\"]')].map(e=>+e.dataset.x)")
    print("codex entries:", len(shown), "hidden:", sorted(set(ids)-set(shown)))
    print("header:", (await pg.inner_text('#view'))[:120].replace("\n"," | "))
    bad = {}
    for i in shown:
      await pg.click(f'[data-a="codex"][data-x="{i}"]'); await pg.wait_for_timeout(250)
      miss = await pg.evaluate(CHK)
      txt = await pg.inner_text('#modal')
      if miss or "undefined" in txt or "NaN" in txt: bad[i] = (miss, "undefined" in txt, "NaN" in txt)
      await pg.click('#modal [data-a="close"]'); await pg.wait_for_timeout(150)
    print("codex problems:", json.dumps(bad, ensure_ascii=False)[:2000])
    print("errors:", errs[:10])
asyncio.run(main())
