// ---- build the menu pieces once ----
// v3.48: the room's settings sit under one Room heading as sub-headings (Size, Surfaces & decay, Treatment, Placement, Seats & subwoofers, Early reflections)
const ROOM_SUBS = ['Air', 'Surfaces & decay', 'Treatment', 'Placement', 'Seats & subwoofers', 'Early reflections'];
function flowRoomNest(){ const sp = flowPane('room'); if(!sp) return; const secs = [...sp.querySelectorAll(':scope > section.grp')], main = secs.find(x=> flowTitle(x)==='Room'); if(!main || main.classList.contains('roomgrp')) return;
  main.classList.add('roomgrp');
  const size = document.createElement('section'), key = 'lsd-col2-' + sp.id + '-Size'; size.className = 'grp sub'; size.dataset.sub = 'size';
  size.innerHTML = '<h2 data-col="1" role="button" tabindex="0"><span class="chev">\u25BE</span>Size</h2>'; [...main.children].filter(x=> x.tagName!=='H2').forEach(x=> size.appendChild(x)); main.appendChild(size);
  let shut = false; try{ shut = lsdLS.getItem(key)==='1'; }catch(e){} size.classList.toggle('collapsed', shut);
  const tog = ()=>{ size.classList.toggle('collapsed'); try{ lsdLS.setItem(key, size.classList.contains('collapsed') ? '1' : '0'); }catch(e){} };
  size.firstChild.addEventListener('click', e=>{ if(!e.target.closest('.seg, .tip, .pop, button, select, input')) tog(); }); size.firstChild.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); tog(); } });
  ROOM_SUBS.forEach(t=>{ const x = secs.find(y=> flowTitle(y)===t); if(!x) return; x.classList.add('sub'); const h = x.querySelector(':scope > h2'); if(h){ h.setAttribute('role', 'button'); h.tabIndex = 0; if(!h.dataset.kb){ h.dataset.kb = '1'; h.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); h.click(); } }); } } main.appendChild(x); }); }
function flowInit(){
  flowRoomNest();
  try{ const c = JSON.parse(lsdLS.getItem('lsd-flow-col') || 'null'); if(c && typeof c==='object'){ /* v0.421 the Type settings always open with the app: a saved fold is not restored */ if(typeof c.mat==='boolean') FLOW.col.mat = c.mat; } }catch(e){}
  window.LSD_OPENED = { fpMin:!!APP.fpMin, typeClosed:!!FLOW.col.type };   // v0.421 what the app opened with, for the test
  try{ const w = parseFloat(lsdLS.getItem('lsd-ways')); if([1, 2, 2.5, 3, 3.5, 4].includes(w)) FLOW.ways = w; }catch(e){}
  lsdReadBack('order', ()=>{ try{ const o = JSON.parse(lsdLS.getItem('lsd-order') || 'null'); if(Array.isArray(o)) FLOW.order = o.filter(x=> 'tumw'.includes(x)); }catch(e){} });   // v3.83
  try{ const a = lsdLS.getItem('lsd-spk'); FLOW.spk = FLOW_SPK.includes(a) ? a : FLOW_SPK.includes(lsdStart) ? lsdStart : tabGroupLast('cab'); }catch(e){}
  try{ const o = JSON.parse(lsdLS.getItem('lsd-opt') || 'null'); if(o && typeof o==='object') OPT = o; }catch(e){}
  const flowSec = (key, title, html)=>{ const s = document.createElement('section'); s.className = 'grp' + (FLOW.col[key] ? ' collapsed' : ''); s.dataset.flow = key;
    s.innerHTML = `<h2 data-col="1"><span class="chev">▾</span>${title}</h2>${html}`;
    s.firstChild.addEventListener('click', e=>{ if(e.target.closest('.seg, .tip, button, select, input')) return; flowColSet(key, !s.classList.contains('collapsed')); }); return s; };
  ['tl','meh'].concat(Object.keys(GT)).forEach(id=>{ const sp = flowPane(id); if(!sp) return;
    [...sp.querySelectorAll(':scope > section.grp')].forEach((x, i)=>{ x.dataset.fo = i; });
    const ty = flowSec('type', 'Speaker type', `<div class="field"><div class="field-row"><label>Speaker type</label></div><div class="typesel" role="tablist" aria-label="Speaker type">${FLOW_TYPES.map(([k, l], i)=> `<button type="button" role="tab" data-sel="${k}"${i===FLOW_TYPES.length - 1 && FLOW_TYPES.length % 2 ? ' class="wide"' : ''}${FLOW_OFF.includes(k) ? ' disabled title="Not ready yet"' : ''}>${l}${FLOW_OFF.includes(k) ? ' (not ready yet)' : ''}</button>`).join('')}</div></div>
      <div class="field"><div class="field-row"><label>Build from</label></div>${MAT_SW}</div>
      <div class="field"><div class="field-row"><label>Bands <span class="tip" tabindex="0" data-tip="2.5-way: the second woofer adds bass only">i</span></label></div>
      <div class="seg waysel" role="tablist" aria-label="Bands">${FLOW_WAYS.map(([v, l])=> `<button type="button" role="tab" data-w="${v}">${l}</button>`).join('')}</div><div class="flow-say"></div><div class="drv-order" hidden></div></div>`);
    ty.querySelectorAll('[data-mat]').forEach(b=> b.addEventListener('click', ()=> encMaterial(b.dataset.mat)));
    { const ds = [...sp.querySelectorAll(':scope > section.grp')].find(x=> flowTitle(x)==='Display'); if(ds && id!=='meh'){ const f = document.createElement('div'); f.className = 'field drv-show'; f.innerHTML = '<label class="checkline drv-eye" data-keys="showDrv"><input type="checkbox" checked> Show drivers</label>'; ds.querySelector(':scope > h2').after(f); const pa = id==='tl' && $('chk-flowpath'); if(pa) f.after(pa.closest('.field')); } }   // v0.450 in Settings, Display
    ty.querySelectorAll('.typesel button').forEach(b=> b.addEventListener('click', ()=>{ flowType(b.dataset.sel); lsdStand.arrive(); }));
    ty.querySelectorAll('.waysel button').forEach(b=> b.addEventListener('click', ()=>{ if(!b.disabled){ const w0 = FLOW.ways; lsdBundle(()=>{ flowSetWays(+b.dataset.w); drvAutoMatch(w0); prtWaysSize(); }); } }));   // v0.472 one undo step   // v0.388 the print is resized for its drivers   // v3.87 matched drivers for a new 3 or 4-way
    const top = sp.querySelector(':scope > .sidetop'); if(top) top.after(ty); else sp.prepend(ty);
    if(['sealed','ported','tl','print'].includes(id)){ const m = flowSec('mat', 'Material', ``);
      ty.after(m); }
    const ob = document.createElement('div'); ob.className = 'optbox'; ob.innerHTML = '<button class="optbtn" type="button" title="Apply every fix the checks offer">Optimise</button><div class="opt-cap" aria-live="polite"></div>';
    ob.querySelector('.optbtn').addEventListener('click', ev=> window.lsdCover ? lsdCover.opt(ev) : optRun(ev)); ob.addEventListener('click', e=>{ if(e.target.closest('.opt-undo')) optUndo(); }); ob.addEventListener('toggle', e=>{ if(e.target.matches && e.target.matches('.opt-more')) OPT_OPEN = e.target.open; }, true); sp.appendChild(ob); });
  // a multi-entry horn's own 2 WAY / 3 WAY switch is now the Ways choice under Speaker type
  try{ const f = $('tab-meh').querySelector('[data-k="ways"]').closest('.field'); if(f) f.style.display = 'none'; }catch(e){}
  if(GT.xo && FLOW.ways > 1){ const x = GT.xo.s, w = xoFlowW(x); if(w!==FLOW.ways){ x.ways = FLOW.ways===4 ? 4 : FLOW.ways >= 3 ? 3 : 2; x.half = FLOW.ways===2.5 || FLOW.ways===3.5; if(x.ways===4) xoOrder4(x); } }
  FLOW.ready = true; lsdReadBack('sizes', drvOpenAll); lsdReadBack('slot', lsdSlotOpen);
  try{ flowBorrowInit(); }catch(e){ if(window.lsdLog) lsdLog('lend', e); }   // v3.83
  try{ uiMatMove(); uiSyncAll(); }catch(e){ if(window.lsdLog) lsdLog('panel', e); }   // v3.80
  lsdLS.on(k=> k==='lsd-ways', (k, v)=>{ const w = parseFloat(v); if([1, 2, 2.5, 3, 3.5, 4].includes(w) && w!==FLOW.ways){ FLOW.ways = w; flowSync(); flowBuild(); optPaint(); } });
  lsdLS.on(k=> k==='lsd-spk', (k, v)=>{ if(FLOW_SPK.includes(v) && v!==FLOW.spk && FLOW_SPK.includes(window.appTab)) setAppTab(v); });
}
// v3.47: the header no longer shows design tabs. The tab buttons stay in the page (hidden) so every design is still reachable by id; the left menu does the navigating.
(function(){ const nav = $('apptabs'), hold = document.createElement('div'); hold.id = 'tab-members'; hold.hidden = true; document.querySelector('header').appendChild(hold);
  Object.keys(TAB_GROUPS).forEach(g=>{ const G = TAB_GROUPS[g], first = nav.querySelector(`.apptab[data-tab="${G.members[0]}"]`), b = document.createElement('button');
    b.className = 'apptab'; b.dataset.tab = g; b.setAttribute('role', 'tab'); b.innerHTML = `<span class="tfull">${G.label}</span><span class="tshort">${G.label}</span>`;
    nav.insertBefore(b, first || null); b.addEventListener('click', ()=> setAppTab(g));
    G.members.forEach(m=>{ const mb = nav.querySelector(`.apptab[data-tab="${m}"]`); if(mb) hold.appendChild(mb); }); });
})();
flowInit();
function boxSizeName(){ ['sealed','ported','print'].forEach(id=>{ const sp = flowPane(id); if(!sp) return; sp.querySelectorAll(':scope > section.grp > h2').forEach(h=>{ if(h.dataset.t || flowTitle(h.parentElement)!=='Box') return;
  const n = [...h.childNodes].find(q=> q.nodeType===3 && q.textContent.trim()==='Box'); if(!n) return; n.textContent = 'Box size '; h.dataset.t = 'Box'; h.dataset.key = 'Box'; }); }); }
