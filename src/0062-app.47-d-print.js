// ---------------- 3D PRINT ----------------
const PI_ = Math.PI;
// Shapes a flat-panel box can't have, sized for a driver, checked acoustically, cut to fit a build plate and exported as STL / STEP.
const PRT_SHAPES = [
  ['sq',      'enc',  'Square-edge box (easiest to build)', 'A plain box with square edges: the easiest shape to design around and the one that takes a woofer, midrange and tweeter on its flat front, in the order set under Type & Elements. Square edges diffract more than round-overs (a dip and ripple around the baffle step).'],
  ['own',     'enc',  'Your own (the box from Sheets)', 'Your sheet box, printed: the same outside size and outlines, with printed walls.'],
  ['sphere',  'enc',  'Sphere (smoothest baffle step)', 'No edges at all, so the baffle step is one smooth transition with almost no diffraction ripple. Olson measured it as the best of twelve shapes (1951).'],
  ['egg',     'enc',  'Egg / ovoid (sphere front, long back)', 'A spherical front for smooth diffraction with a longer tapering back: more volume for the same frontal size and no parallel walls for standing waves.'],
  ['teardrop','enc',  'Teardrop (round front, tapering tail)', 'Rounded front with a tail that narrows to a point: no parallel walls, and the back wave is spread along the taper instead of reflecting straight back to the cone.'],
  ['capsule', 'enc',  'Capsule (rounded cylinder, domed back)', 'A cylinder has no parallel side walls in one direction; the rounded front edge softens diffraction and the dome stops a flat-back reflection.'],
  ['rbox',    'enc',  'Rounded-edge box (large edge radius)', 'Familiar box proportions with large round-overs: edge radii above about 1/4 of a wavelength smooth the diffraction ripple. Offsetting the driver spreads the edge distances further.'],
  ['taper',   'enc',  'Tapered box (non-parallel walls)', 'The walls close in towards the back, so no two walls are parallel and the internal standing waves are weakened and spread in frequency.'],
  ['hour',    'enc',  'Hourglass (narrow waist)', 'Wide at the top and bottom and narrow in the middle, with a flat front: the side walls curve, so they are stiff and never parallel. The woofer sits in the wide bottom end and the smaller drivers above it.'],
  ['spiral',  'line', 'Tapered spiral line (coiled quarter-wave)', 'A long tapered line coiled into a shell, after the Bowers & Wilkins Nautilus: the tube follows a logarithmic spiral and closes in towards its centre, so the back wave is slowed and absorbed, with no flat panels to resonate. The even coil winds the line as tight as it fits instead.'],
  ['flat',    'horn', 'Flat-panel horn (four sloped boards, no printer)', 'A rectangular horn from flat boards: four sloped ones on a square driver plate, with four more if the end opens wider. Cut list, bevels, cut sheets and DXF are worked out. Coverage across and up and down are set separately.'],
  ['pwg',     'horn', 'Planar waveguide (rectangular, single or double-sided)', 'A rectangular oblate-spheroid waveguide for planar tweeters and AMTs, with the horizontal and vertical coverage set separately. Double-sided: two identical halves clamp an open-back (dipole) planar, so its back wave is shaped too and the dipole keeps its side null.'],
  ['os',      'horn', 'Oblate-spheroidal waveguide (tweeter)', 'Geddes\' OS profile gives constant directivity with low diffraction at the throat: a smooth power response from a dome or compression driver.'],
  ['tractrix','horn', 'Tractrix horn', 'Each wall section meets the wavefront at right angles; the mouth flares out to 90°, so it loads well down to its cut-off with a short length.'],
  ['exp',     'horn', 'Exponential horn', 'The area doubles every fixed distance. The classic loading horn: strong loading above cut-off, more length than a tractrix for the same mouth.'],
  ['port',    'port', 'Flared port (bass-reflex insert)', 'Flared ends slow the air at the port mouths, which delays turbulence (chuffing) and port noise compared with a plain tube of the same tuning.'],
];
const PRT_FAM = {}; PRT_SHAPES.forEach(r=> PRT_FAM[r[0]] = r[1]);
const PRT_PLATES = [
  ['small', 'Small bed (180 × 180 × 180) · e.g. A1 mini, Prusa MINI', [180,180,180]], ['medium', 'Medium bed (220 × 220 × 250) · e.g. Ender-3 / S1, MK4-class', [220,220,250]],
  ['large', 'Large bed (300 × 300 × 300) · e.g. K1 Max, CR-10', [300,300,300]], ['custom', 'Custom size', null] ];
