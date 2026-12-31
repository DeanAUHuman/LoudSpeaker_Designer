  return res(!bad.length, bad.join('; ') || `60 %: even sf ${gFix(se, 3)}, falling to 30 % at the mouth sf ${gFix(sg, 3)}; line ${Math.round(de.lineLength)} → ${Math.round(dg.lineLength)} mm`); });
tAdd('Function','v377.gradui','TL Stuffing → Fill at the mouth end: the slider sets it, the note and the checks say how the fill is spread, and the fill in the model thins toward the mouth', ()=>{ const keep = { sd:state.stuffingDensity, sm:state.stuffMouth, tab:window.appTab }, bad = []; let det = '';
  try{ setAppTab('tl'); state.stuffingDensity = 60; state.stuffMouth = 100; refresh(); const d1 = computeDesign(state), n1 = buildStuffingFill(d1);
    const el = $('stuffmouth'); if(!el) bad.push('no slider'); else { el.value = 40; el.dispatchEvent(new Event('input', { bubbles:true })); el.dispatchEvent(new Event('change', { bubbles:true })); }
    if(state.stuffMouth!==40) bad.push('the slider did not set it (' + state.stuffMouth + ')'); if(!/40%/.test(($('v-stuffmouth') || {}).textContent || '')) bad.push('no readout');
    const d2 = computeDesign(state); updateStuffingNote(d2); if(!/falls off along the line to 40%/.test($('stuffing-note').textContent)) bad.push('the note does not say');
    if(!tlChecks(d2).some(x=> /falling to 40%/.test(x[1]))) bad.push('the checks do not say'); const n2 = buildStuffingFill(d2), cnt = g=>{ let c = 0; g.traverse(o=>{ if(o.geometry && o.geometry.attributes.position) c += o.geometry.attributes.position.count; }); return c; };
    if(!(cnt(n2) < cnt(n1))) bad.push(`the model fill did not thin (${cnt(n1)} → ${cnt(n2)})`); det = `fill points ${cnt(n1)} → ${cnt(n2)}, note and checks updated`; }
  finally{ state.stuffingDensity = keep.sd; state.stuffMouth = keep.sm; try{ tlSyncUI(); }catch(e){} refresh(); setAppTab(keep.tab); }
  return res(!bad.length, bad.join('; ') || det, '#stuffmouth'); });
tAdd('Maths','v377.sanity','Driver data sanity: Fs, Vas and Sd must give a sensible moving mass, and Qts cannot be above Qes; the starting drivers pass', ()=>{ const bad = [], good = { Fs:32, Qts:0.35, Qes:0.4, Vas:60, Sd:330 };
  if(drvSanity(good).length) bad.push('a good driver flagged'); if(!drvSanity(Object.assign({}, good, { Vas:60*28.32 })).length) bad.push('Vas in the wrong units not flagged'); if(!drvSanity(Object.assign({}, good, { Vas:0.06 })).length) bad.push('Vas in m³ not flagged');
  if(!drvSanity(Object.assign({}, good, { Qts:0.5, Qes:0.4 })).some(x=> /Qes/.test(x[1]))) bad.push('Qts above Qes not flagged');
  ['sealed','ported'].forEach(id=>{ if(drvSanity(GT[id].defaults).length) bad.push(id + ' starting driver flagged'); }); try{ if(drvSanity(tlDrvSrc()).length) bad.push('the TL driver flagged'); }catch(e){ bad.push('TL: ' + e.message); }
  return res(!bad.length, bad.join('; ') || 'good driver passes; wrong Vas units and Qts > Qes are caught; the starting drivers pass'); });
tAdd('Function','v377.tlfit','TL: a low-Qts driver is flagged with its EBP and what it suits, and "Which box suits my driver?" reads the line\'s own driver', ()=>{ const keep = { q:state.qts, tab:window.appTab }, bad = []; let det = '';
  try{ setAppTab('tl'); state.qts = 0.2; refresh(); const n = tlChecks(computeDesign(state)), w = n.find(x=> /low for a transmission line/.test(x[1]));
    if(!w || w[0]!=='warn' || !/EBP \d+/.test(w[1]) || !(w[2] && /which box/i.test(w[2][0]))) bad.push('no low-Qts warning with a way out');
    const src = recSrc(); if(!(src.Fs===+state.fs && src.Qts===0.2)) bad.push('Which box reads another driver (' + src.Fs + ', ' + src.Qts + ')');
    state.qts = 0.4; refresh(); if(tlChecks(computeDesign(state)).some(x=> /low for a transmission line/.test(x[1]))) bad.push('Qts 0.4 flagged'); det = 'Qts 0.2 flagged with EBP; 0.4 not; Which box uses the line\'s driver'; }
  finally{ state.qts = keep.q; try{ tlSyncUI(); }catch(e){} refresh(); setAppTab(keep.tab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Visual','v378.cell','The kind of box is written in the top bar on every step and screen, whole, with the bands beside or under it (v0.531: phones too, no cell of its own over the model)', ()=>{ const keepTab = window.appTab, bad = [], h = $('hsum'); let n = 0;
  try{ ['ported','tl','ob','meh','xo','room'].forEach(id=>{ setAppTab(id); lsdHead.fit(true); const b = h.querySelector('b'), hd = document.querySelector('header').getBoundingClientRect(); n++; if(!b || !b.textContent.trim() || !b.offsetWidth) return bad.push(id + ': no name'); const r = b.getBoundingClientRect(); if(r.left < 0 || r.right > innerWidth || r.top < hd.top - 1 || r.bottom > hd.bottom + 1) bad.push(id + ': outside the top bar'); if(!$('hsum').closest('header') || document.getElementById('hs-cell')) bad.push(id + ': not in the top bar'); if(h.scrollWidth > h.clientWidth + 1 && !document.querySelector('header').classList.contains('hd-x')) bad.push(id + ': cut off, ' + h.textContent); }); }
  finally{ setAppTab(keepTab); lsdHead.fit(true); }
  return res(!bad.length, bad.join('; ') || n + ' steps', '#hsum'); });
tAdd('Function','v378.slot','Ported: switching to a slot sizes it to the box (full inside width, short enough to leave room behind it, at least 12 mm high); a slot longer than the box gets a Fit the slot fix', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); const t = GT.ported, s0 = JSON.stringify(t.s); Object.assign(t.s, { pType:'round', sH:50, sW:0 }); gRefresh(t); clearTimeout(t.timer); const v0 = t.d.vel;
    const b = t.pane.querySelector('.seg[data-gseg="pType"] button[data-v="slot"]'); if(!b) bad.push('no Slot button'); else b.click(); clearTimeout(t.timer); gRefresh(t); clearTimeout(t.timer);
    const d = t.d, L = d.Lp*10; if(t.s.pType!=='slot') bad.push('not a slot');
    if(t.s.sW!==0) bad.push('the slot is not wall to wall'); if(t.s.sFold ? lsdSlots(t.s, d.box, d).over : !(L <= 0.8*d.box.d + 6)) bad.push(`slot ${Math.round(L)} mm long in a ${Math.round(d.box.d)} mm deep box`); if(!(t.s.sH >= 12)) bad.push('slot thinner than 12 mm');
    if(t.notes(d, t.s).some(x=> /longer than the box/.test(x[1]))) bad.push('still flagged as too long');
    const o = Object.assign({}, t.s, { sH:50, sW:0, sFold:false }), n = t.notes(t.compute(o), o).find(x=> /longer than the box/.test(x[1])); if(!n || !n[2] || !/Fit the slot/.test(n[2][0])) bad.push('no Fit the slot fix'); else { n[2][1](o); const d2 = t.compute(o); if(o.sFold ? lsdSlots(o, d2.box, d2).over : !(d2.Lp*10 <= 0.8*d2.box.d + 6)) bad.push('the fix did not fit it'); }
    det = `slot ${t.s.sW || Math.round(d.box.w)} × ${t.s.sH} mm, ${Math.round(L)} mm long in ${Math.round(d.box.d)} mm; air ${gFix(v0, 1)} → ${gFix(d.vel, 1)} m/s`;
    t.s = JSON.parse(s0); gRefresh(t); clearTimeout(t.timer); }
  finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det, '.seg[data-gseg="pType"]'); });
