// ==== v0.537 lsdBody: one shape record for sheet boxes and Free shapes, and a box reshaped from any side.
// The record is the steps format of the Mesh editor (lsd-design v1): the body is a box, cut to an outline seen from the front, from the right and from above.
// Each outline runs straight through the box, so every board stays flat. Outlines are kept as shares of the outside width, height and depth ("width*0.35").
// The solid (volume, areas, faces) is Claude Duet's shape layer, reviewed for this. Frame: mm, x right, y up from the inside floor, z out of the front, centred.
const lsdShape = (()=>{
const EPS = 1e-6, BIG = 1e7;
// ---------------- 2D helpers ----------------
const area2 = P=>{ let a = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; a += p[0]*q[1] - q[0]*p[1]; } return a/2; };
const dist = (a, b)=> Math.hypot(a[0] - b[0], a[1] - b[1]);
// exact area lost at a rounded corner: corner angle phi (inside), radius r
const filLoss = (phi, r)=> r*r*(1/Math.tan(phi/2) - (Math.PI - phi)/2);
function cornerAngle(P, i){ const n = P.length, a = P[(i - 1 + n) % n], p = P[i], c = P[(i + 1) % n], u = [a[0] - p[0], a[1] - p[1]], v = [c[0] - p[0], c[1] - p[1]];
  return Math.acos(Math.max(-1, Math.min(1, (u[0]*v[0] + u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v) || 1)))); }
// the loop as a polygon: rounded corners become arcs of `segs` pieces per quarter turn (6 matches today's boxProfile)
function loopPts(L, segs){ if(!L.fil || !L.fil.some(r=> r > 0)) return L.pts.map(p=> p.slice()); const P = L.pts, n = P.length, out = [];
  for(let i = 0; i < n; i++){ const r = L.fil[i] || 0; if(!(r > 0)){ out.push(P[i].slice()); continue; }
    const a = P[(i - 1 + n) % n], p = P[i], c = P[(i + 1) % n], phi = cornerAngle(P, i), tl = r/Math.tan(phi/2), ua = [(a[0] - p[0])/dist(a, p), (a[1] - p[1])/dist(a, p)], uc = [(c[0] - p[0])/dist(c, p), (c[1] - p[1])/dist(c, p)];
    const t0 = [p[0] + ua[0]*tl, p[1] + ua[1]*tl], t1 = [p[0] + uc[0]*tl, p[1] + uc[1]*tl], bis = [ua[0] + uc[0], ua[1] + uc[1]], bl = Math.hypot(...bis), h = r/Math.sin(phi/2), C = [p[0] + bis[0]/bl*h, p[1] + bis[1]/bl*h];
    let a0 = Math.atan2(t0[1] - C[1], t0[0] - C[0]), a1 = Math.atan2(t1[1] - C[1], t1[0] - C[0]), da = a1 - a0; while(da > Math.PI) da -= 2*Math.PI; while(da < -Math.PI) da += 2*Math.PI;
    const k = Math.max(1, Math.round(Math.abs(da)/(Math.PI/2)*segs)); for(let j = 0; j <= k; j++){ const an = a0 + da*j/k; out.push([C[0] + r*Math.cos(an), C[1] + r*Math.sin(an)]); } }
  return out; }
function loopArea(L){ let a = Math.abs(area2(L.pts)); if(L.fil) L.pts.forEach((_, i)=>{ if(L.fil[i] > 0) a -= filLoss(cornerAngle(L.pts, i), L.fil[i]); }); return a; }
// where the line v = c crosses the loops: the inside runs along u, even-odd
function runsAt(loops, c, swap){ const X = []; loops.forEach(P=> P.forEach((a, i)=>{ const b = P[(i + 1) % P.length], av = swap ? a[0] : a[1], bv = swap ? b[0] : b[1], au = swap ? a[1] : a[0], bu = swap ? b[1] : b[0];
  if((av > c) !== (bv > c)) X.push(au + (bu - au)*(c - av)/(bv - av)); })); X.sort((p, q)=> p - q); const R = []; for(let i = 0; i + 1 < X.length; i += 2) if(X[i + 1] - X[i] > 1e-9) R.push([X[i], X[i + 1]]); return R; }
const andRuns = (A, B)=>{ const o = []; A.forEach(a=> B.forEach(b=>{ const l = Math.max(a[0], b[0]), h = Math.min(a[1], b[1]); if(h - l > 1e-9) o.push([l, h]); })); return o; };
// Sutherland–Hodgman: any polygon P clipped by a convex polygon C (either winding)
function clipConvex(P, C){ const s = area2(C) > 0 ? 1 : -1; let out = P;
  for(let i = 0; i < C.length && out.length; i++){ const a = C[i], b = C[(i + 1) % C.length], side = p=> s*((b[0] - a[0])*(p[1] - a[1]) - (b[1] - a[1])*(p[0] - a[0])), inp = out; out = [];
    for(let j = 0; j < inp.length; j++){ const p = inp[j], q = inp[(j + 1) % inp.length], sp = side(p), sq = side(q);
      if(sp >= -1e-9) out.push(p); if((sp >= -1e-9) !== (sq >= -1e-9)){ const k = sp/(sp - sq); out.push([p[0] + (q[0] - p[0])*k, p[1] + (q[1] - p[1])*k]); } } }
  return out.length >= 3 && Math.abs(area2(out)) > 1e-7 ? out : null; }
