// ===============================================================
// MULTI ENTRY HORN (Unity / Synergy-style) -- pure design core.
// No DOM / THREE access in this block: computeMEH() and mehSolve()
// are pure functions of the settings object so they can be tested
// standalone in Node.
// Sources for the rules used here:
//  - Danley, US8284976B2: lower-driver entry must sit where the horn
//    cross-section is no bigger than a circle of circumference = one
//    wavelength at that driver's upper frequency, and the driver must
//    stay below the first cancellation notch; directivity constant
//    F = K/(angle x mouth), K = 1e6 in*deg*Hz.
//  - Keele pattern-control rule, K = 25,300 m*deg*Hz (same constant).
//  - diyAudio "quarter-wavelength point of interaction": the path is
//    measured on-axis from the compression-driver DIAPHRAGM (internal
//    path + throat) to the entry; first reflection null at c/(4*path).
//    DSP delay aligns timing but cannot move that null.
//  - Horn-loaded upper mass corner f_HM ~ 2*Fs/Qts (Keele-style approximation: assumes the
//    horn's acoustic resistance roughly equals the driver's own damping).
// ===============================================================
let MEH_C = 343000;              // speed of sound, mm/s: follows the air (mehAir)
let MEH_K = 25.3e6;              // Keele/Danley pattern constant, Hz*deg*mm, at 343 m/s
function mehAir(c){ if(!(c > 0) || Math.abs(c - MEH_C) < 1e-6) return false; MEH_C = c; MEH_K = 25.3e6*c/343000; HornRPort.air(c); return true; }
const MEH_REFL = 0.75;           // reflection coeff. at the CD diaphragm end
const MEH_DAMP_Q = { none:8, light:3, heavy:1.5 };

// Illustrative archetypes (NOT a specific product's datasheet) -- the
// same lesson as the TL Library: typical values you then edit.
const MEH_CD_LIB = [
  { name:'Typical 1″-exit, 1.75″ diaphragm', cdExit:25.4, cdPath:45, cdFs:1000, cdTop:19000, cdBody:110, minXo:1400 },
  { name:'Typical 1″-exit, 2.5–3″ diaphragm', cdExit:25.4, cdPath:60, cdFs:500, cdTop:17000, cdBody:150, minXo:800 },
  { name:'Typical 1.4″-exit, 3″ diaphragm',   cdExit:35.5, cdPath:55, cdFs:500, cdTop:16000, cdBody:165, minXo:800 },
  { name:'Typical 2″-exit, 4″ diaphragm',     cdExit:50.8, cdPath:70, cdFs:400, cdTop:14000, cdBody:200, minXo:600 },
];
const MEH_CONE_LIB = [
  { name:'Typical 3″ midrange',     Sd:30,  Fs:120, Qts:0.50, Vas:0.6, Frame:80,  Depth:40 },
  { name:'Typical 4″ midrange',     Sd:55,  Fs:90,  Qts:0.45, Vas:1.5, Frame:105, Depth:50 },
  { name:'Typical 5″ mid/bass',     Sd:88,  Fs:70,  Qts:0.40, Vas:4,   Frame:135, Depth:60 },
  { name:'Typical 6.5″ pro mid/bass', Sd:132, Fs:60, Qts:0.35, Vas:8,  Frame:170, Depth:75 },
  { name:'Typical 8″ pro woofer',   Sd:220, Fs:50,  Qts:0.32, Vas:25,  Frame:210, Depth:95 },
  { name:'Typical 10″ pro woofer',  Sd:350, Fs:45,  Qts:0.30, Vas:45,  Frame:262, Depth:115 },
  { name:'Typical 12″ pro woofer',  Sd:522, Fs:40,  Qts:0.28, Vas:80,  Frame:312, Depth:135 },
];
// cone cavity (~Sd x cone depth / 3, cone depth ~0.3 x overall depth) + ~2mm gasket
function mehVfcEstimate(Sd, depth){ return Math.round(Sd * (depth/100 + 0.2)); }

const MEH_BASE = {
  ways:3, hAngle:90, vAngle:60, length:450, wallT:18, flare2:0, hAngle2:135, vAngle2:100,
  coax:false, cxXo:4000, cxType:'LR4', cxPath:45, cxFs:2500, cxTop:19000, cxAlign:true, thr:0, cdSet:0, thrWall:6, thrN:4, thrBcd:76, thrHd:6.6,
  midRpN:1, midRpW:50, midRpH:30, midRpW2:0, midRpH2:0, woofRpN:2, woofRpW:80, woofRpH:80, woofRpW2:0, woofRpH2:0,
  cdLib:1, cdExit:25.4, cdPath:60, cdFs:500, cdTop:17000, cdBody:150, cdMinXo:800,
  midLib:1, midCount:4, midWalls:'all', midLayout:'ring', midPortShape:'round', midAlign:'centre', midTaper:1.6, midSlotAspect:3, midOff:0, midZ:20, midPorts:4, midPortDia:15, midPortLen:10,
  midVfc:23, midVb:1.5, midRear:'sealed', midFb:0,
  midSd:55, midFs:90, midQts:0.45, midVas:1.5, midFrame:105, midDepth:50,
  woofLib:4, woofCount:4, woofWalls:'all', woofLayout:'row', woofPortShape:'round', woofAlign:'centre', woofTaper:1.6, woofSlotAspect:3, woofOff:0, woofZ:180, woofPorts:2, woofPortDia:40, woofPortLen:18,
  woofVfc:mehVfcEstimate(220,95), woofVb:20, woofRear:'sealed', woofFb:45,
  woofSd:220, woofFs:50, woofQts:0.32, woofVas:25, woofFrame:210, woofDepth:95,
  hfHp:800, hfHpType:'LR4', loLp:800, loLpType:'LR4', wmXo:250, wmType:'LR4',
  align:'auto', dlyHf:0, dlyMid:0, dlyWoof:0, autoPol:true, polHf:1, polMid:1, polWoof:1,
  massEq:true, damping:'heavy', mode:'auto', presetIdx:0,
  encT:18, encLink:true, encOpacity:0.15,
  panelOpacity:0.35, showBox:true, showDrivers:true, showGrid:true, showBands:true, showRaw:false, showBeam:false,
};
const MEH_PRESETS = [
  { name:'3-way Unity-style 90°×60° (4 mids, 4 woofers)', v:{},
    note:'Generic 3-way example: large-format 1″ CD, four 4″ mids tapped close to the throat, four 8″ woofers further out. Tap positions and chambers are a starting point, not a copy of a commercial box.' },
  { name:'SynTripP-style 2-way 86°×36°', v:{
      ways:2, hAngle:86, vAngle:36, length:322, wallT:18,
      cdLib:2, cdExit:35.5, cdPath:55, cdFs:500, cdTop:16000, cdBody:165, cdMinXo:800,
      woofLib:5, woofCount:2, woofWalls:'tb', woofLayout:'ring', woofZ:60, woofPorts:4, woofPortDia:48, woofPortLen:6,
      woofVfc:283, damping:'light', woofVb:35, woofRear:'vented', woofFb:55,
      woofSd:350, woofFs:45, woofQts:0.30, woofVas:45, woofFrame:262, woofDepth:115,
      hfHp:950, hfHpType:'LR4', loLp:800, loLpType:'BW2' },
    note:'Published SynTripP figures used: 86°×36°, 1.4″-exit 3″-diaphragm CD, 2 × 10″ woofers, woofer low-pass 800 Hz (Butterworth) / HF high-pass 950 Hz (Linkwitz-Riley), horn length solved so the mouth matches its 26.5″×11.25″ enclosure. Filter orders, woofer entry position, chambers and T/S values are estimates -- the thread does not give them (the real build uses an offset bandpass woofer chamber this simple model only approximates).' },
  { name:'Compact 2-way 60°×40° (4 × 5″)', v:{
      ways:2, hAngle:60, vAngle:40, length:380, wallT:15,
      cdLib:0, cdExit:25.4, cdPath:45, cdFs:1000, cdTop:19000, cdBody:110, cdMinXo:1400,
      woofLib:2, woofCount:4, woofWalls:'all', woofLayout:'row', woofZ:40, woofPorts:4, woofPortDia:19, woofPortLen:6,
      woofVfc:42, damping:'heavy', woofVb:4, woofRear:'sealed', woofFb:0,
      woofSd:88, woofFs:70, woofQts:0.40, woofVas:4, woofFrame:135, woofDepth:60,
      hfHp:1400, hfHpType:'LR4', loLp:1200, loLpType:'LR4' },
    note:'Small 2-way: four 5″ cones feeding a 1″ CD horn, crossed at 1.2 kHz low-pass / 1.4 kHz high-pass (the small CD needs it). Shows how tight the quarter-wave limit gets at higher crossovers.' },
];

