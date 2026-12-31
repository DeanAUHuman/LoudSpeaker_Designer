// ---- 3D: a flat panel with real holes. The panel is drawn in layers so a pocket is wider than the hole beneath it.
// local shape: x 0..W, y 0..H; z 0 is the outside face, T the inside; toW maps a local point to the scene
function gHoled(g, mat, W, H, T, holes, toW, pts){ const deps = [...new Set(holes.filter(h=> h.depth > 0 && h.depth < T - 0.2).map(h=> h.back ? T - h.depth : +h.depth))].sort((a, c)=> a - c), cuts = [0].concat(deps, [T]);   // v3.68 h.back: the pocket is in the back face
  const ms = [], cut = holes.find(h=> h.end), cx = cut && cut.end==='x' ? cut.x + cut.w/2 : 0, cy = cut && cut.end==='y' ? cut.y + cut.h/2 : 0; if(cut){ holes = holes.filter(h=> h!==cut); pts = [[cx, cy], [W, cy], [W, H], [cx, H]]; }   // v0.536 the board ends above a full-width slot
  for(let k=0;k<cuts.length-1;k++){ const z0 = cuts[k], z1 = cuts[k+1], sh = new THREE.Shape((pts || [[0, 0], [W, 0], [W, H], [0, H]]).map(q=> new THREE.Vector2(q[0], q[1])));
    holes.forEach(h=>{ const p = new THREE.Path(); if(h.rect){ const x0 = W > 0 ? Math.max(0.5, h.x - h.w/2) : h.x - h.w/2, x1 = W > 0 ? Math.min(W - 0.5, h.x + h.w/2) : h.x + h.w/2, y0 = H > 0 ? Math.max(0.5, h.y - h.h/2) : h.y - h.h/2, y1 = H > 0 ? Math.min(H - 0.5, h.y + h.h/2) : h.y + h.h/2; if(!(x1 > x0 + 1 && y1 > y0 + 1)) return; p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.lineTo(x0, y0); }
      else { const r = h.depth > 0 && h.rOut > h.r && (h.back ? z0 >= T - h.depth - 1e-6 : z1 <= h.depth + 1e-6) ? h.rOut : h.r; p.absarc(h.x, h.y, r, 0, Math.PI*2, true); } sh.holes.push(p); });
    const geo = new THREE.ExtrudeGeometry(sh, { depth:z1 - z0, bevelEnabled:false, curveSegments:36 }), pos = geo.attributes.position, eg = toW.own ? lsdEdges(geo, 20).clone() : null;   // v0.537 the lines of a board are found while it lies flat, then moved with it
    if(eg){ const q = eg.attributes.position; for(let i=0;i<q.count;i++){ const w = toW(q.getX(i), q.getY(i), z0 + q.getZ(i)); q.setXYZ(i, w[0], w[1], w[2]); } }
    for(let i=0;i<pos.count;i++){ const w = toW(pos.getX(i), pos.getY(i), z0 + pos.getZ(i)); pos.setXYZ(i, w[0], w[1], w[2]); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); g.add(m); if(eg) m.userData.flatEdges = eg; ms.push(m); }
  gHoledEdges(g, ms); return ms; }
// v0.537 (Duet) the layers of one board share their outlines: an edge that two layers both draw, where one meets the next, is no edge of the board, so it is left out.
// The step of a pocket stays, because the hole is wider on one side of it than on the other.
function gHoledEdges(g, ms){ if(ms.length < 2){ ms.forEach(m=>{ gEdges(m, g); const l = g.children[g.children.length - 1]; if(m.userData.flatEdges && l.isLineSegments) l.geometry = m.userData.flatEdges; }); return; }
  const key = (a, i)=>{ const p = [0, 1, 2].map(j=> Math.round(a[i + j]*100)), q = [3, 4, 5].map(j=> Math.round(a[i + j]*100)), A = p.join(','), B = q.join(','); return A < B ? A + '|' + B : B + '|' + A; };
  const L = ms.map(m=> (m.userData.flatEdges || lsdEdges(m.geometry, 20)).attributes.position.array), seen = new Map();
  L.forEach((a, n)=>{ for(let i=0;i<a.length;i+=6){ const k = key(a, i), s = seen.get(k); if(s===undefined) seen.set(k, n); else if(s!==n) seen.set(k, -1); } });
  const out = []; L.forEach(a=>{ for(let i=0;i<a.length;i+=6) if(seen.get(key(a, i))!==-1) for(let j=0;j<6;j++) out.push(a[i + j]); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  const e = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color:window.lsdCol ? lsdCol.ink() : 0x1b1d21, transparent:true, opacity:0.85 })); e.raycast = ()=>{}; e.userData.boardEdges = true; g.add(e); }
function mntHoles3D(list, clr){ return list.map(o=> o.rect ? { rect:true, x:o.px, y:o.py, w:o.w, h:o.h, end:o.end ? 'y' : '' } : { x:o.px, y:o.py, r:o.cut/2, rOut:o.od > 0 ? (o.od + clr)/2 : 0, depth:o.od > 0 ? o.depth : 0 }); }
// a simple dome tweeter: faceplate, rear can, surround and dome, sized from its faceplate and dome diameters
function gTweeter(g, od, dome, x, y, z, flT){ if(APP.showDrv===false) return; const R = od/2, rd = Math.max(5, Math.min(R*0.8, dome/2)), th = Math.max(2, flT || 3);
  const dark = new THREE.MeshStandardMaterial({ color:0x24272d, roughness:0.55, metalness:0.2 }), alu = new THREE.MeshStandardMaterial({ color:0xb9bec6, roughness:0.35, metalness:0.6 }), soft = new THREE.MeshStandardMaterial({ color:0x15171b, roughness:0.9 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(R, R, th, 48), dark); plate.rotation.x = Math.PI/2; plate.position.set(x, y, z - th/2); g.add(plate);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(R*0.68, R*0.68, 30, 32), dark); can.rotation.x = Math.PI/2; can.position.set(x, y, z - th - 15); g.add(can);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(rd + 2.5, 2.5, 10, 40), soft); ring.position.set(x, y, z + 0.5); g.add(ring);
  const h = rd*0.55, sr = (rd*rd + h*h)/(2*h), cap = new THREE.Mesh(new THREE.SphereGeometry(sr, 32, 12, 0, Math.PI*2, 0, Math.asin(rd/sr)), alu); cap.rotation.x = Math.PI/2; cap.position.set(x, y, z + h - sr + 0.5); g.add(cap);
  for(let i=0;i<4;i++){ const a = Math.PI/4 + i*Math.PI/2, sc = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.5, 12), soft); sc.rotation.x = Math.PI/2; sc.position.set(x + Math.cos(a)*R*0.86, y + Math.sin(a)*R*0.86, z + 0.6); g.add(sc); drvFront(sc); } [plate, ring, cap].forEach(drvFront); }
