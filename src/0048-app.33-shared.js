// ---------------- v3.27 shared: several drivers, panel numbers, stuffing, air-volume colour, model accuracy ----------------
// N identical drivers act as one bigger driver: same Fs and Qs, N × Vas, N × Sd, N × power. Wired in parallel the coil resistance
// is Re/N, in series N·Re (the motor force factor follows, so the response is the same and the impedance changes).
function drvMulti(s){ const N = Math.max(1, Math.round(s.Nd||1)); if(N===1) return s;
  return Object.assign({}, s, { Vas:s.Vas*N, Sd:s.Sd*N, Pe:s.Pe*N, Re:s.Re*wireK(s.wire, N), nCone:N }); }
function wireFix(w, n){ return w==='sp' && n!==4 ? 'parallel' : w; }
function wireK(w, n){ w = wireFix(w, n); return w==='series' ? n : w==='sp' ? 1 : 1/n; }   // group impedance / one driver
function drvN(s){ return Math.max(1, Math.round(s.Nd||1)); }
// v0.424 several drivers per band. The woofers are counted by the box (Nd, wire); the tweeter, upper mid and midrange by the crossover (nT, nM, nU and wireT, wireM, wireU).
// v0.426 'sp' = series-parallel, four drivers: two pairs in series, the pairs in parallel (the impedance of one driver, twice its level)
// wire: 'own' = each driver has its own copy of the filter, in parallel at the amplifier; 'parallel' / 'series' = the drivers share one filter
const BAND_MAX = 4;
function bandClamp(n){ return Math.max(1, Math.min(BAND_MAX, Math.round(+n || 1))); }
function bandN(r, xs){ try{ if(!drvXok()) return 1; if(r==='w' || r==='b') return bandClamp(GT[FLOW.spk].s.Nd); if(!flowHasXo() || lsdMouth.up(r) || (r==='t' && (hnOn(FLOW.spk) || (FLOW.spk==='ob' && GT.ob.s.twWg)))) return 1; return bandClamp((xs || GT.xo.s)['n' + r.toUpperCase()]); }catch(e){ return 1; } }
function bandWire(r, xs){ const x = xs || (GT.xo && GT.xo.s) || {}; let w = r==='w' || r==='b' ? (GT[FLOW.spk] && GT[FLOW.spk].s.wire) || 'parallel' : x['wire' + r.toUpperCase()] || 'own'; if(w==='own' && (!flowHasXo() || xoSeries(x))) w = 'parallel'; return wireFix(w, bandN(r, xs)); }
function bandName(r, i){ return DRV_ROLES[r] + (i ? ' ' + (i + 1) : ''); }
// the band as the crossover sees it: the drivers on one filter act as one bigger driver; copies of the filter are counted by xoOwnN
function xoCopies(s, k){ const r = k==='w2' ? 'w' : k; return r==='w' ? (flowLinked() ? bandClamp(s.nW) : 1) : bandN(r, s); }
function xoShare(s, k){ const r = k==='w2' ? 'w' : k, n = xoCopies(s, r), w = r==='w' ? 'own' : s['wire' + r.toUpperCase()] || 'own'; return n < 2 ? '' : w==='own' ? (xoSeries(s) ? 'parallel' : '') : wireFix(w, n); }
function xoOwnN(s, k){ return xoShare(s, k) ? 1 : xoCopies(s, k); }
function xoGroupK(s, k){ const w = xoShare(s, k); return !w ? 1 : wireK(w, xoCopies(s, k)); }
function xoGroup(d, s, k){ const w = xoShare(s, k), m = xoGroupK(s, k), n = xoCopies(s, k); if(!d || !w) return d; const Z0 = d.Z; return Object.assign({}, d, { Re:d.Re*m, Le:d.Le*m, Res:d.Res*m, Z:f=>{ const z = Z0(f); return [z[0]*m, z[1]*m]; }, sens:d.sens + (w==='series' ? 0 : 20*Math.log10(w==='sp' ? n/2 : n)) }); }   // in parallel each one gets the full voltage; in series each gets 1/n of it and there are n; in series-parallel half
function xoCopyKey(s){ const o = []; ['w','t','m','u'].forEach(k=>{ const n = xoCopies(s, k); if(n > 1) o.push(k + n + (xoShare(s, k) || 'own')); }); if(s.wLk > 0 && s.wLk!==1) o.push('Lk' + s.wLk); if(xoHalf(s)) o.push('o' + xoHOrd(s)); xoAmpKeys(s).forEach(k=>{ if(xoAmpSep(s, k)) o.push('amp' + k); }); return o; }
// v0.426 a band on its own amp channel: its branch is not part of the main amp's load. One band always stays on the main amp
const xoAmpK = k=> k==='w2' ? 'B' : k.toUpperCase();
function xoAmpKeys(s){ return ['w'].concat(xoHalf(s) ? ['w2'] : [], s.ways >= 3 ? ['m'] : [], s.ways==4 ? ['u'] : [], ['t']); }
function xoAmpSep(s, k){ if(xoSeries(s) || !s['amp' + xoAmpK(k)]) return false; const K = xoAmpKeys(s); return K.includes(k) && !(k===K.find(q=> s['amp' + xoAmpK(q)]) && K.every(q=> s['amp' + xoAmpK(q)])); }
// the .5 driver: its own low-pass and nothing else, at the baffle step of this front: the frequency where woofer + .5 driver add up flattest on the modelled baffle response, 50 Hz to 1 kHz
const xoHOrd = s=> +s.hOrd===1 ? 1 : 2;
function xoHalfParts(s, R){ const f = s.f5 || 400; return xoHOrd(s)===1 ? [{ k:'L', v:R/(2*Math.PI*f), series:true }] : xoParts('LR2', f, R, false); }
function xoHalfH(s, f){ const h = cDiv([1, 0], [1, f/(s.f5 || 400)]); return xoHOrd(s)===1 ? h : cMul(h, h); }
function xoStepF(s){ if(!(s.Wb > 0)) return 0; const fs = gLog(50, 1000, 40), bs = fs.map(f=> cAbs(xoBS(s, f, 'w'))); let best = 0, be = Infinity;
  gLog(100, 1500, 48).forEach(f5=>{ const q = Object.assign({}, { hOrd:s.hOrd, f5 }), v = fs.map((f, i)=> gDb(bs[i]*cAbs(cAdd([1, 0], xoHalfH(q, f))))), m = v.reduce((a, x)=> a + x, 0)/v.length, e = v.reduce((a, x)=> a + (x - m)*(x - m), 0); if(e < be){ be = e; best = f5; } }); return Math.round(best/10)*10; }
// one entry per branch for drawings: a band with its own filters is drawn once per driver
function xoBranches(net){ return (net || []).flatMap(n=> Array.from({ length:n.n || 1 }, (_, i)=> i ? Object.assign({}, n, { drv:n.drv + ' ' + (i + 1), copy:i }) : n)); }
function xoShareSay(s, k){ const r = k==='w2' ? 'w' : k; let n = xoCopies(s, r), w = xoShare(s, r); if(r==='w' && n < 2 && flowLinked() && drvXok()){ n = window.lsdBoxes ? lsdBoxes.all1() : bandN('w'); w = n > 1 ? bandWire('w', s) : ''; } return w && w!=='own' && n > 1 ? n + ' in ' + WIRE_NM[w] : ''; }
// box from a net volume; tall enough for N drivers stacked on the baffle (plus room for a port below them)
function boxDimsN(VbL, frameD, t, N, below){ const b = boxDims(VbL, frameD, t); if(N <= 1 && !below) return b;
  const need = N*(frameD + 15) + 30 + (below||0); if(b.h >= need) return b;
  const h = need, d = Math.max(frameD*0.55, VbL*1e6/(b.w*h)), w = VbL*1e6/(h*d); return { w, h, d, W:w + 2*t, H:h + 2*t, D:d + 2*t }; }
// driver centres on a baffle: one driver keeps the old place (two-thirds up); more are stacked from the top
function drvStack(N, frameD, H, t, yOne){ if(N <= 1) return [yOne]; const pitch = frameD + 15, top = H - t - 12 - frameD/2; const o = []; for(let i=0;i<N;i++) o.push(top - i*pitch); return o; }
// numbered disc (same look as the TL tab's panel numbers); textures are shared, sprites are rebuilt with the model
var G_LABEL_TEX = {};
function gLabel(g, n, x, y, z){ if(!APP.showNums) return null;
  let tex = G_LABEL_TEX[n]; if(!tex){ const size = 128, cnv = document.createElement('canvas'); cnv.width = cnv.height = size; const c = cnv.getContext('2d');
    c.beginPath(); c.arc(size/2, size/2, size*0.42, 0, Math.PI*2); c.fillStyle = 'rgba(255,122,0,0.94)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke();
    c.fillStyle = '#ffffff'; c.font = 'bold 60px -apple-system,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), size/2, size/2 + 3);
    tex = G_LABEL_TEX[n] = new THREE.CanvasTexture(cnv); }
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map:tex, depthTest:false, transparent:true })); spr.scale.set(44, 44, 1); spr.renderOrder = 998; spr.position.set(x, y, z); spr.userData.label = n; g.add(spr); return spr; }
// stuffing: light-blue fibre points inside the air space (inside(x,y,z) says whether a point is in the air), more points for more fill
var STUFF_COL = 0x8fd3ff;
function gStuff(g, lo, hi, amount, inside){ if(!APP.showStuff || !(amount > 0)) return null; let seed = 7; const rnd = ()=>{ seed = (seed*16807) % 2147483647; return seed/2147483647; };
  const vol = (hi[0]-lo[0])*(hi[1]-lo[1])*(hi[2]-lo[2]), n = Math.min(2600, Math.max(80, Math.round(vol/9000*amount))), pos = [];
  for(let k=0, tries=0; k<n && tries<n*6; tries++){ const x = lo[0] + (hi[0]-lo[0])*rnd(), y = lo[1] + (hi[1]-lo[1])*rnd(), z = lo[2] + (hi[2]-lo[2])*rnd(); if(inside && !inside(x, y, z)) continue; pos.push(x, y, z); k++; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color:STUFF_COL, size:7, sizeAttenuation:true, transparent:true, opacity:0.75, depthWrite:false }));
  pts.userData.stuffing = true; pts.renderOrder = 2; g.add(pts); return pts; }
// air volume tinted by how well its size suits the driver: green good, yellow close, red too small or too large
var VOL_COL = { good:0x3fbf5f, close:0xf2c230, bad:0xe0453a };
function gVolume(g, geo, lvl){ if(!APP.showVol || !lvl) return null; const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color:VOL_COL[lvl], transparent:true, opacity:0.2, depthWrite:false, side:THREE.DoubleSide }));
  m.userData.volume = lvl; m.renderOrder = 1; g.add(m); return m; }
function volLevel(v, goodLo, goodHi, closeLo, closeHi){ return v >= goodLo && v <= goodHi ? 'good' : v >= closeLo && v <= closeHi ? 'close' : 'bad'; }
// sealed: judged by the box Q (a small box = high Qtc, a big box = low Qtc); vented: by the volume against the QB3 volume
function volSealed(Qtc){ return { lvl:volLevel(Qtc, 0.6, 0.85, 0.5, 1.0), why:`Qtc ${Qtc.toFixed(2)}: 0.60–0.85 is good, 0.50–1.00 close; above means the box is too small, below too large` }; }
function volVented(VbL, s){ const q = 15*s.Vas*Math.pow(s.Qts, 2.87), r = VbL/q; return { lvl:volLevel(r, 0.8, 1.25, 0.6, 1.6), why:`${VbL.toFixed(1)} L is ${(r*100).toFixed(0)}% of the QB3 volume (${q.toFixed(1)} L): 80–125% is good, 60–160% close` }; }
// ---- model accuracy: an estimate of how closely this kind of model usually agrees with a measurement, lowered for each
// assumption the current design leans on. It is a guide to how far to trust the graph, not a measured figure.
function accDriver(s, out){ if(/^typical/i.test(s.drvName||'')){ out.push([10, 'generic "typical" driver data, not a real datasheet']); return; }
  if(s.Qes && s.Qts && Math.abs(s.Qes - s.Qts*1.1) < 1e-3) out.push([4, 'Qes was estimated from Qts']); }
