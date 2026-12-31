
// lsdLog(where, error): a small ring buffer of caught problems, so a failure that was handled quietly can still be found
window.LSD_LOG = [];
window.lsdLog = (where, e, quiet)=>{ try{ const m = e && (e.message || e.code) ? String(e.message || e.code) : String(e); window.LSD_LOG.push({ t:new Date().toISOString().slice(11,19), where:String(where).slice(0,60), msg:m.slice(0,300) }); if(window.LSD_LOG.length > 100) window.LSD_LOG.shift(); if(!quiet) console.warn('[LSD]', where, m); }catch(err){} };
window.addEventListener('unhandledrejection', e=>{ window.lsdLog('promise', e && e.reason); });
window.addEventListener('error', e=>{ if(/^ResizeObserver loop/.test(e.message || '')) return; try{ let b = document.getElementById('app-err'); if(!b){ b = document.createElement('div'); b.id = 'app-err'; b.setAttribute('role','alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:200;background:#b8412a;color:#fff;font:12px/1.4 system-ui,sans-serif;padding:8px 12px;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer'; b.title = 'Click to hide'; b.onclick = ()=> b.remove(); document.body.appendChild(b); }
  b.textContent = 'Something in the app failed: ' + (e.message || 'unknown error') + (e.lineno ? ' (line ' + e.lineno + ')' : '') + '. Some buttons may not work. Copy this text to Claude.'; }catch(err){} });
// ---------------------------------------------------------------
// v3.26 storage. lsdLS works like localStorage but never throws: it keeps values in memory, writes the browser's storage when
// that is allowed, and mirrors your designs, library, theme and tab to the artifact's own database (doc state/kv). Inside Claude
// the browser's storage can be blocked or cleared, so without the mirror a driver added to the library was gone after a reload.
// The database copy also follows you to another device. API keys (lsd-ai), test history and measurements stay on this device.
// ---------------------------------------------------------------
// v0.528 how often anything the screens are worked out from has changed: a stored setting, or an answer from a solve
var lsdFixed = (function(){ const M = new Map(); return (sel, fresh)=>{ let q = M.get(sel); const now = performance.now(); if(!q || fresh || now - q.t > 4000 || q.L.some(e=> !e.isConnected)) M.set(sel, q = { t:now, L:[...document.querySelectorAll(sel)] }); return q.L; }; })();
var lsdTurn = { n:0, nav:/^lsd-(tab|spk|grp-.*|boxkind|ws-.*|kvt|gt-(sealed|ported|ob|th|fh|bp|print|xo|room|esl|planar)|tl|flow-col|col2-.*)$/ }; try{ const W0 = window.Worker; if(W0) window.Worker = class extends W0 { constructor(){ super(...arguments); this.addEventListener('message', ()=>{ lsdTurn.n++; }); } }; }catch(e){}
var lsdLS = (function(){
  const mem = {}, meta = {}, handlers = [], SYNC = k=> /^lsd-(lib|gt-[a-z0-9]+|tl|meh-design-v1|theme|tab|app|nest|taborder|ways|spk|order|startsys|secorder|bub|cols|graphpin|graphrow)$/.test(k);
  let real = null; try{ real = window.localStorage; real.getItem('lsd-kvt'); }catch(e){ real = null; }
  try{ const m = real ? JSON.parse(real.getItem('lsd-kvt')||'{}') : null; if(m && typeof m==='object') Object.assign(meta, m); }catch(e){}
  let db = null, timer = null, dirty = new Set(), ready = false, state = 'local only', exists = false;
  const saveMeta = ()=>{ try{ if(real) real.setItem('lsd-kvt', JSON.stringify(meta)); }catch(e){} };
  const api = {
    getItem(k){ if(Object.prototype.hasOwnProperty.call(mem, k)) return mem[k]; let v = null; try{ v = real ? real.getItem(k) : null; }catch(e){} if(v!==null) mem[k] = v; return v; },
    setItem(k, v){ v = String(v); const same = api.getItem(k)===v; if(!same && !lsdTurn.nav.test(k)) lsdTurn.n++; mem[k] = v; try{ if(real) real.setItem(k, v); }catch(e){}
      // before the database copy has been read, start-up writes are weak (time 0) so they never overwrite a newer saved design
      if(!same && SYNC(k)){ meta[k] = ready ? Date.now() : (meta[k] || 0); saveMeta(); if(ready){ dirty.add(k); api.flushSoon(); } } },
    // v0.472 a removed value is remembered as removed, with its time, or the database copy would bring it back at the next start
    removeItem(k){ const had = api.getItem(k)!==null; delete mem[k]; try{ if(real) real.removeItem(k); }catch(e){} if(had && SYNC(k)){ mem[k] = null; meta[k] = ready ? Date.now() : (meta[k] || 0); saveMeta(); if(ready){ dirty.add(k); api.flushSoon(); } } },
    synced:SYNC, load(k, v){ handlers.forEach(([test, fn])=>{ if(test(k)) fn(k, v); }); }, on(test, fn){ handlers.push([test, fn]); },
    get status(){ return state; }, get browserStorage(){ return !!real; }, get ready(){ return ready; }, get db(){ return db; },
    retry(){ Object.keys(mem).forEach(k=>{ if(SYNC(k)) dirty.add(k); }); return api.flush(); },
    dump(){ const o = {}; Object.keys(mem).forEach(k=>{ if(SYNC(k) && mem[k]!=null) o[k] = mem[k]; }); return o; },
    // create, read, update and delete a scratch record in the real database
    async health(){ if(!db) return { ok:null, msg:'no app database in this view' }; const t0 = Date.now(), ref = db.doc('state/health'), v = 'h' + t0;
      try{ await ref.set({ v, t:t0 }); let g = await ref.get(); if(!(g && g.exists && g.data().v===v)) throw new Error('the record did not read back');
        await ref.update({ u:1 }); g = await ref.get(); if(!(g.data().u===1)) throw new Error('the update did not read back'); await ref.delete();
        return { ok:true, msg:`create, read, update and delete worked (${Date.now() - t0} ms)` }; }catch(e){ return { ok:false, msg:(e && (e.code || e.message)) || 'failed' }; } },
    flushSoon(){ if(!db) return; clearTimeout(timer); timer = setTimeout(api.flush, 1200); },
    async flush(){ if(!db || !dirty.size) return; const up = {}; dirty.forEach(k=>{ if(mem[k]!==undefined) up[k] = { v:mem[k], t:meta[k] || Date.now() }; }); dirty = new Set();
      // update() only merges into a record that exists (a missing one is refused), so the first write creates it with set(), holding every synced value
      const full = ()=>{ const o = {}; Object.keys(mem).forEach(k=>{ if(SYNC(k) && mem[k]!==undefined && mem[k]!==null) o[k] = { v:mem[k], t:meta[k] || 1 }; }); return Object.assign(o, up); };
      try{ if(exists) await db.doc('state/kv').update(up); else await db.doc('state/kv').set(full()); exists = true; state = 'saved to the app database'; }
      catch(e){ try{ await db.doc('state/kv').set(full()); exists = true; state = 'saved to the app database'; }catch(e2){ state = 'database write failed'; lsdLog('storage save', e2, true); } } },
    get exists(){ return exists; },
    // merge a database snapshot: newer database values are loaded into the app, newer (or only) local values are written back
    merge(remote){ const push = [];
      Object.keys(remote||{}).forEach(k=>{ const r = remote[k]; if(!SYNC(k) || !r || !(typeof r.v==='string' || r.v===null)) return; const lt = meta[k] || 0, cur = api.getItem(k);
        if(r.v===null){ if(cur!==null && r.t > lt){ mem[k] = null; meta[k] = r.t; try{ if(real) real.removeItem(k); }catch(e){} } else if(cur!==null && lt > r.t) push.push(k); return; }
        if(cur===null && lt > r.t){ mem[k] = null; push.push(k); return; }   // removed here after it was saved there
        if(cur===null || r.t > lt){ if(cur===r.v){ meta[k] = r.t; return; } mem[k] = r.v; meta[k] = r.t; lsdTurn.n++; try{ if(real) real.setItem(k, r.v); }catch(e){}
          handlers.forEach(([test, fn])=>{ if(test(k)) try{ fn(k, r.v); }catch(e){ lsdLog('storage load '+k, e, true); } }); }
        else if(lt > r.t && cur!==r.v) push.push(k); });
      Object.keys(mem).forEach(k=>{ if(SYNC(k) && mem[k]!=null && !(remote||{})[k]){ if(!meta[k]) meta[k] = 1; push.push(k); } });
      saveMeta(); push.forEach(k=> dirty.add(k)); },
    start(){ setTimeout(async ()=>{
      try{ db = window.claude && window.claude.use ? await window.claude.use('db') : null; }catch(e){ db = null; }
      if(!db){ ready = true; state = real ? 'this browser only' : 'not saved (storage blocked, no database)'; return; }
      let remote = {}; try{ const snap = await db.doc('state/kv').get(); exists = !!(snap && snap.exists); remote = exists ? (snap.data() || {}) : {}; }catch(e){ lsdLog('storage load', e, true); }
      api.merge(remote); ready = true; state = 'saved to the app database'; api.flushSoon();
      try{ db.doc('state/kv').onSnapshot(sn=>{ if(sn && sn.exists){ exists = true; api.merge(sn.data() || {}); } }); }catch(e){} }, 0); }
  };
  return api;
})();
// ---------------------------------------------------------------
// App-wide settings (shared by every tab) + the header-menu overlay window.
// Defined first so every tab's refresh can call ovlLive() safely.
// ---------------------------------------------------------------
const APP_VERSION = '0.537.1';
const APP_KEY = 'lsd-app';
// v0.472 is this the very first start? Then the app opens on its own example. After that it opens where you left off
var LSD_KEYS = ['lsd-spk', 'lsd-ways', 'lsd-tl', 'lsd-meh-design-v1'].concat(['sealed','ported','ob','th','fh','bp','print','esl','planar','xo','room'].map(k=> 'lsd-gt-' + k));
function lsdIsFirst(get){ return !LSD_KEYS.some(k=> get(k)!==null && get(k)!==undefined); }   // v0.475 every place a design is saved
var LSD_FIRST = lsdIsFirst(k=> lsdLS.getItem(k));
const lsdObj = v=> v && typeof v==='object' && !Array.isArray(v) ? v : {};
const APP = { grid:false, gridOpacity:0.5, flags:{}, showNums:false, showStuff:true, showVol:true, showField:false, showMap:false, mapF:40, showDrv:true, showDims:true, allDims:false, snapMid:true, showPath:true, showFlex:false, showParts:false, v535:true, units:'metric' };
try{ const o = JSON.parse(lsdLS.getItem(APP_KEY)||'{}'); if(typeof o.grid==='boolean') APP.grid = o.grid; ['showNums','showStuff','showVol','showDrv','showParts','showDims','allDims','snapMid','showPath','showFlex','chkMin'].forEach(k=>{ if(typeof o[k]==='boolean' && (k!=='showParts' || o.v535)) APP[k] = o[k]; }); if(typeof o.chkH==='number' && o.chkH >= 0 && o.chkH < 3000) APP.chkH = o.chkH; if(typeof o.gridOpacity==='number' && o.gridOpacity>=0.05 && o.gridOpacity<=1) APP.gridOpacity = o.gridOpacity; if(o.flags && typeof o.flags==='object') Object.keys(o.flags).forEach(k=>{ if(typeof o.flags[k]==='boolean') APP.flags[k] = o.flags[k]; }); }catch(e){}
function appGrids(){ const g = [window.gridHelper]; try{ g.push(mGrid); }catch(e){} try{ Object.keys(GT).forEach(k=>{ if(GT[k].grid) g.push(GT[k].grid); }); }catch(e){} return g.filter(Boolean); }
function appApply(){
  if(typeof state!=='undefined') state.showGrid = APP.grid;
  try{ meh.showGrid = APP.grid; }catch(e){}
  appGrids().forEach(g=>{ g.visible = APP.grid; g.material.opacity = APP.gridOpacity; });
  document.body.classList.remove('compact');   // v3.61 the compact view was removed
  document.querySelectorAll('[data-app]').forEach(el=>{ const k = el.dataset.app; if(el.type==='checkbox') el.checked = !!APP[k]; else el.value = APP[k]; });
  document.querySelectorAll('[data-appout]').forEach(el=> el.textContent = Number(APP[el.dataset.appout]).toFixed(el.dataset.appout==='mapF' ? 0 : 2));
  try{ lsdLS.setItem(APP_KEY, JSON.stringify(Object.assign({}, APP, { fpMin:undefined }))); }catch(e){}   // v0.536 a minimised graph belongs to its own window: it is neither saved nor shared
}
APP.fpMin = false;   // v0.421 the graphs always open with the app: a hidden graph is not restored
// Overlay window: OVL[name] = { title, live, render(body, tools, first) }
const OVL = {};
let ovlCur = null, ovlTimer = null;
function openOvl(name){
  const o = OVL[name]; if(!o) return;
  ovlCur = name;
  const ov = document.getElementById('ovl');
  document.getElementById('ovl-title').textContent = typeof o.title==='function' ? o.title() : o.title;
  document.getElementById('ovl-tools').innerHTML = ''; document.getElementById('ovl-body').innerHTML = '';
  ov.dataset.name = name; ov.hidden = false;
  o.render(document.getElementById('ovl-body'), document.getElementById('ovl-tools'), true);
  document.getElementById('ovl-close').focus();
}
function closeOvl(){ if(typeof FLOW!=='undefined' && FLOW){ FLOW.adding = false; if(FLOW.slot){ FLOW.slot = ''; LV.kind = ''; } } const o = OVL[ovlCur]; if(o && o.close) o.close(); ovlCur = null; document.getElementById('ovl').hidden = true; }
function ovlLive(){
  if(APP.flags.testWatch && window.lsdBooted){ try{ testWatchKick(); }catch(e){} }
  if(!ovlCur || !OVL[ovlCur] || !OVL[ovlCur].live) return;
  clearTimeout(ovlTimer);
  ovlTimer = setTimeout(()=>{ const o = OVL[ovlCur]; if(o && o.live){ if(o.title && typeof o.title==='function') document.getElementById('ovl-title').textContent = o.title(); o.render(document.getElementById('ovl-body'), document.getElementById('ovl-tools'), false); } }, 120);
}

// ---------------- MEASUREMENTS (FRD / ZMA) ----------------
// Imported REW / ARTA / VituixCAD style text files: frequency, value (dB or Ω) and optional phase per line.
// They overlay any graph, feed the crossover tab as real driver loads and responses, and check a room curve against EBU Tech 3276.
var MEAS_KEY = 'lsd-meas', MEAS_COLORS = ['#d4a017', '#c2185b', '#00897b', '#5e35b1'];
var MEAS = { files:[], assign:{}, overlay:{}, align:'auto' };
try{ const o = JSON.parse(lsdLS.getItem(MEAS_KEY)||'null'); if(o && Array.isArray(o.files)){ MEAS.files = o.files.filter(f=> f && Array.isArray(f.pts) && f.pts.length > 3).slice(0, 40); MEAS.assign = o.assign && typeof o.assign==='object' ? o.assign : {}; MEAS.overlay = o.overlay && typeof o.overlay==='object' ? o.overlay : {}; if(o.align==='raw') MEAS.align = 'raw'; } }catch(e){ if(window.lsdLog) lsdLog('measurements load', e); }
function measSave(){ try{ lsdLS.setItem(MEAS_KEY, JSON.stringify(MEAS)); }catch(e){ if(window.lsdLog) lsdLog('measurements save (storage full?)', e); } }
// MEAS-CORE-START (pure: parsing and interpolation)
function measParse(text, name){
  const pts = [];
  String(text||'').split(/\r?\n/).forEach(l=>{ l = l.trim(); if(!l || !/^[-+.\d]/.test(l)) return; if(l.includes(',') && !l.includes('.')){ const w = l.split(/[\s;]+/).filter(Boolean); if(w.length > 1 && w.every(q=> /^[-+]?\d+(,\d+)?(e[-+]?\d+)?$/i.test(q))) l = l.replace(/,/g, '.'); }   // v0.467 decimal commas
    // headers and comments start with a letter or * # ;
    const n = l.replace(/,(?=\s*-?\d)/g, ' ').split(/[\s;\t]+/).map(Number).filter(v=> isFinite(v));
    if(n.length >= 2 && n[0] > 0) pts.push([n[0], n[1], n.length > 2 ? n[2] : 0]); });
  pts.sort((a, b)=> a[0] - b[0]);
  const clean = pts.filter((p, i)=> i===0 || p[0] > pts[i-1][0]);
  const ext = /\.(frd|zma|txt)$/i.exec(name||''), byExt = ext && ext[1].toLowerCase();
  const vals = clean.map(p=> p[1]), mn = Math.min(...vals), mx = Math.max(...vals);
  // impedance: all positive, a few ohms to a few hundred; response: dB, often negative or 60–120
  const head = /^\W*freq[^\n]*/im.exec(String(text||'')), said = head ? (/ohm|impedance|\bZ\b/i.test(head[0]) ? 'zma' : /spl|\bdB/i.test(head[0]) ? 'frd' : '') : '';   // v0.467 REW says it in the line above the numbers
  const kind = byExt==='zma' ? 'zma' : byExt==='frd' ? 'frd' : said || (mn > 0.5 && mn < 60 && mx < 300 && mx/mn > 1.5 ? 'zma' : 'frd');
  return { name:String(name||'measurement').slice(0, 80), kind, pts:clean.length > 4000 ? LSDCore.sweep.thin(clean, kind==='zma') : clean };
}
// value and phase at f by log-frequency interpolation; null outside the measured range
function measAt(m, f){ const P = m.pts; if(!P.length || f < P[0][0] || f > P[P.length-1][0]) return null;
  let lo = 0, hi = P.length - 1; while(hi - lo > 1){ const mid = (lo + hi) >> 1; if(P[mid][0] > f) hi = mid; else lo = mid; }
  const a = P[lo], b = P[hi], t = b[0]===a[0] ? 0 : Math.log(f/a[0])/Math.log(b[0]/a[0]);
  let dp = b[2] - a[2]; if(dp > 180) dp -= 360; if(dp < -180) dp += 360;
  return [a[1] + (b[1] - a[1])*t, a[2] + dp*t]; }
// as a complex number: response -> pressure ratio (from dB), impedance -> ohms
function measCx(m, f){ const v = measAt(m, f); if(!v) return null; const mag = m.kind==='frd' ? Math.pow(10, v[0]/20) : v[0], ph = v[1]*Math.PI/180; return [mag*Math.cos(ph), mag*Math.sin(ph)]; }
// mean level (dB) over a band
function measMean(m, f1, f2){ const v = m.pts.filter(p=> p[0] >= f1 && p[0] <= f2).map(p=> p[1]); return v.length ? v.reduce((a, b)=> a + b, 0)/v.length : NaN; }
// EBU Tech 3276: 1/3-octave band levels, Lm = mean of the bands centred 200 Hz–4 kHz, tolerance ±3 dB over that range
const EBU_BANDS = [20,25,31.5,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500,16000,20000];
function measThirds(m){ return EBU_BANDS.map(fc=>{ const lo = fc/Math.pow(2, 1/6), hi = fc*Math.pow(2, 1/6), v = m.pts.filter(p=> p[0] >= lo && p[0] < hi).map(p=> Math.pow(10, p[1]/10));
  if(!v.length){ const a = measAt(m, fc); return [fc, a ? a[0] : NaN]; } return [fc, 10*Math.log10(v.reduce((a, b)=> a + b, 0)/v.length)]; }); }
function measEbu(m){ const b = measThirds(m), core = b.filter(([f, v])=> f >= 200 && f <= 4000 && isFinite(v)); if(core.length < 10) return null;
  const Lm = core.reduce((a, [, v])=> a + v, 0)/core.length, dev = b.map(([f, v])=> [f, v - Lm]), out = dev.filter(([f, v])=> f >= 200 && f <= 4000 && Math.abs(v) > 3);
  return { Lm, dev, out, worst:Math.max(...core.map(([, v])=> Math.abs(v - Lm))) }; }
// MEAS-CORE-END
const measById = id=> MEAS.files.find(f=> f.id===id) || null;
// axis mapping of a drawn frequency graph, read back from its labels (same convention as the graph window)
function measMap(svg){ const fx = [], dy = [];
  svg.querySelectorAll('text.fq-axis-text').forEach(t=>{ const x = +t.getAttribute('x'), y = +t.getAttribute('y'), v = t.textContent;
    if(t.getAttribute('text-anchor')==='middle'){ const f = gvFreq(v); if(f > 0) fx.push([x, f]); } else { const d = parseFloat(v); if(isFinite(d)) dy.push([y - 3, d]); } });
  if(fx.length < 2 || dy.length < 2) return null; fx.sort((a, b)=> a[0]-b[0]); dy.sort((a, b)=> a[0]-b[0]);
  const [x0, f0] = fx[0], [x1, f1] = fx[fx.length-1], [y0, d0] = dy[0], [y1, d1] = dy[dy.length-1];
  return { X:f=> x0 + (x1 - x0)*Math.log(f/f0)/Math.log(f1/f0), Y:d=> y0 + (d - d0)*(y1 - y0)/(d1 - d0), D:y=> d0 + (y - y0)*(d1 - d0)/(y1 - y0), F:x=> f0*Math.pow(f1/f0, (x - x0)/(x1 - x0)), dlo:Math.min(d0, d1), dhi:Math.max(d0, d1), y0, y1 }; }
// draw the chosen measurements on a graph; 'auto' lines a response up with the graph's main curve between 300 Hz and 3 kHz
function measDraw(svg, tabId){
  try{
    if(!svg || !MEAS) return; svg.querySelectorAll('.fq-meas').forEach(e=> e.remove());
    const panel = svg.closest('.g-fp, #freqpanel, #meh-freqpanel'), leg = panel && panel.querySelector('.fp-legend'); if(leg) leg.querySelectorAll('.ms-leg').forEach(e=> e.remove());
    const ids = (MEAS.overlay[tabId] || []).filter(id=> measById(id) && measById(id).kind==='frd'); if(!ids.length) return;
    const M = measMap(svg); if(!M) return;
    const main = svg.querySelector('path.fq-curve'); let mainMean = NaN;
    if(main){ const n = (main.getAttribute('d')||'').match(/-?\d+(?:\.\d+)?/g)||[], v = []; for(let i=0;i+1<n.length;i+=2){ const f = M.F(+n[i]); if(f >= 300 && f <= 3000) v.push(M.D(+n[i+1])); } if(v.length) mainMean = v.reduce((a, b)=> a + b, 0)/v.length; }
    ids.forEach((id, k)=>{ const m = measById(id), col = MEAS_COLORS[k % MEAS_COLORS.length], mm = measMean(m, 300, 3000), off = MEAS.align==='auto' && isFinite(mainMean) && isFinite(mm) ? mainMean - mm : 0;
      const pts = m.pts.filter((p, i)=> i % Math.max(1, Math.floor(m.pts.length/400))===0).map(p=> [M.X(p[0]), M.Y(Math.max(M.dlo - 2, Math.min(M.dhi + 2, p[1] + off)))]).filter(q=> isFinite(q[0]) && isFinite(q[1]) && q[0] >= 0 && q[0] <= 6000);
      if(pts.length < 2) return;
      const pa = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pa.setAttribute('class', 'fq-meas'); pa.setAttribute('d', pts.map((q, i)=> (i?'L':'M')+q[0].toFixed(1)+','+q[1].toFixed(1)).join('')); pa.style.stroke = col; svg.appendChild(pa);
      if(leg){ const sp = document.createElement('span'); sp.className = 'ms-leg'; sp.innerHTML = `<i style="background:${col}"></i>${escH(m.name)}${off ? ` (${off > 0 ? '+' : ''}${off.toFixed(1)} dB)` : ''}`; leg.appendChild(sp); } });
  }catch(e){ if(window.lsdLog) lsdLog('measurement overlay', e); }
}
function measRedrawAll(){ try{ if(window.appTab==='tl') refresh(); else if(window.appTab==='meh') mehRefresh(); else if(GT[window.appTab]) gRefresh(GT[window.appTab]); }catch(e){ if(window.lsdLog) lsdLog('measurement redraw', e); } }
// small chart in the measurements window: the room curve in 1/3 octaves against the EBU ±3 dB band
function measEbuSvg(r){ const W = 640, H = 170, x = f=> 34 + Math.log(f/20)/Math.log(1000)*(W - 44), lim = 12, y = v=> 8 + (lim - Math.max(-lim, Math.min(lim, v)))/(2*lim)*(H - 24);
  let o = [20,50,100,200,500,1000,2000,5000,10000,20000].map(f=> `<line class="fq-grid" x1="${x(f)}" x2="${x(f)}" y1="8" y2="${H-16}"/><text class="fq-axis-text" x="${x(f)}" y="${H-4}" text-anchor="middle"${x(f) > W - 14 ? ' dx="-6"' : ''}>${f>=1000 ? f/1000+'k' : f}</text>`).join('') +
    [-12,-9,-6,-3,0,3,6,9,12].map(v=> `<line class="fq-grid" x1="34" x2="${W-10}" y1="${y(v)}" y2="${y(v)}"/><text class="fq-axis-text" x="30" y="${y(v)+3}" text-anchor="end">${v}</text>`).join('');
  o += `<path class="fq-null" d="M${x(200)},${y(3)}L${x(4000)},${y(3)}"/><path class="fq-null" d="M${x(200)},${y(-3)}L${x(4000)},${y(-3)}"/><path class="fq-null" d="M${x(200)},${y(-3)}L${x(200)},${y(3)}"/><path class="fq-null" d="M${x(4000)},${y(-3)}L${x(4000)},${y(3)}"/>`;
  o += `<path class="fq-curve" d="${r.dev.filter(q=> isFinite(q[1])).map((q, i)=> (i?'L':'M')+x(q[0]).toFixed(1)+','+y(q[1]).toFixed(1)).join('')}"/>`;
  r.dev.forEach(([f, v])=>{ if(isFinite(v)) o += `<circle cx="${x(f).toFixed(1)}" cy="${y(v).toFixed(1)}" r="2.6" fill="${f >= 200 && f <= 4000 && Math.abs(v) > 3 ? 'var(--danger)' : 'var(--accent)'}"/>`; });
  return `<svg class="g-svg ms-ebu" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${o}</svg>`; }
const MEAS_TABS = [['tl','Transmission Line'],['meh','MEH'],['sealed','Sealed'],['ported','Ported'],['ob','Open Baffle'],['esl','ESL'],['planar','Planar'],['th','Tapped horn'],['fh','Folded horn'],['bp','Bandpass'],['xo','Crossover'],['room','Room'],['print','Free shape']];
const MEAS_ROLES = [['xoWz','Woofer impedance','zma'],['xoWr','Woofer response','frd'],['xoMz','Mid impedance','zma'],['xoMr','Mid response','frd'],['xoUz','Upper mid impedance','zma'],['xoUr','Upper mid response','frd'],['xoTz','Tweeter impedance','zma'],['xoTr','Tweeter response','frd']];
let measEbuSel = null;
OVL.meas = { title:'My measurements', live:false, render(body, tools, first){
  if(first){ tools.innerHTML = ''; }
  const F = MEAS.files;
  const rowOf = m=> `<div class="ms-row"><div class="ms-n"><input type="text" value="${escH(m.name)}" data-msname="${escH(m.id)}" aria-label="Name"><select data-mskind="${escH(m.id)}" aria-label="Type"><option value="frd" ${m.kind==='frd'?'selected':''}>Response (dB)</option><option value="zma" ${m.kind==='zma'?'selected':''}>Impedance (Ω)</option></select>
      <span class="ls-src">${m.pts.length} points, ${gFix(m.pts[0][0],0)} Hz – ${gFix(m.pts[m.pts.length-1][0]/1000,1)} kHz</span><button class="rm-del" data-msdel="${escH(m.id)}" title="Delete" aria-label="Delete">&times;</button></div>
    ${m.kind==='frd' && window.lsdSweep ? lsdSweep.row(m) : ''}${m.kind==='frd' && !m.ang ? `<div class="ms-on">Show on: ${MEAS_TABS.map(([id, t])=> `<label class="checkline"><input type="checkbox" data-mson="${escH(m.id)}:${id}" ${(MEAS.overlay[id]||[]).includes(m.id)?'checked':''}> ${t}</label>`).join('')}</div>` : ''}</div>`, off = F.filter(m=> m.ang), rows = F.filter(m=> !m.ang).map(rowOf).join('') + (off.length ? `<details class="ms-many" ${OVL.meas.many ? 'open' : ''}><summary>${off.length} file${off.length > 1 ? 's' : ''} from the side, above or below</summary>${off.map(rowOf).join('')}</details>` : '');
  const roleSel = ([k, l, kind])=> `<label class="rv-f">${l}<select data-msrole="${k}"><option value="">— modelled —</option>${F.filter(m=> m.kind===kind && !m.ang).map(m=> `<option value="${escH(m.id)}" ${MEAS.assign[k]===m.id?'selected':''}>${escH(m.name)}</option>`).join('')}</select></label>`;
  const frds = F.filter(m=> m.kind==='frd' && !m.ang); if(!measEbuSel || !measById(measEbuSel)) measEbuSel = frds[0] ? frds[0].id : null;
  const er = measEbuSel ? measEbu(measById(measEbuSel)) : null;
  body.innerHTML = `<div class="ls-import"><h4>Import</h4><span class="tip" tabindex="0" data-tip="Text files from REW, DATS, ARTA, VituixCAD, Hornresp">i</span>
      <div class="lf-row"><label class="btn primary" style="flex:none">Open files<input type="file" id="ms-file" multiple accept=".frd,.zma,.txt,.csv,text/*" style="position:absolute;width:1px;height:1px;opacity:0"></label></div>
      <textarea id="ms-paste" rows="4" placeholder="20 78.2 -12&#10;25 80.1 -10&#10;…"></textarea><div class="lf-row"><input type="text" id="ms-pname" placeholder="Name, e.g. Woofer near-field" value=""><button class="btn" id="ms-padd">Add pasted</button></div>
      <div class="note ls-msg" id="ms-msg" ${OVL.meas.msg ? '' : 'hidden'}>${escH(OVL.meas.msg||'')}</div></div>
    <h4>Files (${F.length})</h4>${rows || '<div class="ovl-empty">No measurements yet.</div>'}
    ${F.length ? `<div class="lf-row"><label class="checkline"><input type="checkbox" id="ms-align" ${MEAS.align==='auto'?'checked':''}> Line responses up with each graph's curve (300 Hz–3 kHz)</label></div>` : ''}
    ${window.lsdSweep ? lsdSweep.panel() : ''}
    <h4>Crossover tab: real drivers</h4><span class="tip" tabindex="0" data-tip="One impedance and one response per driver">i</span>
    <div class="rv-head">${MEAS_ROLES.map(roleSel).join('')}</div>
    <h4>Room check (EBU Tech 3276)</h4>${frds.length ? `<div class="lf-row"><select id="ms-ebu" aria-label="Room measurement">${frds.map(m=> `<option value="${escH(m.id)}" ${m.id===measEbuSel?'selected':''}>${escH(m.name)}</option>`).join('')}</select></div>
      ${er ? `<div class="ms-ebuwrap">${measEbuSvg(er)}</div><p>${er.out.length ? `<b style="color:var(--danger)">${er.out.length} of 14 bands</b> between 200 Hz and 4 kHz are more than 3 dB from Lm` : '<b style="color:var(--good)">Inside ±3 dB</b> from 200 Hz to 4 kHz'} (worst ${er.worst.toFixed(1)} dB; Lm = ${er.Lm.toFixed(1)} dB, the mean of the 1/3-octave bands 200 Hz–4 kHz).</p>
      <span class="tip" tabindex="0" data-tip="200 Hz to 4 kHz, at the seat, one speaker at a time">i</span> <span class="ls-src"><a href="https://tech.ebu.ch/docs/tech/tech3276.pdf" target="_blank" rel="noopener">EBU Tech 3276</a></span>` : '<p class="ls-src">This measurement does not cover 200 Hz – 4 kHz.</p>'}` : ''}`;
  const rer = ()=> OVL.meas.render(body, tools, false);
  const add = (text, name)=>{ const m = measParse(text, name); if(m.pts.length < 4){ OVL.meas.msg = `${name || 'That text'}: no frequency / value lines found.`; return false; } m.id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); MEAS.files.push(m); OVL.meas.msg = `Added ${m.name} (${m.pts.length} points, read as ${m.kind==='zma' ? 'impedance' : 'response'}; change the type if that's wrong).`; return m; };
  const sweep = L=>{ const r = window.lsdSweep ? lsdSweep.auto(L.filter(Boolean)) : { n:0 }; if(r.n){ OVL.meas.msg = `${r.n} files read as an off-axis sweep` + (r.who[''] ? '. Say which driver they are, under Off-axis sweeps.' : ': ' + Object.keys(r.who).map(k=> lsdSweep.WHO[k].toLowerCase() + ' ' + r.who[k]).join(', ') + '.'); } }; { const d = body.querySelector('.ms-many'); if(d) d.addEventListener('toggle', ()=>{ OVL.meas.many = d.open; }); } if(window.lsdSweep) lsdSweep.bind(body, ()=> OVL.meas.render(body, tools, false));
  body.querySelector('#ms-file').addEventListener('change', e=>{ const fs = [...e.target.files], got = []; let left = fs.length; fs.forEach(f=>{ const rd = new FileReader(); rd.onload = ()=>{ got.push(add(String(rd.result), f.name)); if(--left===0){ sweep(got); measSave(); rer(); } }; rd.onerror = ()=>{ if(--left===0){ measSave(); rer(); } }; rd.readAsText(f); }); });
  body.querySelector('#ms-padd').addEventListener('click', ()=>{ if(add(body.querySelector('#ms-paste').value, body.querySelector('#ms-pname').value.trim() || 'Pasted')) measSave(); rer(); });
  body.querySelectorAll('[data-msname]').forEach(el=> el.addEventListener('change', ()=>{ const m = measById(el.dataset.msname); if(m){ m.name = el.value.slice(0, 80) || m.name; measSave(); measRedrawAll(); } }));
  body.querySelectorAll('[data-mskind]').forEach(el=> el.addEventListener('change', ()=>{ const m = measById(el.dataset.mskind); if(m){ m.kind = el.value==='zma' ? 'zma' : 'frd'; measSave(); measRedrawAll(); rer(); } }));
  body.querySelectorAll('[data-msdel]').forEach(el=> el.addEventListener('click', ()=>{ const id = el.dataset.msdel; MEAS.files = MEAS.files.filter(m=> m.id!==id); Object.keys(MEAS.overlay).forEach(k=> MEAS.overlay[k] = MEAS.overlay[k].filter(x=> x!==id)); Object.keys(MEAS.assign).forEach(k=>{ if(MEAS.assign[k]===id) delete MEAS.assign[k]; }); measSave(); measRedrawAll(); rer(); }));
  body.querySelectorAll('[data-mson]').forEach(el=> el.addEventListener('change', ()=>{ const [id, tab] = el.dataset.mson.split(':'), L = MEAS.overlay[tab] || (MEAS.overlay[tab] = []); if(el.checked){ if(!L.includes(id)) L.push(id); } else MEAS.overlay[tab] = L.filter(x=> x!==id); measSave(); measRedrawAll(); }));
  body.querySelectorAll('[data-msrole]').forEach(el=> el.addEventListener('change', ()=>{ if(el.value) MEAS.assign[el.dataset.msrole] = el.value; else delete MEAS.assign[el.dataset.msrole]; measSave(); const X = GT.xo; if(X){ if(/^xo/.test(el.dataset.msrole)){ X.s.meas = MEAS_ROLES.some(q=> measById(MEAS.assign[q[0]])); gChanged(X); } else gRefresh(X); } }));
  const al = body.querySelector('#ms-align'); if(al) al.addEventListener('change', ()=>{ MEAS.align = al.checked ? 'auto' : 'raw'; measSave(); measRedrawAll(); });
  const eb = body.querySelector('#ms-ebu'); if(eb) eb.addEventListener('change', ()=>{ measEbuSel = eb.value; rer(); });
} };

// ---------------- HORNRESP VALUES ----------------
// Hornresp input values for the current design, in Hornresp's units, to type into its input window.
function hrDriver(s, N){ const D = PC.drv(s); return [['Sd', (s.Sd).toFixed(2), 'cm²'], ['Bl', D.Bl.toFixed(2), 'T·m'], ['Cms', D.Cms.toExponential(2), 'm/N'], ['Rms', D.Rms.toFixed(2), 'N·s/m'], ['Mmd', (D.Mmd*1000).toFixed(2), 'g'], ['Le', (s.Le > 0 ? s.Le : 0).toFixed(2), 'mH'], ['Re', (+s.Re).toFixed(2), 'Ω'], ['Nd', String(N || 1), N > 1 ? 'identical drivers (Hornresp\'s Nd)' : '']]; }
function hrSheet(){
  const tab = window.appTab, out = { title:'', rows:[], notes:[] };
  if(tab==='tl'){ const d = computeDesign(state), Sd = d.Sd/100;   // mm² -> cm²
    out.title = 'Transmission line as one tapered horn segment (driver at the closed end)';
    out.rows = [['Ang', '0.5 x Pi', '(the mouth opens to one wall: 2 x Pi if the vent is on a panel in free space)'], ['S1', (d.startArea/100).toFixed(2), 'cm²  line start, behind the driver'], ['S2', (d.endArea/100).toFixed(2), 'cm²  line end (vent)'], ['L12', (d.lineLength/10).toFixed(2), 'cm  line length (folded path)'], ['Vrc', '0', 'L  no rear chamber'], ['Lrc', '0', 'cm']];
    if(window.tlLibDriver && window.tlLibDriver.Vas > 0 && window.tlLibDriver.Re > 0) out.rows = out.rows.concat([['', '', ''], ...hrDriver(Object.assign({ Qes:window.tlLibDriver.Qts*1.1, Le:0 }, window.tlLibDriver))]);
    else out.notes.push('The TL tab only knows Fs, Qts and size: load the driver from the Library (Use) for its Bl, Cms, Rms and Mmd, or type them from the datasheet.');
    if(isFinite(Sd)) out.notes.push(`Cone area used by this tab: ${Sd.toFixed(0)} cm².`);
    out.notes.push('In Hornresp: choose a horn with the driver at the throat (no offset), segment 1 only, conical/parabolic flare to match the taper. Stuffing is entered separately (Hornresp\'s filling options).'); }
  else if(tab==='print' && GT.print.d && GT.print.d.ok){ const d = GT.print.d, s = GT.print.s, G = d.G;
    if(G.fam==='horn'){ out.title = 'Horn / waveguide profile'; out.rows = [['Ang', '2 x Pi', '(in a baffle)'], ['S1', (Math.PI*G.r0*G.r0/100).toFixed(2), 'cm²  throat'], ['S2', (Math.PI*G.rm*G.rm/100).toFixed(2), 'cm²  mouth'], ['L12', (G.Lh/10).toFixed(2), 'cm  length'], ['Flare', s.shape==='exp' ? 'Exp' : s.shape==='tractrix' ? 'Tractrix (T)' : 'use Par / Con segments to follow the OS curve', '']]; out.notes.push('Horns need a compression driver or dome: enter its parameters from the datasheet.'); }
    else if(G.fam==='line'){ const tf = Math.max(s.wall, s.tf); out.title = 'Coiled line as one tapered segment'; out.rows = [['Ang', '4 x Pi', '(free-standing)'], ['S1', (Math.PI*Math.pow(G.rho(tf), 2)/100).toFixed(2), 'cm²'], ['S2', (Math.PI*Math.pow(G.rho(G.xEnd), 2)/100).toFixed(2), 'cm²'], ['L12', ((G.xEnd - tf)/10).toFixed(2), 'cm'], ['', '', '']].concat(hrDriver(s)); if(s.mouth==='closed') out.notes.push('Closed end: model it as a rear chamber equal to the line volume ('+d.cavL.toFixed(2)+' L) with heavy filling.'); }
    else if(G.fam==='enc'){ out.title = 'Closed box (direct radiator)'; out.rows = [['Ang', '2 x Pi', ''], ['Vrc', d.cavL.toFixed(2), 'L  rear chamber = internal volume'], ['Lrc', (Math.cbrt(d.cavL*1000)).toFixed(1), 'cm  rear chamber depth (approx.)'], ['', '', '']].concat(hrDriver(s)); }
    else { out.title = 'Ported box with this port'; out.rows = [['Vrc', s.pVb.toFixed(2), 'L'], ['Ap', (Math.PI*Math.pow(G.r0/10, 2)).toFixed(2), 'cm²  port area (narrowest)'], ['Lpt', (G.Ls/10).toFixed(2)+' + flares', 'cm  straight part; flared ends add the rest'], ['', '', '']].concat(hrDriver(s)); } }
  else if(tab==='fh' && GT.fh.d && GT.fh.d.ok){ const s = GT.fh.s, G = GT.fh.d.G, D = fhDrv(s), T = [], few = G.N <= (G.front ? 3 : 4); out.title = 'Folded horn, ' + (G.front ? 'front loaded' : G.both ? 'front and back loaded' : 'back loaded'); const n = FH_N[s.place]; out.rows = [['Ang', (n===1 ? '2.0' : n===2 ? '1.0' : '0.5') + ' x Pi', '(' + FH_PLACE[s.place] + ')'], ['Eg', (+s.V).toFixed(2), 'V']];
    if(few){ const W = G.W/100, Ak = k=> G.h[k]*W, a1 = (G.h[0] + (G.h[1] - G.h[0])*G.xd/G.Di)*W, q = G.N > 1 ? 0.95 : 1, A = (G.stub ? [{ L:G.xd/10, S0:Ak(0), S1:a1, od:true }] : []); for(let k=1;k<=G.N;k++) A.push({ L:((k===1 ? G.Di - G.xd : G.Di) + (k < G.N ? G.t : 0))/10*q, S0:k===1 ? a1 : Ak(k - 1), S1:Ak(k) });
      A.forEach((q, i)=>{ out.rows.push(['S' + (i + 1), q.S0.toFixed(2), 'cm²' + (q.od ? '  closed end; double click L12 until it reads OD (offset driver)' : i===(G.stub ? 1 : 0) ? '  at the driver' : '')], ['Par ' + (i + 1) + (i + 2), q.L.toFixed(2), 'cm']); if(i===A.length - 1) out.rows.push(['S' + (i + 2), q.S1.toFixed(2), 'cm²  mouth']); });
      if(G.N > 1) out.notes.push('One straight piece per lane. The lanes are entered 5% short, because sound cuts the corners.'); }
    else out.rows.push(['S1', (+s.S1).toFixed(2), 'cm²'], ['S2', (+s.S2).toFixed(2), 'cm²  mouth'], [s.law==='hyp' ? 'Hyp' : s.law==='con' ? 'Con' : s.law==='par' ? 'Par' : 'Exp', (+s.L).toFixed(2), 'cm  (the shape you chose; Hornresp takes 4 pieces and this box has more)']);
    out.rows = out.rows.concat([['', '', ''], ['Sd', (+s.Sd).toFixed(2), 'cm²'], ['Bl', D.Bl.toFixed(2), 'T·m'], ['Cms', D.Cms.toExponential(2), 'm/N'], ['Rms', D.Rms.toFixed(2), 'N·s/m'], ['Mmd', ((D.Mms - 16/3*PC.RHO*Math.pow(D.a, 3))*1000).toFixed(2), 'g'], ['Le', (+s.Le).toFixed(2), 'mH'], ['Re', (+s.Re).toFixed(2), 'Ω'], G.front ? ['Vrc', G.Vc.toFixed(2), 'L  rear chamber'] : ['Vtc', (G.Vc*1000).toFixed(0), 'cm³  throat chamber'], G.front ? ['Lrc', (G.hc/10).toFixed(2), 'cm'] : ['Atc', (G.W*G.hc/100).toFixed(1), 'cm²']], G.both ? [['', '', '']].concat(G.F.secs.map((q, i)=> ['Front ' + (i + 1), q.S0.toFixed(1) + ' → ' + q.S1.toFixed(1), 'cm² over ' + q.L.toFixed(2) + ' cm']), [['Front Vtc', (G.F.V*1000).toFixed(0), 'cm³  hole in front of the cone'], ['Note', '', 'the values above are the horn behind the cone; these are the one in front of it']]) : []); }
  else if(tab==='th' && GT.th.d && GT.th.d.ok){ const s = GT.th.s, G = GT.th.d.G, M = thMech(s); out.title = 'Tapped horn'; out.rows = [['Ang', '2 x Pi', '(half space)'], ['Eg', (+s.V).toFixed(2), 'V']]; G.S.forEach((v, i)=>{ out.rows.push(['S' + (i + 1), v.toFixed(2), 'cm²' + ['  closed end', '  driver, narrow side', '', '  driver, mouth side', '  mouth'][i]]); if(i < 4) out.rows.push([(G.exp[i] ? 'Exp' : 'Par') + ' ' + (i + 1) + (i + 2), G.L[i].toFixed(2), 'cm']); });
    out.rows = out.rows.concat([['', '', ''], ['Sd', (+s.Sd).toFixed(2), 'cm²'], ['Bl', M.Bl.toFixed(2), 'T·m'], ['Cms', M.Cms.toExponential(2), 'm/N'], ['Rms', M.Rms.toFixed(2), 'N·s/m'], ['Mmd', (M.Mmd*1000).toFixed(2), 'g'], ['Le', (+s.Le).toFixed(2), 'mH'], ['Re', (+s.Re).toFixed(2), 'Ω'], ['TH', '1', 'tapped horn (double click Nd until it reads TH)'], ['Vrc, Vtc', '0', '']]); }
  else if((tab==='sealed' || tab==='ported') && GT[tab].d){ const s = GT[tab].s, d = GT[tab].d; out.title = tab==='sealed' ? 'Closed box (direct radiator)' : 'Vented box';
    out.rows = [['Ang', '2 x Pi', ''], ['Vrc', (tab==='sealed' ? d.Vb : s.Vb).toFixed(2), 'L']].concat(tab==='ported' ? [['Ap', (d.Ap*1e4).toFixed(2), 'cm²' + (d.slot ? `  slot ${Math.round(d.slotW)} × ${s.sH} mm` : s.Np > 1 ? `  ${s.Np} ports together` : '')], ['Lpt', d.Lp.toFixed(2), 'cm']] : []).concat([['', '', '']], hrDriver(s, d.N)); }
  else if(tab==='meh' && typeof mehLast!=='undefined' && mehLast && mehLast.d){ const d = mehLast.d; out.title = 'Multi entry horn: the compression-driver horn ' + (d.two ? '(two conical segments)' : '(one conical segment)');
    out.rows = [['Ang', '2 x Pi', '(horn mouth in a baffle)'], ['S1', (Math.PI*Math.pow(d.dt/2, 2)/100).toFixed(2), `cm²  throat (Ø${d.dt.toFixed(1)} mm driver exit)`], ['S2', (d.Az(d.zB)/100).toFixed(2), `cm²  ${d.two ? 'where the second flare starts' : 'mouth'} ${Math.round(d.Wz(d.zB))} × ${Math.round(d.Hz(d.zB))} mm`], ['L12', (d.zB/10).toFixed(2), d.two ? 'cm  first part' : 'cm  horn length']].concat(d.two ? [['S3', (d.Wm*d.Hm/100).toFixed(2), `cm²  mouth ${Math.round(d.Wm)} × ${Math.round(d.Hm)} mm`], ['L23', (d.f2/10).toFixed(2), 'cm  second flare']] : [], [['Flare', 'Con', 'straight walls']]);
    out.notes.push('Hornresp models one driver at the throat: enter the compression driver from its datasheet. The cone drivers that fire into the horn walls part-way along are not included; this checks the horn\'s loading and its low-frequency limit.'); }
  else { out.title = ''; out.notes.push('Open the Transmission Line, Sealed, Ported, Multi Entry Horns or Free shape tab to get Hornresp values for that design.'); }
  return out;
}
OVL.hornresp = { title:'Hornresp outputs', live:true, render(body, tools, first){
  const h = hrSheet(), txt = `Loudspeaker Designer v${APP_VERSION} - Hornresp input values\n${h.title}\n` + h.rows.filter(r=> r[0]).map(r=> `${r[0]} = ${r[1]}  ${r[2]}`).join('\n') + (h.notes.length ? '\n\n' + h.notes.join('\n') : '');
  if(first){ tools.innerHTML = '<span class="ovl-live">live</span>'; toolBtn(tools, 'Copy', b=> lsdCopy(OVL.hornresp.txt || '', b)); toolBtn(tools, 'Save .txt', b=> lsdSave('hornresp-values.txt', OVL.hornresp.txt || '', b)); }
  OVL.hornresp.txt = txt;
  body.innerHTML = `<p>Values for <a href="https://www.hornresp.net/" target="_blank" rel="noopener">Hornresp</a></p>
    ${h.title ? `<h4>${escH(h.title)}</h4><table class="cutlist"><tbody>${h.rows.map(r=> r[0] ? `<tr><td class="mono"><b>${escH(r[0])}</b></td><td class="mono">${escH(r[1])}</td><td>${escH(r[2])}</td></tr>` : '<tr><td colspan="3"></td></tr>').join('')}</tbody></table>` : ''}
    ${h.notes.map(n=> `<p class="ls-src">${escH(n)}</p>`).join('')}`;
} };

// ---------------- SHEET NESTING, WEIGHT & COST, BUILD SHEETS ----------------
// NEST-CORE-START (pure: MaxRects bin packing, best-short-side fit, optional 90° rotation)
function nestPack(parts, W, H, kerf, rotate, offcuts){
  // parts: [{ id, name, w, h }] in mm; each is grown by the saw kerf so neighbours keep a cut between them
  const items = parts.map(p=> Object.assign({}, p, { W:p.w + kerf, H:p.h + kerf })).sort((a, b)=> Math.max(b.W, b.H) - Math.max(a.W, a.H) || b.W*b.H - a.W*a.H);
  const SW = W + kerf, SH = H + kerf, tooBig = []; let sheets = (offcuts || []).map(o=> ({ off:true, W:o.w, H:o.h, free:[{ x:0, y:0, w:o.w + kerf, h:o.h + kerf }], used:[] }));   // v0.428 offcuts are filled before a new sheet is opened
  const fitsIn = (it, w, h)=> (it.W <= w && it.H <= h) || (rotate && it.H <= w && it.W <= h);
  const place = (sh, it)=>{ let best = null;
    sh.free.forEach(fr=>{ [[it.W, it.H, false]].concat(rotate ? [[it.H, it.W, true]] : []).forEach(([w, h, rot])=>{ if(w <= fr.w + 1e-9 && h <= fr.h + 1e-9){ const sc = Math.min(fr.w - w, fr.h - h), sc2 = Math.max(fr.w - w, fr.h - h); if(!best || sc < best.sc || (sc===best.sc && sc2 < best.sc2)) best = { x:fr.x, y:fr.y, w, h, rot, sc, sc2 }; } }); });
    if(!best) return false;
    const r = best; sh.used.push({ id:it.id, name:it.name, x:r.x, y:r.y, w:r.w - kerf, h:r.h - kerf, rot:r.rot });
    const nf = [];
    sh.free.forEach(fr=>{ if(r.x >= fr.x + fr.w || r.x + r.w <= fr.x || r.y >= fr.y + fr.h || r.y + r.h <= fr.y){ nf.push(fr); return; }
      if(r.x > fr.x) nf.push({ x:fr.x, y:fr.y, w:r.x - fr.x, h:fr.h }); if(r.x + r.w < fr.x + fr.w) nf.push({ x:r.x + r.w, y:fr.y, w:fr.x + fr.w - r.x - r.w, h:fr.h });
      if(r.y > fr.y) nf.push({ x:fr.x, y:fr.y, w:fr.w, h:r.y - fr.y }); if(r.y + r.h < fr.y + fr.h) nf.push({ x:fr.x, y:r.y + r.h, w:fr.w, h:fr.y + fr.h - r.y - r.h }); });
    sh.free = nf.filter((a, i)=> a.w > 0.5 && a.h > 0.5 && !nf.some((b, j)=> j!==i && b.x <= a.x && b.y <= a.y && b.x + b.w >= a.x + a.w && b.y + b.h >= a.y + a.h && (j < i || b.w*b.h > a.w*a.h)));
    return true; };
  items.forEach(it=>{ for(const sh of sheets) if(place(sh, it)) return;
    if(!fitsIn(it, SW, SH)){ tooBig.push(it); return; }
    const sh = { W, H, free:[{ x:0, y:0, w:SW, h:SH }], used:[] }; sheets.push(sh); place(sh, it); });
  sheets = sheets.filter(sh=> sh.used.length); const area = sheets.reduce((a, sh)=> a + sh.used.reduce((b, u)=> b + u.w*u.h, 0), 0), all = sheets.reduce((a, sh)=> a + sh.W*sh.H, 0);
  return { sheets, tooBig, usage:all ? area/all : 0 };
}
// NEST-CORE-END
const NEST_KEY = 'lsd-nest';
const NEST_SHEETS = [['2440x1220','2440 × 1220 (8 × 4 ft)'],['2400x1200','2400 × 1200'],['1830x915','1830 × 915'],['1220x610','1220 × 610 (half)'],['custom','Custom']];
const NEST_MATS = { mdf:['MDF', 750], ply:['Birch plywood', 680], hoop:['Hoop pine / structural ply', 550], pb:['Particleboard', 650], mel:['Melamine-faced MDF', 760], pine:['Solid pine', 500] };
const NEST = { sheet:'2440x1220', cw:2440, ch:1220, kerf:3.2, edge:5, rotate:true, mat:'mdf', price18:65, grain:'', cut:'saw', tool:6, gap:2, doc:6, feed:3000, dog:true, tabs:true, tabW:10, labels:true, off:'' };
try{ const o = JSON.parse(lsdLS.getItem(NEST_KEY)||'null'); if(o && typeof o==='object') Object.keys(NEST).forEach(k=>{ if(typeof o[k]===typeof NEST[k]) NEST[k] = o[k]; }); }catch(e){ lsdLog('nest settings', e); }
const nestSave = ()=>{ try{ lsdLS.setItem(NEST_KEY, JSON.stringify(NEST)); }catch(e){} };
const nestStrip = s=> String(s||'').replace(/<[^>]*>/g, '').replace(/&deg;/g, '°').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ');
// ---- v0.428 panel shapes: a row can carry poly (its true outline, [x, y] from the bottom-left corner of the outside face), win (cut-outs that are not round holes) and holes.
// A path is a closed list of [x, y, bulge]; the bulge belongs to the line from this point to the next, as in DXF (tan of a quarter of the arc's angle, + is anticlockwise).
function pthRound(x0, y0, x1, y1, rc){ rc = Math.max(0, Math.min(rc || 0, (x1 - x0)/2 - 0.01, (y1 - y0)/2 - 0.01)); if(rc < 0.2) return [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]]; const b = Math.SQRT2 - 1;
  return [[x0 + rc, y0, 0], [x1 - rc, y0, b], [x1, y0 + rc, 0], [x1, y1 - rc, b], [x1 - rc, y1, 0], [x0 + rc, y1, b], [x0, y1 - rc, 0], [x0, y0 + rc, b]]; }
function pthClean(P){ const o = P.filter((p, i)=> !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.02).map(p=> [p[0], p[1], p[2] || 0]); if(o.length > 1 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) <= 0.02) o.pop();
  if(polyArea(o) >= 0) return o; const r = o.slice().reverse(); return r.map((p, i)=> [p[0], p[1], -(r[(i + 1)%r.length][2] || 0)]); }   // always anticlockwise