boxSizeName();
// ---------------- the graph's switches, also in Settings (Dean, 25 Dec). One setting each: these press the same switches the graph has ----------------
var GSET = (function(){
  const sec = document.createElement('section'); sec.className = 'grp collapsed'; sec.id = 'graph-sec';
  sec.innerHTML = '<h2 data-col="1" role="button" tabindex="0"><span class="chev">▾</span>Graph</h2><div class="field gs-body"></div>';
  const h = sec.firstChild, body = sec.lastChild, flip = ()=>{ sec.classList.toggle('collapsed'); paint(); };
  h.onclick = e=>{ if(!e.target.closest('.mv-h')) flip(); }; h.onkeydown = e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); flip(); } };
  const panel = ()=> [...document.querySelectorAll('.tabpane:not([hidden]) .g-fp, .tabpane:not([hidden]) #freqpanel, .tabpane:not([hidden]) #meh-freqpanel')][0] || null;
  const check = (attr, on, label)=> `<div class="gs-row"><label class="checkline"><input type="checkbox" ${attr} ${on ? 'checked' : ''}> ${escH(label)}</label></div>`;
  const DIV = [['db', 'dB per line', [[0, 'Auto'], [1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10']]], ['freq', 'Frequency lines', [[0, 'Normal'], [1, 'Fine']]], ['other', 'Delay, phase, Ω, mm', [[0, 'Auto'], [1, 'Fine']]]];
  function paint(){ if(sec.classList.contains('collapsed') || !sec.isConnected) return; const C = window.lsdCurves, p = panel(), G = window.lsdGrid ? lsdGrid.get() : null;
    let o = check('data-gs="show"', !APP.fpMin, 'Show the graph') + (window.lsdSwap && !WS.up.matches ? check('data-gs="keep"', lsdSwap.keep, 'Keep graph on the right').replace('</label>', ' <span class="tip" tabindex="0" data-tip="Off: it goes below while a panel is open, if the model has too little room.">i</span></label>') : '');
    if(!document.body.classList.contains('ph') && window.lsdMenu) o += check('data-gs="row"', lsdMenu.row, 'Expanded graph buttons');
    if(window.lsdPin) o += check('data-gs="pin"', lsdPin.on, 'Keep response graph at top');
    if(C && C.list.length) o += '<div class="gsubhd"><h3>Curves</h3></div>' + C.list.map(c=> check(`data-gs-c="${c[0]}"`, !!C.on[c[0]], c[1])).join('');
    const L = p ? [...p.querySelectorAll('.fp-legend > span.leg-tog')] : [];
    if(L.length) o += '<div class="gsubhd"><h3>Lines</h3></div>' + L.map((s, i)=> check(`data-gs-l="${i}"`, !s.classList.contains('off'), s.textContent.trim())).join('');
    if(G) o += '<div class="gsubhd"><h3>Graph divisions</h3></div>' + DIV.map(([k, name, v])=> `<div class="field-row"><label>${name}</label><select data-gs-d="${k}" aria-label="${name}">${v.map(q=> `<option value="${q[0]}" ${G[k]===q[0] ? 'selected' : ''}>${q[1]}</option>`).join('')}</select></div>`).join('');
    if(body._h!==o){ body._h = o; body.innerHTML = o; } }
  sec.addEventListener('change', e=>{ const d = e.target.dataset;
    if(d.gs==='show') fpSet(!e.target.checked); else if(d.gs==='row') lsdMenu.setRow(e.target.checked); else if(d.gs==='pin') lsdPin.set(e.target.checked); else if(d.gs==='keep') lsdSwap.setKeep(e.target.checked);
    else if(d.gsC) lsdCurves.toggle(d.gsC);
    else if(d.gsL!==undefined){ const p = panel(), s = p && p.querySelectorAll('.fp-legend > span.leg-tog')[+d.gsL]; if(s) gLegToggle(s); }
    else if(d.gsD) lsdGrid.set(d.gsD, +e.target.value);
    body._h = ''; paint(); });
  // the graph's own icons change the same settings, so the ticks follow them
  document.addEventListener('click', e=>{ if(!sec.contains(e.target)) setTimeout(()=>{ body._h = ''; paint(); }, 0); }, true);   // v0.504 true: the graph's buttons stop the click before it gets here
  function place(){ const p = typeof flowPane==='function' && flowPane(window.appTab); if(!p) return; if(WS.step!=='display') sec.classList.add('collapsed');
    if(sec.parentElement!==p){ const end = p.querySelector(':scope > .g-chk') || p.querySelector(':scope > .optbox'); if(end) end.before(sec); else p.appendChild(sec); } paint(); }
  const css = document.createElement('style'); css.textContent = '#graph-sec .gs-body{display:block}#graph-sec .gs-row{margin:0 0 8px}#graph-sec .gs-body .gsubhd{margin:10px 0 8px}#graph-sec .gs-body .field-row{margin:0 0 6px}'; document.head.appendChild(css);
  return { place, paint, sec };
})();
// ---------------- moving the menu headings: a padlock at the top of each menu shows six-dot handles (Dean, 25 Dec) ----------------
var MV = (function(){
  const KEY = 'lsd-secorder', PAD = open=> `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="${open ? 'M8 11V7a4 4 0 0 1 7.7-1.5' : 'M8 11V7a4 4 0 0 1 8 0v4'}"/></svg>`;
  const DOTS = '<svg viewBox="0 0 10 16" aria-hidden="true"><circle cx="2" cy="2" r="1.6"/><circle cx="8" cy="2" r="1.6"/><circle cx="2" cy="8" r="1.6"/><circle cx="8" cy="8" r="1.6"/><circle cx="2" cy="14" r="1.6"/><circle cx="8" cy="14" r="1.6"/></svg>';
  // v0.535 one order for every speaker type. Dean's own order, 30 Dec 2026, is the default of every release
  const DEF = { type:['Shape','Speaker location'], main:['Shape','Box','Driver positions','Driver chambers','Bracing','Port','Lining','Stuffing','Printing','Wall vibration','Limits & graph','Material','Cut-outs'] }, MAKE = ['Material','Printing','Cut-outs'], PIN = ['Shape','Speaker location'];
  // the names in `now` take the order they have there; the names of other types keep their places, a name never seen goes after the one above it
  function blend(all, now){ const has = new Set(now), fill = now.filter(x=> all.includes(x)), out = all.map(x=> has.has(x) ? fill.shift() : x); now.forEach((x, i)=>{ if(out.includes(x)) return; const at = i ? out.indexOf(now[i - 1]) + 1 : 0; out.splice(at, 0, x); }); return out; }
  const read = ()=>{ let o = null; try{ o = JSON.parse(lsdLS.getItem(KEY)); }catch(e){} const r = { open:!!(o && o.open===true), order:{} }; if(o && o.order && typeof o.order==='object') Object.keys(o.order).forEach(k=>{ if(!Array.isArray(o.order[k])) return; const st = k.split('|').pop(); r.order[st] = blend(r.order[st] || DEF[st] || [], o.order[k].filter(x=> typeof x==='string')); }); return r; };   // v0.535 orders saved for each type become one
  let S = read(), drag = null;
  const save = ()=>{ try{ lsdLS.setItem(KEY, JSON.stringify(S)); }catch(e){} };
  const name = x=> flowSecT(x);
  const movable = sp=> [...sp.querySelectorAll(':scope > section.grp')].filter(x=> !x.matches('.ws-off, .flow-link, .has-drh, .flow-add, .pt-row, .g-chk, [data-flow="type"]') && !x.hidden && x.style.display!=='none' && x.querySelector(':scope > h2') && name(x));
  const slot = ()=> window.appTab==='xo' ? 'xo' : window.appTab==='room' ? 'room' : WS.step, saved = ()=> S.order[slot()] || DEF[slot()];
  // the saved order applied to the headings showing; one that was never saved keeps its own place
  const sorted = (list, saved)=>{ if(!saved) return list.slice(); const known = list.filter(x=> saved.includes(name(x))).sort((a, b)=> saved.indexOf(name(a)) - saved.indexOf(name(b))); let i = 0; return list.map(x=> saved.includes(name(x)) ? known[i++] : x); };
  // CSS order only: the menu's own code keeps finding every section where it put it
  function place(sp, list, now){ let kids = [...sp.children]; if(now && slot()==='type'){ const pin = now.filter(x=> PIN.includes(name(x))), at = kids.find(k=> k.dataset.flow==='type' && !k.classList.contains('flow-add')); list = list.filter(x=> !pin.includes(x)); now = now.filter(x=> !pin.includes(x)); kids = kids.filter(k=> !pin.includes(k)); kids.splice(kids.indexOf(at) + 1, 0, ...pin); } if(!now){ kids.forEach(k=> k.style.order = ''); return; } const at = list.map(x=> kids.indexOf(x)).sort((a, b)=> a - b); kids.forEach((k, i)=> k.style.order = i + 1); now.forEach((x, i)=> x.style.order = at[i] + 1); }
  function handle(x){ const h = x.querySelector(':scope > h2'); if(h.querySelector(':scope > .mv-h')) return; const b = document.createElement('span'); b.className = 'mv-h'; b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Move ' + name(x) + ': drag, or use the up and down arrow keys'); b.innerHTML = DOTS;
    b.addEventListener('click', e=>{ e.stopPropagation(); e.preventDefault(); });
    b.addEventListener('keydown', e=>{ e.stopPropagation(); if(e.key!=='ArrowUp' && e.key!=='ArrowDown') return; e.preventDefault(); move(x, e.key==='ArrowUp' ? -1 : 1); b.focus(); });
    b.addEventListener('pointerdown', e=> start(e, x)); h.prepend(b); }
  function current(sp){ const list = movable(sp); const now = sorted(list, saved()), mk = x=> slot()==='main' && MAKE.includes(name(x)); return { list, now:now.filter(x=> !mk(x)).concat(now.filter(mk)) }; }
  function set(sp, list, now){ S.order[slot()] = blend(saved() || [], now.map(name)); now = current(sp).now; place(sp, list, now); }
  function move(x, d){ const sp = x.parentElement, { list, now } = current(sp), i = now.indexOf(x), j = i + d; if(i < 0 || j < 0 || j >= now.length) return; now.splice(i, 1); now.splice(j, 0, x); set(sp, list, now); save(); }
  function start(e, x){ if(!S.open || drag || (e.pointerType==='mouse' && e.button!==0)) return; e.preventDefault(); e.stopPropagation(); const sp = x.parentElement, gap = document.createElement('div'); gap.className = 'mv-gap'; document.body.appendChild(gap);
    drag = { sp, x, gap, dy:e.clientY - x.getBoundingClientRect().top }; x.classList.add('mv-lift'); follow(e.clientY);
    const mv = ev=> follow(ev.clientY), end = ()=>{ removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); x.classList.remove('mv-lift'); x.style.transform = ''; gap.remove(); drag = null; save(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end); }
  function follow(y){ const { sp, x, gap, dy } = drag, P = sp.getBoundingClientRect(); if(y < P.top + 40) sp.scrollTop -= 12; else if(y > P.bottom - 40) sp.scrollTop += 12;
    x.style.transform = ''; const { list, now } = current(sp), rest = now.filter(q=> q!==x), j = rest.filter(q=>{ const r = q.getBoundingClientRect(); return r.top + r.height/2 < y; }).length; rest.splice(j, 0, x); set(sp, list, rest);
    const r = x.getBoundingClientRect(); Object.assign(gap.style, { left:r.left + 'px', top:r.top + 'px', width:r.width + 'px', height:r.height + 'px' }); x.style.transform = `translate(-8px, ${y - dy - r.top}px)`; }
  function paint(){ const sp = typeof flowPane==='function' && flowPane(window.appTab); if(!sp || drag) return; const head = sp.querySelector(':scope > .ws-head'), { list, now } = current(sp);
    document.body.classList.toggle('mv-open', S.open); list.forEach(handle); place(sp, list, saved() && list.length ? now : null);
    if(!head) return; let b = head.querySelector(':scope > .mv-lock'); if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'mv-lock'; head.appendChild(b); b.addEventListener('click', ()=>{ S.open = !S.open; save(); paint(); }); }
    b.hidden = list.length < 2; if(b._o!==S.open){ b._o = S.open; b.innerHTML = PAD(S.open); const t = S.open ? 'Lock the menu order' : 'Unlock to move the menu headings'; b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', S.open); } }
  lsdLS.on(k=> k===KEY, ()=>{ S = read(); paint(); });
  const css = document.createElement('style'); css.textContent = '.mv-h{display:none;flex:none;align-items:center;justify-content:center;width:20px;height:34px;margin-left:-8px;color:var(--text-dim);cursor:grab;touch-action:none}.mv-h svg{width:10px;height:16px;fill:currentColor}body.mv-open .mv-h{display:inline-flex}.mv-lock{flex:none;width:32px;height:32px;margin-left:auto;display:flex;align-items:center;justify-content:center;border:1px solid var(--border);border-radius:8px;background:none;color:var(--text-dim);cursor:pointer}.mv-lock[hidden]{display:none}.mv-lock svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mv-lock[aria-pressed="true"]{color:var(--accent);border-color:var(--accent);background:var(--accent-soft)}section.grp.mv-lift{position:relative;z-index:30;box-shadow:0 12px 28px rgba(0,0,0,.55);outline:1.5px solid var(--accent);opacity:.96}.mv-lift .mv-h{color:var(--accent);cursor:grabbing}.mv-gap{position:fixed;border:1.5px dashed var(--accent);border-radius:12px;background:var(--accent-soft);pointer-events:none;z-index:1}'; document.head.appendChild(css);
  return { DEF, MAKE, blend, paint, get open(){ return S.open; }, get state(){ return S; }, set state(v){ S = v; }, save, movable, move };
})();
(function(){ const P = GT.print, sp = flowPane('print'); if(!sp) return; const sec = [...sp.querySelectorAll(':scope > section.grp')].find(x=> flowTitle(x)==='Shape'); if(!sec) return;
  const f = document.createElement('div'); f.className = 'field prt-splits'; window.PRT_SPLITS = f; f.innerHTML = '<label class="checkline dim-eye-like"><input type="checkbox"> See print splits</label>'; f.title = 'Shows where a print is cut into parts. Turn on Split into printable parts, under Printing, first';
  const inp = f.querySelector('input'), sync = ()=>{ inp.checked = APP.showParts!==false; };
  inp.addEventListener('change', ()=>{ eyeSet(['showParts'], inp.checked); sync(); });
  const d0 = P.draw; P.draw = function(){ const r = d0.apply(this, arguments); sync(); return r; }; sync(); })();
// ---- v3.69 Workspace layout (wider than 900 px): a strip of steps on the left, the 3D model and graph in the middle, one settings panel on the
// right that shows only the step you are on. The menu's sections stay where they were (so every tool that walks the menu still finds them):
// a section from another step is hidden only while it is folded, so opening any section always shows it, and the strip follows.
var WS_STEPS = [['type','Type'], ['main','Enclosure'], ['xo','Crossover'], ['room','Room'], ['cut','Lists'], ['checks','Optimise'], ['display','Settings']];   // v0.425 Display is one section of Settings   // v3.75 the Checks step is Optimise
var WS_ICON = {
  type:'<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7" r="1.5"/>',
  drivers:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  main:'<path d="M4 7l8-4 8 4v10l-8 4-8-4z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
  xo:'<path d="M3 6c6 0 9 12 18 12M3 18c6 0 9-12 18-12"/>',
  room:'<path d="M3 10l9-6 9 6v10H3z"/><path d="M9 20v-6h6v6"/>',
  cut:'<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>',
  checks:'<path d="M5 12l4 4 10-10"/>',
  display:'<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>' };
var WS = { step:'type', home:null, mq:null, up:window.matchMedia('(max-width:600px) and (orientation:portrait), (max-width:499px)') }; WS.mq = { get matches(){ return !WS.up.matches; } };   // v0.532 every screen but an upright phone has the same layout: menu, panel, model, graph
  //   // v0.531 up: an upright phone, the only screen with the menu along the bottom
try{ const v = localStorage.getItem('lsd-ws-step'); if(v && WS_STEPS.some(q=> q[0]===v)) WS.step = v; }catch(e){}
function wsOn(){ return WS.mq.matches; }
// which step a menu section belongs to
function wsStepOf(sec){ if(!sec || !sec.matches || !sec.matches('section.grp')) return null; if(sec.dataset.flow==='type' || sec.dataset.flow==='loc') return 'type';
  if(sec.classList.contains('flow-sub') && sec.dataset.par==='type') return 'type'; const T = flowSecT(sec) || '';   // v3.86 the drivers are in the Type step
  if(/^Tweeter waveguide/.test(T) || T==='Shape') return 'type';   // v3.72 with the drivers, where you look for it
  if(/^(Cut list|Parts list|Driver list|Crossover parts|Build pack)/.test(T)) return 'cut'; if(/^Checks/.test(T)) return 'checks'; if(/^(General|3D print|Colours|Data bubbles|Display|Solver|Graphics card|Processor|Amp|Graph)/.test(T)) return 'display';
  if(sec.classList.contains('flow-link')){ if(/^Crossover/.test(T) || sec.dataset.go==='xo') return 'xo'; if(/^Room/.test(T)) return 'room'; }
  return 'main'; }
// a section of the Settings or Lists step, put into a pane after the step was drawn, is folded and hidden unless that is the step showing
function wsFit(x){ const k = wsStepOf(x); if((k==='display' || k==='cut') && k!==WS.step){ x.classList.add('collapsed', 'ws-off'); } }
// the step the strip lights for the tab you are on: the Crossover and Room tabs' own settings are their main step
function wsRailStep(){ const t = window.appTab; return WS.step==='main' ? (t==='xo' ? 'xo' : t==='room' ? 'room' : 'main') : WS.step; }
function wsLabel(k){ if(k==='main'){ const t = (window.appTab==='room' || window.appTab==='xo') && typeof FLOW!=='undefined' && FLOW.spk ? FLOW.spk : window.appTab; return t==='ob' ? 'Baffle' : t==='meh' || t==='th' || t==='fh' ? 'Horn' : t==='bp' ? 'Enclosure' : (t==='esl' || t==='planar') ? 'Panel' : 'Enclosure'; } return (WS_STEPS.find(q=> q[0]===k) || [k, k])[1]; }
function wsRail(){ let r = $('ws-rail'); if(r) return r; r = document.createElement('nav'); r.id = 'ws-rail'; r.setAttribute('aria-label', 'Design steps');
  r.innerHTML = WS_STEPS.filter(([k])=> k!=='checks').map(([k])=> `${k==='display' ? '<div class="ws-sp"></div>' : ''}<button type="button" class="ws-ri" data-ws="${k}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${WS_ICON[k]}</svg><span>${k==='main' ? 'Enclosure' : (WS_STEPS.find(q=> q[0]===k) || [])[1]}</span></button>`).join('');
  $('app').appendChild(r); const mo = document.createElement('button'); mo.type = 'button'; mo.id = 'ws-more'; mo.hidden = true; $('app').appendChild(mo);   // v0.390 more steps off to the side
  mo.addEventListener('click', ()=>{ const end = mo.classList.contains('back'); r.scrollBy({ left:end ? -r.scrollWidth : r.clientWidth*0.7, behavior:'smooth' }); }); r.addEventListener('scroll', wsMoreSync, { passive:true }); window.addEventListener('resize', wsMoreSync); setTimeout(wsMoreSync, 0);
  r.addEventListener('click', e=>{ const b = e.target.closest('.ws-ri'); if(!b || b.disabled) return; const P = window.lsdPane, was = P.open;   // v0.532 the lit step closes the panel, or opens it again
    let k = b.dataset.ws; if(b.classList.contains('on') && (!was || k!=='display' || WS.shut)){ if(!was) WS.shut = k==='display'; P.set(!was); if(was && k==='display') wsGo(WS_BACK || 'main', true); return; }
    if(k==='display'){ const on = r.querySelector('.ws-ri.on'), cur = on ? on.dataset.ws : wsRailStep(); if(cur==='display') k = WS_BACK || 'main'; else{ WS_BACK = cur || null; WS.shut = !was; } }   // v0.389 a second click on Display goes back
    if(!was) wsGo(k, true); else wsGo(k); P.set(true); }); return r; }   // v3.70 on a phone a step opens (or closes) the panel
// go to a step: the Crossover and Room steps open their tabs, Enclosure from there goes back to the speaker
function wsGo(k, stay){ if(k==='drivers') k = 'type'; const t = window.appTab; if(!stay && wsOn() && window.lsdPane) lsdPane.set(true, true);   // v3.86 the Drivers step joined Type
  if(k==='xo' || k==='room'){ if(t!==k){ const sp = flowPane(t), ln = sp && [...sp.querySelectorAll(':scope > section.flow-link')].find(x=> wsStepOf(x)===k); if(ln) ln.querySelector('h2').click(); else if($('tab-' + k)) setAppTab(k); } WS.step = 'main'; }
  else if((k==='main' || k==='type' || k==='drivers' || k==='cut') && (t==='xo' || t==='room')){ WS.step = k; setAppTab(WS.home || FLOW.spk || 'tl'); }   // v3.82 these steps belong to the speaker
  else WS.step = k;
  const was = WS.shown; WS.shown = k; try{ localStorage.setItem('lsd-ws-step', WS.step); }catch(e){} wsApply(true); if(was!==k){ const sp = flowPane(window.appTab); if(sp) sp.scrollTop = 0; } }   // v0.532 another step starts at its title
function wsPanelHead(sp){ let h = sp.querySelector(':scope > .ws-head'); if(!h){ h = document.createElement('div'); h.className = 'ws-head'; const top = sp.querySelector(':scope > .sidetop'); if(top) top.before(h); else sp.prepend(h);
    h.innerHTML = '<div class="ws-title"></div><div class="ws-lvl" role="group" aria-label="How much to show"><button type="button" data-lv="beginner">Simple</button><button type="button" data-lv="expert">All settings</button></div>';
    h.querySelector('.ws-lvl').addEventListener('click', e=>{ const b = e.target.closest('button'); if(b){ levelSet(b.dataset.lv, true); wsApply(false); } }); }
  return h; }
// v0.446 General: the settings that are the same for every design. One section that follows the tab you are on, like Graphics card
var SET_SEC = null;
function setPlace(){ const p = typeof flowPane==='function' && flowPane(window.appTab); if(!p) return; let x = SET_SEC;
  if(!x){ x = SET_SEC = document.createElement('section'); x.className = 'grp collapsed'; x.id = 'set-sec';
    x.innerHTML = `<h2 data-col="1" role="button" tabindex="0"><span class="chev">▾</span>General</h2>
  <div class="field"><div class="field-row"><label>Units <span class="tip" tabindex="0" data-tip="On screen only; files stay in mm">i</span></label></div><div class="seg" id="set-units" role="group" aria-label="Units"><button type="button" data-v="metric">Metric</button><button type="button" data-v="imperial">Imperial</button></div></div>
  <div class="field"><div class="field-row"><label>Theme</label></div><div class="seg" id="set-theme" role="group" aria-label="Theme"><button type="button" data-v="dark">Dark</button><button type="button" data-v="light">Light</button></div></div>
  <div class="field"><div class="field-row"><label>3D graphics <span class="tip" tabindex="0" data-tip="Auto softens while you turn the model">i</span></label></div><div class="seg" id="set-gfx" role="group" aria-label="3D graphics"><button type="button" data-v="low">Low</button><button type="button" data-v="medium">Medium</button><button type="button" data-v="high">High</button><button type="button" data-v="auto">Auto</button></div></div>`;
    const h = x.firstChild, t = ()=> x.classList.toggle('collapsed'); h.onclick = t; h.onkeydown = e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); t(); } };
    x.querySelector('#set-units').onclick = e=>{ const b = e.target.closest('button'); if(b) uSet(b.dataset.v); }; x.querySelector('#set-theme').onclick = e=>{ const b = e.target.closest('button'); if(b) themeSet(b.dataset.v==='dark'); }; x.querySelector('#set-gfx').onclick = e=>{ const b = e.target.closest('button'); if(b) lsdGfx.set(b.dataset.v); }; }
  if(WS.step!=='display') x.classList.add('collapsed');
  const d = [...p.querySelectorAll(':scope > section.grp')].find(q=> flowTitle(q)==='Display'); if(d){ if(d.previousElementSibling!==x) d.before(x); } else if(x.parentElement!==p) p.appendChild(x);
  if(d) ['bstep', 'tolBand'].forEach(k=>{ const el = p.querySelector(`[data-gf="${k}"]`); if(el && el.closest('section.grp')!==d && d.querySelector('[data-app="grid"]') && window.appTab!=='xo') d.querySelector('[data-app="grid"]').closest('.field').before(el); });   // what the graph draws
  const st = window.appTab==='tl' && $('p2d-setsec'); if(st && d && d.nextElementSibling!==st) d.after(st);
  setPaint(); if(window.lsdGfx) lsdGfx.paint(); }
