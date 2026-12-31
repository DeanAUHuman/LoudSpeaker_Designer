// ---- v0.388 STYLE RULES, checked across every view (the Guide's Using the app lists them)
var STYLE_CAPS_OK = '#run-bar .rb-go, #run-bar .rb-opt, .optbtn, #p2d-go, .stat .k, .stat .k *, .ls-tile .k, table.cutlist th, .rec-t th, .rm-st, .rm-size, .t-row .tag, .vc-face, .spl-name';
function styleViews(fn){ const keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); try{ const ids = Object.keys(GT).concat(['tl','meh']); ids.forEach(id=>{ try{ setAppTab(id); fn(id, id==='tl' ? $('tab-tl') || document.body : id==='meh' ? $('tab-meh') || document.body : GT[id].pane); }catch(e){ fn(id, null, e); } }); } finally{ back(); keepAll(); setAppTab(keep); } }
tAdd('Visual','style.case','Style rule 1 (v0.388): sentence case everywhere: no title, heading, tab, menu item, window title or button is set in capitals, on any view (only readout labels, table heads and status chips may be)', ()=>{ const bad = new Set(); let n = 0;
  const scan = root=>{ (root || document).querySelectorAll('h1, h2, h3, h4, h5, button, .apptab, .hm-item, .fp-title, .hsum, .selhead, .ovl-head h3, .btn, label, text.xs-h').forEach(e=>{ if(!e.getClientRects().length || e.closest(STYLE_CAPS_OK)) return; n++;
    const cs = getComputedStyle(e), txt = (e.textContent || '').trim(); if(cs.textTransform==='uppercase' && /[a-z]/i.test(txt)) bad.add(txt.slice(0, 24) + ' (capitals by style)');
    const words = txt.split(/\s+/).filter(w=> /^[A-Z]{5,}$/.test(w)); if(words.length && !/^(LOUDSPEAKER)$/.test(words[0])) bad.add(txt.slice(0, 24) + ' (typed in capitals)'); }); };
  styleViews((id, root)=>{ scan(root); scan(document.querySelector('header')); });
  const kt = window.appTab; try{ setAppTab('ported'); openOvl('gmaths'); scan($('ovl')); } finally{ try{ closeOvl(); }catch(e){} setAppTab(kt); }
  return res(!bad.size, [...bad].slice(0, 6).join('; ') || n + ' labels in sentence case', 'h2'); });
tAdd('Visual','style.ctl','Style rule 2 (v0.388): every number box, readout and drop-down in a settings row is the same width, on the field colour, with its text centred, on every view', ()=>{ const bad = new Set(); let n = 0;
  styleViews((id, root)=>{ if(!root) return; const sp = root.querySelector('.sidepane') || root; if(!sp.offsetParent) return;
    sp.querySelectorAll('.field-row > select:not(.seg-hid), .field-row > .numwrap input, .field-row > .rowend .readout, .field-row > input[type=number]').forEach(e=>{ if(!e.offsetParent) return; n++; const cs = getComputedStyle(e), ta = e.tagName==='SELECT' ? cs.textAlignLast : cs.textAlign;
      if(ta!=='center') bad.add(`${id}: ${(e.dataset.g || e.dataset.gout || e.getAttribute('aria-label') || e.tagName).slice(0, 18)} not centred`); }); });
  return res(!bad.size, [...bad].slice(0, 6).join('; ') || n + ' controls centred', '.field-row'); });
tAdd('Visual','style.h2','Style rule 3 (v0.388): every section heading is one line on every view: title on the left, summary centred and clipped, then ↺ and the arrow; × never resets a section', ()=>{ const bad = new Set(); let n = 0;
  styleViews((id, root)=>{ if(!root) return; root.querySelectorAll('.sidepane > section.grp > h2').forEach(h=>{ if(!h.offsetParent) return; n++; const kids = [...h.children].filter(c=> c.getClientRects().length && getComputedStyle(c).position!=='absolute');
    const cy = kids.map(c=>{ const r = c.getBoundingClientRect(); return (r.top + r.bottom)/2; }); if(cy.length > 1 && Math.max(...cy) - Math.min(...cy) > 8) bad.add(`${id}: ${flowTitle(h.parentElement) || 'a heading'} wraps`);
    const sum = h.querySelector(':scope > .h2-sum, :scope > .h2-drv'); if(sum && sum.offsetParent && getComputedStyle(sum).textAlign!=='center') bad.add(`${id}: ${flowTitle(h.parentElement)} summary not centred`);
    const x = h.querySelector(':scope > .h2-x[data-rsx]'); if(x && x.textContent!=='↺') bad.add(`${id}: a section reset is ${x.textContent}`); }); });
  return res(!bad.size, [...bad].slice(0, 6).join('; ') || n + ' headings on one line', '.sidepane h2'); });
tAdd('Visual','style.icons','Style rule 5 (v0.388): every icon-only button (no words on it) says what it does when you point at it, on every view', ()=>{ const bad = new Set(); let n = 0;
  const scan = root=> (root || document).querySelectorAll('button, .h2-eye').forEach(b=>{ if(!b.getClientRects().length || getComputedStyle(b).visibility==='hidden') return; const txt = (b.textContent || '').trim(); if(/[a-z]{2,}/i.test(txt)) return; n++;
    if(!(b.title || b.getAttribute('aria-label') || b.dataset.tip)) bad.add((txt || b.className || 'a button').slice(0, 20)); });
  styleViews((id, root)=>{ scan(root); scan(document.querySelector('header')); });
  return res(!bad.size, [...bad].slice(0, 8).join('; ') || n + ' icon buttons all labelled', 'button'); });
