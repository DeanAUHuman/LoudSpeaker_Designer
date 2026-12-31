// ---- v0.388 phones and tablets: a readout that does not fit across the 3D view is hidden instead of running off the edge (it is still in Checks)
function hudGap(h){ const c = document.getElementById('hs-cell'); if(h.style.marginTop) h.style.marginTop = ''; if(!c || !c.offsetWidth || !h.offsetParent || window.innerWidth > 900 || /lh-/.test(h.className)) return; const a = c.getBoundingClientRect(), b = h.getBoundingClientRect(), z = b.width/(h.offsetWidth || 1) || 1; if(a.top < b.top && a.bottom > b.top - 2 && a.right > b.left && a.left < b.right) h.style.marginTop = Math.ceil((a.bottom + 3 - b.top)/z) + 'px'; }
function hudFit(h){ if(!h) return; hudGap(h); const st = [...h.querySelectorAll(':scope > .stat')]; st.forEach(x=> x.classList.remove('hud-cut')); if(window.innerWidth > 900 || !h.offsetParent) return;
  const R = h.getBoundingClientRect().right; st.forEach(x=>{ if(x.offsetParent && x.getBoundingClientRect().right > R + 0.5) x.classList.add('hud-cut'); }); }
function hudFitAll(){ document.querySelectorAll('.g-hud, #hud, #meh-hud').forEach(hudFit); }
// ---- v0.388 show / hide switches on the headings whose part is drawn on the 3D model
var EYE_MAP = { sealed:{ Box:['showVol'], Stuffing:['showStuff'] }, ported:{ Box:['showVol'], Lining:['showStuff'] }, print:{ Box:['showVol'], Lining:['showStuff'], Printing:['showParts'] }, tl:{ Stuffing:['tlStuff'] } };
var EYE_NAME = { showVol:'the air colour', showStuff:'the stuffing and lining', tlStuff:'the stuffing', showDrv:'the drivers', showParts:'the printed parts', showDims:'the dimensions' };
function eyeKeys(sec, tab){ if(!sec || sec.dataset.borrow) return null; const ti = sec.classList.contains('flow-link') ? '' : flowTitle(sec);
  const m = EYE_MAP[tab]; return m && m[ti] ? m[ti] : null; }
function eyeOn(k){ return k==='tlStuff' ? !!(typeof state!=='undefined' && state.showStuffing) : APP[k]!==false; }
function eyeTip(keys, on){ return (on ? 'Hide ' : 'Show ') + EYE_NAME[keys[0]] + ' on the 3D model'; }
function eyeSync(){ try{ document.querySelectorAll('[data-gv="dims"]').forEach(b=>{ const on = APP.showDims!==false; b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); }); }catch(e){}
  const tab = window.appTab, sp = typeof flowPane==='function' ? flowPane(tab) : null; if(!sp) return;
  sp.querySelectorAll(':scope > section.grp > h2').forEach(h=>{ const keys = eyeKeys(h.parentElement, tab); let e = h.querySelector(':scope > .h2-eye');
    if(!keys){ if(e) e.remove(); return; }
    if(!e){ e = document.createElement('label'); e.className = 'h2-eye'; e.innerHTML = '<input type="checkbox"><span class="eye-tr"></span>'; const tp = h.querySelector(':scope > .tip'); if(tp) tp.after(e); else { const sum = h.querySelector(':scope > .h2-sum, :scope > .h2-drv, :scope > .chev'); h.insertBefore(e, sum && sum.classList.contains('chev') ? null : sum); } }
    e.dataset.keys = keys.join(' '); const on = keys.every(eyeOn), inp = e.querySelector('input'); inp.checked = on; const tip = eyeTip(keys, on); e.dataset.tip = tip; inp.setAttribute('aria-label', tip); e.title = ''; });
  sp.querySelectorAll('.dim-eye').forEach(e=>{ const on = eyeOn('showDims'), inp = e.querySelector('input'), tip = (on ? 'Hide' : 'Show') + ' the sizes on the model'; inp.checked = on; e.dataset.tip = tip; inp.setAttribute('aria-label', tip); e.closest('.field').hidden = !['sealed','ported'].includes(tab); });   // v0.392
  sp.querySelectorAll('.drv-eye').forEach(e=>{ const on = eyeOn('showDrv'), inp = e.querySelector('input'), tip = eyeTip(['showDrv'], on); inp.checked = on; e.dataset.tip = tip; inp.setAttribute('aria-label', tip); e.closest('.field').hidden = !['sealed','ported','ob','print','tl'].includes(tab); }); }   // v0.391 under Bands
function eyeSet(keys, on){ keys.forEach(k=>{ if(k==='tlStuff'){ state.showStuffing = on; const c = $('chk-stuffing'); if(c) c.checked = on; } else APP[k] = on; });
  document.querySelectorAll('[data-app]').forEach(el=>{ if(el.type==='checkbox' && keys.includes(el.dataset.app)) el.checked = on; });
  appApply(); const t = GT[window.appTab]; if(window.appTab==='tl'){ try{ refresh(); }catch(e){} } else if(t && t.scene) gDraw(t); eyeSync(); }
document.addEventListener('click', e=>{ const l = e.target.closest && e.target.closest('.h2-eye'); if(l) e.stopPropagation(); }, true);
document.addEventListener('change', e=>{ const i = e.target.closest && e.target.closest('.h2-eye input, .drv-eye input, .dim-eye input'); if(!i) return; const l = i.closest('.h2-eye, .drv-eye, .dim-eye'); eyeSet(l.dataset.keys.split(' '), i.checked); });
// ---- v0.388 wall lining drawn inside the box: light blue panels on the walls it covers, at its real thickness (the woofer's chamber)
var LIN_COL = 0x9fd6f2;
function gLining(g, b, t, s){ const L = linModel(s); if(!L.on || APP.showStuff===false) return 0; const th = Math.max(2, Math.min(L.th, 80)), pr = boxProfile(b), P = pr.pts, n = P.length, map = boxMap(pr, t);
  const sg = polyArea(P) > 0 ? 1 : -1, P2 = polyOffset(P, -th), cov = L.cov, mat = new THREE.MeshStandardMaterial({ color:LIN_COL, roughness:1, transparent:true, opacity:Math.min(0.8, 0.35 + 0.6*(APP.panelOp || 0.35)), depthWrite:false, side:THREE.DoubleSide });
  const ln = new THREE.LineBasicMaterial({ color:0x4f9cc4, transparent:true, opacity:0.55 }); let k = 0;
  const l0 = pr.axis==='y' ? (b.wY0 || 0) : (pr.axis!=='y' ? -pr.len/2 : 0), l1 = pr.axis==='y' ? (b.hW ? (b.wY0 || 0) + b.hW : pr.len) : l0 + pr.len;
  const add = geo=>{ const m = new THREE.Mesh(geo, mat); m.renderOrder = 3; m.userData.lining = true; g.add(m); const e = new THREE.LineSegments(lsdEdges(geo, 20), ln); e.userData.lining = true; g.add(e); k++; };
  if(ownBox(b)){ ownLining(b, t, th, cov, add); return k; }
  const want = kd=> kd==='back' || (cov!=='back' && ['sideL','sideR','facetL','facetR','rearL','rearR'].includes(kd)) || (cov==='all' && (kd==='top' || kd==='bottom' || kd==='corner'));
  for(let i=0;i<n;i++){ const kd = pr.kind[i]; if(!want(kd)) continue; const i2 = (i+1)%n; add(gPrismGeo([P[i], P[i2], P2[i2], P2[i]], l0, l1, map)); }
  const caps = pr.axis==='x' ? cov!=='back' : pr.axis==='z' ? false : cov==='all'; if(pr.axis==='z') add(gPrismGeo(P2, l0, l0 + th, map));   // the ends of the prism: the side panels of a sloped box, the top and bottom of an upright one
  if(caps){ add(gPrismGeo(P2, l0, l0 + th, map)); add(gPrismGeo(P2, l1 - th, l1, map)); }
  return k; }
// the lining in the cut list: one row per lined wall, sized to the inside of the box
function linRows(d, s){ const L = linModel(s), b = d && d.box; if(!L.on || !b) return []; if(ownBox(b)) return ownLinRows(b, L); const th = Math.round(L.th), pr = boxProfile(b), P = pr.pts, n = pr.pts.length, run = pr.axis==='y' ? (b.hW || pr.len) : pr.len, nm = L.name.charAt(0).toUpperCase() + L.name.slice(1);
  let tight = false; const rows = [], tally = {}, want = kd=> kd==='back' || (L.cov!=='back' && ['sideL','sideR','facetL','facetR','rearL','rearR'].includes(kd)) || (L.cov==='all' && (kd==='top' || kd==='bottom'));
  const label = { back:'back', sideL:'sides', sideR:'sides', facetL:'sides', facetR:'sides', rearL:'sides', rearR:'sides', top:'top and bottom', bottom:'top and bottom' };
  for(let i=0;i<n;i++){ const kd = pr.kind[i]; if(!want(kd)) continue; const i2 = (i+1)%n, w = Math.hypot(P[i2][0] - P[i][0], P[i2][1] - P[i][1]) - (kd==='back' ? 0 : th); if(Math.round(w) < 1 || Math.round(run) < 1){ tight = true; continue; }   // v0.529 the lining of the back fills the depth: nothing is left for this wall
    const key = label[kd] + '|' + Math.round(w);
    if(tally[key]) tally[key].qty++; else rows.push(tally[key] = { part:'Lining · ' + label[kd], qty:1, a:Math.round(w), b:Math.round(run), thk:th, note:`${nm}, glued or stapled to the inside` }); }
  if(pr.axis==='z' && b.w > 1) rows.unshift({ part:'Lining · back', qty:1, a:Math.round(b.w), b:Math.round(b.hW || b.h), thk:th, note:`${nm}: trim to the shape of the panel` });
  const caps = pr.axis==='x' ? L.cov!=='back' : pr.axis==='z' ? false : L.cov==='all';
  if(caps){ const xs = P.map(q=> q[0]), ys = P.map(q=> q[1]); const ca = Math.max(...xs) - Math.min(...xs) - th, cb = Math.max(...ys) - Math.min(...ys) - (pr.axis==='x' ? th : 2*th); if(Math.round(ca) < 1 || Math.round(cb) < 1) tight = true; else rows.push({ part:'Lining · ' + (pr.axis==='x' ? 'sides' : 'top and bottom'), qty:2, a:Math.round(Math.max(...xs) - Math.min(...xs) - th), b:Math.round(Math.max(...ys) - Math.min(...ys) - (pr.axis==='x' ? th : 2*th)), thk:th, note:`${nm}: trim to the shape of the panel` }); }
  if(tight || (b.d > 0 && L.th >= b.d)) rows.forEach(r=>{ if(/back$/.test(r.part)) r.note += `; CHECK: ${th} mm is too thick for this box, ${Math.round(b.w)} × ${Math.round(b.d)} mm inside (width × depth): use a thinner lining`; });
  return rows; }
