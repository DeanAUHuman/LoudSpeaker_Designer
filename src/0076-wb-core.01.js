
/* v0.454 cabinet walls: six thin plates bending, joined along their edges, with ribs where a brace is glued. Cubic plate elements (Bogner, Fox and Schmit).
   Lengths in m, x across, y up, z from the back (0) to the front (D). Each wall's movement is counted outwards. */
function wlHermite(h) { const P = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526], W = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538], z = () => Array.from({ length: 4 }, () => [0, 0, 0, 0]), A0 = z(), A1 = z(), A2 = z(), B = z(), L = [0, 0, 0, 0];
  P.forEach((p, k) => { const s = (p + 1) / 2, w = W[k] * h / 2, H = [1 - 3 * s * s + 2 * s ** 3, h * (s - 2 * s * s + s ** 3), 3 * s * s - 2 * s ** 3, h * (s ** 3 - s * s)], D = [(6 * s * s - 6 * s) / h, 1 - 4 * s + 3 * s * s, (6 * s - 6 * s * s) / h, 3 * s * s - 2 * s], C = [(12 * s - 6) / h / h, (6 * s - 4) / h, (6 - 12 * s) / h / h, (6 * s - 2) / h]; for (let i = 0; i < 4; i++) { L[i] += w * H[i]; for (let j = 0; j < 4; j++) { A0[i][j] += w * H[i] * H[j]; A1[i][j] += w * D[i] * D[j]; A2[i][j] += w * C[i] * C[j]; B[i][j] += w * C[i] * H[j]; } } }); return { A0, A1, A2, B, L }; }
// grid lines from 0 to L that pass through the given stations
function wlAxis(L, h, at) { const s = [0].concat(at.filter(v => v > 0.02 && v < L - 0.02).sort((a, b) => a - b), [L]), o = [0]; for (let i = 1; i < s.length; i++) { const n = Math.max(i === 1 && s.length === 2 ? 4 : 2, Math.ceil((s[i] - s[i - 1]) / h - 1e-9)); for (let k = 1; k <= n; k++) o.push(s[i - 1] + (s[i] - s[i - 1]) * k / n); } return o; }
const WL_FACES = [['front', 'x', 'y', 'z', 1], ['back', 'x', 'y', 'z', 0], ['left', 'z', 'y', 'x', 0], ['right', 'z', 'y', 'x', 1], ['top', 'x', 'z', 'y', 1], ['bottom', 'x', 'z', 'y', 0]];
/* J: {W, H, D, t, E, rho, nu, h, discs:[{x, y, r, m}] stiff drivers on the front, lines:[{face, axis:'x'|'y'|'z', at, from, to, EI, m}] ribs, nodes: how many rib crossings, bars:[{plane:'A' across | 'B' front to back, a, b: {face,u,v} or {node}, from:[along,up], to, w, t}]} */
function wlBuild(J) { const ax = { x: wlAxis(J.W, J.h, J.sx || []), y: wlAxis(J.H, J.h, J.sy || []), z: wlAxis(J.D, J.h, J.sz || []) }, S = {}, F = {}; let n = 0; const num = k => k in S ? S[k] : (S[k] = n++);
  // the edges: the two walls that meet share the turn of the joint, one opening as the other closes
  WL_FACES.filter(q => !J.plate || q[0] === 'front').forEach(([name, u, v, w, end]) => { const U = ax[u], V = ax[v], nu = U.length, nv = V.length, dof = new Int32Array(nu * nv * 4).fill(-1), sg = new Float64Array(nu * nv * 4).fill(1);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const eu = i === 0 ? 0 : i === nu - 1 ? 1 : -1, ev = j === 0 ? 0 : j === nv - 1 ? 1 : -1, q = 4 * (i + nu * j); if (eu < 0 && ev < 0) { for (let k = 0; k < 4; k++) dof[q + k] = num(name + i + ',' + j + ',' + k); continue; } if (eu >= 0 && ev >= 0) { if (J.plate === 'free') dof[q + 3] = num(name + i + ',' + j + 'c'); continue; } if (J.plate) { const cl = J.plate === 'clamped'; if (!cl) { dof[q + (eu >= 0 ? 1 : 2)] = num(name + i + ',' + j + 's'); dof[q + 3] = num(name + i + ',' + j + 't'); } continue; }
      const me = eu >= 0 ? u : v, my = eu >= 0 ? eu : ev, along = eu >= 0 ? v : u, pos = eu >= 0 ? j : i, first = w < me, key = along + pos + (first ? w + end + me + my : me + my + w + end), s = (my ? -1 : 1) * (first ? 1 : -1); dof[q + (eu >= 0 ? 1 : 2)] = num(key + 's'); dof[q + 3] = num(key + 't'); sg[q + (eu >= 0 ? 1 : 2)] = s; sg[q + 3] = s; }
    F[name] = { name, u, v, U, V, nu, nv, dof, sg }; });
  const n0 = n; n += 3 * (J.nodes || 0); const rows = Array.from({ length: n }, () => new Map()), mass = Array.from({ length: n }, () => new Map()), add = (T, a, b, v) => { if (a >= b) T[a].set(b, (T[a].get(b) || 0) + v); }, D0 = J.E * J.t ** 3 / 12 / (1 - J.nu ** 2), load = {}, one = {};
  const memo = {}, her = h => memo[h] || (memo[h] = wlHermite(h)), faces = J.plate ? ['front'] : Object.keys(F);
  faces.forEach(name => { const f = F[name], cell = []; for (let j = 0; j < f.nv - 1; j++) for (let i = 0; i < f.nu - 1; i++) { const X = her(f.U[i + 1] - f.U[i]), Y = her(f.V[j + 1] - f.V[j]), cx = (f.U[i] + f.U[i + 1]) / 2, cy = (f.V[j] + f.V[j + 1]) / 2, d = name === 'front' ? (J.discs || []).find(o => Math.hypot(cx - o.x, cy - o.y) < o.r) : null, D = d ? D0 * 20 : D0, m = d ? d.m / d.area : J.rho * J.t, id = [], sn = [], nd = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]];
      // local order: (value or slope along u) by (value or slope along v)
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const c = nd[(a >> 1) + 2 * (b >> 1)], q = 4 * (c[0] + f.nu * c[1]) + (a & 1) + 2 * (b & 1); id.push(f.dof[q]); sn.push(f.sg[q]); }
      const lo = id.map((g, k) => X.L[k & 3] * Y.L[k >> 2] * sn[k]); cell.push({ i, j, id, lo, cx, cy, d, a: (f.U[i + 1] - f.U[i]) * (f.V[j + 1] - f.V[j]) });
      for (let p = 0; p < 16; p++) if (id[p] >= 0) for (let q = 0; q < 16; q++) if (id[q] >= 0) { const a = p & 3, b = p >> 2, c = q & 3, e = q >> 2, s = sn[p] * sn[q]; add(rows, id[p], id[q], s * D * (X.A2[a][c] * Y.A0[b][e] + X.A0[a][c] * Y.A2[b][e] + J.nu * (X.B[a][c] * Y.B[e][b] + X.B[c][a] * Y.B[b][e]) + 2 * (1 - J.nu) * X.A1[a][c] * Y.A1[b][e])); add(mass, id[p], id[q], s * m * X.A0[a][c] * Y.A0[b][e]); } } f.cell = cell; });
  const near = (L, v) => { let b = 0; L.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(L[b] - v)) b = i; }); return b; };
  // a rib along a wall: a beam bending with it
  (J.lines || []).forEach(r => { const f = F[r.face], run = f.u === r.axis ? 0 : 1, C = run ? f.V : f.U, k = near(run ? f.U : f.V, r.at); for (let i = 0; i < C.length - 1; i++) { const mid = (C[i] + C[i + 1]) / 2; if (mid < r.from || mid > r.to) continue; const X = her(C[i + 1] - C[i]), id = [], sn = []; for (let a = 0; a < 4; a++) { const c = i + (a >> 1), q = 4 * (run ? k + f.nu * c : c + f.nu * k) + (a & 1) * (run ? 2 : 1); id.push(f.dof[q]); sn.push(f.sg[q]); } for (let a = 0; a < 4; a++) if (id[a] >= 0) for (let b = 0; b < 4; b++) if (id[b] >= 0) { add(rows, id[a], id[b], sn[a] * sn[b] * r.EI * X.A2[a][b]); add(mass, id[a], id[b], sn[a] * sn[b] * r.m * X.A0[a][b]); } } });
  // the brace boards: every rib a beam that stretches and bends in the board's own plane, joined stiffly where ribs cross and glued where they meet a wall
  (J.bars || []).forEach(r => { const end = o => { if (o.node !== undefined) { const k = n0 + 3 * o.node; return [[k, 1], [k + 1, 1], [k + 2, 1]]; } const f = F[o.face], q = 4 * (near(f.U, o.u) + f.nu * near(f.V, o.v)), side = o.face === 'left' || o.face === 'bottom' || o.face === 'back' ? -1 : 1, up = o.face === 'top' || o.face === 'bottom', s = q + (up && r.plane === 'A' ? 1 : 2), w = [f.dof[q], side], z = [-1, 0], t = [f.dof[s], f.sg[s] * side * (up ? 1 : -1)]; return up ? [z, w, t] : [w, z, t]; };
    const dx = r.to[0] - r.from[0], dy = r.to[1] - r.from[1], L = Math.hypot(dx, dy), c = dx / L, q = dy / L, A = r.w * r.t, I = r.t * r.w ** 3 / 12, ph = 12 * J.E * I / (J.E / 2.5 * A * 5 / 6 * L * L), a = J.E * A / L, b = J.E * I / (L ** 3 * (1 + ph)), k = [[a, 0, 0, -a, 0, 0], [0, 12 * b, 6 * b * L, 0, -12 * b, 6 * b * L], [0, 6 * b * L, (4 + ph) * b * L * L, 0, -6 * b * L, (2 - ph) * b * L * L], [-a, 0, 0, a, 0, 0], [0, -12 * b, -6 * b * L, 0, 12 * b, -6 * b * L], [0, 6 * b * L, (2 - ph) * b * L * L, 0, -6 * b * L, (4 + ph) * b * L * L]], T = [[c, q, 0], [-q, c, 0], [0, 0, 1]], G = end(r.a).concat(end(r.b)), tr = (i, j) => (i / 3 | 0) === (j / 3 | 0) ? T[i % 3][j % 3] : 0;
    for (let i = 0; i < 6; i++) if (G[i][0] >= 0) for (let j = 0; j < 6; j++) if (G[j][0] >= 0) { let v = 0; for (let x = 0; x < 6; x++) { const y = tr(x, i); if (y) for (let z = 0; z < 6; z++) v += y * k[x][z] * tr(z, j); } add(rows, G[i][0], G[j][0], G[i][1] * G[j][1] * v); if (i === j && i % 3 < 2) add(mass, G[i][0], G[i][0], G[i][1] ** 2 * J.rho * A * L / 2); } });
  return { n, rows, mass, F, faces, ax }; }
// order the unknowns so the matrix stays narrow (Cuthill and McKee, reversed)
function wlOrder(n, rows) { const nb = Array.from({ length: n }, () => []); rows.forEach((r, i) => r.forEach((v, j) => { if (i !== j) { nb[i].push(j); nb[j].push(i); } })); const seen = new Uint8Array(n), out = [], far = s => { let q = [s], d = new Uint8Array(n); d[s] = 1; let last = s; for (let k = 0; k < q.length; k++) { last = q[k]; for (const j of nb[last]) if (!d[j]) { d[j] = 1; q.push(j); } } return last; };
  for (let s = 0; s < n; s++) { if (seen[s]) continue; const st = far(far(s)); seen[st] = 1; let k = out.length; out.push(st); for (; k < out.length; k++) nb[out[k]].filter(j => !seen[j]).sort((a, b) => nb[a].length - nb[b].length).forEach(j => { if (!seen[j]) { seen[j] = 1; out.push(j); } }); } out.reverse(); const p = new Int32Array(n); out.forEach((o, i) => { p[o] = i; }); return p; }
// the lowest modes: Lanczos on K⁻¹M, every vector kept square to the ones before
function wlModes(B, fmax, prog) { const n = B.n, p = wlOrder(n, B.rows), first = new Int32Array(n), R = Array(n); B.rows.forEach((r, i) => r.forEach((v, j) => { const a = Math.max(p[i], p[j]), b = Math.min(p[i], p[j]); (R[a] = R[a] || []).push([b, v]); })); for (let i = 0; i < n; i++) first[i] = Math.min(i, ...(R[i] || []).map(v => v[0]));
  const L = Array(n), d = new Float64Array(n); for (let i = 0; i < n; i++) { const f = first[i], a = new Float64Array(i - f + 1); (R[i] || []).forEach(([j, v]) => { a[j - f] += v; }); for (let j = f; j < i; j++) { const g = first[j], Lj = L[j], k0 = Math.max(f, g); let s = a[j - f]; for (let k = k0; k < j; k++) s -= a[k - f] * Lj[k - g]; a[j - f] = s; } let s = a[i - f]; for (let j = f; j < i; j++) { const y = a[j - f], l = y / d[j]; s -= y * l; a[j - f] = l; } if (!(s > 0)) throw new Error('the walls did not settle'); d[i] = s; L[i] = a; }
  const Mr = Array.from({ length: n }, () => []); B.mass.forEach((r, i) => r.forEach((v, j) => { Mr[p[i]].push([p[j], v]); if (i !== j) Mr[p[j]].push([p[i], v]); })); const Mx = x => { const y = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (const [j, v] of Mr[i]) s += v * x[j]; y[i] = s; } return y; };
  const solve = b => { const x = Float64Array.from(b); for (let i = 0; i < n; i++) { const f = first[i], a = L[i]; let s = x[i]; for (let k = f; k < i; k++) s -= a[k - f] * x[k]; x[i] = s; } for (let i = 0; i < n; i++) x[i] /= d[i]; for (let i = n - 1; i >= 0; i--) { const f = first[i], a = L[i], v = x[i]; for (let k = f; k < i; k++) x[k] -= a[k - f] * v; } return x; }, dot = (a, b) => { let s = 0; for (let i = 0; i < n; i++) s += a[i] * b[i]; return s; };
  const V = [], MV = [], al = [], be = []; let v = new Float64Array(n), sd = 7; for (let i = 0; i < n; i++) { sd = (sd * 16807) % 2147483647; v[i] = sd / 2147483647 - 0.5; } v = solve(Mx(v)); let mv = Mx(v), nr = Math.sqrt(dot(v, mv)); const w2 = (2 * Math.PI * fmax) ** 2, most = Math.min(n, 260); let out = null;
  for (let k = 0; k < most; k++) { V.push(v.map(x => x / nr)); MV.push(mv.map(x => x / nr)); if (k) be.push(nr); const w = solve(MV[k]); al.push(dot(w, MV[k])); for (let r = 0; r < 2; r++) for (let j = 0; j <= k; j++) { const c = dot(w, MV[j]); for (let i = 0; i < n; i++) w[i] -= c * V[j][i]; } v = w; mv = Mx(v); nr = Math.sqrt(Math.max(0, dot(v, mv))); if ((k + 1) % 20 === 0 || k === most - 1 || nr < 1e-14) { const [ev, Z] = wlTri(al, be), res = i => Math.abs(nr * Z[k][i]); const ix = ev.map((e, i) => i).filter(i => ev[i] > 0).sort((a, b) => ev[b] - ev[a]), want = ix.filter(i => 1 / ev[i] < w2); if (prog) prog(k / most); if (nr < 1e-14 || k === most - 1 || (want.length < ix.length && want.every(i => res(i) < 1e-7 * ev[i]))) { out = want.map(i => { const x = new Float64Array(n); for (let j = 0; j <= k; j++) { const c = Z[j][i]; for (let q = 0; q < n; q++) x[q] += c * V[j][q]; } const y = new Float64Array(n); for (let q = 0; q < n; q++) y[q] = x[p[q]]; return { f: 1 / Math.sqrt(ev[i]) / 2 / Math.PI, x: y }; }); break; } } }
  return out || []; }
