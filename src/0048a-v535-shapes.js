// ==== v0.535 four new sheet shapes: tapered tower, cut corners, stepped front, hexagon
// Each one is a straight prism like the older shapes: an inner outline (boxProfile) run along one axis. 'z' is new: the front view, run from back to front.
const SHP_NEW = { taper:'tapered', cut:'cut-corner', step:'stepped', hex:'hexagonal', own:'reshaped' };
const SHP_NM = { slope:'sloped', splay:'splayed', round:'rounded', taper:'tapered', cut:'cut-corner', step:'stepped', hex:'hexagonal', own:'reshaped', front:'reshaped', plan:'reshaped' };
function shpNew(b){ return !!(b && SHP_NEW[b.shape]); }
const shpK = s=> Math.min(0.98, Math.max(0.3, (+s.taperW || 65)/100)), shpC = (s, t)=> Math.max(8, (+s.cutC || 50) - t*(2 - Math.SQRT2)), shpD = s=> Math.max(Math.ceil(1.5*(+s.t || 18)), Math.min(200, +s.stepD || 40));   // never less than one and a half boards, or its mitred board cannot be cut
// panels that cannot carry a driver, a port or a passive radiator on a shape, and why
const SHP_OFF = { taper:{ left:1, right:1, why:'the leaning sides of a tapered box' }, hex:{ left:1, right:1, why:'the angled sides of a hexagonal box' } };
function shpFaces(s){ const q = s && SHP_OFF[s.shape]; if(!q) return s; let o = s; ['wFace','tFace','mFace','uFace','bFace','prFace','ptFace'].forEach(k=>{ if(q[s[k]] || (k==='ptFace' && s[k]==='lr')){ if(o===s) o = Object.assign({}, s); o[k] = 'front'; } }); return o; }
function shpFaceNote(s, n){ if(s.shape==='own') return; if(s.shape==='step' && shpD(s) > +s.stepD) n.push(['', `The step is ${shpD(s)} mm deep: with ${s.t} mm board it cannot be less.`]); if(SHP_NEW[s.shape] && s.edgeR > 0) n.push(['', `The 3D solve of a ${SHP_NM[s.shape]} front takes its edges as square; the roundover is in the quick estimate only.`]); const q = s && SHP_OFF[s.shape]; if(!q) return; const nm = { wFace:'woofer', tFace:'tweeter', mFace:'midrange', uFace:'upper midrange', bFace:'bass woofer', prFace:'passive radiator', ptFace:'port' }, bad = Object.keys(nm).filter(k=> (q[s[k]] || (k==='ptFace' && s[k]==='lr')) && (k!=='prFace' || s.pType==='pr') && (k!=='ptFace' || s.pType==='round')); if(!bad.length) return;
  n.push(['warn', `Nothing can be mounted on ${q.why}, so the ${bad.map(k=> nm[k]).join(' and the ')} ${bad.length > 1 ? 'are' : 'is'} on the front.`, ['Put it on the front', o=>{ bad.forEach(k=>{ o[k] = 'front'; }); }]]); }
// inside volume (mm³) of a shape for an inside width, height and depth. up: the height above the step
function shpVol(k, s, t, w, h, d, up){ return k==='taper' ? w*h*d*(1 + shpK(s))/2 : k==='cut' ? (w*d - shpC(s, t)**2)*h : k==='hex' ? (w + d/Math.sqrt(12))*d*h : w*(h*d - shpD(s)*up); }
// the outside-to-average factor used to start a resize
// a stepped box as the 3D solve of the inside and outside takes it: the side profile of the woofer's chamber and of the whole box, depths from the front, heights from the floor
function shpSolid(t, d, s){ const b = d && d.box, T = +s.t || 18; if(ownBox(b)){ const q = ownSolver(b, T); return q.kind==='side' ? Object.assign({ id:t }, q) : null; } if(!b || b.shape!=='step') return null; const P = boxProfile(b).pts, x0 = b.d/2 + T, at = Q=> Q.map(q=> [x0 - q[0], q[1] + T]), w0 = b.wY0 || 0, I = b.hW ? polyClipV(P, w0 || null, w0 + b.hW) : P;
  const tidy = Q=> Q.filter((q, i)=>{ const p = Q[(i + Q.length - 1)%Q.length], n = Q[(i + 1)%Q.length]; return Math.abs((q[0] - p[0])*(n[1] - q[1]) - (q[1] - p[1])*(n[0] - q[0])) > 1e-6; });
  return { id:t, t:T, W:b.W, wi:b.w, H:b.H, D:b.D, inner:at(tidy(I)), outer:at(polyOffset(P, T)), ys:[], portY:null }; }