// ---- v0.388 3D print: several drivers on the flat front of a box shape (square-edge, rounded-edge, tapered), stacked in the order set under Type & Elements
var PRT_FLAT = ['own','sq','rbox','taper','hour'];
var PRT_SZ = { compact:{ q:1.0, v:0.7, fb:1.1, n:'Compact' }, bal:{ q:0.707, v:1, fb:1, n:'Balanced' }, max:{ q:0.6, v:1.4, fb:0.85, n:'Max bass' } };
// the print keeps its own list of drivers (s.seq), taken from Type & Elements whenever it is the speaker, so its shape never depends on which view is open
function prtSeqSync(s){ try{ if(s && typeof FLOW!=='undefined' && FLOW && FLOW.ready && FLOW.spk==='print') s.seq = drvSeq('print').slice(); }catch(e){} }
function prtSeq(s){ return s && Array.isArray(s.seq) && s.seq.length ? s.seq : ['w']; }
function prtStack(s, rh, fh, fw){ const seq = PRT_FLAT.includes(s.shape) && prtFam(s)==='enc' ? prtSeq(s) : ['w']; if(seq.length < 2) return { hy:s.dy, extra:[] };
  if(s.vent==='wall' || s.vent==='line') return { hy:s.dy, extra:[], dropped:true };   // a channel in the wall takes one driver for now: the others are left off, and a note says so
  const it = seq.map(r=>{ if(r==='w') return { role:'w', cut:2*rh, od:Math.max(2*rh + 8, +s.frameD || 0) }; const D = mntUpDrv(r); return { role:r, cut:D.cut, od:Math.max(D.od, D.cut + 8), tw:!!D.tw, dome:D.dome }; });
  const gap = 10, need = it.reduce((a, q)=> a + q.od, 0) + gap*(it.length - 1) + 10, wide = it.find(q=> q.cut + 10 > fw);
  if(wide) return { err:`The ${DRV_ROLES[wide.role].toLowerCase()} cut-out (Ø${Math.round(wide.cut)} mm) is wider than the flat front (${Math.floor(fw)} mm): make the box wider.`, need };
  if(need > fh) return { err:`The front is too short for ${it.length} drivers: they need ${Math.ceil(need)} mm of flat front, it has ${Math.floor(fh)} mm. Make the box taller, or pick Size: Max bass.`, need };
  let y = Math.min(fh/2 - 5, need/2 - 5 + (+s.dy || 0)); y = Math.max(y, -fh/2 + 5 + need - 10);
  it.forEach(q=>{ y -= q.od/2; q.y = y; y -= q.od/2 + gap; });
  return { need, hy:it.find(q=> q.role==='w').y, extra:it.filter(q=> q.role!=='w').map(q=> ({ x:0, y:q.y, r:q.cut/2, od:q.od, role:q.role, tw:q.tw, dome:q.dome })) }; }
// a port candidate on the front must clear every other driver hole
function prtClear(c, extra, ex, ey){ return !(extra || []).some(h=> Math.abs(c[0] - h.x) < ex + h.r + 4 && Math.abs(c[1] - h.y) < ey + h.r + 4); }
function prtWaysSize(){ try{ if(FLOW.spk!=='print') return; const P = GT.print; if(!PRT_SZ[P.s.size] || P.compute(Object.assign({}, P.s)).ok) return; prtSizeApply(P.s);   /* v0.537 a box that still holds its drivers keeps its size */ P.lastFix = null; gChanged(P); gRefresh(P); clearTimeout(P.timer); gDraw(P); gFrame(P); }catch(e){ if(window.lsdLog) lsdLog('print size', e); } }
// Size: Compact / Balanced / Max bass size the shape for the driver; Custom is whatever was set by hand
function prtSizeApply(s){ prtSeqSync(s); const f = PRT_SZ[s.size]; if(!f || prtFam(s)!=='enc') return '';
  if(s.vent && s.vent!=='none'){ s.vFb = +(0.42*s.Fs*Math.pow(s.Qts, -0.9)*f.fb).toFixed(1); if(prtSizeOnce(s)) return GT.print.cmpMsg = f.n + ': ' + GT.print.cmpMsg; }
  else s.cQ = +Math.max(f.q, s.Qts*1.08).toFixed(2);
  let msg = '';
  if(PRT_FLAT.includes(s.shape) && (prtSeq(s).length > 1 || s.shape==='hour')){ msg = prtSizeStacked(s); }   // several drivers: tall enough for them, as wide and deep as the air needs
  else if(!PRT_FLAT.includes(s.shape) && prtMany(s)) msg = prtSizeCurved(s);
  else { const r = prtCompact(s); Object.assign(s, r.set); msg = r.msg ? r.msg.replace(/^Made as small as it can be: /, '') : ''; }
  GT.print.cmpMsg = msg ? f.n + ': ' + msg : ''; return msg; }
// the air a design wants: sealed for its Qtc, vented for QB3 (times the Size factor), less what the stuffing adds
function prtTargetV(s){ const fill = prtFillK(s);
  if(s.vent==='none') return s.cQ > s.Qts*1.02 ? s.Vas/(Math.pow(s.cQ/s.Qts, 2) - 1)/fill : NaN;
  return 15*s.Vas*Math.pow(s.Qts, 2.87)/fill*((PRT_SZ[s.size] || {}).v || 1); }
function prtSizeStacked(s){ const Vt = prtTargetV(s); if(!(Vt > 0)) return `this driver's Qts (${s.Qts}) is above the target Qtc (${s.cQ}), so no closed box reaches it.`;
  const st = s.shape==='hour' ? prtStackH(s, prtCutD(s)/2, { w:1e6, h:1e6 }) : prtStack(s, prtCutD(s)/2, 1e6, 1e6), Re = s.shape==='sq' ? 1 : Math.min(s.Rr || 0, 120); s.H = Math.min(900, Math.max(80, Math.ceil((st.need || 0) + 2*Re + 4), s.shape==='hour' ? Math.ceil(2*(+s.frameD || 100)) : 0));
  const w0 = s.W, d0 = s.Dp, trial = k=>{ const t = Object.assign({}, s, { W:Math.max(80, Math.round(w0*k)), Dp:Math.max(60, Math.round(d0*k)), det:'lo' }); if(t.W > 700 || t.Dp > 800) return { ok:false, t };
    let G; try{ G = prtGeometry(t); }catch(e){ return { ok:false, t }; } if(!G || G.err || !G.mesh || (G.vent && G.vent.short)) return { ok:false, t, err:G && G.err }; return { ok:G.cavity/1e6 >= Vt, t, G }; };
  let hi = 1, r = trial(hi); for(let i=0;i<12 && !r.ok;i++){ hi *= 1.25; r = trial(hi); } if(!r.ok) return `no size up to the limits holds the ${gFix(Vt, 1)} L with ${prtSeq(s).length} drivers on the front.`;
  let lo = 0.05; for(let i=0;i<30;i++){ const m = (lo + hi)/2; if(trial(m).ok) hi = m; else lo = m; } let b = trial(hi); s.W = b.t.W; s.Dp = b.t.Dp;
  if(b.G.cavity/1e6 > Vt*1.03){ const dMin = Math.max(60, Math.round(0.45*(+s.frameD || 100))), dep = D=>{ const t = Object.assign({}, s, { Dp:D, det:'lo' }); let G; try{ G = prtGeometry(t); }catch(e){ return null; } return G && !G.err && G.mesh && !(G.vent && G.vent.short) ? G : null; };   // as narrow as the woofer allows: take the rest off the depth
    let a = dMin, z = s.Dp; const Ga = dep(a); if(Ga && Ga.cavity/1e6 >= Vt){ s.Dp = a; b = { G:Ga }; } else { for(let i=0;i<26;i++){ const m = (a + z)/2, G = dep(m); if(G && G.cavity/1e6 >= Vt) z = m; else a = m; } s.Dp = Math.round(z); b = { G:dep(s.Dp) || b.G }; } }
  return `${s.W} × ${s.H} × ${s.Dp} mm holds ${gFix(b.G.cavity/1e6, 2)} L (needs ${gFix(Vt, 2)} L), tall enough for all ${prtSeq(s).length} drivers`.replace('all 1 drivers', 'the driver') + (b.G.cavity/1e6 > Vt*1.1 ? ': the front has to be this big for them, so the box is bigger than the driver needs.' : '.'); }
// the woofer goes with you between sheet boxes and the 3D print
// (back from the print only when you picked a different driver there, so a print left over from before never overwrites the box's woofer)
function encCarry(from, to){ try{ const a = GT[from], b = GT[to], P = GT.print; if(!a || !b || !b.useDriver || !a.s.drvName) return false;
  if(from==='print' && !P._userDrv) return false; let moved = false; if(a.s.drvName!==b.s.drvName){ ENC_CARRY = true; try{ drvCarry(a.s, to, true); } finally{ ENC_CARRY = false; } moved = true; } P._userDrv = false; return moved; }
  catch(e){ if(window.lsdLog) lsdLog('carry driver', e); return false; } }
