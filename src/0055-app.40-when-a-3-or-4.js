// ---- v3.87 when a 3 or 4-way is chosen, the empty midrange and upper mid slots get drivers that suit the woofer (sensitivity close to it, sizes that fit the bands); a driver already chosen is kept
var DRV_MATCH = [
  { id:'m-sb12nrx25-4', kind:'mid', brand:'SB Acoustics', model:'SB12NRX25-4', name:'SB Acoustics SB12NRX25-4', sizeIn:4, Fs:55, Re:3.1, Le:0.14, Qms:3.2, Qes:0.46, Qts:0.40, Vas:5.6, Sd:50, SPL:87.5, Znom:4, frameD:123, cutout:112, flangeT:6.5, mntConf:'mid', src:'https://cdn.shopify.com/s/files/1/0809/2387/files/4in-SB12NRX25-4.pdf' },
  { id:'m-sb12mnrx25-4', kind:'mid', brand:'SB Acoustics', model:'SB12MNRX25-4', name:'SB Acoustics SB12MNRX25-4', sizeIn:4, Fs:58, Re:3.2, Le:0.14, Qms:3.6, Qes:0.42, Qts:0.37, Vas:5.5, Sd:50, SPL:88.5, Znom:4, frameD:123, cutout:112, flangeT:6.5, mntConf:'mid', src:'https://www.falconacoustics.co.uk/downloads/SBA/SB12MNRX25-4.pdf' },
  { id:'m-sb15nrxc30-8', kind:'mid', brand:'SB Acoustics', model:'SB15NRXC30-8', name:'SB Acoustics SB15NRXC30-8', sizeIn:5, Fs:38, Re:5.7, Le:0.14, Qms:4.8, Qes:0.35, Qts:0.33, Vas:20.7, Sd:82, SPL:88, Znom:8, frameD:150, cutout:138, flangeT:6.5, mntConf:'mid', src:'https://sbacoustics.com/wp-content/uploads/2020/11/5in-SB15NRXC30-8-OEM-only.pdf' },
  { id:'u-rs100-4', kind:'mid', brand:'Dayton Audio', model:'RS100-4', name:'Dayton Audio RS100-4', sizeIn:4, Fs:84.8, Re:3.0, Le:0.28, Qms:2.55, Qes:0.66, Qts:0.53, Vas:1.45, Sd:35.3, SPL:87.5, Znom:4, src:'https://www.wagneronline.com.au/attachments/Audio-Speakers-PA/dayton/RS100.pdf' },
  { id:'u-sb65wbac25-4', kind:'mid', brand:'SB Acoustics', model:'SB65WBAC25-4', name:'SB Acoustics SB65WBAC25-4', sizeIn:2.5, Fs:115, Re:3.6, Le:0.15, Qms:6.0, Qes:0.77, Qts:0.68, Vas:0.43, Sd:20, SPL:83.5, Znom:4, frameD:80, cutout:72, flangeT:3, mntConf:'mid', src:'https://sbacoustics.com/product/2-5in-sb65wbac25-4/' } ];
function drvSens8(r){ const z = r.Znom > 0 ? +r.Znom : r.Re > 0 ? r.Re*1.25 : 8; return r.SPL > 0 ? r.SPL + 10*Math.log10(8/z) : NaN; }
function drvMatchPick(slot, ws, ways, notSd){ const lib = (typeof libAll==='function' ? libAll() : []).filter(r=> r.kind==='mid'), C = DRV_MATCH.concat(lib).filter(r=> r.Fs > 0 && (r.Re > 0 || r.Znom > 0) && r.SPL > 0);
  const fit = r=>{ const sz = r.sizeIn > 0 ? +r.sizeIn : r.Sd > 0 ? Math.sqrt(r.Sd/Math.PI)*2/2.54/0.8 : 0; return slot==='u' ? (sz ? sz <= 4.2 : r.Fs >= 70) && !(notSd > 0 && r.Sd >= notSd) : (sz ? sz >= 3.5 && sz <= 6.5 : r.Fs < 120); };
  const sc = r=>{ const d = drvSens8(r) - ws; return Math.abs(d) + (d < -1 ? 2*(-1 - d) : 0) + (slot==='m' && r.Fs > 100 ? (r.Fs - 100)/20 : 0) + (slot==='u' && r.Fs > 200 ? (r.Fs - 200)/40 : 0) + (slot==='m' && ways >= 4 && r.sizeIn > 0 && r.sizeIn < 5 ? 1 : 0); };
  return C.filter(fit).sort((a, b)=> sc(a) - sc(b))[0] || null; }
function drvAutoMatch(prev){ try{ if(!FLOW.ready || !GT.xo) return ''; const X = GT.xo, s = X.s, w = FLOW.ways; if(!(w >= 3) || Math.floor(w)===Math.floor(prev || 0)) return ''; const ws = +s.wSens || 90, got = [];
    if(!s.mName){ const r = drvMatchPick('m', ws, w); if(r && !X.useDriver(r, s, 'm')) got.push(['Midrange', r]); }
    if(w >= 4 && !s.uName){ const mr = DRV_MATCH.concat(typeof libAll==='function' ? libAll() : []).find(r=> (libLabel(r) || r.name)===s.mName), r = drvMatchPick('u', ws, w, mr && mr.Sd); if(r && !X.useDriver(r, s, 'u')) got.push(['Upper midrange', r]); }
    if(!got.length) return ''; X.lastFix = null; gChanged(X); try{ mntSync(); }catch(e){} flowBuild();
    FLOW.autoMsg = 'Picked to match the woofer: ' + got.map(([k, r])=> `${k} ${r.name} (${gFix(drvSens8(r), 1)} dB vs the woofer's ${gFix(ws, 1)} dB)`).join('; ') + '. Change them in their rows below; the sizes are from the makers\' data, check them before cutting.'; drvOrderPaint(); return FLOW.autoMsg; }
  catch(e){ if(window.lsdLog) lsdLog('auto match', e); return ''; } }
// ---- v3.77 TL fill that changes along the line: heavier at the driver, lighter toward the mouth (linear), solved section by section
var TL_FILL_K = 8;
function tlFillProfile(st){ const g0 = Math.max(0, +st.stuffingDensity || 0), m = Math.max(0, Math.min(100, st.stuffMouth==null ? 100 : +st.stuffMouth))/100, out = [];
  for(let i = 0, K = TL_FILL_K || 8; i < K; i++) out.push(g0*(1 - (1 - m)*(i + 0.5)/(TL_FILL_K || 8))); return { g0, m, dens:out, even:m >= 0.999 || !(g0 > 0) }; }
function tlSf(st, f){ const P = tlFillProfile(st); if(P.even) return fillPhys(0.16*P.g0, 'poly').sf(f);
  return P.dens.length/P.dens.reduce((a, g)=> a + 1/fillPhys(0.16*g, 'poly').sf(f), 0); }   // the same travel time as the sections in turn
function tlChainGrad(st, S, Lm, f, folds){ const P = tlFillProfile(st), Li = Lm/P.dens.length; let M = [[1,0],[0,0],[0,0],[1,0]];
  P.dens.forEach((g, i)=>{ const fp = fillPhys(0.16*g, 'poly'), c = fp.k(f), sf = 1/Math.sqrt(Math.hypot(c[0], c[1])), th = g > 0 ? Math.abs(c[1])/(2*c[0]) : 0, vis = 0.10*g/100 + 0.004*(folds || 1), x0 = i*Li;
    M = tlCmm(M, PC.chain(x=> S(x0 + x*sf), Li/sf, 10, f, vis + th)); }); return M; }
