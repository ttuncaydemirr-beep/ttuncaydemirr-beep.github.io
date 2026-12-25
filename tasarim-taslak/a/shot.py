import asyncio, sys
from playwright.async_api import async_playwright
U='http://localhost:8771/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    async def go(name,w,h,theme='light',full=True,rm='reduce'):
        c=await b.new_context(viewport={'width':w,'height':h},color_scheme=theme,reduced_motion=rm,device_scale_factor=1); g=await c.new_page()
        bad=[]; g.on('response',lambda r: bad.append((r.status,r.url)) if r.status>=400 else None); g.on('pageerror',lambda e: bad.append(str(e))); g.on('console',lambda m: bad.append(m.text) if m.type=='error' else None)
        await g.goto(U,wait_until='load')
        await g.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')"); await g.wait_for_timeout(600)
        ov=await g.evaluate("document.documentElement.scrollWidth-innerWidth"); H=await g.evaluate("document.documentElement.scrollHeight")
        if name: await g.screenshot(path=f'/home/claude/tmp/tasarim-a/{name}.png',full_page=full)
        print(name,w,'x',h,theme,'tasma',ov,'boy',H,'ekran',round(H/h,2),bad); return c,g
    for a in sys.argv[1:] or ['d','m','dk','mk']:
        if a=='d': await go('d',1440,900)
        if a=='m': await go('m',390,844)
        if a=='dk': await go('d-koyu',1440,900,'dark')
        if a=='mk': await go('m-koyu',390,844,'dark')
        if a=='f': await go('f-d',1440,900,full=False); await go('f-m',390,844,full=False); await go('f-dk',1440,900,'dark',full=False); await go('f-mk',390,844,'dark',full=False)
        if a=='x':
            for w,h in ((360,740),(768,1024),(1024,768),(1366,768),(1920,1080)): await go(f'x-{w}',w,h,full=False)
    await b.close()
asyncio.run(main())