// dogbones: a round cutter leaves its own radius in a corner it cuts from inside, so a square part would not seat. The circle passes through the corner.
function pthDog(P, r, hole){ const n = P.length, o = []; let k = 0; P.forEach((c, i)=>{ const a = P[(i - 1 + n)%n], b = P[(i + 1)%n], la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]);
    const u = [(a[0] - c[0])/la, (a[1] - c[1])/la], v = [(b[0] - c[0])/lb, (b[1] - c[1])/lb], cr = -u[0]*v[1] + u[1]*v[0], th = Math.acos(Math.max(-1, Math.min(1, u[0]*v[0] + u[1]*v[1]))), ch = 2*r*Math.cos(th/2);
    if(a[2] || c[2] || !(hole ? cr > 0 : cr < 0) || th > 150*Math.PI/180 || ch > 0.48*Math.min(la, lb)){ o.push(c); return; }
    k++; o.push([c[0] + u[0]*ch, c[1] + u[1]*ch, (hole ? 1 : -1)/Math.tan(th/2)], [c[0] + v[0]*ch, c[1] + v[1]*ch, 0]); }); o.dogs = k; return o; }
function pthLen(P){ return P.reduce((a, p, i)=>{ const q = P[(i + 1)%P.length], c = Math.hypot(q[0] - p[0], q[1] - p[1]), b = Math.abs(p[2] || 0); return a + (b > 1e-6 ? c*(1 + b*b)/(4*b)*4*Math.atan(b) : c); }, 0); }
function pthSvg(P, sc, H){ const f = v=> v.toFixed(2), X = p=> f(p[0]*sc) + ' ' + f((H - p[1])*sc); return 'M' + X(P[0]) + P.map((p, i)=>{ const q = P[(i + 1)%P.length], b = p[2] || 0, R = Math.abs(b) > 1e-6 ? Math.hypot(q[0] - p[0], q[1] - p[1])*(1 + b*b)/(4*Math.abs(b))*sc : 0; return R ? `A${f(R)} ${f(R)} 0 ${Math.abs(b) > 1 ? 1 : 0} ${b > 0 ? 0 : 1} ${X(q)}` : 'L' + X(q); }).join('') + 'Z'; }
// the true shapes of the panels that are not plain rectangles
function nestShape(row, tab, d, s){ const nm = row.name, b = d.box, set = (P, w, h)=>{ row.poly = P; row.w = w; row.h = h; }, norm = P=>{ const x0 = Math.min(...P.map(p=> p[0])), y0 = Math.min(...P.map(p=> p[1])); return [P.map(p=> [p[0] - x0, p[1] - y0]), Math.max(...P.map(p=> p[0])) - x0, Math.max(...P.map(p=> p[1])) - y0]; };
  if((tab==='sealed' || tab==='ported') && b){ const t = +s.t || 18;
    if(/^Brace, shelf/.test(nm) && b.br && b.br.n){ const B = b.br, S = braceShapes(B).S; if(!S) return; set(S.getPoints(1).map(p=> [p.x + B.wi/2, p.y + B.di/2]), B.wi, B.di); row.win = B.winS ? [pthRound(B.winS[0] + B.wi/2, B.winS[1] + B.di/2, B.winS[2] + B.wi/2, B.winS[3] + B.di/2, B.rc)] : []; return; }
    if(/^Brace, /.test(nm) && b.br && b.br.n){ const B = b.br, A = /side to side/.test(nm), S = braceShapes(B)[A ? 'A' : 'B']; if(!S) return; const hw = (A ? B.wi : B.di)/2; set(S.getPoints(1).map(p=> [p.x + hw, p.y]), 2*hw, B.hi); row.win = (A ? B.winA : B.winB).map(w=> pthRound(w[0] + hw, w[1], w[2] + hw, w[3], B.rc)); return; }
    if(!b.shape || b.shape==='rect' || ownBox(b)) return; if(b.shape==='taper') return shpNest(nm, b, t, set, norm); const pr = boxProfile(b), Q = polyOffset(pr.pts, t);
    if(pr.axis==='x' && /Side panel|^(Left|Right) side$/.test(nm)) set(...norm(Q.map(q=> [nm==='Right side' ? -q[0] : q[0], q[1]])));
    else if(pr.axis==='y' && /Top \/ bottom/.test(nm)) set(...norm(Q)); else if(pr.axis==='y' && /^Chamber divider/.test(nm)) set(...norm(pr.pts)); }
  else if(tab==='ob' && d.O){ if(/Baffle$/.test(nm) && s.shape && s.shape!=='rect') row.poly = d.O.pts.map(p=> [p[0] + s.W/2, p[1]]);
    else if(/Wing$/.test(nm) && (s.wShape==='taper' || s.tilt > 0)) row.poly = [[0, 0], [s.wing, Math.min(row.h - 5, s.wing*Math.cos(s.wShape==='angled' ? (s.wAng || 0)*Math.PI/180 : 0)*Math.tan((s.tilt || 0)*Math.PI/180))], [obWing(s, d.O.sideTop, d.O.sideTop), row.h], [0, row.h]];   // v0.471 a leaning baffle: the wing's foot slopes so that it stands flat
    else if(/Bottom plate$/.test(nm)){ const m = /trapezoid: (\d+) mm at the front/.exec(row.note || ''); if(m){ const hf = +m[1]/2, c = row.w/2; row.poly = [[c - hf, 0], [c + hf, 0], [row.w, row.h], [0, row.h]]; } } } }
