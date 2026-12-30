// ---------------- v0.535 FREE SHAPES: the hourglass, and every driver on the curved shapes ----------------
// A section of a printed body is { z, w, h, r }. A round one has w = h = 2r. An hourglass one also carries wz = { W, H, k, i }: the outside size, the waist as a share of the width, and how far this surface is inside the outside skin.
const HOUR_K = s=> Math.min(0.95, Math.max(0.4, +s.waist || 0.65));
// how far the skin is from the middle at height y, as a share of the section's own half width
function secWaist(q, y){ const o = q.wz; if(!o) return 1; const u = Math.min(0.5, Math.max(-0.5, y/o.H)), c = Math.cos(PI_*u), a = o.W/2*(1 - o.k), hw = o.W/2 - a*c*c, d = a*PI_/o.H*Math.sin(2*PI_*u); return (hw - o.i*Math.sqrt(1 + d*d))/(o.W/2 - o.i); }
const SEC_SY = 28;
function secPts(q, K){ if(!q.wz) return PC.rrect(q.w, q.h, q.r, K); return PC.rrPts(q.w, q.h, q.r, K, 0, SEC_SY).map(([x, y])=> [x*secWaist(q, y), y]); }
function secArea(q){ return q.wz ? Math.abs(polyArea(secPts(q, 12))) : PC.rrArea(q.w, q.h, q.r); }
const secRound = q=> q.w===q.h && q.r >= q.w/2 - 0.01;
const secCav = S=>{ let c = 0; for(let i=0;i+1<S.length;i++) c += (secArea(S[i]) + secArea(S[i+1]))/2*(S[i+1].z - S[i].z); return c; };
// narrowest share of the half width over a height of +-ey about y
function secNar(q, y, ey){ if(!q.wz) return 1; let m = 1; for(let i=0;i<=8;i++) m = Math.min(m, secWaist(q, y - ey + ey*i/4)); return m; }
// the edges a driver at (0, hy) sees, from any outline: each piece weighs what it fills of the view
function secEdges(P, hy, sp){ const E = [], add = (a, b)=>{ const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy)/12)); for(let i=0;i<n;i++){ const x0 = a[0] + dx*i/n, y0 = a[1] + dy*i/n - hy, x1 = a[0] + dx*(i + 1)/n, y1 = a[1] + dy*(i + 1)/n - hy, d = Math.hypot((x0 + x1)/2, (y0 + y1)/2) || 1; E.push({ d:d/1000, sp, w:Math.atan2(x0*y1 - x1*y0, x0*x1 + y0*y1) }); } }; P.forEach((p, i)=> add(p, P[(i + 1)%P.length])); E.a = 0; return E; }
const prtMany = s=> prtFam(s)==='enc' && !(s.vent==='wall' || s.vent==='line') && prtSeq(s).length > 1;
function prtItems(s, rh){ return prtSeq(s).map(r=>{ if(r==='w') return { role:'w', cut:2*rh, od:Math.max(2*rh + 8, +s.frameD || 0) }; const D = mntUpDrv(r); return { role:r, cut:D.cut, od:Math.max(D.od, D.cut + 8), tw:!!D.tw, dome:D.dome }; }); }
const prtExtra = it=> it.filter(q=> q.role!=='w').map(q=> ({ x:0, y:q.y, r:q.cut/2, od:q.od, role:q.role, tw:q.tw, dome:q.dome }));
// the free place for a port nearest the middle of the front: how far its corner is from the centre
function prtPortSpot(it, P, ok){ const ex = P.hx + P.tw, ey = P.hy + P.tw, top = Math.max(...it.map(q=> q.y + q.od/2)), bot = Math.min(...it.map(q=> q.y - q.od/2)), rad = q=> Math.max(q.cut/2 + 4, q.od/2 - P.tw + 1); let best = null;
  const hit = (x, y)=> it.some(q=> Math.hypot(Math.max(0, x - ex), Math.max(0, Math.abs(y - q.y) - ey)) < rad(q)), put = (x, y)=>{ const f = Math.hypot(x + ex, Math.abs(y) + ey); if((!best || f < best.f - 0.01) && (!ok || ok(x, y))) best = { x, y, f }; };
  for(let y = bot - ey - 8; y <= top + ey + 8; y += 3){ if(!hit(0, y)) put(0, y); let x = ex; while(x < 900 && hit(x, y)) x += 2; put(x, y); }
  return best; }