tAdd('Maths','v379.zmafit','Library impedance fit: a sweep from 1 Hz with a lossy voice coil (Le plus R2 ∥ L2, as DATS measures) fits back within 2 % with Re read from the flat part; test-lead resistance comes off Re and Qes; the file name becomes the driver name', ()=>{ const bad = [], P = { Re:6.2, Fs:160, Qms:2.8, Qes:1.8, Le:0.04, L2:0.35, R2:3.4 };
  const txt = gLog(1, 20000, 340).map(f=>{ const z = zmaModel(P, f); return f.toFixed(3) + '\t' + Math.hypot(z[0], z[1]).toFixed(4) + '\t' + (Math.atan2(z[1], z[0])*180/Math.PI).toFixed(3); }).join('\n'), a = zmaFit(zmaParse(txt));
  ['Re','Fs','Qms','Qes','Le'].forEach(k=>{ if(!a || Math.abs(a[k]/P[k] - 1) > 0.02) bad.push(k + ' ' + (a && gFix(a[k], 3))); }); if(a && !(a.ReFlat && a.model==='lossy' && a.rms < 0.01)) bad.push(`model ${a.model}, Re from the flat part ${a.ReFlat}, error ${a.rms}`);
  const L = a ? zmaLeads(a, 0.5) : null; if(!L || Math.abs(L.Re - (a.Re - 0.5)) > 1e-9 || Math.abs(L.Qes - a.Qes*(a.Re - 0.5)/a.Re) > 1e-9 || L.Fs!==a.Fs || L.Qms!==a.Qms || Math.abs(1/L.Qts - 1/L.Qes - 1/L.Qms) > 1e-9) bad.push('leads');
  if(zmaLeads(a || P, 0)!==(a || P)) bad.push('no leads changed it');
  if(zmaName('VIFA_TC9FD_18-08.zma')!=='VIFA TC9FD 18-08' || zmaName('9500bd96-VIFA_TC9FD_18-08.zma')!=='VIFA TC9FD 18-08' || zmaName('impedance.zma')!=='') bad.push('names');
  return res(!bad.length, bad.join('; ') || `Re ${gFix(a.Re, 3)}, Fs ${gFix(a.Fs, 1)}, Qms ${gFix(a.Qms, 2)}, Qes ${gFix(a.Qes, 2)}, Le ${gFix(a.Le, 3)} mH (${a.model}, error ${(100*a.rms).toFixed(2)} %); 0.5 Ω leads → Re ${gFix(L.Re, 2)}, Qes ${gFix(L.Qes, 2)}`); });
tAdd('Function','v379.zmaui','Library → Load → impedance sweep (Dean\'s VIFA_TC9FD_18-08.zma case): Fit names the driver from the file, takes off the test leads, keeps a typed Sd, labels every value as fitted from the file and says how to save it', ()=>{ const K = ['mode','importRows','reviewOk','zma1','zma2','zma1Name','zmaM','zmaSd','zmaRl','zmaMsg'], keep = {}, prev = ovlCur, bad = []; K.forEach(k=> keep[k] = LV[k]); let det = '';
  try{ const P = { Re:6.7, Fs:163, Qms:2.8, Qes:1.85, Le:0.04, L2:0.35, R2:3.4 }; LV.mode = 'import'; LV.importRows = null; LV.zma2 = null; LV.zmaM = ''; LV.zmaSd = '36.3'; LV.zmaRl = '0.5'; LV.zmaMsg = ''; LV.zma1Name = 'VIFA_TC9FD_18-08.zma';
    LV.zma1 = zmaParse(gLog(1, 20000, 300).map(f=>{ const z = zmaModel(P, f); return f + ' ' + Math.hypot(z[0], z[1]) + ' ' + Math.atan2(z[1], z[0])*180/Math.PI; }).join('\n')); openOvl('library');
    const b = $('ovl-body'); if(!b.querySelector('#lib-zmarl')) bad.push('no test-lead box'); const fit = b.querySelector('[data-lact=zmafit]'); if(!fit || fit.disabled) bad.push('no Fit'); else { const br = b.getBoundingClientRect(), fr = fit.getBoundingClientRect(); if(fr.right > br.right + 1 || fr.left < br.left - 1) bad.push('the Fit button is outside the window'); fit.click(); }
    const r = LV.importRows && LV.importRows[0] && LV.importRows[0].rec; if(!r) bad.push('no driver to review'); else {
      if(r.brand!=='VIFA' || r.model!=='TC9FD 18-08') bad.push(`named ${r.brand} / ${r.model}`); if(Math.abs(r.Re - 6.2) > 0.05) bad.push('Re ' + r.Re + ' (leads not taken off)'); if(r.Sd!==36.3) bad.push('Sd ' + r.Sd);
      if(!['Re','Fs','Qms','Qes','Le'].every(f=> r.ev && r.ev[f] && /fitted from VIFA_TC9FD_18-08\.zma/.test(r.ev[f].label))) bad.push('values not labelled as fitted');
      const labs = [...$('ovl-body').querySelectorAll('.rv-lab')].filter(x=> /fitted from/.test(x.textContent)).length; if(labs < 5) bad.push('review shows ' + labs + ' fitted labels'); det = `${r.brand} ${r.model}: Re ${r.Re}, Fs ${r.Fs}, Qts ${r.Qts}, Sd ${r.Sd}`; }
    if(!/Save to library/.test(LV.zmaMsg) || /press Add/.test(LV.zmaMsg) || !/Vas/.test(LV.zmaMsg)) bad.push('message: ' + LV.zmaMsg); }
  finally{ K.forEach(k=> LV[k] = keep[k]); if(prev) openOvl(prev); else closeOvl(); }
  return res(!bad.length, bad.join('; ') || det, '#ovl-body .ls-import'); });
tAdd('Function','xomenu.rows','Crossover step: the woofer has the same row buttons as the tweeter, Wiring is in each driver\'s Xover menu, and Zobel and Baffle step are separate sections', ()=>{ const back = flowTestKeep(), all = tKeepAll(), tab = window.appTab, bad = [];
  try{ flowType('ported'); setAppTab('ported'); flowSetWays(2); setAppTab('xo'); gRefresh(GT.xo); clearTimeout(GT.xo.timer); drvHandles(); const P = flowPane('xo'), w = P.querySelector(':scope > section.flow-link.flow-sub');
    if(!w || !w.querySelector(':scope > .drv-acts')) bad.push('no buttons on the woofer row'); window.xoConOpen.add('W'); window.xoConPaint(); if(!P.querySelector('[data-xo="xoWire"]')) bad.push('no Wiring in the Xover menu'); window.xoConOpen.delete('W'); window.xoConPaint();
    ['Impedance correction','Baffle step'].forEach(h=>{ if(!GT.xo.sections.some(x=> x.h===h)) bad.push('no ' + h); });
  } finally { all(); back(); setAppTab(tab); }
  return res(!bad.length, bad.join('; ') || 'woofer buttons, wiring row, two sections'); });
