"""Runs the app's own test battery (Maths, Structure, Visual, Function) in headless Chromium.
Usage: python tests/browser/ci.py index.html [Group[:k/n],...] [--times out.json]   (exits 1 on any failed check or page error)
With no group it runs all four in one page, as before; with a group (as the CI jobs do) it runs only
that group. It waits for the loading screen to go before any check runs, and prints the times.
Group:k/n runs only shard k of n of that group (e.g. Function:2/4). Checks are shared out by check id,
using the times in check-times.json so the shards take about as long as each other; a check that is not
in that file yet (a new one) counts as a typical check. Every check lands in exactly one shard, and the
app itself is not changed: the page's check list is narrowed for the run and put back afterwards.
--times writes each check's measured time (ms) to a file, in the form check-times.json uses."""
import sys, time, json, os
from common import *
args = sys.argv[1:]; TIMES_OUT = None
if '--times' in args: i = args.index('--times'); TIMES_OUT = args[i+1]; del args[i:i+2]
FILE = args[0] if args else 'index.html'
SPECS = [g for g in args[1].split(',') if g] if len(args) > 1 else None
TIMES = os.path.join(HERE, 'check-times.json')

# a check that runs another check needs it in the same page, so the two always share a shard (first = the one that is run by the other)
TOGETHER = [('v533b.apart', 'duet.swapport'), ('v529.cancel', 'duet.cancelwait'), ('v529.cancel', 'v419.step')]

def shard_ids(group, ids, k, n):
    """Ids of shard k (1..n) of a group's checks, in the page's own order. Longest first, each to the
    shard with the least time so far (ties to the lowest shard), so the result is the same on every run."""
    known = json.load(open(TIMES)).get(group, {}) if os.path.exists(TIMES) else {}
    vals = sorted(known.values()); typical = vals[len(vals)//2] if vals else 1000
    lead = {b: a for a, b in TOGETHER if a in ids and b in ids}; jobs = {}
    for x in ids: jobs.setdefault(lead.get(x, x), []).append(x)
    jobs = list(jobs.values()); cost = [sum(known.get(x, typical) for x in g) for g in jobs]
    load = [0.0]*n; mine = set()
    for j in sorted(range(len(jobs)), key=lambda j: (-cost[j], j)):
        s = min(range(n), key=lambda q: (load[q], q)); load[s] += cost[j]
        if s == k-1: mine.update(jobs[j])
    new = [x for x in ids if x not in known]
    return [x for x in ids if x in mine], new

with sync_playwright() as pw:
    t0 = time.time(); b = launch(pw); errs = []
    pg = page(b, open(FILE, encoding='utf-8').read(), 1500, 950, errs)
    t1 = time.time()
    groups, ids, note = None, None, ''
    if SPECS:
        groups = [s.split(':')[0] for s in SPECS]
        cut = [s for s in SPECS if ':' in s]
        if cut:
            if len(SPECS) > 1: sys.exit('a shard (Group:k/n) must be the only group named')
            g = groups[0]; k, n = map(int, cut[0].split(':')[1].split('/'))
            if not 1 <= k <= n: sys.exit('shard must be k/n with 1 <= k <= n')
            every = pg.evaluate("g=> TESTS.filter(t=> t.g===g).map(t=> t.id)", g)
            ids, new = shard_ids(g, every, k, n)
            note = ' shard %d/%d: %d of %d checks' % (k, n, len(ids), len(every))
            if new: note += ' (%d not in check-times.json yet: %s)' % (len(new), ' '.join(new[:12]))
    r = pg.evaluate("([g, ids])=>{ const keep = TESTS.slice(); if(ids){ const s = new Set(ids); TESTS.length = 0; keep.forEach(t=>{ if(s.has(t.id)) TESTS.push(t); }); }"
                    " let r; try{ r = runTests(true, g || undefined); } finally{ TESTS.length = 0; keep.forEach(t=> TESTS.push(t)); }"
                    " const by = {}; r.results.forEach(x=>{ by[x.group] = (by[x.group]||0) + x.ms; });"
                    " return { sum:r.summary, by, ms:r.results.map(x=> [x.group, x.id, x.ms]), slow:r.results.slice().sort((a,b)=> b.ms-a.ms).slice(0,8).map(x=> x.id+' '+Math.round(x.ms)+' ms'),"
                    " bad:r.results.filter(x=> x.status!=='pass').map(x=> x.status+' '+x.id+': '+x.detail) }; }", [groups, ids])
    t2 = time.time()
    print('battery', ','.join(SPECS) if SPECS else 'all groups', r['sum'], note)
    print('time: start-up and loading screen %.1f s, checks %.1f s, total %.1f s' % (t1-t0, t2-t1, t2-t0))
    print('time by group:', ', '.join('%s %.1f s' % (g, ms/1000) for g, ms in r['by'].items()))
    print('slowest:', '; '.join(r['slow']))
    for x in r['bad']: print('  ', x[:400])
    for e in errs: print('  PAGE ERROR', e)
    b.close()
slow = 0
if not SPECS or 'Structure' in SPECS or 'Structure:1/' in args[1]:   # once per release: every type opened as the saved design while the page arrives slowly
    import slow_open; slow = slow_open.run(FILE)
if TIMES_OUT:
    out = {}
    for g, i, ms in r['ms']: out.setdefault(g, {})[i] = round(ms)
    json.dump(out, open(TIMES_OUT, 'w'), indent=1, sort_keys=True)
sys.exit(1 if r['sum'].get('fail') or errs or slow else 0)
