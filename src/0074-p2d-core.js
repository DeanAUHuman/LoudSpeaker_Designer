
/* LSD 2D prototype core: width-weighted FDTD slice with T/S driver. Used by Node tests and the app's Web Worker. SI units. */
function tl2dGrid(G, h) { // G (mm): taken from computeDesign() and the app state
  const nx = Math.max(4, Math.round(G.depth / h)), ny = Math.max(4, Math.round(G.height / h));
  const hx = G.depth / nx, hy = G.height / ny, width = new Float64Array(nx * ny).fill(G.wint / 1000);
  const solid = (z0, z1, y0, y1) => { // thin panels become at least one cell
    let i0 = Math.round(z0 / hx), i1 = Math.round(z1 / hx), j0 = Math.round(y0 / hy), j1 = Math.round(y1 / hy);
    if (i1 <= i0) i1 = i0 + 1; if (j1 <= j0) j1 = j0 + 1;
    for (let j = Math.max(0, j0); j < Math.min(ny, j1); j++) for (let i = Math.max(0, i0); i < Math.min(nx, i1); i++) width[j * nx + i] = 0;
  };
  const lo = G.front ? G.manifoldH + G.it : 0, inner = G.height - lo;
  let z = 0;
  for (let k = 0; k < G.lanes.length - 1; k++) { // same notch rule as rebuildModel()
    z += G.lanes[k];
    const gap = Math.min(Math.max((G.lanes[k] + G.lanes[k + 1]) / 2, 30), inner * 0.6);
    if ((G.lanes.length - k) % 2 === 0) solid(z, z + G.it, lo, G.height - gap); else solid(z, z + G.it, lo + gap, G.height);
    z += G.it;
  }
  if (G.front) solid(0, G.depth - G.lanes[G.lanes.length - 1], G.manifoldH, G.manifoldH + G.it);
  const open = [], add = (i, j, side) => { if (width[j * nx + i]) open.push({ i, j, side }); };
  const mh = Math.max(1, Math.round(G.mouthH / hy));
  if (G.vent === 'none') { /* sealed: no opening */ }
  else if (G.vent === 'front') for (let j = 0; j < Math.min(ny, mh); j++) add(0, j, 'L');
  else if (G.vent === 'rear') for (let j = Math.round(6 / hy); j < Math.min(ny, Math.round(6 / hy) + mh); j++) add(nx - 1, j, 'R');
  else { const last = G.lanes[G.lanes.length - 1], zc = G.depth - last / 2;
    const i0 = Math.max(0, Math.round((zc - G.mouthH / 2) / hx));
    for (let i = i0; i < Math.min(nx, i0 + Math.max(1, Math.round(G.mouthH / hx))); i++) add(i, 0, 'B'); }
  const cells = [], drivers = G.drivers || [{ y: G.drvY, dia: G.drvDia }];
  for (let j = 0; j < ny; j++) if (drivers.some(d => Math.abs((j + 0.5) * hy - d.y) <= d.dia / 2) && width[j * nx]) cells.push(j * nx);
  return { nx, ny, hx: hx / 1000, hy: hy / 1000, width, open, cells, mouthW: (G.mouthW || G.wint) / 1000 };
}