function modelAccuracy(tab, d, s){ const ded = []; let base = 0, what = '';
  if(!d || d.ok===false) return null;
  if(tab==='sealed'){ base = 92; what = 'lumped Thiele/Small closed-box model'; accDriver(s, ded); if(s.fill==='full') ded.push([1, 'full fill: modelled from heat-capacity physics, but real packing varies']); if(drvN(s) > 1) ded.push([2, `${drvN(s)} drivers treated as identical`]); }
  else if(tab==='ported'){ base = 88; what = 'Thiele/Small vented-box model with box losses'; accDriver(s, ded); if(d.vel > 17) ded.push([2, `port air speed ${d.vel.toFixed(0)} m/s: compression is estimated from a loss coefficient; port noise is not modelled`]); if(d.Lp*10 > d.box.d - 50) ded.push([4, 'the port is longer than the box is deep (a bent port tunes a little differently)']); if(s.pType==='slot') ded.push([2, 'slot end correction is approximate']); if(drvN(s) > 1) ded.push([2, `${drvN(s)} drivers treated as identical`]); }
  else if(tab==='ob'){ base = 74; what = 'edge-wave model of the baffle, within about 1.5 dB of 3D up to 1.5 times c/2L on flat boards'; if(/^typical/i.test(s.drvName||'')) ded.push([8, 'generic "typical" driver data']); if(s.wing > 0) ded.push([4, 'wings are treated as straight extra path length: up to 3 dB from 3D']); if(drvN(s) > 1) ded.push([2, 'several drivers averaged']); if(s.shape && s.shape!=='rect') ded.push([2, 'a curved outline is counted along 32 rays']); if(s.bot) ded.push([3, 'the bottom plate is counted as extra path length']); if(s.wing > 0 && s.wShape==='angled') ded.push([2, 'angled wings are counted as straight path length']); }
  else if(tab==='esl'){ base = 66; what = 'constant-charge push-pull panel model'; }
  else if(tab==='fh'){ base = 80; what = 'horn as built, in a chain of tubes'; accDriver(s, ded); if(s.N > 1) ded.push([1, 'the folds are a formula for their corners']); }
  else if(tab==='bp'){ base = 78; what = 'bandpass box as an acoustic circuit, level and impedance checked against Hornresp from 20 to 200 Hz, 1D only'; accDriver(s, ded); ded.push([4, 'no standing waves inside the air spaces']); }
  else if(tab==='th'){ base = 80; what = 'transmission-line tapped horn model, checked against Hornresp'; accDriver(s, ded); if(s.fold==='u') ded.push([1, 'the fold is a formula for its two corners']); }
  else if(tab==='planar'){ base = 68; what = 'mass-controlled conductor-on-film model'; }
  else if(tab==='xo'){ base = 80; what = 'crossover fit'; if(d.model){ base = (d.fitted ? 85 : 82) + (s.coil && s.coil!=='ideal' ? 2 : 0) + (s.bafH > 0 ? 2 : 0); what = 'passive network into Thiele/Small driver models with cone breakup' + (s.coil && s.coil!=='ideal' ? ', coil and capacitor losses' : '') + (s.bafH > 0 ? ' and each driver\'s own baffle diffraction' : ' (baffle step as a simple shelf)') + ' (no off-axis)'; if(!s.coil || s.coil==='ideal') ded.push([2, 'ideal coils: no wire resistance']); } if(d.src && d.src.k!=='modelled'){ base = d.src.k==='measured' ? 90 : 87; what = d.src.k==='measured' ? 'passive filters into your measured drivers' : 'passive filters into part measured, part modelled drivers'; } }
  else if(tab==='room'){ base = 70; what = 'Sabine / modal room model (rectangular room, even absorption)'; if(GT.room.d && GT.room.d.P3) what = '3D wave solve of the bass in the real room shape, Sabine decay above it'; }
  else if(tab==='print'){ const fam = d.G ? d.G.fam : 'enc'; base = { enc:88, line:76, horn:72, port:86 }[fam] || 80; what = { enc:'lumped enclosure model with an edge-diffraction estimate', line:'Webster line model', horn:'Webster horn loading model', port:'lumped port model' }[fam] || 'enclosure model';
    if(fam==='enc'){ accDriver(s, ded); if(d.G.vent){ base = d.G.vent.kind==='tube' ? 86 : s.vent==='line' ? 76 : 82; what = d.G.vent.kind==='tube' ? 'vented box with a duct model of the port' : 'box with a duct model of the channel in the wall'; if(d.A && d.A.vMax > 17) ded.push([5, 'port air speed above 17 m/s (compression not modelled)']); if(d.G.vent.short) ded.push([3, 'the port does not reach its full length']); } } }
  else if(tab==='tl'){ base = 84; what = 'Webster transmission-line solver with the driver\'s Thiele/Small data and fibre-fill physics'; if((s.stuffingDensity||0) > 0) ded.push([3, 'the fibre\'s flow resistance is an estimate']); if(s.mouthType==='mltl') ded.push([2, 'mass-loaded mouth modelled as a short duct']); if((s.folds||0) > 3) ded.push([2, 'many folds: each bend gets a small fixed loss']); if(!(window.tlLibDriver) && Math.abs((s.tlVas||0) - 42.6) < 0.01 && Math.abs((s.fs||0) - 30) > 0.5) ded.push([6, 'Vas, Qes and Re are still the defaults: enter the driver\'s own']); if(s.tilt > 0) ded.push([1, 'leaning lanes: the bends at the top and bottom are approximated']); }
  else if(tab==='meh'){ base = 68; what = 'path-length / beamwidth model of the multi-entry horn (no full wave simulation)'; }
  else return null;
  if(typeof FLOW!=='undefined' && FLOW && FLOW.ready && (tab===FLOW.spk || tab==='xo')){ const r = lsdMouth.rough(); if(r.length){ const x = r.some(q=> q.rect), g = r.every(q=> q.wg) ? 'waveguide' : r.some(q=> q.wg) ? 'horn and waveguide' : 'horn'; ded.push([x ? 5 : 3, `the ${g} ${/ and /.test(g) ? 'are' : 'is'} on the quick sum, within about ${x ? 4 : 1.2} dB of the 3D solve up to 4 kHz: solve the front in 3D`]); } }
  const RF = (typeof accRefs==='function' ? accRefs() : []).filter(r=> !r.ok); if(RF.length) ded.push([5, RF.length + ' exact reference case' + (RF.length > 1 ? 's miss' : ' misses')]);   // v3.56
  const pct = Math.max(30, base - ded.reduce((a, x)=> a + x[0], 0));
  return { pct, what, ded, text:`Model accuracy ≈ ${pct}% (estimate): ${what}${ded.length ? '; less for ' + ded.map(x=> x[1]).join('; ') : ''}.` }; }
function accHtml(a){ if(!a) return ''; const c = a.pct >= 80 ? 'good' : a.pct >= 65 ? 'mid' : 'low'; return `<div class="stat acc ${c}"><div class="k">Accuracy</div><div class="v mono">${a.pct}<span class="u">%</span></div></div>`; }

// ---------------- v3.28: box shapes (Sealed / Ported) and open-baffle outlines ----------------
// 2D polygon helpers (u, v); a polygon is a list of [u, v] points, either winding
function polyArea(P){ let a = 0; for(let i=0;i<P.length;i++){ const p = P[i], q = P[(i+1)%P.length]; a += p[0]*q[1] - q[0]*p[1]; } return a/2; }
function polyIn(P, x, y){ let c = false; for(let i=0, j=P.length-1; i<P.length; j=i++){ const a = P[i], b = P[j]; if((a[1] > y) !== (b[1] > y) && x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1]) + a[0]) c = !c; } return c; }
// grow a convex polygon outward by t with mitred corners (the outside faces of panels t thick)
function polyOffset(P, t){ const n = P.length, sg = polyArea(P) > 0 ? 1 : -1;
  const L = P.map((p, i)=>{ const q = P[(i+1)%n], dx = q[0]-p[0], dy = q[1]-p[1], l = Math.hypot(dx, dy) || 1; return { p:[p[0] + sg*dy/l*t, p[1] - sg*dx/l*t], d:[dx/l, dy/l] }; });
  return P.map((_, i)=>{ const a = L[(i-1+n)%n], b = L[i], den = a.d[0]*b.d[1] - a.d[1]*b.d[0]; if(Math.abs(den) < 1e-9) return b.p.slice();
    const k = ((b.p[0]-a.p[0])*b.d[1] - (b.p[1]-a.p[1])*b.d[0])/den; return [a.p[0] + a.d[0]*k, a.p[1] + a.d[1]*k]; }); }
// the outside of a box's walls. v0.536 a round corner keeps its centre, so the flat boards end where the curve starts
function polyWalls(pr, b, t){ if(!pr.mid) return polyOffset(pr.pts, t); const x = b.w/2 - b.r, y = b.d/2 - b.r, k = (b.r + t)/b.r; return pr.pts.map(([u, v])=>{ const cx = Math.sign(u)*x, cy = Math.sign(v)*y; return [cx + (u - cx)*k, cy + (v - cy)*k]; }); }
// distance from (x, y) along (dx, dy) to the polygon's edge
function polyRay(P, x, y, dx, dy){ let best = Infinity; for(let i=0;i<P.length;i++){ const a = P[i], b = P[(i+1)%P.length], ex = b[0]-a[0], ey = b[1]-a[1], den = dx*ey - dy*ex; if(Math.abs(den) < 1e-12) continue;
    const t = ((a[0]-x)*ey - (a[1]-y)*ex)/den, u = ((a[0]-x)*dy - (a[1]-y)*dx)/den; if(t > 1e-9 && u >= -1e-9 && u <= 1+1e-9 && t < best) best = t; } return best; }
// closed prism: polygon P2 swept from l0 to l1; map(u, v, l) -> [x, y, z]
function gPrismGeo(P2, l0, l1, map){ const pos = [], n = P2.length, quad = (a, b, c, d)=> pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  for(let i=0;i<n;i++){ const p = P2[i], q = P2[(i+1)%n]; quad(map(p[0], p[1], l0), map(q[0], q[1], l0), map(q[0], q[1], l1), map(p[0], p[1], l1)); }
  THREE.ShapeUtils.triangulateShape(P2.map(p=> new THREE.Vector2(p[0], p[1])), []).forEach(([a, b, c])=> [l0, l1].forEach(l=> pos.push(...map(P2[a][0], P2[a][1], l), ...map(P2[b][0], P2[b][1], l), ...map(P2[c][0], P2[c][1], l))));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
// a six-sided panel from its outer face (o, 4 points) and inner face (i, 4 points)
function gHexGeo(o, i){ const pos = [], quad = (a, b, c, d)=> pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  quad(o[0], o[1], o[2], o[3]); quad(i[3], i[2], i[1], i[0]); for(let k=0;k<4;k++){ const k2 = (k+1)%4; quad(o[k], i[k], i[k2], o[k2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }

// ---- box shapes. Rect + golden proportions is the original box (boxDimsN), unchanged; the others are prisms:
// sloped = side profile (back leans in towards the top) swept across the width; splayed / rounded = plan swept up the height.
var BOX_PROPS = { golden:[1.618, 0.8], tall:[2.5, 0.9], wide:[0.75, 0.8], cube:[1, 1] };
var BOX_SHAPE_DEF = { shape:'rect', slope:60, splay:70, rad:60, taperW:65, cutC:50, stepD:40, prop:'golden', rH:1.6, rD:0.8, edgeR:0, tolBand:true, fibre:'poly', body:'', tilt:0, brace:'none', braceF:400, sheet:'mdf', bRows:'auto', bCols:'2', rib:25, bRad:12 };
var WALL_SEC = { h:'Wall vibration', tip:'How loud the boards are, and where they ring', f:[], btn:[['walls','How loud are the walls?']] };
var BRACE_SEC = { h:'Bracing', tip:'Boards with windows, interlocked', f:[
  { k:'brace', t:'seg', l:'Window braces', o:[['none','None'],['auto','Auto'],['x','Single'],['xb','Pair']], tip:'Single: side to side. Pair: plus front to back' },
  { k:'braceF', t:'range', l:'Lowest panel resonance (target)', u:'Hz', min:150, max:1000, step:10, show:s=> s.brace==='auto', tip:'400 Hz clears most woofers' },
  { k:'bRows', t:'seg', l:'Rows of windows', o:[['auto','Auto'],['1','1'],['2','2'],['3','3'],['4','4'],['5','5']], show:s=> s.brace!=='none', tip:'Auto keeps windows square' },
  { k:'bCols', t:'seg', l:'Columns (side to side)', o:[['1','1'],['2','2'],['3','3'],['4','4']], show:s=> s.brace!=='none', tip:'A pair needs an even number' },
  { k:'rib', t:'range', l:'Rib width', u:'mm', min:15, max:60, step:1, show:s=> s.brace!=='none', tip:'Slot rib: board + 20 mm' },
  { k:'bRad', t:'range', l:'Window corner radius', u:'mm', min:0, max:40, step:1, show:s=> s.brace!=='none', tip:'Stops cracks, suits a router' },
  { k:'sheet', t:'seg', l:'Board', o:[['mdf','MDF'],['ply','Birch ply']], tip:'Birch ply rings higher than MDF' } ] };
var BOX_SHAPE_SEC = { h:'Box shape', tip:'Volume stays, proportions change', f:[
  { k:'shape', t:'seg', l:'Shape', o:[['rect','Rectangle'],['slope','Sloped front'],['splay','Splayed sides'],['round','Rounded edges'],['taper','Tapered tower'],['cut','Cut corners'],['step','Stepped front'],['hex','Hexagon'],['own','Your own']], tip:'Uneven walls mean fewer standing waves' },
  { k:'slope', t:'range', l:'Top depth (% of the bottom depth)', u:'%', min:30, max:95, step:1, show:s=> s.shape==='slope' },
  { k:'splay', t:'range', l:'Front width (% of the back width)', u:'%', min:40, max:95, step:1, show:s=> s.shape==='splay' },
  { k:'rad', t:'range', l:'Corner radius (inside)', u:'mm', min:10, max:250, step:1, show:s=> s.shape==='round', tip:'Leaves room for the driver' },
  { k:'taperW', t:'range', l:'Top width (% of the bottom width)', u:'%', min:40, max:95, step:1, show:s=> s.shape==='taper' },
  { k:'cutC', t:'range', l:'Corner cut (each way)', u:'mm', min:25, max:150, step:1, show:s=> s.shape==='cut', tip:'Wider cuts smooth the response more' },
  { k:'stepD', t:'range', l:'Step depth', u:'mm', min:25, max:150, step:1, show:s=> s.shape==='step', tip:'Sets the tweeter back in line with the woofer' },
  { k:'edgeR', t:'num', l:'Front edge roundover radius', u:'mm', min:0, max:60, step:1, tip:'Rounder edge, less ripple; 15–25 mm helps' },
  { k:'prop', t:'seg', l:'Proportions', o:[['golden','Golden'],['tall','Tall'],['wide','Wide'],['cube','Cube'],['custom','Custom']], tip:'Golden spreads the box modes; Tall for floor standers' },
  { k:'rH', t:'range', l:'Height ÷ width', min:0.5, max:4, step:0.05, show:s=> s.prop==='custom' },
  { k:'rD', t:'range', l:'Depth ÷ width', min:0.3, max:2.5, step:0.05, show:s=> s.prop==='custom' },
  { k:'tilt', t:'range', l:'Lean back', u:'°', min:0, max:20, step:0.5, tip:'Aims the drivers up' } ] };   // v3.75
// how far the woofer reaches in behind the front panel (mm, 0 = its depth is not known), and the least inside depth for it with 15 mm to spare
function drvReach(s, t){ return s.mDep > 0 ? Math.max(0, +s.mDep - t + (s.mount!=='surface' ? mntDrv(mntBox(s), 'Woofer').depth : 0)) : 0; }
function drvDepMin(s, t){ const r = s.roomy >= 1 ? drvReach(s, t) : 0; return r > 0 ? (r + 15)/(s.shape==='slope' ? 1 - (1 - Math.min(0.98, Math.max(0.2, (s.slope||60)/100)))*0.7 : 1) : 0; }
// the room the woofers take up inside, in litres: the cone and the magnet, less the air in the cut-out (0 when the depth is not known)
function drvTakes(s, N, id){ return drvTakes0(s, N) + (id ? lsdMouth.takes(id, s, N) : 0); }
function drvTakes0(s, N){ if(!(s.mDep > 0 && s.roomy >= 1)) return 0; const q = drvSpec(mntDrv(mntBox(s), 'Woofer')), rv = Math.max(5, Math.min(q.od*0.085, q.mr*0.7, q.cr*0.45)), h = Math.min(q.dep*0.42, q.cr*0.9), cone = Math.PI/3*h*(q.cr*q.cr + q.cr*rv + rv*rv), mag = Math.PI*q.mr*q.mr*q.dep*0.38, cut = s.cutD > 0 ? q.cut : Math.round(q.od*0.85*2)/2, hole = Math.PI*cut*cut/4*Math.max(0, (+s.t || 18) - (q.flush ? q.ft : 0));
  return Math.max(0, cone + mag - hole)/1e6*N; }
function boxShape(VbL, s, frameD, t, N, below, hMin, top){ if(s.shape==='own' && !s.body) s = Object.assign({}, s, { shape:'rect' }); if(SHP_NEW[s.shape]) return boxShapeNew(VbL, s, frameD, t, N, below, hMin, top);   // v0.446 hMin: the least inside height that fits every driver on the front
  const shape = s.shape || 'rect', prop = s.prop || 'golden';
  if(shape==='rect' && prop==='golden'){ const b = boxDimsN(VbL, frameD, t, N, below); b.shape = 'rect'; b.wF = b.w; b.WF = b.W; if(!(b.h < hMin) && !(b.d < drvDepMin(s, t)) && !(s.roomy > 0 && b.w < (frameD || 0) + 20)) return b; }
  if(!(VbL > 0) || !isFinite(VbL)) VbL = 1;
  const V = VbL*1e6, R = prop==='custom' ? [Math.max(0.3, s.rH||1.6), Math.max(0.2, s.rD||0.8)] : (BOX_PROPS[prop] || BOX_PROPS.golden);
  const k = shape==='slope' ? Math.min(0.98, Math.max(0.2, (s.slope||60)/100)) : shape==='splay' ? Math.min(0.98, Math.max(0.2, (s.splay||70)/100)) : 1;
  const af = (shape==='slope' || shape==='splay') ? (1 + k)/2 : 1, fw = shape==='splay' ? k : 1, fd = frameD || 0, C = 4 - Math.PI;
  let w = Math.max(Math.cbrt(V/(R[0]*R[1]*af)), (fd + 30)/fw);
  let h = Math.max(R[0]*w, N > 1 || below ? N*(fd + 15) + 30 + (below||0) : 0, hMin || 0), r = 0, small = 0;
  const depth = ()=> shape==='round' ? (V/h + C*r*r)/w : V/(h*w*af);
  if(shape==='round') r = Math.max(0, Math.min(s.rad||60, (w - fd - 20)/2));
  let d = depth(); if(shape==='round' && r > d/2){ r = d/2; d = depth(); }
  const dNeed = drvDepMin(s, t), dMin = Math.max(60, fd*0.55, dNeed); if(d < dMin && s.roomy > 0) hMin = Math.max(hMin || 0, N*(fd + 15) + 30 + (below||0)); if(d < dMin){ d = dMin; h = shape==='round' ? V/(w*d - C*r*r) : V/(w*d*af); }
  if(hMin && h < hMin - 0.01){ h = hMin; w = Math.max((fd + 30)/fw, V/(h*dMin*af)); if(shape==='round') r = Math.max(0, Math.min(s.rad||60, (w - fd - 20)/2, dMin/2)); d = depth(); if(d < dMin - 0.5) small = w*h*dMin*af/1e6; }   // narrower first; the depth gives only when the volume is too small for the drivers
  const b = { shape, k, r, w, h, d, wF:w*fw, dT:shape==='slope' ? d*k : d }; if(small) b.small = small;
  if(shape==='rect'){ Object.assign(b, { W:w + 2*t, H:h + 2*t, D:d + 2*t, WF:w + 2*t }); return b; }
  const pr = boxProfile(b), Q = polyOffset(pr.pts, t), us = Q.map(q=> q[0]), vs = Q.map(q=> q[1]), du = Math.max(...us) - Math.min(...us), dv = Math.max(...vs) - Math.min(...vs);
  if(pr.axis==='x') Object.assign(b, { W:w + 2*t, H:dv, D:du }); else Object.assign(b, { W:du, H:h + 2*t, D:dv });
  b.WF = shape==='splay' ? Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]) : b.W;   // outer front width (mitred corners)
  return b; }
// inner outline of a shaped box: plan (x, z) swept up the height, or side (z, y) swept across the width; kind names each wall
function boxProfile(b){ if(shpNew(b)) return shpProfile(b); const hd = b.d/2, hw = b.w/2;
  if(b.shape==='slope') return { axis:'x', len:b.w, pts:[[hd, 0], [hd, b.h], [hd - b.dT, b.h], [-hd, 0]], kind:['front','top','back','bottom'] };
  if(b.shape==='splay') return { axis:'y', len:b.h, pts:[[-b.wF/2, hd], [b.wF/2, hd], [hw, -hd], [-hw, -hd]], kind:['front','sideR','back','sideL'] };
  if(b.shape==='round' && b.r > 0.5){ const r = b.r, K = 6, pts = [], kind = [], mid = [];
    const C = [[hw - r, hd - r, 0], [-hw + r, hd - r, 90], [-hw + r, -hd + r, 180], [hw - r, -hd + r, 270]], flat = ['front','sideL','back','sideR'];
    C.forEach(([cx, cy, a0], c)=>{ for(let j=0;j<=K;j++){ const a = (a0 + j*90/K)*Math.PI/180; pts.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]); if(j < K){ kind.push('corner'); mid.push(j===K/2); } } kind.push(flat[c]); mid.push(true); });
    return { axis:'y', len:b.h, pts, kind, mid }; }
  return { axis:'y', len:b.h, pts:[[-hw, hd], [hw, hd], [hw, -hd], [-hw, -hd]], kind:['front','sideR','back','sideL'] }; }