// ---- v3.77 the driver's data and what it suits: a sanity check on Fs, Vas and Sd (the moving mass they imply), Qts against Qes, and EBP
function drvSanity(r){ const out = []; if(!(r.Fs > 0 && r.Vas > 0 && r.Sd > 0)) return out;
  const Sd = r.Sd/1e4, Cms = (r.Vas/1000)/(1.204*343*343*Sd*Sd), Mms = 1/(Math.pow(2*Math.PI*r.Fs, 2)*Cms)*1000, per = Mms/r.Sd;   // g, g/cm²
  if(per < 0.012 || per > 0.8) out.push(['warn', `Fs ${gFix(r.Fs, 0)} Hz, Vas ${gFix(r.Vas, 2)} L and Sd ${gFix(r.Sd, 0)} cm² do not agree: they make the moving mass ${gFix(Mms, Mms < 1 ? 2 : 0)} g (${gFix(per, 3)} g/cm², drivers are about 0.02–0.4). Check Vas is in litres (not ft³ or mL) and Sd in cm².`]);
  if(r.Qes > 0 && r.Qts > r.Qes*1.001) out.push(['warn', `Qts ${(+r.Qts).toFixed(2)} is above Qes ${(+r.Qes).toFixed(2)}, which cannot be (1/Qts = 1/Qes + 1/Qms): one of them is mistyped.`]);
  return out; }
function drvEBP(r){ return r.Fs/(r.Qes > 0 ? r.Qes : r.Qts*1.1); }
function tlName(){ const L = window.tlLibDriver; if(L) return (typeof libLabel==='function' ? libLabel(L) : '') || L.name; return Math.abs(state.fs - TL_STATE0.fs) < 0.01 && Math.abs(state.qts - TL_STATE0.qts) < 0.001 ? DRV_DEF.drvName : 'Your driver'; }
function tlDrvSrc(){ let Sd = 0; try{ Sd = computeDesign(state).SdSingle/100; }catch(e){} return { drvName:tlName(), Fs:+state.fs, Qts:+state.qts, Qes:+state.tlQes || 0, Vas:+state.tlVas || 0, Sd, Re:+state.tlRe || 0, Xmax:window.tlLibDriver && tlLibDriver.Xmax || 0, Le:window.tlLibDriver && +tlLibDriver.Le || 0, Pe:window.tlLibDriver && +tlLibDriver.Pe || 0 }; }
function tlFitNotes(n){ const r = tlDrvSrc(), q = r.Qts, ebp = drvEBP(r), see = ['See which box suits it', ()=> openOvl('recommend'), { nav:true }];
  drvSanity(r).forEach(x=> n.push(x));
  if(q < 0.25) n.push(['warn', `Qts ${q.toFixed(2)} is low for a transmission line: the bass will be lean. With EBP ${Math.round(ebp)} this driver ${ebp > 100 ? 'suits a ported box (or a bass horn) better' : 'may still work in a line tuned below Fs with little fill, or in a ported box'}.`, see]);
  else if(q > 0.6) n.push(['', `With EBP ${Math.round(ebp)}: a high-Qts driver is happier on an open baffle or in a large sealed box; in a line, keep the fill heavy near the driver (Stuffing → Fill at the mouth end below 50 %).`, see]);
  else n.push(['', `EBP ${Math.round(ebp)} (Fs ÷ Qes): ${ebp < 50 ? 'a sealed box or a line' : ebp > 100 ? 'a ported box, a line or a horn' : 'a line, a sealed or a ported box'} all suit it; Qts 0.3–0.5 is the usual line range.`]); }
['sealed','ported'].forEach(id=>{ const T = GT[id], n0 = T.notes; T.notes = (d, s)=>{ const n = n0(d, s); try{ drvSanity(s).forEach(x=> n.push(x)); }catch(e){} return n; }; });   // v3.77
// ---- v3.78 a slot port sized to the box: the biggest area (full inside width, at least 12 mm high, else narrower) whose length leaves at least 55 mm behind it (and at most 80 % of the inside depth)
function b0br(d){ const B = d.box && d.box.br; return !!(B && !B.skip && B.n); }
// v0.493 the slot runs from wall to wall. If that is longer than the box, it folds up the far wall instead of getting narrower
function portSlotFit(s){ return lsdTrial(()=> portSlotFit0(s)); }
function portSlotFit0(s){ const s0 = Object.assign({}, s), r = portSlotGuess(s); if(lsdSlotClear(r, true)) return r;
  const found = lsdSlotSearch(s0, lsdSlotClear(r, false)); return found ? Object.assign(r, found) : r; }
// how a trial slot does: 0 not clear, 1 no Fit button left, 2 also no red note about the slot. `far` is how many mm short of room it is
function lsdSlotTry(s){ const T = GT.ported, no = { rank:0, far:0 }; let d; try{ d = T.compute(s); }catch(e){ return no; } if(!d || !d.box || !(d.Lp > 0)) return no;
  const c = lsdSlots(s, d.box, d), front = c.faces.join()==='front', H = d.box.hW || d.box.h, far = c.fold ? c.h + c.hv - (H - c.h) : front ? c.L - (d.box.d - 50) : c.L - (c.rav - c.h);
  if(c.over || c.long || c.stub || c.short || (c.need && !c.fold && !front)) return { rank:0, far };
  const n = LSD_SLOT_NOTES(d, s); if(n.some(x=> x[2] && x[2][0]==='Fit the slot to the box')) return { rank:0, far };
  return { rank:n.some(x=> x[0]==='bad' && /slot/i.test(x[1])) ? 1 : 2, far, vel:d.velMax || 0 }; }
function lsdSlotClear(s, strict){ return lsdSlotTry(s).rank >= (strict ? 2 : 1); }
// the lowest clean height with air at most 17 m/s; failing that, the clean one with the slowest air; failing that, one with only a red note left
// (only wanted when the first guess is not even that good). A way of building that is far short of room is not tried any taller
function lsdSlotSearch(s, haveLoose){ const folds = ['fb','lr'].includes(s.slotFace) ? [false] : [false, true], shut = new Set(); let best = null, bv = 1e9, loose = null;
  for(let h = 10; h <= 200 && shut.size < folds.length; h++) for(const f of folds){ if(shut.has(f)) continue; const found = { pType:'slot', sW:0, sH:h, sFold:f }, x = lsdSlotTry(Object.assign({}, s, found));
      if(x.far > 150) shut.add(f); if(x.rank===2){ if(!(x.vel > 17)) return found; if(x.vel < bv){ bv = x.vel; best = found; } } else if(x.rank===1 && !loose) loose = found; }
  return best || (haveLoose ? null : loose); }
