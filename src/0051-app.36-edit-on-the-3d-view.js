// ---- v3.65 Edit on the 3D view: drivers are dragged only while it is on (it lights up), so turning the model never moves one by accident ----
function edit3dSet(on){ APP.edit3d = !!on; document.querySelectorAll('.g-edit').forEach(b=>{ b.classList.toggle('on', APP.edit3d); b.setAttribute('aria-pressed', APP.edit3d ? 'true' : 'false'); b.title = APP.edit3d ? 'Editing: drag a driver to move it. Press again to stop.' : 'Edit: press, then drag a driver on the model to move it'; });
  try{ boxHandlesSync(); }catch(e){}
  if(!APP.edit3d && typeof DRG!=='undefined' && DRG.on){ DRG.on = DRG.dmv = false; if(window.lsdMove) lsdMove.held = null; try{ DRG.ctx.ctl.enabled = true; DRG.ctx.el.style.cursor = ''; }catch(e){} } }
try{ const b = $('btn-edit3d'); if(b) b.addEventListener('click', ()=> edit3dSet(!APP.edit3d)); edit3dSet(false); }catch(e){}
// ---- v3.66 resize handles: with Edit on, a rectangular Sealed or Ported box shows a handle on every corner, edge centre and face centre.
// A face handle moves its face along one axis, an edge handle two, a corner the two that face you. The box stays centred across and front
// to back and sits on the floor, every size snaps to 5 mm, and a see-through plane shows where each moving face will be. The new outside size
// sets the proportions (Custom) and the net volume, so the alignment, port and cut list follow; Sealed switches to Set by: Volume.
// v3.68 the handles work on every enclosure: Sealed and Ported of any shape, the Open Baffle (width, height, and each wing's depth from a handle
// on its back edge) and the TL (each pull locks that dimension, two at most). hdlSpec says, per tab, which frame the handles sit in, the outside
// size, the centre front to back, and how a new size goes back into the design.
var BOX_SNAP = 5, BXD = { on:false }, TL_LOCK_ORDER = [];
function boxEditable(t){ return !!(t && (t.id==='sealed' || t.id==='ported') && t.d && t.d.box && t.group); }
function hdlSpec(id){ try{
  if(id==='sealed' || id==='ported'){ const t = GT[id]; if(!boxEditable(t)) return null; const b = t.d.box, sh = !!(b.shape && b.shape!=='rect'); let cz = 0;
    if(sh){ const pr = boxProfile(b), Q = polyOffset(pr.pts, +t.s.t || 18), zs = pr.axis==='z' || ownBox(b) ? [0] : Q.map(q=> pr.axis==='x' ? q[0] : q[1]); cz = (Math.max(...zs) + Math.min(...zs))/2; }
    const cu = !sh && window.lsdD2 && lsdD2.custom ? lsdD2.custom(t) : null; if(cu) return { id, t, root:t.group, W:cu.W, H:cu.Hd, D:cu.Dd, cz:cu.cz, min:[120, 120, 100], drawn:true, set:(W, H, D)=> lsdD2.resize(t, W, H, D) };   // v0.416 a drawn profile: the handles scale the drawing
    return { id, t, root:t.group, W:b.W, H:b.H, D:b.D, cz, min:[120, 120, 100], set:(W, H, D)=> sh ? boxResizeShaped(t, W, H, D) : boxResize(t, W, H, D) }; }
  if(id==='ob'){ const t = GT.ob; if(!t || !t.d || !t.d.O || !t.group) return null; let tg = null; t.group.traverse(o=>{ if(!tg && o.userData && o.userData.obTilt) tg = o; }); if(!tg) return null; const s = t.s, T = +s.t || 25;
    return { id, t, root:tg, W:+s.W, H:t.d.H, D:T, cz:T/2, flat:true, min:[150, 200, 0], wing:s.wing > 0 ? obWingAt(s, t.d) : null,
      set:(W, H)=>{ s.W = Math.min(1500, Math.max(150, W)); s.H = Math.min(2200, Math.max(200, H)); }, setWing:v=>{ s.wing = Math.min(500, Math.max(0, v)); } }; }
  if(id==='tl'){ if(typeof group==='undefined' || !group || typeof state==='undefined') return null; const d = computeDesign(state);
    return { id, root:group, W:d.wext, H:d.hext, D:d.dext, cz:0, min:[120, 150, 100], set:(W, H, D, ax)=> tlResize(W, H, D, ax) }; }
}catch(e){} return null; }
// the open baffle's wing handles: half-way up each wing's back edge (the wing leaves the baffle's back face, z = 0, and runs back along dir)
function obWingAt(s, d){ const O = d.O, y = O.sideTop/2, a = s.wShape==='angled' ? Math.max(0, Math.min(60, s.wAng || 0))*Math.PI/180 : 0, f = obWing(s, y, O.sideTop)/Math.max(1e-6, s.wing) || 1;
  const x0 = O.side[0][0] + (O.side[1][0] - O.side[0][0])*(y - O.side[0][1])/Math.max(1e-6, O.side[1][1] - O.side[0][1]), D = s.wing*f;
  return { y, a, f, pos:sx=> [sx*(x0 + Math.sin(a)*D), y, -Math.cos(a)*D] }; }
// ---- v0.392 Edit mode: yellow arrow handles on the box, blue move handles on the drivers, Shift axis lock, slower drags, live dimensions you can type into
const hdlLight = ()=> document.documentElement.getAttribute('data-theme')==='light';
function hdlArrow(dir, len, rad, col){ const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color:new THREE.Color(col).convertSRGBToLinear(), depthTest:false, transparent:true, opacity:0.97 }), hit = new THREE.MeshBasicMaterial({ transparent:true, opacity:0, depthWrite:false, depthTest:false });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(rad*0.42, rad*0.42, len*0.62, 12), m), hd = new THREE.Mesh(new THREE.ConeGeometry(rad*1.25, len*0.42, 16), m), bk = new THREE.Mesh(new THREE.ConeGeometry(rad, len*0.3, 16), m), grab = new THREE.Mesh(new THREE.CylinderGeometry(rad*2, rad*2, len*1.3, 10), hit);
  sh.position.y = len*0.31; hd.position.y = len*0.83; bk.rotation.x = Math.PI; bk.position.y = -len*0.12; grab.position.y = len*0.4; [sh, hd, bk, grab].forEach(o=>{ o.renderOrder = 40; o.userData.hdlPart = true; g.add(o); });
  if(hdlLight()) [[sh, 1.7, 1.02], [hd, 1.3, 1.16], [bk, 1.35, 1.2]].forEach(([o, a, b])=>{ const e = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color:0x3a1c00, depthTest:false, transparent:true })); e.position.copy(o.position); e.rotation.copy(o.rotation); e.scale.set(a, b, a); e.renderOrder = 39; e.userData.hdlPart = true; g.add(e); });   // a double head (push or pull) and a wider invisible grip
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); return g; }
function hdlDraw(id){ if(!APP.edit3d || window.lsdMove && lsdMove.sel) return; const S = hdlSpec(id); if(!S) return; const W = S.W, H = S.H, D = S.D, r = Math.max(4, Math.min(9, Math.max(W, H, D)*0.016));
  const g = new THREE.Group(); g.userData.boxHandles = true; S.root.add(g);
  const put = (hd, p, dir)=>{ const n = hd.n, a = hdlArrow(dir, n===1 ? r*9 : r*6, n===1 ? r : r*0.8, n===1 ? HDL_COL : HDL_COL); a.position.set(p[0], p[1], p[2]).addScaledVector(dir, r*1.2); a.userData.boxHandle = hd; g.add(a); };
  for(let sx=-1; sx<=1; sx++) for(let sy=-1; sy<=1; sy++) for(let sz=-1; sz<=1; sz++){ if(S.flat && sz) continue; const n = Math.abs(sx) + Math.abs(sy) + Math.abs(sz); if(!n || (n===2 && !S.flat)) continue;   // faces and corners (a flat baffle keeps its four corners)
    put({ sx, sy, sz, n }, [sx*W/2, (sy + 1)/2*H, S.cz + sz*D/2], new THREE.Vector3(sx, sy, sz).normalize()); }
  if(S.wing) [-1, 1].forEach(sx=>{ const p = S.wing.pos(sx); put({ sx, sy:0, sz:-1, n:1, ax:['z'], wing:true }, p, new THREE.Vector3(sx*Math.sin(S.wing.a), 0, -Math.cos(S.wing.a))); });
  if(BXD.on && BXD.id===id && BXD.ax && !BXD.h.wing){ const pm = new THREE.MeshBasicMaterial({ color:HDL_COL, transparent:true, opacity:0.16, side:THREE.DoubleSide, depthWrite:false });   // the plane being dragged in
    BXD.ax.forEach(a=>{ const pl = new THREE.Mesh(new THREE.PlaneGeometry(a==='x' ? D + 80 : W + 80, a==='y' ? D + 80 : H + 80), pm); pl.renderOrder = 39;
      if(a==='x'){ pl.rotation.y = Math.PI/2; pl.position.set(BXD.h.sx*W/2, H/2, S.cz); } else if(a==='z'){ pl.position.set(0, H/2, S.cz + BXD.h.sz*D/2); } else { pl.rotation.x = Math.PI/2; pl.position.set(0, BXD.h.sy > 0 ? H : 0, S.cz); } g.add(pl); }); } }