// ---- tiny complex helpers ([re, im]) ----
function cMul(a,b){ return [a[0]*b[0]-a[1]*b[1], a[0]*b[1]+a[1]*b[0]]; }
function cDiv(a,b){ const d=b[0]*b[0]+b[1]*b[1]; return [(a[0]*b[0]+a[1]*b[1])/d, (a[1]*b[0]-a[0]*b[1])/d]; }
function cAdd(a,b){ return [a[0]+b[0], a[1]+b[1]]; }
function cScale(a,k){ return [a[0]*k, a[1]*k]; }
function cAbs(a){ return Math.hypot(a[0],a[1]); }
function cExpJ(ph){ return [Math.cos(ph), Math.sin(ph)]; }
function mehDb(a){ return 20*Math.log10(Math.max(1e-9, cAbs(a))); }

// ---- analog prototype filters, s = j f/fc ----
function mehHp1(f,fc){ const x=f/fc; return cDiv([0,x],[1,x]); }
function mehLp1(f,fc){ const x=f/fc; return cDiv([1,0],[1,x]); }
function mehHp2(f,fc,Q){ const x=f/fc; return cDiv([-x*x,0],[1-x*x, x/Q]); }
function mehLp2(f,fc,Q){ const x=f/fc; return cDiv([1,0],[1-x*x, x/Q]); }
function mehXo(type, kind, f, fc){
  const hp = kind==='hp';
  const o1 = ()=> hp?mehHp1(f,fc):mehLp1(f,fc);
  const o2 = Q=> hp?mehHp2(f,fc,Q):mehLp2(f,fc,Q);
  switch(type){
    case 'LR2': return cMul(o1(),o1());
    case 'BW2': return o2(Math.SQRT1_2);
    case 'BW3': return cMul(o1(),o2(1));
    case 'LR4': { const a=o2(Math.SQRT1_2); return cMul(a,a); }
    case 'LR6': { const a=cMul(o1(),o2(1)); return cMul(a,a); }
    default: return [1,0];
  }
}

// port diameter that puts the chamber/port resonance at fTarget
// Entry ports can be round, slots (rounded rectangles, as Danley uses to
// sit ports beside a driver) or tapered frustums (US8284976B2: large end at
// the driver, small end at the horn wall -- less port mass for the same hole
// in the horn, and lower distortion per the diyAudio builders).
// mehPortGeom -> per-port horn-side area, acoustic mass/rho (1/mm) and footprint.
function mehPortGeom(shape, d, Lp, k, aspect, kEdge){
  if(shape==='trap'){
    // tangential isosceles trapezoid: width d at its centre, length aspect*d along the
    // wall, legs flaring at the wall's own edge rate (kEdge) so they run parallel to
    // the horn's inside corners
    // length capped so the narrow (throat-side) end keeps at least 30% of the centre
    // width -- on steep walls a long trapezoid would otherwise pinch to nothing / invert
    const kE = kEdge||0, lMax = kE > 0 ? 0.7*d/kE : Infinity;
    const l = Math.min(d*Math.max(1,aspect), lMax), A = d*l, req = Math.sqrt(A/Math.PI);
    return { A, m:(Lp + 1.7*req)/A, sa: d + l*kE, sl:l, l };   // same flanged end correction as a round port of equal area
  }
  if(shape==='slot'){
    const w = d, l = d*Math.max(1,aspect), A = w*l - (4-Math.PI)*w*w/4;   // stadium
    const req = Math.sqrt(A/Math.PI);
    return { A, m:(Lp + 1.7*req)/A, sa:w, sl:l };
  }
  const r1 = d/2;
  if(shape==='taper'){
    const r2 = r1*Math.max(1,k);
    return { A:Math.PI*r1*r1, m: Lp/(Math.PI*r1*r2) + 0.85/(Math.PI*r1) + 0.85/(Math.PI*r2), sa:2*r2, sl:2*r2 };
  }
  return { A:Math.PI*r1*r1, m:(Lp + 1.7*r1)/(Math.PI*r1*r1), sa:d, sl:d };
}
function mehPortFh(shape, nP, d, Lp, vfcCC, k, aspect, kEdge){
  const g = mehPortGeom(shape, d, Lp, k, aspect, kEdge);
  return MEH_C/(2*Math.PI)*Math.sqrt(nP/(g.m*vfcCC*1000));
}
// size (dia, or slot width) that puts the chamber/port resonance at fTarget
function mehTunePort(shape, nP, Lp, vfcCC, fTarget, k, aspect, kEdge){
  let lo = 2, hi = 300;
  for(let i=0;i<50;i++){ const mid = (lo+hi)/2; if(mehPortFh(shape,nP,mid,Lp,vfcCC,k,aspect,kEdge) < fTarget) lo = mid; else hi = mid; }
  return Math.round(hi*10)/10;
}
function mehTunePortDia(nP, Lp, vfcCC, fTarget){ return mehTunePort('round', nP, Lp, vfcCC, fTarget, 1, 1); }
// port grid: 'row' = one line along the wall, 'ring' (cluster) = compact grid; no overlaps
// corner alignment: two columns, one hugging each inside corner of the wall
function mehCornerLayout(nP, sa, sl){
  const rows = Math.ceil(nP/2), pts = [];
  for(let i=0;i<nP;i++){ const r = Math.floor(i/2); pts.push([i%2 ? 1 : -1, (r-(rows-1)/2)*1.25*sl]); }  // u = side (+/-1), placed per wall
  return { pts, across: 2*sa + 4, along: rows*sl + (rows-1)*0.25*sl, corners:true };
}
// Places one band's ports on one wall (inner-face coords: u across, v along the slant
// from the throat edge) and checks every port's WHOLE outline -- not just its centre --
// stays inside the horn's inner face: at least 1 mm clear of the inside corner lines
// (checked at the port's narrowest, throat-side end, since the wall widens toward the
// mouth) and clear of the throat and mouth edges. Tapered ports are checked at their
// big end, which reaches the outer face where top/bottom panels are slightly narrower.
function mehPlacePorts(b, a, tanO, dt, L, t){
  const kE = Math.cos(a)*tanO, hwIn = v=> dt/2 + v*Math.cos(a)*tanO, S = L/Math.cos(a), v0 = b.z/Math.cos(a);
  const r = b.d/2, R = b.shape==='taper' ? r*b.taperK + (t||0)*Math.sin(a)*tanO : r;
  let ok = true, rib = true; const ports = [];
  b.lay.pts.forEach(([p0, dv])=>{
    const v = v0 + dv;
    let ext, halfAt;
    if(b.shape==='trap'){ ext = b.pg.l/2; halfAt = vv=> b.d/2 + (vv - v)*kE; }
    else if(b.shape==='slot'){ ext = b.d*b.aspect/2; halfAt = ()=> r; }
    else { ext = b.shape==='taper' ? r*b.taperK : r; halfAt = ()=> R; }
    let u = p0;
    if(b.corners) u = b.shape==='trap' ? p0*(hwIn(v) - b.d/2 - 1) : p0*(hwIn(v-ext) - halfAt(v) - 1);
    const inside = v - ext >= 1 && v + ext <= S - 1 && [v-ext, v+ext].every(vv=> Math.abs(u) + halfAt(vv) <= hwIn(vv) - 0.99);
    if(!inside) ok = false;
    ports.push({ u, v, inside, ext, h:halfAt(v) });
  });
  // v0.472 the holes of one driver keep some wood between them
  const least = Math.min(3, 0.2*b.d); for(let i=0;i<ports.length;i++) for(let j=i+1;j<ports.length;j++){ const A = ports[i], B = ports[j], du = Math.abs(A.u - B.u), dv = Math.abs(A.v - B.v); if((b.shape==='round' || b.shape==='taper' ? Math.hypot(du, dv) - A.h - B.h : Math.max(du - A.h - B.h, dv - A.ext - B.ext)) < least - 0.01) rib = false; }
  return { ports, ok:ok && rib, rib, inside:ok, kE };
}
function mehPortLayout(nP, row, sa, sl){
  const cols = row ? 1 : Math.ceil(Math.sqrt(nP)), rows = Math.ceil(nP/cols), pts = [];
  for(let i=0;i<nP;i++){ const c = i % cols, r = Math.floor(i/cols);
    const inRow = Math.min(cols, nP - r*cols);                       // centre a short last row
    pts.push([(c-(inRow-1)/2)*1.25*sa, (r-(rows-1)/2)*1.25*sl]); }
  return { pts, across: cols*sa + (cols-1)*0.25*sa, along: rows*sl + (rows-1)*0.25*sl };
}
// ---- driver / compression-driver collision checks (pure vector maths) ----
function mehFramesPure(aH, aV, dt){
  const sH=Math.sin(aH), cH=Math.cos(aH), sV=Math.sin(aV), cV=Math.cos(aV), h=dt/2;
  return { r:{a:aH,u:[0,1,0],v:[sH,0,cH],n:[cH,0,-sH],o:[h,0,0]}, l:{a:aH,u:[0,-1,0],v:[-sH,0,cH],n:[-cH,0,-sH],o:[-h,0,0]},
           t:{a:aV,u:[-1,0,0],v:[0,sV,cV],n:[0,cV,-sV],o:[0,h,0]}, b:{a:aV,u:[1,0,0],v:[0,-sV,cV],n:[0,-cV,-sV],o:[0,-h,0]} };
}
function mehWallHas(walls, w){ return walls==='all' || (walls==='sides' && (w==='r'||w==='l')) || (walls==='tb' && (w==='t'||w==='b')); }
const mv = { add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], sc:(a,k)=>[a[0]*k,a[1]*k,a[2]*k], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2] };
function mehInCyl(p, cy){ const q = mv.sub(p, cy.c), s = mv.dot(q, cy.n); if(s < -0.5 || s > cy.len) return false;
  const rq = mv.sub(q, mv.sc(cy.n, s)); return mv.dot(rq,rq) < cy.r*cy.r; }
