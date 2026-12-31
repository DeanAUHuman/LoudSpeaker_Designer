// ---- v3.80 the panel's helpers: warning dots on the headings, the part lit on the model, drag a name to change its number, put one setting back, find a setting, the cards you left open, typical presets
function uiTabOf(sp){ const id = (sp && sp.id || '').replace(/-sidebar$/, ''); return id==='sidebar' ? 'tl' : id; }
// 1. a check's warning shows as a dot on the heading of the section it is about (and at the top of that section when it is open)
var UI_DOTMAP = [
  [/pipe resonance|line the box|lining|lined walls/i, ['Lining','Stuffing']],
  [/port|slot|vent|chuff|air speed|passive radiator/i, ['Port','Line tuning']],
  [/stuff|fill\b|fibre fill/i, ['Stuffing','Lining']],
  [/brace|bracing|panels? (ring|resonan)/i, ['Bracing']],
  [/cut-?out|flange|screw|recess|frame (is|Ø)|terminal/i, ['Cut-outs']],
  [/overlap|positions?|does not fit on the|off the (front|baffle)|too close to the edge|sits? (on|above|below)/i, ['Driver positions','Baffle','Cut-outs']],
  [/box size|QB3|Qtc|net volume|too small|too big|alignment|box is|volume/i, ['Box','Enclosure','Line tuning']],
  [/excursion|xmax|power|high-pass|loudest|watts?|compression|thermal/i, ['Limits & graph','Driver','Woofer']],
  [/shape|proportion|edge|diffraction|baffle step|lean/i, ['Shape','Baffle','Enclosure']],
  [/crossover|filter|phase|zobel|notch|tolerance|coil|capacitor|tweeter.*(level|pad)/i, ['Crossover','Woofer position','Impedance correction','Baffle step','Parts']],
  [/driver data|vas|qes|qts|mistyped|do not agree/i, ['Driver','Woofer']] ];
function uiNotes(tab){ try{ if(GT[tab]) return GT[tab].noteList || []; if(tab==='tl') return (typeof TLCHK!=='undefined' && TLCHK.notes) || []; if(tab==='meh') return (typeof MEHCHK!=='undefined' && MEHCHK.notes) || []; }catch(e){} return []; }
function uiDots(sp){ const tab = uiTabOf(sp), secs = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> !x.classList.contains('flow-link') && !x.classList.contains('g-chk')), by = new Map();
  uiNotes(tab).filter(n=> n && (n[0]==='bad' || n[0]==='warn')).forEach(n=>{ const m = String(n[1]);
    for(const [re, titles] of UI_DOTMAP){ if(!re.test(m)) continue; const sec = titles.map(T=> secs.find(x=> flowSecT(x)===T && x.style.display!=='none')).find(Boolean); if(sec){ if(!by.has(sec)) by.set(sec, []); by.get(sec).push(n); break; } } });
  secs.forEach(sec=>{ const h = sec.querySelector(':scope > h2'); if(!h) return; const list = by.get(sec) || [], lv = list.some(n=> n[0]==='bad') ? 'bad' : list.length ? 'warn' : '', sig = lv + list.map(n=> n[1]).join('|');
    if(sec._dotSig===sig) return; sec._dotSig = sig; let d = h.querySelector(':scope > .ui-dot'); const inn = (window.lsdPorts ? lsdPorts.holder(sec) : sec); let m = inn.querySelector(':scope > .ui-msg');
    if(!lv){ if(d) d.remove(); if(m) m.remove(); return; }
    if(!d){ d = document.createElement('span'); d.className = 'ui-dot'; d.setAttribute('role', 'img'); h.appendChild(d); } d.className = 'ui-dot ' + lv; d.title = list.map(n=> n[1]).join('\n'); d.setAttribute('aria-label', (lv==='bad' ? 'Problem: ' : 'Worth a look: ') + list.map(n=> n[1]).join(' '));
    if(!m){ m = document.createElement('div'); m.className = 'ui-msg'; (window.lsdPorts ? lsdPorts.top(inn) : inn.querySelector(':scope > h2')).after(m); } m.innerHTML = list.map(n=> `<div class="${n[0]}">${escH(n[1])}</div>`).join(''); }); }
// 2. point at a setting (or a heading) and the part it changes lights up on the model (Sealed and Ported)
var UI_HL_KEYS = { air:['Vb','Ql','vbMode','Qtc','fill','fibre'], port:['Fb','pType','Dp','Np','ptFace','slotFace','ptY','ptX','slY','sH','sW','sFold','stand','ends','pFlare','pWall','pFlD','pFlT','prN','prSd','prMms','prCms','prQms','prXmax','prFace','prFrameD','prCut'], lining:['linMat','linT','linC'],
  walls:['t','shape','prop','rH','rD','slope','splay','rad','taperW','cutC','stepD','edgeR','tilt'], braces:['brace','braceF','sheet'], term:['term','postD','termD'],
  'drv:Woofer':['frameD','cutD','mount','flT','bcd','nH','hD','clr','wPX','wPY','wFace'], 'drv:Tweeter':['tPX','tPY','tFace'], 'drv:Midrange':['mPX','mPY','mFace'], 'drv:Upper':['uPX','uPY','uFace'], 'drv:Bass':['bPX','bPY','bFace'], drv:['posMode'] };