// a port tube going in from the panel at zF, with its flange and, off the front, its number
// v0.537 (Duet) one closed solid: the bore, the outside of the tube and both end faces, so the mouth no longer shows two loose rings.
// A flared port (o.flR) rounds both ends over a quarter circle; with both ends flanged (o.pEnds 'both') the inner end gets a flange too.
// The drawn length stays the tuned length: the flares sit inside it. userData.portAir keeps the bore for lsdBraceHit.
function gPortTube(g, o, zF, len){ const m = ()=> new THREE.MeshStandardMaterial({ color:0x55595f, roughness:0.7, side:THREE.DoubleSide });
  const rw = o.cut/2, r0 = o.pd > 0 ? Math.min(o.pd/2, rw - 0.5) : Math.max(1, rw - 3), w = rw - r0, h = len/2, Rf = Math.max(0, Math.min(+o.flR || 0, 1.5*r0, h - 1)), lip = r0 + Rf;
  const P = [], V = (r, y)=> P.push(new THREE.Vector2(Math.max(0.01, r), y)), arc = (y0, sg, a0, a1)=>{ for(let k=0;k<=8;k++){ const a = (a0 + (a1 - a0)*k/8)*Math.PI/180; V(r0 + Rf - Rf*Math.cos(a), y0 + sg*(Rf*Math.sin(a) - Rf)); } };
  if(Rf > 0){ arc(-h, -1, 90, 0); arc(h, 1, 0, 90); } else { V(r0, -h); V(r0, h); }   // the bore, inner end to outer end
  const wo = Rf - w > 0.5;   // a flare wider than the wall: the outside follows the bore at the wall's distance
  if(Rf > 0 && wo){ V(lip, h); V(lip, h - w); V(lip, h - w); for(let k=8;k>=0;k--){ const a = k/8*Math.PI/2; V(r0 + Rf - (Rf - w)*Math.cos(a), h - Rf + (Rf - w)*Math.sin(a)); } for(let k=0;k<=8;k++){ const a = k/8*Math.PI/2; V(r0 + Rf - (Rf - w)*Math.cos(a), -h + Rf - (Rf - w)*Math.sin(a)); } V(lip, -h + w); V(lip, -h + w); V(lip, -h); V(lip, -h); }
  else { V(lip, h); V(Math.max(lip, rw), h); V(Math.max(lip, rw), h); V(rw, h - (Rf > 0 ? Rf : 0)); V(rw, -h + (Rf > 0 ? Rf : 0)); V(Math.max(lip, rw), -h); V(Math.max(lip, rw), -h); V(lip, -h); }
  P.push(P[0].clone());   // closed: the end faces join the bore to the outside
  const c = new THREE.Mesh(new THREE.LatheGeometry(P, 32), m()); c.rotation.x = Math.PI/2; c.position.set(o.x, o.y, zF - h); c.userData.portTube = o.face || 'front'; c.userData.portAir = { height:len, radiusTop:r0 };
  if(o.kind==='port' && o.pd) c.userData.drvDrag = { role:'p', x:o.x, y:o.y, who:o.who }; g.add(c); gEdges(c, g);
  const ring = (rI, rO, y0, y1)=>{ if(!(rO > rI + 0.5)) return; const q = [[rI, y0], [rI, y1], [rI, y1], [rO, y1], [rO, y1], [rO, y0], [rO, y0], [rI, y0]].map(v=> new THREE.Vector2(v[0], v[1])); const f = new THREE.Mesh(new THREE.LatheGeometry(q, 40), m()); f.rotation.x = Math.PI/2; f.position.set(o.x, o.y, zF - h); g.add(f); gEdges(f, g); };
  const rIn = Math.max(lip, rw) - 0.2;
  if(o.od > 0) ring(rIn, o.od/2, h - Math.max(0.5, +o.depth || 0), h);   // the flange in its pocket, flush with the face
  if(o.pEnds==='both') ring(rIn, Math.max(rw + 5, (o.od > 0 ? o.od : 2*(o.pd || 2*r0))/2), -h, -h + Math.max(2, +o.depth || 3));   // the inner end's flange: no size in the maths, drawn as the outside flange or twice the bore
  if(o.face && o.face!=='front' && o.no) gLabel(g, o.no, o.x, o.y + o.pd/2 + 26, zF + 4); }
// draw the drivers, ports and terminals of a box layout (the holes are in the panels)
function gMntParts(g, L, s, zF, zB, portL, backAt){ L.front.forEach(o=>{
    if(o.kind==='drv' || o.kind==='pr') mntDrawOne(g, o, zF);   // v3.64 passive radiators too
    if(o.kind==='port' && portL > 0) gPortTube(g, o, zF, portL); });
  mntDrawFaced(g, L);   // v3.64 drivers on the sides and back
  L.back.forEach(o=>{ if(['drv','pr','port','slot'].includes(o.kind)) return; const post = new THREE.Mesh(new THREE.CylinderGeometry(o.cut/2*(o.who==='Terminal cup' ? 1 : 1.4), o.cut/2*(o.who==='Terminal cup' ? 1 : 1.4), o.who==='Terminal cup' ? 4 : 18, 24), new THREE.MeshStandardMaterial({ color:o.who==='Terminal cup' ? 0x24272d : (/1$/.test(o.who) ? 0xb3322c : 0x24272d), roughness:0.5 })); post.userData.term = o; const q = backAt ? backAt(o) : [o.x, o.y, zB]; mntTermAt(post, q, backAt && backAt.nO || [0, 0, -1]); g.add(post); }); }
// v0.537.1 a post or cup stands square on its own panel, also on a back that leans: q is on the panel's outside, n points out of it
function mntTermAt(post, q, n){ const N = new THREE.Vector3(n[0], n[1], n[2]).normalize(), off = post.userData.term.who==='Terminal cup' ? 2 : 9; post.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), N); post.position.set(q[0], q[1], q[2]).addScaledVector(N, off); }
// open baffle: the drivers sit at the baffle's driver position; a tweeter (and midrange) go above them
// v0.475 a driver without Vas or Re: the mass of a usual cone of this size, said as an estimate wherever it shows
function obGuess(s){ const Sd = s.Sd/1e4, M = 0.0124*Math.pow(s.Sd/118, 1.15), C = 1/(Math.pow(2*Math.PI*s.Fs, 2)*M); return { Vas:+(1.204*343*343*Sd*Sd*C*1000).toFixed(1), Re:5.6, Qes:Math.min(s.Qts*1.15, s.Qts*10/Math.max(0.5, 10 - s.Qts)) }; }
function obMissing(s){ return [['Vas','V<sub>as</sub>'],['Re','R<sub>e</sub>']].filter(k=> !(s[k[0]] > 0)).map(k=> k[1]); }
function mntObLayout(s, d){ const W = lsdMouth.hole(mntDrv(mntBox(s), 'Woofer'), s, 'w'), w = mntWays('ob'), out = [], warn = [], c = s.clr || 0, ys = d.ys || [d.yC];
  ys.forEach((y, i)=> out.push(Object.assign({}, W, { who:ys.length > 1 ? 'Woofer ' + (i + 1) : 'Woofer', x:d.xC, y })));
  const wh = W.m ? Math.max(W.m.g.H/2 + (W.m.f.pos==='in' ? lsdMouth.LIP : 0), (W.od || W.cut)/2) : W.od/2;   // v0.524 a horn on the woofer takes the room of its mouth
  let yTop = Math.max(...ys) + wh + 10;
  drvUp('ob').slice().reverse().forEach(r=> mntUpDrvs(r).reverse().forEach(D=>{ if(r==='t' && s.twWg){ const m = wgModel(s); Object.assign(D, { wg:true, rect:true, w:m.hole[0], h:m.hole[1], cut:Math.max(m.hole[0], m.hole[1]), od:0, depth:0, nH:0 }); }   // v3.71 the waveguide pod's opening
    const hh = D.wg ? D.h : mntSp(D); out.unshift(Object.assign(D, { x:d.xC, y:yTop + hh/2 })); yTop += hh + 10; }));   // v3.83 in the order set under Speaker type
  let yBot = Math.min(...ys) - wh - 10; drvDown('ob').forEach(r=> mntUpDrvs(r).forEach(D=>{ if(r==='t' && s.twWg){ const m = wgModel(s); Object.assign(D, { wg:true, rect:true, w:m.hole[0], h:m.hole[1], cut:Math.max(m.hole[0], m.hole[1]), od:0, depth:0, nH:0 }); }
    const hh = D.wg ? D.h : mntSp(D); out.push(Object.assign(D, { x:d.xC, y:yBot - hh/2 })); yBot -= hh + 10; }));   // v3.87 and below them
  mntPlace(out, s, { x0:-s.W/2 + POS_MARGIN, x1:s.W/2 - POS_MARGIN, y0:POS_MARGIN, y1:d.H - POS_MARGIN });   // v3.63
  out.forEach(o=>{ if(o.kind==='drv' && s[posRole(o.who) + 'Face']==='back'){ o.rear = true; o.face = 'back'; warn.push(obRearNote(o)); } });   // v3.68 mounted from behind
  if(out.some(o=> o.m)) warn.push(...lsdMouth.fits(out, { x0:-s.W/2, x1:s.W/2, y0:0, y1:d.H }, 0));
  out.forEach(o=>{ o.px = o.x + s.W/2; o.py = o.y; o.R = Math.max(o.cut, o.od > 0 ? o.od + c : 0)/2; if(o.py + o.R > d.H - 3 || o.py - o.R < 3) warn.push(`The ${o.who.toLowerCase()} (Ø${gFix(o.R*2, 0)} mm with its flange) runs off the baffle.`); });
  for(let i=0;i<out.length;i++) for(let j=i+1;j<out.length;j++){ const a = out[i], b = out[j], gap = a.rect && b.rect ? Math.max(Math.abs(a.x - b.x) - (a.w + b.w)/2, Math.abs(a.y - b.y) - (a.h + b.h)/2) : a.rect || b.rect ? (r=>{ const q = r===a ? b : a; return Math.hypot(Math.max(0, Math.abs(q.x - r.x) - r.w/2), Math.max(0, Math.abs(q.y - r.y) - r.h/2)) - q.R; })(a.rect ? a : b) : Math.hypot(a.x - b.x, a.y - b.y) - a.R - b.R;
    if(gap < 4) warn.push(`The ${a.who.toLowerCase()} and the ${b.who.toLowerCase()} cut-outs overlap on the baffle.`); }   // v0.504
  return { front:out, back:[], warn, clr:c, pw:s.W, ph:d.H }; }