function shpAf(s){ return s.shape==='taper' ? (1 + shpK(s))/2 : s.shape==='hex' ? 0.75 : 1; }
// size a new shape for a net volume, with room for its drivers. top: what stands above the woofer on the front: { h: the drivers' room, n: how many, w: the widest, z: chambers of their own }
function boxShapeNew(VbL, s, fd, t, N, below, hMin, top){ if(s.shape==='own') return lsdBody.size(VbL, s, t); const k = s.shape, V = Math.max(1, isFinite(VbL) ? VbL : 1)*1e6, prop = s.prop || 'golden', T = top || { h:0, n:0, w:0, z:0 }; fd = fd || 0;
  const R = prop==='custom' ? [Math.max(0.3, s.rH || 1.6), Math.max(0.2, s.rD || 0.8)] : (BOX_PROPS[prop] || BOX_PROPS.golden), sd = shpD(s), c = shpC(s, t), kt = shpK(s), dNeed = drvDepMin(s, t);
  const lower = N*(fd + 15) + 30 + (below || 0), room = T.h ? T.h + 10*T.n + 24 + t : 0;   // the least height for the woofers, and for what stands above the step
  let hNeed = Math.max(fd + 30, N > 1 || below || T.h || k==='step' ? lower : 0, hMin || 0);
  const upOf = h=> T.z && !T.h ? 0 : Math.max(room, 0.25*h, 60 + t);   // with a chamber of their own above, the step sits on the woofer's chamber
  if(k==='step') hNeed = Math.max(hNeed, lower + upOf(0), T.z && !T.h ? lower : lower/0.75);
  const dMin = Math.max(60, fd*0.55, dNeed, k==='step' ? sd + 70 : 0, k==='cut' ? c + 40 : 0), vol = (w, h, d)=> shpVol(k, s, t, w, h, d, k==='step' ? upOf(h) : 0);
  const wMin = h=>{ if(k==='cut') return fd + 30 + 2*c; if(k!=='taper') return fd + 30; const at = y=> 1 - (1 - kt)*Math.min(1, Math.max(0, y/h));
    return Math.max((fd + 30)/at(T.h ? h - 12 - T.h - 10*T.n : N > 1 ? h : 0.66*h + fd/2), T.n && T.w ? (T.w + 24)/at(h - 12) : 0); };
  const solve = (f, lo, hi)=>{ for(let i = 0; i < 70; i++){ const m = (lo + hi)/2; if(f(m) < V) lo = m; else hi = m; } return (lo + hi)/2; };
  let w, h, d, small = 0;
  // hexagon: here w is one face. Six equal faces when the volume allows; in a small box the front keeps the woofer's width and the angled sides get shorter. The corners stay at 120°
  if(k==='hex'){ const r3 = Math.sqrt(3); w = solve(q=> vol(q, Math.max(2*R[0]*q, hNeed), r3*q), 1, 9000); h = Math.max(2*R[0]*w, hNeed); d = r3*w; if(w < fd + 30){ w = fd + 30; h = Math.max(hNeed, Math.min(h, V/vol(w, 1, dMin))); d = Math.min(r3*w, solve(q=> vol(w, h, q), 1, 9000)); if(d < dMin){ d = dMin; h = Math.max(hNeed, V/vol(w, 1, d)); } else if(d > r3*w - 0.01) h = V/vol(w, 1, d); if(vol(w, h, d) > V*1.002) small = 1; } }
  else { w = solve(q=> vol(q, R[0]*q, R[1]*q), 1, 9000); h = Math.max(R[0]*w, hNeed); w = Math.max(w, wMin(h)); h = Math.max(R[0]*w, hNeed);
    const deep = ()=> solve(q=> vol(w, h, q), 1, 20000); d = deep();
    if(d < dMin){ d = dMin; h = solve(q=> vol(w, q, d), 1, 20000); if(h < hNeed || h < fd + 30){ h = Math.max(hNeed, fd + 30); w = Math.max(wMin(h), solve(q=> vol(q, h, dMin), 1, 9000)); d = deep(); if(d < dMin - 0.5) small = 1; d = Math.max(d, dMin); } else for(let i = 0; i < 12 && w < wMin(h); i++){ w = wMin(h); h = Math.max(hNeed, solve(q=> vol(w, q, d), 1, 20000)); } if(vol(w, h, d) > V*1.002) small = 1; } }
  const b = { shape:k, k:1, r:0, w, h, d, wF:k==='cut' ? w - 2*c : w, dT:d }; if(small) b.small = vol(w, h, d)/1e6;
  if(k==='taper'){ b.k = kt; b.wT = w*kt; } if(k==='cut') b.c = c; if(k==='hex'){ b.wB = w; b.w = w + d/Math.sqrt(3); } if(k==='step'){ b.sd = sd; b.ys = h - upOf(h); }
  return boxOuter(b, t); }