var ENC_CARRY = false;
// a driver picked on the print goes back to the box with you
{ const u0 = GT.print.useDriver; GT.print.useDriver = function(r, s){ const e = u0.apply(this, arguments); if(!ENC_CARRY && !e && window.appTab==='print') GT.print._userDrv = true; return e; }; }
function prtDrvSig(s){ const q = prtSeq(s); return q.length < 2 ? '' : q.map(r=> r==='w' ? 'w' : r + (mntXo(r).od || 0) + '/' + (mntXo(r).cut || 0)).join(','); }
// the print's notes about its drivers: curved shapes hold one driver; a midrange in the woofer's air needs its own back
function prtDrvNotes(d, s, n){ let w; try{ w = mntWays('print'); }catch(e){ return; } if(!w || !w.tw || !d.ok) return; const fam = prtFam(s); if(fam!=='enc' && fam!=='line') return;
  const miss = `this ${FLOW.ways}-way is modelled with the woofer only, so the tweeter${w.mid ? ' and midrange are' : ' is'} missing from the model and the print.`;
  if(d.G && d.G.dropped){ n.push(['bad', 'A port or line inside the wall takes one driver for now: ' + miss, ['Use a round port', o=>{ o.vent = 'round'; }], ['Make it sealed', o=>{ o.vent = 'none'; }]]); return; }
  if(fam==='line'){ const nm = (PRT_SHAPES.find(r=> r[0]===s.shape) || [0, 0, 'This shape'])[2].split(' (')[0];
    n.push(['bad', `${nm} is one tube, for one driver: ` + miss, ['Use the square-edge box', o=>{ o.shape = 'sq'; o.size = o.size || 'bal'; }], ['Make it 1-way', ()=> flowSetWays(1), { nav:true }]]); return; }
  if(w.mid) n.push(['warn', 'The midrange shares the woofer\'s air in this printed box: give it a sealed back cup (or pick a midrange with a sealed back), or the woofer\'s pressure moves its cone.']); }
{ const c0 = GT.print.cut; GT.print.cut = (d, s)=> c0(d, s).concat(prtLinRows(d, s)); }   // v0.389 the lining in the parts list
GT.print.onSet = (k, s, prev)=>{ if(k==='linMat') s.lining = s.linMat==='none' ? 'none' : 'lined'; if(k==='size' && s.size!==prev && s.size!=='custom') prtSizeApply(s); if(['D','W','H','Dp','Lk','tk'].includes(k)) s.size = 'custom'; };   // v0.388 Size
// v0.469 the horns take the driver you are using. One nobody has sized yet is sized for it; a horn of your own stays as it is
var HORN_SIZES = { fh:['L','S1','S2','N','xd','Vc','W','fT','t'], th:['fold','L','S1','S5','xd','W','fT','t'], bp:['ord','Vr','Vf','Fbf','Fbr','pT','Dpf','Npf','sHf','Dpr','Npr','sHr','W','D','t','fT'] };
function hornFit(id, s){ if(id==='bp'){ s.fT = Math.max(20, Math.min(100, Math.round(s.Fs*1.25))); const o = bpFit(s); if(o) Object.assign(s, o); return !!o; } if(id==='th' && s.Sd > 650 && s.Sd < 1100) return false;   // a 15 inch fits the SS15 box
  s.W = Math.max(id==='th' ? 200 : 300, Math.ceil((mntDrv(mntBox(s), '').od + 2*s.t + 20)/5)*5); const f0 = Math.max(s.fT, Math.round(s.Fs*1.1)); let ok = false;
  for(let i=0;i<6 && !ok;i++){ s.fT = Math.min(100, Math.round(f0*Math.pow(1.2, i))); if(id==='fh') ok = fhSize(s); else { const o = thFit(s); if(o){ Object.assign(s, { fold:'u', L:o.L, S1:o.S1, S5:o.S5, xd:o.xd }); ok = true; } } }
  return ok; }
function hornForDrv(id){ const T = GT[id], s = T && T.s, K = HORN_SIZES[id]; if(!s || !K || K.some(k=> s[k]!==T.defaults[k])) return false; const ok = hornFit(id, s); if(ok){ T.lastFix = null; gChanged(T); } return ok; }
// a planar waveguide is drawn for a flat membrane: it carries your tweeter's name only when that is one
var wgPlanar = n=> /planar|\bamt\b|air.?motion|ribbon|\bneo ?\d|pt2522|pt-?mini/i.test(n || '');
function wgFor(s){ const n = GT.xo ? GT.xo.s.tName || '' : ''; s.wgName = wgPlanar(n) ? n : ''; if(/pt2522/i.test(n)) Object.assign(s, { wgTW:18, wgTH:50, wgFW:89.3, wgFH:67.5, wgFT:9.4, wgHole:79 }); }
{ const o0 = GT.print.onSet; GT.print.onSet = (k, s, prev)=>{ o0(k, s, prev); if(k==='thr') hornMin(s); if(k==='shape'){ if(s.shape==='pwg' && prev!=='pwg') wgFor(s); if(s.shape!==prev){ GT.print.first = true; if(prtFam(s)==='enc' && PRT_SZ[s.size]){ let ok = false; try{ ok = GT.print.compute(Object.assign({}, s)).ok; }catch(e){} if(!ok) prtSizeApply(s); } } } }; }
// ---- v0.389 the 3D print's lining (it replaced the None / Some / Full stuffing): the same material, thickness and walls as a sheet box
function prtFillK(s, VbL){ const L = linModel(Object.assign({}, s, { Vb:Math.max(0.5, VbL || +s.Vas || 10) })); return L.on ? L.gain : 1; }
function prtLinMigrate(s){ if(s.linMat!==undefined) return false; const f = s.fill; s.linMat = f==='some' || f==='full' ? 'dacron' : 'none'; s.linT = 25; s.linC = f==='full' ? 'all' : 'bs'; s.lining = s.linMat==='none' ? 'none' : 'lined'; return true; }
// drawn as light blue panels on a box shape, or a thin light blue layer inside a curved one
function prtLiningDraw(g, d, s, off){ const cv = d.G.cav, L = linModel(s); if(!cv || d.G.fam!=='enc' || !L.on || APP.showStuff===false) return 0;
  const th = Math.max(2, Math.min(L.th, 60)), mat = new THREE.MeshStandardMaterial({ color:LIN_COL, roughness:1, transparent:true, opacity:Math.min(0.8, 0.35 + 0.6*(APP.panelOp || 0.35)), depthWrite:false, side:THREE.DoubleSide });
  if(cv.kind==='rev'){ const P = cv.prof.filter(q=> q[0] >= 0); if(P.length < 2) return 0; const pts = P.map(q=> new THREE.Vector2(Math.max(0.5, q[0] - th/2), q[1]));
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat); m.rotation.x = -Math.PI/2; m.position.set(off[0], off[1], off[2]); m.renderOrder = 3; m.userData.lining = true; g.add(m); return 1; }
  const S = cv.secs, z0 = S[0].z, z1 = S[S.length-1].z, at = z=>{ for(let i=1;i<S.length;i++) if(S[i].z >= z){ const f = (z - S[i-1].z)/Math.max(1e-9, S[i].z - S[i-1].z); return { w:S[i-1].w + (S[i].w - S[i-1].w)*f, h:S[i-1].h + (S[i].h - S[i-1].h)*f }; } return null; };
  const mid = at((z0 + z1)/2) || S[0], sub = new THREE.Group(); if(secOdd(S)){ const m = new THREE.Mesh(secGeo(S, off, th/2), mat); m.renderOrder = 3; m.userData.lining = true; g.add(m); return 1; } const k = gLining(sub, { shape:'rect', w:mid.w, h:mid.h, d:z1 - z0 }, 0, s);
  sub.position.set(off[0], off[1] - mid.h/2, off[2] - (z0 + z1)/2); g.add(sub); return k; }
// and in the parts list: each lined wall on a box shape, or the area to cut for a curved one
function prtLinRows(d, s){ const L = linModel(s); if(!d.ok || !L.on || d.G.fam!=='enc' || !d.G.cav) return []; const cv = d.G.cav, th = Math.round(L.th), nm = L.name.charAt(0).toUpperCase() + L.name.slice(1);
  if(cv.kind==='rev'){ const P = cv.prof.filter(q=> q[0] >= 0); let A = 0; for(let i=1;i<P.length;i++) A += Math.PI*(P[i][0] + P[i-1][0])*Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]);
    return [{ part:'Lining · inside the shell', qty:1, a:'about ' + gFix(A/100, 0) + ' cm²', b:'—', thk:th, note:`${nm}: cut in strips and glue to the inside wall` }]; }
  const S = cv.secs, z0 = S[0].z, z1 = S[S.length-1].z, mid = S[Math.floor(S.length/2)] || S[0];
  if(secOdd(S)) return [{ part:'Lining · inside the shell', qty:1, a:'about ' + gFix(secWallArea(S)/100, 0) + ' cm²', b:'—', thk:th, note:`${nm}: cut in strips and glue to the inside wall` }];
  return linRows({ box:{ shape:'rect', w:mid.w, h:mid.h, d:z1 - z0 } }, s); }
// ---- v0.389 Display: a second click takes you back to the step you came from
var WS_BACK = null;
function mntSync(){ try{ if(typeof FLOW==='undefined' || !FLOW || !FLOW.ready || tRunning) return; const id = FLOW.spk, t = GT[id]; if(id!=='tl' && (!t || !['sealed','ported','ob','print'].includes(id))) return; const x = GT.xo ? GT.xo.s : {};
  const sig = JSON.stringify([FLOW.ways, flowHasXo(), drvOrderGet(), ['tOD','tCut','tMount','tFlT','tBcd','tNH','tHD','tDome','mOD','mCut','mMount','mFlT','mBcd','mNH','mHD','uOD','uCut','uMount','uFlT','uBcd','uNH','uHD'].map(k=> x[k])]); const o = id==='tl' ? MNT_TL : t; if(o.mntSig===sig) return; o.mntSig = sig; if(id==='tl'){ if(typeof refresh==='function') refresh(); } else { gRefresh(t); if(id==='print' && window.appTab==='print'){ clearTimeout(t.timer); try{ gDraw(t); gFrame(t); }catch(e){} } } }catch(e){ if(window.lsdLog) lsdLog('mount sync', e); } }   // v3.83 the line is rebuilt too