// DXF: one panel's holes, through-cuts on HOLES, pockets and screw holes on layers named by their depth / size
function dxfHoles(D, ox, holes){ const f = v=> String(+(+v).toFixed(1)).replace('.', '_');
  (holes || []).forEach(o=>{ if(o.rect){ D.rect(ox + o.x - o.w/2, o.y - o.h/2, o.w, o.h, 'HOLES'); if(o.label) D.text(ox + o.x + o.w/2 + 4, o.y, 6, o.label, 'TEXT'); return; }
    D.circ(ox + o.x, o.y, o.r, 'HOLES'); D.line(ox + o.x - 8, o.y, ox + o.x + 8, o.y, 'CENTRES'); D.line(ox + o.x, o.y - 8, ox + o.x, o.y + 8, 'CENTRES');
    if(o.pocket) D.circ(ox + o.x, o.y, o.pocket.r, 'POCKET-' + f(o.pocket.depth) + 'MM' + (o.pocket.back ? '-BACK' : ''));
    if(o.drill) for(let k=0;k<o.drill.n;k++){ const a = (o.drill.n===4 ? 45 : 90/o.drill.n) + k*360/o.drill.n, rr = a*Math.PI/180; D.circ(ox + o.x + Math.cos(rr)*o.drill.bcd/2, o.y + Math.sin(rr)*o.drill.bcd/2, o.drill.d/2, 'DRILL-' + f(o.drill.d) + 'MM'); }
    if(o.label) D.text(ox + o.x + (o.pocket ? o.pocket.r : o.r) + 4, o.y, 6, o.label, 'TEXT'); }); }

// ---- v3.55 cut-outs for the transmission line (its state is flat, so the keys carry a mnt prefix) ----
function mFix(v, n){ return String(+(+v).toFixed(n || 0)); }   // gFix is defined later than the TL's first refresh
function tlMntMap(){ const m = { frameD:'mntOD', cutD:'mntCut', mount:'mntMount', flT:'mntFlT', bcd:'mntBcd', nH:'mntNH', hD:'mntHD', clr:'mntClr', term:'mntTerm', postD:'mntPost', termD:'mntTermD', odEst:'mntODest', chk:'mntChk', posMode:'mntPosMode' }; ['w','b','m','u','t'].forEach(r=>{ m[r+'PX'] = 'mnt' + r.toUpperCase() + 'PX'; m[r+'PY'] = 'mnt' + r.toUpperCase() + 'PY'; m[r+'Face'] = 'mnt' + r.toUpperCase() + 'Face'; }); return m; }   // a function, because the TL's first refresh runs before this block
function tlMntS(){ const o = {}; Object.keys(tlMntMap()).forEach(k=> o[k] = state[tlMntMap()[k]]); o.Sd = Math.PI*Math.pow((state.dia || 165)/2, 2)/100; return o; }
// where the TL's drivers sit on its front baffle: the same stacking and clamping as the 3D model
// v0.457 the clear height every driver on the line's front needs, stacked with 10 mm between them; 0 when it is only the one woofer (its own floor covers it)
function tlStackNeed(s){ try{ const st = tlMntS(), on = r=> tlFaceOf(st, { who:({ t:'Tweeter', u:'Upper mid', m:'Midrange', w:'Woofer' })[r] })==='front', U = drvUp('tl').filter(on), D = drvDown('tl').filter(on), N = on('w') ? Math.max(1, Math.round(s.driverCount || 1)) : 0; if(!U.length && !D.length && N < 2) return 0;
  const m = Math.max(0, s.driverMargin ?? 10), W = Math.max(mntDrv(mntBox(st), 'Woofer').od || 0, s.dia), sum = L=> L.reduce((a, r)=> a + mntSp(mntUpDrv(r)) + 10, 12);
  return Math.ceil(N*W + Math.max(0, N - 1)*((st.clr || 0) + 5) + (U.length ? sum(U) : m) + (D.length ? sum(D) : m)) + 1; }catch(e){ return 0; } }
function tlDriverHoles(d){ const t = d.t, driverDia = state.dia, driverY = d.hext*state.driverHeightPct, hLo = t + (d.needsManifold ? d.manifoldH + d.it : 0), hHi = d.hext - t;
  const driverN = Math.max(1, Math.round(state.driverCount || 1)), driverMargin = Math.max(0, state.driverMargin ?? 10), zoneSpan = Math.max(0, hHi - hLo), desiredSpacing = driverDia*1.15;
  let usableLo, usableHi; if(driverDia + 2*driverMargin <= zoneSpan){ usableLo = hLo + driverMargin + driverDia/2; usableHi = hHi - driverMargin - driverDia/2; } else if(driverDia <= zoneSpan){ usableLo = hLo + driverDia/2; usableHi = hHi - driverDia/2; } else usableLo = usableHi = (hLo + hHi)/2;
  try{ const U = drvUp('tl'), D = drvDown('tl'); if(U.length || D.length){ const Wod = mntDrv(mntBox(tlMntS()), 'Woofer').od || driverDia, need = L=> L.reduce((a, r)=> a + mntSp(mntUpDrv(r)) + 10, 0);   // v3.87 room for the other drivers above and below the woofer
    if(U.length) usableHi = Math.min(usableHi, hHi - 12 - need(U) - Wod/2); if(D.length) usableLo = Math.max(usableLo, hLo + 12 + need(D) + Wod/2); if(usableLo > usableHi) usableLo = usableHi = (usableLo + usableHi)/2; } }catch(e){}
  const maxSpan = Math.max(0, usableHi - usableLo), spacing = driverN > 1 ? Math.min(desiredSpacing, maxSpan/(driverN - 1)) : 0, spanH = (driverN - 1)*spacing, c = Math.max(usableLo + spanH/2, Math.min(usableHi - spanH/2, driverY)), out = [];
  for(let i=0;i<driverN;i++) out.push({ x:0, y:c - spanH/2 + i*spacing, r:driverDia/2 }); return out; }