// the inside outline of a new shape
function shpProfile(b){ if(ownBox(b)) return ownProfile(b); const hd = b.d/2, hw = b.w/2;
  if(b.shape==='taper') return { axis:'z', len:b.d, pts:[[-hw, 0], [hw, 0], [b.wT/2, b.h], [-b.wT/2, b.h]], kind:['bottom','sideR','top','sideL'] };
  if(b.shape==='cut') return { axis:'y', len:b.h, pts:[[-b.wF/2, hd], [b.wF/2, hd], [hw, hd - b.c], [hw, -hd], [-hw, -hd], [-hw, hd - b.c]], kind:['front','facetR','sideR','back','sideL','facetL'] };
  if(b.shape==='hex') return { axis:'y', len:b.h, pts:[[-b.wF/2, hd], [b.wF/2, hd], [hw, 0], [b.wF/2, -hd], [-b.wF/2, -hd], [-hw, 0]], kind:['front','facetR','rearR','back','rearL','facetL'] };
  if(!(b.ys < b.h - 1)) return { axis:'x', len:b.w, pts:[[hd, 0], [hd, b.h], [-hd, b.h], [-hd, 0]], kind:['front','top','back','bottom'] };
  return { axis:'x', len:b.w, pts:[[hd, 0], [hd, b.ys], [hd - b.sd, b.ys], [hd - b.sd, b.h], [-hd, b.h], [-hd, 0]], kind:['front','step','front2','top','back','bottom'] }; }
// inside area of a level cut (mm²) at y above the floor of the woofer's chamber
function shpArea(b, h0, y){ return ownBox(b) ? lsdBody.areaAt(b, y) : b.shape==='taper' ? b.d*Math.max(0, shpWide(b, h0, y)) : b.shape==='cut' ? b.w*b.d - b.c*b.c : b.shape==='hex' ? b.d*(b.w + b.wF)/2 : b.w*(b.d - (y > b.ys ? b.sd : 0)); }
function shpWide(b, h0, y){ return b.w - (b.w - b.wT)*y/h0; }
// a tapered box with chambers above the woofer's: the sides run straight from the floor to the top, so the woofer's chamber takes only its share of the taper and keeps its volume
function shpHead(b, k, dMin, run, again){ const h0 = b.h, A = b.w*(1 + k)/2; let q = k, o = null; for(let i = 0; i < 24; i++){ const w = 2*A/(1 + q); o = Object.assign({}, b, { w, wF:w, wT:w*q }); run(o); const n = 1 - (1 - k)*h0/o.h; if(Math.abs(n - q) < 1e-5) break; q = n; }
  const need = Math.max(0, ...o.ch.flatMap(z=> z.roles.map(r=> (mntSp(mntUpDrv(r)) || 0) + 26))); if(!again && o.wT < need){ const f = Math.min(need/o.wT, Math.max(1, b.d/dMin)); if(f > 1.002){ b.w *= f; b.d /= f; return shpHead(b, k, dMin, run, true); } }   // wider and shallower, so that the drivers fit near the top
  return Object.assign(b, o); }
