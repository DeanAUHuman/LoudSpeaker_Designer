"""Runs the app's own test battery (Maths, Structure, Visual, Function) in headless Chromium.
Usage: python tests/browser/ci.py index.html   (exits 1 on any failed check or page error)"""
import sys
from common import *
FILE = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
with sync_playwright() as pw:
    b = launch(pw); errs = []; pg = page(b, open(FILE, encoding='utf-8').read(), 1500, 950, errs)
    r = pg.evaluate("()=>{ const r = runTests(true); return { sum:r.summary, bad:r.results.filter(x=> x.status!=='pass').map(x=> x.status+' '+x.id+': '+x.detail) }; }")
    print('battery', r['sum'])
    for x in r['bad']: print('  ', x[:400])
    for e in errs: print('  PAGE ERROR', e)
    b.close()
sys.exit(1 if r['sum'].get('fail') or errs else 0)