var UI_HL_SEC = { Box:['air'], Stuffing:['air'], Port:['port'], Lining:['lining'], Material:['walls'], Shape:['walls'], Bracing:['braces'], 'Cut-outs':['drv','term'], 'Driver positions':['drv'] };
function uiHlClear(t){ if(t && t.uiHL){ t.uiHL.parent && t.uiHL.parent.remove(t.uiHL); t.uiHL.traverse(c=>{ if(c.geometry) c.geometry.dispose(); if(c.material) c.material.dispose(); }); t.uiHL = null; } }
function uiHl(t, parts){ uiHlClear(t); if(!t || !t.scene || !t.d || !t.d.box || !parts || !parts.length || !['sealed','ported'].includes(t.id)) return; try{
  const g = new THREE.Group(), b = t.d.box, T = +t.s.t || 18, col = 0xb5702f, lm = new THREE.LineBasicMaterial({ color:col, depthTest:false, transparent:true }), fm = new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:0.28, depthTest:false, depthWrite:false, side:THREE.DoubleSide });
  const boxAt = (w, h, d, x, y, z, fill)=>{ const geo = new THREE.BoxGeometry(w, h, d); const e = new THREE.LineSegments(lsdEdges(geo), lm); e.position.set(x, y, z); e.renderOrder = 999; g.add(e); if(fill){ const m = new THREE.Mesh(geo, fm); m.position.set(x, y, z); m.renderOrder = 998; g.add(m); } };
  const disc = (r, x, y, z)=>{ const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), fm); m.position.set(x, y, z); m.renderOrder = 998; g.add(m); const e = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length:48 }, (_, i)=> new THREE.Vector3(Math.cos(i/48*2*Math.PI)*r, Math.sin(i/48*2*Math.PI)*r, 0))), lm); e.position.set(x, y, z + 0.5); e.renderOrder = 999; g.add(e); };
  const rect = b.shape==='rect' || !b.shape, W = b.W, H = b.H, D = b.D, iw = b.w || W - 2*T, ih = b.h || H - 2*T, id = b.d || D - 2*T, hd = D/2; let L = null; try{ L = mntBoxLayout(t.id, t.d, t.s); }catch(e){}
  parts.forEach(p=>{
    if(p==='walls') boxAt(W, H, D, 0, H/2, 0, false);
    if(p==='air') boxAt(iw, ih, id, 0, T + ih/2, 0, true);
    if(p==='braces'){ const B = b.br; if(B && !B.skip && B.n){ const y0 = T + (b.wY0 || 0); if(B.hasA) boxAt(B.wi, B.hi, B.t, 0, y0 + B.hi/2, B.zA, true); if(B.hasB) boxAt(B.t, B.hi, B.di, 0, y0 + B.hi/2, 0, true); (B.shelves || []).forEach(v=> boxAt(B.wi, B.t, B.di, 0, y0 + v, 0, true)); } else boxAt(iw, 2, id, 0, T + ih/2, 0, false); }
    if(p==='lining'){ const Lm = linModel(t.s), th = Lm.on ? Math.max(3, Lm.th) : 12, c = Lm.on ? Lm.cov : 'bs'; boxAt(iw, ih, th, 0, T + ih/2, -id/2 + th/2, true);
      if(c!=='back'){ boxAt(th, ih, id, -iw/2 + th/2, T + ih/2, 0, true); boxAt(th, ih, id, iw/2 - th/2, T + ih/2, 0, true); }
      if(c==='all'){ boxAt(iw, th, id, 0, T + th/2, 0, true); boxAt(iw, th, id, 0, T + ih - th/2, 0, true); } }
    if(p==='port'){ if(t.s.pType==='slot'){ const sh = +t.s.sH || 30, sw = +t.s.sW > 0 ? Math.min(+t.s.sW, iw) : iw, Lp = Math.min(id, (t.d.Lp || 10)*10); boxAt(sw, sh, Lp, -iw/2 + sw/2, T + sh/2, hd - T - Lp/2, true); }
      else if(L) L.front.concat((L.back || []).concat(L.left || [], L.right || []).filter(o=> o.kind==='port' && rect)).filter(o=> o.kind==='port' || o.kind==='pr').forEach(o=>{ const F = o.face || 'front', r = (o.pd || o.cut || 40)/2, Lp = o.kind==='pr' ? 10 : Math.max(10, (t.d.Lp || 10)*10); const geo = new THREE.CylinderGeometry(r, r, Lp, 32, 1, true), m = new THREE.Mesh(geo, fm); if(o.kind==='port' && F!=='front'){ const q = new THREE.Group(); q.rotation.y = F==='left' ? -Math.PI/2 : F==='right' ? Math.PI/2 : Math.PI; m.rotation.x = Math.PI/2; m.position.set(o.x, o.y, (F==='back' ? hd : W/2) - Lp/2); m.renderOrder = 998; q.add(m); g.add(q); return; } m.rotation.x = Math.PI/2; m.position.set(o.x, o.y, hd - Lp/2); m.renderOrder = 998; g.add(m); disc(r, o.x, o.y, hd + 1); }); }
    if(p.startsWith('drv') && L){ const who = p.split(':')[1]; L.front.filter(o=> o.kind==='drv' && (!who || String(o.who).startsWith(who))).forEach(o=> disc(Math.max(o.od || 0, o.cut || 0, 40)/2, o.x, o.y, hd + 2)); }
    if(p==='term' && L) L.back.filter(o=> !['drv','pr','port'].includes(o.kind)).forEach(o=>{ const m = new THREE.Mesh(new THREE.CircleGeometry(Math.max(8, (o.cut || 20)/2*1.6), 24), fm); m.position.set(o.x, o.y, -hd - 2); m.renderOrder = 998; g.add(m); }); });
  if(!rect){ g.children.length = 0; const bb = new THREE.Box3().setFromObject(t.group); if(!bb.isEmpty()){ const h = new THREE.Box3Helper(bb, col); g.add(h); } }
  t.uiHL = g; (t.group || t.scene).add(g); }catch(e){ if(window.lsdLog) lsdLog('highlight', e); } }
function uiHlFor(el){ const f = el.closest('.field[data-gf]'); if(f){ const k = f.dataset.gf; return Object.keys(UI_HL_KEYS).filter(p=> UI_HL_KEYS[p].includes(k)); }
  const h = el.closest('section.grp > h2'); if(h){ const T = flowSecT(h.parentElement); return UI_HL_SEC[T] || []; } return []; }
document.addEventListener('mouseover', e=>{ const sp = e.target.closest && e.target.closest('.sidepane'); if(!sp) return; const t = GT[uiTabOf(sp)]; if(!t || !t.scene) return; const parts = uiHlFor(e.target), sig = parts.join(); if(t._hlSig===sig) return; t._hlSig = sig; uiHl(t, parts); });
document.addEventListener('mouseout', e=>{ const sp = e.target.closest && e.target.closest('.sidepane'); if(!sp || (e.relatedTarget && sp.contains(e.relatedTarget))) return; const t = GT[uiTabOf(sp)]; if(t){ t._hlSig = ''; uiHlClear(t); } });
document.addEventListener('focusin', e=>{ const sp = e.target.closest && e.target.closest('.sidepane'); if(!sp) return; const t = GT[uiTabOf(sp)]; if(t && t.scene){ const parts = uiHlFor(e.target); t._hlSig = parts.join(); uiHl(t, parts); } });
// 3. drag a setting's name left or right to change its number
function uiNumOf(f){ const r = f.querySelector('input[type=range]'); if(r && !r.disabled) return r; const n = f.querySelector('.field-row input[type=number]:not([disabled]):not([readonly])'); return n || null; }
document.addEventListener('pointerdown', e=>{ const lab = e.target.closest && e.target.closest('.sidepane .field > .field-row > label.ui-scrub'); if(!lab || e.button!==0 || e.target.closest('.tip, a, button, input, select')) return; const f = lab.closest('.field'), inp = uiNumOf(f); if(!inp) return;
  const x0 = e.clientX, v0 = parseFloat(inp.value) || 0, st = parseFloat(inp.step) > 0 ? parseFloat(inp.step) : 1, mn = inp.min!=='' ? parseFloat(inp.min) : -Infinity, mx = inp.max!=='' ? parseFloat(inp.max) : Infinity, dec = (String(st).split('.')[1] || '').length; let moved = false;
  const mv = ev=>{ const n = Math.round((ev.clientX - x0)/5); if(!moved && Math.abs(ev.clientX - x0) < 4) return; if(!moved){ moved = true; try{ lab.setPointerCapture(e.pointerId); }catch(_){ } document.body.classList.add('ui-scrubbing'); }
    const v = Math.min(mx, Math.max(mn, +(v0 + n*st).toFixed(dec))); if(String(v)!==inp.value){ inp.value = v; inp.dispatchEvent(new Event('input', { bubbles:true })); if(inp.type==='number') inp.dispatchEvent(new Event('change', { bubbles:true })); } ev.preventDefault(); };
  const up = ()=>{ document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.body.classList.remove('ui-scrubbing'); if(moved && inp.type==='range') inp.dispatchEvent(new Event('change', { bubbles:true })); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); });
