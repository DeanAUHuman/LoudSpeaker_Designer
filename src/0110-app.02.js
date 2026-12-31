(function () {
  const TABS = ['sealed', 'ported', 'ob', 'tl'];
  const LINE = ['panel', 'curve', 'open', 'brace'];
  const NAME = { panel: 'Panel', curve: 'Curved panel', woofer: 'Woofer', mid: 'Midrange', tweeter: 'Tweeter', pr: 'Passive radiator', port: 'Port', open: 'Open end', brace: 'Brace', damp: 'Damping', dim: 'Dimension' };
  const ic = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const TOOLS = [
    ['select', 'Select and move', 'Drag an anchor or a part. Drag empty space to pan.', '<path d="M6 3l12 9-6 1-3 6z"/>'],
    ['panel', 'Panel', 'Tap start, tap end. Keeps going from the last point; tap it again to stop.', '<path d="M4 19L20 5" stroke-width="4"/>'],
    ['box', 'Box', 'Tap two opposite corners to draw four panels.', '<rect x="5" y="4" width="14" height="16"/>'],
    ['curve', 'Curved panel', 'Tap start, end, then the bulge.', '<path d="M4 19Q6 5 20 5" stroke-width="3"/>'],
    ['woofer', 'Woofer', 'Tap a panel to mount a woofer.', '<path d="M5 9h4l8-5v16l-8-5H5z"/>'],
    ['mid', 'Midrange', 'Tap a panel to mount a midrange.', '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/>'],
    ['tweeter', 'Tweeter', 'Tap a panel to mount a tweeter.', '<path d="M7 7a7 7 0 010 10M7 7v10M17 9l3-2M17 15l3 2M18 12h3"/>'],
    ['pr', 'Passive radiator', 'Tap a panel to mount a passive radiator.', '<path d="M8 4v16M8 6q9 6 0 12"/>'],
    ['port', 'Port', 'Tap the mouth on a panel, then the inner end.', '<path d="M3 8h15M3 16h15"/><ellipse cx="18" cy="12" rx="2.5" ry="4"/>'],
    ['open', 'Open end', 'Tap two points to mark a mouth or open end.', '<path d="M5 4v4M5 16v4M5 9v6" stroke-dasharray="2 3"/><path d="M9 12h11m-3-3l3 3-3 3"/>'],
    ['brace', 'Brace', 'Tap two points to add a brace.', '<path d="M4 4v16M20 4v16M4 12h16"/>'],
    ['damp', 'Damping', 'Tap two corners of a stuffed or lined area.', '<path d="M4 8q3-4 6 0t6 0 4 0M4 14q3-4 6 0t6 0 4 0M4 20q3-4 6 0t6 0 4 0"/>'],
    ['dim', 'Dimension', 'Tap two points to measure between them.', '<path d="M4 6v12M20 6v12M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3"/>'],
    ['trim', 'Trim', 'Tap the piece of a panel to cut away, up to where lines cross it.', '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8l12 9M8 16L20 7"/>'],
    ['extend', 'Extend', 'Tap near an end to stretch it to the next line.', '<path d="M20 4v16M4 12h12M12 8l4 4-4 4"/>'],
    ['split', 'Split', 'Tap a panel to cut it in two.', '<path d="M3 12h7M14 12h7M13 5l-2 14"/>'],
    ['erase', 'Delete', 'Tap a part to delete it.', '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>']
  ];
  const GROUPS = [['Edit', ['select', 'trim', 'extend', 'split', 'erase', 'dim']], ['Draw', ['panel', 'box', 'curve']], ['Drivers', ['woofer', 'mid', 'tweeter', 'pr']], ['Parts', ['port', 'open', 'brace', 'damp']]];
  const SNAPS = [['grid', 'Grid'], ['end', 'Ends'], ['mid', 'Middle'], ['cross', 'Crossing'], ['on', 'On line'], ['sq', 'Square'], ['ang', '15° angles']];

  // ---- geometry (pure) ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k], len = a => Math.hypot(a[0], a[1]), dist = (a, b) => len(sub(a, b)), lerp = (a, b, k) => add(a, mul(sub(b, a), k));
  const same = (a, b) => dist(a, b) < 0.6;
  const projT = (p, a, b) => { const d = sub(b, a), l2 = d[0] * d[0] + d[1] * d[1]; return l2 ? ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l2 : 0; };
  const nearSeg = (p, a, b) => lerp(a, b, Math.max(0, Math.min(1, projT(p, a, b))));
  function cross(a, b, c, d) { const r = sub(b, a), s = sub(d, c), den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-9) return null; const q = sub(c, a); return { t: (q[0] * s[1] - q[1] * s[0]) / den, u: (q[0] * r[1] - q[1] * r[0]) / den }; }
  function poly(o) { if (o.type !== 'curve') return o.pts; const [a, b, c] = o.pts, out = []; for (let i = 0; i <= 24; i++) { const k = i / 24; out.push(lerp(lerp(a, c, k), lerp(c, b, k), k)); } return out; }
  const segs = o => { const p = poly(o), out = []; for (let i = 1; i < p.length; i++) out.push([p[i - 1], p[i]]); return out; };
  const lineSegs = (items, skip) => items.filter(o => o !== skip && LINE.includes(o.type)).flatMap(segs);
  const pathLen = o => segs(o).reduce((s, q) => s + dist(q[0], q[1]), 0);
  // parameters along a-b where other lines cross it
  function cuts(o, items) { const [a, b] = o.pts, out = []; lineSegs(items, o).forEach(([c, d]) => { const x = cross(a, b, c, d); if (x && x.t > 0.002 && x.t < 0.998 && x.u >= -0.002 && x.u <= 1.002) out.push(x.t); }); return out.sort((p, q) => p - q).filter((v, i, A) => !i || v - A[i - 1] > 0.002); }
  function trim(o, items, p) { if (o.type === 'curve') return []; const [a, b] = o.pts, t = projT(p, a, b), c = [0, ...cuts(o, items), 1]; let i = 0; while (i < c.length - 2 && t > c[i + 1]) i++;
    const out = [], piece = (u, v) => { if (dist(lerp(a, b, u), lerp(a, b, v)) > 1) out.push(Object.assign({}, o, { pts: [lerp(a, b, u), lerp(a, b, v)] })); }; piece(0, c[i]); piece(c[i + 1], 1); return out; }
  function extend(o, items, p) { if (o.type === 'curve' || o.pts.length < 2) return false; const end = dist(p, o.pts[0]) < dist(p, o.pts[1]) ? 0 : 1, a = o.pts[1 - end], b = o.pts[end]; let best = Infinity;
    lineSegs(items, o).forEach(([c, d]) => { const x = cross(a, b, c, d); if (x && x.t > 1.001 && x.u >= -0.001 && x.u <= 1.001 && x.t < best) best = x.t; }); if (best === Infinity) return false; o.pts[end] = lerp(a, b, best); return true; }
  // enclosed side area: paint the walls on a grid, flood in from outside, count what the flood cannot reach
  function gridOf(items) {
    const walls = items.filter(o => o.type === 'panel' || o.type === 'curve' || o.type === 'open'); if (!walls.length) return null;
    const P = walls.flatMap(poly), x0 = Math.min(...P.map(p => p[0])) - 40, y0 = Math.min(...P.map(p => p[1])) - 40, x1 = Math.max(...P.map(p => p[0])) + 40, y1 = Math.max(...P.map(p => p[1])) + 40;
    const cell = Math.max(2, Math.sqrt((x1 - x0) * (y1 - y0) / 180000)), nx = Math.ceil((x1 - x0) / cell), ny = Math.ceil((y1 - y0) / cell), G = new Uint8Array(nx * ny);
    walls.forEach(o => { const h = o.type === 'open' ? cell : Math.max((o.t || 18) / 2, cell * 0.75); segs(o).forEach(([a, b]) => {
      const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - h - x0) / cell)), i1 = Math.min(nx - 1, Math.ceil((Math.max(a[0], b[0]) + h - x0) / cell)), j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - h - y0) / cell)), j1 = Math.min(ny - 1, Math.ceil((Math.max(a[1], b[1]) + h - y0) / cell));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = [x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell]; if (dist(p, nearSeg(p, a, b)) <= h) G[j * nx + i] = 1; } }); });
    const st = [0]; G[0] = 2; while (st.length) { const k = st.pop(), i = k % nx, j = (k / nx) | 0; [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].forEach(([a, b]) => { if (a >= 0 && b >= 0 && a < nx && b < ny && !G[b * nx + a]) { G[b * nx + a] = 2; st.push(b * nx + a); } }); }
    // v0.435 a box with dividers: only the woofer's chamber counts (0), the other drivers' chambers are marked 3
    const wf = items.filter(o => o.type === 'woofer'); if (wf.length && items.some(o => o.div)) { const y = wf.reduce((s, o) => s + o.pts[0][1], 0) / wf.length, j = Math.max(0, Math.min(ny - 1, Math.floor((y - y0) / cell))); let i = 0; while (i < nx && G[j * nx + i]) i++;
      if (i < nx) { const q = [j * nx + i]; G[q[0]] = 9; while (q.length) { const k = q.pop(), a = k % nx, b = (k / nx) | 0; [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]].forEach(([c, d]) => { if (c >= 0 && d >= 0 && c < nx && d < ny && !G[d * nx + c]) { G[d * nx + c] = 9; q.push(d * nx + c); } }); } for (let k = 0; k < G.length; k++) G[k] = G[k] === 9 ? 0 : G[k] === 0 ? 3 : G[k]; } }
    return { G, nx, ny, x0, y0, cell };
  }
  function enclosed(items) { const g = gridOf(items); if (!g) return { area: 0, cell: 4 }; let n = 0; for (let k = 0; k < g.G.length; k++) if (!g.G[k]) n++; return { area: n * g.cell * g.cell, cell: g.cell }; }
  // v0.422 slot ports: the width used (0 = the full inside width) and the sides (+1, -1 across the slot) that need a shelf because no drawn panel is there
  const slotW = (o, wi) => o.w > 0 ? Math.min(o.w, wi) : wi;
  function slotWalls(items, o) { const [a, c] = o.pts, l = dist(a, c) || 1, n = [-(c[1] - a[1]) / l, (c[0] - a[0]) / l], m = lerp(a, c, 0.5); return [1, -1].filter(k => { const q = add(m, mul(n, k * (o.d / 2 + 2))); return !items.some(p => (p.type === 'panel' || p.type === 'curve') && segs(p).some(([e, f]) => dist(q, nearSeg(q, e, f)) <= (p.t || 18) / 2 + 1)); }); }
  // the centres of round ports that leave through a side panel, side by side along the depth
  const drawnFace = (o, ox, Dd, was) => o.sl ? 'front' : o.out < 0 ? 'left' : o.out > 0 ? 'right' : Math.abs(o.pts[0][0] - ox - Dd) <= 25 ? 'back' : Math.abs(o.pts[0][0] - ox) <= 25 ? 'front' : was === 'back' ? 'back' : 'front';   // v0.434 the panel a drawn round port leaves through
  const sidePts = o => Array.from({ length: o.n || 1 }, (_, i) => [o.pts[0][0] + (i - ((o.n || 1) - 1) / 2) * o.d * 1.3, o.pts[0][1]]);
  function volume(D) {
    const walls = D.items.filter(o => o.type === 'panel'), t = walls.length ? walls[0].t || 18 : 18, wi = Math.max(0, D.W - 2 * t), A = enclosed(D.items).area;
    const X = walls.flatMap(o => o.pts.map(q => q[0])), x0 = Math.min(...X) - t / 2, x1 = Math.max(...X) + t / 2;
    const inLen = o => !o.out && X.length && o.pts.some(q => q[0] < x0 - 0.5 || q[0] > x1 + 0.5) ? Math.min(pathLen(o), Math.max(0, x1 - x0 - t - 10)) : pathLen(o);
    const port = D.items.filter(o => o.type === 'port').reduce((s, o) => { if (!o.sl) return s + Math.PI * Math.pow(o.d / 2, 2) * inLen(o) * (o.n || 1); const w = slotW(o, wi), L = Math.max(0, inLen(o) - t); return s + L * (w * (o.d + t * slotWalls(D.items, o).length) + (w < wi - 1 ? t * (o.d + t) : 0)); }, 0);   // v0.422 a slot takes its air, its shelf and its side wall
    return { litres: A > 0 ? Math.max(0, A * wi - port) / 1e6 : 0, wi, port: port / 1e6 };
  }
  // snapping: the nearest special point within reach wins, then lines, then the grid
  function snap(p, items, o) {
    const r = o.r, on = o.on, C = [], L = lineSegs(items, o.skip), ends = items.filter(q => q !== o.skip && q.type !== 'damp').flatMap(q => q.type === 'curve' ? q.pts.slice(0, 2) : q.pts);
    const push = (pt, kind, rank) => { const d = dist(p, pt); if (d <= r) C.push({ p: pt, kind, k: d + rank * r * 0.25 }); };
    if (on.end) ends.forEach(e => push(e, 'end', 0));
    if (on.mid) L.forEach(([a, b]) => push(lerp(a, b, 0.5), 'middle', 1));
    if (on.cross) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const x = cross(L[i][0], L[i][1], L[j][0], L[j][1]); if (x && x.t >= 0 && x.t <= 1 && x.u >= 0 && x.u <= 1) push(lerp(L[i][0], L[i][1], x.t), 'crossing', 0.5); }
    if (C.length) { const best = C.sort((a, b) => a.k - b.k)[0]; return { p: best.p.slice(), kind: best.kind }; }
    if (on.on) { let best = null; L.forEach(([a, b]) => { const q = nearSeg(p, a, b), d = dist(p, q); if (d <= r * 0.7 && (!best || d < best.d)) best = { d, p: q }; }); if (best) return { p: best.p, kind: 'on line' }; }
    let q = p.slice(), kind = '', guides = [];
    if (o.from && on.ang) { const v = sub(p, o.from), l = len(v), a = Math.round(Math.atan2(v[1], v[0]) / (Math.PI / 12)) * (Math.PI / 12), l2 = on.grid ? Math.round(l / o.step) * o.step : l; return { p: add(o.from, [Math.cos(a) * l2, Math.sin(a) * l2]), kind: Math.round(a * 180 / Math.PI) + '°' }; }
    if (on.grid) q = [Math.round(q[0] / o.step) * o.step, Math.round(q[1] / o.step) * o.step];
    if (on.sq) { const E = o.from ? ends.concat([o.from]) : ends; [0, 1].forEach(k => { let best = null; E.forEach(e => { const d = Math.abs(p[k] - e[k]); if (d <= r * 0.6 && (!best || d < best.d)) best = { d, e }; }); if (best) { q[k] = best.e[k]; guides.push([k, best.e]); kind = 'square'; } }); }
    return { p: q, kind, guides };
  }
  window.lsdD2 = { snap, trim, extend, volume, enclosed, cuts, fromDesign:id => fromDesign(id), fitDrawing:(id, D) => fitDrawing(id, D, fromDesign(id)) };

  // ---- the drawing from the current design ----
  function fromDesign(id) {
    const items = [], line = (type, a, b, t) => items.push({ type, pts: [a, b], t }), drv = (type, x, y, size, ang) => items.push({ type, pts: [[x, y]], size, ang: ang === undefined ? 180 : ang });
    let W = 250;
    try {
      const d = id === 'tl' ? computeDesign(state) : GT[id].d, s = id === 'tl' ? state : GT[id].s;
      if (!d || (id !== 'tl' && id !== 'ob' && !d.box)) return { items, W };   // no drivers yet: an empty board
      if (id === 'ob') { const t = s.t || 25; W = s.W; line('panel', [t / 2, 0], [t / 2, d.H], t); (d.ys || [d.yC]).forEach(y => drv('woofer', 0, y, s.frameD)); return { items, W }; }
      const t = d.t || s.t || 18, D = id === 'tl' ? d.dext : d.box.D, H = id === 'tl' ? d.hext : d.box.H; W = Math.round(id === 'tl' ? d.wext : d.box.W);
      const a = t / 2; const G = id !== 'tl' && ownBox(d.box) ? lsdBody.geo(d.box) : null, st = id !== 'tl' && d.box.shape === 'step' && d.box.ys < d.box.h - 1 ? d.box : null; if (st) { const y = t + st.ys + t / 2, x = st.sd + a; line('panel', [a, a], [a, y], t); line('panel', [a, y], [x, y], t); line('panel', [x, y], [x, H - a], t); line('panel', [x, H - a], [D - a, H - a], t); } else if (G && !G.bad) { const Q = lsdShape.offsetPoly(G.out.side, -a).map(p => [D / 2 - p[0], p[1] + t]); Q.forEach((p, i) => line('panel', p, Q[(i + 1) % Q.length], t)); } else { line('panel', [a, a], [a, H - a], t); line('panel', [a, H - a], [D - a, H - a], t); } if (!G || G.bad) { line('panel', [D - a, H - a], [D - a, a], t); line('panel', [D - a, a], [a, a], t); }
      if (id !== 'tl' && d.box.ch) d.box.ch.forEach(z => { const y = z.lower ? t + z.y1 + t / 2 : t + z.y0 - t / 2; const Z = G && !G.bad ? lsdShape.runsAt([G.inn.side], y - t)[0] : null; items.push({ type: 'panel', pts: Z ? [[D / 2 - Z[1], y], [D / 2 - Z[0], y]] : [[t, y], [D - t, y]], t, div: 1 }); });   // v0.435 the dividers between the drivers' chambers
      if (id === 'tl') { let z = t; const inner = H - 2 * t; (d.laneDepths || []).forEach((l, i) => { z += l; if (i >= d.folds - 1) return; const gap = Math.min(Math.max((l + d.laneDepths[i + 1]) / 2, 30), inner * 0.6), x = z + d.it / 2; line('panel', [x, tlTop(d, i) ? t : t + gap], [x, tlTop(d, i) ? H - t - gap : H - t], d.it); z += d.it; });
        const mh = d.mouth.h, v = state.ventloc, open = (i, p, r, c0, c1) => { const w = items[i]; items.splice(i, 1, Object.assign({}, w, { pts: [w.pts[0], c0] }), Object.assign({}, w, { pts: [c1, w.pts[1]] })); items.push({ type: 'open', pts: [p, r] }); };
        if (v === 'front') open(0, [a, t], [a, t + mh], [a, t], [a, t + mh]); else if (v === 'rear') open(2, [D - a, t + 6], [D - a, t + 6 + mh], [D - a, t + 6 + mh], [D - a, t + 6]); else { const c = d.lastLaneCenterFromFront + t; open(3, [c - mh / 2, a], [c + mh / 2, a], [c + mh / 2, a], [c - mh / 2, a]); }
        const holes = mntTlLayout(d).front.filter(o => !o.rect && o.kind !== 'port'); (holes.length ? holes : [{ y: H * state.driverHeightPct, od: state.dia }]).forEach(o => drv(/tweet/i.test(o.who || '') ? 'tweeter' : /mid/i.test(o.who || '') ? 'mid' : 'woofer', 0, Math.round(o.y), o.od || state.dia)); }
      else { mntBoxLayout(id, d, s).front.filter(o => o.kind === 'drv').forEach(o => { drv(/tweet/i.test(o.who) ? 'tweeter' : /mid/i.test(o.who) ? 'mid' : 'woofer', shpBack(d.box, t, o.y), Math.round(o.y), o.od); if (posRole(o.who) === 'u') items[items.length - 1].r = 'u'; });
        if (id === 'ported' && s.pType === 'round' && d.Lp > 0 && !['fb', 'lr', 'bottom'].includes(s.ptFace)) { const q = mntBoxLayout(id, d, s), F = s.ptFace || 'front', L = q.front.concat(q.back, q.left || [], q.right || []).filter(o => o.kind === 'port'), y = Math.round((L[0] || { y: 60 }).y), mx = L.length ? L.reduce((a, o) => a + o.x, 0) / L.length : 0, Lp = d.Lp * 10, x0 = F === 'back' ? D : F === 'front' ? 0 : Math.round(D / 2 + (F === 'left' ? -mx : mx)), o = { type: 'port', pts: [[x0, y], [F === 'back' ? D - Lp : F === 'front' ? Lp : x0 + Math.round(Lp), y]], d: s.Dp * 10, n: s.Np || 1 }; if (F === 'left') o.out = -1; if (F === 'right') o.out = 1; items.push(o); }
        if (id === 'ported' && d.slot && d.Lp > 0 && (s.slotFace || 'front') === 'front' && !lsdSlots(s, d.box, d).fold) items.push({ type: 'port', sl: 1, pts: [[0, t + (d.box.wY0 || 0) + lsdSlotUp(s, d.box) + s.sH / 2], [Math.max(t + 5, d.Lp * 10), t + (d.box.wY0 || 0) + lsdSlotUp(s, d.box) + s.sH / 2]], d: +s.sH, w: s.sW > 0 ? Math.round(d.slotW) : 0, n: 1 }); }
    } catch (e) { try { lsdLog('2D edit: from design', e, true); } catch (x) {} }
    return { items, W };
  }

  // ---- editor ----
  const E = { on: false, id: null, tool: 'select', sel: -1, start: null, curve: null, view: { k: 1, x: 0, y: 0 }, hist: [], fut: [], snaps: { grid: true, end: true, mid: true, cross: true, on: true, sq: true, ang: false }, step: 1, t: 18, ptr: new Map(), hover: null, dims: true };
  const KEY = id => 'lsd-gt-dr2d' + id + (window.lsdBoxes ? lsdBoxes.dkey(id) : '');
  // v0.470 a drawing is kept with a stamp of the design it belongs to. It opens again only while it is still that design, closed, with that design's drivers in it; any other one is set aside, never lost
  const OLD = id => KEY(id) + '-old', DRVS = ['woofer', 'mid', 'tweeter', 'pr'];
  const stored = (id, old) => { try { const D = JSON.parse(lsdLS.getItem(old ? OLD(id) : KEY(id)) || 'null'); return D && Array.isArray(D.items) ? D : null; } catch (e) { return null; } };
  const stampOf = b => JSON.stringify([b.W, b.items]);
  const save = () => { try { E.D.base = stampOf(fromDesign(E.id)); E.D.auto = stampOf(E.D) === E.D.base; lsdLS.setItem(KEY(E.id), JSON.stringify(E.D)); } catch (e) {} };
  function setAside(id, D) { try { if (D && D.items.length) lsdLS.setItem(OLD(id), JSON.stringify(D)); lsdLS.removeItem(KEY(id)); } catch (e) {} }
  // The design's numbers are the only copy. A stored drawing holds what you drew differently: the parts you left alone are read
  // from the design every time it is shown. D.base is what the design drew when the drawing was saved, so the two can be told apart.
  function fromNumbers(D, base) {
    let old; try { const q = JSON.parse(D.base); old = { W: q[0], items: q[1] }; } catch (e) { return null; }
    const grp = o => o.type + (o.div ? '/div' : ''), isWall = o => (o.type === 'panel' || o.type === 'curve') && !o.div;
    const near = (a, b) => grp(a) === grp(b) && a.pts.length === b.pts.length && a.pts.every((p, i) => Math.abs(p[0] - b.pts[i][0]) <= 6 && Math.abs(p[1] - b.pts[i][1]) <= 6) && (a.t || 0) === (b.t || 0);
    const keyed = L => { const n = {}; return L.map(o => { const g = grp(o); n[g] = (n[g] || 0) + 1; return { o, k: g + n[g] }; }); };
    const O = keyed(old.items), N = keyed(base.items), used = new Set(), match = D.items.map(o => { const m = O.find(q => !used.has(q.k) && near(o, q.o)); if (m) used.add(m.k); return m; });
    // the outside walls go together: if you reshaped any of them, all stay as drawn so the box stays closed
    const wallsAsDrawn = O.filter(q => isWall(q.o)).some(q => !used.has(q.k)) || D.items.some((o, i) => isWall(o) && !match[i] && D.items.length && O.filter(q => isWall(q.o)).length !== N.filter(q => isWall(q.o)).length);
    const oldT = (old.items.find(isWall) || {}).t, newT = (base.items.find(isWall) || {}).t, items = [];
    D.items.forEach((o, i) => {
      let m = match[i];
      if (m && !wallsAsDrawn) { const n = N.find(q => q.k === m.k); if (n) items.push(JSON.parse(JSON.stringify(n.o))); return; }   // left alone: straight from the design
      const c = JSON.parse(JSON.stringify(o));
      if (c.type === 'panel' || c.type === 'curve') { if (c.t === oldT && newT) c.t = newT; }
      else if (c.type !== 'dim' && c.type !== 'damp') {   // a driver or port you moved stays where you put it; its sizes are still the design's
        const k = grp(o) + D.items.slice(0, i + 1).filter(q => grp(q) === grp(o)).length, a = (m || O.find(q => q.k === k) || {}).o, b = (N.find(q => q.k === (m ? m.k : k)) || {}).o;
        if (a && b) { const dx = b.pts[0][0] - a.pts[0][0], dy = b.pts[0][1] - a.pts[0][1]; if (c.type === 'port' && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) c.pts = c.pts.map(p => [p[0] + dx, p[1] + dy]);   // the port moved in the menu (drivers moved in the menu or 3D are written into the drawing by syncDrv)
          ['size', 'd', 'n', 'w', 'sl', 'out'].forEach(p => { if (a[p] !== b[p]) c[p] = b[p]; });
          if (c.type === 'port' && Math.abs(pathLen(a) - pathLen(b)) > 1) { const l = pathLen(c) || 1, L = pathLen(b); c.pts = [c.pts[0], [c.pts[0][0] + (c.pts[1][0] - c.pts[0][0]) * L / l, c.pts[0][1] + (c.pts[1][1] - c.pts[0][1]) * L / l]]; } }
      }
      items.push(c);
    });
    N.forEach(q => { if (!O.some(a => a.k === q.k) && !(isWall(q.o) && wallsAsDrawn)) items.push(JSON.parse(JSON.stringify(q.o))); });   // a part the design has gained since
    return Object.assign({}, D, { items, W: D.W === old.W ? base.W : D.W });
  }
  // the drawing as this design's own, or null when it is not: D stored, base what the design draws by itself
  function fitDrawing(id, D, base) {
    if (!D || !D.items.length || !base.items.length) return null; const box = id === 'sealed' || id === 'ported', same = D.base === stampOf(base);
    if (box) { const t = GT[id]; if (!t || !(D.live && D.sig === sigOf(t.s))) return null; } else if (!same) return null;
    if (box && !same && D.base) { const M = fromNumbers(D, base); if (M) return volume(M).litres > 0.05 ? M : null; }
    if (id !== 'ob' && !(volume(D).litres > 0.05)) return null;
    const isD = o => DRVS.includes(o.type), of = (X, k) => X.items.filter(o => o.type === k), cnt = X => DRVS.map(k => of(X, k).length).join();
    if (id !== 'ob' && !same && cnt(D) !== cnt(base)) { const hy = X => { const y = X.items.filter(o => o.type === 'panel' || o.type === 'curve').flatMap(o => poly(o).map(p => p[1])); return Math.max(...y) - Math.min(...y); };
      if (Math.abs(hy(D) - hy(base)) > 5) return null; D = Object.assign({}, D, { items: D.items.filter(o => !isD(o) && !o.div).concat(base.items.filter(o => isD(o) || o.div)) }); }   // drivers were added or taken away: the walls stay, the design's own drivers go in
    else if (cnt(D) !== cnt(base)) return null;
    DRVS.forEach(k => { const b = of(base, k); of(D, k).forEach((o, i) => { if (b[i] && b[i].size) o.size = b[i].size; }); });
    if (id === 'ported' && !same) { const p = of(D, 'port'), b = of(base, 'port'); if (b.length && p.length && (!!p[0].sl !== !!b[0].sl || Math.abs(p[0].d - b[0].d) > 0.6 || (p[0].n || 1) !== (b[0].n || 1) || Math.abs(pathLen(p[0]) - pathLen(b[0])) > 5 + 0.06 * pathLen(b[0])) || p.length && !b.length) D = Object.assign({}, D, { items: D.items.filter(o => o.type !== 'port').concat(b) }); }   // the port was changed in the menu
    return D;
  }

  const snapShot = () => JSON.stringify(E.D);
  const mark = before => { if (before === snapShot()) return; E.hist.push(before); if (E.hist.length > 200) E.hist.shift(); E.fut = []; E.touched = true; save(); live(); };
  // v0.472 the driver list follows the drawing both ways: a driver that is deleted, or undone, leaves the design too
  const roleOf = o => o.type === 'woofer' ? 'w' : o.type === 'tweeter' ? 't' : o.type === 'mid' ? (o.r === 'u' ? 'u' : 'm') : o.type === 'pr' ? 'pr' : '';
  function drvCount(D) { const n = { w: 0, t: 0, m: 0, u: 0, pr: 0 }; (D && D.items || []).forEach(o => { const r = roleOf(o); if (r) n[r]++; }); return n; }
  function driversGone(was) { const now = drvCount(E.D), T = GT[E.id]; if (!E.D.items.length || !T || FLOW.spk !== E.id || !drvXok()) return; try {
    [['t', 2], ['m', 3], ['u', 4], ['w', 1]].forEach(([r, need]) => { for (let k = was[r] - now[r]; k > 0; k--) { const has = r === 'w' ? (+T.s.Nd || 1) + (drvHalfOn() ? 1 : 0) : FLOW.ways >= need ? bandN(r) : 0; if (has <= now[r]) break;
      if (r === 'w' && has < 2) { E.msg = 'The design keeps its woofer. To take it out, use × on its row on the Type page.'; break; }
      drvRemoveBand(r === 'w' && !(T.s.Nd > 1) ? 'b' : r); E.msg = 'Driver list updated: ' + ({ w: 'a woofer', t: 'a tweeter', m: 'a midrange', u: 'an upper midrange' })[r] + ' less' + (r === 'w' ? '' : ', now ' + FLOW.ways + '-way') + '.'; } });
    if (E.id === 'ported' && was.pr > now.pr && T.s.pType === 'pr') { if (now.pr) T.s.prN = Math.min(4, now.pr); else T.s.pType = 'round'; gChanged(T); E.msg = now.pr ? 'Driver list updated: ' + now.pr + ' passive radiators.' : 'The passive radiator is out. The design has a round port again.'; } } catch (e) { try { lsdLog('2D edit: driver gone', e, true); } catch (x) {} } }
  function driversBack(was) { const now = drvCount(E.D); [['w', 'woofer'], ['t', 'tweeter'], ['m', 'mid'], ['pr', 'pr']].forEach(([r, t]) => { for (let k = now[r] - was[r]; k > 0; k--) driverAdded(t); }); }
  // two drivers on one wall that run into each other, or one that hangs over the end of its wall
  function clash(D) { const d = D.items.filter(o => o.pts.length === 1 && o.size > 0), P = D.items.filter(o => o.type === 'panel'); let bad = '';
    d.forEach((a, i) => { const u = (a.ang || 0) * Math.PI / 180, t = [-Math.sin(u), Math.cos(u)], n = [Math.cos(u), Math.sin(u)], dot = (p, q) => p[0] * q[0] + p[1] * q[1]; d.slice(i + 1).forEach(b => { const v = sub(b.pts[0], a.pts[0]); if (Math.abs((a.ang || 0) - (b.ang || 0)) < 1 && Math.abs(dot(v, n)) < 40 && Math.abs(dot(v, t)) < (a.size + b.size) / 2 - 2) bad = 'drivers overlap'; });
      const w = P.map(o => ({ o, d: dist(a.pts[0], nearSeg(a.pts[0], o.pts[0], o.pts[1])) })).sort((x, y) => x.d - y.d)[0]; if (bad || !w || w.d > 60) return; const e = P.flatMap(o => o.pts).map(p => dot(sub(p, a.pts[0]), t)), h = 9; if (Math.min(...e) - h > -a.size / 2 + 2 || Math.max(...e) + h < a.size / 2 - 2) bad = 'a driver hangs past its panel'; });
    return bad; }
  const change = (fn, keep) => { const b = snapShot(), n = drvCount(E.D); fn(); mark(b); if (!keep) driversGone(n); paint(); };
  function undo(redo) { const from = redo ? E.fut : E.hist, to = redo ? E.hist : E.fut; if (!from.length) return; optAsIs(); const n = drvCount(E.D); to.push(snapShot()); E.D = JSON.parse(from.pop()); E.sel = -1; E.start = E.curve = null; E.touched = true; E.msg = ''; driversGone(n); driversBack(n); save(); live(); paint(); }

  const host = id => id === 'tl' ? document.getElementById('viewport') : document.getElementById(id + '-viewport');
  const q = s => E.el.querySelector(s);
  const toScr = p => [E.view.x + p[0] * E.view.k, E.view.y - p[1] * E.view.k];
  const toMm = (x, y) => [(x - E.view.x) / E.view.k, (E.view.y - y) / E.view.k];
  const size = () => { const r = q('.d2-svg').getBoundingClientRect(); return { w: r.width || 600, h: r.height || 400, r }; };
  function fit() {
    const P = E.D.items.flatMap(o => o.type === 'curve' ? poly(o) : o.pts), s = size(), x0 = P.length ? Math.min(...P.map(p => p[0])) : 0, x1 = P.length ? Math.max(...P.map(p => p[0])) : 400, y0 = P.length ? Math.min(...P.map(p => p[1])) : 0, y1 = P.length ? Math.max(...P.map(p => p[1])) : 600;
    const I = lsdStrip.board(E.el, E.id === 'sealed' || E.id === 'ported' ? 44 : 8, 60); I.bottom = (q('.d2-bottom').offsetHeight || 70) + 12;   // v0.533 the tools are always down the right
    const bx = E.id === 'sealed' || E.id === 'ported', L = Math.max(56, I.left + (bx ? 60 : 44)), R = Math.max(24, I.right + (bx ? 34 : 14)), T = I.top + (bx ? 26 : 28), B = I.bottom + (bx ? 26 : 12), k = Math.max(0.05, Math.min((s.w - L - R) / Math.max(100, x1 - x0 + 60), (s.h - T - B) / Math.max(100, y1 - y0 + 60)));
    E.view = { k, x: L + (s.w - L - R) / 2 - k * (x0 + x1) / 2, y: T + (s.h - T - B) / 2 + k * (y0 + y1) / 2 };
  }

  const f0 = v => Math.round(v);
  function dimLine(a, b, off, label, cls, z, zv, ro) {
    const A = toScr(a), B = toScr(b), v = sub(B, A), l = len(v); if (l < (z === 'D' ? 3 : 12)) return ''; const n = [-v[1] / l, v[0] / l], A2 = add(A, mul(n, off)), B2 = add(B, mul(n, off)), m = lerp(A2, B2, 0.5);
    let ang = Math.atan2(v[1], v[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    return `<g class="d2-dim ${cls || ''}"><path d="M${A}L${A2}M${B}L${B2}M${A2}L${B2}"/><circle cx="${A2[0]}" cy="${A2[1]}" r="2"/><circle cx="${B2[0]}" cy="${B2[1]}" r="2"/><text${lsdSize.at(z, zv, ro)} x="${m[0]}" y="${m[1]}" transform="rotate(${ang} ${m[0]} ${m[1]})" dy="-4">${label}</text></g>`;
  }
  function drawItem(o, i) {
    const k = E.view.k, sel = i === E.sel ? ' sel' : '', P = o.pts.map(toScr);
    if (o.type === 'panel') return `<path class="d2-panel${sel}" data-i="${i}" d="M${P[0]}L${P[1]}" style="stroke-width:${Math.max(3, o.t * k)}px"/>`;
    if (o.type === 'curve') return `<path class="d2-panel${sel}" data-i="${i}" d="M${P[0]}Q${P[2]} ${P[1]}" style="stroke-width:${Math.max(3, o.t * k)}px"/>`;
    if (o.type === 'brace') return `<path class="d2-brace${sel}" d="M${P[0]}L${P[1]}" style="stroke-width:${Math.max(3, 12 * k)}px"/>`;
    if (o.type === 'open') return `<path class="d2-open${sel}" d="M${P[0]}L${P[1]}"/>`;
    if (o.type === 'damp') { const x = Math.min(P[0][0], P[1][0]), y = Math.min(P[0][1], P[1][1]); return `<rect class="d2-damp${sel}" x="${x}" y="${y}" width="${Math.abs(P[1][0] - P[0][0])}" height="${Math.abs(P[1][1] - P[0][1])}"/>`; }
    if (o.type === 'port' && o.out && !o.sl) return `<g class="d2-port${sel}">${sidePts(o).map(p => { const c = P[0].slice(); c[0] += (p[0] - o.pts[0][0]) * k; return `<circle class="fill" cx="${c[0]}" cy="${c[1]}" r="${o.d * k / 2}"/><circle class="rim" cx="${c[0]}" cy="${c[1]}" r="${o.d * k / 2}"/>`; }).join('')}<path class="axis" d="M${P[0]}L${P[1]}"/></g>`;   // v0.422 seen end on
    if (o.type === 'port') { const v = sub(P[1], P[0]), l = len(v) || 1, n = mul([-v[1] / l, v[0] / l], o.d * k / 2); return `<g class="d2-port${sel}"><path class="fill" d="M${add(P[0], n)}L${add(P[1], n)}L${sub(P[1], n)}L${sub(P[0], n)}Z"/><path d="M${add(P[0], n)}L${add(P[1], n)}M${sub(P[0], n)}L${sub(P[1], n)}"/><path class="axis" d="M${P[0]}L${P[1]}"/></g>`; }
    if (o.type === 'dim') return dimLine(o.pts[0], o.pts[1], 22, f0(dist(o.pts[0], o.pts[1])), 'user' + sel, sel ? 'user' : '', dist(o.pts[0], o.pts[1]), 1);
    // a driver seen from the side: frame on the panel, cone going in, magnet behind it
    const R = o.size / 2 * k, dep = o.size * (o.type === 'tweeter' ? 0.22 : o.type === 'pr' ? 0.18 : 0.42) * k, path = o.type === 'pr' ? `M0 ${-R}L0 ${R}M0 ${-R * 0.8}L${dep} ${-R * 0.3}L${dep} ${R * 0.3}L0 ${R * 0.8}` : `M0 ${-R}L0 ${R}M0 ${-R * 0.85}L${dep * 0.7} ${-R * 0.3}L${dep * 0.7} ${R * 0.3}L0 ${R * 0.85}M${dep * 0.7} ${-R * 0.42}h${dep * 0.5}v${R * 0.84}h${-dep * 0.5}z`;
    const a = o.ang * Math.PI / 180, out = [Math.cos(a), -Math.sin(a)], at = sub(P[0], mul(out, dep * 1.2 + 8));
    return `<g class="d2-drv ${o.type}${sel}" transform="translate(${P[0]}) rotate(${-o.ang + 180})"><path d="${path}"/></g><text class="d2-name" data-di="${i}" x="${at[0]}" y="${at[1] + 4}" text-anchor="${out[0] > 0.3 ? 'end' : out[0] < -0.3 ? 'start' : 'middle'}"><title>${escH(dName(o.type))}</title>${escH(lsdApart.short(dName(o.type)))}</text>`;
  }
  function paint() { paint0(); if (window.lsdReshape) lsdReshape.paint(); }
  function paint0() {
    if (!E.on) return; E.dims = APP.showDims !== false; const dbtn = E.el.querySelector('[data-a=dims]'); if (dbtn) dbtn.classList.toggle('on', E.dims);
    const s = size(), k = E.view.k, I = E.D.items;
    let major = 100; while (major * k < 40) major *= 5; const minor = major / 5;
    const gx = (step, cls) => { if (step * k < 6) return ''; let d = ''; const a = toMm(0, s.h), b = toMm(s.w, 0); for (let x = Math.ceil(a[0] / step) * step; x <= b[0]; x += step) d += `M${toScr([x, 0])[0]} 0V${s.h}`; for (let y = Math.ceil(a[1] / step) * step; y <= b[1]; y += step) d += `M0 ${toScr([0, y])[1]}H${s.w}`; return `<path class="${cls}" d="${d}"/>`; };
    let h = gx(minor, 'd2-g1') + gx(major, 'd2-g2') + `<path class="d2-floor" d="M0 ${toScr([0, 0])[1]}H${s.w}"/>`;
    const order = ['damp', 'panel', 'curve', 'brace', 'port', 'open', 'woofer', 'mid', 'tweeter', 'pr', 'dim'];
    try { if (window.lsdBoxes && lsdBoxes.ghosts) h += lsdBoxes.ghosts(E, toScr); } catch (e) {}
    order.forEach(ty => I.forEach((o, i) => { if (o.type === ty) h += drawItem(o, i); }));
    if (E.id === 'ported') try { h += lsdPortGhost(toScr); } catch (e) {}
    // overall outside sizes
    const solid = I.filter(o => o.type === 'panel' || o.type === 'curve');
    const so = I[E.sel], own = so && isPart(so);
    if (E.dims && solid.length && !own) { const B = solid.flatMap(o => poly(o).flatMap(p => [[p[0] - o.t / 2, p[1]], [p[0] + o.t / 2, p[1]], [p[0], p[1] - o.t / 2], [p[0], p[1] + o.t / 2]])), x0 = Math.min(...B.map(p => p[0])), x1 = Math.max(...B.map(p => p[0])), y0 = Math.min(...B.map(p => p[1])), y1 = Math.max(...B.map(p => p[1])), bx = E.id === 'sealed' || E.id === 'ported', as = bx && !E.touched && GT[E.id].d && lsdReshape.now(GT[E.id]), dd = as ? as.D : x1 - x0, ob = E.id === 'ob' ? solid[0].t / 2 : 0, hh = as ? as.H : y1 - y0 - 2 * ob;
      h += dimLine([x0, y1], [x1, y1], bx ? -46 : -22, f0(dd) + ' deep', 'all', 'D', dd) + dimLine([x0, y0 + ob], [x0, y1 - ob], bx ? -46 : -30, f0(hh) + ' high', 'all', 'H', hh); }
    if (own) h += ownDims(so);
    else if (so && so.type !== 'dim') { if (LINE.includes(so.type) || so.type === 'port') h += dimLine(so.pts[0], so.pts[1], 18, f0(dist(so.pts[0], so.pts[1])), 'one', so.type === 'curve' ? '' : 'len', dist(so.pts[0], so.pts[1]));
      if (so.pts.length === 1) h += dimLine([so.pts[0][0], 0], so.pts[0], 40, f0(so.pts[0][1]) + ' up', 'one', 'y', so.pts[0][1]); }
    // anchors: solid where parts join
    const ends = I.flatMap((o, i) => (o.type === 'curve' ? o.pts.slice(0, 2) : o.pts).map(p => ({ p, i })));
    ends.forEach(e => { const joined = ends.some(f => f.i !== e.i && same(f.p, e.p)), a = toScr(e.p); h += `<circle class="d2-anc${joined ? ' join' : ''}${e.i === E.sel ? ' sel' : ''}" cx="${a[0]}" cy="${a[1]}" r="${e.i === E.sel ? 6 : 3.5}"/>`; });
    if (so && so.type === 'curve') { const c = toScr(so.pts[2]); h += `<path class="d2-rub" d="M${toScr(so.pts[0])}L${c}L${toScr(so.pts[1])}"/><rect class="d2-ctl" x="${c[0] - 5}" y="${c[1] - 5}" width="10" height="10"/>`; }
    if (E.mid && E.drag) { const m = toScr(E.mid.p), n = [E.mid.n[0], -E.mid.n[1]]; h += `<path class="d2-mid${E.mid.on ? ' on' : ''}" d="M${add(m, mul(n, 60))}L${sub(m, mul(n, s.w))}"/>`; }
    if (E.bump) { const b = E.bump, m = toScr(b.p); h += `<path class="d2-hit" d="M${toScr(b.a)}L${toScr(b.b)}"/><g class="d2-x" transform="translate(${m})" role="img" aria-label="No more room"><circle r="11"/><path d="M-4.5-4.500 4.500 4.500M4.500-4.500-4.500 4.500"/></g>`; }
    // live preview and snap marker
    const H = E.hover;
    if (H) { const m = toScr(H.p);
      (H.guides || []).forEach(([ax, e]) => { h += `<path class="d2-guide" d="M${toScr(e)}L${m}"/>`; });
      if (E.start) { const a = toScr(E.start), v = sub(H.p, E.start);
        h += E.tool === 'box' || E.tool === 'damp' ? `<rect class="d2-rub" x="${Math.min(a[0], m[0])}" y="${Math.min(a[1], m[1])}" width="${Math.abs(m[0] - a[0])}" height="${Math.abs(m[1] - a[1])}"/>` : E.curve ? `<path class="d2-rub" d="M${a}Q${m} ${toScr(E.curve)}"/>` : `<path class="d2-rub" d="M${a}L${m}"/>`;
        h += `<text class="d2-live" x="${m[0] - 8}" y="${m[1] - 14}">${E.tool === 'box' || E.tool === 'damp' ? f0(Math.abs(v[0])) + ' × ' + f0(Math.abs(v[1])) : f0(len(v)) + ' mm, ' + f0(Math.atan2(v[1], v[0]) * 180 / Math.PI) + '°'}</text>`; }
      else if (E.tool !== 'select') h += '';
      if (H.kind) h += `<rect class="d2-snap" x="${m[0] - 7}" y="${m[1] - 7}" width="14" height="14"/><text class="d2-snapname" x="${m[0] - 10}" y="${m[1] + 20}">${H.kind}</text>`; }
    if (window.lsdPolar) { h += lsdPolar.d2(E); lsdPolar.d2bar(E); }
    q('.d2-svg').innerHTML = h; lsdSize.dress(q('.d2-svg'));
    E.el.querySelectorAll('[data-tool]').forEach(b => { const on = b.dataset.tool === E.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    E.el.querySelectorAll('[data-snap]').forEach(b => { const on = !!E.snaps[b.dataset.snap]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    q('[data-a=undo]').disabled = !E.hist.length; q('[data-a=redo]').disabled = !E.fut.length;
    const T = TOOLS.find(t => t[0] === E.tool); q('.d2-hint').textContent = E.msg || `${T[1]}: ${T[2]}`; q('.d2-hint').classList.toggle('say', !!E.msg || E.tool !== 'select');
    const v = volume(E.D); statPaint();
    props();
  }
  // v0.537 the bar holds the wall thickness and nothing else (Dean). Every other size is typed on the drawing. Ask him before anything is added here
  const wallNow = () => { const w = E.D.items.find(o => o.type === 'panel'); return E.touched && w ? w.t : E.id === 'tl' ? +state.extThickness : +GT[E.id].s.t || (w || {}).t || 18; };
  function props() { const box = q('.d2-props'); if (!box.firstChild) box.innerHTML = '<label>Wall thickness <input type="number" min="3" max="50" step="0.5" data-p="wall"> mm</label>'; const i = box.querySelector('input'); if (document.activeElement !== i) i.value = Math.round(wallNow() * 10) / 10; }
  // a drawing of your own takes it on its boards, with the outside where it is; a design as it is takes it as its panel thickness
  function wallSet(v) { if (!(v > 0)) return paint(); v = Math.min(50, Math.max(3, v)); const was = wallNow(); if (Math.abs(v - was) < 0.05) return paint(); const bx = E.id === 'sealed' || E.id === 'ported';
    if (E.touched || bx && lsdReshape.o && lsdReshape.o.shape === 'drawn') { change(() => { const S = E.D.items.filter(o => o.type === 'panel' && !o.div), all = S.flatMap(o => o.pts); if (!all.length) return; const m = a => [Math.min(...all.map(p => p[a])), Math.max(...all.map(p => p[a]))], X = m(0), Y = m(1), d = (v - was) / 2, mv = (z, r) => Math.abs(z - r[0]) < 0.6 ? z + d : Math.abs(z - r[1]) < 0.6 ? z - d : z; if (E.id !== 'ob') E.D.items.forEach(o => { if (LINE.includes(o.type)) o.pts = o.pts.map(p => [mv(p[0], X), mv(p[1], Y)]); }); E.D.items.forEach(o => { if (LINE.includes(o.type) && o.t === was) o.t = v; }); E.t = v; }); if (E.id === 'tl') return; }
    lsdReshape.step(() => { if (E.id === 'tl') { const i = document.getElementById('ext-thickness'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } else { GT[E.id].s.t = v; hdlRedraw(E.id, true); } }); paint(); }
  // a drawing that is not (or no longer) the design: a typed outside size stretches the drawing
  function scaleTo(k, v) { const S = E.D.items.filter(o => o.type === 'panel' || o.type === 'curve'); if (!S.length) return false; const B = S.flatMap(o => poly(o).map(p => [p, o.t])), a = k === 'D' ? 0 : 1, P = B.map(b => b[0][a]), lo = Math.min(...P), hi = Math.max(...P), t = E.id === 'ob' && a ? 0 : (S[0].t || 18), f = Math.max(10, v - t) / Math.max(1, hi - lo); change(() => { E.D.items.forEach(o => { o.pts = o.pts.map(p => { const q = p.slice(); q[a] = Math.round((lo + (p[a] - lo) * f) * 10) / 10; return q; }); }); }); return true; }
  function setProp(k, v) {
    if (!isFinite(v)) return; if (k === 'wall') return wallSet(v); const o = E.D.items[E.sel];
    if (k === 'nt') { E.t = Math.max(1, v); return paint(); } if (k === 'step') { E.step = Math.max(1, v); return paint(); }
    change(() => { const was = o && isPart(o) ? Object.assign(o.pts.map(p => p.slice()), { ang: o.ang }) : null;
      if (k === 'W') { E.D.W = Math.max(40, v); return; } if (!o) return;
      if (k === 'len' || k === 'ang') { const a = o.pts[0], b = o.pts[1].slice(), l = k === 'len' ? Math.max(1, v) : dist(a, b), r = k === 'ang' ? v * Math.PI / 180 : Math.atan2(b[1] - a[1], b[0] - a[0]); moveAnchor(b, add(a, [Math.cos(r) * l, Math.sin(r) * l]), o, 1); if (k === 'len' && o.type === 'port') o.set = 1; }
      else if (k === 'x') o.pts[0][0] = v; else if (k === 'y') o.pts[0][1] = v; else if (k === 'face') o.ang = v; else if (k === 'sl') { if (v) { o.sl = 1; o.n = 1; o.w = o.w || 0; delete o.out; } else delete o.sl; } else if (k === 'out') { if (v) o.out = v < 0 ? -1 : 1; else delete o.out; } else if (k === 'w') o.w = Math.max(0, v); else o[k] = Math.max(1, v);
      if (was && ['x', 'y', 'size', 'd'].includes(k)) { keep(o, k === 'x' || k === 'y' ? was : null); const b = E.bump; if (b) setTimeout(() => { if (E.bump === b) { E.bump = null; paint(); } }, 2200); }
    });
  }
  // joined panel ends move together
  function moveAnchor(from, to, o, j) { if (LINE.includes(o.type)) E.D.items.forEach(p => { if (p !== o && LINE.includes(p.type)) for (let m = 0; m < 2; m++) if (same(p.pts[m], from)) p.pts[m] = to.slice(); }); o.pts[j] = to.slice(); }

  function hit(p) {
    const r = 12 / E.view.k; let best = -1, bd = Infinity;
    E.D.items.forEach((o, i) => { let d;
      if (o.pts.length === 1) d = dist(p, o.pts[0]) - o.size / 2 * 0.6;
      else if (o.type === 'damp') { const [a, b] = o.pts; d = p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]) ? r * 0.9 : Infinity; }
      else if (o.type === 'port' && o.out && !o.sl) d = Math.min(...sidePts(o).map(c => dist(p, c))) - o.d / 2;
      else { d = Math.min(...segs(o).map(([a, b]) => dist(p, nearSeg(p, a, b)))) - (o.type === 'port' ? o.d / 2 : (o.t || 0) / 2); }
      d = Math.max(0, d); if (d > r) return; if (o.pts.length === 1) d -= r * 0.6; if (d < bd) { bd = d; best = i; } });   // v0.472 a driver wins over the wall it sits on
    return best;
  }
  const snapAt = (mm, o) => snap(mm, E.D.items, Object.assign({ r: 14 / E.view.k, step: E.step, on: E.snaps, from: E.start }, o || {}));
  // a driver sits on the face of the nearest panel, facing away from the middle of the drawing
  function mount(o, p) {
    let best = null; E.D.items.filter(w => w.type === 'panel' || w.type === 'curve').forEach(w => segs(w).forEach(([a, b]) => { const c = nearSeg(p, a, b), d = dist(p, c); if (!best || d < best.d) best = { d, c, a, b, t: w.t }; }));
    if (!best || best.d > Math.max(60, 30 / E.view.k)) { o.pts[0] = p.slice(); return; }
    const v = sub(best.b, best.a), l = len(v) || 1; let n = [-v[1] / l, v[0] / l]; const P = E.D.items.filter(w => w.type === 'panel').flatMap(w => w.pts), mid = P.length ? mul(P.reduce(add, [0, 0]), 1 / P.length) : [1e6, best.c[1]];
    let out = (best.c[0] - mid[0]) * n[0] + (best.c[1] - mid[1]) * n[1]; if (Math.abs(out) < 1) out = sub(p, best.c)[0] * n[0] + sub(p, best.c)[1] * n[1] || -n[0]; if (out < 0) n = mul(n, -1);
    o.pts[0] = add(best.c, mul(n, best.t / 2)).map(v2 => Math.round(v2 * 10) / 10); o.ang = Math.round(Math.atan2(n[1], n[0]) * 180 / Math.PI);
  }
  // ---- v0.533 parts on one wall never lie over each other: the same rules as on the 3D view (lsdApart), along the wall that is drawn ----
  const half = o => (o.type === 'port' ? o.d : o.size) / 2, isPart = o => o.type === 'port' ? !o.out && o.pts.length === 2 && o.d > 0 : o.pts.length === 1 && o.size > 0;
  const outA = o => o.type === 'port' ? Math.atan2(o.pts[0][1] - o.pts[1][1], o.pts[0][0] - o.pts[1][0]) * 180 / Math.PI : o.ang || 0, turn = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  // the wall a part is on: which way it runs, how far it goes, and what else is on it
  function wallOf(o) {
    const a = outA(o) * Math.PI / 180, n = [Math.cos(a), Math.sin(a)], t = Math.abs(n[0]) > 0.7 ? [0, 1] : [1, 0]; { const c = [-n[1], n[0]], s = c[0] * t[0] + c[1] * t[1] < 0 ? -1 : 1; t[0] = c[0] * s; t[1] = c[1] * s; }
    const dt = (p, v) => p[0] * v[0] + p[1] * v[1], at = dt(o.pts[0], n), s = q => dt(q.pts[0], t), lies = (q, tol) => Math.abs(dt(q.pts[0], n) - at) < tol;
    const L = E.D.items.filter(w => w.type === 'panel' && w.pts.every(p => Math.abs(dt(p, n) - at) < 40) && Math.abs(dt(sub(w.pts[1], w.pts[0]), t)) > 1); let lo = -Infinity, hi = Infinity; const off = w => { const e = w.pts.map(p => dt(p, t)); return Math.max(0, Math.min(...e) - s(o), s(o) - Math.max(...e)); }; let own = L.slice().sort((a, b) => off(a) - off(b))[0];
    if (own) { let e = own.pts.map(p => dt(p, t)); lo = Math.min(...e); hi = Math.max(...e); for (let k = 0; k < L.length; k++) L.forEach(w => { const q = w.pts.map(p => dt(p, t)), a0 = Math.min(...q), a1 = Math.max(...q); if (a0 <= hi + 1 && a1 >= lo - 1) { lo = Math.min(lo, a0); hi = Math.max(hi, a1); } }); }
    const edge = own ? (own.t || 18) / 2 + (o.type === 'port' ? 2 : 5) : 0; return { n, t, s, lo, hi, x0: lo + edge + half(o), x1: hi - edge - half(o), key: own ? [Math.round(outA(o)), Math.round(at)].join() : '', oth: E.D.items.filter(q => q !== o && isPart(q) && turn(outA(q), outA(o)) < 3 && lies(q, 40)) };
  }
  const put1 = (o, W, v) => { const d = mul(W.t, v - W.s(o)); o.pts = o.pts.map(p => add(p, d).map(z => Math.round(z * 10) / 10)); };
  // o stands where the finger wants it; was = where it was. It goes as far as the others leave room, past the middle of another they change places
  function keep(o, was, raw) {
    E.bump = null; if (!isPart(o)) return; const W = wallOf(o); if (!W.key) return; const h = half(o), fit = W.x0 <= W.x1, lim = (v, a, b) => Math.max(a, Math.min(b, v));
    const now = W.s(o), old = was ? { pts: was, type: o.type, ang: was.ang === undefined ? o.ang : was.ang } : null, home = old && turn(outA(old), outA(o)) < 3 && Math.abs((old.pts[0][0] - o.pts[0][0]) * W.n[0] + (old.pts[0][1] - o.pts[0][1]) * W.n[1]) < 40, c = home ? W.s(old) : null, want = raw === undefined ? now : raw;
    const x0 = c === null ? W.x0 : Math.min(W.x0, c), x1 = c === null ? W.x1 : Math.max(W.x1, c), coax = q => o.type !== 'port' && q.type !== 'port' && c !== null && Math.abs(W.s(q) - c) < 3, O = W.oth.filter(q => !coax(q)).map(q => ({ q, s: W.s(q), r: half(q) })), free = (v, L) => v >= x0 - 0.1 && v <= x1 + 0.1 && L.every(b => Math.abs(b.s - v) >= h + b.r - 0.2);
    if (c === null) { const v = fit ? lim(want, x0, x1) : want, C = [v].concat(O.flatMap(b => [b.s - b.r - h, b.s + b.r + h])).filter(z => !fit || free(z, O)).sort((p, q) => Math.abs(p - want) - Math.abs(q - want)); if (C.length) put1(o, W, C[0]); return; }
    let v = fit ? lim(want, x0, x1) : c, edge = Math.abs(v - want) > 0.9 ? Math.sign(want - v) : 0, hit = null; const dir = Math.sign(v - c) || Math.sign(want - c);
    O.forEach(b => { const m = Math.min(h + b.r, Math.abs(b.s - c)); if ((b.s - c) * dir <= 0 || (v - (b.s - dir * m)) * dir < 0.05) return; v = b.s - dir * m; hit = b; });
    if (hit && (want - hit.s) * dir >= 0 && !hit.q.sl && !o.sl) { const a0 = Math.min(c - h, hit.s - hit.r), a1 = Math.max(c + h, hit.s + hit.r), rest = O.filter(b => b !== hit), over = Math.min(1, Math.max(0, 2 * h + 2 * hit.r - (a1 - a0))), A = (dir > 0 ? a1 - h : a0 + h), B = dir > 0 ? a0 + hit.r : a1 - hit.r, WB = wallOf(hit.q);
      for (const [ea, eb] of [[0, 0], [over * dir, 0], [0, -over * dir]]) { const va = A + ea, vb = B + eb; if (Math.abs(va - vb) < h + hit.r - 0.2 || !free(va, rest) || vb < WB.x0 - 0.1 || vb > WB.x1 + 0.1 || rest.some(b => Math.abs(b.s - vb) < b.r + hit.r - 0.2)) continue; put1(hit.q, W, vb); const v0 = vb + dir * (h + hit.r); hit = null; v = lim(want, x0, x1); if ((v - v0) * dir < 0) v = v0; rest.forEach(b => { const m = b.s - dir * (h + b.r); if ((b.s - v0) * dir > 0 && (v - m) * dir > 0) { v = m; hit = b; } }); edge = !hit && (want - v) * dir > 0.9 ? dir : 0; break; } }
    put1(o, W, v); if (hit) E.bump = { p: add(o.pts[0], mul(W.t, (W.s(hit.q) - v) > 0 ? h : -h)), a: add(hit.q.pts[0], mul(W.t, -hit.r)), b: add(hit.q.pts[0], mul(W.t, hit.r)) };
    else if (edge) { const e = add(o.pts[0], mul(W.t, (edge > 0 ? W.hi : W.lo) - W.s(o))), i = mul(W.n, -60); E.bump = { p: e, a: add(e, mul(W.n, 9)), b: add(e, i) }; }
  }
  // a part follows the finger along its wall; its middle line catches it
  function slideTo(o, p, g) {
    const was = o.pts.map(q => q.slice()); was.ang = o.ang; if (o.type === 'port') { const W = wallOf(o), v = p[0] * W.t[0] + p[1] * W.t[1], off = (p[0] - g.at[0][0]) * W.n[0] + (p[1] - g.at[0][1]) * W.n[1]; if (!W.key || Math.abs(off) > 80) { const d = sub(p, o.pts[0]); o.pts = o.pts.map(q => add(q, d)); E.mid = E.bump = null; return; } put1(o, W, v); }
    else { const W = wallOf(o), along = () => put1(o, W, p[0] * W.t[0] + p[1] * W.t[1]), off = W.key ? Math.abs((p[0] - o.pts[0][0]) * W.n[0] + (p[1] - o.pts[0][1]) * W.n[1]) : 1e9; if (off <= Math.max(40, 24 / E.view.k)) along(); else { const a0 = o.ang; mount(o, p); if (W.key && !wallOf(o).key) { o.pts = was.map(q => q.slice()); o.ang = a0; along(); } } }
    const W = wallOf(o); E.mid = null; if (W.key) { const m = (W.lo + W.hi) / 2; let v = p[0] * W.t[0] + p[1] * W.t[1]; if (APP.snapMid !== false && Math.abs(v - m) * E.view.k < 7) v = m; put1(o, W, v); keep(o, was, v); E.mid = { p: add(o.pts[0], mul(W.t, m - W.s(o))), n: W.n, on: Math.abs(W.s(o) - m) < 0.3 }; } else E.bump = null;
  }
  // the part's own sizes: how far up or along, how big, and the space to its nearest neighbour
  function ownDims(o) {
    const W = wallOf(o), h = half(o), s = W.s(o), P = v => add(o.pts[0], mul(W.t, v - s)), up = Math.abs(W.t[1]) > 0.7, sg = up ? Math.sign(W.n[0]) || -1 : -Math.sign(W.n[1]) || -1, pl = o.type === 'port'; let nb = null;
    let out = up ? dimLine([o.pts[0][0], 0], o.pts[0], 58 * sg, f0(o.pts[0][1]) + ' up', 'one', 'y', o.pts[0][1]) : W.key ? dimLine(P(W.lo), o.pts[0], 58 * sg, f0(s - W.lo), 'one', 'al', s - W.lo) : '';
    out += dimLine(P(s - h), P(s + h), 30 * sg, pl && o.sl ? f0(2 * h) + ' high' : 'Ø' + f0(2 * h), 'one', 'd', 2 * h, !pl); if (pl) out += dimLine(o.pts[0], o.pts[1], 18 + h * E.view.k, f0(dist(o.pts[0], o.pts[1])) + ' deep', 'one', 'len', dist(o.pts[0], o.pts[1]));
    W.oth.forEach(q => { const d = W.s(q) - s, v = Math.abs(d) - h - half(q); if (Math.abs(d) > 3 && (!nb || v < nb.v)) nb = { v, d }; }); if (nb && nb.v > 0.5) { const e = nb.d > 0 ? [s + h, s + h + nb.v] : [s - h - nb.v, s - h]; out += dimLine(P(e[0]), P(e[1]), 30 * sg, 'gap ' + f0(nb.v), 'one gap', 'gap', nb.v, 1); }
    return out;
  }
  Object.assign(window.lsdD2 = window.lsdD2 || {}, { board: () => E, slide: (o, p) => slideTo(o, p, { at: o.pts.map(q => q.slice()) }), paint: () => paint() });
  const DEF = { woofer: () => slotSize('woofer') || 170, mid: () => slotSize('mid') || 120, tweeter: () => slotSize('tweeter') || 100, pr: () => 170 };
  function makeLine(a, b) {
    const t = E.tool; if (dist(a, b) < 2) return;
    change(() => {
      if (t === 'box') { if (Math.abs(a[0] - b[0]) < 2 || Math.abs(a[1] - b[1]) < 2) return; const c = [b[0], a[1]], d = [a[0], b[1]]; [[a, c], [c, b], [b, d], [d, a]].forEach(([p, r]) => E.D.items.push({ type: 'panel', pts: [p.slice(), r.slice()], t: E.t })); E.sel = -1; return; }
      const o = { type: t, pts: [a.slice(), b.slice()] }; if (t === 'panel') o.t = E.t; if (t === 'port') { o.d = 50; o.n = 1; } E.D.items.push(o); E.sel = E.D.items.length - 1;
    });
  }
  function act(mm) {   // tools that work with one tap on an existing part
    const i = hit(mm), o = E.D.items[i], t = E.tool; if (!o) return;
    if (t === 'erase') change(() => { E.D.items.splice(i, 1); E.sel = -1; });
    else if (t === 'trim') { if (!LINE.includes(o.type)) return; change(() => { E.D.items.splice(i, 1, ...trim(o, E.D.items, mm)); E.sel = -1; }); }
    else if (t === 'extend') { const b = snapShot(); if (!LINE.includes(o.type) || !extend(o, E.D.items, mm)) E.msg = 'Extend: there is no line ahead of that end.'; mark(b); paint(); }
    else if (t === 'split') { if (!LINE.includes(o.type) || o.type === 'curve') return; const s = snapAt(mm, { skip: o, from: null }), k = projT(s.p, o.pts[0], o.pts[1]); if (k <= 0.01 || k >= 0.99) return; const m = lerp(o.pts[0], o.pts[1], k); change(() => { E.D.items.splice(i, 1, Object.assign({}, o, { pts: [o.pts[0], m] }), Object.assign({}, o, { pts: [m.slice(), o.pts[1]] })); E.sel = -1; }); }
  }

  function pos(e) { const r = q('.d2-svg').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function down(e) {
    e.preventDefault(); const sc = pos(e); E.ptr.set(e.pointerId, sc); E.msg = ''; try { q('.d2-svg').setPointerCapture(e.pointerId); } catch (x) {}
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (E.ptr.size === 2) { const [a, b] = [...E.ptr.values()]; if (E.drag && E.drag.before) E.D = JSON.parse(E.drag.before); E.drag = { pinch: { d: dist(a, b) || 1, m: toMm(...lerp(a, b, 0.5)), k: E.view.k } }; return; }
    const mm = toMm(...sc), t = E.tool;
    if (e.button === 1 || e.button === 2) { E.drag = { pan: [sc, E.view.x, E.view.y] }; return; }
    const named = e.target && e.target.getAttribute ? e.target.getAttribute('data-di') : null;
    if (t === 'select' || DEF[t]) { const di = named !== null ? +named : hit(mm), d = E.D.items[di];
      if (d && d.size) { const now = Date.now(), twice = E.last && E.last.i === di && now - E.last.at < 500; E.last = twice ? null : { i: di, at: now };
        if (twice) { E.drag = null; E.ptr.delete(e.pointerId); E.sel = di; openDrvLib(d.type); return paint(); }
        if (named !== null || DEF[t]) { E.sel = di; return paint(); } }
      else E.last = null; }
    if (t === 'select') {
      const so = E.D.items[E.sel], near = p => dist(toScr(p), sc) <= 16; let g = null;
      if (so) so.pts.forEach((p, j) => { if (!g && near(p)) g = { i: E.sel, j }; });
      if (!g) E.D.items.forEach((o, i) => o.pts.forEach((p, j) => { if (!g && !(o.type === 'curve' && j === 2) && near(p)) g = { i, j }; }));
      if (g) { E.sel = g.i; E.drag = { anchor: g, before: snapShot() }; }
      else { const i = hit(mm); E.sel = i; E.drag = i >= 0 ? { body: i, from: mm, at: E.D.items[i].pts.map(p => p.slice()), before: snapShot() } : { pan: [sc, E.view.x, E.view.y] }; }
      return paint();
    }
    if (['trim', 'extend', 'split', 'erase'].includes(t)) { act(mm); return; }
    if (DEF[t]) { change(() => { const o = { type: t, pts: [mm.slice()], size: DEF[t](), ang: 180 }; mount(o, mm); E.D.items.push(o); keep(o, null); E.sel = E.D.items.length - 1; }); driverAdded(t); return; }
    const s = snapAt(mm); E.drag = { draw: sc, had: !!E.start }; if (!E.start) E.start = s.p; E.hover = s; paint();
  }
  function move(e) {
    if (!E.on) return; const sc = pos(e); if (E.ptr.has(e.pointerId)) E.ptr.set(e.pointerId, sc); const g = E.drag, mm = toMm(...sc);
    if (g && g.pinch) { if (E.ptr.size < 2) return; const [a, b] = [...E.ptr.values()], c = lerp(a, b, 0.5), k = Math.max(0.03, Math.min(20, g.pinch.k * dist(a, b) / g.pinch.d)); E.view = { k, x: c[0] - g.pinch.m[0] * k, y: c[1] + g.pinch.m[1] * k }; return paint(); }
    if (g && g.pan) { E.view.x = g.pan[1] + sc[0] - g.pan[0][0]; E.view.y = g.pan[2] + sc[1] - g.pan[0][1]; return paint(); }
    if (g && g.anchor) { const o = E.D.items[g.anchor.i], j = g.anchor.j;
      if (o.pts.length === 1) slideTo(o, mm, { at: [o.pts[0]] });
      else { const s = snapAt(mm, { skip: o, from: o.type === 'curve' ? null : o.pts[1 - j] }); E.hover = s; if (j === 2) o.pts[2] = s.p; else { const l0 = pathLen(o); moveAnchor(o.pts[j].slice(), s.p, o, j); if (o.type === 'port' && Math.abs(pathLen(o) - l0) > 0.05) o.set = 1; } }
      return paint(); }
    if (g && g.body !== undefined) { const o = E.D.items[g.body]; if (dist(mm, g.from) * E.view.k < 4) return; let d = sub(mm, g.from);
      if (isPart(o)) slideTo(o, add(g.at[0], d), g);
      else { if (E.snaps.grid) d = [Math.round(d[0] / E.step) * E.step, Math.round(d[1] / E.step) * E.step]; o.pts = g.at.map(p => add(p, d)); }
      return paint(); }
    if (E.tool !== 'select' && !['trim', 'extend', 'split', 'erase'].includes(E.tool)) { E.hover = snapAt(mm, DEF[E.tool] ? { from: null } : null); paint(); }
  }
  // v0.537.1 on a reshaped or ready-made shape the drawing is only a picture of the design, so a port or driver pulled in it goes to the design itself
  function toDesign(g) { const o = E.D.items[g.anchor ? g.anchor.i : g.body], a = JSON.parse(g.before), was = o && a.items[g.anchor ? g.anchor.i : g.body]; if (!o || !was || !isPart(o) || E.touched || (E.id !== 'sealed' && E.id !== 'ported') || !lsdReshape.o || ['rect', 'drawn'].includes(lsdReshape.o.shape)) return false; if (JSON.stringify(o) === JSON.stringify(was)) return false;
    const L = o.type === 'port' ? pathLen(o) : 0, dL = o.type === 'port' && Math.abs(L - pathLen(was)) > 0.05, dy = o.pts[0][1] - was.pts[0][1], r = o.type === 'port' ? 'p' : { woofer: 'w', mid: o.r === 'u' ? 'u' : 'm', tweeter: 't' }[o.type] || ''; const i = g.anchor ? g.anchor.i : g.body;
    E.D = a; if (dL) lsdReshape.portSize('L', L); else if (Math.abs(dy) > 0.05 && r) lsdReshape.up(r, dy); E.sel = i < E.D.items.length ? i : -1; paint(); return true; }
  function up(e) {
    const sc = pos(e), g = E.drag; E.ptr.delete(e.pointerId);
    if (!g) return; if (g.pinch) { if (!E.ptr.size) E.drag = null; return; }
    E.drag = null;
    E.mid = null; if (E.bump) { const b = E.bump; setTimeout(() => { if (E.bump === b) { E.bump = null; paint(); } }, 2200); }
    if (g.before) { E.hover = null; if (toDesign(g)) return; mark(g.before); return paint(); }
    if (g.draw) {
      const s = snapAt(toMm(...sc)), dragged = dist(sc, g.draw) > 10, a = E.start;
      if (E.tool === 'curve') { if (E.curve) { const b = E.curve, c = s.p; change(() => { E.D.items.push({ type: 'curve', pts: [a, b, c], t: E.t }); E.sel = E.D.items.length - 1; }); E.start = E.curve = E.hover = null; } else if (g.had || dragged) { if (dist(a, s.p) > 2) E.curve = s.p; } return paint(); }
      if (!g.had && !dragged) return paint();   // first tap: wait for the second
      makeLine(a, s.p);
      E.start = E.tool === 'panel' && !dragged && dist(a, s.p) > 2 ? s.p.slice() : null; if (!E.start) E.hover = null; paint();
    }
  }
  function wheel(e) { e.preventDefault(); const sc = pos(e), m = toMm(...sc), k = Math.max(0.03, Math.min(20, E.view.k * Math.exp(-e.deltaY * 0.0015))); E.view = { k, x: sc[0] - m[0] * k, y: sc[1] + m[1] * k }; paint(); }
  function keys(e) {
    if (!E.on || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { undo(k === 'y' || e.shiftKey); }
    else if (k === 'escape') { E.start = E.curve = E.hover = null; E.tool = 'select'; paint(); }
    else if ((k === 'delete' || k === 'backspace') && E.sel >= 0) change(() => { E.D.items.splice(E.sel, 1); E.sel = -1; });
    else return;
    e.preventDefault(); e.stopPropagation();
  }

  // ---- the drivers on the board and the design's driver list ----
  const SLOT = { woofer: 'Woofer', mid: 'Midrange', tweeter: 'Tweeter', pr: 'Passive radiator' };
  function dName(type) {
    let n = '';
    try {
      if (type === 'woofer') n = E.id === 'tl' ? (document.getElementById('tl-drvname') || {}).textContent : GT[E.id].s.drvName;
      else if (type === 'tweeter') n = FLOW.ways > 1 ? GT.xo.s.tName : '';
      else if (type === 'mid') n = FLOW.ways >= 3 ? GT.xo.s.mName : '';
      else n = GT.ported.s.prName;
    } catch (e) {}
    return n ? drvShort(n) : SLOT[type] + ': double-click to pick';
  }
  function slotSize(type) {
    try { const v = type === 'woofer' ? (E.id === 'tl' ? state.mntOD || state.dia : GT[E.id].s.frameD) : type === 'tweeter' ? GT.xo.s.tOD : type === 'mid' ? GT.xo.s.mOD : 0; return v > 0 ? +v : 0; } catch (e) { return 0; }
  }
  function driverAdded(type) {
    let msg = SLOT[type] + ' placed.';
    try {
      const need = type === 'tweeter' ? 2 : type === 'mid' ? 3 : 0, count = E.D.items.filter(o => o.type === type).length;
      if (need && FLOW.spk === E.id && FLOW.ways < need) { const w0 = FLOW.ways; flowSetWays(need); try { drvAutoMatch(w0); prtWaysSize(); } catch (x) {} msg = SLOT[type] + ' added to the driver list on the Type page (now ' + FLOW.ways + '-way).'; }
      else if (need && FLOW.spk === E.id && count > bandN(type === 'mid' ? 'm' : 't') && !(type === 'mid' && FLOW.ways === 4) && !drvDupWhy(type === 'mid' ? 'm' : 't')) { drvDuplicate(type === 'mid' ? 'm' : 't'); msg = 'Driver list updated: ' + bandN(type === 'mid' ? 'm' : 't') + ' ' + SLOT[type].toLowerCase() + 's.'; }
      else if (need) msg = SLOT[type] + ' is in the driver list on the Type page.';
      else if (type === 'woofer' && GT[E.id] && 'Nd' in GT[E.id].defaults && count > GT[E.id].s.Nd) { GT[E.id].s.Nd = Math.min(4, count); gChanged(GT[E.id]); msg = 'Driver list updated: ' + GT[E.id].s.Nd + ' woofers.'; }
      else if (type === 'pr') { if (E.id === 'ported') { const t = GT.ported; t.s.pType = 'pr'; t.s.prN = Math.min(4, count); gChanged(t); msg = 'Passive radiator added to the Ported design.'; } else msg = 'A passive radiator needs the Ported type to be simulated.'; }
    } catch (e) { try { lsdLog('2D edit: driver list', e, true); } catch (x) {} }
    E.msg = msg; paint();
  }
  function openDrvLib(type) { E.pick = type; LV.kind = type === 'woofer' ? '' : type === 'tweeter' ? 'tweeter' : type === 'mid' ? 'mid' : 'pr'; LV.q = ''; LV.brand = ''; openOvl('library'); }
  const shutOvl = window.closeOvl;
  if (shutOvl) window.closeOvl = function () { const r = shutOvl.apply(this, arguments); if (E.on && E.pick) { const p = E.pick, sz = slotSize(p); E.pick = null; if (sz) change(() => E.D.items.forEach(o => { if (o.type === p) o.size = sz; })); else paint(); } return r; };

  // ---- panels that open over the board: cut list and 3D preview ----
  function sheet(title, html) { closeSheet(); const d = document.createElement('div'); d.className = 'd2-sheet'; d.innerHTML = `<div class="d2-sheet-h"><b>${title}</b><button type="button" class="d2-b" data-a="shut">Close</button></div><div class="d2-sheet-b">${html}</div>`; E.el.appendChild(d); return d.querySelector('.d2-sheet-b'); }
  function closeSheet() { if (E.gl) { cancelAnimationFrame(E.gl.raf); E.gl.ctl.dispose(); E.gl.ren.dispose(); E.gl.ren.forceContextLoss(); E.gl = null; } const d = E.el.querySelector('.d2-sheet'); if (d) d.remove(); }
  function cutRows(D) {
    const t = (D.items.find(o => o.type === 'panel') || {}).t || 18, wi = D.W - 2 * t, rows = []; let n = 0;
    D.items.forEach(o => { if (o.type === 'panel') rows.push({ part: 'Panel ' + (++n), qty: 1, a: wi, b: pathLen(o) + o.t, t: o.t }); else if (o.type === 'curve') rows.push({ part: 'Curved panel ' + (++n), qty: 1, a: wi, b: pathLen(o), t: o.t }); else if (o.type === 'brace') rows.push({ part: 'Brace', qty: 1, a: wi, b: pathLen(o), t: 12 }); });
    const P = D.items.filter(o => o.type === 'panel' || o.type === 'curve').flatMap(o => poly(o));
    if (P.length) rows.push({ part: 'Side (cut to the profile)', qty: 2, a: Math.max(...P.map(p => p[0])) - Math.min(...P.map(p => p[0])) + t, b: Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1])) + t, t });
    D.items.filter(o => o.type === 'port' && o.sl).forEach(o => { const w = slotW(o, wi), L = Math.max(0, pathLen(o) - t), k = slotWalls(D.items, o).length; if (k) rows.push({ part: 'Slot port shelf', qty: k, a: w, b: L, t }); if (w < wi - 1) rows.push({ part: 'Slot port side', qty: 1, a: o.d + t, b: L, t }); });
    D.items.filter(o => o.type === 'port' && !o.sl).forEach(o => rows.push({ part: `Port tube Ø${f0(o.d)}`, qty: o.n || 1, a: o.d, b: pathLen(o), t: 0 }));
    return rows;
  }
  function cutList() { const R = cutRows(E.D); sheet('Cut list from the drawing', R.length ? `<table class="cutlist"><tr><th>Part</th><th>Qty</th><th>Width</th><th>Length</th><th>Thick</th></tr>${R.map(r => `<tr><td>${r.part}</td><td>${r.qty}</td><td>${f0(r.a)}</td><td>${f0(r.b)}</td><td>${r.t ? f0(r.t) : ''}</td></tr>`).join('')}</table><p>Sizes in mm, before mitres and joints. Panel lengths run end to end of the drawn line plus one thickness, so trim one panel of each corner to suit your joint.</p>` : '<p>Draw some panels first.</p>'); }
  // ---- v0.415 the drawn profile: outline, 3D parts, live link to the design ----
  // the outer and inner outlines of the drawing, found from the same grid the volume uses (walls painted at their thickness, outside flooded in)
  function rdp(P, tol) { if (P.length < 3) return P; const a = P[0], b = P[P.length - 1]; let mi = -1, md = 0; for (let i = 1; i < P.length - 1; i++) { const d = dist(P[i], nearSeg(P[i], a, b)); if (d > md) { md = d; mi = i; } } if (md <= tol) return [a, b]; return rdp(P.slice(0, mi + 1), tol).slice(0, -1).concat(rdp(P.slice(mi), tol)); }
  function contour(g, keep) {
    const { G, nx, ny, x0, y0, cell } = g, on = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && keep(G[j * nx + i]), out = new Map(), key = p => p[0] + ',' + p[1];
    const add = (a, b) => { const k = key(a); let l = out.get(k); if (!l) { l = []; out.set(k, l); } l.push(b); };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!on(i, j)) continue;
      if (!on(i, j - 1)) add([i, j], [i + 1, j]); if (!on(i + 1, j)) add([i + 1, j], [i + 1, j + 1]); if (!on(i, j + 1)) add([i + 1, j + 1], [i, j + 1]); if (!on(i - 1, j)) add([i, j + 1], [i, j]); }
    let best = null, ba = 0;
    out.forEach((l0, k0) => { while (l0.length) { const s = k0.split(',').map(Number), pts = [s]; let cur = l0.pop(), guard = 0;
      while ((cur[0] !== s[0] || cur[1] !== s[1]) && guard++ < 400000) { pts.push(cur); const l = out.get(key(cur)); if (!l || !l.length) break; cur = l.pop(); }
      let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
      if (Math.abs(a) > ba) { ba = Math.abs(a); best = pts; } } });
    if (!best || best.length < 3) return null;
    let P = best.map(p => [x0 + p[0] * cell, y0 + p[1] * cell]);
    P = P.filter((p, i) => { const a = P[(i - 1 + P.length) % P.length], c = P[(i + 1) % P.length]; return Math.abs((p[0] - a[0]) * (c[1] - p[1]) - (p[1] - a[1]) * (c[0] - p[0])) > 1e-6; });
    let k = 0, md = 0; P.forEach((p, i) => { const d = dist(p, P[0]); if (d > md) { md = d; k = i; } });
    const A = rdp(P.slice(0, k + 1), cell * 0.8), B = rdp(P.slice(k).concat([P[0]]), cell * 0.8), R = A.slice(0, -1).concat(B.slice(0, -1));
    return R.length >= 3 ? R : null;
  }
  const PC = { k: '', v: null };
  function footprints(items) {
    const solid = items.filter(q => q.type === 'panel' || q.type === 'curve'), SG = [], prints = []; solid.forEach(q => segs(q).forEach(([a, c]) => { if (dist(a, c) >= 1) SG.push({ a, c, t: q.t, q }); }));
    const ln = (p, d, q, e) => { const k = d[0] * e[1] - d[1] * e[0]; if (Math.abs(k) < 1e-6) return null; const u = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / k; return [p[0] + d[0] * u, p[1] + d[1] * u]; };
    const endCut = (S, i, P, u) => {   // u points away from the end P along this segment
      const tol = Math.max(1.5, S.t * 0.6); let mate = null, tee = null;
      SG.forEach(o => { if (o === S) return; [[o.a, o.c], [o.c, o.a]].forEach(([e, f]) => { if (dist(e, P) <= tol) { const l = dist(e, f), v = [(f[0] - e[0]) / l, (f[1] - e[1]) / l]; if (!mate) mate = v; } }); });
      if (mate) { const dt = u[0] * mate[0] + u[1] * mate[1]; return dt < -0.9999999 ? [-u[1], u[0]] : [u[0] + mate[0], u[1] + mate[1]]; }
      SG.forEach(o => { if (o === S || tee) return; const l = dist(o.a, o.c), v = [(o.c[0] - o.a[0]) / l, (o.c[1] - o.a[1]) / l], w = [P[0] - o.a[0], P[1] - o.a[1]], k = w[0] * v[0] + w[1] * v[1], pe = Math.abs(w[0] * v[1] - w[1] * v[0]), sn = Math.abs(u[0] * v[1] - u[1] * v[0]); if (k > -1 && k < l + 1 && pe <= tol && sn > 0.2) { tee = v; const in_ = Math.max(0, (o.t || 18) / 2 - pe) / sn; P[0] += u[0] * in_; P[1] += u[1] * in_; } });
      return tee || [-u[1], u[0]];
    };
    SG.forEach(S0 => { const l = dist(S0.a, S0.c), u = [(S0.c[0] - S0.a[0]) / l, (S0.c[1] - S0.a[1]) / l], n = [-u[1], u[0]], h = S0.t / 2, pa = S0.a.slice(), pc = S0.c.slice(), ca = endCut(S0, 0, pa, u), cc = endCut(S0, 1, pc, [-u[0], -u[1]]), S = { a: pa, c: pc, t: S0.t, q: S0.q };
      const A1 = ln(S.a, ca, [S.a[0] + n[0] * h, S.a[1] + n[1] * h], u), A2 = ln(S.a, ca, [S.a[0] - n[0] * h, S.a[1] - n[1] * h], u), C1 = ln(S.c, cc, [S.c[0] + n[0] * h, S.c[1] + n[1] * h], u), C2 = ln(S.c, cc, [S.c[0] - n[0] * h, S.c[1] - n[1] * h], u);
      const ok = [A1, A2, C1, C2].every(p => p && (dist(p, S.a) < S.t * 4 || dist(p, S.c) < S.t * 4));
      const P4 = ok ? [A1, C1, C2, A2] : [[S.a[0] + n[0] * h, S.a[1] + n[1] * h], [S.c[0] + n[0] * h, S.c[1] + n[1] * h], [S.c[0] - n[0] * h, S.c[1] - n[1] * h], [S.a[0] - n[0] * h, S.a[1] - n[1] * h]];
      prints.push({ fp: P4, q: S.q, seg: [S.a, S.c] }); });
    return prints;
  }
  // the outline of the panels as they are cut: their footprints joined, outer edge only
  function outlineOf(items) {
    const E = 0.05, area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
    const polys = footprints(items).map(f => area(f.fp) < 0 ? f.fp.slice().reverse() : f.fp);
    const inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const edges = []; polys.forEach(P => P.forEach((a, i) => { const c = P[(i + 1) % P.length]; if (dist(a, c) > E) edges.push({ a, c }); }));
    const verts = edges.map(e => e.a), bits = [];
    edges.forEach(e => {
      const l = dist(e.a, e.c), u = [(e.c[0] - e.a[0]) / l, (e.c[1] - e.a[1]) / l], at = [0, l];
      verts.forEach(p => { const k = (p[0] - e.a[0]) * u[0] + (p[1] - e.a[1]) * u[1], off = Math.abs((p[0] - e.a[0]) * u[1] - (p[1] - e.a[1]) * u[0]); if (off < E && k > E && k < l - E) at.push(k); });
      edges.forEach(f => { const v = [f.c[0] - f.a[0], f.c[1] - f.a[1]], den = u[0] * v[1] - u[1] * v[0]; if (Math.abs(den) < 1e-9) return; const w = [f.a[0] - e.a[0], f.a[1] - e.a[1]], k = (w[0] * v[1] - w[1] * v[0]) / den, q = (w[0] * u[1] - w[1] * u[0]) / den; if (q > -1e-6 && q < 1 + 1e-6 && k > E && k < l - E) at.push(k); });
      at.sort((x, y) => x - y);
      for (let i = 1; i < at.length; i++) { if (at[i] - at[i - 1] <= E) continue; const k = (at[i] + at[i - 1]) / 2, m = [e.a[0] + u[0] * k + u[1] * 0.02, e.a[1] + u[1] * k - u[0] * 0.02]; if (polys.some(P => inside(m, P))) continue;
        const a = [e.a[0] + u[0] * at[i - 1], e.a[1] + u[1] * at[i - 1]], c = [e.a[0] + u[0] * at[i], e.a[1] + u[1] * at[i]]; if (!bits.some(b => dist(b.a, a) < 0.2 && dist(b.c, c) < 0.2)) bits.push({ a, c }); }
    });
    const used = new Set(); let best = null;
    bits.forEach((first, i) => {
      if (used.has(i)) return; const loop = [first.a]; let cur = first; used.add(i);
      for (let n = 0; n < bits.length; n++) { if (dist(cur.c, loop[0]) < 0.3) break; const j = bits.findIndex((b, k) => !used.has(k) && dist(b.a, cur.c) < 0.3); if (j < 0) return; used.add(j); cur = bits[j]; loop.push(cur.a); }
      if (dist(cur.c, loop[0]) < 0.3 && (!best || area(loop) > area(best))) best = loop;
    });
    if (!best) return null;
    let L = best.filter((p, i, A) => dist(p, A[(i + A.length - 1) % A.length]) > 0.3);
    for (let again = true; again && L.length > 3;) { again = false; for (let i = 0; i < L.length; i++) { const a = L[(i + L.length - 1) % L.length], p = L[i], c = L[(i + 1) % L.length], l = dist(a, c) || 1; if (Math.abs((p[0] - a[0]) * (c[1] - a[1]) - (p[1] - a[1]) * (c[0] - a[0])) / l < 0.3) { L.splice(i, 1); again = true; break; } } }
    return L.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
  }
  function profile(D) {
    const k = JSON.stringify(D.items); if (PC.k === k) return PC.v; PC.k = k; PC.v = null;
    const g = gridOf(D.items); if (!g) return null; let n = 0; for (let i = 0; i < g.G.length; i++) if (!g.G[i]) n++; if (!n) return null;
    const traced = contour(g, v => v !== 2), inner = contour(g, v => v === 0), joined = traced && outlineOf(D.items), big = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)), outer = joined && big(joined) > 0.9 * big(traced) ? joined : traced; if (outer && inner) PC.v = { outer, inner };
    return PC.v;
  }
  // the 3D parts of a drawing, drawn with the drawing's depth along -z and its height along y (width centred on x = 0)
  function buildProfile(D, o) {
    o = o || {}; const g = new THREE.Group(), W = D.W, op = o.op == null ? APP.panelOp : o.op, bop = o.main ? op : 0.85;
    const mat = (c, p) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, transparent: p < 1, opacity: p, depthWrite: p === 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const edge = m => m.add(new THREE.LineSegments(lsdEdges(m.geometry, 20), new THREE.LineBasicMaterial({ color: window.lsdCol ? lsdCol.ink() : 0x1b1d21, transparent: true, opacity: 0.85 })));
    const V = p => new THREE.Vector3(0, p[1], -p[0]);
    const bar = (a, c, width, th, m) => { const l = dist(a, c); if (l < 1) return; const x = new THREE.Mesh(new THREE.BoxGeometry(width, th, l + th * 0.9), m); x.position.copy(V(lerp(a, c, 0.5))); x.rotation.x = Math.atan2(c[1] - a[1], c[0] - a[0]); edge(x); g.add(x); };
    const tube = (a, c, r, m, x) => { const l = dist(a, c) || 2, u = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 32, 1, true), m); u.position.copy(V(lerp(a, c, 0.5))); u.position.x = x || 0; u.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V(c).sub(V(a)).normalize()); edge(u); g.add(u); };
    const solid = D.items.filter(q => q.type === 'panel' || q.type === 'curve'), t = solid.length ? solid[0].t : 18, wi = Math.max(10, W - 2 * t);
    // v0.421 panels are cut to their joints: two ends meeting make a mitre, an end on another panel stops on that panel's centre line, a free end is square (the old bars overshot every end, so corners doubled up)
    footprints(D.items).forEach(f => { const m = new THREE.Mesh(prism(f.fp, wi, -wi / 2), mat(0x9aa1ab, bop)); m.userData.wall = true; m.userData.fp = f.fp; m.userData.item = f.q; m.userData.seg = f.seg; edge(m); g.add(m); });
    // v0.422 port mouths, tubes that leave through a side panel, and slots with the shelf and side wall they need
    const part = (geo, m, what) => { const x = new THREE.Mesh(geo, m); x.userData.wall = true; x.userData.d2port = what; if (what !== 'mouth') edge(x); g.add(x); return x; }, dark = () => new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 1, side: THREE.DoubleSide });
    const portParts = q => {
      const [a, c] = q.pts, l = dist(a, c) || 1, u = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], nn = [-u[1], u[0]], at = (k, h) => add(add(a, mul(u, k)), mul(nn, h));
      if (q.sl) {
        const w = slotW(q, wi), x0 = -wi / 2, h = q.d / 2, quad = (k0, k1, h0, h1) => [at(k0, h0), at(k1, h0), at(k1, h1), at(k0, h1)], in0 = Math.min(t, l - 1);
        part(prism(quad(in0, l, -h + 0.5, h - 0.5), w - 1, x0 + 0.5), mat(0x5fb0b6, 0.45), 'air');
        slotWalls(D.items, q).forEach(k => part(prism(quad(in0, l, k * h, k * (h + t)), w, x0), mat(0x9aa1ab, bop), 'shelf'));
        if (w < wi - 1) part(prism(quad(in0, l, -h, h + t), Math.min(t, wi - w), x0 + w), mat(0x9aa1ab, bop), 'cheek');
        part(prism(quad(-0.8, -0.4, -h, h), w, x0), dark(), 'mouth');
      } else if (q.out) sidePts(q).forEach(p => {
        const tb = part(new THREE.CylinderGeometry(q.d / 2, q.d / 2, l, 32, 1, true), mat(0x5fb0b6, 0.9), 'side'); tb.rotation.z = Math.PI / 2; tb.position.set(q.out * (W - l) / 2, p[1], -p[0]);
        const mo = part(new THREE.CircleGeometry(q.d / 2, 32), dark(), 'mouth'); mo.rotation.y = Math.PI / 2; mo.position.set(q.out * (W / 2 + 0.6), p[1], -p[0]); });
      else for (let n = 0; n < (q.n || 1); n++) { const mo = part(new THREE.CircleGeometry(q.d / 2, 32), dark(), 'mouth'); mo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -u[1], u[0])); mo.position.copy(V(at(-0.6, 0))); mo.position.x = (n - ((q.n || 1) - 1) / 2) * q.d * 1.3; }
    };
    D.items.forEach(q => {
      if (q.type === 'brace') bar(q.pts[0], q.pts[1], wi, 12, mat(0xb8a47a, 1));
      if (q.type === 'port') portParts(q);
      if (q.type === 'port' && !q.sl && !q.out) for (let n = 0; n < (q.n || 1); n++) tube(q.pts[0], q.pts[1], q.d / 2, mat(0x5fb0b6, 0.9), (n - ((q.n || 1) - 1) / 2) * q.d * 1.3);
      if (q.size && !o.noDrv) { const r = q.ang * Math.PI / 180, p = q.pts[0], n = [Math.cos(r), Math.sin(r)]; tube(add(p, mul(n, 6)), sub(p, mul(n, q.size * (q.type === 'tweeter' ? 0.2 : 0.4))), q.size / 2 * (q.type === 'tweeter' ? 0.8 : 0.92), mat(0x3a3f47, 1)); }
    });
    // the two side panels are cut to the outline of the drawing, so a stepped or sloped profile is not squared off
    const pf = profile(D);
    if (pf && volume(D).litres > 0.05) [-1, 1].forEach(s => { const m = new THREE.Mesh(prism(pf.outer, t, s * (W - t) / 2 - t / 2), mat(0x9aa1ab, op)); edge(m); g.add(m); });
    return { g, pf, t, wi };
  }
  // how far a drawn front or back port's mouth is from its panel, at the port's height (0 when it sits on it)
  function portGap(A, s) {
    const p = A && A.D.items.find(o => o.type === 'port' && !o.out && !o.sl), F = s.ptFace || 'front'; if (!p || (F !== 'front' && F !== 'back')) return 0;
    const P = A.pf.outer, y = p.pts[0][1], xs = []; P.forEach((a, i) => { const c = P[(i + 1) % P.length]; if ((a[1] > y) !== (c[1] > y)) xs.push(a[0] + (c[0] - a[0]) * (y - a[1]) / (c[1] - a[1])); });
    if (!xs.length) return 0; const g = F === 'back' ? Math.max(...xs) - p.pts[0][0] : p.pts[0][0] - Math.min(...xs); return Math.abs(g) > 3 ? Math.round(g) : 0;
  }
  const gapText = (F, g) => `In your drawing the ${F} port ${g > 0 ? 'stops ' + g + ' mm short of' : 'sticks ' + -g + ' mm out past'} the ${F} panel. It stays a ${F} port: drag its end onto the panel in 2D edit.`;
  { const t = GT.ported, plain = t.notes; t.notes = (d, s) => { const n = plain(d, s); if (s !== t.s || !d || !d.box) return n; try { const g = portGap(activeDrawing({ id: 'ported', d, s }), s); if (g) n.push(['warn', gapText(s.ptFace || 'front', g)]); } catch (e) {} return n; }; }
  // v0.492 the cut list is made from what the 3D model shows: once your drawing differs from the plain box, its panels are the cut list
  const shellOf = D => D.items.filter(o => o.type === 'panel' || o.type === 'curve' || o.type === 'brace');
  function reshaped(A, id) { const a = shellOf(A.D), b = shellOf(fromDesign(id)); return a.length !== b.length || a.some(o => !b.some(q => q.type === o.type && Math.abs((q.t || 0) - (o.t || 0)) < 0.5 && q.pts.length === o.pts.length && q.pts.every((p, i) => Math.abs(p[0] - o.pts[i][0]) <= 1 && Math.abs(p[1] - o.pts[i][1]) <= 1))); }
  function drawnCut(id, d, s, plain) {
    const A = activeDrawing({ id, d, s }); if (!A || !reshaped(A, id)) return null;
    const D = A.D, B = buildProfile(D, { noDrv: true }), wi = B.wi, r1 = v => Math.round(v * 10) / 10, seen = new Map();
    B.g.traverse(m => { const q = m.userData && m.userData.item; if (q) (seen.get(q) || seen.set(q, []).get(q)).push({ a: m.userData.seg[0], c: m.userData.seg[1], fp: m.userData.fp }); if (m.geometry) m.geometry.dispose(); });
    const outer = A.pf.outer, ox = Math.min(...outer.map(p => p[0])), oy = A.oy, Ws = Math.max(...outer.map(p => p[0])) - ox, Hs = Math.max(...outer.map(p => p[1])) - oy, clr = s.clr || 0;
    const inPoly = p => { let c = false; for (let i = 0, j = outer.length - 1; i < outer.length; j = i++) { const a = outer[i], b = outer[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    // each drawn panel: its long-point length, and which face of the box it is (by the way it faces, so a leaning panel counts)
    const panels = D.items.filter(o => seen.has(o)).map(o => {
      const S = seen.get(o), a = o.pts[0], c = o.pts[o.pts.length - 1];
      if (o.type === 'curve') return { o, face: '', l: S.reduce((n, q) => n + dist(q.a, q.c), 0) };
      let u = [S[0].c[0] - S[0].a[0], S[0].c[1] - S[0].a[1]]; const l0 = Math.hypot(u[0], u[1]); u = [u[0] / l0, u[1] / l0]; if (u[1] < -1e-6 || (Math.abs(u[1]) <= 1e-6 && u[0] < 0)) u = [-u[0], -u[1]];
      const k = S[0].fp.map(p => (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]), k0 = Math.min(...k), k1 = Math.max(...k), mid = lerp(a, c, 0.5), h = (o.t || 18) / 2 + 1.5;
      let n = [u[1], -u[0]]; const out = v => !inPoly([mid[0] + v[0] * h, mid[1] + v[1] * h]);
      if (!out(n)) n = out([-n[0], -n[1]]) ? [-n[0], -n[1]] : null;
      const face = o.div || !n ? '' : n[0] <= -0.7 ? 'front' : n[0] >= 0.7 ? 'back' : n[1] >= 0.7 ? 'top' : n[1] <= -0.7 ? 'bottom' : '';
      return { o, a, u, k0, l: k1 - k0, face, lean: Math.abs(u[1]) < 1e-3 ? 0 : Math.atan2(Math.abs(u[0]), u[1]) * 180 / Math.PI, y0: a[1] + u[1] * k0 - oy, y1: a[1] + u[1] * k1 - oy };
    });
    // every cut-out goes on the panel at its height, measured up that panel from its foot
    const L = mntBoxLayout(id, d, s), lost = [], lists = { left: [], right: [] };
    const drawnY = (o, face) => {
      if (o.kind === 'port' || o.kind === 'slot') { const q = D.items.find(p => p.type === 'port' && !p.out && (o.kind === 'slot') === !!p.sl && (p.sl || (Math.abs(p.pts[0][0] - ox - Ws) <= 25 ? 'back' : 'front') === face)) || D.items.find(p => p.type === 'port' && !p.out && (o.kind === 'slot') === !!p.sl); return q ? q.pts[0][1] - oy : o.y; }
      if (o.kind !== 'drv' || face !== 'front') return o.y;
      const role = posRole(o.who || ''), kind = { w: 'woofer', m: 'mid', t: 'tweeter', u: 'mid', b: 'woofer' }[role], list = D.items.filter(q => q.type === kind).map(q => q.pts[0][1] - oy).sort((a, c) => a - c), same = L.front.filter(q => q.kind === 'drv' && posRole(q.who || '') === role).sort((a, c) => a.y - c.y);
      return list.length === same.length && list.length ? list[same.indexOf(o)] : o.y; };
    ['front', 'back'].forEach(F => (L[F] || []).forEach(o => {
      const Y = drawnY(o, F), R = (o.rect ? o.h : Math.max(o.cut, o.od > 0 ? o.od + clr : 0)) / 2, p = panels.find(p => p.face === F && Y >= p.y0 - 0.5 && Y <= p.y1 + 0.5);
      if (!p) { lost.push({ who: o.who, at: `${f0(Y)} mm up on the ${F}` }); return; }
      const k = (Y + oy - p.a[1]) / p.u[1] - p.k0; (p.holes || (p.holes = [])).push(Object.assign({}, o, { py: k }));
      if (k - R < 0 || k + R > p.l) p.off = (p.off || []).concat(o.who.toLowerCase());
    }));
    // the sides are the whole drawn outline: across is from the front edge on the right side and from the back edge on the left, as seen from outside
    const sidePut = (F, o, X, Y) => lists[F].push(Object.assign({}, o, { pxD: F === 'left' ? Ws - X : X, py: Y }));
    const ports = D.items.filter(p => p.type === 'port' && !p.sl && p.out);
    ['left', 'right'].forEach(F => (L[F] || []).forEach(o => { if (o.kind === 'port' && ports.length) return; const px = o.px != null ? o.px : o.x + d.box.D / 2; sidePut(F, o, F === 'left' ? d.box.D - px : px, o.y); }));
    const tpl = [].concat(L.front, L.back || [], L.left || [], L.right || []).find(q => q.kind === 'port');
    ports.forEach(p => { const F = p.out < 0 ? 'left' : 'right'; sidePts(p).forEach((c, i) => sidePut(F, Object.assign({ cut: p.d + 6, od: 0, depth: 0, nH: 0, est: [] }, tpl, { kind: 'port', rect: false, who: (p.n || 1) > 1 ? 'Port ' + (i + 1) : 'Port' }), c[0] - ox, c[1] - oy)); });
    const rows = [], count = {}, nth = {}; let n = 0;
    panels.forEach(p => count[p.face] = (count[p.face] || 0) + 1);
    panels.forEach(p => { const o = p.o, base = o.div ? 'Chamber divider' : { front: 'Front baffle', back: 'Back', top: 'Top', bottom: 'Bottom' }[p.face], name = base ? base + (p.face && count[p.face] > 1 ? ' ' + (nth[p.face] = (nth[p.face] || 0) + 1) : '') : (o.type === 'curve' ? 'Curved panel ' : 'Panel ') + (++n);
      const row = { part: name, qty: 1, a: r1(wi), b: r1(p.l), thk: o.t, drawn: true, note: 'from your 2D drawing' + (o.type === 'curve' ? '; length round the curve' : '; long-point length, mitre or trim the ends to match') + (p.lean > 0.5 ? `; leans ${p.lean.toFixed(1)}°` : '') + (p.off ? `; CHECK: the ${p.off.join(' and the ')} cut-out runs off this panel` : '') + ((p.holes || []).some(q => q.kind === 'port') && portGap(A, s) ? '; CHECK: ' + gapText(p.face, portGap(A, s)) : '') };
      if (p.holes) row.holes = mntDxfHoles(p.holes, clr, row.a); rows.push(row); });
    D.items.filter(o => o.type === 'brace').forEach(o => rows.push({ part: 'Brace (drawn)', qty: 1, a: r1(wi), b: r1(pathLen(o)), thk: 12, drawn: true, note: 'from your 2D drawing' }));
    const px = outer.map(p => p[0] - ox), py = outer.map(p => p[1] - oy), poly = outer.map(p => [r1(p[0] - ox), r1(p[1] - oy)]), side = { a: r1(Ws), b: r1(Hs), thk: B.t, poly, drawn: true, note: 'cut to the outline of your 2D drawing' };
    if (lists.left.length || lists.right.length) ['left', 'right'].forEach(F => { const row = Object.assign({ part: F === 'left' ? 'Left side' : 'Right side', qty: 1 }, side); if (lists[F].length) row.holes = mntDxfHoles(lists[F], clr, row.a); if (F === 'right') { row.poly = poly; } else { row.poly = poly.map(p => [r1(Ws - p[0]), p[1]]).reverse(); } rows.push(row); });
    else rows.push(Object.assign({ part: 'Side panel', qty: 2 }, side));
    D.items.filter(o => o.type === 'port' && o.sl).forEach(o => { const w = slotW(o, wi), l = Math.max(0, pathLen(o) - B.t), k = slotWalls(D.items, o).length; if (k) rows.push({ part: 'Slot port shelf', qty: k, a: r1(w), b: r1(l), thk: B.t, drawn: true, note: 'from your 2D drawing' }); if (w < wi - 1) rows.push({ part: 'Slot port side', qty: 1, a: r1(o.d + B.t), b: r1(l), thk: B.t, drawn: true, note: 'from your 2D drawing' }); });
    // a cut-out that no drawn panel can take is said, never left out
    lost.forEach(q => rows.push({ part: `NOT LISTED: ${q.who} cut-out`, qty: 1, a: '—', b: '—', thk: '—', note: `no panel of your drawing is at ${q.at}; mark it out by hand or move it in 2D edit` }));
    // what the drawing does not hold stays as the design has it: port tubes, radiators, lining and bracing
    const other = plain.filter(q => /Port tube|Passive radiator|^Lining|^Brace, /.test(q.part));
    const at = (L2, F) => (L2.holes || []), f = panels.flatMap(p => p.face === 'front' ? p.holes || [] : []), bk = panels.flatMap(p => p.face === 'back' ? p.holes || [] : []);
    const holes = (f.length || bk.length ? mntRows({ front: f, back: bk, clr }, '1 · Front baffle', '2 · Back') : []).concat(lists.left.length || lists.right.length ? mntRows({ front: lists.left.map(o => Object.assign({}, o, { px: o.pxD })), back: lists.right.map(o => Object.assign({}, o, { px: o.pxD })), clr }, '3 · Left side', '4 · Right side') : []);
    return rows.concat(other, holes);
  }
  ['sealed', 'ported'].forEach(id => { const t = GT[id], plain = t.cut; t.cut = (d, s) => { const rows = plain(d, s); if (s !== t.s || !d || !d.box) return rows; try { return drawnCut(id, d, s, rows) || rows; } catch (e) { try { lsdLog('cut list from the drawing', e, true); } catch (x) {} return [{ part: 'Your 2D drawing could not be turned into a cut list', qty: 0, a: '—', b: '—', thk: '—', note: 'This is not a cut list of the box in the 3D view. Open 2D edit and use its Cut list.' }]; } }; });
  // the reshaped box as the solvers need it, in mm from its front bottom corner: the inside and outside outline (depth, height), and the drivers and ports where you drew them. null = the plain box
  const tidyPoly = P => { let Q = P.map(p => p.slice()); for (let ch = true; ch && Q.length > 3;) { ch = false; for (let i = 0; i < Q.length; i++) { const a = Q[(i + Q.length - 1) % Q.length], b = Q[i], c = Q[(i + 1) % Q.length], l = dist(a, c); if (dist(a, b) < 1 || Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / Math.max(1, l) < 1.2) { Q.splice(i, 1); ch = true; break; } } } return Q; };
  const thin = (P, tol) => { const far = (a, b) => { let m = -1, d0 = tol; for (let i = a + 1; i < b; i++) { const p = P[i % P.length], A = P[a % P.length], B = P[b % P.length], l = dist(A, B), d = l < 1e-6 ? dist(p, A) : Math.abs((B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0])) / l; if (d > d0) { d0 = d; m = i; } } return m; }, run = (a, b) => { const m = far(a, b); return m < 0 ? [P[a % P.length]] : run(a, m).concat(run(m, b)); }; let k = 0; P.forEach((p, i) => { if (dist(p, P[0]) > dist(P[k], P[0])) k = i; }); return run(0, k).concat(run(k, P.length)); };
  const keepSide = (P, y, up) => { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], ia = up ? a[1] >= y : a[1] <= y, ib = up ? b[1] >= y : b[1] <= y; if (ia) o.push(a); if (ia !== ib) o.push([a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y]); }); return o; };
  let SO = { k: '', v: null };
  function solidOf(id) {
    const t = GT[id]; if ((id !== 'sealed' && id !== 'ported') || !t || !t.d || !t.d.box) return null; const A = activeDrawing(t); if (!A) return null;
    const k = JSON.stringify([id, A.D.W, A.D.items, stampOf(fromDesign(id))]); if (SO.k === k) return SO.v; SO = { k, v: null }; if (!reshaped(A, id)) return null;
    const D = A.D, th = (D.items.find(o => o.type === 'panel') || {}).t || 18, at = p => [p[0] - A.ox, p[1] - A.oy], outer = tidyPoly(A.pf.outer.map(at)); let inner = A.pf.inner.map(at);
    // the traced inside is a fine staircase along a leaning panel: take the outside moved in by a board when that is the same space, and smooth the staircase when it is not
    const areaOf = P => Math.abs(P.reduce((q, p, i) => { const r = P[(i + 1) % P.length]; return q + p[0] * r[1] - r[0] * p[1]; }, 0)) / 2, a0 = areaOf(inner), ins = [th, -th].map(v => { try { return polyOffset(outer, v); } catch (e) { return null; } }).find(P => P && P.length > 2 && areaOf(P) < areaOf(outer) && Math.abs(areaOf(P) / a0 - 1) < 0.025);
    inner = ins || thin(inner, 4);
    const ys = D.items.filter(o => o.type === 'woofer').map(o => o.pts[0][1] - A.oy).sort((a, b) => a - b), wm = ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0;
    if (ys.length) D.items.filter(o => o.div).forEach(o => { const y = (o.pts[0][1] + o.pts[1][1]) / 2 - A.oy, h = (o.t || th) / 2; inner = y > wm ? keepSide(inner, y - h, false) : keepSide(inner, y + h, true); });
    inner = tidyPoly(inner); if (inner.length < 3 || outer.length < 3) return null; const p = D.items.find(o => o.type === 'port');
    return SO.v = { id, t: th, W: D.W, wi: Math.max(10, D.W - 2 * th), H: A.Hd, D: A.Dd, inner, outer, ys, portY: p ? p.pts[0][1] - A.oy : null }; }
  // where a level line at height y crosses an outline: depths from the front, front to back
  const crossAt = (P, y) => { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] > y) !== (b[1] > y)) o.push({ i, x: a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) }); }); return o.sort((a, b) => a.x - b.x); };
  Object.assign(window.lsdD2, { prPlain: id => { try { return id === 'ported' && prPlain(GT.ported.d, GT.ported.s); } catch (e) { return false; } }, solidOf, crossAt, shapeKey: id => { try { return solidOf(id) ? SO.k : ''; } catch (e) { return ''; } }, depthAt: (S, y) => { const c = crossAt(S.inner, y); return c.length > 1 ? c[1].x - c[0].x : S.D - 2 * S.t; } });
  const PR_PLAIN = 'With passive radiators the 3D view, the cut list and the 2D and 3D solves do not follow your reshaped 2D drawing yet: they use the plain box.';
  const prPlain = (d, s) => { if (s.pType !== 'pr') return false; const A = activeDrawing({ id: 'ported', d, s }, true); return !!A && reshaped(A, 'ported'); };
  { const t = GT.ported, notes = t.notes, cut = t.cut; t.notes = (d, s) => { const n = notes(d, s); if (s !== t.s || !d || !d.box) return n; try { if (prPlain(d, s)) { const o = lsdReshape.now(t); n.push(['warn', PR_PLAIN, o && o.free ? ['Make the box this shape', () => { lsdReshape.write(t, { W: o.W, H: o.H, D: o.D, O: {}, shape: 'own', body: lsdBody.pack(o.O) }); lsdD2.fresh(t.id, true); }] : null]); } } catch (e) {} return n; };
    t.cut = (d, s) => { const rows = cut(d, s); if (s !== t.s || !d || !d.box) return rows; try { if (prPlain(d, s)) return [{ part: 'CHECK: this is not your 2D drawing', qty: 0, a: '—', b: '—', thk: '—', note: PR_PLAIN }].concat(rows); } catch (e) {} return rows; }; }
  // a polygon in the drawing's plane (depth, height) pushed across the width from x0 to x0 + th
  function prism(poly, th, x0) { const sh = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1]))), geo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 1 }); geo.rotateY(Math.PI / 2); geo.translate(x0, 0, 0); return geo; }
  const sigOf = s => [s.Vb, s.prop, s.rH, s.rD, s.shape].join('|');
  // the Sealed or Ported model shows the drawing when the design still holds what the drawing last wrote into it
  // the drawing the model is showing now (null when the design has moved on from it)
  function activeDrawing(t, anyKind) {
    const id = t.id; if (id !== 'sealed' && id !== 'ported') return null; const b = t.d && t.d.box; if (!b || t.d.ok === false || !(b.shape === undefined || b.shape === 'rect')) return null;
    const mine = E.on && E.id === id && !(window.lsdBoxes && lsdBoxes.away()); let D = mine ? E.D : stored(id);
    if (!D || !D.live || !Array.isArray(D.items) || D.sig !== sigOf(t.s)) return null; if (id === 'ported' && t.s.pType === 'slot' && t.d && t.d.box && ((t.s.slotFace || 'front') !== 'front' || lsdSlots(t.s, t.d.box, t.d).fold)) return null; if (id === 'ported' && t.s.pType === 'round' && ['fb', 'lr', 'bottom'].includes(t.s.ptFace)) return null; if (!mine && D.auto && D.base !== stampOf(fromDesign(id))) return null; if (!mine) { D = fitDrawing(id, D, fromDesign(id)); if (!D) return null; }
    if (id === 'ported' && !anyKind) { const s = t.s, p = D.items.find(o => o.type === 'port'); if (s.pType !== 'round' && s.pType !== 'slot') return null;   // v0.422 slots too, while the drawn port is still the design's kind and size
      if (p && !p.sl && D.pf) { const X = D.items.filter(o => o.type === 'panel').flatMap(o => o.pts.map(q => q[0])); if (X.length && drawnFace(p, Math.min(...X) - 9, Math.max(...X) - Math.min(...X) + 18, s.ptFace) !== (s.ptFace || 'front')) return null; }   // v0.434 the port moved to another panel in the menu
      if (p && !!p.sl !== (s.pType === 'slot')) return null; if (p && p.sl && (Math.abs(p.d - s.sH) > 0.6 || Math.abs((p.w || 0) - (+s.sW || 0)) > 0.6)) return null; }
    const pf = profile(D); if (!pf) return null;
    const xs = pf.outer.map(p => p[0]), ys = pf.outer.map(p => p[1]), ox = Math.min(...xs), oy = Math.min(...ys), Dd = Math.max(...xs) - ox, Hd = Math.max(...ys) - oy, zF = b.D / 2;
    return { D, pf, ox, oy, Dd, Hd, W: D.W, zF, cz: zF - Dd / 2 };
  }
  // 3D edit pulled the box: scale the drawing to the new outside size and let the design follow it
  function resizeDrawing(t, W, H, Dp) {
    const A = activeDrawing(t); if (!A) return false; const wt = (A.D.items.find(o => o.type === 'panel') || {}).t || 18, kx = Math.max(0.1, (Dp - wt) / Math.max(1, A.Dd - wt)), ky = Math.max(0.1, (H - wt) / Math.max(1, A.Hd - wt)), q = v => Math.round(v * 10) / 10;
    const run = D => { D.W = Math.round(W); D.items.forEach(o => { o.pts = o.pts.map(p => [q(A.ox + (p[0] - A.ox) * kx), q(o.type === 'port' && o.sl ? (p[1] - A.oy < A.Hd / 2 ? p[1] : p[1] + H - A.Hd) : A.oy + (p[1] - A.oy) * ky)]); }); };
    if (E.on && E.id === t.id) { change(() => run(E.D)); liveNow(); }
    else { const pre = { id: E.id, D: E.D }; E.id = t.id; E.D = JSON.parse(JSON.stringify(A.D)); run(E.D); E.dirty = true; try { useDesign(true); } finally { E.id = pre.id; E.D = pre.D; } }
    return true;
  }
  // a driver moved in 3D (or in its position settings) moves in the drawing as well
  function syncDrv(id) {
    const t = GT[id], A = t && activeDrawing(t); if (!A || t.s.posMode !== 'custom') return false; const D = JSON.parse(JSON.stringify(A.D)), roles = { woofer: 'w', mid: 'm', tweeter: 't', upper: 'u' }; let moved = false;
    Object.keys(roles).forEach(k => { const v = t.s[roles[k] + 'PY'], list = D.items.filter(o => (o.r === 'u' ? 'upper' : o.type) === k && o.size); if (!list.length || !(v > POS_UNSET + 1)) return; const dy = v + A.oy - list.reduce((a, o) => a + o.pts[0][1], 0) / list.length; if (Math.abs(dy) < 0.5) return; list.forEach(o => { o.pts[0][1] = Math.round((o.pts[0][1] + dy) * 10) / 10; }); moved = true; });
    if (!moved) return false; if (E.on && E.id === id) { E.D = D; paint(); } try { D.base = stampOf(fromDesign(id)); lsdLS.setItem(KEY(id), JSON.stringify(D)); } catch (e) {} return true;
  }
  function mainDraw(t) {
    const A = activeDrawing(t); if (!A) return; const { D, pf, ox, oy, zF } = A;
    t.group.children.slice().forEach(c => { const col = c.material && c.material.color ? c.material.color.getHex() : -1;
      if (c.isSprite || (c.isMesh && !c.userData.volume && (col === 0x9aa1ab || col === 0x55595f)) || (c.isLineSegments && (col === 0x1b1d21 || window.lsdCol && col === lsdCol.ink()))) c.visible = false; });
    let Dm = D; const sd = t.id === 'ported' && t.d.slot && t.d.Lp > 0 && !D.items.some(o => o.type === 'port');   // v0.422 a slot design whose drawing has no port: its own slot along the drawn floor
    if (sd) { const wt = (D.items.find(o => o.type === 'panel') || {}).t || 18, y = oy + wt + t.s.sH / 2; Dm = Object.assign({}, D, { items: D.items.concat([{ type: 'port', sl: 1, pts: [[ox, y], [ox + Math.max(wt + 5, Math.min(A.Dd - wt - 10, t.d.Lp * 10)), y]], d: +t.s.sH, w: +t.s.sW || 0, n: 1 }]) }); }
    const bp = buildProfile(Dm, { main: true, noDrv: true }); bp.g.position.set(0, -oy, zF + ox); bp.g.userData.d2custom = true; t.group.add(bp.g);
    // v0.537.1 the terminals stand on the back as it is drawn
    t.group.traverse(c => { const o = c.userData && c.userData.term; if (!o) return; const X = crossAt(pf.outer, o.y + oy), e = X[X.length - 1]; if (!e) return; const a = pf.outer[e.i], b = pf.outer[(e.i + 1) % pf.outer.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; if (n[0] < 0) n = [-n[0], -n[1]]; mntTermAt(c, [c.position.x, o.y, zF + ox - e.x], [0, n[1], -n[0]]); });
    t.group.children.forEach(c => { if (c.userData && c.userData.volume && c.geometry) { const geo = prism(pf.inner, bp.wi, -bp.wi / 2); geo.translate(0, -oy, zF + ox); c.geometry.dispose(); c.geometry = geo; } });
  }
  // the design follows the drawing as it is drawn
  let liveT = 0;
  function live() { E.dirty = true; clearTimeout(liveT); liveT = setTimeout(liveNow, 140); }
  function liveNow() { clearTimeout(liveT); liveT = 0; if (!E.on || !E.dirty || !E.D || !E.D.items.length) return; try { useDesign(true); } catch (e) { try { lsdLog('2D edit: live', e, true); } catch (x) {} } statPaint(); }
  function statText() { const N = (E.id === 'sealed' || E.id === 'ported') && GT[E.id].s; if (N && N.shape === 'own') return 'Inside ' + gFix(boxInnerVol(GT[E.id].d.box), 1) + ' L'; if (N && shpNew(N)) return shpDrawNote(N); const v = volume(E.D), T = GT[E.id]; return v.litres > 0.05 ? (E.D.live && T && T.s && E.D.sig === sigOf(T.s) ? 'Live · ' : 'Inside ') + v.litres.toFixed(1) + ' L' + (E.id !== 'tl' && clash(E.D) ? ' · ' + clash(E.D) : '') : E.id === 'ob' ? clash(E.D) : 'Not closed' + (T && T.s && T.s.Vb > 0 && E.D.items.length ? ': the design keeps ' + gFix(T.s.Vb, 1) + ' L' : ''); }
  const statPaint = () => { const st = E.el && E.el.querySelector('.d2-stat'); if (!st) return; st.textContent = statText(); st.classList.toggle('bad', /Not closed|overlap|past/.test(st.textContent)); };
  // what a drawing says the design should hold
  function drawn(id, D) {
    const v = volume(D), I = D.items, say = m => ({ err: m });
    if (id === 'ob') { const P = I.filter(o => o.type === 'panel').flatMap(o => o.pts); if (!P.length) return say('Draw the baffle first.'); const w = I.find(o => o.type === 'woofer'), ch = { H: Math.round(Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1]))), W: Math.round(D.W) }; if (w) ch.y = Math.round(w.pts[0][1]); return { ch, done: () => 'Baffle width, height and driver height follow the drawing.' }; }
    if (id === 'tl') return say('A transmission line cannot take a drawing yet. Use the cut list, 3D preview and export here.');
    if (id !== 'tl' && shpNew(GT[id].s)) return say(shpDrawNote(GT[id].s));
    if (!(v.litres > 0.05)) return say('The panels do not close up a space yet, so there is no volume to use.');
    const t = GT[id], takes = ((t.d && t.d.box && t.d.box.br && t.d.box.br.V) || 0) + ((t.d && t.d.Vdrv) || 0), ch = { Vb: Math.max(0.1, Math.round((v.litres - takes) * 10) / 10), shape: 'rect' }; let extra = '', slotL = 0;
    if (id === 'sealed') ch.vbMode = 'vb';
    const p = I.find(o => o.type === 'port');
    if (id === 'ported' && p && p.sl && t.s.pType !== 'pr') { const iw = Math.max(10, D.W - 2 * ((I.find(o => o.type === 'panel') || {}).t || 18)), Dq = 2 * Math.sqrt(slotW(p, iw) * p.d / 100 / Math.PI), k = { free: 0.614, one: 0.732, both: 0.85 }[t.s.ends]; ch.pType = 'slot'; ch.slotFace = 'front'; ch.sFold = false; { const Y = I.filter(o => o.type === 'panel').flatMap(o => o.pts.map(q => q[1])), pt = (I.find(o => o.type === 'panel') || {}).t || 18, v = Y.length ? p.pts[0][1] - p.d / 2 - (Math.min(...Y) + pt / 2) - ((t.d && t.d.box && t.d.box.wY0) || 0) : 0; ch.slY = v < pt / 2 ? 0 : Math.round(v); } ch.sH = Math.round(p.d * 10) / 10; ch.sW = p.w > 0 && p.w < iw - 1 ? Math.round(p.w * 10) / 10 : 0; ch.Fb = Math.round(Math.sqrt(23406 * Math.pow(GC / 343, 2) * Dq * Dq / ((pathLen(p) / 10 + 0.6 * Dq) * ch.Vb)) * 10) / 10; slotL = pathLen(p); if (p.set || lsdPortLen(t.s)) ch.pHold = [Math.round(slotL * 10) / 10, ch.Fb, 'slot'].join('|'); }
    else if (id === 'ported' && p && t.s.pType !== 'pr') { ch.pType = 'round'; const Dp = p.d / 10, k = { free: 0.614, one: 0.732, both: 0.85 }[t.s.ends]; ch.Dp = Math.round(Dp * 10) / 10; ch.Np = p.n || 1; ch.Fb = Math.round(Math.sqrt(23406 * Math.pow(GC / 343, 2) * Dp * Dp * ch.Np / ((pathLen(p) / 10 + k * Dp) * ch.Vb)) * 10) / 10; extra = `, tuning ${ch.Fb} Hz from the port`; if (p.set || lsdPortLen(t.s)) ch.pHold = [Math.round(pathLen(p) * 10) / 10, ch.Fb, 'round'].join('|');   // v0.537.1 a pulled length is kept
      const X = I.filter(o => o.type === 'panel').flatMap(o => o.pts), hw = ((I.find(o => o.type === 'panel') || {}).t || 18) / 2; if (X.length) { const x0 = Math.min(...X.map(q => q[0])) - hw, y0 = Math.min(...X.map(q => q[1])) - hw, Dd = Math.max(...X.map(q => q[0])) + hw - x0, F = drawnFace(p, x0, Dd, t.s.ptFace); ch.ptFace = F; ch.ptY = Math.max(1, Math.round(p.pts[0][1] - y0)); ch.ptX = F === 'left' ? Math.round(Dd / 2 - p.pts[0][0] + x0) : F === 'right' ? Math.round(p.pts[0][0] - x0 - Dd / 2) : 0; D.pf = 1; } }
    // the front of the drawing is the front of the box: its width and height set the baffle, the depth makes up the volume