function mntTlLayout(d){ const st = tlMntS(), W = mntDrv(mntBox(st), 'Woofer'), w = mntWays('tl'), c = st.clr || 0, t = d.t, cT = Math.cos(d.tiltR || 0) || 1, out = [], back = [], warn = [];
  W.chk = !!st.chk; const hs = tlDriverHoles(d); hs.forEach((h, i)=> out.push(Object.assign({}, W, { who:hs.length > 1 ? 'Woofer ' + (i + 1) : 'Woofer', x:h.x, y:h.y })));
  const wTop = Math.max(...hs.map(h=> h.y)) + W.od/2, UL = []; let yU = d.hext - t - 12;   // v3.83 stacked down from the top, in the order set under Speaker type
  drvUp('tl').forEach(r=>{ const D = mntUpDrv(r); yU -= mntSp(D)/2; UL.push(Object.assign(D, { x:0, y:yU })); yU -= mntSp(D)/2 + 10; }); out.unshift(...UL);
  const DL = []; let yB = Math.min(...hs.map(h=> h.y)) - W.od/2 - 10; drvDown('tl').forEach(r=>{ const D = mntUpDrv(r); yB -= mntSp(D)/2; DL.push(Object.assign(D, { x:0, y:yB })); yB -= mntSp(D)/2 + 10; }); out.push(...DL);   // v3.87 drivers below the woofer
  const hLoF = t + (d.needsManifold ? d.manifoldH + d.it : 0); if((UL.length && yU + 10 < wTop) || (DL.length && yB + 10 < hLoF - 0.5)) warn.push(`The line's front is too short for all ${UL.length + DL.length + hs.length} drivers: make the line taller (more folds or a longer line), or use smaller drivers.`);
  const m = d.mouth, mouthAt = (y, list)=> list.push(m.type==='round' ? { kind:'port', who:'Line mouth', x:0, y, cut:m.r*2, od:0, depth:0, nH:0, est:[] } : { kind:'slot', who:'Line mouth', rect:true, x:0, y, w:m.w, h:m.h, est:[] });
  if(state.ventloc==='front') mouthAt(t + d.manifoldH/2, out); else if(state.ventloc==='rear') mouthAt(t + (m.type==='round' ? m.r : m.h/2) + 6, back); const bottom = []; if(state.ventloc==='base'){ mouthAt(tlBaseY(d), bottom); bottom.forEach(o=>{ o.px = d.wint/2; o.py = o.y; }); }
  const ty = state.ventloc==='rear' ? d.hext*0.5 : d.hext*0.25;
  if(st.term==='posts') [-9.5, 9.5].forEach((x, i)=> back.push({ kind:'term', who:'Binding post ' + (i + 1), x, y:ty, cut:st.postD || 8, od:0, depth:0, nH:0, est:[] }));
  else if(st.term==='cup') back.push({ kind:'term', who:'Terminal cup', x:0, y:ty, cut:st.termD || 75, od:0, depth:0, nH:0, est:[] });
  const faced = out.filter(o=> o.kind==='drv' && tlFaceOf(st, o)!=='front'); faced.forEach(o=> o.face = tlFaceOf(st, o)); out.splice(0, out.length, ...out.filter(o=> !faced.includes(o)));   // v3.68 sides and back
  mntPlace(out, st, { x0:-d.wint/2 + POS_MARGIN, x1:d.wint/2 - POS_MARGIN, y0:t + (d.needsManifold ? d.manifoldH + d.it : 0) + POS_MARGIN, y1:d.hext - t - POS_MARGIN });   // v3.63
  const M = POS_MARGIN, zF = d.dext/2 - t, L1 = (d.laneDepths && d.laneDepths[0]) || 0, hLo = t + (d.needsManifold ? d.manifoldH + d.it : 0), isW = o=> /^(Woofer|Bass woofer)/.test(o.who), lane = [], wf = [], left = faced.filter(o=> o.face==='left'), right = faced.filter(o=> o.face==='right'), bk = faced.filter(o=> o.face==='back');
  [[left, 1], [right, -1]].forEach(([g, sg])=>{ if(!g.length) return; const hasW = g.some(isW);   // a side woofer sits over the first lane: across = sg·z (left: towards the front)
    if(st.posMode!=='custom') g.forEach(o=>{ o.x = hasW ? sg*(zF - L1/2) : 0; });
    mntPlace(g, st, { x0:sg > 0 ? -d.dext/2 + t + M : -zF + M, x1:sg > 0 ? zF - M : d.dext/2 - t - M, y0:(hasW ? hLo : t) + M, y1:d.hext - t - M }); });
  if(bk.length) mntPlace(bk, st, { x0:-d.wint/2 + M, x1:d.wint/2 - M, y0:t + M, y1:d.hext - t - M }); back.unshift(...bk);
  out.concat(back).forEach(o=>{ o.px = o.x + d.wint/2; o.py = o.y/cT; o.R = o.rect ? null : Math.max(o.cut, o.od > 0 ? o.od + c : 0)/2; });
  left.concat(right).forEach(o=>{ o.px = o.x + d.dext/2; o.py = o.y; o.R = Math.max(o.cut, o.od > 0 ? o.od + c : 0)/2; });
  [[left, 'left side', 1], [right, 'right side', -1]].forEach(([g, nm, sg])=>{ g.forEach(o=>{ if(Math.abs(o.x) + o.R > d.dext/2 - t - 3 || o.y - o.R < t + 3 || o.y + o.R > d.hext - t - 3) wf.push(`The ${o.who.toLowerCase()} (Ø${mFix(o.R*2, 0)} mm with its flange) runs off the ${nm} (${mFix(d.dext - 2*t, 0)} mm between the front and back panels).`);
      if(isW(o)){ const z = sg*o.x, hole = o.cut/2; if(z - hole < zF - L1 - 0.5 || z + hole > zF + 0.5) lane.push({ who:o.who, face:nm, hole:o.cut, need:Math.ceil(o.cut + 2*M) }); } });
    for(let i=0;i<g.length;i++) for(let j=i+1;j<g.length;j++) if(Math.hypot(g[i].x - g[j].x, g[i].y - g[j].y) < g[i].R + g[j].R + 4) wf.push(`The ${g[i].who.toLowerCase()} and the ${g[j].who.toLowerCase()} cut-outs overlap on the ${nm}.`); });
  if(bk.length){ const bw = []; mntBkCheck(back.filter(o=> !o.rect), bw); bw.forEach(w=> wf.push(w)); bk.forEach(o=>{ const mo = back.find(q=> q.rect); if(mo && Math.abs(o.x - mo.x) < o.R + mo.w/2 + 4 && Math.abs(o.y - mo.y) < o.R + mo.h/2 + 4) wf.push(`The ${o.who.toLowerCase()} cut-out runs into the line's mouth on the back panel.`); }); }
  faced.forEach(o=> wf.push(faceNote(o)));
  out.forEach(o=>{ if(o.rect || o.kind==='port') return; if(o.y + o.R > d.hext - t - 3 || Math.abs(o.x) + o.R > d.wint/2 - 1) warn.push(`The ${o.who.toLowerCase()} (Ø${mFix(o.R*2, 0)} mm with its flange) runs off the front baffle.`); });
  for(let i=0;i<out.length;i++) for(let j=i+1;j<out.length;j++){ const a = out[i], b = out[j]; if(a.rect || b.rect) continue; if(Math.hypot(a.x - b.x, a.y - b.y) < a.R + b.R + 4) warn.push(`The ${a.who.toLowerCase()} and the ${b.who.toLowerCase()} cut-outs overlap on the front baffle.`); }
  return { front:out, back, left, right, bottom, all:out.concat(faced), warn:[...new Set(warn.concat(wf))], warnFace:[...new Set(wf)], lane, tiltSide:!!(d.tiltR > 0 && (left.length || right.length)), clr:c, pw:d.wint, ph:d.hext, hw:d.wext/2, hd:d.dext/2 }; }
function tlMntRows(d){ const L = mntTlLayout(d), mat = MATERIALS.find(m=> m.id===state.material) || MATERIALS[0];
  return mntRows(L, 'Front baffle', 'Back panel').concat(mntRows({ front:L.bottom, back:[], clr:L.clr }, 'Bottom panel', ''),L.left.length || L.right.length ? mntRows({ front:L.left, back:L.right, clr:L.clr }, 'Left side', 'Right side') : []).map(r=> ({ part:r.part, qty:r.qty, w:r.a, h:r.b, mat, thk:'', note:r.note, cx:true })).concat(lsdMouth.headRows('tl', true)); }   // v3.68 the sides
function tfx(v){ return typeof v==='number' ? v.toFixed(0) : v; }
// the TL's Cut-outs section: the same fields as the boxes, kept in the TL design
function tlMntBuild(){ const host = [...$('tab-tl').querySelectorAll('section.grp')].find(x=>{ const h = x.querySelector(':scope > h2'); return h && /^Enclosure\b/.test(h.textContent.replace(/[^A-Za-z&\s]/g, '').trim()); }); if(!host || $('tl-sec-mnt')) return;
  const F = MNT_FIELDS.concat(POS_FIELDS, TL_FACE_FIELDS).map(f=> Object.assign({}, f, { k:tlMntMap()[f.k] || f.k, show:f.show ? (()=> f.show(tlMntS())) : null })), sec = document.createElement('div'); sec.className = 'gsubgrp'; sec.id = 'tl-sec-mnt'; sec._F = F;
  sec.innerHTML = `<div class="field gsubhd"><h3>Cut-outs <span class="tip" tabindex="0" data-tip="Holes, pockets and screws, as in the cut list">i</span></h3></div>` + F.map(f=> gField('tl', f)).join('');
  host.appendChild(sec);
  const set = (k, v)=>{ if(v===state[k]) return; state[k] = v; refresh(); };
  sec.addEventListener('change', e=>{ const el = e.target.closest('input[data-g]'); if(!el) return; const f = F.find(x=> x.k===el.dataset.g), v = parseFloat(el.value); if(!isFinite(v)) return; set(f.k, Math.max(f.min, Math.min(f.max, v))); });
  sec.addEventListener('click', e=>{ const b = e.target.closest('.seg[data-gseg] button'); if(b){ const k = b.parentNode.dataset.gseg, raw = b.dataset.v; set(k, raw!=='' && !isNaN(+raw) ? +raw : raw); return; }
    const st = e.target.closest('.nstep'); if(st){ const inp = st.parentNode.querySelector('input[data-g]'), f = F.find(x=> x.k===inp.dataset.g); set(f.k, +Math.max(f.min, Math.min(f.max, (+state[f.k] || 0) + (+st.dataset.d)*f.step)).toFixed(3)); } });
  tlMntSync(); }
function tlMntSync(){ const sec = $('tl-sec-mnt'); if(!sec) return; sec._F.forEach(f=>{ const w = sec.querySelector(`[data-gf="${f.k}"]`); if(!w) return; w.style.display = f.show && !f.show() ? 'none' : '';
  const inp = w.querySelector('input[data-g]'); if(inp && document.activeElement!==inp) inp.value = state[f.k]; w.querySelectorAll('.seg button').forEach(b=> b.classList.toggle('active', String(state[f.k])===b.dataset.v)); }); }