tAdd('Structure','v380.layout','Settings panel (v3.80): every setting of every tab is placed in a section; Ported reads Material (with Board thickness), Box, Port, Lining, Bracing, Cut-outs, Driver positions, then Limits & graph (v0.389; Shape is under Type since v0.535); the crossover is split into Crossover, Woofer position, Impedance & baffle step and Parts', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll();
  try{ Object.keys(GT).forEach(id=>{ const t = GT[id]; if(t.uiLeft && t.uiLeft.length) bad.push(id + ': not placed ' + t.uiLeft.join(', ')); const keys = new Set(); t.sections.forEach(sc=> sc.f.forEach(f=>{ if(keys.has(f.k)) bad.push(id + ': ' + f.k + ' twice'); keys.add(f.k); })); });
    ['Crossover','Woofer position','Impedance correction','Baffle step','Parts'].forEach(h=>{ if(!GT.xo.sections.some(x=> x.h===h)) bad.push('crossover: no ' + h); });
    if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); wsGo('main'); const sp = flowPane('ported'), vis = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.offsetParent), T = vis.map(flowSecT), want = ['Material','Box','Port','Lining','Driver chambers','Bracing','Cut-outs','Driver positions','Wall vibration','Limits & graph'];
    if(T.join()!==want.join()) bad.push('Ported: ' + T.join(', ')); const lab = vis.filter(x=> x.dataset.glab).map(x=> flowSecT(x) + '=' + x.dataset.glab).join(', '); if(lab) bad.push('group names still shown: ' + lab);
    const mat = vis.find(x=> flowSecT(x)==='Material'), tf = sp.querySelector('[data-gf="t"]'); if(!mat || !tf || !mat.contains(tf) || !/Board thickness/.test(tf.textContent)) bad.push('Board thickness not under Material');
    if(sp.querySelector('.ws-lvl') && sp.querySelector('.ws-lvl').offsetParent) bad.push('the Simple / All settings switch still shows'); if(APP.level!=='expert') bad.push('not every setting shows'); }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'every setting placed; Ported in the new order with its group names', '.sidepane'); });
tAdd('Visual','v380.cards','Settings panel (v3.80, v0.388): sections are cards side by side (none indented), an open one holds white cards, and every control sits in one column on the right with its text centred', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); wsGo('main'); const sp = flowPane('ported'); if(!sp.offsetParent) return res(true, 'the panel is folded away at this width'); const secs = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.offsetParent);
    const L = secs.map(x=> Math.round(x.getBoundingClientRect().left)); if(new Set(L).size > 1) bad.push('sections indented: ' + L.join(','));
    const port = secs.find(x=> flowSecT(x)==='Port'), was = port.classList.contains('collapsed'); port.classList.remove('collapsed'); uiSync(sp);
    const cards = port.querySelectorAll(':scope > .gcard:not([hidden])'); if(cards.length < 3) bad.push('Port has ' + cards.length + ' cards');
    const ctl = [...port.querySelectorAll('.field-row > select:not(.seg-hid), .field-row > .numwrap, .field-row > .rowend, .field-row > .readout')].filter(x=> x.offsetParent).map(x=> Math.round(x.getBoundingClientRect().right));
    if(ctl.length < 3 || new Set(ctl).size > 1) bad.push('controls do not line up on the right: ' + ctl.join(','));
    const num = port.querySelector('[data-gf="Dp"] input'); if(!num || getComputedStyle(num).textAlign!=='center') bad.push('numbers are not centred in their box');
    const stray = [...port.querySelectorAll('.field')].filter(f=> f.offsetParent && [...f.children].some(c=> c.matches('select:not(.seg-hid), .seg:not(.seg-hid)') && c.offsetParent)); if(stray.length) bad.push(stray.length + ' control(s) below their name');
    const h = port.querySelector(':scope > h2'); if(getComputedStyle(h).textTransform==='uppercase') bad.push('headings in capitals');
    port.classList.toggle('collapsed', was); det = `${secs.length} sections in line, Port in ${cards.length} cards, ${ctl.length} controls in one column`; }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '#ported-sidebar'); });
tAdd('Maths','v380.lining','Lining (v3.80): 25 mm of felt on the back and sides of an 18.3 L box is about a third of it, making the air act about 5 % bigger with Q_A about 30 (the old Lined setting); fibre makes it act bigger than felt, thicker lining more, bare none, and an old saved Lined design still counts as lined', ()=>{ const bad = [], b = { Vb:18.3, linT:25, linC:'bs' };
  const felt = linModel(Object.assign({ linMat:'felt' }, b)), dac = linModel(Object.assign({ linMat:'dacron' }, b)), thick = linModel(Object.assign({ linMat:'felt' }, b, { linT:50 })), bare = linModel(Object.assign({ linMat:'none' }, b)), old = linModel({ Vb:18.3, lining:'lined', linMat:'none' });
  if(!(Math.abs(felt.gain - 1.05) < 0.005 && Math.abs(felt.Qa - 30) < 1.5)) bad.push(`felt ×${gFix(felt.gain, 3)}, Qa ${gFix(felt.Qa, 1)}`);
  if(!(dac.gain > felt.gain && thick.gain > felt.gain && thick.Qa < felt.Qa)) bad.push('fibre or thickness does not act bigger'); if(bare.on || bare.gain!==1 || isFinite(bare.Qa)) bad.push('bare is not bare'); if(!old.on || old.mat!=='felt') bad.push('an old Lined design is not lined');
  const P = GT.ported, s = Object.assign({}, P.defaults, { linMat:'none' }), d0 = P.compute(s), d1 = P.compute(Object.assign({}, s, { linMat:'dacron', linT:25, linC:'bs' })); if(!(d1.a < d0.a && isFinite(d1.Qa) && d1.lin && d1.lin.on)) bad.push('the box model does not use the lining');
  const s2 = Object.assign({}, s); s2.linMat = 'wool'; P.onSet('linMat', s2, 'none'); if(s2.lining!=='lined') bad.push('the old Lined switch does not follow'); if(!/Lining: 25 mm of Dacron/.test(P.notes(d1, Object.assign({}, s, { linMat:'dacron', linT:25, linC:'bs' })).map(n=> n[1]).join(' '))) bad.push('no lining note');
  if(!/Wall lining[\s\S]*soaks up well above/.test(P.maths(d1, s))) bad.push('the Maths does not show the lining model');
  return res(!bad.length, bad.join('; ') || `felt 25 mm: ×${gFix(felt.gain, 3)}, Qa ${gFix(felt.Qa, 0)}; Dacron ×${gFix(dac.gain, 3)}; felt 50 mm ×${gFix(thick.gain, 3)}`); });
tAdd('Function','v380.dots','Warning dots (v3.80): a check about the port puts an amber dot on the Port heading with the warning at the top of that section, and the Port preset (widest that fits the box) clears it', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); wsGo('main'); const t = GT.ported, sp = flowPane('ported'); Object.assign(t.s, JSON.parse(JSON.stringify(t.defaults)), { pType:'round', Dp:6, Np:1 }); gRefresh(t); clearTimeout(t.timer); flowTags();   // from the starting box, whatever an earlier check left
    const port = [...sp.querySelectorAll(':scope > section.grp')].find(x=> flowSecT(x)==='Port'), dot = port.querySelector(':scope > h2 > .ui-dot'); if(!dot || !/warn|bad/.test(dot.className)) bad.push('no dot on Port'); if(!port.querySelector(':scope > .ui-msg')) bad.push('no warning in the Port section');
    port.classList.remove('collapsed'); uiSync(sp); const row = port.querySelector('.g-presets'); uiPresetLabels(row, UI_PRESETS.ported.Port, t); const pb = port.querySelector('.g-preset:not([hidden])');
    if(!pb || !/Widest port that fits/.test(pb.textContent)) bad.push('no Widest port preset'); else { pb.click(); clearTimeout(t.timer); gRefresh(t); flowTags(); if(port.querySelector(':scope > h2 > .ui-dot')) bad.push('the preset did not clear the dot (' + t.s.Dp + ')'); det = `Ø60 → dot; ${pb.textContent.replace('★ ', '')} → clear`; } }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '.ui-dot'); });