// the current tab's panels: size, holes and, where it is not a rectangle, the true outline
function nestRows(){
  const tab = window.lsdBoxes && lsdBoxes.held ? FLOW.spk : window.appTab, out = [];
  try{
    if(tab==='tl'){ const d = computeDesign(state); buildCutList(d).concat(lsdMouth.headRows('tl', true).filter(r=> r.thk > 0)).forEach(r=> out.push(Object.assign({ name:r.part, qty:r.qty, w:r.w, h:r.h, thk:+r.thk, note:nestStrip(r.note) }, r.poly ? { poly:r.poly } : {}, r.holes ? { holes:r.holes } : {}))); }
    else if(tab==='meh'){ const geo = [], dM = computeMEH(meh); mehDxf(dM, geo); mehCutRows(dM).forEach((r, i)=>{ if(r.a > 0 && r.l > 0) out.push({ poly:geo[i] && geo[i].poly, win:geo[i] && geo[i].win, holes:geo[i] && geo[i].holes, name:r.part, qty:r.qty, w:Math.max(r.a, r.b||0), h:r.l, thk:+r.t, note:nestStrip(r.note) + (r.b && Math.abs(r.a - r.b) > 1 ? ` Trapezoid: ${Math.round(r.a)} mm at one end, ${Math.round(r.b)} mm at the other.` : '') }); }); }
    else if(GT[tab] && GT[tab].d && GT[tab].cut){ const t = GT[tab], s = t.s;
      t.cut(t.d, s).forEach(r=>{ if(typeof r.a==='number' && typeof r.b==='number' && typeof r.thk==='number' && r.a > 0 && r.b > 0){ const row = { name:r.part, qty:r.qty, w:r.a, h:r.b, thk:r.thk, note:nestStrip(r.note) }; if(r.holes) row.holes = r.holes; if(r.win) row.win = r.win; nestShape(row, tab, t.d, s); if(r.poly) row.poly = r.poly; if(r.own!==undefined){ const L = mntBoxLayout(tab, t.d, s), H = F=> F && L[F] ? mntDxfHoles(L[F], s.clr || 0, r.a) : []; if(r.qty===2 && (L.left.length || L.right.length) && r.own==='left'){ ['left', 'right'].forEach(F=> out.push(Object.assign({}, row, { qty:1, name:F==='left' ? 'Left side' : 'Right side', holes:H(F), poly:F==='left' ? row.poly : row.poly.map(p=> [r.a - p[0], p[1]]).reverse() }))); return; } const h = H(r.own); if(h.length) row.holes = h; out.push(row); return; }
        if(!r.drawn && (tab==='sealed' || tab==='ported') && /front/i.test(r.part) && /baffle/i.test(r.part)){ const L = mntCutLayout(tab, t.d, s), c = s.clr || 0; row.holes = mntDxfHoles(L.front.filter(o=> !o.up), c, r.a);   // v3.54 every cut-out, pocket and screw hole
          if(/front \/ back/i.test(r.part)){ row.qty = 1; row.name = 'Front baffle'; out.push(row); out.push(Object.assign({}, row, { name:'Back panel', holes:mntDxfHoles(L.back, c, r.a), note:row.note })); return; } }
        if(!r.drawn && r.shp==='front2') row.holes = mntDxfHoles(mntBoxLayout(tab, t.d, s).front.filter(o=> o.up), s.clr || 0, r.a);   // v0.535 the upper front of a stepped box
        if(!r.drawn && (tab==='sealed' || tab==='ported') && /^2 · /.test(r.part) && /back/i.test(r.part)){ const L = mntCutLayout(tab, t.d, s); row.holes = mntDxfHoles(L.back, s.clr || 0, r.a); }
        if(tab==='ob' && /Baffle/.test(r.part)){ const L = mntObLayout(s, t.d); row.holes = mntDxfHoles(L.front, s.clr || 0, r.a); }
        if(!r.drawn && (tab==='sealed' || tab==='ported') && /Side panel/.test(r.part)){ const L = mntBoxLayout(tab, t.d, s), c = s.clr || 0; if(L.left && (L.left.length || L.right.length)){ ['left', 'right'].forEach(F=>{ const q = Object.assign({}, row, { qty:1, name:F==='left' ? 'Left side' : 'Right side', holes:mntDxfHoles(L[F], c, r.a) }); nestShape(q, tab, t.d, s); out.push(q); }); return; } }   // v3.64
        if((tab==='sealed' || tab==='ported') && /Top \/ bottom/.test(r.part)){ const L = mntBoxLayout(tab, t.d, s); if(L.bottom && L.bottom.length){ out.push(Object.assign({}, row, { qty:1, name:'Top' })); out.push(Object.assign({}, row, { qty:1, name:'Bottom', holes:mntDxfHoles(L.bottom, s.clr || 0, r.a) })); return; } }
        out.push(row); } }); }
  }catch(e){ lsdLog('nest rows', e); }
  return out;
}
const nestCnc = ()=> NEST.cut==='cnc', nestGap = ()=> nestCnc() ? NEST.tool + NEST.gap : NEST.kerf;
const nestGrain = ()=> NEST.grain || (NEST.rotate ? 'none' : 'up');
function nestOffcuts(){ const o = [], re = /(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)/gi; let m; while((m = re.exec(NEST.off || ''))) o.push({ w:Math.max(+m[1], +m[2]), h:Math.min(+m[1], +m[2]), thk:+m[3] }); return o.sort((a, b)=> a.w*a.h - b.w*b.h); }
function nestRun(){
  const rows = lsdPanelRows().filter(r=> typeof r.thk==='number' && !/^Lining/.test(r.name)), W = NEST.sheet==='custom' ? NEST.cw : +NEST.sheet.split('x')[0], H = NEST.sheet==='custom' ? NEST.ch : +NEST.sheet.split('x')[1], e2 = 2*NEST.edge, G = nestGrain(), off = nestOffcuts();
  const byT = {}, pre = {}; rows.forEach((r, i)=>{ for(let q=0;q<r.qty;q++){ const id = i+'.'+q, up = !/top|bottom|floor|plate|shelf/i.test(r.name), turn = G==='up' && (up ? W >= H : W < H); pre[id] = turn;   // grain runs along the sheet's long side: up the walls, across the top and bottom
      (byT[r.thk] || (byT[r.thk] = [])).push({ id, name:r.name, w:turn ? r.h : r.w, h:turn ? r.w : r.h, idx:i, area:nestArea(r) }); } });
  const dens = (NEST_MATS[NEST.mat]||NEST_MATS.mdf)[1];
  const groups = Object.keys(byT).map(Number).sort((a, b)=> b - a).map(thk=>{ const pk = nestPack(byT[thk], W - e2, H - e2, nestGap(), G==='none', off.filter(o=> Math.abs(o.thk - thk) < 0.6 && o.w > e2 + 20 && o.h > e2 + 20).map(o=> ({ w:o.w - e2, h:o.h - e2 })));
    pk.sheets.forEach(sh=>{ sh.SW = sh.W + e2; sh.SH = sh.H + e2; sh.used.forEach(u=>{ u.row = rows[+u.id.split('.')[0]]; u.no = +u.id.split('.')[1] + 1; u.turn = u.rot!==pre[u.id]; }); const f = sh.free.map(r=> [r.w - nestGap(), r.h - nestGap()]).sort((a, b)=> b[0]*b[1] - a[0]*a[1])[0]; sh.left = f && Math.min(...f) >= 150 ? [Math.round(Math.max(...f)), Math.round(Math.min(...f))] : null; });
    const area = byT[thk].reduce((a, p)=> a + p.area, 0)/1e6, price = NEST.price18*thk/18, fresh = pk.sheets.filter(sh=> !sh.off).length;
    return { thk, pk, n:pk.sheets.length, fresh, area, kg:area*thk/1000*dens, cost:fresh*price, price }; });
  return { rows, W, H, groups, kg:groups.reduce((a, g)=> a + g.kg, 0), cost:groups.reduce((a, g)=> a + g.cost, 0), sheets:groups.reduce((a, g)=> a + g.n, 0) };
}
// panel area without its holes (for the weight)
function nestArea(r){ const a = r.poly ? Math.abs(polyArea(r.poly)) : r.w*r.h; return Math.max(0, a - (r.holes || []).reduce((q, o)=> q + (o.rect ? o.w*o.h : Math.PI*o.r*o.r), 0) - (r.win || []).reduce((q, P)=> q + Math.abs(polyArea(P)), 0)); }
// one panel's operations in its own coordinates (outside face up, origin bottom left)
function nestOps(r, thk){ const ops = [], f = v=> String(+(+v).toFixed(1)).replace('.', '_'), hs = r.holes || [], back = hs.some(o=> o.pocket && o.pocket.back), front = hs.some(o=> o.pocket && !o.pocket.back), flip = back && !front, dg = (P, hole)=> nestCnc() && NEST.dog ? pthDog(P, NEST.tool/2, hole) : P;
  hs.forEach(o=>{ if(o.drill) for(let k=0;k<o.drill.n;k++){ const a = ((o.drill.n===4 ? 45 : 90/o.drill.n) + k*360/o.drill.n)*Math.PI/180; ops.push({ k:'drill', l:'1-DRILL-' + f(o.drill.d) + 'MM', x:o.x + Math.cos(a)*o.drill.bcd/2, y:o.y + Math.sin(a)*o.drill.bcd/2, r:o.drill.d/2 }); }
    if(o.pocket) ops.push({ k:'pocket', l:'2-POCKET-' + f(o.pocket.depth) + 'MM' + (o.pocket.back && !flip ? '-BACK' : ''), x:o.x, y:o.y, r:o.pocket.r, r0:o.r, dep:o.pocket.depth, back:o.pocket.back && !flip });
    if(o.rect){ const P = dg(pthRound(o.x - o.w/2, o.y - o.h/2, o.x + o.w/2, o.y + o.h/2, 0), true); ops.push({ k:'in', l:'3-INSIDE', P, dogs:P.dogs || 0 }); } else ops.push({ k:'in', l:'3-INSIDE', x:o.x, y:o.y, r:o.r }); });
  (r.win || []).forEach(w=>{ const P = dg(pthClean(w), true); ops.push({ k:'in', l:'3-INSIDE', P, dogs:P.dogs || 0 }); });
  const P = dg(pthClean(r.poly || [[0, 0], [r.w, 0], [r.w, r.h], [0, r.h]]), false); ops.push({ k:'out', l:'4-OUTSIDE', P, dogs:P.dogs || 0 });
  if(nestCnc() && NEST.tabs){ const S = P.map((p, i)=>{ const q = P[(i + 1)%P.length]; return { p, q, L:p[2] ? 0 : Math.hypot(q[0] - p[0], q[1] - p[1]) }; }), big = S.filter(q=> q.L >= 80), use = big.length > 1 ? big : S.slice().sort((a, b)=> b.L - a.L).slice(0, 2);
    use.forEach(({ p, q, L })=>{ if(L < 15) return; const n = Math.max(1, Math.min(6, Math.round(L/450))), e = [(q[0] - p[0])/L, (q[1] - p[1])/L]; for(let k=0;k<n;k++){ const m = (k + 0.5)/n*L, x = p[0] + e[0]*m, y = p[1] + e[1]*m, h = Math.min(L/2, NEST.tabW/2), t = NEST.tool; ops.push({ k:'tab', l:'5-TABS', P:[[x - e[0]*h, y - e[1]*h, 0], [x + e[0]*h, y + e[1]*h, 0], [x + e[0]*h + e[1]*t, y + e[1]*h - e[0]*t, 0], [x - e[0]*h + e[1]*t, y - e[1]*h - e[0]*t, 0]] }); } }); }
  ops.flip = flip; ops.both = back && front; return ops; }
