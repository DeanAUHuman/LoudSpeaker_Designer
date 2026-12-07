import sys, json
from playwright.sync_api import sync_playwright
import glob, os
# the session's own Chromium (Playwright's default if none is found)
CHROME=next(iter(sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome'))), None)
HERE=os.path.dirname(os.path.abspath(__file__))
def launch(pw): return pw.chromium.launch(**({'executable_path':CHROME} if CHROME else {}), args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
def page(b, html, w=1500, h=950, errs=None, init=None):
    three=open(os.path.join(HERE,'three-r128/build/three.min.js')).read(); orb=open(os.path.join(HERE,'three-r128/examples/js/controls/OrbitControls.js')).read()
    pg=b.new_page(viewport={'width':w,'height':h})
    if errs is not None:
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)[:300]))
        pg.on('console', lambda m: m.type=='error' and 'net::' not in m.text and errs.append('console: '+m.text[:200]))
    def route(r):
        u=r.request.url
        if 'three.min.js' in u: r.fulfill(body=three, content_type='application/javascript')
        elif 'OrbitControls' in u: r.fulfill(body=orb, content_type='application/javascript')
        elif u.startswith('http://t.test/'): r.fulfill(body=html, content_type='text/html')
        else: r.abort()
    if init: pg.add_init_script(init)
    pg.route('**/*', route); pg.goto('http://t.test/'); pg.wait_for_timeout(1800)
    return pg
