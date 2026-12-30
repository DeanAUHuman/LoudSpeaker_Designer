#!/usr/bin/env python3
"""index.py - say which source part defines which name, read from the parts folder itself.

Usage:
  python3 index.py src/                 write src/INDEX.md and src/names.tsv
  python3 index.py src/ --find NAME     print the part(s) that define NAME (nothing written)
  python3 index.py src/ --check         exit 1 if INDEX.md or names.tsv are out of date (nothing written)

Run it after any edit; it re-reads every part, so the index can't go stale.

What it reads:
  * manifest.json decides the order. Every part it lists must be in the folder:
    if any is missing, index.py names them and exits 2 without writing anything.
  * Part files in the folder that the manifest doesn't list (.js .css .html) are
    still indexed, and flagged NEW: build.py won't use them until they're added
    to manifest.json.
  * A part listed twice in the manifest is flagged.

What counts as a name (same conventions as split.py, plus a few):
  .js   top-level (column 0) function / async function / const / let / var / class,
        destructured const {a, b} / [a, b], and X.y = ... assignments (window.lsdLog,
        OVL.meas). For a module written as const X = (() => { ... return {a, b}; })()
        the names it returns are listed as X.a, X.b. Lines starting tAdd( count as tests.
  .css  #id selectors that start a rule, @keyframes names, and /* section */ titles.
  .html element ids (id="...").

Outputs (both ignored by build.py):
  INDEX.md   one line per part: size, then its names (JS first, capped), kept small
             for a session to read before opening a part.
  names.tsv  every name, one per line: name <tab> part <tab> kind. Grep it.
"""
import json, os, re, sys

PART_EXT = ('.js', '.css', '.html')
SKIP = {'manifest.json', 'INDEX.md', 'names.tsv'}
CAP_JS, CAP_OTHER = 10, 5   # names shown per part in INDEX.md

ID = r'[A-Za-z_$][\w$]*'
JS_DEF = re.compile(r'^(?:async\s+)?function\s*\*?\s*(' + ID + r')|^(?:const|let|var|class)\s+(' + ID + r')', re.M)
JS_DESTR = re.compile(r'^(?:const|let|var)\s*([{\[])([^}\]=]*)[}\]]\s*=', re.M)
JS_ASSIGN = re.compile(r'^(' + ID + r'(?:\.' + ID + r')+)\s*=(?!=)', re.M)
JS_MODULE = re.compile(r'^(?:const|let|var)\s+(' + ID + r')\s*=\s*\(?\s*(?:\(\s*\)\s*=>|function\s*\(\s*\))', re.M)
JS_TEST = re.compile(r'^tAdd\(', re.M)
CSS_ID = re.compile(r'(?:^|\}|,)\s*(#[A-Za-z][\w-]*)(?=[\s{.:,\[>~+])', re.M)
CSS_KEYF = re.compile(r'@keyframes\s+([\w-]+)')
CSS_SECT = re.compile(r'^/\*+\s*[-=#*]*\s*(.{3,60}?)(?:\s*[-=#*]*\s*\*/|$)', re.M)
HTML_ID = re.compile(r'\bid\s*=\s*["\']([\w-]+)["\']')

def module_exports(text, start):
    """Names in the last two-space-indented `return {...}` before the module closes."""
    end = re.compile(r'^\}', re.M).search(text, start)
    body = text[start:end.start() if end else len(text)]
    rets = list(re.finditer(r'^  return\s*\{', body, re.M))
    if not rets:
        return []
    i, depth, j = rets[-1].end(), 1, rets[-1].end()
    while j < len(body) and depth:
        c = body[j]
        if c in '{([': depth += 1
        elif c in '})]': depth -= 1
        j += 1
    inner, out, depth, cur = body[i:j - 1], [], 0, ''
    for c in inner + ',':            # split on top-level commas only
        if c in '{([': depth += 1
        elif c in '})]': depth -= 1
        if c == ',' and depth == 0:
            m = re.match(r'\s*(?:\.\.\.)?\s*(?:get\s+|set\s+|async\s+)?([\w$]+|["\'][^"\']+["\'])', cur)
            if m and not cur.strip().startswith('...'):
                out.append(m.group(1).strip('"\''))
            cur = ''
        else:
            cur += c
    return out

def names_of(fn, text):
    """Return (names, tests) for one part; names are (name, kind) in file order, no repeats."""
    seen, out = set(), []
    def add(n, k):
        if n not in seen:
            seen.add(n); out.append((n, k))
    tests = 0
    if fn.endswith('.js'):
        found = []
        for m in JS_DEF.finditer(text): found.append((m.start(), m.group(1) or m.group(2), 'js'))
        for m in JS_DESTR.finditer(text):
            for n in re.findall(ID, re.sub(r':\s*' + ID, '', m.group(2))):
                found.append((m.start(), n, 'js'))
        for m in JS_ASSIGN.finditer(text): found.append((m.start(), m.group(1), 'js'))
        for m in JS_MODULE.finditer(text):
            for n in module_exports(text, m.end()):
                found.append((m.start() + 1, m.group(1) + '.' + n, 'js-export'))
        for _, n, k in sorted(found, key=lambda t: t[0]): add(n, k)
        tests = len(JS_TEST.findall(text))
    elif fn.endswith('.css'):
        for m in CSS_SECT.finditer(text): add('/* ' + m.group(1).strip(' -=*') + ' */', 'css-section')
        for m in CSS_ID.finditer(text): add(m.group(1), 'css-id')
        for m in CSS_KEYF.finditer(text): add('@keyframes ' + m.group(1), 'css-keyframes')
    elif fn.endswith('.html'):
        for m in HTML_ID.finditer(text): add('#' + m.group(1), 'html-id')
    return out, tests

