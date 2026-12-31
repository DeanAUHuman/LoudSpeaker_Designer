// ---------------- shared 3D builders ----------------
function gMat(color, op){ return new THREE.MeshStandardMaterial({ color:0x9aa1ab, metalness:0, roughness:0.95, transparent:op<1, opacity:op, depthWrite:op>=1, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1 }); }
/* v0.537.1 kept here, beside the drawing code that calls it: a saved horn is drawn before the late scripts arrive. v0.537 an arrow where the air leaves (Dean, 30 Dec): a cone on the end of each air path tube */
function lsdArrow(curve, colour){ const a = curve.getPointAt(0.97), b = curve.getPointAt(1), u = b.clone().sub(a).normalize(), h = 34, m = new THREE.Mesh(new THREE.ConeGeometry(13, h, 20), new THREE.MeshBasicMaterial({ color:colour, transparent:true, opacity:0.95 }));
  m.position.copy(b).addScaledVector(u, -h / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u); m.userData.path = true; m.userData.arrow = true; m.visible = APP.showPath !== false; return m; }
function gEdges(m, g){ const e = new THREE.LineSegments(lsdEdges(m.geometry, 20), new THREE.LineBasicMaterial({ color:window.lsdCol ? lsdCol.ink() : 0x1b1d21, transparent:true, opacity:0.85 })); e.raycast = ()=>{}; e.position.copy(m.position); e.rotation.copy(m.rotation); g.add(e); }
function gPanelBox(g, w, h, d, x, y, z, mat){ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); gEdges(m, g); return m; }
function gDriver(g, dia, x, y, z, o){ if(APP.showDrv===false) return; const M = drvModel(drvSpec(o || { od:dia })); M.position.set(x, y, o ? z : z - 4); g.add(M); return M; }   // v0.390 the driver from its sizes (o: the mounting entry; without it, z is 4 mm in front of the baffle)
// v3.61 the cone reaches back into the enclosure, behind the see-through volume colour and the stuffing (neither writes depth): draw the driver's
// visible faces in the late pass, after them, so they cover it; it still depth-tests against the solid panels
function drvFront(m){ m.material.transparent = true; m.material.opacity = 1; m.material.depthWrite = true; m.renderOrder = 30; m.userData.drvFront = true; if(DRV_TAG) m.userData.drvDrag = DRV_TAG; }
function gBox(g, b, t, dDia, ports, o){ o = o || {}; if(b.shape && b.shape!=='rect') return gBoxShaped(g, b, t, dDia, ports, o);
  const op = APP.panelOp, mat = gMat(0xd9c9a6, op), y0 = b.H/2, hw = b.W/2, hd = b.D/2;
  // the panels as the cut list builds them: top and bottom full width and depth, sides between them, baffles between all four
  if(o.pen){ const L = o.pen, c = o.clr || 0, wi = b.W - 2*t; gHoled(g, mat, wi, b.H - 2*t, t, mntHoles3D(L.front, c), (x, y, z)=> [x - wi/2, t + y, hd - z]); gHoled(g, mat, wi, b.H - 2*t, t, mntHoles3D(L.back, c), (x, y, z)=> [wi/2 - x, t + y, -hd + z]); }   // v3.54 the baffles with their cut-outs
  else { gPanelBox(g, b.W - 2*t, b.H - 2*t, t, 0, y0, hd - t/2, mat); gPanelBox(g, b.W - 2*t, b.H - 2*t, t, 0, y0, -hd + t/2, mat); }
  const sdL = o.pen && o.pen.left && o.pen.left.length, sdR = o.pen && o.pen.right && o.pen.right.length;   // v3.64 a side with holes
  if(sdL) gHoled(g, mat, b.D, b.H - 2*t, t, mntHoles3D(o.pen.left, o.clr || 0), (x, y, z)=> [-hw + z, t + y, x - hd]); else gPanelBox(g, t, b.H - 2*t, b.D, -hw + t/2, y0, 0, mat);
  if(sdR) gHoled(g, mat, b.D, b.H - 2*t, t, mntHoles3D(o.pen.right, o.clr || 0), (x, y, z)=> [hw - z, t + y, hd - x]); else gPanelBox(g, t, b.H - 2*t, b.D, hw - t/2, y0, 0, mat);
  gPanelBox(g, b.W, t, b.D, 0, b.H - t/2, 0, mat); if(o.pen && o.pen.bottom && o.pen.bottom.length) lsdBottomPanel(g, b, t, o.pen.bottom, o.clr || 0, mat); else gPanelBox(g, b.W, t, b.D, 0, t/2, 0, mat);
  gLabel(g, 1, hw - t - 36, t + 36, hd + 2); gLabel(g, 2, 0, y0, -hd - 2); gLabel(g, 3, -hw - 2, y0, 0); gLabel(g, 4, hw + 2, y0, 0); gLabel(g, 5, 0, b.H + 2, 0); gLabel(g, 6, 0, -2, hd - 40);
  if(o.pen) gMntParts(g, o.pen, null, hd, -hd, o.portL || 0); else { const dd = Math.min(dDia, b.W - 2*t); (o.drv || [b.H*0.66]).forEach(y=> gDriver(g, dd, 0, y, hd + 4)); }
  let n = 7; const py = o.portY || b.H*0.22;
  (ports||[]).forEach(p=>{ if(o.pen){ gLabel(g, n++, p.x, py + p.d/2 + 26, hd + 4); return; } const tube = new THREE.Mesh(new THREE.CylinderGeometry(p.d/2+3, p.d/2+3, p.l, 32, 1, true), new THREE.MeshStandardMaterial({ color:0x55595f, roughness:0.7, side:THREE.DoubleSide })); tube.rotation.x = Math.PI/2; tube.position.set(p.x, py, hd - p.l/2 + 2); g.add(tube); gLabel(g, n++, p.x, py + p.d/2 + 26, hd + 4); });
  if(o.slot && o.slot.c){ const c = o.slot.c, y0 = t + (b.wY0 || 0); lsdSlotBoards(g, b, t, c, y0, mat); gLabel(g, n++, 0, y0 + (c.up || 0) + c.h + t + 20, c.faces[0]==='back' ? -hd + t + 30 : hd - t - 30); }
  else if(o.slot){ const sl = o.slot, wIn = b.W - 2*t, w = Math.min(sl.w, wIn), L = Math.max(5, Math.min(sl.L - t, b.D - 2*t - 10)), zc = hd - t - L/2, x0 = slotX(b, t, w);
    gPanelBox(g, w, t, L, x0, t + (b.wY0 || 0) + sl.h + t/2, zc, mat); gLabel(g, n++, x0, t + (b.wY0 || 0) + sl.h + t + 20, zc);
    if(w < wIn - 1){ gPanelBox(g, t, sl.h + t, L, x0 + w/2 + t/2, t + (b.wY0 || 0) + (sl.h + t)/2, zc, mat); gLabel(g, n++, x0 + w/2 + t + 20, t + (b.wY0 || 0) + sl.h/2, zc); } }
  const lo = [-hw + t, t + (b.wY0 || 0), -hd + t], hi = [hw - t, b.hW ? t + (b.wY0 || 0) + b.hW : b.H - t, hd - t];   // v3.83 the woofer's chamber
  if(o.fill) gStuff(g, lo, hi, o.fill, o.slot ? (x, y, z)=> !(y < t + (b.wY0 || 0) + o.slot.h + 2*t + 4 && (z > hd - t - o.slot.L - 4 || (o.slot.c && (o.slot.c.fold || o.slot.c.faces.join()!=='front')))) : null);
  if(o.lin) gLining(g, b, t, o.lin);   // v0.388
  if(o.vol){ const geo = new THREE.BoxGeometry(hi[0]-lo[0], hi[1]-lo[1], hi[2]-lo[2]); geo.translate(0, (lo[1] + hi[1])/2, 0); gVolume(g, geo, o.vol); }
}
// the closed chamber behind a planar panel: four sides on the rear frame and a back, bd deep from the film to the inside of the back
function planarBox(s){ if(s.back==='open') return []; const b = 30, Fw = +s.W + 2*b, Fh = +s.H + 2*b, t = +s.t, D = Math.max(t, +s.bd || 60), k = D - t, L = []; if(k > 2) L.push({ nm:'Chamber top / bottom', qty:2, x:Fw, y:t, z:k, a:Fw, b:k, at:[t/2, Fh - t/2].map(y=> [0, y, -t - k/2]) }, { nm:'Chamber side', qty:2, x:t, y:Fh - 2*t, z:k, a:k, b:Fh - 2*t, at:[-1, 1].map(q=> [q*(Fw - t)/2, Fh/2, -t - k/2]) }); L.push({ nm:'Chamber back', qty:1, x:Fw, y:Fh, z:t, a:Fw, b:Fh, at:[[0, Fh/2, -D - t/2]] }); return L; }
function gPanel(g, s, kind){
  const fr = gMat(0x5b3a26, 1), W = s.W, H = s.H, b = kind==='esl' ? 40 : 30;
  const Fw = W + 2*b, Fh = H + 2*b, t = +s.t; [0, -t].forEach(z0=> gHoled(g, fr, Fw, Fh, t, [{ rect:true, x:Fw/2, y:Fh/2, w:W, h:H }], (X, Y, Z)=> [X - Fw/2, Y, z0 + Z]));   // v0.474 the two frames that clamp the film, as listed
  if(kind==='planar') planarBox(s).forEach(q=> q.at.forEach(([x, y, z])=> gPanelBox(g, q.x, q.y, q.z, x, y, z, fr)));
  const st = new THREE.MeshStandardMaterial({ color:kind==='esl' ? 0x9aa1ab : 0x3a3d44, roughness:0.5, metalness:0.4, transparent:true, opacity:kind==='esl' ? 0.35 : 0.8, depthWrite:false, side:THREE.DoubleSide });
  if(kind==='esl'){ [-1,1].forEach(k=>{ const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), st); p.position.set(0, H/2 + b, k*(s.gap+2)); g.add(p); }); }
  else { const bars = Math.max(2, s.runs+1); for(let i=0;i<bars;i++){ const x = -W/2 + (i+0.5)*W/bars; [-1,1].forEach(k=>{ const m = new THREE.Mesh(new THREE.BoxGeometry(W/bars*0.45, H, 6), st); m.position.set(x, H/2 + b, k*8); g.add(m); }); } }
  const film = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ color:kind==='esl' ? 0xd9e6f2 : 0xc98a3a, transparent:true, opacity:kind==='esl' ? 0.3 : 0.55, depthWrite:false, side:THREE.DoubleSide }));
  film.position.set(0, H/2 + b, 0); g.add(film);
  if(kind==='planar'){ const tr = new THREE.LineBasicMaterial({ color:0xb87333 }); for(let i=0;i<s.runs;i++){ const x = -W/2 + (i+0.5)*W/s.runs; const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, b, 1), new THREE.Vector3(x, H + b, 1)]); g.add(new THREE.Line(geo, tr)); } }
}
// ---------------- chart ----------------
// v0.532 a narrow graph: axis numbers that would run into each other are left out, the round ones stay; names of marks step down until they are free
function lsdTicks(svg){ if(!svg) return; const T = [...svg.querySelectorAll('text.fq-axis-text')].filter(t=> t.getAttribute('text-anchor')==='middle'), got = [], w = t=> t.textContent.length*5.2 + 3, x = t=> +t.getAttribute('x') + (+t.getAttribute('dx') || 0);
  T.map((t, i)=> [/^1(0*|k|0k)$/.test(t.textContent) || i===T.length - 1 ? 0 : /^[25]/.test(t.textContent) ? 1 : 2, t]).sort((a, b)=> a[0] - b[0]).forEach(([, t])=>{ const c = x(t), h = w(t)/2, no = got.some(g=> Math.abs(g[0] - c) < g[1] + h); t.style.visibility = no ? 'hidden' : ''; if(!no) got.push([c, h]); });
  const put = []; svg.querySelectorAll('text.fq-mark-text, text.fq-null-text').forEach(t=>{ const n = t.textContent.length*5.2, a = t.getAttribute('text-anchor'), l = x(t) - (a==='end' ? n : a==='middle' ? n/2 : 0); let y = 16; for(let i = 0; i < 9; i++, y += 9) if(!put.some(q=> Math.abs(q[2] - y) < 8 && l < q[1] + 2 && l + n > q[0] - 2)) break; put.push([l, l + n, y]); if(+t.getAttribute('y')!==y) t.setAttribute('y', y); }); }