tAdd('Function','v380.reset','Put one setting back (v3.80): a changed setting shows a ↺ that returns just that setting to the starting design', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll();
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); wsGo('main'); const t = GT.ported, sp = flowPane('ported'); t.s.Ql = 12; t.s.Fb = 40; gRefresh(t); clearTimeout(t.timer); flowTags(); const f = sp.querySelector('.field[data-gf="Ql"]'), b = f && f.querySelector('.ui-rst');
    if(!f || !f.classList.contains('ui-chg') || !b) bad.push('no ↺ on a changed setting'); else { b.click(); clearTimeout(t.timer); if(t.s.Ql!==t.defaults.Ql) bad.push('Ql not put back'); if(t.s.Fb!==40) bad.push('another setting was put back too'); flowTags(); if(f.classList.contains('ui-chg')) bad.push('still marked as changed'); } }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'Ql back to ' + GT.ported.defaults.Ql + ', Fb left alone', '.ui-rst'); });
tAdd('Function','v380.find','Find a setting (v3.80): typing "flange" shows only the flange settings, opening their section, and clearing it puts the panel back as it was on the same step', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); wsGo('main'); const sp = flowPane('ported'), q = sp.querySelector('.ui-find input'); if(!q) return res(false, 'no find box'); const before = [...sp.querySelectorAll(':scope > section.grp')].map(x=> x.classList.contains('collapsed')).join();
    q.value = 'flange'; q.dispatchEvent(new Event('input')); const hits = [...sp.querySelectorAll('.field.find-hit')].map(x=> x.dataset.gf), shown = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.offsetParent).map(flowSecT);
    if(!hits.includes('flT') || shown.join()!=='Cut-outs') bad.push('found ' + hits.join(',') + ' in ' + shown.join(', ')); if(WS.step!=='main') bad.push('the step moved');
    q.value = ''; q.dispatchEvent(new Event('input')); const after = [...sp.querySelectorAll(':scope > section.grp')].map(x=> x.classList.contains('collapsed')).join(); if(after!==before) bad.push('the panel was not put back'); if(sp.querySelector('.find-hit, .find-miss, .find-out')) bad.push('find marks left'); det = 'flange: ' + hits.join(', '); }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '.ui-find'); });
tAdd('Function','v380.scrub','Drag a setting\'s name (v3.80): dragging the Net volume name to the right raises the volume, a click without moving changes nothing', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); wsGo('main'); const t = GT.ported, sp = flowPane('ported'), f = sp.querySelector('.field[data-gf="Vb"]'), lab = f && f.querySelector('.field-row > label'); if(!lab || !lab.classList.contains('ui-scrub')) return res(false, 'the name is not draggable');
    const v0 = t.s.Vb, ev = (type, x)=> (type==='pointerdown' ? lab : document).dispatchEvent(new PointerEvent(type, { bubbles:true, clientX:x, clientY:10, button:0, pointerId:1 }));
    ev('pointerdown', 100); ev('pointerup', 100); clearTimeout(t.timer); if(t.s.Vb!==v0) bad.push('a click changed it');
    ev('pointerdown', 100); ev('pointermove', 125); ev('pointermove', 150); ev('pointerup', 150); clearTimeout(t.timer); if(!(t.s.Vb > v0)) bad.push(`drag right did not raise it (${v0} → ${t.s.Vb})`); det = `${v0} → ${t.s.Vb} L`; }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '.ui-scrub'); });
tAdd('Function','v380.hl','Point at a setting (v3.80): the port, the air inside, the lining, the braces and the woofer light up on the Ported model, and the light goes off again', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); const t = GT.ported; if(!t.scene) return res(true, 'no 3D view in this run'); const n = [];
    ['port','air','lining','braces','drv:Woofer','walls'].forEach(p=>{ uiHl(t, [p]); const c = t.uiHL ? t.uiHL.children.length : 0; n.push(p + ' ' + c); if(!c) bad.push('nothing lit for ' + p); });
    if(uiHlFor(t.pane.querySelector('[data-gf="Dp"] label')).join()!=='port') bad.push('the port diameter does not point at the port'); uiHlClear(t); if(t.uiHL) bad.push('the light stayed on'); det = n.join(', '); }
  finally{ try{ uiHlClear(GT.ported); }catch(e){} back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v380.open','The sections you leave open (v3.80) are open again when you come back to that step', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(), key = uiOpenKey('ported', 'main'), was = localStorage.getItem(key);
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); wsGo('main'); localStorage.setItem(key, JSON.stringify(['Port','Bracing'])); wsGo('cut'); wsGo('main'); const sp = flowPane('ported'), open = [...sp.querySelectorAll(':scope > section.grp:not(.collapsed):not(.ws-off)')].map(flowSecT);
    if(open.join()!=='Port,Bracing') bad.push('open: ' + open.join(', ')); }
  finally{ try{ if(was===null) localStorage.removeItem(key); else localStorage.setItem(key, was); }catch(e){} back(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'Port and Bracing open again'); });
tAdd('Function','v380.presets','Typical presets (v3.80): Lining → Dacron 25 mm on the back and sides; Bracing → Auto at 400 Hz in MDF; each says what it did with an Undo', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll();
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); wsGo('main'); const t = GT.ported, sp = flowPane('ported'); Object.assign(t.s, { linMat:'none', lining:'none', brace:'none' }); gRefresh(t); clearTimeout(t.timer);
    const go = T=>{ const s = [...sp.querySelectorAll(':scope > section.grp')].find(x=> flowSecT(x)===T); s.classList.remove('collapsed'); uiSync(sp); const row = s.querySelector('.g-presets'); uiPresetLabels(row, UI_PRESETS.ported[T], t); const b = s.querySelector('.g-preset:not([hidden])'); if(!b){ bad.push('no ' + T + ' preset'); return; } b.click(); clearTimeout(t.timer); };
    go('Lining'); if(!(t.s.linMat==='dacron' && t.s.linT===25 && t.s.linC==='bs' && t.s.lining==='lined')) bad.push('lining preset: ' + [t.s.linMat, t.s.linT, t.s.linC].join(' ')); if(!t.lastFix || !/Dacron/.test(t.lastFix.label)) bad.push('no Undo for the lining preset');
    go('Bracing'); if(!(t.s.brace==='auto' && t.s.braceF===400 && t.s.sheet==='mdf')) bad.push('bracing preset: ' + [t.s.brace, t.s.braceF, t.s.sheet].join(' ')); }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'Lining and Bracing presets set and can be undone', '.g-presets'); });