try{ tlMntBuild(); }catch(e){ if(window.lsdLog) lsdLog('TL cut-outs', e); } setTimeout(()=>{ try{ if(!$('tl-sec-mnt')){ tlMntBuild(); tlMntSync(); } }catch(e){} }, 0);
// ---- v3.55 cut-outs for a 3D print: the shell is printed with the through hole; the rows say how to seat and fix the driver ----
function mntPrintRows(d, s){ if(!d.ok || prtFam(s)==='port') return []; const c = s.clr || 0, r0 = v=> mFix(v, v % 1 ? 1 : 0), rows = [], fam = prtFam(s);
  const od = s.frameD || 100, W = mntDrv({ od, cut:s.cutD > 0 ? s.cutD : Math.round(od*0.9*2)/2, mount:s.mount, flT:s.flT, bcd:s.bcd, nH:s.nH, hD:s.hD, odEst:s.odEst }, fam==='horn' ? 'Driver at the throat' : 'Driver'); if(!(s.cutD > 0)) W.est.push('cut-out');
  const one = (o, where)=> rows.push({ part:`${where} · ${o.who}`, qty:1, a:`Ø${r0(o.cut)} through${estTag(o)}`, b:o.depth > 0 ? `Ø${r0(o.od + c)} × ${r0(o.depth)} deep seat` : 'no seat', thk:'', note:(o.depth > 0 ? 'the seat is a flat ring the flange sits in: model it in your slicer or CAD before printing, or bed the flange on gasket tape; ' : '') + (o.nH > 0 ? `${o.nH} × Ø${r0(o.hD)} holes on a Ø${r0(o.bcd)} circle (heat-set inserts suit printed parts)` : '') + (o.est.length ? `; ESTIMATED ${o.est.join(', ')}: check the datasheet` : '') });
  const SC = d.G && d.G.screws; if(fam!=='horn') one(W, 'Front'); else rows.push({ part:'Throat · Driver', qty:1, a:`Ø${r0(s.thr || 25)} throat`, b:SC && SC.depth > 0 ? `${SC.n} × Ø${r0(SC.d)} on Ø${r0(SC.bcd)}` : 'no screw holes', thk:'', note:SC && SC.depth > 0 ? (SC.through ? 'the holes go through the flange' : `the holes are ${r0(SC.depth)} mm deep from the back, for heat-set inserts`) + (SC.est.length ? `; ESTIMATED ${SC.est.join(', ')}: check the datasheet before you print` : '') : SC && SC.why ? `a Ø${r0(SC.bcd)} mm circle does not fit: ${SC.why}. Glue or clamp the driver, or change the circle` : 'set the screws under Cut-outs' });
  const w = mntWays('print'), ex = d.G && d.G.extra || [];   // v0.388 every driver on the front
  if(ex.length){ rows[0].part = 'Front · Woofer'; rows[0].note = `centre ${r0(d.G.hy)} mm ${d.G.hy >= 0 ? 'above' : 'below'} the middle of the front; ` + rows[0].note; ex.forEach(q=>{ one(mntUpDrv(q.role), 'Front'); rows[rows.length - 1].note = `centre ${r0(q.y)} mm ${q.y >= 0 ? 'above' : 'below'} the middle of the front; ` + rows[rows.length - 1].note; }); }
  else if(w.tw && fam!=='horn') (mntWays('print').tw ? drvSeq('print') : ['w']).filter(q=> q!=='w').forEach(q=>{ one(mntUpDrv(q), 'Front'); rows[rows.length - 1].note += '; this shape is modelled with the woofer only: the Square-edge box puts this hole in the print'; });
  if(fam!=='horn'){ if(s.term==='posts') rows.push({ part:'Back · Binding posts', qty:2, a:`Ø${r0(s.postD || 8)} through`, b:'no seat', thk:'', note:'19 mm (¾″) apart, low on the back' }); else if(s.term==='cup') rows.push({ part:'Back · Terminal cup', qty:1, a:`Ø${r0(s.termD || 75)} through`, b:'no seat', thk:'', note:'low on the back' }); }
  return rows; }
// ---- v3.55 horns and waveguides are a speaker type of their own (they are built on the Free shape tab) ----
function flowIsHorn(){ try{ return FLOW.spk==='print' && prtFam(GT.print.s)==='horn'; }catch(e){ return false; } }
function flowHornShapes(){ const sh = $('tab-print') && $('tab-print').querySelector('select[data-g="shape"]'); if(!sh) return; const horn = flowIsHorn();
  sh.querySelectorAll('option').forEach(o=>{ const f = PRT_FAM[o.value]; o.hidden = o.disabled = horn ? f!=='horn' : f==='horn' || f==='port' || (encPrintType()==='tl' ? o.value==='hour' : f==='line'); });   // v0.535 the type decides which shapes there are
  const vt = $('tab-print').querySelector('select[data-g="vent"]'); if(vt) vt.querySelectorAll('option').forEach(o=>{ o.hidden = o.disabled = o.value==='none' || o.value==='line'; }); }

// ================= v3.56 accuracy models =================
// ---- air: temperature and altitude set the speed of sound and the density for every design ----
// calibrated so 20 °C at sea level gives exactly the app's long-standing 343 m/s and 1.204 kg/m³
function airProps(T, alt){ const Tk = 273.15 + (+T || 0), P = 101325*Math.pow(Math.max(0.3, 1 - 2.25577e-5*(+alt || 0)), 5.25588);
  return { c:343*Math.sqrt(Tk/293.15), rho:1.204*(P/101325)*(293.15/Tk), P, Tk }; }
function airApply(){ try{ const r = (typeof GT!=='undefined' && GT.room && GT.room.s) ? GT.room.s : null, a = airProps(r ? r.airT : 20, r ? r.alt : 0);
  if(Math.abs(a.c - GC) < 1e-9 && Math.abs(a.rho - RHO) < 1e-12) return a; GC = a.c; RHO = a.rho; C_SOUND = a.c*1000; accRefs.c = null; if(PC && PC.setAir) PC.setAir(a.rho, a.c); mehAir(C_SOUND); return a; }catch(e){ return null; } }
// ---- fibre fill: heat capacity and thermal relaxation (after Bradbury 1976 / Leach) ----
// Fibres soak up the heat of compression, so the air works between adiabatic (γ = 1.4) and isothermal (1.0): the box
// acts bigger and sound slows. Heat reaches the fibres in a time τ ≈ s²/(4·α) set by the fibre spacing s, so above
// fθ = 1/(2πτ) the effect fades, and the lag between the two is a loss.
function fibreOf(k){ const F = { poly:{ name:'polyester', cf:1300, rf:7.5e-6, rhof:1380 }, wool:{ name:'wool', cf:1360, rf:12e-6, rhof:1310 }, glass:{ name:'glass fibre', cf:840, rf:4e-6, rhof:2500 } }; return F[k] || F.poly; }
function fillPhys(gL, fibre){ const F = fibreOf(fibre), g = Math.max(0, +gL || 0); if(!(g > 0)) return { gL:0, n:1.4, fT:Infinity, k:f=> [1, 0], sf:f=> 1 };
  let rho = 1.204; try{ rho = RHO; }catch(e){}   // RHO is not yet defined at the TL's first refresh
  const cp = 1005, cv = 718, ma = rho, mf = g, n = (cp*ma + F.cf*mf)/(cv*ma + F.cf*mf), phi = g/F.rhof, sp = F.rf*Math.sqrt(Math.PI/Math.max(1e-6, phi)), tau = sp*sp/(4*2.2e-5), fT = 1/(2*Math.PI*tau);
  // compliance multiplier (complex): 1 at high f, γ/n at low f
  const k = f=>{ const x = f/fT, d = 1 + x*x, G = 1.4/n - 1; return [1 + G/d, -G*x/d]; };
  return { gL:g, n, fT, k, sf:f=>{ const c = k(f); return 1/Math.sqrt(Math.hypot(c[0], c[1])); } }; }
