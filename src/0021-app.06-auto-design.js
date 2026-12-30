// ---------------------------------------------------------------
// AUTO DESIGN -- places each cone band's entry (distance, walls, port
// layout/count/size, chamber) for the flattest summed response while
// obeying every rule check. Pure functions of the settings object.
// ---------------------------------------------------------------
function mehRipple(r){ return r.ripple.max - r.ripple.min; }
function mehScore(r, p){
  const b = r.d[p]; let sc = mehRipple(r);
  if(b.nullRatio < 1.2) sc += (1.2 - b.nullRatio)*12;           // keep the reflection null clear of the band
  if(r.d.spacing && !r.d.spacing.ok) sc += 6;
  return sc;
}
function mehBandTop(s, d, p){ return p==='mid' ? d.loLp : (d.ways===3 ? d.wmXo : d.loLp); }
// do two bands' driver frames collide on a shared wall?
// do this band's drivers physically clash with the other band's drivers?
function mehConflict(d, p){ return !!(d[p] && d[p].hitOther); }
// hardware for one band at entry distance z: best-fitting walls/layout/ports
// Tiers relax the targets only when nothing buildable meets the strict ones:
// [chamber resonance as a multiple of band top, max port-area / horn-area]
const MEH_TIERS = [[2,1.5],[1.5,2],[1.25,3]];
function mehHardwareAt(s, p, z, clash){
  for(const [fm, parMax] of MEH_TIERS){ const r = mehHardwareTier(s, p, z, fm, parMax, clash); if(r.length) return r; }
  return [];
}
function mehHardwareTier(s, p, z, fm, parMax, clash){
  const d0 = computeMEH(s), top = mehBandTop(s, d0, p);
  const minArea = s[p+'Sd']*100/5;           // total port area >= Sd/5: at most 5:1 compression (Danley SH-50 runs ~4:1)
  const vfc = Math.max(5, Math.round(mehVfcEstimate(s[p+'Sd'], s[p+'Depth'])*0.6));  // cone cavity part-filled
  const Lp = Math.min(d0.t, 10);                                                       // counterbored ports
  const wallsOpts = ['all','sides','tb'];
  const found = [];
  const coneR = Math.sqrt(s[p+'Sd']*100/Math.PI);
  for(const walls of wallsOpts){
    // smallest driver offset (driver slid toward the mouth, ports stay put) that
    // clears the compression driver, its plate and the other drivers
    let off = null;
    for(let o=0; o<=coneR; o+=5){
      const d = computeMEH(Object.assign({}, s, { [p+'Z']:z, [p+'Walls']:walls, [p+'Off']:o }));
      const b = d[p]; if(!b.hitCD && !b.hitSelf && !b.hitFront && !b.hitFlare && !(clash && b.hitOther)){ off = o; break; }
    }
    if(off===null) continue;
    for(const shape of ['round','slot','taper','trap']) for(const layout of ['ring','row','corners']) for(const nP of [1,2,3,4]){
      if((shape==='slot' || shape==='trap') && nP>2) continue;
      if(layout==='corners' && nP%2) continue;
      const t = Object.assign({}, s, { [p+'Z']:z, [p+'Walls']:walls, [p+'Layout']:layout==='corners'?'ring':layout, [p+'Align']:layout==='corners'?'corners':'centre', [p+'Ports']:nP, [p+'PortShape']:shape,
        [p+'Taper']:1.6, [p+'SlotAspect']:3, [p+'PortLen']:Lp, [p+'Vfc']:vfc, [p+'Off']:off, damping:'heavy', _noClash:true });
      const kE = computeMEH(Object.assign({}, t, { _noClash:true }))[p].kEdge;
      const g1 = mehPortGeom(shape, 1, Lp, 1.6, 3, kE);             // area scales with size^2
      const dMin = Math.sqrt(minArea/(nP*g1.A));
      t[p+'PortDia'] = Math.round(Math.max(mehTunePort(shape, nP, Lp, vfc, fm*top, 1.6, 3, kE), dMin)*2)/2;
      const d = computeMEH(t), b = d[p];
      if(!b.fit || !b.areaOK || b.portAreaRatio > parMax || b.hitFront || b.hitFlare || !b.clear && !(b.hitOther && !clash)) continue;
      delete t._noClash;   // collision-cleared above; keep the flag out of the saved design
      found.push({ key: b.portAreaRatio + (b.overhang>0 ? 0.3 : 0) + off/200, s:t });
    }
  }
  // best few by port-area ratio (distinct walls/layout) go on to the full response test
  found.sort((a,b)=>a.key-b.key);
  return found.slice(0,3).map(f=>f.s);
}
function mehZRange(s, p){
  const d = computeMEH(s), top = mehBandTop(s, d, p);
  const zMax = Math.min(d.zB*0.9, Math.max(20, MEH_C/(4*top*0.6) - d.cd.path));  // beyond this the null is hopeless
  return { zMin:0, zMax };
}
// search entry distance: coarse sweep of feasible positions, then refine
function mehSearchZ(s, p, hardware, clash){
  const { zMin, zMax } = mehZRange(s, p);
  const step = Math.max(5, Math.round((zMax-zMin)/14/5)*5);
  const evalOne = t=>{ const r = mehSolve(Object.assign({}, t, { align:'auto', _fast:true, _noClash:true })); return { z:t[p+'Z'], s:t, score:mehScore(r,p), ripple:mehRipple(r) }; };
  const evalAt = z=>{
    let list;
    if(hardware) list = mehHardwareAt(s, p, z, clash);
    else { const t = Object.assign({}, s, { [p+'Z']:z }), dd = computeMEH(t); list = (dd[p].fit && dd[p].clear) ? [t] : []; }   // buildable, no collisions
    let best = null;
    list.forEach(t=>{ const e = evalOne(t); if(!best || e.score < best.score) best = e; });
    return best;
  };
  let best = null;
  // the current layout competes too, when it's buildable and clash-free, so auto never makes things worse
  if(hardware){ const d = computeMEH(Object.assign({}, s, { _noClash:false })), b = d[p]; if(b.fit && b.areaOK && !b.hitCD && !b.hitSelf && !b.hitFront && !b.hitFlare && !(clash && b.hitOther)) best = evalOne(Object.assign({}, s)); }
  for(let z=zMin; z<=zMax+0.01; z+=step){ const e = evalAt(z); if(e && (!best || e.score < best.score)) best = e; }
  if(!best) return null;
  for(const dz of [-step/2, step/2, -step/4, step/4]){
    const z = Math.round(best.z + dz); if(z<zMin || z>zMax) continue;
    const e = evalAt(z); if(e && e.score < best.score) best = e;
  }
  return best;
}
// full auto design: place every cone band optimally
function mehAutoDesign(s){
  let t = Object.assign({}, s, { align:'auto', damping:'heavy' });
  // 3-way: place mids freely first, then woofers clear of the mids' frames,
  // then re-check the mids against where the woofers ended up
  // (placement order can trap a local optimum, so 3-way also tries woofers
  // first and keeps whichever finished design scores better)
  const run = (start, order)=>{ let u = start; for(const [p, clash] of order){ const r = mehSearchZ(u, p, true, clash); if(r) u = r.s; } return u; };
  const clean = u=>{ const o = Object.assign({}, u); delete o._noClash; delete o._fast; return o; };
  if(t.ways!==3) return clean(run(t, [['woof',false]]));
  // sequence A places the mids with the woofers parked well down the horn, so a
  // leftover woofer position (e.g. from 2-way) can't skew where the mids land
  const far = Math.round(Math.min(mehZRange(t,'woof').zMax, computeMEH(t).zB*0.6));
  const A = run(Object.assign({}, t, { woofZ:far }), [['mid',false],['woof',true],['mid',true]]);
  const B = run(t, [['woof',false],['mid',true],['woof',true]]);
  const total = u=>{ const r = mehSolve(Object.assign({}, u, { _fast:true, _noClash:true })); return mehScore(r,'mid') + mehScore(r,'woof') - mehRipple(r); };
  t = clean(total(A) <= total(B) ? A : B);
  return t;
}
// best achievable score for band p with the user's current hardware (z only)
function mehOptimumZ(s, p){ return mehSearchZ(s, p, false); }
// MEH-CORE-END


