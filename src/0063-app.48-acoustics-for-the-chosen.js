// ---- acoustics for the chosen shape ----
// the bore of a flared port, outer mouth first: a quarter circle, the straight part, a quarter circle
function prtBore(r0, Rf, L, m){ const f = Rf > 0 ? Array.from({ length:m + 1 }, (_, i)=>{ const a = Math.PI/2*i/m; return [r0 + Rf*(1 - Math.sin(a)), Rf*(1 - Math.cos(a))]; }) : [[r0, 0]]; return f.concat(f.slice().reverse().map(q=> [q[0], L - q[1]])).filter((q, i, A)=> !i || q[1] > A[i - 1][1] + 1e-9); }
function prtAcoustics(s, G){
  const fs = gLog(20, 20000, 150);
  if(G.fam==='horn'){
    const L = G.Lh/1000, prof = G.inner, rAt = x=>{ const z = x*1000; for(let i=1;i<prof.length;i++) if(prof[i][1] >= z){ const f = (z - prof[i-1][1])/Math.max(1e-9, prof[i][1] - prof[i-1][1]); return (prof[i-1][0] + (prof[i][0] - prof[i-1][0])*f)/1000; } return prof[prof.length-1][0]/1000; };
    const St = PI_*Math.pow(G.r0/1000, 2), load = (Sf)=> f=>{ const Zt = PC.zIn(PC.chain(Sf, L, 120, f, 0), PC.radZ(G.rm/1000, f)); return 10*Math.log10(Math.max(1e-4, Zt[0]*St/(PC.RHO*PC.C0))); };
    const ld = load(x=> PI_*Math.pow(rAt(x), 2)), cone = load(x=> PI_*Math.pow(G.r0/1000 + (G.rm - G.r0)/1000*x/L, 2));
    const curve = fs.map(f=> [f, ld(f)]), raw = fs.map(f=> [f, cone(f)]);
    const f50 = (()=>{ for(const [f, v] of curve) if(v > -3) return f; return NaN; })();
    return { fs, curve, raw, kind:'load', f50, fmouth:PC.C0/(2*PI_*G.rm/1000) };
  }
  const D = PC.drv(s), e = Math.sqrt(s.Re);   // 1 W into Re
  if(G.fam==='port'){
    const w0 = 2*PI_*s.pFb, Ral = 7/(w0*G.Cab), Rap = w0*G.Map/40;
    const vented = f=>{ const w = 2*PI_*f, Zbox = PC.cdv([1, 0], [1/Ral, w*G.Cab]), Zp = [Rap, w*G.Map], Zb = PC.cdv(PC.cm(Zbox, Zp), PC.ca(Zbox, Zp));
      const U = PC.coneU(D, e, f, Zb), Up = PC.cdv(PC.cm(U, Zbox), PC.ca(Zbox, Zp)); return { U, Up, tot:[U[0] - Up[0], U[1] - Up[1]] }; };
    const bw = Math.max(1000*Math.cbrt(s.pVb/1000), 2.2*D.a*1000), E = PC.edgeRing(bw, bw, 0, 0, 0.002, D.a), stp = f=> PC.diffH(f, E);   // v0.447 a cube of the volume, driver in the middle, as the 2D and 3D solves take it: the sound wraps round it in the bass
    const flat = fs.map(f=> [f, PC.spl(PC.pAt(f, vented(f).tot, 2))]), curve = flat.map(([f, v])=> [f, v + 20*Math.log10(PC.cab(stp(f)))]), raw = fs.map(f=> [f, PC.spl(PC.cm(PC.pAt(f, PC.coneU(D, e, f, PC.radZ(D.a, f)), 2), stp(f)))]);
    // peak port air speed at the driver's rated power, and cone excursion there
    const eP = Math.sqrt(prtP(s)*s.Re), hpF = boxHP(s); let vMax = 0, fV = s.pFb;
    gLog(10, 200, 80).forEach(f=>{ const r = vented(f), v = Math.SQRT2*PC.cab(r.Up)*eP*hpF(f)/e/(PI_*Math.pow(G.r0/1000, 2)); /* peak speed in the narrowest part */ if(v > vMax){ vMax = v; fV = f; } });
    return { fs, curve, flat, raw, kind:'spl', vMax, fV };
  }
  if(G.fam==='line'){
    const L = (G.xEnd - Math.max(s.wall, s.tf))/1000, S = x=> PI_*Math.pow(G.rho(Math.max(s.wall, s.tf) + x*1000)/1000, 2), loss = { none:0, light:0.02, medium:0.05, heavy:0.1 }[s.damp] || 0.05, aM = G.rho(G.xEnd)/1000;
    const sys = f=>{ const M = PC.chain(S, L, 140, f, loss), Zr = s.mouth!=='closed' ? PC.radZ(aM, f) : null, Zb = PC.zIn(M, Zr), U = PC.coneU(PC.bareBack(D), e, f, Zb);
      if(!Zr) return U; const Um = PC.cdv(U, PC.ca(PC.cm(M[2], Zr), M[3])); return [U[0] - Um[0], U[1] - Um[1]]; };
    const bb = G.mesh ? PC.bbox(G.mesh) : null, edg = bb ? PC.rrect(bb.size[0], bb.size[1], 0.5, 18).map(([x, y])=>{ const r = bb.size[0]/2; return { d:Math.max(D.a, (Math.hypot(x, y + (bb.lo[1] + bb.hi[1])/2) - r)/1000), sp:PI_*r/2000 }; }) : G.edges;   // the shell is round all over, so its edges are spread out
    edg.a = D.a; const stp = f=> PC.diffH(f, edg), flat = fs.map(f=> [f, PC.spl(PC.pAt(f, sys(f), 2))]), curve = fs.map(f=> [f, PC.spl(PC.cm(PC.pAt(f, sys(f), 2), stp(f)))]), raw = fs.map(f=> [f, PC.spl(PC.cm(PC.pAt(f, PC.coneU(D, e, f, PC.radZ(D.a, f)), 2), stp(f)))]);
    return { fs, curve, flat, raw, kind:'spl', fq:PC.C0/(4*(L + 0.6*aM)) };
  }
  if(G.vent){ // channel in the wall: box compliance in parallel with the channel (an exact uniform-duct transfer matrix), channel mouth radiating
    const V = G.vent, fill = prtFillK(s, G.cavity/1e6), Cab = G.cavity/1e9*fill/(PC.RHO*PC.C0*PC.C0), A = V.A/1e6, a = V.aEq/1000, Lc = V.L/1000;
    const loss = s.vent==='line' ? ({ none:0.005, light:0.02, medium:0.05, heavy:0.1 }[s.damp] || 0.05) : 0.01, Ral = 7/(2*PI_*V.Fb*Cab);
    const sys = f=>{ const w = 2*PI_*f, M = PC.chain(()=> A, Lc + (V.endIn||0)/1000, 1, f, loss), Zr = PC.radZ(a, f), Zd = PC.zIn(M, Zr), Zbox = PC.cdv([1, 0], [1/Ral, w*Cab]), Zb = PC.cdv(PC.cm(Zbox, Zd), PC.ca(Zbox, Zd));
      const U = PC.coneU(D, e, f, Zb), U1 = PC.cdv(PC.cm(U, Zb), Zd), U2 = PC.cdv(U1, PC.ca(PC.cm(M[2], Zr), M[3])); return { U, U2, tot:[U[0] - U2[0], U[1] - U2[1]] }; };
    G.edges.a = D.a; const stp = f=> PC.diffH(f, G.edges), flat = fs.map(f=> [f, PC.spl(PC.pAt(f, sys(f).tot, 2))]), curve = flat.map(([f, v])=> [f, v + 20*Math.log10(PC.cab(stp(f)))]), raw = fs.map(f=> [f, PC.spl(PC.cm(PC.pAt(f, PC.coneU(D, e, f, PC.radZ(D.a, f)), 2), stp(f)))]);   // v0.438 the sound wraps round the front in the bass, with a port as without
    const band = flat.filter(q=> q[0] >= 200 && q[0] <= 600).map(q=> q[1]).sort((x, y)=> x - y), ref = band[Math.floor(band.length/2)];
    let f3 = NaN; for(const q of flat){ if(q[1] >= ref - 3){ f3 = q[0]; break; } }
    const eP = Math.sqrt(prtP(s)*s.Re), hpF = boxHP(s); let vMax = 0, fV = V.Fb; gLog(10, 300, 90).forEach(f=>{ const v = Math.SQRT2*PC.cab(sys(f).U2)*eP*hpF(f)/e/A; if(v > vMax){ vMax = v; fV = f; } });
    const VbL = G.cavity/1e6;
    return { fs, curve, flat, raw, kind:'spl', vent:true, f3, Fb:V.Fb, fq:V.fq, vMax, fV, fbs:115/(G.front/1000), Qtc:s.Qts*Math.sqrt(1 + s.Vas/(VbL*fill)), fc:s.Fs*Math.sqrt(1 + s.Vas/(VbL*fill)), rip:0, ripBox:0 };
  }
  // sealed enclosure with an edge-diffraction estimate, against a sharp-edged box of the same volume
  const fill = prtFillK(s, G.cavity/1e6), VbL = G.cavity/1e6, Cab = VbL/1000*fill/(PC.RHO*PC.C0*PC.C0);   // cavity mm³ -> L -> m³
  const sealed = (f, edges)=>{ const U = PC.coneU(D, e, f, [0, -1/(2*PI_*f*Cab)]); return PC.cm(PC.pAt(f, U, 2), PC.diffH(f, edges)); };
  const bx = boxDims(VbL, prtCutD(s)/0.9, 15), bw = bx.W, bh = bx.H, by = bh*0.16;
  const sharp = PC.rrect(bw, bh, 0.5, 18).map(([x, y])=> ({ d:Math.hypot(x, y - by)/1000, sp:0.002 }));
  const curve = fs.map(f=> [f, PC.spl(sealed(f, G.edges))]), raw = fs.map(f=> [f, PC.spl(sealed(f, sharp))]);
  const a = s.Vas/(VbL*fill), fc = s.Fs*Math.sqrt(1 + a), Qtc = s.Qts*Math.sqrt(1 + a), f3 = gF3(gLog(10, 1000, 160), f=> gDb(hp2(f, fc, Qtc)));
  const ripple = (c)=>{ const v = c.filter(q=> q[0] >= 200 && q[0] <= 5000).map(q=> q[1]); const sm = v.map((x, i)=> x - (v[Math.max(0, i-6)] + v[Math.min(v.length-1, i+6)])/2); return Math.max(...sm) - Math.min(...sm); };
  return { fs, curve, raw, kind:'spl', fc, Qtc, f3, fbs:115/(G.front/1000), rip:ripple(curve), ripBox:ripple(raw) };
}
let prtCache = { key:'', G:null, parts:null, plan:null };
function prtKey(s){ const k = {}; ['shape','D','Lk','W','H','Dp','Rr','tk','dy','Lline','S0r','taper','mouth','thr','fc','ang','Lw','mouthD','pD','flare','pVb','pFb','pEnds','wall','tf','det','cutD','frameD','Sd','plate','pw','pd','ph','margin','split','vent','vFb','vLen','vG','vH','vRib','fill','gap','mount1','vExit','tD','sW','sH','coil','turns','nTip','eD','eL','eExit','curl','nFit','fil','nSize','shD','shH','pwgDbl','waist'].concat(PWG_KEYS).forEach(n=> k[n] = s[n]); k._drv = prtFam(s)==='enc' ? prtDrvSig(s) : ''; return JSON.stringify(k); }
function prtBuild(s){
  const key = prtKey(s); if(prtCache.key===key) return prtCache;
  let G; try{ G = prtGeometry(s); }catch(e){ G = { err:'Could not build this shape ('+(e && e.message || e)+').' }; }
  const out = { key, G, parts:null, plan:null };
  if(G && G.mesh){ const pl = s.mount1 && G.keep ? PC.planSplitKeep(G.mesh, prtPlate(s), s.margin, G.keep) : PC.planSplit(G.mesh, prtPlate(s), s.margin); out.plan = pl;
    try{ out.parts = s.split ? (G.web ? prtSplitWeb(G, pl) : PC.split(G.mesh, pl)) : [G.mesh]; }catch(e){ out.parts = [G.mesh]; out.splitErr = String(e && e.message || e); } }
  prtCache = out; return out;
}
// three.js geometry with crease-angle normals; build space (front at z = 0, back +z) is turned to face +z and set on the floor
function prtGeo(m, off){
  const n = m.t.length, pos = new Float32Array(n*3), nor = new Float32Array(n*3), p = m.p, fn = new Float32Array(n), vf = new Map();
  for(let i=0;i<n;i+=3){ const a = 3*m.t[i], b = 3*m.t[i+1], c = 3*m.t[i+2]; const ux = p[b]-p[a], uy = p[b+1]-p[a+1], uz = p[b+2]-p[a+2], vx = p[c]-p[a], vy = p[c+1]-p[a+1], vz = p[c+2]-p[a+2];
    let nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx; const L = Math.hypot(nx, ny, nz) || 1; fn[i] = nx/L; fn[i+1] = ny/L; fn[i+2] = nz/L;
    for(let k=0;k<3;k++){ const v = m.t[i+k]; if(!vf.has(v)) vf.set(v, []); vf.get(v).push(i); } }
  const cr = Math.cos(32*PI_/180);
  for(let i=0;i<n;i++){ const v = m.t[i], f = i - i%3; let sx = 0, sy = 0, sz = 0;
    vf.get(v).forEach(g=>{ if(fn[g]*fn[f] + fn[g+1]*fn[f+1] + fn[g+2]*fn[f+2] >= cr){ sx += fn[g]; sy += fn[g+1]; sz += fn[g+2]; } });
    const L = Math.hypot(sx, sy, sz) || 1;
    pos[3*i] = -p[3*v] + off[0]; pos[3*i+1] = p[3*v+1] + off[1]; pos[3*i+2] = -p[3*v+2] + off[2];
    nor[3*i] = -sx/L; nor[3*i+1] = sy/L; nor[3*i+2] = -sz/L; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g;
}
const PRT_NAME = { hour:'Hourglass', sq:'Square box', egg:'Egg', rbox:'Rounded box', spiral:'Spiral line', flat:'Flat boards', pwg:'Rectangular waveguide', os:'Round waveguide' };   // v0.535 short names for the Shape list
GT.print = { title:'Free shape', short:'Print', hornresp:true, credit:'shapes after Olson (1951), Geddes (OS waveguide), Webster horn theory; diffraction by an edge-source estimate; radiation impedance after Aarts & Janssen', tag:'Printable shapes',
  cutTitle:'Parts list', cutHead:['Part','Qty','Size (mm)','Mass (g)','Fits'], sheetsOf:s=> s.shape==='flat', headOf:s=> s.shape==='flat' ? ['Part','Qty','W / A','H / B','Thk'] : ['Part','Qty','Size (mm)','Mass (g)','Fits'],
  defaults:{ waist:0.65, Fs:80, Qts:0.45, Qes:0.55, Vas:4, Sd:55, Xmax:3, Re:6.4, Pe:20, Le:0, drvName:'Typical 4″ full-range', frameD:110, cutD:0, mount:'flush', flT:0, bcd:0, nH:4, hD:4.3, clr:1, term:'posts', postD:8, termD:75, odEst:true, szNew:'', chk:false, Pin:0, hpf:0,
    shape:'sq', size:'bal', seq:['w'], D:220, Lk:1.4, W:180, H:260, Dp:200, Rr:30, tk:0.6, dy:40, fill:'none', linMat:'none', linT:25, linC:'bs', lining:'none',
    Lline:1500, S0r:1.2, taper:0.5, mouth:'open', damp:'medium', coil:'naut', nFit:'tight', nSize:'area', shD:450, shH:60, fil:8, turns:1.5, nTip:0.08, eD:40, eL:60, eExit:'side', curl:'down',
    pwgDbl:true, wgTW:18, wgTH:50, wgFW:89.3, wgFH:67.5, wgFT:9.4, wgHole:79, wgAH:60, wgAV:40, wgL:35, wgK:1, wgR:25, wgName:'', ...FP_DEF,
    thr:25, hNH:-1, hBcd:0, hHD:0, hThr:0, hName:'', hKind:'', hMv:0, hOD:0, hMin:0, fc:1200, ang:45, Lw:60, mouthD:250, pD:50, flare:15, pVb:20, pFb:45, pEnds:'one',
    wall:4, tf:8, plate:'medium', pw:220, pd:220, ph:250, margin:5, split:false, explode:false, det:'md',
    vent:'none', vFb:65, vLen:2000, vG:14, vH:50, vRib:3, gap:3, mount1:true, cQ:0.8, vExit:'front', tD:50, sW:80, sH:25, vAuto:true },
  sections:[
    { h:'Shape', tip:'Easy to print, hard in board', f:[
      { k:'shape', t:'sel', l:'Geometry', o:PRT_SHAPES.filter(r=> r[0]!=='port').map(r=> [r[0], PRT_NAME[r[0]] || r[2].replace(/ \(.*/, '')]) },   // v0.388 the flared port is not in the list
      { k:'D', t:'range', l:'Diameter', u:'mm', min:80, max:700, step:1, show:s=> ['sphere','egg','teardrop','capsule'].includes(s.shape) && !(s.vent && s.vent!=='none' && s.vAuto) },
      { k:'Lk', t:'range', l:'Length / diameter', min:1, max:3, step:0.05, show:s=> ['egg','teardrop','capsule'].includes(s.shape), tip:'Longer holds more air' },
      { k:'W', t:'range', l:'Width', u:'mm', min:80, max:700, step:1, show:s=> PRT_FLAT.includes(s.shape) && !(s.vent && s.vent!=='none' && s.vAuto) },
      { k:'H', t:'range', l:'Height', u:'mm', min:80, max:900, step:1, show:s=> PRT_FLAT.includes(s.shape) && !(s.vent && s.vent!=='none' && s.vAuto) },
      { k:'Dp', t:'range', l:'Depth', u:'mm', min:60, max:800, step:1, show:s=> PRT_FLAT.includes(s.shape) && !(s.vent && s.vent!=='none' && s.vAuto) },
      { k:'Rr', t:'range', l:'Edge radius', u:'mm', min:2, max:120, step:1, show:s=> ['rbox','taper','hour'].includes(s.shape), tip:'30 mm helps from 3 kHz' },
      { k:'waist', t:'range', l:'Waist / full width', min:0.4, max:0.95, step:0.01, show:s=> s.shape==='hour' },
      { k:'tk', t:'range', l:'Back / front size', min:0.3, max:1, step:0.01, show:s=> s.shape==='taper' },
      { k:'dy', t:'range', l:'Height from the middle', u:'mm', min:-200, max:200, step:1, show:s=> PRT_FLAT.includes(s.shape) && s.shape!=='hour' && prtSeq(s).length < 2, tip:'Off centre smooths the ripple' },
      { k:'size', t:'sel', l:'Size', o:[['compact','Compact'],['bal','Balanced'],['max','Max bass'],['custom','Custom']], show:s=> prtFam(s)==='enc', tip:'Compact smallest, Max bass largest' },
      { k:'coil', t:'seg', l:'Coil', o:[['naut','Nautilus shell'],['even','Even coil']], show:s=> s.shape==='spiral', tip:'Nautilus nests turn in turn' },
      { k:'nFit', t:'seg', l:'Shell fit', o:[['tight','Tight'],['set','Set turns']], show:s=> s.shape==='spiral' && s.coil!=='even', tip:'Tight: turns touch' },
      { k:'nSize', t:'seg', l:'Size by', o:[['area','Tube areas'],['shell','Shell']], show:s=> s.shape==='spiral' && s.coil!=='even' && s.nFit!=='set', tip:'Areas or shell size first' },
      { k:'shD', t:'range', l:'Shell outer Ø', u:'mm', min:150, max:1500, step:5, show:s=> prtShellSized(s), tip:'Across the whole shell' },
      { k:'shH', t:'range', l:'Centre hole Ø', u:'mm', min:5, max:600, step:1, show:s=> prtShellSized(s), tip:'Smaller hole, faster spiral' },
      { k:'fil', t:'range', l:'Fillet between turns', u:'mm', min:0, max:40, step:1, show:s=> s.shape==='spiral' && s.coil!=='even' && s.nFit!=='set', tip:'Web between turns, 0 = none' },
      { k:'Lline', t:'range', l:'Line length', u:'mm', min:300, max:4000, step:10, show:s=> s.shape==='spiral', tip:'Quarter wave; type Hz or mm', pair:{ u:'Hz', tip:'The line\'s quarter-wave tuning. Type a Hz and the length is solved for it.', get:(s, d)=> d && d.ok && d.A ? d.A.fq : null } },
      { k:'curl', t:'seg', l:'Curl', o:[['down','Down (driver on top)'],['up','Up (driver below)']], show:s=> s.shape==='spiral', tip:'Down: line hangs below the driver' },
      { k:'turns', t:'range', l:'Turns', min:0.5, max:3, step:0.05, show:s=> s.shape==='spiral' && s.coil!=='even' && s.nFit==='set', tip:'More turns, smaller shell' },
      { k:'S0r', t:'range', l:'Start area / Sd', min:0.5, max:3, step:0.05, show:s=> s.shape==='spiral' && !prtShellSized(s) },
      { k:'taper', t:'range', l:'End area / start area', min:0.2, max:2, step:0.05, show:s=> s.shape==='spiral' && s.coil==='even' },
      { k:'nTip', t:'range', l:'Tip area / start area', min:0.02, max:0.9, step:0.01, show:s=> s.shape==='spiral' && s.coil!=='even' && !prtShellSized(s), tip:'Under 0.1 soaks up the back wave' },
      { k:'mouth', t:'seg', l:'End of line', o:[['closed','Closed (absorber)'],['open','Open (TL)'],['port','Port']], show:s=> s.shape==='spiral', tip:'Closed soaks up, Open and Port play' },
      { k:'eD', t:'range', l:'Port diameter', u:'mm', min:10, max:150, step:1, show:s=> s.shape==='spiral' && s.mouth==='port' },
      { k:'eL', t:'range', l:'Port length', u:'mm', min:0, max:400, step:5, show:s=> s.shape==='spiral' && s.mouth==='port', tip:'Longer or narrower tunes lower' },
      { k:'eExit', t:'seg', l:'Port leaves', o:[['side','Side, from the centre'],['ahead','Straight on']], show:s=> s.shape==='spiral' && s.mouth==='port', tip:'Side: out of the shell’s centre' },
      { k:'damp', t:'seg', l:'Line damping', o:[['none','None'],['light','Light'],['medium','Medium'],['heavy','Heavy']], show:s=> s.shape==='spiral' || (prtFam(s)==='enc' && s.vent==='line') },
      { k:'gap', t:'range', l:'Gap between turns', u:'mm', min:0.6, max:15, step:0.1, show:s=> s.shape==='spiral', tip:'Under 1 mm prints fused' },
      { k:'thr', t:'num', l:'Throat diameter', u:'mm', min:10, max:450, step:0.5, show:s=> prtFam(s)==='horn' && s.shape!=='pwg', tip:'Never smaller than the cone or exit' },
      ...PWG_FIELDS, ...FP_FIELDS,
      { k:'fc', t:'range', l:'Cut-off', u:'Hz', min:40, max:4000, step:10, show:s=> s.shape==='tractrix' || s.shape==='exp' },
      { k:'ang', t:'range', l:'Coverage half-angle', u:'°', min:20, max:65, step:1, show:s=> s.shape==='os' },
      { k:'Lw', t:'range', l:'Waveguide depth', u:'mm', min:15, max:900, step:1, show:s=> s.shape==='os' },
      { k:'mouthD', t:'range', l:'Mouth diameter', u:'mm', min:40, max:2000, step:1, show:s=> s.shape==='exp' },
      { k:'pD', t:'range', l:'Port inside diameter', u:'mm', min:20, max:160, step:1, show:s=> s.shape==='port' },
      { k:'flare', t:'range', l:'Flare radius', u:'mm', min:0, max:80, step:1, show:s=> s.shape==='port', tip:'0 = plain tube' },
      { k:'pVb', t:'range', l:'Box volume', u:'L', min:2, max:300, step:0.5, show:s=> s.shape==='port' },
      { k:'pFb', t:'range', l:'Tuning', u:'Hz', min:15, max:150, step:0.5, show:s=> s.shape==='port' },
      { k:'pEnds', t:'seg', l:'Port ends', o:[['free','Both free'],['one','One flanged'],['both','Both flanged']], show:s=> s.shape==='port' } ] },
    { h:'Port', show:s=> prtFam(s)==='enc' && s.vent!=='none', tip:'Sealed, tube, slot or channel in the wall', f:[
      { k:'vent', t:'sel', l:'Port type', show:s=> s.vent!=='none' && s.vent!=='line', o:[['none','Sealed'],['round','Round port (tube)'],['slot','Slot port'],['wall','Port in the wall'],['line','Transmission line in the wall']] },
      { k:'vExit', t:'seg', l:'Port exit', o:[['front','Front'],['back','Back'],['bottom','Bottom']], show:s=> s.vent && s.vent!=='none', tip:'Side or bottom, for wall ports' },
      { k:'vAuto', t:'check', l:'Auto size the box', show:s=> s.vent && s.vent!=='none', tip:'Smallest that fits the port' },
      { k:'vFb', t:'range', l:'Tuning', u:'Hz', min:15, max:200, step:0.5, show:s=> ['round','slot','wall'].includes(s.vent), tip:'Sets the port length' },
      { k:'tD', t:'range', l:'Port diameter', u:'mm', min:15, max:150, step:1, show:s=> s.vent==='round', tip:'Bigger is quieter but longer' },
      { k:'sW', t:'range', l:'Slot width', u:'mm', min:20, max:400, step:1, show:s=> s.vent==='slot' },
      { k:'sH', t:'range', l:'Slot height', u:'mm', min:8, max:120, step:1, show:s=> s.vent==='slot' },
      { k:'vLen', t:'range', l:'Line length', u:'mm', min:200, max:8000, step:10, show:s=> s.vent==='line', tip:'Quarter wave; type Hz or mm', pair:{ u:'Hz', tip:'The wall line\'s quarter-wave tuning. Type a Hz and the length is solved for it.', get:(s, d)=> d && d.ok && d.G && d.G.vent && !d.G.vent.short ? d.G.vent.fq : null } },
      { k:'vG', t:'range', l:'Channel depth (in the wall)', u:'mm', min:4, max:40, step:0.5, show:s=> s.vent==='wall' || s.vent==='line', tip:'Wall grows by this and one more wall' },
      { k:'vH', t:'range', l:'Channel height', u:'mm', min:6, max:80, step:0.5, show:s=> s.vent==='wall' || s.vent==='line', tip:'Aim for 10–20 % of Sd' },
      { k:'vRib', t:'range', l:'Wall between turns', u:'mm', min:0.8, max:10, step:0.1, show:s=> s.vent==='wall' || s.vent==='line', tip:'Thinner fits a longer line' } ] },
    { h:'Driver', tip:'Horns don’t need it', f: DRV_FIELDS.map(f=> Object.assign({}, f, { show:prtNeedsDrv })).concat([
      { k:'frameD', t:'num', l:'Frame diameter', u:'mm', min:30, max:500, step:1, show:prtNeedsDrv }, { k:'cutD', t:'num', l:'Cut-out Ø (0 = 90% of frame)', u:'mm', min:0, max:480, step:1, show:prtNeedsDrv }, Object.assign({}, BOX_P, { show:s=> prtFam(s)!=='horn' }), Object.assign({}, BOX_HP, { show:s=> prtFam(s)!=='horn' }) ]) },
    { h:'Cut-outs', tip:'How the driver is seated and fixed in the printed shell, and the terminals on the back. The shell is printed with the through hole; the Parts list says how to seat the flange.', f:[{ k:'hNH', t:'seg', l:'Throat flange screws', o:[[-1,'From the driver'],[0,'None'],[2,'2'],[3,'3'],[4,'4']], show:prtBolted, tip:'1 inch: 2 on 76 mm or 3 on 57 mm' }, { k:'hBcd', t:'num', l:'Screw circle Ø (0 = from the driver)', u:'mm', min:0, max:400, step:0.5, show:s=> prtBolted(s) && +s.hNH!==0 }, { k:'hHD', t:'num', l:'Screw hole Ø (0 = from the driver)', u:'mm', min:0, max:12, step:0.1, show:s=> prtBolted(s) && +s.hNH!==0 }].concat(MNT_FIELDS.filter(f=> !['frameD','cutD'].includes(f.k)).map(f=> Object.assign({}, f, { show:s=> prtFam(s)!=='horn' && (!f.show || f.show(s)) }))) },
    { h:'Printing', show:s=> s.shape!=='flat', tip:'Walls, build plate and splitting', btn:[['vary','How much do real parts vary?'],['stl','STL'],['step','STEP'],['pstl','Parts STL (zip)'],['pstep','Parts STEP (zip)']], f:[
      { k:'wall', t:'range', l:'Wall thickness', u:'mm', min:2, max:12, step:0.5, tip:'4 mm is a good start; sand between walls for bass' },
      { k:'tf', t:'range', l:'Front plate thickness', u:'mm', min:4, max:25, step:0.5, tip:'The ring the driver screws to' },
      { k:'plate', t:'sel', l:'Printer / build plate', o:PRT_PLATES.map(p=> [p[0], p[1]]) },
      { k:'pw', t:'num', l:'Plate width', u:'mm', min:60, max:1000, step:1, show:s=> s.plate==='custom' }, { k:'pd', t:'num', l:'Plate depth', u:'mm', min:60, max:1000, step:1, show:s=> s.plate==='custom' }, { k:'ph', t:'num', l:'Max height', u:'mm', min:60, max:1000, step:1, show:s=> s.plate==='custom' },
      { k:'margin', t:'num', l:'Clearance each side', u:'mm', min:0, max:30, step:1 },
      { k:'split', t:'check', l:'Split into printable parts' }, { k:'mount1', t:'check', l:'Keep the driver mount in one piece', show:s=> s.split, tip:'No cut near the driver' },
      { k:'det', t:'seg', l:'Mesh detail', o:[['lo','Low'],['md','Medium'],['hi','High']], tip:'Higher is smoother, bigger files' } ] } ],
  action(a, s){
    if(a==='compact'){ const r = prtCompact(s); Object.assign(s, r.set); GT.print.cmpMsg = r.msg; return; }
    const t = GT.print, B = prtBuild(s), btn = t.pane ? t.pane.querySelector(`[data-gact="${a}"]`) : null;
    if(!B.G || !B.G.mesh) return; const base = 'lsd-'+s.shape;
    try{
      if(a==='stl') lsdSave(base+'.stl', PC.stl(B.G.mesh, base), btn);
      else if(a==='step') lsdSave(base+'.step', PC.step(B.G.mesh, base), btn);
      else if(a==='pstl' || a==='pstep'){ const enc = new TextEncoder(); const files = B.parts.map((m, i)=>{ const nm = `${base}-part${i+1}`; return { name:nm+(a==='pstl' ? '.stl' : '.step'), data:a==='pstl' ? PC.stl(m, nm) : enc.encode(PC.step(m, nm)) }; });
        lsdSave(base+'-parts-'+(a==='pstl' ? 'stl' : 'step')+'.zip', PC.zip(files), btn); }
    }catch(e){ if(btn){ const o = btn.textContent; btn.textContent = 'Export failed'; setTimeout(()=> btn.textContent = o, 1800); } if(window.lsdLog) lsdLog('print export', e); }
  },
  compute(s){
    prtPlateMigrate(s); if(s.shape==='flat'){ GT.print.autoMsg = ''; return fpCompute(s); }
    GT.print.autoMsg = '';
    if(prtFam(s)==='enc' && s.vent && s.vent!=='none' && s.vAuto){ const a = prtAutoSize(s); Object.assign(s, a.set); GT.print.autoMsg = a.msg; }
    const B = prtBuild(s), G = B.G;
    if(!G || !G.mesh) return { ok:false, err:G && G.err || 'No shape', growD:G && G.growD, growH:G && G.growH, noWall:G && G.noWall, nautFit:G && G.nautFit, nautMinL:G && G.nautMinL, shHole:G && G.shHole, shGrow:G && G.shGrow, portHit:G && G.portHit, curve:[[20, -40],[20000, -40]], raw:[], parts:[], fs:[] };
    const A = s.shape==='pwg' ? pwgAcoustics(s, G) : prtAcoustics(s, G), dens = 1.24;
    const parts = B.parts.map((m, i)=>{ const b = PC.bbox(m), v = Math.abs(PC.volume(m))/1000; return { i:i+1, size:b.size, g:v*dens, fit:PC.fits(m, B.plan), closed:PC.watertight(m).ok, m }; });
    const mat = Math.abs(PC.volume(G.mesh))/1000;
    return Object.assign({ ok:true, closed:PC.watertight(G.mesh).ok, G, A, parts, plan:B.plan, cavL:G.cavity/1e6, matCm3:mat, mass:mat*dens, filM:mat/(PI_*0.0875*0.0875)/100, curve:A.curve, raw:A.raw, splitErr:B.splitErr }, {});
  },
  stats(d, s){
    if(!d.ok) return [['Shape', 'not valid', '']];
    if(s.shape==='pwg') return pwgStats(d, s); if(s.shape==='flat') return fpStats(d, s);
    const base = [['Parts', String(d.parts.length), d.parts.length===1 ? 'piece' : 'pieces'], ['Material', gFix(d.mass, 0), 'g PLA'], ['Size W×H×D', (()=>{ const b = PC.bbox(d.G.mesh).size; return `${gFix(b[0],0)}×${gFix(b[1],0)}×${gFix(b[2],0)}`; })(), 'mm']];
    if(d.G.fam==='enc' && d.G.vent && d.G.vent.kind==='tube') return [['Internal volume', gFix(d.cavL, 2), 'L'], ['F<sub>b</sub> / F3', gFix(d.A.Fb, 0)+' / '+gFix(d.A.f3, 0), 'Hz'], ['Port', (s.vent==='slot' ? gFix(s.sW, 0)+'×'+gFix(s.sH, 0) : 'Ø'+gFix(s.tD, 0))+' × '+gFix(d.G.vent.L, 0), 'mm']].concat(base);
    if(d.G.fam==='enc' && d.G.vent) return [['Internal volume', gFix(d.cavL, 2), 'L'], [s.vent==='wall' ? 'F<sub>b</sub> / F3' : 'λ/4 / F3', gFix(s.vent==='wall' ? d.A.Fb : d.A.fq, 0)+' / '+gFix(d.A.f3, 0), 'Hz'], ['Channel', gFix(d.G.vent.L/10, 0)+' cm / '+gFix(d.G.vent.turns, 1), 'turns']].concat(base);
    if(d.G.fam==='enc') return [['Internal volume', gFix(d.cavL, 2), 'L'], ['Q<sub>tc</sub> / F3', gFix(d.A.Qtc, 2)+' / '+gFix(d.A.f3, 0), 'Hz'], ['Baffle step', gFix(d.A.fbs, 0), 'Hz']].concat(base);
    if(d.G.fam==='line') return [['Line', gFix(s.Lline/10, 0)+' cm / '+gFix(d.G.turns, 1), 'turns'], ['Quarter-wave', gFix(d.A.fq, 0), 'Hz'], ['Air in line', gFix(d.cavL, 2), 'L']].concat(base);
    if(d.G.fam==='horn') return [['Length', gFix(d.G.Lh, 0), 'mm'], ['Mouth Ø', gFix(2*d.G.rm, 0), 'mm'], ['Loads from', gFix(d.A.f50, 0), 'Hz']].concat(base);
    return [['Straight length', gFix(d.G.Ls, 0), 'mm'], ['Total length', gFix(d.G.Lt, 0), 'mm'], ['Port air speed', gFix(d.A.vMax, 1), 'm/s at '+prtP(s)+' W']].concat(base);
  },
  chart(d, s){
    if(!d.ok) return { fmin:20, fmax:20000, ymin:-30, ymax:6, curves:[], marks:[], legend:[], title:'No valid shape' };
    if(s.shape==='pwg') return pwgChart(d, s);
    const A = d.A;
    if(A.kind==='load') return { fmin:100, fmax:20000, ymin:-30, ymax:5, curves:[{ d:A.curve, cls:'fq-curve', area:true }, { d:A.raw, cls:'fq-raw' }], marks:[{ f:d.G.fcT || A.fmouth, l:d.G.fcT ? 'fc' : 'mouth' }].concat(isFinite(A.f50) ? [{ f:A.f50, l:'−3 dB' }] : []),
      legend:[['var(--accent)','this profile'],['var(--text-faint)','conical, same throat and mouth']], title:'Throat loading (dB re plane wave)' };
    const vals = A.curve.concat(A.raw).map(q=> q[1]).filter(isFinite), top = Math.ceil((Math.max(...vals) + 4)/10)*10;
    const marks = A.vent ? [{ f:s.vent==='line' ? A.fq : A.Fb, l:s.vent==='line' ? 'λ/4' : 'Fb' }].concat(isFinite(A.f3) ? [{ f:A.f3, l:'F3' }] : []) : A.f3 ? [{ f:A.f3, l:'F3' }, { f:A.fbs, l:'step' }] : A.fq ? [{ f:A.fq, l:'λ/4' }] : [{ f:s.pFb, l:'Fb' }];
    return { fmin:20, fmax:20000, ymin:top - 50, ymax:top, curves:[{ d:A.curve, cls:'fq-curve', area:true }, { d:A.raw, cls:'fq-raw' }], marks,
      legend:[['var(--accent)', A.vent ? ({ round:'with the round port', slot:'with the slot port', wall:'with the wall port', line:'with the wall line' }[s.vent]) : d.G.fam==='enc' ? 'this shape' : d.G.fam==='line' ? 'with the line' : 'with this port'], ['var(--text-faint)', d.G.fam==='enc' && !A.vent ? 'sharp-edged box, same volume' : 'driver alone']], title:'Estimated SPL (1 W, 1 m)' };
  },
  draw(g, d, s){
    if(!d.ok) return;
    if(s.shape==='pwg') return pwgDraw(g, d, s);
    const b = PC.bbox(d.G.mesh), cx = (b.lo[0]+b.hi[0])/2, cz = (b.lo[2]+b.hi[2])/2, top = g; if(d.G.fam==='horn'){ g = new THREE.Group(); g.rotation.y = Math.PI; top.add(g); }   // v0.469 a horn is built from its throat up: turn it so that the mouth faces you
    const off = [cx, -b.lo[1], cz], ex = s.split && s.explode ? 0.18 : 0;
    if(APP.showParts===false){ const mesh = new THREE.Mesh(prtGeo(d.G.mesh, off), gMat(0, Math.max(0.5, APP.panelOp))); g.add(mesh); gEdges(mesh, g); } else   // v0.389 the Printing switch
    d.parts.forEach((pt, i)=>{
      const pb = PC.bbox(pt.m), pc = [(pb.lo[0]+pb.hi[0])/2 - cx, (pb.lo[1]+pb.hi[1])/2 - (b.lo[1]+b.hi[1])/2, (pb.lo[2]+pb.hi[2])/2 - cz];
      const o = [off[0] - pc[0]*ex, off[1] + pc[1]*ex, off[2] - pc[2]*ex];
      const mat = gMat(0, Math.max(0.5, APP.panelOp)); if(d.parts.length > 1 && i % 2) mat.color.setHex(0x858c96);
      if(!pt.fit) mat.color.setHex(0xb8412a);
      const mesh = new THREE.Mesh(prtGeo(pt.m, o), mat); mesh.userData.prtPart = true; g.add(mesh); gEdges(mesh, g);
      gLabel(g, pt.i, -(pb.lo[0]+pb.hi[0])/2 + o[0], (pb.lo[1]+pb.hi[1])/2 + o[1], -(pb.lo[2]+pb.hi[2])/2 + o[2]);
    });
    prtAirDraw(g, d, s, off); prtLiningDraw(g, d, s, off);   // v0.389
    if(d.G.fam==='horn') hornDrvDraw(top, off[1], -cz);
    (d.G.extra || []).forEach(q=>{ DRV_TAG = { role:q.role, x:0, y:q.y, who:DRV_ROLES[q.role] }; try{ mntDrawOne(g, { kind:'drv', od:Math.min(q.od, d.G.front*0.95), x:0, y:q.y + off[1], tw:q.tw, dome:q.dome || 26, depth:0, who:DRV_ROLES[q.role] }, cz); } finally{ DRV_TAG = null; } });   // v0.388
    if(d.G.fam==='enc' || d.G.fam==='line'){ const dy = d.G.fam==='enc' && d.G.hy!=null ? d.G.hy : 0; gDriver(g, Math.min(prtCutD(s)/0.9, d.G.front*0.95), 0, dy + off[1], cz + 4); }
  },
  cut(d, s){ if(!d.ok) return [{ part:'No valid shape', qty:0, a:'—', b:0, thk:'—', note:d.err }];
    if(s.shape==='pwg') return pwgCut(d, s); if(s.shape==='flat') return fpCut(d, s);
    return d.parts.map(p=> ({ part:'Part '+p.i, qty:1, a:p.size.map(v=> Math.round(v)).join(' × '), b:Math.round(p.g), thk:p.fit ? 'yes' : 'NO', note:'' })).concat(mntPrintRows(d, s)); },
  notes(d, s){ const n = [];
    if(d.ok && s.shape==='pwg') return pwgNotes(d, s); if(d.ok && s.shape==='flat') return (n=>{ hornDrvNote(s, n); return n; })(fpNotes(d, s));
    if(!d.ok){ n.push(['bad', d.err, d.nautFit ? [`Use ${d.nautFit} turns`, o=>{ o.turns = d.nautFit; }] : null, d.nautMinL ? [`Make the line ${d.nautMinL} mm`, o=>{ o.Lline = d.nautMinL; }] : null, d.nautMinL ? ['Set the turns yourself', o=>{ o.nFit = 'set'; }] : null, d.shHole ? [`Use a Ø${d.shHole} mm hole`, o=>{ o.shH = d.shHole; }] : null, d.shGrow ? ['Make the shell 15 % bigger', o=>{ o.shD = Math.min(1500, Math.round(o.shD*1.15/5)*5); }] : null, d.noWall ? ['Use a round port', o=>{ o.vent = 'round'; }] : null, d.noWall ? ['Make it sealed', o=>{ o.vent = 'none'; }] : null, d.growH ? ['Size it for these drivers', o=>{ if(!PRT_SZ[o.size]) o.size = 'bal'; prtSizeApply(o); }] : null, d.portHit && s.eExit!=='side' ? ['Let the port leave out of the side', o=>{ o.eExit = 'side'; }] : null, d.portHit ? ['Shorten the port', o=>{ o.eL = Math.max(0, Math.round((o.eL || 0)/2/5)*5); }] : null, (g=> g ? [`Make it ${g} mm`, o=>{ o.D = g; o.size = 'custom'; }] : null)(prtGrowD(d, s))]); return n; }
    const info = PRT_SHAPES.find(r=> r[0]===s.shape); if(info) n.push(['', info[3]]); if(d.G.fam==='horn') hornDrvNote(s, n);
    if(d.splitErr) n.push(['bad', 'Splitting failed ('+d.splitErr+'); the whole shape is shown.']);
    if(!d.closed) n.push(['bad', 'The shape is not a closed solid with these settings (it folds into itself). Change the sizes before exporting.', ['Find the nearest size that works', o=> prtNearest(o)]]);
    const openP = d.parts.filter(p=> !p.closed).length; if(d.closed && openP) n.push(['bad', `${openP} part${openP>1?'s are':' is'} not closed after cutting. Change the clearance by a millimetre or two to move the cuts.`, ['Nudge the clearance', o=>{ for(const dv of [1, -1, 2, -2, 3, -3]){ const v = o.margin + dv; if(v < 0 || v > 30) continue; let x; try{ x = GT.print.compute(Object.assign({}, o, { margin:v })); }catch(e){ continue; } if(x.ok && x.closed && x.parts.every(p=> p.closed)){ o.margin = v; return; } } }]]);
    if(d.G.fam==='line' && s.mouth==='closed' && ['none','light'].includes(s.damp)) n.push(['warn', 'A closed tapered line only works as an absorber when it is filled: with little damping the back wave reflects from the closed tip and rings at the line\'s quarter-wave. B&W fill the Nautilus tubes with long-fibre wool.', ['Fill it heavily', o=>{ o.damp = 'heavy'; }]]);
    if(d.G.fam==='line' && d.G.port) n.push(['', `Port Ø${s.eD} mm, ${s.eL} mm straight after ${s.eExit==='ahead' ? 'the end of the line' : 'a 90° bend out of the side of the shell'}: the line and port together tune to about ${gFix(d.A.fq, 0)} Hz. A longer or narrower port lowers it.`]);
    if(d.G.fam==='line' && d.G.naut) n.push(['', `Nautilus shell: ${gFix(d.G.turns, 2)} turns of a logarithmic spiral, the tube narrowing from Ø${Math.round(2*d.G.rho(0))} to Ø${Math.round(2*d.G.rho(s.Lline))} mm.` + (d.G.shF ? ` Sized to a Ø${s.shD} mm shell with a Ø${s.shH} mm centre hole.` : '') + (d.G.tight ? ` Tight: every turn rests on the one inside it, ${s.gap} mm apart all the way round` + (d.G.fil ? `, joined by a ${gFix(d.G.fil, 1)} mm fillet${d.G.fil > (+s.fil || 0) + 1e-6 ? ' (raised to just over half the gap so it bridges)' : ''}.` : '.') : '')]);
    if(d.G.fold) n.push(['warn', 'The spiral bends tighter than the tube is wide, so its inner wall folds. Use a longer line, a smaller start area or less taper.']);
    if(GT.print.cmpMsg){ n.push(['', GT.print.cmpMsg]); GT.print.cmpMsg = ''; }
    if(GT.print.autoMsg) n.push([/no size/.test(GT.print.autoMsg) ? 'warn' : '', GT.print.autoMsg]);
    prtDrvNotes(d, s, n);   // v0.388
    if(d.G.vent){ const V = d.G.vent, pct = V.A/(s.Sd*100)*100, where = { front:'the front', back:'the back', bottom:'the bottom' }[V.exit];
      if(V.kind==='tube'){ n.push(['', `${V.label} port, ${gFix(V.L, 0)} mm long (from the outside face), exits at ${where}. Area ${gFix(V.A/100, 1)} cm² (${gFix(pct, 0)}% of Sd). The tube is printed in one with the ${V.exit==='bottom' ? 'bottom' : V.exit} panel.`]);
        if(V.exitNote) n.push(['warn', 'Round shapes take round and slot ports through the flat front only (the back and bottom are curved), so this one exits at the front. Use a wall port to vent at the back or bottom.']);
        if(V.short) n.push(['warn', `The port needs ${gFix(V.want, 0)} mm but only ${gFix(V.Lmax, 0)} mm fits inside, so the tuning is ${gFix(V.Fb, 0)} Hz instead of ${s.vFb} Hz. Turn on Auto size, make the box bigger, or use a smaller port.`, s.vAuto ? null : ['Turn on Auto size', o=>{ o.vAuto = true; }]]);
        if(V.tooShort) n.push(['warn', `At ${s.vFb} Hz this port would be shorter than the panel is thick, so the tuning is ${gFix(V.Fb, 0)} Hz. Use a smaller port or a lower tuning.`]); }
      else { n.push(['', `Channel ${gFix(V.L/10, 0)} cm long (${gFix(V.turns, 1)} turns round the wall), ${gFix(V.A/100, 1)} cm² (${gFix(pct, 0)}% of Sd). It opens into the box at ${V.exit==='back' ? 'the front end' : 'the back end'} and out through the wall ${V.exit==='bottom' ? 'underneath, near the front' : V.exit==='back' ? 'near the back' : 'near the front'}. Wall ${gFix(V.T, 1)} mm thick.`]);
        if(V.short) n.push(['warn', s.vent==='wall' ? `Only ${gFix(V.Lmax/10, 0)} cm of channel fits (${gFix(V.want/10, 0)} cm needed), so the tuning is ${gFix(V.Fb, 0)} Hz instead of ${s.vFb} Hz. Turn on Auto size, make the shape bigger, the channel smaller, or the rib thinner.` : `Only ${gFix(V.Lmax/10, 0)} cm of line fits in this wall (${gFix(V.want/10, 0)} cm asked). Turn on Auto size, make the shape longer, the channel lower or the rib thinner.`, s.vAuto ? null : ['Turn on Auto size', o=>{ o.vAuto = true; }]]); }
      if(s.vent!=='line' && pct < 8) n.push(['warn', `The port area is ${gFix(pct, 0)}% of the cone area: small ports chuff. Aim for 10–20% (deeper or higher channel).`, prtAreaFix(s)]);
      if(d.A.vMax > 17) n.push([d.A.vMax > 25 ? 'bad' : 'warn', `Air in the channel reaches ${d.A.vMax.toFixed(0)} m/s at ${prtP(s)} W (${d.A.fV.toFixed(0)} Hz): above about 17 m/s it chuffs. Use a bigger channel or less power.`, prtAreaFix(s), [`Set the drive power to ${Math.max(1, Math.floor(prtP(s)*Math.pow(17/d.A.vMax, 2)))} W`, o=>{ o.Pin = Math.max(1, Math.floor(prtP(o)*Math.pow(17/d.A.vMax, 2))); }]]);
      if(s.Qts > 0.6) n.push(['warn', `Qts ${s.Qts} is high for a vented box: expect a peak near tuning. A sealed shape suits this driver better.`, ['Make it sealed', o=>{ o.vent = 'none'; }]]); }
    if(s.split && s.mount1 && d.plan && d.G.keep){ if(d.plan.keepOk===false) n.push(['warn', `The driver mount (Ø${gFix(d.G.keep.d, 0)} mm) is bigger than the build plate, so it has to be cut.`]); else if(d.parts.length > 1) n.push(['', `The driver mount (Ø${gFix(d.G.keep.d, 0)} mm) prints as one piece: no cut passes through it.`]); }
    const bad = s.split ? d.parts.filter(p=> !p.fit).length : 0; if(bad) n.push(['bad', `${bad} part${bad>1?'s are':' is'} still bigger than the build plate (red).`, prtBiggerBed(s)]);
    if(!s.split && !PC.fits(d.G.mesh, d.plan)) n.push(['warn', `One piece, bigger than your build plate: cut it your own way in the slicer or CAD, or switch on "Split into printable parts" to have it cut into ${d.plan.tot} parts that fit.`, ['Split into parts', o=>{ o.split = true; }]]);
    if(d.G.fam==='enc' && !d.G.vent && d.A.rip < d.A.ripBox - 1) n.push(['', `Diffraction ripple ${d.A.rip.toFixed(1)} dB, against ${d.A.ripBox.toFixed(1)} dB for a sharp-edged box of the same volume.`]);
    if(d.G.fam==='enc' && !d.G.vent && d.A.Qtc > 1) n.push(['warn', `Qtc ${d.A.Qtc.toFixed(2)}: the shape is small for this driver (boomy bass). Make it bigger.`, ['Size for Qtc 0.8', o=>{ o.cQ = 0.8; GT.print.action('compact', o); }]]);
    if(d.G.fam==='port' && d.A.vMax > 17) n.push([d.A.vMax > 25 ? 'bad' : 'warn', `Port air speed ${d.A.vMax.toFixed(0)} m/s at ${prtP(s)} W: above about 17 m/s ports chuff. Use a bigger diameter or more flare.`, (v=> v > s.pD ? [`Set the port to Ø${v} mm`, o=>{ o.pD = v; }] : null)(Math.min(160, Math.ceil(s.pD*Math.sqrt(d.A.vMax/17))))]);
    if(s.wall < 3) n.push(['warn', 'Walls under 3 mm ring audibly. Use 4 mm or more, dense infill, or a double wall filled with sand.', ['Use 4 mm walls', o=>{ o.wall = 4; }]]);
    if(d.parts.length > 1) n.push(['', `${d.parts.length} parts. Glue the cut faces with epoxy or CA; the cuts are flat so they clamp well. Add alignment pins or dowels in your slicer if you want them.`]);
    return n; },
  maths:(d, s)=> d.ok && s.shape==='pwg' ? wgMaths(d, pwgS(s)) : d.ok ? (s.shape==='flat' ? fpMaths(d, s) : '') + `<div class="mth"><h4>Size (v0.388)</h4><div class="formula">Sealed:  Vb = Vas / ((Qtc/Qts)² − 1) / k,  Qtc = 1.0 Compact · 0.707 Balanced · 0.6 Max bass
Vented:  Vb = 15·Vas·Qts^2.87 / k × 0.7 · 1 · 1.4,  Fb = 0.42·Fs·Qts^−0.9 × 1.1 · 1 · 0.85</div><p>k is the lining's gain in apparent volume (v0.389, the same lining model as a sheet box: its material, thickness and the walls it covers; 1 with no lining). The shape is scaled (keeping its proportions) until its inside holds that volume and every driver fits the front.</p></div><div class="mth"><h4>Driver model</h4><div class="formula">Cms = Vas/(ρc²Sd²),  Mms = 1/((2πFs)²Cms),  Bl = √(2πFs·Mms·Re/Qes),  Rms = 2πFs·Mms/Qms
U = (e·Bl/(Re·Sd)) / (Zad + Zfront + Zback)    (acoustic volume velocity, e = √Re for 1 W)
p(1 m) = jωρU / (2π) × H(f)   (H: the edges, below; 1 in the treble, ½ in the deep bass)</div><p>Front radiation is a baffled piston: Z = ρc/S·[1 − 2J₁(2ka)/(2ka) + j·2H₁(2ka)/(2ka)] (Struve H₁ after Aarts & Janssen 2003).</p></div>
    ${d.G.fam!=='enc' && d.G.edges && d.G.fam!=='horn' ? `<div class="mth"><h4>Edges</h4><div class="formula">S = Σ wᵢ·e^(−jk·dᵢ)·sinc(k·spreadᵢ/2) · 2J₁(ka)/ka,   wᵢ = the share of the view that piece of edge fills
H(f) = 1 − ½·S − (0.081 − 0.047j)·S·(1 − S)</div></div>` : ''}${d.G.fam==='enc' ? `<div class="mth"><h4>Box and diffraction</h4><div class="formula">Vb = ${gFix(d.cavL, 2)} L (measured from the inside surface),  α = Vas/Vb = ${gFix(s.Vas/(d.cavL), 2)}
fc = ${gFix(d.A.fc, 0)} Hz,  Qtc = ${gFix(d.A.Qtc, 2)},  F3 = ${gFix(d.A.f3, 0)} Hz
S = Σ wᵢ·e^(−jk·dᵢ)·sinc(k·spreadᵢ/2) · 2J₁(ka)/ka,   wᵢ = the share of the view that piece of edge fills
H(f) = 1 − ½·S − (0.081 − 0.047j)·S·(1 − S)</div><p>Each front edge re-radiates half the wave inverted (Vanderkooy's edge model). Rounding spreads the edge over a path Δ, which smooths the ripple but keeps the 6 dB step (≈ 115 / front width in m = ${gFix(d.A.fbs, 0)} Hz).</p></div>` : ''}
    ${d.G.vent && d.G.vent.kind==='tube' ? `<div class="mth"><h4>${d.G.vent.label} port</h4><div class="formula">Fb = c/(2π)·√(A / (Vb·(L + 0.613·a + 0.85·a))),  a = √(A/π)   (free inner end, flanged outer end)
A = ${gFix(d.G.vent.A/100, 2)} cm²,  L = ${gFix(d.G.vent.L, 0)} mm,  Vb = inside volume less the tube's own outside volume → ${gFix(d.G.vent.Fb, 1)} Hz
Graph: Zback = Zbox ∥ Zport (uniform duct matrix, length L + 0.613·a, flanged radiation at the outlet)</div></div>` : ''}
    ${d.G.vent && d.G.vent.kind!=='tube' ? `<div class="mth"><h4>Channel in the wall</h4><div class="formula">Area A = depth × height × cos(climb) = ${gFix(d.G.vent.A/100, 2)} cm²,  length L = ${gFix(d.G.vent.L, 0)} mm (centre line, ${gFix(d.G.vent.turns, 2)} turns)
Port tuning (Helmholtz): Fb = c/(2π)·√(A / (Vb·(L + 1.7·a))),  a = √(A/π)  →  ${gFix(d.G.vent.Fb, 1)} Hz
Line resonance: f = c / (4·(L + 1.7·a)) = ${gFix(d.G.vent.fq, 0)} Hz
Graph: Zback = Zbox ∥ Zchannel,  Zchannel = (M₁₁Zr + M₁₂)/(M₂₁Zr + M₂₂) for a uniform duct (exact matrix),  U_mouth = U_in/(M₂₁Zr + M₂₂),  SPL from U_cone − U_mouth</div><p>The wall is a grid of cells whose rows follow the helix, so the channel is a band that climbs one lap per turn; the printed surface is the boundary of the solid cells, which is closed by construction.</p></div>` : ''}
    ${d.G.fam==='horn' || d.G.fam==='line' ? `<div class="mth"><h4>Webster horn / line</h4><div class="formula">Each short slice of length l and area S: [p₁;U₁] = [cos kl, jZc·sin kl; j·sin kl/Zc, cos kl]·[p₂;U₂],  Zc = ρc/S
Zthroat = (M₁₁Zr + M₁₂)/(M₂₁Zr + M₂₂),  Zr = mouth radiation impedance${d.G.fam==='line' ? '\nLine output: U_mouth = U / (M₂₁Zr + M₂₂), radiating opposite in phase to the front' : '\nLoading = Re(Zthroat)·S_throat/(ρc)'}</div>${d.G.fam==='horn' && s.shape==='exp' ? '<p>Exponential: S(x) = S₀·e^(mx), m = 4πfc/c.</p>' : ''}${s.shape==='tractrix' ? '<p>Tractrix: x = a·ln((a + √(a²−r²))/r) − √(a²−r²), a = c/(2πfc).</p>' : ''}${s.shape==='os' ? '<p>OS waveguide: r(x) = √(r₀² + x²·tan²θ).</p>' : ''}</div>` : ''}
    ${d.G.fam==='port' ? `<div class="mth"><h4>Flared port</h4><div class="formula">Map = ρ·(Ls + (kf + kb)·r) / (π·r²),   r = bore radius, Ls = straight part,  Fb = 1/(2π√(Map·Cab))
Straight part = ${gFix(d.G.Ls, 0)} mm, flares ${gFix(d.G.Rf, 0)} mm each</div><p>k is the air one flare carries, in bore radii, found with the 2D solver (v0.447): flare 0, 0.25, 0.5, 1 and 1.5 bore radii gives 0.82, 1.01, 1.15, 1.39 and 1.59 in a wall, and 0.61, 0.82, 0.98, 1.25 and 1.47 free in the air. The graph takes the box as a cube of your volume, so the sound wraps round it in the bass.</p></div>` : ''}
    <div class="mth"><h4>Splitting</h4><div class="formula">pieces per axis = ⌈size / (plate − 2·clearance)⌉, the plate axes assigned to the shape's axes to give the fewest pieces (${d.plan.n.join(' × ')})</div><p>Each cut closes its faces, so every part stays a closed solid for the slicer. With <b>Keep the driver mount in one piece</b>, the piece holding the mount is placed first (it must span the mount plus 3 mm each side) and the rest of each axis is split evenly either side.</p></div>` : '',
  guide:`<ul><li><b>Square-edge box</b> (v0.388, the default): the easiest shape, and the one for a 2, 3 or 4-way: the woofer, midrange and tweeter go on its flat front in the order set under Type & drivers (drag the six dots). Give a midrange its own sealed back cup. <b>Size</b> sizes it for your woofer: Compact, Balanced or Max bass; change a size by hand and it reads Custom. Your woofer comes with you when you switch from sheets.</li><li><b>Library → Systems → Planar waveguide: GRS PT2522-4</b> opens our double-sided waveguide for that tweeter, ready to export.</li><li><b>Planar waveguide</b> (Geometry): for planar tweeters and AMTs. Measure the radiating window and frame, set the coverage and depth, then export. Tick <b>Double-sided</b> for an open-back planar: print two identical halves that clamp the driver; the notes give the pattern control, the gain to pad out and the front-to-back notch.</li><li>Pick a <b>Geometry</b>. Enclosures are sized round the driver; horns and waveguides only need the throat size.</li><li>The graph compares the shape with a sharp-edged box of the same volume (enclosures), the driver alone (line, port) or a conical horn (horns).</li><li>Choose your <b>printer</b>: the shape is cut into the fewest pieces that fit, each a closed solid. Parts in red still don't fit.</li><li><b>STL</b> goes straight to a slicer. <b>STEP</b> is a faceted solid for CAD (Fusion 360, FreeCAD, SolidWorks), so you can add bosses, terminals or bracing there.</li><li><b>Port</b> (enclosures): a <i>round</i> or <i>slot</i> tube printed in one with the front, back or bottom panel, or a channel inside a thickened wall (<i>port in the wall</i>, or a <i>transmission line</i> coiled round the wall) that vents at the front, back or bottom. The length is worked out for your tuning. <b>Auto size</b> makes the shape just big enough for the vented volume and the whole port.</li><li><b>Make as small as possible</b> shrinks an enclosure to the smallest size that holds the air the driver needs (target Qtc when sealed, QB3 when vented), and winds coils as tight as they print.</li><li><b>Keep the driver mount in one piece</b> moves the cuts so the driver seals on one unbroken face.</li><li>Print with 4+ perimeters, glue the parts with epoxy and add mass (sand-filled double wall) for bass.</li><li><b>Lining</b> (v0.389): as on a sheet box, pick the material, thickness and which walls; it shows as light blue panels (a thin layer on a curved shape), the box is sized for it, and the parts list gives the pieces or the area to cut.</li><li><b>One piece or split</b> (v0.389): the print starts as one piece, so you can cut it your own way in your slicer or CAD. Tick <b>Split into printable parts</b> to have it cut to fit your printer; the switch on the Printing heading shows the parts in colour or the shape as one.</li></ul>`,
  useDriver(r, s){ if(prtFam(s)==='horn' && (r.kind==='tweeter' || r.kind==='cd')) return hornUse(r, s); const e = drvUse(r, s); if(!e){ hornUse(null, s); if(r.frameD > 0 && !(r.cutout > 0)) s.cutD = 0; } return e; },
  tests:[
    ['Print: sphere shell is closed and its volume matches the formula', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'sphere', D:200, wall:4, tf:4, det:'hi', split:false }); const G = prtGeometry(s); const w = PC.watertight(G.mesh); const R = 100, rh = prtCutD(s)/2;
      const capV = (r, h)=> PI_*h*h*(3*r - h)/3, hO = R - Math.sqrt(R*R - Math.pow(rh+12, 2)), ex = 4/3*PI_*R*R*R - capV(R, hO), v = PC.volume(G.mesh); return w.ok && v > 0 && Math.abs(G.cavity - 4/3*PI_*Math.pow(96, 3))/G.cavity < 0.06 && v < ex ? '' : `closed ${w.ok}, volume ${v.toFixed(0)}, cavity ${G.cavity.toFixed(0)}`; }],
    ['Print: every shape builds a closed solid', ()=>{ const bad = PRT_SHAPES.map(r=> r[0]).filter(sh=>{ const G = prtGeometry(Object.assign({}, GT.print.defaults, { shape:sh, det:'lo' }, sh==='hour' ? { W:240, H:300 } : null)); return !(G.mesh && PC.watertight(G.mesh).ok && PC.volume(G.mesh) > 0); }); return bad.length ? 'open or empty: '+bad.join(', ') : ''; }],
    ['Print: split parts are closed, fit the plate and add up to the whole', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'egg', D:260, det:'lo', plate:'small', split:true }); const G = prtGeometry(s), pl = PC.planSplit(G.mesh, prtPlate(s), s.margin), parts = PC.split(G.mesh, pl);
      const vs = parts.reduce((a, p)=> a + PC.volume(p), 0), v = PC.volume(G.mesh), open = parts.filter(p=> !PC.watertight(p).ok).length, nofit = parts.filter(p=> !PC.fits(p, pl)).length;
      return parts.length > 1 && !open && !nofit && Math.abs(vs - v)/v < 1e-3 ? '' : `${parts.length} parts, ${open} open, ${nofit} too big, volume ${vs.toFixed(0)} vs ${v.toFixed(0)}`; }],
    ['Print: exponential horn loads above cut-off and not below', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'exp', fc:500, thr:25, mouthD:400, det:'lo' }); const G = prtGeometry(s), A = prtAcoustics(s, G); const v = f=> A.curve.reduce((b, q)=> Math.abs(q[0]-f) < Math.abs(b[0]-f) ? q : b)[1];
      return v(2000) > -1.5 && v(250) < -6 ? '' : `${v(2000).toFixed(1)} dB at 2 kHz, ${v(250).toFixed(1)} dB at 250 Hz`; }],
    ['Print: radiation resistance tends to ρc/S at high ka', ()=>{ const a = 0.05, Z = PC.radZ(a, 20000), r = Z[0]*PI_*a*a/(PC.RHO*PC.C0); return Math.abs(r - 1) < 0.05 ? '' : 'R = '+r.toFixed(3); }],
    ['Print: lumped sealed model agrees with the closed-box alignment', ()=>{ const s = Object.assign({}, GT.print.defaults, { Fs:40, Qts:0.4, Qes:0.45, Vas:30, Sd:220 }), D = PC.drv(s), Vb = 0.03, Cab = Vb/(PC.RHO*PC.C0*PC.C0);
      const L = f=> PC.spl(PC.pAt(f, PC.coneU(D, 1, f, [0, -1/(2*PI_*f*Cab)]), 2)), a = s.Vas/30, fc = s.Fs*Math.sqrt(1+a), Qtc = s.Qts*Math.sqrt(1+a), ref = L(8*fc);
      const errs = [0.5, 1, 2].map(k=> Math.abs((L(k*fc) - ref) - gDb(hp2(k*fc, fc, Qtc)))); return Math.max(...errs) < 1.5 ? '' : errs.map(v=> v.toFixed(2)).join(', ')+' dB off'; }],
    ['Print: enclosure model tunes where the closed-box formula says (fc = Fs·√(1 + Vas/Vb))', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'sphere', D:200, det:'lo', fill:'none', Fs:130, Qts:0.97, Qes:1.44, Vas:0.978, Sd:36.3, Re:6.2 }); const G = prtGeometry(s), A = prtAcoustics(s, G), VbL = G.cavity/1e6;
      const fc = s.Fs*Math.sqrt(1 + s.Vas/VbL), D = PC.drv(s), Cab = VbL/1000/(PC.RHO*PC.C0*PC.C0);
      // the lumped model's resonance: where the cone's reactance (mass vs driver + box stiffness) crosses zero
      let lo = 20, hi = 1000; for(let i=0;i<60;i++){ const f = Math.sqrt(lo*hi), w = 2*PI_*f, X = (w*D.Mmd - 1/(w*D.Cms))/(D.Sd*D.Sd) + PC.radZ(D.a, f)[1] - 1/(w*Cab); if(X > 0) hi = f; else lo = f; }
      return Math.abs(A.fc - fc) < 0.01 && Math.abs(lo - fc)/fc < 0.03 ? '' : `formula ${fc.toFixed(1)} Hz, stat ${A.fc.toFixed(1)}, model ${lo.toFixed(1)} Hz`; }],
    ['Print: flared port length gives the requested tuning', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'port', pD:60, flare:20, pVb:30, pFb:40, det:'lo' }); const G = prtGeometry(s); const fb = 1/(2*PI_*Math.sqrt(G.Map*G.Cab)); return Math.abs(fb - 40) < 0.05 ? '' : fb.toFixed(2)+' Hz'; }],
    ['Print: STL and ZIP files are well formed', ()=>{ const m = prtGeometry(Object.assign({}, GT.print.defaults, { det:'lo' })).mesh, u = PC.stl(m, 'x'); const n = new DataView(u.buffer).getUint32(80, true); const z = PC.zip([{ name:'a.stl', data:u }]);
      return u.length === 84 + 50*n && n === m.t.length/3 && new DataView(z.buffer).getUint32(0, true) === 0x04034b50 && PC.crc32(new Uint8Array([49,50,51])) === 0x884863D2 ? '' : 'bad file'; }],
    ['Print: STEP solid has one face per triangle', ()=>{ const m = prtGeometry(Object.assign({}, GT.print.defaults, { det:'lo' })).mesh, st = PC.step(m, 'x'); const f = (st.match(/FACE_SURFACE/g)||[]).length; return st.startsWith('ISO-10303-21;') && st.includes('FACETED_BREP') && f === m.t.length/3 ? '' : f+' faces for '+m.t.length/3+' triangles'; }],
    ['Print: driver mount stays in one piece when the shape is split (and would be cut without the option)', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'egg', D:260, det:'lo', plate:'small', split:true });
      const inKeep = (p, K)=>{ for(let i=0;i<p.p.length;i+=3) if(p.p[i] > K.lo[0]+0.5 && p.p[i] < K.hi[0]-0.5 && p.p[i+1] > K.lo[1]+0.5 && p.p[i+1] < K.hi[1]-0.5 && p.p[i+2] > K.lo[2]+0.5 && p.p[i+2] < K.hi[2]-0.5) return true; return false; };
      const run = keep=>{ const G = prtGeometry(s), pl = keep ? PC.planSplitKeep(G.mesh, prtPlate(s), s.margin, G.keep) : PC.planSplit(G.mesh, prtPlate(s), s.margin), parts = PC.split(G.mesh, pl);
        return { n:parts.filter(p=> inKeep(p, G.keep)).length, open:parts.filter(p=> !PC.watertight(p).ok).length, nofit:parts.filter(p=> !PC.fits(p, pl)).length, ok:pl.keepOk }; };
      const a = run(true), b = run(false); return a.n===1 && a.ok && !a.open && !a.nofit && b.n > 1 ? '' : `with option: mount in ${a.n} parts (${a.open} open, ${a.nofit} too big); without: ${b.n}`; }],
    ['Print: cut planner never cuts inside the kept region and keeps every piece within the plate', ()=>{ const bad = []; [[0, 500, 170, [200, 320]], [0, 300, 170, [10, 160]], [0, 400, 120, [130, 245]], [-100, 100, 170, [-60, 60]]].forEach(([lo, hi, P, F])=>{ const c = PC.axisCuts(lo, hi, P, F), e = [lo].concat(c, [hi]);
        if(!c || c.some(x=> x > F[0] && x < F[1]) || e.some((x, i)=> i && x - e[i-1] > P + 1e-6)) bad.push(lo+'..'+hi); }); return PC.axisCuts(0, 500, 100, [200, 320])===null && !bad.length ? '' : 'bad: '+bad.join(', '); }],
    ['Print: port and line in the wall build closed solids on every enclosure shape', ()=>{ const bad = []; ['sphere','egg','teardrop','capsule','rbox','taper','sq'].forEach(sh=> ['wall','line'].forEach(v=>{ const s = Object.assign({}, GT.print.defaults, { shape:sh, vent:v, det:'lo', D:300, W:240, H:320, Dp:300, vLen:1500, vFb:45 });
        const G = prtGeometry(s); if(!G.mesh){ bad.push(sh+'/'+v+': '+G.err); return; } const w = PC.watertight(G.mesh); if(!w.ok || !(PC.volume(G.mesh) > 0)) bad.push(sh+'/'+v+' open '+w.bad); })); return bad.length ? bad.join('; ') : ''; }],
    ['Print: wall port is as long as its tuning needs and the duct model resonates there', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'rbox', W:240, H:320, Dp:300, vent:'wall', vFb:35, det:'lo', fill:'none' }); const G = prtGeometry(s), V = G.vent;
      const fb = PC.C0/(2*PI_)*Math.sqrt(V.A/1e6/(G.cavity/1e9*(V.L + 1.7*V.aEq)/1000));
      // the box + channel system resonates (input impedance seen by the cone is a minimum of |Zback| -> the port output peaks) near Fb
      const A = prtAcoustics(s, G); let best = 0, fpk = 0; const Cab = G.cavity/1e9/(PC.RHO*PC.C0*PC.C0);
      gLog(20, 150, 200).forEach(f=>{ const M = PC.chain(()=> V.A/1e6, V.L/1000, 1, f, 0.01), Zr = PC.radZ(V.aEq/1000, f), Zd = PC.zIn(M, Zr), w = 2*PI_*f, Zb = PC.cdv([1,0], PC.ca(PC.cdv([1,0], Zd), [0, w*Cab])); const z = PC.cab(Zb); if(z > best){ best = z; fpk = f; } });
      return !V.short && Math.abs(fb - 35)/35 < 0.03 && Math.abs(fpk - 35)/35 < 0.12 ? '' : `lumped ${fb.toFixed(1)} Hz, duct model ${fpk.toFixed(1)} Hz, short ${V.short}`; }],
    ['Print: wall line length follows the setting and its quarter-wave matches c/4L', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'capsule', D:260, Lk:2.2, vent:'line', vLen:1800, det:'lo' }); const G = prtGeometry(s), V = G.vent;
      return G.mesh && !V.short && Math.abs(V.L - 1800) < 1800*0.03 && Math.abs(V.fq - PC.C0/(4*(V.L + 1.7*V.aEq)/1000)) < 0.01 ? '' : (G.err || `length ${V && V.L.toFixed(0)}, short ${V && V.short}`); }],
    ['Print: wall port parts split into closed pieces that fit the plate', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'rbox', W:240, H:320, Dp:300, vent:'line', vLen:2500, det:'lo', plate:'medium', split:true }); const G = prtGeometry(s), pl = PC.planSplitKeep(G.mesh, prtPlate(s), s.margin, G.keep), parts = PC.split(G.mesh, pl);
      const vs = parts.reduce((a, p)=> a + PC.volume(p), 0), v = PC.volume(G.mesh), open = parts.filter(p=> !PC.watertight(p).ok).length, nofit = parts.filter(p=> !PC.fits(p, pl)).length;
      return parts.length > 1 && !open && !nofit && Math.abs(vs - v)/v < 1e-3 ? '' : `${parts.length} parts, ${open} open, ${nofit} too big, volume ${vs.toFixed(0)} vs ${v.toFixed(0)}`; }],
    ['Print: Make as small as possible meets the target and nothing smaller does', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'sphere', D:400, det:'lo', fill:'none', cQ:0.8, Fs:60, Qts:0.4, Qes:0.45, Vas:6 }); const r = prtCompact(s); const t = Object.assign({}, s, r.set), G = prtGeometry(t), VbL = G.cavity/1e6, Qtc = s.Qts*Math.sqrt(1 + s.Vas/VbL);
      const G2 = prtGeometry(Object.assign({}, t, { D:t.D - 4 })), Q2 = s.Qts*Math.sqrt(1 + s.Vas/(G2.cavity/1e6));
      return t.D < 400 && Qtc <= 0.8 + 1e-6 && Q2 > 0.8 ? '' : `D ${t.D}, Qtc ${Qtc.toFixed(3)}, 4 mm smaller gives ${Q2.toFixed(3)}`; }],
    ['Print: compact box keeps its proportions and a coil tightens', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'rbox', W:300, H:400, Dp:350, det:'lo', fill:'none', cQ:0.9, Fs:60, Qts:0.4, Qes:0.45, Vas:6 }); const r = prtCompact(s);
      const l = prtCompact(Object.assign({}, s, { shape:'spiral' })); return r.set.W < 300 && Math.abs(r.set.H/r.set.W - 400/300) < 0.03 && l.set.gap===1 ? '' : JSON.stringify(r.set)+' '+JSON.stringify(l.set); }],
    ['Print: bed sizes are small / medium / large / custom, and old printer choices keep a bed that fits', ()=>{ const ids = PRT_PLATES.map(p=> p[0]).join(','); const bad = [];
      Object.keys(PRT_PLATE_OLD).forEach(k=>{ const old = { ender3s1:[220,220,270], ender3:[220,220,250], a1mini:[180,180,180], bambu:[256,256,256], mk4:[250,210,220], voron:[350,350,340] }[k], t = { plate:k, pw:1, pd:1, ph:1 }; prtPlateMigrate(t); const p = prtPlate(t); if(p.some((v, i)=> v > old[i])) bad.push(k+' -> '+t.plate+' '+p.join('x')); });
      return ids==='small,medium,large,custom' && !bad.length ? '' : ids+' '+bad.join('; '); }],
    ['Print: round and slot ports build closed solids through the front, back and bottom of a box, and the front of round shapes', ()=>{ const bad = [];
      PRT_FLAT.forEach(sh=> ['round','slot'].forEach(v=> ['front','back','bottom'].forEach(ex=>{ const s = Object.assign({}, GT.print.defaults, { shape:sh, vent:v, vExit:ex, det:'lo', W:240, H:340, Dp:320, tk:0.75, vFb:45, Fs:45, Qts:0.4, Qes:0.45, Vas:20, Sd:130, frameD:165 }, sh==='hour' ? { W:330, H:420 } : null);
        const G = prtGeometry(s); if(!G.mesh){ bad.push(sh+'/'+v+'/'+ex+': '+G.err); return; } const w = PC.watertight(G.mesh); if(!w.ok || !(PC.volume(G.mesh) > 0) || G.vent.short) bad.push(sh+'/'+v+'/'+ex+(w.ok ? '' : ' open')+(G.vent.short ? ' short' : '')); })));
      ['sphere','egg','teardrop','capsule'].forEach(sh=> ['round','slot'].forEach(v=>{ const s = Object.assign({}, GT.print.defaults, { shape:sh, vent:v, det:'lo', D:340, Lk:1.8, vFb:50, sW:60, sH:20 });
        const G = prtGeometry(s); if(!G.mesh){ bad.push(sh+'/'+v+': '+G.err); return; } if(!PC.watertight(G.mesh).ok || !(PC.volume(G.mesh) > 0)) bad.push(sh+'/'+v+' open'); }));
      return bad.length ? bad.join('; ') : ''; }],
    ['Print: round port length gives the requested tuning and the duct model peaks there', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'rbox', W:240, H:340, Dp:320, vent:'round', tD:50, vFb:40, vExit:'back', det:'lo', fill:'none' }); const G = prtGeometry(s), V = G.vent;
      const Cab = G.cavity/1e9/(PC.RHO*PC.C0*PC.C0); let best = 0, fpk = 0;
      gLog(20, 120, 300).forEach(f=>{ const M = PC.chain(()=> V.A/1e6, (V.L + V.endIn)/1000, 1, f, 0.01), Zr = PC.radZ(V.aEq/1000, f), Zd = PC.zIn(M, Zr), Zb = PC.cdv([1,0], PC.ca(PC.cdv([1,0], Zd), [0, 2*PI_*f*Cab])); const z = PC.cab(Zb); if(z > best){ best = z; fpk = f; } });
      return !V.short && Math.abs(V.Fb - 40) < 0.5 && Math.abs(fpk - 40)/40 < 0.06 ? '' : `lumped ${V.Fb.toFixed(1)} Hz, duct model ${fpk.toFixed(1)} Hz, short ${V.short}`; }],
    ['Print: wall port exits where asked (bottom = underneath, back = at the back end)', ()=>{ const out = {}; ['front','back','bottom'].forEach(ex=>{ const s = Object.assign({}, GT.print.defaults, { shape:'rbox', W:240, H:340, Dp:320, vent:'line', vLen:1500, vExit:ex, det:'lo' }); const G = prtGeometry(s); out[ex] = G.mesh && PC.watertight(G.mesh).ok ? G.vent.exitPt : null; });
      const f = out.front, b = out.back, u = out.bottom; return f && b && u && u[1] < -150 && b[2] > f[2] + 40 ? '' : JSON.stringify(out); }],
    ['Print: Auto size makes a vented box just big enough for the QB3 volume and the whole port', ()=>{ const s = Object.assign({}, GT.print.defaults, { shape:'rbox', W:200, H:280, Dp:240, vent:'round', tD:50, vFb:40, vExit:'back', vAuto:true, det:'lo', fill:'none', Fs:40, Qts:0.38, Qes:0.42, Vas:25, Sd:130, frameD:165 });
      prtAutoCache.key = ''; const a = prtAutoSize(s), t = Object.assign({}, s, a.set), G = prtGeometry(t), Vt = 15*s.Vas*Math.pow(s.Qts, 2.87);
      const t2 = Object.assign({}, t, { W:Math.round(t.W*0.97), H:Math.round(t.H*0.97), Dp:Math.round(t.Dp*0.97) }), G2 = prtGeometry(t2), ok2 = G2.mesh && !G2.vent.short && G2.cavity/1e6 >= Vt;
      return G.mesh && !G.vent.short && G.cavity/1e6 >= Vt - 1e-6 && !ok2 && Math.abs(t.H/t.W - 280/200) < 0.03 ? '' : `${JSON.stringify(a.set)} holds ${(G.cavity/1e6).toFixed(1)} L of ${Vt.toFixed(1)}, short ${G.vent && G.vent.short}; 3% smaller works: ${ok2}`; }] ],
};