// the size of a drawn box as seen by the sound: '' for the older shapes. Millimetres, outside
function shpSig(b, t){ if(!shpNew(b)) return ''; if(ownBox(b)) return ownSig(b, t); const r = v=> Math.round(v*10)/10, Q = polyOffset(boxProfile(b).pts, t);
  if(b.shape==='taper') return 'taper:' + r(Q[2][0] - Q[3][0]); if(b.shape==='cut') return `cut:${r(b.W)}:${r(Q[2][0] - Q[1][0])}`; if(b.shape==='hex') return `hex:${r(b.W)}:${r(Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]))}`; return b.ys < b.h - 1 ? `step:${r(2*t + b.ys)}:${r(b.sd)}` : ''; }
// the outline the edges of the front make, for the quick estimate: a tapered front is a trapezium; a cut or angled corner is an edge spread over its width
let SHP_BAF = '';
function shpWith(sig, fn){ const was = SHP_BAF; SHP_BAF = sig || ''; try{ return fn(); }finally{ SHP_BAF = was; } }
function shpRing(sig, W, H, x, y, a){ const p = sig.split(':'), v = p.slice(1).map(Number), hw = W/2, E = [], N = 24; if(p[0]==='step') return null; if(p[0]==='front') return ownRing(v, x, y, a);
  const T = p[0]==='taper' ? v[0]/2 : hw, C = [[-hw, -H/2], [hw, -H/2], [T, H/2], [-T, H/2]], sp = p[0]==='plan' ? Math.max(0, ...v.map((q, i)=> i%2 || i < 2 ? 0 : v[i] - v[i - 2])) : p[0]==='cut' ? v[1]*Math.SQRT2 : p[0]==='hex' ? v[1] : 0;
  C.forEach((A, i)=>{ const B = C[(i + 1)%4], ex = B[0] - A[0], ey = B[1] - A[1], L = Math.hypot(ex, ey), off = Math.abs((x - A[0])*ey - (y - A[1])*ex)/L; for(let j = 0; j < N; j++){ const u = (j + 0.5)/N, d = Math.hypot(A[0] + ex*u - x, A[1] + ey*u - y) || 1; E.push({ d:d/1000, sp:0.002 + (i % 2 ? sp/1000 : 0), w:off/d*L/N/d }); } }); E.a = a || 0; return E; }
// the same shape for the 3D solve of the front, in metres
function shpBody(sig, W, H, D){ if(!sig) return null; const p = sig.split(':'), v = p.slice(1).map(q=> q/1000), w = W/2000, d = D/1000; if(p[0]==='front') return null; if(p[0]==='plan'){ const R = []; for(let i = 0; i < v.length; i += 2) R.push([v[i], -v[i + 1]]); return { R }; }
  return p[0]==='taper' ? { WT:v[0] } : p[0]==='step' ? { y:v[0] - H/2000, d:v[1] } : { R:p[0]==='cut' ? [[w, 0], [v[0]/2, -v[1]], [v[0]/2, -d]] : [[w, 0], [v[0]/2, -d/2], [w, -d]] }; }
// how far back a driver sits on a stepped front (mm); y from the bottom of the box
function shpBack(b, t, y){ return ownBox(b) ? lsdBody.back(b, y) : b && b.shape==='step' && y > 2*t + b.ys ? b.sd : 0; }
// what does not fit a new shape's front: a tapered front at the driver's height, and the step
function shpFrontFit(out, b, t, warn){ if(ownBox(b)) return ownFrontFit(out, b, t, warn); if(b.shape==='taper'){ const P = boxProfile(b).pts.map(q=> [q[0], q[1] + t]); out.forEach(o=>{ if(!o.rect && o.R > 0 && Math.abs(o.x) + o.R <= b.w/2 - 3 && !polyFit(P, o.x, o.y, o.R + 2.9)) warn.push(`The ${o.who.toLowerCase()} (Ø${gFix(o.R*2, 0)} mm${o.kind==='port' ? '' : ' with its flange'}) runs off the front baffle, which narrows towards the top.`); }); }
  if(b.shape==='step' && b.ys < b.h - 1){ const e = 2*t + b.ys; out.forEach(o=>{ if(o.rect) return; o.up = o.y > e; if(o.up ? o.y - o.R < e : o.y + o.R > e || o.y + (o.cut || 0)/2 > t + b.ys) warn.push(`The ${o.who.toLowerCase()} (Ø${gFix(o.R*2, 0)} mm) runs off the front baffle at the step.`); if(o.up) o.py = o.y - e + t; }); } }