function tl2dSolve(g, drv, o = {}) {
  const C = o.c || 343, RHO = o.rho || 1.204, T = o.T || 0.8, { nx, ny, width } = g;
  const hx = g.hx, hy = g.hy, N = nx * ny, dt = 0.6 / (C * Math.hypot(1 / hx, 1 / hy));
  const Rf = o.resist || 0; // lining flow resistance, Pa.s/m2, uniform
  const A = [], B = [], W = [], D = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = j * nx + i; if (!width[c]) continue;
    if (i + 1 < nx && width[c + 1]) { A.push(c); B.push(c + 1); W.push(Math.min(width[c], width[c + 1]) * hy); D.push(hx); }
    if (j + 1 < ny && width[c + nx]) { A.push(c); B.push(c + nx); W.push(Math.min(width[c], width[c + nx]) * hx); D.push(hy); }
  }
  const nf = A.length, fa = Int32Array.from(A), fb = Int32Array.from(B), fw = Float64Array.from(W), u = new Float64Array(nf);
  const q = Rf * dt / (2 * RHO), keep = (1 - q) / (1 + q), gain = Float64Array.from(D, d => dt / (RHO * d * (1 + q)));
  // mouth faces: u is positive outward; boundary load is rho*c in parallel with an air mass rho*delta
  const m = g.open.map(f => { const side = f.side === 'L' || f.side === 'R';
    const c = f.j * nx + f.i; return { c, w: Math.min(width[c], g.mouthW || width[c]), len: side ? hy : hx, half: (side ? hx : hy) / 2, u: 0, i: 0 }; });
  let mouthArea = m.reduce((s, f) => s + f.len * f.w, 0);
  if (o.mouthArea && mouthArea) { const k = o.mouthArea / mouthArea; for (const f of m) f.w *= k; mouthArea = o.mouthArea; }
  const delta = o.radiation === false ? 0 : o.leff ?? (o.endK ?? 0.85) * Math.sqrt(mouthArea / Math.PI);
  // v0.437 the resistor beside the air mass: 2 (delta/a)^2 rho c gives the exact radiation resistance of a small opening, whatever the length of the tube before it
  const rad = delta ? Math.max(1, 2 * delta * delta * Math.PI / mouthArea) : 1, leak = o.leak || 0, cap = 1 / (RHO * C * C);
  const p = new Float64Array(N), flux = new Float64Array(N), kp = new Float64Array(N);
  for (let c = 0; c < N; c++) if (width[c]) kp[c] = dt * RHO * C * C / (width[c] * hx * hy);
  const cells = g.cells, n = Math.round(T / dt), freqs = o.freqs;
  const { Re, Bl, Mms, Cms, Rms, Sd } = drv, damp = (Rms + Bl * Bl / Re) * dt / (2 * Mms);
  const V = new Float64Array(n), I = new Float64Array(n), Qd = new Float64Array(n), Qm = new Float64Array(n);
  const sig = 1 / (2 * Math.PI * 500), t0 = 4 * sig, every = Math.max(1, Math.floor(n / 50));
  let v = 0, x = 0;
  // field maps: running DFT at a few frequencies, sampled every `dec` steps
  const ff = o.fieldFreqs || [], dec = Math.max(1, Math.floor(1 / (8000 * dt))), fr = ff.map(() => new Float32Array(N)), fi = ff.map(() => new Float32Array(N));
  for (let k = 0; k < n; k++) {
    const t = k * dt, e = Math.exp(-((t - t0) ** 2) / (2 * sig * sig));
    let pr = 0; for (const c of cells) pr += p[c]; pr /= cells.length;
    const vn = ((1 - damp) * v + dt / Mms * (Bl * e / Re - x / Cms - Sd * pr)) / (1 + damp);
    V[k] = e; I[k] = (e - Bl * (v + vn) / 2) / Re; v = vn; x += dt * v; Qd[k] = Sd * v;
    for (let f = 0; f < nf; f++) u[f] = keep * u[f] - gain[f] * (p[fb[f]] - p[fa[f]]);
    flux.fill(0);
    for (let f = 0; f < nf; f++) { const F = fw[f] * u[f]; flux[fa[f]] += F; flux[fb[f]] -= F; }
    let out = 0;
    for (const f of m) {
      const uo = f.u;
      if (delta) { const a = RHO * f.half / dt, kh = dt * C * rad / delta / 2, z = rad * RHO * C / 2 / (1 + kh);
        f.u = (a * uo + p[f.c] - z * uo + 2 * z * f.i) / (a + z);
        f.i += 2 * kh / (1 + kh) * ((f.u + uo) / 2 - f.i);
      } else f.u = uo + dt / (RHO * f.half) * p[f.c];
      const F = f.len * f.w * f.u; flux[f.c] += F; out += F;
    }
    if (leak) for (let c = 0; c < N; c++) if (width[c]) { out += leak * cap * width[c] * hx * hy * p[c]; p[c] -= dt * leak * p[c]; }   // box leakage: a loss at the tuning, and the leaked sound radiates too
    Qm[k] = out;
    for (let c = 0; c < N; c++) p[c] -= kp[c] * flux[c];
    for (const c of cells) p[c] += kp[c] * Sd * v / cells.length;
    if (ff.length && k % dec === 0) ff.forEach((f, m) => { const a = 2 * Math.PI * f * t, cs = Math.cos(a), sn = Math.sin(a), R = fr[m], Im = fi[m];
      for (let c = 0; c < N; c++) { R[c] += p[c] * cs; Im[c] -= p[c] * sn; } });
    if (o.onProgress && k % every === 0) o.onProgress(k / n);
  }
  const res = tl2dPost(V, I, Qd, Qm, dt, drv, o);
  const fields = ff.map((f, m) => fr[m].map((r, c) => Math.hypot(r, fi[m][c])));
  return { ...res, fields, fieldFreqs: ff, dt, steps: n, delta, endEnergyRatio: Math.hypot(...I.slice(-200)) / Math.hypot(...I.slice(0, 2000)) };
}
function tl2dPost(V, I, Qd, Qm, dt, drv, o) {
  const { Re, Bl, Mms, Cms, Rms, Sd } = drv, n = V.length, freqs = o.freqs, RHO = o.rho || 1.204;
  const dft = (s, f) => { let a = 0, b = 0; const st = 2 * Math.PI * f * dt, cs = Math.cos(st), sn = Math.sin(st); let c = 1, d = 0;
    for (let k = 0; k < n; k++) { a += s[k] * c; b -= s[k] * d; const nc = c * cs - d * sn; d = d * cs + c * sn; c = nc; } return [a, b]; };
  const Z = [], spl = [], cone = [], mouth = [];
  // reference: the same cone in open air at 400 Hz (matches the app's 0 dB)
  const w4 = 2 * Math.PI * 400, ref = w4 * Sd * (Bl / Re) / Math.hypot(Rms + Bl * Bl / Re, w4 * Mms - 1 / (w4 * Cms));
  for (const f of freqs) {
    const ev = dft(V, f), ei = dft(I, f), qd = dft(Qd, f), qm = dft(Qm, f), ve = Math.hypot(...ev), w = 2 * Math.PI * f;
    const db = m => 20 * Math.log10(Math.max(w * m / ve / ref, 1e-4));
    Z.push(ve / Math.hypot(...ei));
    spl.push(db(Math.hypot(qm[0] - qd[0], qm[1] - qd[1]))); cone.push(db(Math.hypot(...qd))); mouth.push(db(Math.hypot(...qm)));
  }
  const phase = [], zphase = [];
  for (const f of freqs) { const ev = dft(V, f), ei = dft(I, f), qd = dft(Qd, f), qm = dft(Qm, f), a = Math.atan2(ev[1], ev[0]);
    zphase.push((((a - Math.atan2(ei[1], ei[0])) * 180 / Math.PI + 540) % 360) - 180);
    phase.push((((Math.atan2(qm[1] - qd[1], qm[0] - qd[0]) - a) * 180 / Math.PI + 90 + 540) % 360) - 180); }
  // volume velocities per volt, for the BEM; ref = far pressure x distance that reads 0 dB (cone on an infinite baffle at 400 Hz)
  const q = (o.bemFreqs || []).map(f => { const ev = dft(V, f), m = ev[0] ** 2 + ev[1] ** 2, div = x => [(x[0] * ev[0] + x[1] * ev[1]) / m, (x[1] * ev[0] - x[0] * ev[1]) / m];
    return { f, qc: div(dft(Qd, f)), qm: div(dft(Qm, f)), ref: RHO * ref / (2 * Math.PI) }; });
  return { Z, spl, cone, mouth, phase, zphase, q };
}
function tl2dDriver(t, C = 343, RHO = 1.204) { // t: {Sd m2, Fs, Vas m3, Qts, Qes, Re}
  const Cms = t.Vas / (RHO * C * C * t.Sd * t.Sd), ws = 2 * Math.PI * t.Fs, Mms = 1 / (ws * ws * Cms);
  const Qms = t.Qts * t.Qes / (t.Qes - t.Qts);
  return { Re: t.Re, Sd: t.Sd, Cms, Mms, Rms: ws * Mms / Qms, Bl: Math.sqrt(ws * Mms * t.Re / t.Qes) };
}
if (typeof module !== 'undefined') module.exports = { tl2dGrid, tl2dSolve, tl2dDriver, tl2dPost };