tAdd('Structure','v381.lic','License window (v3.81): the app is free software under the GNU GPL version 3 (or later), with no warranty, a link to the licence and to the source on GitHub, and the old "all rights reserved" is gone', ()=>{ const bad = [], keep = ovlCur;
  try{ openOvl('license'); const b = $('ovl-body'), t = b.textContent; if(!/GNU General Public License/.test(t) || !/version 3/.test(t) || !/any later version/.test(t)) bad.push('no GPL v3 or later'); if(!/WITHOUT ANY WARRANTY/.test(t)) bad.push('no warranty notice');
    if(!b.querySelector('a[href="https://www.gnu.org/licenses/gpl-3.0.html"]')) bad.push('no link to the licence'); if(!b.querySelector('a[href="https://github.com/DeanAUHuman/LoudSpeaker_Designer"]')) bad.push('no link to the source'); if(/All rights reserved/i.test(t)) bad.push('still says all rights reserved'); if(!/three\.js/.test(t)) bad.push('the three.js notice is gone'); }
  finally{ if(keep) openOvl(keep); else closeOvl(); }
  return res(!bad.length, bad.join('; ') || 'GPL-3.0-or-later, licence and source links, three.js notice kept'); });
tAdd('Function','v382.roomnav','Steps from the Room or Crossover tab (v3.82): Type, Drivers and Cut list go back to the speaker (none of them is greyed out there), Enclosure does too, and Display and Checks stay on that tab', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); flowSetWays(2); const spk = FLOW.spk, rail = $('ws-rail');
    ['room','xo'].forEach(home=>{ ['type','cut','main'].forEach(k=>{ wsGo(home); if(window.appTab!==home){ bad.push('could not open ' + home); return; } const b = rail.querySelector(`.ws-ri[data-ws="${k}"]`); if(!b || b.disabled) bad.push(`${k} greyed out on ${home}`);
        wsGo(k); if(window.appTab!==spk) bad.push(`${k} from ${home} stayed on ${window.appTab}`); if(k!=='main' && WS.step!==k) bad.push(`${k} from ${home} landed on step ${WS.step}`); });
      ['display','checks'].forEach(k=>{ wsGo(home); wsGo(k); if(window.appTab!==home) bad.push(`${k} from ${home} left the tab`); }); });
    det = 'Type, Drivers, Cut list and Enclosure go back to ' + spk + '; Display and Checks stay'; }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '#ws-rail'); });
tAdd('Visual','v382.sidetoggle','Phones and small tablets (v3.82): the step bar along the bottom opens and closes the panel, so the header has no separate show / hide controls button', ()=>{ const b = $('side-toggle'); if(wsOn() || !document.body.classList.contains('ws-mob')) return res(true, 'not the bottom-bar layout at this width');
  return res(!b || getComputedStyle(b).display==='none', b && getComputedStyle(b).display!=='none' ? 'the controls button still shows' : 'hidden; the step bar opens the panel', '#side-toggle'); });
tAdd('Function','v383.lend','Drivers step (v3.83): the midrange, upper midrange and tweeter are real settings there (not links), so opening one stays on the speaker; a change there reaches the crossover, and they go back to the Crossover tab when it opens', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('sealed'); flowSetWays(4); const sp = flowPane('sealed'), find = ti=> [...sp.querySelectorAll(':scope > section.grp')].find(x=> flowSecT(x)===ti);
    ['Tweeter','Upper midrange','Midrange'].forEach(ti=>{ const sec = find(ti); if(!sec){ bad.push(ti + ' missing'); return; } if(sec.classList.contains('flow-link')) bad.push(ti + ' is still a link'); if(wsStepOf(sec)!=='type') bad.push(ti + ' not in the Type & Elements step');
      const was = sec.classList.contains('collapsed'); sec.querySelector(':scope > h2').click(); if(window.appTab!=='sealed') bad.push('opening ' + ti + ' went to ' + window.appTab); if(sec.classList.contains('collapsed')===was) bad.push(ti + ' did not open'); if(!sec.classList.contains('collapsed')) sec.querySelector(':scope > h2').click(); });
    const tw = find('Tweeter'), f = tw && tw.querySelector('[data-g="tFs"]'); if(!f) bad.push('no tweeter Fs to type in'); else { const v0 = GT.xo.s.tFs, v1 = v0===1500 ? 1400 : 1500; f.value = String(v1); f.dispatchEvent(new Event('change')); if(GT.xo.s.tFs!==v1) bad.push('tweeter Fs typed in Drivers did not reach the crossover'); }
    if(!GT.xo.pane.querySelector('[data-gf="tOD"]')) bad.push('the crossover cannot find its lent tweeter settings');
    setAppTab('xo'); const xp = flowPane('xo'); ['Tweeter','Midrange'].forEach(ti=>{ const sec = [...xp.querySelectorAll(':scope > section.grp')].find(x=> flowSecT(x)===ti); if(!sec || sec.classList.contains('flow-link') || sec.dataset.borrow) bad.push(ti + ' not back on the Crossover tab'); });
    setAppTab('sealed'); if(!find('Tweeter') || find('Tweeter').classList.contains('flow-link')) bad.push('tweeter not lent again');
    setAppTab('room'); const rl = [...flowPane('room').querySelectorAll(':scope > section.grp')].find(x=> flowSecT(x)==='Tweeter'); if(rl && !rl.classList.contains('flow-link')) bad.push('the Room tab took the tweeter');
    det = 'three drivers set in place; opening one stays on Sealed; back on the Crossover tab when it opens'; }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '.sidepane section.flow-sub'); });
tAdd('Function','v383.mehways','A multi-entry horn has whole ways only (v3.83): 2.5 and 3.5 are gone from its Ways, 1 to 5 are shown and 2 and 3 work; a box keeps 2.5 and 3.5 and has no 5-way', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(); let det = '';
  try{ setAppTab('meh'); flowSync(); const mw = flowPane('meh').querySelector('.waysel'), B = v=> mw.querySelector(`[data-w="${v}"]`);
    ['2.5','3.5'].forEach(v=>{ if(!B(v).hidden) bad.push(v + '-way shown on the horn'); }); ['1','2','3','4','5'].forEach(v=>{ if(!B(v) || B(v).hidden) bad.push(v + '-way missing on the horn'); });
    ['2','3'].forEach(v=>{ if(B(v).disabled) bad.push(v + '-way greyed out on the horn'); }); ['1','4','5'].forEach(v=>{ if(!B(v).disabled) bad.push(v + '-way offered on the horn'); });
    const ss = mw.previousElementSibling; if(ss && ss.classList.contains('segsel')){ const op = [...ss.options].filter(o=> !o.hidden).map(o=> o.textContent); if(op.some(t=> /\.5/.test(t))) bad.push('the drop-down still offers ' + op.join(', ')); }
    setAppTab('sealed'); flowSync(); const sw = flowPane('sealed').querySelector('.waysel'); if(sw.querySelector('[data-w="2.5"]').hidden) bad.push('2.5-way gone from a box'); if(!sw.querySelector('[data-w="5"]').hidden) bad.push('5-way shown on a box');
    det = 'horn: 1, 2, 3, 4, 5 (2 and 3 modelled); box: 1 to 4 with 2.5 and 3.5'; }
  finally{ back(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '.waysel'); });