// all drivers one above the other on the round flat front of a curved shape, and the radius that front needs
function prtStackR(s, rh){ const it = prtItems(s, rh), gap = 10, tot = it.reduce((a, q)=> a + q.od, 0) + gap*(it.length - 1); let y = tot/2; it.forEach(q=>{ y -= q.od/2; q.y = y; y -= q.od/2 + gap; });
  const PS = s.vent==='round' || s.vent==='slot' ? prtPortSpec(s) : null, port = PS ? prtPortSpot(it, PS) : null;
  return { it, PS, port, flat:Math.max(tot/2 + 4, port ? port.f + 4 : 0), hy:it.find(q=> q.role==='w').y, extra:prtExtra(it) }; }
// a curved shape as round sections, with several holes in its front. outer = the (r, z) curve
function prtCurvedMany(s, outer, ST, rh, N, tf, t){ const KC = Math.max(6, Math.round(N/4)), end = outer[outer.length - 1], full = end[0] > 1e-6 ? outer.concat([[0, end[1]]]) : outer, secs = C=>{ const o = []; for(const q of C){ if(q[0] < 2) break; if(o.length && q[1] - o[o.length - 1].z < 0.02) continue; o.push({ z:q[1], w:2*q[0], h:2*q[0], r:q[0] }); } return o; };
  const out = secs(full), inn = secs(PC.clipCurve(PC.offsetCurve(full, t), tf)); if(inn.length < 3 || out.length < 3) return { err:'The wall is thicker than the shape: make it bigger or the wall thinner.' };
  const Fi = inn[0].w/2, far = Math.max(...ST.it.map(q=> Math.abs(q.y) + q.cut/2)) + 1; if(far > Fi || (ST.port && ST.port.f + 1 > Fi)) return { err:'The inside of the front is too small for these drivers: make the shape bigger or the wall thinner.', growD:Math.ceil(s.D*1.03) };
  const holes = [{ x:0, y:ST.hy, r:rh }].concat(ST.extra), cav = secCav(inn);
  if(!ST.PS){ if(s._dry) return { cavity:cav, secs:inn, out }; const r = PC.loftSolid(out, inn, holes, KC, N); return { mesh:r.mesh, cavity:cav, secs:inn, out }; }
  const P = ST.PS, clr = Math.max(15, 1.5*P.aEq), rr = ST.port.f + 3; let iM = 0; inn.forEach((q, i)=>{ if(q.w > inn[iM].w) iM = i; }); let zl = inn[inn.length - 1].z; for(let i=iM;i<inn.length;i++) if(inn[i].w/2 < rr){ zl = inn[i].z; break; }
  const Lmax = zl - clr; if(!(Lmax > tf + 3)) return { err:'The shape is too small for a port tube: make it bigger.', growD:Math.ceil(s.D*1.05) };
  const T0 = prtTubeLen(s, P, cav, tf, Lmax), vent = prtTubeFacts(s, P, T0, 'front', Object.assign({ px:ST.port.x, py:ST.port.y }, s.vExit!=='front' ? { exitNote:true } : null)); if(s._dry) return { cavity:T0.net, vent, secs:inn, out };
  const r = PC.loftPorted(out, inn, holes, KC, N, Object.assign({ exit:'front', x:ST.port.x, y:ST.port.y, L:T0.L }, P)); return { mesh:r.mesh, cavity:T0.net, vent, secs:inn, out }; }