/* 3D FEM (8-node bricks, lumped mass, explicit in time) of the air inside the box. Panels = the 2D slice extruded across the width. */
function tl3dSolve(G, drv, o = {}) {
  const C = o.c || 343, RHO = o.rho || 1.204, T = o.T || 0.6, Rf = o.resist || 0;
  const g = o.grid || tl2dGrid(G, o.h || 10); // depth x height mask
  const nx = g.nx, ny = g.ny, nz = o.nz || Math.max(2, Math.round(G.wint / (o.hz || 30)));
  const hx = g.hx, hy = g.hy, hz = G.wint / 1000 / nz, X = nx + 1, Y = ny + 1, Z_ = nz + 1, NN = X * Y * Z_;
  const id = (i, j, k) => (k * Y + j) * X + i;
  // element stiffness from 1D factors
  const k1 = h => [[1 / h, -1 / h], [-1 / h, 1 / h]], m1 = h => [[h / 3, h / 6], [h / 6, h / 3]];
  const Kx = k1(hx), Ky = k1(hy), Kz = k1(hz), Mx = m1(hx), My = m1(hy), Mz = m1(hz), Ke = [];
  for (let a = 0; a < 8; a++) { Ke.push([]); for (let b = 0; b < 8; b++) { const i = a & 1, j = a >> 1 & 1, k = a >> 2, p = b & 1, q = b >> 1 & 1, r = b >> 2;
    Ke[a].push(Kx[i][p] * My[j][q] * Mz[k][r] + Mx[i][p] * Ky[j][q] * Mz[k][r] + Mx[i][p] * My[j][q] * Kz[k][r]); } }
  const S = new Float64Array(NN * 27), M = new Float64Array(NN), live = (i, j) => g.width[j * nx + i] > 0, V8 = hx * hy * hz / 8;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!live(i, j)) continue;
    for (let a = 0; a < 8; a++) { const ai = i + (a & 1), aj = j + (a >> 1 & 1), ak = k + (a >> 2), n = id(ai, aj, ak); M[n] += V8 / (RHO * C * C);
      for (let b = 0; b < 8; b++) S[n * 27 + ((b >> 2) - (a >> 2) + 1) * 9 + ((b >> 1 & 1) - (a >> 1 & 1) + 1) * 3 + ((b & 1) - (a & 1) + 1)] += Ke[a][b] / RHO; } }
  // compress to sparse rows
  const map = new Int32Array(NN).fill(-1), nodes = []; for (let n = 0; n < NN; n++) if (M[n]) { map[n] = nodes.length; nodes.push(n); }
  const N = nodes.length, start = new Int32Array(N + 1), col = [], val = [];
  nodes.forEach((n, r) => { for (let s = 0; s < 27; s++) { const v = S[n * 27 + s]; if (Math.abs(v) > 1e-12) { col.push(map[n + (Math.floor(s / 9) - 1) * X * Y + (Math.floor(s / 3) % 3 - 1) * X + (s % 3 - 1)]); val.push(v); } } start[r + 1] = col.length; });
  const C_ = Int32Array.from(col), V_ = Float64Array.from(val);
  // mouth: nodal areas on the open faces
  const Am = new Float64Array(N), mw = (g.mouthW || G.wint / 1000), W = G.wint / 1000;
  let mouthArea = 0;
  for (const f of g.open) for (let k = 0; k < nz; k++) {
    const zc = (k + 0.5) * hz; if (Math.abs(zc - W / 2) > Math.max(mw / 2, hz / 2) + 1e-9) continue;
    const side = f.side === 'L' || f.side === 'R', A = (side ? hy : hx) * hz / 4; mouthArea += 4 * A;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      const n = side ? id(f.i + (f.side === 'R' ? 1 : 0), f.j + a, k + b) : id(f.i + a, f.j + (f.side === 'T' ? 1 : 0), k + b);
      Am[map[n]] += A; } }
  if (o.mouthArea && mouthArea) { const k = o.mouthArea / mouthArea; for (let r = 0; r < N; r++) Am[r] *= k; mouthArea = o.mouthArea; }
  const delta = o.radiation === false ? 0 : o.leff ?? 0.85 * Math.sqrt(mouthArea / Math.PI);
  const rad = delta ? Math.max(1, 2 * delta * delta * Math.PI / mouthArea) : 1, leak = o.leak || 0;   // v0.437 as in the slice solver
  // driver: round cone(s) on the front face, weights normalised to Sd
  const drivers = G.drivers || [{ y: G.drvY, dia: G.drvDia }], dn = [], dw = [];
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) {
    const n = map[id(0, j, k)]; if (n < 0) continue;
    const y = j * hy, z = k * hz - W / 2;
    let inside = 0; for (let a = -1.5; a <= 1.5; a++) for (let b = -1.5; b <= 1.5; b++) { const yy = y + a * hy / 4, zz = z + b * hz / 4;
      if (yy < 0 || yy > ny * hy || Math.abs(zz) > W / 2) continue; if (drivers.some(d => Math.hypot(yy - d.y / 1000, zz) <= d.dia / 2000)) inside++; }
    if (inside) { dn.push(n); dw.push(inside); } }
  const sum = dw.reduce((a, b) => a + b, 0); dw.forEach((w, i) => dw[i] = w / sum);
  const dt = 0.9 / (C * Math.sqrt(1 / hx / hx + 1 / hy / hy + 1 / hz / hz)), n = Math.round(T / dt);
  const A1 = new Float64Array(N), A2 = new Float64Array(N), A3 = new Float64Array(N), S0 = new Float64Array(N);
  for (let r = 0; r < N; r++) { const m = M[nodes[r]], d = (Rf / RHO + leak) * m + Am[r] / (RHO * C * rad), den = m / dt / dt + d / (2 * dt);
    A1[r] = 2 * m / dt / dt / den; A2[r] = (m / dt / dt - d / (2 * dt)) / den; A3[r] = 1 / den; S0[r] = delta ? Am[r] / (RHO * delta) : 0; }
  let p = new Float64Array(N), pp = new Float64Array(N), pn = new Float64Array(N), v = 0, x = 0;
  const im = new Float64Array(N), mouthNodes = []; for (let r = 0; r < N; r++) if (Am[r]) mouthNodes.push(r);
  const { Re, Bl, Mms, Cms, Rms, Sd } = drv, damp = (Rms + Bl * Bl / Re) * dt / (2 * Mms);
  const V = new Float64Array(n), I = new Float64Array(n), Qd = new Float64Array(n), Qm = new Float64Array(n);
  const sig = 1 / (2 * Math.PI * 500), t0 = 4 * sig, every = Math.max(1, Math.floor(n / 50));
  const ff = o.fieldFreqs || [], dec = Math.max(1, Math.floor(1 / (8000 * dt))), mid = Math.floor(nz / 2);
  const fr = ff.map(() => new Float32Array(X * Y)), fi = ff.map(() => new Float32Array(X * Y));
  const slice = []; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) if (map[id(i, j, mid)] >= 0) slice.push([j * X + i, map[id(i, j, mid)]]);
  for (let s = 0; s < n; s++) {
    const t = s * dt, e = Math.exp(-((t - t0) ** 2) / (2 * sig * sig));
    let pr = 0; for (let a = 0; a < dn.length; a++) pr += dw[a] * p[dn[a]];
    const vn = ((1 - damp) * v + dt / Mms * (Bl * e / Re - x / Cms - Sd * pr)) / (1 + damp);
    V[s] = e; I[s] = (e - Bl * (v + vn) / 2) / Re;
    const acc = Sd * (vn - v) / dt; Qd[s] = Sd * (v + vn) / 2; v = vn; x += dt * v;
    for (let r = 0; r < N; r++) { let f = -S0[r] * p[r]; for (let q = start[r], end = start[r + 1]; q < end; q++) f -= V_[q] * p[C_[q]]; pn[r] = f; }
    for (let a = 0; a < dn.length; a++) pn[dn[a]] += dw[a] * acc;
    let out = 0; for (const r of mouthNodes) { if (delta) im[r] += dt * p[r] / (RHO * delta); out += Am[r] * (p[r] / (RHO * C * rad) + im[r]); } if (leak) for (let r = 0; r < N; r++) out += leak * M[nodes[r]] * p[r]; Qm[s] = out;
    for (let r = 0; r < N; r++) pn[r] = A1[r] * p[r] - A2[r] * pp[r] + A3[r] * pn[r];
    const tmp = pp; pp = p; p = pn; pn = tmp;
    if (ff.length && s % dec === 0) ff.forEach((f, m) => { const a = 2 * Math.PI * f * t, cs = Math.cos(a), sn = Math.sin(a), R = fr[m], J = fi[m];
      for (const [c, r] of slice) { R[c] += p[r] * cs; J[c] -= p[r] * sn; } });
    if (o.onProgress && s % every === 0) o.onProgress(s / n);
  }
  const res = tl2dPost(V, I, Qd, Qm, dt, drv, o);
  res.delta = delta; res.nodes = N;
  res.fields = ff.map((f, m) => { const F = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (live(i, j)) { let a = 0, b = 0; for (const c of [j * X + i, j * X + i + 1, (j + 1) * X + i, (j + 1) * X + i + 1]) { a += fr[m][c]; b += fi[m][c]; } F[j * nx + i] = Math.hypot(a, b) / 4; } return F; });
  res.fieldFreqs = ff; res.slice = { nx, ny, width: g.width };
  return res;
}
if (typeof module !== 'undefined') { const c = require('./core2d'); global.tl2dGrid = c.tl2dGrid; global.tl2dPost = c.tl2dPost; module.exports = { tl3dSolve }; }