tAdd('Maths','v383.chambers','2, 3 and 4-way boxes (v3.83, v3.85): every driver fits on the front; the midrange and upper mid each have their own sealed chamber (at least its set volume); the tweeter shares the front of the chamber below it unless "Tweeter in its own chamber" is on (v0.446: never by itself); the woofer\'s chamber keeps the net volume; the dividers are in the cut list and the model', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets');
    const run = (id, w, shape, own)=>{ flowType(id); flowSetWays(w); const t = GT[id]; t.s.shape = shape; t.s.brace = 'none'; t.s.tCh = own; gRefresh(t); clearTimeout(t.timer);
      const d = t.d, b = d.box, tag = `${id} ${w}-way ${shape}${own ? ' (own tweeter chamber)' : ''}`, L = mntBoxLayout(id, d, t.s), P = chPlan(id, t.s, b.tAuto), up = drvUp(id), T = +t.s.t;
      const nz = b.ch ? b.ch.length : 0; if(nz!==P.zones.length + P.lower.length){ bad.push(`${tag}: ${nz} chambers, plan has ${P.zones.length + P.lower.length}`); return; }
      if(!own && up.includes('t') && P.zones.some(z=> z.length===1 && z[0]==='t')) bad.push(tag + ': the tweeter got a chamber of its own');
      if(own && up.includes('t') && !P.zones.some(z=> z.length===1 && z[0]==='t')) bad.push(tag + ': no tweeter chamber when asked for');
      L.warn.filter(x=> /runs off|overlap/.test(x)).forEach(x=> bad.push(tag + ': ' + x));
      const ins = (o, y0, y1)=>{ const R = o.R || o.od/2, y = o.y - T; return y - R >= y0 - 0.5 && y + R <= y1 + 0.5; };
      (b.ch || []).forEach(z=>{ z.roles.forEach(r=>{ const o = L.front.find(q=> q.who===DRV_ROLES[r]); if(!o) bad.push(tag + ': no ' + DRV_ROLES[r]); else if(!ins(o, z.y0, z.y1)) bad.push(`${tag}: the ${DRV_ROLES[r].toLowerCase()} is not inside its chamber`); });
        if(z.Vset > 0 && z.V < z.Vset*0.98) bad.push(`${tag}: ${z.who} chamber ${z.V.toFixed(2)} L, under the ${z.Vset.toFixed(2)} L set`); });
      const hW = b.hW || b.h, w0 = b.wY0 || 0; P.wRoles.concat(P.wBelow).forEach(r=>{ const o = L.front.find(q=> q.who===DRV_ROLES[r]); if(!o || !ins(o, w0, w0 + hW)) bad.push(`${tag}: the ${DRV_ROLES[r].toLowerCase()} is not on the woofer chamber's front`); });
      L.front.filter(q=> /^Woofer/.test(q.who)).forEach(o=>{ if(!ins(o, w0, w0 + hW)) bad.push(tag + ': a woofer reaches into the chambers'); });
      if(shape==='rect'){ const Vw = b.w*hW*b.d/1e6; if(Math.abs(Vw - d.Vb) > 0.02*d.Vb + 0.05) bad.push(`${tag}: woofer chamber ${Vw.toFixed(2)} L, not the ${d.Vb.toFixed(2)} L net`); }
      const rows = t.cut(d, t.s).filter(r=> /^Chamber divider/.test(r.part)); if(rows.length!==nz) bad.push(tag + ': ' + rows.length + ' dividers in the cut list');
      let n = 0; t.group.traverse(c=>{ if(c.userData && c.userData.chamber) n++; }); if(n!==nz) bad.push(tag + ': ' + n + ' dividers drawn');
      if(nz && !t.notes(d, t.s).some(x=> /own sealed chamber/.test(x[1]))) bad.push(tag + ': no note about the chambers');
      return b; };
    [['sealed', 4, 'rect'], ['ported', 3, 'rect'], ['sealed', 4, 'round'], ['ported', 4, 'splay'], ['sealed', 3, 'slope'], ['sealed', 2, 'rect'], ['ported', 2, 'rect']].forEach(([id, w, sh])=>{ run(id, w, sh, false); run(id, w, sh, true); });
    GT.sealed.s.Qtc = 0.707; let b = run('sealed', 2, 'rect', false); if(b && b.ch) bad.push('a 2-way grew chambers');
    b = run('sealed', 2, 'rect', true); if(b && !(b.ch && b.ch.length===1)) bad.push('a 2-way with its own tweeter chamber has ' + (b.ch ? b.ch.length : 0));
    { const t = GT.sealed; flowType('sealed'); flowSetWays(4); t.s.shape = 'rect'; t.s.tCh = false; t.s.mChV = 3; gRefresh(t); clearTimeout(t.timer); const z = t.d.box.ch.find(q=> q.roles.includes('m')); if(!z || z.V < 2.98 || z.V > 3.6) bad.push('a 3 L midrange chamber came out ' + (z ? z.V.toFixed(2) : '—') + ' L'); }
    flowSetWays(1); gRefresh(GT.sealed); clearTimeout(GT.sealed.timer); if(GT.sealed.d.box.ch) bad.push('a 1-way grew chambers');
    det = 'rect, round, splayed and sloped boxes, 2 to 4 ways, tweeter sharing or in its own chamber: all drivers on the front, mids in their own chambers'; }
  finally{ back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '#tab-sealed .g-vp'); });
tAdd('Function','v383.order','Driver order (v3.83, v3.87): every driver row under Type & Elements has a six-dot handle; moving one (arrow keys on the handle, or drag) changes the order, the woofer included, and the box, the open baffle and the line put the drivers on the front in that order', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(), o0 = FLOW.order.slice(), ls = lsdLS.getItem('lsd-order'); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('sealed'); flowSetWays(3); drvOrderSet(['t','m','w']); drvOrderPaint();
    const sp = flowPane('sealed'), rows = ()=> [...sp.querySelectorAll(':scope > section.grp')].map(flowDrvRole).filter(r=> r && r!=='b').join(''), hd = R=> { const x = [...sp.querySelectorAll(':scope > section.grp')].find(q=> flowDrvRole(q)===R); return x && x.querySelector(':scope > .drv-acts > .drh'); }, key = (R, k)=> hd(R).dispatchEvent(new KeyboardEvent('keydown', { key:k, bubbles:true }));
    if(sp.querySelector('section[data-flow="type"] .drv-order .dro-row')) bad.push('the old top-to-bottom list is still there');
    ['t','m','w'].forEach(R=>{ const k = hd(R); if(!k || k.hidden) bad.push('no handle on ' + DRV_ROLES[R]); });
    if(rows()!=='tmw') bad.push('rows ' + rows());
    const sec = hd('m').closest('section.grp'), was = sec.classList.contains('collapsed'); hd('m').click(); if(sec.classList.contains('collapsed')!==was) bad.push('the handle folded its row');
    key('t', 'ArrowDown'); if(rows()!=='mtw') bad.push('ArrowDown gave ' + rows());
    const yOf = (L, who)=>{ const o = L.front.find(q=> q.who===who); return o ? o.y : NaN; };
    let L = mntBoxLayout('sealed', GT.sealed.d, GT.sealed.s); if(!(yOf(L, 'Midrange') > yOf(L, 'Tweeter'))) bad.push('sealed: the midrange is not above the tweeter');
    key('w', 'ArrowUp'); key('w', 'ArrowUp'); if(rows()!=='wmt') bad.push('the woofer did not move to the top: ' + rows());
    L = mntBoxLayout('sealed', GT.sealed.d, GT.sealed.s); if(!(yOf(L, 'Woofer') > yOf(L, 'Midrange') && yOf(L, 'Midrange') > yOf(L, 'Tweeter'))) bad.push('sealed: not woofer, midrange, tweeter from the top');
    flowType('ob'); flowSetWays(3); L = mntObLayout(GT.ob.s, GT.ob.d); if(!(yOf(L, 'Woofer') > yOf(L, 'Midrange') && yOf(L, 'Midrange') > yOf(L, 'Tweeter'))) bad.push('open baffle: not woofer, midrange, tweeter');
    flowType('tl'); flowSetWays(3); L = mntTlLayout(computeDesign(state)); if(!(yOf(L, 'Woofer') > yOf(L, 'Midrange') && yOf(L, 'Midrange') > yOf(L, 'Tweeter'))) bad.push('line: not woofer, midrange, tweeter');
    drvOrderSet(['t','m','w']); flowType('sealed'); L = mntBoxLayout('sealed', GT.sealed.d, GT.sealed.s); if(!(yOf(L, 'Tweeter') > yOf(L, 'Midrange') && yOf(L, 'Midrange') > yOf(L, 'Woofer'))) bad.push('moving them back did not restack');
    flowSetWays(1); drvOrderPaint(); const k1 = hd('w'); if(k1 && !k1.hidden) bad.push('a handle on a 1-way');
    det = 'handles on every driver row; keys move them, the woofer too; box, open baffle and line follow'; }
  finally{ FLOW.order = o0; try{ if(ls===null) lsdLS.removeItem('lsd-order'); else lsdLS.setItem('lsd-order', ls); }catch(e){} back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '.sidepane .drh'); });