// printer presets from v3.21–3.25: the ones that match a standard size map to it, the rest become Custom with their exact size
const PRT_PLATE_OLD = { ender3s1:['medium'], ender3:['medium'], a1mini:['small'], bambu:['custom', 256, 256, 256], mk4:['custom', 250, 210, 220], voron:['custom', 350, 350, 340] };
function prtPlateMigrate(s){ prtLinMigrate(s); const o = PRT_PLATE_OLD[s.plate]; if(!o) return false; s.plate = o[0]; if(o[0]==='custom'){ s.pw = o[1]; s.pd = o[2]; s.ph = o[3]; } return true; }
const prtFam = s=> PRT_FAM[s.shape] || 'enc';
const prtNeedsDrv = s=> prtFam(s)!=='horn';
const prtCutD = s=> s.cutD > 0 ? s.cutD : Math.round(0.9*(s.frameD||100));
const prtPlate = s=>{ const o = PRT_PLATE_OLD[s.plate]; if(o) return o[0]==='custom' ? o.slice(1) : PRT_PLATES.find(p=> p[0]===o[0])[2]; const r = PRT_PLATES.find(p=> p[0]===s.plate); return r && r[2] ? r[2] : [s.pw, s.pd, s.ph]; };
const PRT_DET = { lo:48, md:96, hi:160 };
// sample an (r, z) curve from a parametric function over [a, b]
const prtCurve = (fn, a, b, n)=>{ const o = []; for(let i=0;i<=n;i++) o.push(fn(a + (b-a)*i/n)); return o; };
// ---- v3.25: port or transmission line coiled inside the enclosure wall ----
// Channel layout shared by every enclosure shape. ctx: { NP, P(j,s,n), sMin, sMax, cavity (mm³) }. Returns the zone and channel facts.
function prtVentPlan(s, ctx){
  const w = s.wall, g = s.vG, T = 2*w + g, h = s.vH, rib = Math.max(0.8, s.vRib), pitch = h + rib, NP = ctx.NP;
  const rows = Math.max(2, Math.round(pitch/2.5)), dz = pitch/rows, hr = Math.min(rows - 1, Math.max(1, Math.round(h/dz))), kc = 1;
  const avail = ctx.sMax - ctx.sMin;
  // laps the zone can hold: rows used = kc + rows·(last lap) + hr + 1 rib, plus one more lap of rows if the band ends next to the seam column
  const lapsCap = Math.floor(((avail - pitch)/dz - kc - hr - 1 - rows)/rows) + 1;
  if(!(lapsCap >= 1)) return { err:`The wall is too short for a ${gFix(h, 0)} mm high channel: make the shape longer, or the channel lower.` };
  const sA = ctx.sMin;
  // centre line of the channel at unwrapped column J (one lap = NP columns, climbing `rows` rows)
  const ptJ = J=>{ const j = J % NP, L = Math.floor(J/NP); return ctx.P(j, sA + pitch*j/NP + (kc + rows*L + hr/2)*dz, w + g/2); };
  // len[i] = channel length from column J0 to J0 + i. The band starts at column J0: 1 normally, or where its outlet lands
  // in the middle of the bottom for the bottom exit. Exit 'back' swaps the ends: in from the box at the front, out at the back.
  const table = J0=>{ const Jcap = lapsCap*NP - J0, len = [0]; let prev = ptJ(J0); for(let i=1; i<=Jcap; i++){ const q = ptJ(J0 + i); len.push(len[i-1] + Math.hypot(q[0]-prev[0], q[1]-prev[1], q[2]-prev[2])); prev = q; } return { Jcap, len }; };
  const open = Math.max(1.5*g, 20);
  let J0 = 1, tb = table(1);
  if(s.vExit==='bottom' && ctx.jBottom!==undefined){ let n0 = 1; while(n0 < tb.Jcap && tb.len[n0] < open) n0++; J0 = ((ctx.jBottom - Math.floor(n0/2)) % NP + NP) % NP || 1; tb = table(J0); }
  const { Jcap, len } = tb;
  const perLap = len[Math.min(NP, Jcap)]*NP/Math.min(NP, Jcap); const cosA = Math.cos(Math.atan2(pitch, Math.max(1, perLap))), A = g*h*cosA, aEq = Math.sqrt(A/Math.PI), Lmax = len[Jcap];
  // wanted length: the tuning (port in the wall) or the line length (spiral line)
  let want, Vb = ctx.cavity/1e9*prtFillK(s, ctx.cavity/1e6);
  if(s.vent==='wall'){ const k = 2*Math.PI*s.vFb/PC.C0; want = A/1e6/(Vb*k*k)*1000 - 1.7*aEq; }
  else want = s.vLen;
  // the openings run along the channel (out through the outer skin, into the box through the inner skin), so the
  // acoustic length is measured between the middles of the two openings: total = acoustic + one opening length
  const LacMax = Lmax - open;
  if(!(want >= 5)) return { err:`The port would be only ${gFix(Math.max(0, want), 0)} mm long at ${s.vFb} Hz: lower the tuning, or make the channel smaller (the box is big for this port area).` };
  if(!(LacMax >= 5)) return { err:'There is no room for a usable channel in this wall: make the shape bigger, or the channel lower or shallower.' };
  const short = want > LacMax + 0.5, wantTot = Math.min(want, LacMax) + open; let Jend = 1; while(Jend < Jcap && len[Jend] < wantTot) Jend++;
  const Ltot = len[Jend];
  let nOut = 1; while(nOut < Jend && len[nOut] < open) nOut++;
  let nIn = 1; while(nIn < Jend && Ltot - len[Jend - nIn] < open) nIn++;
  if(nOut + nIn + 2 > Jend){ nOut = Math.max(1, Math.floor((Jend - 2)/2)); nIn = nOut; }
  const L = Ltot - (len[nOut] + (Ltot - len[Jend - nIn]))/2, swap = s.vExit==='back';
  const Jl = J0 + Jend - 1, lapsUsed = Math.floor(Jl/NP), Kr = kc + rows*lapsUsed + hr + 1 + (Jl % NP >= NP - 2 ? rows : 0);
  const zone = { sA, pitch, rows, Kr, lev:[0, w, w + g, T], kc, hr, J0, Jend:J0 + Jend, nIn:swap ? nOut : nIn, nOut:swap ? nIn : nOut, swap }, sTop = sA + Kr*dz + pitch;
  const exitPt = ptJ(swap ? J0 + Jend - Math.ceil(nIn/2) : J0 + Math.floor(nOut/2));
  const fbOf = Lc=> PC.C0/(2*Math.PI)*Math.sqrt(A/1e6/(Vb*(Lc + 1.7*aEq)/1000));
  return { kind:'wall', zone, sTop, T, A, aEq, L, Ltot, Lmax:LacMax, turns:Jend/NP, short, want, perLap, Fb:fbOf(L), fq:PC.C0/(4*(L + 1.7*aEq)/1000), Vb, lapsCap, endIn:0.85*aEq, exit:s.vExit, exitPt, px:exitPt[0], py:exitPt[1], pz:exitPt[2] };
}
// rounded / tapered box with the channel in its side walls
function prtVentBox(s, o){
  const { W, H, D, tk, Re, KC, N, rh, hy, t, tf } = o, sc = z=> 1 - (1 - tk)*z/D;
  const T0 = 2*s.wall + s.vG, dIn = D - t - tf, rei = Math.max(1, Math.min(Re - T0, dIn/2 - 1));
  const sx = Math.max(2, Math.round((W*tk - 2*Re)/7)), sy = Math.max(2, Math.round((H*tk - 2*Re)/7)), NP = 4*KC + 2*sx + 2*sy;
  const secs = (inset, z0, z1, re)=>{ const out = [], n = 6, add = (z, del)=> out.push({ z, w:W*sc(z) - 2*inset - 2*del, h:H*sc(z) - 2*inset - 2*del, r:Math.max(0.5, re - del) });
    for(let i=0;i<=n;i++){ const u = re*i/n; add(z0 + u, re - Math.sqrt(Math.max(0, re*re - (re - u)*(re - u)))); }
    for(let i=1;i<6;i++) add(z0 + re + (z1 - z0 - 2*re)*i/6, 0);
    for(let i=0;i<=n;i++){ const u = re*i/n; add(z1 - re + u, re - Math.sqrt(Math.max(0, re*re - u*u))); }
    return out; };
  const outer = secs(0, 0, D, Re), inner = secs(T0, tf, D - t, rei);
  if(outer.concat(inner).some(q=> !(q.w > 2*q.r + 1 && q.h > 2*q.r + 1))) return { err:'The box is too small for a channel in its wall: make it bigger or the channel shallower.' };
  if(inner[0].w < 2*rh + 4 || Math.abs(hy) + rh + 2 > inner[0].h/2) return { err:'With the channel in the wall, the inside is narrower than the driver cut-out: make the box bigger or the channel shallower.' };
  const P = (j, z, n)=>{ const q = PC.rrPt(W*sc(z) - 2*n, H*sc(z) - 2*n, Math.max(0.5, Re - n), KC, sx, sy, j); return [q[0], q[1], z]; };
  let cav = 0; for(let i=0;i+1<inner.length;i++){ const a = inner[i], b = inner[i+1]; cav += (PC.rrArea(a.w,a.h,a.r) + PC.rrArea(b.w,b.h,b.r))/2*(b.z - a.z); }
  const sMin = Math.max(Re, tf + rei) + 1.5, sMax = Math.min(D - Re, D - t - rei) - 1.5;
  const V = prtVentPlan(s, { NP, P, sMin, sMax, cavity:cav, jBottom:3*KC + sx + sy + Math.floor(sx/2) }); if(V.err) return V;
  if(s._dry) return { cavity:cav, vent:V };
  const ringOf = q=> PC.rrPts(q.w, q.h, q.r, KC, sx, sy).map(([x, y])=> [x, y, q.z]);
  const preQ = L=> L.filter(q=> q.z < V.zone.sA - 0.4), postQ = L=> L.filter(q=> q.z > V.sTop + 0.4);
  const qOP = preQ(outer), qOQ = postQ(outer), qIP = preQ(inner), qIQ = postQ(inner), oPre = qOP.map(ringOf), oPost = qOQ.map(ringOf), iPre = qIP.map(ringOf), iPost = qIQ.map(ringOf);
  if(!oPre.length || !oPost.length || !iPre.length || !iPost.length) return { err:'The channel does not fit between the box\'s rounded edges: make the box deeper or the edge radius smaller.' };
  const NH = N, hc = PC.circ(rh, NH, 0, hy), zi = inner[0].z;
  const mesh = PC.ventBody({ NP, P, outerPre:oPre, outerPost:oPost, innerPre:iPre, innerPost:iPost, outerEnd:{ cap:true }, innerEnd:{ cap:true }, zone:V.zone,
    sOP:qOP[qOP.length-1].z, sOQ:qOQ[0].z, sIP:qIP[qIP.length-1].z, sIQ:qIQ[0].z,
    front:(m, O0, I0)=>{ const H0 = hc.map(([x, y])=> PC.V(m, x, y, 0)), H1 = hc.map(([x, y])=> PC.V(m, x, y, zi)), p2 = R=> R.map(v=> [m.p[3*v], m.p[3*v+1]]);
      PC.planarFace(m, O0, p2(O0), H0, hc, [0,0,-1]); PC.planarFace(m, I0, p2(I0), H1, hc, [0,0,1]);
      for(let j=0;j<NH;j++){ const j2 = (j+1)%NH, ex = (x, y)=> [-x, hy - y, 0]; PC.T(m, H0[j], H0[j2], H1[j2], ex); PC.T(m, H0[j], H1[j2], H1[j], ex); } } });
  return { mesh, cavity:cav, vent:V };
}
// revolved shapes (sphere, egg, teardrop, capsule) with the channel in the wall; outer = (r, z) curve from the front ring to the back
function prtVentRev(s, outer, rh, N){
  const t = s.wall, tf = Math.max(s.wall, s.tf), T0 = 2*s.wall + s.vG;
  const Q = outer.filter((q, i)=> i===0 || Math.hypot(q[0]-outer[i-1][0], q[1]-outer[i-1][1]) > 1e-4).map(q=> q.slice());
  if(Q[Q.length-1][0] > 1e-6) Q.push([0, Q[Q.length-1][1]]);
  const n = Q.length, S = [0]; for(let i=1;i<n;i++) S.push(S[i-1] + Math.hypot(Q[i][0]-Q[i-1][0], Q[i][1]-Q[i-1][1]));
  const NV = Q.map((q, i)=>{ const a = Q[Math.max(0, i-1)], b = Q[Math.min(n-1, i+1)]; const dr = b[0]-a[0], dz = b[1]-a[1], L = Math.hypot(dr, dz) || 1; return [-dz/L, dr/L]; });   // inward normal (r, z)
  const at = (sv, nn)=>{ let i = 1; while(i < n-1 && S[i] < sv) i++; const f = Math.min(1, Math.max(0, (sv - S[i-1])/Math.max(1e-9, S[i] - S[i-1])));
    const r = Q[i-1][0] + (Q[i][0]-Q[i-1][0])*f, z = Q[i-1][1] + (Q[i][1]-Q[i-1][1])*f; let a = NV[i-1][0] + (NV[i][0]-NV[i-1][0])*f, b = NV[i-1][1] + (NV[i][1]-NV[i-1][1])*f; const l = Math.hypot(a, b) || 1;
    return [r + nn*a/l, z + nn*b/l]; };
  const NP = N, ang = j=> 2*Math.PI*j/NP;
  const P = (j, sv, nn)=>{ const [r, z] = at(sv, nn); return [r*Math.cos(ang(j)), r*Math.sin(ang(j)), z]; };
  const ringAt = (r, z)=>{ const o = []; for(let j=0;j<NP;j++) o.push([r*Math.cos(ang(j)), r*Math.sin(ang(j)), z]); return o; };
  const Rmax = Math.max(...Q.map(q=> q[0]));
  // channel zone: behind the front plate, where the inside is still wide
  const okS = sv=>{ const [ri, zi] = at(sv, T0); return zi >= tf + 3 && ri >= Math.max(rh + 4, 0.3*Rmax, T0); };
  let sMin = null, sMax = null; const st = S[n-1]/400;
  for(let sv=0; sv<=S[n-1]; sv+=st){ if(okS(sv)){ if(sMin===null) sMin = sv; sMax = sv; } else if(sMin!==null) break; }
  if(sMin===null) return { err:'This shape has no room for a channel in its wall: make it bigger or the channel shallower.' };
  // inner (cavity) curve: the outer curve offset by the full wall, clipped behind the front plate
  const I = Q.map((q, i)=> [q[0] + T0*NV[i][0], q[1] + T0*NV[i][1], S[i]]);
  // a curve tighter than the wall is thick folds the inside surface back on itself (the solid would cross itself)
  for(let i=0;i+1<n;i++){ if(Math.max(I[i][1], I[i+1][1]) < tf || (I[i][0] < 0.5 && I[i+1][0] < 0.5)) continue; if((I[i+1][0]-I[i][0])*(Q[i+1][0]-Q[i][0]) + (I[i+1][1]-I[i][1])*(Q[i+1][1]-Q[i][1]) <= 0) return { err:`The ${gFix(T0, 0)} mm wall (2 × wall + channel depth) is thicker than this shape's curves are tight, so the inside would fold over: make the shape bigger or the channel shallower.` }; }
  const k0 = I.findIndex(q=> q[1] >= tf); if(k0 < 0) return { err:'The wall is thicker than the shape: make it bigger or the channel shallower.' };
  const Ii = k0===0 ? I.slice() : [[I[k0-1][0] + (I[k0][0]-I[k0-1][0])*(tf - I[k0-1][1])/(I[k0][1] - I[k0-1][1]), tf, I[k0-1][2] + (I[k0][2]-I[k0-1][2])*(tf - I[k0-1][1])/(I[k0][1] - I[k0-1][1])]].concat(I.slice(k0)), zf = Ii[0][1];
  let kE = Ii.findIndex(q=> q[0] < 0.5); let Iend; if(kE > 0){ const a = Ii[kE-1], b = Ii[kE], ff = (a[0] - 0.5)/Math.max(1e-9, a[0] - b[0]); Iend = a[1] + (b[1]-a[1])*ff; Ii.length = kE; } else Iend = Ii[Ii.length-1][1];
  if(!(rh < Ii[0][0] - 1)) return { err:`With the channel in the wall the inside of the front (Ø${Math.round(2*Ii[0][0])} mm) is narrower than the driver cut-out.` };
  const cav = PC.pappus([[0, zf]].concat(Ii.map(q=> [q[0], q[1]]), [[0, Iend]]));
  const V = prtVentPlan(s, { NP, P, sMin:sMin + 1, sMax:sMax - 1, cavity:cav, jBottom:Math.round(3*NP/4) }); if(V.err) return V;
  if(s._dry) return { cavity:cav, vent:V, zf };
  const oPre = [], oPost = [], sO = []; for(let i=0;i<n-1;i++){ if(S[i] < V.zone.sA - 0.4){ oPre.push(ringAt(Q[i][0], Q[i][1])); sO[0] = S[i]; } else if(S[i] > V.sTop + 0.4){ if(!oPost.length) sO[1] = S[i]; oPost.push(ringAt(Q[i][0], Q[i][1])); } }
  const qIP = Ii.filter(q=> q[2] < V.zone.sA - 0.4), qIQ = Ii.filter(q=> q[2] > V.sTop + 0.4 && q[0] > 0.5), iPre = qIP.map(q=> ringAt(q[0], q[1])), iPost = qIQ.map(q=> ringAt(q[0], q[1]));
  if(!oPre.length || !oPost.length || !iPre.length || !iPost.length) return { err:'The channel does not fit in this shape\'s wall: make the shape bigger, or the channel shorter or lower.' };
  const mesh = PC.ventBody({ NP, P, outerPre:oPre, outerPost:oPost, innerPre:iPre, innerPost:iPost, outerEnd:{ pole:[0, 0, Q[n-1][1]] }, innerEnd:{ pole:[0, 0, Iend] }, zone:V.zone,
    sOP:sO[0], sOQ:sO[1], sIP:qIP.length ? qIP[qIP.length-1][2] : 0, sIQ:qIQ.length ? qIQ[0][2] : 0,
    front:(m, O0, I0, strip)=>{ const H0 = ringAt(rh, 0).map(q=> PC.V(m, q[0], q[1], q[2])), H1 = ringAt(rh, zf).map(q=> PC.V(m, q[0], q[1], q[2])); strip(H0, O0); strip(I0, H1); strip(H1, H0); } });
  return { mesh, cavity:cav, vent:V, zf };
}
// smallest size that still meets the target (closed box: Qtc; vented: the QB3 volume), found by bisection on one scale factor
function prtCompact(s){
  const fam = prtFam(s), out = { set:{}, msg:'' };
  if(fam==='horn') return Object.assign(out, { msg:'A horn\'s size is set by its cut-off and mouth, so it is already as small as it can be for that.' });
  if(fam==='port') return Object.assign(out, { msg:'A port\'s length is set by the tuning: a smaller diameter or less flare makes it shorter.' });
  if(fam==='line'){ out.set.gap = 1; return Object.assign(out, { msg:'Coil wound as tight as it prints (1 mm between turns). The line length stays: it sets the tuning.' }); }
  const fill = prtFillK(s); let Vt, extra = '';
  if(s.vent==='none'){ if(!(s.cQ > s.Qts*1.02)) return Object.assign(out, { msg:`This driver's Qts (${s.Qts}) is above the target Qtc (${s.cQ}), so no closed box reaches it: raise the target.` });
    Vt = s.Vas/(Math.pow(s.cQ/s.Qts, 2) - 1)/fill; }
  else { Vt = 15*s.Vas*Math.pow(s.Qts, 2.87)/fill*((PRT_SZ[s.size] || {}).v || 1); const fb = +(0.42*s.Fs*Math.pow(s.Qts, -0.9)*((PRT_SZ[s.size] || {}).fb || 1)).toFixed(1); if(s.vent==='wall'){ out.set.vFb = fb; extra = ` Tuned to ${fb} Hz (QB3).`; } out.set.vRib = Math.max(1.2, Math.min(s.vRib, 1.6)); }
  const keys = PRT_FLAT.includes(s.shape) ? ['W','H','Dp'] : ['D'], base = {}; keys.forEach(k=> base[k] = s[k]);
  const lim = { D:[80, 700], W:[80, 700], H:[80, 900], Dp:[60, 800] };
  const trial = k=>{ const t = Object.assign({}, s, out.set, { det:'lo' }); keys.forEach(kk=> t[kk] = Math.round(base[kk]*k)); if(keys.some(kk=> t[kk] < lim[kk][0] || t[kk] > lim[kk][1])) return { ok:false, t };
    let G; try{ G = prtGeometry(t); }catch(e){ return { ok:false, t }; } if(!G || G.err || !G.mesh) return { ok:false, t };
    if(G.vent && G.vent.short) return { ok:false, t }; return { ok:G.cavity/1e6 >= Vt, t, G }; };
  let hi = 1, r = trial(hi); for(let i=0;i<10 && !r.ok;i++){ hi *= 1.25; r = trial(hi); }
  if(!r.ok) return Object.assign(out, { set:{}, msg:`No size up to the slider limits holds the ${gFix(Vt*fill, 1)} L this driver needs${s.vent==='none' ? ` for Qtc ${s.cQ}` : ''}.` });
  let lo = 0.05; for(let i=0;i<34;i++){ const mid = (lo + hi)/2; if(trial(mid).ok) hi = mid; else lo = mid; }
  const best = trial(hi); keys.forEach(k=> out.set[k] = best.t[k]);
  const sz = keys.map(k=> best.t[k]).join(' × ');
  out.msg = `Made as small as it can be: ${sz} mm holds ${gFix(best.G.cavity/1e6, 2)} L (needs ${gFix(Vt, 2)} L${s.vent==='none' ? ` for Qtc ${s.cQ}` : ' for a QB3 vented alignment'}).${extra}`;
  return out;
}