var BOX_NUM = { front:1, back:2, sideL:3, sideR:4, top:5, bottom:6, corner:7, facetL:7, facetR:7, step:7, front2:8, rearL:3, rearR:4 };
function boxMap(pr, t){ return pr.axis==='x' ? (u, v, l)=> [l, t + v, u] : pr.axis==='z' ? (u, v, l)=> [u, t + v, l] : (u, v, l)=> [u, t + l, v]; }
function boxInnerVol(b){ if(ownBox(b)){ const G = lsdBody.geo(b); return G.bad ? 0 : G.S.volume(); } if(!b.shape || b.shape==='rect') return b.w*b.h*b.d/1e6; const pr = boxProfile(b); return Math.abs(polyArea(pr.pts))*pr.len/1e6; }
// draw a shaped box with the same look, labels, drivers, ports, slot, stuffing and air volume as gBox
function gBoxShaped(g, b, t, dDia, ports, o){ if(ownBox(b)) return gBoxOwn(g, b, t, dDia, ports, o);
  const pr = boxProfile(b), P = pr.pts, Q = polyWalls(pr, b, t), map = boxMap(pr, t), mat = gMat(0, APP.panelOp), n = P.length, L = pr.len, l0 = pr.axis!=='y' ? -L/2 : 0, l1 = l0 + L, hd = b.D/2;
  const sg = polyArea(P) > 0 ? 1 : -1, add = geo=>{ const m = new THREE.Mesh(geo, mat); g.add(m); gEdges(m, g); return m; };
  // walls: flat walls are one panel each; the segments of a round corner are joined into one curved panel (no seams drawn between them)
  const pen = o.pen, fI = pr.kind.indexOf('front'), f2 = pen ? pr.kind.indexOf('front2') : -1, bI = pr.kind.indexOf('back'), sideI = pen && pr.axis==='y' ? ['left','right'].filter(F=> pen[F] && pen[F].length).map(F=> pr.kind.indexOf(SHP_KIND[F])) : [];   // v3.68 side walls with holes
  for(let i=0;i<n;i++){ if(pr.kind[i]==='corner' && pr.kind[(i-1+n)%n]==='corner') continue; if(pen && (i===fI || i===f2 || i===bI || sideI.includes(i))) continue; let j = i; while(pr.kind[i]==='corner' && pr.kind[(j+1)%n]==='corner') j++;
    const ids = []; for(let k=i;k<=j+1;k++) ids.push(k%n); add(gPrismGeo(ids.map(k=> P[k]).concat(pr.kind[i]==='bottom' && pr.kind[(i+1)%n]==='front' && pen && pen.front.some(q=> q.end) ? [[P[(i+1)%n][0] + t, P[(i+1)%n][1]]] : [], ids.slice().reverse().map(k=> Q[k])), l0, l1, map)); }
  for(let i=0;i<n;i++){ const i2 = (i+1)%n; if(pr.mid && !pr.mid[i]) continue; const mx = (Q[i][0] + Q[i2][0])/2, my = (Q[i][1] + Q[i2][1])/2, dx = Q[i2][0] - Q[i][0], dy = Q[i2][1] - Q[i][1], l = Math.hypot(dx, dy) || 1;
    const p = map(mx + sg*dy/l*3, my - sg*dx/l*3, (l0 + l1)/2); gLabel(g, b.shape==='hex' && pr.kind[i][0]==='f' && i!==fI ? (pr.kind[i]==='facetL' ? 3 : 4) : BOX_NUM[pr.kind[i]], p[0], p[1], p[2]); }
  const capF = F=> pen && pr.axis==='x' && pen[F] && pen[F].length ? shpFace(b, t, F) : null, cL = capF('left'), cR = capF('right'), fr = pen && pr.axis==='z' ? shpFace(b, t, 'front') : null, bk = pen && pr.axis==='z' ? shpFace(b, t, 'back') : null, capHoles = (sf, list)=> list.map(q=>{ const h = sf.hole(q); if(q.rect) return { rect:true, x:h[0], y:h[1], w:q.w, h:q.h }; return { x:h[0], y:h[1], r:q.cut/2, rOut:q.od > 0 ? (q.od + (o.clr || 0))/2 : 0, depth:q.od > 0 ? q.depth : 0 }; });   // v3.68 the sloped box's side panels with holes
  if(bk) gHoled(g, mat, 0, 0, t, capHoles(bk, pen.back), (X, Y, Z)=> [X, t + Y, l0 - t + Z], Q); else if(cL) gHoled(g, mat, 0, 0, t, capHoles(cL, pen.left), (X, Y, Z)=> [l0 - t + Z, t + Y, X], Q); else add(gPrismGeo(Q, l0 - t, l0, map));
  if(fr) gHoled(g, mat, 0, 0, t, capHoles(fr, pen.front), (X, Y, Z)=> [X, t + Y, l1 + t - Z], Q); else if(cR) gHoled(g, mat, 0, 0, t, capHoles(cR, pen.right), (X, Y, Z)=> [l1 + t - Z, t + Y, X], Q); else add(gPrismGeo(Q, l1, l1 + t, map));
  const cu = Q.reduce((a, q)=> a + q[0], 0)/n, cv = Q.reduce((a, q)=> a + q[1], 0)/n;
  if(pr.axis==='x'){ const a = map(cu, cv, l0 - t - 3), c = map(cu, cv, l1 + t + 3); gLabel(g, 3, a[0], a[1], a[2]); gLabel(g, 4, c[0], c[1], c[2]); }
  else if(pr.axis==='z'){ gLabel(g, 1, b.W/2 - t - 36, t + 36, l1 + t + 3); gLabel(g, 2, 0, b.H/2, l0 - t - 3); }
  else { const a = map(cu, cv, l1 + t + 3), c = map(cu, cv - 40, l0 - t - 3); gLabel(g, 5, a[0], a[1], a[2]); gLabel(g, 6, c[0], c[1], c[2]); }
  if(pen){ const c = o.clr || 0, wall = (i, list, sf)=>{ const i2 = (i+1)%n, Q0 = Q[i], Q1 = Q[i2], P0 = P[i], P1 = P[i2], ex = Q1[0] - Q0[0], ey = Q1[1] - Q0[1], Lo = Math.hypot(ex, ey), e = [ex/Lo, ey/Lo];
      const mq = [(Q0[0] + Q1[0])/2, (Q0[1] + Q1[1])/2], mp = [(P0[0] + P1[0])/2, (P0[1] + P1[1])/2]; let nI = [-e[1], e[0]]; if((mp[0] - mq[0])*nI[0] + (mp[1] - mq[1])*nI[1] < 0) nI = [e[1], -e[0]];
      const Tn = Math.abs((mp[0] - mq[0])*nI[0] + (mp[1] - mq[1])*nI[1]) || t, s0 = (P0[0] - Q0[0])*e[0] + (P0[1] - Q0[1])*e[1], s1 = (P1[0] - Q0[0])*e[0] + (P1[1] - Q0[1])*e[1];
      const toW = (X, Y, Z)=>{ const f = Z/Tn; let x = X; if(X < 0.01) x = s0*f; else if(X > Lo - 0.01) x = Lo + (s1 - Lo)*f; return map(Q0[0] + e[0]*x + nI[0]*Z, Q0[1] + e[1]*x + nI[1]*Z, l0 + Y); };   // the panel's mitred ends follow the corners
      const loc = sf ? sf.loc : o=> pr.axis==='x' ? [((o.y - t) - Q0[1])/(Math.abs(e[1]) > 1e-6 ? e[1] : 1), o.x - l0] : [(o.x - Q0[0])/(Math.abs(e[0]) > 1e-6 ? e[0] : 1), o.y - t - l0];
      gHoled(g, mat, Lo, L, Tn, list.map(o=>{ const q = loc(o); return o.rect ? { rect:true, x:q[0], y:q[1], w:pr.axis==='x' ? o.h : o.w, h:pr.axis==='x' ? o.w : o.h, end:!o.end ? '' : pr.axis==='x' ? 'x' : 'y' } : { x:q[0], y:q[1], r:o.cut/2, rOut:o.od > 0 ? (o.od + c)/2 : 0, depth:o.od > 0 ? o.depth : 0 }; }), toW);
      return o=>{ const q = loc(o); return toW(q[0], q[1], 0); }; };
    const low = f2 >= 0 ? pen.front.filter(q=> !q.up) : pen.front, atF = fI >= 0 ? wall(fI, low) : null, at2 = f2 >= 0 ? wall(f2, pen.front.filter(q=> q.up)) : null, atB = bI >= 0 ? wall(bI, pen.back, shpFace(b, t, 'back')) : null, zF = atF ? atF({ x:0, y:b.H/2 })[2] : hd;   // the front face (a sloped box is not centred front to back)
    if(atB){ const kb = shpFace(b, t, 'back'); if(kb) atB.nO = kb.nO; }
    gMntParts(g, at2 ? Object.assign({}, pen, { front:low }) : pen, null, zF, -hd, o.portL || 0, atB); if(at2) gMntParts(g, { front:pen.front.filter(q=> q.up), back:[] }, null, zF - b.sd, -hd, 0, atB);
    const atS = {}; sideI.forEach(i=>{ const F = pr.kind[i]==='sideL' ? 'left' : 'right'; atS[F] = wall(i, pen[F], shpFace(b, t, F)); });   // v3.68 the side walls with their holes
    ['back','left','right'].forEach(F=>{ const list = (pen[F] || []).filter(q=> ['drv','pr','port'].includes(q.kind)); if(!list.length) return; const sf = shpFace(b, t, F); if(!sf) return; const at = F==='back' && atB ? atB : sf.cap ? sf.at : atS[F]; if(!at) return;
      const Z = new THREE.Vector3(...sf.nO).normalize(), X = new THREE.Vector3(0, 1, 0).cross(Z).normalize(), Y = Z.clone().cross(X);   // the panel's own frame: across, up its face, out
      list.forEach(q=>{ const p = at(q), sub = new THREE.Group(); sub.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); sub.position.set(p[0], p[1], p[2]).sub(X.clone().multiplyScalar(q.x)).sub(Y.clone().multiplyScalar(q.y)); g.add(sub); mntDrawOne(sub, q, 0); }); }); }
  else { const dd = Math.min(dDia, (b.wF || b.w) - 10); (o.drv || [b.H*0.66]).forEach(y=> gDriver(g, dd, 0, y, hd + 4)); }
  let num = boxPortNo(b); const py = o.portY || b.H*0.22;
  (ports||[]).forEach(p=>{ if(pen){ gLabel(g, num++, p.x, py + p.d/2 + 26, hd + 4); return; } const tube = new THREE.Mesh(new THREE.CylinderGeometry(p.d/2+3, p.d/2+3, p.l, 32, 1, true), new THREE.MeshStandardMaterial({ color:0x55595f, roughness:0.7, side:THREE.DoubleSide })); tube.rotation.x = Math.PI/2; tube.position.set(p.x, py, hd - p.l/2 + 2); g.add(tube); gLabel(g, num++, p.x, py + p.d/2 + 26, hd + 4); });
  if(o.slot){ const sl = o.slot, w = Math.min(sl.w, slotMax(b, t)), Ls = Math.max(5, Math.min(sl.L - t, b.d - 10)), zc = b.d/2 - Ls/2, x0 = slotX(b, t, w), ns = slotSides(b, w);
    gPanelBox(g, w, t, Ls, x0, t + (b.wY0 || 0) + sl.h + t/2, zc, mat); gLabel(g, num++, x0, t + (b.wY0 || 0) + sl.h + t + 20, zc);
    for(let q=0;q<ns;q++){ gPanelBox(g, t, sl.h + t, Ls, x0 + (q ? -1 : 1)*(w/2 + t/2), t + (b.wY0 || 0) + (sl.h + t)/2, zc, mat); if(!q) gLabel(g, num++, x0 + w/2 + t + 20, t + (b.wY0 || 0) + sl.h/2, zc); } }
  const inside = (x, y, z)=> !(b.hW && (y > t + (b.wY0 || 0) + b.hW || y < t + (b.wY0 || 0))) && (pr.axis==='x' ? Math.abs(x) < L/2 && polyIn(P, z, y - t) : pr.axis==='z' ? Math.abs(z) < L/2 && polyIn(P, x, y - t) : y > t && y < t + L && polyIn(P, x, z));
  const lo = [-b.W/2, 0, -hd], hi = [b.W/2, b.H, hd];
  if(o.fill) gStuff(g, lo, hi, o.fill, (x, y, z)=> inside(x, y, z) && !(o.slot && y < t + (b.wY0 || 0) + o.slot.h + 2*t + 4 && z > b.d/2 - o.slot.L - 4));
  if(o.vol) gVolume(g, b.hW ? (pr.axis!=='y' ? gPrismGeo(polyClipV(P, b.wY0 || null, (b.wY0 || 0) + b.hW), l0, l1, map) : gPrismGeo(P, b.wY0 || 0, (b.wY0 || 0) + b.hW, map)) : gPrismGeo(P, l0, l1, map), o.vol);
  if(o.lin) gLining(g, b, t, o.lin); }   // v0.388