function gChart(svg, c){
  const [W, H] = window.lsdGSize ? lsdGSize(svg) : [640, 150], x = f=> 34 + (c.lin ? (f - c.fmin)/(c.fmax - c.fmin) : Math.log(f/c.fmin)/Math.log(c.fmax/c.fmin))*(W-44), y = v=> 8 + ((c.ymax - Math.max(c.ymin, Math.min(c.ymax, v)))/(c.ymax - c.ymin))*(H-24);   // v3.76 c.lin: a linear x axis (time)
  const dec = []; if(c.lin){ const sp = c.fmax - c.fmin, st = [1,2,5,10,20,25,50,100,200].find(q=> sp/q <= 8) || 200; for(let v = Math.ceil(c.fmin/st)*st; v <= c.fmax + 1e-9; v += st) dec.push(v); } else [10,20,50,100,200,500,1000,2000,5000,10000,20000].forEach(f=>{ if(f>=c.fmin && f<=c.fmax) dec.push(f); });
  const rg = c.ymax - c.ymin, step = rg > 100 ? 20 : rg > 40 ? 10 : rg > 20 ? 5 : rg > 8 ? 2 : 1; const ys = []; for(let v = Math.ceil(c.ymin/step)*step; v <= c.ymax; v += step) ys.push(v);
  let o = dec.map(f=> `<line class="fq-grid" x1="${x(f)}" x2="${x(f)}" y1="8" y2="${H-16}"/><text class="fq-axis-text" x="${x(f)}" y="${H-4}" text-anchor="middle"${x(f) > W - 14 ? ' dx="-6"' : ''}>${f>=1000 ? f/1000+'k' : f}</text>`).join('') +
    ys.map(v=> `<line class="fq-grid" x1="34" x2="${W-10}" y1="${y(v)}" y2="${y(v)}"/><text class="fq-axis-text" x="30" y="${y(v)+3}" text-anchor="end">${v}</text>`).join('');
  c.curves.filter(cv=> cv.band).forEach(cv=>{ const B = cv.band.filter(q=> isFinite(q[1]) && isFinite(q[2]) && q[0]>=c.fmin && q[0]<=c.fmax); if(B.length > 1) o += `<path class="${cv.cls || 'fq-band'}" d="${B.map((q,i)=> (i?'L':'M')+x(q[0]).toFixed(1)+','+y(q[2]).toFixed(1)).join('')}${B.slice().reverse().map(q=> 'L'+x(q[0]).toFixed(1)+','+y(q[1]).toFixed(1)).join('')}Z"/>`; });
  c.curves.filter(cv=> !cv.band).forEach(cv=>{ const p = cv.d.filter(q=> isFinite(q[1]) && q[0]>=c.fmin && q[0]<=c.fmax).map((q,i)=> (i?'L':'M')+x(q[0]).toFixed(1)+','+y(q[1]).toFixed(1)).join('');
    if(cv.area && p) o += `<path class="fq-area" d="${p}L${p.slice(Math.max(p.lastIndexOf('L'), 0) + 1).split(',')[0]},${H-16}L${p.slice(1).split(',')[0]},${H-16}Z"/>`; o += `<path class="${cv.cls}" d="${p}"/>`; });
  let lastX = -99, row = 0;
  (c.marks||[]).filter(m=> m.f>=c.fmin && m.f<=c.fmax).sort((p,q)=> p.f-q.f).forEach(m=>{ const X = x(m.f); row = X - lastX < 34 ? (row+1)%3 : 0; lastX = X;
    o += `<line class="${m.cls||'fq-mark'}" x1="${X}" x2="${X}" y1="8" y2="${H-16}"/><text class="${m.cls ? 'fq-null-text' : 'fq-mark-text'}" x="${X+2}" y="${16+row*9}"${X > W - 14 - String(m.l).length*9 ? ' text-anchor="end" dx="-4"' : ''}>${m.l}</text>`; });
  svg._c = c; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = o; svg.dataset.lin = c.lin ? '1' : ''; svg.dataset.xu = c.xu || 'Hz'; svg.dataset.yu = c.yu || 'dB';
}