function boxHandleHit(ctx, e){ if(window.lsdMove && lsdMove.sel) return null; const root = hdlRoot(ctx.id); if(!root) return null; const rc = ctx.el.getBoundingClientRect(), v = new THREE.Vector2(((e.clientX - rc.left)/rc.width)*2 - 1, -((e.clientY - rc.top)/rc.height)*2 + 1), ray = new THREE.Raycaster(); ray.setFromCamera(v, ctx.cam);
  const hs = []; root.traverse(o=>{ if(o.userData && o.userData.boxHandle) hs.push(o); }); const h = ray.intersectObjects(hs, true)[0]; if(!h) return null; let o = h.object; while(o && !(o.userData && o.userData.boxHandle)) o = o.parent; return o ? { obj:o, ray } : null; }
// a drag reads the mouse along each arrow's direction on screen, at half speed (Ctrl: a quarter, in 1 mm steps), so a shallow view can no longer make a small move a big one
var BOX_GAIN = 0.5;
function boxScreenAxes(ctx, S, hd, use, m){ const el = ctx.el, rc = el.getBoundingClientRect(), p0 = new THREE.Vector3(hd.sx*S.W/2, (hd.sy + 1)/2*S.H, S.cz + hd.sz*S.D/2), sc = p=>{ const q = p.clone().applyMatrix4(m).project(ctx.cam); return [(q.x + 1)/2*rc.width, (1 - q.y)/2*rc.height]; }, a0 = sc(p0);
  const U = { x:[1, 0, 0], y:[0, 1, 0], z:[0, 0, 1] }, sg = { x:hd.sx || 1, y:hd.sy || 1, z:hd.sz || 1 }; return use.map(a=>{ const p1 = p0.clone().add(new THREE.Vector3(...U[a]).multiplyScalar(100*sg[a])), b = sc(p1); return { a, s:[b[0] - a0[0], b[1] - a0[1]] }; }); }   // px for 100 mm outwards
function boxDragMm(axes, dx, dy){ if(axes.length===1){ const s = axes[0].s, L2 = s[0]*s[0] + s[1]*s[1]; return [L2 > 1 ? (dx*s[0] + dy*s[1])/L2*100 : 0]; }
  const [a, b] = axes.map(q=> q.s), det = a[0]*b[1] - a[1]*b[0]; if(Math.abs(det) < 4) return axes.map(q=> boxDragMm([q], dx, dy)[0]); return [(dx*b[1] - dy*b[0])/det*100, (a[0]*dy - a[1]*dx)/det*100]; }
// ---- the blue move handles and the dimensions
var EDM = { cells:[], tab:null }, HDL_COL = 0xFF8A28;   // v0.533 the colour of every handle; Settings, Colours sets it with --hdl
function edmOn(id){ return APP.edit3d && ['sealed','ported','ob'].includes(id) && APP.showDrv!==false; }
function edmDims(id){ return APP.showDims!==false && (id==='sealed' || id==='ported'); }   // v0.418 on whether or not Edit is on
function edmMat(col){ return new THREE.MeshBasicMaterial({ color:col, depthTest:false, transparent:true }); }
function edmLine(g, pts, col){ const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color:col || 0xdfe3ea, depthTest:false, transparent:true })); l.renderOrder = 59; l.userData.edmDim = true; l.visible = !EDM.narrow; g.add(l); return l; }
function edmDim(g, a, b, off, txt, key, kind){ const A = a.clone().add(off), B = b.clone().add(off); edmLine(g, [a, A], 0x8b93a1); edmLine(g, [b, B], 0x8b93a1); edmLine(g, [A, B]);
  const dir = B.clone().sub(A).normalize(), pp = new THREE.Vector3(-dir.y, dir.x, 0).multiplyScalar(3.5); [[A, 1], [B, -1]].forEach(([p, s])=>{ const q = p.clone().addScaledVector(dir, s*6); edmLine(g, [q.clone().add(pp), p, q.clone().sub(pp)]); });
  EDM.cells.push({ p:A.clone().add(B).multiplyScalar(0.5), txt, key, kind:kind || 'pos' }); }
function edmFront(t){ const b = t.d.box, L = mntBoxLayout(t.id, t.d, t.s), s = t.s, roles = {}; POS_ROLES.forEach(([r, nm])=> roles[nm] = r);
  return (L.front || []).filter(o=> o.kind==='drv' || (o.kind==='port' && !(window.lsdD2 && lsdD2.portOff && lsdD2.portOff(t)))).map(o=> Object.assign({}, o, { role:roles[o.who] || (o.kind==='port' ? 'p' : ''), rad:(o.kind==='port' ? o.pd : Math.max(o.cut || 0, o.od || 0))/2 })).filter(o=> o.kind==='port' || !s[o.role + 'Face'] || s[o.role + 'Face']==='front').sort((p, q)=> p.y - q.y); }
// v0.533 a slot has no tube to take hold of, so its mouth gets an unseen face that can be pressed
function edmSlotFace(t){ if(t.id!=='ported' || !edmOn('ported') || !t.d || !t.d.slot) return; const L = mntBoxLayout('ported', t.d, t.s), rot = { front:[0, 0, L.hd], back:[0, Math.PI, L.hd], left:[0, -Math.PI/2, L.hw], right:[0, Math.PI/2, L.hw] };
  L.all.filter(o=> o.kind==='slot' && rot[o.face || 'front']).forEach(o=>{ const q = rot[o.face || 'front'], G = new THREE.Group(); G.rotation.y = q[1]; t.group.add(G); const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), new THREE.MeshBasicMaterial({ transparent:true, opacity:0, depthWrite:false })); m.position.set(o.x, o.y, q[2] + 0.5); m.userData.drvDrag = { role:'p', x:o.x, y:o.y, who:o.who }; G.add(m); }); }
// v0.533 what stands on the model: width, height and depth; the sizes of the part that is pressed, and only those; or, with Show all sizes, everything
function edmDraw(t){ EDM.cells = []; EDM.tab = t.id; edmSlotFace(t); edmSizes(t); }
function edmRedo(t){ if(!t || !t.group || !t.d) return; t.group.children.filter(o=> o.userData && o.userData.edm).forEach(o=>{ t.group.remove(o); o.traverse(c=>{ if(c.geometry) c.geometry.dispose(); if(c.material) c.material.dispose(); }); }); EDM.cells = []; EDM.tab = t.id; try{ edmSizes(t); }catch(e){ lsdLog('size labels', e); } edmCellsBuild(t); }
function edmSizes(t){ const pick = edmOn(t.id) && window.lsdMove ? lsdMove.sel : ''; if(!pick && !edmDims(t.id)) return; t.group.updateMatrixWorld(true); const g = new THREE.Group(); g.userData.edm = true; t.group.add(g); if(pick){ edmOwn(t, g, pick); return; }
  if(!t.d || !t.d.box) return; const b = t.d.box, cu = window.lsdD2 && lsdD2.custom ? lsdD2.custom(t) : null, W = cu ? cu.W : b.W, H = cu ? cu.Hd : b.H, D = b.D, zf = D/2 + 3, all = !!APP.allDims, F = all ? edmFront(t) : [], V = (x, y, z)=> new THREE.Vector3(x, y, z === undefined ? zf : z);
  const xs = [...new Set(F.filter(o=> o.kind==='drv').map(o=> Math.round(o.x)))], low = -40 - xs.length*30, dz = cu ? cu.Dd : D;   // width and depth underneath, never on top
  edmDim(g, V(-W/2, 0), V(W/2, 0), V(0, low, 0), Math.round(W), 'W', 'box'); edmDim(g, V(W/2, 0, D/2), V(W/2, 0, D/2 - dz), V(0, low, 0), Math.round(dz), 'D', 'box');
  edmDim(g, V(-W/2, 0), V(-W/2, H), V(-40 - F.length*34, 0, 0), Math.round(H), 'H', 'box'); if(!all) return;
  F.forEach((o, i)=>{ const xo = 40 + i*34; edmDim(g, V(-W/2, 0), V(-W/2, o.y), V(-xo, 0, 0), Math.round(o.y), o.role + 'Y', 'pos'); edmLine(g, [V(o.x, o.y), V(-W/2 - xo, o.y)], 0x6b7280);
    const lab = V(W/2 + 110, o.y); edmLine(g, [V(o.x + o.rad*0.7, o.y + o.rad*0.7), lab], 0x5fb0b6); EDM.cells.push({ p:lab, txt:(o.kind==='port' ? 'port Ø' : 'cut Ø') + Math.round(o.kind==='port' ? o.pd : o.cut), key:o.role + 'D', kind:o.kind==='port' && t.id==='ported' ? 'port' : 'size' }); });
  xs.forEach((x, i)=>{ const o = F.find(q=> q.kind==='drv' && Math.round(q.x)===x); edmDim(g, V(-W/2, 0), V(x, 0), V(0, -38 - i*30, 0), Math.round(W/2 + x), 'X' + x, 'pos'); edmLine(g, [V(x, o.y), V(x, -38 - i*30)], 0x6b7280); });
  for(let i = 1; i < F.length; i++){ const a = F[i - 1], c = F[i], gap = c.y - c.rad - (a.y + a.rad); if(gap <= 2) continue; EDM.cells.push({ p:V(W/2 + 110, (a.y + a.rad + c.y - c.rad)/2), txt:'gap ' + Math.round(gap), key:'gap' + i, kind:'ok' }); }
  if(F.length){ const top = F[F.length - 1], gt = H - (top.y + top.rad), th = +t.s.t || 18; EDM.cells.push({ p:V(W/2 + 110, H - gt/2), txt:'edge ' + Math.round(gt), key:'edge', kind:gt < th ? 'bad' : 'ok' }); } }