// ===============================================================
// MULTI ENTRY HORNS tab -- UI, 3D model, graph, cut list, maths
// ===============================================================
const meh = Object.assign({}, MEH_BASE);
const mehTab = document.getElementById('tab-meh');
const MEH_NUM_KEYS_STR = ['ways','midCount','woofCount'];
let mehOpt = { key:null, mid:null, woof:null, pending:false }, mehOptTimer = null, mehRings = { mid:[], woof:[] };   // seg values that are numbers
let mScene=null, mCam, mRen, mCtl, mGroup, mGrid, mehFirstFrame=true, mehLast=null;

function mehFmt(k, v){
  if(k==='panelOpacity' || k==='encOpacity') return (+v).toFixed(2);
  if(/Angle2?$/.test(k)) return Math.round(v)+'°'; if(k==='flare2') return v >= 5 ? Math.round(v) + ' mm' : 'off';
  return Math.round(v);
}
function mehExtras(){ const on = { two:meh.flare2 >= 5, cx:!!meh.coax, thr:meh.thr >= 20, midrp:meh.midRear==='vented', woofrp:meh.woofRear==='vented' }; Object.keys(on).forEach(k=> mehTab.querySelectorAll('[data-'+k+']').forEach(el=>{ el.hidden = !on[k]; })); }
function mehSyncUI(){
  if(meh.midCount===2 && meh.midWalls==='all') meh.midWalls='sides';
  if(meh.woofCount===2 && meh.woofWalls==='all') meh.woofWalls='sides';
  mehTab.querySelectorAll('[data-k]').forEach(el=>{
    const k = el.dataset.k, v = meh[k];
    if(el.classList.contains('seg')){
      el.querySelectorAll('button').forEach(b=> b.classList.toggle('active', String(v)===b.dataset.v));
    } else if(el.type==='checkbox') el.checked = !!v;
    else if(document.activeElement!==el) el.value = v;
  });
  mehTab.querySelectorAll('[data-out]').forEach(el=>{ el.textContent = mehFmt(el.dataset.out, meh[el.dataset.out]); });
  mehTab.querySelectorAll('[data-pol]').forEach(el=>{ el.checked = meh[el.dataset.pol]===-1; el.disabled = meh.align==='auto'; });
  ['dlyHf','dlyMid','dlyWoof'].forEach(k=>{ const el=mehTab.querySelector(`[data-k="${k}"]`); if(el) el.disabled = meh.align==='auto'; });
  // "All four" only makes sense with 4 drivers
  ['mid','woof'].forEach(p=>{
    meh[p+'Count'] = meh[p+'Walls']==='all' ? 4 : 2;
    const sl = mehTab.querySelector(`[data-k="${p}SlotAspect"]`); if(sl) sl.disabled = !['slot','trap'].includes(meh[p+'PortShape']);
    mehTab.querySelectorAll(`.seg[data-k="${p}Layout"] button`).forEach(bb=> bb.disabled = meh[p+'Align']==='corners');
    const tp = mehTab.querySelector(`[data-k="${p}Taper"]`); if(tp) tp.disabled = meh[p+'PortShape']!=='taper';
    const vb = mehTab.querySelector(`[data-k="${p}Fb"]`); if(vb) vb.disabled = meh[p+'Rear']!=='vented';
  });
  mehExtras();
  if(meh.encLink!==false) meh.encT = meh.wallT;
  $('meh-enc-lock').classList.toggle('on', meh.encLink!==false);
  $('meh-enc-lock').innerHTML = meh.encLink!==false ? '&#128274;' : '&#128275;';
  mehTab.querySelector('[data-k="encT"]').disabled = meh.encLink!==false;
  if(document.activeElement!==mehTab.querySelector('[data-k="encT"]')) mehTab.querySelector('[data-k="encT"]').value = meh.encT;
  const manual = meh.mode==='manual';
  $('meh-sec-mid').style.display = (meh.ways===3 && manual) ? '' : 'none';
  ['meh-sec-horn','meh-sec-woof','meh-sec-dsp'].forEach(id=> $(id).style.display = manual ? '' : 'none');
  $('meh-auto-pop').style.display = manual ? 'none' : '';
  $('meh-auto-hint').style.display = manual ? 'none' : '';
  const wm = mehTab.querySelector('[data-k="wmXo"]').closest('.field');
  const wt = mehTab.querySelector('.seg[data-k="wmType"]').closest('.field');
  const dm = mehTab.querySelector('[data-k="dlyMid"]').closest('.field');
  [wm,wt,dm].forEach(el=> el.style.display = meh.ways===3 ? '' : 'none');
  mehTab.querySelectorAll('select[data-lib]').forEach(sel=>{ sel.value = String(meh[sel.dataset.lib+'Lib']); });
}

function mehApplyLib(kind, idx){
  if(kind==='cd'){
    const e = MEH_CD_LIB[idx]; if(!e) return;
    Object.assign(meh, { cdLib:idx, cdExit:e.cdExit, cdPath:e.cdPath, cdFs:e.cdFs, cdTop:e.cdTop, cdBody:e.cdBody, cdMinXo:e.minXo });
  } else {
    const e = MEH_CONE_LIB[idx]; if(!e) return;
    meh[kind+'Lib'] = idx;
    ['Sd','Fs','Qts','Vas','Frame','Depth'].forEach(f=> meh[kind+f] = e[f]);
    meh[kind+'Vfc'] = mehVfcEstimate(e.Sd, e.Depth);
  }
}