// all eigenvalues and vectors of a small symmetric three-diagonal matrix (QL)
function wlTri(a, b) { const n = a.length, d = a.slice(), e = b.slice(0, n - 1).concat([0]), Z = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; }); for (let l = 0; l < n; l++) for (let it = 0; it < 80; it++) { let m = l; for (; m < n - 1; m++) if (Math.abs(e[m]) <= 1e-16 * (Math.abs(d[m]) + Math.abs(d[m + 1]))) break; if (m === l) break; let g = (d[l + 1] - d[l]) / (2 * e[l]), r = Math.hypot(g, 1); g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r)); let s = 1, c = 1, p = 0, i = m - 1; for (; i >= l; i--) { let f = s * e[i]; const q = c * e[i]; r = Math.hypot(f, g); e[i + 1] = r; if (r === 0) { d[i + 1] -= p; e[m] = 0; break; } s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * q; p = s * r; d[i + 1] = g + p; g = c * r - q; for (let k = 0; k < n; k++) { f = Z[k][i + 1]; Z[k][i + 1] = s * Z[k][i] + c * f; Z[k][i] = c * Z[k][i] - s * f; } } if (r === 0 && i >= l) continue; d[l] -= p; e[l] = g; e[m] = 0; } return [d, Z]; }
/* the sound: J adds eta, fs, c, air (rho), V (net m³), S (cone area), Mms, src:{x, y} on the front, Qair. Everything is per 1 m³/s² of the woofer's volume acceleration. */
/* Wall vibration, board by board: any flat board, with windows cut out of it, stiff drivers on it, stiff edges (wings) and brace lines.
   Same plate element as the whole-box solver (wlHermite, wlAxis, wlModes). Lengths in m, x along the board's width, y along its height.
   edges: { l, r, b, t } each 'free' | 'held' (hinged) | 'clamped'. */
function wpBuild(P) {
  const wins = P.wins || [], at = (k, lo) => [].concat(...wins.map(w => [w[k], w[k] + w[lo]]));
  const axis = (L, fixed) => { const s = [0].concat([...new Set(fixed.filter(v => v > 0.004 && v < L - 0.004).map(v => +v.toFixed(5)))].sort((a, b) => a - b), [L]), o = [0]; for (let i = 1; i < s.length; i++) { const n = Math.max(s.length === 2 ? 6 : 1, Math.ceil((s[i] - s[i - 1]) / P.h - 1e-9)); for (let k = 1; k <= n; k++) o.push(s[i - 1] + (s[i] - s[i - 1]) * k / n); } return o; };
  const LN = P.lines || [], X = axis(P.W, at('x', 'w').concat(P.holdX || [], ...LN.map(L => [L.a[0], L.b[0]]))), Y = axis(P.H, at('y', 'h').concat(P.holdY || [], ...LN.map(L => [L.a[1], L.b[1]]))), nu = X.length, nv = Y.length;
  const inWin = (x, y) => wins.some(w => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
  const used = new Uint8Array(nu * nv), live = [];
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) if (!inWin((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2)) { live.push([i, j]); used[i + nu * j] = used[i + 1 + nu * j] = used[i + nu * (j + 1)] = used[i + 1 + nu * (j + 1)] = 1; }
  // local freedoms at a grid point: 0 movement, 1 slope along x, 2 slope along y, 3 twist
  const fix = new Uint8Array(nu * nv * 4), E = P.edges || {};
  const hold = (i, j, along, how) => { const q = 4 * (i + nu * j); if (how !== 'held' && how !== 'clamped') return; fix[q] = 1; fix[q + (along === 'y' ? 2 : 1)] = 1; if (how === 'clamped') { fix[q + (along === 'y' ? 1 : 2)] = 1; fix[q + 3] = 1; } };
  for (let j = 0; j < nv; j++) { hold(0, j, 'y', E.l); hold(nu - 1, j, 'y', E.r); (P.holdX || []).forEach(v => X.forEach((x, i) => { if (Math.abs(x - v) < 1e-4) hold(i, j, 'y', 'held'); })); }
  for (let i = 0; i < nu; i++) { hold(i, 0, 'x', E.b); hold(i, nv - 1, 'x', E.t); (P.holdY || []).forEach(v => Y.forEach((y, j) => { if (Math.abs(y - v) < 1e-4) hold(i, j, 'x', 'held'); })); }
  // Duet list l step 1: lines where another board is glued on, part lines and sloped ones too: { a:[x, y], b:[x, y], how:'held' | 'clamped' }.
  // A straight line holds the grid line through it. A sloped one is held where it really runs, by very stiff springs along it (added below, after the board itself).
  const near = (Z, v) => { let k = 0; Z.forEach((z, i) => { if (Math.abs(z - v) < Math.abs(Z[k] - v)) k = i; }); return k; };
  LN.forEach(L => { const [x0, y0] = L.a, [x1, y1] = L.b, how = L.how === 'clamped' ? 'clamped' : 'held', dx = x1 - x0, dy = y1 - y0, inX = x => x >= Math.min(x0, x1) - 1e-4 && x <= Math.max(x0, x1) + 1e-4, inY = y => y >= Math.min(y0, y1) - 1e-4 && y <= Math.max(y0, y1) + 1e-4;
    if (Math.abs(dx) < 1e-4) { const i = near(X, x0); Y.forEach((y, j) => { if (inY(y)) hold(i, j, 'y', how); }); }
    else if (Math.abs(dy) < 1e-4) { const j = near(Y, y0); X.forEach((x, i) => { if (inX(x)) hold(i, j, 'x', how); }); }
  });
  const dof = new Int32Array(nu * nv * 4).fill(-1); let n = 0;
  for (let k = 0; k < nu * nv; k++) if (used[k]) for (let c = 0; c < 4; c++) if (!fix[4 * k + c]) dof[4 * k + c] = n++;
  const rows = Array.from({ length: n }, () => new Map()), mass = Array.from({ length: n }, () => new Map()), add = (T, a, b, v) => { if (a >= b) T[a].set(b, (T[a].get(b) || 0) + v); };
  const D0 = P.E * P.t ** 3 / 12 / (1 - P.nu ** 2), memo = {}, her = h => memo[h] || (memo[h] = wlHermite(h)), discs = P.discs || [], cells = [];
  const onDisc = (i, j) => discs.find(o => Math.hypot((X[i] + X[i + 1]) / 2 - o.x, (Y[j] + Y[j + 1]) / 2 - o.y) < o.r);
  discs.forEach(o => { o.area = live.reduce((t, [i, j]) => t + (onDisc(i, j) === o ? (X[i + 1] - X[i]) * (Y[j + 1] - Y[j]) : 0), 0); });
  for (const [i, j] of live) { const Hx = her(X[i + 1] - X[i]), Hy = her(Y[j + 1] - Y[j]), d = onDisc(i, j), D = d ? D0 * 20 : D0, m = P.rho * P.t + (d ? d.m / d.area : 0), id = [], nd = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]];
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const c = nd[(a >> 1) + 2 * (b >> 1)]; id.push(dof[4 * (c[0] + nu * c[1]) + (a & 1) + 2 * (b & 1)]); }
    cells.push({ d, id, lo: id.map((g, k) => Hx.L[k & 3] * Hy.L[k >> 2]), a: (X[i + 1] - X[i]) * (Y[j + 1] - Y[j]) });
    for (let p = 0; p < 16; p++) if (id[p] >= 0) for (let q = 0; q < 16; q++) if (id[q] >= 0) { const a = p & 3, b = p >> 2, c = q & 3, e = q >> 2; add(rows, id[p], id[q], D * (Hx.A2[a][c] * Hy.A0[b][e] + Hx.A0[a][c] * Hy.A2[b][e] + P.nu * (Hx.B[a][c] * Hy.B[e][b] + Hx.B[c][a] * Hy.B[b][e]) + 2 * (1 - P.nu) * Hx.A1[a][c] * Hy.A1[b][e])); add(mass, id[p], id[q], m * Hx.A0[a][c] * Hy.A0[b][e]); } }
  // Duet list l step 1: a sloped line, held by springs at points along it, far stiffer than the board between grid lines (movement, and turning across it when clamped)
  { const hm = Math.min(...X.slice(1).map((x, i) => x - X[i]), ...Y.slice(1).map((y, j) => y - Y[j])), kw = 1e4 * D0 / hm ** 3, kr = 1e4 * D0 / hm, cell = new Map(); live.forEach(([i, j], k) => cell.set(i + nu * j, k));
    const her1 = (s, h) => [[1 - 3 * s * s + 2 * s ** 3, h * (s - 2 * s * s + s ** 3), 3 * s * s - 2 * s ** 3, h * (s ** 3 - s * s)], [(6 * s * s - 6 * s) / h, 1 - 4 * s + 3 * s * s, (6 * s - 6 * s * s) / h, 3 * s * s - 2 * s]], spot = (Z, v) => { let k = 0; while (k < Z.length - 2 && Z[k + 1] <= v) k++; return k; };
    LN.forEach(L => { const [x0, y0] = L.a, [x1, y1] = L.b, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); if (Math.abs(dx) < 1e-4 || Math.abs(dy) < 1e-4 || len < 1e-3) return; const nx = -dy / len, ny = dx / len, N = Math.ceil(len / hm * 3), ds = len / N;
      for (let k = 0; k <= N; k++) { const x = x0 + dx * k / N, y = y0 + dy * k / N, i = spot(X, x), j = spot(Y, y), c = cells[cell.get(i + nu * j)]; if (!c) continue; const w = (k === 0 || k === N ? 0.5 : 1) * ds, hx = X[i + 1] - X[i], hy = Y[j + 1] - Y[j], [Nx, Dx] = her1((x - X[i]) / hx, hx), [Ny, Dy] = her1((y - Y[j]) / hy, hy);
        const g = [], gn = []; for (let p = 0; p < 16; p++) { const a = p & 3, b = p >> 2; g.push(Nx[a] * Ny[b]); gn.push(nx * Dx[a] * Ny[b] + ny * Nx[a] * Dy[b]); }
        for (let p = 0; p < 16; p++) if (c.id[p] >= 0) for (let q = 0; q < 16; q++) if (c.id[q] >= 0) add(rows, c.id[p], c.id[q], w * (kw * g[p] * g[q] + (L.how === 'clamped' ? kr * gn[p] * gn[q] : 0))); } }); }
  // a stiff strip along an edge (a wing folded back): a beam bending with that edge
  Object.keys(P.beams || {}).forEach(side => { const b = P.beams[side], alongY = side === 'l' || side === 'r', C = alongY ? Y : X; for (let k = 0; k < C.length - 1; k++) { const H = her(C[k + 1] - C[k]), id = []; for (let a = 0; a < 4; a++) { const c = k + (a >> 1), node = alongY ? (side === 'l' ? 0 : nu - 1) + nu * c : c + nu * (side === 'b' ? 0 : nv - 1); id.push(used[node] ? dof[4 * node + (a & 1) * (alongY ? 2 : 1)] : -1); } for (let a = 0; a < 4; a++) if (id[a] >= 0) for (let c = 0; c < 4; c++) if (id[c] >= 0) { add(rows, id[a], id[c], b.EI * H.A2[a][c]); add(mass, id[a], id[c], b.m * H.A0[a][c]); } } });
  return { n, rows, mass, X, Y, dof, cells };
}
/* J: { boards: [{ W, H, t, E, rho, nu, edges, wins, discs, beams, holdX, holdY }], fmax }. For each board: its ringing tones below 1.8 fmax, and for each tone
   Fp = volume moved per unit of the shape (a push of 1 Pa all over), Fd = the same for 1 N shared over the drivers, and the shape itself on the grid. */
function panelJob(J, prog) {
  return { boards: J.boards.map((P0, bi) => { const P = Object.assign({}, P0, { discs: (P0.discs || []).map(o => Object.assign({}, o)) });
    // fine enough for the shortest bending wave, coarse enough to stay quick
    const bend = 2 * Math.PI / Math.sqrt(2 * Math.PI * J.fmax) * Math.pow(P.E * P.t * P.t / 12 / P.rho / (1 - P.nu * P.nu), 0.25);
    P.h = P.h || Math.max(Math.sqrt(P.W * P.H / 500), Math.min(bend / 4, 0.08));
    const B = wpBuild(P), M = B.n ? wlModes(B, 1.8 * J.fmax) : [], kick = P.discs.filter(o => o.kick !== false && o.area > 0);
    const modes = M.map(m => { let Fp = 0, Fd = 0; for (const c of B.cells) { let v = 0; for (let k = 0; k < 16; k++) if (c.id[k] >= 0) v += c.lo[k] * m.x[c.id[k]]; Fp += v; if (c.d && c.d.kick !== false) Fd += v / c.d.area / kick.length; }
      const w = new Float32Array(B.X.length * B.Y.length); for (let i = 0; i < w.length; i++) { const g = B.dof[4 * i]; w[i] = g < 0 ? 0 : m.x[g]; } return { f: m.f, Fp, Fd, w }; });
    if (prog) prog((bi + 1) / J.boards.length); return { modes, X: B.X, Y: B.Y, n: B.n }; }) };
}
/* one board at one frequency: how far each tone swings for a push all over (p, in Pa) and a shove on the drivers (F, in N); both [re, im] */
function wpSwing(R, f, eta, p, F) { const w = 2 * Math.PI * f; return R.modes.map(m => { const K = (2 * Math.PI * m.f) ** 2, x = K - w * w, y = eta * K, q = x * x + y * y, a = p[0] * m.Fp + F[0] * m.Fd, b = p[1] * m.Fp + F[1] * m.Fd; return [(a * x + b * y) / q, (b * x - a * y) / q]; }); }
function wallJob(J, prog) { const discs = (J.discs || []).map(o => Object.assign({}, o)), B0 = Object.assign({}, J, { discs }); discs.forEach(o => { o.area = Math.PI * o.r * o.r; }); { const X = wlAxis(J.W, J.h, J.sx || []), Y = wlAxis(J.H, J.h, J.sy || []); discs.forEach(o => { let a = 0; for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < X.length - 1; i++) if (Math.hypot((X[i] + X[i + 1]) / 2 - o.x, (Y[j] + Y[j + 1]) / 2 - o.y) < o.r) a += (X[i + 1] - X[i]) * (Y[j + 1] - Y[j]); o.area = a || o.area; }); }
  const B = wlBuild(B0), top = Math.max(...J.fs), M = wlModes(B, 1.8 * top, prog), c = J.c, k3 = { x: J.W, y: J.H, z: J.D }, cells = []; B.faces.forEach((name, q) => { const f = B.F[name], d = WL_FACES[q]; f.cell.forEach(e => { const p = { x: 0, y: 0, z: 0 }; p[d[1]] = e.cx; p[d[2]] = e.cy; p[d[3]] = d[4] ? k3[d[3]] : 0; cells.push({ q, p, a: e.a, d: e.d, m: M.map(m => { let s = 0; e.id.forEach((g, i) => { if (g >= 0) s += e.lo[i] * m.x[g]; }); return s; }) }); }); });
  // the air inside: every standing wave of the box up to twice the top frequency, the even squeeze first
  const air = []; const lim = 2 * top; for (let i = 0; i <= 2 * J.W * lim / c; i++) for (let j = 0; j <= 2 * J.H * lim / c; j++) for (let k = 0; k <= 2 * J.D * lim / c; k++) { const w = Math.PI * c * Math.hypot(i / J.W, j / J.H, k / J.D); if (w > 2 * Math.PI * lim) continue; const g = p => Math.cos(i * Math.PI * p.x / J.W) * Math.cos(j * Math.PI * p.y / J.H) * Math.cos(k * Math.PI * p.z / J.D), e = (i ? 2 : 1) * (j ? 2 : 1) * (k ? 2 : 1), s = J.src.reduce((t, o) => t + g({ x: o.x, y: o.y, z: J.D }), 0) / J.src.length; air.push({ w, s, e, m: M.map((_, m) => cells.reduce((t, o) => t + o.m[m] * g(o.p), 0)) }); }
  const kick = M.map((_, m) => cells.reduce((t, o) => t + (o.d && o.d.kick !== false ? o.m[m] / o.d.area : 0), 0) / Math.max(1, discs.filter(o => o.kick !== false).length)), dirs = []; for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + 0.5) / 26, r = Math.sqrt(1 - y * y), a = i * 2.399963; dirs.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  // v0.537 (Duet, list m) the solve at one frequency is wlForced, kept with the result so Panel flex can solve any frequency later
  const Y = { J: { eta: J.eta, Mms: J.Mms, S: J.S, Qair: J.Qair, air: J.air, V: J.V, W: J.W, H: J.H, D: J.D, c }, M: M.map(m => ({ f: m.f })), kick, air, cells, dirs }, out = J.fs.map(f => wlForced(Y, f));
  const shape = B.faces.map(name => { const f = B.F[name]; return { name, nu: f.nu, nv: f.nv, U: f.U, V: f.V, w: M.map(m => { const o = new Float32Array(f.nu * f.nv); for (let i = 0; i < o.length; i++) { const g = f.dof[4 * i]; o[i] = g < 0 ? 0 : m.x[g]; } return o; }) }; });
  return { n: B.n, modes: M.map((m, i) => ({ f: m.f, e: B.faces.map((_, q) => cells.reduce((t, o) => t + (o.q === q ? o.m[i] ** 2 / o.a : 0), 0)) })), rows: out, shape, vol: M.map((_, i) => cells.reduce((t, o) => t + o.m[i], 0)), press: air[0] ? air[0].m : [], sys: wlKeep(Y) }; }