// a clear spot for the label of a panel that is not a rectangle: the middle of the outline
function nestMid(P){ let a = 0, x = 0, y = 0; P.forEach((p, i)=>{ const q = P[(i + 1)%P.length], c = p[0]*q[1] - q[0]*p[1]; a += c; x += (p[0] + q[0])*c; y += (p[1] + q[1])*c; }); return [x/(3*a), y/(3*a)]; }
// a placed sheet: every operation in sheet coordinates (origin bottom left, y up)
function nestPlace(sh, thk){ const out = []; out.parts = []; sh.used.forEach(u=>{ const r = u.row, ops = nestOps(r, thk), X = u.x + NEST.edge, Y = sh.SH - NEST.edge - u.y - u.h, w = u.turn ? u.h : u.w, h = u.turn ? u.w : u.h, map = (x, y)=>{ if(ops.flip) x = w - x; return u.turn ? [X + h - y, Y + x] : [X + x, Y + y]; };
    ops.forEach(o=>{ const q = Object.assign({}, o, { part:r.name }); if(o.P){ const P = o.P.map(p=> [...map(p[0], p[1]), p[2]*(ops.flip ? -1 : 1)]); q.P = o.k==='tab' ? P : pthClean(P); } else { const c = map(o.x, o.y); q.x = c[0]; q.y = c[1]; } out.push(q); });
    out.parts.push({ X, Y, w:u.w, h:u.h, name:r.name + (r.qty > 1 ? ` (${u.no} of ${r.qty})` : ''), c:(()=>{ const q = out.filter(z=> z.k==='out').pop(); return r.poly && q ? nestMid(q.P) : null; })(), size:`${Math.round(r.w)} x ${Math.round(r.h)} x ${thk}`, flip:ops.flip, both:ops.both, r }); }); return out; }