// drivers on the hourglass: the outer ones sit in the two wide ends, the rest between them
function prtStackH(s, rh, F){ const it = prtItems(s, rh), n = it.length, tot = it.reduce((a, q)=> a + q.od, 0), need = tot + 10*(n - 1) + 10; if(need > F.h) return { need, err:n > 1 ? `The front is too short for ${n} drivers: they need ${Math.ceil(need)} mm of flat front, it has ${Math.floor(F.h)} mm. Make the box taller.` : 'The driver cut-out does not fit the flat front: make the box bigger or the edge radius smaller.' };
  let bad = null; for(const m of [5 + Math.min(0.04*F.h, (F.h - need)/(n + 1)), 5]){ bad = null; const g = n > 1 ? (F.h - 2*m - tot)/(n - 1) : 0; if(n===1) it[0].y = -F.h/2 + m + it[0].od/2; else { let y = F.h/2 - m; it.forEach(q=>{ y -= q.od/2; q.y = y; y -= q.od/2 + g; }); }
  for(const q of it){ if(bad) break; const R = q.cut/2 + 5; let over = 0; for(let a=0;a<=24;a++){ const b = -PI_/2 + PI_*a/24; over = Math.max(over, R*Math.cos(b)/(F.w/2*secWaist(F, q.y + R*Math.sin(b)))); }
    if(over > 1) bad = { need, wider:over, err:`The ${DRV_ROLES[q.role].toLowerCase()} cut-out (Ø${Math.round(q.cut)} mm) is wider than the front at its height: make the box wider or the waist less narrow.` }; }
    if(!bad) break; }
  if(bad) return bad;
  return { need, it, hy:it.find(q=> q.role==='w').y, extra:prtExtra(it) }; }