// cut list for a shaped box: outer (long-point) sizes and the mitre angle at each end
function boxCutShaped(b, t, N){ if(!b.shape || b.shape==='rect') return boxCut(b, t, N);
  if(shpNew(b)) return shpCut(b, t, N);
  const pr = boxProfile(b), P = pr.pts, Q = polyWalls(pr, b, t), n = P.length, L = pr.len, rows = [], r0 = x=> Math.round(x);
  const len = i=> Math.hypot(Q[(i+1)%n][0] - Q[i][0], Q[(i+1)%n][1] - Q[i][1]);
  const turn = i=>{ const a = P[(i-1+n)%n], p = P[i], c = P[(i+1)%n], v1 = [a[0]-p[0], a[1]-p[1]], v2 = [c[0]-p[0], c[1]-p[1]]; const cs = (v1[0]*v2[0] + v1[1]*v2[1])/(Math.hypot(...v1)*Math.hypot(...v2)); return (180 - Math.acos(Math.max(-1, Math.min(1, cs)))*180/Math.PI)/2; };
  const bev = i=> `ends mitred ${turn(i).toFixed(1)}° and ${turn((i+1)%n).toFixed(1)}°`, idx = k=> pr.kind.indexOf(k), drv = N > 1 ? `; takes ${N} driver holes, one above the other` : '';
  const us = Q.map(q=> q[0]), vs = Q.map(q=> q[1]), bu = Math.max(...us) - Math.min(...us), bv = Math.max(...vs) - Math.min(...vs);
  if(b.shape==='slope'){ const f = idx('front'), k = idx('back'), tp = idx('top'), bt = idx('bottom');
    rows.push({ part:'1 · Front baffle', qty:1, a:b.w, b:len(f), thk:t, note:'between the sides; ' + bev(f) + drv }, { part:'2 · Sloped back', qty:1, a:b.w, b:len(k), thk:t, note:`between the sides, leaning in ${(Math.atan2(b.d - b.dT, b.h)*180/Math.PI).toFixed(1)}°; ` + bev(k) },
      { part:'3, 4 · Side panel', qty:2, a:bu, b:bv, thk:t, note:`cut to the side profile: ${r0(len(bt))} mm along the bottom, ${r0(len(tp))} along the top, ${r0(len(f))} up the front; covers the other panels' ends` },
      { part:'5 · Top', qty:1, a:b.w, b:len(tp), thk:t, note:'between the sides; ' + bev(tp) }, { part:'6 · Bottom', qty:1, a:b.w, b:len(bt), thk:t, note:'between the sides; ' + bev(bt) }); return rows; }
  if(b.shape==='splay'){ const f = idx('front'), k = idx('back'), sd = idx('sideR');
    rows.push({ part:'1 · Front baffle', qty:1, a:len(f), b:L, thk:t, note:bev(f) + drv }, { part:'2 · Back', qty:1, a:len(k), b:L, thk:t, note:bev(k) },
      { part:'3, 4 · Side panel', qty:2, a:len(sd), b:L, thk:t, note:`splayed ${(Math.atan2((b.w - b.wF)/2, b.d)*180/Math.PI).toFixed(1)}° in towards the front; ` + bev(sd) },
      { part:'5, 6 · Top / bottom', qty:2, a:bu, b:bv, thk:t, note:`cut to the trapezoid: ${r0(len(f))} mm across the front, ${r0(len(k))} across the back; covers the walls` }); return rows; }
  const f = idx('front'), k = idx('back'), sd = idx('sideR'), arc = pr.mid ? (b.r + t)*Math.PI/2 : 0;
  rows.push({ part:'1 · Front baffle', qty:1, a:len(f), b:L, thk:t, note:'flat part between the round corners' + drv }, { part:'2 · Back', qty:1, a:len(k), b:L, thk:t, note:'flat part between the round corners' },
    { part:'3, 4 · Side panel', qty:2, a:len(sd), b:L, thk:t, note:'flat part between the round corners' },
    { part:'5, 6 · Top / bottom', qty:2, a:bu, b:bv, thk:t, note:`corners rounded to ${r0(b.r + t)} mm outside; cover the walls` });
  if(arc > 0) rows.push({ part:'7 · Round corner', qty:4, a:arc, b:L, thk:t, note:`${r0(b.r)} mm inside radius: kerf-bent ply, bending ply or glued staves (the length is the outside arc)` });
  return rows; }

// ---- open baffle: outline shapes, wings, bottom plate, lean-back
function obOutline(s, H){ const hw = s.W/2, K = 10;
  if(s.shape==='taper'){ const tw = Math.max(0.3, Math.min(1, (s.topW||60)/100))*hw; return { pts:[[-hw, 0], [hw, 0], [tw, H], [-tw, H]], side:[[hw, 0], [tw, H]], sideTop:H }; }
  if(s.shape==='round'){ const r = Math.max(1, Math.min(s.rad||80, hw - 1, H/2)), pts = [[-hw, 0], [hw, 0]];
    for(let j=0;j<=K;j++){ const a = j*Math.PI/2/K; pts.push([hw - r + r*Math.cos(a), H - r + r*Math.sin(a)]); } for(let j=0;j<=K;j++){ const a = Math.PI/2 + j*Math.PI/2/K; pts.push([-hw + r + r*Math.cos(a), H - r + r*Math.sin(a)]); }
    return { pts, side:[[hw, 0], [hw, H - r]], sideTop:H - r, r }; }
  if(s.shape==='arch'){ const r = hw, yc = Math.max(H*0.5, H - r), pts = [[-hw, 0], [hw, 0]], ry = H - yc;
    for(let j=0;j<=2*K;j++){ const a = j*Math.PI/(2*K); pts.push([r*Math.cos(a), yc + ry*Math.sin(a)]); } return { pts, side:[[hw, 0], [hw, yc]], sideTop:yc, r }; }
  return { pts:[[-hw, 0], [hw, 0], [hw, H], [-hw, H]], side:[[hw, 0], [hw, H]], sideTop:H }; }
// wing depth beside height y (tapered wings shrink towards the top)
// v0.421 the bottom plate is never shallower than the wings' floor edge, so the wings always stand on it (it was left short when the plate depth was set below the wing depth)
function obPlateD(s, top){ const D = Math.max(20, s.botD || 250); if(!(s.wing > 0)) return D; const a = s.wShape==='angled' ? Math.max(0, Math.min(60, s.wAng || 0))*Math.PI/180 : 0; return Math.max(D, obWing(s, 0, top)*Math.cos(a)); }
function obWing(s, y, top){ if(!(s.wing > 0)) return 0; return s.wShape==='taper' ? s.wing*(1 - (1 - Math.max(0, Math.min(100, s.wTop==null ? 50 : s.wTop))/100)*Math.min(1, y/Math.max(1, top))) : s.wing; }
function gBaffle(g, s, d){
  const mat = gMat(0, Math.max(0.6, APP.panelOp)), th = (s.tilt||0)*Math.PI/180, T = s.t, O = d.O, H = d.H;
  const tg = new THREE.Group(); tg.rotation.x = -th; tg.userData.obTilt = true; g.add(tg);   // leans back about the baffle's back bottom edge
  const L = mntObLayout(s, d), cl = s.clr || 0;   // v3.54 the baffle with its cut-outs and pockets
  gHoled(tg, mat, 0, 0, T, L.front.map(o=> o.rect ? { rect:true, x:o.x, y:o.y, w:o.w, h:o.h } : ({ x:o.x, y:o.y, r:o.cut/2, rOut:o.od > 0 ? (o.od + cl)/2 : 0, depth:o.od > 0 ? o.depth : 0, back:!!o.rear })), (x, y, z)=> [x, y, T - z], O.pts);
  gLabel(tg, 1, s.W/2 - 40 - (s.shape==='taper' ? 20 : 0), 40, T + 2);
  gMntParts(tg, Object.assign({}, L, { front:L.front.filter(o=> !o.rear && !o.wg) }), s, T, 0, 0); obRearDraw(tg, L); L.front.filter(o=> o.wg).forEach(o=> wgDraw(tg, s, o, T/2)); lsdMouth.headsDraw(tg, 'ob', d);   // v3.71 the waveguide pod   // v3.68 drivers mounted from behind
  let num = 2;
  if(s.wing > 0){ const a = s.wShape==='angled' ? Math.max(0, Math.min(60, s.wAng||0))*Math.PI/180 : 0;
    [-1, 1].forEach(sgn=>{ const E0 = [sgn*O.side[0][0], O.side[0][1], 0], E1 = [sgn*O.side[1][0], O.side[1][1], 0], dir = [sgn*Math.sin(a), 0, -Math.cos(a)];
      const e = [E1[0]-E0[0], E1[1]-E0[1], 0], nw = [e[1]*dir[2] - e[2]*dir[1], e[2]*dir[0] - e[0]*dir[2], e[0]*dir[1] - e[1]*dir[0]], nl = Math.hypot(...nw) || 1; let nn = nw.map(v=> v/nl); if(nn[0]*sgn > 0) nn = nn.map(v=> -v);   // inward
      const D0 = obWing(s, 0, O.sideTop), D1 = obWing(s, O.sideTop, O.sideTop), at = (p, D)=> [p[0] + dir[0]*D, p[1] + dir[1]*D, p[2] + dir[2]*D], lift = p=>{ const y = Math.max(p[1], -p[2]*Math.tan(th)); return [p[0] + (Math.abs(e[1]) > 1e-6 ? e[0]*(y - p[1])/e[1] : 0), y, p[2]]; };   // v0.474 the foot is cut along the wing's own edge
      const o = [E0, E1, at(E1, D1), lift(at(E0, D0))], i = o.map(p=> [p[0] + nn[0]*T, p[1] + nn[1]*T, p[2] + nn[2]*T]); i[0] = lift(i[0]); i[3] = lift(i[3]);
      const wm = new THREE.Mesh(gHexGeo(o, i), mat); wm.userData.obWing = sgn; tg.add(wm); gEdges(wm, tg); gLabel(tg, sgn < 0 ? 2 : 3, sgn*(O.side[0][0] + 2), O.sideTop/2, -D0/2); });
    num = 4; }
  if(s.bot){ const D = obPlateD(s, O.sideTop), wa = s.wing > 0 && s.wShape==='angled' ? Math.max(0, Math.min(60, s.wAng||0))*Math.PI/180 : 0, hf = O.side[0][0] - (s.wing > 0 ? T/Math.cos(wa) : 0);
    const hb = hf + Math.min(D, s.wing > 0 ? obWing(s, 0, O.sideTop)*Math.cos(wa) : 0)*Math.tan(wa), Dw = hb > hf + 0.5 ? Math.min(D, obWing(s, 0, O.sideTop)*Math.cos(wa)) : D, pts = Dw < D - 0.5 ? [[-hf, 0], [hf, 0], [hb, -Dw], [hb, -D], [-hb, -D], [-hb, -Dw]] : [[-hf, 0], [hf, 0], [hb, -D], [-hb, -D]];
    const pm = new THREE.Mesh(gPrismGeo(pts, 0, T, (u, v, l)=> [u, l, v]), mat); pm.userData.obPlate = true; g.add(pm); gEdges(pm, g); gLabel(g, num, 0, T + 24, -D/2); }
}