// a driver = frame ring + basket/magnet body, both cylinders along the wall's outward normal
function mehDriverCyls(pose){
  return [ { c:pose.c, n:pose.n, r:pose.frame/2, len:8, u:pose.u, v:pose.v },
           { c:mv.add(pose.c, mv.sc(pose.n, 8)), n:pose.n, r:pose.frame*0.46, len:Math.max(10, pose.depth-8), u:pose.u, v:pose.v } ];
}
// v0.482 does a driver reach into the boards of the second flare? Points all over the driver are looked for in the boards, and points all over the boards in the driver
function mehFlareHit(cyls, o){ const X = z=> Math.min(o.wm, o.w0 + (z - o.zB)*o.tw + o.aw), Y = z=> Math.min(o.hm, o.h0 + (z - o.zB)*o.th + o.ah), zs = o.zB - o.t, inB = q=> q[2] > zs && q[2] < o.L && Math.abs(q[0]) < X(q[2]) - 0.3 && Math.abs(q[1]) < Y(q[2]) - 0.3 && (q[2] > o.zB || Math.abs(q[0]) > o.w0 || Math.abs(q[1]) > o.h0);
  if(cyls.some(cy=> [0, 0.2, 0.4, 0.6, 0.8, 1].some(s=>{ for(let k = 0; k < 90; k++){ const a = k*Math.PI/45, c = Math.cos(a)*cy.r, e = Math.sin(a)*cy.r; if(inB([0, 1, 2].map(i=> cy.c[i] + cy.n[i]*cy.len*s + cy.u[i]*c + cy.v[i]*e))) return true; } return false; }))) return true;
  for(let i = 0; i <= 10; i++){ const z = o.zB + (o.L - o.zB)*i/10, x = X(z) - 0.3, y = Y(z) - 0.3; for(let k = -20; k <= 20; k++) for(const p of [[x*k/20, y, z], [x*k/20, -y, z], [x, y*k/20, z], [-x, y*k/20, z]]) if(cyls.some(cy=> mehInCyl(p, cy))) return true; } return false; }
function mehCylSamples(cy){
  const pts = [];
  for(const s of [0, cy.len*0.5, cy.len]) for(let k=0;k<16;k++){ const a = k*Math.PI/8;
    pts.push(mv.add(mv.add(cy.c, mv.sc(cy.n, s)), mv.add(mv.sc(cy.u, Math.cos(a)*cy.r*0.97), mv.sc(cy.v, Math.sin(a)*cy.r*0.97)))); }
  return pts;
}
function mehCylsHit(A, B){ // any sample of A inside B or of B inside A
  for(const a of A) for(const p of mehCylSamples(a)) for(const b of B) if(mehInCyl(p,b)) return true;
  for(const b of B) for(const p of mehCylSamples(b)) for(const a of A) if(mehInCyl(p,a)) return true;
  return false;
}
function mehClamp(v,a,b,dflt){ v=+v; if(!isFinite(v)) v=dflt; return Math.max(a,Math.min(b,v)); }