// ---- bind controls ----
mehTab.querySelectorAll('select[data-lib]').forEach(sel=>{
  const lib = sel.dataset.lib==='cd' ? MEH_CD_LIB : MEH_CONE_LIB;
  sel.innerHTML = lib.map((e,i)=>`<option value="${i}">${e.name}</option>`).join('');
  sel.addEventListener('change', ()=>{ mehApplyLib(sel.dataset.lib, +sel.value); mehSyncUI(); mehRefresh(); });
});
$('meh-preset').innerHTML = MEH_PRESETS.map((p,i)=>`<option value="${i}">${p.name}</option>`).join('');
$('meh-preset').addEventListener('change', ()=> mehLoadPreset(+$('meh-preset').value));
function mehLoadPreset(i){
  const keepDisplay = { mode:meh.mode, showBeam:meh.showBeam, encOpacity:meh.encOpacity, encT:meh.encT, encLink:meh.encLink, panelOpacity:meh.panelOpacity, showBox:meh.showBox, showDrivers:meh.showDrivers, showGrid:APP.grid, showBands:meh.showBands, showRaw:meh.showRaw };
  Object.assign(meh, MEH_BASE, MEH_PRESETS[i].v, keepDisplay);
  meh.presetIdx = i;
  $('meh-preset-note').textContent = MEH_PRESETS[i].note;
  mehFirstFrame = true;
  if(meh.mode==='auto') mehRunAuto(); else { mehSyncUI(); mehRefresh(); }
}
// Auto placement: optimise every cone band's position, walls, ports and chamber
// ---- heavy optimisation runs on a background thread (Web Worker built from the pure
// design core in this page), so the app never freezes; if the host blocks workers it
// falls back to running on the page exactly as before.
let mehWorker = null, mehWorkerReady = false, mehJobs = {}, mehJobId = 0;
const MEH_WORKER_TAIL = `
self.onmessage = e=>{ const { id, kind, s, c } = e.data; mehAir(c);
  if(kind==='ping'){ self.postMessage({ id, ok:true, out:'pong' }); return; }
  try{
    const out = kind==='auto' ? mehAutoDesign(s) : { mid: s.ways===3 ? mehOptimumZ(s,'mid') : null, woof: mehOptimumZ(s,'woof') };
    self.postMessage({ id, ok:true, out });
  }catch(err){ self.postMessage({ id, ok:false, err:String(err) }); }
};`;
try{
  const src = [...document.scripts].map(sc=> sc.textContent).find(t=> t.includes('// MEH-CORE-START') && t.includes('// MEH-CORE-END'));
  const a = src.indexOf('// MEH-CORE-START'), b = src.indexOf('// MEH-CORE-END');
  mehWorker = new Worker(URL.createObjectURL(new Blob([src.slice(a, b) + MEH_WORKER_TAIL], { type:'text/javascript' })));
  mehWorker.onmessage = e=>{ const j = mehJobs[e.data.id]; delete mehJobs[e.data.id]; if(j) e.data.ok ? j.res(e.data.out) : j.rej(e.data.err); };
  mehWorker.onerror = ()=>{ mehWorker = null; mehWorkerReady = false; Object.values(mehJobs).forEach(j=> j.rej('worker failed')); mehJobs = {}; };
  // the worker is only trusted once it answers a ping (a host that silently blocks it just leaves everything on the page)
  const pid = ++mehJobId; mehJobs[pid] = { res:()=>{ mehWorkerReady = true; }, rej:()=>{} };
  mehWorker.postMessage({ id:pid, kind:'ping' });
}catch(e){ mehWorker = null; }
function mehLocal(kind, s){ return kind==='auto' ? mehAutoDesign(s) : { mid: s.ways===3 ? mehOptimumZ(s,'mid') : null, woof: mehOptimumZ(s,'woof') }; }
function mehRun(kind, s){
  const plain = JSON.parse(JSON.stringify(s));
  const local = ()=> new Promise(res=> setTimeout(()=> res(mehLocal(kind, plain)), 20));
  if(mehWorker && !mehWorkerReady && !tRunning && !s.__w) return new Promise(res=>{ const t0 = performance.now(), look = ()=>{ if(!mehWorker || mehWorkerReady || performance.now() - t0 > 8000) res(); else setTimeout(look, 100); }; look(); }).then(()=> mehRun(kind, Object.assign({}, s, { __w:1 })));   // opened before the worker has answered: wait for it rather than hold the page
  delete plain.__w; if(!mehWorker || !mehWorkerReady) return local();
  return new Promise((res, rej)=>{
    const id = ++mehJobId;
    const timer = setTimeout(()=>{ delete mehJobs[id]; rej('timeout'); }, 90000);   // never hang: fall back after 90 s (a slow phone can need more than 20, and falling back holds the page)
    mehJobs[id] = { res:v=>{ clearTimeout(timer); res(v); }, rej:e=>{ clearTimeout(timer); rej(e); } };
    mehWorker.postMessage({ id, kind, s:plain, c:MEH_C });
  }).catch(()=> local());
}
const MEH_VIEW_KEYS = ['panelOpacity','encOpacity','showBox','showDrivers','showGrid','showBands','showRaw','showBeam'];
let mehAutoToken = 0;
let mehFirst = null, mehKept = false, mehAutoDue = false;   // the first placing waits until the loading screen is gone, and then runs in the background; opening the multi-entry horn starts it at once
function mehAutoLater(){ const sp = document.getElementById('lsd-splash'); if(!mehAutoDue) return; if(!window.lsdBooted || (sp && !sp.hidden) || tRunning){ setTimeout(mehAutoLater, 400); return; } if(meh.mode!=='auto'){ mehAutoDue = false; return; } if(mehWorker && !mehWorkerReady){ setTimeout(mehAutoLater, 400); return; } if(mehWorker) mehRunAuto(); }
function mehRunAuto(){
  if(!window.lsdBooted && window.appTab!=='meh'){ if(!mehAutoDue) setTimeout(mehAutoLater, 400); mehAutoDue = true; mehSyncUI(); mehRefresh(); return; }
  const start = mehAutoDue; mehAutoDue = false;
  if(start && !mehFirst){ const s = JSON.parse(JSON.stringify(meh)); mehFirst = { s, p:mehRun('auto', s) }; }
  $('meh-auto-note').innerHTML = 'Optimising driver and port positions&hellip;';
  $('meh-auto-chip').textContent = 'optimising…';
  $('meh-busy').hidden = false;
  mehSyncUI();
  if(mehFirst){ const F = mehFirst, tk = ++mehAutoToken, eq = (a, b)=> JSON.stringify(a)===JSON.stringify(b);   // the search starts from where the horn stands, so whatever was changed meanwhile (opening the tab brings the design's woofer along) is searched from the first placing, not from the unplaced horn
    F.p.then(function land(res){ if(window.lsdGfx && lsdGfx.busy()) return lsdGfx.wait().then(()=> land(res)); if(tk!==mehAutoToken || mehFirst!==F) return; mehFirst = null; mehLastSnap = null; const moved = Object.keys(meh).some(k=> !MEH_VIEW_KEYS.includes(k) && !/^(dly|pol)/.test(k) && !eq(meh[k], F.s[k]));
      Object.keys(res).forEach(k=>{ if(!eq(res[k], F.s[k]) && eq(meh[k], F.s[k])) meh[k] = res[k]; }); $('meh-busy').hidden = true; if(moved && meh.mode==='auto'){ mehRunAuto(); return; } mehSyncUI(); mehRefresh();
    }).catch(()=>{ if(mehFirst===F) mehFirst = null; if(tk===mehAutoToken) $('meh-busy').hidden = true; }); return; }
  const token = ++mehAutoToken, now = ()=> JSON.stringify(Object.keys(meh).filter(k=> !MEH_VIEW_KEYS.includes(k) && !/^(dly|pol)/.test(k)).sort().map(k=> [k, meh[k]])), was = now();
  mehRun('auto', meh).then(function land(res){ if(window.lsdGfx && lsdGfx.busy()) return lsdGfx.wait().then(()=> land(res));   // v0.529 not in the middle of a turn
    if(token !== mehAutoToken) return;                           // a newer run superseded this one
    if(now() !== was){ $('meh-busy').hidden = true; if(meh.mode==='auto') mehRunAuto(); return; }   // v0.481 changed or loaded meanwhile: never put the old design back
    const view = {}; MEH_VIEW_KEYS.forEach(k=> view[k] = meh[k]); // keep display tweaks made while it ran
    Object.assign(meh, res, view);
    $('meh-busy').hidden = true;
    mehSyncUI(); mehRefresh();
  }).catch(()=>{ if(token === mehAutoToken) $('meh-busy').hidden = true; });
}
// valid ranges for every typed-in number (same limits the design maths clamps to);
// out-of-range entries snap to the nearest limit and the box shows what's actually used
const MEH_LIMITS = { wallT:[3,60], encT:[3,60], cdExit:[10,80], cdPath:[0,200], cdMinXo:[100,10000], cdFs:[100,5000],
  cdTop:[2000,30000], cxXo:[1000,15000], cxPath:[0,200], cxFs:[100,10000], cxTop:[2000,40000], thr:[0,400], cdSet:[0,150], thrWall:[2,30], thrN:[0,8,1], thrBcd:[20,300], thrHd:[2,20], cdBody:[40,400], dlyHf:[0,5], dlyMid:[0,5], dlyWoof:[0,5] };
['mid','woof'].forEach(p=> Object.assign(MEH_LIMITS, { [p+'RpN']:[1,12,1], [p+'RpW']:[5,600], [p+'RpH']:[5,600], [p+'RpW2']:[0,600], [p+'RpH2']:[0,600], [p+'Ports']:[1,12,1], [p+'PortDia']:[3,150], [p+'PortLen']:[0.5,200],
  [p+'Vfc']:[1,50000], [p+'Vb']:[0.05,1000], [p+'Fb']:[10,400], [p+'Sd']:[5,2000], [p+'Fs']:[10,1000], [p+'Qts']:[0.1,1.5],
  [p+'Vas']:[0.05,1000], [p+'Frame']:[30,600], [p+'Depth']:[10,300], [p+'SlotAspect']:[1,8], [p+'Taper']:[1,3], [p+'Off']:[-100,400] }));