// 4. put one setting back to the starting design: a ↺ shows beside a value you changed
var UI_NO_RST = /^(Driver|Woofer|Tweeter|Midrange|Upper midrange|Speaker type)$/;
function uiRstSync(sp){ const t = GT[uiTabOf(sp)]; if(!t) return; sp.querySelectorAll('.field[data-gf]').forEach(f=>{ const k = f.dataset.gf; if(!(k in t.defaults) || /^_/.test(k)) return; const sec = f.closest('section.grp'); if(sec && UI_NO_RST.test(flowSecT(sec))) return;
    let b = f.querySelector('.ui-rst'); const row = f.querySelector(':scope > .field-row');
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'ui-rst'; b.textContent = '↺'; b.tabIndex = -1;
      b.addEventListener('click', ev=>{ ev.preventDefault(); ev.stopPropagation(); const prev = t.s[k]; t.s[k] = t.defaults[k]; if(t.onSet){ try{ t.onSet(k, t.s, prev); }catch(_){ } } t.lastFix = null; gChanged(t); });
      if(row){ const c = row.lastElementChild; row.insertBefore(b, c && c!==row.firstElementChild ? c : null); } else f.appendChild(b); }
    const a = t.s[k], d = t.defaults[k], ch = typeof a==='number' && typeof d==='number' ? Math.abs(a - d) > 1e-9*Math.max(1, Math.abs(d)) : a!==d;
    f.classList.toggle('ui-chg', ch); const lb = f.querySelector(':scope > .field-row > label, :scope > label.checkline'); b.title = ch ? 'Put back to ' + uiDefText(t, k) : ''; }); }
function uiDefText(t, k){ const f = gFieldDef(t, k), v = t.defaults[k]; if(f && f.o){ const o = f.o.find(x=> String(x[0])===String(v)); if(o) return String(o[1]); } if(typeof v==='boolean') return v ? 'on' : 'off'; return String(f && f.scale ? +(v*f.scale).toFixed(4) : v) + (f && f.u ? ' ' + f.u : ''); }
// 5. find a setting: shows only the settings whose name matches, opening their sections (on any step)
var UI_FINDING = false;
function uiFindBox(sp){ const h = sp.querySelector(':scope > .ws-head'); if(!h || sp.querySelector(':scope > .ui-find')) return; const d = document.createElement('div'); d.className = 'ui-find';
  d.innerHTML = '<input type="search" placeholder="Find a setting (e.g. flange, brace)" aria-label="Find a setting" autocomplete="off">'; h.after(d); const q = d.querySelector('input'); q.addEventListener('input', ()=> uiFind(sp, q.value));
  q.addEventListener('keydown', ev=>{ if(ev.key==='Escape'){ q.value = ''; uiFind(sp, ''); } }); }
function uiFind(sp, q){ q = String(q || '').trim().toLowerCase(); const secs = [...sp.querySelectorAll(':scope > section.grp')];
  sp.querySelectorAll('.find-miss, .find-hit, .find-out').forEach(x=> x.classList.remove('find-miss', 'find-hit', 'find-out'));
  if(!q){ if(sp._fcol){ UI_FINDING = true; secs.forEach(x=>{ if(sp._fcol.has(x)) x.classList.toggle('collapsed', sp._fcol.get(x)); }); try{ WS_OBS.takeRecords(); }catch(e){} UI_FINDING = false; sp._fcol = null; } sp.classList.remove('finding'); uiSync(sp); return; }
  UI_FINDING = true; if(!sp._fcol) sp._fcol = new Map(secs.map(x=> [x, x.classList.contains('collapsed')])); sp.classList.add('finding');
  secs.forEach(x=>{ if(x.classList.contains('flow-link') || x.style.display==='none' || x.hidden){ x.classList.add('find-out'); return; } const title = (flowSecT(x) + ' ' + (x.querySelector(':scope > h2') || x).textContent.slice(0, 80)).toLowerCase().includes(q);
    const fs = [...x.querySelectorAll('.field')].filter(f=> f.style.display!=='none' && !f.closest('.field .field')), hits = fs.filter(f=>{ const l = f.querySelector('label, h3'); return l && (l.textContent + ' ' + (l.dataset.full || '')).toLowerCase().includes(q); });
    if(!hits.length && !title){ x.classList.add('find-out'); return; } x.classList.remove('collapsed'); if(hits.length) fs.forEach(f=> f.classList.add(hits.includes(f) ? 'find-hit' : 'find-miss')); });
  try{ WS_OBS.takeRecords(); }catch(e){} UI_FINDING = false; uiSync(sp); }
// 6. the sections you leave open on each step are open again when you come back
function uiOpenKey(tab, step){ return 'lsd-open-' + tab + '-' + step; }
document.addEventListener('click', e=>{ if(!e.isTrusted || UI_FINDING) return; const h = e.target.closest && e.target.closest('.sidepane > section.grp > h2'); if(!h || h.parentElement.classList.contains('flow-link')) return; const sp = h.closest('.sidepane'); if(sp.classList.contains('finding')) return;
  setTimeout(()=>{ try{ const open = [...sp.querySelectorAll(':scope > section.grp:not(.collapsed):not(.ws-off):not(.flow-link)')].map(flowSecT); localStorage.setItem(uiOpenKey(uiTabOf(sp), WS.step), JSON.stringify(open)); }catch(_){ } }, 0); });
function uiOpenRestore(tab, step, mine){ try{ const v = JSON.parse(localStorage.getItem(uiOpenKey(tab, step)) || 'null'); if(!Array.isArray(v)) return false; mine.forEach(x=>{ if(!x.dataset.flow) x.classList.toggle('collapsed', !v.includes(flowSecT(x))); }); return true; }catch(e){ return false; } }
// 7. typical presets inside a section: one tap to a sensible start
var UI_PRF = { k:'', v:null };
function portRoundFit(s){ const key = JSON.stringify(s); if(UI_PRF.k===key) return UI_PRF.v; UI_PRF.k = key; UI_PRF.v = portRoundFit0(s); return UI_PRF.v; }
function portRoundFit0(s){ const T = GT.ported; let d0; try{ d0 = T.compute(Object.assign({}, s, { pType:'round' })); }catch(e){ return null; } if(!d0 || !d0.box) return null;
  const want = Math.min(0.8*d0.box.d, d0.box.d - 55), len = D=>{ try{ const d = T.compute(Object.assign({}, s, { pType:'round', Dp:D })); return d && isFinite(d.Lp) ? d.Lp*10 : 1e9; }catch(e){ return 1e9; } };
  let lo = 1, hi = 30; if(len(lo) > want) return null; for(let i = 0; i < 24; i++){ const m = (lo + hi)/2; if(len(m) <= want) lo = m; else hi = m; } return Math.floor(lo*10)/10; }
var UI_PRESETS = {
  ported:{ Port:[[s=> s.pType==='round' ? (portRoundFit(s) ? `★ Widest port that fits the box: Ø${Math.round(portRoundFit(s)*10)} mm` : null) : s.pType==='slot' ? '★ Fit the slot to the box' : null, s=>{ if(s.pType==='slot') portSlotFit(s); else { const D = portRoundFit(s); if(D) s.Dp = D; } }], [s=> s.pType==='slot' && s.sW>0 ? 'Make the slot edge to edge' : null, s=> portSlotFit(s)]],
    Lining:[['★ Typical: Dacron 25 mm, back + sides', s=> Object.assign(s, { linMat:'dacron', linT:25, linC:'bs', lining:'lined' })]],
    Bracing:[['★ Typical: Auto, 400 Hz, MDF', s=> Object.assign(s, { brace:'auto', braceF:400, sheet:'mdf' })]] },
  sealed:{ Bracing:[['★ Typical: Auto, 400 Hz, MDF', s=> Object.assign(s, { brace:'auto', braceF:400, sheet:'mdf' })]] } };