/* v0.537 (Duet, list m) one frequency of the whole box, walls and air together: the same sums wallJob always did, from its modes */
function wlForced(Y, f) { const J = Y.J, M = Y.M, kick = Y.kick, air = Y.air, cells = Y.cells, dirs = Y.dirs, c = J.c; const w = 2 * Math.PI * f, k = w / c, n = M.length, Ar = new Float64Array(n * (n + 1)), Ai = new Float64Array(n * (n + 1)), nc = n + 1;
    // walls and air together: the air pushes the walls, and the walls moving squeeze the air
    for (let i = 0; i < n; i++) { const W = (2 * Math.PI * M[i].f) ** 2; Ar[i * nc + i] = W - w * w; Ai[i * nc + i] = J.eta * W; Ar[i * nc + n] = -J.Mms / J.S * kick[i]; }
    air.forEach(a => { const x = a.w * a.w - w * w, y = a.w ? w * a.w / J.Qair : 0, q = x * x + y * y, g = J.air * c * c / J.V * a.e, gr = g * x / q, gi = -g * y / q; for (let i = 0; i < n; i++) { const ci = a.m[i]; if (Math.abs(ci) < 1e-12) continue; const r = i * nc; for (let l = 0; l < n; l++) { const v = w * w * ci * a.m[l]; Ar[r + l] -= v * gr; Ai[r + l] -= v * gi; } Ar[r + n] -= ci * a.s * gr; Ai[r + n] -= ci * a.s * gi; } });
    for (let i = 0; i < n; i++) { let b = i, bv = -1; for (let r = i; r < n; r++) { const v = Math.abs(Ar[r * nc + i]) + Math.abs(Ai[r * nc + i]); if (v > bv) { bv = v; b = r; } } if (b !== i) for (let l = i; l < nc; l++) { let t = Ar[i * nc + l]; Ar[i * nc + l] = Ar[b * nc + l]; Ar[b * nc + l] = t; t = Ai[i * nc + l]; Ai[i * nc + l] = Ai[b * nc + l]; Ai[b * nc + l] = t; } const pr = Ar[i * nc + i], pi = Ai[i * nc + i], pq = pr * pr + pi * pi; for (let r = i + 1; r < n; r++) { const ur = Ar[r * nc + i], ui = Ai[r * nc + i]; if (!ur && !ui) continue; const mr = (ur * pr + ui * pi) / pq, mi = (ui * pr - ur * pi) / pq; for (let l = i; l < nc; l++) { const xr = Ar[i * nc + l], xi = Ai[i * nc + l]; Ar[r * nc + l] -= mr * xr - mi * xi; Ai[r * nc + l] -= mr * xi + mi * xr; } } }
    const A = Array(n); for (let i = n - 1; i >= 0; i--) { let r = Ar[i * nc + n], m = Ai[i * nc + n]; for (let l = i + 1; l < n; l++) { const xr = Ar[i * nc + l], xi = Ai[i * nc + l]; r -= xr * A[l][0] - xi * A[l][1]; m -= xr * A[l][1] + xi * A[l][0]; } const pr = Ar[i * nc + i], pi = Ai[i * nc + i], pq = pr * pr + pi * pi; A[i] = [(r * pr + m * pi) / pq, (m * pr - r * pi) / pq]; }
    // movement to sound: every piece of wall a small source, averaged over all directions, against the woofer's own (one source of 1 m³/s²)
    const S = cells.map(o => { let a = 0, b = 0; o.m.forEach((v, i) => { a += v * A[i][0]; b += v * A[i][1]; }); return [-w * w * a, -w * w * b]; }), by = new Float64Array(6); let tot = 0; dirs.forEach(d => { const R = new Float64Array(6), I = new Float64Array(6); cells.forEach((o, i) => { const h = k * (d[0] * (o.p.x - J.W / 2) + d[1] * (o.p.y - J.H / 2) + d[2] * (o.p.z - J.D / 2)), C = Math.cos(h), s = Math.sin(h); R[o.q] += S[i][0] * C - S[i][1] * s; I[o.q] += S[i][0] * s + S[i][1] * C; }); let a = 0, b = 0; for (let q = 0; q < 6; q++) { a += R[q]; b += I[q]; by[q] += R[q] ** 2 + I[q] ** 2; } tot += a * a + b * b; });
    return { f, all: 10 * Math.log10(Math.max(1e-30, tot / 26)), by: Array.from(by, v => 10 * Math.log10(Math.max(1e-30, v / 26))), A }; }
// what wlForced needs, in typed arrays so it travels from the worker and is kept small
function wlKeep(Y) { return { J: Y.J, M: Y.M, kick: Float64Array.from(Y.kick), dirs: Y.dirs, air: Y.air.map(a => ({ w: a.w, s: a.s, e: a.e, m: Float32Array.from(a.m) })), cells: Y.cells.map(o => ({ q: o.q, p: o.p, m: Float32Array.from(o.m) })) }; }

/* v0.453 room bass in 3D: the wave equation stepped in time on a finite-volume grid that follows the real walls.
   Lengths in m: x across, y from the front wall, z up. Level 1 = the free-field pressure of the same source at 1 m. */
// absorption for sound from every direction (what the tables list) to a wall's admittance, and back
function rmAlpha(b) { if (!(b > 0)) return 0; if (b < 0.002) return 8 * b; const z = 1 / b; return Math.min(1, 8 / z * (1 + 1 / (1 + z) - 2 / z * Math.log(1 + z))); }
function rmBeta(a) { const top = 0.64; if (a >= 0.95) return top; let lo = 0, hi = top; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (rmAlpha(m) < a) lo = m; else hi = m; } return (lo + hi) / 2; }
// height of the ceiling over a point of the floor, 0 outside the room
function rmTop(R, x, y) { if (R.shape === 'l') { const right = R.cutSide !== 'left', back = R.cutEnd !== 'front'; if ((right ? x > R.W - R.cutW : x < R.cutW) && (back ? y > R.L - R.cutL : y < R.cutL)) return 0; } return R.shape === 'slopeW' ? R.H + (R.H2 - R.H) * x / R.W : R.shape === 'slopeL' ? R.H + (R.H2 - R.H) * y / R.L : R.H; }
function rmGrid(R, h) { const top = R.shape === 'slopeW' || R.shape === 'slopeL' ? Math.max(R.H, R.H2) : R.H, n = [R.W, R.L, top].map(v => Math.max(3, Math.round(v / h))), d = [R.W / n[0], R.L / n[1], top / n[2]]; return { n, d }; }
// volumes, open faces and wall areas of every cell, cut cells included
function rmMesh(R, h, beta) { const { n, d } = rmGrid(R, h), [nx, ny, nz] = n, [dx, dy, dz] = d, N = nx * ny * nz, id = (i, j, k) => i + nx * (j + ny * k), q = 8, V = new Float64Array(N), GX = new Float64Array(N), GY = new Float64Array(N), GZ = new Float64Array(N), SB = new Float64Array(N); let vol = 0; const area = { floor: 0, ceil: 0, walls: 0 };
  const ov = (t, k) => Math.max(0, Math.min(1, t / dz - k)), e = 1e-7, line = (fx, k) => { let a = 0; for (let u = 0; u < q; u++) a += ov(fx((u + 0.5) / q), k); return a / q; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const T = []; for (let v = 0; v < q; v++) for (let u = 0; u < q; u++) T.push(rmTop(R, (i + (u + 0.5) / q) * dx, (j + (v + 0.5) / q) * dy)); const cap = z => T.reduce((a, t) => a + (t > z + (z > (nz - 0.5) * dz ? -e : e) ? 1 : 0), 0) / T.length;
    // a face is as open as the tighter of its two sides
    const face = (ax, s, k) => { const at = o => ax ? line(t => rmTop(R, (i + t) * dx, (j + s) * dy + o), k) : line(t => rmTop(R, (i + s) * dx + o, (j + t) * dy), k), edge = ax ? (j + s === 0 || j + s === ny) : (i + s === 0 || i + s === nx); return edge ? at(s ? -e : e) : Math.min(at(-e), at(e)); };
    for (let k = 0; k < nz; k++) { const c = id(i, j, k), v = T.reduce((a, t) => a + ov(t, k), 0) / T.length; if (!(v > 1e-6)) continue; V[c] = v * dx * dy * dz; vol += V[c]; const x0 = face(0, 0, k) * dy * dz, x1 = face(0, 1, k) * dy * dz, y0 = face(1, 0, k) * dx * dz, y1 = face(1, 1, k) * dx * dz, z0 = cap(k * dz) * dx * dy, z1 = cap((k + 1) * dz) * dx * dy;
      const add = (kind, a) => { if (a > 1e-9) { area[kind] += a; SB[c] += a * beta[kind]; } };
      if (i === 0) add('walls', x0); if (i === nx - 1) add('walls', x1); else GX[c] = x1 / dx; if (j === 0) add('walls', y0); if (j === ny - 1) add('walls', y1); else GY[c] = y1 / dy; if (k === 0) add('floor', z0); if (k === nz - 1) add('ceil', z1); else GZ[c] = z1 / dz;
      const wx = x1 - x0, wy = y1 - y0, wz = z1 - z0, w = Math.hypot(wx, wy, wz); if (w > 1e-9) add(Math.abs(wz) > 0.3 * w ? 'ceil' : 'walls', w); } }
  return { n, d, V, GX, GY, GZ, SB, vol, area, id }; }
// the eight cells round a point and their shares, closed cells left out
function rmPoint(M, p) { const g = [0, 1, 2].map(a => { const t = Math.max(0, Math.min(M.n[a] - 1, p[a] / M.d[a] - 0.5)), i = Math.min(M.n[a] - 2, Math.floor(t)); return [i, t - i]; }), o = []; let s = 0; for (let c = 0; c < 8; c++) { const b = [c & 1, c >> 1 & 1, c >> 2], w = b.reduce((a, v, k) => a * (v ? g[k][1] : 1 - g[k][1]), 1), q = M.id(g[0][0] + b[0], g[1][0] + b[1], g[2][0] + b[2]); if (w > 1e-9 && M.V[q] > 0) { o.push([q, w]); s += w; } } return o.map(v => [v[0], v[1] / s]); }
/* J: {room, h, c, beta:{floor, ceil, walls}, src:[x,y,z], z:[ear heights], pts:[[x,y,z]], fs, T, top}. Returns the complex level at every point and over the whole plan at each ear height. */
function roomJob(J, prog) { const R = J.room, c = J.c, M = rmMesh(R, J.h, J.beta), { n, d, V, GX, GY, GZ, SB } = M, [nx, ny, nz] = n, N = V.length, sx = 1, sy = nx, sz = nx * ny, dt = 0.99 / (c * Math.sqrt(1 / d[0] ** 2 + 1 / d[1] ** 2 + 1 / d[2] ** 2)), lim = 2 * (1 / d[0] ** 2 + 1 / d[1] ** 2 + 1 / d[2] ** 2);
  const live = []; for (let i = 0; i < N; i++) if (V[i] > 0) live.push(i); const K = live.length, ix = Int32Array.from(live), A = new Float32Array(K), G = new Float32Array(K);
  live.forEach((i, q) => { const s = GX[i] + GY[i] + GZ[i] + (i % nx ? GX[i - sx] : 0) + (i >= sy ? GY[i - sy] : 0) + (i >= sz ? GZ[i - sz] : 0), v = Math.max(V[i], s / lim), b = c * dt * SB[i] / (2 * v); A[q] = (1 - b) / (1 + b); G[q] = c * c * dt * dt / (v * (1 + b)); });
  const at = new Int32Array(N).fill(-1); live.forEach((i, q) => { at[i] = q; });
  const pad = sz, m = N + 2 * pad, gx = new Float32Array(m), gy = new Float32Array(m), gz = new Float32Array(m); gx.set(GX, pad); gy.set(GY, pad); gz.set(GZ, pad); let P = new Float64Array(m), O = new Float64Array(m);
  const S = rmPoint(M, J.src).map(([i, w]) => [i + pad, w * G[at[i]] * 4 * Math.PI]), f0 = 0.75 * J.top, t0 = 1.6 / f0, wave = t => { const a = (Math.PI * f0 * (t - t0)) ** 2; return (1 - 2 * a) * Math.exp(-a); };
  const zs = J.z || [], pl = []; zs.forEach(z => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pl.push([(i + 0.5) * d[0], (j + 0.5) * d[1], z]); }); const all = (J.pts || []).concat(pl), nr = all.length, ri = new Int32Array(nr * 8), rw = new Float64Array(nr * 8);
  all.forEach((p, r) => { if (rmTop(R, p[0], p[1]) <= p[2] && r >= (J.pts || []).length) { rw[r * 8] = 0; return; } rmPoint(M, p).forEach(([i, w], k) => { ri[r * 8 + k] = i + pad; rw[r * 8 + k] = w; }); });
  const every = Math.max(1, Math.floor(1 / (dt * 5.2 * J.top))), hh = (d[0] ** 2 + d[1] ** 2 + d[2] ** 2) / 3,
    // the grid carries short waves a touch slowly: read each frequency where the grid puts it
    fs = J.fs.map(f => f * (1 - 0.0111 * (2 * Math.PI * f / c) ** 2 * hh)), nf = fs.length, re = new Float64Array(nf * nr), im = new Float64Array(nf * nr), qr = new Float64Array(nf), qi = new Float64Array(nf), vr = new Float64Array(nr), steps = Math.ceil((t0 * 2 + J.T) / dt); let peak = 0, end = steps, quiet = 0;
  for (let s = 0; s < steps; s++) { const a = wave((s + 0) * dt);
    for (let q = 0; q < K; q++) { const i = ix[q] + pad, p = P[i]; O[i] = p + (p - O[i]) * A[q] + G[q] * (gx[i] * (P[i + 1] - p) + gx[i - 1] * (P[i - 1] - p) + gy[i] * (P[i + sy] - p) + gy[i - sy] * (P[i - sy] - p) + gz[i] * (P[i + sz] - p) + gz[i - sz] * (P[i - sz] - p)); }
    if (s * dt < 2.2 * t0) for (const [i, w] of S) O[i] += w * a; const t = P; P = O; O = t;
    if (s * dt < 2.2 * t0) for (let k = 0; k < nf; k++) { const w = 2 * Math.PI * fs[k] * s * dt; qr[k] += a * Math.cos(w) * dt; qi[k] -= a * Math.sin(w) * dt; }
    if (s % every === 0) { let e = 0; for (let r = 0; r < nr; r++) { let v = 0; for (let k = r * 8, z = k + 8; k < z; k++) v += rw[k] * P[ri[k]]; vr[r] = v; e += v * v; } peak = Math.max(peak, e); const tt = (s + 1) * dt; for (let k = 0; k < nf; k++) { const w = 2 * Math.PI * fs[k] * tt, cr = Math.cos(w) * dt * every, ci = -Math.sin(w) * dt * every, o = k * nr; for (let r = 0; r < nr; r++) { re[o + r] += vr[r] * cr; im[o + r] += vr[r] * ci; } }
      if (s * dt > 3 * t0 && e < 3e-6 * peak) { if (++quiet > 60) { end = s; break; } } else quiet = 0; if (prog && s % (every * 40) === 0) prog(s / steps); } }
  for (let k = 0; k < nf; k++) { const g = qr[k] ** 2 + qi[k] ** 2, o = k * nr; for (let r = 0; r < nr; r++) { const a = re[o + r], b = im[o + r]; re[o + r] = (a * qr[k] + b * qi[k]) / g; im[o + r] = (b * qr[k] - a * qi[k]) / g; } }
  return { nx, ny, d, cells: K, vol: M.vol, area: M.area, dt, steps: end, fs: J.fs, np: (J.pts || []).length, nz: zs.length, nr, re: Float32Array.from(re), im: Float32Array.from(im) }; }