// a slot in the front of a tapered box: as wide as the box is just above it
function shpSlotW(b, t){ return ownBox(b) ? ownSlotW(b, t) : b.shape==='taper' ? Math.max(20, b.w - (b.w - b.wT)*Math.min(1, 160/b.h) - 2*t) : Math.max(20, b.wF - 2*t); }
const shpSides = b=> b.shape==='taper' || b.shape==='cut' || b.shape==='hex' || b.shape==='own';
// cut list of a new shape: outer (long-point) sizes and the angle at each edge
function shpCut(b, t, N){ if(ownBox(b)) return ownCut(b, t, N); const pr = boxProfile(b), P = pr.pts, Q = polyOffset(P, t), n = P.length, L = pr.len, r0 = x=> Math.round(x), idx = k=> pr.kind.indexOf(k), len = i=> Math.hypot(Q[(i+1)%n][0] - Q[i][0], Q[(i+1)%n][1] - Q[i][1]);
  const turn = i=>{ const a = P[(i-1+n)%n], p = P[i], c = P[(i+1)%n], x = Math.atan2(p[1] - a[1], p[0] - a[0]), y = Math.atan2(c[1] - p[1], c[0] - p[0]); let v = Math.abs(y - x)*180/Math.PI; if(v > 180) v = 360 - v; return v/2; };
  const bev = i=>{ const a = turn(i).toFixed(1), c = turn((i+1)%n).toFixed(1); return a===c ? `both ends mitred ${a}°` : `ends mitred ${a}° and ${c}°`; }, drv = N > 1 ? `; takes ${N} driver holes, one above the other` : '', us = Q.map(q=> q[0]), vs = Q.map(q=> q[1]), bu = Math.max(...us) - Math.min(...us), bv = Math.max(...vs) - Math.min(...vs);
  const row = (part, qty, a, b, note, k)=> ({ part, qty, a, b, thk:t, note, shp:k });
  if(b.shape==='taper'){ const lean = (Math.atan2((b.w - b.wT)/2, b.h)*180/Math.PI).toFixed(1), tp = `cut to the trapezoid: ${r0(len(idx('bottom')))} mm across the bottom, ${r0(len(idx('top')))} across the top; covers the other panels' ends`;
    return [row('1 · Front baffle', 1, bu, bv, tp + drv), row('2 · Back', 1, bu, bv, tp), row('3, 4 · Side panel', 2, L, len(idx('sideR')), `between front and back, leaning in ${lean}°; ` + bev(idx('sideR'))),
      row('5 · Top', 1, len(idx('top')), L, 'between front and back; ' + bev(idx('top'))), row('6 · Bottom', 1, len(idx('bottom')), L, 'between front and back; ' + bev(idx('bottom')))]; }
  if(b.shape==='step'){ const side = `cut to the side profile: ${r0(bu)} mm along the bottom, ${r0(len(idx('top')))} along the top` + (idx('step') < 0 ? '' : `, the front set back ${r0(b.sd)} mm above ${r0(2*t + b.ys)} mm`) + `; covers the other panels' ends`, long = i=>{ const j = (i+1)%n, l = len(i), e = [(Q[j][0] - Q[i][0])/l, (Q[j][1] - Q[i][1])/l], a = [P[i], P[j], Q[i], Q[j]].map(q=> q[0]*e[0] + q[1]*e[1]); return Math.max(...a) - Math.min(...a); }, w = (p, k, no)=> row(p, 1, b.w, long(idx(k)), 'between the sides; ' + bev(idx(k)) + (no || ''), k);
    return [w('1 · Front baffle', 'front', drv), w('2 · Back', 'back'), row('3, 4 · Side panel', 2, bu, bv, side), w('5 · Top', 'top'), w('6 · Bottom', 'bottom')].concat(idx('step') < 0 ? [] : [w('7 · Step', 'step', '; its back edge is mitred the other way, for the inside corner under the upper front'), w('8 · Upper front', 'front2', '; its lower edge is mitred the other way, for the inside corner on the step')]); }
  const fc = `; covers the walls`, w = (p, q, k, no)=> row(p, q, len(idx(k)), L, (no || '') + bev(idx(k)));
  if(b.shape==='hex') return [Object.assign(w('1 · Front baffle', 1, 'front'), { note:bev(idx('front')) + drv }), w('2 · Back', 1, 'back'), w('3, 4 · Side panel', 4, 'facetR', 'the four angled sides; '), row('5, 6 · Top / bottom', 2, bu, bv, `cut to the hexagon: ${r0(len(idx('front')))} mm at the front and back, ${r0(len(idx('facetR')))} on the four angled edges, every corner 120°` + fc)];
  return [Object.assign(w('1 · Front baffle', 1, 'front'), { note:bev(idx('front')) + drv }), w('2 · Back', 1, 'back'), w('3, 4 · Side panel', 2, 'sideR'), w('7 · Corner board', 2, 'facetR', 'across the cut front corners, at 45°; '), row('5, 6 · Top / bottom', 2, bu, bv, `two front corners cut off at 45°, ${r0(Q[2][0] - Q[1][0])} mm each way` + fc)]; }