const rect = (u0, u1, v0, v1)=> [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
function isConvex(P){ let sg = 0; for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], c = P[(i + 2) % P.length], k = (b[0] - a[0])*(c[1] - b[1]) - (b[1] - a[1])*(c[0] - b[0]); if(Math.abs(k) < 1e-12) continue; if(sg && Math.sign(k)!==sg) return false; sg = Math.sign(k); } return true; }
const convexParts = P=> isConvex(P) ? [P] : triangulate(P);
// ear clipping into triangles (simple polygon, either winding; collinear points allowed)
function triangulate(P0){ let P = P0.filter((p, i)=> dist(p, P0[(i + 1) % P0.length]) > 1e-9); if(P.length < 3) return []; if(area2(P) < 0) P = P.slice().reverse();
  const T = [], cr = (a, b, c)=> (b[0] - a[0])*(c[1] - a[1]) - (b[1] - a[1])*(c[0] - a[0]);
  const inTri = (p, a, b, c)=> cr(a, b, p) >= -1e-12 && cr(b, c, p) >= -1e-12 && cr(c, a, p) >= -1e-12;
  let guard = 0; while(P.length > 3 && guard++ < 100000){ let cut = false;
    for(let i = 0; i < P.length; i++){ const a = P[(i - 1 + P.length) % P.length], b = P[i], c = P[(i + 1) % P.length], k = cr(a, b, c);
      if(Math.abs(k) < 1e-12){ P.splice(i, 1); cut = true; break; } if(k < 0) continue;
      if(P.some((p, j)=> j!==i && j!==(i - 1 + P.length) % P.length && j!==(i + 1) % P.length && p!==a && p!==c && inTri(p, a, b, c))) continue;
      T.push([a, b, c]); P.splice(i, 1); cut = true; break; }
    if(!cut){ T.push(...P.slice(1, -1).map((p, i)=> [P[0], P[i + 1], P[i + 2]])); P = []; break; } }
  if(P.length===3 && Math.abs(cr(P[0], P[1], P[2])) > 1e-12) T.push(P); return T; }
// the outline of a set of convex pieces (shared edges cancel, T-joints split first); loops, either winding
function mergePieces(pieces, tol){ tol = tol || 1e-4; const E = [], V = []; pieces.forEach(P=>{ const Q = area2(P) > 0 ? P : P.slice().reverse(); Q.forEach((a, i)=>{ E.push([a, Q[(i + 1) % Q.length]]); V.push(a); }); });
  const split = []; E.forEach(([a, b])=>{ const l = dist(a, b); if(l < tol) return; const u = [(b[0] - a[0])/l, (b[1] - a[1])/l], at = [0, l];
    V.forEach(p=>{ const k = (p[0] - a[0])*u[0] + (p[1] - a[1])*u[1], off = Math.abs((p[0] - a[0])*u[1] - (p[1] - a[1])*u[0]); if(off < tol && k > tol && k < l - tol) at.push(k); });
    at.sort((x, y)=> x - y); for(let i = 1; i < at.length; i++) if(at[i] - at[i - 1] > tol) split.push([[a[0] + u[0]*at[i - 1], a[1] + u[1]*at[i - 1]], [a[0] + u[0]*at[i], a[1] + u[1]*at[i]]]); });
  const key = p=> Math.round(p[0]/tol/10) + ',' + Math.round(p[1]/tol/10), cnt = new Map();
  split.forEach(([a, b])=>{ const k = key(a) + '>' + key(b), r = key(b) + '>' + key(a); if(cnt.get(r) > 0) cnt.set(r, cnt.get(r) - 1); else cnt.set(k, (cnt.get(k) || 0) + 1); });
  const left = split.filter(([a, b])=>{ const k = key(a) + '>' + key(b); if(cnt.get(k) > 0){ cnt.set(k, cnt.get(k) - 1); return true; } return false; });
  const used = new Set(), loops = [];
  left.forEach((e, i)=>{ if(used.has(i)) return; used.add(i); const L = [e[0]]; let cur = e;
    for(let n = 0; n < left.length; n++){ if(key(cur[1])===key(L[0])) break; const j = left.findIndex((f, k)=> !used.has(k) && key(f[0])===key(cur[1])); if(j < 0) break; used.add(j); cur = left[j]; L.push(cur[0]); }
    const Q = L.filter((p, k)=>{ const a = L[(k - 1 + L.length) % L.length], c = L[(k + 1) % L.length]; return Math.abs((p[0] - a[0])*(c[1] - p[1]) - (p[1] - a[1])*(c[0] - p[0])) > tol*Math.max(1, dist(a, c)); });
    if(Q.length >= 3) loops.push(Q); });
  return loops; }
// grow (d > 0) or shrink a simple polygon; each edge i moves by d[i] (or one d) along its outward normal, mitred corners.
// Same mitre rule as today's polyOffset, which also holds for a concave outline while no edge closes up.
function offsetPoly(P, d){ const n = P.length, sg = area2(P) > 0 ? 1 : -1, D = Array.isArray(d) ? d : P.map(()=> d);
  const L = P.map((p, i)=>{ const q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return { p:[p[0] + sg*dy/l*D[i], p[1] - sg*dx/l*D[i]], d:[dx/l, dy/l] }; });
  return P.map((_, i)=>{ const a = L[(i - 1 + n) % n], b = L[i], den = a.d[0]*b.d[1] - a.d[1]*b.d[0]; if(Math.abs(den) < 1e-9) return b.p.slice();
    const k = ((b.p[0] - a.p[0])*b.d[1] - (b.p[1] - a.p[1])*b.d[0])/den; return [a.p[0] + a.d[0]*k, a.p[1] + a.d[1]*k]; }); }