/* WB-CORE-START  v0.425 full-range 3D boundary elements: any closed box in open air, 20 Hz to 20 kHz.
   e^{jwt}, G = e^{-jkr}/(4 pi r), normals point into the air. Burton-Miller (value + normal-derivative equations, coupling j/k), so the
   inside resonances of the box cannot upset it. Constant quad panels, matrix-free GMRES: the only heavy step is wbMul, which the graphics card or the processor can do.
   x to the right, y up from the middle of the front, z towards the listener; the front is z = 0. Metres. */
// cut a length into steps that start at s0 and grow to s1
function wbCuts(L, s0, s1) { const a = []; let s = s0, t = 0; while (t < L) { a.push(s); t += s; s = Math.min(s1, s * 1.18); } const k = L / t, o = [0]; let c = 0; a.forEach(v => { c += v * k; o.push(c); }); o[o.length - 1] = L; return o; }
function wbEven(a, b, s) { const n = Math.max(1, Math.ceil((b - a) / s - 1e-6)), o = []; for (let i = 0; i <= n; i++) o.push(a + (b - a) * i / n); return o; }
// box: { W, H, D, R } with R = roundover of the front edges. sym: half the box (x >= 0), the other half is its mirror image
// v0.515 the front of the box with horns or waveguides let into it. b.horns: [{ x, y, W, H, L, rings: [{ z, R: [[x, y]...] }], w, h }] in metres, rings from the driver to the mouth, each with its points running once round from the right-hand side, their number a multiple of 8
// The flat front is cut along the edges of a square cell round every mouth; the cell is filled from the mouth's edge out to its border
function wbFront(b, s, sym, w, h, Q, info) { const mix = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t], len = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]), cells = [];
  b.horns.forEach((q, i) => { const g = f => { let m = 1e9; b.horns.forEach((o, j) => { if (j === i) return; const dx = Math.abs(o.x - q.x) - (o.W + q.W) / 2, dy = Math.abs(o.y - q.y) - (o.H + q.H) / 2, d = f ? dy : dx; if ((f ? dx : dy) < 0.02 && d >= 0) m = Math.min(m, d / 2.2); }); return m; }, pad = Math.max(0.004, Math.min(1.2 * s, 0.03)); const px = Math.min(pad, g(0)), py = Math.min(pad, g(1)); cells.push({ q, x0: Math.max(-w, q.x - q.W / 2 - px), x1: Math.min(w, q.x + q.W / 2 + px), y0: Math.max(-h, q.y - q.H / 2 - py), y1: Math.min(h, q.y + q.H / 2 + py) }); });
  // the flat rest: a grid along all the edges, cells left out, neighbours in a row joined
  const cut = v => v.sort((a, c) => a - c).filter((x, i, A) => !i || x - A[i - 1] > 1e-6), X = cut([sym ? 0 : -w, w].concat(cells.flatMap(c => [c.x0, c.x1]).filter(x => !sym || x > 0))), Y = cut([-h, h].concat(cells.flatMap(c => [c.y0, c.y1])));
  for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < X.length - 1; i++) { const mx = (X[i] + X[i + 1]) / 2, my = (Y[j] + Y[j + 1]) / 2; if (cells.some(c => mx > c.x0 && mx < c.x1 && my > c.y0 && my < c.y1)) continue; const U = wbEven(X[i], X[i + 1], s), V = wbEven(Y[j], Y[j + 1], s); for (let u = 0; u < U.length - 1; u++) for (let v = 0; v < V.length - 1; v++) { Q.push([[U[u], V[v], 0], [U[u + 1], V[v], 0], [U[u + 1], V[v + 1], 0], [U[u], V[v + 1], 0]]); info.push(-1); } }
  cells.forEach((c, k) => { const q = c.q, n0 = q.rings[0].R.length, half = sym, pick = R => { const P = R.concat([R[0]]); if (!half) return P; const a = n0 * 3 / 4, o = []; for (let i = 0; i <= n0 / 2; i++) { const p = R[(a + i) % n0]; o.push(i === 0 || i === n0 / 2 ? [q.x * 0, p[1]] : p); } return o; };
    const abs = r => pick(r.R).map(p => [p[0] + (half ? 0 : q.x), p[1] + q.y, r.z]), rows = q.rings.map(abs), m = rows[0].length;
    // on the border of the cell, straight out from the mouth, the corners kept
    const out = (() => { const R = q.rings[q.rings.length - 1].R, B = R.map(p => { const e = Math.max(1e-9, Math.max(Math.abs(p[0]) / (q.W / 2), Math.abs(p[1]) / (q.H / 2))), u = p[0] / e / (q.W / 2), v = p[1] / e / (q.H / 2); return [u >= 0 ? u * (c.x1 - q.x) : u * (q.x - c.x0), v >= 0 ? v * (c.y1 - q.y) : v * (q.y - c.y0)]; }); [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => { const C = [sx > 0 ? c.x1 - q.x : c.x0 - q.x, sy > 0 ? c.y1 - q.y : c.y0 - q.y]; let b0 = 0, d = 1e9; B.forEach((p, i) => { const e = Math.hypot(p[0] - C[0], p[1] - C[1]); if (e < d) { d = e; b0 = i; } }); B[b0] = C; }); return abs({ z: 0, R: B }); })();
    // loft between rows: along the wall in steps no longer than the local size, round it as many as it needs
    const loft = (A, tag, size) => { const nr = A.length, ln = A.map(r => { const o = [0]; for (let i = 1; i < m; i++) o.push(o[i - 1] + len(r[i], r[i - 1])); return o; }), on = (r, t) => { const L = ln[r], T = t * L[m - 1]; if (!(L[m - 1] > 1e-9)) return A[r][0]; let i = 1; while (i < m - 1 && L[i] < T) i++; return mix(A[r][i - 1], A[r][i], (T - L[i - 1]) / Math.max(1e-12, L[i] - L[i - 1])); };
      const st = [0]; for (let r = 1; r < nr; r++) { let d = 0; for (let i = 0; i < m; i++) d = Math.max(d, len(A[r][i], A[r - 1][i])); st.push(st[r - 1] + d); } const T = st[nr - 1], find = t => { let r = 1; while (r < nr - 1 && st[r] < t) r++; return [r, Math.max(0, Math.min(1, (t - st[r - 1]) / Math.max(1e-12, st[r] - st[r - 1])))]; };
      const cuts = [0]; let t = 0; while (t < T - 1e-9) { t += Math.min(s, size(t / T)); cuts.push(t); } const kk = T / t; for (let i = 0; i < cuts.length - 1; i++) { const [a, fa] = find(cuts[i] * kk), [d, fd] = find(Math.min(T, cuts[i + 1] * kk)), wide = (r, f) => ln[r - 1][m - 1] * (1 - f) + ln[r][m - 1] * f, z = Math.min(s, size((cuts[i] + cuts[i + 1]) / 2 / t)), n = Math.max(half ? 6 : 12, Math.ceil(Math.max(wide(a, fa), wide(d, fd)) / z)), at = (r, f, u) => mix(on(r - 1, u), on(r, u), f);
        for (let j = 0; j < n; j++) { Q.push([at(a, fa, j / n), at(a, fa, (j + 1) / n), at(d, fd, (j + 1) / n), at(d, fd, j / n)]); info.push([k, tag]); } } };
    const thr = Math.min(q.w, q.h), z0 = thr / 6, ym = rows[0]; const mid = ym.map(() => [half ? 0 : q.x, q.y, q.rings[0].z]);
    loft([mid, rows[0]], 't', () => z0); loft(rows, 'h', u => z0 + (0.35 * Math.min(q.W, q.H) / 2 + 0.002) * u); loft([rows[rows.length - 1], out], 'f', () => Math.min(s, 1.5 * Math.max(0.004, c.x1 - q.x - q.W / 2))); }); }
function wbMesh(b, s, sym) {
  const Q = [], W = b.W / 2, H = b.H / 2, D = b.D, R = Math.min(b.R > 0.0015 ? b.R : 0, W * 0.95, H * 0.95, D * 0.95), w = W - R, h = H - R, g = 2 * s;
  const patch = (U, V, at) => { for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) Q.push([at(U[i], V[j]), at(U[i + 1], V[j]), at(U[i + 1], V[j + 1]), at(U[i], V[j + 1])]); };
  const T = wbEven(-1, 1, s / H), U = sym ? wbEven(0, 1, s / W) : wbEven(-1, 1, s / W), Z = wbCuts(D - R, s, g).map(v => -R - v), sides = sym ? [1] : [1, -1];   // T, U: places along the height and width, -1 to 1
  const shp = b.shp, tops = b.tops || [], cen = [], info = [], own = i => (b.horns || []).map((q, k) => [q, k]).filter(([q]) => (q.top == null ? -1 : q.top) === i);
  const face = (i, y, w, h, plain) => { const L = own(i); if (!L.length) return plain(); const q0 = Q.length, inf = []; info.length = q0; wbFront({ horns: L.map(([q]) => Object.assign({}, q, { y: q.y - y })) }, s, sym, w, h, Q, inf); for (let j = q0; j < Q.length; j++) { if (y) Q[j] = Q[j].map(p => [p[0], p[1] + y, p[2]]); const t = inf[j - q0]; info[j] = t === -1 || !t ? t : [L[t[0]][1], t[1]]; } };
  if (shp) return wbShaped(b, s, sym, patch, face, Q, info);
  face(-1, 0, w, h, () => patch(U, T, (u, t) => [u * w, t * h, 0]));                             // front
  patch(sym ? wbEven(0, 1, g / W) : wbEven(-1, 1, g / W), wbEven(-1, 1, g / H), (u, t) => [u * W, t * H, -D]);   // back
  sides.forEach(q => patch(Z, T, (z, t) => [q * W, t * H, z]));         // left and right
  // v0.525 a level face at height y, w wide each way and d deep, without the part that another box (ow, od) covers
  const level = (y, w, d, ow, od) => { const e = Math.min(w, ow), z = Math.min(d, od), put = (x0, x1, z0, z1) => { if (x1 - x0 > 1e-5 && z1 - z0 > 1e-5) patch(wbEven(x0, x1, s), wbEven(z0, z1, s), (x, v) => [x, y, -v]); }; put(sym ? 0 : -e, e, z, d); put(e, w, 0, d); if (!sym) put(-w, -e, 0, d); };
  if (!tops.length) [1, -1].forEach(q => patch(Z, U, (z, u) => [u * W, q * H, z]));       // top and bottom
  else { patch(Z, U, (z, u) => [u * W, -H, z]); level(H, W, D, tops[0].W / 2, tops[0].D); for (let i = Q.length; i--;) cen[i] = null;
    tops.forEach((t, i) => { const q0 = Q.length, a = t.W / 2, e = t.H / 2, TT = wbEven(-1, 1, s / e), below = i ? tops[i - 1] : { W: b.W, D }, above = tops[i + 1] || { W: 0, D: 0 };
      face(i, t.y, a, e, () => patch(sym ? wbEven(0, 1, s / a) : wbEven(-1, 1, s / a), TT, (u, v) => [u * a, t.y + v * e, 0])); patch(sym ? wbEven(0, 1, s / a) : wbEven(-1, 1, s / a), TT, (u, v) => [u * a, t.y + v * e, -t.D]);
      const ZZ = wbEven(0, t.D, s); sides.forEach(q => patch(ZZ, TT, (z, v) => [q * a, t.y + v * e, -z])); level(t.y - e, a, t.D, below.W / 2, below.D); level(t.y + e, a, t.D, above.W / 2, above.D); for (let j = q0; j < Q.length; j++) cen[j] = [t.y, t.D]; }); }
  if (R) { const A = wbEven(0, Math.PI / 2, Math.min(s / R, 0.53)), c = Math.cos, e = a => R * Math.sin(a);   // quarter rounds, mitred at the corners
    sides.forEach(q => patch(A, T, (a, t) => [q * (w + e(a)), t * (h + e(a)), R * c(a) - R]));
    [1, -1].forEach(q => patch(A, U, (a, u) => [u * (w + e(a)), q * (h + e(a)), R * c(a) - R])); }
  const m = wbPack(Q, sym ? [[1, 1], [-1, 1]] : [[1, 1]], s, (c, N, i) => { const t = info[i], o = cen[i]; if (!t) return o ? (Math.abs(N[2]) > 0.5 ? N[2] * (c[2] + o[1] / 2) : Math.abs(N[1]) > 0.5 ? N[1] * (c[1] - o[0]) : N[0] * c[0]) < 0 : N[0] * c[0] + N[1] * c[1] + N[2] * (c[2] + D / 2) < 0; if (t === -1 || t[1] !== 'h') return N[2] < 0; const q = b.horns[t[0]]; return N[0] * (q.x - c[0]) + N[1] * (q.y - c[1]) + N[2] * 1e-6 < 0; }); if (info.length) m.info = info; return m; }