Object.entries(MEH_LIMITS).forEach(([k,[mn,mx]])=>{ const el = mehTab.querySelector(`input[type=number][data-k="${k}"]`); if(el){ el.min = mn; el.max = mx; } });
mehTab.querySelectorAll('input[data-k]').forEach(el=>{
  const k = el.dataset.k;
  const handler = ()=>{
    if(el.type==='checkbox') meh[k] = el.checked;
    else {
      let v = parseFloat(el.value); if(!isFinite(v)){ el.value = meh[k]; return; }
      const lim = MEH_LIMITS[k];
      if(lim){ v = Math.max(lim[0], Math.min(lim[1], v)); if(lim[2]) v = Math.round(v); if(el.type==='number') el.value = v; }
      meh[k] = v;
    }
    const out = mehTab.querySelector(`[data-out="${k}"]`); if(out) out.textContent = mehFmt(k, meh[k]); mehExtras();
    mehRefresh();
  };
  el.addEventListener(el.type==='range' ? 'input' : 'change', handler);
});
mehTab.querySelectorAll('.seg[data-k]').forEach(seg=>{
  const k = seg.dataset.k;
  seg.querySelectorAll('button').forEach(b=> b.addEventListener('click', ()=>{
    if(b.disabled) return;
    const prev = meh[k];
    meh[k] = MEH_NUM_KEYS_STR.includes(k) ? +b.dataset.v : b.dataset.v;
    // one driver per wall: keep driver count and walls consistent
    const cw = k.match(/^(mid|woof)(Count|Walls)$/);
    if(cw){ const p = cw[1];
      if(cw[2]==='Walls') meh[p+'Count'] = meh[p+'Walls']==='all' ? 4 : 2;
      else meh[p+'Walls'] = meh[p+'Count']===4 ? 'all' : (meh[p+'Walls']==='all' ? 'sides' : meh[p+'Walls']); }
    // switching 2-way/3-way re-places everything optimally (both modes); entering Auto does too
    if((k==='ways' && prev!==meh[k]) || (k==='mode' && meh[k]==='auto' && prev!=='auto')) return mehRunAuto();
    mehSyncUI(); mehRefresh();
  }));
});
$('meh-enc-lock').addEventListener('click', ()=>{ meh.encLink = meh.encLink===false; if(meh.encLink) meh.encT = meh.wallT; mehSyncUI(); mehRefresh(); });
mehTab.querySelectorAll('[data-snap]').forEach(b=> b.addEventListener('click', ()=>{
  const p = b.dataset.snap, o = mehOpt[p]; if(!o) return;
  meh[p+'Z'] = o.z; mehSyncUI(); mehRefresh();
}));
mehTab.querySelectorAll('[data-pol]').forEach(el=> el.addEventListener('change', ()=>{ meh[el.dataset.pol] = el.checked ? -1 : 1; mehRefresh(); }));
mehTab.querySelectorAll('[data-tune]').forEach(b=> b.addEventListener('click', ()=>{
  const p = b.dataset.tune, d = computeMEH(meh), band = d[p]; if(!band) return;
  // chamber at 2x band top, but never more than 5:1 compression (keeps port air speed down)
  const g1 = mehPortGeom(band.shape, 1, band.Lp, band.taperK, band.aspect, band.kEdge);
  const dMin = Math.sqrt(band.Sd*100/5/(band.nP*g1.A));
  meh[p+'PortDia'] = Math.round(Math.max(mehTunePort(band.shape, band.nP, band.Lp, band.vfc, 2*band.top, band.taperK, band.aspect, band.kEdge), dMin)*2)/2;
  mehSyncUI(); mehRefresh();
}));

// ---- status notes ----
function mehMark(state){ return state==='ok' ? '<b style="color:var(--good)">✓</b>' : state==='warn' ? '<b style="color:var(--copper)">!</b>' : '<b style="color:var(--danger)">✗</b>'; }
function mehBandNote(d, b, label){
  const L = [];
  const nr = b.nullRatio;
  L.push(`${mehMark(nr>=1.2?'ok':nr>=0.9?'warn':'bad')} Reflection null ${Math.round(b.fNull)} Hz = ${nr.toFixed(2)}&times; the ${Math.round(b.top)} Hz low-pass (path ${Math.round(b.path)} mm from CD diaphragm; quarter-wave limit at the low-pass is ${Math.round(MEH_C/(4*b.top))} mm).`);
  L.push(`${mehMark(b.areaOK?'ok':'bad')} Horn area at entry ${Math.round(b.A/100)} cm&sup2; ${b.areaOK?'&le;':'&gt;'} ${Math.round(b.Amax/100)} cm&sup2; limit (circle of circumference &lambda; at ${Math.round(b.top)} Hz).`);
  const fr = b.fh/b.top;
  L.push(`${mehMark(fr>=1.5?'ok':fr>=1?'warn':'bad')} Port/chamber resonance ${Math.round(b.fh)} Hz = ${fr.toFixed(2)}&times; band top${fr<1?' -- it cuts into this band':fr<1.5?' -- acts as extra low-pass':''}.`);
  L.push(`${mehMark(b.portAreaRatio<=1?'ok':b.portAreaRatio<=2?'warn':'bad')} All ${label} ports = ${b.portAreaRatio.toFixed(2)}&times; the horn cross-section there${b.portAreaRatio>1?' -- big side-branch, deeper notch in bands passing by':''}.`);
  L.push(`${mehMark(b.fit?'ok':'bad')} Ports ${b.fit?'fit':'do not fit'} the wall (${Math.round(b.footprint)} mm across vs ${Math.round(b.across)} mm wall${!b.fitAlong?'; run past the throat or mouth along the wall':''}${b.edgeOK===false?'; part of a port crosses the horn\'s inner edge -- move the entry out, use smaller ports, a row, or slots':''}${b.ribOK===false?'; the holes run into each other -- move the entry out, use smaller ports, fewer ports, or a row':''}).`);
  if(b.overhang>0) L.push(`${mehMark('warn')} Frame overhangs the wall edge by ${Math.round(b.overhang)} mm each side -- needs a mounting block / chamber plate.`);
  L.push(`${mehMark(b.hitCD?'bad':'ok')} ${b.hitCD?'Driver hits the compression driver / its mounting plate -- raise the driver offset or move the entry out.':'Clears the compression driver and its plate.'}`);
  if(b.hitFlare) L.push(`${mehMark('bad')} The driver runs into the boards of the second flare. Make the second flare shorter or less wide, or move the entry towards the throat.`);
  if(b.hitFront) L.push(`${mehMark('bad')} The driver reaches ${Math.round(b.hitFront)} mm through the front of the box. Move the entry towards the throat, use a longer or wider horn, or a smaller driver.`);
  L.push(`${mehMark(b.hitSelf||b.hitOther?'bad':'ok')} ${b.hitSelf?'Drivers on neighbouring walls hit each other -- use fewer walls, an offset, or move out.':b.hitOther?'Hits the other band\'s drivers -- change walls, offset or position.':'Clears the other drivers.'}`);
  L.push(`${mehMark(b.compRatio<=6?'ok':b.compRatio<=10?'warn':'bad')} Compression ratio ${b.compRatio.toFixed(1)}:1 (cone area &divide; port area; Danley's SH-50 runs about 4:1, 10:1 audibly strains).`);
  if(b.off!==0 || !b.underCone) L.push(`${mehMark(b.underCone?'ok':'warn')} Driver offset ${Math.round(b.off)} mm: ports ${b.underCone?'still sit under the cone':'run past the cone edge -- needs a duct in the chamber (adds volume)'}.`);
  if(b.coneRatio>0.5) L.push(`${mehMark('warn')} Cone &Oslash; ${Math.round(b.coneDia)} mm is ${b.coneRatio.toFixed(2)}&lambda; at ${Math.round(b.top)} Hz -- port-phase cancellation across the cone likely.`);
  if(b.fHM < b.top) L.push(`${mehMark(meh.massEq?'warn':'bad')} Horn mass roll-off from about ${Math.round(b.fHM)} Hz (2F<sub>s</sub>/Q<sub>ts</sub>, approx.)${meh.massEq?' -- EQ assumed':''}.`);
  L.push(`Rear box: f<sub>c</sub> ${Math.round(b.fc)} Hz${b.vented?' (vented)':`, Q<sub>tc</sub> ${b.qtc.toFixed(2)}`}.`); if(b.rp) L.push(mehRpNote(b));
  return L.join('<br>');
}
// v0.481 the coaxial driver and the throat adapter in the Horn checks, and the ports of a vented rear box
function mehExtraNotes(d){ const L = [];
  if(d.cx){ const t = (d.cx.cxPath - d.cx.cdPath)/MEH_C*1000, ok = d.cx.cxXo > d.hfHp*1.5 && d.cx.cxXo >= d.cx.cxFs && d.cx.cxXo <= d.cx.cdTop, cy = Math.abs(t)/1000*d.cx.cxXo; L.push(`${mehMark(ok ? 'ok' : 'bad')} Coaxial driver: crossover between the two at ${Math.round(d.cx.cxXo)} Hz ${ok ? 'suits both diaphragms' : 'is outside what the two diaphragms cover together (above 1.5&times; the HF high-pass and the small one\'s resonance, below the large one\'s upper limit)'}.`);
    L.push(d.cx.cxAlign ? Math.abs(t) < 0.0005 ? `${mehMark('ok')} Both diaphragms are the same distance from the exit: no delay.` : `${mehMark('ok')} Delay the ${t < 0 ? 'small' : 'large'} diaphragm by ${Math.abs(t).toFixed(3)} ms.` : `${mehMark(cy < 0.1 ? 'ok' : cy < 0.25 ? 'warn' : 'bad')} No delay: the two arrive ${(cy*360).toFixed(0)}&deg; apart at the crossover.`); }
  if(d.cx && /^LR[26]$/.test(meh.cxType)) L.push(`${mehMark('ok')} ${meh.cxType} between the two diaphragms needs one of them wired the other way round. The curve has that in it.`);
  if(d.steep > 45.5) L.push(`${mehMark('warn')} Some board edges are bevelled ${d.steep.toFixed(0)}&deg; from square. Most saws tilt to 45&deg;, so stand the board on edge in a jig, or choose a narrower coverage.`);
  if(meh.thr >= 20){ const A = d.z0 ? mehAdapter(d, meh) : null; L.push(!d.z0 ? `${mehMark('bad')} No room for a throat adapter: the first holes start too close to the driver.` : A.err ? `${mehMark('bad')} Throat adapter: ${A.err}` : `${mehMark(d.z0 < meh.thr - 0.5 ? 'warn' : 'ok')} Throat adapter ${Math.round(d.z0 + d.set)} mm long${d.set ? `, ${Math.round(d.set)} mm of it behind the start of the horn` : ''}${d.z0 < meh.thr - 0.5 ? ', cut short because the first holes start there' : ''}, ending at ${d.Wz(d.z0).toFixed(1)} &times; ${d.Hz(d.z0).toFixed(1)} mm.`); }
  return L.length ? L.join('<br>') + '<br>' : ''; }
