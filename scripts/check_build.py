#!/usr/bin/env python3
"""check_build.py - prove the committed index.html is exactly what src/ builds.

Usage: python3 scripts/check_build.py [src/] [index.html] [--index-tool scripts/index.py]

Fails (exit 1) and says why when:
  * src/manifest.json is missing, unreadable, or has no parts
  * a manifest entry is not a plain file name in src/ (no folders, no "..")
  * a part is listed twice
  * a listed part is missing
  * a part file (.js .css .html) is in src/ but not listed
  * joining the parts in manifest order does not give the committed
    index.html byte for byte
  * src/INDEX.md or src/names.tsv are out of date (index.py --check)
Writes nothing. Python 3 only, no packages.
"""
import hashlib, json, os, subprocess, sys

PART_EXT = ('.js', '.css', '.html')
NOT_PARTS = {'manifest.json', 'INDEX.md', 'names.tsv'}

def sha(b): return hashlib.sha256(b).hexdigest()

def short(xs, n=20):
    xs = list(xs)
    return str(xs[:n]) + (f' and {len(xs) - n} more' if len(xs) > n else '')

def main(argv):
    tool = 'scripts/index.py'
    if '--index-tool' in argv:
        i = argv.index('--index-tool'); tool = argv[i + 1]; del argv[i:i + 2]
    if any(a.startswith('-') for a in argv) or len(argv) > 2: sys.exit(__doc__)
    src = argv[0] if argv else 'src'
    html = argv[1] if len(argv) > 1 else 'index.html'
    errs = []

    mpath = os.path.join(src, 'manifest.json')
    try:
        parts = json.load(open(mpath, encoding='utf-8'))['parts']
        assert isinstance(parts, list) and parts and all(isinstance(p, str) for p in parts)
    except Exception as e:
        print(f'FAIL: {mpath} missing or has no "parts" list ({e.__class__.__name__})'); return 1

    seen, dup, bad = set(), [], []
    for p in parts:
        if p in seen: dup.append(p)
        seen.add(p)
        if p != os.path.basename(p) or p in ('', '.', '..') or p in NOT_PARTS: bad.append(p)
    if bad: errs.append(f'manifest entries that are not part files in {src}/: {short(bad)}')
    if dup: errs.append(f'parts listed more than once: {short(sorted(set(dup)))}')
    missing = [p for p in parts if p not in bad and not os.path.isfile(os.path.join(src, p))]
    if missing: errs.append(f'listed parts missing from {src}/: {short(missing)}')
    on_disk = [f for f in sorted(os.listdir(src))
               if f.endswith(PART_EXT) and os.path.isfile(os.path.join(src, f))]
    unlisted = [f for f in on_disk if f not in seen]
    if unlisted: errs.append(f'part files in {src}/ not in manifest.json: {short(unlisted)}')

    if not (bad or missing):
        built = b''.join(open(os.path.join(src, p), 'rb').read() for p in parts)
        try: committed = open(html, 'rb').read()
        except OSError: committed = None
        if committed is None:
            errs.append(f'{html} not found')
        elif built != committed:
            n = next((i for i, (a, b) in enumerate(zip(built, committed)) if a != b),
                     min(len(built), len(committed)))
            off, where = 0, '?'
            for p in parts:
                sz = os.path.getsize(os.path.join(src, p))
                if off + sz > n: where = p; break
                off += sz
            errs.append(f'built file differs from {html}: built {len(built)} bytes sha256 {sha(built)[:12]}, '
                        f'committed {len(committed)} bytes sha256 {sha(committed)[:12]}; '
                        f'first difference at byte {n} (in part {where}). Run the build and commit index.html.')
        else:
            print(f'build: {len(parts)} parts -> {len(built)} bytes, sha256 {sha(built)}, identical to {html}')

    if not (bad or missing):
        if not os.path.isfile(tool):
            errs.append(f'index tool {tool} not found, so INDEX.md could not be checked')
        else:
            r = subprocess.run([sys.executable, '-I', tool, src, '--check'], capture_output=True, text=True)
            if r.returncode != 0:
                errs.append(f'index out of date ({tool} --check exit {r.returncode}): '
                            + (r.stdout + r.stderr).strip()[-400:] + f' Run: python3 {tool} {src}/ and commit.')
            else:
                print('index: INDEX.md and names.tsv up to date')

    for e in errs: print('FAIL:', e)
    if not errs: print('OK')
    return 1 if errs else 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