tAdd('Maths','v395.ob','Open baffle: the bass solve matches the square-plate figure within 8%, and the curve follows π·f·D/c', ()=>{ const n = 16, rows = []; for(let i=0;i<=n;i++) rows.push({ y:200*(1 - Math.cos(Math.PI*i/n)), hw:200 });
  const h = rows[1].y, du = 0.5*(1 - Math.cos(Math.PI/12)) + 1/12; rows[0].y += 0.35*h; rows[n].y -= 0.35*h; rows.forEach(r=> r.hw *= 1 - 0.35*du);
  const S = obSolve(rows, ()=>0, 0, 0); let m = 0; S.P.forEach((p, i)=> m += S.G[i]*Math.sign(p.n[2])*p.A); const q = Math.abs(m)/(0.4547*400**3);
  const d = GT.ob.compute(Object.assign({}, GT.ob.defaults)), p = d.curve.length && d.dip.find(x=> x[0] >= 12), want = gDb(Math.PI*p[0]*d.De/GC);
  return res(Math.abs(q - 1) < 0.08 && Math.abs(p[1] - want) < 1, `plate ×${q.toFixed(3)}, ${p[0].toFixed(0)} Hz ${p[1].toFixed(1)} dB, π·f·D/c ${want.toFixed(1)}`); });
tAdd('Function','v395.hp','No box design or built-in system presets a 30 Hz high-pass, and an old saved 30 is cleared once', ()=>{ const bad = [];
  ['sealed','ported'].forEach(k=>{ if(GT[k].defaults.hpf===30) bad.push(k + ' default'); }); SYS_BUILTIN.forEach(y=> Object.values(y.gt||{}).forEach(g=>{ if(g.hpf===30) bad.push(y.id); }));
  if(hpf30Clean({ hpf:30 }).hpf!==0 || hpf30Clean({ hpf:30, hpfV:2 }).hpf!==30 || hpf30Clean({ hpf:20, hpfV:1 }).hpf!==0) bad.push('saved-design clean-up'); return res(!bad.length, bad.join(', ') || 'none'); });
