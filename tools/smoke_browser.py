#!/usr/bin/env python3
"""Optional baseline browser smoke: requires Python Playwright + installed Chromium.
Starts an ephemeral localhost server; does not use external network or platform APIs.
Usage: python3 tools/smoke_browser.py [chromium executable path]
"""
import functools, http.server, pathlib, threading, sys, shutil
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/game/'
try:
    with sync_playwright() as p:
        exe=sys.argv[1] if len(sys.argv)>1 else shutil.which('chromium') or shutil.which('google-chrome')
        opts={'headless':True,'args':['--no-sandbox']}
        if exe: opts['executable_path']=exe
        browser=p.chromium.launch(**opts)
        page=browser.new_page(viewport={'width':1280,'height':900})
        errors=[]; failures=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:failures.append(f'{r.status} {r.url}') if r.status>=400 else None)
        page.goto(url,wait_until='load',timeout=15000)
        page.wait_for_function('document.querySelectorAll("#shop button.card").length===5',timeout=10000)
        assert page.title().startswith('异界守卫')
        assert page.locator('#gold').inner_text()=='24'
        print('PASS HTTP boot, title, first shop, starting gold')
        # Inspect baseline globals in a controlled test page; no source changes.
        result=page.evaluate('''() => {let out=[]; for(let v of ['td','arena','survival','boss','chaos','siege']){variant=v;mode=['arena','chaos','siege'].includes(v)?'arena':'td';for(let w=0;w<10;w++){init(w);let ok=paths.every(p=>p.length>1&&p.every((q,i)=>q.x>=0&&q.x<N&&q.z>=0&&q.z<N&&(!i||Math.abs(p[i-1].x-q.x)+Math.abs(p[i-1].z-q.z)===1)));let slotOK=slots.every(s=>s.x>=0&&s.x<N&&s.z>=0&&s.z<N&&!pathset.has(key(s.x,s.z)));out.push({v,w,ok:ok&&slotOK});}}variant='td';mode='td';init(0);return out;}''')
        assert len(result)==60 and all(a['ok'] for a in result),result
        print('PASS 60 mode/world combinations: contiguous bounded routes and legal slots')
        page.evaluate('''() => {shop=Array(5).fill(0); for(let i=0;i<9;i++){shop[0]=0;buy(0);} }''')
        assert page.evaluate('bench.length===1&&bench[0].star===3&&coins===15')
        print('PASS 9 purchases / automatic 3-star merge / exact gold debit')
        page.evaluate('init(0)')
        page.wait_for_timeout(200)
        # Real pointer drag on desktop, based on runtime projection.
        card=page.locator('#shop button.card').first
        card.scroll_into_view_if_needed(); page.wait_for_timeout(100)
        start=card.bounding_box()
        target=page.evaluate('''()=>{let s=slots.find(s=>s.x>=4&&s.x<=11&&s.z>=4&&s.z<=11),p=proj(s.x,0,s.z),r=cv.getBoundingClientRect();return {x:r.left+p[0]*r.width/cv.width,y:r.top+p[1]*r.height/cv.height}}''')
        if start and 0<=target['y']<=900:
            page.mouse.move(start['x']+start['width']/2,start['y']+start['height']/2);page.mouse.down();page.mouse.move(target['x'],target['y'],steps=12);page.mouse.up();page.wait_for_timeout(150)
            assert page.evaluate('board.length===1&&coins===23')
            print('PASS desktop pointer drag from shop onto projected legal slot')
        else: print('SKIP drag: target outside viewport')
        page.locator('#codex').click(); assert page.locator('#codexGrid .archive-card').count()==8;page.locator('#closeCodex').click()
        print('PASS hero archive renders 8 cards')
        page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(250)
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth+1')
        print('PASS 390px layout no horizontal overflow (desktop emulation, not device)')
        assert not errors,errors
        assert not failures,failures
        print('PASS no observed page errors or HTTP errors')
        browser.close()
finally:
    server.shutdown();server.server_close()