// the sizes of one part, on whichever panel it is: from the left edge, up from the bottom, its own size, the room to its nearest neighbour, its name
function edmOwn(t, g, r){ const C = drvDragCtx(), q = C && C.t===t && lsdMove.list(C).find(o=> o.role===r); if(!q || !q.g) return; const P = lsdApart.parts(t.id), G = P.G[r], F = lsdMove.face(t.id, q), sub = new THREE.Group(), n0 = EDM.cells.length, V = (x, y)=> new THREE.Vector3(x, y, 0), L = G.items.filter(o=> o.face===G.face), w = F.w/2, x = G.x, y = G.y, s = t.s;
  t.group.matrixWorld.clone().invert().multiply(q.frame.matrixWorld).decompose(sub.position, sub.quaternion, sub.scale); const c0 = q.bb.getCenter(new THREE.Vector3()); sub.position.add(new THREE.Vector3(G.slot ? 0 : c0.x - x, G.slot ? 0 : c0.y - y, q.bb.max.z + 2).applyQuaternion(sub.quaternion)); g.add(sub); const cell = (p, txt, key, kind)=> EDM.cells.push({ p, txt, key, kind }), ext = Math.max(...L.map(o=> o.rect ? o.w/2 : Math.abs(o.x - x) + o.R)), hi = Math.max(...L.map(o=> (o.rect ? o.h/2 : o.R) + o.y - y));
  if(G.face!=='bottom'){ edmDim(sub, V(w, F.y0), V(w, y), V(40, 0), Math.round(y - F.y0), 'ownY', 'pos'); edmLine(sub, [V(x + (G.slot ? 0 : ext), y), V(w + 40, y)], 0x6b7280); }
  if(!G.slot){ const lo = G.face==='bottom' ? -t.d.box.D/2 : F.y0; edmDim(sub, V(-w, lo), V(x, lo), V(0, -38), Math.round(w + x), 'ownX', 'pos'); edmLine(sub, [V(x, y), V(x, lo - 38)], 0x6b7280); }
  const at = (i, txt, key, kind)=> cell(V(-w - 70, y + 30 - i*36), txt, key, kind); edmLine(sub, [V(x - ext*0.7, y), V(-w - 70, y)], HDL_COL); cell(V(-w - 70, y + 66), lsdApart.short(lsdApart.name(t.id, r)) || 'Driver', 'name', 'name');
  if(r==='p'){ if(G.slot){ at(0, 'high ' + gFix(+s.sH, 0), 'sH', 'port'); at(1, 'wide ' + Math.round(t.d.slotW), 'sW', 'port'); } else at(0, 'Ø' + gFix(s.Dp*10, 0), 'pD', 'port'); if(t.d.Lp > 0) at(G.slot ? 2 : 1, 'deep ' + Math.round(t.d.Lp*10), 'pL', 'port'); }
  else { const o = L[0]; at(0, 'Ø' + Math.round(o.R*2), 'ownD', 'size'); }
  let nb = null; Object.values(P.G).filter(o=> o.role!==r).flatMap(o=> o.items).concat(P.fixed).forEach(b=> L.forEach(a=>{ const v = lsdApart.gap(a, b); if(v < 1e5 && (!nb || v < nb.v)) nb = { v, a, b }; })); if(nb && nb.v < 200 && nb.v > -1e4){ const { a, b, v } = nb, l = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = [(b.x - a.x)/l, (b.y - a.y)/l], p0 = a.rect || b.rect ? [x, y + (b.y > y ? hi : -hi)] : [a.x + u[0]*a.R, a.y + u[1]*a.R], p1 = a.rect || b.rect ? [x, p0[1] + (b.y > y ? v : -v)] : [a.x + u[0]*(a.R + v), a.y + u[1]*(a.R + v)]; edmLine(sub, [V(p0[0], p0[1]), V(p1[0], p1[1])], v < -0.6 ? 0xff4b3a : 0x6fbb87); cell(V((p0[0] + p1[0])/2 + ext + 20, (p0[1] + p1[1])/2), 'gap ' + Math.max(0, Math.round(v)), 'gap', v < -0.6 ? 'bad' : 'ok'); }
  sub.updateMatrix(); EDM.cells.slice(n0).forEach(c=>{ c.p.applyMatrix4(sub.matrix); }); }
// the depth of a port is what the tuning gives it, so a typed depth sets the tuning: the same air mass, at the new length
function edmPortDeep(t, mm){ const s = t.s, L0 = t.d.Lp, L1 = mm/10; if(!(L0 > 0) || !(L1 > 0)) return false; const Dq = t.d.Dq, K = 23406*Math.pow(GC/343, 2)*Dq*Dq*lsdPortN(s, t.d.box)/s.Vb; let e = K/(s.Fb*s.Fb) - L0, fb = s.Fb; for(let i=0;i<6;i++){ fb = Math.max(10, Math.min(120, Math.sqrt(K/Math.max(0.1, L1 + e)))); const d = t.compute(Object.assign({}, s, { Fb:fb })); if(!d || !(d.Lp > 0) || Math.abs(d.Lp - L1) < 0.005) break; e = K/(fb*fb) - d.Lp; } s.Fb = +fb.toFixed(2); return true; }
function edmLayer(t){ const vp = $(t.id + '-viewport'); if(!vp) return null; let L = vp.querySelector(':scope > .edm-layer'); if(!L){ L = document.createElement('div'); L.className = 'edm-layer'; vp.appendChild(L); } return L; }
function edmCellsBuild(t){ document.querySelectorAll('.edm-layer').forEach(L=>{ if(L.contains(document.activeElement)) return; L.innerHTML = ''; if(L._ln) L._ln.innerHTML = L._ln._o = ''; }); const L = edmLayer(t); if(!L || L.contains(document.activeElement)) return;
  if(L._ln){ L._ln.innerHTML = ''; L._ln._o = ''; } EDM.cells.forEach(c=>{ const el = document.createElement('input'), ro = !APP.edit3d || !['box','pos','port'].includes(c.kind); el.className = 'edm-cell k-' + c.kind; el.value = c.txt; el.dataset.key = c.key; el.readOnly = ro; el.inputMode = 'decimal'; el.style.width = Math.max(44, String(c.txt).length*7.6 + 14) + 'px';
    el.title = c.kind==='name' ? lsdApart.name(t.id, lsdMove.sel) : c.key==='pL' && !ro ? 'Type a depth in mm: the tuning follows it' : ro ? 'Worked out from the layout' : 'Type a size in mm and press Enter (Esc to cancel)'; el._c = c; L.appendChild(el); }); edmPlace(t); }
// v0.526 what the size labels keep clear of: the readouts and buttons over the view, as [x, y, w, h] in the view. Looked up five times a second at most
function edmHud(vp){ if(tRunning && !(window.lsdHud && lsdHud.inTest)) return []; const now = performance.now(), c = EDM.hud; if(c && c.vp===vp && now - c.t < 200 && now >= c.t) return c.L; const v = vp.getBoundingClientRect(), z = v.width/(vp.offsetWidth || 1) || 1, m = vp.closest('.mainpane');
  const L = !m || !v.width ? [] : [...m.querySelectorAll('.g-hud > .stat, #hs-cell, .ts-views:not(.open), .ts-vb, .ts-g')].filter(e=> e.offsetParent && e.offsetWidth).map(e=>{ const r = e.getBoundingClientRect(); return [((r.left + r.right)/2 - v.left)/z, ((r.top + r.bottom)/2 - v.top)/z, r.width/z, r.height/z]; }).filter(q=> q[0] + q[2]/2 > 0 && q[0] - q[2]/2 < v.width/z && q[1] + q[3]/2 > 0 && q[1] - q[3]/2 < v.height/z); EDM.hud = { vp, t:now, L }; return L; }
function edmPlace(t){ const L = t && edmLayer(t); if(!L || !L.children.length) return; const vp = L.parentElement, w = vp.clientWidth, h = vp.clientHeight; t.group.updateMatrixWorld(true);
  const all = [...L.children].filter(el=> el._c).map(el=>{ const p = el._c.p.clone().applyMatrix4(t.group.matrixWorld).project(gCam); return { el, k:el._c.kind, x:(p.x + 1)/2*w, y:(1 - p.y)/2*h, on:p.z < 1, w:el._w || (el._w = el.offsetWidth), h:el._h || (el._h = el.offsetHeight || 22) }; });
  edmSpread(all, w, h, (window.lsdMove && !tRunning ? lsdMove.place() || [] : []).concat(edmHud(vp))); let ln = L._ln; if(!ln || ln.parentNode!==L.parentNode){ ln = L._ln = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ln.setAttribute('class', 'edm-lead'); L.parentNode.insertBefore(ln, L); }
  let o = ''; all.forEach(a=>{ const tr = `translate(${Math.round(a.x + a.dx - a.w/2)}px,${Math.round(a.y + a.dy - a.h/2)}px)`, vis = a.on ? 'visible' : 'hidden'; if(a.el._tr!==tr) a.el.style.transform = a.el._tr = tr; if(a.el._vis!==vis) a.el.style.visibility = a.el._vis = vis; if(a.on && Math.hypot(a.dx, a.dy) > 16) o += `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${(a.x + a.dx).toFixed(1)} ${(a.y + a.dy).toFixed(1)}`; });
  // v0.529 one path that changes its shape, and labels that slide: nothing is added, taken away or laid out again while the model turns
  if(!ln.firstChild) ln.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); if(ln._o!==o){ ln._o = o; ln.firstChild.setAttribute('d', o); } }