// ---- v3.54 cut-outs: every hole in a panel (drivers, ports, slot, terminals) with its through-cut, flange recess and screw circle, for the 3D view, the cut list and the CNC DXF ----
const MNT_DEF = { cutD:145, mount:'flush', flT:6.5, bcd:159, nH:4, hD:4.3, mDep:0, magD:0, roomy:0, szNew:'', clr:1, term:'posts', postD:8, termD:75, chk:false };
function prtBolted(s){ return ['os','exp','tractrix'].includes(s.shape); }
const MNT_FIELDS = [
  { k:'frameD', t:'num', l:'Woofer frame Ø (outside)', u:'mm', min:30, max:500, step:0.5, tip:'From the datasheet' },
  { k:'cutD', t:'num', l:'Woofer cut-out Ø (0 = estimate)', u:'mm', min:0, max:480, step:0.5, tip:'0 = 85 % of the frame, an estimate' },
  { k:'mount', t:'seg', l:'Mounting', o:[['flush','Flush (recessed)'],['surface','On the surface']], tip:'Flush is smoother' },
  { k:'flT', t:'num', l:'Flange thickness = recess depth (0 = estimate)', u:'mm', min:0, max:30, step:0.1, show:s=> s.mount!=='surface' },
  { k:'bcd', t:'num', l:'Screw circle Ø (0 = estimate)', u:'mm', min:0, max:500, step:0.5, show:s=> s.nH > 0 },
  { k:'nH', t:'seg', lim:[0, 24], l:'Screws', o:[[0,'None'],[4,'4'],[6,'6'],[8,'8']] },
  { k:'hD', t:'num', l:'Screw hole Ø', u:'mm', min:1, max:12, step:0.1, show:s=> s.nH > 0, tip:'Pilot size, or larger for T-nuts' },
  { k:'clr', t:'num', l:'Recess allowance (added to every flange Ø)', u:'mm', min:0, max:5, step:0.1, tip:'Pocket wider by this; 1 mm is usual' },
  { k:'term', t:'seg', l:'Terminals (back panel)', o:[['posts','2 binding posts'],['cup','Terminal cup'],['none','None']], tip:'Posts 19 mm apart, or one round cup' },
  { k:'postD', t:'num', l:'Binding post hole Ø', u:'mm', min:3, max:20, step:0.5, show:s=> s.term==='posts', tip:'8 mm suits most posts' },
  { k:'termD', t:'num', l:'Terminal cup cut-out Ø', u:'mm', min:20, max:150, step:0.5, show:s=> s.term==='cup', tip:'From its datasheet' } ];
const MNT_PORT_FIELDS = [
  { k:'pWall', t:'num', l:'Port tube wall', u:'mm', min:0, max:15, step:0.1, tip:'Hole = inside Ø + 2 × wall' },
  { k:'pFlD', t:'num', l:'Port flange Ø (0 = plain tube)', u:'mm', min:0, max:300, step:0.5, tip:'Pocket for a flush port' },
  { k:'pFlT', t:'num', l:'Port flange thickness', u:'mm', min:0, max:20, step:0.1, show:s=> s.pFlD > 0 } ];
// the tweeter and midrange mount with the crossover's drivers
const MNT_XO_DEF = { mFr:'', uFr:'', tFr:'', mTop:false, uTop:false, tTop:false, zSeat:0, tHorn:false, hnW:300, hnH:162, hnL:201, hnFW:360, hnFH:200, hnFT:15, hnDO:100, hnDL:60, hnTh:25, tOD:100, tCut:71, tMount:'flush', tFlT:3, tBcd:88.5, tNH:4, tHD:4, tDome:26, tExit:0, tCd:false, mOD:120, mCut:0, mMount:'flush', mFlT:0, mBcd:0, mNH:4, mHD:4, uOD:85, uCut:0, uMount:'flush', uFlT:0, uBcd:0, uNH:4, uHD:4 };
function mntXoFields(p, nm){ const show = s=> p==='m' ? s.ways >= 3 : p==='u' ? s.ways==4 : true; return [
  { k:p+'OD', t:'num', l:nm+' faceplate / frame Ø', u:'mm', min:20, max:400, step:0.5, show },
  { k:p+'Cut', t:'num', l:nm+' cut-out Ø (0 = estimate)', u:'mm', min:0, max:380, step:0.5, show },
  { k:p+'Mount', t:'seg', l:nm+' mounting', o:[['flush','Flush'],['surface','Surface']], show },
  { k:p+'FlT', t:'num', l:nm+' flange thickness (0 = estimate)', u:'mm', min:0, max:20, step:0.1, show:s=> show(s) && s[p+'Mount']!=='surface' },
  { k:p+'NH', t:'seg', l:nm+' screws', o:[[0,'None'],[3,'3'],[4,'4'],[6,'6']], show },
  { k:p+'Bcd', t:'num', l:nm+' screw circle Ø (0 = estimate)', u:'mm', min:0, max:400, step:0.5, show:s=> show(s) && s[p+'NH'] > 0 },
  { k:p+'HD', t:'num', l:nm+' screw hole Ø', u:'mm', min:1, max:10, step:0.1, show:s=> show(s) && s[p+'NH'] > 0 } ].concat(p==='t' ? [{ k:'tDome', t:'num', l:'Dome Ø (for the 3D view)', u:'mm', min:10, max:80, step:0.5 },
    { k:'tHorn', t:'check', l:'Compression driver on a horn, on top of the box', show:s=> ['sealed','ported'].includes(FLOW.spk), tip:'Sits on a horn on top of the box' },
    { k:'hnW', t:'num', l:'Horn mouth width', u:'mm', min:50, max:600, step:1, show:s=> !!s.tHorn }, { k:'hnH', t:'num', l:'Horn mouth height', u:'mm', min:30, max:400, step:1, show:s=> !!s.tHorn },
    { k:'hnL', t:'num', l:'Horn depth (mouth to throat)', u:'mm', min:20, max:600, step:1, show:s=> !!s.tHorn },
    { k:'hnFW', t:'num', l:'Horn flange width', u:'mm', min:60, max:700, step:1, show:s=> !!s.tHorn }, { k:'hnFH', t:'num', l:'Horn flange height', u:'mm', min:40, max:500, step:1, show:s=> !!s.tHorn }, { k:'hnFT', t:'num', l:'Horn flange thickness', u:'mm', min:3, max:40, step:0.5, show:s=> !!s.tHorn },
    { k:'hnTh', t:'num', l:'Throat size', u:'mm', min:10, max:80, step:0.5, show:s=> !!s.tHorn, tip:'Horn’s throat; 1 inch driver: 25.4 mm' },
    { k:'hnDO', t:'num', l:'Driver body Ø (for the 3D view)', u:'mm', min:40, max:250, step:1, show:s=> !!s.tHorn }, { k:'hnDL', t:'num', l:'Driver length (for the 3D view)', u:'mm', min:20, max:200, step:1, show:s=> !!s.tHorn }] : []); }
// the estimate for a cut-out: 0.85 of the frame, but at least 4% more than the cone. 119 real woofers are all more than that (5.7% at the least)
function drvCutEst(od, sd){ return Math.round(Math.max(od*0.85, Math.min(od*0.95, sd > 0 ? 1.04*2*Math.sqrt(sd/Math.PI)*10 : 0))*2)/2; }
// one driver's mounting, with estimates filled in and named
function mntDrv(o, who){ const od = +o.od || 0, est = o.odEst ? ['frame Ø'] : []; let cut = +o.cut || 0, dep = 0, bcd = +o.bcd || 0;
  if(!(cut > 0)){ cut = drvCutEst(od, +o.sd || 0); est.push('cut-out'); }
  if(o.mount!=='surface'){ dep = +o.flT || 0; if(!(dep > 0)){ dep = Math.round(Math.max(3, Math.min(8, od*0.035))*2)/2; est.push('flange thickness'); } }
  const nH = +o.nH || 0; if(nH > 0 && !(bcd > 0)){ bcd = Math.round((od + cut)/2); est.push('screw circle, number and size of the screws'); }
  return { kind:'drv', who, od, cut, depth:dep, bcd:nH > 0 ? bcd : 0, nH, hD:+o.hD || 4, est, chk:!!o.chk, mdep:+o.mdep || 0, mag:+o.mag || 0, sd:+o.sd || 0 }; }
function mntBox(s){ return { od:s.frameD || Math.round(Math.sqrt(s.Sd/Math.PI)*20*1.25), odEst:!!s.odEst || !(s.frameD > 0), chk:!!s.chk, cut:s.cutD, mount:s.mount, flT:s.flT, bcd:s.bcd, nH:s.nH, hD:s.hD, mdep:s.mDep, mag:s.magD, sd:s.Sd }; }
function mntXo(p){ const x = GT.xo ? GT.xo.s : MNT_XO_DEF; return { od:x[p+'OD'] || (p==='t' ? 100 : 120), odEst:!!x[p+'ODest'] || !(x[p+'OD'] > 0), chk:!!x[p+'Chk'], cut:x[p+'Cut'], mount:x[p+'Mount'], flT:x[p+'FlT'], bcd:x[p+'Bcd'], nH:x[p+'NH'], hD:x[p+'HD'], mdep:x[p+'Dep'], mag:x[p+'Mag'] }; }
// which extra drivers this design carries on its baffle
function mntWays(id){ try{ if(typeof FLOW==='undefined' || !FLOW || !FLOW.ready || FLOW.spk!==id || !flowHasXo()) return { tw:false, mid:false, half:false }; return { tw:true, mid:FLOW.ways >= 3, up:FLOW.ways==4, half:FLOW.ways==2.5 || FLOW.ways==3.5 }; }catch(e){ return { tw:false, mid:false, half:false }; } }
// the layout on a box: x from the centre line, y up from the bottom of the box (outside); panel coordinates are added for the cut list
// v0.471 a slot port stays on the flat part of the front. On a splayed or rounded box the walls curve or run away from it, so it gets two sides of its own
function slotMax(b, t){ return shpSides(b) ? shpSlotW(b, t) : b.shape==='round' ? Math.max(20, b.w - 2*(b.r || 0)) : b.shape==='splay' ? Math.max(20, b.wF - 2*t) : b.wF || b.w; }
function slotSides(b, w){ return shpSides(b) ? 2 : b.shape==='round' || b.shape==='splay' ? 2 : w < (b.wF || b.w) - 1 ? 1 : 0; }
function slotX(b, t, w){ return shpSides(b) ? 0 : b.shape==='round' || b.shape==='splay' ? 0 : -(b.wF || b.w)/2 + w/2; }
// the width the front panel is cut to, which on a splayed or rounded box is not the inside width
function frontCutW(b, t){ return shpSides(b) ? b.WF : b.shape==='round' ? boxCutShaped(b, t, 1)[0].a : b.shape==='splay' ? b.WF : b.wF || b.w; }
// the litres a round or slot port takes inside the box, walls included
// v0.475 the air that moves with a slot along the floor of a box, at both ends. Inside: the exact sum over the box's own modes for a slot at the bottom of one wall.
// Outside: a flat rectangle in a baffle, and with the box on the floor its mirror image below the floor as well. b: inside sizes in mm, w: slot width in mm
// v0.493 port positions: which panels the port leaves through. 'fb' and 'lr' share it between two panels. A shaped box keeps to what it can build
const PORT_FACE_OPTS = [['front','Front'],['back','Back'],['fb','Front and back'],['left','Left side'],['right','Right side'],['lr','Both sides'],['bottom','Bottom']];
function lsdFaces(s, b){ const rect = !(b && b.shape && b.shape!=='rect'), slot = s.pType==='slot', f = (slot ? s.slotFace : s.ptFace) || 'front';
  if(rect) return f==='fb' ? ['front','back'] : f==='lr' ? ['left','right'] : [['back','left','right','bottom'].includes(f) ? f : 'front'];
  return [!slot && ['back','left','right'].includes(f) && !(SHP_OFF[b.shape] && SHP_OFF[b.shape][f]) ? f : 'front']; }