tAdd('Function','v383.tl','Transmission line 2, 3 and 4-way (v3.83, v3.87): choosing the ways rebuilds the model with every driver on the front; no two drivers overlap, none runs off the front, the woofer moves just enough to make room, and it holds with the woofer at the top or in the middle too', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(), o0 = FLOW.order.slice(), ls = lsdLS.getItem('lsd-order'); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('tl'); const drawn = ()=>{ const w = new Set(); group.traverse(c=>{ if(c.userData && c.userData.drvDrag) w.add(c.userData.drvDrag.who); }); return w; };
    const over = (L, d, tag)=>{ const f = L.front.filter(o=> o.kind==='drv'); f.forEach((a, i)=> f.slice(i + 1).forEach(b=>{ if(Math.abs(a.y - b.y) < a.R + b.R - 0.5 && Math.abs(a.x - b.x) < a.R + b.R) bad.push(`${tag}: the ${a.who.toLowerCase()} and ${b.who.toLowerCase()} overlap`); }));
      f.forEach(o=>{ if(o.y + o.R > d.hext - d.t + 0.5) bad.push(`${tag}: the ${o.who.toLowerCase()} runs off the top`); }); };
    [['t','u','m','w'], ['w','t','u','m'], ['t','w','m','u']].forEach(ord=>{ drvOrderSet(ord);
      [[2, ['Tweeter']], [3, ['Tweeter','Midrange']], [4, ['Tweeter','Upper mid','Midrange']]].forEach(([w, need])=>{ flowSetWays(w); const got = drawn(); need.forEach(n=>{ if(!got.has(n)) bad.push(`${w}-way: no ${n.toLowerCase()} in the model`); });
        const d = computeDesign(state), L = mntTlLayout(d); over(L, d, `${w}-way ${ord.join('')}`); if(L.warn.some(x=> /too short for all/.test(x))) bad.push(`${w}-way ${ord.join('')}: the default line is called too short`); }); });
    flowSetWays(1); if(drawn().has('Tweeter')) bad.push('1-way still shows a tweeter');
    det = '2, 3 and 4-way, woofer at the bottom, top or middle: every driver on the front, none overlapping'; }
  finally{ FLOW.order = o0; try{ if(ls===null) lsdLS.removeItem('lsd-order'); else lsdLS.setItem('lsd-order', ls); }catch(e){} back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '#tab-tl'); });
tAdd('Visual','v384.splash','Load animation (v3.84): shown while the app starts, then faded away and hidden so it never covers the app; it names the current version, is announced to screen readers, and is slow and low when the device asks for reduced motion', ()=>{ const bad = [], s = document.getElementById('lsd-splash');
  if(!s) return res(false, 'no load animation', 'body');
  if(!s.hidden || getComputedStyle(s).display!=='none') bad.push('still showing after the app loaded');
  const v = s.querySelector('#spl-ver'); if(!v || !/^beta$|^$/.test(v.textContent.trim().replace('v' + APP_VERSION, '').trim()) || v.textContent.trim().indexOf('v' + APP_VERSION)!==0) bad.push('shows ' + (v ? v.textContent : 'no version') + ', app is v' + APP_VERSION);
  if(s.getAttribute('role')!=='status' || !s.getAttribute('aria-label')) bad.push('not announced to screen readers');
  const pc = s.querySelector('#spl-pond'); if(!pc || !(+pc.dataset.n > 0) || !(pc.dataset.lit === '1')) bad.push('the ripple was not drawn');
  if(!s.querySelector('#spl-bar') || s.dataset.pct!=='100') bad.push('the progress bar did not reach 100 (' + s.dataset.pct + ')');
  const rm = [...document.scripts].some(k=> !/tAdd/.test(k.textContent) && /still \? 0\.4 : 1/.test(k.textContent) && /box\.hidden/.test(k.textContent) && /worker\.terminate/.test(k.textContent));
  if(!rm) bad.push('as lively with reduced motion'); { const L = [...s.querySelectorAll('.spl-rings b')], c = L.map(b=> getComputedStyle(b)); if(L.length!==5 || c.some(q=> q.animationName!=='spl-ring')) bad.push('no rings over the mesh'); if(/live[^{}]*\.spl-(pre|rings)\s*\{[^}]*display:none/.test([...document.querySelectorAll('style')].map(q=> q.textContent).join(''))) bad.push('the rings go when the mesh starts'); }
  return res(!bad.length, bad.join('; ') || 'faded and hidden; v' + APP_VERSION + '; slower with reduced motion', '#lsd-splash'); });
tAdd('Function','v384.dark','Dark by default (v3.84): with no saved choice the app starts dark, from the first frame; the theme setting still switches and the saved choice wins', ()=>{ const bad = [];
  if(THEME_DEFAULT!=='dark') bad.push('default is ' + THEME_DEFAULT);
  const sc = [...document.scripts].find(x=> /lsd-splash/.test(x.textContent) && !/tAdd/.test(x.textContent)); if(!sc || !/setAttribute\('data-theme', 'dark'\)/.test(sc.textContent)) bad.push('the first frame is not dark');
  const o = lsdDark; applyTheme(!o); const ok = document.documentElement.getAttribute('data-theme')===(!o ? 'dark' : 'light'); applyTheme(o); if(!ok) bad.push('the theme does not switch');
  return res(!bad.length, bad.join('; ') || 'starts dark; switches; saved choice wins', '#set-theme'); });
tAdd('Function','v385.nostart','Start here does not open by itself when the app starts', ()=>{ const bad = [];
  if(window.ovlCur==='start') bad.push('Start here is open'); const src = [...document.scripts].map(x=> x.textContent).join('\n'); if(/!ovlCur\) openOvl\('start'\)/.test(src)) bad.push('the app still opens it on start');
  if(!document.querySelector('[data-ovl="start"], [data-open="start"]') && !/openOvl\('start'\)/.test(src)) bad.push('no way to open it'); return res(!bad.length, bad.join('; ') || 'not opened on start', '#hm-btn'); });