function portSlotGuess(s){ const T = GT.ported, MINH = 12; s.sFold = false; let d0; try{ d0 = T.compute(Object.assign({}, s, { pType:'slot', sW:0, sH:MINH })); }catch(e){ return s; } if(!d0 || !d0.box) return s;
  const run = (d, h)=>{ const c = lsdSlots(Object.assign({}, s, { pType:'slot' }, h ? { sH:h } : {}), d.box, d); return { c, want:Math.min(0.8*c.rav, c.rav - 55) }; };
  const fits = h=>{ const d = T.compute(Object.assign({}, s, { pType:'slot', sW:0, sH:h })); if(!(d && d.box && d.Lp > 0 && d.Lp*10 <= run(d, h).want + 0.5)) return false; const c = run(d, h).c; return !c.stub && !c.short && !c.need; };
  if(fits(MINH)){ let lo = MINH, hi = 200; while(lo < hi){ const m = Math.ceil((lo + hi)/2); if(fits(m)) lo = m; else hi = m - 1; } return Object.assign(s, { pType:'slot', sW:0, sH:lo }); }
  { const q = T.compute(Object.assign({}, s, { pType:'slot', sW:0, sH:MINH })), c = run(q, MINH).c; if(c.stub || c.short) for(let h = 150; h > MINH; h -= 2) if(fits(h)) return Object.assign(s, { pType:'slot', sW:0, sH:h }); }
  // a shaped box cannot fold, nor can two slots: a shaped box keeps the old way (narrower), a rectangle folds
  if(d0.box.shape && d0.box.shape!=='rect'){ const w = lsdSlotSpan(Object.assign({}, s, { pType:'slot' }), d0.box); let q = { pType:'slot', sW:w, sH:MINH }; for(let i = 0; i < 40; i++){ const d = T.compute(Object.assign({}, s, q)); if(!d || !d.box || d.Lp*10 <= Math.min(0.8*d.box.d, d.box.d - 52) || q.sW <= 20) break; q.sW = Math.max(20, Math.round(q.sW*0.92)); } return Object.assign(s, q); }
  const at = v=>{ const q = Object.assign({}, s, { pType:'slot', sW:0, sH:v, sFold:true }), d = T.compute(q); return { q, d, c:d && d.box ? lsdSlots(q, d.box, d) : null }; };
  let h = MINH; while(h < 30){ const x = at(h); if(!(x.d && x.d.velMax > 17)) break; h++; }   // as low as the air speed allows: a shorter port
  for(; h > MINH; h--){ const x = at(h); if(x.c && x.d.Lp > 0 && !x.c.over && !x.c.long && !x.c.stub && !x.c.short) break; }
  return Object.assign(s, { pType:'slot', sW:0, sH:h, sFold:!['fb','lr'].includes(s.slotFace) }); }
{ const n0 = GT.ported.notes; GT.ported.notes = (d, s)=> lsdSlotIssues(d, s).concat(n0(d, s)); }
const LSD_FITS = new Map();
var LSD_SLOT_NOTES = null;
function lsdFitHelps(s, notes){ const key = JSON.stringify(s); if(LSD_FITS.has(key)) return LSD_FITS.get(key); let ok = false;
  try{ ok = lsdTrial(()=>{ const q = portSlotFit(Object.assign({}, s)), d = GT.ported.compute(q); return !!(d && d.Lp > 0) && !notes(d, q).some(x=> x[2] && x[2][0]==='Fit the slot to the box'); }); }catch(e){ lsdLog('fit the slot', e); }
  if(LSD_FITS.size > 200) LSD_FITS.clear(); LSD_FITS.set(key, ok); return ok; }
{ const n0 = GT.ported.notes; LSD_SLOT_NOTES = n0; GT.ported.notes = (d, s)=> n0(d, s).map(x=> !(x[2] && x[2][0]==='Fit the slot to the box') || lsdFitHelps(s, n0) ? x : [x[0], x[1].replace(/:? ?\(?[Mm]ake (it|the slot) lower[^.]*\.?/, '.').replace(/ ?Make the slot (lower|taller)[^.]*\./, '').replace(/\.\./g, '.') + ' No slot height, straight or folded, clears this in this box: make the box bigger, change the tuning or move the port.']); }
{ const c0 = GT.ported.cut; GT.ported.cut = (d, s)=> c0(d, s).concat(linRows(d, s)); }   // v0.388 the lining in the cut list
GT.ported.onSet = (k, s, prev)=>{ if(k==='pType' && s.pType==='slot' && prev!=='slot') portSlotFit(s); if(k==='sW') lsdSlotFull(s); if(k==='linMat') s.lining = s.linMat==='none' ? 'none' : 'lined'; };   // v3.80 the old Lined switch follows the material
(function(){ const c0 = GT.ported.compute, n0 = GT.ported.notes; GT.ported.compute = function(s0){ const d = c0.call(this, s0); if(d) d.lin = linModel(s0); return d; };
  GT.ported.notes = function(d, s){ const n = n0.call(this, d, s), L = d && d.lin; if(L && L.on) n.push(['', `Lining: ${Math.round(L.th)} mm of ${L.name} on ${linCovName(L.cov)} fills about ${gFix(L.vol, 1)} L (${Math.round(100*L.frac)} % of the box): the air acts ${gFix(100*(L.gain - 1), 1)} % bigger, the box soaks up with Q${'\u2090'} ≈ ${Math.round(L.Qa)}, and it absorbs well above about ${L.fAbs >= 1000 ? gFix(L.fAbs/1000, 1) + ' kHz' : Math.round(L.fAbs) + ' Hz'}.`]); return n; }; })();
GT.ported.guide += `<ul><li><b>Slot port</b>: picking Slot sizes it to the box for you, the full inside width and as tall as it can be while its length still leaves room behind it inside the box (at least 12 mm high; narrower if it must be smaller). Change the height or width after that if you like; a slot that ends up longer than the box gets a Fit the slot fix.</li></ul>`;
// ---------------- OPEN BAFFLE ----------------
// ---- v0.395 Open baffle: low-frequency dipole size from a vortex-ring solve of the real outline (with wings and plate) ----
const OBL = new Map();
function obMesh(rows, wing, bot, ang){   // rows: [{y, hw}] bottom to top (mm); wing(i) = wing depth at row edge i; bot = plate depth
  const nx = 12, P = [], node = (i, u)=> [u*rows[i].hw, rows[i].y, 0];
  const wd = rows.some((_, i)=> wing(i) > 0), N = wd ? nx : nx + 1, us = [], uc = []; for(let k=0;k<=nx;k++){ us.push(-Math.cos(Math.PI*(k + (wd ? 0 : 0.5))/N)); uc.push(-Math.cos(Math.PI*(k + (wd ? 0.5 : 1))/N)); }   // a wing makes the side a corner instead of a free edge
  const tc = rows.map(r=> r.tc==null ? 0.5 : r.tc), hc = j=> rows[j].hw + tc[j]*(rows[j+1].hw - rows[j].hw), yc = j=> rows[j].y + tc[j]*(rows[j+1].y - rows[j].y), fr = (k, n)=> Math.sin(Math.PI/2*k/(n + 0.5));   // fr: from a corner to a free edge
  for(let j=0;j<rows.length-1;j++) for(let k=0;k<nx;k++) P.push({ v:[node(j,us[k]), node(j,us[k+1]), node(j+1,us[k+1]), node(j+1,us[k])], c:[uc[k]*hc(j), yc(j), 0], base:true, row:j, col:k });
  const sn = Math.sin(ang), cs = Math.cos(ang), nw = 5;
  [-1, 1].forEach(side=>{ for(let j=0;j<rows.length-1;j++){ const d0 = wing(j), d1 = wing(j+1); if(d0 <= 0 && d1 <= 0) continue;
    const at = (i, d, f)=> [side*(rows[i].hw + f*d*sn), rows[i].y, -f*d*cs];
    for(let k=0;k<nw;k++) { const f = fr(k + 0.5, nw), D = d0 + tc[j]*(d1 - d0); P.push({ v:[at(j,d0,fr(k,nw)), at(j,d0,fr(k+1,nw)), at(j+1,d1,fr(k+1,nw)), at(j+1,d1,fr(k,nw))], c:[side*(hc(j) + f*D*sn), yc(j), -f*D*cs] }); } } });
  if(bot > 0){ const hw = rows[0].hw, flare = wing(0) > 0 ? Math.min(bot, wing(0)*cs)*Math.tan(ang) : 0, nz = 6, at = (u, f)=> [u*(hw + f*flare), rows[0].y, -f*bot];
    for(let k=0;k<nz;k++) for(let c=0;c<nx;c++) P.push({ v:[at(us[c],fr(k,nz)), at(us[c+1],fr(k,nz)), at(us[c+1],fr(k+1,nz)), at(us[c],fr(k+1,nz))], c:at(uc[c],fr(k+0.5,nz)) }); }
  return { P, us, nx }; }
function obSolve(rows, wing, bot, ang){ const { P, us, nx } = obMesh(rows, wing, bot, ang);
  P.forEach(p=>{ const [a,b,c,d] = p.v, u = [c[0]-a[0], c[1]-a[1], c[2]-a[2]], w = [d[0]-b[0], d[1]-b[1], d[2]-b[2]];
    let n = [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]]; const l = Math.hypot(...n) || 1; p.n = n.map(q=> q/l); p.A = l/2;
    if(!p.c) p.c = [0,1,2].map(i=> (a[i]+b[i]+c[i]+d[i])/4); });
  const N = P.length, M = [];
  for(let i=0;i<N;i++){ const r = new Float64Array(N+1), [px,py,pz] = P[i].c, n = P[i].n;
    for(let j=0;j<N;j++){ const v = P[j].v; let vx = 0, vy = 0, vz = 0;
      for(let e=0;e<4;e++){ const a = v[e], b = v[(e+1)&3], ax = px-a[0], ay = py-a[1], az = pz-a[2], bx = px-b[0], by = py-b[1], bz = pz-b[2];
        const cx = ay*bz-az*by, cy = az*bx-ax*bz, cz = ax*by-ay*bx, c2 = cx*cx+cy*cy+cz*cz, la = Math.sqrt(ax*ax+ay*ay+az*az), lb = Math.sqrt(bx*bx+by*by+bz*bz);
        if(c2 < 1e-6 || la < 1e-6 || lb < 1e-6) continue;
        const dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2], g = ((dx*ax+dy*ay+dz*az)/la - (dx*bx+dy*by+dz*bz)/lb)/(4*Math.PI*c2);
        vx += g*cx; vy += g*cy; vz += g*cz; }
      r[j] = vx*n[0] + vy*n[1] + vz*n[2]; }
    r[N] = -n[2]; M.push(r); }
  for(let k=0;k<N;k++){ let m = k; for(let i=k+1;i<N;i++) if(Math.abs(M[i][k]) > Math.abs(M[m][k])) m = i; const t = M[k]; M[k] = M[m]; M[m] = t;
    const rk = M[k], p = rk[k]; if(!p) continue; for(let i=k+1;i<N;i++){ const ri = M[i], f = ri[k]/p; if(f) for(let j=k;j<=N;j++) ri[j] -= f*rk[j]; } }
  const G = new Float64Array(N); for(let i=N-1;i>=0;i--){ let v = M[i][N]; for(let j=i+1;j<N;j++) v -= M[i][j]*G[j]; G[i] = M[i][i] ? v/M[i][i] : 0; }
  return { P, G, us, nx };
}
// the board, wings and base as rows of panels. v0.431: panel edges at half steps and the points where the air is checked at whole steps of a cosine spacing, which gives the exact answer for a flat plate even with few panels
function obSheet(s, O, H){
  const top = H, side = Math.min(O.sideTop, H), ny = Math.max(10, Math.min(26, Math.round(12*H/Math.max(100, s.W))));
  const yy = []; const n1 = side < top - 1 ? Math.max(4, Math.round(ny*side/top)) : ny, n2 = side < top - 1 ? Math.max(4, ny - n1) : 0;
  const bt = s.bot ? Math.max(0, s.wing > 0 ? obPlateD(s, O.sideTop) : (s.botD||0)) : 0, o0 = bt > 0 ? 0 : 0.5, nn = n1 + n2, y1 = i=> top*(1 - Math.cos(Math.PI*(i + o0)/(nn + o0 + 0.5)))/2, cy = [];
  for(let i=0;i<=nn;i++){ yy.push(y1(i)); if(i < nn) cy.push((y1(i + 0.5) - y1(i))/(y1(i + 1) - y1(i))); }
  if(s.wing > 0 && side < top - 1){ let b = 1; yy.forEach((v, i)=>{ if(i && i < nn && Math.abs(v - side) < Math.abs(yy[b] - side)) b = i; }); if(side > yy[b-1] + 2 && side < yy[b+1] - 2) yy[b] = side; }   // the wings stop at a row
  const rows = yy.map(y=>{ const q = Math.min(top - 0.5, Math.max(0.5, y)); return { y, hw:Math.max(5, polyRay(O.pts, 0, q, 1, 0)) }; });
  rows.forEach((r, j)=>{ if(j < rows.length - 1) r.tc = cy[j]; });
  const wd = rows.map(r=> r.y <= side + 0.5 && s.wing > 0 ? obWing(s, r.y, O.sideTop) : 0), bot = s.bot ? Math.max(0, s.wing > 0 ? obPlateD(s, O.sideTop) : (s.botD||0)) : 0;
  const ang = s.wing > 0 && s.wShape==='angled' ? Math.max(0, Math.min(60, s.wAng||0))*Math.PI/180 : 0;
  if(wd.some(v=> v > 0)) rows.forEach((r, i)=>{ if(!(wd[i] > 0)) r.hw *= 0.9914; });   // rows above the wings end in a free edge: half a step in
  return { rows, wd, bot, ang, top }; }