// ---- crossover parts: coil resistance and capacitor loss ----
// DCR ≈ c·√L(mH): a fit to typical catalogue air-core coils (Jantzen / ERSE tables); iron and ferrite cores need far less wire
const XO_COILS = { ideal:{ c:0, l:'Ideal' }, air18:{ c:0.55, l:'Air core 18 AWG' }, air16:{ c:0.36, l:'Air core 16 AWG' }, air14:{ c:0.24, l:'Air core 14 AWG' }, iron18:{ c:0.19, l:'Iron / ferrite core 18 AWG' } };
const XO_CAPS = { ideal:{ r:0, l:'Ideal' }, film:{ r:0.02, l:'Film' }, np:{ r:0.35, l:'Electrolytic (NP)' } };
function xoDcr(L, s){ const c = (XO_COILS[s && s.coil] || XO_COILS.ideal).c; return c > 0 && L > 0 ? c*Math.sqrt(L*1000) + 0.005 : 0; }
function xoEsr(C, s){ return (XO_CAPS[s && s.caps] || XO_CAPS.ideal).r; }
function xoCoilDcr(p, s){ if(p.r >= 0 && p.r !== null) return +p.r; const c = p.g ? { coil:p.g } : s, sp = xoSplit('L', p.v); return Math.abs(sp.reduce((a, b)=> a + b, 0) - p.v) <= 1e-6*p.v ? sp.reduce((a, x)=> a + xoDcr(x, c), 0) : xoDcr(p.v, c); }
function xoLossy(p, s){ if(p.k==='L' || p.k==='LR') return Object.assign({}, p, { dcr:xoCoilDcr(p, s) }); if(p.k==='C'){ const sp = xoSplit('C', p.v); return Object.assign({}, p, { esr:xoEsr(p.v, s)/(Math.abs(sp.reduce((a, b)=> a + b, 0) - p.v) <= 1e-6*p.v ? sp.length : 1) }); } return p; }
// ---- baffle diffraction from a driver's real place on the front (edge sources, Vanderkooy / Holland) ----
// x, y: driver centre from the middle of the front (mm); R: front-edge roundover (mm), which spreads each edge source
function bafEdges(W, H, x, y, R, a, fr){ const r = Math.max(0, Math.min(+R || 0, Math.min(W, H)/2 - 5)), E = PC.edgeRing(W - 2*r, H - 2*r, x, y, 0.002 + Math.PI/2*r/1000, a); const sg = SHP_BAF, S = sg && !(fr && (fr.alone || fr.placed)) ? shpRing(sg, W, H, x, y, a) : null; if(S) S.forEach((q, i)=> E[i] = q), E.length = S.length; E.fr = fr || null; E.wb = window.lsdFR && !(fr && fr.placed) ? lsdFR.find(W, H, x, y, R, fr ? fr.sig : '') : null; return E; }
// v0.425 the 3D solve of the front when there is one for this place, else the edge estimate
function bafH(f, E){ const F = E.fr; if(!F) return E.wb ? E.wb(f, ()=> PC.diffH(f, E)) : PC.diffH(f, E);
  const one = q=>{ const e = ()=> F.placed ? F.g(q) : cMul(F.g(q), PC.diffH(q, E)); return E.wb ? E.wb(q, e) : e(); }, v = one(f), k = lsdMouth.level(E, one), p = F.lead ? 2*Math.PI*f/(C_SOUND/1000)*F.lead : 0, c = Math.cos(p)*k, n = Math.sin(p)*k; return k===1 && !p ? v : [v[0]*c - v[1]*n, v[0]*n + v[1]*c]; }   // v0.516 a horn or waveguide: its own gain, then the edges round its mouth. On the floor, at a wall or in a corner there are none. lead: a horn that stands before the box puts its mouth that much nearer to you
function boxBaffleAt(W, H, x, y, R, a, fr){ const edges = bafEdges(W, H, x, y, R, a, fr); if(fr) edges.fr = null; return { fbs:115/(W/1000), x, y, R:+R || 0, wb:!!edges.wb, h:f=> bafH(f, edges), db:f=> gDb(PC.cab(bafH(f, edges))) }; }
// ---- several drivers on one box: mutual radiation between pistons (half space, Morse & Ingard) ----
// each driver's load = its own radiation impedance + Σ its neighbours' mutual impedance; one equivalent for the total flow
function radZN(a, f, pairs, N){ const z = PC.radZ(a, f); if(!(N > 1) || !pairs || !pairs.length) return PC.radZ(Math.sqrt(N || 1)*a, f);
  const w = 2*Math.PI*f, k = w/PC.C0, ka = k*a, D = ka < 1e-6 ? 1 : Math.pow(2*PC.J1(ka)/ka, 2); let re = z[0], im = z[1];
  pairs.forEach(d=>{ const m = w*PC.RHO/(2*Math.PI*d)*D/N; re += m*Math.sin(k*d); im += m*Math.cos(k*d); }); return [re/N, im/N]; }   // Z(total flow) = (Z11 + Σi Σj≠i Zij / N) / N