function mehRpNote(b){ const p = b.rp, r = p.area/b.Sd; if(!(p.len > 0)) return `${mehMark('bad')} Rear ports: too small to tune ${b.vb} L as high as ${Math.round(b.fb)} Hz, even as plain holes. Make them larger or tune lower.`;
  return `${mehMark(p.len > 600 ? 'bad' : r < 0.1 ? 'warn' : 'ok')} Rear ports: ${p.n} per driver, ${Math.round(p.w1)} &times; ${Math.round(p.h1)} mm${p.w2!==p.w1 || p.h2!==p.h1 ? ` going to ${Math.round(p.w2)} &times; ${Math.round(p.h2)} mm` : ''}, ${Math.round(p.len)} mm long for ${Math.round(b.fb)} Hz${p.len > 600 ? ': too long to build, use fewer or smaller ports' : r < 0.1 ? `. Their area is only ${Math.round(100*r)}% of the cone, so they may be noisy when loud` : ''}. They are in the cut list, not in the 3D model.`; }
// the four boards of each rear port: top and bottom cover the sides
function mehRpBoards(d, b){ const p = b.rp, nm = b.key==='mid' ? 'Mid' : 'Woofer', q = 2*b.n*p.n, sl = (u, v)=> Math.hypot(p.len, (u - v)/2), n = `for ${b.n*p.n} rear port${b.n*p.n > 1 ? 's' : ''}; the opening is ${Math.round(p.w1)} &times; ${Math.round(p.h1)} mm inside the box and ${Math.round(p.w2)} &times; ${Math.round(p.h2)} mm outside`;
  return [{ part:nm + ' port top / bottom', qty:q, a:p.w1 + 2*d.t, b:p.w2 + 2*d.t, l:sl(p.h1, p.h2), t:d.t, note:n + '; covers the edges of the sides' }, { part:nm + ' port side', qty:q, a:p.h1, b:p.h2, l:sl(p.w1, p.w2), t:d.t, note:n + '; fits between top and bottom' }]; }
function mehNotes(r){
  const d = r.d;
  const cdOK = d.cd.xoOK;
  $('meh-horn-note').innerHTML = `Mouth ${Math.round(d.Wm)} &times; ${Math.round(d.Hm)} mm; enclosure approx ${Math.round(d.cabinet.w)} W &times; ${Math.round(d.cabinet.h)} H &times; ${Math.round(d.cabinet.d)} D mm.<br>`+
    `Pattern control down to ${Math.round(d.fpcH)} Hz horizontal, ${Math.round(d.fpcV)} Hz vertical.<br>`+
    (d.two ? `Second flare ${Math.round(d.H2)}&times;${Math.round(d.V2)}&deg; over the last ${Math.round(d.f2)} mm, from an opening of ${Math.round(d.Wz(d.zB))} &times; ${Math.round(d.Hz(d.zB))} mm.${d.f2 < meh.flare2 - 0.5 ? ' It takes at most 60% of the horn.' : ''}${d.H2 > meh.hAngle2 || d.V2 > meh.vAngle2 ? ' It never opens less than the first part.' : ''}<br>` : '')+
    mehExtraNotes(d) + `${mehMark(cdOK?'ok':'bad')} HF high-pass ${Math.round(d.hfHp)} Hz ${cdOK?'&ge;':'&lt;'} CD minimum ${Math.round(d.cd.minXo)} Hz.`;
  if(d.mid) $('meh-mid-note').innerHTML = mehBandNote(d, d.mid, 'mid');
  let w = mehBandNote(d, d.woof, 'woofer');
  if(d.spacing) w += `<br>${mehMark(d.spacing.ok?'ok':'bad')} Woofer-to-mid entry spacing ${Math.round(d.spacing.gap)} mm vs &lambda;/4 = ${Math.round(d.spacing.max)} mm at ${Math.round(d.wmXo)} Hz.`;
  $('meh-woof-note').innerHTML = w;
  const rp = r.ripple.max - r.ripple.min, rawp = r.ripple.rawMax - r.ripple.rawMin;
  const pol = k=> r.pol[k]===-1 ? ' (inverted)' : '';
  $('meh-dsp-note').innerHTML = `${meh.align==='auto'?'Auto-aligned':'Manual'} delays: HF ${r.dly.hf.toFixed(2)} ms${pol('hf')}`+
    (d.ways===3?`, mids ${r.dly.mid.toFixed(2)} ms${pol('mid')}`:'')+`, woofers ${r.dly.woof.toFixed(2)} ms${pol('woof')}.<br>`+
    `${mehMark(rp<=(r.solved?6:3)?'ok':rp<=6||r.solved?'warn':'bad')} Summed ripple ${rp.toFixed(1)} dB${r.solved?' before EQ,':''} peak-to-peak over ${Math.round(r.ripple.lo)}&ndash;${Math.round(r.ripple.hi)} Hz (no DSP delay: ${rawp.toFixed(1)} dB).`;
  ['horn','woof','dsp'].concat(d.mid?['mid']:[]).forEach(mehChip);
  if(meh.align==='auto'){ meh.dlyHf=r.dly.hf; meh.dlyMid=r.dly.mid; meh.dlyWoof=r.dly.woof; meh.polHf=r.pol.hf; meh.polMid=r.pol.mid; meh.polWoof=r.pol.woof; mehSyncUI(); }
}
function mehChip(sec){
  const html = $('meh-'+sec+'-note').innerHTML;
  const n = re=> (html.match(re)||[]).length;
  const ok = n(/>✓<\/b>/g), w = n(/>!<\/b>/g), bad = n(/>✗<\/b>/g);
  $('meh-'+sec+'-chip').innerHTML = `<b style="color:var(--good)">✓${ok}</b>${w?` <b style="color:var(--copper)">!${w}</b>`:''}${bad?` <b style="color:var(--danger)">✗${bad}</b>`:''}`;
}
function mehHUD(r){
  const d = r.d;
  $('meh-s-cov').innerHTML = `${Math.round(d.H)}&times;${Math.round(d.V)}<span class="u">&deg;</span>`;
  { const a = modelAccuracy('meh', d, meh); if(a){ $('meh-s-acc').innerHTML = a.pct+'<span class="u">%</span>'; $('meh-s-accbox').className = 'stat acc ' + (a.pct >= 80 ? 'good' : a.pct >= 65 ? 'mid' : 'low'); $('meh-s-accbox').title = a.text; } }
  $('meh-s-mouth').innerHTML = `${Math.round(d.Wm)}&times;${Math.round(d.Hm)}<span class="u">mm</span>`;
  $('meh-s-pc').innerHTML = `${Math.round(d.fpcH)} / ${Math.round(d.fpcV)}<span class="u">Hz</span>`;
  $('meh-s-rip').innerHTML = `${(r.ripple.max-r.ripple.min).toFixed(1)}<span class="u">dB p-p</span>`;
}