// v0.535 a box that is not a plain block. shp.R: half its floor plan, from the edge of the front to the back [x, z]; shp.WT: the width at the top; shp.y, shp.d: from this height up the front stands back by d. W is the width of the front at the bottom
function wbShaped(b, s, sym, patch, face, Q, info) { const S = b.shp, w = b.W / 2, H = b.H / 2, D = b.D, g = 2 * s, sides = sym ? [1] : [1, -1], X = (W, st) => sym ? wbEven(0, 1, st / W) : wbEven(-1, 1, st / W), T = wbEven(-1, 1, s / H), want = [], put = (n, fn) => { const q = Q.length; fn(); for (let i = q; i < Q.length; i++) want[i] = n; };
  if (S.R) { const R = S.R, wb = R[R.length - 1][0]; face(-1, 0, w, H, () => patch(X(w, s), T, (u, t) => [u * w, t * H, 0])); patch(X(wb, g), wbEven(-1, 1, g / H), (u, t) => [u * wb, t * H, -D]);
    let at = 0; for (let i = 1; i < R.length; i++) { const p = R[i - 1], q = R[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), C = wbCuts(L, Math.min(g, s * Math.pow(1.18, at / s)), g).map(v => v / L), mid = Math.max(p[0], q[0]); at += L;
      sides.forEach(k => patch(C, T, (c, t) => [k * (p[0] + (q[0] - p[0]) * c), t * H, p[1] + (q[1] - p[1]) * c])); if (Math.abs(q[1] - p[1]) > 1e-9) [1, -1].forEach(k => patch(C, X(mid, s), (c, u) => [u * (p[0] + (q[0] - p[0]) * c), k * H, p[1] + (q[1] - p[1]) * c])); } }
  else if (S.WT) { const hw = t => w + (S.WT / 2 - w) * (t + 1) / 2, Z = wbCuts(D, s, g).map(v => -v), m = Math.max(w, S.WT / 2);
    patch(X(m, s), T, (u, t) => [u * hw(t), t * H, 0]); patch(X(m, g), wbEven(-1, 1, g / H), (u, t) => [u * hw(t), t * H, -D]); sides.forEach(k => patch(Z, T, (z, t) => [k * hw(t), t * H, z])); [1, -1].forEach(k => patch(Z, X(hw(k), s), (z, u) => [u * hw(k), k * H, z])); }
  else { const y = S.y, d = S.d, lo = wbEven(-H, y, s), hi = wbEven(y, H, s), Zd = wbEven(-d, 0, s), Z = wbCuts(D - d, s, g).map(v => -d - v), U = X(w, s);
    put([0, 0, 1], () => { patch(U, lo, (u, v) => [u * w, v, 0]); patch(U, hi, (u, v) => [u * w, v, -d]); }); put([0, 1, 0], () => { patch(Zd, U, (z, u) => [u * w, y, z]); patch(Z, U, (z, u) => [u * w, H, z]); });
    put([0, -1, 0], () => { patch(Zd, U, (z, u) => [u * w, -H, z]); patch(Z, U, (z, u) => [u * w, -H, z]); }); put([0, 0, -1], () => patch(X(w, g), wbEven(-1, 1, g / H), (u, t) => [u * w, t * H, -D])); sides.forEach(k => put([k, 0, 0], () => { patch(Zd, lo, (z, v) => [k * w, v, z]); patch(Z, lo.concat(hi.slice(1)), (z, v) => [k * w, v, z]); })); }
  const m = wbPack(Q, sym ? [[1, 1], [-1, 1]] : [[1, 1]], s, (c, N, i) => { const n = want[i], t = info[i]; if (n) return N[0] * n[0] + N[1] * n[1] + N[2] * n[2] < 0; if (!t) return N[0] * c[0] + N[1] * c[1] + N[2] * (c[2] + D / 2) < 0; if (t === -1 || t[1] !== 'h') return N[2] < 0; const q = b.horns[t[0]]; return N[0] * (q.x - c[0]) + N[1] * (q.y - c[1]) + N[2] * 1e-6 < 0; }); if (info.length) m.info = info; return m; }
// panels and their mirror images; turn(centre, normal, i) says if a normal has to be turned to point into the air
function wbPack(Q, im, s, turn) { const n = Q.length, M = im.length, m = { n, ns: M * n, im, s, Q, P: new Float64Array(M * n * 8) };   // per source panel: x y z area nx ny nz size
  Q.forEach((q, i) => { const c = [0, 1, 2].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4), d = (a, e) => [0, 1, 2].map(k => a[k] - e[k]), u = d(q[2], q[0]), v = d(q[3], q[1]);
    let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...N); N = N.map(t => t / l);
    if (turn(c, N, i)) N = N.map(t => -t);
    m.P.set([c[0], c[1], c[2], l / 2, N[0], N[1], N[2], Math.max(Math.hypot(...d(q[1], q[0])), Math.hypot(...d(q[3], q[0])), Math.hypot(...d(q[2], q[3])))], i * 8);
    for (let q = 1; q < M; q++) m.P.set([im[q][0] * c[0], im[q][1] * c[1], c[2], l / 2, im[q][0] * N[0], im[q][1] * N[1], N[2], m.P[i * 8 + 7]], (q * n + i) * 8); });
  return m; }
// v0.437 any solid: patches lofted through rows of points. { P: [row, row...], s: [largest panel at each row] or none, g: coarser by this factor, tag, in: a point behind the surface or flip } ; im = mirror images
let WB_G = 0.7;
function wbSolid(J, s) { const Q = [], tag = [], fl = [], L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  J.parts.forEach((p, pi) => { const R = p.P, nr = R.length, len = R.map(r => { let l = 0; const o = [0]; for (let i = 1; i < r.length; i++) { l += L(r[i], r[i - 1]); o.push(l); } return o; }), st = [0]; for (let i = 1; i < nr; i++) { let d = 0; const m = R[i].length; for (let k = 0; k < m; k++) d = Math.max(d, L(R[i][k], R[i - 1][k])); st.push(st[i - 1] + d); }
    const T = st[nr - 1], find = t => { let i = 1; while (i < nr - 1 && st[i] < t) i++; return [i - 1, i, Math.max(0, Math.min(1, (t - st[i - 1]) / Math.max(1e-12, st[i] - st[i - 1])))]; }, sz = t => { const [a, b, f] = find(t); return Math.min(s * (p.g || 1), p.s ? p.s[a] + (p.s[b] - p.s[a]) * f : 1e9); };
    const on = (r, u) => { const o = len[r], q = u * o[o.length - 1], P = R[r]; if (!(o[o.length - 1] > 0)) return P[0]; let i = 1; while (i < P.length - 1 && o[i] < q) i++; return mix(P[i - 1], P[i], Math.max(0, Math.min(1, (q - o[i - 1]) / Math.max(1e-12, o[i] - o[i - 1])))); };
    const at = (t, u) => { const [a, b, f] = find(t); return mix(on(a, u), on(b, u), f); }, wide = t => { const [a, b, f] = find(t); return len[a][len[a].length - 1] * (1 - f) + len[b][len[b].length - 1] * f; };
    const C = [0]; let t = 0; while (t < T - 1e-9) { t += sz(Math.min(T, t + sz(t) / 2)); C.push(t); } const k = T / t;
    for (let i = 0; i < C.length - 1; i++) { const a = C[i] * k, b = Math.min(T, C[i + 1] * k), w = Math.max(wide(a), wide(b)), n = Math.max(1, Math.ceil(w / sz((a + b) / 2) - 1e-6)); for (let j = 0; j < n; j++) { Q.push([at(a, j / n), at(a, (j + 1) / n), at(b, (j + 1) / n), at(b, j / n)]); tag.push(p.tag || ''); fl.push(!!p.flip); } } });
  // v0.451 finer panels at every opening: a small port on coarse panels lost part of the air that moves with it and tuned too high
  (J.src || []).forEach(o => (o.holes || []).forEach(([O]) => { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; O.poly.forEach(p => { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }); const hs = Math.max(Math.min(a1 - a0, b1 - b0) / 5, Math.max(a1 - a0, b1 - b0) / 24);
    for (let i = 0; i < Q.length; i++) for (;;) { const q = Q[i], c = [0, 1, 2].map(e => (q[0][e] + q[1][e] + q[2][e] + q[3][e]) / 4 - O.c[e]), w = Math.max(L(q[0], q[1]), L(q[3], q[2])), h = Math.max(L(q[0], q[3]), L(q[1], q[2])), g = Math.hypot(w, h) / 2, dt = e => c[0] * e[0] + c[1] * e[1] + c[2] * e[2], far = Math.max(0, Math.hypot(dt(O.n), Math.max(0, Math.abs(dt(O.u)) - (a1 - a0) / 2), Math.max(0, Math.abs(dt(O.v)) - (b1 - b0) / 2)) - g);
      if (Math.max(w, h) <= 1.15 * (hs + WB_G * far)) break; const wide = w >= h, m0 = mix(q[0], q[wide ? 1 : 3], 0.5), m1 = mix(q[wide ? 3 : 1], q[2], 0.5); Q[i] = wide ? [q[0], m0, m1, q[3]] : [q[0], q[1], m1, m0]; Q.push(wide ? [m0, q[1], q[2], m1] : [m0, m1, q[2], q[3]]); tag.push(tag[i]); fl.push(fl[i]); } }));   // and growing gently away from it, because big panels beside small ones cost accuracy
  const m = wbPack(Q, J.im, s, (c, N, i) => fl[i] !== !!J.inside); m.tag = tag; m.inside = !!J.inside;
  // normals point into the air whichever way round the rows were given: the volume they enclose must have the right sign, and the panels must close
  let V = 0, A = 0, z = 0, y = 0; const P = m.P; for (let i = 0; i < m.ns; i++) { const a = P[i * 8 + 3]; A += a; V += a * (P[i * 8] * P[i * 8 + 4] + P[i * 8 + 1] * P[i * 8 + 5] + P[i * 8 + 2] * P[i * 8 + 6]); y += a * P[i * 8 + 5]; z += a * P[i * 8 + 6]; }
  m.gap = Math.hypot(y, z) / A; if ((V < 0) !== m.inside) for (let i = 0; i < m.ns; i++) for (let k = 4; k < 7; k++) P[i * 8 + k] *= -1; return m; }
// v0.447 how much of the slope equation is mixed in (Burton and Miller), as a share of j/k. The plain equation alone fails only outside a body, near the frequencies at which its inside would ring; the slope equation is less exact with flat panels, and a full share lost up to 10 % of the air that moves with a cone.
// So, outside a body: none below the first such frequency, a tenth above it. Thin shells and boards keep the full share, which is what tells their two sides apart; inside an air space the resonances are real, so the plain equation is right there and only a hundredth is kept (v0.451)
let WB_S = 1;
function wbShape(P, ns, inside) { if (inside) return -1; let V = 0, A = 0; for (let i = 0; i < ns; i++) { const b = i * 8, a = P[b + 3]; A += a; V += a * (P[b] * P[b + 4] + P[b + 1] * P[b + 5] + P[b + 2] * P[b + 6]) / 3; } V = Math.abs(V); const r = 3 * V / A; return r / Math.cbrt(3 * V / (4 * Math.PI)) < 0.5 ? 0 : r; }
function wbShare(m, k) { if (m.full) return WB_S = 1; if (m.shp === undefined) m.shp = wbShape(m.P, m.ns, m.inside); return WB_S = m.inside ? 0.01 : m.shp <= 0 ? 1 : 0.1 * Math.max(0, Math.min(1, k * m.shp - 1)); }
// kernel for one pair: K = -dG/dny + (j/k) d2G/dnxdny (times the area later); out = [re, im]
function wbKer(k, rx, ry, rz, nx, ny, nz, mx, my, mz, o) {   // n: target normal, m: source normal, r = source - target
  const r2 = rx * rx + ry * ry + rz * rz, r = Math.sqrt(r2), i = 1 / r, cx = (rx * nx + ry * ny + rz * nz) * i, cy = (rx * mx + ry * my + rz * mz) * i, nn = nx * mx + ny * my + nz * mz, g = i / (4 * Math.PI), c = Math.cos(k * r) * g, s = -Math.sin(k * r) * g;
  // -G' cy = (1/r + jk) cy ; H = -(G'' cx cy + G' (nn - cx cy)/r) ; times j/k
  const p = cx * cy, q = (nn - p) * i, hr = -(2 * i * i - k * k) * p + i * q, hi = -2 * k * i * p + k * q;
  const ar = i * cy - hi * WB_S / k, ai = k * cy + hr * WB_S / k;
  o[0] = c * ar - s * ai; o[1] = c * ai + s * ar; }
// the right-hand side for a panel moving at unit speed: -S q + (j/k) K' q with q = -j w rho v, written per w rho: S j + (j/k)(-j) K' ... = j G + (1/k) dG/dnx
function wbSrc(k, rx, ry, rz, nx, ny, nz, o) { const r = Math.sqrt(rx * rx + ry * ry + rz * rz), i = 1 / r, cx = (rx * nx + ry * ny + rz * nz) * i, g = i / (4 * Math.PI), c = Math.cos(k * r) * g, s = -Math.sin(k * r) * g;
  // dG/dnx = (1/r + jk) cx G
  const ar = i * cx * WB_S / k, ai = 1 + cx * WB_S; o[0] = c * ar - s * ai; o[1] = c * ai + s * ar; }
// near pairs: neighbours get many points instead of one; kept as (row, column, extra) and added after the plain sum. Geometry is found once per mesh.
function wbNear(m) { const { n, ns, P, Q } = m, cell = Math.max(...Array.from({ length: n }, (_, i) => P[i * 8 + 7])) * 2.6, G = new Map(), kf = (a, b, c) => (a + 512) * 1048576 + (b + 512) * 1024 + (c + 512), at = v => Math.floor(v / cell);
  for (let j = 0; j < ns; j++) { const q = kf(at(P[j * 8]), at(P[j * 8 + 1]), at(P[j * 8 + 2])); if (!G.has(q)) G.set(q, []); G.get(q).push(j); }
  const I = [], J = [], F = [], start = new Uint32Array(n + 1);
  for (let i = 0; i < n; i++) { const a = at(P[i * 8]), b = at(P[i * 8 + 1]), c = at(P[i * 8 + 2]);
    for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) (G.get(kf(a + u, b + v, c + w)) || []).forEach(j => { if (j === i) return; const d = Math.hypot(P[j * 8] - P[i * 8], P[j * 8 + 1] - P[i * 8 + 1], P[j * 8 + 2] - P[i * 8 + 2]), t = d / P[j * 8 + 7]; if (t < 2.6) { I.push(i); J.push(j); F.push(t < 1.6 ? 6 : 3); } });
    start[i + 1] = I.length; }
  const sub = {}; [3, 6].forEach(N => { sub[N] = new Array(ns); });
  const pts = (j, N) => { if (sub[N][j]) return sub[N][j]; const q = Q[j % n], [fx, fy] = m.im[Math.floor(j / n)], o = new Float64Array(N * N * 4); let t = 0, A = 0;
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const U = (a + 0.5) / N, V = (b + 0.5) / N, e = [0, 1, 2].map(k => (q[0][k] * (1 - U) + q[1][k] * U) * (1 - V) + (q[3][k] * (1 - U) + q[2][k] * U) * V);
      const du = [0, 1, 2].map(k => (q[1][k] - q[0][k]) * (1 - V) + (q[2][k] - q[3][k]) * V), dv = [0, 1, 2].map(k => (q[3][k] - q[0][k]) * (1 - U) + (q[2][k] - q[1][k]) * U), w = Math.hypot(du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]);
      o.set([fx * e[0], fy * e[1], e[2], w], t * 4); t++; A += w; }
    for (let i = 0; i < t; i++) o[i * 4 + 3] *= P[j * 8 + 3] / A; return sub[N][j] = o; };
  m.near = { start, J: Uint32Array.from(J), F, pts, nz: J.length }; return m.near; }
// the panel's own term for the normal-derivative equation: exact static value of a flat rectangle, plus the disc of the same area for the part that depends on k
function wbSelf(m, k) { const S = wbShare(m, k), { n, P, Q } = m, o = new Float64Array(2 * n);
  for (let i = 0; i < n; i++) { const q = Q[i], A = P[i * 8 + 3], a = Math.sqrt(A / Math.PI), l = (u, v) => Math.hypot(q[u][0] - q[v][0], q[u][1] - q[v][1], q[u][2] - q[v][2]), d = Math.hypot((l(0, 1) + l(2, 3)) / 2, (l(1, 2) + l(3, 0)) / 2), st = m.still ? m.still[2 * i + 1] : -2 * d / (Math.PI * A);
    const hr = st + (1 - Math.cos(k * a)) / (2 * a), hi = Math.sin(k * a) / (2 * a) - k / 2; o[2 * i] = (m.still ? m.still[2 * i] : 0.5) - hi * S / k; o[2 * i + 1] = hr * S / k; }
  return o; }