// show the step: mark the other steps' sections (hidden while folded), fold the open ones, and open the first section of this one
function wsApply(fold){ matPlace(); setPlace(); if(typeof GSET!=='undefined' && GSET) GSET.place(); if(window.lsdAmp) lsdAmp.place(); if(window.lsdGpu) lsdGpu.place(); if(window.lsdCpu) lsdCpu.place(); if(window.lsdSys && lsdSys.place) lsdSys.place(); const on = true, desk = wsOn(), B = document.body, was = B.classList.contains('ws-desk'); B.dataset.wsStep = WS.step; B.classList.add('ws'); B.classList.toggle('ws-desk', desk); B.classList.toggle('ws-mob', !desk); B.classList.toggle('ws-left', !WS.up.matches); if(was!==desk) setTimeout(()=> window.dispatchEvent(new Event('resize')), 0); const r = wsRail(); r.hidden = false; const t = window.appTab; if(window.lsdLists) window.lsdLists();   // v3.70 every width
  if(t && t!=='xo' && t!=='room') WS.home = t; const sp = t && flowPane(t); if(!sp) return; const secs = [...sp.querySelectorAll(':scope > section.grp')];
  if(!on){ secs.forEach(x=> x.classList.remove('ws-off')); matPlace(); return; }
  const k = WS.step, mine = secs.filter(x=> wsStepOf(x)===k && x.style.display!=='none' && !x.hidden && !x.classList.contains('flow-link'));
  secs.forEach(x=>{ const xd = (k==='xo' || k==='main') && t==='xo' && x.classList.contains('flow-sub') && x.dataset.par==='type' && !!x.querySelector(':scope > h2 > .h2-drv'); const off = !xd && (wsStepOf(x)!==k || x.classList.contains('flow-link') && k!=='type'); x.classList.toggle('ws-off', off); if(fold && off && !x.classList.contains('collapsed') && !x.classList.contains('flow-link')) x.classList.add('collapsed'); });
  const away0 = t==='xo' || t==='room';   // v0.535 the speaker's menus are short rows: nothing opens by itself
  const openFirst = ()=>{ if(k==='type' || k==='main' && !away0 || WS.step!==k || !mine.length || mine.some(x=> !x.classList.contains('collapsed'))) return; const first = mine[0]; if(first.dataset.flow==='type') flowColSet('type', false); else first.classList.remove('collapsed'); };
  if(fold && k==='cut') mine.forEach(x=> x.classList.add('collapsed'));   // v0.449 the lists start closed
  else if(fold){ uiOpenRestore(t, k, mine); openFirst(); setTimeout(openFirst, 0); }   // v3.80 the sections you left open   // again after the menu's own folding (a folded parent folds what is nested in it) has run
  const rk = wsRailStep(), away = t==='xo' || t==='room', hp = away ? flowPane(WS.home || FLOW.spk) : null, hsecs = hp ? [...hp.querySelectorAll(':scope > section.grp')] : secs;   // v3.82 from Room or Crossover, the speaker's steps
  r.querySelectorAll('.ws-ri[data-ws]').forEach(b=>{ const kk = b.dataset.ws, ss = away && ['type','drivers','cut'].includes(kk) ? hsecs : secs, has = kk==='xo' || kk==='room' ? (t===kk || secs.some(x=> x.classList.contains('flow-link') && wsStepOf(x)===kk && x.style.display!=='none')) : kk==='main' ? true : ss.some(x=> wsStepOf(x)===kk && x.style.display!=='none');
    b.disabled = !has; b.classList.toggle('on', kk===rk); b.setAttribute('aria-pressed', kk===rk ? 'true' : 'false'); if(kk==='main') b.querySelector('span').textContent = wsLabel('main'); });
  const h = wsPanelHead(sp); h.querySelector('.ws-title').textContent = rk==='xo' ? 'Crossover' : rk==='room' ? 'Room' : (rk==='type' ? 'Type & Elements' : wsLabel(rk));
  h.querySelectorAll('.ws-lvl button').forEach(b=> b.classList.toggle('active', b.dataset.lv===APP.level));
  if(!mine.length && k!=='main') h.querySelector('.ws-title').textContent += ' (none on this design)'; matPlace(); uiSync(sp); if(typeof MV!=='undefined' && MV) MV.paint(); }
