#!/usr/bin/env python3
"""build.py - join src/ parts back into one index.html, in manifest order.

Usage:  python3 build.py src/ index.html [--check original.html]
Only manifest.json decides what goes in and in which order. --check compares
the result with a file, byte for byte, and exits 1 if they differ.
"""
import hashlib, json, os, sys

def main(src, out, check=None):
    man = json.load(open(os.path.join(src, 'manifest.json')))
    # AUDIO 29 Dec 2026: refuse a source folder that does not match its manifest
    listed = man['parts']
    have = {f for f in os.listdir(src) if f.lower().endswith(('.js', '.css', '.html'))}
    bad = [('listed but missing', f) for f in listed if f not in have]
    bad += [('not in manifest.json', f) for f in sorted(have - set(listed))]
    bad += [('listed twice', f) for f in sorted({f for f in listed if listed.count(f) > 1})]
    if bad:
        sys.exit('refused, nothing built:\n' + '\n'.join(f'  {why}: {f}' for why, f in bad[:20]))
    data = b''.join(open(os.path.join(src, f), 'rb').read() for f in man['parts'])
    open(out, 'wb').write(data)
    h = hashlib.sha256(data).hexdigest()
    print(f'built {out}: {len(data)} bytes, sha256 {h}, from {len(man["parts"])} parts')
    if check:
        o = open(check, 'rb').read()
        same = o == data
        print(f'check against {check}: sha256 {hashlib.sha256(o).hexdigest()} -> {"IDENTICAL" if same else "DIFFERENT"}')
        if not same: sys.exit(1)

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 4 and a[2] == '--check': main(a[0], a[1], a[3])
    elif len(a) == 2: main(a[0], a[1])
    else: sys.exit(__doc__)