// ---- v3.26: round and slot ports (a tube through a flat face: front, back or bottom) ----
function prtPortSpec(s){
  const tw = Math.max(2, s.wall);
  if(s.vent==='slot'){ const w = s.sW, h = s.sH, rc = Math.max(1, Math.min(4, h/2 - 0.5)), A = w*h - (4 - Math.PI)*rc*rc; return { shape:'slot', w, h, rc, A, aEq:Math.sqrt(A/Math.PI), hx:w/2, hy:h/2, tw, label:`${gFix(w, 0)} × ${gFix(h, 0)} mm slot` }; }
  const r = s.tD/2; return { shape:'round', r, A:Math.PI*r*r, aEq:r, hx:r, hy:r, tw, label:`Ø${gFix(s.tD, 0)} mm round` };
}
// tube length for the tuning: Fb = c/(2π)·√(A / (Vb·(L + 0.613a + 0.85a))), with the tube's own outside volume taken from the box
function prtTubeLen(s, P, cav, tp, Lmax){
  const fill = prtFillK(s), k = 2*Math.PI*s.vFb/PC.C0, Aout = (P.shape==='slot' ? (P.w + 2*P.tw)*(P.h + 2*P.tw) : Math.PI*Math.pow(P.r + P.tw, 2));
  let L = 100; for(let i=0;i<8;i++){ const Vb = Math.max(1, cav - Aout*Math.max(0, L - tp))/1e9*fill; L = P.A/1e6/(Vb*k*k)*1000 - 1.463*P.aEq; }
  const want = L, Lmin = tp + 3, short = want > Lmax, Lb = Math.max(Lmin, Math.min(want, Lmax));
  const net = cav - Aout*Math.max(0, Lb - tp), Vb = net/1e9*fill, Fb = PC.C0/(2*Math.PI)*Math.sqrt(P.A/1e6/(Vb*(Lb + 1.463*P.aEq)/1000));
  return { L:Lb, want, short, tooShort:want < Lmin, Lmax, net, Fb, fq:PC.C0/(4*(Lb + 1.463*P.aEq)/1000) };
}
function prtTubeFacts(s, P, T, exit, extra){ return Object.assign({ kind:'tube', shape:P.shape, label:P.label, A:P.A, aEq:P.aEq, L:T.L, Ltot:T.L, Lmax:T.Lmax, want:T.want, short:T.short, tooShort:T.tooShort, turns:0, Fb:T.Fb, fq:T.fq, endIn:0.613*P.aEq, T:s.wall, exit }, extra||{}); }
// box with a round or slot port tube
function prtTubeBox(s, o){
  const { W, H, D, tk, Re, KC, N, rh, hy, t, tf, outer, inner } = o, sc = z=> 1 - (1 - tk)*z/D, P = prtPortSpec(s), ex = P.hx + P.tw, ey = P.hy + P.tw, clr = Math.max(15, 1.5*P.aEq);
  const cav = (()=>{ let c = 0; for(let i=0;i+1<inner.length;i++){ const a = inner[i], b = inner[i+1]; c += (secArea(a) + secArea(b))/2*(b.z - a.z); } return c; })();
  const exit = s.vExit; let port, tp, Lmax;
  // inside cross-section at depth z (from the inner sections, so tapers and round-overs count) and a containment test for the tube
  const secAt = z=>{ let i = 1; while(i < inner.length - 1 && inner[i].z < z) i++; const a = inner[i-1], b = inner[i], f = Math.min(1, Math.max(0, (z - a.z)/Math.max(1e-9, b.z - a.z))); return { w:a.w + (b.w - a.w)*f, h:a.h + (b.h - a.h)*f, r:a.r + (b.r - a.r)*f, wz:f > 0.5 ? b.wz : a.wz }; };
  const fitsAt = (x, y, z)=>{ const q = secAt(z), X = (Math.abs(x) + ex + 2)/secNar(q, y, ey), Y = Math.abs(y) + ey + 2; if(X > q.w/2 || Y > q.h/2) return false; const dx = X - (q.w/2 - q.r), dy = Y - (q.h/2 - q.r); return !(dx > 0 && dy > 0 && Math.hypot(dx, dy) > q.r); };
  const reach = (x, y, z0, z1)=>{ const st = z1 > z0 ? 2 : -2; for(let z=z0; st > 0 ? z <= z1 : z >= z1; z+=st) if(!fitsAt(x, y, z)) return Math.abs(z - z0); return Math.abs(z1 - z0); };
  const inRect = (x, y, w, h, m)=> (Math.abs(x) + ex + m)/secNar(outer[0], y, ey) <= w/2 && Math.abs(y) + ey + m <= h/2;
  if(exit==='front'){
    const fw = W - 2*Re, fh = H - 2*Re, gap = rh + 6;
    const spot = s.shape==='hour' ? prtPortSpot([{ y:hy, cut:2*rh, od:Math.max(2*rh + 8, +s.frameD || 0) }].concat(o.extra || []).map(q=> Object.assign({ cut:2*q.r }, q)), P, (x, y)=> ok([x, y])) : null, cands = spot ? [[spot.x, spot.y]] : [[0, hy - gap - ey], [0, hy + gap + ey], [gap + ex, hy], [-(gap + ex), hy]];
    function ok(c){ return inRect(c[0], c[1], fw, fh, 3) && inRect(c[0], c[1], inner[0].w - 2*inner[0].r, inner[0].h, 2) && inRect(c[0], c[1], inner[0].w, inner[0].h - 2*inner[0].r, 2) && prtClear(c, o.extra, ex, ey); }
    const c = cands.find(ok); if(!c) return { err:`There is no room for a ${P.label} port beside the driver on the front: make the box bigger, the port smaller, or use the back or bottom exit.` };
    tp = tf; Lmax = Math.min(D - t - clr, tf + reach(c[0], c[1], tf, D - t) - 4); port = Object.assign({ exit, x:c[0], y:c[1] }, P);   // a tapering box closes in on the tube
  } else if(exit==='back'){
    const ob = outer[outer.length-1], ib = inner[inner.length-1];
    if(!(inRect(0, 0, ob.w - 2*ob.r, ob.h, 3) && inRect(0, 0, ob.w, ob.h - 2*ob.r, 3) && inRect(0, 0, ib.w - 2*ib.r, ib.h, 2))) return { err:`The ${P.label} port is bigger than the flat back: make the box bigger, the port smaller, or use the front or bottom exit.` };
    tp = t; Lmax = Math.min(D - tf - clr, t + reach(0, 0, D - t, tf) - 4); port = Object.assign({ exit, x:0, y:0 }, P);
  } else {
    const rei = inner[0].r, zA = Math.max(Re, tf + rei), zB = Math.min(D - Re, D - t - rei), zc = (zA + zB)/2;
    const wMin = Math.min(W*sc(zA), W*sc(zB)) - 2*Re;
    if(!(zB - zA >= 2*ey + 6 && wMin/2 >= ex + 3)) return { err:`The ${P.label} port is bigger than the flat bottom: make the box bigger, the port smaller, or use the front or back exit.` };
    // on a tapered box the bottom slopes, so the tube must reach past the highest point of the inner face around the hole
    tp = Math.max(-(H*sc(zc - ey) - 2*t)/2, -(H*sc(zc + ey) - 2*t)/2) + H*sc(zc)/2; Lmax = Math.min((H*sc(zc - ey) - 2*t)/2, (H*sc(zc + ey) - 2*t)/2) + H*sc(zc)/2 - clr; if(outer[0].wz){ const q = secAt(zc); for(let y = -H/2 + tp; y < Lmax - H/2; y += 3) if(q.w/2*secWaist(q, y) < ex + 4){ Lmax = y + H/2; break; } } port = Object.assign({ exit, zc, yo:z=> -H*sc(z)/2, yi:z=> -(H*sc(z) - 2*t)/2, w:P.w, h:P.h }, P);
  }
  const T0 = prtTubeLen(s, P, cav, tp, Lmax); if(!(Lmax > tp + 3)) return { err:'The box is too small for a port tube: make it bigger.' };
  port.L = T0.L;
  const vent = prtTubeFacts(s, P, T0, exit, { px:port.x || 0, py:port.y || 0, pz:port.zc });
  if(s._dry) return { cavity:T0.net, vent };
  const r = PC.loftPorted(outer, inner, [{ x:0, y:hy, r:rh }].concat(o.extra || []), KC, N, port);
  return { mesh:r.mesh, cavity:T0.net, vent };
}
// revolved shape with a round or slot port beside the driver (the flat front is widened to take it)
function prtTubeRev(s, outer, rh, N, tf, t, flat){
  const P = prtPortSpec(s), ex = P.hx + P.tw, ey = P.hy + P.tw, py = -(rh + 6 + ey), clr = Math.max(15, 1.5*P.aEq);
  if(Math.hypot(ex, Math.abs(py) + ey) + 3 > flat) return { err:`The flat front is too small for a ${P.label} port beside the driver: make the shape bigger or the port smaller.` };
  let inner = PC.clipCurve(PC.offsetCurve(outer.concat(outer[outer.length-1][0] > 1e-6 ? [[0, outer[outer.length-1][1]]] : []), t), tf);
  if(inner.length < 3) return { err:'The wall is thicker than the shape: make it bigger or the wall thinner.' };
  if(Math.hypot(ex, Math.abs(py) + ey) + 2 > inner[0][0]) return { err:`The inside of the front (Ø${Math.round(2*inner[0][0])} mm) is too small for a ${P.label} port beside the driver: make the shape bigger or the port smaller.` };
  const zf = inner[0][1], cav = PC.pappus([[0, zf]].concat(inner, inner[inner.length-1][0] > 1e-6 ? [[0, inner[inner.length-1][1]]] : []));
  // how deep the tube can go at its distance from the axis before it meets the back
  const rr = Math.hypot(ex, Math.abs(py) + ey) + 3; let iMax = 0; inner.forEach((q, i)=>{ if(q[0] > inner[iMax][0]) iMax = i; });
  let zlim = inner[inner.length-1][1]; for(let i=iMax;i<inner.length;i++) if(inner[i][0] < rr){ zlim = inner[i][1]; break; }
  const Lmax = zlim - clr, T0 = prtTubeLen(s, P, cav, tf, Lmax); if(!(Lmax > tf + 3)) return { err:'The shape is too small for a port tube: make it bigger.' };
  const vent = prtTubeFacts(s, P, T0, 'front', Object.assign({ px:0, py }, s.vExit!=='front' ? { exitNote:true } : null));
  if(s._dry) return { cavity:T0.net, vent };
  const r = PC.revPorted(outer, t, tf, rh, N, Object.assign({ exit:'front', x:0, y:py, L:T0.L }, P)); if(r.err) return r;
  return { mesh:r.mesh, cavity:T0.net, vent, zf:r.zf };
}
// the size a vented box needs: smallest that holds the QB3 volume and fits the whole port or line (cached; runs on every change)
// v0.537 nothing sizes the box by itself any more. A design saved with that switch on is settled once it is fully open (its other drivers too), at the size it showed
function prtAutoOff(){ if(prtAutoOff.t) return; prtAutoOff.t = setTimeout(()=>{ prtAutoOff.t = 0; const P = GT.print, s = P && P.s; if(!s || !s.vAuto) return; if(!FLOW.ready) return prtAutoOff(); try{ P.compute(s); }catch(e){} clearTimeout(prtAutoOff.t); prtAutoOff.t = 0; s.vAuto = false; if(typeof P.last==='string') P.last = P.last.replace('"vAuto":true', '"vAuto":false'); }, FLOW.ready ? 0 : 60); }
// one press: the smallest size that holds the air and the whole port or line. Nothing stays switched on
function prtSizeOnce(s){ const a = prtAutoSize(s); Object.assign(s, a.set); GT.print.cmpMsg = a.msg; return Object.keys(a.set).length > 0; }
let prtAutoCache = { key:'', set:null, msg:'' };
function prtAutoSize(s){
  const keys = PRT_FLAT.includes(s.shape) ? ['W','H','Dp'] : ['D'], k = {}; Object.keys(s).forEach(n=>{ if(!keys.includes(n) && n!=='vAuto' && n!=='explode' && n!=='split' && n!=='mount1' && n!=='plate' && n!=='pw' && n!=='pd' && n!=='ph' && n!=='margin') k[n] = s[n]; });
  const key = JSON.stringify(k) + keys.map(n=> n==='D' ? '' : (s[n]/s[keys[0]]).toFixed(3)).join(',') + prtDrvSig(s);
  if(prtAutoCache.key===key) return prtAutoCache;
  if(s.vent!=='wall' && s.vent!=='line' && (s.shape==='hour' || (prtMany(s) && !PRT_FLAT.includes(s.shape)))){ prtAutoCache = Object.assign({ key }, prtAutoMany(s)); return prtAutoCache; }
  const fill = prtFillK(s), Vt = 15*s.Vas*Math.pow(s.Qts, 2.87)/fill*((PRT_SZ[s.size] || {}).v || 1), base = {}; keys.forEach(n=> base[n] = s[n]);
  const lim = { D:[80, 700], W:[80, 700], H:[80, 900], Dp:[60, 800] };
  const trial = f=>{ const t = Object.assign({}, s, { _dry:true }); keys.forEach(n=> t[n] = Math.round(base[n]*f)); if(keys.some(n=> t[n] < lim[n][0] || t[n] > lim[n][1])) return { ok:false, t };
    let G; try{ G = prtGeometry(t); }catch(e){ return { ok:false, t }; } if(!G || G.err || !G.vent) return { ok:false, t };
    return { ok:!G.vent.short && !G.vent.tooShort && G.cavity/1e6 >= Vt, t, G }; };
  let hi = 1, r = trial(hi); for(let i=0;i<12 && !r.ok;i++){ hi *= 1.2; r = trial(hi); }
  let out;
  if(!r.ok) out = { set:{}, msg:`No size up to the slider limits holds the ${gFix(Vt*fill, 1)} L this driver wants vented and fits the ${s.vent==='line' ? 'line' : 'port'}.` };
  else { let lo = 0.05; for(let i=0;i<30;i++){ const mid = (lo + hi)/2; if(trial(mid).ok) hi = mid; else lo = mid; }
    const b = trial(hi), set = {}; keys.forEach(n=> set[n] = b.t[n]);
    out = { set, msg:`${keys.map(n=> set[n]).join(' × ')} mm, the smallest that holds ${gFix(b.G.cavity/1e6, 1)} L (QB3 wants ${gFix(Vt*fill, 1)} L for this driver) and fits the whole ${s.vent==='line' ? 'line' : 'port'}.` }; }
  prtAutoCache = Object.assign({ key }, out); return prtAutoCache;
}
// stuffing (light blue) and the air volume (coloured by how well it suits the driver) inside an enclosure; build space -> view: (-x, y, -z) + off
function prtAirDraw(g, d, s, off){ const cv = d.G.cav; if(!cv || d.G.fam!=='enc') return;
  const toB = (x, y, z)=> [off[0] - x, y - off[1], off[2] - z];
  const lvl = d.G.vent ? volVented(d.cavL, s).lvl : volSealed(d.A.Qtc).lvl, amount = 0;   // v0.389 the print is lined, not stuffed: prtLiningDraw
  if(cv.own){ gVolume(g, ownPrintAir(cv.own), lvl); return; }
  if(cv.kind==='rev'){ const P = cv.prof.filter(q=> q[0] >= 0); if(P.length < 2) return; const z0 = P[0][1], z1 = P[P.length-1][1], rm = Math.max(...P.map(q=> q[0]));
    const rAt = z=>{ if(z < z0 || z > z1) return -1; for(let i=1;i<P.length;i++) if(P[i][1] >= z){ const f = (z - P[i-1][1])/Math.max(1e-9, P[i][1] - P[i-1][1]); return P[i-1][0] + (P[i][0] - P[i-1][0])*f; } return -1; };
    gStuff(g, [off[0] - rm, off[1] - rm, off[2] - z1], [off[0] + rm, off[1] + rm, off[2] - z0], amount, (x, y, z)=>{ const q = toB(x, y, z), r = rAt(q[2]); return r > 0 && Math.hypot(q[0], q[1]) < r - 2; });
    const pts = [new THREE.Vector2(0.01, z0)].concat(P.map(q=> new THREE.Vector2(Math.max(0.01, q[0]), q[1])));
    const m = gVolume(g, new THREE.LatheGeometry(pts, 48), lvl); if(m){ m.rotation.x = -Math.PI/2; m.position.set(off[0], off[1], off[2]); } }
  else if(secOdd(cv.secs)) gVolume(g, secGeo(cv.secs, off, 0), lvl);
  else { const S = cv.secs, z0 = S[0].z, z1 = S[S.length-1].z, wm = Math.max(...S.map(q=> q.w)), hm = Math.max(...S.map(q=> q.h));
    const at = z=>{ for(let i=1;i<S.length;i++) if(S[i].z >= z){ const f = (z - S[i-1].z)/Math.max(1e-9, S[i].z - S[i-1].z); return { w:S[i-1].w + (S[i].w - S[i-1].w)*f, h:S[i-1].h + (S[i].h - S[i-1].h)*f }; } return null; };
    gStuff(g, [off[0] - wm/2, off[1] - hm/2, off[2] - z1], [off[0] + wm/2, off[1] + hm/2, off[2] - z0], amount, (x, y, z)=>{ const q = toB(x, y, z), c = at(q[2]); return !!c && Math.abs(q[0]) < c.w/2 - 2 && Math.abs(q[1]) < c.h/2 - 2; });
    const mid = at((z0 + z1)/2) || { w:wm, h:hm }, geo = new THREE.BoxGeometry(mid.w, mid.h, z1 - z0); geo.translate(off[0], off[1], off[2] - (z0 + z1)/2); gVolume(g, geo, lvl); } }