// PRINT-CORE-START
// 3D-print geometry and acoustics core. Pure functions (no DOM); the only outside dependency is a
// 2D polygon triangulator (THREE.ShapeUtils by default) used to close cut faces and baffle plates.
const PC = (function(){
  let RHO = 1.204, C0 = 343; const PI = Math.PI;   // v3.56: setAir() changes them for temperature and altitude
  // ---------- complex numbers [re, im] ----------
  const ca = (a,b)=> [a[0]+b[0], a[1]+b[1]], cm = (a,b)=> [a[0]*b[0]-a[1]*b[1], a[0]*b[1]+a[1]*b[0]];
  const cdv = (a,b)=>{ const d = b[0]*b[0]+b[1]*b[1]; return [(a[0]*b[0]+a[1]*b[1])/d, (a[1]*b[0]-a[0]*b[1])/d]; };
  const cab = a=> Math.hypot(a[0], a[1]);
  const ccos = z=> [Math.cos(z[0])*Math.cosh(z[1]), -Math.sin(z[0])*Math.sinh(z[1])];
  const csin = z=> [Math.sin(z[0])*Math.cosh(z[1]), Math.cos(z[0])*Math.sinh(z[1])];
  // ---------- Bessel J0 / J1 (Numerical Recipes) and Struve H1 (Aarts & Janssen 2003) ----------
  function J0(x){ const ax = Math.abs(x); if(ax < 8){ const y = x*x; return (57568490574.0+y*(-13362590354.0+y*(651619640.7+y*(-11214424.18+y*(77392.33017+y*(-184.9052456))))))/(57568490411.0+y*(1029532985.0+y*(9494680.718+y*(59272.64853+y*(267.8532712+y))))); }
    const z = 8/ax, y = z*z, xx = ax-0.785398164; const a = 1+y*(-0.1098628627e-2+y*(0.2734510407e-4+y*(-0.2073370639e-5+y*0.2093887211e-6))), b = -0.1562499995e-1+y*(0.1430488765e-3+y*(-0.6911147651e-5+y*(0.7621095161e-6-y*0.934935152e-7)));
    return Math.sqrt(0.636619772/ax)*(Math.cos(xx)*a - z*Math.sin(xx)*b); }
  function J1(x){ const ax = Math.abs(x); if(ax < 8){ const y = x*x; return x*(72362614232.0+y*(-7895059235.0+y*(242396853.1+y*(-2972611.439+y*(15704.48260+y*(-30.16036606))))))/(144725228442.0+y*(2300535178.0+y*(18583304.74+y*(99447.43394+y*(376.9991397+y))))); }
    const z = 8/ax, y = z*z, xx = ax-2.356194491; const a = 1+y*(0.183105e-2+y*(-0.3516396496e-4+y*(0.2457520174e-5+y*(-0.240337019e-6)))), b = 0.04687499995+y*(-0.2002690873e-3+y*(0.8449199096e-5+y*(-0.88228987e-6+y*0.105787412e-6)));
    const r = Math.sqrt(0.636619772/ax)*(Math.cos(xx)*a - z*Math.sin(xx)*b); return x < 0 ? -r : r; }
  function H1(x){ return 2/PI - J0(x) + (16/PI - 5)*Math.sin(x)/x + (12 - 36/PI)*(1 - Math.cos(x))/(x*x); }
  // radiation impedance of a baffled piston of radius a (m), acoustic (Pa·s/m³)
  function radZ(a, f){ const S = PI*a*a, x = 2*(2*PI*f/C0)*a; if(x < 1e-4) return [0,0]; return [RHO*C0/S*(1 - 2*J1(x)/x), RHO*C0/S*(2*H1(x)/x)]; }
  // ---------- driver as a lumped electro-mechanical system (from Thiele / Small data) ----------
  function drv(s){ const Sd = s.Sd/1e4, a = Math.sqrt(Sd/PI), w0 = 2*PI*s.Fs, Cms = (s.Vas/1000)/(RHO*C0*C0*Sd*Sd), Mms = 1/(w0*w0*Cms);
    const Qes = Math.max(s.Qes, s.Qts*1.001), Qms = Qes*s.Qts/(Qes - s.Qts), Rms = w0*Mms/Qms, Bl = Math.sqrt(w0*Mms*s.Re/Qes);
    const Mmd = Math.max(0.3*Mms, Mms - 8/3*RHO*a*a*a);   // moving mass without the one-side air load we add back as radiation mass
    return { Sd, a, Cms, Mms, Mmd, Rms, Bl, Re:s.Re, Qms, Qes, rear:8/3*RHO*a*a*a/Math.sqrt(s.nCone || 1) }; }
  // v0.480 the maker's moving mass has the air of both sides in it. When a solve or a line brings its own air behind the cone, the free air there comes off
  const bareBack = D=> Object.assign({}, D, { Mmd:Math.max(0.3*D.Mms, D.Mmd - (D.rear || 0)) });
  // cone volume velocity (m³/s) for drive voltage e into an acoustic back load Zb
  function coneU(D, e, f, Zb){ const w = 2*PI*f, S2 = D.Sd*D.Sd; const Zad = [(D.Bl*D.Bl/D.Re + D.Rms)/S2, (w*D.Mmd - 1/(w*D.Cms))/S2];
    return cdv([e*D.Bl/(D.Re*D.Sd), 0], ca(ca(Zad, D.zr ? D.zr(f) : radZ(D.a, f)), Zb)); }   // v3.56: D.zr = mutual radiation of several drivers
  const pAt = (f, U, sr)=> { const k = 2*PI*f*RHO/(sr*PI); return [-k*U[1], k*U[0]]; };   // j·ω·ρ·U/(sr·π·r), r = 1 m; sr = 2 half space, 4 full space
  const spl = p=> 20*Math.log10(Math.max(1e-12, cab(p))/2e-5);
  // ---------- stepped-tube (Webster) transfer matrix, profile S(x) in m², x in m ----------
  function chain(Sf, L, N, f, loss){ const k0 = 2*PI*f/C0, dl = L/N; let M = [[1,0],[0,0],[0,0],[1,0]];
    for(let i=0;i<N;i++){ const S = Sf((i+0.5)*dl), Zc = RHO*C0/S, kl = [k0*dl, -(loss||0)*k0*dl], co = ccos(kl), si = csin(kl);
      const b12 = cm([0, Zc], si), b21 = cm([0, 1/Zc], si);
      M = [ ca(cm(M[0],co), cm(M[1],b21)), ca(cm(M[0],b12), cm(M[1],co)), ca(cm(M[2],co), cm(M[3],b21)), ca(cm(M[2],b12), cm(M[3],co)) ]; }
    return M; }
  const zIn = (M, Zr)=> Zr ? cdv(ca(cm(M[0],Zr), M[1]), ca(cm(M[2],Zr), M[3])) : cdv(M[0], M[2]);
  // ---------- edge-diffraction estimate (on axis) ----------
  // edges: [{d: driver-to-edge distance (m), sp: extra path spread from edge rounding (m)}]; low f -> 0.5 (full space), high f -> 1 (half space)
  // v0.442: each piece of edge counts by the angle it fills as seen from the driver (w), the cone beams (edges.a, its radius), and the wave from one edge meets the others: q = S(1 - S). The three constants are fitted to six boxes solved in 3D (0.3 dB rms)
  // v0.486 remembered: the same edge list at the same frequency always gives the same answer
  const DH = new WeakMap();
  function diffH(f, edges){ let c = DH.get(edges); if(!c || c.a!==edges.a || c.C!==C0) DH.set(edges, c = { a:edges.a, C:C0, m:new Map() }); let v = c.m.get(f); if(!v){ v = diffSum(f, edges); if(c.m.size > 2000) c.m.clear(); c.m.set(f, v); } return [v[0], v[1]]; }
  function diffSum(f, edges){ const k = 2*PI*f/C0; let re = 0, im = 0, n = 0;
    edges.forEach(e=>{ const x = k*e.sp/2, w = e.w == null ? 1 : e.w, sc = w*(x < 1e-6 ? 1 : Math.sin(x)/x), ph = k*(0.97*e.d + e.sp/2); re += Math.cos(ph)*sc; im -= Math.sin(ph)*sc; n += w; });
    const y = k*(edges.a || 0), B = (y < 1e-3 ? 1 : y > 3.8317 ? 0 : 2*J1(y)/y)/(n || 1); re *= B; im *= B; const qr = re*(1 - re) + im*im, qi = im*(1 - re) - re*im;
    return [1 - 0.5*re - 0.0812*qr - 0.0467*qi, -0.5*im - 0.0812*qi + 0.0467*qr]; }
  // a w x h front in short pieces, seen from (x, y): distance and share of the view (mm in, metres out)
  function edgeRing(w, h, x, y, sp, a){ const E = [], N = 24; for(let i=0;i<N;i++) for(let s=-1;s<2;s+=2){ const u = (i + 0.5)/N - 0.5; [[u*w - x, s*h/2 - y, w, 1], [s*w/2 - x, u*h - y, h, 0]].forEach(([dx, dy, L, top])=>{ const d = Math.hypot(dx, dy) || 1; E.push({ d:d/1000, sp, w:Math.abs(top ? dy : dx)/d*L/N/d }); }); } E.a = a || 0; return E; }

  // ---------- triangle meshes {p:[x,y,z,...], t:[a,b,c,...]} (mm) ----------
  const Mk = ()=> ({ p:[], t:[] });
  const V = (m, x, y, z)=>{ m.p.push(x, y, z); return m.p.length/3 - 1; };
  // add a triangle; ex(cx,cy,cz) gives the expected outward direction and flips the winding to match
  function T(m, a, b, c, ex){
    if(a===b || b===c || a===c) return; const p = m.p;
    if(ex){ const ux = p[3*b]-p[3*a], uy = p[3*b+1]-p[3*a+1], uz = p[3*b+2]-p[3*a+2], vx = p[3*c]-p[3*a], vy = p[3*c+1]-p[3*a+1], vz = p[3*c+2]-p[3*a+2];
      const e = typeof ex==='function' ? ex((p[3*a]+p[3*b]+p[3*c])/3, (p[3*a+1]+p[3*b+1]+p[3*c+1])/3, (p[3*a+2]+p[3*b+2]+p[3*c+2])/3) : ex;
      if((uy*vz-uz*vy)*e[0] + (uz*vx-ux*vz)*e[1] + (ux*vy-uy*vx)*e[2] < 0){ m.t.push(a, c, b); return; } }
    m.t.push(a, b, c); }
  // the triangulator drops points that sit exactly on a straight run of the outline; put each back by splitting the
  // triangle that spans its run, so the cap shares every edge with the surface (no gaps)
  function restoreDropped(fs, loops){
    const used = new Set(); fs.forEach(f=> f.forEach(v=> used.add(v)));
    loops.forEach(L=>{ const n = L.length; if(L.every(v=> used.has(v))) return;
      let s0 = L.findIndex(v=> used.has(v)); if(s0 < 0) return;
      for(let k=0; k<n; ){ const i = (s0 + k) % n; let j = 1; while(j < n && !used.has(L[(i + j) % n])) j++;
        if(j > 1){ const a = L[i], b = L[(i + j) % n], run = []; for(let q=1;q<j;q++) run.push(L[(i + q) % n]);
          const ti = fs.findIndex(f=> f.includes(a) && f.includes(b));
          if(ti >= 0){ const f = fs[ti], ia = f.indexOf(a), ib = f.indexOf(b), w = f[3 - ia - ib], fwd = (ia + 1) % 3 === ib;
            const chain = fwd ? [a].concat(run, [b]) : [b].concat(run.slice().reverse(), [a]); const nf = [];
            for(let q=0;q+1<chain.length;q++) nf.push([chain[q], chain[q+1], w]);
            fs.splice(ti, 1, ...nf); run.forEach(v=> used.add(v)); } }
        k += j; } });
    return fs; }
  // add a planar fan of triangles that all share one winding (as a triangulator returns them); flip the whole set to face n
  // v3.26: a flat face can come back from the triangulator with zero-area triangles (three points on one line, where the outline
  // folds back on itself). They keep the surface closed, but a later cut through them can't be chained into loops, so each one is
  // removed by flipping its long edge with the neighbouring triangle: (p,q,r) with q on the edge r-p, and (p,r,d) -> (p,q,d), (q,r,d).
  function unflat(fs, p){ fs = fs.map(f=> f.slice());
    const P = v=> [p[3*v], p[3*v+1], p[3*v+2]], sub = (a, b)=> [a[0]-b[0], a[1]-b[1], a[2]-b[2]], dot = (a, b)=> a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
    const flat = f=>{ const a = P(f[0]), u = sub(P(f[1]), a), w = sub(P(f[2]), a), c = [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]], L = Math.max(dot(u, u), dot(w, w)); return dot(c, c) <= 1e-18*L*L + 1e-24; };
    for(let it=0; it<8; it++){ let done = true; const E = new Map(); fs.forEach((f, i)=>{ if(f) for(let k=0;k<3;k++) E.set(f[k]+'_'+f[(k+1)%3], i); });
      for(let i=0;i<fs.length;i++){ const f = fs[i]; if(!f || !flat(f)) continue;
        for(let k=0;k<3;k++){ const pp = f[k], q = f[(k+1)%3], r = f[(k+2)%3], a = P(pp), b = P(r), x = P(q), ab = sub(b, a), t = dot(sub(x, a), ab)/Math.max(1e-30, dot(ab, ab));
          if(!(t > 1e-9 && t < 1 - 1e-9)) continue;     // q is the point between p and r
          const j = E.get(pp+'_'+r); if(j===undefined || !fs[j] || j===i) break; const g = fs[j], kk = g.indexOf(pp), d = g[(kk+2)%3];
          if(g[(kk+1)%3]!==r || d===q) break;
          fs[i] = [pp, q, d]; fs[j] = [q, r, d]; done = false; break; }
        if(!done) break; }
      if(done) break; }
    return fs.filter(Boolean); }
  function addFaces(m, fs, n){ const p = m.p; let sx = 0; fs = unflat(fs, p);
    fs.forEach(([a, b, c])=>{ const ux = p[3*b]-p[3*a], uy = p[3*b+1]-p[3*a+1], uz = p[3*b+2]-p[3*a+2], vx = p[3*c]-p[3*a], vy = p[3*c+1]-p[3*a+1], vz = p[3*c+2]-p[3*a+2];
      sx += (uy*vz-uz*vy)*n[0] + (uz*vx-ux*vz)*n[1] + (ux*vy-uy*vx)*n[2]; });
    fs.forEach(([a, b, c])=>{ if(a===b || b===c || a===c) return; if(sx < 0) m.t.push(a, c, b); else m.t.push(a, b, c); }); }
  function volume(m){ const p = m.p, t = m.t; let v = 0;
    for(let i=0;i<t.length;i+=3){ const a = 3*t[i], b = 3*t[i+1], c = 3*t[i+2];
      v += p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1]) - p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c]) + p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]); }
    return v/6; }
  function orient(m){ if(volume(m) < 0) for(let i=0;i<m.t.length;i+=3){ const x = m.t[i+1]; m.t[i+1] = m.t[i+2]; m.t[i+2] = x; } return m; }
  function bbox(m){ const lo = [Infinity,Infinity,Infinity], hi = [-Infinity,-Infinity,-Infinity], used = new Uint8Array(m.p.length/3); m.t.forEach(i=> used[i] = 1);
    for(let i=0;i<used.length;i++) if(used[i]) for(let k=0;k<3;k++){ const v = m.p[3*i+k]; if(v<lo[k]) lo[k] = v; if(v>hi[k]) hi[k] = v; }
    return { lo, hi, size:[hi[0]-lo[0], hi[1]-lo[1], hi[2]-lo[2]] }; }
  // every directed edge must be matched by exactly one opposite edge (closed, consistently wound, manifold)
  // v3.25: open-addressing hash on typed arrays instead of a Map (same test, many times faster on big meshes)
  function watertight(m){ const t = m.t, n = t.length, K = 4194304; if(!n) return { ok:false, bad:0, tris:0 };
    let cap = 1; while(cap < 2*n) cap <<= 1; const mask = cap - 1, keys = new Float64Array(cap).fill(-1), cnt = new Int32Array(cap);
    const find = (a, b)=>{ const k = a*K + b; let h = Math.imul(a, 0x9E3779B1) ^ b; h = Math.imul(h ^ (h >>> 15), 0x85EBCA6B); h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35); h = (h ^ (h >>> 16)) & mask; while(keys[h] !== -1 && keys[h] !== k) h = (h + 1) & mask; return h; };
    for(let i=0;i<n;i+=3) for(let j=0;j<3;j++){ const a = t[i+j], b = t[i+(j+1)%3], h = find(a, b); keys[h] = a*K + b; cnt[h]++; }
    let bad = 0;
    for(let i=0;i<n;i+=3) for(let j=0;j<3;j++){ const a = t[i+j], b = t[i+(j+1)%3], h = find(a, b), r = find(b, a); if(cnt[h] !== 1 || keys[r] === -1 || cnt[r] !== 1) bad++; }
    return { ok:bad===0, bad, tris:n/3 }; }
  function compact(p, t){ const map = new Map(), np = [], nt = new Array(t.length);
    for(let i=0;i<t.length;i++){ const v = t[i]; let j = map.get(v); if(j===undefined){ j = np.length/3; map.set(v, j); np.push(p[3*v], p[3*v+1], p[3*v+2]); } nt[i] = j; }
    return { p:np, t:nt }; }
  // split into connected pieces (triangles sharing a vertex)
  function pieces(m){ const n = m.p.length/3, par = new Int32Array(n).map((_, i)=> i); const f = x=>{ while(par[x]!==x){ par[x] = par[par[x]]; x = par[x]; } return x; };
    for(let i=0;i<m.t.length;i+=3){ const a = f(m.t[i]), b = f(m.t[i+1]), c = f(m.t[i+2]); par[b] = a; par[f(c)] = a; }
    const g = new Map(); for(let i=0;i<m.t.length;i+=3){ const r = f(m.t[i]); if(!g.has(r)) g.set(r, []); g.get(r).push(m.t[i], m.t[i+1], m.t[i+2]); }
    return [...g.values()].map(t=> compact(m.p, t)); }
  let tri2d = null, dbg = null;   // dbg: optional callback that receives cut-face details (PC.setDebug(fn)); off by default   // (contour [[x,y]], holes [[[x,y]]]) -> [[i,j,k]] indices into contour then holes
  // robust fallback: holes bridged into the outline, then ear clipping that never drops a point and always makes progress
  function clipEars(contour, holes){
    const P = contour.concat(...holes), sa = Q=>{ let a = 0; for(let i=0, j=Q.length-1; i<Q.length; j=i++) a += (Q[j][0]+Q[i][0])*(Q[j][1]-Q[i][1]); return a/2; };
    let ring = contour.map((_, i)=> i); if(sa(contour) > 0) ring.reverse();        // make the outline anticlockwise (with this sum, > 0 means clockwise)
    let off = contour.length;
    const hs = holes.map(h=>{ const ids = h.map((_, i)=> off + i); off += h.length; if(sa(h) < 0) ids.reverse(); return ids; });
    const cross = (o, a, b)=> (P[a][0]-P[o][0])*(P[b][1]-P[o][1]) - (P[a][1]-P[o][1])*(P[b][0]-P[o][0]);
    const segX = (a, b, c, d)=>{ if(a===c || a===d || b===c || b===d) return false; const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)) && Math.abs(d1) > 1e-12 && Math.abs(d2) > 1e-12; };
    hs.sort((A, B)=> Math.max(...B.map(i=> P[i][0])) - Math.max(...A.map(i=> P[i][0]))).forEach(h=>{
      let hi = 0; h.forEach((v, k)=>{ if(P[v][0] > P[h[hi]][0]) hi = k; }); const M = h[hi];
      let best = -1, bd = Infinity;
      ring.forEach((v, k)=>{ const d = Math.hypot(P[v][0]-P[M][0], P[v][1]-P[M][1]); if(d >= bd) return;
        for(let q=0;q<ring.length;q++){ if(segX(M, v, ring[q], ring[(q+1)%ring.length])) return; }
        for(let q=0;q<h.length;q++){ if(segX(M, v, h[q], h[(q+1)%h.length])) return; }
        bd = d; best = k; });
      if(best < 0) best = 0;
      const hr = h.slice(hi).concat(h.slice(0, hi));
      ring = ring.slice(0, best+1).concat(hr, [M], ring.slice(best));
    });
    const out = []; let R = ring.slice(), guard = 0;
    const inside = (p, a, b, c)=> cross(a, b, p) > 1e-12 && cross(b, c, p) > 1e-12 && cross(c, a, p) > 1e-12;
    while(R.length > 3 && guard++ < 100000){ const n = R.length; let cut = -1;
      for(let i=0;i<n;i++){ const a = R[(i+n-1)%n], b = R[i], c = R[(i+1)%n]; if(cross(a, b, c) <= 1e-12) continue;
        let ok = true; for(let k=0;k<n;k++){ const v = R[k]; if(v===a || v===b || v===c) continue; if(P[v][0]===P[b][0] && P[v][1]===P[b][1]) continue; if(inside(v, a, b, c)){ ok = false; break; } }
        if(ok){ cut = i; break; } }
      if(cut < 0){ let bc = -Infinity; for(let i=0;i<n;i++){ const v = cross(R[(i+n-1)%n], R[i], R[(i+1)%n]); if(v > bc){ bc = v; cut = i; } } }
      out.push([R[(cut+n-1)%n], R[cut], R[(cut+1)%n]]); R.splice(cut, 1); }
    if(R.length===3) out.push([R[0], R[1], R[2]]);
    return out;
  }
  // drop points that lie on a straight run (or repeat the previous point); returns kept indices into Q
  function keepCorners(Q){ let keep = Q.map((_, i)=> i), changed = true;
    while(changed && keep.length > 3){ changed = false; const nk = [];
      for(let k=0;k<keep.length;k++){ const a = Q[keep[(k+keep.length-1)%keep.length]], b = Q[keep[k]], c = Q[keep[(k+1)%keep.length]];
        const ab = Math.hypot(b[0]-a[0], b[1]-a[1]), bc = Math.hypot(c[0]-b[0], c[1]-b[1]), cr = (b[0]-a[0])*(c[1]-b[1]) - (b[1]-a[1])*(c[0]-b[0]);
        const dot = (b[0]-a[0])*(c[0]-b[0]) + (b[1]-a[1])*(c[1]-b[1]);
        if((ab < 1e-9 || bc < 1e-9 || (Math.abs(cr) <= 1e-9*ab*bc && dot > 0)) && keep.length - (k - nk.length) > 3){ changed = true; continue; }   // v3.25: drop every point on a straight run in one pass (was one per pass: slow on long cut outlines)
        nk.push(keep[k]); }
      keep = nk; }
    return keep; }
  // returns triangles as indices into contour then holes; points on straight runs are triangulated around and
  // added back by the caller's restoreDropped()
  function triangulate(contour, holes){
    const kc = keepCorners(contour), kh = holes.map(keepCorners), offs = []; let o = contour.length; holes.forEach(h=>{ offs.push(o); o += h.length; });
    const C = kc.map(i=> contour[i]), H = kh.map((k, j)=> k.map(i=> holes[j][i])), map = kc.concat(...kh.map((k, j)=> k.map(i=> offs[j] + i)));
    const n = C.length + H.reduce((a, h)=> a + h.length, 0), want = n - 2 + 2*H.length;
    let fs = null;
    try{ fs = tri2dRaw(C, H); }catch(e){ fs = null; }
    if(fs){ const used = new Set(); fs.forEach(f=> f.forEach(v=> used.add(v))); if(!(fs.length===want && used.size===n)) fs = null; }
    if(!fs) fs = clipEars(C, H);
    return fs.map(f=> f.map(i=> map[i]));
  }
  function tri2dRaw(contour, holes){
    if(tri2d) return tri2d(contour, holes);
    const V2 = a=> a.map(q=> new THREE.Vector2(q[0], q[1]));
    return THREE.ShapeUtils.triangulateShape(V2(contour), holes.map(V2));
  }
  const inPoly = (x, y, P)=>{ let c = false; for(let i=0, j=P.length-1; i<P.length; j=i++){ const a = P[i], b = P[j]; if(((a[1]>y)!==(b[1]>y)) && (x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1]) + a[0])) c = !c; } return c; };
  const area2 = P=>{ let s = 0; for(let i=0, j=P.length-1; i<P.length; j=i++) s += (P[j][0]+P[i][0])*(P[j][1]-P[i][1]); return s/2; };
  // fill planar loops (vertex ids, all on one plane) with triangles; nested loops become holes
  function capLoops(m, loops, uv, normal){
    const P = loops.map(L=> L.map(v=> uv(v)));
    const depth = P.map((Pi, i)=> P.reduce((n, Pj, j)=> n + (j!==i && inPoly(Pi[0][0], Pi[0][1], Pj) ? 1 : 0), 0));
    const absA = P.map(Pi=> Math.abs(area2(Pi)));
    P.forEach((Pi, i)=>{ if(depth[i] % 2) return;
      const holes = []; P.forEach((Pj, j)=>{ if(depth[j]===depth[i]+1 && inPoly(Pj[0][0], Pj[0][1], Pi)) holes.push(j); });
      const ids = loops[i].concat(...holes.map(j=> loops[j]));
      const fs = restoreDropped(triangulate(Pi, holes.map(j=> P[j])).map(f=> [ids[f[0]], ids[f[1]], ids[f[2]]]), [loops[i]].concat(holes.map(j=> loops[j])));
      if(dbg){ const used = new Set(); fs.forEach(f=> f.forEach(v=> used.add(v))); const n = ids.length; dbg({ where:'cap', loop:i, depth:depth[i], points:loops[i].length, holes:holes.map(j=> loops[j].length), tris:fs.length, want:n - 2 + 2*holes.length, unused:ids.filter(v=> !used.has(v)).length }); }
      addFaces(m, fs, normal); });
    void absA; }
  // cut a closed mesh with the plane x[ax] = c; returns [below, above], both closed
  function slice(m, ax, c){
    const p = m.p.slice(), t = m.t, nV = m.p.length/3, d = new Float64Array(nV);
    for(let i=0;i<nV;i++){ let v = p[3*i+ax] - c; if(Math.abs(v) < 1e-7) v = 1e-7; d[i] = v; }
    const cache = new Map(), K = 4194304;
    const E = (a, b)=>{ const k = a<b ? a*K+b : b*K+a; let i = cache.get(k); if(i!==undefined) return i; const s = d[a]/(d[a]-d[b]);
      p.push(p[3*a]+s*(p[3*b]-p[3*a]), p[3*a+1]+s*(p[3*b+1]-p[3*a+1]), p[3*a+2]+s*(p[3*b+2]-p[3*a+2])); i = p.length/3 - 1; p[3*i+ax] = c; cache.set(k, i); return i; };
    const neg = [], pos = [], seg = [];
    for(let i=0;i<t.length;i+=3){ const v = [t[i], t[i+1], t[i+2]], s = [d[v[0]]>0, d[v[1]]>0, d[v[2]]>0];
      if(s[0]===s[1] && s[1]===s[2]){ (s[0] ? pos : neg).push(v[0], v[1], v[2]); continue; }
      const k = s[0]===s[1] ? 2 : s[0]===s[2] ? 1 : 0, A = v[k], B = v[(k+1)%3], C = v[(k+2)%3], ab = E(A, B), ac = E(A, C);
      const L = s[k] ? pos : neg, O = s[k] ? neg : pos;
      L.push(A, ab, ac); O.push(ab, B, C, ab, C, ac); if(s[k]) seg.push(ac, ab); else seg.push(ab, ac); }   // seg: boundary edges of the lower side, as they run in its triangles
    // chain the cut segments into closed loops
    // follow the directed edges into closed loops (a vertex where two loops touch has two ways out; each is used once)
    const out = new Map(); for(let i=0;i<seg.length;i+=2){ if(!out.has(seg[i])) out.set(seg[i], []); out.get(seg[i]).push(seg[i+1]); }
    const loops = [];
    for(const st of [...out.keys()]){ while(out.get(st) && out.get(st).length){ const L = [st]; let cur = st;
        for(let guard=0; guard<1e6; guard++){ const nb = out.get(cur); if(!nb || !nb.length) break; const nx = nb.shift(); if(nx===st) break; L.push(nx); cur = nx; }
        if(L.length >= 3) loops.push(L); } }
    const u = (ax+1)%3, w = (ax+2)%3, uv = v=> [p[3*v+u], p[3*v+w]];
    const nUp = [0,0,0]; nUp[ax] = 1; const nDn = [0,0,0]; nDn[ax] = -1;
    const mn = { p, t:neg }, mp = { p, t:pos };
    capLoops(mn, loops, uv, nUp); capLoops(mp, loops, uv, nDn);
    return [neg.length ? compact(p, mn.t) : null, pos.length ? compact(p, mp.t) : null];
  }
  // choose cuts so every piece fits the build plate (any axis may go to any plate axis); margin in mm
  const PERMS = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  function planSplit(m, plate, margin){ const b = bbox(m), P = plate.map(v=> Math.max(10, v - 2*margin));
    let best = null; PERMS.forEach(pm=>{ const n = b.size.map((L, i)=> Math.max(1, Math.ceil(L/P[pm[i]] - 1e-9))), tot = n[0]*n[1]*n[2]; if(!best || tot < best.tot) best = { pm, n, tot }; });
    best.cuts = best.n.map((n, i)=>{ const c = []; for(let k=1;k<n;k++) c.push(b.lo[i] + b.size[i]*k/n + 0.0137); return c; });
    if(best.n.some((n, i)=> n > 1 && b.size[i]/n > P[best.pm[i]] - 4)){ best.n = best.n.map((n, i)=> n > 1 && b.size[i]/n > P[best.pm[i]] - 4 ? n + 1 : n); best.tot = best.n[0]*best.n[1]*best.n[2]; best.cuts = best.n.map((n, i)=>{ const c = []; for(let k=1;k<n;k++) c.push(b.lo[i] + b.size[i]*k/n + 0.0137); return c; }); }
    best.plate = P; return best; }
  // a cut that grazes a thin wall can leave a face the triangulator can't close: move it a fraction of a millimetre and retry
  const NUDGE = [0, 0.31, -0.47, 0.83, -1.13, 1.61, -1.97];
  function sliceSafe(q, ax, c){ const okIn = watertight(q).ok; let first = null;
    for(const dc of NUDGE){ const r = slice(q, ax, c + dc); if(!first) first = r; if(!okIn || r.every(x=> !x || watertight(x).ok)) return r; }
    return first; }
  // move a cut (within ±2 mm) to where it passes furthest from any vertex, so it makes no sliver triangles
  function clearCut(m, ax, c){ const xs = []; for(let i=ax;i<m.p.length;i+=3) if(Math.abs(m.p[i]-c) < 2.5) xs.push(m.p[i]); if(!xs.length) return c;
    xs.sort((a, b)=> a - b); let best = c, bd = -1;
    for(let k=-40;k<=40;k++){ const x = c + k*0.05; let lo = 0, hi = xs.length; while(lo < hi){ const mid = (lo + hi) >> 1; if(xs[mid] < x) lo = mid + 1; else hi = mid; }
      const d = Math.min(lo < xs.length ? xs[lo] - x : Infinity, lo > 0 ? x - xs[lo-1] : Infinity); if(d > bd + 1e-9){ bd = d; best = x; } }
    return best; }
  function split(m, pl){ let parts = [m];
    for(let ax=0; ax<3; ax++) pl.cuts[ax].forEach(c0=>{ const c = clearCut(m, ax, c0); const nx = []; parts.forEach(q=>{ const b = bbox(q); if(c <= b.lo[ax] || c >= b.hi[ax]){ nx.push(q); return; } sliceSafe(q, ax, c).forEach(r=>{ if(r) nx.push(r); }); }); parts = nx; });
    const out = []; parts.forEach(q=> pieces(q).forEach(r=>{ if(r.t.length) out.push(r); })); return out; }
  const fits = (m, pl)=>{ if(!pl) return true; const s = bbox(m).size; return s.every((L, i)=> L <= pl.plate[pl.pm[i]] + 1e-6); };

  // ---------- generators ----------
  // revolve a closed (r, z) profile about the z axis; r = 0 points become poles
  function revolve(prof, N){ prof = prof.filter((q, i)=> i===0 || Math.hypot(q[0]-prof[i-1][0], q[1]-prof[i-1][1]) > 1e-4); while(prof.length > 3 && Math.hypot(prof[0][0]-prof[prof.length-1][0], prof[0][1]-prof[prof.length-1][1]) <= 1e-4) prof.pop();
    const m = Mk(), rings = prof.map(([r, z])=>{ if(r < 1e-6){ const i = V(m, 0, 0, z); return new Array(N).fill(i); } const a = []; for(let j=0;j<N;j++){ const f = 2*PI*j/N; a.push(V(m, r*Math.cos(f), r*Math.sin(f), z)); } return a; });
    for(let i=0;i<prof.length;i++){ const A = rings[i], B = rings[(i+1)%prof.length]; for(let j=0;j<N;j++){ const j2 = (j+1)%N; T(m, A[j], A[j2], B[j2]); T(m, A[j], B[j2], B[j]); } }
    return orient(m); }
  const dedupe = P=> P.filter((q, i)=> i===0 || Math.hypot(q[0]-P[i-1][0], q[1]-P[i-1][1]) > 1e-4);
  // offset an open (r, z) curve by t along n = (−dz, dr)
  function offsetCurve(P, t){ const n = P.length; return P.map((q, i)=>{ const a = P[Math.max(0, i-1)], b = P[Math.min(n-1, i+1)]; let dr = b[0]-a[0], dz = b[1]-a[1]; const L = Math.hypot(dr, dz) || 1; return [q[0] - dz/L*t, q[1] + dr/L*t]; }); }
  const lerp2 = (a, b, s)=> [a[0]+(b[0]-a[0])*s, a[1]+(b[1]-a[1])*s];
  // clip a curve to z >= z0 (from its start) and r >= 0 (to its end)
  function clipCurve(P, z0){ let i = P.findIndex(q=> q[1] >= z0); if(i < 0) return []; let out = i>0 ? [lerp2(P[i-1], P[i], (z0-P[i-1][1])/(P[i][1]-P[i-1][1]))] : []; out = out.concat(P.slice(i));
    const j = out.findIndex(q=> q[0] < 0); if(j > 0){ out = out.slice(0, j).concat([lerp2(out[j-1], out[j], out[j-1][0]/(out[j-1][0]-out[j][0]))]); out[out.length-1][0] = 0; } return out; }
  const pappus = P=>{ let s = 0; for(let i=0;i<P.length;i++){ const a = P[i], b = P[(i+1)%P.length]; s += (a[0]+b[0])*(a[0]*b[1]-b[0]*a[1]); } return Math.abs(PI/3*s); };   // volume of a revolved (r,z) polygon
  // closed enclosure from an outer (r, z) curve starting at the front ring (z = 0) and running to the back; hole radius rh in a front plate tf thick
  function encRevolve(outer, t, tf, rh, N){
    outer = dedupe(outer); if(outer[outer.length-1][0] > 1e-6) outer.push([0, outer[outer.length-1][1]]);
    let inner = clipCurve(offsetCurve(outer, t), tf); inner = dedupe(inner);
    if(inner.length < 3) return { err:'The wall is thicker than the shape: make it bigger or the wall thinner.' };
    const zf = inner[0][1], rif = inner[0][0];
    if(!(rh < rif - 1)) return { err:`The driver cut-out (Ø${Math.round(2*rh)} mm) is wider than the inside of the front (Ø${Math.round(2*rif)} mm).` };
    if(!(rh < outer[0][0] - 2)) return { err:'The driver cut-out is wider than the flat front ring.' };
    if(inner[inner.length-1][0] > 1e-6) inner.push([0, inner[inner.length-1][1]]);
    const prof = [[rh, 0]].concat(outer, inner.slice().reverse(), [[rh, zf]]);
    const cav = pappus([[0, zf]].concat(inner));
    return { mesh:revolve(prof, N), cavity:cav, zf };
  }
  // rounded rectangle, K points per corner, centred, CCW
  function rrect(w, h, r, K, cx, cy){ r = Math.max(0.3, Math.min(r, w/2 - 0.05, h/2 - 0.05)); const x0 = w/2 - r, y0 = h/2 - r, o = [];
    [[x0, y0, 0], [-x0, y0, PI/2], [-x0, -y0, PI], [x0, -y0, 1.5*PI]].forEach(([x, y, a0])=>{ for(let i=0;i<K;i++){ const a = a0 + (PI/2)*i/(K-1); o.push([(cx||0) + x + r*Math.cos(a), (cy||0) + y + r*Math.sin(a)]); } });
    return o; }
  const circ = (r, n, cx, cy)=>{ const o = []; for(let j=0;j<n;j++){ const f = 2*PI*j/n; o.push([(cx||0) + r*Math.cos(f), (cy||0) + r*Math.sin(f)]); } return o; };
  const rrArea = (w, h, r)=> w*h - (4 - PI)*r*r;
  // loft of planar rounded-rect sections (front z = 0, back z = D): outer [{z,w,h,r}], inner likewise; front plate hole {x,y,r}
  function loftSolid(outer, inner, hole, K, NH){
    const m = Mk(); const ring = sec=> secPts(sec, K).map(([x, y])=> V(m, x, y, sec.z));
    const O = outer.map(ring), I = inner.map(ring), NP = O[0].length;
    const strip = (A, B, sgn)=>{ for(let j=0;j<NP;j++){ const j2 = (j+1)%NP; T(m, A[j], A[j2], B[j2], (x, y)=> [sgn*x, sgn*y, 0]); T(m, A[j], B[j2], B[j], (x, y)=> [sgn*x, sgn*y, 0]); } };
    for(let i=0;i+1<O.length;i++) strip(O[i], O[i+1], 1);
    for(let i=0;i+1<I.length;i++) strip(I[i], I[i+1], -1);
    if(Array.isArray(hole) && hole.length > 1) return loftSolidN(m, O, I, outer, inner, hole, K, NH);   // v0.388
    if(Array.isArray(hole)) hole = hole[0];
    const z0 = outer[0].z, zi = inner[0].z, hc = circ(hole.r, NH, hole.x, hole.y);
    const H0 = hc.map(([x, y])=> V(m, x, y, z0)), H1 = hc.map(([x, y])=> V(m, x, y, zi));
    const face = (ids, pts2, holeIds, hole2, n)=>{ const all = holeIds ? ids.concat(holeIds) : ids; addFaces(m, restoreDropped(triangulate(pts2, hole2 ? [hole2] : []).map(f=> [all[f[0]], all[f[1]], all[f[2]]]), holeIds ? [ids, holeIds] : [ids]), n); };
    const pts = sec=> secPts(sec, K);
    face(O[0], pts(outer[0]), H0, hc, [0,0,-1]); face(I[0], pts(inner[0]), H1, hc, [0,0,1]);
    for(let j=0;j<NH;j++){ const j2 = (j+1)%NH; const ex = (x, y)=> [hole.x - x, hole.y - y, 0]; T(m, H0[j], H0[j2], H1[j2], ex); T(m, H0[j], H1[j2], H1[j], ex); }
    const lo = outer.length-1, li = inner.length-1;
    face(O[lo], pts(outer[lo]), null, null, [0,0,1]); face(I[li], pts(inner[li]), null, null, [0,0,-1]);
    let cav = 0; for(let i=0;i+1<inner.length;i++){ const a = inner[i], b = inner[i+1]; cav += (secArea(a) + secArea(b))/2*(b.z - a.z); }
    return { mesh:m, cavity:cav };
  }
  // v0.388 a loft with several round holes through its front (a box with a woofer, midrange and tweeter)
  function loftSolidN(m, O, I, outer, inner, holes, K, NH){
    const z0 = outer[0].z, zi = inner[0].z, pts = sec=> secPts(sec, K);
    const HS = holes.map(h=>{ const hc = circ(h.r, NH, h.x, h.y); return { h, hc, H0:hc.map(([x, y])=> V(m, x, y, z0)), H1:hc.map(([x, y])=> V(m, x, y, zi)) }; });
    faceHoles(m, O[0], pts(outer[0]), HS.map(q=> ({ ids:q.H0, pts2:q.hc })), [0,0,-1]);
    faceHoles(m, I[0], pts(inner[0]), HS.map(q=> ({ ids:q.H1, pts2:q.hc })), [0,0,1]);
    HS.forEach(q=>{ for(let j=0;j<NH;j++){ const j2 = (j+1)%NH, ex = (x, y)=> [q.h.x - x, q.h.y - y, 0]; T(m, q.H0[j], q.H0[j2], q.H1[j2], ex); T(m, q.H0[j], q.H1[j2], q.H1[j], ex); } });
    const lo = outer.length-1, li = inner.length-1;
    faceHoles(m, O[lo], pts(outer[lo]), [], [0,0,1]); faceHoles(m, I[li], pts(inner[li]), [], [0,0,-1]);
    let cav = 0; for(let i=0;i+1<inner.length;i++){ const a = inner[i], b = inner[i+1]; cav += (secArea(a) + secArea(b))/2*(b.z - a.z); }
    return { mesh:orient(m), cavity:cav };
  }
  // tube swept along a frame list: frames [{P,N,B,T}] for outer and inner, radii ro / ri per frame; start plate with hole rh; end 'open' or 'closed'
  function tubeSweep(Fo, ro, Fi, ri, rh, end, M){
    const m = Mk(), cen = [];
    const ring = (F, r)=>{ const a = []; for(let j=0;j<M;j++){ const f = 2*PI*j/M, c = Math.cos(f)*r, s = Math.sin(f)*r; a.push(V(m, F.P[0]+c*F.N[0]+s*F.B[0], F.P[1]+c*F.N[1]+s*F.B[1], F.P[2]+c*F.N[2]+s*F.B[2])); cen.push(F.P); } return a; };
    const O = Fo.map((F, i)=> ring(F, ro[i])), I = Fi.map((F, i)=> ring(F, ri[i]));
    const exOut = sgn=> (v=> { const c = cen[v]; return (x, y, z)=> [sgn*(x-c[0]), sgn*(y-c[1]), sgn*(z-c[2])]; });
    // one winding per surface, decided on its first strip (a per-triangle guess can flip where a tight bend folds the surface)
    const wind = (A, B, sgn)=>{ const tmp = { p:m.p, t:[] }; T(tmp, A[0], A[1], B[1], exOut(sgn)(A[0])); return tmp.t.length && tmp.t[1]===A[1]; };
    const strips = (R_, sgn)=>{ if(R_.length < 2) return; const fw = wind(R_[0], R_[1], sgn);
      for(let i=0;i+1<R_.length;i++){ const A = R_[i], B = R_[i+1]; for(let j=0;j<M;j++){ const j2 = (j+1)%M; if(fw){ m.t.push(A[j], A[j2], B[j2], A[j], B[j2], B[j]); } else { m.t.push(A[j], B[j2], A[j2], A[j], B[j], B[j2]); } } } };
    strips(O, 1); strips(I, -1);
    const neg = v=> [-v[0], -v[1], -v[2]];
    const H0 = ring(Fo[0], rh), H1 = ring(Fi[0], rh);
    const annul = (A, B, n)=>{ for(let j=0;j<M;j++){ const j2 = (j+1)%M; T(m, A[j], A[j2], B[j2], n); T(m, A[j], B[j2], B[j], n); } };
    annul(O[0], H0, neg(Fo[0].T)); annul(I[0], H1, Fi[0].T);
    strips([H0, H1], -1);
    const lo = O.length-1, li = I.length-1;
    if(end==='open') annul(O[lo], I[li], Fo[lo].T);
    else { const fan = (A, F, n)=>{ const c = V(m, F.P[0], F.P[1], F.P[2]); for(let j=0;j<M;j++) T(m, A[j], A[(j+1)%M], c, n); }; fan(O[lo], Fo[lo], Fo[lo].T); fan(I[li], Fi[li], neg(Fi[li].T)); }
    return orient(m);
  }

  // ---------- v3.25: cuts that keep a region (the driver mount) whole ----------
  // cuts along one axis so every piece is at most P long and no cut falls inside F = [a, b]; null if F itself is longer than P
  function axisCuts(lo, hi, P, F){
    const L = hi - lo, even = n=>{ const c = []; for(let k=1;k<n;k++) c.push(lo + L*k/n + 0.0137); return c; };
    const nMin = Math.max(1, Math.ceil(L/P - 1e-9));
    if(!F) return even(nMin);
    const a = Math.max(lo, F[0]), b = Math.min(hi, F[1]);
    if(!(b > a)) return even(nMin);
    if(b - a > P) return null;
    for(let n=nMin; n<=nMin+1; n++){ const c = even(n); if(c.every(x=> x < a || x > b)) return c; }
    // the piece holding F spans [s0, s0 + P] (clipped); the rest either side is split evenly
    let best = null; const st0 = Math.max(lo, b - P), st1 = a, steps = 200;
    for(let i=0;i<=steps;i++){ let s0 = st0 + (st1 - st0)*i/steps, e0 = Math.min(hi, s0 + P);
      if(s0 - lo < 8){ s0 = lo; e0 = Math.min(hi, lo + P); } if(hi - e0 < 8){ e0 = hi; s0 = Math.max(lo, hi - P); }
      if(s0 > a || e0 < b) continue;
      const nl = s0 > lo ? Math.ceil((s0 - lo)/P - 1e-9) : 0, nr = e0 < hi ? Math.ceil((hi - e0)/P - 1e-9) : 0;
      const score = (nl + 1 + nr)*1e6 + Math.abs((s0 + e0)/2 - (a + b)/2);
      if(!best || score < best.score) best = { score, s0, e0, nl, nr }; }
    if(!best) return null;
    const c = []; for(let k=1;k<best.nl;k++) c.push(lo + (best.s0 - lo)*k/best.nl); if(best.nl) c.push(best.s0);
    if(best.nr) c.push(best.e0); for(let k=1;k<best.nr;k++) c.push(best.e0 + (hi - best.e0)*k/best.nr);
    return c; }
  // like planSplit, but no cut passes through the box keep {lo:[x,y,z], hi:[x,y,z]} (3 mm allowance for the cut nudges)
  function planSplitKeep(m, plate, margin, keep){
    const base = planSplit(m, plate, margin); if(!keep) return base;
    const b = bbox(m), P = plate.map(v=> Math.max(10, v - 2*margin));
    let best = null;
    PERMS.forEach(pm=>{ let ok = true; const cuts = [0,1,2].map(i=>{ const F = [keep.lo[i] - 3, keep.hi[i] + 3], c = axisCuts(b.lo[i], b.hi[i], P[pm[i]] - 4, F);
        if(c) return c; ok = false; return axisCuts(b.lo[i], b.hi[i], P[pm[i]] - 4, null); });
      const n = cuts.map(c=> c.length + 1), tot = n[0]*n[1]*n[2], score = tot + (ok ? 0 : 1e6);
      if(!best || score < best.score) best = { score, pm, n, tot, cuts, keepOk:ok }; });
    return { pm:best.pm, n:best.n, tot:best.tot, cuts:best.cuts, plate:P, keepOk:best.keepOk, keep }; }

  // ---------- v3.25: enclosure with a channel (port or transmission line) coiled inside its side wall ----------
  // Rounded-rectangle ring sampled at a fixed index layout (K points per corner, sx / sy points along the straight sides),
  // so rings of any size or inset line up point for point.
  function rrPts(w, h, r, K, sx, sy){ r = Math.max(0.3, Math.min(r, w/2 - 0.05, h/2 - 0.05)); const x0 = w/2 - r, y0 = h/2 - r, o = [];
    const C = [[x0, y0, 0], [-x0, y0, PI/2], [-x0, -y0, PI], [x0, -y0, 1.5*PI]], S = [sx, sy, sx, sy];
    C.forEach(([x, y, a0], q)=>{ for(let i=0;i<K;i++){ const a = a0 + (PI/2)*i/(K-1); o.push([x + r*Math.cos(a), y + r*Math.sin(a)]); }
      const ae = a0 + PI/2, p0 = [x + r*Math.cos(ae), y + r*Math.sin(ae)], nx = C[(q+1)%4], p1 = [nx[0] + r*Math.cos(nx[2]), nx[1] + r*Math.sin(nx[2])];
      for(let i=1;i<=S[q];i++){ const f = i/(S[q]+1); o.push([p0[0] + (p1[0]-p0[0])*f, p0[1] + (p1[1]-p0[1])*f]); } });
    return o; }
  // one point of rrPts (same layout) without building the whole ring
  function rrPt(w, h, r, K, sx, sy, j){ r = Math.max(0.3, Math.min(r, w/2 - 0.05, h/2 - 0.05)); const x0 = w/2 - r, y0 = h/2 - r;
    const C = [[x0, y0, 0], [-x0, y0, PI/2], [-x0, -y0, PI], [x0, -y0, 1.5*PI]], S = [sx, sy, sx, sy];
    let q = 0; while(j >= K + S[q]){ j -= K + S[q]; q++; } const [x, y, a0] = C[q];
    if(j < K){ const a = a0 + (PI/2)*j/(K-1); return [x + r*Math.cos(a), y + r*Math.sin(a)]; }
    const ae = a0 + PI/2, p0 = [x + r*Math.cos(ae), y + r*Math.sin(ae)], nx = C[(q+1)%4], p1 = [nx[0] + r*Math.cos(nx[2]), nx[1] + r*Math.sin(nx[2])], f = (j - K + 1)/(S[q] + 1);
    return [p0[0] + (p1[0]-p0[0])*f, p0[1] + (p1[1]-p0[1])*f]; }
  // Builds the closed solid. o:
  //   NP                     points per ring (all rings and the wall grid share the same index layout, j = 0 at the same place)
  //   P(j, s, n)             point of the wall family: j ring index, s along the shape (front -> back), n inset from the outside
  //   outerPre / outerPost   outer rings (arrays of NP [x,y,z]) in front of and behind the channel zone, front -> back
  //   innerPre / innerPost   inner (cavity) rings likewise
  //   sOP, sOQ, sIP, sIQ      the s of the outer / inner rings next to the zone (last before, first after)
  //   outerEnd / innerEnd    {pole:[x,y,z]} or {cap:true} (flat, triangulated) closing the back
  //   front(m, O0, I0)       adds the front plate between the first outer and inner rings (vertex ids)
  //   zone {sA, pitch, rows, Kr, lev:[0, so, so+g, T], kc, hr, J0, Jend, nIn, nOut}  (band over unwrapped columns J0 .. Jend-1)
  // The wall zone is a grid of cells (j around, k along, three layers through the wall) whose rows follow the helix:
  // s(j, k) = sA + pitch·j/NP + k·pitch/rows, so one lap climbs exactly `rows` rows. The channel is a band of hr rows
  // that climbs one lap per NP columns; it opens to the outside over its first nOut columns and into the cavity over
  // its last nIn. The surface is the boundary of the solid cells, so it is closed by construction.
  function ventBody(o){
    const m = Mk(), NP = o.NP, Z = o.zone, rows = Z.rows, Kr = Z.Kr, dz = Z.pitch/rows;
    const ring = R=> R.map(q=> V(m, q[0], q[1], q[2]));
    const vmap = new Map();
    const sOf = (j, k)=> Z.sA + Z.pitch*j/NP + k*dz;
    const vid = (j, k, l)=>{ if(j >= NP){ j -= NP; k += rows; } const key = (k*NP + j)*4 + l; let v = vmap.get(key); if(v===undefined){ const q = o.P(j, sOf(j, k), Z.lev[l]); v = V(m, q[0], q[1], q[2]); vmap.set(key, v); } return v; };
    const exists = (j, k)=> j >= 0 && j < NP && k >= 0 && k < Kr && (j < NP-1 || k + rows < Kr);
    const norm = (j, k)=> j < 0 ? [j + NP, k - rows] : j >= NP ? [j - NP, k + rows] : [j, k];
    const band = new Set(), outl = new Set(), inl = new Set(), key2 = (j, k)=> k*NP + j;
    for(let J=Z.J0; J<Z.Jend; J++){ const j = J % NP, L = Math.floor(J/NP); for(let r=0;r<Z.hr;r++){ const k = Z.kc + rows*L + r, kk = key2(j, k); band.add(kk); if(Z.swap ? J >= Z.Jend - Z.nOut : J < Z.J0 + Z.nOut) outl.add(kk); if(Z.swap ? J < Z.J0 + Z.nIn : J >= Z.Jend - Z.nIn) inl.add(kk); } }
    const solid = (j, k, lay)=>{ const kk = key2(j, k); return lay===1 ? !band.has(kk) : lay===0 ? !outl.has(kk) : !inl.has(kk); };
    // quad from four [j,k,l] corners; index-space normal opposite the outward direction (the index frame maps left-handed)
    const quad = (c)=>{ const v = c.map(q=> vid(q[0], q[1], q[2])); m.t.push(v[0], v[1], v[2], v[0], v[2], v[3]); };
    for(let k=0;k<Kr;k++) for(let j=0;j<NP;j++){ if(!exists(j, k)) continue;
      for(let lay=0; lay<3; lay++){ if(!solid(j, k, lay)) continue;
        // ±l
        if(lay===0 || !solid(j, k, lay-1)) quad([[j,k,lay],[j+1,k,lay],[j+1,k+1,lay],[j,k+1,lay]]);
        if(lay===2 || !solid(j, k, lay+1)) quad([[j,k,lay+1],[j,k+1,lay+1],[j+1,k+1,lay+1],[j+1,k,lay+1]]);
        // ±j (X = j, Y = k, Z = l)
        const nl = norm(j-1, k), nr = norm(j+1, k);
        if(exists(nl[0], nl[1]) && !solid(nl[0], nl[1], lay)) quad([[j,k,lay],[j,k+1,lay],[j,k+1,lay+1],[j,k,lay+1]]);
        if(exists(nr[0], nr[1]) && !solid(nr[0], nr[1], lay)) quad([[j+1,k,lay],[j+1,k,lay+1],[j+1,k+1,lay+1],[j+1,k+1,lay]]);
        // ±k (X = k, Y = l, Z = j)
        if(exists(j, k-1) && !solid(j, k-1, lay)) quad([[j,k,lay],[j,k,lay+1],[j+1,k,lay+1],[j+1,k,lay]]);
        if(exists(j, k+1) && !solid(j, k+1, lay)) quad([[j,k+1,lay],[j+1,k+1,lay],[j+1,k+1,lay+1],[j,k+1,lay+1]]); } }
    // open boundary loops of the zone at one level: bottom = row 0 then down column 0 from row `rows`; top = row Kr then down column NP-1
    // c = order around the loop (closing at NP), a = which ring column the node sits on (to avoid flat triangles)
    const botLoop = l=>{ const ids = [], c = [], a = []; for(let j=0;j<NP;j++){ ids.push(vid(j, 0, l)); c.push(j); a.push(j); } for(let k=rows;k>=1;k--){ ids.push(vid(0, k, l)); c.push(NP); a.push(0); } return { ids, c, a }; };
    const topLoop = l=>{ const ids = [], c = [], a = []; for(let j=0;j<NP;j++){ ids.push(vid(j, Kr, l)); c.push(j); a.push(j); } for(let k=Kr-1;k>=Kr-rows;k--){ ids.push(vid(NP-1, k, l)); c.push(NP); a.push(NP-1); } return { ids, c, a }; };
    const asLoop = R=> ({ ids:R, c:R.map((_, j)=> j), a:R.map((_, j)=> j) });
    // strip between two closed loops A (earlier in sequence) and B, merged by their around-coordinate (each closes at NP)
    const merge = (A, B)=>{ const nA = A.ids.length, nB = B.ids.length; let ia = 0, ib = 0;
      const cA = i=> i >= nA ? NP : A.c[i], cB = i=> i >= nB ? NP : B.c[i], aA = i=> A.a[i % nA], aB = i=> B.a[i % nB];
      while(ia < nA || ib < nB){ let advA = ib >= nB || (ia < nA && cA(ia+1) < cB(ib+1));
        if(ia < nA && ib < nB && cA(ia+1)===cB(ib+1)){ const c0 = cA(ia+1), fl = (x, y, z)=> x===y && y===z;
          // a choice is bad if its triangle is flat, or if it finishes one side and leaves a flat fan for the other
          const fan = (ap, L, a, i0, nL)=>{ for(let i=i0;i<nL;i++) if(fl(ap, a(i), a(i+1))) return true; return false; };
          const badA = fl(aA(ia), aA(ia+1), aB(ib)) || (ia+1===nA && fan(aA(0), B, aB, ib, nB)), badB = fl(aA(ia), aB(ib+1), aB(ib)) || (ib+1===nB && fan(aB(0), A, aA, ia, nA));
          if(badA !== badB) advA = badB; else { let rA = 0, rB = 0; for(let i=ia+1;i<=nA && cA(i)===c0;i++) rA++; for(let i=ib+1;i<=nB && cB(i)===c0;i++) rB++; advA = rA >= rB; } }
        if(advA){ m.t.push(A.ids[ia % nA], A.ids[(ia+1) % nA], B.ids[ib % nB]); ia++; }
        else { m.t.push(A.ids[ia % nA], B.ids[(ib+1) % nB], B.ids[ib % nB]); ib++; } } };
    // transition between a ring (at s = sR) and the zone's helical bottom (top = false) or top row, filled column by column with nodes
    // every ~dz so no long flat facets cut across a curved wall. The seam column carries the zone's one-lap step.
    const ramp = (R, sR, l, top, rev)=>{ const lev = Z.lev[l];
      const col = j=>{ const kz = top ? Kr : 0, s1 = sOf(j, kz), n = Math.max(0, Math.ceil(Math.abs(s1 - sR)/dz) - 1), mid = [];
        for(let i=1;i<=n;i++){ const sv = top ? s1 + (sR - s1)*i/(n+1) : sR + (s1 - sR)*i/(n+1), q = o.P(j, sv, lev); mid.push(V(m, q[0], q[1], q[2])); }
        return top ? [vid(j, kz, l)].concat(mid, [R[j]]) : [R[j]].concat(mid, [vid(j, kz, l)]); };
      const cols = []; for(let j=0;j<NP;j++) cols.push(col(j));
      // chains are ordered along the shape (front -> back); the s of each node is known from how it was made
      const chain = (j, ext)=>{ const L = cols[j].slice(), S = [];
        const kz = top ? Kr : 0, s1 = sOf(j, kz), n = L.length - 2;
        for(let i=0;i<L.length;i++) S.push(top ? (i===0 ? s1 : i===L.length-1 ? sR : s1 + (sR - s1)*i/(n+1)) : (i===0 ? sR : i===L.length-1 ? s1 : sR + (s1 - sR)*i/(n+1)));
        if(ext==='bot'){ for(let k=1;k<=rows;k++){ L.push(vid(0, k, l)); S.push(sOf(0, k)); } }
        if(ext==='top'){ const L2 = [], S2 = []; for(let k=Kr-rows;k<Kr;k++){ L2.push(vid(NP-1, k, l)); S2.push(sOf(NP-1, k)); } return { L:L2.concat(L), S:S2.concat(S) }; }
        return { L, S }; };
      for(let j=0;j<NP;j++){ const a = chain(j, top && j===NP-1 ? 'top' : null), b = j===NP-1 ? chain(0, top ? null : 'bot') : chain(j+1, null);
        let ia = 0, ib = 0; const na = a.L.length, nb = b.L.length;
        while(ia < na-1 || ib < nb-1){ const advB = ia >= na-1 || (ib < nb-1 && b.S[ib+1] <= a.S[ia+1]);
          let t3 = advB ? [a.L[ia], b.L[ib], b.L[ib+1]] : [a.L[ia], b.L[ib], a.L[ia+1]]; if(advB) ib++; else ia++;
          if(rev) t3 = [t3[0], t3[2], t3[1]];
          m.t.push(t3[0], t3[1], t3[2]); } } };
    const OP = o.outerPre.map(ring), OQ = o.outerPost.map(ring), IP = o.innerPre.map(ring), IQ = o.innerPost.map(ring);
    // outer surface, front -> back
    for(let i=0;i+1<OP.length;i++) merge(asLoop(OP[i]), asLoop(OP[i+1]));
    ramp(OP[OP.length-1], o.sOP, 0, false, false); ramp(OQ[0], o.sOQ, 0, true, false);
    for(let i=0;i+1<OQ.length;i++) merge(asLoop(OQ[i]), asLoop(OQ[i+1]));
    // inner surface runs back -> front in the same winding sense
    for(let i=IQ.length-1;i>0;i--) merge(asLoop(IQ[i]), asLoop(IQ[i-1]));
    ramp(IQ[0], o.sIQ, 3, true, true); ramp(IP[IP.length-1], o.sIP, 3, false, true);
    for(let i=IP.length-1;i>0;i--) merge(asLoop(IP[i]), asLoop(IP[i-1]));
    // back closures
    const close = (R, end, n)=>{ if(end.pole){ const c = V(m, end.pole[0], end.pole[1], end.pole[2]); for(let j=0;j<NP;j++) T(m, R[j], R[(j+1)%NP], c, n); }
      else { const pts2 = R.map(v=> [m.p[3*v], m.p[3*v+1]]); addFaces(m, restoreDropped(triangulate(pts2, []).map(f=> [R[f[0]], R[f[1]], R[f[2]]]), [R]), n); } };
    close(OQ[OQ.length-1], o.outerEnd, [0,0,1]); close(IQ[IQ.length-1], o.innerEnd, [0,0,-1]);
    o.front(m, OP[0], IP[0], (A, B)=> merge(asLoop(A), asLoop(B)));
    return orient(m); }
  // helper used by the front plates: planar face from an outline (vertex ids, 2D points) with an optional hole
  function planarFace(m, ids, pts2, holeIds, hole2, n){ const all = holeIds ? ids.concat(holeIds) : ids; addFaces(m, restoreDropped(triangulate(pts2, hole2 ? [hole2] : []).map(f=> [all[f[0]], all[f[1]], all[f[2]]]), holeIds ? [ids, holeIds] : [ids]), n); }

  // ---------- v3.26: round / slot port tubes through a flat face ----------
  // planar face: outline (vertex ids + 2D points) with any number of holes [{ids, pts2}]
  function faceHoles(m, ids, pts2, holes, n){ const all = ids.concat(...holes.map(h=> h.ids)); addFaces(m, restoreDropped(triangulate(pts2, holes.map(h=> h.pts2)).map(f=> [all[f[0]], all[f[1]], all[f[2]]]), [ids].concat(holes.map(h=> h.ids))), n); }
  // port profile (2D, centred): round = circle, slot = rounded rectangle; `grow` widens it by the tube wall
  function portProfile(pt, grow, NH){ return pt.shape==='slot' ? rrPts(pt.w + 2*grow, pt.h + 2*grow, Math.max(1, pt.rc + grow), Math.max(3, Math.round(NH/8)), 2, 2) : circ(pt.r + grow, NH); }
  // tube from a hole in a flat plate: c = hole centre on the outer face, n = unit normal into the box, u/v = in-plane axes,
  // onOuter(x2,y2) / onInner(x2,y2) map plate coordinates to 3D points on the outer / inner face (the faces may be slanted),
  // L = bore length measured from the outer face along n. Returns the hole rings for the two faces.
  function portTube(m, pt, NH, onOuter, onInner, n, L, tw){
    const P0 = portProfile(pt, 0, NH), P1 = portProfile(pt, tw, NH), NP = P0.length;
    const Ho = P0.map(([x, y])=> onOuter(x, y)), Hi = P1.map(([x, y])=> onInner(x, y));
    const at = (q, d)=> [q[0] + n[0]*d, q[1] + n[1]*d, q[2] + n[2]*d];
    // the bore and outer surface end on one plane, L along n from the hole centre
    const c0 = onOuter(0, 0), endAt = q=>{ const dd = L - ((q[0]-c0[0])*n[0] + (q[1]-c0[1])*n[1] + (q[2]-c0[2])*n[2]); return at(q, dd); };
    const ids = Q=> Q.map(q=> V(m, q[0], q[1], q[2]));
    const HoI = ids(Ho), HiI = ids(Hi), Eb = ids(Ho.map(endAt)), Eo = ids(Hi.map(endAt));
    const cAx = (x, y, z)=>{ const d = (x-c0[0])*n[0] + (y-c0[1])*n[1] + (z-c0[2])*n[2]; return [c0[0] + n[0]*d, c0[1] + n[1]*d, c0[2] + n[2]*d]; };
    const inward = (x, y, z)=>{ const a = cAx(x, y, z); return [a[0]-x, a[1]-y, a[2]-z]; }, outward = (x, y, z)=>{ const a = cAx(x, y, z); return [x-a[0], y-a[1], z-a[2]]; };
    for(let j=0;j<NP;j++){ const j2 = (j+1)%NP;
      T(m, HoI[j], HoI[j2], Eb[j2], inward); T(m, HoI[j], Eb[j2], Eb[j], inward);      // bore
      T(m, HiI[j], HiI[j2], Eo[j2], outward); T(m, HiI[j], Eo[j2], Eo[j], outward);    // outside of the tube, in the box
      T(m, Eb[j], Eb[j2], Eo[j2], n); T(m, Eb[j], Eo[j2], Eo[j], n); }                  // the tube's open end
    return { outer:{ ids:HoI, pts2:P0 }, inner:{ ids:HiI, pts2:P1 } }; }
  // rounded / tapered box (loftSolid) with a port tube through the front, the back or the bottom.
  // port {shape, r | w,h,rc, tw, L, exit:'front'|'back'|'bottom', x, y (front/back), zc (bottom), plane(z) -> y of the outer / inner bottom}
  function loftPorted(outer, inner, hole, K, NH, port){
    const m = Mk(); const ring = sec=> secPts(sec, K).map(([x, y])=> V(m, x, y, sec.z));
    const O = outer.map(ring), I = inner.map(ring), NP = O[0].length, jA = 3*K - 1 + (outer[0].wz ? SEC_SY : 0);
    const flatO = outer.map(q=> !!q.flat), flatI = inner.map(q=> !!q.flat);
    const skip = (flat, i, j)=> port.exit==='bottom' && j===jA && flat[i] && flat[i+1];
    const strip = (R, flat, i, sgn)=>{ const A = R[i], B = R[i+1]; for(let j=0;j<NP;j++){ if(skip(flat, i, j)) continue; const j2 = (j+1)%NP; T(m, A[j], A[j2], B[j2], (x, y)=> [sgn*x, sgn*y, 0]); T(m, A[j], B[j2], B[j], (x, y)=> [sgn*x, sgn*y, 0]); } };
    for(let i=0;i+1<O.length;i++) strip(O, flatO, i, 1);
    for(let i=0;i+1<I.length;i++) strip(I, flatI, i, -1);
    const z0 = outer[0].z, zi = inner[0].z, HS = (Array.isArray(hole) ? hole : [hole]).map(h=>{ const hc = circ(h.r, NH, h.x, h.y); return { h, hc, H0:hc.map(([x, y])=> V(m, x, y, z0)), H1:hc.map(([x, y])=> V(m, x, y, zi)) }; });   // v0.388 one or more driver holes
    const pts = sec=> secPts(sec, K), lo = outer.length-1, li = inner.length-1, n = port.exit==='front' ? [0,0,1] : port.exit==='back' ? [0,0,-1] : [0,1,0];
    let tube = null;
    if(port.exit==='front') tube = portTube(m, port, NH, (x, y)=> [port.x + x, port.y + y, z0], (x, y)=> [port.x + x, port.y + y, zi], n, port.L, port.tw);
    if(port.exit==='back') tube = portTube(m, port, NH, (x, y)=> [port.x - x, port.y + y, outer[lo].z], (x, y)=> [port.x - x, port.y + y, inner[li].z], n, port.L, port.tw);
    if(port.exit==='bottom') tube = portTube(m, port, NH, (x, y)=> [x, port.yo(port.zc + y), port.zc + y], (x, y)=> [x, port.yi(port.zc + y), port.zc + y], n, port.L, port.tw);
    const T2 = (ids, P, extra, nn)=> faceHoles(m, ids, P, extra, nn);
    T2(O[0], pts(outer[0]), HS.map(q=> ({ ids:q.H0, pts2:q.hc })).concat(port.exit==='front' ? [{ ids:tube.outer.ids, pts2:tube.outer.pts2.map(([x, y])=> [port.x + x, port.y + y]) }] : []), [0,0,-1]);
    T2(I[0], pts(inner[0]), HS.map(q=> ({ ids:q.H1, pts2:q.hc })).concat(port.exit==='front' ? [{ ids:tube.inner.ids, pts2:tube.inner.pts2.map(([x, y])=> [port.x + x, port.y + y]) }] : []), [0,0,1]);
    HS.forEach(q=>{ for(let j=0;j<NH;j++){ const j2 = (j+1)%NH; const ex = (x, y)=> [q.h.x - x, q.h.y - y, 0]; T(m, q.H0[j], q.H0[j2], q.H1[j2], ex); T(m, q.H0[j], q.H1[j2], q.H1[j], ex); } });
    T2(O[lo], pts(outer[lo]), port.exit==='back' ? [{ ids:tube.outer.ids, pts2:tube.outer.pts2.map(([x, y])=> [port.x - x, port.y + y]) }] : [], [0,0,1]);
    T2(I[li], pts(inner[li]), port.exit==='back' ? [{ ids:tube.inner.ids, pts2:tube.inner.pts2.map(([x, y])=> [port.x - x, port.y + y]) }] : [], [0,0,-1]);
    if(port.exit==='bottom'){ // the flat bottom between the round-overs becomes one planar face with the hole (2D = x, z)
      const bot = (R, flat, hole2, nn)=>{ const iF = flat.map((f, i)=> f ? i : -1).filter(i=> i >= 0), ids = iF.map(i=> R[i][jA]).concat(iF.slice().reverse().map(i=> R[i][jA+1]));
        T2(ids, ids.map(v=> [m.p[3*v], m.p[3*v+2]]), [hole2], nn); };
      bot(O, flatO, { ids:tube.outer.ids, pts2:tube.outer.pts2.map(([x, y])=> [x, port.zc + y]) }, [0,-1,0]);
      bot(I, flatI, { ids:tube.inner.ids, pts2:tube.inner.pts2.map(([x, y])=> [x, port.zc + y]) }, [0,1,0]); }
    let cav = 0; for(let i=0;i+1<inner.length;i++){ const a = inner[i], b = inner[i+1]; cav += (secArea(a) + secArea(b))/2*(b.z - a.z); }
    return { mesh:orient(m), cavity:cav }; }
  // revolved enclosure (encRevolve) with a port tube through its flat front, beside the driver
  function revPorted(outer, t, tf, rh, N, port){
    outer = dedupe(outer); if(outer[outer.length-1][0] > 1e-6) outer.push([0, outer[outer.length-1][1]]);
    let inner = clipCurve(offsetCurve(outer, t), tf); inner = dedupe(inner);
    if(inner.length < 3) return { err:'The wall is thicker than the shape: make it bigger or the wall thinner.' };
    const zf = inner[0][1]; if(inner[inner.length-1][0] > 1e-6) inner.push([0, inner[inner.length-1][1]]);
    const m = Mk(), prof = outer.concat(inner.slice().reverse());
    const rings = prof.map(([r, z])=>{ if(r < 1e-6){ const i = V(m, 0, 0, z); return new Array(N).fill(i); } const a = []; for(let j=0;j<N;j++){ const f = 2*PI*j/N; a.push(V(m, r*Math.cos(f), r*Math.sin(f), z)); } return a; });
    // same winding as revolve() (checked against the flat faces by the closed-solid test)
    for(let i=0;i+1<prof.length;i++){ const A = rings[i], B = rings[i+1]; for(let j=0;j<N;j++){ const j2 = (j+1)%N; T(m, A[j], A[j2], B[j2]); T(m, A[j], B[j2], B[j]); } }
    const H0 = circ(rh, N).map(([x, y])=> V(m, x, y, 0)), H1 = circ(rh, N).map(([x, y])=> V(m, x, y, zf));
    for(let j=0;j<N;j++){ const j2 = (j+1)%N, ex = (x, y)=> [-x, -y, 0]; T(m, H0[j], H0[j2], H1[j2], ex); T(m, H0[j], H1[j2], H1[j], ex); }
    const tube = portTube(m, port, N, (x, y)=> [port.x + x, port.y + y, 0], (x, y)=> [port.x + x, port.y + y, zf], [0,0,1], port.L, port.tw);
    const O0 = rings[0], I0 = rings[prof.length-1], p2 = R=> R.map(v=> [m.p[3*v], m.p[3*v+1]]), sh = P=> P.map(([x, y])=> [port.x + x, port.y + y]);
    faceHoles(m, O0, p2(O0), [{ ids:H0, pts2:p2(H0) }, { ids:tube.outer.ids, pts2:sh(tube.outer.pts2) }], [0,0,-1]);
    faceHoles(m, I0, p2(I0), [{ ids:H1, pts2:p2(H1) }, { ids:tube.inner.ids, pts2:sh(tube.inner.pts2) }], [0,0,1]);
    const cav = pappus([[0, zf]].concat(inner));
    return { mesh:m, cavity:cav, zf, innerFront:inner[0][0] }; }

  // ---------- writers ----------
  // v0.472 corners that a cut left in the same place become one, and triangles with no area go: their long edge is turned onto the neighbour first, so nothing opens
  function tidy(m0){ const m = { p:m0.p.map(v=> Math.fround(Math.round(v*1e4)/1e4)), t:m0.t }, map = new Map(), id = new Int32Array(m.p.length/3);  for(let i=0;i<id.length;i++){ const k = [0, 1, 2].map(c=> m.p[3*i + c]).join(); const j = map.get(k); if(j===undefined){ map.set(k, i); id[i] = i; } else id[i] = j; }
    const fs = []; for(let i=0;i<m.t.length;i+=3){ const a = id[m.t[i]], b = id[m.t[i+1]], c = id[m.t[i+2]]; if(a!==b && b!==c && a!==c) fs.push([a, b, c]); } const p = m.p, sm = f=>{ const [a, b, c] = f.map(q=> 3*q), u = [p[b]-p[a], p[b+1]-p[a+1], p[b+2]-p[a+2]], v = [p[c]-p[a], p[c+1]-p[a+1], p[c+2]-p[a+2]]; return Math.hypot(u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])/2 > 1e-7; };
    return { p, t:unflat(fs, p).filter(sm).flat() }; }
  function stl(m0, name){ const m = tidy(m0), n = m.t.length/3, buf = new ArrayBuffer(84 + 50*n), dv = new DataView(buf), p = m.p;
    const h = ('Loudspeaker Designer '+(name||'')).slice(0, 79); for(let i=0;i<h.length;i++) dv.setUint8(i, h.charCodeAt(i) & 127);
    dv.setUint32(80, n, true); let o = 84;
    for(let i=0;i<m.t.length;i+=3){ const a = 3*m.t[i], b = 3*m.t[i+1], c = 3*m.t[i+2];
      const ux = p[b]-p[a], uy = p[b+1]-p[a+1], uz = p[b+2]-p[a+2], vx = p[c]-p[a], vy = p[c+1]-p[a+1], vz = p[c+2]-p[a+2];
      let nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx; const L = Math.hypot(nx, ny, nz) || 1; nx/=L; ny/=L; nz/=L;
      [nx, ny, nz, p[a], p[a+1], p[a+2], p[b], p[b+1], p[b+2], p[c], p[c+1], p[c+2]].forEach(v=>{ dv.setFloat32(o, v, true); o += 4; }); dv.setUint16(o, 0, true); o += 2; }
    return new Uint8Array(buf); }
  // STEP AP214 faceted B-rep (planar triangular faces); opens in Fusion 360, FreeCAD, SolidWorks and other CAD as a solid body
  function step(m, name){
    name = String(name||'part').replace(/[^A-Za-z0-9_.-]/g, '_'); const L = [], R = v=>{ const s = (Math.abs(v) < 5e-5 ? 0 : v).toFixed(4); return s; };
    let id = 0; const E = s=>{ L.push('#'+(++id)+'='+s+';'); return '#'+id; };
    const ac = E("APPLICATION_CONTEXT('automotive design')"); E(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,${ac})`);
    const pc = E(`PRODUCT_CONTEXT('',${ac},'mechanical')`), pr = E(`PRODUCT('${name}','${name}','',(${pc}))`), pf = E(`PRODUCT_DEFINITION_FORMATION('','',${pr})`);
    const pdc = E(`PRODUCT_DEFINITION_CONTEXT('part definition',${ac},'design')`), pd = E(`PRODUCT_DEFINITION('design','',${pf},${pdc})`), pds = E(`PRODUCT_DEFINITION_SHAPE('','',${pd})`);
    const ul = E('(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))'), ua = E('(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))'), us = E('(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())');
    const unc = E(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-03),${ul},'distance_accuracy_value','')`);
    const ctx = E(`(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((${unc}))GLOBAL_UNIT_ASSIGNED_CONTEXT((${ul},${ua},${us}))REPRESENTATION_CONTEXT('',''))`);
    const o0 = E("CARTESIAN_POINT('',(0.,0.,0.))"), dz = E("DIRECTION('',(0.,0.,1.))"), dx = E("DIRECTION('',(1.,0.,0.))"), ax0 = E(`AXIS2_PLACEMENT_3D('',${o0},${dz},${dx})`);
    const p = m.p, pts = []; for(let i=0;i<p.length/3;i++) pts.push(E(`CARTESIAN_POINT('',(${R(p[3*i])},${R(p[3*i+1])},${R(p[3*i+2])}))`));
    const faces = [], fRoot = [], par = new Int32Array(p.length/3).map((_, i)=> i), fd = x=>{ while(par[x]!==x){ par[x] = par[par[x]]; x = par[x]; } return x; };
    for(let i=0;i<m.t.length;i+=3){ const a = fd(m.t[i]), b = fd(m.t[i+1]), c = fd(m.t[i+2]); par[b] = a; par[fd(c)] = a; }
    for(let i=0;i<m.t.length;i+=3){ const a = m.t[i], b = m.t[i+1], c = m.t[i+2];
      const ux = p[3*b]-p[3*a], uy = p[3*b+1]-p[3*a+1], uz = p[3*b+2]-p[3*a+2], vx = p[3*c]-p[3*a], vy = p[3*c+1]-p[3*a+1], vz = p[3*c+2]-p[3*a+2];
      let nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx; const nl = Math.hypot(nx, ny, nz), ul2 = Math.hypot(ux, uy, uz); if(nl < 1e-9 || ul2 < 1e-9) continue;
      const D = v=> (v).toFixed(7);
      const dn = E(`DIRECTION('',(${D(nx/nl)},${D(ny/nl)},${D(nz/nl)}))`), dr = E(`DIRECTION('',(${D(ux/ul2)},${D(uy/ul2)},${D(uz/ul2)}))`);
      const pl = E(`PLANE('',${E(`AXIS2_PLACEMENT_3D('',${pts[a]},${dn},${dr})`)})`), lp = E(`POLY_LOOP('',(${pts[a]},${pts[b]},${pts[c]}))`);
      faces.push(E(`FACE_SURFACE('',(${E(`FACE_OUTER_BOUND('',${lp},.T.)`)}),${pl},.T.)`)); fRoot.push(fd(a)); }
    const groups = new Map(); faces.forEach((f, i)=>{ const k = fRoot[i]; if(!groups.has(k)) groups.set(k, []); groups.get(k).push(f); });
    const brs = [...groups.values()].map((fs, gi)=> E(`FACETED_BREP('${name}${gi ? '_' + (gi + 1) : ''}',${E(`CLOSED_SHELL('',(${fs.join(',')}))`)})`)), rep = E(`FACETED_BREP_SHAPE_REPRESENTATION('${name}',(${brs.join(',')},${ax0}),${ctx})`);
    E(`SHAPE_DEFINITION_REPRESENTATION(${pds},${rep})`);
    const now = new Date().toISOString().slice(0, 19);
    return `ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('Loudspeaker Designer faceted solid'),'2;1');\nFILE_NAME('${name}.step','${now}',('Loudspeaker Designer'),(''),'Loudspeaker Designer','Loudspeaker Designer','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));\nENDSEC;\nDATA;\n${L.join('\n')}\nENDSEC;\nEND-ISO-10303-21;\n`;
  }
  const CRC = (()=>{ const t = new Uint32Array(256); for(let n=0;n<256;n++){ let c = n; for(let k=0;k<8;k++) c = c & 1 ? 0xEDB88320 ^ (c>>>1) : c>>>1; t[n] = c>>>0; } return t; })();
  function crc32(u){ let c = 0xFFFFFFFF; for(let i=0;i<u.length;i++) c = CRC[(c ^ u[i]) & 255] ^ (c>>>8); return (c ^ 0xFFFFFFFF)>>>0; }
  // uncompressed ZIP of [{name, data:Uint8Array}]
  function zip(files){ const enc = s=> Uint8Array.from(String(s).split('').map(ch=> ch.charCodeAt(0) & 127)), parts = [], cd = []; let off = 0;
    const d = new Date(), dt = ((d.getFullYear()-1980)<<9) | ((d.getMonth()+1)<<5) | d.getDate(), tm = (d.getHours()<<11) | (d.getMinutes()<<5) | (d.getSeconds()>>1);
    files.forEach(f=>{ const nm = enc(f.name), crc = crc32(f.data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, nm.length, true);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      parts.push(new Uint8Array(h.buffer), nm, f.data); cd.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + f.data.length; });
    const cdLen = cd.reduce((a, u)=> a + u.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdLen, true); e.setUint32(16, off, true);
    const all = parts.concat(cd, [new Uint8Array(e.buffer)]), out = new Uint8Array(all.reduce((a, u)=> a + u.length, 0)); let o = 0; all.forEach(u=>{ out.set(u, o); o += u.length; }); return out; }

  return { setAir(r, c){ RHO = r; C0 = c; this.RHO = r; this.C0 = c; }, RHO, C0, J0, J1, H1, radZ, drv, bareBack, coneU, pAt, spl, chain, zIn, diffH, edgeRing, cab, cm, cdv, ca,
    Mk, V, T, volume, orient, bbox, watertight, compact, pieces, slice, planSplit, split, fits, revolve, offsetCurve, clipCurve, pappus, encRevolve, rrect, circ, rrArea, loftSolid, tubeSweep,
    axisCuts, planSplitKeep, rrPts, rrPt, ventBody, planarFace, faceHoles, portProfile, portTube, loftPorted, revPorted,
    stl, step, zip, crc32, setTri2d:f=>{ tri2d = f; }, setDebug:f=>{ dbg = typeof f==='function' ? f : null; } };
})();
// PRINT-CORE-END