// v0.437 a closed surface under even pressure in still air must not push itself: the sums over all the others then give the own term exactly. Without this the deep bass inside horns is lost
async function wbStill(m, E) { m.still = null; m.full = true; const n = m.n, k = (m.inside ? 0.004 : 0.05) / m.P.reduce((a, v, i) => i % 8 < 3 && Math.abs(v) > a ? Math.abs(v) : a, 0), x = new Float64Array(2 * n); for (let i = 0; i < n; i++) x[2 * i] = 1; const y = (await E.mul(k, [x]))[0], own = wbSelf(m, k), o = new Float64Array(2 * n); for (let i = 0; i < n; i++) { o[2 * i] = (m.inside ? 0 : 1) - (y[2 * i] - own[2 * i]); o[2 * i + 1] = -(y[2 * i + 1] - own[2 * i + 1]) * k; } m.still = o; m.full = false; if (E.stale) E.stale(); return m; }
// near-pair corrections and the panel's own term, for one frequency (32-bit, ready for the graphics card)
function wbLocal(m, k) { const { n, P } = m, N = m.near || wbNear(m), v = new Float32Array(2 * N.nz), o = [0, 0], self = wbSelf(m, k);
  for (let i = 0; i < n; i++) { const a = i * 8, x = P[a], y = P[a + 1], z = P[a + 2], nx = P[a + 4], ny = P[a + 5], nz = P[a + 6];
    for (let e = N.start[i]; e < N.start[i + 1]; e++) { const j = N.J[e], b = j * 8, mx = P[b + 4], my = P[b + 5], mz = P[b + 6], q = N.pts(j, N.F[e]); let sr = 0, si = 0;
      for (let t = 0; t < q.length; t += 4) { wbKer(k, q[t] - x, q[t + 1] - y, q[t + 2] - z, nx, ny, nz, mx, my, mz, o); sr += o[0] * q[t + 3]; si += o[1] * q[t + 3]; }
      wbKer(k, P[b] - x, P[b + 1] - y, P[b + 2] - z, nx, ny, nz, mx, my, mz, o); v[2 * e] = sr - o[0] * P[b + 3]; v[2 * e + 1] = si - o[1] * P[b + 3]; } }
  return { self, near: v }; }
// plain sum on the processor: y = sum over all panels but the own one. X: complex vectors (interleaved)
function wbFarSum(m, k, X) { wbShare(m, k); const { n, ns, P } = m, M = X.length, Y = X.map(() => new Float64Array(2 * n)), o = [0, 0], sr = new Float64Array(M), si = new Float64Array(M);
  for (let i = 0; i < n; i++) { const a = i * 8, x = P[a], y = P[a + 1], z = P[a + 2], nx = P[a + 4], ny = P[a + 5], nz = P[a + 6]; sr.fill(0); si.fill(0);
    for (let j = 0; j < ns; j++) { if (j === i) continue; const b = j * 8; wbKer(k, P[b] - x, P[b + 1] - y, P[b + 2] - z, nx, ny, nz, P[b + 4], P[b + 5], P[b + 6], o); const kr = o[0] * P[b + 3], ki = o[1] * P[b + 3], q = 2 * (j % n);
      for (let t = 0; t < M; t++) { const u = X[t][q], v = X[t][q + 1]; sr[t] += kr * u - ki * v; si[t] += kr * v + ki * u; } }
    for (let t = 0; t < M; t++) { Y[t][2 * i] = sr[t]; Y[t][2 * i + 1] = si[t]; } }
  return Y; }
function wbAddLocal(m, L, X, Y) { const N = m.near, n = m.n; X.forEach((x, t) => { const y = Y[t]; for (let i = 0; i < n; i++) { let r = L.self[2 * i] * x[2 * i] - L.self[2 * i + 1] * x[2 * i + 1], s = L.self[2 * i] * x[2 * i + 1] + L.self[2 * i + 1] * x[2 * i];
  for (let e = N.start[i]; e < N.start[i + 1]; e++) { const j = N.J[e] % n, a = L.near[2 * e], b = L.near[2 * e + 1], u = x[2 * j], v = x[2 * j + 1]; r += a * u - b * v; s += a * v + b * u; } y[2 * i] += r; y[2 * i + 1] += s; } }); return Y; }
// right-hand side for velocity patterns V (real, per panel), per unit w*rho
function wbRhs(m, k, V) { const S = wbShare(m, k), { n, ns, P } = m, N = m.near || wbNear(m), o = [0, 0]; return V.map(v => { const y = new Float64Array(2 * n), act = []; for (let j = 0; j < ns; j++) if (v[j % n]) act.push(j);
  for (let i = 0; i < n; i++) { const a = i * 8, x = P[a], yy = P[a + 1], z = P[a + 2], nx = P[a + 4], ny = P[a + 5], nz = P[a + 6]; let sr = 0, si = 0;
    for (const j of act) { const b = j * 8, u = v[j % n], A = P[b + 3];
      if (j === i) { const r = Math.sqrt(A / Math.PI); // j*S_self ; S_self = (1 - e^{-jkr}) / (2jk)
        const sR = Math.sin(k * r) / (2 * k), sI = (Math.cos(k * r) - 1) / (2 * k); sr += u * (-sI); si += u * sR; sr += u * 0.5 * S / k; continue; }
      const d = Math.hypot(P[b] - x, P[b + 1] - yy, P[b + 2] - z) / P[b + 7];
      if (d < 2.6) { const q = N.pts(j, d < 1.6 ? 6 : 3); for (let t = 0; t < q.length; t += 4) { wbSrc(k, q[t] - x, q[t + 1] - yy, q[t + 2] - z, nx, ny, nz, o); sr += u * o[0] * q[t + 3]; si += u * o[1] * q[t + 3]; } }
      else { wbSrc(k, P[b] - x, P[b + 1] - yy, P[b + 2] - z, nx, ny, nz, o); sr += u * o[0] * A; si += u * o[1] * A; } }
    y[2 * i] = sr; y[2 * i + 1] = si; }
  return y; }); }
// GMRES for several right-hand sides at once (each has its own space; the heavy product is shared)
async function wbGmres(mul, B, tol, maxIt) { const g = wbGm(B, tol, maxIt); let r = g.next(); while (!r.done) r = g.next(await mul(r.value)); return r.value; }
function* wbGm(B, tol, maxIt) { const dot = (a, b) => { let r = 0, s = 0; for (let i = 0; i < a.length; i += 2) { r += a[i] * b[i] + a[i + 1] * b[i + 1]; s += a[i] * b[i + 1] - a[i + 1] * b[i]; } return [r, s]; }, nrm = a => Math.sqrt(dot(a, a)[0]);
  const S = B.map(b => { const be = nrm(b); return { be, V: [b.map(x => x / (be || 1))], H: [], cs: [], sn: [], g: [[be, 0]], done: !(be > 0), res: 1 }; }); let it = 0;
  for (; it < maxIt && S.some(s => !s.done); it++) { const act = S.filter(s => !s.done), W = yield act.map(s => s.V[it]);
    act.forEach((s, q) => { const w = W[q], h = []; for (let i = 0; i <= it; i++) { const c = dot(s.V[i], w), v = s.V[i]; h.push(c); for (let j = 0; j < w.length; j += 2) { w[j] -= c[0] * v[j] - c[1] * v[j + 1]; w[j + 1] -= c[0] * v[j + 1] + c[1] * v[j]; } }
      const l = nrm(w); h.push([l, 0]);
      for (let i = 0; i < it; i++) { const a = h[i], b = h[i + 1], c = s.cs[i], n = s.sn[i]; h[i] = [c * a[0] + n[0] * b[0] - n[1] * b[1], c * a[1] + n[0] * b[1] + n[1] * b[0]]; h[i + 1] = [-(n[0] * a[0] + n[1] * a[1]) + c * b[0], -(n[0] * a[1] - n[1] * a[0]) + c * b[1]]; }
      const a = h[it], m = Math.hypot(a[0], a[1]), t = Math.hypot(m, l), c = m / t, n = m ? [a[0] / m * l / t, a[1] / m * l / t] : [1, 0]; s.cs.push(c); s.sn.push(n); h[it] = m ? [a[0] / m * t, a[1] / m * t] : [l, 0]; h.pop();
      const g = s.g[it]; s.g[it] = [c * g[0], c * g[1]]; s.g.push([-(n[0] * g[0] + n[1] * g[1]), -(n[0] * g[1] - n[1] * g[0])]); s.H.push(h); s.res = Math.hypot(...s.g[it + 1]) / s.be;
      if (s.res < tol || l < 1e-14) s.done = true; else s.V.push(w.map(x => x / l)); }); }
  return { it, res: Math.max(...S.map(s => s.be > 0 ? s.res : 0)), X: S.map(s => { const m = s.H.length, y = []; for (let i = m - 1; i >= 0; i--) { let r = s.g[i][0], q = s.g[i][1]; for (let j = i + 1; j < m; j++) { const h = s.H[j][i]; r -= h[0] * y[j][0] - h[1] * y[j][1]; q -= h[0] * y[j][1] + h[1] * y[j][0]; } const d = s.H[i][i], e = d[0] * d[0] + d[1] * d[1]; y[i] = [(r * d[0] + q * d[1]) / e, (q * d[0] - r * d[1]) / e]; }
    const x = new Float64Array(s.V[0].length); for (let i = 0; i < m; i++) { const v = s.V[i]; for (let j = 0; j < x.length; j += 2) { x[j] += y[i][0] * v[j] - y[i][1] * v[j + 1]; x[j + 1] += y[i][0] * v[j + 1] + y[i][1] * v[j]; } } return x; }) }; }
// far field times distance in direction d, per unit w*rho; origin = [x, y, z] the phase is taken from
function wbFar(m, k, p, v, d, o0) { const { n, ns, P } = m; let tr = 0, ti = 0; for (let j = 0; j < ns; j++) { const b = j * 8, i = j % n, ph = k * (d[0] * (P[b] - o0[0]) + d[1] * (P[b + 1] - o0[1]) + d[2] * (P[b + 2] - o0[2])), A = P[b + 3] / (4 * Math.PI), c = Math.cos(ph) * A, s = Math.sin(ph) * A, dn = k * (d[0] * P[b + 4] + d[1] * P[b + 5] + d[2] * P[b + 6]);
  const ur = -p[2 * i + 1] * dn, ui = p[2 * i] * dn + v[i]; tr += ur * c - ui * s; ti += ur * s + ui * c; } return [tr, ti]; }
// velocity pattern of a round piston on the front (or back: face = -1), total volume velocity 1; panels are shared by how much of them the disc covers
function wbDisc(m, x, y, r, face) { const v = new Float64Array(m.n), { P, Q, n } = m; let q = 0; for (let i = 0; i < n; i++) { if (P[i * 8 + 6] * (face || 1) < 0.999) continue; const a = Q[i], N = 8; let c = 0;
    if (Math.hypot(P[i * 8] - x, P[i * 8 + 1] - y) > r + P[i * 8 + 7]) continue;
    for (let s = 0; s < N; s++) for (let t = 0; t < N; t++) { const U = (s + 0.5) / N, V = (t + 0.5) / N, e = k => (a[0][k] * (1 - U) + a[1][k] * U) * (1 - V) + (a[3][k] * (1 - U) + a[2][k] * U) * V; if (Math.hypot(e(0) - x, e(1) - y) <= r) c++; }
    v[i] = c / N / N; q += v[i] * P[i * 8 + 3]; }
  if (!q) { let b = -1, d = 1e9; for (let i = 0; i < n; i++) if (P[i * 8 + 6] * (face || 1) > 0.999) { const e = Math.hypot(P[i * 8] - x, P[i * 8 + 1] - y); if (e < d) { d = e; b = i; } } v[b] = 1; q = P[b * 8 + 3]; }
  q *= m.im.length; return v.map(u => u / q); }
/* WB-CORE-END */