var MNT_TL = {};
function flowChkSum(sec){ const n = sec.querySelectorAll('.g-note.bad, .g-note.warn, .chk-line.bad, .chk-line.warn, .ck.bad, .ck.warn').length; return n ? n + ' to fix' : 'all clear'; }
function flowTags(){ if(typeof FLOW==='undefined' || !FLOW || !FLOW.ready) return; try{ eyeSync(); }catch(e){} const view = window.appTab, sp = flowPane(view); if(!sp) return;
  sp.querySelectorAll(':scope > section.grp').forEach(sec=>{ const h = sec.querySelector(':scope > h2'); if(!h || h.querySelector('#tl-drvname') || (h.querySelector('.h2-drv') && !h.querySelector('.h2-drv.flow-tag'))) return;
    const title = sec.classList.contains('flow-link') ? sec.dataset.title : flowTitle(sec), tab = sec.classList.contains('flow-link') ? sec.dataset.go : view;
    let r = sec.classList.contains('g-chk') ? flowChkSum(sec) : /^(Cut list|Parts list|Display|Early reflections)$/.test(title) ? '' : flowSum(tab, title); if(typeof r==='string' || !r) r = { txt:r || '' };
    let el = h.querySelector('.flow-tag'); const cls = 'flow-tag ' + (r.lib ? 'h2-drv' : 'h2-sum');
    if(!el){ el = document.createElement('span'); const tip = h.querySelector(':scope > .tip'); h.insertBefore(el, tip || null); }
    if(el.className!==cls){ el.className = cls; if(r.lib){ el.setAttribute('role', 'button'); el.tabIndex = 0; } else { el.removeAttribute('role'); el.removeAttribute('tabindex'); } }
    if(el.textContent!==r.txt) el.textContent = r.txt || ''; el.hidden = !r.txt; el.title = r.lib ? (r.full ? r.full + ': ' : '') + 'open the Library' : title + ': ' + (r.txt || '');
    if(r.txt && typeof uImp==='function' && uImp() && typeof uConvText==='function' && el.firstChild) uConvText(el.firstChild); }); try{ drvXSync(); secXSync(); drvOrderPaint(); }catch(e){} uiSync(sp); }
// ---- Optimise (v3.49): each design is moved to its own optimum first, then every fix the checks offer is applied, then it says what this driver cannot reach ----
var OPT = {}, OPT_LAST = null, OPT_BUSY = false, OPT_OPEN = false;
function flowScope(){ const v = window.appTab; return v==='room' ? ['room'] : [FLOW.spk].concat(GT.xo && (flowHasXo() || v==='xo') ? ['xo'] : []); }
function optObj(id){ return id==='tl' ? state : id==='meh' ? meh : GT[id].s; }
function optSnap(id){ return id==='tl' ? tlSnap() : id==='meh' ? mehSnap() : JSON.stringify(GT[id].s); }
function optD(id, o){ try{ if(id==='tl') return computeDesign(o || state); if(id==='meh') return mehLast; const t = GT[id]; return t.compute(o || t.s); }catch(e){ return null; } }
function optNotes(id, fresh){ try{
    if(id==='tl') return fresh || !TLCHK.notes ? tlChecks(computeDesign(state)) : TLCHK.notes;
    if(id==='meh') return fresh || !MEHCHK.notes ? (mehLast ? mehChecks(mehLast) : []) : MEHCHK.notes;
    const t = GT[id]; if(!fresh && t.noteList) return t.noteList; const d = t.compute(t.s); return t.notes ? t.notes(d, t.s) : []; }catch(e){ return []; } }
// what Optimise may not change: the driver you picked, how many there are, the room itself; and only when nothing else works, how loud you asked it to play
const OPT_DRV = ['Fs','Qts','Qes','Qms','Vas','Sd','Xmax','Re','Pe','Le','frameD','cutD','drvName','wire','Nd','fs','qts','dia','sdCm2','driverCount','driverWiring'];
function optAsIs(){ const a = window.lsdAutoOpt; if(a) a.AO.wait = true; }   // v0.514 a design that is opened, or brought back by Undo, stays as it is until you change something
const OPT_HOLD = { room:['L','W','H','bass'], xo:['type','xoWire','mode','meas','ways','half','auto','wFs','wQms','wQes','wRe','wLe','wSens','wBox','mFs','mQms','mQes','mRe','mLe','mSens','uFs','uQms','uQes','uRe','uLe','uSens','Ru','tFs','tQms','tQes','tRe','tLe','tSens','twMin','wSd','wXm','wPe','mSd','mXm','mPe','uSd','uXm','uPe','tSd','tXm','tPe','Rw','Rm','Rt','Wb'], esl:['W','H','film'], planar:['W','H','film','V'], print:['shape','plate','pw','pd','ph','wall'] };
{ const sum = `<div class="mth"><h4>High signal (v0.451)</h4><div class="formula">Bl(x) = Bl / (1 + (x/xb)²),  xb = Xmax / √(1/0.82 − 1)
K(x) = K · (1 + (x/xk)²),  xk = Xmax / √(1/0.75 − 1)
e = (Zs + Zc + ΔR)·i + Bl(x)·v,   Bl(x)·i = Zm·v + (K(x) − K)·x
ΔT = 180 °C · P / P(rating),   ΔR = 0.00393 · ΔT · Re</div><p>Solved at every frequency for the tone and its 3rd and 5th harmonics together (harmonic balance), with the box, the filter and the cable as the driver feels them. Checked against a step-by-step simulation of the same driver (within 0.01 %). At Xmax the motor is down to 82 % and the suspension's give to 75 %, which is how Klippel defines it. Coil heat uses music's own balance (equal power per octave, 40 Hz to 4 kHz) and the level picked under Playing, against the power the maker rates the driver for with its test filter.</p><p>Limits: drivers are taken as even in both directions, so there is no 2nd harmonic; the coil's inductance does not change with travel; and past about twice Xmax the numbers are only a guide. The 180 °C at rated power is a typical figure, not a maker's.</p></div>`;
  docWrap('sealed', ()=> sum); docWrap('ported', ()=> sum); docWrap('xo', ()=> sum + `<div class="mth"><h4>High signal: tweeters and midranges</h4><p>Moving mass and motor strength come from the level, Fs, Qes, Re and cone area. Cone area, Xmax and rated power come from the Library or the driver's own fields; the starting tweeter's are from the <a href="https://sbacoustics.com/wp-content/uploads/2020/02/SB26ADC-C000-4.pdf" target="_blank" rel="noopener">maker's data sheet</a>.</p></div>`, `<h4>The amplifier (v0.451)</h4><ul><li>On the drawing, tap the <b>AMP</b>. <b>Small signal</b> is 2.83 V with cold coils, as data sheets are measured. <b>High signal</b> plays at the power you set.</li><li>The panel lists how much hotter each coil gets, how far each cone moves and at which note, and who gives up first. <b>Set power to</b> picks a power they all take.</li><li><b>Playing</b> changes the heat: music rests between peaks, test noise does not. <b>High-pass</b> keeps deep bass from over-moving the woofer.</li><li><b>Output resistance</b> and <b>Cable</b> count at both settings, and AUTO fits the parts with them.</li><li>On the graph the solid curves are at your power and the faint one is the small-signal sum.</li></ul>`); }
docWrap('xo', ()=> `<div class="mth"><h4>Measured with the microphone (v0.452)</h4><div class="formula">x(t) = sin(2&pi; f1 L (e^(t/L) − 1)),  L = T / ln(f2/f1)
h = IFFT( Y &middot; X* / (|X|&sup2; + &epsilon;) ),   harmonic k sits L &middot; ln k before h
lowest true frequency = 1 / window,   window = (&radic;(d&sup2; + 4h&sup2;) − d) / c</div><p>A logarithmic sweep (Farina, 2000). A short chirp before and after it gives the start and the difference between the two sound clocks to about a hundredth of a sample; the recording is resampled to match. Checked on a made-up speaker with noise, a floor reflection, distortion and a clock 85 millionths fast: level within 0.15 dB, phase within 1&deg;, harmonics within 1 dB.</p><p>At the cone the pressure follows the cone's movement until its circumference is about a wavelength (Keele, 1974). It is joined to the far curve over half an octave, with the baffle step of your cabinet added. A port's own sound is not in it. Levels are relative: the app lines them up, it does not read dB SPL.</p></div>`, `<h4>Real drivers from your microphone (v0.452)</h4><p><b>Measure</b> on the left strip, <b>Sound sweep</b>: pick the driver, measure it without its crossover, press <b>Use for the tweeter</b>. The parts are fitted again to what was measured.</p>`);
docWrap('room', (d, s)=> `<div class="mth"><h4>Room bass in 3D (v0.453)</h4><div class="formula">&part;&sup2;p/&part;t&sup2; = c&sup2;&nabla;&sup2;p,   at a wall  &part;p/&part;n = −(&beta;/c) &part;p/&part;t
&alpha; = 8&beta; (1 + &beta;/(1 + &beta;) − 2&beta; &middot; ln(1 + 1/&beta;))
grid 9 to 20 cm, blocks cut to the walls and the ceiling${d.c3 ? '\nhere: ' + d.c3.cells.toLocaleString('en') + ' blocks, ' + d.c3.n + ' source position' + (d.c3.n > 1 ? 's' : '') + ', to ' + d.c3.top.toFixed(0) + ' Hz' : ''}</div><p>The sound wave is stepped through time from a short bass pulse at each speaker until it has died away, then split into frequencies. Floor, ceiling and walls each soak up sound by the average of what covers them, at 125 and 250 Hz; below 125 Hz the 125 Hz value is held. Checked against the exact standing waves of a rectangle (within 1 dB on average to 120 Hz) and the published resonances of an L-shape (within 0.5%). Not included: furniture and speaker boxes as obstacles, walls that flex, doors and openings.</p></div>`,
  '<h4>Bass solver (v0.453)</h4><ul><li>In the Room step pick <b>3D</b> in the top bar and press <b>Solve</b>. The Room has its own 1D and 3D: they are of the room, not of the speaker. The graph at the seat, the seats around it and the bass map then come from the solved room.</li><li>Moving the seat keeps the result. Moving a speaker, a sub, a wall or the ear height needs another solve.</li><li><b>Shape</b> in the Room section: rectangle, <b>L-shape</b>, or a ceiling that slopes across or along the room. The mode list, the ratios and the 1D graph treat every room as a plain rectangle.</li></ul>');