// true outlines for the DXF and the sheets
function shpNest(nm, b, t, set, norm){ if(ownBox(b)) return; const pr = boxProfile(b), Q = polyOffset(pr.pts, t); if(pr.axis==='z' && /Front baffle|^2 · Back|^Back panel/.test(nm)) set(...norm(Q)); else if(pr.axis==='z' && /^Chamber divider/.test(nm)) return; }
// average inside sizes for the standing waves
function shpMean(b){ return ownBox(b) ? ownMean(b) : b.shape==='taper' ? [(b.w + b.wT)/2, b.d] : b.shape==='hex' ? [(b.w + b.wF)/2, b.d] : b.shape==='step' ? [b.w, b.d - b.sd*Math.max(0, b.h - b.ys)/b.h] : [b.w, b.d]; }
// 2D edit shows these shapes in section; the drawing itself can only make a box with square corners
function shpDrawNote(s){ return `${({ taper:'Tapered tower', cut:'Cut corners', step:'Stepped front', hex:'Hexagon' })[s.shape]}: change it with its sizes. Pick Rectangle to draw it.`; }
// a pull on a hexagon: the side you pulled goes where you put it, the height stays, and the other side follows the 120 degree corners
function shpHexSize(t, W, H, D){ const s = t.s, b0 = t.d.box, dd = Math.abs(D/b0.D - 1) > Math.abs(W/b0.W - 1), P = dd ? D : W, p = b=> dd ? b.D : b.W; let V = +s.Vb || 20, R = b0.h/b0.w, best = null;
  for(let i=0;i<40;i++){ const o = Object.assign({}, s, { prop:'custom', rH:+Math.min(8, Math.max(0.2, R)).toFixed(4), rD:1, Vb:+Math.min(400, Math.max(2, V)).toFixed(3) }); if(t.id==='sealed') o.vbMode = 'vb'; const b = (t.compute(o) || {}).box; if(!b) break;
    const x = P/p(b), y = H/b.H, e = Math.abs(x - 1) + Math.abs(y - 1); if(!best || e < best.e) best = { e, o }; if(e < 0.0015) break; const g = i < 12 ? 1 : 0.5; V = o.Vb*Math.pow(x, 1.5*g)*Math.pow(y, g); R = o.rH*Math.pow(y, g)/Math.pow(x, 0.7*g); }
  if(best){ Object.assign(s, { prop:'custom', rH:best.o.rH, rD:best.o.rD, Vb:best.o.Vb }); if(t.id==='sealed') s.vbMode = 'vb'; } }