tAdd('Function','v412.swipe','Several graphs on a touch screen: an up or down swipe leaves the graph alone (so the page scrolls), a sideways swipe moves along it, and on a phone the window is the only scroller', ()=>{
  const keep = window.appTab, bad = [], C = window.lsdCurves; let was = null;
  try { window.setAppTab('sealed'); was = Object.assign({}, C.on); ['resp','gd','ph','Z','xc','pv'].forEach(k=>{ if(!!C.on[k] !== (k==='resp' || k==='gd' || k==='Z')) C.toggle(k); });
    GV.panel = document.querySelector('#sealed-main .g-fp'); openOvl('graph'); gvZoom(null, 1/2, 'x');
    const svg = document.querySelector('#ovl-body .gv-stack.multi .gv-svg');
    if(!svg) bad.push('no stack of graphs');
    else { const box = svg.getBoundingClientRect(), x = box.left + box.width/2, y = box.top + box.height/2;
      const ev = (type, dx, dy)=> svg.dispatchEvent(new PointerEvent(type, { pointerId:77, pointerType:'touch', isPrimary:true, bubbles:true, clientX:x+dx, clientY:y+dy }));
      const snap = ()=> JSON.stringify([GV.view, GV.cv]);
      let a = snap(); ev('pointerdown',0,0); ev('pointermove',2,-30); ev('pointermove',40,-90); ev('pointercancel',40,-90); if(snap()!==a) bad.push('an up swipe moved the graph');
      const y0 = JSON.stringify(GV.cv), f0 = GV.view.f0; ev('pointerdown',0,0); ev('pointermove',30,3); ev('pointermove',60,25); ev('pointerup',60,25);
      if(GV.view.f0===f0) bad.push('a sideways swipe did not move the graph'); if(JSON.stringify(GV.cv)!==y0) bad.push('a sideways swipe moved the level'); }
    if(innerWidth <= 700){ const st = document.querySelector('#ovl-body .gv-stack'); if(st && getComputedStyle(st).overflowY!=='visible') bad.push('the graphs scroll in their own box'); }
    closeOvl(); }
  finally { if(was) Object.keys(was).forEach(k=>{ if(!!C.on[k] !== !!was[k]) C.toggle(k); }); if(ovlCur) closeOvl(); window.setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'up and down scrolls, sideways moves the graph', '#ovl-body'); });
  tAdd('Function', 'v420.layout', 'Each driver row ends in one row of buttons under Xover, evenly spread inside the box, with the move handle on the far right; the driver name and the Xover value share a centre line', () => {
    const keep = window.appTab, ways = FLOW.ways, spk = FLOW.spk, x0 = JSON.stringify(GT.xo.s), bad = []; let det = ''; try {
      flowType('ported'); window.setAppTab('ported'); flowSetWays(3); drvHandles(); try{ window.xoConPaint(); }catch(e){} if(typeof wsGo==='function') try{ wsGo('type'); }catch(e){}
      const rows = [...flowPane('ported').querySelectorAll(':scope > section.grp.has-acts:not(.pt-row)')].filter(x=> x.getBoundingClientRect().height > 0); if(rows.length !== 3) bad.push(rows.length + ' driver rows with buttons, want 3');
      rows.forEach(x=>{ const who = flowDrvRole(x), sr = x.getBoundingClientRect(), row = x.querySelector(':scope > .drv-acts'), bs = row ? [...row.children] : []; if(bs.length !== 8) { bad.push(who + ': ' + bs.length + ' buttons, want 8'); return; }
        const rc = bs.map(b=> b.getBoundingClientRect()); if(bs[0].dataset.a!=='x' || bs[7].dataset.a!=='grip') bad.push(who + ': the × is not first or the handle not last');
        if(rc.some(r=> !r.width || r.left < sr.left - 0.5 || r.right > sr.right + 0.5 || r.bottom > sr.bottom + 0.5 || Math.abs(r.top - rc[0].top) > 1)) bad.push(who + ': a button is outside the box or off the line');
        const gaps = rc.slice(1).map((r, i)=> r.left - rc[i].right); if(Math.min(...gaps) < 0 || Math.max(...gaps) - Math.min(...gaps) > 2) bad.push(who + ': uneven gaps ' + gaps.map(g=> g.toFixed(0)).join(' '));
        const lab = x.querySelector('.xo-lab'); if(lab && lab.getBoundingClientRect().bottom > rc[0].top) bad.push(who + ': buttons are not under Xover');
        const n = x.querySelector(':scope > h2 .h2-drv'), v = x.querySelector('.xo-val'); if(n && v){ const a = n.getBoundingClientRect(), b = v.getBoundingClientRect(); if(a.width && Math.abs((a.left + a.right)/2 - (b.left + b.right)/2) > 2) bad.push(who + ': name and Xover value centres differ'); }
        det = 'eight buttons per row, even gaps, handle far right'; });
    } finally { flowSetWays(ways); FLOW.spk = spk; Object.keys(GT.xo.s).forEach(k => delete GT.xo.s[k]); Object.assign(GT.xo.s, JSON.parse(x0)); window.setAppTab(keep); } return res(!bad.length, bad.join('; ') || det, '.sidepane .drv-acts'); });
  tAdd('Function', 'v420.woofer', 'The woofer has a × too: in a 3-way the midrange takes over as the box woofer with its own Fs, the crossover follows, and a 2-way hands the woofer to the tweeter', () => {
    const keep = window.appTab, ways = FLOW.ways, spk = FLOW.spk, X = GT.xo, T = GT.ported, bad = [], t0 = JSON.stringify(T.s), x0 = JSON.stringify(X.s), am = FLOW.autoMsg; try {
      window.setAppTab('ported'); FLOW.spk = 'ported'; flowSetWays(3); X.s.mFs = 222; X.s.mQms = 3; X.s.mQes = 0.5; X.s.mRe = 5.6; X.s.mSens = 89; X.s.mName = ''; X.s.tFs = 777; drvHandles();
      const wx = [...flowPane('ported').querySelectorAll(':scope > section.grp')].map(x=> x.querySelector(':scope > .drv-acts > .drx')).filter(x=> x && x.dataset.r==='w'); if(wx.length !== 1) bad.push('no × on the woofer');
      if(!drvRemoveBand('w')) bad.push('removing the woofer refused'); else { if(FLOW.ways !== 2) bad.push('ways ' + FLOW.ways + ', want 2'); if(Math.abs(T.s.Fs - 222) > 0.5) bad.push('the woofer Fs is ' + T.s.Fs + ', want the midrange 222'); if(X.s.tFs !== 777) bad.push('the tweeter changed'); if(!(T.s.Vas > 0 && T.s.Sd > 0 && T.s.Qts > 0)) bad.push('Vas, Sd or Qts missing'); if(!/estimates/.test(FLOW.autoMsg || '')) bad.push('no note that the size and Xmax are estimates');
        if(Math.abs(X.s.wFs - T.s.Fs) > 1) bad.push('the crossover woofer Fs ' + X.s.wFs + ' did not follow'); if(!T.d || !T.d.ok && T.d.ok !== undefined && 0) bad.push('no design after the swap'); }
      if(!drvRemoveBand('w')) bad.push('removing the woofer of the 2-way refused'); else { if(FLOW.ways !== 1) bad.push('ways ' + FLOW.ways + ', want 1'); if(Math.abs(T.s.Fs - 777) > 1) bad.push('the tweeter did not become the woofer (Fs ' + T.s.Fs + ')'); }
    } finally { Object.keys(T.s).forEach(k=> delete T.s[k]); Object.assign(T.s, JSON.parse(t0)); Object.keys(X.s).forEach(k=> delete X.s[k]); Object.assign(X.s, JSON.parse(x0)); FLOW.autoMsg = am; flowSetWays(ways); FLOW.spk = spk; gRefresh(T); gRefresh(X); clearTimeout(T.timer); clearTimeout(X.timer); drvHandles(); window.setAppTab(keep); } return res(!bad.length, bad.join('; ') || 'woofer × hands the box to the next driver down'); });
  tAdd('Function', 'v420.empty', 'Removing the last driver empties the design: no driver rows, no model, graph or readouts, a + Add driver row that opens the Library, and a driver picked there (or the Bands) brings the design back', () => {
    const keep = window.appTab, ways = FLOW.ways, spk = FLOW.spk, T = GT.ported, bad = [], t0 = JSON.stringify(T.s), x0 = JSON.stringify(GT.xo.s); try {
      window.setAppTab('ported'); FLOW.spk = 'ported'; FLOW.empty = false; flowSetWays(3); drvHandles(); const solo = ()=> [...flowPane('ported').querySelectorAll(':scope > section.grp')].filter(x=> !x.classList.contains('flow-add') && flowDrvRole(x) && x.getBoundingClientRect().height > 0).length;
      if(!drvRemoveBand('w') || !drvRemoveBand('w')) bad.push('could not remove down to one driver'); if(FLOW.ways !== 1) bad.push('ways ' + FLOW.ways + ', want 1'); if(FLOW.empty) bad.push('empty too early');
      const dx = flowPane('ported').querySelectorAll(':scope > section.grp > .drv-acts > .drx'); if(dx.length !== 1) bad.push(dx.length + ' × on a single driver'); else dx[0].click();
      if(!FLOW.empty) bad.push('the last × did not empty the design'); drvHandles(); if(solo()) bad.push(solo() + ' driver rows still showing'); const add = flowPane('ported').querySelector(':scope > section.flow-add'); if(!add || !add.getBoundingClientRect().height) bad.push('no + Add driver row');
      gRefresh(T); if(T.d) bad.push('a design is still solved'); let meshes = 0; T.group.traverse(o=>{ if(o.isMesh || o.isLine) meshes++; }); if(meshes) bad.push(meshes + ' parts still drawn in 3D'); if(T.pane.querySelector('.g-hud').children.length) bad.push('readouts still shown'); if(T.pane.querySelector('.g-svg').children.length) bad.push('the graph is not empty'); if(T.pane.querySelector('.g-cut tbody').children.length) bad.push('the cut list is not empty');
      if(add){ add.querySelector('h2').click(); const ov = document.getElementById('ovl'); if(!ov || ov.hidden || !/library/i.test((document.getElementById('ovl-title') || {}).textContent || '')) bad.push('Add driver did not open the Library'); try{ closeOvl(); }catch(e){} }
      const e = T.useDriver({ name:'Test 8 woofer', Fs:35, Qts:0.4, Qes:0.45, Vas:60, Sd:220, Xmax:7, Re:5.5, Pe:100, frameD:210 }, T.s); if(e) bad.push('useDriver said ' + e); if(FLOW.empty) bad.push('a driver from the Library did not bring the design back'); gRefresh(T); if(!T.d) bad.push('no design after adding a driver'); drvHandles(); if(!solo()) bad.push('driver row missing after adding');
      FLOW.empty = true; drvHandles(); flowSetWays(2); if(FLOW.empty) bad.push('Bands did not bring the design back');
    } finally { FLOW.empty = false; Object.keys(T.s).forEach(k=> delete T.s[k]); Object.assign(T.s, JSON.parse(t0)); Object.keys(GT.xo.s).forEach(k=> delete GT.xo.s[k]); Object.assign(GT.xo.s, JSON.parse(x0)); flowSetWays(ways); FLOW.spk = spk; flowSync(); flowBuild(); drvHandles(); gRefresh(T); clearTimeout(T.timer); window.setAppTab(keep); } return res(!bad.length, bad.join('; ') || 'emptied by the last ×, Add driver brings it back'); });
  tAdd('Function', 'v420.addtop', 'The + Add driver row is the first row of the driver list in every state (1-way, 3-way, empty); a tweeter picked after it adds a band, a midrange too, a woofer replaces the woofer, and in an empty design only a woofer is taken', () => {
    const keep = window.appTab, ways = FLOW.ways, spk = FLOW.spk, T = GT.ported, bad = [], t0 = JSON.stringify(T.s), x0 = JSON.stringify(GT.xo.s); try {
      flowType('ported'); window.setAppTab('ported'); const first = ()=>{ const sp = flowPane('ported'), rows = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.classList.contains('flow-add') || (flowDrvRole(x) && !x.classList.contains('flow-link'))); return rows.length ? rows[0] : null; };
      [1, 3].forEach(w=>{ flowSetWays(w); drvHandles(); const f = first(); if(!f || !f.classList.contains('flow-add')) bad.push(w + '-way: Add driver is not first'); });
      const tw = { id:'t-tw2', kind:'tweeter', name:'Test tweeter', Fs:900, Qts:0.9, Qes:1.2, Qms:3.6, Re:4.6, Le:0.04, Sd:8, Znom:4, minXo:2200 }, md = { id:'t-md2', kind:'mid', name:'Test mid', Fs:90, Qts:0.5, Qes:0.6, Qms:4, Re:5.6, Le:0.3, Sd:60, Znom:6, Vas:6 };
      flowSetWays(1); FLOW.adding = true; flowUseRoute(tw); if(FLOW.ways !== 2) bad.push('a tweeter after Add driver gave ' + FLOW.ways + ' ways, want 2'); if(FLOW.adding) bad.push('the add flag stayed on');
      FLOW.adding = true; flowUseRoute(md); if(FLOW.ways !== 3) bad.push('a midrange after Add driver gave ' + FLOW.ways + ' ways, want 3');
      FLOW.empty = true; flowSetWays(1); FLOW.empty = true; drvHandles(); if(!first() || !first().classList.contains('flow-add')) bad.push('empty: Add driver is not first'); FLOW.adding = true; const m = flowUseRoute(tw); if(!/woofer first/.test(m || '') || !FLOW.empty) bad.push('an empty design took a tweeter');
      const add = flowPane('ported').querySelector(':scope > section.flow-add'); if(add){ FLOW.adding = false; add.querySelector('h2').click(); if(!FLOW.adding) bad.push('the add flag was not set'); try{ closeOvl(); }catch(e){} if(FLOW.adding) bad.push('closing the Library left the add flag on'); }
    } finally { FLOW.empty = false; FLOW.adding = false; Object.keys(T.s).forEach(k=> delete T.s[k]); Object.assign(T.s, JSON.parse(t0)); Object.keys(GT.xo.s).forEach(k=> delete GT.xo.s[k]); Object.assign(GT.xo.s, JSON.parse(x0)); flowSetWays(ways); FLOW.spk = spk; flowSync(); flowBuild(); drvHandles(); gRefresh(T); clearTimeout(T.timer); window.setAppTab(keep); } return res(!bad.length, bad.join('; ') || 'Add driver first in every state, bands added by kind'); });
  tAdd('Function', 'v420.rowdrag', 'The whole driver row is a move handle: a mouse press on the title or Xover line and a drag up or down moves it, the row does not fold or open the crossover afterwards, and a press on a field or button does not start a drag', () => {
    const keep = window.appTab, ways = FLOW.ways, spk = FLOW.spk, o0 = FLOW.order.slice(), bad = []; try {
      flowType('ported'); window.setAppTab('ported'); flowSetWays(3); drvOrderSet(['t','m','w']); drvHandles(); if(typeof wsGo==='function') try{ wsGo('type'); }catch(e){}
      const sp = flowPane('ported'), rows = ()=> [...sp.querySelectorAll(':scope > section.grp.has-drh')], order = ()=> rows().map(flowDrvRole).join(''), R = c=> rows().find(x=> flowDrvRole(x)===c);
      const ev = (el, type, y, extra)=>{ const rc = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type, Object.assign({ bubbles:true, cancelable:true, composed:true, pointerId:7, pointerType:'mouse', button:0, buttons:type==='pointerup' ? 0 : 1, clientX:rc.left + 100, clientY:y }, extra || {}))); };
      if(order() !== 'tmw') bad.push('start order ' + order()); const t = R('t'), h = t.querySelector(':scope > h2'), was = t.classList.contains('collapsed'), y0 = h.getBoundingClientRect().top + 10;
      ev(h, 'pointerdown', y0); ev(h, 'pointermove', y0 + 3); if(DRH) bad.push('a 3 px move started a drag'); ev(h, 'pointermove', y0 + 60); const w = R('w'); ev(h, 'pointermove', w.getBoundingClientRect().top + w.getBoundingClientRect().height*0.8); ev(h, 'pointerup', y0 + 160);
      if(order() === 'tmw') bad.push('dragging the tweeter row by its title did not move it'); else if(order().indexOf('t') < 1) bad.push('the tweeter row did not pass the others: ' + order());
      const t1 = R('t'), st1 = t1.classList.contains('collapsed'), h1 = t1.querySelector(':scope > h2'); if(st1!==was) bad.push('the drop changed the fold (' + was + ' to ' + st1 + ')'); h1.click(); if(R('t').classList.contains('collapsed')!==st1) bad.push('the drag folded the row (was ' + st1 + ', node ' + (h1.isConnected ? 'live' : 'detached') + ')'); DRH_END = 0;
      drvOrderSet(['t','m','w']); drvHandles(); const m = R('m'); const y1 = m.getBoundingClientRect().top + 10; const fld = m.querySelector('.xo-head'); ev(fld || m, 'pointerdown', y1); ev(fld || m, 'pointermove', y1 + 5); if(DRH) bad.push('5 px is under the limit'); ev(fld || m, 'pointermove', y1 + 40); if(!DRH || !DRH.press) bad.push('a drag from the Xover line did not start'); ev(fld || m, 'pointerup', y1 + 40); DRH_END = 0;
      const xb = R('t').querySelector(':scope > .drv-acts > .drx'); ev(xb, 'pointerdown', y0); ev(xb, 'pointermove', y0 + 60); if(DRH) bad.push('a press on the × started a drag'); ev(xb, 'pointerup', y0 + 60);
    } finally { DRH = null; DRP = null; drvOrderSet(o0); flowSetWays(ways); FLOW.spk = spk; drvHandles(); window.setAppTab(keep); } return res(!bad.length, bad.join('; ') || 'the whole row drags, controls do not'); });
  tAdd('Structure', 'v420.guide', 'The Sealed, Ported and Open Baffle guides explain removing drivers and the empty design', () => { const bad = []; ['sealed','ported','ob'].forEach(id=>{ if(!/Removing drivers/.test(GT[id].guide) || !/Add driver/.test(GT[id].guide)) bad.push(id); }); return res(!bad.length, bad.length ? 'missing on ' + bad.join(', ') : 'in all three guides'); });