// ---------------- the solid ----------------
// axes of each outline: [u, v, pushed along]
const AX = { side:['z', 'y', 'x'], plan:['x', 'z', 'y'], front:['x', 'y', 'z'] }, ORDER = ['side', 'plan', 'front'];
function make(side, plan, front, opt){
  opt = opt || {}; const segs = opt.segs || 24, O = { side, plan, front }, poly = {};
  ORDER.forEach(k=>{ O[k] = O[k].map(L=> Array.isArray(L) ? { pts:L } : L); poly[k] = O[k].map(L=> loopPts(L, segs)); });
  const hasFil = k=> O[k].some(L=> L.fil && L.fil.some(r=> r > 0));
  const bb = P=>{ const u = P.flat().map(p=> p[0]), v = P.flat().map(p=> p[1]); return [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)]; };
  const box = { side:bb(poly.side), plan:bb(poly.plan), front:bb(poly.front) };
  const yLo = Math.max(box.side[2], box.front[2]), yHi = Math.min(box.side[3], box.front[3]);
  // cross-section at y: the plan clipped to the runs of the side (z) and the front (x) at y
  function cut(y){ return { Z:runsAt(poly.side, y), X:runsAt(poly.front, y) }; }
  function areaAt(y){ if(!(y > yLo - 1e-9 && y < yHi + 1e-9)) return 0; const { Z, X } = cut(Math.min(yHi - 1e-9, Math.max(yLo + 1e-9, y))); let a = 0;
    const pb = box.plan; X.forEach(x=> Z.forEach(z=>{
      if(x[0] <= pb[0] + 1e-7 && x[1] >= pb[1] - 1e-7 && z[0] <= pb[2] + 1e-7 && z[1] >= pb[3] - 1e-7){ a += O.plan.reduce((s, L)=> s + loopArea(L), 0); return; }   // nothing cuts the plan: exact arcs
      const R = rect(x[0], x[1], z[0], z[1]); poly.plan.forEach(P=> convexParts(P).forEach(T=>{ const c = clipConvex(T, R); if(c) a += Math.abs(area2(c)); })); })); return a; }
  // heights where the section changes form: every corner of side and front, and where a run end passes a plan corner or edge
  function breaks(y0, y1){ const Y = new Set([y0, y1]); ['side', 'front'].forEach(k=> poly[k].forEach(P=> P.forEach(p=>{ if(p[1] > y0 && p[1] < y1) Y.add(p[1]); })));
    let ys = [...Y].sort((a, b)=> a - b); const extra = [], pv = poly.plan.flat();
    for(let i = 1; i < ys.length; i++){ const a = ys[i - 1], b = ys[i]; if(b - a < 1e-9) continue; const e = 1e-7*(b - a), A = cut(a + e), B = cut(b - e);
      const ends = (RA, RB)=> RA.length===RB.length ? RA.flatMap((r, j)=> [[r[0], RB[j][0]], [r[1], RB[j][1]]]) : [];
      const zs = ends(A.Z, B.Z), xs = ends(A.X, B.X), at = (f, y)=> f[0] + (f[1] - f[0])*(y - a)/(b - a);
      const root = (f, c)=>{ if(Math.abs(f[1] - f[0]) < 1e-12) return; const y = a + (c - f[0])/(f[1] - f[0])*(b - a); if(y > a + 1e-9 && y < b - 1e-9) extra.push(y); };
      zs.forEach(f=> pv.forEach(p=> root(f, p[1]))); xs.forEach(f=> pv.forEach(p=> root(f, p[0])));
      // a corner of the clip box (x(y), z(y)) crossing a plan edge
      xs.forEach(fx=> zs.forEach(fz=> poly.plan.forEach(P=> P.forEach((p, k)=>{ const q = P[(k + 1) % P.length], ex = q[0] - p[0], ez = q[1] - p[1];
        // (x(y) - p) × e = 0 with x, z linear in y
        const g = y=> (at(fx, y) - p[0])*ez - (at(fz, y) - p[1])*ex, ga = g(a), gb = g(b); if(ga*gb < 0){ const y = a + ga/(ga - gb)*(b - a); const s = ((at(fx, y) - p[0])*ex + (at(fz, y) - p[1])*ez)/(ex*ex + ez*ez); if(s > -1e-9 && s < 1 + 1e-9) extra.push(y); } })))); }
    return [...new Set(ys.concat(extra))].sort((a, b)=> a - b); }
  // between breaks the section is quadratic in y, so Simpson's rule is exact there (for straight outlines)
  function volumeBetween(y0, y1){ y0 = Math.max(y0, yLo); y1 = Math.min(y1, yHi); if(!(y1 > y0)) return 0; const ys = breaks(y0, y1); let v = 0;
    for(let i = 1; i < ys.length; i++){ const a = ys[i - 1], b = ys[i], h = b - a; if(h < 1e-9) continue; const e = 1e-9*Math.max(1, h); v += h/6*(areaAt(a + e) + 4*areaAt((a + b)/2) + areaAt(b - e)); }
    return v/1e6; }
  function volume(){ return volumeBetween(yLo, yHi); }
  // depth at height y on the line x: the first run of inside going back from the front (as today's lsdD2.depthAt), and the total
  function depthAt(y, x){ x = x || 0; if(!runsAt(poly.front, y).some(r=> r[0] <= x && x <= r[1])) return { first:0, total:0 };
    const R = andRuns(runsAt(poly.side, y), runsAt(poly.plan, x, true)); return { first:R.length ? R[0][1] - R[0][0] : 0, total:R.reduce((s, r)=> s + r[1] - r[0], 0), runs:R }; }

  // ---- panels: each edge of each outline pushed through, cut by the other two outlines.
  // A face that two outlines both make (a flat front that is in the side and the plan) goes to the first of side, plan, front.
  function panels(){ const out = [], ext = { x:[Math.max(box.plan[0], box.front[0]), Math.min(box.plan[1], box.front[1])], y:[yLo, yHi], z:[Math.max(box.side[0], box.plan[2]), Math.min(box.side[1], box.plan[3])] };
    ORDER.forEach((A, ai)=>{ const [au, av, ae] = AX[A];
      poly[A].forEach(P=>{ const sg = area2(P) > 0 ? 1 : -1;
        P.forEach((p, i)=>{ const q = P[(i + 1) % P.length], L = dist(p, q); if(L < 1e-6) return; const du = (q[0] - p[0])/L, dv = (q[1] - p[1])/L, nIn = [-sg*dv, sg*du];   // inward normal (u, v)
          let pieces = [rect(0, L, ext[ae][0] - 1, ext[ae][1] + 1)];
          ORDER.forEach((B, bi)=>{ if(B===A || !pieces.length) return; const [bu, bv] = AX[B], eIsU = bu===ae, k = eIsU ? bv : bu, c0 = k===au ? p[0] : p[1], c1 = k===au ? du : dv, nk = k===au ? nIn[0] : nIn[1];
            let cl;   // convex clip regions in (s, l)
            if(Math.abs(c1) > 1e-9){ cl = poly[B].flatMap(convexParts).map(T=> T.map(pt=>{ const lv = eIsU ? pt[0] : pt[1], cv = eIsU ? pt[1] : pt[0]; return [(cv - c0)/c1, lv]; })); }
            else { const e = 1e-6*Math.sign(nk || 1), runs = c=> runsAt(poly[B], c, !eIsU); let R = runs(c0 + e); if(bi < ai) R = andRuns(R, runs(c0 - e));   // B makes this face too where it also holds the point just outside: then the face is B's
              cl = R.map(r=> rect(-1, L + 1, r[0], r[1])); }
            const nx = []; pieces.forEach(pc=> cl.forEach(C=>{ const c = clipConvex(pc, C); if(c) nx.push(c); })); pieces = nx; });
          pieces = pieces.map(pc=> clipConvex(pc, rect(0, L, -BIG, BIG))).filter(Boolean);
          const ar = pieces.reduce((s, pc)=> s + Math.abs(area2(pc)), 0); if(ar < 1e-3) return;
          const to3 = (s, l)=>{ const o = {}; o[au] = p[0] + du*s; o[av] = p[1] + dv*s; o[ae] = l; return [o.x, o.y, o.z]; };
          const n3 = {}; n3[au] = -nIn[0]; n3[av] = -nIn[1]; n3[ae] = 0; const normal = [n3.x, n3.y, n3.z];
          const loops2d = mergePieces(pieces);
          out.push({ from:A, edge:i, kind:kindOf(normal), normal, area:ar, axes:{ s:[au, av], l:ae, at:p, dir:[du, dv] }, loops2d, loops3d:loops2d.map(Lp=> Lp.map(([s, l])=> to3(s, l))), pieces:pieces.map(pc=> pc.map(([s, l])=> to3(s, l))) }); }); }); });
    return out; }
  function kindOf(n){ const [x, y, z] = n, m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    if(Math.abs(z)===m) return z > 0 ? 'front' : 'back'; if(Math.abs(y)===m) return y < 0 ? 'bottom' : 'top'; return x < 0 ? 'sideL' : 'sideR'; }
  // the panels close the solid when the flux of (x, y, z)/3 through them equals the volume
  function check(){ const P = panels(); let v = 0; P.forEach(f=> f.pieces.forEach(pc=>{ let a = 0;
      // area of a planar 3D polygon by triangle fan
      for(let i = 1; i + 1 < pc.length; i++){ const u = [0, 1, 2].map(k=> pc[i][k] - pc[0][k]), w = [0, 1, 2].map(k=> pc[i + 1][k] - pc[0][k]), cr = [u[1]*w[2] - u[2]*w[1], u[2]*w[0] - u[0]*w[2], u[0]*w[1] - u[1]*w[0]]; a += Math.hypot(...cr)/2; }
      // centroid weighted properly: n·x is constant over a plane face, so any point on it will do
      v += a*(f.normal[0]*pc[0][0] + f.normal[1]*pc[0][1] + f.normal[2]*pc[0][2])/3; }));
    const poly0 = ORDER.some(hasFil) ? volumeFaceted() : volume();
    return { vol:poly0, fromPanels:v/1e6, diff:v/1e6 - poly0, panels:P.length }; }
  // volume of the faceted solid (arcs as `segs` pieces), for the panel check
  function volumeFaceted(){ const strip = k=> O[k].map(L=> ({ pts:loopPts(L, segs) })); return make(strip('side'), strip('plan'), strip('front'), opt).volume(); }
  return { kind:'three-outlines', outlines:O, poly, box, yLo, yHi, areaAt, volume, volumeBetween, depthAt, panels, check, volumeFaceted, meta:opt.meta || {} };
}
  return { make, offsetPoly, area2, clipConvex, convexParts, isConvex, runsAt };
})();
const lsdBody = (()=>{
  const VIEWS = ['front', 'side', 'top'], AXIS = { side:'x', top:'y', front:'z' }, NM = { front:'Front shape', side:'Side shape', top:'Top shape' }, DIM = { front:'depth', side:'width', top:'height' };
  const sub = (a, b)=> [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b)=> a[0]*b[0] + a[1]*b[1] + a[2]*b[2], cross = (a, b)=> [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]], unit = a=>{ const l = Math.hypot(...a) || 1; return a.map(v=> v/l); };
  // ---- sums in the record: numbers, names, + - * / and brackets. No code is run
  function sum(x, env){ if(typeof x==='number') return x; const T = String(x).match(/\d+\.?\d*(?:e-?\d+)?|\.\d+|[a-z]\w*|[-+*/()]/gi) || []; let i = 0;
    const atom = ()=>{ const k = T[i++]; if(k==='-') return -atom(); if(k==='+') return atom(); if(k==='('){ const v = add(); if(T[i++]!==')') throw Error('sum'); return v; } if(/^[\d.]/.test(k || '')) return +k; if(k && Object.prototype.hasOwnProperty.call(env, k)) return env[k]; throw Error('sum'); };
    const mul = ()=>{ let v = atom(); while(T[i]==='*' || T[i]==='/') v = T[i++]==='*' ? v*atom() : v/atom(); return v; }, add = ()=>{ let v = mul(); while(T[i]==='+' || T[i]==='-') v = T[i++]==='+' ? v + mul() : v - mul(); return v; };
    const v = add(); if(i < T.length || !isFinite(v)) throw Error('sum'); return v; }
  // the record's planes are drawn as you look at them: side from the right (front on the left), top from above (back at the top)
  const toRec = { front:p=> [p[0], p[1]], side:p=> [-p[0], p[1]], top:p=> [p[0], -p[1]] };   // its own inverse
  const REC = { front:['width', 'height'], side:['depth', 'height'], top:['width', 'depth'] };
  // outlines as shares of the outside size, each centred on 0, anticlockwise as drawn: { front, side, top }, null where the box is straight
  const memo = new Map(), keep = (k, f)=>{ if(memo.has(k)) return memo.get(k); const v = f(); if(memo.size > 160) memo.delete(memo.keys().next().value); memo.set(k, v); return v; };
  function parse(str){ if(!str) return {}; return keep('p' + str, ()=>{ const o = {}; try{ const R = JSON.parse(str); (R.steps || []).forEach(s=>{ const w = s && s.with; if(s.off || s.type!=='common' || !w || w.type!=='outline' || !VIEWS.includes(w.plane) || !(w.pts || []).length) return;
      const P = w.pts.map(p=> toRec[w.plane]([sum(p.x, { width:1, height:1, depth:1 }), sum(p.y, { width:1, height:1, depth:1 })])); if(P.length > 2 && P.length < 60) o[w.plane] = P; }); }catch(e){ return { bad:true }; } return o; }); }
  const r6 = v=> +v.toFixed(6);
  function pack(O){ const steps = []; let id = 2; VIEWS.forEach(v=>{ if(!O[v]) return; const n = REC[v], P = O[v].map(p=> toRec[v](p)), A = lsdShape.area2(P); if(A < 0) P.reverse();
      steps.push({ id:'s' + id++, type:'common', name:NM[v], with:{ type:'outline', plane:v, pts:P.map((p, i)=> ({ id:'p' + (i + 1), x:n[0] + '*' + r6(p[0]), y:n[1] + '*' + r6(p[1]) })), depth:DIM[v] } }); });
    return steps.length ? JSON.stringify({ v:1, steps, next:id }) : ''; }
  // an outline that is just the full rectangle says nothing
  const plain = P=> !P || P.length===4 && P.every(p=> Math.abs(Math.abs(p[0]) - 0.5) < 1e-5 && Math.abs(Math.abs(p[1]) - 0.5) < 1e-5);
  // points on a straight run, doubled points
  function tidy(P){ let Q = P.filter((p, i)=> Math.hypot(p[0] - P[(i + 1)%P.length][0], p[1] - P[(i + 1)%P.length][1]) > 1e-4); return Q.filter((p, i)=>{ const a = Q[(i + Q.length - 1)%Q.length], c = Q[(i + 1)%Q.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return Math.abs((p[0] - a[0])*(c[1] - a[1]) - (p[1] - a[1])*(c[0] - a[0]))/l > 1e-5; }); }
  // each outline fills the box again: how much the outside size has to change, and the outlines as shares of the new size
  function fit(O){ const ext = { width:[-0.5, 0.5], height:[-0.5, 0.5], depth:[-0.5, 0.5] }, on = { front:['width', 'height'], side:['depth', 'height'], top:['width', 'depth'] }, k = {}, m = {};
    Object.keys(ext).forEach(a=>{ let lo = -0.5, hi = 0.5; VIEWS.forEach(v=>{ const i = on[v].indexOf(a); if(i < 0 || !O[v]) return; const q = O[v].map(p=> p[i]); lo = Math.max(lo, Math.min(...q)); hi = Math.min(hi, Math.max(...q)); }); VIEWS.forEach(v=>{ const i = on[v].indexOf(a); if(i < 0 || !O[v]) return; const q = O[v].map(p=> p[i]); if(O[v].grow){ lo = Math.min(...q); hi = Math.max(...q); } }); k[a] = hi - lo; m[a] = (hi + lo)/2; });
    const N = {}; VIEWS.forEach(v=>{ if(!O[v]) return; const P = tidy(O[v].map(p=> p.map((c, i)=> (c - m[on[v][i]])/k[on[v][i]]))); if(!plain(P)) N[v] = P; }); return { O:N, k, m }; }
  // ---- the solid
  const mm = (O, W, H, D, t)=> ({ front:(O.front || [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]).map(p=> [p[0]*W, (p[1] + 0.5)*H - t]), side:(O.side || [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]).map(p=> [p[0]*D, (p[1] + 0.5)*H - t]), top:(O.top || [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]).map(p=> [p[0]*W, p[1]*D]) });
  const crossSeg = (a, b, c, d)=>{ const o = (p, q, r)=> (q[0] - p[0])*(r[1] - p[1]) - (q[1] - p[1])*(r[0] - p[0]); return o(a, b, c)*o(a, b, d) < 0 && o(c, d, a)*o(c, d, b) < 0; };
  const simple = P=> !P.some((a, i)=> P.some((c, j)=> j > i + 1 && !(i===0 && j===P.length - 1) && crossSeg(a, P[(i + 1)%P.length], c, P[(j + 1)%P.length])));
  // room for the board: every side of the inside outline must still be there, at least `min` long
  function inset(P, t, min){ const Q = lsdShape.offsetPoly(P, -t); for(let i = 0; i < P.length; i++){ const j = (i + 1)%P.length, ax = P[j][0] - P[i][0], ay = P[j][1] - P[i][1], l = Math.hypot(ax, ay), s = ((Q[j][0] - Q[i][0])*ax + (Q[j][1] - Q[i][1])*ay)/l; if(!(s > min)) return null; } return simple(P) && simple(Q) ? Q : null; }
  function solid(str, W, H, D, t){ return keep(['g', W.toFixed(4), H.toFixed(4), D.toFixed(4), t, str].join('|'), ()=>{ const O = parse(str), out = mm(O, W, H, D, t), inn = {}; let bad = !!O.bad; VIEWS.forEach(v=>{ inn[v] = inset(out[v], t, 1); if(!inn[v]) bad = true; });
    if(bad) return { bad:true, out, O }; const S = lsdShape.make([inn.side], [inn.top], [inn.front]), n = VIEWS.filter(v=> O[v]); return { O, W, H, D, t, out, inn, S, n:n.length, axis:n.length > 1 ? '' : AXIS[n[0] || 'top'] }; }); }
  const geo = b=> b.geoT || solid(b.body, b.W, b.H, b.D, b.t);
  // ---- the boards. A straight run of boards is covered by its two ends; every other joint is mitred
  function boards(b){ const G = geo(b); return G.bad ? [] : G.boards || (G.boards = mkBoards(G)); }
  function mkBoards(G){ const t = G.t, Out = lsdShape.make([G.out.side], [G.out.top], [G.out.front]), F = Out.panels(), ax = { x:0, y:1, z:2 }[G.axis], cap = f=> G.axis && Math.abs(f.normal[ax]) > 0.999, L = [];
    F.forEach(f=>{ const n = unit(f.normal), up = Math.abs(n[1]) > 0.98 ? [0, 0, n[1] > 0 ? -1 : 1] : [0, 1, 0], u = unit(cross(up, n)), v = cross(n, u);
      f.loops3d.forEach(P3=>{ const o = [0, 0, 0].map((_, i)=> n[i]*dot(n, P3[0])); let P = P3.map(p=> [dot(sub(p, o), u), dot(sub(p, o), v)]); if(lsdShape.area2(P) < 0){ P.reverse(); P3 = P3.slice().reverse(); }
        const E = P.map((p, i)=>{ const q3 = P3[(i + 1)%P.length], m = P3[i].map((c, k)=> (c + q3[k])/2), e = unit(sub(q3, P3[i])), inw = cross(n, e); let best = null;
          F.forEach(g=>{ if(g===f) return; const ng = unit(g.normal), c = dot(ng, n); if(Math.abs(c) > 0.9999 || Math.abs(dot(ng, e)) > 1e-4) return; g.loops3d.forEach(Lp=> Lp.forEach((a, k)=>{ const d = sub(Lp[(k + 1)%Lp.length], a), l = Math.hypot(...d); if(l < 1e-6) return; const w = sub(m, a), s = dot(w, d)/l; if(s < -0.01 || s > l + 0.01) return; const off = Math.hypot(...sub(w, d.map(x=> x*s/l))); if(off < 0.02 && (!best || off < best.off)) best = { off, g, ng, c }; })); });
          if(!best) return { th:Math.PI/2, dO:0, dI:t, dU:t, lost:true }; const ang = Math.acos(Math.max(-1, Math.min(1, best.c))), th = dot(inw, best.ng) < 0 ? Math.PI - ang : Math.PI + ang;
          const d = t/Math.tan(th/2); if(cap(f)) return { th, g:best.g, dO:0, dI:0, dU:d, lap:'over' }; if(cap(best.g)) return { th, g:best.g, dO:t, dI:t, dU:t, lap:'stop' }; return { th, g:best.g, dO:0, dI:d, dU:d }; });
        const outer = lsdShape.offsetPoly(P, E.map(e=> -e.dO)), inner = lsdShape.offsetPoly(P, E.map(e=> -e.dI)), cut = lsdShape.offsetPoly(P, E.map(e=> -Math.min(e.dO, e.dI))), use = lsdShape.offsetPoly(P, E.map(e=> -e.dU));
        L.push({ f, from:f.from + ':' + f.edge, n, u, v, o, P, E, outer, inner, cut, use, area:Math.abs(lsdShape.area2(P)), cap:cap(f) }); }); });
    // the biggest board that looks each way carries that side's name
    const dir = { front:[0, 0, 1], back:[0, 0, -1], sideL:[-1, 0, 0], sideR:[1, 0, 0], top:[0, 1, 0], bottom:[0, -1, 0] }; Object.keys(dir).forEach(k=>{ let best = null; L.forEach(B=>{ if(B.kind) return; const c = dot(B.n, dir[k]); if(c > 0.72 && (!best || B.area*c > best.s)) best = { B, s:B.area*c }; }); if(best) best.B.kind = k; });
    let no = 7; L.forEach(B=>{ if(!B.kind){ B.kind = 'angled'; B.no = no++; } else B.no = { front:1, back:2, sideL:3, sideR:4, top:5, bottom:6 }[B.kind]; }); L.sort((a, c)=> a.no - c.no); return L; }
  const pt3 = (B, q, z)=> [0, 1, 2].map(i=> B.o[i] + B.u[i]*q[0] + B.v[i]*q[1] - B.n[i]*(z || 0));
  // the wood of the boards, worked out from their own shapes (mm³): it must be the outside less the inside
  function wood(b){ return boards(b).reduce((s, B)=>{ const mid = B.outer.map((p, i)=> [(p[0] + B.inner[i][0])/2, (p[1] + B.inner[i][1])/2]), a = P=> Math.abs(lsdShape.area2(P)); return s + (a(B.outer) + 4*a(mid) + a(B.inner))*geo(b).t/6; }, 0); }
  const KIND = { front:'front', back:'back', left:'sideL', right:'sideR', top:'top', bottom:'bottom' };
  const board = (b, F)=> boards(b).find(B=> B.kind===KIND[F]) || null;
  // one side in the terms the driver and port layout uses (see shpFace): across as seen from outside, and up from the floor
  function face(b, F){ const B = board(b, F); if(!B) return null; const t = geo(b).t, i = F==='left' || F==='right' ? 2 : 0, lev = F==='top' || F==='bottom', vy = lev ? 1 : B.v[1];
    // the plane point at x (or z) = 0 and height 0: across counts from there
    const sv = y=> lev ? y : (y - t - B.o[1] - 0)/vy, a00 = lev ? 0 : -(B.o[i] + B.v[i]*sv(t))/(B.u[i] || 1), q = (a, y)=>{ const v = sv(y); return [a + a00, v]; }, x0 = Math.min(...B.cut.map(p=> p[0])), y0 = Math.min(...B.cut.map(p=> p[1])), nm = { front:'front baffle', back:'back', left:'left side', right:'right side', top:'top', bottom:'bottom' }[F];
    return { F, B, cap:true, name:nm, poly:B.use.map(p=> [p[0] - a00, lev ? p[1] : B.o[1] + p[1]*vy + t]), pan:(a, y)=>{ const p = q(a, y); return [p[0] - x0, p[1] - y0]; }, nO:B.n, at:o=>{ const p = pt3(B, q(o.x, o.y)); return [p[0], p[1] + t, p[2]]; }, hole:o=> q(o.x, o.y), flat:B.n.some(c=> c > 0.9999 || c < -0.9999) }; }
  // ---- the box
  const nomin = (b, w, h, d, t)=> Object.assign(b, { w, h, d, W:w + 2*t, H:h + 2*t, D:d + 2*t, WF:w + 2*t, dT:d, t });
  function size(V, s, t){ const Pr = s.prop==='custom' ? [+s.rH || 1.6, +s.rD || 0.8] : BOX_PROPS[s.prop] || BOX_PROPS.golden, rH = Math.max(0.3, Pr[0]), rD = Math.max(0.2, Pr[1]), str = s.body || ''; V = Math.max(1, isFinite(V) ? V : 1);
    return Object.assign({}, keep(['b', V, rH, rD, t, str].join('|'), ()=>{ const at = w=> solid(str, w + 2*t, rH*w + 2*t, rD*w + 2*t, t), vol = w=>{ const G = at(w); return G.bad ? 0 : G.S.volume(); }; let w = Math.cbrt(V*1e6/(rH*rD)), v = vol(w), k = 0;
      while(!(v > 0) && k++ < 40){ w *= 1.15; v = vol(w); } const tooThick = !(v > 0);   // too small for its boards: the smallest one that can be made
      if(!tooThick) for(k = 0; k < 30 && Math.abs(v/V - 1) > 1e-10; k++){ const w2 = w*Math.cbrt(V/v), v2 = vol(w2); if(!(v2 > 0)) break; w = w2; v = v2; }
      const b = nomin({ shape:'own', body:str, k:1, r:0, V0:V }, w, rH*w, rD*w, t), G = at(w); if(tooThick || G.bad) b.bad = true; else if(v > V*1.002) b.small = v; dress(b); return b; })); }
  // what the rest of the app reads: the inside width of the front, the back, and how the box is measured
  function dress(b){ const G = geo(b); b.wF = b.w; b.wB = b.w; if(G.bad) return b; const f = face(b, 'front'), k = face(b, 'back'), wd = q=>{ const x = q.poly.map(p=> p[0]); return Math.max(...x) - Math.min(...x); }; if(f){ b.wF = wd(f); const x = f.B.outer.map(p=> p[0]); b.WF = Math.max(...x) - Math.min(...x); } if(k) b.wB = wd(k); b.noFront = !f; b.lean = !!(f && !f.flat); return b; }
  // chambers above the woofer's: the outline belongs to the whole box, so the size is found with them in it
  function stack(b, run){ let h0 = b.h, w = b.w, d = b.d, hT = b.hT || b.h*1.4, o = null; const V = b.V0, t = b.t, R = b.h/b.w, Q = b.d/b.w;
    for(let i = 0; i < 40; i++){ o = nomin(Object.assign({}, b), w, h0, d, t); const G = solid(b.body, w + 2*t, hT + 2*t, d + 2*t, t); if(G.bad){ hT *= 1.1; w *= 1.05; h0 = R*w; d = Q*w; if(i===39) return Object.assign(b, { bad:true }); continue; } o.geoT = G; run(o); const v = G.S.volumeBetween(0, h0), e = Math.abs(o.h/hT - 1) + Math.abs(v/V - 1); hT = o.h; if(e < 1e-7) break; w *= Math.cbrt(V/v); h0 = R*w; d = Q*w; }
    delete o.geoT; nomin(o, o.w, o.h, o.d, t); Object.keys(b).forEach(k=> delete b[k]); return dress(Object.assign(b, o)); }
  const areaAt = (b, y)=>{ const G = geo(b); return G.bad ? b.w*b.d : G.S.areaAt(Math.min(G.S.yHi - 0.01, Math.max(G.S.yLo + 0.01, y))); };
  const inside = (b, x, y, z)=>{ const I = geo(b).inn; return polyIn(I.front, x, y) && polyIn(I.side, z, y) && polyIn(I.top, x, z); };
  // the level cut at a height, as outlines in (x, z)
  function level(b, y){ const G = geo(b), Z = lsdShape.runsAt(G.S.poly.side, y), X = lsdShape.runsAt(G.S.poly.front, y), out = []; X.forEach(x=> Z.forEach(z=>{ const R = [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]]; lsdShape.convexParts(G.inn.top).forEach(T=>{ const c = lsdShape.clipConvex(T, R); if(c && Math.abs(lsdShape.area2(c)) > 1) out.push(c); }); })); return out; }
  // how far the front stands back from the frontmost point, at a height (mm, outside)
  function back(b, y){ const G = geo(b), Z = G.bad ? [] : lsdShape.runsAt(G.S.poly.side, Math.min(G.S.yHi - 0.01, Math.max(G.S.yLo + 0.01, y - G.t))); return Z.length ? Math.max(0, G.D/2 - G.t - Z[Z.length - 1][1]) : 0; }
  // the same outlines as a printed shell: walls t thick, and tf where a side faces the front
  function shell(str, W, H, D, t, tf){ return keep(['s', W, H, D, t, tf, str].join('|'), ()=>{ const O = parse(str), out = mm(O, W, H, D, 0), inn = {}; if(O.bad || !(W > 2*t + 5 && H > 2*t + 5 && D > t + tf + 5)) return null;
    for(const v of VIEWS){ const P = out[v], sg = lsdShape.area2(P) > 0 ? 1 : -1, E = P.map((p, i)=>{ const q = P[(i + 1)%P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { l, n:v==='side' ? sg*(q[1] - p[1])/l : v==='top' ? -sg*(q[0] - p[0])/l : 0 }; }), M = E.reduce((m, e)=> e.n > 0.72 && e.l*e.n > (m ? m.l*m.n : 0) ? e : m, null), a0 = M ? Math.acos(Math.min(1, M.n)) : 0;
      const room = T=>{ const Q = lsdShape.offsetPoly(P, T.map(x=> -x)); return !simple(P) || !simple(Q) || P.some((p, i)=>{ const j = (i + 1)%P.length; return !((Q[j][0] - Q[i][0])*(P[j][0] - p[0]) + (Q[j][1] - Q[i][1])*(P[j][1] - p[1]) > 0); }) ? null : Q; };
      // a rounded corner eases from the front plate to the wall
      inn[v] = room(E.map(e=> e.n > 0.72 ? tf : t)) || room(E.map(e=> t + (tf - t)*Math.max(0, 1 - Math.abs(Math.acos(Math.max(-1, Math.min(1, e.n))) - a0)/1.2))); if(!inn[v]) return null; }
    const S = o=> lsdShape.make([o.side], [o.top], [o.front]); return { out, inn, O:S(out), I:S(inn) }; }); }
  return { VIEWS, shell, parse, pack, fit, plain, tidy, solid, inset, geo, boards, board, face, wood, size, stack, areaAt, inside, level, back, pt3, sum, toRec, REC };
})();