/* WB-RUN-START */
const WB_WGSL = `
struct U { n: u32, ns: u32, row0: u32, m: u32, k: f32, a: f32, b: f32, c: f32 };   // a: 1 when the only mirror is the floor (y)
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> P: array<vec4f>;
@group(0) @binding(2) var<storage, read> X: array<vec2f>;
@group(0) @binding(3) var<storage, read_write> Y: array<vec2f>;
@group(0) @binding(4) var<storage, read> S0: array<u32>;
@group(0) @binding(5) var<storage, read> JF: array<u32>;
@group(0) @binding(6) var<storage, read_write> V: array<vec2f>;
@group(0) @binding(7) var<storage, read> L: array<vec2f>;
@group(0) @binding(8) var<storage, read> C: array<vec4f>;
const PI = 3.14159265358979;
fn ker(r3: vec3f, n: vec3f, m: vec3f, k: f32) -> vec2f {   // u.b: the share of the slope equation
  let r = length(r3); let i = 1.0 / r; let d = r3 * i; let cx = dot(d, n); let cy = dot(d, m); let g = i / (4.0 * PI);
  let ph = 2.0 * PI * fract(k * r / (2.0 * PI)); let c = cos(ph) * g; let s = -sin(ph) * g;
  let p = cx * cy; let q = (dot(n, m) - p) * i; let hr = -(2.0 * i * i - k * k) * p + i * q; let hi = -2.0 * k * i * p + k * q;
  let ar = i * cy - hi * u.b / k; let ai = k * cy + hr * u.b / k; return vec2f(c * ar - s * ai, c * ai + s * ar); }
@compute @workgroup_size(64) fn far(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x + u.row0; if (i >= u.n) { return; }
  let a = P[2u * i]; let n = P[2u * i + 1u].xyz; var s: array<vec2f, 4>;
  for (var j = 0u; j < u.ns; j++) { if (j == i) { continue; }
    let b = P[2u * j]; let K = ker(b.xyz - a.xyz, n, P[2u * j + 1u].xyz, u.k) * b.w; let q = j % u.n;
    for (var t = 0u; t < u.m; t++) { let x = X[t * u.n + q]; s[t] += vec2f(K.x * x.x - K.y * x.y, K.x * x.y + K.y * x.x); } }
  for (var t = 0u; t < u.m; t++) { Y[t * u.n + i] = s[t]; } }
@compute @workgroup_size(64) fn local(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x + u.row0; if (i >= u.n) { return; }
  for (var t = 0u; t < u.m; t++) { let z = X[t * u.n + i]; let l = L[i]; var s = vec2f(l.x * z.x - l.y * z.y, l.x * z.y + l.y * z.x);
    for (var e = S0[i]; e < S0[i + 1u]; e++) { let j = JF[e] & 0x7fffffffu; let x = X[t * u.n + j % u.n]; let K = V[e]; s += vec2f(K.x * x.x - K.y * x.y, K.x * x.y + K.y * x.x); }
    Y[t * u.n + i] += s; } }
@compute @workgroup_size(16) fn near(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x + u.row0; if (i >= u.n) { return; } let a = P[2u * i].xyz; let n = P[2u * i + 1u].xyz;
  for (var e = S0[i]; e < S0[i + 1u]; e++) { let j = JF[e] & 0x7fffffffu; let N = select(3u, 6u, (JF[e] >> 31u) == 1u); let b = P[2u * j]; let m = P[2u * j + 1u].xyz;
    let im = j / u.n; let c = 4u * (j % u.n); let fl = u.a > 0.5; let fx = vec3f(select(1.0, -1.0, !fl && (im & 1u) == 1u), select(1.0, -1.0, (fl && im == 1u) || (im & 2u) == 2u), 1.0); let q0 = C[c].xyz * fx; let q1 = C[c + 1u].xyz * fx; let q2 = C[c + 2u].xyz * fx; let q3 = C[c + 3u].xyz * fx;
    var s = vec2f(0.0); var A = 0.0; let h = 1.0 / f32(N);
    for (var v = 0u; v < N; v++) { for (var w = 0u; w < N; w++) { let g = (f32(v) + 0.5) * h; let t = (f32(w) + 0.5) * h; let y = mix(mix(q0, q1, g), mix(q3, q2, g), t); let W = length(cross(mix(q1 - q0, q2 - q3, t), mix(q3 - q0, q2 - q1, g))); A += W; s += W * ker(y - a, n, m, u.k); } }
    V[e] = (s / A - ker(b.xyz - a, n, m, u.k)) * b.w; } }
`;
// the heavy product on the graphics card. Long sums are cut into short pieces, so the screen stays responsive
async function wbGpu(pref) {
  if (typeof navigator === 'undefined' || !navigator.gpu) return null; const ad = await navigator.gpu.requestAdapter(pref ? { powerPreference: pref } : {}); if (!ad) return null;
  const lim = ad.limits, dev = await ad.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8, maxStorageBufferBindingSize: Math.min(lim.maxStorageBufferBindingSize, 1 << 28), maxBufferSize: Math.min(lim.maxBufferSize, 1 << 28) } });
  const E = { kind: 'gpu', lost: '', err: '', rate: 2e7, dev }; dev.lost.then(i => { E.lost = i.reason === 'destroyed' ? '' : (i.message || 'the graphics card stopped answering'); }); dev.addEventListener('uncapturederror', e => { E.err = E.err || e.error.message; });
  const mod = dev.createShaderModule({ code: WB_WGSL }), ST = GPUShaderStage.COMPUTE, lay = (o) => dev.createBindGroupLayout({ entries: Object.entries(o).map(([b, t]) => ({ binding: +b, visibility: ST, buffer: { type: t } })) }), r = 'read-only-storage', w = 'storage';
  const LY = { far: lay({ 0: 'uniform', 1: r, 2: r, 3: w }), local: lay({ 0: 'uniform', 2: r, 3: w, 4: r, 5: r, 6: w, 7: r }), near: lay({ 0: 'uniform', 1: r, 4: r, 5: r, 6: w, 8: r }) }, PL = {};
  for (const n in LY) PL[n] = await dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [LY[n]] }), compute: { module: mod, entryPoint: n } });
  const B = GPUBufferUsage, buf = (size, usage) => dev.createBuffer({ size: Math.max(16, Math.ceil(size / 4) * 4), usage }), put = d => { const b = buf(d.byteLength, B.STORAGE | B.COPY_DST); dev.queue.writeBuffer(b, 0, d); return b; };
  let cur = null, own = [];
  E.load = m => { if (cur === m) return; own.forEach(b => b.destroy()); cur = m; const N = m.near || wbNear(m), n = m.n, C = new Float32Array(n * 16); m.Q.forEach((q, i) => q.forEach((c, j) => C.set(c, i * 16 + j * 4)));
    const b = E.b = { 0: buf(32, B.UNIFORM | B.COPY_DST), 1: put(Float32Array.from(m.P)), 2: buf(n * 32, B.STORAGE | B.COPY_DST), 3: buf(n * 32, B.STORAGE | B.COPY_SRC), 4: put(N.start), 5: put(N.J.map((j, e) => N.F[e] === 6 ? (j | 0x80000000) >>> 0 : j)), 6: buf(Math.max(1, N.nz) * 8, B.STORAGE), 7: buf(n * 8, B.STORAGE | B.COPY_DST), 8: put(C) };
    own = Object.values(b); E.rd = buf(n * 32, B.MAP_READ | B.COPY_DST); own.push(E.rd); E.k = -1;
    E.bg = {}; const use = { far: [0, 1, 2, 3], local: [0, 2, 3, 4, 5, 6, 7], near: [0, 1, 4, 5, 6, 8] }; for (const s in use) E.bg[s] = dev.createBindGroup({ layout: LY[s], entries: use[s].map(i => ({ binding: i, resource: { buffer: b[i] } })) }); };
  const go = (p, row0, rows, wg, M, k) => { const m = cur, u = new ArrayBuffer(32); new Uint32Array(u, 0, 4).set([m.n, m.ns, row0, M]); new Float32Array(u, 16, 3).set([k, m.im.length === 2 && m.im[1][1] < 0 ? 1 : 0, wbShare(m, k)]); dev.queue.writeBuffer(E.b[0], 0, u); const c = dev.createCommandEncoder(), s = c.beginComputePass(); s.setPipeline(PL[p]); s.setBindGroup(0, E.bg[p]); s.dispatchWorkgroups(Math.ceil(rows / wg)); s.end(); dev.queue.submit([c.finish()]); };
  E.mul = async (k, X) => { const m = cur, n = m.n, M = X.length, out = [];
    if (E.k !== k) { E.k = k; dev.queue.writeBuffer(E.b[7], 0, Float32Array.from(wbSelf(m, k))); for (let r = 0; r < n; r += 2048) go('near', r, Math.min(2048, n - r), 16, 1, k); }
    const x = new Float32Array(2 * n * M); X.forEach((v, t) => x.set(v, 2 * n * t)); dev.queue.writeBuffer(E.b[2], 0, x);
    const t0 = performance.now(), step = Math.max(64, Math.floor(E.rate * 0.12 / m.ns / 64) * 64); let c = 0; for (let r = 0; r < n; r += step) { go('far', r, Math.min(step, n - r), 64, M, k); if (++c % 6 === 0) await dev.queue.onSubmittedWorkDone(); }   // about an eighth of a second each at most
    go('local', 0, n, 64, M, k); const e = dev.createCommandEncoder(); e.copyBufferToBuffer(E.b[3], 0, E.rd, 0, 8 * n * M); dev.queue.submit([e.finish()]); await E.rd.mapAsync(GPUMapMode.READ, 0, 8 * n * M);
    const y = new Float32Array(E.rd.getMappedRange(0, 8 * n * M)); for (let t = 0; t < M; t++) out.push(Float64Array.from(y.subarray(2 * n * t, 2 * n * (t + 1)))); E.rd.unmap();
    const dt = performance.now() - t0; if (n * m.ns > 4e5) E.rate = Math.min(4e10, Math.max(5e6, n * m.ns / dt * 1000)); if (E.lost || E.err) throw new Error(E.lost || E.err); return out; };
  E.stale = () => { E.k = -1; };
  E.info = Object.assign({ vendor: '', architecture: '', description: '', soft: false }, ad.info ? { vendor: ad.info.vendor, architecture: ad.info.architecture, description: ad.info.description, soft: !!(ad.info.isFallbackAdapter || ad.isFallbackAdapter) } : {}); E.close = () => { try { own.forEach(b => b.destroy()); dev.destroy(); } catch (e) {} };
  return E; }
// the same product on the processor: the matrix is built once per frequency and kept
function wbCpu() { let cur = null, K = null, k0 = -1; return { kind: 'cpu', stale() { k0 = -1; }, load(m) { if (m !== cur) { cur = m; K = null; k0 = -1; } }, async mul(k, X) { const m = cur, n = m.n, P = m.P;
    if (k0 !== k) { k0 = k; if (!K || K.length !== 2 * n * n) K = new Float32Array(2 * n * n); else K.fill(0); const L = wbLocal(m, k), N = m.near, o = [0, 0];
      for (let i = 0; i < n; i++) { const a = i * 8, x = P[a], y = P[a + 1], z = P[a + 2], nx = P[a + 4], ny = P[a + 5], nz = P[a + 6], R = 2 * n * i;
        for (let j = 0; j < m.ns; j++) { if (j === i) continue; const b = j * 8; wbKer(k, P[b] - x, P[b + 1] - y, P[b + 2] - z, nx, ny, nz, P[b + 4], P[b + 5], P[b + 6], o); const q = R + 2 * (j % n); K[q] += o[0] * P[b + 3]; K[q + 1] += o[1] * P[b + 3]; }
        if (m.beta) for (let j = 0; j < m.ns; j++) { const q = j % n, be = m.beta[q] * k; if (!be) continue; const b = j * 8, A = P[b + 3]; let sr = 0, si = 0; if (j === i) { const r = Math.sqrt(A / Math.PI); sr = (1 - Math.cos(k * r)) / (2 * k) + 0.5 * WB_S / k; si = Math.sin(k * r) / (2 * k); } else { const d = Math.hypot(P[b] - x, P[b + 1] - y, P[b + 2] - z) / P[b + 7]; if (d < 2.6) { const g = N.pts(j, d < 1.6 ? 6 : 3); for (let t = 0; t < g.length; t += 4) { wbSrc(k, g[t] - x, g[t + 1] - y, g[t + 2] - z, nx, ny, nz, o); sr += o[0] * g[t + 3]; si += o[1] * g[t + 3]; } } else { wbSrc(k, P[b] - x, P[b + 1] - y, P[b + 2] - z, nx, ny, nz, o); sr = o[0] * A; si = o[1] * A; } } K[R + 2 * q] += be * sr; K[R + 2 * q + 1] += be * si; }   // v0.437 walls that soak up sound
        K[R + 2 * i] += L.self[2 * i]; K[R + 2 * i + 1] += L.self[2 * i + 1]; for (let e = N.start[i]; e < N.start[i + 1]; e++) { const j = N.J[e], q = R + 2 * (j % n); K[q] += L.near[2 * e]; K[q + 1] += L.near[2 * e + 1]; } } }
    return X.map(x => { const y = new Float64Array(2 * n); for (let i = 0; i < n; i++) { let r = 0, s = 0; const R = 2 * n * i; for (let j = 0; j < 2 * n; j += 2) { const a = K[R + j], b = K[R + j + 1], u = x[j], v = x[j + 1]; r += a * u - b * v; s += a * v + b * u; } y[2 * i] = r; y[2 * i + 1] = s; } return y; }); }, close() { K = null; } }; }
// one job: { box, drv: [{ x, y, r, face }], fs, c, pw (panels per wavelength), cap (most panels), h: [horizontal angles], v: [vertical angles], o: [x, y, z] phase origin for the angles }
async function wbSolve(J, E, prog) { const sym = J.drv.every(d => Math.abs(d.x) < 1e-4), out = [], c = J.c || 343, T = Math.PI / 180, big = 0.03, dirs = (J.h || []).map(a => [Math.sin(a * T), 0, Math.cos(a * T)]).concat((J.v || []).map(a => [0, Math.sin(a * T), Math.cos(a * T)]), J.more || []); let m = null, V = null, sNow = 0, t = 0;
  const pats = J.src || (() => J.drv.map(d => { if (!(d.horn >= 0)) return wbDisc(m, d.x, d.y, d.r, d.face); const v = new Float64Array(m.n); let q = 0; m.info.forEach((t, i) => { if (t !== -1 && t[0] === d.horn && t[1] === 't') { v[i] = 1; q += m.P[i * 8 + 3]; } }); q *= m.im.length; return v.map(u => u / q); }));
  for (const f of J.fs) { const k = 2 * Math.PI * f / c, want = Math.min(big, c / f / J.pw); let lev = big; while (lev > want * 1.0001) lev /= 1.2;
    if (!m || lev !== sNow) { sNow = lev; let s = lev, q = wbMesh(J.box, s, sym); while (q.n > J.cap) { s *= Math.max(1.02, Math.sqrt(q.n / J.cap)); q = wbMesh(J.box, s, sym); } if (!m || q.n !== m.n || q.s !== m.s) { m = q; wbNear(m); E.load(m); await wbStill(m, E); V = pats(); } }
    const B = wbRhs(m, k, V), G = await wbGmres(X => E.mul(k, X), B, 1e-3, 240), H = [], A = [];
    V.forEach((v, i) => { const q = wbFar(m, k, G.X[i], v, [0, 0, 1], [J.drv[i].x, J.drv[i].y, J.drv[i].z || 0]); H.push([q[1] * 2 * Math.PI, -q[0] * 2 * Math.PI]); A.push(dirs.map(d => { const p = wbFar(m, k, G.X[i], v, d, J.o || [0, 0, 0]); return [p[1] * 2 * Math.PI, -p[0] * 2 * Math.PI]; })); });
    // the push of the air on each driver at a horn's throat, per volume velocity: pressure is j w rho times the solved value
    const Z = J.drv.some(d => d.horn >= 0) ? V.map((v, i) => { let r = 0, s = 0; for (let j = 0; j < m.n; j++) if (v[j]) { const a = v[j] * m.P[j * 8 + 3] * m.im.length; r += a * G.X[i][2 * j]; s += a * G.X[i][2 * j + 1]; } const w = 2 * Math.PI * f * (J.rho || 1.2); return [r * w, s * w]; }) : null;
    out.push(Object.assign({ f, H, A, n: m.n, it: G.it, res: G.res, pw: c / f / m.s }, Z ? { Z } : null)); t++; if (prog) prog(t / J.fs.length, f); if (J.stop && J.stop()) break; }
  return out; }
// how fast and how true: one product on a box of about 4000 panels, checked against 64-bit sums on the processor
async function wbBench(E) { const m = Object.assign(wbMesh({ W: 0.25, H: 0.9, D: 0.3, R: 0 }, 0.0105, true), { full: false }), k = 2 * Math.PI * 5000 / 343, x = new Float64Array(2 * m.n).map((v, i) => Math.sin(i * 1.7) + 0.3), pairs = m.n * m.ns; wbNear(m); E.load(m); let best = 1e9, y = null;
  await E.mul(k, [x]); for (let i = 0; i < 4; i++) { const t = performance.now(); y = (await E.mul(k, [x]))[0]; best = Math.min(best, performance.now() - t); if (best > 400) break; }
  const L = wbLocal(m, k), rows = 48, t = performance.now(), o = [0, 0]; let e = 0, q = 0; const P = m.P, c = []; for (let u = 0; u < rows; u++) { const i = Math.floor((u + 0.5) * m.n / rows), a = i * 8; let r = 0, s = 0; for (let j = 0; j < m.ns; j++) { if (j === i) continue; const b = j * 8; wbKer(k, P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2], P[a + 4], P[a + 5], P[a + 6], P[b + 4], P[b + 5], P[b + 6], o); const g = 2 * (j % m.n), A = P[b + 3]; r += A * (o[0] * x[g] - o[1] * x[g + 1]); s += A * (o[0] * x[g + 1] + o[1] * x[g]); } c.push([i, r, s]); }
  const cpu = (performance.now() - t) * m.n / rows, N = m.near; c.forEach(([i, r, s]) => { r += L.self[2 * i] * x[2 * i] - L.self[2 * i + 1] * x[2 * i + 1]; s += L.self[2 * i] * x[2 * i + 1] + L.self[2 * i + 1] * x[2 * i]; for (let z = N.start[i]; z < N.start[i + 1]; z++) { const j = N.J[z] % m.n, a = L.near[2 * z], b = L.near[2 * z + 1]; r += a * x[2 * j] - b * x[2 * j + 1]; s += a * x[2 * j + 1] + b * x[2 * j]; } e = Math.max(e, Math.hypot(y[2 * i] - r, y[2 * i + 1] - s)); q = Math.max(q, Math.hypot(r, s)); });
  return { gpu: best, cpu, x: cpu / best, pairs, rate: pairs / best * 1000, err100: 100 * e / q }; }
/* WB-RUN-END */

/* AX-CORE-START  v0.437 boundary elements for round shapes: the outline is turned about the z axis and only the outline is meshed, so 20 kHz is a few hundred rings.
   Same equation as the box solver (Burton-Miller, e^{jwt}, normals into the air). The still-air parts of a ring on itself come from the closed-surface identities. Metres. */
const AX_G = { 2: [[-0.5773502691896257, 1], [0.5773502691896257, 1]], 3: [[-0.7745966692414834, 5 / 9], [0, 8 / 9], [0.7745966692414834, 5 / 9]], 4: [[-0.8611363115940526, 0.34785484513745385], [-0.33998104358485626, 0.6521451548625461], [0.33998104358485626, 0.6521451548625461], [0.8611363115940526, 0.34785484513745385]],
  6: [[-0.932469514203152, 0.17132449237917036], [-0.6612093864662645, 0.3607615730481386], [-0.23861918608319693, 0.46791393457269104], [0.23861918608319693, 0.46791393457269104], [0.6612093864662645, 0.3607615730481386], [0.932469514203152, 0.17132449237917036]] };