// ---------------------------------------------------------------
// Geometry + rule checks
// ---------------------------------------------------------------
function computeMEH(s){
  const c = MEH_C;
  const ways = s.ways===2 ? 2 : 3;
  const H = mehClamp(s.hAngle,20,140,90), V = mehClamp(s.vAngle,15,140,60);
  const aH = H/2*Math.PI/180, aV = V/2*Math.PI/180;
  const tH = Math.tan(aH), tV = Math.tan(aV);
  const dt = mehClamp(s.cdExit,10,80,25.4);
  const L = mehClamp(s.length,100,3000,450);
  const t = mehClamp(s.wallT,3,60,18);
  const set = mehClamp(s.thr,0,400,0) >= 20 ? mehClamp(s.cdSet,0,150,0) : 0;   // v0.482 the driver sits this far behind the start of the horn, on a longer adapter
  const cdPath = mehClamp(s.cdPath,0,200,50) + set;
  // v0.481 the last part of the horn may open wider (flare2 long, its own full angles). The length stays the whole length; every hole sits before the break
  const f2 = mehClamp(s.flare2,0,0.6*L,0), two = f2 >= 5, zB = two ? L - f2 : L, H2 = two ? mehClamp(s.hAngle2,H,170,135) : H, V2 = two ? mehClamp(s.vAngle2,V,170,100) : V, aH2 = H2*Math.PI/360, aV2 = V2*Math.PI/360, tH2 = Math.tan(aH2), tV2 = Math.tan(aV2);
  const Wz = z=> dt + 2*(Math.min(z,zB)*tH + Math.max(0,z-zB)*tH2), Hz = z=> dt + 2*(Math.min(z,zB)*tV + Math.max(0,z-zB)*tV2), Az = z=> Wz(z)*Hz(z);
  const zH0 = dt/(2*tH), zV0 = dt/(2*tV);
  const xEff = z=> Math.sqrt((z+zH0)*(z+zV0));   // equivalent conical apex distance
  const Wm = Wz(L), Hm = Hz(L);
  const fpcH = MEH_K/(H*Wm), fpcV = MEH_K/(V*Hm);
  const hfHp = mehClamp(s.hfHp,200,8000,900);
  const loLp = mehClamp(s.loLp,100,8000,hfHp);
  const wmXo = mehClamp(s.wmXo,40,2000,250);
  const dampQ = MEH_DAMP_Q[s.damping] || 3;

  function band(p, top, bottom, isLowest){
    const z = mehClamp(s[p+'Z'], 0, zB*0.95, 30);
    // one driver per wall: side walls or top+bottom = 2 drivers, all four walls = 4
    const walls = ['sides','tb','all'].includes(s[p+'Walls']) ? s[p+'Walls'] : 'sides';
    const n = walls==='all' ? 4 : 2;
    const across = walls==='sides' ? Hz(z) : walls==='tb' ? Wz(z) : Math.min(Hz(z),Wz(z));
    const alpha = walls==='tb' ? aV : walls==='sides' ? aH : Math.max(aH,aV);
    const nP = Math.round(mehClamp(s[p+'Ports'],1,12,4));
    const d = mehClamp(s[p+'PortDia'],3,150,16);
    const Lp = mehClamp(s[p+'PortLen'],0.5,200,t);
    const shape = ['round','slot','taper','trap'].includes(s[p+'PortShape']) ? s[p+'PortShape'] : 'round';
    const corners = s[p+'Align']==='corners';            // ports pushed out to the horn's inside corners
    const taperK = mehClamp(s[p+'Taper'],1,3,1.6), aspect = mehClamp(s[p+'SlotAspect'],1,8,3);
    const off = mehClamp(s[p+'Off'],-100,400,0);          // driver centre offset from the port centre, along the wall toward the mouth
    const Sd = mehClamp(s[p+'Sd'],5,2000,55);           // cm^2
    const fs = mehClamp(s[p+'Fs'],10,1000,80);
    const qts = mehClamp(s[p+'Qts'],0.1,1.5,0.4);
    const vas = mehClamp(s[p+'Vas'],0.05,1000,2);
    const vb = mehClamp(s[p+'Vb'],0.05,1000,2);
    const frame = mehClamp(s[p+'Frame'],30,600,105);
    const depth = mehClamp(s[p+'Depth'],10,300,50);
    const vfc = mehClamp(s[p+'Vfc'],1,50000,60);         // cc
    const kEdge = walls==='tb' ? Math.cos(aV)*tH : walls==='sides' ? Math.cos(aH)*tV : Math.max(Math.cos(aV)*tH, Math.cos(aH)*tV);
    const pg = mehPortGeom(shape, d, Lp, taperK, aspect, kEdge);
    const Sp = nP*pg.A;                                   // mm^2, horn-side area of all ports of one driver
    const Mp = pg.m/nP;                                   // acoustic mass / rho of the parallel ports (1/mm)
    const Leff = Mp*Sp;                                   // equivalent straight-port length (for the maths panel)
    const compRatio = Sd*100/Sp;                          // cone area : port area (SH-50 ~4:1; 10:1 audibly strains)
    const path = cdPath + z;                              // CD diaphragm -> entry, on axis
    const fNull = c/(4*path);
    const A = Az(z);
    const lamTop = c/top;
    const Amax = lamTop*lamTop/(4*Math.PI);               // circle with circumference = lambda
    // port layout: 'ring' = cluster round the entry point, 'row' = a line of
    // holes running along the wall toward the mouth, centred on the entry.
    const row = s[p+'Layout']==='row';
    // (a corner trapezoid's legs run parallel to the corner, so its centre width is what must fit)
    const lay = corners ? mehCornerLayout(nP, shape==='trap' ? d : pg.sa, pg.sl) : mehPortLayout(nP, row, pg.sa, pg.sl);
    const footprint = lay.across, alongLen = lay.along;
    const zAlong = z/Math.cos(alpha), slantW = zB/Math.cos(alpha);
    const fitAcross = corners ? footprint <= across : footprint <= across - 6;
    const fitAlong = alongLen/2 <= zAlong + 0.01 && zAlong + alongLen/2 <= slantW - 10;
    const fit = fitAcross && fitAlong;
    const overhang = Math.max(0, (frame - (across + 2*t))/2);
    const coneDia = 2*Math.sqrt(Sd*100/Math.PI);
    const coneRatio = coneDia/(c/top);                    // cone dia / wavelength at top
    const ratio = 1+vas/vb;
    const vented = s[p+'Rear']==='vented';
    const fb = mehClamp(s[p+'Fb'],10,400,fs);
    const fc = vented ? fb : fs*Math.sqrt(ratio);
    const qtc = qts*Math.sqrt(ratio);
    const fHM = 2*fs/qts;
    const coneR = Math.sqrt(Sd*100/Math.PI);
    // every port must still open straight into the cone's chamber (corner ports sit out at the wall edges)
    const uMax = corners ? across/2 : footprint/2;
    const chamberR = Math.max(coneR, frame*0.42);         // open area under the frame (cone + surround)
    const reach = Math.hypot(uMax, Math.abs(off) + alongLen/2);
    const underCone = reach <= chamberR + 1;
    // ports beyond the chamber need a short duct (~8 mm deep) inside the mounting plate -- its air adds to the front chamber
    const ductCC = Math.max(0, reach - chamberR) * Math.min(footprint, 2*chamberR) * 8 / 1000;
    const Vmm = (vfc + ductCC)*1000;
    const fh = c/(2*Math.PI)*Math.sqrt(1/(Mp*Vmm));       // front-chamber / port resonance
    const behind = depth*0.6 + Lp + 5 + Math.abs(off)*0.5;         // cone acoustic centre -> wall face (+ sideways run to an offset port)
    const portAreaRatio = n*Sp/A;                         // all entry ports vs horn cross-section
    return { key:p, z, n, walls, across, alpha, along:z/Math.cos(alpha), nP, d, Lp, Sd, fs, qts, vas, vb,
      shape, taperK, aspect, off, pg, lay, Mp, compRatio, coneR, underCone,
      frame, depth, vfc, Sp, Leff, Vmm, fh, path, fNull, nullRatio:fNull/top, A, Amax, areaOK:A<=Amax,
      footprint, alongLen, row, corners, kEdge, chamberR, ductCC, fitAcross, fitAlong, fit, overhang, portAreaRatio, coneDia, coneRatio, vented, fb, fc, qtc, fHM, behind,
      top, bottom, arrive:(behind + L - z)/c };
  }

  const cdMinXo = mehClamp(s.cdMinXo,100,10000,800);
  const cd = { path:cdPath, minXo:cdMinXo, xoOK: hfHp >= cdMinXo, fs:mehClamp(s.cdFs,100,5000,500), top:mehClamp(s.cdTop,2000,30000,17000),
               body:mehClamp(s.cdBody,40,400,150), arrive:(cdPath+L)/c };
  const woof = band('woof', ways===3 ? wmXo : loLp, 40, true);
  const mid = ways===3 ? band('mid', loLp, wmXo, false) : null;
  // ---- every port outline inside the horn's inner face, on every wall the band uses ----
  [mid, woof].filter(Boolean).forEach(b=>{
    b.edgeOK = b.ribOK = true; ['r','l','t','b'].forEach(w=>{
      if(!mehWallHas(b.walls, w)) return;
      const side = w==='r' || w==='l', P = mehPlacePorts(b, side ? aH : aV, side ? tV : tH, dt, zB, t);
      if(!P.inside) b.edgeOK = false; if(!P.rib) b.ribOK = false;
    });
    b.fit = b.fit && b.edgeOK && b.ribOK;
  });
  // ---- physical clearances: drivers vs the CD body + mounting plate, and vs each other ----
  const z0 = (()=>{ const w = mehClamp(s.thr,0,400,0); if(w < 20) return 0; const m = Math.min(zB - 30, ...[mid, woof].filter(Boolean).map(b=> b.z - (b.alongLen/2 + 4)*Math.cos(b.alpha))); return m < 20 ? 0 : Math.min(w, m); })();
  const cx = s.coax ? { cdPath, cdFs:cd.fs, cdTop:cd.top, cxXo:mehClamp(s.cxXo,1000,15000,4000), cxPath:mehClamp(s.cxPath,0,200,45) + set, cxFs:mehClamp(s.cxFs,100,10000,2500), cxTop:mehClamp(s.cxTop,2000,40000,19000), cxAlign:s.cxAlign!==false } : null;
  [mid, woof].filter(Boolean).forEach(b=>{ if(!b.vented) return; const g = (k, d0)=> mehClamp(s[b.key+k],5,600,d0), w1 = g('RpW',60), h1 = g('RpH',60), p = { n:Math.round(mehClamp(s[b.key+'RpN'],1,12,1)), w1, h1, w2:s[b.key+'RpW2'] >= 5 ? g('RpW2',w1) : w1, h2:s[b.key+'RpH2'] >= 5 ? g('RpH2',h1) : h1 }; p.len = HornRPort.length(p, b.vb, b.fb); p.area = p.n*Math.min(p.w1*p.h1, p.w2*p.h2)/100; b.rp = p; });
  const plateW = Math.max(dt + 2*t/Math.min(Math.cos(aH),Math.cos(aV)) + 40, cd.body*0.8);
  const cdDep = Math.max(50, cd.body*0.55);
  const obstaclesCD = [ { c:[0,0,(z0 ? 0 : -t) - set], n:[0,0,-1], r:cd.body/2, len:cdDep, u:[1,0,0], v:[0,1,0] } ];
  const inPlate = q=> z0 ? Math.hypot(q[0], q[1]) < Math.max(cd.body*0.4, (mehClamp(s.thrN,0,8,4) ? mehClamp(s.thrBcd,20,300,76) + mehClamp(s.thrHd,2,20,6.6) + 12 : 0)/2) && q[2] > -set && q[2] < 10 - set : Math.abs(q[0]) < plateW/2 && Math.abs(q[1]) < plateW/2 && q[2] > -t && q[2] < -0.5;
  const frames = mehFramesPure(aH, aV, dt), poses = [];
  [mid, woof].filter(Boolean).forEach(b=>{
    b.hitCD = false; b.hitSelf = false; b.hitOther = false; b.hitFront = 0; b.hitFlare = false;
    Object.entries(frames).forEach(([w,F])=>{ if(!mehWallHas(b.walls,w)) return;
      const along = b.z/Math.cos(F.a) + b.off;
      poses.push({ b, w, frame:b.frame, depth:b.depth, u:F.u, v:F.v, n:F.n, c: mv.add(mv.add(F.o, mv.sc(F.v, along)), mv.sc(F.n, t)) });
    });
  });
  // (_noClash: the optimiser has already cleared this geometry -- skip the sampling for speed)
  poses.forEach(P=>{ P.cyls = mehDriverCyls(P); });
  if(!s._noClash){
  {   // v0.474 every driver stays behind the front of the box: behind the mouth, or behind the front frame where the box is wider than the mouth
    const tr = a=> two && a > Math.PI/4 && f2*Math.tan(a) > t/Math.cos(a) + 2, wm = Wm/2 + (tr(aH2) ? 0 : t/Math.cos(aH2)), hm = Hm/2 + (tr(aV2) ? 0 : t/Math.cos(aV2)), eT = s.encLink===false ? mehClamp(s.encT,3,60,t) : t, far = (P, k, sg)=> Math.max(...P.cyls.flatMap(cy=> [0, cy.len].map(q=>{ const c = cy.c[k] + cy.n[k]*q; return (sg ? c : Math.abs(c)) + cy.r*Math.sqrt(Math.max(0, 1 - cy.n[k]*cy.n[k])); })));
    const lim = poses.some(P=> far(P, 0) + 5 > wm || far(P, 1) + 5 > hm) ? L - eT : L; poses.forEach(P=>{ P.b.hitFront = Math.max(P.b.hitFront, far(P, 2, 1) - lim); }); [mid, woof].filter(Boolean).forEach(b=>{ if(b.hitFront < 0.5) b.hitFront = 0; }); }
  // the wider boards spread out in front of the drivers: no part of a driver may be inside them
  const flat = a=> a > Math.PI/4 && f2*Math.tan(a) > t/Math.cos(a) + 2, mwF = flat(aH2) ? Wm/2 : 1e9, mhF = flat(aV2) ? Hm/2 : 1e9;
  if(two) poses.forEach(P=>{ if(mehFlareHit(P.cyls, { zB, L, t, w0:Wz(zB)/2, h0:Hz(zB)/2, tw:tH2, th:tV2, aw:t/Math.cos(aH2), ah:t/Math.cos(aV2), wm:mwF, hm:mhF })) P.b.hitFlare = true; });
  poses.forEach(P=>{
    if(mehCylsHit(P.cyls, obstaclesCD) || P.cyls.some(cy=> mehCylSamples(cy).some(inPlate))) P.b.hitCD = true;
  });
  for(let i=0;i<poses.length;i++) for(let j=i+1;j<poses.length;j++){
    const A = poses[i], B = poses[j]; if(!mehCylsHit(A.cyls, B.cyls)) continue;
    if(A.b===B.b) A.b.hitSelf = true; else { A.b.hitOther = true; B.b.hitOther = true; }
  }
  }
  [mid, woof].filter(Boolean).forEach(b=>{ b.clear = !b.hitCD && !b.hitSelf && !b.hitOther && !b.hitFront && !b.hitFlare; });
  // entry-to-entry spacing rule (woofer vs next-higher entry)
  let spacing = null;
  if(mid){
    const gap = Math.abs(woof.z - mid.z);
    spacing = { gap, max:c/(4*wmXo), ok: gap <= c/(4*wmXo) };
  }
  // Molloy directivity factor with the angle widening below pattern control
  const molloyQ = (h,v)=> 180/(Math.asin(Math.sin(h/2*Math.PI/180)*Math.sin(v/2*Math.PI/180))*180/Math.PI);
  const Q0 = molloyQ(H,V);
  const dirGain = f=> {
    const h = Math.min(180, H*Math.max(1, fpcH/f)), v = Math.min(180, V*Math.max(1, fpcV/f));
    return Math.sqrt(molloyQ(h,v)/Q0);
  };
  // flat panel (inner face) dims for the four walls + mitre angles
  const sideSlant = (zB - z0)/Math.cos(aH), tbSlant = (zB - z0)/Math.cos(aV);
  const nR = [Math.cos(aH),0,-Math.sin(aH)], nT = [0,Math.cos(aV),-Math.sin(aV)];
  const dihedral = 180 - Math.acos(nR[0]*nT[0]+nR[1]*nT[1]+nR[2]*nT[2])*180/Math.PI;
  const mitre = dihedral/2;               // face-to-cut angle on each board
  // Butt joints: top/bottom sit INSIDE the side walls, so each side wall
  // grows by the top/bottom panels' thickness measured along its face
  // (t / cos(V/2)) at both long edges. Every long edge is bevelled so its
  // cut face lies in the neighbouring panel's plane; every end is cut in
  // the plane square to the horn axis (throat end flush on the CD plate).
  const cH = Math.cos(aH), cV = Math.cos(aV);
  const buttTilt = Math.asin(Math.sin(aH)*Math.sin(aV))*180/Math.PI;
  const walls = {
    side:{ qty:2, throat:Hz(z0) + 2*t/cV, mouth:Hz(zB) + 2*t/cV, slant:sideSlant, endBevel:H/2 },
    tb:  { qty:2, throat:Wz(z0), mouth:Wz(zB), slant:tbSlant,  endBevel:V/2 },
  };
  // the four boards of the wider part, made the same way: every end square to the axis, so the two parts meet face to face at the break
  const cH2 = Math.cos(aH2), cV2 = Math.cos(aV2);
  // v0.482 with a second flare all eight boards are mitred: along the edges by half the angle between them, and at the break by half the bend. e0 and e1 say how far the outer face
  // starts and stops past the inner one, in board thicknesses. Past 45 degrees the mouth ends are cut along the axis instead, flush with the sides of the box
  const flush = a=> two && a > Math.PI/4 && f2*Math.tan(a) > t/Math.cos(a) + 2, trimH = flush(aH2), trimV = flush(aV2);
  const brd = (a, o, h0, dz, e0, e1)=>{ const S = dz/Math.cos(a), l = S + Math.max(0, t*e1), w1 = t*(1 - Math.sin(a)*Math.sin(o))/Math.cos(o), k = Math.cos(a)*Math.tan(o); return { qty:2, throat:2*(h0 + w1), mouth:2*(h0 + l*k + w1), slant:S, l, w1, e0, e1, mitre:Math.acos(Math.sin(a)*Math.sin(o))*90/Math.PI }; };
  const bH = (aH2 - aH)/2, bV = (aV2 - aV)/2, walls2 = two ? { side:brd(aH2, aV2, Hz(zB)/2, f2, Math.tan(bH), trimH ? -1/tH2 : tH2), tb:brd(aV2, aH2, Wz(zB)/2, f2, Math.tan(bV), trimV ? -1/tV2 : tV2) } : null;
  Object.assign(walls.side, { l:sideSlant + t*tH, e0:tH, e1:tH }); Object.assign(walls.tb, { l:tbSlant + t*tV, e0:tV, e1:tV });
  if(two){ walls.side = Object.assign(brd(aH, aV, Hz(z0)/2, zB - z0, tH, -Math.tan(bH)), { endBevel:H/2 }); walls.tb = Object.assign(brd(aV, aH, Wz(z0)/2, zB - z0, tV, -Math.tan(bV)), { endBevel:V/2 }); }
  const steep = Math.max(H/2, V/2, two ? 0 : buttTilt, ...[walls, walls2].filter(Boolean).flatMap(w=> [w.side, w.tb]).flatMap(b=> [b.mitre || 0, Math.atan(Math.abs(b.e1))*180/Math.PI]));
  // enclosure: 5 panels (sides, top, bottom, back) wrapped round the horn; the horn mouth is the front
  const encT = s.encLink===false ? mehClamp(s.encT,3,60,t) : t;
  // v0.472 the drivers reach past a small mouth: the box is then made wide enough for them, with a front frame round the mouth
  const reach = [0, 0, 0]; poses.forEach(P=> P.cyls.forEach(cy=> [0, cy.len].forEach(q=> [0, 1, 2].forEach(k=>{ const c = cy.c[k] + cy.n[k]*q, e = cy.r*Math.sqrt(Math.max(0, 1 - cy.n[k]*cy.n[k])); reach[k] = Math.max(reach[k], k===2 ? e - c : Math.abs(c) + e); }))));
  const mw = trimH ? Wm : Wm + 2*t/cH2, mh = trimV ? Hm : Hm + 2*t/cV2, room = (m, r)=> r + 5 > m/2 ? Math.max(m + 40, 2*Math.ceil(r + 5)) : m;
  const cabinet = { w:room(mw, reach[0]) + 2*encT, h:room(mh, reach[1]) + 2*encT, mw, mh, encT,
    d: L + Math.max(t + cdDep + set, t + 60 + set, reach[2]) + 20 + encT };
  return { ways, H, V, aH, aV, tH, tV, dt, L, t, Wm, Hm, fpcH, fpcV, zH0, zV0,
    hfHp, loLp, wmXo, dampQ, cd, woof, mid, spacing, plateW, cdDep, poses, Q0, dirGain, walls, dihedral, mitre, buttTilt, cabinet,
    Wz, Hz, Az, xEff, mouthArea:Wm*Hm, z0, cx, two, zB, f2:two ? f2 : 0, H2, V2, aH2, aV2, tH2, tV2, walls2, trimH, trimV, steep, set };
}