['sealed', 'ported'].forEach(id=> docWrap(id, ()=> `<div class="mth"><h4>Sound from the cabinet walls (v0.454)</h4><div class="formula">D&nabla;&#8308;w + &rho;t &part;&sup2;w/&part;t&sup2; = p,   D = E t&sup3; (1 + i&eta;) / (12(1 − &nu;&sup2;))
force on the front = − Mms &middot; a(cone)
sound = |&Sigma; wall area &times; acceleration| / (cone area &times; acceleration), averaged over 26 directions
MDF E 3.5 GPa, &eta; 0.025;  birch ply E 9 GPa, &eta; 0.017</div><p>The six walls are thin plates that share the turn of every glued corner. A brace is a rib along each wall it touches, with cross ribs tying opposite walls. The standing waves of the air inside push the walls, and the walls push back on the air. Checked against exact plate tones (within 0.3%), a clamped square board (Leissa) and the spring of the air. Damping is from <a href="https://bioresources.cnr.ncsu.edu/resources/measurement-of-dynamic-viscoelasticity-of-full-size-wood-composite-panels-using-a-vibration-testing-method" target="_blank" rel="noopener">measurements on full sheets</a> (MDF 0.021 to 0.030, plywood 0.013 to 0.023); the middle is used. Estimated: driver weight from its size, its basket as rigid, and how much the lining or stuffing calms the air inside. Not yet checked against a measured cabinet.</p></div>`,
  '<h4>Cabinet walls (v0.454)</h4><ul><li>Under <b>Wall vibration</b> press <b>How loud are the walls?</b>, then <b>Solve</b>. The graph is the sound of the walls against the woofer playing the same note: −20 dB is a tenth of its pressure.</li><li>Press a frequency to see which walls move there. <b>Show on the model</b> paints the same colours on the 3D box.</li><li>The table solves your box again with other braces, boards and lining. <b>Use</b> takes a change; Undo brings the old one back.</li></ul>'));
docWrap('print', null, `<h4>Flat-panel horn (v0.469)</h4><p>Horn / waveguide, Geometry, <b>Flat-panel horn</b>. Set the throat to your driver's exit, then the coverage across and up and down, and the depth. The Lists step gives every board with its bevels, and <b>Sheets</b> and <b>DXF</b> lay them out. Solve in 3D for the real rectangle: 1D and 2D use a round horn of the same area.</p><p>The driver at the throat is your tweeter in a 2-way and up, or your one driver. The throat is never smaller than the cone or dome behind it (v0.470): pick a bigger driver and the whole horn grows, pick a smaller one and it comes back down. A tweeter or compression driver picked here sits on the horn only. The woofer of your boxes stays as it was.</p>`);
['fh', 'th'].forEach(id=> docWrap(id, null, `<p><b>Your driver comes with you (v0.469).</b> The horn takes the driver you are using on the other types. If you have not changed the horn yet, it is sized for that driver. Once you have, only the driver changes: press <b>Size the horn for this driver</b> when you want new sizes.</p>`));
docWrap('print', null, `<p><b>Screws at the throat (v0.472).</b> An exponential, OS or tractrix horn is printed with the driver's screw holes. Cut-outs sets how many, the circle and the hole. From the driver uses the tweeter's own circle, or the usual one for a compression driver: 2 on 76 mm up to a 1 inch exit, 4 on 102 mm above it. The Parts list says which numbers are estimates.</p>`);
docWrap('tl', null, `<p><b>Turns and mouth (v0.471).</b> The mouth is at the bottom of the last lane, so the last turn is always at the top and the turns before it alternate. The cut list says at which end each divider stops. A base mouth is cut in the bottom panel, and the list, the DXF and the sheets carry it.</p>`);
docWrap('ported', null, `<p><b>The port's own room (v0.471).</b> The box grows by the air the port takes, so the volume you type is the air that is left. A slot's shelf is one baffle thickness shorter than the port, because the hole in the baffle is part of it. On a splayed or rounded box the slot keeps to the flat front and gets two sides.</p>`);
['sealed', 'ported', 'ob', 'th', 'fh', 'bp', 'print', 'esl', 'planar'].forEach(id=> docWrap(id, null, `<p><b>Copy and CSV (v0.471)</b> have a heading row and the notes, which hold every hole's size and centre.</p>`));
['ported', 'tl', 'th', 'fh', 'ob', 'print'].forEach(id=> docWrap(id, ()=> `<div class="mth"><h4>Optimise on solved results (v0.455)</h4><div class="formula">${id==='ob' ? 'score = evenness (dB) + (mids − level at 100 Hz) / 6' : 'score = evenness (dB) + 2·log₂(F3/40) + 2·log₂(F6/40)'}
evenness = rms distance of the solved curve from a straight sloping line, ${id==='ob' ? '150 Hz to 1 kHz' : 'from just above F6 up to ' + ({ ported:200, print:250, tl:300, th:150 })[id] + ' Hz'}</div><p>Lower is better, so one octave less bass costs as much as 4 dB of unevenness: our choice, not a standard. A change must gain at least 0.15 to be kept, and the search stops after about 100 seconds. Each size is tried up and down, then on along the better side, then in half steps. A change counts only if the checks get no worse, and a box may grow by 10% at most. The search runs in 2D; with the solver on 3D the winner must also beat the start in 3D.</p></div>`,
  '<h4>Optimise with the solver on 2D or 3D (v0.455)</h4><ul><li>Optimise first does its quick sizing, then solves small changes one by one. It takes about a minute, and the button turns to <b>Stop</b>.</li><li>The line under the button says what changed and by how much. <b>Undo</b> brings your first design back.</li><li>With the solver on 1D it stays quick and makes no solves. Auto-optimise is always the quick kind.${id}</li><li>Auto-optimise waits for you: a design you open, or bring back with Undo, stays as it was saved until you change something (v0.514). Optimise never changes the crossover type, its wiring or a printed shape.</li></ul>'.replace('${id}', id==='th' ? ' The SS15 fold has fixed sizes, so only the U fold is searched.' : '')));
docWrap('room', ()=> `<div class="mth"><h4>Optimise on solved results (v0.455)</h4><div class="formula">spread = standard deviation of the solved level at the seat, 25 to 200 Hz
subwoofers: average seat-to-seat spread, 20 to 120 Hz, over every pick of 1 to 4 of 8 places and delays of 0 to 10 ms</div><p>One 3D solve holds the sound at every point of ear height, so moving the seat costs nothing; each new speaker position is one more solve. The eight subwoofer places are solved once each and then added up with their delays.</p></div>`,
  '<h4>Optimise with the solver on 3D (v0.455)</h4><ul><li>With the Room on 3D, Optimise solves a few speaker positions in your real room shape and picks the seat with the most even bass.</li><li><b>Optimise subs for all seats</b> then also uses the 3D solve. Your setup stays if nothing beats it.</li></ul>');
['sealed', 'ported'].forEach(id=> docWrap(id, ()=> `<div class="mth"><h4>Loudest clean level (v0.455)</h4><div class="formula">raise the voltage at each frequency until  x = Xmax,  or √(p₃² + p₅²)/p₁ = 10%${id==='ported' ? ',  or port air = 17 m/s' : ''},  or the rated power is reached (your drive power if that is higher)</div><p>Solved with the loud model: hot coil, motor and suspension giving way. It knows the 3rd and 5th harmonics only, so a driver that is not the same inwards and outwards distorts sooner. 10% is our limit for bass, not a standard.</p></div>`,
  '<h4>How loud can it play cleanly? (v0.455)</h4><ul><li>Set the AMP to <b>High signal</b> and the graph to <b>Max SPL</b>. The yellow curve is the loudest clean level at each note, and the legend says what stops it.</li></ul>'));
docWrap('ported', ()=> `<div class="mth"><h4>Loudest clean level with a passive radiator (v0.459)</h4><div class="formula">travel = &radic;2&middot;|Up| / (2&pi;f&middot;N&middot;Sp) &le; radiator Xmax</div><p>Up is the air the radiators move, from the same solved circuit as the cone.</p></div>`,
  '<h4>Passive radiator travel (v0.459)</h4><p>The loudest clean level in the Max SPL graph also stops where a passive radiator reaches its own X<sub>max</sub>. A heavier-duty radiator, or a second one, raises it.</p>');