// the DXF: closed outlines, one layer per operation, numbered in the order to cut them
function nestDxf(list){ const D = dxfDoc(), used = {}, col = { 1:3, 2:4, 3:5, 4:1, 5:6 }; let ox = 0;
  const L = l=>{ used[l] = 1; return l; }, poly = (P, l)=>{ D.E.push('0','POLYLINE','8',L(l),'66','1','10','0','20','0','30','0','70','1'); P.forEach(p=> D.E.push('0','VERTEX','8',l,'10',(ox + p[0]).toFixed(3),'20',p[1].toFixed(3),'30','0','42',(p[2] || 0).toFixed(6))); D.E.push('0','SEQEND','8',l); };
  list.forEach(({ sh, thk, no })=>{ const O = nestPlace(sh, thk); poly([[0, 0], [sh.SW, 0], [sh.SW, sh.SH], [0, sh.SH]], 'SHEET'); D.text(ox, sh.SH + 15, 20, `Sheet ${no}${sh.off ? ' (offcut)' : ''}: ${sh.SW} x ${sh.SH} x ${thk} mm ${(NEST_MATS[NEST.mat] || [''])[0]}`, L('LABELS'));
    O.slice().sort((a, b)=> a.l < b.l ? -1 : a.l > b.l ? 1 : 0).forEach(o=> o.P ? poly(o.P, o.l) : D.circ(ox + o.x, o.y, o.r, L(o.l)));
    if(NEST.labels) O.parts.forEach(p=>{ const t = [p.name + (p.flip ? ', OUTSIDE FACE DOWN' : ''), p.size], n = Math.max(...t.map(x=> x.length)), h = Math.max(3, Math.min(10, (p.w - 30)/(n*0.85)*(p.c ? 0.6 : 1))); t.forEach((x, i)=> D.text(ox + (p.c ? p.c[0] - n*h*0.42 : p.X + 15), (p.c ? p.c[1] - h : p.Y + 14) + (1 - i)*h*1.6, h, x, L('LABELS'))); });
    ox += sh.SW + 200; });
  if(list.length) lsdWarnDxf(D, 0, list[0].sh.SH + 60, 16, L('LABELS'));
  const T = ['0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','TABLES','0','TABLE','2','LAYER','70',String(Object.keys(used).length)]; Object.keys(used).sort().forEach(l=> T.push('0','LAYER','2',l,'70','0','62',String(col[l[0]] || (l==='SHEET' ? 8 : 7)),'6','CONTINUOUS')); T.push('0','ENDTAB','0','ENDSEC');
  return T.join('\r\n') + '\r\n' + D.out(); }
