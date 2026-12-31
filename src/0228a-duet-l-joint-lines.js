
/* Duet list l step 1 (30 Dec 2026): hold each flat board where the model's other boards meet it.
   Each board of the wall-vibration job is found among the model's panels (the same match as Panel flex). Every other panel that is not
   parallel to it is cut by two planes 0.6 mm off its faces; the cut is a thin strip, and its centre line becomes a line the board is held
   along, as long as the strip really lies on the board: part lines and sloped lines too. Strips along the board's own edges are left to the
   edges. The line holds the way the edges do (Glued firm or Free to hinge). With no model drawn there are no lines, as before. */
window.lsdJoints = (() => {
  const OFF = 0.6, SKIP = ['ob', 'esl', 'planar', 'print'];
  let memo = { g: null, sig: '', F: null }, last = null;
  const groupOf = id => { try { return window.lsdFlex && lsdFlex.grp ? lsdFlex.grp(id) : null; } catch (e) { return null; } };
  const sigOf = g => g.children.filter(c => c.name !== 'flexmap' && c.name !== 'wallmap').map(c => c.uuid).join();
  const frames = g => { const sig = sigOf(g); if (memo.g === g && memo.sig === sig) return memo.F; memo = { g, sig, F: lsdFlex.panels(g) }; return memo.F; };
  // the cut of panel G by the plane n·p = c, as points in F's own (u, v), mm
  const cut = (F, G, c) => { const out = []; G.tris.forEach(t => { const d = t.p.map(p => p.dot(F.n) - c); for (let k = 0; k < 3; k++) { const a = d[k], b = d[(k + 1) % 3]; if ((a < 0) === (b < 0)) continue; const s = a / (a - b), p = t.p[k].clone().lerp(t.p[(k + 1) % 3], s); out.push([p.dot(F.u), p.dot(F.v)]); } }); return out; };
  // a thin strip of points -> its centre line, or null
  const strip = (pts, T) => { if (pts.length < 2) return null; const m = [0, 0]; pts.forEach(p => { m[0] += p[0] / pts.length; m[1] += p[1] / pts.length; });
    let xx = 0, xy = 0, yy = 0; pts.forEach(p => { const a = p[0] - m[0], b = p[1] - m[1]; xx += a * a; xy += a * b; yy += b * b; }); const th = 0.5 * Math.atan2(2 * xy, xx - yy), d = [Math.cos(th), Math.sin(th)], e = [-d[1], d[0]];
    const al = pts.map(p => (p[0] - m[0]) * d[0] + (p[1] - m[1]) * d[1]), ac = pts.map(p => (p[0] - m[0]) * e[0] + (p[1] - m[1]) * e[1]), a0 = Math.min(...al), a1 = Math.max(...al), c0 = Math.min(...ac), c1 = Math.max(...ac);
    if (a1 - a0 < 20 || c1 - c0 > 2.5 * T + 4) return null; const mid = (c0 + c1) / 2, at = a => [m[0] + d[0] * a + e[0] * mid, m[1] + d[1] * a + e[1] * mid]; return { a: at(a0), b: at(a1), w: c1 - c0 }; };
  // the longest run of the line that lies on F's own face
  const onFace = (F, L) => { const N = 200, inside = []; for (let k = 0; k <= N; k++) { const s = k / N, x = L.a[0] + (L.b[0] - L.a[0]) * s, y = L.a[1] + (L.b[1] - L.a[1]) * s; inside.push(x > F.lu[0] - 0.5 && x < F.lu[1] + 0.5 && y > F.lv[0] - 0.5 && y < F.lv[1] + 0.5 && lsdFlex.inFace(F, x, y)); }
    let best = null; for (let i = 0; i <= N; i++) { if (!inside[i]) continue; let j = i; while (j < N && inside[j + 1]) j++; if (!best || j - i > best[1] - best[0]) best = [i, j]; i = j; } if (!best || best[1] === best[0]) return null;
    const at = s => [L.a[0] + (L.b[0] - L.a[0]) * s, L.a[1] + (L.b[1] - L.a[1]) * s]; return { a: at(best[0] / N), b: at(best[1] / N), w: L.w }; };
  // a strip lying along one of the board's own edges is that edge's joint, already held by the edge
  const edgeSeam = (F, L, T) => { const dx = L.b[0] - L.a[0], dy = L.b[1] - L.a[1], len = Math.hypot(dx, dy), g = T / 2 + 3, near = (v, lo, hi) => Math.abs(v - lo) < g || Math.abs(v - hi) < g;
    if (Math.abs(dy) / len < 0.09 && near(L.a[1], F.lv[0], F.lv[1]) && near(L.b[1], F.lv[0], F.lv[1])) return true; if (Math.abs(dx) / len < 0.09 && near(L.a[0], F.lu[0], F.lu[1]) && near(L.b[0], F.lu[0], F.lu[1])) return true; return false; };
  // F's (u, v) in mm -> the plate's (x, y) in m, the way Panel flex paints it
  const toPlate = (F, m, P, p) => { const s = (p[0] - F.lu[0]) / F.W, t = (p[1] - F.lv[0]) / F.H; return [+((m.sw ? t : s) * P.W).toFixed(4), +((m.sw ? s : t) * P.H).toFixed(4)]; };
  // which board of the job a panel of the model is. Boards of one size (a front baffle and a back) are told apart by the drivers' holes,
  // then by how many copies each has; v0.536's match goes by size alone and takes the first
  const size = q => [q.P.W, q.P.H, q.P.t].map(v => Math.round(v * 1000)).join();
  const pick = (F, list, used) => { const m = lsdFlex.match(F, list); if (!m) return m; const k0 = size(list[m.i]), C = list.map((q, j) => j).filter(j => !list[j].where && size(list[j]) === k0); if (C.length < 2) return m;
    const holed = F.face.reduce((t, x) => t + x.a, 0) < 0.98 * 2 * F.W * F.H, fit = j => ((list[j].P.discs || []).length > 0) === holed, room = j => !used || used[j] < list[j].qty;
    const j = C.find(j => fit(j) && room(j)) ?? C.find(j => fit(j)) ?? C.find(j => room(j)) ?? m.i; return Object.assign({}, m, { i: j }); };
  // lines for every placed copy of every board of the job, in the plate's own metres
  function find(id, list) {
    if (SKIP.includes(id) || typeof THREE === 'undefined') return { why: 'not this type' }; const g = groupOf(id); if (!g || !g.children.length) return { why: 'no model drawn' };
    const all = frames(g); if (!all.length) return { why: 'no boards on the model' };
    const out = list.map(() => []), done = [];
    const used = list.map(() => 0); all.forEach(F => { const m = pick(F, list, used); if (!m) return; const at = (F.ln[0] + F.ln[1]) / 2;
      if (done.some(d => d.i === m.i && Math.abs(d.n.dot(F.n)) > 0.999 && Math.abs(d.at - at) < list[m.i].P.t * 1000)) return; done.push({ i: m.i, n: F.n, at }); used[m.i]++;   // a layered board is one board
      const P = list[m.i].P, lines = [];
      all.forEach(G => { if (G === F || Math.abs(G.n.dot(F.n)) > 0.95) return; [F.ln[0] - OFF, F.ln[1] + OFF].forEach(c => { const L0 = strip(cut(F, G, c), G.T), L = L0 && onFace(F, L0); if (!L || Math.hypot(L.b[0] - L.a[0], L.b[1] - L.a[1]) < 20 || edgeSeam(F, L, G.T)) return;
        if (lines.some(q => Math.hypot(q.u[0] - L.a[0], q.u[1] - L.a[1]) < 3 && Math.hypot(q.u[2] - L.b[0], q.u[3] - L.b[1]) < 3)) return; lines.push({ u: [L.a[0], L.a[1], L.b[0], L.b[1]], w: L.w, a: toPlate(F, m, P, L.a), b: toPlate(F, m, P, L.b) }); }); });
      out[m.i].push({ n: [F.n.x, F.n.y, F.n.z], at, lines }); });
    return { copies: out }; }
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.006, same = (A, B) => A.length === B.length && A.every(x => B.some(y => near(x.a, y.a) && near(x.b, y.b) || near(x.a, y.b) && near(x.b, y.a)));
  const side = (n, k, of) => { const a = Math.abs(n[0]) > 0.9 ? ['left', 'right'] : Math.abs(n[1]) > 0.9 ? ['lower', 'upper'] : Math.abs(n[2]) > 0.9 ? ['back', 'front'] : null; return a && of === 2 ? a[k] : (k + 1) + ' of ' + of; };
  // put the lines on the boards. Copies of one board that are held differently (a top and a bottom) become boards of their own.
  const seen = new Map();   // the last few answers: job() runs on every redraw, the model only changes now and then
  const found = (id, list) => { const g = groupOf(id), k = id + '|' + (g ? (g.uuid + sigOf(g)) : '') + '|' + JSON.stringify(list.map(q => [q.name, q.qty, q.P.W, q.P.H, q.P.t])); if (seen.has(k)) return seen.get(k); const r = find(id, list); if (r.copies) { seen.set(k, r); if (seen.size > 12) seen.delete(seen.keys().next().value); } return r; };
  function add(id, list, edges) { let r; try { r = found(id, list); } catch (e) { r = { why: e.message }; } last = Object.assign({ id, split: [] }, r);
    if (!r.copies) return; const how = edges === 'held' ? 'held' : 'clamped', mk = L => L.map(q => ({ a: q.a, b: q.b, how }));
    for (let i = list.length - 1; i >= 0; i--) { const q = list[i], t = q.P.t * 1000, C = []; if (!r.copies[i].length) continue;
      // layers glued face to face (a doubled baffle) are held together: each takes every line found on any of them
      r.copies[i].slice().sort((a, b) => a.at - b.at).forEach(c => { const g = C[C.length - 1], par = g && Math.abs(g.n[0] * c.n[0] + g.n[1] * c.n[1] + g.n[2] * c.n[2]) > 0.999; if (par && c.at - g.top <= 1.05 * t + 1) { g.top = c.at; g.k++; c.lines.forEach(L => { if (!g.lines.some(M => near(M.a, L.a) && near(M.b, L.b) || near(M.a, L.b) && near(M.b, L.a))) g.lines.push(L); }); } else C.push({ n: c.n, at: c.at, top: c.at, k: 1, lines: c.lines.slice() }); });
      if (C.length === 1 || C.every(c => same(c.lines, C[0].lines))) { if (C[0].lines.length) q.P.lines = (q.P.lines || []).concat(mk(C[0].lines)); continue; }
      const extra = q.qty - C.reduce((n, c) => n + c.k, 0), parts = C.map((c, k) => { const P = JSON.parse(JSON.stringify(q.P)); if (c.lines.length) P.lines = (P.lines || []).concat(mk(c.lines)); return Object.assign({}, q, { P, qty: c.k + (k ? 0 : Math.max(0, extra)), name: q.name + ', ' + side(c.n, k, C.length), where: { n: c.n, at: c.at, top: c.top } }); });
      list.splice(i, 1, ...parts); last.split.push(q.name); } }
  // Panel flex: a board split by add() is found by where it sits, not only by its size
  function match(F, list) { const m0 = lsdFlex.match(F, list); if (!m0) return m0; const m = list[m0.i].where ? m0 : pick(F, list); if (!list[m.i].where) return m; const at = (F.ln[0] + F.ln[1]) / 2, q0 = list[m.i];
    let best = m.i, e = Infinity; list.forEach((q, j) => { if (!q.where || q.P.W !== q0.P.W || q.P.H !== q0.P.H || q.P.t !== q0.P.t) return; const n = q.where.n, d = Math.abs(n[0] * F.n.x + n[1] * F.n.y + n[2] * F.n.z); if (d < 0.999) return; const x = at < q.where.at ? q.where.at - at : at > q.where.top ? at - q.where.top : 0; if (x < e) { e = x; best = j; } });
    return Object.assign({}, m, { i: best }); }
  return { add, find, match, get last() { return last; } };
})();