function uiPresets(sp){ const tab = uiTabOf(sp), t = GT[tab], P = UI_PRESETS[tab]; if(!t || !P) return; sp.querySelectorAll(':scope > section.grp').forEach(sec=>{ const L = P[flowSecT(sec)]; if(!L) return;
    const inn = (window.lsdPorts ? lsdPorts.holder(sec) : sec); let row = inn.querySelector(':scope > .g-presets'); if(!row){ row = document.createElement('div'); row.className = 'g-presets'; L.forEach((p, i)=>{ const b = document.createElement('button'); b.type = 'button'; b.className = 'g-preset'; b.dataset.i = i; let l0 = null; try{ l0 = typeof p[0]==='function' ? p[0](t.s) : p[0]; }catch(e){} b.textContent = l0 || 'Preset'; b.hidden = !l0;
      b.addEventListener('click', ()=>{ const before = Object.assign({}, t.s); p[1](t.s); const ch = Object.keys(t.s).filter(k=> t.s[k]!==before[k]); t.lastFix = ch.length ? { label:b.textContent.replace(/^★\s*/, ''), was:ch.map(k=> [k, before[k]]), now:ch.map(k=> [k, t.s[k]]) } : null; gChanged(t); }); row.appendChild(b); });
      const after = inn.querySelector(':scope > .ui-msg') || (window.lsdPorts ? lsdPorts.top(inn) : inn.querySelector(':scope > h2')); after.after(row); }
    if(inn.classList.contains('collapsed')) return; clearTimeout(row._tm); row._tm = setTimeout(()=> uiPresetLabels(row, L, t), row._done ? 250 : 0); row._done = 1; }); }