// mean potential jump over the cones (mm) = the effective front-to-back distance of the dipole at low frequencies
function obDeff(s, O, H, xC, ys){ const { rows, wd, bot, ang, top } = obSheet(s, O, H);
  const key = JSON.stringify([rows, wd, bot, ang]);
  let S = OBL.get(key); if(!S){ S = obSolve(rows, i=> wd[i], bot, ang); if(OBL.size > 40) OBL.clear(); OBL.set(key, S); }
  const R = Math.min(s.frameD*0.41, s.W*0.45); let sum = 0, cnt = 0;
  const at = (x, y)=>{ let j = 0; while(j < rows.length-2 && y > rows[j+1].y) j++; const t = (y - rows[j].y)/((rows[j+1].y - rows[j].y)||1), hw = rows[j].hw + t*(rows[j+1].hw - rows[j].hw), u = x/(hw||1);
    if(y < 0 || y > top || Math.abs(u) > 1) return 0; let k = 0; while(k < S.nx-1 && u > S.us[k+1]) k++; const p = S.P[j*S.nx + k]; return S.G[j*S.nx + k]*Math.sign(p.n[2]); };
  ys.forEach(y0=>{ for(let a=0;a<4;a++){ const r = R*Math.sqrt((a+0.5)/4); for(let b=0;b<12;b++){ const th = (b+0.5*(a&1))*Math.PI/6; sum += at(xC + r*Math.cos(th), y0 + r*Math.sin(th)); cnt++; } } });
  return Math.abs(sum/cnt);
}
GT.ob = { title:'Open Baffle', short:'OB', credit:'dipole response after Linkwitz', tag:'Dipole',
  defaults:Object.assign({ wFr:'', Fs:32, Qts:0.6, Sd:500, Re:0, Le:0, Vas:0, Qes:0, Pe:0, drvName:'Typical 12″ high-Qts woofer', W:740, H:1200, y:900, earH:1050, x:0, wing:200, frameD:310, cutD:0, mount:'flush', flT:0, bcd:0, nH:4, hD:5, clr:1, odEst:true, szNew:'', t:25, Nd:1, wire:'parallel', shape:'rect', topW:60, rad:80, tilt:0, wShape:'taper', wTop:50, wAng:20, bot:true, botD:250, Xmax:8, spl:93 }, WG_DEF),
  sections:[
    { h:'Driver', tip:'Qts 0.5 to 1 suits open baffles', f:[DRV_FIELDS[0], DRV_FIELDS[1], DRV_FIELDS[4], DRV_FIELDS[5], { k:'spl', t:'range', l:'Loudness wanted at 40 Hz', u:'dB at 1 m', min:70, max:115, step:1, tip:'Sets how hard the EQ works the cones' }, { k:'Nd', t:'seg', l:'Number of drivers', o:[[1,'1'],[2,'2'],[3,'3'],[4,'4']], tip:'More drivers share the travel' }] },
    WALL_SEC,
    { h:'Baffle', btn:[['obstart','Start from a real layout']], f:[ // v3.75 the shape first
      { k:'shape', t:'seg', l:'Shape', o:[['rect','Rectangle'],['taper','Tapered'],['round','Rounded'],['arch','Arched']], tip:'Shape changes the ripple' },
      { k:'topW', t:'range', l:'Top width (% of the bottom)', u:'%', min:30, max:100, step:1, show:s=> s.shape==='taper' },
      { k:'rad', t:'range', l:'Top corner radius', u:'mm', min:10, max:750, step:5, show:s=> s.shape==='round' },
      { k:'W', t:'range', l:'Width', u:'mm', min:150, max:1500, step:5 }, { k:'H', t:'range', l:'Height', u:'mm', min:200, max:2200, step:5, tip:'Grows if the drivers need it' },
      { k:'y', t:'range', l:'Driver height (centre)', u:'mm', min:50, max:2000, step:5 }, { k:'x', t:'range', l:'Driver offset from centre', u:'mm', min:-600, max:600, step:5, tip:'Off centre smooths the ripple' },
      { k:'tilt', t:'range', l:'Lean back', u:'°', min:0, max:20, step:0.5, tip:'Aims the driver up' },
      { k:'t', t:'num', l:'Panel thickness', u:'mm', min:6, max:50, step:1 } ] },
    { h:'Cut-outs', tip:'Holes, pockets and screws, as in the cut list', f:MNT_FIELDS.filter(f=> !/^term/.test(f.k)) },
    { h:'Wings & base', tip:'Wings at the sides, plate on the floor', f:[
      { k:'wing', t:'range', l:'Side wings (each side)', u:'mm', min:0, max:500, step:5, tip:'Longer path, more bass' },
      { k:'wShape', t:'seg', l:'Wing shape', o:[['straight','Straight'],['taper','Tapered'],['angled','Angled']], show:s=> s.wing > 0, tip:'Angled: like a shallow horn' },
      { k:'wTop', t:'range', l:'Wing depth at the top (% of the bottom)', u:'%', min:0, max:100, step:1, show:s=> s.wing > 0 && s.wShape==='taper' },
      { k:'wAng', t:'range', l:'Wing angle (out from straight back)', u:'°', min:0, max:60, step:1, show:s=> s.wing > 0 && s.wShape==='angled' },
      { k:'bot', t:'check', l:'Bottom plate', tip:'Steadies it, longer path' },
      { k:'botD', t:'range', l:'Plate depth', u:'mm', min:50, max:800, step:5, show:s=> !!s.bot } ] },
    { h:'Tweeter waveguide', show:s=> !!s.twWg, tip:'A symmetrical front + back waveguide for an open-back (dipole) tweeter, 3D printed in two identical halves. Turn it on, check the tweeter sizes, set the coverage and depth, then Export STL and print two.', f:WG_FIELDS, btn:[['wgstl','Export STL: one half (print 2)']] } ],
  compute(s){
    // drivers are stacked as one block (pitch = frame + 15 mm), kept 10 mm inside the baffle; if they need more height the baffle grows
    const N = drvN(s), mo = lsdMouth.woofer(s), sq = lsdMouth.span('ob', s, s.frameD), fw = Math.min(s.W, mo ? sq.w : s.frameD), fd = Math.max(sq.h, mo && mo.f.pos==='behind' ? mo.g.H : 0), m = 10, pitch = fd + 15, rU = obStackH(drvUp('ob'), s), rD = obStackH(drvDown('ob'), s), span = (N-1)*pitch + fd + rU + rD;   // v3.87 the other drivers above and below
    const H = Math.max(s.H, span + 2*m), grown = H - s.H, O = obOutline(s, H);
    const own = s.posMode==='custom' && s.wPX > POS_UNSET + 1 && s.wPY > POS_UNSET + 1;   // v0.430 a woofer placed by hand is where the dipole is worked out
    const xC = Math.min(Math.max(own ? +s.wPX : s.x, -s.W/2 + fw/2), s.W/2 - fw/2);
    const half = (N-1)*pitch/2, lo = fd/2 + m + half + (own ? 0 : rD), hi = Math.max(lo, H - fd/2 - m - half - (own ? 0 : rU)), yC = Math.min(Math.max(own ? +s.wPY : s.y, lo), hi);
    const ys = []; for(let i=0;i<N;i++) ys.push(yC + (i - (N-1)/2)*pitch);
    const out = ys.filter(y=> [0,1,2,3,4,5,6,7].some(k=>{ const a = k*Math.PI/4; return polyRay(O.pts, xC, y, Math.cos(a), Math.sin(a)) < s.frameD/2 + 2; }));   // past a shaped edge
    const bot = s.bot ? Math.max(0, s.wing > 0 ? obPlateD(s, O.sideTop) : (s.botD||0)) : 0;
    // v0.526 the way from each driver to the edge, over 32 rays all round, measured to the outline; wings and the bottom plate add their depth where a ray leaves over them. The back wave goes that way once: straight ahead, the edge is as far from the listener as the cone is
    const way = (y, a)=>{ const cx = Math.cos(a), sy = Math.sin(a), L = polyRay(O.pts, xC, y, cx, sy), py = y + L*sy; return (L + (py <= 1 ? bot : py < Math.min(O.sideTop, H - 1) ? obWing(s, py, O.sideTop) : 0))/1000; };
    const P = ys.map(y=> Array.from({ length:32 }, (_, k)=> way(y, (k + 0.5)*Math.PI/16)));
    const paths = [0, 1, 0.5, 1.5].map(k=> ys.reduce((a, y)=> a + way(y, k*Math.PI), 0)/N);   // m, right, left, up and down, mean over the drivers
    const Dm = P.reduce((a, p)=> a + p.reduce((q, v)=> q + v, 0)/32, 0)/N, fe = GC/(2*Dm);
    const De = obDeff(s, O, H, xC, ys)/1000, al = Math.max(0.05, Math.min(1, De/(2*Dm))), edge = LSDCore.edge(P, al, fe, GC), cancel = f=> Math.hypot(...edge(f));   // v0.395 bass level from the baffle solve
    let fpk = fe*0.3; for(let f = fpk, m = 0; f < fe*1.4; f *= 1.02){ const v = cancel(f); if(v > m){ m = v; fpk = f; } }   // where it is loudest
    const fs = gLog(10, 2000, 180), on = window.obOnBaffle ? obOnBaffle(s, { N, H, ys, xC, O }) : { k:1, Fs:s.Fs, Qts:s.Qts }, db = f=> gDb(cancel(f)*hp2(f, on.Fs, on.Qts)), f6 = gF3(fs, f=> gDb(cancel(f)), 3);
    const th = (s.tilt||0)*Math.PI/180, aim = yC*Math.cos(th) + 3000*Math.tan(th);   // driver axis height 3 m away
    return { P, al, paths, Dm, De, fe, fpk, fs, curve:ptsOf(fs, db), dip:ptsOf(fs, f=> gDb(cancel(f))), f6, eq40:-gDb(cancel(40)), on, xC, yC, ys, N, H, grown, O, out, aim, ok:true };
  },
  stats:(d,s)=>[['Mean way to the edge', gFix(d.Dm*1000,0), 'mm'], ['Bass path', gFix(d.De*1000,0), 'mm'], ['Dipole peak', gFix(d.fpk,0), 'Hz'], ['Dipole 0 dB point', gFix(d.f6,0), 'Hz'], ['EQ boost at 40 Hz', gFix(d.eq40,1), 'dB', d.eq40 > 12 ? 'warn' : 'good']],
  chart:(d,s)=> s.twWg && s.obView==='wg' && (mntWays('ob') || {}).tw ? (()=>{ const m = wgModel(s), fs = gLog(300, 20000, 180); return { fmin:300, fmax:20000, ymin:-30, ymax:10, curves:[{ d:ptsOf(fs, f=> gDb(cAbs(m.H(f)))), cls:'fq-curve', area:true }, { d:ptsOf(fs, f=> gDb(cAbs(m.Hbare(f)))), cls:'fq-raw' }], marks:[{ f:m.fpc, l:'control' }, { f:m.fn, l:'notch' }, { f:m.fp, l:'peak' }],
    legend:[['var(--accent)','tweeter in the waveguide pair (front − back, estimate)'],['var(--text-faint)','bare open-back tweeter (frame only)']], title:'Tweeter waveguide (on axis, relative)' }; })() : ({ fmin:10, fmax:2000, ymin:-40, ymax:10, curves:[{ d:d.curve, cls:'fq-curve', area:true }, { d:d.dip, cls:'fq-raw' }], marks:[{ f:d.fpk, l:'peak' }, { f:d.on ? d.on.Fs : s.Fs, l:'Fs' }],
    legend:[['var(--accent)','on-axis (driver + dipole)'],['var(--text-faint)','dipole cancellation only']], title:'Dipole response (on axis)' }),
  action(a, s){ if(a==='obstart'){ obStart(s); return; } if(a!=='wgstl') return; const t = GT.ob, btn = t.pane ? t.pane.querySelector('[data-gact="wgstl"]') : null; if(!s.twWg){ if(btn) btn.title = 'Turn on the waveguide first'; return; }
    const M = wgMesh(s, 96), nm = 'lsd-waveguide-half-' + String(s.wgName || 'tweeter').replace(/[^A-Za-z0-9]+/g, '-'); try{ lsdSave(nm + '.stl', PC.stl(M, nm), btn); }catch(e){} },   // v3.71
  draw(g, d, s){ gBaffle(g, s, d); },
  cut:(d,s)=>{ const r0 = Math.round, th = s.tilt||0, shp = { taper:`tapers to ${r0(2*d.O.side[1][0])} mm wide at the top`, round:`top corners rounded to ${r0(d.O.r||0)} mm`, arch:`half-round top (${r0(s.W/2)} mm radius)` }[s.shape];
    const holes = d.N > 1 ? `${d.N} driver holes Ø${r0(s.frameD*0.92)} mm at ${d.ys.map(y=> r0(y)).join(', ')} mm up, ${r0(d.xC)} mm off centre` : `driver hole Ø${r0(s.frameD*0.92)} mm at ${r0(d.yC)} mm up, ${r0(d.xC)} mm off centre`;
    const r = [{ part:'1 · Baffle', qty:1, a:s.W, b:d.H, thk:s.t, note:[shp, th ? `leans back ${th}°: bevel the bottom edge ${th}°` : ''].filter(Boolean).join('; ') }];
    if(s.wing>0){ const sideL = Math.hypot(d.O.side[1][0] - d.O.side[0][0], d.O.side[1][1] - d.O.side[0][1]), wt = obWing(s, d.O.sideTop, d.O.sideTop);
      r.push({ part:'2, 3 · Wing', qty:2, a:s.wing, b:sideL, thk:s.t, note:['fixed to the baffle\'s back edges, pointing back', s.wShape==='taper' ? `${r0(s.wing)} mm deep at the bottom, ${r0(wt)} mm at the top` : '', s.wShape==='angled' ? `splayed out ${s.wAng}° from straight back: bevel the front edge ${s.wAng}°` : '', th ? `the bottom edge slopes up ${Math.round(s.wing*Math.cos(s.wShape==='angled' ? (s.wAng || 0)*Math.PI/180 : 0)*Math.tan(th*Math.PI/180))} mm towards the back, so it stands flat` : ''].filter(Boolean).join('; ') }); }
    if(s.bot){ const D = obPlateD(s, d.O.sideTop), wa = s.wing > 0 && s.wShape==='angled' ? Math.max(0, Math.min(60, s.wAng||0))*Math.PI/180 : 0, hf = d.O.side[0][0] - (s.wing > 0 ? s.t/Math.cos(wa) : 0), hb = hf + Math.min(D, s.wing > 0 ? obWing(s, 0, d.O.sideTop)*Math.cos(wa) : 0)*Math.tan(wa);
      r.push({ part:(s.wing > 0 ? '4' : '2')+' · Bottom plate', qty:1, a:2*Math.max(hf, hb), b:D, thk:s.t, note:[s.wing > 0 ? 'sits on the floor between the wings, against the baffle' : 'sits on the floor behind the baffle', hb > hf + 1 ? `trapezoid: ${r0(2*hf)} mm at the front, ${r0(2*hb)} mm at the back` : '', th ? `front edge bevelled ${th}° to meet the baffle` : ''].filter(Boolean).join('; ') }); }
    return r.concat(mntRows(mntObLayout(s, d), '1 · Baffle', '')).concat(lsdMouth.headRows('ob'), s.twWg && (mntWays('ob') || {}).tw ? (()=>{ const m = wgModel(s), r0 = Math.round; return [{ part:'Waveguide half (3D print)', qty:2, a:r0(m.outer[0]), b:r0(m.outer[1]), thk:'—', note:`${r0(+s.wgL)} mm tall, mouth ${r0(m.mouth[0])} × ${r0(m.mouth[1])} mm, frame pocket ${gFix(m.frame[0], 1)} × ${gFix(m.frame[1], 1)} × ${gFix(m.p, 1)} mm deep; print two from the STL${s.wgHole > 0 ? `; drill Ø3.5 mm on the long axis ${s.wgHole} mm apart (check your tweeter) for M3 clamp screws` : ''}` }]; })() : []); },
  notes(d,s){ const n = []; { const m = obMissing(s), g = m.length && obGuess(s); if(m.length) n.push(['warn', `${escH(s.drvName || 'This driver')} has no ${m.join(' and no ')} entered. The bass curve does not need ${m.length > 1 ? 'them' : 'it'}, but impedance, loudness and the crossover do, so those use an estimate from the cone size (${[!(s.Vas > 0) ? 'V<sub>as</sub> ' + Math.round(g.Vas) + ' L' : '', !(s.Re > 0) ? 'R<sub>e</sub> ' + g.Re + ' Ω' : ''].filter(Boolean).join(', ')}). Enter the maker's values under Driver, or pick the driver in the Library.`]); } { const L = mntObLayout(s, d), au = s.posMode==='custom' && L.warn.some(w=> /overlap/.test(w)) ? (()=>{ try{ const q = Object.assign({}, s, { posMode:'auto' }); return !mntObLayout(q, GT.ob.compute(q)).warn.some(w=> /overlap/.test(w)); }catch(e){ return false; } })() : false; L.warn.forEach(w=>{ const v = mntLv(w); n.push(/overlap/.test(w) && au ? v.slice(0, 2).concat([['Space the drivers apart', o=>{ o.posMode = 'auto'; }]]) : v); }); } wgNotes(d, s, n); if(d.grown > 0.5) n.push(['warn', `${d.N} drivers need ${Math.round(d.H)} mm of baffle, so it is made ${Math.round(d.grown)} mm taller than the Height setting (${s.H} mm). Raise the Height, or use fewer or smaller drivers.`, [`Set Height to ${Math.min(2200, Math.ceil(d.H/5)*5)} mm`, o=>{ o.H = Math.min(2200, Math.ceil(d.H/5)*5); }]]);
    if(d.out.length) n.push(['bad', `${d.out.length===d.N ? (d.N > 1 ? 'The drivers run' : 'The driver runs') : d.out.length + ' of the drivers run'} past the edge of the ${({ taper:'tapered', round:'rounded', arch:'arched' })[s.shape] || ''} baffle: widen it, move the drivers down or ${s.shape==='taper' ? 'widen the top' : 'change the shape'}.`, ['Widen to fit', o=>{ const v = gSeek(GT.ob, o, 'W', x=> !x.out.length, 1); if(v!=null) o.W = v; }], ['Move them down', o=>{ const v = gSeek(GT.ob, o, 'y', x=> !x.out.length, -1); if(v!=null) o.y = v; }]]);
    if(s.tilt > 0) n.push(['', `Leaning back ${s.tilt}°: the driver axis is ${Math.round(d.aim)} mm above the floor 3 m away (seated ears are about 1000–1100 mm).${s.bot ? '' : ' A leaning baffle needs the bottom plate or feet to stand.'}`]);
    if(s.bot) n.push(['', `Bottom plate ${Math.round(d.O ? obPlateD(s, d.O.sideTop) : s.botD)} mm deep${s.wing > 0 && obPlateD(s, d.O.sideTop) > (s.botD||250) + 0.5 ? ' (as deep as the wings, so they stand on it)' : ''}: it lengthens the path round the bottom edge (counted like a wing).`]);
    if(s.Qts < 0.4) n.push(['warn','A low-Qts driver needs a lot of EQ on an open baffle; Qts 0.5–1 is usual.', ['Pick a higher-Qts driver from the Library', ()=> openOvl('library'), { nav:true }]]); if(d.eq40 > 12) n.push(['warn',`About ${d.eq40.toFixed(0)} dB of boost is needed at 40 Hz. That needs a lot of excursion and amplifier power; use more drivers or a wider baffle.`, s.Nd < 4 ? ['Add a driver', o=>{ o.Nd = +o.Nd + 1; }] : null, s.W < 1500 ? [`Widen to ${Math.min(1500, s.W + 200)} mm`, o=>{ o.W = Math.min(1500, o.W + 200); }] : null, s.wing < 150 ? ['Add 150 mm wings', o=>{ o.wing = 150; }] : null]);
    if(s.Xmax > 0){ const x = obX(d, s), r = x/s.Xmax; n.push([r > 1.5 ? 'bad' : r > 1 ? 'warn' : '', `At ${s.spl} dB (1 m) at 40 Hz the dipole EQ asks each cone for ${x.toFixed(1)} mm: ${r > 1 ? 'past' : 'within'} its Xmax of ${s.Xmax} mm.`, r > 1 && s.Nd < 4 ? ['Add a driver', o=>{ o.Nd = +o.Nd + 1; }] : null, r > 1 ? (s.spl - 20*Math.log10(r) >= 70 ? [`Aim for ${Math.floor(s.spl - 20*Math.log10(r))} dB`, o=>{ o.spl = Math.floor(o.spl - 20*Math.log10(r)); }] : ['Pick a bigger driver from the Library', ()=> openOvl('library'), { nav:true }]) : null]); }
    return n; },
  maths:(d,s)=>`<div class="mth"><h4>Dipole cancellation (v0.526)</h4><p>The back wave leaves at the edge of the baffle, inverted. Straight ahead, the edge is as far from you as the cone is, so that wave is late by the way L from the cone to the edge, once. It is counted over 32 rays all round, with wings and the plate added to L:</p><div class="formula">right, left, up, down = [${d.paths.map(p=> (p*1000).toFixed(0)).join(', ')}] mm, mean L of all rays ${(d.Dm*1000).toFixed(0)} mm
H(f) = | (1 − mean e^(−j2πf·L/c)) · q(f/f_e) |,   f_e = c / (2·L mean) = ${gFix(d.fe,0)} Hz
loudest at ${gFix(d.fpk,0)} Hz, first deep dip near 2·f_e = ${gFix(2*d.fe,0)} Hz when the edge is equally far all round
α = q(0) = D_bass / (2·L mean) = ${gFix(d.De/(2*d.Dm),2)}
below the peak H(f) → π·f·D_bass / c,  D_bass = ${gFix(d.De*1000,0)} mm</div><p>q is what the edge adds by sending sound back across the board. It comes from an exact solve of a round disc, with its bass end set to α. Up to 1.5·f_e this is about 1.5 dB from the 3D solve on flat boards and 3 dB with wings or a base. Above that, use 2D or 3D. Until v0.525 the way was counted twice, out and back: that put the first dip an octave too low and read up to 20 dB too little there.</p><p>Level is relative to the same driver in half space, as on the box tabs. <b>D_bass</b> sets the bass level: the flat outline (with its wings and bottom plate) is split into small vortex-ring panels, air is pushed straight at it, and the pressure jump across the panels is averaged over the cones. A round baffle of radius a gives D_bass = 4a/π at its centre. Lean, the floor and panel thickness are left out.</p></div>
    <div class="mth"><h4>Driver</h4><div class="formula">H_driver = 2nd-order high-pass at Fs = ${s.Fs} Hz, Q = Qts = ${s.Qts}</div></div>${wgMaths(d, s)}`,
  guide:`<ul><li><b>Start from a real layout (v0.430)</b> (in the Baffle section) lays the baffle out around your drivers: tweeter at seated ear height, the top 90 mm above it, width 0.618 of the height, 200 mm wings and a base for the bass, and the woofers low when a midrange sits between them. Then press Optimise, which deepens the wings before it widens the baffle.</li><li><b>Tweeter height (v0.421):</b> a new design puts the tweeter (or a full-range driver) at seated ear height, 1050 mm up, on a 1200 × 740 mm baffle with wings and a base, and keeps it there when you change the bands. Set Driver height yourself and it stays where you put it. <b>Wings and base:</b> the bottom plate is always at least as deep as the wings, so they stand on it. <b>Several woofers:</b> Number of drivers (under Driver) puts that many identical woofers on the baffle; the woofer row says, for example, 4 × name.</li><li>Below the dipole peak the output falls 6 dB/octave, so open baffles need EQ (a shelf) and plenty of excursion.</li><li><b>Bass path</b> is the front-to-back distance that sets the real bass level. It is much shorter than the mean path D, so a wider baffle or deeper wings are what raise it.</li><li>A wider baffle or side wings lowers the peak; an off-centre driver smooths the ripple above it.</li><li>The dipole's figure-of-eight pattern excites fewer side-wall reflections: place it at least 1 m from the front wall.</li><li><b>Tweeter waveguide</b> (open-back tweeters such as the GRS PT2522-4): two identical 3D-printed halves clamp the tweeter, so the front and back waves are both shaped and the dipole keeps its side null. Measure your tweeter's radiating window and frame first, mount it long axis vertical, check the notes (pattern control, on-axis gain to pad out, the front-to-back notch near the crossover, fit on your bed), then Export STL and print two. Graph → Tweeter + waveguide shows the estimated on-axis response.</li></ul>`,
  useDriver(r, s){ if(!(r.Fs>0 && r.Qts>0)) return 'This driver needs Fs and Qts.'; s.Fs = +(+r.Fs).toPrecision(4); s.Qts = +(+r.Qts).toPrecision(4); if(r.Sd>0) s.Sd = +(+r.Sd).toFixed(0); if(r.Xmax>0) s.Xmax = +(+r.Xmax).toPrecision(3); if(r.frameD>0) s.frameD = Math.round(r.frameD); ['Re', 'Le', 'Vas', 'Qes', 'Pe'].forEach(k=>{ s[k] = r[k] > 0 ? +(+r[k]).toPrecision(4) : 0; }); drvHoles(drvRefFill(r), s); s.drvName = (typeof libLabel==='function' ? libLabel(r) : r.name) || r.name; return null; },   // v0.471 the crossover needs these for two or more woofers
  tests:[ ['Open baffle: the way to the edge of a square board is that of the square, and it is loudest where an exact disc of that size is', ()=>{ const s = Object.assign({}, GT.ob.defaults, { W:686, H:686, y:343, x:0, wing:0, bot:false, frameD:100 }); const d = GT.ob.compute(s), L = 0.343*4/Math.PI*Math.log(1 + Math.SQRT2); return Math.abs(d.paths[0] - 0.343) < 1e-6 && Math.abs(d.Dm/L - 1) < 0.003 && Math.abs(d.fpk*2*L/343 - 0.72) < 0.05 ? '' : `${d.paths[0]}, ${d.Dm.toFixed(4)} vs ${L.toFixed(4)}, ${d.fpk.toFixed(1)}`; }],
          ['Open baffle: several drivers are stacked on the baffle, inside it, and the response is their average', ()=>{ const s = Object.assign({}, GT.ob.defaults, { Nd:3, H:1200, y:600 }); const d = GT.ob.compute(s), one = { Dm:d.ys.reduce((a, y)=> a + GT.ob.compute(Object.assign({}, s, { Nd:1, y })).Dm, 0)/3 };
            const inside = d.ys.every(y=> y >= s.frameD/2 - 1e-9 && y <= s.H - s.frameD/2 + 1e-9), spaced = d.ys.every((y, i)=> !i || Math.abs(y - d.ys[i-1] - (s.frameD + 15)) < 1e-9), centred = Math.abs(d.yC - 600) < 1e-9;
            return d.N===3 && inside && spaced && centred && Math.abs(d.Dm - one.Dm) < 1e-9 ? '' : `ys ${d.ys.join(',')}, Dm ${d.Dm} vs ${one.Dm}`; }],
          ['Open baffle: four 310 mm drivers on a 1000 mm baffle get a taller baffle and never overlap', ()=>{ const s = Object.assign({}, GT.ob.defaults, { Nd:4, H:1000, y:350 }); const d = GT.ob.compute(s);
            const gap = d.ys.every((y, i)=> !i || y - d.ys[i-1] >= s.frameD), inside = d.ys[0] - s.frameD/2 >= 0 && d.ys[3] + s.frameD/2 <= d.H; return gap && inside && d.H > 1000 && !d.out.length ? '' : `H ${d.H}, ys ${d.ys.map(Math.round)}`; }],
          ['Open baffle: a tapered top shortens the side paths, a bottom plate lengthens the bottom path', ()=>{ const b = Object.assign({}, GT.ob.defaults, { W:1000, y:700, H:1000, wing:0, bot:false }); const r = GT.ob.compute(b), t = GT.ob.compute(Object.assign({}, b, { shape:'taper', topW:50 })), p = GT.ob.compute(Object.assign({}, b, { bot:true, botD:300 }));
            return t.paths[0] < r.paths[0] - 0.01 && Math.abs(p.paths[3] - r.paths[3] - 0.3) < 1e-9 ? '' : `taper ${t.paths[0]} vs ${r.paths[0]}, plate ${p.paths[3]} vs ${r.paths[3]}`; }],
          ['Open baffle: every shape leaning back with wings and a plate stands on the floor', ()=>{ const bad = []; ['rect','taper','round','arch'].forEach(shape=> ['straight','taper','angled'].forEach(wShape=>{ const s = Object.assign({}, GT.ob.defaults, { shape, wShape, tilt:12, wing:200, wAng:25, bot:true, botD:300 }); const d = GT.ob.compute(s), g = new THREE.Group(); GT.ob.draw(g, d, s); g.updateMatrixWorld(true);
              let lo = Infinity; const v = new THREE.Vector3(); g.traverse(c=>{ if(!c.isMesh) return; const p = c.geometry.attributes.position; for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p, i).applyMatrix4(c.matrixWorld); lo = Math.min(lo, v.y); } }); if(!(lo > -1)) bad.push(`${shape}/${wShape} ${lo.toFixed(1)}`); })); return bad.length ? 'below the floor: ' + bad.join(', ') : ''; }] ],
};

