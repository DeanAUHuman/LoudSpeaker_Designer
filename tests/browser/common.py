import sys, json
from playwright.sync_api import sync_playwright
import glob, os, time
# the session's own Chromium (Playwright's default if none is found)
CHROME=next(iter(sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome'))), None)
HERE=os.path.dirname(os.path.abspath(__file__))
def launch(pw): return pw.chromium.launch(**({'executable_path':CHROME} if CHROME else {}), args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
def page(b, html, w=1500, h=950, errs=None, init=None, ready=True):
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
    to = ready if isinstance(ready, (int, float)) and ready is not True else 180
    # the page's own load event can take longer than Playwright's 30 s default on a slow runner,
    # so only wait for the page to start here; wait_ready() below does the real waiting
    pg.route('**/*', route); pg.goto('http://t.test/', wait_until='commit', timeout=to*1000)
    if ready: wait_ready(pg, to)
    # the first multi-entry horn design is worked out in the background and lands a moment after the loading
    # screen has gone; a check that is running when it lands sees an Undo step it did not make
    if ready: wait_horn(pg)
    return pg
# The app's loading screen (#lsd-splash) covers the page until start-up has finished and the
# page has been calm for a moment; it is then faded out and set hidden. Checks that press real
# buttons (hdr, hdr.lib) or look at the screen (v384.splash) must not start before that, so wait
# for it instead of a fixed time. Returns the seconds waited; raises if it never goes.
def wait_ready(pg, timeout=180):
    t0=time.time()
    pg.wait_for_function("()=>{ const s=document.getElementById('lsd-splash'); return window.lsdBooted===true && (!s || (s.hidden && getComputedStyle(s).display==='none')); }", timeout=timeout*1000, polling=100)
    return time.time()-t0

def wait_horn(pg, timeout=120):
    try: pg.wait_for_function("()=> typeof mehAutoDue==='undefined' || (mehAutoDue===false && !mehFirst && !!mehLast && document.getElementById('meh-busy').hidden)", timeout=timeout*1000, polling=100)
    except Exception as e: print('the first multi-entry horn design did not arrive in %d s: %s' % (timeout, str(e)[:80]))