// the driver mount area: the frame's footprint on the front plate (and the plate's thickness), kept out of the cuts
function prtKeep(s, x, y, tf){ const R = Math.max((s.frameD > 0 ? s.frameD : prtCutD(s)/0.9)/2, prtCutD(s)/2 + 8) + 2; return { lo:[x - R, y - R, -1], hi:[x + R, y + R, tf + 2], d:2*R }; }
// ---- geometry for each shape (mm, front at z = 0, back towards +z) ----
// v3.51 Nautilus path: a logarithmic spiral r = A·e^(−bθ) whose radius falls in step with the tube's, so each turn nests inside the last
function prtNautFits(T, L, rho, t, gap){ const Th = 2*PI_*T, q = Math.min(0.95, Math.max(0.02, rho(L)/rho(0))), b = -Math.log(q)/Th, sq = Math.sqrt(1 + b*b), A = L*b/(sq*(1 - Math.exp(-b*Th)));
  const r = th=> A*Math.exp(-b*th), xOf = th=> A*sq/b*(1 - Math.exp(-b*th));
  for(let th = 0; th + 2*PI_ <= Th + 1e-9; th += 0.04){ if(r(th) - r(th + 2*PI_) < rho(xOf(th)) + rho(xOf(th + 2*PI_)) + 2*t + gap) return null; }
  return { r, xOf, Th, A, b }; }