const nestList = R=>{ const o = []; R.groups.forEach(g=> g.pk.sheets.forEach(sh=> o.push({ sh, thk:g.thk, no:o.length + 1 }))); return o; };
// what there is to cut: length, passes, time
function nestSummary(list){ const S = { parts:0, dogs:0, flip:[], both:[], small:[], layers:{}, mm:0, min:0, tabs:0 }, tool = NEST.tool, feed = Math.max(100, NEST.feed), doc = Math.max(0.5, NEST.doc);
  list.forEach(({ sh, thk })=>{ const O = nestPlace(sh, thk), np = Math.ceil((thk + 0.2)/doc); S.parts += O.parts.length; O.parts.forEach(p=>{ if(p.flip) S.flip.push(p.name); if(p.both) S.both.push(p.name); });
    O.forEach(o=>{ const q = S.layers[o.l] || (S.layers[o.l] = { k:o.k, n:0, mm:0, dep:o.dep, r:o.r }); q.n++; S.dogs += o.dogs || 0; if(o.k==='tab'){ S.tabs++; return; } if(o.k==='drill'){ S.min += 4/60; return; }
      if((o.k==='in' && o.r && 2*o.r < tool) && !S.small.includes(o.part)) S.small.push(o.part);
      const len = o.P ? pthLen(o.P) : 2*Math.PI*o.r; q.mm += len;
      if(o.k==='pocket'){ const A = Math.PI*(o.r*o.r - Math.max(0, o.r0 - tool)**2); S.min += A/(tool*0.45)/feed*Math.ceil(o.dep/doc); } else { S.mm += len; S.min += len/feed*np; } }); });
  return S; }