// opening a section from another step (a link, a Check's fix, a search) moves the strip to that step
var WS_OBS = new MutationObserver(ms=>{ if(UI_FINDING) return; for(const m of ms){ const x = m.target; if(x.classList && x.classList.contains('ws-off') && !x.classList.contains('collapsed') && x.matches('section.grp') && !x.classList.contains('flow-link')){ const k = wsStepOf(x); if(k && k!==WS.step){ WS.step = k; wsApply(false); } return; } } });
(function(){ const fb = flowBuild, fs = flowShown;
  flowBuild = function(){ const r = fb.apply(this, arguments); try{ wsApply(false); }catch(e){} return r; };
  flowShown = function(){ const r = fs.apply(this, arguments); try{ wsApply(true); }catch(e){} return r; };
  document.querySelectorAll('.sidepane').forEach(sp=> WS_OBS.observe(sp, { subtree:true, attributes:true, attributeFilter:['class'] }));
  const LATE = new MutationObserver(ms=>{ if(UI_FINDING) return; ms.forEach(m=> m.addedNodes.forEach(wsFit)); if(typeof MV!=='undefined' && MV) MV.paint(); }); document.querySelectorAll('.sidepane').forEach(sp=> LATE.observe(sp, { childList:true }));
  WS.up.addEventListener('change', ()=>{ document.body.classList.remove('side-open'); wsApply(true); if(window.lsdSwap) lsdSwap.apply(); window.dispatchEvent(new Event('resize')); });
  try{ wsApply(true); window.dispatchEvent(new Event('resize')); }catch(e){} })();