/* Exterior BEM (constant panels, collocation at centres) for the box in free space; symmetric about the mid-width plane.
   e^{jwt}; panels {x,y,z,nx,ny,nz,A,sub:[[x,y,z]...]}; normals point into the air. */
function tlSolveMulti(n, Ar, Ai, B) { // B: array of {r,i}, overwritten with solutions
  for (let k = 0; k < n; k++) {
    let m = k, best = 0; for (let i = k; i < n; i++) { const v = Ar[i * n + k] ** 2 + Ai[i * n + k] ** 2; if (v > best) { best = v; m = i; } }
    if (m !== k) { for (let j = k; j < n; j++) { let t = Ar[k * n + j]; Ar[k * n + j] = Ar[m * n + j]; Ar[m * n + j] = t; t = Ai[k * n + j]; Ai[k * n + j] = Ai[m * n + j]; Ai[m * n + j] = t; }
      for (const b of B) { let t = b.r[k]; b.r[k] = b.r[m]; b.r[m] = t; t = b.i[k]; b.i[k] = b.i[m]; b.i[m] = t; } }
    const a = Ar[k * n + k], c = Ai[k * n + k], d = a * a + c * c;
    for (let i = k + 1; i < n; i++) { const er = Ar[i * n + k], ei = Ai[i * n + k]; if (!er && !ei) continue;
      const fr = (er * a + ei * c) / d, fi = (ei * a - er * c) / d;
      for (let j = k + 1; j < n; j++) { const r = Ar[k * n + j], s = Ai[k * n + j]; Ar[i * n + j] -= fr * r - fi * s; Ai[i * n + j] -= fr * s + fi * r; }
      for (const b of B) { b.r[i] -= fr * b.r[k] - fi * b.i[k]; b.i[i] -= fr * b.i[k] + fi * b.r[k]; } }
  }
  for (let i = n - 1; i >= 0; i--) for (const b of B) { let r = b.r[i], s = b.i[i];
    for (let j = i + 1; j < n; j++) { r -= Ar[i * n + j] * b.r[j] - Ai[i * n + j] * b.i[j]; s -= Ar[i * n + j] * b.i[j] + Ai[i * n + j] * b.r[j]; }
    const a = Ar[i * n + i], c = Ai[i * n + i], d = a * a + c * c; b.r[i] = (r * a + s * c) / d; b.i[i] = (s * a - r * c) / d; }
  return B;
}
// Solve for several velocity patterns at one frequency. vs: array of Float64Array normal velocity (real) per panel.
function tlBem(P, vs, f, o = {}) {
  const C = o.c || 343, RHO = o.rho || 1.204, k = 2 * Math.PI * f / C, w = 2 * Math.PI * f, n = P.length, sym = o.sym !== false;
  const Ar = new Float64Array(n * n), Ai = new Float64Array(n * n), B = vs.map(() => ({ r: new Float64Array(n), i: new Float64Array(n) }));
  for (let a = 0; a < n; a++) { const x = P[a];
    for (let b = 0; b < n; b++) { const e = P[b]; let sr = 0, si = 0, dr = 0, di = 0;
      for (let img = 0; img < (sym ? 2 : 1); img++) { const s = img ? -1 : 1;
        if (a === b && !img) { const q = Math.sqrt(e.A / Math.PI); sr += Math.sin(k * q) / (2 * k); si += (Math.cos(k * q) - 1) / (2 * k); continue; }
        const near = (x.x - e.x) ** 2 + (x.y - e.y) ** 2 + (x.z - s * e.z) ** 2 < 6 * e.A, pts = near ? e.sub : [[e.x, e.y, e.z]], wA = e.A / pts.length / (4 * Math.PI);
        for (const y of pts) { const rx = y[0] - x.x, ry = y[1] - x.y, rz = s * y[2] - x.z, r = Math.hypot(rx, ry, rz), gr = Math.cos(k * r) / r * wA, gi = -Math.sin(k * r) / r * wA;
          sr += gr; si += gi; const cs = (rx * e.nx + ry * e.ny + rz * s * e.nz) / r, hr = -1 / r, hi = -k; // dG/dn = G (-(1/r) - jk) cos
          dr += (gr * hr - gi * hi) * cs; di += (gr * hi + gi * hr) * cs; } }
      Ar[a * n + b] = (a === b ? 0.5 : 0) - dr; Ai[a * n + b] = -di;
      vs.forEach((v, m) => { if (v[b]) { B[m].r[a] += -w * RHO * si * v[b]; B[m].i[a] += w * RHO * sr * v[b]; } });
    } }
  return tlSolveMulti(n, Ar, Ai, B);
}
// Far-field pressure times distance, in direction d (unit), from surface pressure p {r,i} and velocity v.
function tlFar(P, p, v, f, d, o = {}) {
  const C = o.c || 343, RHO = o.rho || 1.204, k = 2 * Math.PI * f / C, w = 2 * Math.PI * f, sym = o.sym !== false; let tr = 0, ti = 0;
  for (let b = 0; b < P.length; b++) { const e = P[b];
    for (let img = 0; img < (sym ? 2 : 1); img++) { const s = img ? -1 : 1, ph = k * (d[0] * e.x + d[1] * e.y + d[2] * s * e.z), cr = Math.cos(ph) * e.A / (4 * Math.PI), ci = Math.sin(ph) * e.A / (4 * Math.PI);
      const dn = k * (d[0] * e.nx + d[1] * e.ny + d[2] * s * e.nz); // dG/dn -> j k (d.n) e^{jk d.y}
      const ur = -p.i[b] * dn, ui = p.r[b] * dn + w * RHO * v[b]; tr += ur * cr - ui * ci; ti += ur * ci + ui * cr; } }
  return [tr, ti];
}
// Box panels (metres): depth x from 0 (front) to D, height y 0..H, half width z 0..W/2.
function tlBoxPanels(D, H, W, size) {
  const P = [], face = (nu, nv, lu, lv, at, n) => { const a = lu / nu, b = lv / nv;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const c = at((i + 0.5) * a, (j + 0.5) * b), sub = [];
      for (let s = 0; s < 4; s++) for (let t = 0; t < 4; t++) sub.push(at((i + (s + 0.5) / 4) * a, (j + (t + 0.5) / 4) * b));
      P.push({ x: c[0], y: c[1], z: c[2], nx: n[0], ny: n[1], nz: n[2], A: a * b, sub }); } };
  const c = l => Math.max(1, Math.round(l / size)), h = W / 2;
  face(c(H), c(h), H, h, (u, v) => [0, u, v], [-1, 0, 0]); face(c(H), c(h), H, h, (u, v) => [D, u, v], [1, 0, 0]);
  face(c(D), c(h), D, h, (u, v) => [u, 0, v], [0, -1, 0]); face(c(D), c(h), D, h, (u, v) => [u, H, v], [0, 1, 0]);
  face(c(D), c(H), D, H, (u, v) => [u, v, h], [0, 0, 1]);
  return P;
}
/* v0.431 open baffles: one thin sheet for the board, wings and base (dipole panels). The unknown is the pressure difference across the sheet.
   The static part of every pair is a vortex ring (exact for flat panels), the frequency part is smooth and summed by points. Millimetres in; x across, y up, z towards the listener. */