// v0.433 tags step aside instead of overlapping: box sizes first, then positions, then the rest; each tag tries the place it had last time, then the nearest free one
function edmSpread(all, w, h, busy){ const rank = { name:0, box:0, pos:1, port:2, bad:2, size:3, info:3, ok:4 }, put = (busy || []).map(q=> ({ x:q[0], y:q[1], dx:0, dy:0, w:q[2] || 40, h:q[3] || 40 })), g = 3; all.sort((a, b)=> (rank[a.k]===undefined ? 3 : rank[a.k]) - (rank[b.k]===undefined ? 3 : rank[b.k])).forEach(a=>{ a.dx = a.dy = 0; if(!a.on) return; const H = a.h + g, W = a.w/2 + g, tries = [[0, 0]]; if(a.el && a.el._off) tries.push(a.el._off); for(let r=1;r<=(busy && busy.some(q=> q[2]) ? 12 : 6);r++) tries.push([0, -r*H], [0, r*H], [-r*W, 0], [r*W, 0], [-r*W, -r*H/2], [r*W, -r*H/2], [-r*W, r*H/2], [r*W, r*H/2]);
    const hit = ([dx, dy])=> put.some(b=> Math.abs(a.x + dx - b.x - b.dx) < (a.w + b.w)/2 + 1 && Math.abs(a.y + dy - b.y - b.dy) < (a.h + b.h)/2 + 1), out = ([dx, dy])=> a.x + dx < a.w/2 || a.x + dx > w - a.w/2 || a.y + dy < a.h/2 || a.y + dy > h - a.h/2;
    const f = tries.find(q=> !hit(q) && (!out(q) || (!q[0] && !q[1]))) || tries.find(q=> !hit(q)); if(f){ a.dx = f[0]; a.dy = f[1]; } if(a.el) a.el._off = f && (f[0] || f[1]) ? f : null; put.push(a); }); return all; }
function edmApply(t, key, v){ if(!(v > 0) && !/^X/.test(key)) return false; const id = t.id, b = t.d.box, S = hdlSpec(id), r = window.lsdMove && lsdMove.sel;
  if(key==='ownX' || key==='ownY'){ const C = drvDragCtx(), q = C && lsdMove.list(C).find(o=> o.role===r); if(!q) return false; const F = lsdMove.face(id, q), w = key==='ownX' ? [v - F.w/2, q.y] : [q.x, F.y0 + v]; posDragTo(id, r, w[0], w[1]); posDragDone(id); lsdMove.look(id, r, w, key==='ownX' ? (w[0] > q.x ? 'r' : 'l') : w[1] > q.y ? 'u' : 'd'); return true; }
  if(key==='sH' || key==='sW' || key==='pL'){ if(id!=='ported') return false; if(key==='pL'){ if(!edmPortDeep(t, v)) return false; } else if(key==='sH') t.s.sH = Math.max(10, Math.min(200, v)); else { t.s.sW = Math.max(20, v); lsdSlotFull(t.s); } gRefresh(t); t.lastFix = null; gChanged(t); gDraw(t); return true; }
  if(key==='W' || key==='H' || key==='D'){ if(!S) return false; const sz = { W:S.W, H:S.H, D:S.D }; sz[key] = Math.max(S.min[{ W:0, H:1, D:2 }[key]], v); S.set(sz.W, sz.H, sz.D, [{ W:'x', H:'y', D:'z' }[key]]); hdlRedraw(id, true); return true; }
  if(key==='pD'){ if(id!=='ported') return false; t.s.Dp = Math.max(2, Math.min(40, v/10)); { const n0 = lsdApart.over(id).length, d = t.compute(t.s); if(!n0 && d && lsdApart.over(id, t.s, d).length) lsdApart.separate2(id, t.s, d); } gRefresh(t); t.lastFix = null; gChanged(t); gDraw(t); return true; }
  if(/^[wbmut]Y$/.test(key)){ const r = key[0], o = edmFront(t).find(q=> q.role===r); if(!o) return false; posDragTo(id, r, Math.round(o.x), Math.round(v)); posDragDone(id); return true; }
  if(/^X/.test(key)){ const x0 = +key.slice(1), nx = Math.round(v - b.W/2); edmFront(t).filter(q=> q.kind==='drv' && Math.round(q.x)===x0).forEach(q=> posDragTo(id, q.role, nx, Math.round(q.y))); posDragDone(id); return true; }
  return false; }
document.addEventListener('keydown', e=>{ const el = e.target; if(!el || !el.classList || !el.classList.contains('edm-cell')) return; e.stopPropagation(); if(e.key==='Escape'){ el.value = el._c.txt; el.blur(); }
  else if(e.key==='Enter'){ const t = GT[EDM.tab], v = parseFloat(String(el.value).replace(/[^0-9.\-]/g, '')); el.blur(); if(t && !el.readOnly && isFinite(v)) edmApply(t, el.dataset.key, v); else el.value = el._c.txt; } }, true);
document.addEventListener('pointerdown', e=>{ if(e.target && e.target.classList && e.target.classList.contains('edm-cell')) e.stopPropagation(); }, true);
document.addEventListener('focusout', e=>{ const el = e.target; if(el && el.classList && el.classList.contains('edm-cell') && el._c) setTimeout(()=>{ if(document.activeElement!==el) el.value = el._c.txt; }, 0); });

function boxHandles(t){ if(t) hdlDraw(t.id); }
function hdlCtx(){ const id = window.appTab; if(id==='tl') return typeof renderer!=='undefined' && renderer && typeof camera!=='undefined' && camera ? { id, cam:camera, ctl:controls, el:renderer.domElement } : null;
  const t = GT[id]; if(!t || !t.group || typeof gRen==='undefined' || !gRen) return null; return { id, t, cam:gCam, ctl:gCtl, el:gRen.domElement }; }
function hdlRoot(id){ return id==='tl' ? (typeof group!=='undefined' ? group : null) : GT[id] && GT[id].group; }
// the new outside size → inner size, proportions and net volume (rectangular box)
function boxResize(t, W, H, D){ if(t.s.shape==='own' && window.lsdReshape){ lsdReshape.write(t, { W, H, D, O:{}, shape:'own', body:t.s.body }); return; } const s = t.s, th = +s.t || 18, w = Math.max(60, W - 2*th), h = Math.max(60, H - 2*th - boxHeadH(t)), d = Math.max(60, D - 2*th);   // v3.83 the woofer's chamber; the others' sit on top
  s.prop = 'custom'; s.rH = +(h/w).toFixed(4); s.rD = +(d/w).toFixed(4); s.Vb = Math.min(400, Math.max(2, +(w*h*d/1e6).toFixed(3))); if(t.id==='sealed') s.vbMode = 'vb'; }
// a shaped box: guess the inside size, build the box, and scale each inside size by (outside wanted ÷ outside built) until they agree
function boxResizeShaped(t, W, H, D){ if(t.s.shape==='own' && window.lsdReshape){ boxResize(t, W, H, D); return; } const s = t.s, th = +s.t || 18; let w = Math.max(60, W - 2*th), h = Math.max(60, H - 2*th - boxHeadH(t)), d = Math.max(60, D - 2*th);   // v3.83 the woofer's chamber; the others' sit on top
  if(s.shape==='hex' && t.d && t.d.box) return shpHexSize(t, W, H, D);   // a hexagon's width and depth go together
  const k = s.shape==='slope' ? (s.slope || 60)/100 : s.shape==='splay' ? (s.splay || 70)/100 : 1, af = s.shape==='slope' || s.shape==='splay' ? (1 + Math.min(0.98, Math.max(0.2, k)))/2 : shpAf(s);
  for(let i=0;i<8;i++){ const o = Object.assign({}, s, { prop:'custom', rH:+(h/w).toFixed(4), rD:+(d/w).toFixed(4), Vb:Math.min(400, Math.max(2, +(w*h*d*af/1e6).toFixed(3))) }); if(t.id==='sealed') o.vbMode = 'vb';
    const b = (t.compute(o) || {}).box; if(!b) break; Object.assign(s, { prop:o.prop, rH:o.rH, rD:o.rD, Vb:o.Vb }); if(t.id==='sealed') s.vbMode = 'vb';
    const fx = W/b.W, fy = H/b.H, fz = D/b.D; if(Math.abs(fx - 1) < 0.001 && Math.abs(fy - 1) < 0.001 && Math.abs(fz - 1) < 0.001) break; w *= fx; h = b.hW ? Math.max(60, h + H - b.H) : h*fy; d *= fz; } }