try{ if(sysBoot()) lsdStart = FLOW.spk; }catch(e){ lsdLog('start system', e); }   // v3.63 the app opens on the start-up system
setAppTab(lsdStart==='xo' && FLOW.ways===1 ? FLOW.spk : lsdStart);
tabBadges();
[['sidebar', TLCHK], ['meh-sidebar', MEHCHK]].forEach(([id, c])=>{ const sb = $(id); if(!sb) return; const clr = e=>{ if(!e.target.closest('.g-chk')) c.lastFix = null; }; sb.addEventListener('input', clr, true); sb.addEventListener('click', e=>{ if(e.target.closest('.seg button, .lockbtn')) clr(e); }, true); });
tlChecksPaint(computeDesign(state)); if(mehLast) mehChecksPaint(mehLast);
APP.units = 'metric'; uApplyAll();
lsdSpin(document); numPad(document); document.querySelectorAll('.sidepane').forEach(p=> new MutationObserver(()=> lsdSpin(p)).observe(p, { childList:true, subtree:true }));
new MutationObserver(ms=> ms.forEach(m=> m.addedNodes.forEach(n=>{ if(n.nodeType===1){ if(n.tagName==='INPUT') numPad(n.parentNode || document); else if(n.firstElementChild) numPad(n); } }))).observe(document.body, { childList:true, subtree:true });   // v0.388 every number box, the windows' too
document.querySelectorAll('.g-hud, #hud, #meh-hud').forEach(h=> new MutationObserver(()=> requestAnimationFrame(()=> hudFit(h))).observe(h, { childList:true })); window.addEventListener('resize', ()=> requestAnimationFrame(hudFitAll));
gPlainDecorate(); levelSet('expert');   // v3.80 every setting always shows
if($('hm-level')) $('hm-level').addEventListener('click', ()=>{ levelSet(APP.level==='beginner' ? 'expert' : 'beginner', true); });
(function(){ let n = 0; const iv = setInterval(()=>{ if(!lsdLS.ready && ++n < 40) return; clearInterval(iv); levelSet('expert'); if(!SYS_TOUCHED && !navigator.webdriver) try{ sysBoot(); }catch(e){}
  /* v3.85 Start here no longer opens by itself (it is in the header menu) */ }, 250); })();