function tlSheet(box, qs, o = {}) {
  const C = o.c || 343, RHO = 1.204, sym = !box.sheet.off, four = 1 / (4 * Math.PI), sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  let P = box.sheet.quads.map((q, i) => { const v = q.map(p => p.map(t => t / 1000)), n = crs(sub3(v[2], v[0]), sub3(v[3], v[1])), l = Math.hypot(...n) || 1e-9, c = [0, 1, 2].map(m => (v[0][m] + v[1][m] + v[2][m] + v[3][m]) / 4), S = [];
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const s = (a + 0.5) / 4, t = (b + 0.5) / 4; S.push([0, 1, 2].map(m => (v[0][m] * (1 - s) + v[1][m] * s) * (1 - t) + (v[3][m] * (1 - s) + v[2][m] * s) * t)); }
    let hit = 0; if (box.sheet.base[i]) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const s = (a + 0.5) / 8, t = (b + 0.5) / 8, x = (v[0][0] * (1 - s) + v[1][0] * s) * (1 - t) + (v[3][0] * (1 - s) + v[2][0] * s) * t, y = (v[0][1] * (1 - s) + v[1][1] * s) * (1 - t) + (v[3][1] * (1 - s) + v[2][1] * s) * t; if (box.move ? Math.abs(x) <= box.move.w / 2000 && y >= box.move.y0 / 1000 && y <= box.move.y1 / 1000 : box.drivers.some(d => Math.hypot(x - (d.x || 0) / 1000, y - d.y / 1000) <= d.dia / 2000)) hit++; }
    const g = box.sheet.ctr ? box.sheet.ctr[i].map(t => t / 1000) : c;
    return { v, c, g, n: n.map(t => t / l), A: l / 2, S, hit: hit / 64, L: Math.max(Math.hypot(...sub3(v[1], v[0])), Math.hypot(...sub3(v[3], v[0]))) }; });
  if (sym) P = P.filter(p => p.c[0] > 1e-9); const n = P.length, k2 = sym ? 2 : 1, Ac = k2 * P.reduce((a, p) => a + p.hit * p.A, 0), sg = P.map(p => p.hit ? Math.sign(p.n[2]) || 1 : 1);
  // normal slope at c (normal m) of a unit pressure step on panel p, still air
  const ring = (p, c, m) => { let g = 0; for (let e = 0; e < 4; e++) { const a = sub3(c, p.v[e]), b = sub3(c, p.v[(e + 1) & 3]), x = crs(a, b), x2 = x[0] * x[0] + x[1] * x[1] + x[2] * x[2], la = Math.hypot(...a), lb = Math.hypot(...b); if (x2 < 1e-16 || la < 1e-9 || lb < 1e-9) continue; const d = sub3(p.v[(e + 1) & 3], p.v[e]); g += ((d[0] * a[0] + d[1] * a[1] + d[2] * a[2]) / la - (d[0] * b[0] + d[1] * b[1] + d[2] * b[2]) / lb) / x2 * (x[0] * m[0] + x[1] * m[1] + x[2] * m[2]); } return g * four; };
  const flip = Math.sign(ring(P[0], P[0].g, P[0].n)) > 0 ? -1 : 1, K0 = new Float64Array(n * n), T = P.map(p => (sym ? [1, -1] : [1]).map(s => [[s * p.g[0], p.g[1], p.g[2]], [s * p.n[0], p.n[1], p.n[2]]]));
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { let g = 0; for (const [c, m] of T[a]) g += ring(P[b], c, m); K0[a * n + b] = flip * g; }
  if (o.still) {   // v0.479 the extra air a panel makes a cone move, over the same cone hanging free. A cone in the largest round board that fits (radius b) is exact: free discs of radius a / sqrt(1 - s^2), s even, plus one of radius b. The panels only solve the rest: stopping that flow at the corners, wings and plate
    const Q = 2 / Math.PI, acot = t => Math.PI / 2 - Math.atan(t), U = box.drivers.map(d => { const a = d.dia / 2000, b = Math.max(a, d.b / 1000 || a), e = Math.sqrt(1 - a * a / (b * b)), K = 10, T = [[b, 1 - e]]; if (e > 0) for (let i = 0; i < K; i++) T.push([a / Math.sqrt(1 - ((i + 0.5) / K * e) ** 2), e / K]); return { x: (d.x || 0) / 1000, y: d.y / 1000, a, b, T }; });
    const self = u => { const n = 600; let q = u.a ** 3 / 3; for (let i = 0; i < n; i++) { const z = (i + 0.5) / n, t = u.a + (u.b - u.a) * z * z; q += (t - Math.sqrt(t * t - u.a * u.a)) ** 2 * 2 * (u.b - u.a) * z / n; } return 8 * q - 8 / 3 * u.a ** 3; };
    const jump = (u, r) => u.T.reduce((g, [t, w]) => g + (r < t ? w * 2 * Q * Math.sqrt(t * t - r * r) : 0), 0);   // across the round board
    const phi = (u, x, y, z) => { const q2 = (x - u.x) ** 2 + (y - u.y) ** 2; return u.T.reduce((g, [A, w]) => { const r2 = q2 / (A * A), h = z / A, b = r2 + h * h - 1, D = Math.sqrt(b * b + 4 * h * h), t = Math.sqrt(b >= 0 ? (b + D) / 2 : 2 * h * h / (D - b)), e = t > 1e-9 ? h / t : Math.sign(h) * Math.sqrt(Math.max(0, 1 - r2)); return g - w * Q * A * e * (t > 40 ? 1 / (3 * t * t) : 1 - t * acot(t)); }, 0); };
    const flux = (r, a) => r <= a ? 0 : 4 * (r * r / 2 * Math.asin(a / r) - a / 2 * Math.sqrt(r * r - a * a) - Math.PI * a * a / 4);   // through the plane from a disc's rim out to r
    const flat = (u, r, h) => { const r1 = Math.max(0, r - h / 2), r2 = r + h / 2, c = Math.max(u.b, r1); return r2 <= c ? 0 : u.T.reduce((g, [t, w]) => g + w * (flux(r2, t) - flux(c, t)), 0) / (Math.PI * (r2 * r2 - c * c)) * (r2 - c) / (r2 - r1); };
    let m = U.reduce((g, u) => g + self(u), 0); U.forEach(u => U.forEach(q => { if (u === q) return; const L = Math.hypot(u.x - q.x, u.y - q.y); for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) { const r = u.a * Math.sqrt((i + 0.5) / 6), f = (j + 0.5) * Math.PI / 6; m += jump(q, Math.hypot(L + r * Math.cos(f), r * Math.sin(f))) * Math.PI * u.a * u.a / 72; } }));
    const X = Float64Array.from(P, (p, i) => { const base = p.v.every(q => Math.abs(q[2]) < 1e-9), N = base ? 10 : 4, h = Math.sqrt(p.A) / N; let v = 0;
      for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const s = (a + 0.5) / N, t = (b + 0.5) / N, c = [0, 1, 2].map(m => (p.v[0][m] * (1 - s) + p.v[1][m] * s) * (1 - t) + (p.v[3][m] * (1 - s) + p.v[2][m] * s) * t);
        U.forEach(u => { if (base) { const w = flat(u, Math.hypot(c[0] - u.x, c[1] - u.y), h); if (!w) return; v -= w * sg[i]; U.forEach(q => { if (q !== u) m -= k2 * p.A / N / N * w * jump(q, Math.hypot(c[0] - q.x, c[1] - q.y)); }); } else { const d = 1e-3 * u.a, at = (k, e) => phi(u, c[0] + (k === 0 ? e : 0), c[1] + (k === 1 ? e : 0), c[2] + (k === 2 ? e : 0)); v -= [0, 1, 2].reduce((g, k) => p.n[k] ? g + p.n[k] * (at(k, d) - at(k, -d)) / (2 * d) : g, 0); } }); }
      return v / N / N; });
    const B = [{ r: Float64Array.from(X), i: new Float64Array(n) }]; tlSolveMulti(n, Float64Array.from(K0), new Float64Array(n * n), B); return { add: RHO * (m + Math.abs(P.reduce((a, p, i) => a + k2 * p.A * X[i] * B[0].r[i], 0))) / U.length, n }; }
  const angles = []; for (let a = 0; a <= 180; a += 10) angles.push(a); const out = [];
  qs.forEach((q, ix) => { const w = 2 * Math.PI * q.f, k = w / C, Ar = Float64Array.from(K0), Ai = new Float64Array(n * n);
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const p = P[b]; let gr = 0, gi = 0;
      for (const [c, m] of T[a]) { const near = (c[0] - p.c[0]) ** 2 + (c[1] - p.c[1]) ** 2 + (c[2] - p.c[2]) ** 2 < 6 * p.L * p.L, N = near ? 16 : 1, wA = p.A / N * four;
        for (let t = 0; t < N; t++) { const y = near ? p.S[t] : p.c, rx = y[0] - c[0], ry = y[1] - c[1], rz = y[2] - c[2], r2 = rx * rx + ry * ry + rz * rz, r = Math.sqrt(r2), i1 = 1 / r, cc = (rx * m[0] + ry * m[1] + rz * m[2]) * (rx * p.n[0] + ry * p.n[1] + rz * p.n[2]) * i1 * i1, nn = m[0] * p.n[0] + m[1] * p.n[1] + m[2] * p.n[2], cs = Math.cos(k * r), sn = Math.sin(k * r);
          // g = e^-jkr / r: g'/r = -(1 + jkr) e^-jkr / r3 ; g'' = (2 + 2jkr - k2 r2) e^-jkr / r3 ; the still-air values are taken off
          const i3 = i1 * i1 * i1, kr = k * r, d1r = -(cs + kr * sn - 1) * i3, d1i = -(kr * cs - sn) * i3, d2r = ((2 - kr * kr) * cs + 2 * kr * sn - 2) * i3, d2i = (2 * kr * cs - (2 - kr * kr) * sn) * i3;
          gr -= wA * (d2r * cc + d1r * (nn - cc)); gi -= wA * (d2i * cc + d1i * (nn - cc)); } }
      Ar[a * n + b] += gr; Ai[a * n + b] = gi; }
    const B = [{ r: new Float64Array(n), i: Float64Array.from(P, (p, i) => -w * RHO * p.hit * sg[i] / Ac) }];
    if (box.film) { const F = box.film, zr = F.r, zi = w * F.m - F.k / w, z2 = zr * zr + zi * zi, yr = -w * RHO * zi / z2, yi = -w * RHO * zr / z2;   // film speed = (drive - pressure difference) / Z, so -jw rho / Z goes on the diagonal
      P.forEach((p, i) => { Ar[i * n + i] += p.hit * yr; Ai[i * n + i] += p.hit * yi; B[0].r[i] = p.hit * sg[i] * F.p * yr; B[0].i[i] = p.hit * sg[i] * F.p * yi; }); } tlSolveMulti(n, Ar, Ai, B);
    const Q = box.film ? 1 : Math.hypot(q.qc[0], q.qc[1]), far = angles.map(a => { const d = [Math.sin(a * Math.PI / 180), 0, Math.cos(a * Math.PI / 180)]; let re = 0, im = 0; P.forEach((p, i) => (sym ? [1, -1] : [1]).forEach(s => { const dn = k * (s * d[0] * p.n[0] + d[1] * p.n[1] + d[2] * p.n[2]) * p.A * four, ph = k * (s * d[0] * p.c[0] + d[1] * p.c[1] + d[2] * p.c[2]), c = Math.cos(ph), z = Math.sin(ph), ur = -B[0].i[i] * dn, ui = B[0].r[i] * dn; re += ur * c - ui * z; im += ur * z + ui * c; })); return Math.hypot(re, im) * Q; });
    out.push({ f: q.f, db: far.map(x => 20 * Math.log10(Math.max(x / q.ref, 1e-4))) }); if (o.onProgress) o.onProgress((ix + 1) / qs.length); });
  return { angles, out, panels: n };
}
// Radiated response from the cone and mouth volume velocities of an interior solve. box/patches in mm.
function tlRadiate(box, qs, o = {}) {
  if (box.sheet) return tlSheet(box, qs, o);
  const P = tlBoxPanels(box.D / 1000, box.H / 1000, box.W / 1000, o.size || 0.045), v = [new Float64Array(P.length), new Float64Array(P.length)];
  const pick = (vel, test, face) => { let got = P.map((e, i) => i).filter(i => face(P[i]) && test(P[i]));
    if (!got.length) { let best = -1, d = 1e9; P.forEach((e, i) => { if (face(e) && test.dist(e) < d) { d = test.dist(e); best = i; } }); got = [best]; }
    const A = 2 * got.reduce((s, i) => s + P[i].A, 0); got.forEach(i => vel[i] = 1 / A); return A; };
  const cone = e => box.drivers.some(d => Math.hypot(e.y - d.y / 1000, e.z) <= d.dia / 2000);
  cone.dist = e => Math.hypot(e.y - box.drivers[0].y / 1000, e.z);
  pick(v[0], cone, e => e.nx === -1);
  const m = box.mouth, mouth = e => Math.abs((m.face === 'base' ? e.x : e.y) - m.c / 1000) <= m.len / 2000 && e.z <= m.w / 2000;
  mouth.dist = e => Math.hypot((m.face === 'base' ? e.x : e.y) - m.c / 1000, e.z);
  pick(v[1], mouth, m.face === 'front' ? e => e.nx === -1 : m.face === 'rear' ? e => e.nx === 1 : e => e.ny === -1);
  const angles = []; for (let a = 0; a <= 180; a += 10) angles.push(a);
  const out = [];
  qs.forEach((q, n) => { const sol = tlBem(P, v, q.f, o);
    const far = angles.map(a => { const d = [-Math.cos(a * Math.PI / 180), 0, Math.sin(a * Math.PI / 180)];
      const c = tlFar(P, sol[0], v[0], q.f, d, o), mo = tlFar(P, sol[1], v[1], q.f, d, o);
      // cone front moves opposite to the rear (into-box) velocity
      const re = -(q.qc[0] * c[0] - q.qc[1] * c[1]) + q.qm[0] * mo[0] - q.qm[1] * mo[1], im = -(q.qc[0] * c[1] + q.qc[1] * c[0]) + q.qm[0] * mo[1] + q.qm[1] * mo[0];
      return Math.hypot(re, im); });
    out.push({ f: q.f, db: far.map(x => 20 * Math.log10(Math.max(x / q.ref, 1e-4))) });
    if (o.onProgress) o.onProgress((n + 1) / qs.length); });
  return { angles, out, panels: P.length };
}
if (typeof module !== 'undefined') module.exports = { tlBem, tlSheet, tlFar, tlBoxPanels, tlRadiate, tlSolveMulti };