// the TL: a pull locks that dimension at the new size; only two can be locked, so a third pull unlocks the one pulled longest ago
function tlResize(W, H, D, ax){ const map = { x:['w', W], y:['h', H], z:['d', D] }, U = k=> k.toUpperCase(), now = (ax || []).map(a=> map[a][0]);
  (ax || []).forEach(a=>{ const [k, v] = map[a]; state['lock' + U(k)] = true; state['locked' + U(k) + 'ext'] = v; TL_LOCK_ORDER = TL_LOCK_ORDER.filter(x=> x!==k).concat(k); });
  const on = ['w','d','h'].filter(k=> state['lock' + U(k)]); if(on.length > 2){ const drop = ['w','d','h'].filter(k=> !TL_LOCK_ORDER.includes(k)).concat(TL_LOCK_ORDER).find(k=> on.includes(k) && !now.includes(k)); if(drop) state['lock' + U(drop)] = false; }
  try{ dimLocks.w = !!state.lockW; dimLocks.d = !!state.lockD; dimLocks.h = !!state.lockH; setDimInputsEnabled(); ['w','d','h'].forEach(k=>{ if(dimLocks[k]) $('val-' + k).value = Math.round(state['locked' + U(k) + 'ext']); }); }catch(e){} }
function boxDragStart(ctx, hit){ const S = hdlSpec(ctx.id); if(!S) return false; const hd = hit.obj.userData.boxHandle, root = S.root; root.updateMatrixWorld(true);
  const m = root.matrixWorld.clone(), inv = m.clone().invert(), cam = ctx.cam.getWorldDirection(new THREE.Vector3()).transformDirection(inv), ax = hd.ax ? hd.ax.slice() : [];
  if(!hd.ax){ if(hd.sx) ax.push('x'); if(hd.sy) ax.push('y'); if(hd.sz) ax.push('z'); }
  const U = { x:new THREE.Vector3(1, 0, 0), y:new THREE.Vector3(0, 1, 0), z:new THREE.Vector3(0, 0, 1) }; let use = ax.slice(), n;
  if(use.length===3){ const drop = use.reduce((a, k)=> Math.abs(cam.dot(U[k])) > Math.abs(cam.dot(U[a])) ? k : a, use[0]); use = use.filter(k=> k!==drop); }
  if(use.length===2) n = U[['x','y','z'].find(k=> !use.includes(k))].clone(); else { const a = U[use[0]]; n = cam.clone().sub(a.clone().multiplyScalar(cam.dot(a))); if(n.lengthSq() < 1e-6) n = U[use[0]==='y' ? 'z' : 'y'].clone(); n.normalize(); }
  Object.assign(BXD, { on:true, id:ctx.id, ctx, S, t:ctx.t, h:hd, ax:use, m, inv, n, p0:hit.obj.position.clone(), W0:S.W, H0:S.H, D0:S.D, next:null, moved:false, scr:hd.wing ? null : boxScreenAxes(ctx, S, hd, use, m), mx0:null }); ctx.ctl.enabled = false; ctx.el.style.cursor = 'grabbing'; return true; }
function boxDragMove(e){ const ctx = BXD.ctx, el = ctx.el, rc = el.getBoundingClientRect(), v = new THREE.Vector2(((e.clientX - rc.left)/rc.width)*2 - 1, -((e.clientY - rc.top)/rc.height)*2 + 1), ray = new THREE.Raycaster(); ray.setFromCamera(v, ctx.cam);
  const nW = BXD.n.clone().transformDirection(BXD.m), pW = BXD.p0.clone().applyMatrix4(BXD.m), pl = new THREE.Plane().setFromNormalAndCoplanarPoint(nW, pW), hit = new THREE.Vector3(); if(!ray.ray.intersectPlane(pl, hit)) return;
  const lp = hit.applyMatrix4(BXD.inv), sn = v=> Math.round(v/BOX_SNAP)*BOX_SNAP, h = BXD.h, S = BXD.S, mn = S.min; let W = BXD.W0, H = BXD.H0, D = BXD.D0;
  if(h.wing){ BXD.next = { wing:sn(Math.max(0, -lp.z/Math.max(0.2, Math.cos(S.wing.a))/S.wing.f)) }; return; }
  if(BXD.scr && BXD.mx0!=null){ const g = e.ctrlKey ? BOX_GAIN/2 : BOX_GAIN, sp = e.ctrlKey ? (v=> Math.round(v)) : sn, mm = boxDragMm(BXD.scr, e.clientX - BXD.mx0, e.clientY - BXD.my0).map(v=> v*g);   // v0.392 half speed along the arrow on screen (Ctrl: quarter speed, 1 mm steps)
    BXD.scr.forEach((q, i)=>{ const d = mm[i]; if(q.a==='x') W = sp(Math.max(mn[0], BXD.W0 + 2*d)); if(q.a==='z') D = sp(Math.max(mn[2], BXD.D0 + 2*d)); if(q.a==='y') H = sp(Math.max(mn[1], BXD.H0 + d)); }); BXD.next = { W, H, D, ax:BXD.ax.slice() }; return; }
  if(BXD.ax.includes('x')) W = sn(Math.max(mn[0], 2*Math.abs(lp.x))); if(BXD.ax.includes('z')) D = sn(Math.max(mn[2], 2*Math.abs(lp.z - S.cz))); if(BXD.ax.includes('y')) H = sn(Math.max(mn[1], h.sy > 0 ? lp.y : BXD.H0 - lp.y));
  BXD.next = { W, H, D, ax:BXD.ax.slice() }; }
function hdlRedraw(id, done){ if(id==='tl'){ refresh(); return; } const t = GT[id]; if(!t) return; gRefresh(t); if(done){ t.lastFix = null; gChanged(t); } gDraw(t); }
function boxDragApply(){ const nx = BXD.next; if(!nx) return; const S = BXD.S; if(nx.wing!=null) S.setWing(nx.wing); else S.set(nx.W, nx.H, nx.D, nx.ax); hdlRedraw(BXD.id, false); BXD.moved = true; }
window.addEventListener('pointerdown', e=>{ if(!APP.edit3d || e.button!==0 || BXD.on) return; const ctx = hdlCtx(); if(!ctx || e.target!==ctx.el) return;
  try{ const dc = drvDragCtx(), dh = dc && drvHit(dc, e); let o = dh && dh.object; while(o && !(o.userData && o.userData.drvGizmo)) o = o.parent; if(o) return; }catch(er){}   // v0.392 a driver's blue handle wins
  const hit = boxHandleHit(ctx, e); if(!hit || !boxDragStart(ctx, hit)) return; BXD.mx0 = e.clientX; BXD.my0 = e.clientY; BXD.pid = e.pointerId; try{ ctx.el.setPointerCapture(e.pointerId); }catch(er){} e.preventDefault(); e.stopPropagation(); }, true);
window.addEventListener('pointermove', e=>{ if(!BXD.on){ if(!APP.edit3d || e.buttons) return; const ctx = hdlCtx(); if(!ctx || e.target!==ctx.el) return; if(BXD.hov) return;
    BXD.hov = requestAnimationFrame(()=>{ BXD.hov = 0; try{ if(boxHandleHit(ctx, e)){ ctx.el.style.cursor = 'move'; BXD.over = true; } else if(BXD.over){ ctx.el.style.cursor = ''; BXD.over = false; } }catch(er){} }); if(BXD.over) e.stopPropagation(); return; }
  if(e.pointerId!==BXD.pid) return; boxDragMove(e); if(!BXD.raf) BXD.raf = requestAnimationFrame(()=>{ BXD.raf = 0; if(BXD.on) boxDragApply(); }); e.preventDefault(); e.stopPropagation(); }, true);
['pointerup','pointercancel'].forEach(n=> window.addEventListener(n, e=>{ if(!BXD.on || e.pointerId!==BXD.pid) return; const ctx = BXD.ctx; if(BXD.next && !BXD.moved) boxDragApply(); BXD.on = false; BXD.ax = null; ctx.ctl.enabled = true; ctx.el.style.cursor = '';
  hdlRedraw(BXD.id, BXD.moved); e.stopPropagation(); }, true));
// show or hide the handles when Edit changes
function boxHandlesSync(){ const id = window.appTab; if(id==='tl'){ try{ if(typeof group!=='undefined' && group && typeof scene!=='undefined' && scene) rebuildModel(computeDesign(state)); }catch(e){} return; }
  const t = GT[id]; if(t && t.group && ['sealed','ported','ob'].includes(id) && t.d) try{ gDraw(t); }catch(e){} }