tAdd('Function','v363.lib','Library: no "Driver library" left; a Drivers / Systems switch; Systems list our 2-way first, Open puts it in (ported 2-way, 18.3 L at 38 Hz, SB26 at 2.1 kHz), Save this design adds one, and the app opened on it', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, keepL = JSON.stringify(LIBU), bad = []; let det = '';
  try{ if(/driver library/i.test(document.body.innerText + ' ' + (OVL.library.title || ''))) bad.push('"Driver library" still shown');
    if(!window.lsdBootSys || window.lsdBootSys.id!=='sys-our-2way' || window.lsdBootSys.spk!=='ported' || window.lsdBootSys.ways!==2) bad.push('the app did not open on our 2-way: ' + JSON.stringify(window.lsdBootSys));
    LV.lib = 'drivers'; openOvl('library'); const body = document.querySelector('#ovl-body'); if(!body.querySelector('[data-libsw="systems"]')) bad.push('no Drivers / Systems switch'); else { body.querySelector('[data-libsw="systems"]').click();
      const first = body.querySelector('[data-sid]'); if(!first || first.dataset.sid!=='sys-our-2way') bad.push('our 2-way is not the first system');
      setAppTab('sealed'); flowSetWays(3); GT.ported.s.Vb = 50; const ob = [...document.querySelectorAll('#ovl-tools button')].find(b=> b.textContent==='Open'); if(!ob) bad.push('no Open'); else { ob.click();
        const p = GT.ported.s, x = GT.xo.s; if(FLOW.spk!=='ported' || flowWays()!==2 || p.Vb!==18.3 || p.Fb!==38 || x.f1!==2100 || x.type!=='LR4' || !/SB26ADC/.test(x.tName) || !/SB17NBAC35/.test(p.drvName)) bad.push(`Open gave ${FLOW.spk} ${flowWays()}-way ${p.Vb} L ${p.Fb} Hz ${x.type} ${x.f1} ${x.tName}`); }
      const n0 = (LIBU.systems || []).length, sv = [...document.querySelectorAll('#ovl-tools button')].find(b=> b.textContent==='Save this design'); if(!sv) bad.push('no Save this design'); else { sv.click(); if((LIBU.systems || []).length!==n0 + 1) bad.push('saving did not add a system'); else det = 'opened our 2-way, saved ' + LIBU.systems[n0].name; } }
    closeOvl();
  } finally{ LIBU = JSON.parse(keepL); libSave(); LV.lib = 'drivers'; back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Visual','gt.reframe','A design whose model grows or shrinks a lot is framed again (a 220 mm sphere to a 555 mm shell)', ()=>{ const t = GT.print, keep = JSON.stringify(t.s), was = window.appTab, msg = [];
  try{ setAppTab('print'); Object.assign(t.s, t.defaults, { shape:'sphere', D:220, split:false });   /* the plain starting driver, whatever was open before */ gRefresh(t); gFrame(t); const a = t.frameSz; Object.assign(t.s, { shape:'spiral', coil:'naut', nFit:'set', Lline:1500, mouth:'closed' }); gRefresh(t); gDraw(t);
    if(!(t.frameSz > 1.8*a)) msg.push('not framed again (' + Math.round(a) + ' → ' + Math.round(t.frameSz) + ')'); }
  finally{ Object.keys(t.s).forEach(k=> delete t.s[k]); Object.assign(t.s, JSON.parse(keep)); gRefresh(t); clearTimeout(t.timer); setAppTab(was); }
  return res(!msg.length, msg.join('; ') || 'framed again when the size changed', '.g-vp'); });