docWrap('xo', ()=> `<div class="mth"><h4>Impedance from the sound card (v0.461)</h4><div class="formula">Z = Rk &middot; (r &minus; rs)(ro &minus; rk) / ((ro &minus; r)(rk &minus; rs))
added mass: Mms = m / ((Fs/Fs')&sup2; &minus; 1),   closed box: Vas = Vb &middot; (Fc&middot;Qec / (Fs&middot;Qes) &minus; 1)</div><p>r is the reading at the input, ro with nothing connected, rs with the clips touching, rk with the known resistor Rk. Any linear wiring reads as (aZ + b)/(cZ + 1), so three known loads remove the series resistor, the output's own resistance, the input's load and the leads. With one input all recordings must share one running sound card, so the calibration ends when the window closes.</p></div>`, `<h4>Real impedance (v0.461)</h4><p>Press <b>Use in the crossover</b> after measuring a driver, and its real impedance replaces the modelled one.</p>`);
docWrap('th', ()=> `<div class="mth"><h4>The fold (v0.464)</h4><div class="formula">two corners of length e → one tube 1.495·e long, 1.338 times as wide</div><p>A square corner carries the air as if it were 0.559 of its own length, but holds all of its air. With this the 1D line of the one-fold box follows the 2D solve much more closely. The SS15 keeps its published path.</p></div>`, '');
docWrap('xo', ()=> `<div class="mth"><h4>Fit for the room (v0.456)</h4><div class="formula">score = 0.4·(each driver off its target)² + 0.4·(straight ahead off flat)² + (listening window off flat)² + 1.5·(in the room off a straight line)² + low impedance
average power at one frequency = v*·C·v,   C[k][l] = &Sigma; weight(direction) · g[k] · conj(g[l])</div><p>v holds the drivers' levels through the parts being tried; g is each driver's sound in a direction against its own sound straight ahead, from your sweep or the 3D solve. Window and in-room weights are those of the off-axis report. The share of each term is our choice, not a standard. Shop values are then picked by the same score, and the straight-ahead fit is kept if it scores better.</p><h4>Off-axis sweeps (v0.456)</h4><div class="formula">g(angle) = level(angle) − level(0°),   between planes: cos²&phi;·side + sin²&phi;·up</div><p>With a 3D solve the sweep corrects it: the difference between the two is added at each angle, and past the last angle it fades out over 40°. Without one, the timing between drivers is taken from their places on the front, which holds in front of the box but not behind it. Below the lowest measured note the difference to straight ahead fades out.</p></div>`,
  '<h4>Fit for the room too (v0.456)</h4><ul><li>Turn on <b>Fit for the room too</b> and solve in 3D, or load your own sweeps. The parts are then chosen for the seats beside you and for the sound off the walls as well, not only for one point straight ahead.</li><li>The note under the crossover says how even each one is. The lowest impedance and buyable values are kept as before.</li><li>It cannot mend everything: if the woofer beams far more than the tweeter, a lower crossover point does more. Optimise tries a few and now counts the room.</li></ul><h4>Off-axis sweeps (v0.456)</h4><ul><li>In <b>Sound sweep</b>, set <b>Off axis</b> to Side or Up. Measure at 0°, press Save, turn the speaker one step, and measure again. The angle moves on by itself. Leave the microphone where it is and turn the speaker about the middle of its front.</li><li>Files from REW, ARTA or VituixCAD: open them all at once under <b>Files</b>. Names such as Tweeter hor 30.frd, Tweeter_hor_deg+30.frd or Tweeter on axis.frd are read by themselves.</li><li>Side to side from 0 to 90° in 10° steps, once for each driver, is a good start. The off-axis map then has a <b>Measured</b> view.</li></ul>');
const OPT_SOFT = ['Pin','spl','Vamp','V'];
function optF3(id, o){ try{ const d = optD(id, o); if(!d) return 0; return id==='print' ? (d.A && d.A.f3 > 0 ? d.A.f3 : 0) : d.f3 > 0 ? d.f3 : 0; }catch(e){ return 0; } }
function optKeysChanged(a, b){ return Object.keys(Object.assign({}, a, b)).filter(k=> JSON.stringify(a[k])!==JSON.stringify(b[k])); }
function optFixes(id, notes){ const obj = optObj(id), hold = OPT_DRV.concat(OPT_HOLD[id] || []), out = [];
  ['bad', 'warn'].forEach((lv, li)=> notes.filter(n=> n[0]===lv).forEach(n=> n.slice(2).forEach(a=>{ if(!a || (a[2] && a[2].nav) || typeof a[1]!=='function') return;
    const c = JSON.parse(JSON.stringify(obj)); try{ a[1](c); }catch(e){ return; } const ch = optKeysChanged(obj, c); if(!ch.length || ch.some(k=> hold.includes(k))) return;
    let r = li*3 + (ch.some(k=> OPT_SOFT.includes(k)) ? 1 : 0); const f0 = optF3(id, obj), f1 = optF3(id, c); if(f0 > 0 && f1 > f0*1.08) r += 2;   // a fix that raises F3 by more than 8% is a last resort
    out.push({ a, rank:r }); })));
  return out.sort((x, y)=> x.rank - y.rank); }
// counts that say how close the design is to its window: red and yellow checks, fixes still on offer, red and yellow readouts, and the box-volume colour
function optLevels(id){ const L = { lb:0, lw:0, vol:0 }; try{
    if(id==='tl'){ const v = volLevel(state.startmult, 1.0, 1.6, 0.9, 1.9); L.vol = v==='good' ? 0 : v==='close' ? 1 : 2; return L; }
    if(id==='meh') return L; const t = GT[id], d = t.d || optD(id); if(!d) return L;
    (t.stats ? t.stats(d, t.s) : []).forEach(x=>{ if(x[3]==='bad') L.lb++; else if(x[3]==='warn') L.lw++; });
    const v = optVol(id, d); if(v) L.vol = v.lvl==='good' ? 0 : v.lvl==='close' ? 1 : 2; }catch(e){} return L; }
function optVol(id, d){ try{ const s = optObj(id); d = d || optD(id);
    if(id==='sealed') return volSealed(d.Qtc); if(id==='ported') return volVented(s.Vb, drvMulti(s));
    if(id==='print' && d && d.ok && d.G && prtFam(s)==='enc') return d.G.vent ? volVented(d.cavL, s) : d.A && isFinite(d.A.Qtc) ? volSealed(d.A.Qtc) : null;
    if(id==='tl') return { lvl:volLevel(state.startmult, 1.0, 1.6, 0.9, 1.9) }; }catch(e){} return null; }
function optCount(id, fresh){ const n = optNotes(id, fresh), L = optLevels(id); return { bad:n.filter(x=> x[0]==='bad').length, warn:n.filter(x=> x[0]==='warn').length, fix:optFixes(id, n).length, lb:L.lb, lw:L.lw, vol:L.vol }; }
function optCommit(id){ if(id==='tl'){ TLCHK.lastFix = null; TLCHK.apply(); } else if(id==='meh'){ MEHCHK.lastFix = null; MEHCHK.apply(); } else { const t = GT[id]; t.lastFix = null; gChanged(t); } }
function optRestore(id, snap){ if(id==='tl'){ tlFlush(); tlHist.push(tlLast); tlFut = []; tlApply(snap); try{ lsdLS.setItem('lsd-tl', tlLast); }catch(e){} } else if(id==='meh'){ mehApply(JSON.parse(snap)); } else { const t = GT[id]; t.s = Object.assign({}, t.defaults, JSON.parse(snap)); t.lastFix = null; gChanged(t); } }
// apply the best fix of every red, then every yellow check until none is left; a fix that changes nothing, undoes an earlier one or touches the driver is skipped
// how far the design is from its window: red checks weigh most, then yellow ones and the readout and box-volume colours
function optScore(id){ if(id!=='tl' && id!=='meh' && GT[id]) GT[id].d = optD(id); const n = optNotes(id, true), L = optLevels(id); return n.reduce((a, x)=> a + (x[0]==='bad' ? 1000 : x[0]==='warn' ? 100 : 0), 0) + L.lb*300 + L.lw*60 + L.vol*150; }
function optApply(id, log){ const obj = optObj(id), seen = new Set([JSON.stringify(obj)]), skip = new Set();
  for(let i = 0; i < 24; i++){ const c = optFixes(id, optNotes(id, true)).filter(x=> !skip.has(x.a[0])); if(!c.length) break;
    const a = c[0].a, before = JSON.stringify(obj), sc0 = optScore(id); let ok = true; try{ a[1](obj); }catch(e){ ok = false; }
    const after = JSON.stringify(obj); if(ok && after!==before && optScore(id) >= sc0) ok = false;   // keep a fix only when the design ends up better
    if(!ok || after===before || seen.has(after)){ const o = JSON.parse(before); Object.keys(obj).forEach(k=>{ if(!(k in o)) delete obj[k]; }); Object.assign(obj, o); if(id!=='tl' && id!=='meh' && GT[id]) GT[id].d = optD(id); skip.add(a[0]); continue; }
    seen.add(after); log.push(a[0]); if(id==='meh'){ try{ mehRefresh(); }catch(e){} } } }
// the closed-box Qtc to aim for: 0.707 when the driver allows it, otherwise the lowest the driver's own Qts lets a box reach (inside the window if it can be)
function optQtc(qts){ const q = +qts; if(q*1.03 <= 0.707) return { q:0.707, lvl:'good' }; if(q*1.02 <= 0.845) return { q:+Math.min(0.845, Math.max(0.707, q*1.15)).toFixed(3), lvl:'good' }; if(q*1.01 <= 0.994) return { q:0.994, lvl:'close' }; return { q:+(q*1.05).toFixed(3), lvl:'bad' }; }   // 0.707 when it can; otherwise the smallest box that is still green, or yellow
const optF = (v, n)=> (+v).toFixed(n);
// a small search: try each key up and down in its own steps and keep what scores better
function optSearch(id, keys, score, rounds){ const t = GT[id], s = t.s; let best = score(s), moved = false;
  for(let r = 0; r < (rounds || 6); r++){ let any = false;
    keys.forEach(k=>{ const f = gFieldDef(t, k); if(!f || !isFinite(f.min) || !isFinite(f.max)) return; const sc = f.scale || 1, st = (f.step || 1)/sc, lo = f.min/sc, hi = f.max/sc;
      [1, -1].forEach(dir=> [16, 4, 1].forEach(m=>{ for(let g = 0; g < 40; g++){ const v = +Math.min(hi, Math.max(lo, s[k] + dir*m*st)).toFixed(6); if(v===s[k]) break; const o = Object.assign({}, s, { [k]:v }), sc2 = score(o); if(sc2 > best + 1e-6){ best = sc2; s[k] = v; any = moved = true; } else break; } })); });
    if(!any) break; }
  return moved; }
const optLvPen = (t, o)=> lsdTrial(()=> optLvPen0(t, o)), optLvPen0 = (t, o)=>{ let d; try{ d = t.compute(o); }catch(e){ return { d:null, pen:1e9 }; } const st = t.stats ? t.stats(d, o) : [], nn = t.notes ? t.notes(d, o) : [];
  return { d, pen:st.reduce((a, x)=> a + (x[3]==='bad' ? 300 : x[3]==='warn' ? 60 : 0), 0) + nn.reduce((a, n)=> a + (n[0]==='bad' ? 400 : n[0]==='warn' ? (n.length > 2 && n.slice(2).some(Boolean) ? 80 : 20) : 0), 0) }; };