// ---- v3.66 the readouts on the 3D view: a column down its left side with only Model accuracy, F3, Sensitivity and the outside size
// (the other figures stay in the Checks and the graph). Phones and small tablets keep the one scrolling strip along the top.
var HUD_TABS = ['sealed','ported','tl','print','ob','esl','planar','meh','th','fh','bp'];
function hudKeep(st){ if(st.classList.contains('acc')) return true; const k = st.querySelector('.k'); return !!k && /^(F3|Sensitivity|External)/i.test(k.textContent.trim()); }
function hudFilter(hud, id){ if(!hud) return; const on = HUD_TABS.includes(id); hud.classList.toggle('hud-col', on); hud.querySelectorAll(':scope > .stat').forEach(st=> st.classList.toggle('hud-hide', on && !hudKeep(st))); }
try{ hudFilter($('hud'), 'tl'); hudFilter($('meh-hud'), 'meh'); }catch(e){}
// ---- v3.68 side and back mounting on shaped boxes (sloped top, splayed sides, rounded edges) ----
// A panel is described in the box's own terms: "across" as seen from outside it (right positive) and "up" (the box's height). shpFace gives
// the usable area (poly), where a point lands on the panel as it is cut (pan: from its left and bottom edges), the wall coordinates the 3D model
// uses (loc) and the outward normal (nO). The sloped box's sides are its end panels, cut to the side profile, so their area is that profile.
var SHP_KIND = { front:'front', back:'back', left:'sideL', right:'sideR' };
function shpFace(b, t, F){ if(ownBox(b)) return lsdBody.face(b, F); const pr = boxProfile(b), P = pr.pts, Q = polyOffset(P, t), n = P.length, l0 = pr.axis==='x' ? -pr.len/2 : 0;
  if(pr.axis==='z'){ if(F!=='front' && F!=='back') return null; const sg = F==='back' ? -1 : 1, a0 = Math.min(...Q.map(q=> sg*q[0])), v0 = Math.min(...Q.map(q=> q[1])), zo = sg*(pr.len/2 + t); return { F, cap:true, sg, name:F==='back' ? 'back' : 'front baffle', poly:P.map(q=> [sg*q[0], q[1] + t]), pan:(a, y)=> [a - a0, y - t - v0], nO:[0, 0, sg], at:o=> [sg*o.x, o.y, zo], hole:o=> [sg*o.x, o.y - t] }; }
  if(pr.axis==='x' && (F==='left' || F==='right')){ const sg = F==='left' ? 1 : -1, qa = Q.map(q=> sg*q[0]), qv = Q.map(q=> q[1]), a0 = Math.min(...qa), v0 = Math.min(...qv), xo = sg > 0 ? l0 - t : l0 + pr.len + t;
    return { F, cap:true, sg, name:F + ' side', poly:P.map(q=> [sg*q[0], q[1] + t]), pan:(a, y)=> [a - a0, y - t - v0], nO:[-sg, 0, 0], at:o=> [xo, o.y, sg*o.x], hole:o=> [sg*o.x, o.y - t] }; }
  const i = pr.kind.indexOf(SHP_KIND[F]); if(i < 0) return null; const i2 = (i+1)%n, P0 = P[i], P1 = P[i2], Q0 = Q[i], Q1 = Q[i2];
  const ex = Q1[0] - Q0[0], ey = Q1[1] - Q0[1], Lo = Math.hypot(ex, ey) || 1, e = [ex/Lo, ey/Lo], mq = [(Q0[0] + Q1[0])/2, (Q0[1] + Q1[1])/2], mp = [(P0[0] + P1[0])/2, (P0[1] + P1[1])/2];
  let nI = [-e[1], e[0]]; if((mp[0] - mq[0])*nI[0] + (mp[1] - mq[1])*nI[1] < 0) nI = [e[1], -e[0]];
  const nm = F==='front' ? 'front baffle' : F==='back' ? 'back' : F + ' side', Lin = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]);
  if(pr.axis==='y'){ const r = [-nI[1], nI[0]], re = r[0]*e[0] + r[1]*e[1], X = a=> (mp[0] + r[0]*a - Q0[0])*e[0] + (mp[1] + r[1]*a - Q0[1])*e[1];
    return { F, name:nm, poly:[[-Lin/2, t], [Lin/2, t], [Lin/2, b.H - t], [-Lin/2, b.H - t]], pan:(a, y)=> [re > 0 ? X(a) : Lo - X(a), y - t], loc:o=> [X(o.x), o.y - t - l0], nO:[-nI[0], 0, -nI[1]] }; }
  const sgA = F==='back' ? -1 : 1, X = y=> ((y - t) - Q0[1])/(Math.abs(e[1]) > 1e-6 ? e[1] : 1), up = e[1] > 0;
  return { F, name:nm, poly:[[-b.w/2, t], [b.w/2, t], [b.w/2, t + b.h], [-b.w/2, t + b.h]], pan:(a, y)=> [a + b.w/2, up ? X(y) : Lo - X(y)], loc:o=> [X(o.y), sgA*o.x - l0], nO:[0, -nI[1], -nI[0]] }; }
// where a level line at height y crosses a polygon: [left, right], or null
function polySpan(P, y){ const xs = []; for(let i=0;i<P.length;i++){ const a = P[i], c = P[(i+1)%P.length]; if((a[1] - y)*(c[1] - y) <= 0 && a[1]!==c[1]) xs.push(a[0] + (c[0] - a[0])*(y - a[1])/(c[1] - a[1])); } return xs.length >= 2 ? [Math.min(...xs), Math.max(...xs)] : null; }
// a circle of radius R at (x, y) lies inside the polygon
function polyFit(P, x, y, R){ if(!polyIn(P, x, y)) return false; for(let i=0;i<P.length;i++){ const a = P[i], c = P[(i+1)%P.length], ex = c[0] - a[0], ey = c[1] - a[1], L2 = ex*ex + ey*ey || 1, u = Math.max(0, Math.min(1, ((x - a[0])*ex + (y - a[1])*ey)/L2)); if(Math.hypot(a[0] + ex*u - x, a[1] + ey*u - y) < R) return false; } return true; }
// a shaped box's side and back holes: their centres on the panel as cut, and whether each one fits its panel
function mntShpFit(list, b, t, warn){ const kind = SHP_NM[b.shape];
  list.forEach(o=>{ const F = o.face && o.face!=='front' ? o.face : 'back', sf = shpFace(b, t, F); if(!sf) return; const q = sf.pan(o.x, o.y); o.px = o.pxD = q[0]; o.py = q[1];
    if(o.kind!=='term' && o.R > 0 && !polyFit(sf.poly, o.x, o.y, o.R + 3)) warn.push(`The ${o.who.toLowerCase()} (Ø${gFix(o.R*2, 0)} mm with its flange) runs off the ${sf.name} of this ${kind} box.`); }); }

// ---- v3.68 side and back mounting on the transmission line ----
function tlFaceOf(st, o){ const r = posRole(o.who), f = st[r + 'Face'] || 'front'; return !['left','right','back'].includes(f) || ((r==='w' || r==='b') && f==='back') ? 'front' : f; }
function faceNote(o){ const f = faceKa1(o); return `The ${o.who.toLowerCase()} is on the ${faceName(o.face)}: you hear it ${o.face==='back' ? 'from behind' : '90° off axis'}, so its output falls away above about ${f >= 1000 ? mFix(f/1000, 1) + ' kHz' : mFix(f, 0) + ' Hz'} (where its cone is as big as the sound wave). The Crossover tab's response includes it.`; }
// the TL's checks for drivers off the front: a side woofer must fit the first lane (fix: narrow the line, a width lock), a leaning line, holes off a panel
function tlFaceChecks(d, n){ const L = mntTlLayout(d);
  L.lane.forEach(q=>{ const A1 = (d.laneDepths[0] || 1)*d.wint, wNeed = Math.floor(A1/q.need/5)*5, r = posRole(q.who).toUpperCase();
    n.push(['bad', `The ${q.who.toLowerCase()} on the ${q.face} fires into the first lane (behind the front panel), which is ${Math.round(d.laneDepths[0])} mm deep: its Ø${mFix(q.hole, 0)} mm hole needs ${q.need} mm.`,
      wNeed >= 80 ? [`Narrow the line to ${wNeed} mm inside (lane 1 ${q.need} mm deep)`, o=>{ o.lockW = true; o.lockedWext = wNeed + 2*d.t; if(o.lockD && o.lockH) o.lockH = false; }] : null,
      ['Put it back on the front', ()=>{ state['mnt' + r + 'Face'] = 'front'; try{ tlMntSync(); }catch(e){} refresh(); }, { nav:true }]]); });
  if(L.tiltSide) n.push(['warn', 'A driver on a side of a leaning line: the side panels are cut and measured upright, so stand the line up or move the driver to the front.', ['Stand the line upright (lean 0°)', o=>{ o.tilt = 0; }]]);
  const fw = L.warn.filter(w=> /front baffle|too short for all/.test(w));   // v0.457 the front's own warnings, with a way out when the positions were set by hand
  if(fw.length){ const A = state.mntPosMode==='custom' ? posLayout('tl', true) : null, ok = A && !A.warn.some(w=> /overlap|too short for all/.test(w)); fw.forEach(w=> n.push([/overlap|too short/.test(w) ? 'bad' : 'warn', w, ok && /overlap/.test(w) ? ['Space the drivers apart', o=>{ o.mntPosMode = 'auto'; }] : null])); }
  L.warnFace.forEach(w=> n.push([/runs off|overlap|runs into/.test(w) ? 'bad' : '', w])); }

// ---- v3.68 open baffle: drivers mounted from behind ----
function obRearNote(o){ if(o.tw){ const f = faceKa1(o); return `The tweeter is mounted from behind, facing away: you hear it from behind the baffle, so its treble falls away above about ${f >= 1000 ? mFix(f/1000, 1) + ' kHz' : mFix(f, 0) + ' Hz'}. The Crossover tab's response includes it.`; }
  return `The ${o.who.toLowerCase()} is mounted from behind, facing backwards. An open baffle plays both ways, so it sounds the same but inverted in front of the baffle: the Crossover tab includes the flip. Swapping its wires (+ and −) puts it back in phase with the others.`; }