// ---- v0.421 a compression driver at the back of a horn on top of the box (flush with the front), as on the House Party speaker ----
function hnDraw(g, d, s, id){ if(!hnOn(id) || !d || !d.box) return; const x = GT.xo.s, b = d.box, W = +x.hnW, H = +x.hnH, L = +x.hnL, FW = +x.hnFW, FH = +x.hnFH, FT = +x.hnFT, th = +x.hnTh, DO = +x.hnDO, DL = +x.hnDL, zF = b.D/2, y0 = b.H + 5, cy = y0 + FH/2;
  const grp = new THREE.Group(); grp.userData.hornTop = true; const op = Math.max(0.6, APP.panelOp), pm = new THREE.MeshStandardMaterial({ color:0x9aa1ab, roughness:0.95, transparent:op < 1, opacity:op, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1 }), dm = new THREE.MeshStandardMaterial({ color:0x3a3f47, roughness:0.7, metalness:0.2 });
  const zt = zF - L, mo = lsdMouth.on(x, 't'); if(mo) lsdMouth.skin(grp, mo, 0, cy, zF, 30); else {   // v0.516 the horn from the Front line, in its own shape
  const sh = new THREE.Shape([new THREE.Vector2(-FW/2, -FH/2), new THREE.Vector2(FW/2, -FH/2), new THREE.Vector2(FW/2, FH/2), new THREE.Vector2(-FW/2, FH/2)]), hole = new THREE.Path([new THREE.Vector2(-W/2, -H/2), new THREE.Vector2(-W/2, H/2), new THREE.Vector2(W/2, H/2), new THREE.Vector2(W/2, -H/2)]); sh.holes.push(hole);
  const fl = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth:FT, bevelEnabled:false }), pm); fl.position.set(0, cy, zF - FT); fl.userData.hornFlange = true; gEdges(fl, grp); grp.add(fl);
  const zm = zF - FT, v = [[-W/2, -H/2, zm], [W/2, -H/2, zm], [W/2, H/2, zm], [-W/2, H/2, zm], [-th/2, -th/2, zt], [th/2, -th/2, zt], [th/2, th/2, zt], [-th/2, th/2, zt]], pos = []; v.forEach(p=> pos.push(p[0], cy + p[1], p[2]));
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex([0,1,5, 0,5,4, 1,2,6, 1,6,5, 2,3,7, 2,7,6, 3,0,4, 3,4,7]); bg.computeVertexNormals();
  const hm = new THREE.Mesh(bg, pm); hm.userData.hornBody = true; gEdges(hm, grp); grp.add(hm); }
  const dv = new THREE.Mesh(new THREE.CylinderGeometry(DO/2, DO/2, DL, 32), dm); dv.rotation.x = Math.PI/2; dv.position.set(0, cy, zt - DL/2); dv.userData.hornDriver = true; grp.add(dv);
  const mg = new THREE.Mesh(new THREE.CylinderGeometry(DO*0.36, DO*0.36, DL*0.5, 32), dm); mg.rotation.x = Math.PI/2; mg.position.set(0, cy, zt - DL - DL*0.25); grp.add(mg);
  g.add(grp); }