function uiPresetLabels(row, L, t){ row.querySelectorAll('.g-preset').forEach(b=>{ const p = L[+b.dataset.i]; let lab = null; try{ lab = typeof p[0]==='function' ? p[0](t.s) : p[0]; }catch(e){} b.hidden = !lab; if(lab && b.textContent!==lab) b.textContent = lab; }); row.hidden = ![...row.children].some(b=> !b.hidden); }
Object.keys(GT).forEach(id=>{
  const t = GT[id]; t.id = id; gMergeCuts(t); uiRegroup(t);   // v3.80
  if('hpf' in t.defaults) t.defaults.hpfV = 2;
  t.s = Object.assign({}, t.defaults);
  try{ const o = hpf30Clean(JSON.parse(lsdLS.getItem(G_KEY+id)||'null')); gTake(t, o); }catch(e){}
  t.hist = []; t.fut = []; t.last = JSON.stringify(t.s); t.timer = null;
  const pane = document.createElement('div'); pane.id = 'tab-'+id; pane.className = 'tabpane'; pane.hidden = true;
  const secs = t.sections.map((sec,i)=> `<section class="grp" data-gsec="${i}"><h2${sec.h==='Driver' ? ` data-key="${sec.tip ? 'Driver i' : 'Driver'}"` : ''}><span class="dot"></span>${sec.h}${sec.tip ? ` <span class="tip" tabindex="0" data-tip="${escH(sec.tip)}">i</span>` : ''}${sec.h==='Driver' && t.useDriver ? '<span class="h2-drv" role="button" tabindex="0" title="Open the Library" hidden></span>' : ''}</h2>${sec.f.map(f=> gField(id, f)).join('')}${sec.btn ? `<div class="btnrow">${sec.btn.map(([a,l])=> `<button class="btn" data-gact="${a}">${l}</button>`).join('')}</div>` : ''}</section>`).join('');
  const head = t.cutHead || ['Part','Qty','W / A','H / B','Thk']; t.cols = head.map((h,i)=> h ? i : -1).filter(i=> i>=0);
  pane.innerHTML = `<div class="sidepane" id="${id}-sidebar">
      <div class="sidetop"><div class="histrow"><button class="btn" data-gh="undo" title="Undo (Ctrl+Z)">&#8630; Undo</button><button class="btn" data-gh="redo" title="Redo (Ctrl+Y)">&#8631; Redo</button><button class="btn" data-gh="save" title="Download this design as a .json file">&#11015; Save</button><button class="btn" data-gh="load" title="Load a design .json file">&#11014; Load</button>${t.useDriver ? '<button class="btn" data-ovl="library" title="Library: pick, add or edit drivers">Library</button>' : ''}</div><input type="file" data-gh="file" accept=".json,application/json" hidden>
</div>
      <section class="grp g-chk"><h2 data-key="Checks"><span class="dot"></span>Checks<span class="g-chk-n" title="Red: problems · yellow: worth a look · green: fine"></span></h2><div class="g-fixdone" hidden></div><div class="g-notes"></div><div class="btnrow g-reset"><button class="btn" type="button" data-greset="1" title="Put every setting on this tab back to the starting design. Your drivers stay (Undo brings yours back)">Reset to the starting design</button></div></section>
      ${secs}
      <section class="grp"><h2><span class="dot"></span>${t.cutTitle || (t.schematic ? 'Parts list' : 'Cut list')}</h2><div class="cutwrap"><table class="cutlist g-cut"><thead><tr>${t.cols.map(i=>'<th>'+head[i]+'</th>').join('')}</tr></thead><tbody></tbody></table></div>
        <div class="btnrow"><button class="btn" data-gh="copy">Copy</button><button class="btn primary" data-gh="csv">CSV</button>${['sealed','ported','ob','esl','planar','th','fh','bp','print'].includes(id) ? '<button class="btn" data-gh="dxf" title="Every panel 1:1 in mm with its holes, for CAD / CNC">DXF</button>' : ''}<button class="btn" data-ovl="gcut">Expand</button>${['sealed','ported','ob','th','fh','bp','print'].includes(id) ? '<button class="btn" data-ovl="nest" title="Lay the panels out on sheets; weight, cost and printable build sheets">Sheets</button>' : ''}</div></section>
      <section class="grp"><h2><span class="dot"></span>Display</h2>
        ${t.schematic ? '' : `<div class="field"><label class="checkline"><input type="checkbox" data-gsect> Section view <span class="tip" tabindex="0" data-tip="Cuts the model down the middle">i</span></label></div>`}
        ${id==='print' ? '<div class="field" data-gf="explode"><label class="checkline"><input type="checkbox" data-g="explode"> Exploded view <span class="tip" tabindex="0" data-tip="Needs Split into printable parts">i</span></label></div>' : ''}
        ${t.schematic ? '' : `<div class="field"><label class="checkline"><input type="checkbox" data-app="grid"> Show floor grid</label></div>
        <div class="field"><div class="field-row"><label>Grid transparency</label><span class="readout mono" data-appout="gridOpacity">0.50</span></div><div class="slidewrap"><input type="range" data-app="gridOpacity" min="0.05" max="1" step="0.01" value="0.5"></div></div>
        <div class="field"><div class="field-row"><label>Panel transparency</label><span class="readout mono" data-appout="panelOp">0.35</span></div><div class="slidewrap"><input type="range" data-app="panelOp" min="0.05" max="1" step="0.01" value="0.35"></div></div>
        ${id==='room' ? '' : '<div class="field"><label class="checkline"><input type="checkbox" data-app="showNums"> Show panel numbers</label></div>'}
        ${['esl','planar'].includes(id) ? '<div class="field"><label class="checkline"><input type="checkbox" data-app="showField"> Show the field map</label> <span class="tip" tabindex="0" data-tip="Blue weak, red strong">i</span></div>' : ''}
        ${id==='room' ? '<div class="field"><label class="checkline"><input type="checkbox" data-app="showMap"> Show the bass map at ear height</label> <span class="tip" tabindex="0" data-tip="The level of one bass frequency across the room, blue (quiet) to red (loud), ±15 dB around the listening seat. The standing waves show as bands.">i</span></div><div class="field"><div class="field-row"><label>Bass map frequency <span class="hint">Hz</span></label><span class="readout mono" data-appout="mapF">40</span></div><div class="slidewrap"><input type="range" data-app="mapF" min="20" max="200" step="1" value="40"></div></div>' : ''}
`}
        <div class="field"><button class="btn mathsbtn" data-ovl="gmaths" style="width:100%">${t.short} maths</button></div>
        <div class="field"><button class="btn mathsbtn" data-ovl="gguide" style="width:100%">${t.short} guide</button></div>${t.hornresp ? '<div class="field"><button class="btn mathsbtn" data-ovl="hornresp" style="width:100%" title="Values to type into Hornresp for a full simulation">Hornresp Outputs</button></div>' : ''}</section>
    </div>
    <div class="mainpane g-main" id="${id}-main">
      <div class="g-hud"></div>
      <div class="g-vp" id="${id}-viewport">${t.schematic ? '<div class="g-schem"></div>' : ''}</div>
      ${t.schematic ? '' : `<div class="g-viewctl">${['sealed','ported','ob'].includes(t.id) ? '<button class="iconbtn g-edit" data-gv="edit" aria-pressed="false">&#10021;&nbsp; Edit</button>' : ''}<button class="iconbtn" data-gv="front">Front</button><button class="iconbtn" data-gv="side">Side</button>${['sealed','ported'].includes(t.id) ? '<button class="iconbtn g-dims" data-gv="dims" aria-pressed="true" title="Show or hide the sizes on the model" aria-label="Show or hide the sizes">Dims</button>' : ''}<button class="iconbtn" data-gv="reset" title="Reset view" aria-label="Reset view">&#8635;</button></div>`}
      <div class="g-fp"><div class="fp-head"><span class="fp-title"></span><span class="fp-legend"></span></div><svg class="g-svg" viewBox="0 0 640 150" preserveAspectRatio="none"></svg></div>
    </div>`;
  $('app').insertBefore(pane, $('ovl'));
  pane.querySelectorAll('[data-app]').forEach(el=> el.addEventListener('input', ()=>{ APP[el.dataset.app] = el.type==='checkbox' ? el.checked : parseFloat(el.value); appApply(); if(['panelOp','showNums','showStuff','showVol','showField','showMap','mapF','showDrv'].includes(el.dataset.app) && window.appTab===id && t.scene) gDraw(t); }));
  t.pane = pane;
  const nb = document.createElement('button'); nb.className = 'apptab'; nb.dataset.tab = id; nb.setAttribute('role','tab');
  nb.innerHTML = `<span class="tfull">${t.title}</span><span class="tshort">${t.short}</span>`; nb.addEventListener('click', ()=> setAppTab(id)); $('apptabs').appendChild(nb);
  // bindings
  pane.querySelectorAll('[data-g]').forEach(el=> el.addEventListener(el.type==='range' ? 'input' : 'change', ()=>{
    const k = el.dataset.g, f = gFieldDef(t, k);
    t.lastFix = null;
    if(el.tagName==='SELECT'){ const prev = t.s[k]; t.s[k] = el.value; if(t.onSet){ try{ t.onSet(k, t.s, prev); }catch(e){} } gChanged(t); return; }
    let v = el.type==='checkbox' ? el.checked : parseFloat(el.value);
    if(el.type!=='checkbox'){ if(!isFinite(v)) return; if(f){ const typed = v; v = Math.min(f.max, Math.max(f.min, v)); if(v!==typed) gClampNote(el, f, typed, v); if(f.scale) v = v/f.scale; } }
    const prev = t.s[k]; t.s[k] = v; if(t.onSet){ try{ t.onSet(k, t.s, prev); }catch(e){} } gChanged(t);
  }));
  pane.querySelectorAll('input[data-g][type="number"], input[data-g][inputmode]').forEach(el=>{ if(el.type!=='checkbox' && el.type!=='range') el.addEventListener('input', ()=> gLiveQueue(t, el)); });   // v0.393 live
  pane.querySelectorAll('[data-gseg]').forEach(sg=> sg.querySelectorAll('button').forEach(b=> b.addEventListener('click', ()=>{ t.lastFix = null; const k = sg.dataset.gseg, prev = t.s[k]; t.s[k] = typeof t.defaults[k]==='number' ? +b.dataset.v : b.dataset.v; if(t.onSet){ try{ t.onSet(k, t.s, prev); }catch(e){} } gChanged(t); })));   // v3.78 onSet: a tab can follow one setting with others
  pane.querySelectorAll('[data-gact]').forEach(b=> b.addEventListener('click', ()=>{ t.lastFix = null; if(b.dataset.gact==='walls'){ openOvl('walls'); return; } if(b.dataset.gact==='wallsg'){ lsdShake.openGraph(); return; } t.action(b.dataset.gact, t.s); gChanged(t); }));
  pane.querySelector('[data-greset]').addEventListener('click', ()=>{ const before = Object.assign({}, t.s); t.s = drvKeep(id, Object.assign({}, t.defaults), before); const ch = Object.keys(t.s).filter(k=> t.s[k]!==before[k]); t.lastFix = ch.length ? { label:'Reset to the starting design', was:ch.map(k=> [k, before[k]]), now:ch.map(k=> [k, t.s[k]]) } : null; gChanged(t); });
  pane.addEventListener('click', e=>{ const b = e.target.closest('.nstep'); if(!b) return; const inp = b.parentElement.querySelector('input'), f = gFieldDef(t, inp.dataset.g), st = f && f.step || 1; inp.value = +(+inp.value + (+b.dataset.d)*st).toFixed(4); inp.dispatchEvent(new Event('change')); });
  pane.querySelectorAll('[data-gsect]').forEach(el=> el.addEventListener('change', ()=>{ t.section = el.checked; gApplySection(t); }));
  pane.querySelectorAll('[data-gpair]').forEach(el=> el.addEventListener('change', ()=>{ const v = parseFloat(el.value); if(v > 0) gPairSet(t, el.dataset.gpair, v); else gPairSync(t); }));   // v3.59
  pane.querySelectorAll('[data-gv]').forEach(b=> b.addEventListener('click', ()=>{ const v = b.dataset.gv; if(v==='edit'){ edit3dSet(!APP.edit3d); return; } if(v==='dims'){ eyeSet(['showDims'], APP.showDims===false); return; }
    gFrame(t, { front:[0,0.05,1], side:[1,0.05,0.0001], reset:null }[v]); }));
  pane.querySelectorAll('[data-gh]').forEach(b=>{ const a = b.dataset.gh; if(a==='file'){ b.addEventListener('change', ()=> gLoadFile(t, b)); return; } b.addEventListener('click', ()=> gHist(t, a, b)); });
});
document.querySelectorAll('.sidepane section.g-chk').forEach(sec=> sec.parentElement.appendChild(sec));
initCollapsibles(document);
if(GT.print){ prtPlateMigrate(GT.print.s); GT.print.s.explode = false; GT.print.last = JSON.stringify(GT.print.s); }   // v3.47: exploded view is off whenever the app opens
Object.keys(GT).forEach(k=>{ try{ gRefresh(GT[k]); }catch(e){ if(window.lsdLog) lsdLog('start '+k, e); } });
function gFieldDef(t, k){ for(const s of t.sections) for(const f of s.f) if(f.k===k) return f; return null; }
function gSnap(t){ return JSON.stringify(t.s); }
// ---- v0.393 the graph follows typing, and its lines can be switched off in the small panel
var GLIVE = {};
function gLiveQueue(t, el){ clearTimeout(GLIVE[t.id]); GLIVE[t.id] = setTimeout(()=> gLiveApply(t, el), 180); GLIVE[t.id + ':el'] = el; }
function gLiveFlush(t){ const el = GLIVE[t.id + ':el']; clearTimeout(GLIVE[t.id]); GLIVE[t.id + ':el'] = null; if(el) gLiveApply(t, el); }
function gLiveApply(t, el){ GLIVE[t.id + ':el'] = null; const k = el.dataset.g, f = gFieldDef(t, k); let v = parseFloat(el.value); if(!isFinite(v)) return;
  if(f && (v < f.min || v > f.max)) return;   // half-typed or out of range: wait for Enter, which clamps and says so
  if(f && f.scale) v = v/f.scale; if(t.s[k]===v) return; const prev = t.s[k]; t.lastFix = null; t.s[k] = v; if(t.onSet){ try{ t.onSet(k, t.s, prev); }catch(e){} } gChanged(t); }
var GLEG = (()=>{ try{ return JSON.parse(lsdLS.getItem('lsd-leg') || '{}') || {}; }catch(e){ return {}; } })();
function gLegKey(p){ return (p.closest('[id^="tab-"]') || {}).id || 'x'; }
// v0.471 the list as text: the headings of this tab, every column it shows, and the note, which holds the hole sizes and centres
function cutLines(t){ const H = t.headOf ? t.headOf(t.s) : t.cutHead || ['Part','Qty','W / A','H / B','Thk'], I = H.map((h, i)=> h && !/^note$/i.test(h) ? i : -1).filter(i=> i >= 0), num = v=> typeof v==='number' ? String(+v.toFixed(1)) : String(v==null ? '' : v).replace(/<[^>]+>/g, '');
  return [I.map(i=> H[i]).concat('Note')].concat(t.cut(t.d, t.s).map(r=>{ const V = [r.part, r.qty, r.a, r.b, r.thk]; return I.map(i=> num(V[i])).concat(num(r.note)); })); }
function cutText(t, csv){ return cutLines(t).map(r=> r.map(v=> csv ? (/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v) : v.replace(/[\t\n]+/g, ' ')).join(csv ? ',' : '\t')).join('\n'); }
// an open frame: the window inside a border
function frameWin(a, b, m){ return a > 2*m + 5 && b > 2*m + 5 ? [[[m, m], [a - m, m], [a - m, b - m], [m, b - m]]] : []; }
function gLegEls(svg, span){ const lab = span.textContent.trim(), i = span.querySelector('i'), col = i ? getComputedStyle(i).backgroundColor : '';
  if(/^band/i.test(lab)) return [...svg.querySelectorAll('.fq-band')];
  return [...svg.querySelectorAll('path, polyline, line')].filter(x=>{ const c = x.getAttribute('class') || ''; if(/fq-(band|grid|mark|null|bw)/.test(c) || x.closest('.meas')) return false; const cs = getComputedStyle(x); return c==='fq-area' ? cs.fill===col : cs.stroke===col; }); }
function gLegApply(p){ const lg = p.querySelector('.fp-legend'), svg = p.querySelector(':scope > svg'); lsdTicks(svg); if(!lg || !svg) return; const off = GLEG[gLegKey(p)] || [];
  [...lg.querySelectorAll(':scope > span')].forEach(s=>{ const lab = s.textContent.trim(), hid = off.includes(lab); s.classList.add('leg-tog'); s.classList.toggle('off', hid); s.setAttribute('role', 'button'); s.tabIndex = 0; s.title = (hid ? 'Show ' : 'Hide ') + lab; s.setAttribute('aria-pressed', hid ? 'false' : 'true'); });
  svg.querySelectorAll('.leg-hid').forEach(x=>{ x.classList.remove('leg-hid'); }); [...lg.querySelectorAll(':scope > span.off')].forEach(s=> gLegEls(svg, s).forEach(x=> x.classList.add('leg-hid'))); }
function gLegToggle(s){ const p = s.closest('.g-fp, #freqpanel, #meh-freqpanel'); if(!p) return; const key = gLegKey(p), lab = s.textContent.trim(), L = GLEG[key] = GLEG[key] || [], i = L.indexOf(lab); if(i >= 0) L.splice(i, 1); else L.push(lab);
  try{ lsdLS.setItem('lsd-leg', JSON.stringify(GLEG)); }catch(e){} gLegApply(p); }
document.addEventListener('click', e=>{ const s = e.target.closest && e.target.closest('.fp-legend > span.leg-tog'); if(s){ e.stopPropagation(); gLegToggle(s); } }, true);
document.addEventListener('keydown', e=>{ const s = e.target.closest && e.target.closest('.fp-legend > span.leg-tog'); if(s && (e.key==='Enter' || e.key===' ')){ e.preventDefault(); gLegToggle(s); } });

function gChanged(t){ gRefresh(t); clearTimeout(t.timer); t.timer = setTimeout(()=> gCommit(t), 400); }
function gCommit(t){ t.timer = null; const s = gSnap(t); if(s===t.last) return; t.hist.push(t.last); if(t.hist.length>100) t.hist.shift(); t.fut = []; t.last = s; try{ lsdLS.setItem(G_KEY+t.id, s); }catch(e){} gHistUI(t); }
function gHistUI(t){ t.pane.querySelector('[data-gh=undo]').disabled = !t.hist.length; t.pane.querySelector('[data-gh=redo]').disabled = !t.fut.length; }
function gApply(t, o){ optAsIs(); o = hpf30Clean(o && Object.assign({}, o)); t.s = Object.assign({}, t.defaults); gTake(t, o); t.last = gSnap(t); try{ lsdLS.setItem(G_KEY+t.id, t.last); }catch(e){} gRefresh(t); gHistUI(t); }
// ---- v0.450 one undo step for a change that touches the speaker, its crossover and the number of ways together (a driver removed, duplicated or rewired)
var LSD_BN = 0, LSD_BON = false;
// v0.515 a transmission line keeps its history by itself: the same face as the other types
const BUN_TL = { id:'tl', tl:true, get hist(){ return tlHist; }, set hist(v){ tlHist = v; }, get fut(){ return tlFut; }, set fut(v){ tlFut = v; }, get last(){ return tlLast; }, set last(v){ tlLast = v; }, get timer(){ return tlTimer; }, set timer(v){ tlTimer = v; } };
function bunT(id){ return id==='tl' ? BUN_TL : GT[id]; } function bunSnap(t){ return t.tl ? tlSnap() : gSnap(t); } function bunUI(t){ t.tl ? tlHistUI() : gHistUI(t); }
function lsdBundle(fn, wasX, join){ const T = bunT(FLOW.spk), X = GT.xo; if(LSD_BON || !T || !X || T===X || (typeof tRunning!=='undefined' && tRunning && !window.lsdBundleTest)) return fn();
  const flush = t=>{ if(t.tl) tlFlush(); else if(t.timer){ clearTimeout(t.timer); gCommit(t); } }; flush(T); flush(X); flush(GT.room); const rs0 = gSnap(GT.room), rh = GT.room.hist.slice(), B = lsdBunNow(T, X), h = [T.hist.slice(), X.hist.slice()]; LSD_BON = true; let r; try{ r = fn(); } finally{ LSD_BON = false; }
  [T, X].forEach(t=>{ clearTimeout(t.timer); t.timer = null; }); if(bunR()===B.R) delete B.R; else { bunRoom(); GT.room.fut = []; }
  if(!B.R && bunSnap(T)===B.T && bunSnap(X)===B.X && B.ways===FLOW.ways && B.empty===!!FLOW.empty) return r;
  B.id = ++LSD_BN; if(join && h[0].length && h[1].length){ const id = s=> (s.includes('"__b"') && JSON.parse(s).__b || {}).id, a = id(h[0][h[0].length - 1]); if(a && a===join && a===id(h[1][h[1].length - 1])){ [T, X].forEach((t, i)=>{ t.hist = h[i]; t.fut = []; t.last = bunSnap(t); try{ lsdLS.setItem(t.tl ? 'lsd-tl' : G_KEY + t.id, t.last); }catch(e){} bunUI(t); }); return r; } }
  if(B.R){ GT.room.hist = rh.concat([lsdBunTok(B, rs0)]).slice(-100); gHistUI(GT.room); }
  T.hist = h[0].concat([lsdBunTok(B, B.T)]); X.hist = h[1].concat([lsdBunTok(B, B.X)]);
  [T, X].forEach(t=>{ if(t.hist.length > 100) t.hist.shift(); t.fut = []; t.last = bunSnap(t); try{ lsdLS.setItem(t.tl ? 'lsd-tl' : G_KEY + t.id, t.last); }catch(e){} bunUI(t); }); return r; }
const BUN_R = ['place', 'spkY', 'spkX', 'lisY'], bunR = ()=> JSON.stringify(GT.room.s, BUN_R);
function bunRoom(){ const t = GT.room; clearTimeout(t.timer); t.timer = null; t.last = gSnap(t); try{ lsdLS.setItem(G_KEY + t.id, t.last); }catch(e){} gHistUI(t); }
function lsdBunNow(T, X){ return { R:bunR(), spk:T.id, ways:FLOW.ways, empty:!!FLOW.empty, order:Array.isArray(FLOW.order) ? FLOW.order.slice() : null, msg:FLOW.autoMsg || '', T:bunSnap(T), X:bunSnap(X) }; }
function lsdBunTok(B, s){ const o = JSON.parse(s); o.__b = B; return JSON.stringify(o); }
function lsdBunGo(B, a){ const T = bunT(B.spk), X = GT.xo, C = lsdBunNow(T, X), id = B.id, rm = B.R ? GT.room : null, rs = gSnap(GT.room); C.id = id; if(!rm) delete C.R; const drop = L=> L.filter(s=> !(s.includes('"__b"') && (JSON.parse(s).__b || {}).id===id));
  [T, X].forEach(t=>{ clearTimeout(t.timer); t.timer = null; t.hist = drop(t.hist); t.fut = drop(t.fut); }); LSD_BON = true;
  try{ if(rm){ rm.hist = drop(rm.hist); rm.fut = drop(rm.fut); Object.assign(rm.s, JSON.parse(B.R)); lsdStand.msg = ''; gRefresh(rm); (a==='undo' ? rm.fut : rm.hist).push(lsdBunTok(C, rs)); bunRoom(); } if(FLOW.spk!==B.spk) flowType(B.spk); if(FLOW.ways!==B.ways) flowSetWays(B.ways); FLOW.empty = B.empty; if(B.order) FLOW.order = B.order.slice(); FLOW.autoMsg = B.msg; [T, X].forEach(t=>{ clearTimeout(t.timer); t.timer = null; }); T.tl ? tlApply(B.T) : gApply(T, JSON.parse(B.T)); gApply(X, JSON.parse(B.X));   /* the crossover last: it is fitted to the box, and must not be fitted again to the one that goes */ try{ flowSync(); flowBuild(); flowTags(); drvHandles(); drvOrderPaint(); }catch(e){} } finally{ LSD_BON = false; }
  [T, X].forEach((t, i)=>{ clearTimeout(t.timer); t.timer = null; (a==='undo' ? t.fut : t.hist).push(lsdBunTok(C, i ? C.X : C.T)); t.last = bunSnap(t); try{ lsdLS.setItem(t.tl ? 'lsd-tl' : G_KEY + t.id, t.last); }catch(e){} bunUI(t); }); if(B.order) try{ lsdLS.setItem('lsd-order', JSON.stringify(FLOW.order)); }catch(e){} if(rm) lsdStand.paint(); }
function gHist(t, a, b){
  if(a==='undo' || a==='redo'){ if(t.timer){ clearTimeout(t.timer); gCommit(t); } const from = a==='undo' ? t.hist : t.fut, to = a==='undo' ? t.fut : t.hist; if(!from.length) return; { const o = JSON.parse(from[from.length - 1]); if(o.__b) return lsdBunGo(o.__b, a); } to.push(t.last); gApply(t, JSON.parse(from.pop())); }
  else if(a==='save') lsdSave(`${t.id}-design.json`, JSON.stringify({ app:'Loudspeaker Designer', tab:t.title, version:APP_VERSION, design:t.s }, null, 2), b);
  else if(a==='load') t.pane.querySelector('[data-gh=file]').click();
  else if(a==='dxf') lsdDxfSave(b);
  else if(a==='copy' || a==='csv'){ const txt = cutText(t, a==='csv');
    if(a==='copy') lsdCopy(txt, b); else lsdSave(`${t.id}-cutlist.csv`, txt, b); }
}
function gLoadFile(t, inp){ const f = inp.files[0]; if(!f) return; const rd = new FileReader(); rd.onload = ()=>{ try{ const j = JSON.parse(rd.result); const d = j && j.design ? j.design : j; t.hist.push(t.last); t.fut = []; gApply(t, d); if(t.id==='ported') lsdSlotOpen(); }catch(e){} inp.value = ''; }; rd.readAsText(f); }
function gSync(t){
  const s = t.s, p = t.pane;
  if(t.id==='room'){ const m = raMax(s); Object.keys(m).forEach(k=>{ const f = gFieldDef(t, k), hi = Math.min(f.max, m[k]); p.querySelectorAll(`input[data-g="${k}"]`).forEach(el=>{ el.max = hi; if(k==='lisX') el.min = -hi; }); }); }
  p.querySelectorAll('[data-g]').forEach(el=>{ const k = el.dataset.g, f = el.type==='number' || el.type==='range' ? gFieldDef(t, k) : null; if(el.type==='checkbox') el.checked = !!s[k]; else if(document.activeElement!==el) el.value = f && f.scale ? +(s[k]*f.scale).toFixed(4) : s[k]; });
  p.querySelectorAll('[data-gout]').forEach(el=>{ const v = s[el.dataset.gout]; el.textContent = Math.abs(v) < 10 && v % 1 ? (+v).toFixed(2) : v; });
  p.querySelectorAll('[data-gseg]').forEach(sg=> sg.querySelectorAll('button').forEach(b=> b.classList.toggle('active', String(s[sg.dataset.gseg])===b.dataset.v)));
  t.sections.forEach(sec=> sec.f.forEach(f=>{ if(f.show){ const el = p.querySelector(`[data-gf="${f.k}"]`); if(el) el.style.display = f.show(s) ? '' : 'none'; } }));
  if(t.id==='xo'){ const el = p.querySelector('[data-gf="f5"]'), lk = flowLinked(); if(el){ el.classList.toggle('f-set', lk); el.querySelectorAll('input').forEach(i=>{ i.disabled = lk; }); el.title = lk ? 'Set by the baffle step of the front' : ''; } }   // v0.426
  t.sections.forEach((sec, i)=>{ if(sec.show){ const el = p.querySelector(`[data-gsec="${i}"]` + (t.id==='xo' ? '' : ':not([data-borrow])')); if(el) el.style.display = sec.show(s) ? '' : 'none'; } });
}
// Checks for tabs outside the GT framework (TL, MEH): ctx = { obj(), apply(), name(k), val(k, v), lastFix }
function chkPaint(sec, notes, ctx){ if(!sec) return 0; const nb = sec.querySelector('.g-notes');
  nb.innerHTML = notes.map(([k, m, ...fx], i)=> `<div class="g-note ${k}">${escH(m)}${fx.filter(Boolean).length ? `<div class="g-fixes">${fx.map((a, j)=> a ? `<button class="btn g-fix" data-fix="${i}:${j}">${escH(a[0])}</button>` : '').join('')}</div>` : ''}</div>`).join('');
  gChecks(sec.parentElement, notes);
  nb.querySelectorAll('.g-fix').forEach(b=> b.addEventListener('click', ()=>{ const [i, j] = b.dataset.fix.split(':').map(Number), a = notes[i] && notes[i][2 + j]; if(!a) return;
    if(a[2] && a[2].nav){ ctx.lastFix = null; a[1](); return; }
    const o = ctx.obj(), before = Object.assign({}, o); a[1](o); const ch = Object.keys(o).filter(k=> o[k]!==before[k]);
    ctx.lastFix = ch.length ? { label:a[0], was:ch.map(k=> [k, before[k]]), now:ch.map(k=> [k, o[k]]) } : null; ctx.apply(); }));
  const fd = sec.querySelector('.g-fixdone'), lf = ctx.lastFix; fd.hidden = !lf;
  fd.innerHTML = lf ? `<b>✓ ${escH(lf.label)}</b>: ${lf.now.map(([k, v], i)=> `${escH(ctx.name(k))} ${escH(ctx.val(k, v))} (was ${escH(ctx.val(k, lf.was[i][1]))})`).join('; ')} <button class="btn g-undo" type="button">Undo</button>` : '';
  const u = fd.querySelector('.g-undo'); if(u) u.addEventListener('click', ()=>{ const o = ctx.obj(); lf.was.forEach(([k, v])=>{ o[k] = v; }); ctx.lastFix = null; ctx.apply(); });
  ctx.notes = notes; try{ if(typeof flowAfter==='function') setTimeout(()=> flowAfter(ctx===TLCHK ? 'tl' : 'meh'), 0); }catch(e){}
  return notes.filter(x=> x[0]==='bad').length; }
// ---- Transmission Line checks
var TLCHK = { lastFix:null, obj:()=> state, apply(){ tlSyncUI(); refresh(); },
  name:k=> ({ mntPosMode:'Driver positions', lockW:'Width lock', lockedWext:'Outside width', lockH:'Height lock', tilt:'Lean back', folds:'Folds', stuffingDensity:'Fill density', taper:'Taper', mltlRatio:'Mouth ÷ line area', tunemode:'Tuning' })[k] || k,
  val:(k, v)=> k==='stuffingDensity' ? v + '%' : k==='tunemode' ? (v==='fs' ? "driver's Fs" : 'custom') : String(v) };
function tlChecks(d){ const s = state, n = [], fs = s.fs, f = d.tuneF;
  if(d.heightClamped){ const off = d.f1 < 0.85*f; n.push([off ? 'bad' : 'warn', `The lanes are stretched to fit the drivers, so the line is ${Math.round(d.builtLength)} mm and tunes to about ${d.f1.toFixed(0)} Hz instead of ${f.toFixed(0)} Hz.`, !dimLocks.h && d.folds > 1 ? [`Use fewer folds (${d.folds - 1})`, o=>{ o.folds = d.folds - 1; }] : null, dimLocks.h ? ['Unlock height', ()=> $('lock-h').click(), { nav:true }] : null]); }
  else n.push(['', `Line ${Math.round(d.builtLength)} mm, tuned to ${f.toFixed(0)} Hz (first mode ${d.f1.toFixed(1)} Hz).`]);
  if(d.widthClamped) n.push(['warn', `Width is held at the driver's size: the enclosure can't be narrower than the driver plus its panels and margin (${Math.round(d.wext)} mm outside).`, dimLocks.w ? ['Unlock width', ()=> $('lock-w').click(), { nav:true }] : null]);
  if(f < 0.7*fs || f > 1.3*fs) n.push(['warn', `Tuned to ${f.toFixed(0)} Hz, ${f < fs ? 'well below' : 'well above'} the driver's Fs of ${fs} Hz: ${f < fs ? 'a long line with little output at the tuning' : 'the line gives up bass the driver could make'}. Lines are usually tuned at or a little below Fs.`, ['Tune to the driver\'s Fs', o=>{ o.tunemode = 'fs'; }]]);
  else n.push(['', `Tuning ${f.toFixed(0)} Hz suits the driver's Fs of ${fs} Hz.`]);
  if(s.qts > 0.6) n.push(['warn', `Qts ${s.qts.toFixed(2)} is high for a transmission line: expect a bass hump. Lines are usually built for Qts 0.3–0.5.`, ['Pick a lower-Qts driver from the Library', ()=> openOvl('library'), { nav:true }]]);
  else n.push(['', `Qts ${s.qts.toFixed(2)} suits a transmission line (0.3–0.5 is typical).`]);
  if(!(s.stuffingDensity > 0)) n.push(['warn', 'No stuffing: an empty line rings at 3×, 5×… the tuning, giving peaks and dips above the bass. Light fill near the closed end tames them.', ['Stuff the line at 40%', o=>{ o.stuffingDensity = 40; }]]);
  else n.push(['', `Stuffing ${s.stuffingDensity}%${s.stuffMouth < 100 ? `, falling to ${s.stuffMouth}% of it at the mouth` : ''}: damps the line's upper modes.`]);
  try{ tlFitNotes(n); }catch(e){}   // v3.77 the driver's data and what it suits
  const L = window.tlLibDriver; if(L && L.Xmax > 0 && d.mouth && d.mouth.area > 0){
    const v = 2*Math.PI*f*(d.Sd*1e-6)*(L.Xmax*1e-3)/(d.mouth.area*1e-6), kk = v > 25 ? 'bad' : v > 17 ? 'warn' : '';
    const fx = kk ? (s.mouthType==='mltl' ? (s.mltlRatio < 1 ? [`Bigger mouth (ratio ${Math.min(1, +(s.mltlRatio + 0.15).toFixed(2))})`, o=>{ o.mltlRatio = Math.min(1, +(o.mltlRatio + 0.15).toFixed(2)); }] : null) : (s.taper < 1.2 ? [`Widen the line end (taper ${Math.min(1.2, +(s.taper + 0.15).toFixed(2))})`, o=>{ o.taper = Math.min(1.2, +(o.taper + 0.15).toFixed(2)); }] : null)) : null;
    n.push([kk, `Mouth air speed up to about ${v.toFixed(1)} m/s if the cone reaches its Xmax (${L.Xmax} mm) near the tuning${kk ? ': above 17 m/s chuffs and rushes' : ''}.`, fx]); }
  else n.push(['', 'Mouth air speed and excursion are checked when the driver comes from the Library with its Xmax.', ['Pick a driver from the Library', ()=> openOvl('library'), { nav:true }]]);
  try{ tlFaceChecks(d, n); }catch(e){}   // v3.68
  return n; }
function tlChecksPaint(d){ try{ tlLenPaint(d); }catch(e){} try{ drvXSync(); secXSync(); }catch(e){} try{ const dn = $('tl-drvname'); if(dn){ const L = window.tlLibDriver, nm = tlName(); dn.textContent = drvShort(nm); dn.title = nm + ': open the Library'; } }catch(e){} try{ window.tlBad = chkPaint($('tl-checks'), tlChecks(d), TLCHK); if(typeof tabBadges==='function') tabBadges(); }catch(e){} }