def scan(src):
    mpath = os.path.join(src, 'manifest.json')
    if not os.path.isfile(mpath):
        sys.exit(f'index.py: no manifest.json in {src}')
    man = json.load(open(mpath, encoding='utf-8'))
    listed = man.get('parts', [])
    missing = [p for p in dict.fromkeys(listed) if not os.path.isfile(os.path.join(src, p))]
    if missing:
        print(f'index.py: STOP, {len(missing)} part(s) listed in manifest.json are missing from {src}:', file=sys.stderr)
        for p in missing: print('  ' + p, file=sys.stderr)
        print('Nothing written. Restore them, or take them out of manifest.json on purpose.', file=sys.stderr)
        sys.exit(2)
    twice = sorted({p for p in listed if listed.count(p) > 1})
    on_disk = [f for f in sorted(os.listdir(src))
               if f.endswith(PART_EXT) and f not in SKIP and os.path.isfile(os.path.join(src, f))]
    new = [f for f in on_disk if f not in set(listed)]
    rows = []
    for f in list(dict.fromkeys(listed)) + new:
        b = open(os.path.join(src, f), 'rb').read()
        ns, tests = names_of(f, b.decode('utf-8', 'replace'))
        rows.append((f, len(b), ns, tests, f in new))
    ver = None
    for f, *_ in rows:
        if f.endswith('.js'):
            m = re.search(r"APP_VERSION\s*=\s*['\"]([^'\"]+)", open(os.path.join(src, f), encoding='utf-8', errors='replace').read())
            if m: ver = m.group(1); break
    return man, rows, new, twice, ver

def render(man, rows, new, twice, ver):
    where = {}
    for f, _, ns, _, _ in rows:
        for n, k in ns:
            if k in ('js', 'js-export'): where.setdefault(n, []).append(f)
    dup = {n: fs for n, fs in where.items() if len(fs) > 1}
    total = sum(r[1] for r in rows)
    md = ['# Part index (made by index.py from the parts themselves; build.py ignores this file)', '',
          f'App version in the parts: {ver or "not found"}. {len(rows)} parts, {total:,} bytes. '
          f'Full name list: names.tsv (grep it, or run index.py src/ --find NAME).', '',
          'Each line: part, KB, names it defines. JS names first (Module.x = returned by that module), '
          'then CSS #ids / sections, HTML #ids. "+N" = more in names.tsv.', '']
    if new:
        md += [f'**NEW, not in manifest.json ({len(new)}):** ' + ', '.join(new) +
               '. build.py will not include these until they are added to the manifest.', '']
    if twice:
        md += ['**Listed twice in manifest.json:** ' + ', '.join(twice), '']
    if dup:
        md += ['**JS names defined in more than one part** (check these: a second function replaces the first, a second const or let stops the page): ' +
               '; '.join(f'{n} ({", ".join(fs)})' for n, fs in sorted(dup.items())[:40]) +
               (f' +{len(dup) - 40} more' if len(dup) > 40 else ''), '']
    for f, size, ns, tests, isnew in rows:
        js = [n for n, k in ns if k == 'js']
        ex = [n for n, k in ns if k == 'js-export']
        other = [n for n, k in ns if not k.startswith('js')]
        shown = js[:CAP_JS]
        if len(shown) < CAP_JS: shown += ex[:CAP_JS - len(shown)]
        extra = len(js) + len(ex) - len(shown)
        oth = other[:CAP_OTHER]
        extra += len(other) - len(oth)
        bits = shown + oth
        line = f'- {f}{" (NEW)" if isnew else ""} {size // 1024}K'
        if tests: line += f', {tests} tests'
        if bits: line += ': ' + ', '.join(bits)
        if extra: line += f' +{extra}'
        md.append(line)
    tsv = ['name\tpart\tkind'] + [f'{n}\t{f}\t{k}' for f, _, ns, _, _ in rows for n, k in ns]
    return '\n'.join(md) + '\n', '\n'.join(tsv) + '\n'

def main(argv):
    if not argv or argv[0] in ('-h', '--help'): sys.exit(__doc__)
    src = argv[0]
    man, rows, new, twice, ver = scan(src)
    md, tsv = render(man, rows, new, twice, ver)
    if len(argv) >= 3 and argv[1] == '--find':
        q = argv[2]
        hits = [l for l in tsv.splitlines()[1:] if (lambda n: n == q or n.endswith('.' + q) or n == '#' + q)(l.split('\t')[0])]
        print('\n'.join(hits) if hits else f'{q}: not defined at top level in any part')
        sys.exit(0 if hits else 1)
    if len(argv) == 2 and argv[1] == '--check':
        stale = [n for n, body in (('INDEX.md', md), ('names.tsv', tsv))
                 if not os.path.isfile(os.path.join(src, n)) or open(os.path.join(src, n), encoding='utf-8').read() != body]
        print('index up to date' if not stale else 'out of date: ' + ', '.join(stale) + ' (run index.py src/)')
        sys.exit(1 if stale else 0)
    if len(argv) != 1: sys.exit(__doc__)
    open(os.path.join(src, 'INDEX.md'), 'w', encoding='utf-8').write(md)
    open(os.path.join(src, 'names.tsv'), 'w', encoding='utf-8').write(tsv)
    n = sum(len(r[2]) for r in rows)
    print(f'{len(rows)} parts ({len(new)} new), {n} names, INDEX.md {len(md.encode()):,} bytes, version {ver}')
    for w in ([f'NEW (not in manifest): {", ".join(new)}'] if new else []) + ([f'listed twice: {", ".join(twice)}'] if twice else []):
        print('  ' + w)

if __name__ == '__main__':
    main(sys.argv[1:])