// ---- frequency chart ----
let MF_W=640, MF_H=150; const MF_L=30, MF_B=16, MF_T=6, MF_R=8, MF_DBMIN=-30, MF_FMIN=20, MF_FMAX=20000;
let MF_DBMAX=6;
function mfX(f){ return MF_L + Math.log(f/MF_FMIN)/Math.log(MF_FMAX/MF_FMIN)*(MF_W-MF_L-MF_R); }
function mfY(db){ const c=Math.max(MF_DBMIN,Math.min(MF_DBMAX,db)); return MF_T + (1-(c-MF_DBMIN)/(MF_DBMAX-MF_DBMIN))*(MF_H-MF_T-MF_B); }
function mfPath(rows, key){ return rows.map((p,i)=>(i?'L':'M')+mfX(p.f).toFixed(1)+' '+mfY(p[key]).toFixed(1)).join(' '); }
function mehChart(r){ { const e = $('meh-freq-svg'); if(window.lsdGSize){ [MF_W, MF_H] = lsdGSize(e); e.setAttribute('viewBox', `0 0 ${MF_W} ${MF_H}`); } e._d = r; }
  const d = r.d, rows = r.rows, xs = window.lsdXS && lsdXS.mehGraph ? lsdXS.mehGraph(r) : null;
  MF_DBMAX = Math.max(6, Math.ceil((Math.max(...rows.map(x=>x.sum)) + 3)/6)*6);
  let g = '';
  [20,50,100,200,500,1000,2000,5000,10000,20000].forEach(f=>{
    const x = mfX(f).toFixed(1);
    g += `<line class="fq-grid" x1="${x}" y1="${MF_T}" x2="${x}" y2="${MF_H-MF_B}"/><text class="fq-axis-text" x="${x}" y="${MF_H-3}" text-anchor="middle">${f>=1000?f/1000+'k':f}</text>`;
  });
  [MF_DBMAX>6?MF_DBMAX:null,0,-10,-20,-30].filter(v=>v!==null).forEach(db=>{ const y=mfY(db).toFixed(1); g += `<line class="fq-grid" x1="${MF_L}" y1="${y}" x2="${MF_W-MF_R}" y2="${y}"/><text class="fq-axis-text" x="4" y="${(+y+3).toFixed(1)}">${db}</text>`; });
  const sum = mfPath(rows,'sum');
  let s = `<path class="fq-area" d="${sum} L ${mfX(MF_FMAX).toFixed(1)} ${mfY(MF_DBMIN).toFixed(1)} L ${mfX(MF_FMIN).toFixed(1)} ${mfY(MF_DBMIN).toFixed(1)} Z"/>`;
  if(meh.showBands){
    s += `<path class="fq-hf" d="${mfPath(rows,'hf')}"/><path class="fq-woof" d="${mfPath(rows,'woof')}"/>`;
    if(d.mid) s += `<path class="fq-mid" d="${mfPath(rows,'mid')}"/>`;
  }
  if(xs) s += `<path class="fq-raw" d="${mfPath(xs.one,'sum')}"/>`;
  if(meh.showRaw) s += `<path class="fq-raw" d="${mfPath(rows,'raw')}"/>`;
  if(meh.showBeam){
    // beamwidth vs frequency on a 0-180 deg right-hand scale
    const yDeg = deg=> MF_T + (1 - deg/180)*(MF_H-MF_T-MF_B);
    const bw = (ang, fpc)=> xs && xs.bw ? (ang===d.H ? xs.bw.h : xs.bw.v).map((q, i)=> (i?'L':'M') + mfX(q[0]).toFixed(1)+' '+yDeg(q[1]).toFixed(1)).join(' ') : rows.map((p,i)=> (i?'L':'M') + mfX(p.f).toFixed(1)+' '+yDeg(Math.min(180, ang*Math.max(1, fpc/p.f))).toFixed(1)).join(' ');
    s += `<path class="fq-bwh" d="${bw(d.H, d.fpcH)}"/><path class="fq-bwv" d="${bw(d.V, d.fpcV)}"/>`;
    [0,90,180].forEach(deg=>{ s += `<text class="fq-axis-text" x="${MF_W-2}" y="${(yDeg(deg)+3).toFixed(1)}" text-anchor="end">${deg}&deg;</text>`; });
    s += `<text class="fq-bw-text" x="${(mfX(MF_FMAX)-34).toFixed(1)}" y="${(yDeg(d.H)-3).toFixed(1)}" text-anchor="end">H ${Math.round(d.H)}&deg;</text><text class="fq-bw-text v" x="${(mfX(MF_FMAX)-34).toFixed(1)}" y="${(yDeg(d.V)-3).toFixed(1)}" text-anchor="end">V ${Math.round(d.V)}&deg;</text>`;
  }
  s += `<path class="fq-curve" d="${sum}"/>`;
  const marks = [{f:d.hfHp,t:'HF xo',c:'fq-mark'}];
  if(Math.abs(d.loLp-d.hfHp)>5) marks.push({f:d.loLp,t:'LP',c:'fq-mark'});
  if(d.mid) marks.push({f:d.wmXo,t:'W/M xo',c:'fq-mark'}, {f:d.mid.fNull,t:'mid null',c:'fq-null'});
  marks.push({f:d.woof.fNull,t:'woof null',c:'fq-null'});
  // labels go on the first row where they don't overlap an earlier label
  const rowEnds = [];
  marks.filter(m=> m.f>=MF_FMIN && m.f<=MF_FMAX).sort((a,b)=>a.f-b.f).forEach(m=>{
    const xv = mfX(m.f), w = m.t.length*5.4 + 4, x0 = xv - w/2;
    let row = rowEnds.findIndex(e=> e < x0); if(row<0){ row = rowEnds.length; rowEnds.push(0); }
    rowEnds[row] = xv + w/2;
    const x = xv.toFixed(1);
    s += `<line class="${m.c}" x1="${x}" y1="${MF_T}" x2="${x}" y2="${MF_H-MF_B}"/><text class="${m.c}-text" x="${x}" y="${MF_T+9+row*9}" text-anchor="middle">${m.t}</text>`;
  });
  $('meh-freq-svg').innerHTML = g + s;
  measDraw($('meh-freq-svg'), 'meh');
}