// v3.58 tight Nautilus shell: the tube's outer radius is k·r(θ) − gap/2 on the spiral r = A·e^(−bθ), with k = tanh(πb)/√(1 + b²),
// so neighbouring turns (θ and θ + 2π) sit exactly gap apart everywhere. The tube taper fixes q = r(end)/r(0); the length fixes b; the turns follow.
function prtNautTight(L, rho, t, gap, bFix){ const c = t + gap/2, a0 = rho(0) + c, q = (rho(L) + c)/a0;
  if(!(q < 0.97)) return { err:'The tube barely narrows, so it cannot curl into a tight shell: make the tip area smaller, or choose Set turns.' };
  const Lof = b=> a0*(1 - q)*(1 + b*b)/(b*Math.tanh(PI_*b));
  if(bFix > 0){ const b = bFix, sq = Math.sqrt(1 + b*b), k = Math.tanh(PI_*b)/sq, A = a0/k, Th = -Math.log(q)/b;   // v3.59 the shell size has already fixed the spiral
    return { r:th=> A*Math.exp(-b*th), xOf:th=> Math.min(L, A*sq/b*(1 - Math.exp(-b*th))), Th, A, b, k, q, tight:true }; }
  let bm = 0.02; for(let b = 0.02; b < 3; b += 0.005) if(Lof(b) < Lof(bm)) bm = b;
  const Lmin = Lof(bm); if(L < Lmin) return { err:`This ${L} mm line is too short to curl into a tight shell with this taper: it needs at least ${Math.ceil(Lmin/10)*10} mm.`, minL:Math.ceil(Lmin/10)*10 };
  let lo = 1e-5, hi = bm; for(let i = 0; i < 90; i++){ const m = (lo + hi)/2; if(Lof(m) > L) lo = m; else hi = m; }
  const b = (lo + hi)/2, sq = Math.sqrt(1 + b*b), k = Math.tanh(PI_*b)/sq, A = a0/k, Th = -Math.log(q)/b;
  return { r:th=> A*Math.exp(-b*th), xOf:th=> Math.min(L, A*sq/b*(1 - Math.exp(-b*th))), Th, A, b, k, q, tight:true }; }
// a simple ear-clipping triangulator for one closed outline [[x, y], ...]; triangles follow the outline's own order
function prtEar(pts){ const n = pts.length, idx = [...Array(n).keys()], out = []; let A2 = 0; for(let i = 0; i < n; i++){ const a = pts[i], b = pts[(i + 1) % n]; A2 += a[0]*b[1] - b[0]*a[1]; }
  const sg = A2 > 0 ? 1 : -1, cr = (a, b, c)=> ((b[0] - a[0])*(c[1] - a[1]) - (b[1] - a[1])*(c[0] - a[0]))*sg, inT = (p, a, b, c)=> cr(a, b, p) > 1e-9 && cr(b, c, p) > 1e-9 && cr(c, a, p) > 1e-9;
  let guard = 0; while(idx.length > 3 && guard++ < 20000){ let cut = false;
    for(let k = 0; k < idx.length; k++){ const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length], a = pts[i0], b = pts[i1], c = pts[i2];
      if(cr(a, b, c) <= 1e-9) continue; if(idx.some(j=> j!==i0 && j!==i1 && j!==i2 && inT(pts[j], a, b, c))) continue; out.push([i0, i1, i2]); idx.splice(k, 1); cut = true; break; }
    if(!cut){ out.push([idx[idx.length - 1], idx[0], idx[1]]); idx.splice(0, 1); } }
  out.push([idx[0], idx[1], idx[2]]); return out; }
// v3.58 fillet web between neighbouring turns of a tight shell. In the plane across the line, the outer turn (radius R1) and the turn inside it
// (R2, D away) are two circles; a circle of radius f rolls into the valley between them on each face of the shell, and the web fills the valley
// under it and spans the gap. The fillet eases down to just over half the gap at both ends, so the web fades out instead of ending square. map(q, N, n, w) places a point n towards the centre and w across the shell; e sinks the web slightly into both walls.
function prtNautWeb(P, rhoO, f, map, e, fMin){ fMin = Math.min(f, fMin || f); const Th0 = 0.03, Th1 = P.Th - 2*PI_ - 0.03; if(!(Th1 > Th0 + 0.15)) return null;
  const NA = 12, NC2 = 5, NC1 = 10, ns = Math.max(24, Math.ceil((Th1 - Th0)*48)), Q = th=>{ const r = P.r(th); return [r*Math.cos(th), r*Math.sin(th)]; }, rings = [], polys = [], m = PC.Mk();
  for(let i = 0; i <= ns; i++){ const th = Th0 + (Th1 - Th0)*i/ns, q = Q(th), qa = Q(th - 1e-3), qb = Q(th + 1e-3), tl = Math.hypot(qb[0] - qa[0], qb[1] - qa[1]), T = [(qb[0] - qa[0])/tl, (qb[1] - qa[1])/tl];
    let N = [-T[1], T[0]]; if(N[0]*q[0] + N[1]*q[1] > 0) N = [T[1], -T[0]];
    const q2 = Q(th + 2*PI_), D = (q2[0] - q[0])*N[0] + (q2[1] - q[1])*N[1], R1 = rhoO(P.xOf(th)), R2 = rhoO(P.xOf(th + 2*PI_)), sm = v=>{ const z = Math.min(1, Math.max(0, v)); return z*z*(3 - 2*z); }, fr = fMin + (f - fMin)*sm((th - Th0)/0.5)*sm((Th1 - th)/0.9), a = R1 + fr, b = R2 + fr;
    const p = (a*a - b*b + D*D)/(2*D), h = Math.sqrt(Math.max(0, a*a - p*p)), T1 = [p*R1/a, h*R1/a], T2 = [D + (p - D)*R2/b, h*R2/b];
    const f1 = Math.atan2(T1[1] - h, T1[0] - p), f2 = Math.atan2(T2[1] - h, T2[0] - p), g2 = Math.atan2(T2[1], T2[0] - D), g1 = Math.atan2(T1[1], T1[0]), arc = [], c2 = [];
    for(let j = 0; j <= NA; j++){ const u = f1 + (f2 - f1)*j/NA; arc.push([p + fr*Math.cos(u), Math.max(0.4, h + fr*Math.sin(u))]); }
    for(let j = 1; j <= NC2; j++){ const u = g2 + (PI_ - g2)*j/NC2; c2.push([D + (R2 - e)*Math.cos(u), (R2 - e)*Math.sin(u)]); }
    const poly = arc.concat(c2, c2.slice(0, NC2 - 1).reverse().map(([n, w])=> [n, -w]), arc.slice().reverse().map(([n, w])=> [n, -w]));
    for(let j = 1; j < NC1; j++){ const u = -g1 + 2*g1*j/NC1; poly.push([(R1 - e)*Math.cos(u), (R1 - e)*Math.sin(u)]); }
    polys.push(poly); rings.push(poly.map(([n, w])=>{ const v = map(q, N, n, w); return PC.V(m, v[0], v[1], v[2]); })); }
  const K = rings[0].length;
  for(let i = 0; i < ns; i++){ const A = rings[i], B = rings[i + 1]; for(let j = 0; j < K; j++){ const j2 = (j + 1) % K; m.t.push(A[j], A[j2], B[j2], A[j], B[j2], B[j]); } }
  prtEar(polys[ns]).forEach(([a, b, c])=> m.t.push(rings[ns][a], rings[ns][b], rings[ns][c]));
  prtEar(polys[0]).forEach(([a, b, c])=> m.t.push(rings[0][a], rings[0][c], rings[0][b]));
  return PC.orient(m); }
// v3.58 split a shell with a fillet web: the tube and the web are cut on the same plan and each web piece goes with the tube piece it overlaps most
function prtSplitWeb(G, pl){ const tubes = PC.split(G.tube, pl), webs = PC.split(G.web, pl), merge = (a, b)=>{ const o = a.p.length/3; return { p:a.p.concat(b.p), t:a.t.concat(b.t.map(i=> i + o)) }; };
  const ov = (a, b)=>{ let v = 1; for(let k = 0; k < 3; k++) v *= Math.max(0, Math.min(a.hi[k], b.hi[k]) - Math.max(a.lo[k], b.lo[k])); return v; }, tb = tubes.map(q=> PC.bbox(q)), out = tubes.slice();
  webs.forEach(w=>{ const wb = PC.bbox(w); let bi = -1, bv = -1; tb.forEach((b, i)=>{ const v = ov(b, wb); if(v > bv){ bv = v; bi = i; } }); if(bi >= 0) out[bi] = merge(out[bi], w); else out.push(w); });
  return out; }