tAdd('Function','v386.typedrv','Type & Elements (v3.86): one step holds the speaker type, the driver order and every driver in that order (tweeter on top, woofer last); moving a driver in the list moves its settings; folding Speaker type leaves the drivers open', ()=>{ const bad = [], back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, keepStep = WS.step, o0 = FLOW.order.slice(), ls = lsdLS.getItem('lsd-order'); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('sealed'); flowSetWays(4); drvOrderSet(['t','u','m']); wsGo('type'); const sp = flowPane('sealed'), T = ()=> [...sp.querySelectorAll(':scope > section.grp')].filter(x=> !x.classList.contains('ws-off') && x.style.display!=='none').map(flowSecT);
    if([...$('ws-rail').querySelectorAll('.ws-ri')].some(b=> b.dataset.ws==='drivers')) bad.push('the step bar still has Drivers');
    let t = T(); if(t.join('|')!=='Speaker type|Shape|Speaker location|Add driver|Tweeter|Upper midrange|Midrange|Woofer') bad.push('step shows ' + t.join(', '));
    drvOrderSet(['m','t','u']); t = T(); if(t.join('|')!=='Speaker type|Shape|Speaker location|Add driver|Midrange|Tweeter|Upper midrange|Woofer') bad.push('after moving the midrange up: ' + t.join(', '));
    if(wsOn()){ const ty = sp.querySelector(':scope > section[data-flow="type"]'), tw = [...sp.querySelectorAll(':scope > section.grp')].find(x=> flowSecT(x)==='Tweeter'); if(tw.classList.contains('collapsed')) tw.querySelector(':scope > h2').click(); flowColSet('type', true); flowNestOpen(FLOW_NEST_OBS.takeRecords()); if(tw.classList.contains('collapsed') || !tw.offsetParent) bad.push('folding Speaker type folded the tweeter'); flowColSet('type', false); }
    if(!/Type & Elements/.test((sp.querySelector('.ws-title') || {}).textContent || '')) bad.push('panel title ' + ((sp.querySelector('.ws-title') || {}).textContent));
    det = 'one step, drivers in the order they sit on the front'; }
  finally{ FLOW.order = o0; try{ if(ls===null) lsdLS.removeItem('lsd-order'); else lsdLS.setItem('lsd-order', ls); }catch(e){} back(); keepAll(); setAppTab(keepTab); WS.step = keepStep; try{ wsApply(false); }catch(e){} }
  return res(!bad.length, bad.join('; ') || det, '#ws-rail'); });
tAdd('Maths','v387.anyorder','Any order in a box (v3.87): with the woofer at the top or in the middle, its chamber keeps its net volume and moves up, the other chambers sit above and below it with a divider each, the port and slot stay in the woofer chamber, every driver is inside its chamber and none overlap', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll(), o0 = FLOW.order.slice(), ls = lsdLS.getItem('lsd-order'); let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets');
    [['sealed', 4, ['w','t','u','m']], ['sealed', 3, ['m','w','t']], ['ported', 3, ['w','m','t']], ['ported', 4, ['t','u','w','m']], ['sealed', 2, ['w','t']]].forEach(([id, w, ord])=>{ flowType(id); flowSetWays(w); drvOrderSet(ord); const t = GT[id]; t.s.shape = 'rect'; t.s.brace = 'none'; t.s.tCh = false; gRefresh(t); clearTimeout(t.timer);
      const d = t.d, b = d.box, T = +t.s.t, tag = `${id} ${w}-way ${ord.join('')}`, L = mntBoxLayout(id, d, t.s), w0 = b.wY0 || 0, hW = b.hW || b.h;
      L.warn.filter(x=> /runs off|overlap/.test(x)).forEach(x=> bad.push(tag + ': ' + x));
      const Vw = b.w*hW*b.d/1e6; if(Math.abs(Vw - d.Vb) > 0.02*d.Vb + 0.05) bad.push(`${tag}: woofer chamber ${Vw.toFixed(2)} L, not ${d.Vb.toFixed(2)}`);
      const ins = (o, y0, y1)=>{ const R = o.R || o.od/2, y = o.y - T; return y - R >= y0 - 0.5 && y + R <= y1 + 0.5; };
      L.front.filter(o=> /^Woofer/.test(o.who) || o.kind==='port' || o.kind==='slot').forEach(o=>{ const R = o.kind==='slot' ? o.h/2 : (o.R || o.od/2), y = o.y - T; if(y - R < w0 - 0.5 || y + R > w0 + hW + 0.5) bad.push(`${tag}: the ${o.who.toLowerCase()} is outside the woofer chamber`); });
      (b.ch || []).forEach(z=> z.roles.forEach(r=>{ const o = L.front.find(q=> q.who===DRV_ROLES[r]); if(!o || !ins(o, z.y0, z.y1)) bad.push(`${tag}: the ${DRV_ROLES[r].toLowerCase()} is not inside its chamber`); }));
      const ys = ord.map(r=> r==='w' ? Math.max(...L.front.filter(o=> /^Woofer/.test(o.who)).map(o=> o.y)) : (L.front.find(o=> o.who===DRV_ROLES[r]) || {}).y); if(!ys.every((y, i)=> !i || y < ys[i - 1])) bad.push(`${tag}: not in that order on the front (${ys.map(Math.round).join(', ')})`);
      if(ord[0]==='w' && ord.length > 2 && !(w0 > 0)) bad.push(tag + ': the woofer chamber did not move up');
      const rows = t.cut(d, t.s).filter(r=> /^Chamber divider/.test(r.part)); if(rows.length!==(b.ch || []).length) bad.push(tag + ': ' + rows.length + ' dividers in the cut list'); });
    det = 'woofer at the top, middle and bottom, sealed and ported: volumes kept, all in order, port in the woofer chamber'; }
  finally{ FLOW.order = o0; try{ if(ls===null) lsdLS.removeItem('lsd-order'); else lsdLS.setItem('lsd-order', ls); }catch(e){} back(); keepAll(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || det, '#tab-sealed .g-vp'); });
tAdd('Maths','v387.match','Matched drivers (v3.87): choosing 3-way fills an empty midrange, and 4-way an empty upper mid too, with drivers within a few dB of the woofer whose sizes fit their bands; a midrange already chosen is kept, and a note says what was picked', ()=>{ const bad = [], back = flowTestKeep(), X = GT.xo, xs = JSON.parse(JSON.stringify(X.s)), m0 = FLOW.autoMsg; let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('sealed'); flowSetWays(2); X.s.mName = ''; X.s.uName = ''; flowSetWays(3); const msg = drvAutoMatch(2);
    if(!X.s.mName) bad.push('3-way: no midrange picked'); const ws = +X.s.wSens; if(Math.abs(X.s.mSens - ws) > 3) bad.push(`3-way midrange ${X.s.mSens} dB vs the woofer's ${ws}`); if(!/Picked to match/.test(msg)) bad.push('no note');
    const mPick = X.s.mName; flowSetWays(4); drvAutoMatch(3); if(X.s.mName!==mPick) bad.push('4-way replaced the chosen midrange'); if(!X.s.uName) bad.push('4-way: no upper mid picked'); if(X.s.uName===X.s.mName) bad.push('the same driver twice');
    if(Math.abs(X.s.uSens - ws) > 4) bad.push(`upper mid ${X.s.uSens} dB vs the woofer's ${ws}`); const u = DRV_MATCH.find(r=> r.name===X.s.uName), m = DRV_MATCH.find(r=> r.name===X.s.mName); if(u && m && !(u.Sd < m.Sd)) bad.push('the upper mid is not smaller than the midrange');
    X.s.mName = 'Probe mid'; X.s.uName = 'Probe upper'; flowSetWays(2); flowSetWays(4); drvAutoMatch(2); if(X.s.mName!=='Probe mid' || X.s.uName!=='Probe upper') bad.push('a chosen driver was replaced');
    DRV_MATCH.forEach(r=>{ if(!/^https:\/\//.test(r.src || '')) bad.push(r.name + ' has no source'); });
    det = `3-way: ${mPick}; 4-way upper: ${u ? u.name : X.s.uName}`; }
  finally{ Object.keys(X.s).forEach(k=> delete X.s[k]); Object.assign(X.s, xs); FLOW.autoMsg = m0; back(); gRefresh(X); clearTimeout(X.timer); drvOrderPaint(); }
  return res(!bad.length, bad.join('; ') || det, 'section[data-flow="type"]'); });