function nestSheetSvg(sh, thk, own){ const W = sh.SW, H = sh.SH, sc = 560/W, h = H*sc, O = nestPlace(sh, thk), c = (o, k)=> `<circle cx="${(o.x*sc).toFixed(1)}" cy="${((H - o.y)*sc).toFixed(1)}" r="${Math.max(0.5, o.r*sc).toFixed(1)}" class="${k}"/>`;
  return `<svg class="nest-svg" viewBox="-2 -2 ${560+4} ${h+4}" role="img" aria-label="Sheet layout"><rect x="0" y="0" width="560" height="${h}" class="nest-sheet"/>` + O.filter(o=> o.k==='out').map(o=> `<path d="${pthSvg(o.P, sc, H)}" class="nest-part"/>`).join('')
    + O.filter(o=> o.k!=='out' && o.k!=='tab').map(o=> o.P ? `<path d="${pthSvg(o.P, sc, H)}" class="nest-hole"/>` : c(o, o.k==='pocket' ? 'nest-pkt' : 'nest-hole')).join('') + O.filter(o=> o.k==='tab').map(o=> `<path d="${pthSvg(o.P, sc, H)}" class="nest-tab"/>`).join('')
    + O.parts.map(p=>{ const x = p.X*sc, y = (H - p.Y - p.h)*sc, w = p.w*sc, hh = p.h*sc, up = w < 60 && hh > w*1.4, L = up ? hh : w, n = p.name.replace(/^[\d, ]+· /, ''); if(L < 34 || Math.min(w, hh) < 10) return ''; const fit = k=> n.length*4.9 <= k ? n : n.replace(/ \(\d+ of \d+\)$/, '').slice(0, Math.floor(k/4.9)); if(p.c){ const cx = (p.c[0]*sc).toFixed(1), cy = ((H - p.c[1])*sc).toFixed(1); return `<text x="${cx}" y="${cy}" dy="3" text-anchor="middle" class="nest-t"${up ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${escH(fit(L*0.62))}</text>`; } const tx = up ? x + 9 : x + 5, ty = up ? y + hh - 5 : y + hh - 5, tr = up ? ` transform="rotate(-90 ${tx.toFixed(1)} ${ty.toFixed(1)})"` : '';
      return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" class="nest-t"${tr}>${escH(fit(L - 8))}</text>`; }).join('') + '</svg>'; }
// two openings on one panel that run into each other
const holeClash = rows=>{ const out = []; rows.forEach(r=>{ const H = (r.holes || []).filter(o=> !o.rect && o.r > 0); H.forEach((a, i)=> H.slice(i + 1).forEach(b=>{ const d = Math.hypot(a.x - b.x, a.y - b.y); if(d > 1 && d < a.r + b.r) out.push(`${r.name}: ${a.label} and ${b.label} run into each other by ${Math.round(a.r + b.r - d)} mm. Move one of them or make the panel larger.`); })); }); return [...new Set(out)]; };
// one printable page per panel, drawn to scale with its sizes, thickness, notes and any holes
function nestBuildSheets(){
  const R = nestRun(), tabName = window.appTab==='tl' ? 'Transmission Line' : window.appTab==='meh' ? 'Multi Entry Horn' : (GT[window.appTab]||{}).title || window.appTab;
  const page = (r, i)=>{ const sc = Math.min(240/r.w, 150/r.h), w = r.w*sc, h = r.h*sc;
    const used = [], num = v=> v.toFixed(1), put = (x, y, t, fs)=>{ const wd = t.length*fs*0.52; x = Math.max(wd/2 - 18, Math.min(w + 9 - wd/2, x)); while(used.some(q=> Math.abs(q.x - x) < (q.wd + wd)/2 + 1 && Math.abs(q.y - y) < (q.fs + fs)/2 + 0.3)) y += 0.6; used.push({ x, y, wd, fs }); return `<text x="${num(x)}" y="${num(y)}" font-size="${fs}" text-anchor="middle">${escH(t)}</text>`; };   // v0.468 every label takes the first free line
    const holes = (r.holes||[]).map(o=> o.rect ? `<rect x="${num((o.x - o.w/2)*sc)}" y="${num(h - (o.y + o.h/2)*sc)}" width="${num(o.w*sc)}" height="${num(o.h*sc)}" fill="none" stroke="#000" stroke-dasharray="3 2"/>` : `<circle cx="${num(o.x*sc)}" cy="${num(h - o.y*sc)}" r="${num(o.r*sc)}" fill="none" stroke="#000" stroke-width="${o.r*sc < 4 ? 0.4 : 1}"${o.r*sc < 4 ? '' : ' stroke-dasharray="3 2"'}/>`).join('') + (r.holes||[]).filter(o=> !o.rect).map(o=>{ const x = o.x*sc, y = h - o.y*sc, R = o.r*sc, l = String(o.label), at = `centre ${Math.round(o.x)} from left, ${Math.round(o.y)} from bottom`; return R > l.length*0.9 + 1 ? put(x, y + 1, l, 3.2) + put(x, y + R + 5, at, 3) : put(x, y + R + 4, `${l}: ${at}`, 3); }).join('')
      + (r.holes||[]).filter(o=> o.rect).map(o=>{ const x0 = Math.max(0, o.x - o.w/2), x1 = Math.min(r.w, o.x + o.w/2), y0 = Math.max(0, o.y - o.h/2), y1 = Math.min(r.h, o.y + o.h/2), x = o.x*sc, y = h - (y0 + y1)/2*sc; return put(x, y, `${o.label ? o.label + ': ' : ''}${Math.round(x1 - x0)} × ${Math.round(y1 - y0)} mm`, 3.2) + put(x, y + 4, `left edge ${Math.round(x0)} from left, bottom edge ${Math.round(y0)} from bottom`, 3); }).join('');
    const warn = i ? [] : lsdCutWarn();
    return `<section class="pg">${warn.length ? `<div class="warn" style="border:2px solid #b00;padding:4px 8px">${warn.map(w=> `<p style="margin:2px 0"><b>${escH(w)}</b></p>`).join('')}</div>` : ''}<h2>${i+1}. ${escH(r.name)} <small>× ${r.qty}, ${r.thk} mm ${escH((NEST_MATS[NEST.mat]||[''])[0])}</small></h2>
      <svg viewBox="-22 -14 ${w + 34} ${h + 30}" style="width:100%;height:150mm"><path d="${pthSvg(pthClean(r.poly || [[0, 0], [r.w, 0], [r.w, r.h], [0, r.h]]), sc, r.h)}" fill="#f6f6f6" stroke="#000" stroke-width=".5"/>${(r.win || []).map(P=> `<path d="${pthSvg(pthClean(P), sc, r.h)}" fill="#fff" stroke="#000" stroke-width=".4"/>`).join('')}${holes}
        <line x1="0" y1="-6" x2="${w.toFixed(1)}" y2="-6" stroke="#000" stroke-width=".3"/><text x="${(w/2).toFixed(1)}" y="-8" font-size="5" text-anchor="middle">${Math.round(r.w)} mm</text>
        <line x1="-8" y1="0" x2="-8" y2="${h.toFixed(1)}" stroke="#000" stroke-width=".3"/><text x="-10" y="${(h/2).toFixed(1)}" font-size="5" text-anchor="middle" transform="rotate(-90 -10 ${(h/2).toFixed(1)})">${Math.round(r.h)} mm</text></svg>
      <p>${escH(r.note || '')}</p></section>`; };
  return `\x3c!doctype html><html><head><meta charset="utf-8"><title>Build sheets - ${escH(tabName)}</title><style>@page{size:A4 landscape;margin:12mm}body{font:11pt system-ui,sans-serif;color:#000}h1{font-size:16pt}h2{font-size:13pt;margin:0 0 4mm}h2 small{font-weight:400;color:#444}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ccc;padding:2mm;text-align:left}.pg,.pg2{page-break-before:always}.nest-svg{width:100%;height:auto}.nest-sheet,.nest-hole{fill:#fff;stroke:#000;stroke-width:.8}.nest-part{fill:#eee;stroke:#000;stroke-width:.8}.nest-pkt{fill:none;stroke:#555;stroke-dasharray:3 2;stroke-width:.6}.nest-tab{fill:#000}.nest-t{font-size:8px}</style></head><body>
    <h1>${escH(tabName)}: build sheets</h1><p>Loudspeaker Designer v${APP_VERSION}, ${new Date().toISOString().slice(0,10)}. Sizes in mm; check against your own measurements before cutting.</p>
    <table><tr><th>#</th><th>Part</th><th>Qty</th><th>W</th><th>H</th><th>Thk</th></tr>${R.rows.map((r, i)=> `<tr><td>${i+1}</td><td>${escH(r.name)}</td><td>${r.qty}</td><td>${Math.round(r.w)}</td><td>${Math.round(r.h)}</td><td>${r.thk}</td></tr>`).join('')}</table>
    <p>${R.sheets} sheet${R.sheets===1?'':'s'} of ${R.W} × ${R.H} mm (${nestCnc() ? NEST.tool + ' mm cutter' : NEST.kerf + ' mm kerf'}), about ${R.kg.toFixed(1)} kg of panels.</p>
    ${R.rows.map(page).join('')}${nestList(R).map(q=> `<section class="pg2"><h2>Sheet ${q.no} <small>${q.sh.SW} × ${q.sh.SH} × ${q.thk} mm${q.sh.off ? ', offcut' : ''}</small></h2>${nestSheetSvg(q.sh, q.thk)}</section>`).join('')}</body></html>`;
}
OVL.nest = { title:'Sheets and DXF', live:true, render(body, tools, first){
  if(first){ tools.innerHTML = '<span class="ovl-live">live</span>'; toolBtn(tools, 'DXF', b=>{ const L = nestList(nestRun()); if(L.length) lsdSave(window.appTab + '-nested.dxf', nestDxf(L), b); }, 'primary').title = 'Every sheet side by side in one DXF, 1:1 in mm, one layer per operation'; toolBtn(tools, 'Build sheets', b=> lsdSave('build-sheets-'+window.appTab+'.html', nestBuildSheets(), b)).title = 'A printable page per panel and per sheet (open the file in a browser and print)'; }
  const R = nestRun(), N = NEST;
  if(!R.rows.length){ body.innerHTML = '<div class="ovl-empty">This tab has no sheet panels to lay out. Open the Transmission Line, MEH, Sealed, Ported or Open Baffle tab.</div>'; return; }
  const big = R.groups.reduce((a, g)=> a.concat(g.pk.tooBig), []), list = nestList(R), S = nestSummary(list), cnc = nestCnc(), num = (k, l, a, b, st, tip)=> `<label class="rv-f"${tip ? ` title="${tip}"` : ''}>${l}<input type="number" data-ns="${k}" value="${N[k]}" min="${a}" max="${b}" step="${st}"></label>`, sel = (k, l, o, v)=> `<label class="rv-f">${l}<select data-ns="${k}">${o.map(([a, t])=> `<option value="${a}" ${(v || N[k])===a ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`, chk = (k, l)=> `<label class="checkline"><input type="checkbox" data-ns="${k}" ${N[k] ? 'checked' : ''}> ${l}</label>`;
  const left = list.filter(q=> q.sh.left).map(q=> `${q.sh.left[0]}x${q.sh.left[1]}x${q.thk}`), names = L=> [...new Set(L.map(n=> n.replace(/ \(\d+ of \d+\)$/, '').replace(/^[\d, ]+· /, '')))].map(escH).join(', '), bev = R.rows.filter(r=> /bevel|mitred/i.test(r.note || ''));
  const what = { drill:'Drill through', pocket:'Pocket', in:'Cut through, cutter inside the line', out:'Cut through, cutter outside the line', tab:'Leave these bits uncut' };
  body.innerHTML = `<div class="rv-head">${sel('sheet', 'Sheet', NEST_SHEETS)}${N.sheet==='custom' ? num('cw', 'Width mm', 300, 5000, 1) + num('ch', 'Height mm', 300, 3000, 1) : ''}${sel('mat', 'Material', Object.keys(NEST_MATS).map(k=> [k, `${NEST_MATS[k][0]} (${NEST_MATS[k][1]} kg/m³)`]))}${sel('grain', 'Grain', [['none', 'None, parts may turn'], ['up', 'Up the walls'], ['across', 'Across the walls']], nestGrain())}${num('price18', 'Price per 18 mm sheet', 0, 2000, 1)}${num('edge', 'Edge trim mm', 0, 50, 1)}</div>
    <div class="rv-head">${sel('cut', 'Cut with', [['saw', 'Saw'], ['cnc', 'CNC router']])}${cnc ? num('tool', 'Cutter diameter mm', 1, 20, 0.1) + num('gap', 'Part gap mm', 0, 50, 0.5) + num('doc', 'Depth per pass mm', 0.5, 30, 0.5) + num('feed', 'Feed mm/min', 100, 20000, 100) : num('kerf', 'Saw kerf mm', 0, 10, 0.1)}<label class="rv-f nest-off">Offcuts to use first (mm)<input type="text" data-ns="off" value="${escH(N.off)}" placeholder="600x400x18, 900x300x12"></label></div>
    ${cnc ? `<div class="nest-chk">${chk('dog', 'Dogbones in inside corners')}${chk('tabs', 'Mark holding tabs')}${chk('labels', 'Part labels')}</div>` : ''}
    <div class="t-sum" style="margin-top:10px"><span class="t-pill">${R.sheets} sheet${R.sheets===1?'':'s'}</span><span class="t-pill">${S.parts} parts</span><span class="t-pill">${R.kg.toFixed(1)} kg of panels</span><span class="t-pill">about $${R.cost.toFixed(0)}</span>${cnc ? `<span class="t-pill">${(S.mm/1000).toFixed(1)} m of through cuts</span><span class="t-pill">about ${Math.max(1, Math.round(S.min))} min cutting</span>` : ''}</div>
    ${big.length ? `<div class="note ls-warn">Too big for one sheet: ${big.map(b=> escH(b.name)+' ('+Math.round(b.w)+'×'+Math.round(b.h)+')').join(', ')}. Use a bigger sheet or join two pieces.</div>` : ''}
    ${S.both.length ? `<div class="note ls-warn">Pockets on both faces: ${names(S.both)}. Cut the -BACK layers after turning the part over; they are drawn as seen from the front.</div>` : ''}${S.flip.length ? `<div class="note">Outside face down: ${names(S.flip)}</div>` : ''}
    ${cnc && S.small.length ? `<div class="note ls-warn">A hole is smaller than the ${N.tool} mm cutter in: ${names(S.small)}. Drill it or use a smaller cutter.</div>` : ''}${bev.length ? `<div class="note">Cut square, then bevel: ${names(bev.map(r=> r.name))}</div>` : ''}
    ${(()=>{ let i = 0; return R.groups.map(g=> `<h4>${g.thk} mm: ${g.n} sheet${g.n===1?'':'s'}, ${Math.round(100*g.pk.usage)}% used, ${g.kg.toFixed(1)} kg, about $${g.cost.toFixed(0)} ($${g.price.toFixed(0)} a sheet)</h4><div class="nest-grid">${g.pk.sheets.map(sh=>{ i++; return `<div class="nest-wrap"><div class="nest-h"><span>Sheet ${i}${sh.off ? ', your offcut' : ''} <small>${Math.round(sh.SW)} × ${Math.round(sh.SH)}${sh.left ? `, largest piece left ${sh.left[0]} × ${sh.left[1]}` : ''}</small></span><button type="button" class="btn" data-nsheet="${i - 1}">DXF</button></div>${nestSheetSvg(sh, g.thk)}</div>`; }).join('')}</div>`).join(''); })()}
    <h4>Cut order</h4><table class="cutlist"><thead><tr><th>Layer in the DXF</th><th>What to do</th><th>Count</th><th>Length</th></tr></thead><tbody>${Object.keys(S.layers).sort().map(l=>{ const q = S.layers[l]; return `<tr><td class="mono">${l}</td><td>${what[q.k]}${q.k==='pocket' ? ` ${gFix(q.dep, 1)} mm deep` : ''}</td><td class="mono">${q.n}</td><td class="mono">${q.mm ? (q.mm/1000).toFixed(1) + ' m' : ''}</td></tr>`; }).join('')}</tbody></table>
    ${left.length ? `<p class="nest-left">Left over for next time: <span class="mono">${left.join(', ')}</span> <button type="button" class="btn" id="ns-left">Copy</button></p>` : ''}
    <span class="tip" tabindex="0" data-tip="Finished edges, 1:1 in mm">i</span>`;
  const set = (k, v)=>{ NEST[k] = v; if(k==='grain') NEST.rotate = v==='none'; nestSave(); OVL.nest.render(body, tools, false); const el = body.querySelector(`[data-ns="${k}"]`); if(el) el.focus({ preventScroll:true }); };
  body.querySelectorAll('[data-ns]').forEach(el=> el.addEventListener('change', ()=>{ const k = el.dataset.ns; if(el.type==='checkbox') set(k, el.checked); else if(el.type==='number'){ const v = parseFloat(el.value); if(isFinite(v)) set(k, Math.max(+el.min, Math.min(+el.max, v))); } else set(k, el.value); }));
  body.querySelectorAll('[data-nsheet]').forEach(b=> b.addEventListener('click', ()=>{ const q = list[+b.dataset.nsheet]; lsdSave(`${window.appTab}-sheet-${q.no}-${q.thk}mm.dxf`, nestDxf([q]), b); }));
  const lb = body.querySelector('#ns-left'); if(lb) lb.addEventListener('click', ()=> lsdCopy(left.join(', '), lb));
} };

