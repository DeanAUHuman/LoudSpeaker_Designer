"""Opens a saved design of every speaker type while the page arrives slowly, a script at a time, as it can from GitHub Pages.
Usage: python tests/browser/slow_open.py index.html [pause in seconds, 0.12]   (exits 1 on any fault)
The app draws the saved design before its last scripts have arrived. A name that only a late script defines is
missing then, though it is there in every other check, because those start when the whole page is loaded.
v0.537 stopped like that on a saved tapped or folded horn (lsdArrow), and with the panel flex colours left on (lsdFlexAt)."""
import sys, time, json, os, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from concurrent.futures import ThreadPoolExecutor
from common import *
VIEW = "()=>{ const n = g=>{ let c = 0; if(g) g.traverse(m=>{ if(m.isMesh) c++; }); return c; }, t = GT[window.appTab]; return t && t.group ? n(t.group) : window.appTab==='meh' ? n(mScene) : n(group); }"

def pieces(html):
    b = html.encode('utf-8'); out = []; a = 0; i = b.index(b'OrbitControls.js')
    while True:
        j = b.find(b'</script>', i)
        if j < 0: return out + [b[a:]]
        out.append(b[a:j+9]); a = i = j+9

def server(parts, pause):
    class Q(BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.end_headers()
            if self.path != '/': return
            try:
                for p in parts: self.wfile.write(p); self.wfile.flush(); time.sleep(pause)
            except OSError: pass
    s = ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=s.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % s.server_port

def save_each(html):
    """one saved design of each type, made in the app itself, and a ported box with the flex colours on"""
    out = {}
    with sync_playwright() as pw:
        b = launch(pw); pg = page(b, html, 1366, 900)
        for t in pg.evaluate("()=> FLOW_TYPES.map(q=> q[0]).filter(q=> !FLOW_OFF.includes(q))"):
            pg.evaluate("t=>{ if(FLOW.spk==='print' && t!=='horn') encMaterial('sheets'); flowType(t); }", t); pg.wait_for_timeout(1500)
            out[t] = [pg.evaluate("()=> Object.assign({}, localStorage)"), pg.evaluate(VIEW)]
        ls = dict(out['ported'][0]); app = json.loads(ls['lsd-app']); app['showFlex'] = True; ls['lsd-app'] = json.dumps(app); out['ported, flex colours on'] = [ls, out['ported'][1]]
        b.close()
    return out

def open_slow(name, ls, drawn, url):
    bad = []; three = os.path.join(HERE, 'three-r128')
    with sync_playwright() as pw:
        b = launch(pw); pg = b.new_page(viewport={'width':1366, 'height':900}); pg.on('pageerror', lambda e: bad.append(str(e)[:200]))
        def route(r):
            u = r.request.url
            if 'three.min.js' in u: r.fulfill(path=os.path.join(three, 'build/three.min.js'), content_type='application/javascript')
            elif 'OrbitControls' in u: r.fulfill(path=os.path.join(three, 'examples/js/controls/OrbitControls.js'), content_type='application/javascript')
            elif u.startswith(url): r.continue_()
            else: r.abort()
        pg.route('**/*', route); pg.add_init_script("(()=>{ const d = %s; for(const k in d) localStorage.setItem(k, d[k]); })()" % json.dumps(ls))
        pg.goto(url, wait_until='commit', timeout=120000)
        try: pg.wait_for_function("()=> document.readyState==='complete'", timeout=240000)
        except Exception: bad.append('the page never finished loading')
        try: pg.wait_for_function("()=> window.lsdBooted===true", timeout=20000)
        except Exception: bad.append('the start-up stopped early')
        pg.wait_for_timeout(1500)
        if pg.evaluate("()=> [...document.body.children].some(e=> e.tagName!=='SCRIPT' && /Something in the app failed/.test(e.textContent))"): bad.append('the red error bar shows')
        n = pg.evaluate(VIEW)
        if not drawn or n < drawn*0.8: bad.append('the 3D view has %d parts, %d when opened normally' % (n, drawn))
        b.close()
    return name, n, list(dict.fromkeys(bad))

def run(file, pause=0.12):
    html = open(file, encoding='utf-8').read(); t0 = time.time(); D = save_each(html); url = server(pieces(html), pause)
    with ThreadPoolExecutor(min(4, os.cpu_count() or 2)) as ex: R = list(ex.map(lambda n: open_slow(n, D[n][0], D[n][1], url), D))
    bad = [r for r in R if r[2]]
    print('slow opening: %d saved designs, %d with a fault, %.0f s' % (len(R), len(bad), time.time()-t0))
    for n, c, e in bad: print('   fail', n + ':', '; '.join(e))
    return len(bad)

if __name__ == '__main__': sys.exit(1 if run(sys.argv[1] if len(sys.argv) > 1 else 'index.html', float(sys.argv[2]) if len(sys.argv) > 2 else 0.12) else 0)
