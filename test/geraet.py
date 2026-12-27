# Ein Gerät: Zufalls-Tipper spielt auf Handy (hoch und quer) und Tablet bis zum Schluss, lädt mittendrin neu
import random,os
from playwright.sync_api import sync_playwright
random.seed(3); B='/tmp/bilder/'
with sync_playwright() as p:
  b=p.chromium.launch()
  for nm,w,h,n in [('hoch',390,780,4),('tablet',1180,820,11)]:
    f=[]; c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce'); c.add_init_script('window.OHNE_FILM=true'); s=c.new_page(); s.on('pageerror',lambda e:f.append(str(e)))
    s.goto('file://'+os.getcwd()+'/dist-geraet.html'); s.screenshot(path=B+f'g_{nm}_start.png'); s.click('[data-s=geraet]')
    for i in range(n): s.fill('#name','Gast '+str(i+1)); s.click('#neuer .taste'); s.wait_for_function(f"document.querySelectorAll('.gast').length=={i+1}")
    s.click('[data-v="30"]'); s.wait_for_timeout(150)
    s.click('[data-a=start]'); s.wait_for_selector('#seite'); s.wait_for_timeout(300); s.screenshot(path=B+f'g_{nm}_wurf.png'); ges=set(); k=0
    while not s.locator('#karte.an .ende').count() and k<4000:
      k+=1; s.wait_for_timeout(40)
      if s.locator('#wuerfel.an').count(): continue
      art=s.evaluate("document.querySelector('#karte.an .kopf')?.textContent||''")
      if art and art not in ges: ges.add(art); s.wait_for_timeout(250); s.screenshot(path=B+f"g_{nm}_{''.join(x for x in art if x.isalnum())[:9]}.png")
      if s.locator('#fenster.an').count():
        z=s.locator('#fenster [data-a]:not([data-a=zu])'); q=z.count(); (z.nth(random.randrange(q)) if q else s.locator('#fenster [data-a=zu]').first).click(force=True); continue
      if s.locator('.szene').count(): s.locator('.szene').first.click(force=True); s.wait_for_timeout(300); continue
      l=s.locator('#karte.an [data-a]:not([disabled]):not([data-a=regeltippen]):not([data-a=map]):not([data-a=gabeweg])'+(':not([data-a=retten])' if random.random()<.7 else '')) if art or s.locator('#karte.an .stapel').count() else s.locator('#seite [data-a=wurf],#seite [data-a=taxi],#seite [data-a=schenkwahl]'+(',#seite [data-a=tasche]' if random.random()<.15 else '')); m=l.count()
      if m:
        try: l.nth(random.randrange(m)).click(timeout=600,force=True)
        except Exception as e: pass
      if k==60: s.reload(); s.wait_for_selector('#seite')
    s.wait_for_timeout(300); s.screenshot(path=B+f'g_{nm}_ende.png'); print(nm,'Züge',s.evaluate("JSON.parse(JSON.parse(localStorage.getItem('kneipentour.geraet.v1')).m[0][1]).state.zuege"),'Schritte',k,'Ende',s.locator('.ende').count(),ges,'Fehler',f)