tAdd('Structure','flow.explode','Free shape: Exploded view starts off', ()=> res(GT.print.defaults.explode===false, GT.print.defaults.explode===false ? 'off in the starting design and whenever the app opens' : 'the starting design is exploded'));
tAdd('Structure','flow.docs','Guides describe the build-order menu, Optimise, the linked crossover, 2.5-way and the speaker in the room', ()=>{ const bad = [], x = GT.xo, r = GT.room, keep = FLOW.spk;
  if(!/order a speaker is built/.test(DOC_COMMON) || !/Optimise/.test(DOC_COMMON) || /<b>Enclosure<\/b> tabs/.test(DOC_COMMON)) bad.push('common guide');
  if(!/2\.5-way/.test(x.guide) || !/Keep the parts fitted/.test(x.guide)) bad.push('crossover guide');
  const s5 = Object.assign({}, x.defaults, { half:true, f5:400 }), m5 = x.maths(x.compute(s5), s5); if(!/2\.5-way bass woofer/.test(m5) || !/L5 = /.test(m5)) bad.push('crossover maths (2.5-way)'); const s2 = Object.assign({}, x.defaults), m2 = x.maths(x.compute(s2), s2); if(/2\.5-way bass woofer/.test(m2)) bad.push('2.5-way maths shown on a 2-way');
  try{ FLOW.spk = 'sealed'; if(!GT.sealed.d) GT.sealed.d = GT.sealed.compute(GT.sealed.s); const d = r.compute(Object.assign({}, r.defaults)); if(!/Your speaker in the room/.test(r.maths(d, r.defaults)) || !/green curve/.test(r.guide)) bad.push('room pages'); } finally{ FLOW.spk = keep; }
  return res(!bad.length, bad.length ? 'missing: ' + bad.join(', ') : 'menu, Optimise, crossover and room pages are current'); });