function prtShellSized(s){ return s.shape==='spiral' && s.coil!=='even' && s.nFit!=='set' && s.nSize==='shell'; }
function prtNautPath(s, L, rho, t, gap, bFix){
  if(s.nFit!=='set'){ const P = prtNautTight(L, rho, t, gap, bFix); if(P.err) return { err:P.err, minL:P.minL };
    const n = Math.max(240, Math.ceil(L/3)), pts = []; for(let i = 0; i <= n; i++){ const th = P.Th*i/n; pts.push([P.r(th), th, i===n ? L : Math.min(L, P.xOf(th))]); } return { pts, P }; }
  const T = Math.max(0.5, +s.turns || 1.5), P = prtNautFits(T, L, rho, t, gap);
  if(!P){ let fit = null; for(let u = Math.round((T - 0.05)*20)/20; u >= 0.5 - 1e-9; u = Math.round((u - 0.05)*20)/20){ if(prtNautFits(u, L, rho, t, gap)){ fit = u; break; } }
    return { err:`The turns of the shell overlap: ${T} turns of this ${L} mm line do not fit inside each other.` + (fit ? ` Up to ${fit} turns fit.` : ' Use a longer line or a smaller start area.'), fit }; }
  const n = Math.max(240, Math.ceil(L/3)), pts = []; for(let i = 0; i <= n; i++){ const th = P.Th*i/n; pts.push([P.r(th), th, i===n ? L : Math.min(L, P.xOf(th))]); }
  return { pts }; }
// v0.447 the air one flare carries, past the end of the straight part, in bore radii: solved with boundary elements for flares of 0 to 1.5 bore radii. The old sum (the flare as a stack of discs plus the end correction of its mouth) came out up to 15 % short, so flared ports tuned 2 to 5 % low
const PRT_END = { q:[0, 0.25, 0.5, 1, 1.5], wall:[0.822, 1.007, 1.147, 1.386, 1.592], free:[0.613, 0.82, 0.98, 1.245, 1.47] };
function prtEndAir(q, wall){ const T = PRT_END, y = wall ? T.wall : T.free; let i = 1; while(i < 4 && q > T.q[i]) i++; return y[i - 1] + (y[i] - y[i - 1])*(q - T.q[i - 1])/(T.q[i] - T.q[i - 1]); }
// v0.472 the screws that hold the driver to a printed horn. A compression driver has a standard flange: 2 screws on 76 mm for a 1 inch exit, 3 on 57 mm, 4 on 102 mm for the larger ones. A tweeter or a cone brings its own circle
function hornScrews(s){ const D = hornDrv(), X = GT.xo && GT.xo.s, two = D.role==='t' && !s.hName && X && (typeof flowWays==='function' ? flowWays() : 1) > 1; let n = s.hNH==null ? -1 : +s.hNH, est = [];
  if(n < 0){ n = !(D.od > 0) ? 0 : D.cd ? (D.mv > 27 ? 4 : 2) : two ? +X.tNH || 0 : D.role==='w' ? +s.nH || 0 : 4; if(n && (D.cd || !two)) est.push('number of screws'); } if(!(n > 0)) return null;
  let bcd = +s.hBcd || 0, d = +s.hHD || 0; if(!(bcd > 0)){ if(D.cd){ bcd = n===2 ? 76 : n===3 ? 57 : 102; est.push('screw circle'); } else if(two && X.tBcd > 0) bcd = +X.tBcd; else if(D.role==='w' && s.bcd > 0) bcd = +s.bcd; else { bcd = Math.round((D.od > 0 ? D.od : s.thr + 40)*0.92); est.push('screw circle'); } }
  if(!(d > 0)) d = D.cd ? 6.5 : two && X.tHD > 0 ? +X.tHD : +s.hD || 4; return { n, bcd, d, est }; }
// how deep each hole can go: right through the flange where the horn is out of the way, or from the back as far as the horn lets it
function hornScrewFit(S, r0, ro, tb, zAt){ if(!S) return null; const a = S.bcd/2 - S.d/2, b = S.bcd/2 + S.d/2; S.rOut = b + 5; S.through = a > ro + 0.5; S.depth = S.through ? tb : Math.min(tb - 1.5, zAt(a) - 2);
  if(a < r0 + 2){ S.why = 'the circle is inside the throat'; S.depth = 0; } else if(S.depth < 4){ S.why = 'the horn opens too fast there to leave wood or plastic for a screw'.replace('wood or ', ''); S.depth = 0; } return S; }
// the horn turned about its axis, with the screw holes in the flange. P starts with the back face [r0,0] to [rtf,0], the edge, then the top of the flange
function hornDrilled(P, N, S, tb){ const { Mk, V, T, faceHoles, orient } = PC, m = Mk(), n = P.length, NH = 24, pts = P.map(([r])=> { const o = []; for(let j=0;j<N;j++){ const f = 2*Math.PI*j/N; o.push([r*Math.cos(f), r*Math.sin(f)]); } return o; }), R = P.map(([, z], i)=> pts[i].map(q=> V(m, q[0], q[1], z)));
  const bore = Array.from({ length:S.n }, (_, k)=>{ const f = 2*Math.PI*(k + (S.n===4 ? 0.5 : 0))/S.n + (S.n===3 ? Math.PI/2 : 0), c = [S.bcd/2*Math.cos(f), S.bcd/2*Math.sin(f)], p2 = []; for(let j=0;j<NH;j++){ const g = 2*Math.PI*j/NH; p2.push([c[0] + S.d/2*Math.cos(g), c[1] + S.d/2*Math.sin(g)]); } const lo = { ids:p2.map(q=> V(m, q[0], q[1], 0)), pts2:p2 }, hi = { ids:p2.map(q=> V(m, q[0], q[1], S.depth)), pts2:p2 };
    for(let j=0;j<NH;j++){ const j2 = (j + 1)%NH, ex = (x, y)=> [c[0] - x, c[1] - y, 0]; T(m, lo.ids[j], lo.ids[j2], hi.ids[j2], ex); T(m, lo.ids[j], hi.ids[j2], hi.ids[j], ex); } if(!S.through) faceHoles(m, hi.ids, p2, [], [0, 0, -1]); return { lo, hi }; });
  for(let i=0;i<n;i++){ const i2 = (i + 1)%n; if(i===0){ faceHoles(m, R[1], pts[1], [{ ids:R[0], pts2:pts[0] }].concat(bore.map(b=> b.lo)), [0, 0, -1]); continue; } if(i===2 && S.through){ faceHoles(m, R[2], pts[2], [{ ids:R[3], pts2:pts[3] }].concat(bore.map(b=> b.hi)), [0, 0, 1]); continue; }
    for(let j=0;j<N;j++){ const j2 = (j + 1)%N; T(m, R[i][j], R[i][j2], R[i2][j2]); T(m, R[i][j], R[i2][j2], R[i2][j]); } }
  return orient(m); }