// each design's own optimum. Returns what it could not reach (and why)
function optTarget(id, log){ const lim = [], s = optObj(id);
  try{
  if(id==='sealed'){ const T = optQtc(s.Qts), keep = [s.vbMode, s.Qtc, s.Vb]; s.vbMode = 'qtc'; s.Qtc = gClampK(GT.sealed, 'Qtc', T.q); let d = optD('sealed');
      if(!d || d.fellBack || Math.abs(d.Qtc - s.Qtc) > 0.02){ const N = drvN(s), fill = { none:1, some:1.1, full:1.2 }[s.fill] || 1; s.vbMode = 'vb'; s.Vb = +gClampK(GT.sealed, 'Vb', s.Vas*N/(Math.pow(T.q/s.Qts, 2) - 1)/fill).toFixed(1); d = optD('sealed'); }
      if([s.vbMode, s.Qtc, s.Vb].join()!==keep.join() && d) log.push(`Sized the box for Qtc ${optF(d.Qtc, 2)} (${optF(d.Vb, 1)} L)`);
      if(T.lvl!=='good') lim.push(`Box volume stays ${T.lvl==='close' ? 'yellow' : 'red'}: a sealed box can only raise a driver's Qts, and this one is already ${optF(s.Qts, 2)}, so Qtc cannot get into the green 0.60–0.85. This is the smallest box that is still yellow (Qtc ${optF(d ? d.Qtc : T.q, 2)}); a bigger box hardly lowers it, a smaller one turns it red. An open baffle suits this driver; a lower-Qts driver (0.3–0.6) suits a sealed box.`); }
  else if(id==='ported'){ const sm = drvMulti(s), q = 15*sm.Vas*Math.pow(s.Qts, 2.87), fb = 0.42*s.Fs*Math.pow(s.Qts, -0.9);
      if(Math.abs(s.Vb/q - 1) > 0.03 || Math.abs(s.Fb/fb - 1) > 0.05){ GT.ported.action('suggest', s); log.push(`Sized and tuned the box for QB3 (${optF(s.Vb, 1)} L, ${optF(s.Fb, 0)} Hz)`); }
      { const t = GT.ported, pen = o=> optLvPen(t, o).pen, p0 = pen(s), keep = [s.Dp, s.Np, s.sH, s.sW].join();
        if(p0 > 0){ optSearch('ported', s.pType==='slot' ? s.sW > 0 ? ['sH', 'sW', 'Np'] : ['sH', 'Np'] : ['Dp', 'Np'], o=> -pen(o) - 0.001*Math.abs((o.Dp || 0) - (s.Dp || 0)));
          if([s.Dp, s.Np, s.sH, s.sW].join()!==keep) log.push(s.pType==='slot' ? `Slot port ${optF(s.sW, 0)} × ${optF(s.sH, 0)} mm` : `${s.Np > 1 ? s.Np + ' ports of ' : 'Port '}${optF(s.Dp*10, 0)} mm diameter`); } }
      if(s.Qts > 0.6) lim.push(`Qts ${optF(s.Qts, 2)} is high for a ported box (QB3 is meant for 0.2–0.5), so the bass peaks near tuning whatever the size. Sealed or open baffle suit this driver better.`); }
  else if(id==='print'){ const fam = prtFam(s);
      if(fam==='enc'){ if(s.vent==='none'){ const T = optQtc(s.Qts); s.cQ = gClampK(GT.print, 'cQ', T.q); if(T.lvl!=='good') lim.push(`Box volume stays ${T.lvl==='close' ? 'yellow' : 'red'}: with Qts ${optF(s.Qts, 2)} no closed print gets Qtc into the green 0.60–0.85. An open baffle or a lower-Qts driver suits this better.`); }
        else if(s.Qts > 0.6) lim.push(`Qts ${optF(s.Qts, 2)} is high for a ported print: expect a peak near tuning.`);
        const before = JSON.stringify(s), r = prtCompact(s); Object.assign(s, r.set); GT.print.cmpMsg = r.msg; if(s.vent && s.vent!=='none') prtSizeOnce(s); if(JSON.stringify(s)!==before){ const d = optD('print'); log.push(`Sized the shape for ${s.vent==='none' ? 'Qtc ' + optF(d && d.A ? d.A.Qtc : s.cQ, 2) : 'QB3'} (${optF(d && d.cavL || 0, 1)} L inside, about ${Math.round(d && d.mass || 0)} g of filament)`); } }
      else if(fam==='line'){ const r = prtCompact(s), before = JSON.stringify(s); Object.assign(s, r.set); if(JSON.stringify(s)!==before) log.push('Wound the line as tight as it prints'); } }
  else if(id==='tl'){ if(state.startmult < 1.0 || state.startmult > 1.6){ state.startmult = 1.25; log.push('Set the line\'s start area to 1.25 × the cone area'); }
      if(state.tunemode==='custom' && Math.abs(state.tunef/state.fs - 1) > 0.15){ state.tunemode = 'fs'; log.push(`Tuned the line to the driver's Fs (${state.fs} Hz)`); }
      if(state.qts > 0.6) lim.push(`Qts ${optF(state.qts, 2)} is high for a transmission line (they are built for 0.3–0.5): expect a bass hump whatever the line.`); }
  else if(id==='ob'){ const t = GT.ob; let d = optD('ob');
      if(d && d.eq40 > 12 && s.wing > 0 && s.wing < 300){ const w0 = s.wing; for(let w = s.wing; w <= 300; w += 10){ s.wing = w; if(lsdTrial(()=> optD('ob'), 2).eq40 <= 12) break; } d = optD('ob'); if(s.wing!==w0) log.push(`Deepened the wings to ${s.wing} mm`); }   // v0.430 wings before width
      if(d && d.eq40 > 12){ const W0 = s.W; for(let w = s.W; w <= 1500; w = Math.min(1500, Math.ceil(w*1.05/5)*5)){ const dd = lsdTrial(()=> t.compute(Object.assign({}, s, { W:w })), 2); if(dd.eq40 <= 12 && !dd.out.length){ s.W = w; break; } if(w===1500) break; }
        d = optD('ob'); if(s.W!==W0) log.push(`Widened the baffle to ${s.W} mm`); if(d.eq40 > 12) lim.push(`About ${optF(d.eq40, 0)} dB of EQ is still needed at 40 Hz: this driver's own roll-off (Fs ${s.Fs} Hz) sets that, not the baffle.`); }
      const rip = o=>{ const dd = lsdTrial(()=> t.compute(o), 2); if(dd.out.length) return 1e9; const v = dd.dip.filter(p=> p[0] > dd.fpk*1.2 && p[0] < 2500).map(p=> p[1]); return v.length ? Math.max(...v) - Math.min(...v) : 1e9; };
      const r0 = rip(s), x0 = s.x; let bx = s.x, br = r0; for(let x = -600; x <= 600; x += 5){ const r = rip(Object.assign({}, s, { x })); if(r < br - 0.05){ br = r; bx = x; } }
      const sc0x = optScore('ob'); if(r0 - br > 0.3){ s.x = bx; if(optScore('ob') > sc0x) s.x = x0; else log.push(`Moved the driver ${Math.abs(bx)} mm ${bx < 0 ? 'left' : 'right'} of centre: the dipole ripple drops from ${optF(r0, 1)} to ${optF(br, 1)} dB`); } else if(x0!==s.x) s.x = x0;   // v0.421 the move is kept only when the design does not end up worse
      if(s.Fs > 70) lim.push(`This driver's Fs (${s.Fs} Hz) is high for an open baffle: the deep bass needs a woofer, so use it as the top of a 2-way.`); }
  else if(id==='fh'){ const fs = gLog(s.fT*0.75, s.load==='both' ? 620 : s.load==='back' ? 420 : s.fT*2.7, 30), w = o=>{ const G = fhGeo(o); return G.tight ? 1e9 : fhScore(o, G, fs); }, o = fhFit(s), w0 = w(s); if(o && w(o) < w0 - 0.3){ const d = GT.fh.compute(o); Object.assign(s, fhTake(o)); log.push(`Sized the horn: ${o.L} cm in ${o.N} lane${o.N > 1 ? 's' : ''}, ${optF(d.vol, 0)} L outside, F3 ${optF(d.B.f3, 0)} Hz`); } }
  else if(id==='bp'){ const o = bpFit(s), w = q=>{ const d = GT.bp.compute(q); return d.ok ? 1.6*d.B.ripple + 9*Math.abs(Math.log2(d.B.f3/q.fT)) + 7*Math.max(0, 1.1 - d.B.oct) - 0.35*d.B.lev + 1.1*Math.log2(d.air/q.Vas) : 1e9; }; if(o && w(o) < w(s) - 0.1) Object.assign(s, o); }
  else if(id==='th'){ if(s.fold==='u'){ const w = o=>{ const d = GT.th.compute(o); return d.ok ? d.B.ripple + Math.abs(d.B.f3 - s.fT)*0.5 : 1e9; }, o = thFit(s), w0 = w(s); if(o && w(o) < w0 - 0.3){ const d = GT.th.compute(o); Object.assign(s, { L:o.L, S1:o.S1, S5:o.S5, xd:o.xd }); log.push(`Sized the horn: ${o.L} cm, F3 ${optF(d.B.f3, 0)} Hz, ${optF(d.B.ripple, 1)} dB ripple`); } } }
  else if(id==='esl'){ const t = GT.esl, before = [s.Vb, s.n, s.gap, s.T].join();
      optSearch('esl', ['Vb', 'n', 'gap', 'T'], o=>{ const r = optLvPen(t, o); return r.d ? r.d.spl - r.pen - (r.d.f0 > 60 ? (r.d.f0 - 60)*0.2 : 0) : -1e9; });
      if([s.Vb, s.n, s.gap, s.T].join()!==before){ const d = optD('esl'); log.push(`Bias ${optF(s.Vb, 1)} kV, 1 : ${s.n} transformer, ${optF(s.gap, 1)} mm gap: ${optF(d.spl, 0)} dB with the peak field at ${optF(d.E, 2)} kV/mm`); } }
  else if(id==='planar'){ const t = GT.planar, before = [s.runs, s.tw, s.tt, s.T].join();
      optSearch('planar', ['runs', 'tw', 'tt'], o=>{ const r = optLvPen(t, o); if(!r.d) return -1e9; const re = r.d.Re; return r.d.spl - r.pen - (re < 4 ? (4 - re)*20 : 0) - (re > 8 ? (re - 8)*5 : 0) - (r.d.fill > 0.7 ? 100 : 0); });
      if([s.runs, s.tw, s.tt, s.T].join()!==before){ const d = optD('planar'); log.push(`${s.runs} runs of ${optF(s.tw, 1)} mm × ${s.tt} µm trace: Re ${optF(d.Re, 1)} Ω, ${optF(d.spl, 1)} dB at ${s.V} V`); } }
  }catch(e){ if(window.lsdLog) lsdLog('optimise target ' + id, e); }
  return lim; }