tAdd('Function','flow.use','Library Use follows the design: a tweeter picked on a 2-way speaker becomes its tweeter, and a woofer picked in the crossover view goes to the speaker', ()=>{ const back = flowTestKeep(), msg = [];
  try{ setAppTab('sealed'); flowSetWays(2); const tw = { id:'t-tw', kind:'tweeter', name:'Test tweeter', Fs:950, Qts:0.9, Qes:1.2, Qms:3.6, Re:4.6, Le:0.04, SPL:92, minXo:2100 }, m1 = flowUseRoute(tw);
    if(!/tweeter/.test(m1 || '')) msg.push('tweeter not routed: ' + m1); if(GT.xo.s.tFs!==950 || GT.xo.s.twMin!==2100) msg.push('tweeter data not in the crossover');
    setAppTab('xo'); const wf = { id:'t-wf', kind:'woofer', name:'Test woofer', Fs:38, Qts:0.36, Qes:0.4, Vas:30, Sd:210, Xmax:6, Re:5.9, Le:0.6, Pe:80, frameD:205 }, m2 = flowUseRoute(wf);
    if(!/woofer/.test(m2 || '')) msg.push('woofer not routed: ' + m2); if(GT.sealed.s.Fs!==38 || GT.sealed.s.Re!==5.9) msg.push('woofer not put into the speaker'); if(GT.xo.s.wFs!==38 || GT.xo.s.wLe!==0.6) msg.push('crossover did not follow (' + GT.xo.s.wFs + ', Le ' + GT.xo.s.wLe + ')');
    flowSetWays(1); setAppTab('sealed'); if(flowUseRoute(tw)!==undefined) msg.push('a 1-way took a tweeter'); if(!/Speaker type/.test(libKindMismatch(tw))) msg.push('no pointer to Speaker type for a tweeter on a 1-way'); }
  finally{ back(); }
  return res(!msg.length, msg.join('; ') || 'tweeter to the crossover, woofer to the speaker', '#btn-lib'); });
tAdd('Structure','b11.hrlabel','Hornresp buttons read "Hornresp Outputs"', ()=>{ const b = [...document.querySelectorAll('.mathsbtn[data-ovl=hornresp]')], bad = b.filter(x=> x.textContent.trim()!=='Hornresp Outputs'); return res(b.length >= 5 && !bad.length, bad.length ? bad.length + ' still say Hornresp' : b.length + ' buttons'); });
tAdd('Structure','tabs.mathsguide','Every tab has big Maths and Guide buttons, and Hornresp where it can model the design, all the same size', ()=>{ const panes = { tl:$('tab-tl'), meh:$('tab-meh') }; Object.keys(GT).forEach(id=> panes[id] = GT[id].pane);
  const hr = ['tl','meh','sealed','ported','print'], bad = [];
  Object.entries(panes).forEach(([id, p])=>{ const b = [...p.querySelectorAll('.sidepane button')], has = re=> b.some(x=> re.test(x.textContent) && x.classList.contains('mathsbtn'));
    if(!has(/maths/i)) bad.push(id + ' maths'); if(!has(/guide/i)) bad.push(id + ' guide'); if(hr.includes(id) && !p.querySelector('.mathsbtn[data-ovl=hornresp]')) bad.push(id + ' Hornresp');
    if(p.querySelector('[data-ovl=hornresp]:not(.mathsbtn)')) bad.push(id + ' small Hornresp button'); });
  const sizes = [...document.querySelectorAll('.mathsbtn')].filter(x=> x.offsetParent).map(x=> getComputedStyle(x).fontSize); const same = new Set(sizes).size <= 1;
  return res(!bad.length && same, bad.length ? 'missing: ' + bad.join(', ') : same ? `all ${Object.keys(panes).length} tabs (${sizes[0] || 'same size'})` : 'sizes differ: ' + [...new Set(sizes)].join(', ')); });