// the air or lining of a body made of sections, as a closed skin in view space
function secGeo(S, off, sink){ const R = S.map(q=> secPts(sink ? Object.assign({}, q, q.wz ? { w:Math.max(4, q.w - 2*sink), h:Math.max(4, q.h - 2*sink), wz:Object.assign({}, q.wz, { i:q.wz.i + sink }) } : { w:Math.max(4, q.w - 2*sink), h:Math.max(4, q.h - 2*sink), r:Math.max(1, q.r - sink) }) : q, 10).map(([x, y])=> [off[0] - x, y + off[1], off[2] - q.z])), n = R[0].length, v = [], tri = (a, b, c)=> v.push(...a, ...b, ...c), cap = P=>{ const c = [0, 1, 2].map(k=> P.reduce((a, q)=> a + q[k], 0)/n); for(let j=0;j<n;j++) tri(c, P[j], P[(j + 1)%n]); };
  for(let i=0;i+1<R.length;i++) for(let j=0;j<n;j++){ const k = (j + 1)%n; tri(R[i][j], R[i][k], R[i+1][k]); tri(R[i][j], R[i+1][k], R[i+1][j]); } cap(R[0]); cap(R[R.length - 1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; }
const secOdd = S=> !!(S && S[0] && (S[0].wz || secRound(S[0])));
// area of the inside walls, mm2 (front plate left out)
function secWallArea(S){ let A = secArea(S[S.length - 1]); for(let i=0;i+1<S.length;i++){ const P = secPts(S[i], 10), Q = secPts(S[i+1], 10), n = P.length; for(let j=0;j<n;j++){ const k = (j + 1)%n, L = (Math.hypot(P[k][0] - P[j][0], P[k][1] - P[j][1]) + Math.hypot(Q[k][0] - Q[j][0], Q[k][1] - Q[j][1]))/2, mx = (P[j][0] + P[k][0] - Q[j][0] - Q[k][0])/2, my = (P[j][1] + P[k][1] - Q[j][1] - Q[k][1])/2; A += L*Math.hypot(S[i+1].z - S[i].z, Math.hypot(mx, my)); } } return A; }
// the Size presets on a curved shape with several drivers: no longer than the air needs, because its round front is already wide
function prtSizeCurved(s, own){ const Vt = prtTargetV(s), n = prtSeq(s).length; if(!(Vt > 0)) return `this driver's Qts (${s.Qts}) is above the target Qtc (${s.cQ}), so no closed box reaches it.`;
  const at = (D, Lk)=>{ if(D > 700) return null; let G; try{ G = prtGeometry(Object.assign({}, s, { D, Lk, det:'lo' })); }catch(e){ return null; } return G && !G.err && G.mesh && !(G.vent && G.vent.short) ? G : null; }, big = (D, Lk)=>{ const G = at(D, Lk); return G && G.cavity/1e6 >= Vt ? G : null; };
  const least = Lk=>{ let D = 80; for(let i=0;i<40 && D <= 700;i++){ let G; try{ G = prtGeometry(Object.assign({}, s, { D, Lk, det:'lo', _dry:true })); }catch(e){ return 0; } if(!G.err) return D; D = Math.max(D + 4, Math.min(700, G.growD || 0)); if(D===700 && G.err && G.growD > 700) return 0; } return 0; };
  const LK = own || s.shape==='sphere' ? [s.Lk] : Array.from({ length:21 }, (_, i)=> +(1 + 0.1*i).toFixed(2)); let D = least(LK[0]), Lk = LK[0], G = null; if(!D) return `no size up to the limits holds ${n} drivers on one flat front.`;
  for(const k of LK){ G = big(D, k); Lk = k; if(G) break; }
  if(!G){ Lk = own || s.shape==='sphere' ? s.Lk : 1.8; let a = D, b = 700; if(!big(b, Lk)) return `no size up to the limits holds the ${gFix(Vt, 1)} L with ${n} drivers on the front.`; while(b - a > 1){ const m = Math.round((a + b)/2); if(big(m, Lk)) b = m; else a = m; } D = b; G = big(D, Lk); }
  s.D = D; s.Lk = Lk; return `Ø${D} mm holds ${gFix(G.cavity/1e6, 2)} L (needs ${gFix(Vt, 2)} L), with a front wide enough for all ${n} drivers` + (G.cavity/1e6 > Vt*1.1 ? ': they need this much, so the shape is bigger than the driver needs.' : '.'); }
// Auto size for these shapes: the smallest that holds the drivers, the port and the air, whatever the size was before
function prtAutoMany(s){ const t = Object.assign({}, s, { vAuto:false }), hour = s.shape==='hour', w0 = 240, d0 = 280; if(hour){ t.W = w0; t.Dp = d0; } const m = hour ? prtSizeStacked(t) : prtSizeCurved(t, true);
  if(/^no size|above the target/.test(m)) return { set:{}, msg:'Auto size: ' + m + ' Switch Auto size off to set the size yourself.' }; return { set:hour ? { W:t.W, H:t.H, Dp:t.Dp } : { D:t.D }, msg:'Auto size: ' + m }; }
// a round body in fewer sections for the 3D solve: even steps along its side, and a small flat back in place of the point
function secThin(S){ if(!S || !S[0] || !secRound(S[0]) || S.length < 20) return S; const m = Math.max(...S.map(q=> q.w)), Q = S.filter((q, i)=> i < 3 || q.w > 0.12*m), L = [0]; for(let i=1;i<Q.length;i++) L.push(L[i-1] + Math.hypot((Q[i].w - Q[i-1].w)/2, Q[i].z - Q[i-1].z)); const n = 14, T = L[L.length - 1], o = []; for(let k=0;k<=n;k++){ const u = T*k/n; let i = 1; while(i < Q.length - 1 && L[i] < u) i++; const f = Math.min(1, Math.max(0, (u - L[i-1])/Math.max(1e-9, L[i] - L[i-1]))), w = Q[i-1].w + (Q[i].w - Q[i-1].w)*f; o.push({ z:Q[i-1].z + (Q[i].z - Q[i-1].z)*f, w, h:w, r:w/2 }); } return o; }
