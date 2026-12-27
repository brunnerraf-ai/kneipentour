import asyncio, random, sys
from playwright.async_api import async_playwright
random.seed(5); fehler=[]; B='/tmp/bilder/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    async def seite(w,h,mob,name):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=mob,is_mobile=mob,device_scale_factor=1.5 if mob else 1)
      await c.add_init_script('window.OHNE_FILM=true'); s=await c.new_page(); s.on('pageerror',lambda e:fehler.append(name+': '+str(e))); s.on('console',lambda m: fehler.append(name+': '+m.text) if m.type=='error' and 'WebSocket' not in m.text and '404' not in m.text else None); return s
    tv=await seite(1920,1080,False,'tv'); await tv.goto('http://localhost:8123/'); await tv.click('[data-s=neu]'); await tv.wait_for_selector('.code'); code=await tv.inner_text('.code'); 
    hs=[]
    for i,n in enumerate(['Lena','Rafael','Mia','Maximilian12','Toni','Sophie','Ben','Jule','Paul','Clara','Finn'][:int(sys.argv[1])]):
      h=await seite(390 if i%2 else 360,780 if i%2 else 640,True,n); await h.goto('http://localhost:8123/?r='+code); await h.fill('#name',n); await h.locator('.figuren label').nth(i%3 if i<9 else 0).click()
      if i==2: await h.check('[name=ohne]')
      if i==4: await h.check('[name=fern]')
      if i==1: await h.screenshot(path=B+'h_join.png')
      await h.click('#neuer .taste'); await h.wait_for_selector('.runde'); hs.append(h)
    await tv.wait_for_timeout(3500); await tv.screenshot(path=B+'tv_lobby.png'); await hs[0].wait_for_timeout(1500); await hs[0].screenshot(path=B+'h_lobby.png')
    await hs[0].click('[data-a=start]'); gesehen=set(); neu=0
    for k in range(int(sys.argv[2])):
      await asyncio.sleep(.5)
      for i,h in enumerate(hs):
        if await h.locator('#wuerfel.an').count(): continue
        if await h.locator('#fenster.an').count():
          z=h.locator('#fenster [data-a]:not([data-a=zu])'); q=await z.count(); await (z.nth(random.randrange(q)) if q else h.locator('#fenster [data-a=zu]').first).click(force=True); continue
        if await h.locator('.szene').count(): continue
        ks=h.locator('#karte.an [data-a]:not([disabled]):not([data-a=regeltippen]):not([data-a=map]):not([data-a=gabeweg]):visible, #app.istdran #seite [data-a=wurf], #app.istdran #seite [data-a=schenkwahl], #app.istdran .tasche .geht,#seite [data-a=tasche]'); n=await ks.count()
        if not n: continue
        art=await h.evaluate("(document.querySelector('.deckel .kopf')||{}).textContent||document.querySelector('#seite .jetzt b')?.textContent||''")
        if art not in gesehen and ' ist dran' not in art:
          gesehen.add(art); nm=''.join(c for c in art if c.isalnum())[:14]; await h.screenshot(path=B+f'h_{nm}.png'); 
          if await tv.locator('#karte.an').count(): await tv.screenshot(path=B+f'tv_{nm}.png')
        try: await ks.nth(random.randrange(n)).click(timeout=800,force=True)
        except Exception: pass
        o=await h.evaluate('document.documentElement.scrollWidth-innerWidth')
        if o>0: fehler.append(f'zu breit {art} {o}')
      if k==25: await hs[1].reload(); await hs[1].wait_for_selector('#seite'); neu=1
      if await tv.locator('.ende').count(): break
    await tv.wait_for_timeout(3500); await tv.screenshot(path=B+'tv_schluss.png'); await hs[1].screenshot(path=B+'h_schluss.png')
    await hs[1].wait_for_timeout(300); pass
    print('Karten gesehen:',gesehen,'neu geladen',neu,'Runden',k); print('FEHLER',set(fehler))
asyncio.run(main())