// drawn on the back face, facing backwards (a mirror through the baffle, so a drag on it still reads the baffle's own across / up)
function obRearDraw(tg, L){ const r = L.front.filter(o=> o.rear && o.kind==='drv'); if(!r.length) return; const sub = new THREE.Group(); sub.scale.z = -1; tg.add(sub); r.forEach(o=> mntDrawOne(sub, o, 0)); }
// ---- v3.71 symmetrical front + back waveguide for an open-back (dipole) tweeter on the Open Baffle tab, made to be 3D printed.
// Two identical halves clamp the tweeter's frame between them, so the diaphragm sits on the joint: the front half shapes the front wave, the
// back half the (opposite-polarity) rear wave. Being mirror images, the two waves still cancel exactly in the plane of the baffle (the dipole's 90° null).
// Profile: Geddes' oblate spheroid in each plane, r(x) = √(r₀² + 2k·r₀·x·tanα₀ + x²·tan²α) + r₀(1−k) (α₀ = 0 for a flat planar wavefront),
// horizontal from the throat width, vertical from its height; the cross-section morphs from a rounded rectangle at the throat to a rounder one at the mouth.
// Each half ends in a quarter-round rim (radius R) that meets the other half's rim at the joint, so outside the pod is one smooth roll-back.
var WG_DEF = { twWg:false, obView:'bass', wgTW:18, wgTH:50, wgAH:60, wgAV:40, wgK:1, wgL:35, wgR:25, wgFW:89.3, wgFH:67.5, wgFT:9.4, wgHole:79, wgWall:0, wgBed:220, wgName:'GRS PT2522-4' };
var WG_FIELDS = [
  { k:'_wgnotw', t:'hd', l:'Needs a tweeter: under Type, set the ways to 2 or more', show:s=> !(mntWays('ob') || {}).tw, tip:'The waveguide pair is for the tweeter of a two-way (or more) open baffle. Add a tweeter, then turn it on here.' },
  { k:'twWg', t:'check', l:'Symmetrical front + back waveguide (open-back tweeter)', show:s=> !!(mntWays('ob') || {}).tw, tip:'For an open-back (dipole) planar or AMT tweeter such as the GRS PT2522-4: two identical 3D-printed halves clamp the tweeter between them. The front half shapes the front wave and the back half the rear wave, so the dipole stays a dipole (its 90° side null is kept) while the treble is controlled and gains 2–3 dB around the crossover.' },
  { k:'obView', t:'seg', l:'Graph', o:[['bass','Bass (dipole)'],['wg','Tweeter + waveguide']], show:s=> !!s.twWg },
  { k:'_wghd1', t:'hd', l:'Tweeter (measure yours)', show:s=> !!s.twWg, tip:'Example sizes: GRS PT2522-4. Measure yours' },
  { k:'wgTW', t:'num', l:'Radiating window width (across)', u:'mm', min:5, max:80, step:0.5, show:s=> !!s.twWg },
  { k:'wgTH', t:'num', l:'Radiating window height (long axis, vertical)', u:'mm', min:10, max:200, step:0.5, show:s=> !!s.twWg },
  { k:'wgFW', t:'num', l:'Frame length (vertical)', u:'mm', min:20, max:300, step:0.1, show:s=> !!s.twWg },
  { k:'wgFH', t:'num', l:'Frame width (across)', u:'mm', min:20, max:300, step:0.1, show:s=> !!s.twWg },
  { k:'wgFT', t:'num', l:'Frame thickness', u:'mm', min:2, max:60, step:0.1, show:s=> !!s.twWg, tip:'Half the depth in each side' },
  { k:'wgHole', t:'num', l:'Screw-hole spacing (long axis)', u:'mm', min:0, max:300, step:0.5, show:s=> !!s.twWg, tip:'0 = no holes; check yours' },
  { k:'_wghd2', t:'hd', l:'Waveguide (each half)', show:s=> !!s.twWg },
  { k:'wgAH', t:'range', l:'Horizontal coverage (half angle)', u:'°', min:20, max:80, step:1, show:s=> !!s.twWg, tip:'60° matches a dipole midrange' },
  { k:'wgAV', t:'range', l:'Vertical coverage (half angle)', u:'°', min:15, max:80, step:1, show:s=> !!s.twWg, tip:'Narrower: fewer floor and ceiling reflections' },
  { k:'wgL', t:'range', l:'Depth from the diaphragm to the mouth', u:'mm', min:10, max:120, step:1, show:s=> !!s.twWg, tip:'Deeper controls lower, notch drops too' },
  { k:'wgK', t:'range', l:'Throat expansion k', min:0, max:3, step:0.05, show:s=> !!s.twWg, tip:'0 cone, 1 oblate spheroid' },
  { k:'wgR', t:'range', l:'Rim radius (round-over to the joint)', u:'mm', min:5, max:80, step:1, show:s=> !!s.twWg, tip:'Bigger is smoother' },
  { k:'_wghd3', t:'hd', l:'Printing', show:s=> !!s.twWg },
  { k:'wgBed', t:'num', l:'Printer bed (smallest side)', u:'mm', min:100, max:600, step:1, show:s=> !!s.twWg, tip:'220 mm for an Ender 3 S1 Pro. Each half prints with its flat joint face on the bed, so that footprint must fit.' } ];
function wgOS(r0, a, k, x){ const t = Math.tan(a*Math.PI/180); return Math.sqrt(r0*r0 + x*x*t*t) + r0*(1 - k); }
// the solid of one half, as rings of equal vertex count round a closed loop: inner wall, rim, joint face, frame pocket. z = 0 is the joint (diaphragm).
function wgRings(s, n){ const N = n || 72, L = +s.wgL, R = +s.wgR, p = s.wgPk!=null ? +s.wgPk : Math.min(L - 2, (+s.wgFT)/2), tw = s.wgTW/2, th = s.wgTH/2, fw = s.wgFH/2, fh = s.wgFW/2, rings = [];
  const ring = (hx, hy, e, z)=>{ const r = []; for(let i=0;i<N;i++){ const a = 2*Math.PI*i/N, c = Math.cos(a), sn = Math.sin(a); r.push([hx*Math.sign(c)*Math.pow(Math.abs(c), 2/e), hy*Math.sign(sn)*Math.pow(Math.abs(sn), 2/e), z]); } return r; };
  const prof = x=> [wgOS(tw, s.wgAH, s.wgK, x), wgOS(th, s.wgAV, s.wgK, x)], ex = x=> 10 - 6*Math.min(1, (x - p)/Math.max(1, L - p));
  const M = 24; for(let i=0;i<=M;i++){ const x = p + (L - p)*i/M, q = prof(x); rings.push(ring(q[0], q[1], ex(x), x)); }   // inner wall, throat → mouth
  // rim: a round-over of radius R that leaves the mouth along the wall (tangent at the mean coverage angle, so no edge at the lip), turns until it
  // points back at the joint, then runs straight down to it (or stops at the joint if the arc gets there first)
  const m = prof(L), am = (+s.wgAH + +s.wgAV)/2*Math.PI/180, z1 = L - R*Math.sin(am), pe = z1 >= 0 ? Math.PI : Math.PI - Math.asin(Math.min(1, Math.sin(am) - L/R)), K = 16;
  for(let i=1;i<=K;i++){ const ps = am + (pe - am)*i/K, dr = R*(Math.cos(am) - Math.cos(ps)), z = Math.max(0, L - R*Math.sin(am) + R*Math.sin(ps)); rings.push(ring(m[0] + dr, m[1] + dr, 4, z)); }
  const de = R*(Math.cos(am) - Math.cos(pe)); if(z1 > 0.05) rings.push(ring(m[0] + de, m[1] + de, 4, 0));
  rings.push(ring(fw, fh, 40, 0)); rings.push(ring(fw, fh, 40, p));   // joint face to the frame pocket, then the pocket wall
  return { rings, N, p, mouth:[2*m[0], 2*m[1]], outer:[2*(m[0] + de), 2*(m[1] + de)], frame:[2*fw, 2*fh], am, pe, z1:Math.max(0, z1) }; }
function wgMesh(s, n){ const G = wgRings(s, n), P = [], T = [], N = G.N, K = G.rings.length; G.rings.forEach(r=> r.forEach(v=> P.push(v[0], v[1], v[2])));
  for(let j=0;j<K;j++){ const a = j*N, b = ((j + 1) % K)*N; for(let i=0;i<N;i++){ const i1 = (i + 1) % N; T.push(a + i, b + i, b + i1, a + i, b + i1, a + i1); } }
  let v = 0; for(let i=0;i<T.length;i+=3){ const A = 3*T[i], B = 3*T[i+1], C = 3*T[i+2]; v += P[A]*(P[B+1]*P[C+2] - P[B+2]*P[C+1]) - P[A+1]*(P[B]*P[C+2] - P[B+2]*P[C]) + P[A+2]*(P[B]*P[C+1] - P[B+1]*P[C]); }
  if(v < 0) for(let i=0;i<T.length;i+=3){ const x = T[i+1]; T[i+1] = T[i+2]; T[i+2] = x; }
  return { p:P, t:T, vol:Math.abs(v)/6, G }; }