function prtGeometry(s){
  const fam = prtFam(s), N = PRT_DET[s.det] || 96, K = Math.max(12, N/2), rh = prtCutD(s)/2, t = s.wall, tf = Math.max(s.wall, s.tf);
  const g = { fam, N };
  if(fam==='enc' && !PRT_FLAT.includes(s.shape)){
    const tube = s.vent==='round' || s.vent==='slot', PS = tube ? prtPortSpec(s) : null, R = s.D/2, MS = prtMany(s) ? prtStackR(s, rh) : null; if(prtSeq(s).length > 1 && !MS) g.dropped = true;
    const flat = MS ? MS.flat : tube ? Math.max(rh + 12, Math.hypot(PS.hx + PS.tw, rh + 6 + 2*(PS.hy + PS.tw)) + 4) : rh + 12; let outer;
    const need = Math.ceil(2*flat/(s.shape==='capsule' && !tube && !MS ? 0.7 : 0.85)); if(flat > 0.85*R) return { err:MS ? `The ${s.D} mm shape is too small for its ${MS.it.length} drivers${MS.port ? ' and port' : ''} on one flat front: make it at least ${need} mm.` : `The ${s.D} mm shape is too small for a Ø${prtCutD(s)} mm cut-out: make it at least ${need} mm.`, growD:need };
    const b0 = Math.asin(flat/R), zm = R*Math.cos(b0);
    if(s.shape==='sphere') outer = prtCurve(b=> [R*Math.sin(b), zm - R*Math.cos(b)], b0, PI_, K);
    else if(s.shape==='egg'){ const kb = Math.max(1, s.Lk*2 - 1); outer = prtCurve(b=> [R*Math.sin(b), b < PI_/2 ? zm - R*Math.cos(b) : zm - kb*R*Math.cos(b)], b0, PI_, K); }
    else if(s.shape==='teardrop'){ const Lb = Math.max(0.4*R, s.Lk*s.D - zm); outer = prtCurve(b=> [R*Math.sin(b), zm - R*Math.cos(b)], b0, PI_/2, Math.ceil(K/2)).concat(prtCurve(u=> [R*Math.pow(Math.cos(PI_*u/2), 0.85), zm + Lb*u], 0.02, 1, Math.ceil(K/2))); }
    else { // capsule
      const Re = (tube || MS) && R - 0.3*R < flat ? Math.max(0.12*R, R - flat) : 0.3*R, Lc = Math.max(0, s.Lk*s.D - Re - R);   // a front port makes the front edge rounding smaller so the flat front can hold it
      if(R - Re < flat) return { growD:Math.max(Math.ceil(2*flat/(tube || MS ? 0.88 : 0.7)), s.D + 1), err:MS ? 'The capsule\'s flat front is too small for these drivers: make it wider.' : tube ? 'The capsule\'s flat front is too small for the driver and the port side by side: make it wider or the port smaller.' : 'The capsule is too narrow for the driver: make it wider.' };
      outer = prtCurve(a=> [R - Re + Re*Math.sin(a), Re - Re*Math.cos(a)], 0, PI_/2, Math.ceil(K/4)).concat([[R, Re + Lc]], prtCurve(a=> [R*Math.cos(a), Re + Lc + R*Math.sin(a)], 0.02, PI_/2, Math.ceil(K/2))); }
    // front edge: flat ring radius, rounding spread = arc length from the ring edge to the widest point
    let iMax = 0; outer.forEach((q, i)=>{ if(q[0] > outer[iMax][0]) iMax = i; }); let sp = 0; for(let i=1;i<=iMax;i++) sp += Math.hypot(outer[i][0]-outer[i-1][0], outer[i][1]-outer[i-1][1]);
    const facts = { edges:[{ d:outer[0][0]/1000, sp:Math.max(0.002, sp)/1000 }], front:2*outer[iMax][0], depth:outer[outer.length-1][1], keep:prtKeep(s, 0, 0, tf) };
    if(MS){ const v = prtCurvedMany(s, outer, MS, rh, N, tf, t); if(v.err) return v; facts.edges = secEdges(PC.circ(outer[0][0], 72, 0, 0), MS.hy, Math.max(0.002, sp)/1000); facts.keep = prtKeep(s, 0, MS.hy, tf); return Object.assign(g, v, facts, { extra:MS.extra, hy:MS.hy }, s._dry ? {} : { cav:{ kind:'box', secs:v.secs }, outS:v.out }); }
    // the air space (for the stuffing and air-volume display): the outer curve offset by the wall
    const cavOf = T=>{ const q = outer.concat(outer[outer.length-1][0] > 1e-6 ? [[0, outer[outer.length-1][1]]] : []); return { kind:'rev', prof:PC.clipCurve(PC.offsetCurve(q, T), tf) }; };
    if(tube){ const v = prtTubeRev(s, outer, rh, N, tf, t, outer[0][0]); if(v.err) return v; return Object.assign(g, v, facts, s._dry ? {} : { cav:cavOf(t), outR:outer }); }
    if(s.vent==='wall' || s.vent==='line'){ const v = prtVentRev(s, outer, rh, N); if(v.err) return v; return Object.assign(g, v, facts, s._dry ? {} : { cav:cavOf(2*s.wall + s.vG), outR:outer }); }
    const r = PC.encRevolve(outer, t, tf, rh, N); if(r.err) return r;
    return Object.assign(g, r, facts, { cav:cavOf(t), outR:outer });
  }
  if(s.shape==='own' || (s.shape==='sq' && s.place && s.vent!=='wall' && s.vent!=='line')) return ownPrint(s, g, rh, t, tf, N);
  if(PRT_FLAT.includes(s.shape)){
    const W = s.W, H = s.H, D = s.Dp, tk = s.shape==='taper' ? s.tk : 1, Re = s.shape==='sq' ? 1 : Math.max(2, Math.min(s.Rr, (s.shape==='hour' ? HOUR_K(s) : 1)*W*tk/2 - 5 - s.wall, H*tk/2 - 5 - s.wall, D/2 - 5)), KC = Math.max(4, Math.round(N/16));
    // sections at absolute depth z: the outer taper W·sc(z) less 2·inset, with round-overs of radius re at both ends of [z0, z1]
    const sc = z=> 1 - (1 - tk)*z/D;
    const hour = s.shape==='hour', secs = (inset, z0, z1, re)=>{ const o = [], n = 6, add = (z, del)=> o.push(Object.assign({ z, w:W*sc(z) - 2*inset - 2*del, h:H*sc(z) - 2*inset - 2*del, r:Math.max(0.5, re - del), flat:del < 1e-9 }, hour ? { wz:{ W, H, k:HOUR_K(s), i:inset + del } } : null));
      for(let i=0;i<=n;i++){ const u = re*i/n; add(z0 + u, re - Math.sqrt(Math.max(0, re*re - (re - u)*(re - u)))); }
      if(tk!==1) for(let i=1;i<6;i++) add(z0 + re + (z1 - z0 - 2*re)*i/6, 0);
      for(let i=0;i<=n;i++){ const u = re*i/n; add(z1 - re + u, re - Math.sqrt(Math.max(0, re*re - u*u))); }
      return o; };
    const dIn = D - t - tf; if(dIn < 20) return { err:'The box is too shallow for these wall and front-plate thicknesses.' };
    const outer = secs(0, 0, D, Re), inner = secs(t, tf, D - t, Math.max(1, Math.min(Re - t, dIn/2 - 1)));
    if(outer.concat(inner).some(q=> !(q.w > 2*q.r + 1 && q.h > 2*q.r + 1))) return { err:'The back of the box is too small for these sizes: raise Back / front size or make the box bigger.' };
    const fw = W - 2*Re, fh = H - 2*Re, ST = hour ? prtStackH(s, rh, outer[0]) : prtStack(s, rh, fh, fw), hy = ST.hy; if(hour && (s.vent==='wall' || s.vent==='line')) return { err:'A port or line inside the wall does not follow the curved sides of the hourglass: use a round or slot port.', noWall:true }; if(ST.err) return { err:ST.err, growH:ST.need }; g.dropped = !!ST.dropped;   // v0.388 the other drivers stack on the front
    if(2*rh + 10 > fw || Math.abs(hy) + rh + 5 > fh/2) return { err:'The driver cut-out does not fit the flat front face: make the box bigger, the edge radius smaller or move the driver back towards the centre.' };
    if(inner[0].w < 2*rh + 4 || Math.abs(hy) + rh + 2 > inner[0].h/2) return { err:'The driver cut-out is wider than the inside of the box.' };
    const per = hour ? secEdges(secPts(outer[0], 8), hy, Math.max(0.002, PI_*Re/2)/1000) : PC.edgeRing(fw, fh, 0, hy, Math.max(0.002, PI_*Re/2)/1000, 0);
    const facts = { edges:per, front:Math.min(W, H), depth:D, keep:prtKeep(s, 0, hy, tf) };
    if(s.vent==='round' || s.vent==='slot'){ const v = prtTubeBox(s, { W, H, D, tk, Re, KC, N, rh, hy, t, tf, outer, inner, extra:ST.extra }); if(v.err) return v; return Object.assign(g, v, facts, { cav:{ kind:'box', secs:inner }, extra:ST.extra, hy, outS:outer }); }
    if(s.vent==='wall' || s.vent==='line'){ const v = prtVentBox(s, { W, H, D, tk, Re, KC, N, rh, hy, t, tf }); if(v.err) return v; const T0 = 2*s.wall + s.vG; return Object.assign(g, v, facts, s._dry ? {} : { cav:{ kind:'box', secs:secs(T0, tf, D - t, Math.max(1, Math.min(Re - T0, dIn/2 - 1))) }, hy, outS:outer }); }
    const r = PC.loftSolid(outer, inner, [{ x:0, y:hy, r:rh }].concat(ST.extra), KC, N);
    return Object.assign(g, r, facts, { cav:{ kind:'box', secs:inner }, extra:ST.extra, hy, outS:outer });
  }
  if(fam==='line'){
    const shF = prtShellSized(s) ? prtShellFit(s.Lline, s.shD, s.shH, t, Math.max(0.6, s.gap||3), rh + 6) : null; if(shF && shF.err) return { err:shF.err, shHole:shF.hole, shGrow:shF.grow };
    if(shF && shF.r0 < rh + 6) return { err:`In a Ø${s.shD} mm shell this line starts at Ø${Math.round(2*shF.r0)} mm, too narrow for the driver (it needs Ø${Math.ceil(2*(rh + 6))} mm). Make the shell bigger or the centre hole smaller.`, shGrow:true };
    const naut = s.coil!=='even', Sd = s.Sd*100, S0 = shF ? PI_*shF.r0*shF.r0 : Math.max(s.S0r*Sd, PI_*Math.pow(rh + 6, 2)), S1 = shF ? PI_*shF.r1*shF.r1 : S0*(naut ? (s.nTip || 0.08) : s.taper), L = s.Lline, cl01 = v=> Math.min(1, Math.max(0, v)), r0n = Math.sqrt(S0/PI_), r1n = Math.sqrt(S1/PI_);
    // Nautilus: the radius falls linearly along the line (a cone), which keeps the tube in step with the logarithmic spiral; even coil: the area changes linearly
    const rho = naut ? (x=> r0n + (r1n - r0n)*cl01(x/L)) : (x=> Math.sqrt((S0 + (S1 - S0)*cl01(x/L))/PI_));
    const gap = Math.max(0.6, s.gap||3), core = rho(L) + t + Math.max(4, 0.35*rho(L));
    const walk = R0=>{ const pts = []; let R = R0, th = 0, x = 0; pts.push([R, th, x]);
      while(x < L){ const pitch = 2*(Math.max(rho(x), rho(x + 2*PI_*R)) + t) + gap, dth = Math.min(0.08, 6/Math.max(R, 1)), dR = -pitch/(2*PI_);
        const ds = Math.hypot(R, dR)*dth; th += dth; R += dR*dth; x += ds; if(R < core) return null; pts.push([R, th, Math.min(L, x)]); }
      // exact clearance: any two points of the path further apart along the line than the tube is wide must be at least both outer radii + gap apart
      const q = pts.filter((_, i)=> i % 2 === 0), xy = q.map(([R, th])=> [R*Math.cos(th), R*Math.sin(th)]);
      for(let i=0;i<q.length;i++) for(let j=i+1;j<q.length;j++){ const need = rho(q[i][2]) + rho(q[j][2]) + 2*t + gap - 0.5; if(q[j][2] - q[i][2] < 1.6*need) continue;
        if(Math.hypot(xy[i][0]-xy[j][0], xy[i][1]-xy[j][1]) < need) return null; }
      return pts; };
    let best = null, nautP = null;
    if(naut){ const r = prtNautPath(s, L, rho, t, gap, shF ? shF.b : 0); if(r.err) return { err:r.err, nautFit:r.fit, nautMinL:r.minL }; best = r.pts; nautP = r.P || null; }
    else { let lo = core, hi = Math.max(core*2, L);
      for(let i=0;i<40;i++){ const mid = (lo + hi)/2, w = walk(mid); if(w){ best = w; hi = mid; } else lo = mid; }
      if(!best) best = walk(hi); if(!best) return { err:'The line cannot be coiled with these sizes.' }; }
    // path in the y-z plane; rotate so the line starts heading along +z (into the shape, away from the driver)
    // v3.51 Curl: down puts the driver on top with the shell curling back and down beneath it (the Nautilus way)
    const cd = s.curl==='up' ? 1 : -1, P2 = best.map(([R, th])=> [R*Math.cos(th), cd*R*Math.sin(th)]), a0 = Math.atan2(P2[1][1]-P2[0][1], P2[1][0]-P2[0][0]), ca = Math.cos(-a0), sa = Math.sin(-a0);
    const pos = P2.map(([u, v])=> [u*ca - v*sa, u*sa + v*ca]), xs = best.map(q=> q[2]);
    const frame = i=>{ const a = pos[Math.max(0, i-1)], b = pos[Math.min(pos.length-1, i+1)], du = b[0]-a[0], dv = b[1]-a[1], l = Math.hypot(du, dv) || 1, Tz = du/l, Ty = dv/l;
      return { P:[0, pos[i][1] - pos[0][1], pos[i][0] - pos[0][0]], T:[0, Ty, Tz], B:[1, 0, 0], N:[0, Tz, -Ty] }; };
    // resample by length every ~6 mm for an even mesh
    const at = x=>{ let i = xs.findIndex(v=> v >= x); if(i < 0) i = xs.length - 1; if(i <= 0) i = 1; const f = (x - xs[i-1])/Math.max(1e-9, xs[i] - xs[i-1]), A = frame(i-1), B = frame(i), mix = (p, q)=> p.map((v, k)=> v + (q[k] - v)*f);
      const Tv = mix(A.T, B.T), tl = Math.hypot(...Tv) || 1, T_ = Tv.map(v=> v/tl); return { P:mix(A.P, B.P), T:T_, B:[1, 0, 0], N:[0, T_[2], -T_[1]] }; };
    // v3.51 end port: the line narrows (or widens) into a port of its own diameter, which bends 90° out of the spiral at its centre, or carries straight on
    const port = s.mouth==='port', rP = Math.max(4, (s.eD || 40)/2), FE = at(L), rL = rho(L), Rb = Math.max(rP, rL) + t + 2, arc = s.eExit==='ahead' ? 0 : Rb*PI_/2, eL = Math.max(0, s.eL || 0), ext = port ? arc + eL + Math.max(rP, rL) + t : 0, Lt = L + ext;
    const rT = Math.min(20, ext/3), Bx = [1, 0, 0];
    const extF = u=>{ const T0 = FE.T, N0 = FE.N; if(arc > 0 && u < arc){ const f = u/Rb, c = Math.cos(f), sn = Math.sin(f);
        return { P:FE.P.map((v, k)=> v + Rb*(sn*T0[k] + (1 - c)*Bx[k])), T:T0.map((v, k)=> c*v + sn*Bx[k]), B:T0.map((v, k)=> -sn*v + c*Bx[k]), N:N0 }; }
      const w = u - arc, P0 = arc > 0 ? FE.P.map((v, k)=> v + Rb*(T0[k] + Bx[k])) : FE.P, d = arc > 0 ? Bx : T0;
      return { P:P0.map((v, k)=> v + w*d[k]), T:d, B:arc > 0 ? T0.map(v=> -v) : FE.B, N:N0 }; };
    const atX = x=> x <= L ? at(x) : extF(x - L), rhoX = x=> x <= L ? rho(x) : (x - L < rT ? rL + (rP - rL)*(x - L)/rT : rP);
    if(port){ // the port must not run into the coil
      for(let u = rT; u <= ext; u += 4){ const F = extF(u), rr = rhoX(L + u); for(let i = 0; i < pos.length; i += 2){ const x = xs[i]; if(x > L - 3*(rL + t + rr)) break;
          const P = [0, pos[i][1] - pos[0][1], pos[i][0] - pos[0][0]]; if(Math.hypot(F.P[0]-P[0], F.P[1]-P[1], F.P[2]-P[2]) < rr + rho(x) + 2*t + gap*0.5) return { err:`The port runs into the coil ${Math.round(x/10)} cm along the line: let it leave out of the side, or make it shorter or narrower.`, portHit:true }; } } }
    const M = Math.max(16, Math.round(N/2)), n = Math.max(8, Math.ceil(Lt/6)), Fo = [], ro = [], Fi = [], ri = [], xEnd = port ? Lt : s.mouth==='open' ? L : L - t;
    for(let i=0;i<=n;i++){ const x = Lt*i/n; Fo.push(atX(x)); ro.push(rhoX(x) + t); }
    const ni = Math.max(8, Math.ceil((xEnd - tf)/6)); for(let i=0;i<=ni;i++){ const x = tf + (xEnd - tf)*i/ni; Fi.push(atX(x)); ri.push(rhoX(x)); }
    if(rh > rho(tf) - 1) return { err:'The driver cut-out is wider than the start of the line: raise the start area.' };
    const mesh = PC.tubeSweep(Fo, ro, Fi, ri, rh, port ? 'open' : s.mouth, M);
    // v3.58 fillet web between the turns of a tight shell (map: n towards the spiral's centre, w across the shell, into the same frame as the tube)
    let web = null, fe = 0; const fil = nautP && nautP.tight ? Math.max(0, +s.fil || 0) : 0;
    if(fil > 0){ fe = Math.max(fil, gap/2 + 1); const map = (q, Nv, nn, w)=>{ const X = q[0] + nn*Nv[0], Y = cd*(q[1] + nn*Nv[1]), u = X*ca - Y*sa, v = X*sa + Y*ca; return [w, v - pos[0][1], u - pos[0][0]]; };
      try{ web = prtNautWeb(nautP, x=> rho(x) + t, fe, map, Math.min(0.4, t/3), gap/2 + 0.6); }catch(e){ web = null; if(window.lsdLog) lsdLog('Nautilus fillet', e); } if(!web) fe = 0; }
    const meshAll = web ? { p:mesh.p.concat(web.p), t:mesh.t.concat(web.t.map(i=> i + mesh.p.length/3)) } : mesh;
    let cav = 0; for(let i=0;i<ni;i++){ const a = tf + (xEnd - tf)*i/ni, b = tf + (xEnd - tf)*(i+1)/ni; cav += PI_*(Math.pow(rhoX(a), 2) + Math.pow(rhoX(b), 2))/2*(b - a); }
    const turns = best[best.length-1][1]/(2*PI_);
    // tightest bend of the path against the tube's outer radius (a bend tighter than the tube folds its inner wall)
    let fold = false; for(let i=1;i+1<pos.length;i+=2){ const a = pos[i-1], b = pos[i], c = pos[i+1], ab = Math.hypot(b[0]-a[0], b[1]-a[1]), bc = Math.hypot(c[0]-b[0], c[1]-b[1]), ac = Math.hypot(c[0]-a[0], c[1]-a[1]);
      const cr = Math.abs((b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])); const Rc = cr > 1e-9 ? ab*bc*ac/(2*cr) : Infinity; if(Rc < rho(xs[i]) + t + 1){ fold = true; break; } }
    return Object.assign(g, { mesh:meshAll, tube:mesh, web, at:atX, sideExit:port && arc > 0, fil:fe, tight:!!(nautP && nautP.tight), nautP, shF, cavity:cav, rho:rhoX, L, Lt, naut, port, rP, xEnd, S0, S1, turns, fold, edges:[{ d:(rho(0) + t)/1000, sp:0.002 }], front:2*(rho(0)+t), depth:0, keep:prtKeep(s, 0, 0, tf) });
  }
  if(s.shape==='flat') return Object.assign(g, fpGeom(s));   // v0.469
  if(fam==='horn' && s.shape==='pwg') return pwgGeom(s, g);   // v3.73
  if(fam==='horn'){
    const r0 = s.thr/2; let prof, Lh, rm, fcT = null;
    if(s.shape==='os'){ const tn = Math.tan(s.ang*PI_/180); Lh = s.Lw; prof = z=> Math.sqrt(r0*r0 + z*z*tn*tn); rm = prof(Lh); }
    else if(s.shape==='tractrix'){ const a = PC.C0/(2*PI_*s.fc)*1000; rm = a; if(r0 >= 0.95*a) return { err:'The throat is too big for this cut-off: lower the cut-off frequency or use a smaller throat.' };
      const xr = r=> a*Math.log((a + Math.sqrt(a*a - r*r))/r) - Math.sqrt(a*a - r*r); Lh = xr(r0); fcT = s.fc;
      const rs = []; for(let i=0;i<=K;i++){ const r = r0 + (0.995*a - r0)*Math.pow(i/K, 1.6); rs.push([r, Lh - xr(r)]); } prof = rs; }
    else { const m = 4*PI_*s.fc/PC.C0/1000; rm = Math.max(r0*1.5, s.mouthD/2); Lh = 2*Math.log(rm/r0)/m; prof = z=> r0*Math.exp(m*z/2); fcT = s.fc; }
    const inner = Array.isArray(prof) ? prof : prtCurve(z=> [prof(z), z], 0, Lh, K);
    const rOf = z=>{ for(let i=1;i<inner.length;i++) if(inner[i][1] >= z){ const f = (z - inner[i-1][1])/Math.max(1e-9, inner[i][1] - inner[i-1][1]); return inner[i-1][0] + (inner[i][0] - inner[i-1][0])*f; } return inner[inner.length-1][0]; };
    const tb = Math.max(6, t), fl = 12;
    let outer = PC.offsetCurve(inner, -t).filter(q=> q[1] > tb && q[1] < Lh - t);
    for(let i=1;i<outer.length;i++) if(outer[i][1] <= outer[i-1][1]) outer[i][1] = outer[i-1][1] + 0.01;
    outer = outer.filter(q=> q[1] < Lh - t);
    const zAt = r=>{ for(let i=1;i<inner.length;i++) if(inner[i][0] >= r) return inner[i][1]; return Lh; }, ro = outer.length ? outer[0][0] : rm + t, S = hornScrewFit(hornScrews(s), r0, ro, tb, zAt);
    const rtf = Math.max(r0 + 20, rOf(tb) + t + 2, S && S.depth > 0 ? S.rOut : 0), rmf = Math.max(rm + t, ...(outer.length ? outer.map(q=> q[0]) : [0])) + fl;
    const poly = [[r0, 0], [rtf, 0], [rtf, tb]].concat(outer.length && ro < rtf - 0.5 ? [[ro, tb]] : [], outer.filter(q=> q[0] < rmf - 1), [[rmf, Lh - t], [rmf, Lh]], inner.slice().reverse().map(q=> [q[0], q[1]]));
    const clean = poly.filter((q, i)=> i===0 || Math.hypot(q[0]-poly[i-1][0], q[1]-poly[i-1][1]) > 1e-4);
    const mesh = S && S.depth > 0 ? hornDrilled(clean, N, S, tb) : PC.revolve(clean, N);
    return Object.assign(g, { mesh, screws:S, cavity:0, inner, outP:clean, Lh, r0, rm, fcT, front:2*rmf, depth:Lh, keep:{ lo:[-rtf, -rtf, -1], hi:[rtf, rtf, tb + 2], d:2*rtf } });
  }
  // flared port: straight section length solved for the requested tuning
  const r0 = s.pD/2, Rf = Math.max(0, Math.min(s.flare, r0*1.5)), Vb = s.pVb/1000, Cab = Vb/(PC.RHO*PC.C0*PC.C0), Mt = 1/(Math.pow(2*PI_*s.pFb, 2)*Cab);
  const rFl = x=> r0 + Rf - Math.sqrt(Math.max(0, Rf*Rf - Math.pow(Rf - x, 2)));        // flare over 0..Rf (mm)
  const rM = (r0 + Rf)/1000, kf = prtEndAir(Rf/r0, s.pEnds!=='free'), kb = prtEndAir(Rf/r0, s.pEnds==='both'), endT = (kf + kb)/(PI_*r0/1000), Ls = (Mt/PC.RHO - endT)*PI_*Math.pow(r0/1000, 2)*1000;   // mm
  if(!(Ls > 0)) return { err:`The port is too short to exist at ${s.pFb} Hz: use a smaller diameter, less flare, a bigger box or a lower tuning.` };
  const Lt = Ls + 2*Rf, rin = x=> x < Rf ? rFl(x) : x > Lt - Rf ? rFl(Lt - x) : r0;
  const tf2 = Math.max(4, t), rfl = r0 + Rf + t + 12, nS = Math.max(24, K);
  const inner = prtBore(r0, Rf, Lt, Math.max(8, Math.round(nS/3))), outer = PC.offsetCurve(inner, -t).filter(q=> q[1] > tf2 + 0.01 && q[1] <= Lt);   // v0.447 the wall is t thick square to the flare; it used to thin out to nothing at the inner lip
  const poly = [[rin(0), 0], [rfl, 0], [rfl, tf2]].concat(outer.filter(q=> q[0] < rfl - 0.5), Rf > 0 ? [] : [[r0 + t, Lt]], inner.slice().reverse().filter(q=> q[1] < Lt - 1e-6 || q===inner[inner.length-1]));
  const clean = poly.filter((q, i)=> i===0 || Math.hypot(q[0]-poly[i-1][0], q[1]-poly[i-1][1]) > 1e-4);
  const mesh = PC.revolve(clean, N);
  const Map_ = PC.RHO*(Ls/1000/(PI_*Math.pow(r0/1000, 2)) + endT);
  return Object.assign(g, { mesh, cavity:0, Ls, Lt, Rf, r0, Map:Map_, Cab, rM, front:2*rfl, depth:Lt, keep:{ lo:[-rfl, -rfl, -1], hi:[rfl, rfl, tf2 + 2], d:2*rfl } });
}