function lsdPortN(s, b){ return s.pType==='slot' ? lsdFaces(s, b).length : Math.max(lsdFaces(s, b).length, s.Np || 1); }
function lsdSideFace(f){ return f==='left' || f==='right'; }
// the inside width a slot can take on its wall, and the box as that slot sees it (a slot on a side runs across the box)
function lsdSlotSpan(s, b){ return lsdSideFace(lsdFaces(s, b)[0]) ? b.d : slotMax(b, s.t); }
// v0.519 a typed width that reaches both sides is kept as 0 (full width), so the slot follows when the box changes size. A narrower one stays as typed
// v0.533 a slot off the floor stands on a board of its own, so it is either on the floor or at least that board's thickness up
function lsdSlotUp(s, b){ const y = +s.slY || 0; if(!(y > 0) || (b.shape && b.shape!=='rect') || lsdFaces(s, b)[0]==='bottom') return 0; const t = +s.t || 18, top = (b.hW || b.h) - (+s.sH || 50) - t; return top < t || y < t/2 ? 0 : Math.max(t, Math.min(top, y)); }
function lsdSlotFull(s){ try{ if(!s || s.pType!=='slot' || !(s.sW > 0)) return false; const d = GT.ported.compute(s); if(!d || !d.box || !d.slot || !(s.sW >= lsdSlotSpan(s, d.box) - 1)) return false; s.sW = 0; return true; }catch(e){ return false; } }
function lsdSlotOpen(){ const t = GT.ported, same = t.last===gSnap(t); if(lsdSlotFull(t.s) && same) t.last = gSnap(t); }   // a design just opened: no Undo step of its own
function lsdSlotBox(s, b){ return lsdSideFace(lsdFaces(s, b)[0]) ? { w:b.d, h:b.h, d:b.w, hW:b.hW } : b; }
// the slot as it is built, mm: the shelf length, and when folded the riser that carries it up the far wall. u runs across the wall, z inwards from it
function lsdSlots(s, b, d){ const faces = lsdFaces(s, b), n = faces.length, rect = !(b.shape && b.shape!=='rect'), side = lsdSideFace(faces[0]), t = +s.t || 18, h = +s.sH || 50, span = lsdSlotSpan(s, b), rav = (side ? b.w : b.d)/n, w = Math.min(d.slotW, span), L = Math.max(0, d.Lp*10 - t), H = b.hW || b.h;
  const need = L > rav - h, fold = need && rect && n===1 && !!s.sFold && rav - h - t >= h, ls = fold ? rav - h - t : L, hv = fold ? Math.max(t, L - rav) : 0, up = lsdSlotUp(s, b);
  const slit = rect && span - w > 1 && span - w < t - 0.5;   // a gap too narrow to hold a side board
  return { faces, rect, side, t, h, span, rav, w, L, need, fold, ls, hv, up, over:fold ? up + h + hv > H - h : need, uc:-span/2 + w/2, cheek:w < span - 1 && !slit, slit,
    built:fold ? rav + hv + t : L + t, long:fold && L - rav < t - 3, short:faces[0]==='bottom' && L < h - 1, stub:!fold && d.Lp > 0 && L < 5 }; }
// what about the slot cannot be built as worked out
function lsdSlotIssues(d, s){ if(s.pType!=='slot' || !d || !d.slot || !d.box || !(d.Lp > 0)) return []; const c = lsdSlots(s, d.box, d), out = [], fit = ['Fit the slot to the box', o=>{ portSlotFit(o); }];
  if(c.long){ const e = slotEnd(s, lsdSlotBox(s, d.box), d.slotW).cm; c.fLow = s.Fb*Math.sqrt((d.Lp + e)/(c.built/10 + e)); }
  if(c.long) out.push(['bad', `The folded slot cannot be built this short: the shortest fold here is ${gFix(c.rav + 2*c.t, 0)} mm and the tuning needs ${gFix(d.Lp*10, 0)} mm, so as cut it tunes to about ${gFix(c.fLow, 1)} Hz instead of ${gFix(s.Fb, 1)} Hz. Make the slot lower.`, fit]);
  if(c.stub) out.push(['bad', `The slot needs only ${gFix(d.Lp*10, 0)} mm, no more than the ${gFix(c.t, 0)} mm baffle, so there is no shelf to cut and it cannot be built as worked out. Make the slot taller or tune lower.`, fit]);
  else if(c.short) out.push(['bad', `The shelf is ${gFix(c.L, 0)} mm long and the opening in the bottom is ${gFix(c.h, 0)} mm, so part of the opening is left uncovered. Make the slot lower, or put it on the front.`, fit]);
  if(c.slit) out.push(['warn', `The ${gFix(c.span - c.w, 0)} mm gap beside the slot is too narrow for a side board (${gFix(c.t, 0)} mm), so none is drawn or cut.`, ['Make the slot edge to edge', o=>{ o.sW = 0; }]]);
  return out; }
// the boards of the slot in the 3D model, on whichever panels it leaves through
function lsdSlotBoards(g, b, t, c, y0, mat){ const put = (F, u0, u1, v0, v1, z0, z1)=>{ if(!(u1 - u0 > 0.5 && v1 - v0 > 0.5 && z1 - z0 > 0.5)) return;
    const x = F==='back' ? [-u1, -u0] : F==='left' ? [-b.w/2 + z0, -b.w/2 + z1] : F==='right' ? [b.w/2 - z1, b.w/2 - z0] : [u0, u1], z = F==='back' ? [-b.d/2 + z0, -b.d/2 + z1] : F==='left' ? [u0, u1] : F==='right' ? [-u1, -u0] : [b.d/2 - z1, b.d/2 - z0];
    gPanelBox(g, x[1] - x[0], v1 - v0, z[1] - z[0], (x[0] + x[1])/2, y0 + (v0 + v1)/2, (z[0] + z[1])/2, mat); };
  const u0 = c.uc - c.w/2, u1 = c.uc + c.w/2, len = c.fold ? c.ls : Math.max(0, Math.min(c.ls, c.rav - 10));
  if(c.up) y0 += c.up;
  c.faces.forEach(F=>{ if(c.up) put(F, u0, u1 + (c.cheek ? t : 0), -t, 0, 0, c.fold ? c.rav : len); put(F, u0, u1, c.h, c.h + t, 0, len);
    if(c.fold) put(F, u0, u1, c.h, c.h + c.hv, c.ls, c.ls + t);
    if(c.cheek){ put(F, u1, u1 + t, 0, c.h + t, 0, c.fold ? len + t : len); if(c.fold) put(F, u1, u1 + t, c.h + t, c.h + c.hv, c.ls, c.ls + t + c.h); } }); }
// the cut list's boards for a slot
function lsdSlotRows(d, s){ const b = d.box, c = lsdSlots(s, b, d), t = s.t, no = boxPortNo(b), L = Math.max(0, d.Lp*10 - s.t), n = c.faces.length, sides = c.rect ? (c.cheek ? 1 : 0) : slotSides(b, d.slotW);
  const where = c.faces[0]==='bottom' ? 'above the floor, from the back of the front baffle, over the opening in the bottom (stand the box on feet at least the slot\'s height)' : n > 1 || c.faces[0]!=='front' ? `above the floor, from the inside of the ${c.faces.map(faceName).join(' and the ')}` : 'above the floor, from the back of the front baffle';
  const rows = [{ part:no + ' · Slot port shelf', qty:n, a:d.slotW, b:c.fold ? c.ls : L, thk:t, note:(!(d.Lp > 0) ? 'CANNOT BE BUILT: a slot this large would need no length at all for this tuning. ' : c.long ? `TUNES LOW: a fold cannot be made this short (${gFix(c.built, 0)} mm built). ` : c.short ? 'CANNOT BE BUILT: too short to cover the opening in the bottom. ' : c.slit ? 'The narrow gap beside it has no side board: make the slot edge to edge. ' : !c.fold && L > c.rav ? 'DOES NOT FIT: longer than the box is deep. ' : '') + `${s.sH} mm ${c.up ? where.replace('above the floor', 'above the slot\'s own floor') : where}; the baffle's thickness is the rest of the port's ${gFix(d.Lp*10, 0)} mm. ${c.up ? 'The board under it is' : 'The floor is'} the slot's other wall` }];
  if(c.up) rows.push({ part:(no + 4) + ' · Slot port floor', qty:n, a:d.slotW + (sides ? sides*t : 0), b:c.fold ? c.rav : L, thk:t, note:`carries the slot: its top is ${gFix(c.up, 0)} mm above the inside floor of the box` });
  if(sides) rows.push({ part:(no + 1) + ' · Slot port side', qty:sides*n, a:c.fold ? c.ls + t : L, b:s.sH + s.t, thk:t, note:`closes the open side of the slot; stands on ${c.up ? 'the board under the slot' : 'the floor'} and is glued to the edge of the shelf` });
  if(c.fold){ rows.push({ part:(no + 2) + ' · Slot port riser', qty:1, a:d.slotW, b:c.hv, thk:t, note:`stands on the far end of the shelf, ${s.sH} mm from the wall behind it: the port turns up between them` });
    if(sides && c.hv - s.t > 1) rows.push({ part:(no + 3) + ' · Slot port riser side', qty:sides, a:s.sH + s.t, b:Math.max(0, c.hv - s.t), thk:t, note:'closes the open side of the upright part' }); }
  return rows.filter(r=> !(d.Lp > 0) || Math.min(r.a, r.b) >= 1); }
// the round port and the slot on a panel the driver pass does not draw: the bottom
function lsdBottomPanel(g, b, t, list, clr, mat){ const hw = b.W/2, hd = b.D/2;
  gHoled(g, mat, b.W, b.D, t, list.map(o=> o.rect ? { rect:true, x:o.x + hw, y:hd - o.y, w:o.w, h:o.h } : { x:o.x + hw, y:hd - o.y, r:o.cut/2, rOut:o.od > 0 ? (o.od + clr)/2 : 0, depth:o.od > 0 ? o.depth : 0 }), (x, y, z)=> [x - hw, z, hd - y]);
  list.filter(o=> o.kind==='port').forEach(o=>{ const sub = new THREE.Group(); sub.rotation.x = Math.PI/2; g.add(sub); gPortTube(sub, o, 0, o.len); }); }
// the 2D board's side view of a port it cannot draw by hand: folded, or on another panel. Shown dashed, set from Port position
function lsdPortGhost(scr){ const T = GT.ported, s = T.s, d = T.d, b = d && d.box; if(!b || s.pType==='pr') return ''; const t = +s.t || 18, D = b.D, y0 = t + (b.wY0 || 0) + (s.pType==='slot' ? lsdSlotUp(s, b) : 0), R = [], add = (x0, x1, a, c)=>{ const p = scr([x0, a]), q = scr([x1, c]); R.push(`<rect x="${Math.min(p[0], q[0])}" y="${Math.min(p[1], q[1])}" width="${Math.abs(q[0] - p[0])}" height="${Math.abs(q[1] - p[1])}" fill="none" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="5 4"/>`); };
  if(s.pType==='slot'){ if(!d.slot || !(d.Lp > 0)) return ''; const c = lsdSlots(s, b, d); if(c.faces.join()==='front' && !c.fold) return ''; const len = c.fold ? c.ls : Math.max(0, Math.min(c.ls, c.rav - 10));
    c.faces.forEach(F=>{ if(lsdSideFace(F)){ add(t, D - t, y0 + c.h, y0 + c.h + t); if(c.up) add(t, D - t, y0 - t, y0); return; } const x = z=> F==='back' ? D - t - z : t + z; add(x(0), x(len), y0 + c.h, y0 + c.h + t); if(c.up) add(x(0), x(c.fold ? c.rav : len), y0 - t, y0); if(c.fold) add(x(c.ls), x(c.ls + t), y0 + c.h, y0 + c.h + c.hv); }); }
  else { const f = s.ptFace || 'front'; if(!['fb','lr','bottom'].includes(f)) return ''; const L = mntBoxLayout('ported', d, s), r = s.Dp*5, len = d.Lp*10;
    if(f==='bottom') (L.bottom || []).forEach(o=> add(D/2 - o.y - r, D/2 - o.y + r, 0, len));
    if(f==='fb'){ L.front.filter(o=> o.kind==='port').forEach(o=> add(0, len, o.y - r, o.y + r)); L.back.filter(o=> o.kind==='port').forEach(o=> add(D - len, D, o.y - r, o.y + r)); }
    if(f==='lr') L.left.concat(L.right).filter(o=> o.kind==='port').forEach(o=> add(D/2 - o.x - r, D/2 - o.x + r, o.y - r, o.y + r)); }
  return R.join(''); }
const SLOT_ENDS = new Map();
function slotEnd(s, b, w){ const h = +s.sH || 50, W = Math.max(w, b.wF || b.w || w), H = Math.max(h*1.05, b.hW || b.h || h), D = Math.max(10, b.d || 10), sy = lsdSlotUp(s, b), up = s.stand==='stand' ? -1 : (+s.t || 18) + sy, key = [w, h, W, H, D, up, sy].map(v=> Math.round(v*4)).join(), had = SLOT_ENDS.get(key); if(had) return had;
  const A = w*h, S = W*H; let di = D*A/(3*S); const Q = v=> v < 1e-9 ? 1 : Math.sin(v)/v;
  for(let m = 0; m <= 24; m += 2){ const a = m*Math.PI/W, x = Q(a*w/2), N = Math.min(240, Math.ceil(2.5*H/h)); if(m && Math.abs(w - W) < 0.01) break; for(let n = m ? 0 : 1; n <= N; n++){ const c = n*Math.PI/H, y = sy ? (n ? (Math.sin(c*(sy + h)) - Math.sin(c*sy))/(c*h) : 1) : Q(c*h), k = Math.hypot(a, c); di += A/S*(m ? 2 : 1)*(n ? 2 : 1)*x*x*y*y/(k*Math.tanh(Math.min(30, k*D))); } }
  const F = v=> w*Math.asinh(w/v) - (Math.hypot(w, v) - v), I = c=>{ let q = 0; for(let i = 0; i < 120; i++){ const v = -h + (i + 0.5)*h/60; q += (h - Math.abs(v))*F(Math.abs(c + v))*h/60; } return q/(Math.PI*A); };
  const o = I(0), im = up < 0 ? 0 : I(2*up + h), r = { in:di, out:o, im, cm:(di + o + im)/10 }; if(SLOT_ENDS.size > 400) SLOT_ENDS.clear(); SLOT_ENDS.set(key, r); return r; }