// the acoustics, first-order estimates (labelled so in the Maths)
function wgModel(s){ const c = GC*1000, L = +s.wgL, R = +s.wgR, G = wgRings(s, 24), W = G.mouth[0], Hm = G.mouth[1];
  const D = Math.sqrt(Math.pow(W/2, 2) + L*L) + 2*R*(G.pe - G.am) + 2*G.z1 - L;   // rear mouth → round both rims and the straight band → front, less the front path: the dipole's D
  const fp = c/(2*D), fn = c/D, fpc = c/W, fK = 25000/(W/1000*2*s.wgAH), fbV = c/s.wgTH, fbH = c/s.wgTW;
  const fcH = 0.2*c*Math.sin(s.wgAH*Math.PI/180)/(Math.PI*s.wgTW/2), fcV = 0.2*c*Math.sin(s.wgAV*Math.PI/180)/(Math.PI*s.wgTH/2);
  const Q = 180/(Math.asin(Math.sin(s.wgAH*Math.PI/180)*Math.sin(s.wgAV*Math.PI/180))*180/Math.PI), DI = 10*Math.log10(Q), gain = Math.max(0, DI - 4.77);
  const sh = f=>{ const x = f/fpc, y = f/(2*fbV); return Math.max(0, x*x/(1 + x*x) - y*y/(1 + y*y)); };   // the gain rises above pattern control and fades once the diaphragm beams on its own
  const H = f=>{ const g = Math.pow(10, gain*sh(f)/20), w = 2*Math.PI*f*D/c, gr = 1/(1 + Math.pow(f/fpc, 2)); return s.wgSingle ? [g, 0] : [g*(1 - gr*Math.cos(w)), g*gr*Math.sin(w)]; };   // front − rear (rear beamed away above pattern control); single-sided: the gain only
  const Hbare = f=>{ const w = 2*Math.PI*f*(s.wgFT/2 + Math.max(s.wgFH, s.wgFW)/2)/c*2; return [1 - Math.cos(w), Math.sin(w)]; };
  const bw = (f, a, w)=>{ const lam = c/f, src = lam*0.603/w >= 1 ? 180 : 2*Math.asin(0.603*lam/w)*180/Math.PI, x = Math.min(1, Math.max(0, Math.log2(f/(fpc/2)))); return Math.min(src, (1 - x)*180 + x*2*a); };
  const bed = +s.wgBed || 220, fits = G.outer[0] <= bed - 4 && G.outer[1] <= bed - 4;
  return { D, fp, fn, fpc, fK, fbV, fbH, fcH, fcV, Q, DI, gain, H, Hbare, bw, mouth:G.mouth, outer:G.outer, frame:G.frame, p:G.p, depth:2*L, fits, bed, hole:[G.outer[0] + 2*(s.clr || 1), G.outer[1] + 2*(s.clr || 1)] }; }
// the crossover hears the tweeter through the waveguide pair (open baffle only)
function wgXo(){ try{ if(FLOW.spk!=='ob' || !GT.ob || !GT.ob.s.twWg || !(mntWays('ob') || {}).tw) return null; const m = wgModel(GT.ob.s); return m.H; }catch(e){ return null; } }
// draw: both halves (the back one mirrored) round the tweeter, centred in the baffle's thickness
function wgDraw(g, s, o, zc, single){ const M = wgMesh(s, 64), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(M.p, 3)); geo.setIndex(M.t); geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color:0x9aa1ab, roughness:0.85, side:THREE.DoubleSide, transparent:APP.panelOp < 0.99, opacity:Math.max(0.55, APP.panelOp) });
  (single ? [1] : [1, -1]).forEach(sz=>{ const m = new THREE.Mesh(geo, mat); m.scale.set(1, 1, sz); m.position.set(o.x, o.y, zc); m.userData.wgHalf = sz; g.add(m); const e = new THREE.LineSegments(lsdEdges(geo, 35), new THREE.LineBasicMaterial({ color:0x1b1d21, transparent:true, opacity:0.5 })); e.scale.set(1, 1, sz); e.position.copy(m.position); g.add(e); });
  const fr = new THREE.Mesh(new THREE.BoxGeometry(s.wgFH, s.wgFW, s.wgFT), new THREE.MeshStandardMaterial({ color:0x2a2d33, roughness:0.6 })); fr.position.set(o.x, o.y, zc); fr.userData.drvModel = true; g.add(fr);
  const dia = new THREE.Mesh(new THREE.PlaneGeometry(s.wgTW, s.wgTH), new THREE.MeshStandardMaterial({ color:0xc9a227, roughness:0.4, side:THREE.DoubleSide })); dia.position.set(o.x, o.y, zc + s.wgFT/2 + 0.4); dia.renderOrder = 30; g.add(dia); const bk = dia.clone(); bk.position.z = zc - s.wgFT/2 - 0.4; g.add(bk); if(APP.showDrv===false) [fr, dia, bk].forEach(m=> m.visible = false); }
function wgNotes(d, s, n, any){ if(!s.twWg || !any && !(mntWays('ob') || {}).tw) return; const m = wgModel(s), xo = GT.xo ? +GT.xo.s.fc || +GT.xo.s.xo || 0 : 0;
  n.push(['', `Waveguide pair${s.wgName ? ' (' + escH(s.wgName) + ')' : ''}: mouth ${gFix(m.mouth[0], 0)} × ${gFix(m.mouth[1], 0)} mm, each half ${gFix(m.outer[0], 0)} × ${gFix(m.outer[1], 0)} × ${gFix(+s.wgL, 0)} mm; the pod is ${gFix(m.depth, 0)} mm deep. It controls the pattern from about ${gFix(m.fpc/1000, 1)} kHz (mouth ≈ one wavelength) and adds about ${gFix(m.gain, 1)} dB on axis there: pad or shelve the tweeter by that much.`]);
  n.push([m.fn < 3000 && m.fn > 1500 ? 'warn' : '', `Front-to-back path round the pod D ≈ ${gFix(m.D, 0)} mm: dipole peak ${gFix(m.fp/1000, 2)} kHz, first on-axis notch ≈ ${gFix(m.fn/1000, 2)} kHz (partly filled because the back half beams the rear wave away).${m.fn < 3000 && m.fn > 1500 ? ' It sits near a 2–2.5 kHz crossover: cross a little higher, or make the pod smaller (less depth or rim).' : ''}`, m.fn < 3000 && m.fn > 1500 ? [`Shallower: depth ${Math.max(15, Math.round(s.wgL*0.8))} mm`, o=>{ o.wgL = Math.max(15, Math.round(s.wgL*0.8)); }] : null]);
  n.push([m.fits ? '' : 'bad', m.fits ? `Each half is ${gFix(m.outer[0], 0)} × ${gFix(m.outer[1], 0)} mm: it fits your ${m.bed} mm bed. Print two (Export below) with the flat joint face on the bed (the funnel and the round-over then grow outwards, no overhang), supports touching the build plate only for the shallow frame pocket, 3–4 walls and ≥ 30 % infill.` : `Each half is ${gFix(m.outer[0], 0)} × ${gFix(m.outer[1], 0)} mm, too big for a ${m.bed} mm bed: reduce the depth, the coverage or the rim radius.`]);
  if(s.wgTW > m.frame[0] - 4 || s.wgTH > m.frame[1] - 4) n.push(['bad', 'The radiating window is as big as the frame: check the window and frame sizes.']);
  n.push(['', `Baffle cut-out for the pod: ${gFix(m.hole[0], 0)} × ${gFix(m.hole[1], 0)} mm (it sits centred in the baffle's thickness), or stand it on top of the baffle. Clamp the halves with M3 screws through the frame's holes and a thin gasket each side, so no air leaks round the frame.`]); }
function wgMaths(d, s){ if(!s.twWg) return ''; const m = wgModel(s), f = v=> gFix(v, 0);
  return `<div class="mth"><h4>Symmetrical waveguide pair (v3.71)</h4><div class="formula">Profile (Geddes OS, each plane):  r(x) = √(r₀² + 2k·r₀·x·tanα₀ + x²·tan²α) + r₀(1 − k),  α₀ = 0
  horizontal r₀ = ${s.wgTW/2} mm, α = ${s.wgAH}°;  vertical r₀ = ${s.wgTH/2} mm, α = ${s.wgAV}°;  k = ${s.wgK};  depth L = ${s.wgL} mm
  mouth = ${f(m.mouth[0])} × ${f(m.mouth[1])} mm;  with the ${s.wgR} mm rim each half is ${f(m.outer[0])} × ${f(m.outer[1])} mm
Pattern control from  f ≈ c / W_mouth = ${f(m.fpc)} Hz   (Keele: 25 000 / (W·θ) = ${f(m.fK)} Hz)
Throat loading cut-off  f = 0.2·c·sinα / (π·r₀):  horizontal ${f(m.fcH)} Hz, vertical ${f(m.fcV)} Hz
The bare diaphragm beams by itself above  c / width = ${f(m.fbH)} Hz across,  c / height = ${f(m.fbV)} Hz vertically;  −6 dB half angle = asin(0.603·λ/w)
On-axis gain:  Q = 180° / asin(sin(θh/2)·sin(θv/2)) = ${gFix(m.Q, 2)},  DI = 10·log Q = ${gFix(m.DI, 1)} dB;  a free dipole has DI 4.8 dB  →  gain ≈ ${gFix(m.gain, 1)} dB
Dipole path  D = √((W/2)² + L²) + 2R·(ψ_end − ᾱ) + 2·z_band − L = ${f(m.D)} mm   (rim arcs leave the mouth at the mean angle ᾱ, no edge at the lip)  →  peak c/2D = ${f(m.fp)} Hz,  first notch c/D = ${f(m.fn)} Hz
On axis:  H(f) = g(f)·[1 − g_r(f)·e^(−jωD/c)],  g_r = 1/(1 + (f/f_pc)²)  (the back half beams the rear wave away, second order),  g = gain rising above f_pc</div><p>Estimates to place the design; simulate in Ath / ABEC or measure before the final crossover. The two halves are mirror images, so the rear wave cancels the front one exactly in the plane of the baffle at every frequency: the dipole's side null stays.</p></div>`; }