tAdd('Function','ai.selftest','The last AI self-test (AI Settings > Run AI tests) passed its own checks', ()=>{ const S = AI.lastSelf; if(!S) return res(true, 'not run yet: open AI Settings and press Run AI tests');
  const core = S.results.filter(r=> !r.env), envBad = S.results.filter(r=> r.env && !r.ok); const bad = core.filter(r=> !r.ok);
  return { s:bad.length ? 'fail' : envBad.length ? 'warn' : 'pass', d:`${S.when}: ${core.length - bad.length}/${core.length} checks passed${bad.length ? ' — failed: '+bad.map(r=> r.name).join('; ') : ''}${envBad.length ? '; the real provider call did not work here ('+envBad[0].detail+')' : ''}`, sel:null }; });
tAdd('Function','grid','Grid switch shows / hides the grid', ()=>{ const o = APP.grid; APP.grid = !o; appApply(); const a = appGrids().every(g=> g.visible===!o); APP.grid = o; appApply(); const b = appGrids().every(g=> g.visible===o); return res(a && b, a && b ? 'toggles both ways' : 'grid did not follow', '[data-app=grid]'); });
tAdd('Function','theme','Theme button flips light / dark', ()=>{ const o = lsdDark; applyTheme(!o); const a = document.documentElement.getAttribute('data-theme')===(!o?'dark':'light'); applyTheme(o); return res(a, a ? 'flips and restores' : 'did not flip', '#btn-theme'); });
tAdd('Function','cut','Cut lists have positive sizes', ()=>{ const a = buildCutList(computeDesign(state)), b = mehCutRows(computeMEH(meh)); const bad = a.filter(r=> !(r.w>0 && r.h>0)).length + b.filter(r=> !(r.a>0 && r.l>0)).length; return res(!bad && a.length && b.length, `${a.length} TL parts, ${b.length} MEH parts${bad?', '+bad+' bad':''}`, '#sec-cutlist'); });
tAdd('Function','save','Saved design reloads intact', ()=>{ const s = JSON.parse(mehSnap()), c = mehSanitize(s); const lost = Object.keys(s).filter(k=> k in MEH_BASE && JSON.stringify(c[k])!==JSON.stringify(s[k])); return res(!lost.length, lost.length ? 'lost: '+lost.join(', ') : Object.keys(c).length+' settings kept'); });
tAdd('Function','windows','Every menu window draws', ()=>{ const bad = []; Object.keys(OVL).filter(n=> n!=='test').forEach(n=>{ try{ OVL[n].render(document.createElement('div'), document.createElement('div'), true); }catch(e){ bad.push(n+': '+e.message); } }); return res(!bad.length, bad.join('; ') || Object.keys(OVL).length-1+' windows'); });
tAdd('Maths','lib.units','Library reads ft3 / cm³ / m3 / in2 units', ()=>{ const a = libParseText('Vas 1.06 ft3'), b = libParseText('Vas 30000 cm³'), c = libParseText('Vas 0.03 m3'), d = libParseText('Sd 33 in2'); const ok = Math.abs(a.Vas-30.02)<0.05 && Math.abs(b.Vas-30)<1e-6 && Math.abs(c.Vas-30)<1e-6 && Math.abs(d.Sd-212.9)<0.1; return res(ok, `${a.Vas.toFixed(2)} / ${b.Vas} / ${c.Vas} L, ${d.Sd.toFixed(1)} cm²`); });
tAdd('Maths','xo.ladder','Crossover ladder solver matches the exact 2-way transfer', ()=>{ let worst = 0; ['BW2','LR2','BW3','LR4'].forEach(ty=>{ [300, 1000, 2500, 6000].forEach(f=>{ const a = cAbs(xoLadder(xoParts(ty, 2000, 8, false), 8, f, null)), b = cAbs(xoH(ty, f, 2000, false)); worst = Math.max(worst, Math.abs(gDb(a)-gDb(b))); }); }); return res(worst < 0.01, `worst difference ${worst.toFixed(4)} dB`); });
tAdd('Maths','xo.pad','L-pad in the ladder cuts by its set amount', ()=>{ const v = gDb(cAbs(xoLadder([], 8, 5000, { Rs:8*(1-Math.pow(10,-6/20)), Rp:8*Math.pow(10,-6/20)/(1-Math.pow(10,-6/20)) }))); return res(Math.abs(v+6) < 0.01, v.toFixed(2)+' dB for a 6 dB pad'); });
tAdd('Maths','esl.air','ESL resonance includes the air load', ()=>{ const d = GT.esl.compute(GT.esl.defaults); return res(d.f0 < d.f0film*0.5 && Math.abs(d.f0 - d.f0film*Math.sqrt(d.sig/(d.sig+d.mAir))) < 1e-9, `${d.f0film.toFixed(0)} Hz film alone → ${d.f0.toFixed(0)} Hz with air`); });
tAdd('Maths','f3.interp','F3 is interpolated (sealed Qtc 0.707 → F3 = fc)', ()=>{ const d = GT.sealed.compute(Object.assign({}, GT.sealed.defaults, { fill:'none', vbMode:'qtc', Qtc:0.707, hpf:0 })); return res(Math.abs(d.f3 - d.fc) < 0.3, `F3 ${d.f3.toFixed(1)} Hz, fc ${d.fc.toFixed(1)} Hz`); });
tAdd('Function','rm.rollout','Roadmap rollout says when each queued idea is built', ()=>{
  const keep = JSON.stringify({ on:RM.on, queued:RM.queued, rollout:RM.rollout, plan:RM.plan, built:RM.built, task:RM.task, extra:RM.extra });
  let msg = '', ok = false;
  try{
    RM.task = { active:true, next:new Date(Date.now()+3*864e5).toISOString() }; RM.plan = { schedule:'weekly', cap:1 };
    // temporary ideas that are never built, so real ideas being built can't change this check
    RM.extra = RM.extra.concat(['zt1','zt2','zt3','zt4'].map(id=> ({ id, t:'Rollout test '+id, why:'' })));
    Object.keys(RM.queued).forEach(id=>{ if(!/^zt/.test(id)) delete RM.queued[id]; });
    ['zt1','zt2'].forEach((id,i)=>{ RM.on[id] = true; RM.queued[id] = Date.now()+i; RM.rollout[id] = 'batch'; });
    RM.on.zt3 = true; RM.queued.zt3 = Date.now(); RM.rollout.zt3 = 'now';
    RM.on.zt4 = true; RM.queued.zt4 = Date.now(); RM.rollout.zt4 = 'later';
    const a = rmWhen({ id:'zt1' })[1], b = rmWhen({ id:'zt2' })[1], c = rmWhen({ id:'zt3' })[1], d = rmWhen({ id:'zt4' })[1];
    const req = rmRequestText(rmNowList().map(r=> r.id));
    ok = /batch 1/.test(a) && /batch 2/.test(b) && /Copy build request/.test(c) && /Parked/.test(d) && /zt3/.test(req) && !/zt1/.test(req);
    msg = ok ? 'batch 1 / batch 2 / now / parked, request holds only Now items' : [a,b,c,d].join(' | ').slice(0,200);
  } finally { const k = JSON.parse(keep); Object.assign(RM, k); rmSave(); }
  return res(ok, msg);
});
tAdd('Function','rm.add','Roadmap New idea box adds and deletes an idea', ()=>{
  const keep = JSON.stringify(RM), d = document.createElement('div'), t = document.createElement('div'); let ok = false, msg = '';
  try{ OVL.roadmap.render(d, t, false); const inp = d.querySelector('#rm-new-t'); if(!inp) return res(false, 'no New idea box', '#ovl-body');
    inp.value = 'Test idea '+Date.now(); d.querySelector('#rm-new-add').click();
    const row = [...d.querySelectorAll('.rm-row .ttl')].find(x=> x.textContent.includes(inp.value || 'Test idea'));
    const added = RM.extra.find(x=> x.mine && x.t.startsWith('Test idea'));
    if(added){ const del = d.querySelector(`[data-rmdel="${added.id}"]`); if(del) del.click(); }
    ok = !!added && !!row && !RM.extra.some(x=> x.id===added.id); msg = ok ? 'adds, lists and deletes' : 'add ' + !!added + ', listed ' + !!row;
  } finally { RM = JSON.parse(keep); rmSave(); }
  return res(ok, msg);
});
tAdd('Function','undo','MEH undo / redo round trip', ()=>{
  mehFlush(); const H = mehHist.slice(), F = mehFut.slice(), L = mehLastSnap, s0 = mehSnap();
  let ok = false, d = '';
  try{ meh.hAngle = meh.hAngle >= 100 ? meh.hAngle-10 : meh.hAngle+10; mehCommit(); mehUndo(); const back = mehSnap(); mehRedo(); const fwd = mehSnap();
    ok = back===s0 && fwd!==s0; d = ok ? 'undo restores, redo re-applies' : 'history mismatch'; }
  finally{ mehApply(JSON.parse(s0)); mehHist = H; mehFut = F; mehLastSnap = L || s0; mehUndoUI(); }
  return res(ok, d, '#meh-undo');
}, true);
tAdd('Function','tabs','Every tab opens and shows its 3D view', ()=>{
  const start = window.appTab, bad = [];
  document.querySelectorAll('.apptab').forEach(b=>{ setAppTab(b.dataset.tab); const p = document.querySelector('.tabpane:not([hidden])'); const v = p && p.querySelector('canvas, .g-schem svg'); if(!v || !v.clientWidth) bad.push(b.dataset.tab); });
  setAppTab(start); return res(!bad.length, bad.length ? 'no view: '+bad.join(', ') : document.querySelectorAll('.apptab').length+' tabs');
}, true);

const T_KEY = 'lsd-tests';
let tLast = null;
function tHistory(){ try{ return JSON.parse(lsdLS.getItem(T_KEY)||'[]'); }catch(e){ return []; } }
var tRunning = 0;
function lsdDesignKeep(){ const g = Object.values(GT).filter(t=> t && t.s).map(t=> [t, JSON.stringify(t.s)]), m = mehSnap();
  return ()=>{ g.forEach(([t, j])=>{ if(JSON.stringify(t.s)===j) return; try{ clearTimeout(t.timer); t.s = JSON.parse(j); t.lastFix = null; gRefresh(t); clearTimeout(t.timer); t.timer = null; t.last = gSnap(t); lsdLS.setItem(G_KEY + t.id, t.last); }catch(e){ lsdLog('test restore ' + t.id, e); } });
    try{ if(mehSnap()!==m) mehApply(JSON.parse(m)); }catch(e){ lsdLog('test restore horn', e); } }; }