fitTabs();
// v0.528 behind the loading screen: the first press on Type or Crossover no longer has to build a screen that was never drawn
window.lsdWarm = async function(){ const fr = ()=> new Promise(r=>{ let d = 0; const f = ()=>{ if(!d){ d = 1; r(); } }; requestAnimationFrame(()=> setTimeout(f, 0)); setTimeout(f, 1500); }), sp = $('lsd-splash'), t = window.appTab, live = ()=> sp && !sp.hidden && !sp.dataset.done && window.appTab===t;
  if(tRunning || !live() || (typeof drvEmpty==='function' && drvEmpty())) return 'left'; const o = t==='xo' || t==='room' ? FLOW.spk : FLOW_XO.includes(t) && flowHasXo() ? 'xo' : ''; if(!o || o===t) return 'none';
  const w = [WS.step, WS.home], scr = document.activeElement; try{ setAppTab(o); if(GT[o] && !GT[o].schematic && gRen) gRen.render(GT[o].scene, gCam); await fr(); }catch(e){ lsdLog('first look', e); }
  if(window.appTab===o){ WS.step = w[0]; WS.home = w[1]; setAppTab(t); if(scr && scr.focus && scr!==document.body) scr.focus(); } await fr(); return o; };
window.lsdBooted = true;
if(APP.flags.testWatch) try{ testWatchKick(); }catch(e){}
lsdLS.on(k=> k.startsWith(G_KEY), (k, v)=>{ const t = GT[k.slice(G_KEY.length)]; if(!t) return; optAsIs(); const o = hpf30Clean(JSON.parse(v)); t.s = Object.assign({}, t.defaults); gTake(t, o); if(t===GT.print){ prtPlateMigrate(t.s); if(!window.lsdExplodeSeen){ t.s.explode = false; } } if(t.id==='ported') lsdSlotFull(t.s); t.last = gSnap(t); t.hist = []; t.fut = []; gRefresh(t); });
lsdLS.on(k=> k===LIB_KEY, (k, v)=>{ libLoadStore(v); ['sealed', 'ported', 'ob', 'th', 'fh', 'bp', 'print'].forEach(id=>{ const t = GT[id]; if(!t || !t.s) return; const j = JSON.stringify(t.s); Object.assign(t.s, drvSettle(t, JSON.parse(j))); if(JSON.stringify(t.s)!==j){ t.last = gSnap(t); gRefresh(t); } }); if(ovlCur==='library') openOvl('library'); });
lsdLS.on(k=> k==='lsd-tl', (k, v)=>{ tlApply(v); });
lsdLS.on(k=> k===APP_KEY, (k, v)=>{ const o = lsdObj(JSON.parse(v)); Object.keys(APP).forEach(n=>{ if(n!=='flags' && n!=='fpMin' && typeof o[n]===typeof APP[n] && (typeof o[n]!=='number' || isFinite(o[n]))) APP[n] = o[n]; }); appApply(); });
lsdLS.on(k=> k===NEST_KEY, (k, v)=>{ const o = lsdObj(JSON.parse(v)); Object.keys(NEST).forEach(n=>{ if(typeof o[n]===typeof NEST[n]) NEST[n] = o[n]; }); if(ovlCur==='nest') openOvl('nest'); });
lsdLS.on(k=> k==='lsd-order', (k, v)=>{ const o = JSON.parse(v); if(!Array.isArray(o)) return; FLOW.order = o.filter(x=> 'tumw'.includes(x)); try{ drvOrderPaint(); if(GT[FLOW.spk]) gRefresh(GT[FLOW.spk]); }catch(e){} });
lsdLS.on(k=> k===MEH_SAVE_KEY, (k, v)=>{ const o = JSON.parse(v); if(Object.keys(mehSanitize(o)).length > 5) mehApply(o); });
lsdLS.on(k=> k==='lsd-theme', (k, v)=>{ lsdDark = v==='dark'; applyTheme(lsdDark); });
// v3.27: drag a header tab to move it; the order is saved (and follows you through the app database)
var TAB_DEFAULT = ['cab','panel','meh','xo','room'];
function tabOrder(){ return [...$('apptabs').querySelectorAll('.apptab')].map(b=> b.dataset.tab); }
function tabOrderApply(order){ const nav = $('apptabs'); if(!Array.isArray(order)) return; order = [...new Set(order.map(id=> tabGroupOf(id) || id))]; order.forEach(id=>{ const b = nav.querySelector(`.apptab[data-tab="${id}"]`); if(b) nav.appendChild(b); });
  [...nav.querySelectorAll('.apptab')].filter(b=> !order.includes(b.dataset.tab)).forEach(b=> nav.appendChild(b)); fitTabs(); }