function slotMaths(d, s){ const e = slotEnd(s, lsdSlotBox(s, d.box), d.slotW); return `<div class="mth"><h4>Slot length (v0.475)</h4><div class="formula">Lv = c²·A / (4π²·Fb²·Vb) − ΔLin − ΔLout${e.im > 0 ? ' − ΔLfloor' : ''} = ${gFix(d.Lp, 2)} cm<br>ΔLin = ${gFix(e.in, 0)} mm, ΔLout = ${gFix(e.out, 0)} mm${e.im > 0 ? `, ΔLfloor = ${gFix(e.im, 0)} mm` : ''}</div><p>Air just beyond each end moves with the port. <b>ΔLin</b> is worked out for this slot at its height in this box: the flow squeezes round it and spreads over the whole height. <b>ΔLout</b> is a flat rectangle in the front. On the floor, the floor works as a mirror and adds <b>ΔLfloor</b>. Up to v0.474 the slot was treated as a round port of the same area. Against the House Party speaker's DATS sweep (17 mm slot) that said 44.6 Hz; this gives 43.0 Hz, and the sweep 42.7 Hz.</p></div>`; }
// v0.537.1 a port length that was pulled or typed stays, and the tuning follows it. s.pHold is 'length mm|tuning Hz|port type': the tuning in it is the one
// worked out from that length, so a tuning set anywhere else (a slider, Suggest, Optimise, a Fix button) no longer matches and lets the length go again
function lsdPortHeld(s){ if(!s || !s.pHold) return null; const [L, f, ty] = String(s.pHold).split('|'); return +L > 0 && ty===s.pType && Math.abs(f - s.Fb) < 0.0051 ? { L:+L, f:+f } : null; }
function lsdPortLen(s){ const h = lsdPortHeld(s); return h ? h.L : 0; }
function lsdPortTune(s, L){ const K = 23406*Math.pow(GC/343, 2)/s.Vb; if(s.pType!=='slot') return Math.sqrt(K*s.Dp*s.Dp*lsdPortN(s, { shape:s.shape || 'rect' })/(L/10 + { free:0.614, one:0.732, both:0.85 }[s.ends]*s.Dp));
  let f = +s.Fb || 38; for(let i=0;i<8;i++){ const d = GT.ported.compute(Object.assign({}, s, { Fb:f, pHold:'' })); if(!d || !d.box || !(d.Dq > 0)) break; const k = K*d.Dq*d.Dq*lsdPortN(s, d.box), n = Math.sqrt(k/Math.max(0.1, L/10 + k/(f*f) - d.Lp)), e = Math.abs(n - f); f = n; if(e < 0.002) break; } return f; }
// the settings with the tuning that belongs to the held length. live: the open design, which takes the new tuning with it
function lsdPortHold(s, live){ if(!s.pHold || s.pType==='pr') return s; const h = lsdPortHeld(s), f = h ? +lsdPortTune(s, h.L).toFixed(2) : 0, n = h && f > 0 ? { Fb:f, pHold:[h.L, f, s.pType].join('|') } : { pHold:'' }; if(live) Object.assign(live, n); return s===live ? s : Object.assign({}, s, n); }
// set the length, in mm; it stops where the tuning would leave 10 to 120 Hz
function lsdPortSet(s, mm){ if(s.pType==='pr') return false; let L = Math.round(mm*10)/10, f = lsdPortTune(s, L); if(!(f > 0)) return false; if(f < 10 || f > 120){ f = f < 10 ? 10 : 120; const d = GT.ported.compute(Object.assign({}, s, { Fb:f, pHold:'' })); if(!d || !(d.Lp > 0)) return false; L = Math.round(d.Lp*100)/10; } s.Fb = +f.toFixed(2); s.pHold = [L, s.Fb, s.pType].join('|'); return true; }
// v0.537.1 how deep the box is inside where the round port stands: on a box with a sloped front or back that is less than its full depth
function lsdPortDeep(d, s){ const b = d.box; if(d.slot || d.pr || !(ownBox(b) || b.shape==='slope')) return b.d; try{ const p = mntBoxLayout('ported', d, s), q = (p.front || []).concat(p.back || []).find(o=> o.kind==='port'); if(!q) return b.d; const Q = b.shape==='slope' ? boxProfile(b).pts : null, at = y=>{ if(!Q) return ownDeep(b, y); const r = polySpan(Q, y - s.t); return r ? r[1] - r[0] : b.d; }; return Math.min(at(q.y - q.cut/2), at(q.y + q.cut/2)); }catch(e){ return b.d; } }
function portTakes(s, b, k){ if(s.pType==='pr') return 0; const c2 = Math.pow(GC/343, 2);
  if(s.pType!=='slot'){ const n = lsdPortN(s, b), L = Math.min(23406*c2*s.Dp*s.Dp*n/(s.Fb*s.Fb*s.Vb) - k*s.Dp, b.d/10)*10 - s.t; return L > 0 ? L*n*Math.PI*Math.pow(s.Dp*5 + (s.pWall==null ? 3 : s.pWall), 2)/1e6 : 0; }
  const n = lsdFaces(s, b).length, w = Math.min(s.sW > 0 ? s.sW : 1e9, lsdSlotSpan(s, b)), Dq = 2*Math.sqrt(w*s.sH/100/Math.PI), Lp = 23406*c2*Dq*Dq*n/(s.Fb*s.Fb*s.Vb) - slotEnd(s, lsdSlotBox(s, b), w).cm;
  const c = lsdSlots(s, b, { Lp, slotW:w }), L = c.fold ? c.ls + s.t + c.hv : Math.min(Lp*10, c.rav) - s.t; if(!(Lp > 0 && L > 0)) return 0;
  const wt = w + (c.rect ? (c.cheek ? 1 : 0) : slotSides(b, w))*s.t; return n*(L*(s.sH + s.t) + (c.up ? (c.fold ? c.rav : L)*s.t : 0))*wt/1e6; }