// ---------------------------------------------------------------
// Acoustic model per band (complex, relative to HF arrival time)
// ---------------------------------------------------------------
// ---- v0.481 multi-entry horn extras: a coaxial compression driver, shaped rear ports, a printed throat adapter ----
// Coaxial compression driver (two diaphragms, one exit) as the throat source of a multi-entry horn.
// It stays ONE throat source for the horn solve (1D, 2D and 3D); only the filter on that source changes.
// lib = { mehXo, mehHp2, mehLp2, cMul, cAdd, cScale, cExpJ, cAbs, MEH_C } from the app's MEH core.
const HornCoax = (() => {
  // s: cxXo (Hz), cxType ('LR2'|'LR4'...), cxPath (mm, high diaphragm path), cdPath (mm, mid diaphragm path),
  //    cxFs / cxTop for the high section, cdFs / cdTop for the mid section
  // trim = { delay (ms on the high section, negative = it is early), pol, gain }
  function sections(lib, s, hfHp, f, ideal) {
    const { mehXo, mehHp2, mehLp2, cMul } = lib;
    let mid = cMul(mehXo(s.hfHpType || 'LR4', 'hp', f, hfHp), mehXo(s.cxType || 'LR4', 'lp', f, s.cxXo));
    let high = mehXo(s.cxType || 'LR4', 'hp', f, s.cxXo);
    if (!ideal) {
      mid = cMul(cMul(mid, mehHp2(f, s.cdFs, 0.8)), mehLp2(f, s.cdTop, 0.7));
      high = cMul(cMul(high, mehHp2(f, s.cxFs, 0.8)), mehLp2(f, s.cxTop, 0.7));
    }
    return { mid, high };
  }
  // the DSP trim that lines the high diaphragm up with the mid one: the path difference, and level at the crossover
  function trim(lib, s) { return { delay: (s.cxPath - s.cdPath) / lib.MEH_C * 1000, pol: /^LR[26]$/.test(s.cxType) ? -1 : 1, gain: 1 }; }
  // throat source response: what replaces "xo hp * driver hp * driver lp" in mehHfBand / the solved filt()
  function source(lib, s, hfHp, f, opt) {
    const { cMul, cAdd, cScale, cExpJ, MEH_C } = lib, o = opt || {};
    const k = sections(lib, s, hfHp, f, o.ideal), T = o.trim || trim(lib, s);
    // the high diaphragm's own travel time relative to the mid one, then the DSP delay that cancels it
    const travel = (s.cxPath - s.cdPath) / MEH_C;
    const high = cScale(cMul(k.high, cExpJ(-2 * Math.PI * f * (travel + T.delay / 1000 * (s.cxAlign === false ? 0 : -1)))), T.pol * T.gain);
    return { sum: cAdd(k.mid, high), mid: k.mid, high };
  }
  // first cancellation from the reflection off each diaphragm, for the Checks list
  function nulls(lib, s, z) { return { mid: lib.MEH_C / (4 * (s.cdPath + (z || 0))), high: lib.MEH_C / (4 * (s.cxPath + (z || 0))) }; }
  return { sections, trim, source, nulls };
})();
// Rear (bass reflex) ports with a real shape: straight or tapered slots, sized from the box. mm, L, Hz.
const HornRPort = (() => {
  let C = 343000;
  // width and height each go in a straight line from the inside end (w1, h1) to the outside end (w2, h2), mm: the area is their product. Returns acoustic mass / rho (1/mm)
  function tube(w1, h1, w2, h2, len) { const q = w2 * h1 - w1 * h2; return Math.abs(q) < 1e-7 * w1 * h1 ? len / Math.sqrt(w1 * h1 * w2 * h2) : len * Math.log(w2 * h1 / (w1 * h2)) / q; }
  // end corrections as mass: 0.85 r at an end set in a wall, 0.61 r at a free end (r = radius of the same area)
  function ends(S1, S2, kIn, kOut) { const m = (S, k) => k * Math.sqrt(S / Math.PI) / S; return m(S1, kIn) + m(S2, kOut); }
  // p = { n, w1, h1, w2, h2, len, kIn, kOut } : n equal ports, each a w x h slot, w2/h2 at the outer end
  function mass(p) {
    const S1 = p.w1 * p.h1, S2 = (p.w2 || p.w1) * (p.h2 || p.h1);
    return (tube(p.w1, p.h1, p.w2 || p.w1, p.h2 || p.h1, p.len) + ends(S1, S2, p.kIn == null ? 0.85 : p.kIn, p.kOut == null ? 0.85 : p.kOut)) / p.n;
  }
  function fb(p, VbL) { return C / (2 * Math.PI) * Math.sqrt(1 / (mass(p) * VbL * 1e6)); }
  // length for a wanted tuning; null when even a hole in a panel tunes too low (ports too small) 
  function length(p, VbL, Fb) {
    const want = Math.pow(C / (2 * Math.PI * Fb), 2) / (VbL * 1e6), at = L => mass(Object.assign({}, p, { len: L }));
    if (at(0) > want) return null;
    let lo = 0, hi = 10; while (at(hi) < want && hi < 1e6) hi *= 2;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (at(m) < want) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  // what the solver core's ported box needs: one equivalent straight port of the same mass at the narrowest area
  function equivalent(p) { const S = Math.min(p.w1 * p.h1, (p.w2 || p.w1) * (p.h2 || p.h1)) * p.n; return { S_m2: S * 1e-6, Leff_m: mass(p) * S / 1000 }; }
  return { tube, ends, mass, fb, length, equivalent, air: c => { C = c; } };
})();
// Printable throat adapter: round driver exit -> the horn's rectangle, as a closed STL solid. mm.
const HornThroat = (() => {
  // o = { exit (mm dia), len, W, H (inner rectangle at the far end), wall, flange (dia), flangeT, bolts, bcd, boltD, boltAt (deg), n, m }
  // bolts > 0 cuts that many through holes of boltD on a bcd circle in the flange; build() returns { err } when they do not fit.
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  // flat polygon with holes -> triangles, anticlockwise seen from +z (outer anticlockwise, holes given anticlockwise)
  function fill(outer, holes) {
    let poly = outer.slice();
    const todo = holes.map(h => h.slice().reverse()).sort((a, b) => Math.max(...b.map(p => p[0])) - Math.max(...a.map(p => p[0])));
    const hits = (a, b, ring) => ring.some((p, i) => { const q = ring[(i + 1) % ring.length]; if (same(p, a) || same(q, a) || same(p, b) || same(q, b)) return false; return cross(a, b, p) * cross(a, b, q) < 0 && cross(p, q, a) * cross(p, q, b) < 0; });
    todo.forEach((h, hi) => {
      let m = 0; h.forEach((p, i) => { if (p[0] > h[m][0]) m = i; });
      const M = h[m], order = poly.map((p, i) => [Math.hypot(p[0] - M[0], p[1] - M[1]), i]).sort((a, b) => a[0] - b[0]);
      // the bridge must leave the boundary into the solid and cross nothing
      const found = order.find(([, i]) => { const v = poly[i], a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length];
        const inside = cross(a, v, b) >= 0 ? cross(a, v, M) > 0 && cross(v, b, M) > 0 : cross(a, v, M) > 0 || cross(v, b, M) > 0;
        return inside && !hits(M, v, poly) && !todo.slice(hi).some(r => hits(M, v, r)); });
      if (!found) throw new Error('no bridge');
      const i = found[1];
      poly = poly.slice(0, i + 1).concat(h.slice(m), h.slice(0, m + 1), poly.slice(i));
    });
    const out = [];
    while (poly.length > 3) {
      let best = -1, score = -1;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[(i + poly.length - 1) % poly.length], b = poly[i], c = poly[(i + 1) % poly.length], x = cross(a, b, c);
        if (x <= 1e-9) continue;
        if (poly.some(p => !same(p, a) && !same(p, b) && !same(p, c) && cross(a, b, p) >= -1e-9 && cross(b, c, p) >= -1e-9 && cross(c, a, p) >= -1e-9)) continue;
        const L = Math.max((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, (c[0] - b[0]) ** 2 + (c[1] - b[1]) ** 2, (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2);
        if (x / L > score) { score = x / L; best = i; }                    // the fattest ear first
      }
      if (best < 0) throw new Error('no ear');
      out.push([poly[(best + poly.length - 1) % poly.length], poly[best], poly[(best + 1) % poly.length]]);
      poly.splice(best, 1);
    }
    out.push(poly);
    return out;
  }
  function build(o) {
    const n = 4 * Math.max(8, Math.round((o.n || 128) / 4)), m = Math.max(4, o.m || 32), r = o.exit / 2;
    const wall = o.wall || 6;
    // radial distance to the inner surface at angle th and fraction u of the length:
    // a superellipse whose exponent runs from 2 (circle) towards a sharp rectangle
    const inner = (u, th) => {
      const s = u * u * (3 - 2 * u), a = r + (o.W / 2 - r) * s, b = r + (o.H / 2 - r) * s;
      const p = 2 / Math.max(1e-3, 1 - 0.98 * u * u), c = Math.abs(Math.cos(th)), q = Math.abs(Math.sin(th));
      const k = Math.pow(Math.pow(c / a, p) + Math.pow(q / b, p), -1 / p);
      if (u >= 1) return Math.min(c > 1e-9 ? a / c : 1e9, q > 1e-9 ? b / q : 1e9);
      return k;
    };
    const fT = o.flangeT || 10, fR = Math.max((o.flange || 0) / 2, r + wall);
    const ang = i => 2 * Math.PI * i / n;
    const rows = [];                                       // inner rows, then outer rows back down
    const zs = Array.from({ length: m + 1 }, (_, j) => o.len * j / m);
    const ring = (z, rf) => Array.from({ length: n }, (_, i) => { const th = ang(i), k = rf(th); return [k * Math.cos(th), k * Math.sin(th), z]; });
    zs.forEach(z => rows.push(ring(z, th => inner(z / o.len, th))));
    // outer skin: inner + wall, never inside the flange near the driver
    // the outside is as far out as a ball of the wall's size reaches when it rolls along the inside, so the wall is that thick square to the surface, also where the inside opens fast
    const zI = Array.from({ length: 4 * m + 1 }, (_, j) => o.len * j / (4 * m)), rI = zI.map(z => Array.from({ length: 2 * n }, (_, i) => inner(z / o.len, Math.PI * i / n))), kept = new Map();
    const skinAt = (z, th) => { const key = z.toFixed(4) + '|' + th.toFixed(5); if (kept.has(key)) return kept.get(key); let best = inner(z / o.len, th) + wall; const i0 = Math.round(th * n / Math.PI); zI.forEach((zp, j) => { const dz = zp - z, h2 = wall * wall - dz * dz; if (h2 <= 0) return; for (let i = -(n >> 1); i <= n >> 1; i++) { const q = (i0 + i + 4 * n) % (2 * n), r0 = rI[j][q], a = Math.PI * q / n - th, y = r0 * Math.sin(a), g = h2 - y * y; if (g > 0) best = Math.max(best, r0 * Math.cos(a) + Math.sqrt(g)); } }); kept.set(key, best); return best; };
    const outerAt = (z, th) => Math.max(skinAt(z, th), z <= fT ? fR : 0);
    const nB = o.bolts | 0, holes = [];
    const back = [o.len].concat(zs.filter(z => z < o.len && z > fT).reverse(), [fT + 1e-3, fT, 0]).filter(z => z <= o.len);
    back.forEach(z => rows.push(ring(z, th => outerAt(z, th))));
    let skin = -1;                                          // the strip that is the back face of the flange
    if (nB > 0) {
      const R = o.bcd / 2, h = o.boltD / 2, skinR = i => skinAt(fT, ang(i));
      const widest = Math.max(...Array.from({ length: n }, (_, i) => skinR(i)));
      if (!(h > 0) || !(o.len > fT)) return { err: 'No room for bolt holes: check the bolt size and the adapter length.' };
      if (R - h < widest + 1) return { err: `The bolt holes cut into the adapter wall: use a bolt circle of at least ${Math.ceil(2 * (widest + 1 + h))} mm.` };
      if (R + h > fR - 2) return { err: `The bolt holes break the flange edge: use a flange of at least ${Math.ceil(2 * (R + h + 2))} mm.` };
      if (2 * R * Math.sin(Math.PI / Math.max(2, nB)) < 2 * h + 2 && nB > 1) return { err: 'The bolt holes run into each other.' };
      const a0 = (o.boltAt == null ? 45 : o.boltAt) * Math.PI / 180;
      for (let k = 0; k < nB; k++) { const c = a0 + 2 * Math.PI * k / nB; holes.push(Array.from({ length: 24 }, (_, i) => [R * Math.cos(c) + h * Math.cos(2 * Math.PI * i / 24), R * Math.sin(c) + h * Math.sin(2 * Math.PI * i / 24)])); }
      skin = rows.length - 3;                               // rows: ... skin at fT, flange at fT, flange at 0
      rows[skin] = ring(fT, th => skinAt(fT, th));
    }
    const tri = [];
    for (let j = 0; j < rows.length; j++) {                // last outer row joins the first inner row (the mounting face)
      const A = rows[j], B = rows[(j + 1) % rows.length];
      if (nB > 0 && (j === skin || j === rows.length - 1)) continue;
      for (let i = 0; i < n; i++) { const k = (i + 1) % n; tri.push([A[i], B[k], A[k]], [A[i], B[i], B[k]]); }
    }
    if (nB > 0) {
      const xy = row => row.map(p => [p[0], p[1]]), at = (z, t) => t.map(p => [p[0], p[1], z]);
      fill(xy(rows[skin + 1]), [xy(rows[skin])].concat(holes)).forEach(t => tri.push(at(fT, t)));                 // back of the flange
      fill(xy(rows[rows.length - 1]), [xy(rows[0])].concat(holes)).forEach(t => tri.push(at(0, t).reverse()));   // mounting face
      holes.forEach(H => H.forEach((p, i) => { const q = H[(i + 1) % H.length], P0 = [p[0], p[1], 0], P1 = [p[0], p[1], fT], Q0 = [q[0], q[1], 0], Q1 = [q[0], q[1], fT]; tri.push([P0, Q1, Q0], [P0, P1, Q1]); }));
    }
    const area = u => { let a = 0; for (let i = 0; i < n; i++) { const t0 = ang(i), t1 = ang(i + 1), k0 = inner(u, t0), k1 = inner(u, t1); a += 0.5 * k0 * k1 * Math.sin(t1 - t0); } return a; };
    return { tri, area, inner, rows };
  }
  function check(tri) {                                    // closed and consistently wound, and the volume
    const key = p => p.map(v => v.toFixed(4)).join(), E = new Map(); let vol = 0;
    tri.forEach(([a, b, c]) => {
      vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
      [[a, b], [b, c], [c, a]].forEach(([p, q]) => { const x = key(p), y = key(q); if (x === y) return; const k = x < y ? x + '|' + y : y + '|' + x; const e = E.get(k) || [0, 0]; e[0]++; e[1] += x < y ? 1 : -1; E.set(k, e); });
    });
    let open = 0; E.forEach(e => { if (e[0] !== 2 || e[1] !== 0) open++; });
    return { open, vol };
  }
  function stl(tri) {
    const f = v => v.toFixed(4);
    return 'solid throat\n' + tri.map(t => `facet normal 0 0 0\nouter loop\n${t.map(p => `vertex ${p.map(f).join(' ')}`).join('\n')}\nendloop\nendfacet`).join('\n') + '\nendsolid throat\n';
  }
  return { build, check, stl };
})();
// a vented rear box from the driver's own data: Thiele and Small's fourth-order response, with a normal box leak (QL 7)
function mehVentH(f, b){ const h = b.fb/b.fs, q = Math.sqrt(h), Ql = 7, Q = b.qts, r = f/Math.sqrt(b.fs*b.fb), a1 = (Ql + h*Q)/(q*Ql*Q), a2 = (h + (b.vas/b.vb + 1 + h*h)*Ql*Q)/(h*Ql*Q), a3 = (h*Ql + Q)/(q*Ql*Q); return cDiv([r**4, 0], [r**4 - a2*r*r + 1, a3*r - a1*r**3]); }
// the source at the throat, before the horn: one diaphragm, or two with their own crossover
const MEH_LIB = { mehXo, mehHp2, mehLp2, cMul, cAdd, cScale, cExpJ, cAbs, get MEH_C(){ return MEH_C; } };
function mehThroat(d, s, f){ if(d.cx) return HornCoax.source(MEH_LIB, Object.assign({}, s, d.cx), d.hfHp, f).sum; return cMul(cMul(mehXo(s.hfHpType,'hp',f,d.hfHp), mehHp2(f,d.cd.fs,0.8)), mehLp2(f,d.cd.top,0.7)); }
// the printed adapter: from the driver's round exit to the horn's rectangle at z0, with the driver's bolt holes in its flange
function mehAdapter(d, s, fine){ if(!d.z0) return null; const N = Math.round(mehClamp(s.thrN,0,8,4)), bcd = mehClamp(s.thrBcd,20,300,76), hd = mehClamp(s.thrHd,2,20,6.6); return HornThroat.build({ exit:d.dt, len:d.z0 + d.set, W:d.Wz(d.z0), H:d.Hz(d.z0), wall:mehClamp(s.thrWall,2,30,6), flange:Math.max(d.cd.body*0.8, N ? bcd + hd + 12 : 0), flangeT:Math.min(10, (d.z0 + d.set)/2), bolts:N, bcd, boltD:hd, boltAt:N===4 ? 45 : 0, n:fine ? 128 : 48, m:fine ? 32 : 12 }); }
function mehHornZ(d, z, f){               // conical-horn wave impedance / rho
  const kx = 2*Math.PI*f/MEH_C * d.xEff(z);
  return cScale(cDiv([0,kx],[1,kx]), MEH_C/d.Az(z));
}
function mehBranchZ(b, f, dampQ){         // port mass + chamber compliance + loss, / rho
  const w = 2*Math.PI*f, M = b.Mp, Cc = b.Vmm/(MEH_C*MEH_C);
  const R = 2*Math.PI*b.fh*M/dampQ;
  return [R, w*M - 1/(w*Cc)];
}
// transmission past a set of n side-branch taps
function mehTapT(d, b, f){
  const Zb = cScale(mehBranchZ(b,f,d.dampQ), 1/b.n);
  const Zh = mehHornZ(d, b.z, f);
  const twoZb = cScale(Zb,2);
  return cDiv(twoZb, cAdd(twoZb, Zh));
}
// port volume-velocity transfer (chamber low-pass loaded by the horn)
function mehPortH(d, b, f){
  const w = 2*Math.PI*f;
  const Zc = [0, -(MEH_C*MEH_C)/(w*b.Vmm)];
  const Zp = cAdd(mehBranchZ(b,f,d.dampQ), [0, 1/(w*b.Vmm/(MEH_C*MEH_C))]); // strip chamber term -> port only
  const Zload = cScale(mehHornZ(d,b.z,f), b.n/2);
  return cDiv(Zc, cAdd(Zc, cAdd(Zp, Zload)));
}
function mehConeBand(d, s, b, f, xoFn, others){
  let h = xoFn(f);
  if(b.vented) h = cMul(h, mehVentH(f,b));
  else h = cMul(h, mehHp2(f,b.fc,b.qtc));
  if(!s.massEq) h = cMul(h, mehLp1(f,b.fHM));
  h = cMul(h, mehPortH(d,b,f));
  // reflection off the CD diaphragm end: first null at c/(4*path)
  const ph = -2*Math.PI*f*(2*b.path)/MEH_C;
  h = cMul(h, cScale(cAdd([1,0], cScale(cExpJ(ph), MEH_REFL)), 1/(1+MEH_REFL)));
  others.forEach(o=>{ if(o && o.z > b.z) h = cMul(h, mehTapT(d,o,f)); });
  return cMul(h, cExpJ(-2*Math.PI*f*(b.arrive - d.cd.arrive)));
}
function mehHfBand(d, s, f){
  let h = mehThroat(d, s, f);
  if(d.mid) h = cMul(h, mehTapT(d,d.mid,f));
  h = cMul(h, mehTapT(d,d.woof,f));
  return h;
}
function mehBands(d, s, f){
  if(s._sol) return s._sol(d, f);   // v0.440: the bands from the solved horn
  const out = { hf: mehHfBand(d,s,f) };
  if(d.ways===3){
    out.mid = mehConeBand(d,s,d.mid,f, ff=> cMul(mehXo(s.wmType,'hp',ff,d.wmXo), mehXo(s.loLpType,'lp',ff,d.loLp)), [d.woof]);
    out.woof = mehConeBand(d,s,d.woof,f, ff=> mehXo(s.wmType,'lp',ff,d.wmXo), [d.mid]);
  } else {
    out.woof = mehConeBand(d,s,d.woof,f, ff=> mehXo(s.loLpType,'lp',ff,d.loLp), []);
  }
  return out;
}
function mehFreqs(n, f0, f1){ const a=[]; for(let i=0;i<n;i++) a.push(f0*Math.pow(f1/f0, i/(n-1))); return a; }

// level-match each band at its passband centre (what a DSP gain trim does)
function mehLevels(d, s){
  const L = {};
  const hfC = Math.sqrt(d.hfHp*Math.min(d.cx ? d.cx.cxTop : d.cd.top,16000));
  L.hf = 1/Math.max(1e-6, cAbs(mehBands(d,s,hfC).hf));
  const wLo = Math.max(d.woof.fc, 40);
  const wC = Math.sqrt(wLo*(d.ways===3?d.wmXo:d.loLp));
  L.woof = 1/Math.max(1e-6, cAbs(mehBands(d,s,wC).woof));
  if(d.ways===3){ const mC = Math.sqrt(d.wmXo*d.loLp); L.mid = 1/Math.max(1e-6, cAbs(mehBands(d,s,mC).mid)); }
  return L;
}

// best delay (ms, applied to `lo`; negative = delay `hi` instead) and polarity
function mehBestDelay(freqs, hi, lo, allowPol, xoType, tauStep){
  // prefer the time-coherent answer: small |delay| and the polarity the
  // filter type expects (LR2 sums flat inverted, BW2 inverted with a +3 dB bump; LR4 / BW3 in phase)
  const expPol = (xoType==='LR2'||xoType==='BW2'||xoType==='LR6') ? -1 : 1;
  let best = { err:Infinity, tau:0, pol:1 };
  const pols = allowPol ? [1,-1] : [expPol];
  for(const pol of pols){
    for(let tau=-2; tau<=2.0001; tau+=(tauStep||0.01)){
      // objective = peak-to-peak flatness of the summed response over the
      // crossover window (+ a small coherence term to break ties)
      let mn=Infinity, mx=-Infinity, coh=0;
      for(let i=0;i<freqs.length;i++){
        const r = cMul(lo[i], cScale(cExpJ(-2*Math.PI*freqs[i]*tau/1000), pol));
        const sum = cAbs(cAdd(hi[i], r)), ideal = cAbs(hi[i])+cAbs(lo[i]);
        const db = 20*Math.log10(Math.max(1e-9,sum));
        mn = Math.min(mn,db); mx = Math.max(mx,db);
        const e = 20*Math.log10(Math.max(1e-9,sum)/Math.max(1e-9,ideal)); coh += e*e;
      }
      const err = (mx-mn) + 0.02*coh/freqs.length + 1.0*Math.abs(tau) + (pol!==expPol ? 1.5 : 0);
      if(err < best.err-1e-9) best = { err, tau:Math.round(tau*100)/100, pol };
    }
  }
  return best;
}

function mehSolve(s, d){
  d = d || computeMEH(s);
  const lv = mehLevels(d,s);
  const withLv = (b,f)=>{ const o={hf:cScale(b.hf,lv.hf), woof:cScale(b.woof,lv.woof)}; if(b.mid) o.mid=cScale(b.mid,lv.mid); return o; };
  // --- delays / polarity ---
  let dly = { hf:+s.dlyHf||0, mid:+s.dlyMid||0, woof:+s.dlyWoof||0 };
  let pol = { hf:s.polHf===-1?-1:1, mid:s.polMid===-1?-1:1, woof:s.polWoof===-1?-1:1 };
  if(s.align==='auto'){
    pol = { hf:1, mid:1, woof:1 };
    const rel = { hf:0, mid:0, woof:0 };
    if(d.ways===3){
      const F1 = mehFreqs(48, d.wmXo*1.5, Math.max(d.hfHp,d.loLp)*2);
      const B1 = F1.map(f=>withLv(mehBands(d,s,f),f));
      const r1 = mehBestDelay(F1, B1.map(b=>b.hf), B1.map(b=>b.mid), s.autoPol, s.hfHpType, s._fast?0.02:0.01);
      rel.mid = r1.tau; pol.mid = r1.pol;
      const F2 = mehFreqs(60, d.wmXo/2, Math.max(d.hfHp,d.loLp)*2);
      const B2 = F2.map(f=>withLv(mehBands(d,s,f),f));
      const hi = B2.map((b,i)=> cAdd(b.hf, cScale(cMul(b.mid, cExpJ(-2*Math.PI*F2[i]*rel.mid/1000)), pol.mid)));
      const r2 = mehBestDelay(F2, hi, B2.map(b=>b.woof), s.autoPol, s.wmType, s._fast?0.02:0.01);
      rel.woof = r2.tau; pol.woof = r2.pol;
    } else {
      const F = mehFreqs(60, Math.min(d.hfHp,d.loLp)/2, Math.max(d.hfHp,d.loLp)*2);
      const B = F.map(f=>withLv(mehBands(d,s,f),f));
      const r = mehBestDelay(F, B.map(b=>b.hf), B.map(b=>b.woof), s.autoPol, s.hfHpType, s._fast?0.02:0.01);
      rel.woof = r.tau; pol.woof = r.pol;
    }
    const mn = Math.min(0, rel.mid, rel.woof);
    dly = { hf:+(-mn).toFixed(2), mid:d.ways===3 ? +(rel.mid-mn).toFixed(2) : 0, woof:+(rel.woof-mn).toFixed(2) };
  }
  // --- full response ---
  const freqs = mehFreqs(s._fast ? 110 : 220, 20, 20000);   // _fast: coarser grid for the optimiser
  const rows = freqs.map(f=>{
    const b = withLv(mehBands(d,s,f),f);
    const dg = s._sol ? 1 : d.dirGain(f);
    const ap = (x,k)=> x ? cScale(cMul(x, cExpJ(-2*Math.PI*f*dly[k]/1000)), pol[k]) : null;
    const hf=ap(b.hf,'hf'), mid=ap(b.mid,'mid'), woof=ap(b.woof,'woof');
    let sum = cAdd(hf, woof); if(mid) sum = cAdd(sum, mid);
    let raw = cAdd(b.hf, b.woof); if(b.mid) raw = cAdd(raw, b.mid);
    return { f, dg, hf:mehDb(cScale(hf,dg)), mid:mid?mehDb(cScale(mid,dg)):null, woof:mehDb(cScale(woof,dg)),
             sum:mehDb(cScale(sum,dg)), raw:mehDb(cScale(raw,dg)), sumFlat:mehDb(sum) };
  });
  // crossover-region ripple (directivity removed, so it's purely summation)
  const lo = d.ways===3 ? d.wmXo/2 : Math.min(d.hfHp,d.loLp)/2;
  const hi = Math.max(d.hfHp,d.loLp)*2;
  const win = rows.filter(r=> r.f>=lo && r.f<=hi).map(r=>r.sumFlat);
  const rawWin = rows.filter(r=> r.f>=lo && r.f<=hi).map(r=>{ // raw also w/o directivity
    return r.raw - 20*Math.log10(r.dg); });
  const ripple = { min:Math.min(...win), max:Math.max(...win), lo, hi,
                   rawMin:Math.min(...rawWin), rawMax:Math.max(...rawWin) };
  return { d, dly, pol, rows, ripple, levels:lv, solved:!!s._sol };
}