// ---- port: velocity-dependent loss (minor-loss coefficient K; Salvatti, Devantier & Button) ----
function portK(s){ const k = { free:1.5, one:1.2, both:1.0 }[s.ends] || 1.2; return s.pFlare ? 0.35*k : k; }
// ---- large signal: voice-coil heating and Bl falling with excursion ----
// coil rise ≈ 180 K at rated power (typical); copper +0.393 %/K. Bl(x) = Bl0/(1 + (x/xb)²) with Bl(Xmax) = 82 % (Klippel's Xmax)
function lsHot(s, P){ const dT = 180*Math.min(1.5, (P || 0)/Math.max(1, s.Pe || 100)); return { dT, Re:s.Re + (s.Re0 || s.Re)*0.00393*dT }; }
// ---- impedance measurement (ZMA from REW, DATS, ARTA…) -> Thiele/Small fit ----
function zmaParse(text){ const out = []; String(text || '').split(/\r?\n/).forEach(l=>{ const t = l.trim(); if(!t || /^[*#;"'a-z]/i.test(t)) return; const v = t.split(/[\s,;]+/).map(Number); if(v.length >= 2 && v[0] > 0 && v[1] > 0 && v.every(isFinite)) out.push({ f:v[0], m:v[1], ph:v.length >= 3 ? v[2] : null }); });
  return out.sort((a, b)=> a.f - b.f); }
// v3.79 the voice coil above resonance: either a semi-inductance K·(jω)ⁿ (|Z| = ω·Le at 1 kHz; n = 0.7 unless fitted) or, when R2 is given, Le in series with R2 ∥ L2 (the eddy-current loss, as DATS and LIMP fit it)
function zmaModel(p, f){ const w = 2*Math.PI*f, x = f/p.Fs - p.Fs/f, Rm = p.Re*p.Qms/p.Qes, d = 1 + p.Qms*p.Qms*x*x, zr = p.Re + Rm/d, zi = -Rm*p.Qms*x/d;
  if(p.R2 > 0){ const a = p.R2, b = w*p.L2/1000, den = a*a + b*b; return [zr + a*b*b/den, zi + w*p.Le/1000 + a*a*b/den]; }
  const n = p.n > 0 ? p.n : 0.7, w1 = 2*Math.PI*1000, wl = w1*p.Le/1000*Math.pow(w/w1, n); return [zr + wl*Math.cos(n*Math.PI/2), zi + wl*Math.sin(n*Math.PI/2)]; }
// v3.79 fit: Re is read from the flat part well below the resonance when the sweep reaches it (the DC resistance, held there), else fitted; both voice-coil models are tried and the closer one kept
function zmaFit(pts){ if(!pts || pts.length < 10) return null; const lo = pts.filter(q=> q.f >= 5 && q.f <= 1000); if(lo.length < 8) return null;
  const pk = lo.reduce((a, q)=> q.m > a.m ? q : a, lo[0]), bel = pts.filter(q=> q.f < pk.f/4), above = pts.filter(q=> q.f > pk.f*1.5 && q.f < pk.f*8), flat = bel.length >= 3;
  const Re0 = flat ? Math.min(...bel.map(q=> q.m)) : Math.min(...(above.length ? above : pts).map(q=> q.m))*0.97, r0 = pk.m/Re0, lev = Re0*Math.sqrt(r0);
  let f1 = pk.f, f2 = pk.f; for(let i=lo.indexOf(pk); i>0; i--) if(lo[i].m < lev){ f1 = lo[i].f; break; } for(let i=lo.indexOf(pk); i<lo.length; i++) if(lo[i].m < lev){ f2 = lo[i].f; break; }
  const Fs0 = Math.sqrt(f1*f2) || pk.f, Qms0 = Fs0*Math.sqrt(r0)/Math.max(1e-6, f2 - f1), base = { Re:Re0, Fs:Fs0, Qms:Qms0, Qes:Qms0/Math.max(0.05, r0 - 1) };
  const hasPh = pts.filter(q=> q.ph!=null).length > pts.length*0.8, use = pts.filter(q=> q.f >= Math.min(Fs0/5, 20) && q.f <= Math.min(20000, Fs0*100));
  const err = q=>{ if(!(q.Re > 0 && q.Fs > 0 && q.Qms > 0 && q.Qes > 0 && q.Le > 0) || (q.n!=null && !(q.n > 0.05 && q.n <= 1)) || (q.R2!=null && !(q.R2 > 0 && q.L2 > 0))) return 1e9; let e = 0;
    use.forEach(u=>{ const z = zmaModel(q, u.f); if(hasPh){ const th = u.ph*Math.PI/180, zr = u.m*Math.cos(th), zi = u.m*Math.sin(th); e += ((z[0] - zr)**2 + (z[1] - zi)**2)/(u.m*u.m); } else { const d = Math.hypot(z[0], z[1]) - u.m; e += d*d/(u.m*u.m); } }); return e/use.length; };
  const run = (p, keys)=>{ let best = err(p), step = 0.2; for(let it=0; it<300 && step > 1e-5; it++){ let moved = false; keys.forEach(k=>{ [1 + step, 1/(1 + step)].forEach(m=>{ const q = Object.assign({}, p); q[k] = p[k]*m; const e = err(q); if(e < best){ best = e; Object.assign(p, q); moved = true; } }); }); if(!moved) step /= 2; } return { p, e:best }; };
  const tk = ['Re','Fs','Qms','Qes'];   // v0.464 the lowest reading still holds some of the motor's reactance, so it is only where Re starts
  const A = run(Object.assign({}, base, { Le:0.3, n:0.7 }), tk.concat(['Le','n'])), B = run(Object.assign({}, base, { Le:0.05, L2:0.3, R2:Re0/2 }), tk.concat(['Le','L2','R2'])), W = B.e < A.e*0.9 ? B : A, p = W.p;
  p.Qts = p.Qes*p.Qms/(p.Qes + p.Qms); p.rms = Math.sqrt(W.e); p.hasPh = hasPh; p.ReFlat = flat; p.model = p.R2 ? 'lossy' : 'semi'; return p; }
// v3.79 a sweep taken before the test leads were zeroed: their resistance comes off Re, and Qes (∝ Re) with it; Fs and Qms do not change
function zmaLeads(r, Rl){ Rl = +Rl || 0; if(!(Rl > 0 && Rl < r.Re*0.8)) return r; const k = (r.Re - Rl)/r.Re, o = Object.assign({}, r, { Re:r.Re - Rl, Qes:r.Qes*k, leads:Rl }); o.Qts = o.Qes*o.Qms/(o.Qes + o.Qms); return o; }
// v3.79 a driver name from the file name: "VIFA_TC9FD_18-08.zma" → "VIFA TC9FD 18-08"
function zmaName(fn){ const s = String(fn || '').replace(/\.[a-z0-9]{1,4}$/i, '').replace(/^[0-9a-f]{8}-/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim(); return /^(free ?air|impedance|zma|sweep|measurement|untitled)?\s*\d*$/i.test(s) ? '' : s; }
// added mass: the resonance falls from Fs to Fs', so Mms = m / ((Fs/Fs')² − 1), then Cms and Vas follow
function zmaVas(Fs, Fs2, mg, SdCm2){ if(!(Fs > 0 && Fs2 > 0 && Fs2 < Fs && mg > 0)) return null; const m = mg/1000, Mms = m/(Math.pow(Fs/Fs2, 2) - 1), Cms = 1/(Math.pow(2*Math.PI*Fs, 2)*Mms), Sd = (+SdCm2 || 0)/1e4;
  return { Mms:Mms*1000, Cms:Cms*1000, Vas:Sd > 0 ? RHO*GC*GC*Sd*Sd*Cms*1000 : null }; }
// ---- tolerance band: the same design with typical spreads, drawn as a shaded band ----
// seeded so the band does not flicker; driver: Fs ±10 %, Qts/Qes ±10 %, Vas ±15 % (normal, 1σ = half of that)
function tolRand(seed){ let x = seed >>> 0 || 1; return ()=>{ x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1e6)/1e6; }; }
function tolGauss(r){ const u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
var LSD_TRIAL = 0; function lsdTrial(fn, how){ const was = LSD_TRIAL; LSD_TRIAL = Math.max(was, how || 1); try{ return fn(); } finally{ LSD_TRIAL = was; } }   // v0.528 1: a version that is only judged, not drawn. 2: only its outline matters
function tolBand(curveOf, s, spreads, n){ if(LSD_TRIAL) return null; const r = tolRand(12345), runs = []; for(let i=0;i<(n || 24);i++){ const t = Object.assign({}, s); Object.keys(spreads).forEach(k=>{ if(t[k] > 0) t[k] = t[k]*(1 + spreads[k]/2*Math.max(-2.5, Math.min(2.5, tolGauss(r)))); }); if(t.Qes > 0 && t.Qts > 0 && t.Qes <= t.Qts*1.01) t.Qes = t.Qts*1.02; try{ runs.push(curveOf(t)); }catch(e){} }
  if(!runs.length) return null; return runs[0].map((q, i)=>{ const v = runs.map(c=> c[i] ? c[i][1] : NaN).filter(isFinite); return [q[0], Math.min(...v), Math.max(...v)]; }); }
// ---- reference cases: the models must reproduce exact results; the accuracy % says how many pass ----
function accRefs(){ if(accRefs.c) return accRefs.c; const out = [], add = (t, err, tol, u)=> out.push({ t, err, tol, ok:isFinite(err) && Math.abs(err) <= tol, u });
  try{ // 1. closed box (Small 1972): α = 2 -> Qtc = Qts·√3, fc = Fs·√3; a Qtc 0.707 box is −3 dB at fc
    const s = Object.assign({}, GT.sealed.defaults, { vbMode:'vb', Vas:40, Vb:20, Qts:0.4, Qes:0.44, Fs:30, fill:'none', Nd:1, hpf:0 }), d = GT.sealed.compute(s); add('Closed box, α = 2: Qtc = Qts·√3 (Small 1972)', d.Qtc - 0.4*Math.sqrt(3), 0.005, '');
    const v = gDb(hp2(d.fc, d.fc, 0.707)); add('Closed box Qtc 0.707: −3.01 dB at fc', v + 3.01, 0.05, 'dB');
    // 2. vented B4 (Thiele 1971): Qts 0.383, α 1.414, h 1, lossless -> F3 = Fs
    const p = Object.assign({}, GT.ported.defaults, { Vas:42.4, Vb:30, Fs:40, Fb:40, Qts:0.383, Qes:0.42, Ql:1e4, Nd:1, hpf:0, lining:'none', pType:'round' }), dp = GT.ported.compute(p); add('Vented B4 alignment: F3 = Fs (Thiele 1971)', dp.f3/40 - 1, 0.02, '');
    // 3. quarter-wave pipe, closed-open, no fill: the first resonance at c / 4(L + end correction)
    const L = 1, a = 0.05, S = Math.PI*a*a, fq = PC.C0/(4*(L + 0.61*a)); let fb = 0, zb = -1; gLog(fq*0.8, fq*1.2, 400).forEach(f=>{ const M = PC.chain(()=> S, L, 60, f, 0), z = PC.cab(PC.zIn(M, PC.radZ(a, f))); if(z > zb){ zb = z; fb = f; } }); add('Quarter-wave pipe: first resonance at c/4(L + 0.61a)', fb/fq - 1, 0.02, '');
    // 4. room: first axial mode c / 2L
    const dr = GT.room.compute(Object.assign({}, GT.room.defaults, { L:5, Wd:4, Ht:2.5 })), m1 = dr.first ? dr.first.f : NaN; add('Room: first axial mode = c/2L', m1/(GC/10) - 1, 0.01, '');
  }catch(e){ return []; }   // not ready yet (start-up): try again next time, don't cache
  return (accRefs.c = out); }

// ---- v3.56 the transmission line as a real acoustic line (the same Webster transfer-matrix solver as the Free shape lines) ----
// driver (Thiele/Small) -> tapered line, slowed and damped by its fill -> mouth radiating into half space; the total is the cone's
// front plus the mouth (opposite phase), as dB against the same driver on an infinite baffle at 400 Hz
function tlCmm(A, B){ return [PC.ca(PC.cm(A[0], B[0]), PC.cm(A[1], B[2])), PC.ca(PC.cm(A[0], B[1]), PC.cm(A[1], B[3])), PC.ca(PC.cm(A[2], B[0]), PC.cm(A[3], B[2])), PC.ca(PC.cm(A[2], B[1]), PC.cm(A[3], B[3]))]; }
function tlSolve(d, st){ st = st || state; try{ if(!PC || !PC.chain) throw 0; }catch(e){ if(!tlSolve.later){ tlSolve.later = true; setTimeout(()=>{ try{ refresh(); }catch(_){} }, 0); } return null; }
  const N = d.driverCount || 1, Sd = d.Sd/100, D = PC.drv({ Sd, Fs:st.fs, Vas:(st.tlVas || 40)*N, Qts:st.qts, Qes:Math.max(st.tlQes || st.qts*1.1, st.qts*1.01), Re:st.tlRe || 6, nCone:N }), Db = PC.bareBack(D), e = Math.sqrt(D.Re);
  const Lm = d.lineLength/1000, S0 = d.startArea/1e6, S1 = d.endArea/1e6, gL = 0.16*(st.stuffingDensity || 0), fp = fillPhys(gL, 'poly');
  const mA = (d.mouth && d.mouth.area > 0 ? d.mouth.area : d.endArea)/1e6, aM = Math.sqrt(mA/Math.PI), mltl = st.mouthType==='mltl', Lmt = mltl ? Math.max(0.01, (d.t || 18)/1000) : 0;
  const vis = 0.10*(st.stuffingDensity || 0)/100 + 0.004*(d.folds || 1);   // fibre flow resistance (estimate) + a little per fold
  const sys = f=>{ const c = fp.k(f), sf = 1/Math.sqrt(Math.hypot(c[0], c[1])), th = gL > 0 ? Math.abs(c[1])/(2*c[0]) : 0;
    let M = tlFillProfile(st).even ? PC.chain(x=> S0 + (S1 - S0)*x/Lm, Lm/sf, 80, f, vis + th) : tlChainGrad(st, x=> S0 + (S1 - S0)*Math.min(1, x/Lm), Lm, f, d.folds); if(mltl) M = tlCmm(M, PC.chain(()=> mA, Lmt, 2, f, 0.01));   // v3.77 sections with their own fill
    const Zr = PC.radZ(aM, f), Zb = PC.zIn(M, Zr), U = PC.coneU(Db, e, f, Zb), Um = PC.cdv(U, PC.ca(PC.cm(M[2], Zr), M[3]));
    return { tot:[U[0] - Um[0], U[1] - Um[1]], U, Um, Zb }; };
  const ref = PC.spl(PC.pAt(400, PC.coneU(D, e, 400, PC.radZ(D.a, 400)), 2)), pts = [];
  for(let i=0;i<=240;i++){ const f = 16*Math.pow(1000/16, i/240), r = sys(f); pts.push({ f, db:PC.spl(PC.pAt(f, r.tot, 2)) - ref, cone:PC.spl(PC.pAt(f, r.U, 2)) - ref, mouth:PC.spl(PC.pAt(f, r.Um, 2)) - ref }); }
  let pk = -1e9, fpk = 0; pts.forEach(q=>{ if(q.f > st.fs*0.5 && q.f < st.fs*2 && q.mouth > pk){ pk = q.mouth; fpk = q.f; } });
  return { pts, fMouth:fpk, D, gL, fp, vis, fPlane:PC.C0/(2*Math.max(d.wint, d.dext/(d.lanes || 2))/1000) }; }   // fPlane: half a wave across the line
// v0.448 the front of the line's cabinet, for a woofer that is on it
function tlBaffle(d, st){ if(typeof boxBaffleAt!=='function' || !(d.wext > 0) || !(d.hext > 0) || (st.mntWFace || 'front')!=='front') return null; return boxBaffleAt(d.wext, d.hext, 0, ((st.driverHeightPct || 0.6) - 0.5)*d.hext, 0, Math.sqrt(d.SdSingle/1e6/Math.PI)); }
// TL extra driver data and cut-outs share one small form builder
function tlFormInto(host, F, anchor){ const box = document.createElement('div'); box.className = 'tl-extra'; box._F = F; box.innerHTML = F.map(f=> gField('tl', f)).join(''); host.insertBefore(box, anchor || null);
  const set = (k, v)=>{ if(v===state[k]) return; state[k] = v; refresh(); };
  box.addEventListener('change', e=>{ const el = e.target.closest('input[data-g]'); if(!el) return; const f = F.find(x=> x.k===el.dataset.g), v = parseFloat(el.value); if(!f || !isFinite(v)) return; set(f.k, Math.max(f.min, Math.min(f.max, v))); });
  box.addEventListener('click', e=>{ const b = e.target.closest('.seg[data-gseg] button'); if(b){ const k = b.parentNode.dataset.gseg, raw = b.dataset.v; set(k, raw!=='' && !isNaN(+raw) ? +raw : raw); return; }
    const st = e.target.closest('.nstep'); if(st){ const inp = st.parentNode.querySelector('input[data-g]'), f = inp && F.find(x=> x.k===inp.dataset.g); if(f) set(f.k, +Math.max(f.min, Math.min(f.max, (+state[f.k] || 0) + (+st.dataset.d)*f.step)).toFixed(3)); } });
  return box; }
function tlFormSync(box){ if(!box) return; box._F.forEach(f=>{ const w = box.querySelector(`[data-gf="${f.k}"]`); if(!w) return; w.style.display = f.show && !f.show() ? 'none' : '';
  const inp = w.querySelector('input[data-g]'); if(inp && document.activeElement!==inp) inp.value = state[f.k]; w.querySelectorAll('.seg button').forEach(b=> b.classList.toggle('active', String(state[f.k])===b.dataset.v)); }); }
const TL_DRV_F = [ { k:'tlVas', t:'num', l:'Vas (compliance volume)', u:'L', min:0.1, max:2000, step:0.1, tip:'Needed for a full solve' },
  { k:'tlQes', t:'num', l:'Qes (electrical Q)', min:0.05, max:5, step:0.01 }, { k:'tlRe', t:'num', l:'Re (voice-coil resistance)', u:'Ω', min:1, max:32, step:0.1 } ];
try{ const h = $('tl-drvname'), sec = h && h.closest('section'); if(sec && !sec.querySelector('.tl-extra')) window.tlDrvBox = tlFormInto(sec, TL_DRV_F, null); }catch(e){ if(window.lsdLog) lsdLog('TL driver form', e); }

// ---- v3.59 linked line length and tuning: a Hz box beside every line-length setting; type either and the other follows ----
function gPairSync(t){ if(!t || !t.pane) return; t.pane.querySelectorAll('[data-gpair]').forEach(el=>{ const f = gFieldDef(t, el.dataset.gpair); if(!f || !f.pair) return; let v = null; try{ v = f.pair.get(t.s, t.d); }catch(e){}
  if(document.activeElement!==el) el.value = v > 0 ? Math.round(v) : ''; el.disabled = !(v > 0); }); }
// solve for the length that gives hz: the quarter-wave length moves by c/4·(1/f_new − 1/f_now); repeat with the real model until it lands
function gPairSet(t, k, hz){ const f = gFieldDef(t, k); if(!f || !f.pair || !(hz > 0)) return false;
  for(let i = 0; i < 4; i++){ let cur = null; try{ cur = f.pair.get(t.s, t.d); }catch(e){} if(!(cur > 0)) return false; if(Math.abs(cur - hz) < 0.15) break;
    const L = t.s[k] + 1000*(typeof PC!=='undefined' ? PC.C0 : 343)/4*(1/hz - 1/cur), st = f.step || 1; t.s[k] = gClampK(t, k, Math.round(L/st)*st); try{ t.d = t.compute(t.s); }catch(e){ return false; } }
  t.lastFix = null; gChanged(t); return true; }
// ---- v3.59 TL: the line length as a setting beside the tuning; typing a length sets a custom tuning that builds that length ----
function tlLenSet(L){ if(!(L > 0)) return; state.tunemode = 'custom';
  for(let i = 0; i < 5; i++){ const d = computeDesign(state); if(!(d && d.lineLength > 0)) break; if(Math.abs(d.lineLength - L) < 0.5) break;
    state.tunef = Math.min(200, Math.max(16, +(state.tunef*(d.lineLength + d.endCorr)/(L + d.endCorr)).toFixed(2))); }
  try{ tlSyncUI(); }catch(e){} refresh(); }
function tlLenPaint(d){ const i = $('tl-len'), h = $('tl-lenhz'); if(!i || !d) return; if(document.activeElement!==i) i.value = Math.round(d.lineLength); if(h) h.textContent = gFix(d.tuneF, d.tuneF % 1 ? 1 : 0); }
try{ $('tl-len').addEventListener('change', e=>{ const v = parseFloat(e.target.value); if(v > 0) tlLenSet(Math.min(8000, Math.max(200, v))); }); }catch(e){ if(window.lsdLog) lsdLog('TL length box', e); }