// ---- 3D model ----
function mehPanelMat(offset){
  const opaque = meh.panelOpacity >= 0.999;
  return new THREE.MeshStandardMaterial({ color:0x9aa1ab, transparent:!opaque, opacity:meh.panelOpacity, roughness:0.95, metalness:0,
    depthWrite:opaque, side:THREE.DoubleSide, polygonOffset:!!offset, polygonOffsetFactor:offset||0, polygonOffsetUnits:offset||0 });
}
function mehEnsureScene(){
  if(mScene) return;
  const host = $('meh-viewport');
  mScene = new THREE.Scene();
  mCam = new THREE.PerspectiveCamera(38, Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight), 1, 20000);
  mRen = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  mRen.setPixelRatio(Math.min(devicePixelRatio,2));
  mRen.setSize(host.clientWidth, host.clientHeight);
  mRen.outputEncoding = THREE.sRGBEncoding;
  host.appendChild(mRen.domElement); mRen.domElement.style.touchAction = 'none';
  mCtl = new THREE.OrbitControls(mCam, mRen.domElement);
  mCtl.enableDamping = true; mCtl.dampingFactor = 0.08; mCtl.minDistance = 150; mCtl.maxDistance = 9000;
  mScene.add(new THREE.HemisphereLight(0xffffff, 0x555a63, 0.8));
  const dl = new THREE.DirectionalLight(0xffffff, 0.8); dl.position.set(500,900,700); mScene.add(dl);
  const fl = new THREE.DirectionalLight(0xffffff, 0.25); fl.position.set(-600,300,-400); mScene.add(fl);
  mGrid = new THREE.GridHelper(4000, 80, 0x4a4f57, 0x4a4f57);
  mGrid.material.transparent = true; mGrid.material.opacity = APP.gridOpacity; mGrid.material.depthWrite = false; mScene.add(mGrid);
  mGroup = new THREE.Group(); mScene.add(mGroup);
  window.addEventListener('resize', ()=>{ if(window.appTab==='meh') mehOnResize(); });
  (function loop(){ requestAnimationFrame(loop); if(window.appTab!=='meh') return; mCtl.update(); if(window.lsdGfx) lsdGfx.frame(mRen, mCtl, mCam); if(!window.lsdNeedDraw || lsdNeedDraw(mRen, mScene, mCam)) mRen.render(mScene, mCam); })();
}
function mehOnResize(){
  if(!mRen) return;
  const host = $('meh-viewport'); if(!host.clientWidth || !host.clientHeight) return;
  mCam.aspect = host.clientWidth/host.clientHeight; mCam.updateProjectionMatrix();
  mRen.setSize(host.clientWidth, host.clientHeight);
}
function mehDisposeGroup(){
  while(mGroup.children.length){ const o = mGroup.children.pop();
    o.traverse(c=>{ if(c.geometry) c.geometry.dispose(); if(c.material) (Array.isArray(c.material)?c.material:[c.material]).forEach(m=>m.dispose()); }); }
}
// wall frames: u = across, v = along the wall toward the mouth, n = outward
function mehWallFrames(d){
  const sH=Math.sin(d.aH), cH=Math.cos(d.aH), sV=Math.sin(d.aV), cV=Math.cos(d.aV), h=d.dt/2;
  const V3 = (x,y,z)=> new THREE.Vector3(x,y,z);
  return {
    r:{ side:true,  a:d.aH, u:V3(0,1,0),  v:V3(sH,0,cH),  n:V3(cH,0,-sH),  o:V3(h,0,0) },
    l:{ side:true,  a:d.aH, u:V3(0,-1,0), v:V3(-sH,0,cH), n:V3(-cH,0,-sH), o:V3(-h,0,0) },
    t:{ side:false, a:d.aV, u:V3(-1,0,0), v:V3(0,sV,cV),  n:V3(0,cV,-sV),  o:V3(0,h,0) },
    b:{ side:false, a:d.aV, u:V3(1,0,0),  v:V3(0,-sV,cV), n:V3(0,-cV,-sV), o:V3(0,-h,0) },
  };
}
function mehOnWall(b, w){ return b.walls==='all' || (b.walls==='sides' && (w==='r'||w==='l')) || (b.walls==='tb' && (w==='t'||w==='b')); }
function mehPortCentres(b, alpha){
  const v0 = b.z/Math.cos(alpha);
  return b.lay.pts.map(([u,dv])=> [u, v0 + dv]);
}
// hole outline on the inner face: circle, or a stadium slot with its long axis along the wall
function mehPortPath(b, u, v, kE){
  const hp = new THREE.Path();
  if(b.shape==='trap'){
    const l = b.pg.l, v1 = v - l/2, v2 = v + l/2, hf = vv=> b.d/2 + (vv - v)*kE;
    hp.setFromPoints([new THREE.Vector2(u-hf(v1),v1), new THREE.Vector2(u+hf(v1),v1), new THREE.Vector2(u+hf(v2),v2), new THREE.Vector2(u-hf(v2),v2)]);
    hp.closePath(); return hp;
  }
  if(b.shape!=='slot'){ hp.absarc(u, v, b.d/2, 0, Math.PI*2, true); return hp; }
  const r = b.d/2, half = b.d*b.aspect/2 - r, pts = [];
  for(let k=0;k<=12;k++){ const a = Math.PI*k/12; pts.push(new THREE.Vector2(u + r*Math.cos(a), v + half + r*Math.sin(a))); }
  for(let k=0;k<=12;k++){ const a = Math.PI + Math.PI*k/12; pts.push(new THREE.Vector2(u + r*Math.cos(a), v - half + r*Math.sin(a))); }
  hp.setFromPoints(pts); hp.closePath(); return hp;
}
function mehBuildModel(d){
  mehDisposeGroup();
  const frames = mehWallFrames(d);
  const y0 = d.cabinet.h/2, zT = -d.L/2;
  const shift = new THREE.Vector3(0, y0, zT);
  const wallMat = mehPanelMat(0);
  const bands = [d.mid, d.woof].filter(Boolean);
  mehRings = { mid:[], woof:[] };
  const more = []; if(d.two){ const f = mehWallFrames(Object.assign({}, d, { aH:d.aH2, aV:d.aV2 })), at = { r:[d.Wz(d.zB)/2, 0], l:[-d.Wz(d.zB)/2, 0], t:[0, d.Hz(d.zB)/2], b:[0, -d.Hz(d.zB)/2] }; Object.keys(f).forEach(w=>{ f[w].o.set(at[w][0], at[w][1], d.zB); more.push([w, Object.assign(f[w], { two:true })]); }); }
  Object.entries(frames).concat(more).forEach(([w,F])=>{
    // Butt joints: top/bottom sit between the side walls, so a side wall's
    // edge lies in the top/bottom panels' OUTER plane and a top/bottom edge
    // lies in the side walls' INNER plane. hw(v, depth) is the panel's
    // half-width at slant distance v and depth into the panel (0 = inner face).
    const a = F.a, aO = F.side ? F.two ? d.aV2 : d.aV : F.two ? d.aH2 : d.aH, tanO = Math.tan(aO), extra = F.side && !d.two ? d.t/Math.cos(aO) : 0, W0 = (F.two ? d.walls2 : d.walls)[F.side ? 'side' : 'tb'], lim = F.two && (F.side ? d.trimV : d.trimH) ? (F.side ? d.Hm : d.Wm)/2 : 1e9, h0 = !F.two ? d.dt/2 : (F.side ? d.Hz(d.zB) : d.Wz(d.zB))/2, Ls = F.two ? d.f2 : d.zB, Vs = F.two ? 0 : d.z0/Math.cos(a);
    const hw = (v, wd)=> h0 + (v*Math.cos(a) - wd*Math.sin(a))*tanO + extra + (d.two ? wd/Math.cos(aO) : 0);
    const S = Ls/Math.cos(a);
    const sh = new THREE.Shape();
    sh.moveTo(-hw(Vs,0),Vs); sh.lineTo(hw(Vs,0),Vs); sh.lineTo(hw(S,0),S); sh.lineTo(-hw(S,0),S); sh.lineTo(-hw(Vs,0),Vs);
    const tapers = [];   // tapered ports: flare these holes out on the outer face
    bands.forEach(b=>{ if(F.two || !mehOnWall(b,w)) return;
      // same placement + edge check the design core uses (mehPlacePorts)
      const pl = mehPlacePorts(b, a, tanO, d.dt, d.zB, d.t), kE = pl.kE;
      pl.ports.forEach(({u, v, inside})=>{
        if(!inside) return;   // a port crossing the horn's inner edge is flagged red in the notes, not cut through the panel edge
        sh.holes.push(mehPortPath(b, u, v, kE));
        if(b.shape==='taper') tapers.push({ u, v, r:b.d/2, k:b.taperK });
      });
    });
    const g = new THREE.ExtrudeGeometry(sh, { depth:d.t, bevelEnabled:false, curveSegments:20 });
    // Re-cut the outer face: each end as far past the inner one as its bevel says (e0, e1), the long edges butted or mitred
    { const pos = g.attributes.position, v0o = Vs + d.t*W0.e0, v1o = S + d.t*W0.e1;
      for(let i=0;i<pos.count;i++){
        if(pos.getZ(i) < d.t*0.5) continue;
        let u = pos.getX(i), v = pos.getY(i);
        for(const tp of tapers){ const du = u-tp.u, dv = v-tp.v; if(du*du+dv*dv <= tp.r*tp.r*1.05){ u = tp.u + du*tp.k; v = tp.v + dv*tp.k; break; } }
        const st = Math.abs(v - Vs) < 0.01, en = Math.abs(v - S) < 0.01; if((st || en) && Math.abs(Math.abs(u) - hw(v,0)) < 0.01){ v = st ? v0o : v1o; u = Math.sign(u)*Math.min(hw(v,d.t), lim); }   // only the four corners move: the holes go square through the board
        pos.setXY(i, u, v);
      }
      pos.needsUpdate = true; g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, wallMat);
    const M4 = new THREE.Matrix4().makeBasis(F.u, F.v, F.n).setPosition(F.o.clone().add(shift));
    m.applyMatrix4(M4);
    addEdgeLines(m, 0.85);
    mGroup.add(m);
    // drivers on the outside of this wall
    if(meh.showDrivers && !F.two) bands.forEach(b=>{ if(!mehOnWall(b,w)) return;
      const along = b.z/Math.cos(F.a) + b.off;   // driver centre may sit offset from its ports
      const c = F.o.clone().add(shift).addScaledVector(F.v, along).addScaledVector(F.n, d.t);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), F.n);
      // front ring: coloured green / yellow / red by how close this entry is to optimal (see mehStatusPaint)
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(b.frame/2, b.frame/2, 6, 40), new THREE.MeshStandardMaterial({ color:0x3f7a52, emissive:0x000000, roughness:0.6 })); ring.userData.mehDrv = b.key;
      ring.quaternion.copy(q); ring.position.copy(c).addScaledVector(F.n, 3+2); mGroup.add(ring); mehRings[b.key].push(ring);
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(b.frame*0.22, b.frame*0.46, b.depth*0.6, 32), new THREE.MeshStandardMaterial({ color:0x3a3e45, roughness:0.7 }));
      basket.userData.mehDrv = b.key + '-basket'; basket.quaternion.copy(q); basket.position.copy(c).addScaledVector(F.n, 8 + b.depth*0.3); mGroup.add(basket);
      const mag = new THREE.Mesh(new THREE.CylinderGeometry(b.frame*0.26, b.frame*0.26, b.depth*0.4, 32), new THREE.MeshStandardMaterial({ color:0x55595f, roughness:0.5 }));
      mag.userData.mehDrv = b.key + '-magnet'; mag.quaternion.copy(q); mag.position.copy(c).addScaledVector(F.n, 8 + b.depth*0.8); mGroup.add(mag);
    });
  });
  // compression driver behind the throat
  if(meh.showDrivers){
    const bd = d.cd.body, dep = Math.max(50, bd*0.55);
    const cdm = new THREE.Mesh(new THREE.CylinderGeometry(bd/2, bd/2, dep, 40), new THREE.MeshStandardMaterial({ color:0xb5702f, roughness:0.45, metalness:0.2 }));
    cdm.userData.mehDrv = 'cd'; cdm.rotation.x = Math.PI/2; cdm.position.set(0, y0, zT - (d.z0 ? 0 : d.t) - d.set - dep/2); mGroup.add(cdm);
  }
  // throat mounting plate
  const pw = d.plateW;
  if(d.z0){ const A = mehAdapter(d, meh) || {}, tri = A.tri || (mehAdapter(d, Object.assign({}, meh, { thrN:0 })) || {}).tri || [], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(2), 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mehPanelMat(1)); m.userData.mehThroat = 1; m.position.set(0, y0, zT - d.set); mGroup.add(m); }
  else { const plate = new THREE.Mesh(new THREE.BoxGeometry(pw, pw, d.t), mehPanelMat(1));
  plate.position.set(0, y0, zT - d.t/2); addEdgeLines(plate, 0.6); mGroup.add(plate); }
  if(meh.showBox){
    // enclosure: sides full height, top/bottom between them, back inset; the horn mouth fills the front
    const C = d.cabinet, e = C.encT, op = meh.encOpacity, opaque = op >= 0.999;
    const encMat = new THREE.MeshStandardMaterial({ color:0x9aa1ab, transparent:!opaque, opacity:op, depthWrite:opaque, side:THREE.DoubleSide,
      roughness:0.95, polygonOffset:true, polygonOffsetFactor:2, polygonOffsetUnits:2 });
    const zF = d.L/2, zB = zF - C.d, zc = (zF+zB)/2;
    const panel = (w_, h_, d_, x, y, z)=>{ const m = new THREE.Mesh(new THREE.BoxGeometry(w_, h_, d_), encMat); m.position.set(x, y, z); addEdgeLines(m, 0.35); mGroup.add(m); };
    panel(e, C.h, C.d, -(C.w/2 - e/2), y0, zc);  panel(e, C.h, C.d, C.w/2 - e/2, y0, zc);
    panel(C.w-2*e, e, C.d, 0, y0 + C.h/2 - e/2, zc);  panel(C.w-2*e, e, C.d, 0, y0 - C.h/2 + e/2, zc);
    panel(C.w-2*e, C.h-2*e, e, 0, y0, zB + e/2);
    if(mehFrame2(C)){ const fx = (C.w - 2*e - C.mw)/2, fy = (C.h - 2*e - C.mh)/2; if(fy > 0.5) [-1, 1].forEach(k=> panel(C.w-2*e, fy, e, 0, y0 + k*(C.mh + fy)/2, zF - e/2)); if(fx > 0.5) [-1, 1].forEach(k=> panel(fx, C.mh, e, k*(C.mw + fx)/2, y0, zF - e/2)); }
  }
  mGrid.visible = APP.grid; mGrid.material.opacity = APP.gridOpacity;
  if(mehSection) mehApplySection();
}
function mehFrame(dirArr){
  const box = new THREE.Box3().setFromObject(mGroup); if(box.isEmpty()) return;
  box.expandByScalar(10);
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
  const vf = THREE.MathUtils.degToRad(mCam.fov);
  const dist = Math.max((size.y/2)/Math.tan(vf/2), (size.x/2)/Math.tan(vf/2)/mCam.aspect, (size.z/2)/Math.tan(vf/2)/mCam.aspect) + Math.max(size.x,size.y,size.z)/2;
  const dir = new THREE.Vector3(...(dirArr||[0.62,0.5,0.75])).normalize();
  mCam.position.copy(center).addScaledVector(dir, dist);
  mCtl.target.copy(center); mCtl.update();
}
$('meh-btn-reset').addEventListener('click', ()=> mehFrame());
mehTab.querySelectorAll('#meh-viewctl [data-view]').forEach(b=> b.addEventListener('click', ()=>{
  mehFrame({ front:[0,0,1], side:[1,0,0.0001], top:[0,1,0.0001] }[b.dataset.view]);
}));