['sealed','ported'].forEach(id=>{ const t = GT[id]; if(!t || t._hnWrap) return; t._hnWrap = 1; const dr = t.draw; t.draw = function(g, d, s){ dr.call(this, g, d, s); try{ hnDraw(g, d, s, id); if(d && d.box) lsdMouth.headsDraw(g, id, d); }catch(e){ try{ lsdLog('horn on top', e, true); }catch(x){} } }; });

['sealed','ported'].forEach(id=>{ const t = GT[id]; if(!t || t._hnDoc) return; t._hnDoc = 1; t.guide += '<ul><li><b>Compression driver on a horn (v0.421):</b> under Tweeter, switch on Compression driver on a horn, on top of the box. The driver leaves the baffle and sits at the back of the horn (or waveguide) on top of the box, flush with the front, so the woofer moves up the baffle. Enter the horn from its datasheet: mouth, depth, flange and throat. It is drawn for the model and the sizes only; the response and crossover still come from the tweeter\'s own data.</li></ul>'; });
{ const m0 = GT.ob.maths; GT.ob.maths = (d, s)=> m0(d, s) + '<div class="mth"><h4>Start from a real layout (v0.430)</h4><div class="formula">H = ear height + ½·tweeter flange + 90 mm;  W = 0.618·H;  wings ≥ 200 mm, half as deep at the top;  low woofer: bottom edge 70 mm up</div><p>The four edge paths are measured from the woofer where it really sits, also after you place it by hand.</p></div><div class="mth"><h4>Tweeter height and the base (v0.421)</h4><div class="formula">y_driver block = ear height 1050 mm − (top driver centre above the block centre);  plate depth = max(plate depth set, wing depth at the floor × cos(wing angle))</div><p>The height of the driver block is worked out so the tweeter (or a full-range driver) lands at seated ear height; it follows the number of bands until Driver height is set by hand. The bottom plate is never shallower than the wing floor edge, so the wings stand on it.</p></div>'; }