// pts: [r, z] along the outline with the air on the right of the direction of travel (start at the back on the axis, up the outside, round the lip, down the horn wall to the axis); size(r, z) or a number = longest element; tag(i) of each outline side is kept for the sources
function axMesh(pts, size, tags) { const E = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-9) continue; const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    let t = 0; const T = [0]; while (t < 1 - 1e-9) { const q = at(Math.min(1, t)), s = typeof size === 'function' ? size(q[0], q[1], tags ? tags[i] : 0) : size; t += s / L; T.push(t); } const k = 1 / t;
    for (let j = 0; j < T.length - 1; j++) { const p = at(T[j] * k), q = at(T[j + 1] * k), l = Math.hypot(q[0] - p[0], q[1] - p[1]); E.push({ a: p, b: q, r: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, l, nr: (q[1] - p[1]) / l, nz: -(q[0] - p[0]) / l, tag: tags ? tags[i] : 0 }); } }
  E.forEach(e => { e.A = 2 * Math.PI * e.r * e.l; }); return E; }
// the four sums round one ring: source point (rs, zs) with normal (mr, mz) and weight w (length), target t. o: S, D, K', H, each re, im; with or without the still-air part taken off
function axRing(k, t, rs, zs, mr, mz, w, o, diff) { const dz = zs - t.z, dr = rs - t.r, q = Math.max(1e-12, rs * t.r), rho = Math.hypot(dr, dz), a = rho / Math.sqrt(q), add = (ph, wt) => { const s2 = Math.sin(ph / 2), h = 4 * q * s2 * s2, R2 = rho * rho + h, R = Math.sqrt(R2), i = 1 / R, cs = Math.cos(ph), vx = rs * cs - t.r, cx = (vx * t.nr + dz * t.nz) * i, cy = (rs * mr - t.r * cs * mr + dz * mz) * i, nn = t.nr * mr * cs + t.nz * mz, g = wt * i / (4 * Math.PI), kr = k * R, c = Math.cos(kr), s = -Math.sin(kr), p = cx * cy, u = (nn - p) * i;
    const c1 = diff ? -2 * Math.sin(kr / 2) ** 2 : c;   // e^-jkr (- 1)
    o[0] += g * c1; o[1] += g * s;
    // dG/dny = -(1/r + jk) G cy ; dG/dnx = +(1/r + jk) G cx ; H = -(G'' cx cy + G'(nn - cx cy)/r)
    const fr = i * c1 - k * s, fi = i * s + k * c; const F = diff ? [i * c1 - k * s, i * s + k * c] : null; o[2] -= g * cy * fr; o[3] -= g * cy * fi; o[4] += g * cx * fr; o[5] += g * cx * fi;
    const hr = -(2 * i * i - k * k) * p + i * u, hi = -2 * k * i * p + k * u, h0 = diff ? -2 * i * i * p + i * u : 0; o[6] += g * (c * hr - s * hi - h0); o[7] += g * (c * hi + s * hr); };
  const W = 2 * rs * w; // both halves of the ring
  const smooth = a > 0.55, bend = k * 2 * Math.sqrt(q);
  if (smooth) { const n = Math.ceil(6 + 9 / Math.min(1.6, a) + 0.75 * bend); for (let i = 0; i < n; i++) add(Math.PI * (i + 0.5) / n, W * Math.PI / n); return; }
  // peaked at the near side: ph = a sinh(u)
  const U = Math.asinh(Math.PI / a), m = Math.max(2, Math.ceil(U / 1.35)), g = AX_G[6]; for (let i = 0; i < m; i++) { const u0 = U * i / m, u1 = U * (i + 1) / m, ph0 = a * Math.sinh(u0), ph1 = a * Math.sinh(u1), sub = Math.max(1, Math.ceil((ph1 - ph0) * bend / 2 / 3)); for (let j = 0; j < sub; j++) { const x0 = u0 + (u1 - u0) * j / sub, x1 = u0 + (u1 - u0) * (j + 1) / sub; for (const [x, v] of g) { const y = (x0 + x1) / 2 + x * (x1 - x0) / 2; add(a * Math.sinh(y), W * v * (x1 - x0) / 2 * a * Math.cosh(y)); } } } }
function axPair(k, t, e, o, diff) { const go = (s0, s1, d, dep) => { const m = (s0 + s1) / 2, l = (s1 - s0) * e.l, x = e.a[0] + (e.b[0] - e.a[0]) * m - t.r, y = e.a[1] + (e.b[1] - e.a[1]) * m - t.z, D = Math.hypot(x, y) - l / 2; if (D < 0.7 * l && dep < 9) { go(s0, m, 0, dep + 1); go(m, s1, 0, dep + 1); return; }
    const G = AX_G[D < 2 * l ? 4 : D < 6 * l && k * l < 2 ? 3 : k * l > 1 ? 3 : 2]; for (const [u, w] of G) { const s = m + u * (s1 - s0) / 2; axRing(k, t, e.a[0] + (e.b[0] - e.a[0]) * s, e.a[1] + (e.b[1] - e.a[1]) * s, e.nr, e.nz, w * l / 2, o, diff); } };
  go(0, 1, 0, 0); return o; }
// still-air sums over the others give each ring's own term; they depend on the mesh only
function axStatic(E, inside) { const n = E.length, H = new Float64Array(n), D = new Float64Array(n), o = new Float64Array(8); for (let i = 0; i < n; i++) { let h = 0, d = 0; for (let j = 0; j < n; j++) if (j !== i) { o.fill(0); axPair(0, E[i], E[j], o, false); d += o[2]; h += o[6]; } H[i] = -h; D[i] = (inside ? 0.5 : -0.5) - d; } return { H, D }; }
// V: velocity patterns (one number per ring, 1 = moves into the air at unit speed). Gives the surface pressure per unit w*rho, as the box solver does
// e = the share of the slope equation, by the same rule as the box solver's wbShare. A full share at every frequency also lost air along tubes (v0.447)
function axShare(E, k, inside) { if (inside) return 0; let V = 0, A = 0; E.forEach(q => { A += q.A; V += q.A * (q.r * q.nr + q.z * q.nz) / 3; }); V = Math.abs(V); const r = 3 * V / A; return r / Math.cbrt(3 * V / (4 * Math.PI)) < 0.5 ? 1 / k : 0.1 / k * Math.max(0, Math.min(1, k * r - 1)); }
function axSolve(E, k, V, st, inside) { const e = axShare(E, k, inside); const n = E.length, Ar = new Float64Array(n * n), Ai = new Float64Array(n * n), B = V.map(() => ({ r: new Float64Array(n), i: new Float64Array(n) })), o = new Float64Array(8);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { o.fill(0); const own = i === j; axPair(k, E[i], E[j], o, own); let Dr = o[2], Hr = o[6], Sr = o[0]; if (own) { Dr += st.D[i]; Hr += st.H[i]; const z = new Float64Array(8); axPair(0, E[i], E[j], z, false); Sr += z[0]; o[4] += z[4]; }
      // (1/2) p - D p + (j/k) H p = [ j S + (1/k) K' - 1/(2k) ... ] v, the same split as wbKer and wbSrc
      Ar[i * n + j] = (own ? 0.5 : 0) - Dr - o[7] * e; Ai[i * n + j] = -o[3] + Hr * e; if (E[j].beta || E[j].bi) { const b = k * E[j].beta, g = k * (E[j].bi || 0), x = -o[1] + o[4] * e + (own ? 0.5 * e : 0), y = Sr + o[5] * e; Ar[i * n + j] += b * x - g * y; Ai[i * n + j] += b * y + g * x; }   // walls that soak up sound
      for (let t = 0; t < V.length; t++) { const v = V[t][j]; if (!v) continue; B[t].r[i] += v * (-o[1] + o[4] * e + (own ? 0.5 * e : 0)); B[t].i[i] += v * (Sr + o[5] * e); } }
  axLu(n, Ar, Ai, B); return B; }
function axLu(n, R, I, B) { for (let c = 0; c < n; c++) { let p = c, m = -1; for (let i = c; i < n; i++) { const a = Math.abs(R[i * n + c]) + Math.abs(I[i * n + c]); if (a > m) { m = a; p = i; } }
    if (p !== c) { for (let j = c; j < n; j++) { let t = R[c * n + j]; R[c * n + j] = R[p * n + j]; R[p * n + j] = t; t = I[c * n + j]; I[c * n + j] = I[p * n + j]; I[p * n + j] = t; } B.forEach(b => { let t = b.r[c]; b.r[c] = b.r[p]; b.r[p] = t; t = b.i[c]; b.i[c] = b.i[p]; b.i[p] = t; }); }
    const a = R[c * n + c], b = I[c * n + c], d = 1 / (a * a + b * b), ir = a * d, ii = -b * d; for (let i = c + 1; i < n; i++) { const x = R[i * n + c], y = I[i * n + c]; if (!x && !y) continue; const fr = x * ir - y * ii, fi = x * ii + y * ir, P = i * n, Q = c * n; for (let j = c + 1; j < n; j++) { const u = R[Q + j], v = I[Q + j]; R[P + j] -= fr * u - fi * v; I[P + j] -= fr * v + fi * u; } B.forEach(b => { const u = b.r[c], v = b.i[c]; b.r[i] -= fr * u - fi * v; b.i[i] -= fr * v + fi * u; }); } }
  B.forEach(b => { for (let i = n - 1; i >= 0; i--) { let x = b.r[i], y = b.i[i]; for (let j = i + 1; j < n; j++) { const u = R[i * n + j], v = I[i * n + j]; x -= u * b.r[j] - v * b.i[j]; y -= u * b.i[j] + v * b.r[j]; } const a = R[i * n + i], c = I[i * n + i], d = a * a + c * c; b.r[i] = (x * a + y * c) / d; b.i[i] = (y * a - x * c) / d; } }); }
function axJ(x) { let s = 0, c = 0; const n = Math.ceil(10 + x * 0.9); for (let i = 0; i < n; i++) { const t = Math.PI * (i + 0.5) / n; s += Math.cos(x * Math.sin(t)); c += Math.cos(t - x * Math.sin(t)); } return [s / n, c / n]; }
// far field times distance at angle th from the axis, per unit w*rho; z0 = where the phase is taken from
function axFar(E, k, p, v, th, z0) { const s = Math.sin(th), c = Math.cos(th); let tr = 0, ti = 0; for (let j = 0; j < E.length; j++) { const e = E[j], N = Math.max(1, Math.ceil(k * e.l / 1.5)); for (let q = 0; q < N; q++) { const u = (q + 0.5) / N, r = e.a[0] + (e.b[0] - e.a[0]) * u, z = e.a[1] + (e.b[1] - e.a[1]) * u, [J0, J1] = axJ(k * r * s), w = r * e.l / N / 2, ph = k * c * (z - z0), C = Math.cos(ph) * w, S = Math.sin(ph) * w;
      // sum round the ring of (jk n.d p + v') e^{jk d.y}: n.d = nr s cos(phi) + nz c ; the cos(phi) part gives j J1
      const pr = p ? p.r[j] : 0, pi = p ? p.i[j] : 0, a = k * e.nz * c * J0, b = k * e.nr * s * J1, ur = -pi * a - pr * b, ui = pr * a - pi * b + (v[j] || 0) * J0; tr += ur * C - ui * S; ti += ur * S + ui * C; } } return [tr, ti]; }
/* AX-CORE-END */

/* FOLD-CORE-START  v0.438 the air inside a folded horn: a slice through the depth and height on a fine grid (cells cut by the sloped panels count for the part that is air), and cosine waves across the width.
   One slice = 2D. Adding the waves across the width gives the full 3D air space, because the width is constant. Millimetres in, SI out. */
// J: { x0, x1, y0, y1, solid: [polygon...], h, W, drv: { a, b, n, t, at, r }, mouth: { y0, y1 } at x = x1 }
// drawn panels meet edge to edge; a small plug where a corner comes within 6 mm of another panel keeps the grid from seeing a slit there
function foldSeal(S) { const o = [], sd = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  S.forEach((A, i) => A.forEach(p => S.forEach((B, j) => { if (i === j) return; for (let k = 0; k < B.length; k++) if (sd(p, B[k], B[(k + 1) % B.length]) < 6) { o.push(Array.from({ length: 8 }, (_, q) => [p[0] + 6 * Math.cos(q * Math.PI / 4 + 0.39), p[1] + 6 * Math.sin(q * Math.PI / 4 + 0.39)])); break; } }))); return S.concat(o); }
function foldGrid(J) { const h = J.h, nx = Math.max(4, Math.round((J.x1 - J.x0) / h)), ny = Math.max(4, Math.round((J.y1 - J.y0) / h)), hx = (J.x1 - J.x0) / nx, hy = (J.y1 - J.y0) / ny, B = foldSeal(J.solid).map(P => ({ P, x0: Math.min(...P.map(q => q[0])), x1: Math.max(...P.map(q => q[0])), y0: Math.min(...P.map(q => q[1])), y1: Math.max(...P.map(q => q[1])) }));
  const hit = (x, y) => B.some(b => { if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) return false; let c = false; const P = b.P; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; });
  const S = 6, vol = new Float64Array(nx * ny), ax = new Float64Array((nx + 1) * ny), ay = new Float64Array(nx * (ny + 1));   // ax: open part of the face to the left of a cell, ay: below it
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let v = 0, l = 0, b = 0; for (let p = 0; p < S; p++) { const y = J.y0 + (j + (p + 0.5) / S) * hy, x = J.x0 + (i + (p + 0.5) / S) * hx; if (i && !hit(J.x0 + i * hx, y)) l++; if (j && !hit(x, J.y0 + j * hy)) b++; for (let q = 0; q < S; q++) if (!hit(J.x0 + (i + (q + 0.5) / S) * hx, y)) v++; } vol[j * nx + i] = v / S / S; ax[j * (nx + 1) + i] = l / S; ay[j * nx + i] = b / S; }
  const id = new Int32Array(nx * ny).fill(-1), m0 = Math.floor((J.mouth.y0 + J.mouth.y1) / 2 / hy - J.y0 / hy), at = (i, j) => j * nx + i; let n = 0;   // the air that can be reached from the mouth
  const seen = new Uint8Array(nx * ny), st = [];   // J.seeds: points in closed air spaces that belong to the design
  (J.seeds || []).forEach(q => { const c = at(Math.max(0, Math.min(nx - 1, Math.floor((q[0] - J.x0) / hx))), Math.max(0, Math.min(ny - 1, Math.floor((q[1] - J.y0) / hy)))); if (vol[c] > 0.02) { st.push(c); seen[c] = 1; } }); const s0 = at(nx - 1, Math.max(0, Math.min(ny - 1, m0))); if (vol[s0] > 0.02 && !seen[s0]) { st.push(s0); seen[s0] = 1; } while (st.length) { const c = st.pop(), i = c % nx, j = (c - i) / nx; [[i && ax[j * (nx + 1) + i], c - 1], [i < nx - 1 && ax[j * (nx + 1) + i + 1], c + 1], [j && ay[c], c - nx], [j < ny - 1 && ay[c + nx], c + nx]].forEach(([a, d]) => { if (a && !seen[d] && vol[d] > 0.02) { seen[d] = 1; st.push(d); } }); }
  const across = nx <= ny; for (let u = 0; u < (across ? ny : nx); u++) for (let v = 0; v < (across ? nx : ny); v++) { const c = across ? at(v, u) : at(u, v); if (seen[c]) id[c] = n++; }   // number along the short side for a narrow band
  return { nx, ny, hx, hy, vol, ax, ay, id, n, hit, at }; }