(function(){ const nav = $('apptabs'); let drag = null, moved = false, sx = 0, sy = 0;
  nav.addEventListener('pointerdown', e=>{ const b = e.target.closest('.apptab'); if(!b || e.button > 0) return; drag = b; moved = false; sx = e.clientX; sy = e.clientY; });
  window.addEventListener('pointermove', e=>{ if(!drag) return; if(!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return; if(!moved){ moved = true; drag.classList.add('tab-drag'); }
    const el = document.elementFromPoint(e.clientX, e.clientY), over = el && el.closest && el.closest('.apptab'); nav.querySelectorAll('.tab-over').forEach(x=> x.classList.remove('tab-over'));
    if(over && over!==drag && nav.contains(over)){ over.classList.add('tab-over'); const r = over.getBoundingClientRect(), vert = document.querySelector('header').classList.contains('tabs-collapsed'), after = vert ? e.clientY > r.top + r.height/2 : e.clientX > r.left + r.width/2;
      nav.insertBefore(drag, after ? over.nextSibling : over); } });
  ['pointerup','pointercancel'].forEach(n=> window.addEventListener(n, ()=>{ if(!drag) return; const was = moved, b = drag; drag = null; b.classList.remove('tab-drag'); nav.querySelectorAll('.tab-over').forEach(x=> x.classList.remove('tab-over'));
    if(was){ try{ lsdLS.setItem('lsd-taborder', JSON.stringify(tabOrder())); }catch(err){} fitTabs(); const stop = ev=>{ if(!(ev.target && ev.target.closest && ev.target.closest('.apptab'))) return; ev.stopPropagation(); ev.preventDefault(); window.removeEventListener('click', stop, true); }; window.addEventListener('click', stop, true); setTimeout(()=> window.removeEventListener('click', stop, true), 400); } }));
  tabOrderApply(TAB_DEFAULT); try{ const o = JSON.parse(lsdLS.getItem('lsd-taborder') || 'null'); if(o) tabOrderApply(o); }catch(e){}
  [...nav.querySelectorAll('.apptab')].forEach(b=>{ b.title = (b.title ? b.title + ' · ' : '') + 'Drag to move this tab'; b.style.touchAction = 'pan-y'; });
})();
lsdLS.on(k=> k==='lsd-taborder', (k, v)=>{ tabOrderApply(JSON.parse(v)); });
lsdLS.start();
// a banner when changes are not being saved, with Retry and a backup download
(function(){ const bn = document.createElement('div'); bn.id = 'save-banner'; bn.hidden = true; bn.setAttribute('role', 'alert'); document.body.appendChild(bn);
  const show = ()=>{ const st = lsdLS.status, bad = /failed|not saved/.test(st); bn.hidden = !bad; if(!bad) return;
    bn.innerHTML = `<b>Your changes aren't being saved</b> (${escH(st)}).${lsdLS.db ? ' <button class="btn" data-sb="retry">Retry</button>' : ''} <button class="btn primary" data-sb="backup">Download a backup</button> <button class="sb-x" data-sb="x" aria-label="Hide">&times;</button>`; };
  bn.addEventListener('click', async e=>{ const a = e.target.dataset && e.target.dataset.sb; if(!a) return; if(a==='x'){ bn.hidden = true; clearInterval(iv); }
    if(a==='retry'){ e.target.textContent = 'Saving…'; await lsdLS.retry(); show(); }
    if(a==='backup') lsdSave('loudspeaker-designer-backup.json', JSON.stringify({ app:'Loudspeaker Designer', version:APP_VERSION, saved:new Date().toISOString(), data:lsdLS.dump() }, null, 1), e.target); });
  const iv = setInterval(show, 3000); window.lsdSaveBanner = show; })();