function mntLv(w, box){ if(!/runs? off|overlap|runs? into/.test(w)) return ['warn', w]; const m = /^The (bass woofer|woofer|midrange|upper mid|tweeter).* runs off the (left side|right side|back)/.exec(w), k = m && { 'bass woofer':'b', woofer:'w', midrange:'m', 'upper mid':'u', tweeter:'t' }[m[1]]; return ['bad', w + (box ? ' It cannot be built like this.' : '')].concat(box && /overlap|runs? into the slot/.test(w) ? [lsdApart.fix] : [], k ? [['Put it on the front', o=>{ o[k + 'Face'] = 'front'; }]] : []); }   // v0.474
function mntBoxLayout(id, d, s){ s = shpFaces(s); const b = d.box, t = s.t, W = lsdMouth.hole(mntDrv(mntBox(s), 'Woofer'), s, 'w'), w = mntWays(id), out = [], warn = [], clr = s.clr || 0;
  const top = b.H - t - 12, w0 = b.wY0 || 0, CP = chPlan(id, s);
  if(b.ch) b.ch.forEach(z=>{ let yy = t + z.y1 - (z.y1 - z.y0 - (z.hd || 0))/2; (z.roles || [z.r]).filter(r=> !(r==='t' && hnOn(id))).forEach(r=> mntUpDrvs(r).forEach(D=>{ yy -= mntSp(D)/2; out.push(Object.assign(D, { x:0, y:yy })); yy -= mntSp(D)/2 + 10; })); });   // v3.83 in their chambers, in the order set under Speaker type
  let y = b.ch ? t + w0 + b.hW - 12 : top;   // v3.87 the woofer chamber can sit anywhere in the stack
  CP.wRoles.forEach(r=>{ if(r==='t' && hnOn(id)) return; mntUpDrvs(r).forEach(D=>{ y -= mntSp(D)/2; out.push(Object.assign(D, { x:0, y })); y -= mntSp(D)/2 + 10; }); });   // v0.421 a horn-loaded driver is not on the baffle   // v3.85 a tweeter on the woofer chamber's front, above the woofers
  const nW = (d.N || 1)*(w.half ? 2 : 1), stp = b.shape==='step' && b.ys < b.h - 1 ? Math.min(t + b.ys - (W.cut || 0)/2, 2*t + b.ys - mntSp(W)/2) - 4 : 0; if(stp) y = Math.min(y, stp + mntSp(W)/2);
  const ys = w.tw ? Array.from({ length:nW }, (_, i)=> y - mntSp(W)/2 - i*(mntSp(W) + 15)) : nW > 1 ? (Y=> stp ? Y.map(v=> v - Math.max(0, Math.max(...Y) - stp)) : Y)(drvStack(nW, mntSp(W), b.H, t, 0)) : [s.roomy > 0 || shpNew(b) ? Math.max(t + mntSp(W)/2 + 3, Math.min(b.H*0.66, stp || 1e9, b.H - t - mntSp(W)/2 - (shpNew(b) ? 4 : 3))) : b.H*0.66];   // in a low box the woofer sits lower, so its frame stays on the front
  ys.forEach((yy, i)=> out.push(Object.assign({}, W, { who:nW > 1 ? (w.half && i >= d.N ? 'Bass woofer' : 'Woofer ' + (i + 1)) : 'Woofer', x:0, y:yy })));
  if(w.tw && CP.wBelow.length){ let yb = Math.min(...ys) - mntSp(W)/2 - 10; CP.wBelow.filter(r=> !(r==='t' && hnOn(id))).forEach(r=> mntUpDrvs(r).forEach(D=>{ yb -= mntSp(D)/2; out.push(Object.assign(D, { x:0, y:yb, wb:true })); yb -= mntSp(D)/2 + 10; })); }   // v3.87 or below them
  mntFaces(out, s, b, t);   // v3.63 drivers placed by hand stay inside their panel; v3.64 front, a side or the back
  const low = Math.min(...out.filter(o=> o.kind==='drv' && ((!o.tw && /woofer/i.test(o.who)) || o.wb)).map(o=> o.y - mntSp(o.wb ? o : W)/2)), wch = b.hW ? b.hW + 2*t : b.H;
  // v0.537 (Duet) pEnds and flR are for the 3D model only. The Ported maths has no flare radius, so flR is a proposal: 0.3 × the bore, the ratio of the 3D print tab's own flared port (Ø50 bore, 15 mm flare)
  if(id==='ported' && !d.slot && !d.pr){ const pd = s.Dp*10, hole = pd + 2*(s.pWall==null ? 3 : s.pWall), fl = s.pFlD > 0 ? s.pFlD : 0, big = Math.max(hole, fl), py = Math.max(t + w0 + big/2 + 5, Math.min(w0 + wch*0.22, low - big/2 - 12));
    const faces = lsdFaces(s, b), total = lsdPortN(s, b); let k0 = 0; faces.forEach((face, fi)=>{ const np = Math.ceil((total - k0)/(faces.length - fi)), side = face==='left' || face==='right', gap = Math.max(pd, big) + 30, same = out.filter(o=> o.kind==='drv' && (o.face || 'front')===face), post = face==='back' && s.term && s.term!=='none' ? w0 + wch*0.25 + (s.term==='cup' ? (s.termD || 75)/2 : 9) + 14 : 0;   // v0.434 any panel, above the terminals on the back
    if(face==='bottom'){ const hw = Math.max(0, b.w/2 - big/2 - 2 - (np - 1)/2*gap), bx = Math.max(-hw, Math.min(hw, +s.ptX || 0)); for(let i=0;i<np;i++) out.push({ kind:'port', who:total > 1 ? 'Port ' + (k0 + i + 1) : 'Port', x:bx + (i - (np - 1)/2)*gap, y:0, cut:hole, od:fl, depth:fl > 0 ? (s.pFlT || 0) : 0, nH:0, est:[], pd, face, len:Math.max(20, (d.Lp || 0)*10), no:boxPortNo(b) + k0 + i, pEnds:s.ends, flR:s.pFlare ? 0.3*pd : 0 }); k0 += np; return; }
    let yy = face==='front' ? py : Math.max(t + w0 + big/2 + 5, post + big/2, Math.min(w0 + wch*0.22, ...same.map(o=> o.y - Math.max(o.od, o.cut)/2 - big/2 - 12))), cx = 0;
    const sf = b.shape && b.shape!=='rect' && face!=='front' ? shpFace(b, t, face) : null; if(s.ptY > 0) yy = Math.max(t + w0 + big/2 + 2, Math.min(w0 + wch - t - big/2 - 2, +s.ptY)); if(sf){ const sp = polySpan(sf.poly, yy); if(sp) cx = (sp[0] + sp[1])/2; }
    if(s.ptY > 0 && s.ptX){ const hw = Math.max(0, (side ? b.D/2 - t : (face==='back' ? b.wB || b.w : b.wF || b.w)/2) - big/2 - 2 - (np - 1)/2*gap); cx += Math.max(-hw, Math.min(hw, +s.ptX)); }
    for(let i=0;i<np;i++) out.push({ kind:'port', who:total > 1 ? 'Port ' + (k0 + i + 1) : 'Port', x:cx + (i - (np - 1)/2)*gap, y:yy, cut:hole, od:fl, depth:fl > 0 ? (s.pFlT || 0) : 0, nH:0, est:[], pd, face, len:Math.max(20, (d.Lp || 0)*10), no:boxPortNo(b) + k0 + i, pEnds:s.ends, flR:s.pFlare ? 0.3*pd : 0, pf:face }); k0 += np;
    if(s.ptY > 0 || face!=='front' || faces.length > 1){ const Rq = o=> Math.max(o.cut, o.od || 0)/2; out.filter(o=> o.kind==='port' && o.pf===face).forEach(p=> same.forEach(o=>{ if(Math.hypot(p.x - o.x, p.y - o.y) < Rq(p) + Rq(o) - 0.5) warn.push(`The ${p.who.toLowerCase()} and the ${o.who.toLowerCase()} cut-outs overlap on the ${faceName(face)}.`); })); } }); }
  if(id==='ported' && d.pr){ const n = Math.max(1, Math.round(+s.prN || 1)), od = +s.prFrameD || 176, cut = +s.prCut || od*0.82, rect = !(b.shape && b.shape!=='rect'), face = s.prFace || 'front', side = face==='left' || face==='right';   // v3.64 passive radiators
    const py = face==='front' ? Math.max(t + w0 + od/2 + 5, Math.min(w0 + wch*0.22, low - od/2 - 12)) : w0 + wch*0.42, gap = od + 20, up = side && n > 2 || face==='back' && (n - 1)*gap + od > (b.wB || b.w) - 8;   // v0.471 one above the other when the back is too narrow for a row
    for(let i=0;i<n;i++) out.push({ kind:'pr', who:n > 1 ? 'Passive radiator ' + (i + 1) : 'Passive radiator', x:up ? 0 : (i - (n - 1)/2)*gap, y:up ? (face==='back' ? Math.max(py, w0 + wch*0.25 + (s.term==='cup' ? (s.termD || 75)/2 : 9) + 14 + od/2 + (n - 1)/2*gap) : py) + (i - (n - 1)/2)*gap : py, cut, od, depth:0, nH:+s.prNH || 0, hD:+s.prHD || 0, bcd:+s.prBcd || 0, est:[], face });
    if(!rect && face!=='front'){ const sf = shpFace(b, t, face), sp = sf && polySpan(sf.poly, py); if(sp) out.forEach(o=>{ if(o.kind==='pr') o.x += (sp[0] + sp[1])/2; }); } }   // v3.68 centred on a shaped panel
  if(id==='ported' && d.slot){ const faces = lsdFaces(s, b), span = lsdSlotSpan(s, b), sw = Math.min(d.slotW, span), rect = !(b.shape && b.shape!=='rect'); faces.forEach((F, i)=>{ const o = { kind:'slot', who:i ? 'Slot port mouth 2' : 'Slot port mouth', rect:true, x:rect ? -span/2 + sw/2 : slotX(b, t, sw), y:F==='bottom' ? b.d/2 - s.sH/2 : t + w0 + lsdSlotUp(s, b) + s.sH/2, w:sw, h:+s.sH, est:[] }; if(F!=='front') o.face = F; out.push(o); }); }
  const backs = [];
  const tR = s.term==='cup' ? (s.termD || 75)/2 : 9.5 + (s.postD || 8)/2, tY = w0 + wch*0.25, tOn = out.filter(o=> o.face==='back' && !o.rect), tOk = y=> tOn.every(o=> Math.hypot(o.x, y - o.y) > Math.max(o.cut, o.od || 0)/2 + tR + 6);   // v0.474 the terminals move to the nearest free place on the back
  // v0.529 and never over the edge of the panel, also where nothing is in the way. Where no place is free it stays on the panel at least
  const tLo = t + w0 + tR + 4, tHi = w0 + wch - t - tR - 4, tIn = y=> y > tLo && y < tHi; let ty = tIn(tY) ? tY : tLo < tHi ? Math.min(tHi, Math.max(tLo, tY)) : w0 + wch/2;
  if(!tIn(tY) || !tOk(tY)) for(let q=0;q<b.H;q+=2){ const c = [tY - q, tY + q].find(y=> tIn(y) && tOk(y)); if(c!==undefined){ ty = c; break; } }
  if(s.term==='posts') [-9.5, 9.5].forEach((x, i)=> backs.push({ kind:'term', who:'Binding post ' + (i + 1), x, y:ty, cut:s.postD || 8, od:0, depth:0, nH:0, est:[] }));
  else if(s.term==='cup') backs.push({ kind:'term', who:'Terminal cup', x:0, y:ty, cut:s.termD || 75, od:0, depth:0, nH:0, est:[] });
  const SP = mntSplit(out, backs, warn, b, t, clr);   // v3.64 drivers and PRs on the sides and back
  // panel coordinates: the front baffle runs between the top and bottom panels, so its bottom edge is one panel thickness up
  const slope = b.shape==='slope' || b.shape==='taper' || b.shape==='step', pw = b.wF || b.w, fw = frontCutW(b, t), ph = slope ? b.H : b.h, y0 = slope ? 0 : t, R = o=> o.rect ? null : Math.max(o.cut, o.od > 0 ? o.od + clr : 0)/2;
  out.forEach(o=>{ o.px = o.x + fw/2; o.py = o.y - y0; o.R = R(o); }); backs.forEach(o=>{ o.px = o.x + b.w/2; o.py = o.y - t; o.R = R(o); });
  if(!b.shape || ['rect','slope','step','round'].includes(b.shape)) out.concat(backs).forEach(o=>{ if(o.kind==='slot' && !lsdSideFace(o.face) && o.face!=='bottom' && o.w >= (b.shape==='round' ? fw : b.w) - 0.5 && o.py - o.h/2 <= (slope ? t : 0) + 0.5) o.end = o.py + o.h/2; });   // v0.536 nothing of the board is left under it
  [backs, SP.left, SP.right].forEach(list=>{ const m = list.find(o=> o.kind==='slot'); if(m) list.forEach(o=>{ if(!o.rect && o.kind!=='term' && o.y - o.R < m.y + m.h/2 - 0.5 && o.y + o.R > m.y - m.h/2 + 0.5 && Math.abs(o.x - m.x) < o.R + m.w/2) warn.push(`The ${o.who.toLowerCase()} cut-out runs into the slot port's mouth.`); }); });
  const bottom = SP.all.filter(o=> o.face==='bottom'); bottom.forEach(o=>{ o.px = o.x + b.W/2; o.py = o.y + b.D/2; o.R = R(o); if(!o.rect && (Math.abs(o.x) + o.R > b.w/2 - 3 || Math.abs(o.y) + o.R > b.d/2 - 3)) warn.push(`The ${o.who.toLowerCase()} (Ø${gFix(o.R*2, 0)} mm) runs off the bottom panel.`); });
  if(b.shape && b.shape!=='rect') mntShpFit(backs.concat(SP.left, SP.right), b, t, warn);   // v3.68 where each hole lands on a shaped box's sides and back
  if(shpNew(b)) shpFrontFit(out, b, t, warn);
  const fit = Math.min(pw, fw); out.forEach(o=>{ if(o.rect || ownBox(b)) return; if(o.y - t - o.R < (o.kind==='port' ? 0 : 3) || o.y - t + o.R > b.h - 3 || Math.abs(o.x) + o.R > fit/2 - 3) warn.push(`The ${o.who.toLowerCase()} (Ø${gFix(o.R*2, 0)} mm${o.kind==='port' ? '' : ' with its flange'}) runs off the front baffle (${gFix(fit, 0)} × ${gFix(ph, 0)} mm between the other panels).`); });
  for(let i=0;i<out.length;i++) for(let j=i+1;j<out.length;j++){ const a = out[i], c = out[j]; if(a.rect || c.rect || a.kind==='port' || c.kind==='port' || (a.m && a.m.f.pos==='in') || (c.m && c.m.f.pos==='in')) continue; if(Math.hypot(a.x - c.x, a.y - c.y) < a.R + c.R - 0.5) warn.push(`The ${a.who.toLowerCase()} and the ${c.who.toLowerCase()} cut-outs overlap on the front baffle.`); }
  if(out.some(o=> o.m)) warn.push(...lsdMouth.fits(out.filter(o=> o.kind==='drv' || o.rect), { x0:-fit/2, x1:fit/2, y0:t, y1:t + b.h }, b.d));
  const sl = out.find(o=> o.kind==='slot'); if(sl) out.forEach(o=>{ if(!o.rect && o.y - o.R < sl.y + sl.h/2 - 0.5 && o.y + o.R > sl.y - sl.h/2 + 0.5) warn.push(`The ${o.who.toLowerCase()} cut-out runs into the slot port's mouth.`); });
  mntBkCheck(backs, warn, !b.shape || b.shape==='rect' ? b : null); out.concat(backs, SP.left, SP.right).forEach(o=>{ if(o.kind==='drv' && o.depth > 0 && o.depth >= t - 2) warn.push(`The ${o.who.toLowerCase()}'s flange pocket is ${gFix(o.depth, 1)} mm deep and the panel is ${gFix(t, 0)} mm thick. Surface mount it, or use a thicker panel.`); });
  return { mt:t, bottom, front:out, back:backs, left:SP.left, right:SP.right, all:SP.all, warn:[...new Set(warn)], pw, ph, clr, hw:b.W/2, hd:b.D/2, shaped:!!(b.shape && b.shape!=='rect') }; }
// cut-list rows: one per kind of hole, with where to put it on the panel (for a CNC: from the panel's left and bottom edges)
function mntRows(L, front, back){ const r0 = v=> mFix(v, v % 1 ? 1 : 0), rows = [], seen = {};
  const one = (o, panel)=>{ const key = [panel, o.who.replace(/ \d+$/, ''), o.cut, o.od, o.depth, o.w, o.h, !!o.rear].join('|');
    const at = `${r0(o.px)} from the left, ${r0(o.py)} up`, k = seen[key];
    if(k){ k.qty++; k.at.push(at); return; }
    const a = o.rect ? `${r0(o.w)} × ${r0(o.h)} opening` : `Ø${r0(o.cut)} through${estTag(o)}`, bb = o.rect ? 'through' : o.od > 0 && o.depth > 0 ? `Ø${r0(o.od + (L.clr || 0))} × ${r0(o.depth)} deep pocket${o.rear ? ' in the back face (mounted from behind)' : ''}` : o.depth > 0 ? '' : 'no recess';
    const extra = o.nH > 0 ? `${o.nH} × Ø${r0(o.hD)} holes on a Ø${r0(o.bcd)} circle` : '';
    const row = { part:`${panel} · ${o.who.replace(/ \d+$/, '')}${o.m && o.m.f.pos==='in' ? ' with ' + lsdMouth.name(o.m) : ''}`, qty:1, a, b:bb, thk:'', at:[at], extra, est:o.est || [], chk:!!o.chk }; seen[key] = row; rows.push(row); };
  L.front.forEach(o=> one(o, front)); L.back.forEach(o=> one(o, back));
  return rows.map(r=> ({ part:r.part, qty:r.qty, a:r.a, b:r.b, thk:'', note:`centre${r.qty > 1 ? 's' : ''} (mm, on the outside face) ${r.at.join('; ')}` + (r.extra ? '; ' + r.extra : '') + (r.est.length ? `; ESTIMATED ${r.est.join(', ')}: check the datasheet before cutting` : '') + (r.chk ? '; CHECK: read from an unlabelled datasheet drawing, so measure the driver before cutting' : '') })).concat(lsdMouth.parts(L.front, L.mt || 18)); }
// v0.536 the holes as the finished boards have them: measured from the end that is left above a full-width slot
function mntCutLayout(id, d, s){ const L = mntBoxLayout(id, d, s); L.end = {}; ['front','back'].forEach(k=>{ const m = (L[k] || []).find(o=> o.end); if(!m) return; L.end[k] = m.end; L[k] = L[k].filter(o=> o!==m).map(o=> o.up ? o : Object.assign({}, o, { py:o.py - m.end })); }); return L; }
function lsdSlotEnds(rows, d, s){ const e = mntCutLayout('ported', d, s).end, h = s.sH, sq = `; its lower end is cut square and stands ${mFix(h, h % 1 ? 1 : 0)} mm above the bottom: that gap is the slot port's mouth`; if(!e.front && !e.back) return rows;
  return rows.flatMap(r=>{ if(/^1, 2 · /.test(r.part)) return [['front', '1 · Front baffle'], ['back', '2 · Back']].map(([k, part])=> Object.assign({}, r, { part, qty:1, b:r.b - (e[k] || 0), note:(k==='back' ? r.note.replace(/; the front takes .*$/, '') : r.note).replace('sit between', 'sits between') + (e[k] ? sq : '') }));
    if(/^1 · /.test(r.part) && e.front) return [Object.assign({}, r, { b:r.b - e.front, note:r.note.replace(/ends mitred [\d.]+° and ([\d.]+°)|both ends mitred ([\d.]+°)/, (m, a, c)=> `upper end mitred ${a || c}`) + sq })];
    if(/^6 · Bottom/.test(r.part) && e.front) return [Object.assign({}, r, { note:r.note.replace(/ends mitred ([\d.]+°) and [\d.]+°|both ends mitred ([\d.]+°)/, (m, a, c)=> `back end mitred ${a || c}, front end square: it runs through to the front`) })];
    return [r]; }); }
function mntBoxRows(id, d, s){ const L = mntCutLayout(id, d, s); L.clr = s.clr || 0; const up = L.front.filter(o=> o.up); return mntRows(up.length ? Object.assign({}, L, { front:L.front.filter(o=> !o.up) }) : L, '1 · Front baffle', '2 · Back').concat(up.length ? mntRows({ front:up, back:[], clr:L.clr }, '8 · Upper front', '') : [], lsdMouth.headRows(id), L.left && (L.left.length || L.right.length) ? mntRows({ front:L.left, back:L.right, clr:L.clr }, '3 · Left side', '4 · Right side') : [], L.bottom && L.bottom.length ? mntRows({ front:L.bottom, back:[], clr:L.clr }, '6 · Bottom (front edge at the top)', '') : []); }
// DXF holes for a panel row: the through-cut, the pocket and the screw holes on their own layers (a CAM program can give each layer its own depth)
function estTag(o){ return o.est && o.est.includes('cut-out') ? ' ESTIMATE' : ''; }
function mntDxfHoles(list, clr, pw){ return list.map(o=> o.rect ? { x:o.pxD!=null ? o.pxD : o.x + pw/2, y:o.py, w:o.w, h:o.h, rect:true, label:o.who } : { x:o.pxD!=null ? o.pxD : o.x + pw/2, y:o.py, r:o.cut/2, label:`${o.who} Ø${gFix(o.cut, 1)}${estTag(o)}`, pocket:o.od > 0 && o.depth > 0 ? { r:(o.od + clr)/2, depth:o.depth, back:!!o.rear } : null, drill:o.nH > 0 ? { bcd:o.bcd, n:o.nH, d:o.hD } : null }); }