function optRun(ev){ if(window.lsdOpt2 && lsdOpt2.busy) return optRun0(ev); const T = bunT(FLOW.spk), X = GT.xo, w = T && X ? [T, X].map(t=> [t.hist.length, t.hist[0]]) : null, r = lsdBundle(()=> optRun0(ev)); optRun.step = LSD_BN; optRun.was = w && { j:LSD_BN, w }; return r; }   // v0.515 one Undo takes back all that Optimise changed
function optRun0(ev){ if(window.lsdOpt2 && lsdOpt2.busy){ if(ev) lsdOpt2.stop(); return; } if(OPT_BUSY || (typeof drvEmpty==='function' && drvEmpty())) return; const scope = flowScope(), snap = {}, log = [], lim = []; scope.forEach(id=> snap[id] = optSnap(id));
  if(scope[0]==='room'){ const t = GT.room, b = JSON.stringify(t.s); try{ t.action('suggest', t.s); }catch(e){} if(JSON.stringify(t.s)!==b) log.push('Moved the speakers and the seat to the smoothest bass'); }
  scope.forEach(id=>{ if(id==='xo' || id==='room') return; lim.push(...optTarget(id, log)); if(id==='tl'){ try{ tlSyncUI(); }catch(e){} } else if(GT[id]) gRefresh(GT[id]); });
  scope.forEach(id=>{ try{ optApply(id, log); }catch(e){ if(window.lsdLog) lsdLog('optimise ' + id, e); } });
  // a second pass of the target: a fix may have changed the fill or the port, which moves the box size
  scope.forEach(id=>{ if(['sealed','ported','print'].includes(id)){ const l2 = []; optTarget(id, l2); l2.forEach(x=>{ if(!log.includes(x)) log.push(x); }); } });
  if(scope.includes('xo')){ const x = GT.xo.s; flowLinkXo(); if(xoTS(x) && !(x.adj && x.adj.key===xoAdjKey(x) && x.fitSig===xoSig(x))){ try{ xoFit(x); x.fitSig = xoSig(x); log.push('Fitted the crossover to the drivers'); }catch(e){} } }
  scope.forEach(optCommit);
  const done = ()=>{ scope.forEach(id=>{ OPT[id] = optCount(id, true); });
    // what is still outside its window after all that: red checks without a fix, and red or yellow readouts, said plainly
    scope.forEach(id=>{ optNotes(id, true).filter(n=> n[0]==='bad' || (n[0]==='warn' && !/\bQts\b|Safety|Box size|^Qtc /.test(n[1]))).forEach(n=>{ const m = n[1].split(/(?<=[.:])\s/)[0].replace(/[.:]$/, ''); if(!lim.some(l=> l.indexOf(m.slice(0, 40)) >= 0)) lim.push(m); }); });
    OPT_LAST = { key:scope.join(), snap, log:[...new Set(log)].map(l=>{ const n = log.filter(x=> x===l).length; return n > 1 ? l + ' ×' + n : l; }), n:log.length, lim:[...new Set(lim)], changed:scope.filter(id=> optSnap(id)!==snap[id]) };
    OPT_BUSY = false; try{ lsdLS.setItem('lsd-opt', JSON.stringify(OPT)); }catch(e){} optPaint(); if(ev && window.lsdOpt2) lsdOpt2.press(scope); };
  if(scope[0]==='meh' && meh.mode==='auto' && !tRunning){ OPT_BUSY = true; optPaint(); log.push('Placed the drivers and ports again (Auto)'); mehRunAuto(); let n = 0; const iv = setInterval(()=>{ if(($('meh-busy').hidden && n > 1) || ++n > 240){ clearInterval(iv); done(); } }, 250); }
  else done(); }
function optUndo(){ return lsdBundle(optUndo0); }
function optUndo0(){ if(window.lsdOpt2 && lsdOpt2.busy) lsdOpt2.stop(); const L = OPT_LAST; if(!L) return; optAsIs(); Object.keys(L.snap).forEach(id=>{ try{ if(optSnap(id)!==L.snap[id]) optRestore(id, L.snap[id]); }catch(e){} delete OPT[id]; }); OPT_LAST = null; try{ lsdLS.setItem('lsd-opt', JSON.stringify(OPT)); }catch(e){} optPaint(); }
// v0.529 Cancel during the solved part of Optimise: the design is as it was before the press, with no step left in Undo, and nothing says Optimised. If the design was changed meanwhile, only the search stops
function optCancel(){ const O = window.lsdOpt2, L = OPT_LAST, j = optRun.step; if(!O || !O.busy) return false; const same = !!(L && L.after) && optSnap(L.after[0])===L.after[1]; O.stop(); if(!same) return false; if(L.after[0]==='room'){ optUndo(); return true; }
  lsdBundle(optUndo0, null, j); const T = bunT(FLOW.spk), X = GT.xo, mine = t=>{ const s = t.hist[t.hist.length - 1]; return !!s && s.includes('"__b"') && (JSON.parse(s).__b || {}).id===j; };
  // Duet 30e job 11: on a full Undo list (100 steps) Optimise's own step pushed out the oldest one; Cancel gives it back, so Undo is exactly as before the press
  const W = optRun.was && optRun.was.j===j ? optRun.was.w : null;
  if(L.changed.length && T && T!==X && mine(T) && mine(X)) [T, X].forEach((t, i)=>{ t.hist = t.hist.slice(0, -1); if(W && t.hist.length < W[i][0] && W[i][1]!==undefined) t.hist.unshift(W[i][1]); bunUI(t); }); return true; }
function optState(){ const scope = flowScope(); let done = true, drift = 0, had = false;
  scope.forEach(id=>{ const o = OPT[id]; if(!o || ['bad','warn','fix','lb','lw','vol'].some(k=> typeof o[k]!=='number')){ done = false; return; } had = true; const c = optCount(id);
    const over = ['bad','warn','fix','lb','lw','vol'].reduce((a, k)=> a + Math.max(0, c[k] - o[k]), 0); if(over > 0){ done = false; drift += over; } });
  return { scope, done, drift, had }; }
function optPaint(){ if(!FLOW.ready) return; const st = optState(), key = st.scope.join(), L = OPT_LAST && OPT_LAST.key===key ? OPT_LAST : null, room = st.scope[0]==='room';
  let cap = '', hint = ''; const S2 = window.lsdOpt2 && lsdOpt2.busy ? lsdOpt2.caption() : '';
  if(S2) cap = `<div class="opt-now">${escH(S2)}…</div>`;
  else if(OPT_BUSY) cap = 'Placing the drivers and ports…';
  else if(st.done){ if(L){ const nl = L.lim ? L.lim.length : 0, head = (L.log.length || L.won ? `${L.n} change${L.n===1 ? '' : 's'}` : 'Nothing needed changing') + (nl ? ` \u00b7 ${nl} limit${nl===1 ? '' : 's'} of this ${room ? 'room' : 'driver'}` : '');
      cap = (L.solved ? `<div class="opt-now">${escH(L.solved)}.</div>` : '') + `<details class="opt-more"${OPT_OPEN ? ' open' : ''}><summary>${head}</summary>` + (L.log.length ? `<div>${L.log.map(escH).join('; ')}.</div>` : L.won ? '' : '<div>Already at its best.</div>')
        + (nl ? `<div class="opt-lim"><b>As good as this ${room ? 'room' : 'driver'} allows:</b><ul>${L.lim.map(x=> '<li>' + escH(x) + '</li>').join('')}</ul></div>` : '') + (!room && window.lsdBoxes && lsdBoxes.optNote() ? `<p class="opt-box">${escH(lsdBoxes.optNote())}</p>` : '') + '</details>' + (L.changed.length ? '<button class="btn opt-undo" type="button">Undo</button>' : ''); }
    else cap = ''; }
  else if(st.had && st.drift) cap = `Changed since it was optimised: ${st.drift} reading${st.drift===1 ? '' : 's'} moved out of the window.`;
  else hint = room ? 'Finds the smoothest bass and applies the room fixes.' : 'Best size and tuning for this driver' + (st.scope.includes('xo') ? ', crossover fitted' : '') + ', checks fixed. You can undo it.';
  document.querySelectorAll('.optbtn').forEach(b=>{ const h = hint || 'Apply every fix the checks offer'; if(b.title!==h) b.title = h; });
  document.querySelectorAll('.optbtn').forEach(b=>{ const on = st.done && !OPT_BUSY && !S2; b.classList.toggle('done', on); b.disabled = OPT_BUSY; const txt = S2 ? 'Stop' : OPT_BUSY ? 'Optimising…' : on ? 'Optimised ✓' : 'Optimise'; if(b.textContent!==txt) b.textContent = txt; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  document.querySelectorAll('.opt-cap').forEach(c=>{ if(c.innerHTML!==cap) c.innerHTML = cap; }); }
