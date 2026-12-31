function tKeepAll(){ const g = {}; Object.keys(GT).forEach(id=>{ g[id] = JSON.stringify(GT[id].s); }); const tl = JSON.stringify(state), L = window.tlLibDriver;
  return ()=>{ Object.keys(g).forEach(id=>{ const t = GT[id]; if(JSON.stringify(t.s)===g[id]) return; Object.keys(t.s).forEach(k=> delete t.s[k]); Object.assign(t.s, JSON.parse(g[id])); try{ gRefresh(t); clearTimeout(t.timer); t.last = gSnap(t); }catch(e){} });
    window.tlLibDriver = L; if(JSON.stringify(state)!==tl){ try{ tlApply(tl); }catch(e){} } }; }
tAdd('Function','menu.dd','Option rows with three or more choices are drop-downs that drive the buttons: Speaker type, ways and a Free shape option change the design from the drop-down, and two-choice rows stay as buttons (unless their names are too long for the control column, v3.80)', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ setAppTab('sealed'); segSelAll(); const pane = $('tab-sealed'), ty = pane.querySelector('.segsel-type'); if(!ty || !(ty.parentElement.querySelector('.mr-v') || {}).offsetParent) bad.push('no Speaker type drop-down'); else { const i = [...pane.querySelectorAll('.typesel > button')].findIndex(b=> b.dataset.sel==='ported'); ty.value = String(i); ty.dispatchEvent(new Event('change')); if(window.appTab!=='ported' || FLOW.spk!=='ported') bad.push('picking Ported from the drop-down did not open it'); }
    setAppTab('ported'); segSelAll(); const wp = $('tab-ported').querySelector('.waysel'), ws = wp && wp.previousElementSibling; if(!ws || !ws.classList.contains('segsel')) bad.push('no ways drop-down'); else { const i = [...wp.querySelectorAll(':scope > button')].findIndex(b=> /2-way/.test(b.textContent) && !/2\.5/.test(b.textContent)); ws.value = String(i); ws.dispatchEvent(new Event('change')); if(flowWays()!==2) bad.push('2-way from the drop-down did not stick (' + flowWays() + ')'); } segSelAll();   // v0.451 as the next frame does
    const vis = [...document.querySelectorAll('.tabpane:not([hidden]) .sidepane .seg, .tabpane:not([hidden]) .sidepane .typesel')], many = vis.filter(g=> g.querySelectorAll(':scope > button').length >= 3), two = vis.filter(g=> g.querySelectorAll(':scope > button').length < 3);
    many.forEach(g=>{ if(!g.classList.contains('seg-hid') || !(g.previousElementSibling && g.previousElementSibling.classList.contains('segsel'))) bad.push('a 3+ row is still buttons: ' + (g.dataset.gseg || g.id || g.className)); });
    two.forEach(g=>{ const longInl = g.parentElement && g.parentElement.classList.contains('field-row') && [...g.querySelectorAll(':scope > button')].reduce((a, b)=> a + segSelLabel(b).length, 0) > 15; if(g.classList.contains('seg-hid') && !longInl) bad.push('a two-choice row was hidden'); if(longInl && !g.classList.contains('seg-hid')) bad.push('a long two-choice row in the control column is still buttons'); });
    many.forEach(g=>{ const s = g.previousElementSibling, ai = [...g.querySelectorAll(':scope > button')].findIndex(b=> b.classList.contains('active')); if(s && ai >= 0 && s.value!==String(ai)) bad.push('drop-down out of step: ' + (g.dataset.gseg || g.id)); });
    setAppTab('print'); Object.assign(GT.print.s, { shape:'spiral', coil:'naut' }); gRefresh(GT.print); clearTimeout(GT.print.timer); segSelAll(); const mg = GT.print.pane.querySelector('.seg[data-gseg="mouth"]'), ms = mg && mg.previousElementSibling;
    if(!ms || !ms.classList.contains('segsel')) bad.push('no End of line drop-down'); else { const i = [...mg.querySelectorAll(':scope > button')].findIndex(b=> b.dataset.v==='port'); ms.value = String(i); ms.dispatchEvent(new Event('change')); clearTimeout(GT.print.timer); if(GT.print.s.mouth!=='port') bad.push('End of line from the drop-down did not change the design'); }
    det = `${many.length} drop-downs, ${two.length} two-choice button rows`;
  } finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.slice(0, 6).join('; ') || det, '.segsel'); });
tAdd('Function','menu.x','Every menu heading with settings has an × that resets that section to its starting settings (faint when there is nothing to reset); link headings reset the section they open; the TL menu works the same', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTL = JSON.stringify(state), keepTab = window.appTab, bad = []; let det = '', n = 0;
  const bump = (o, base, k)=>{ const v = base[k]; if(typeof v==='number'){ o[k] = v + (v > 50 ? 7 : v > 1 ? 1 : 0.05); return true; } if(typeof v==='boolean'){ o[k] = !v; return true; } return false; };
  const tryOne = (sec, label)=>{ const T = secTarget(sec); if(!T) return; const x = sec.querySelector(':scope > h2 > .h2-x[data-rsx]'); if(!x){ bad.push(label + ': no ×'); return; } n++;
    if(!secDirty(T) && !x.classList.contains('idle')) bad.push(label + ': × not faint when unchanged');
    const now = T.tl ? state : T.t.s, base = T.tl ? TL_STATE0 : T.t.defaults, k = T.keys.find(q=> typeof base[q]==='number' || typeof base[q]==='boolean'); if(!k) return;
    T.keys.forEach(q=>{ now[q] = JSON.parse(JSON.stringify(base[q])); }); bump(now, base, k); if(T.tl) refresh(); else { gRefresh(T.t); clearTimeout(T.t.timer); } secXSync();
    const x2 = sec.querySelector(':scope > h2 > .h2-x[data-rsx]'); if(!x2 || x2.classList.contains('idle')){ bad.push(label + ': × not active after a change to ' + k); return; }
    x2.click(); if(!T.tl) clearTimeout(T.t.timer); if(JSON.stringify(now[k])!==JSON.stringify(base[k])) bad.push(label + ': ' + k + ' not reset'); };
  try{ setAppTab('sealed'); encSync(); flowSetWays(2); flowBuild(); gRefresh(GT.sealed); flowTags(); secXSync(); const sp = flowPane('sealed'), secs = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.style.display!=='none' && !x.hidden);
    secs.forEach(sec=> tryOne(sec, 'sealed ' + (sec.classList.contains('flow-link') ? '>' + sec.dataset.title : flowTitle(sec))));
    if(!secs.some(x=> x.classList.contains('flow-link') && x.querySelector('.h2-x[data-rsx]'))) bad.push('no × on any link heading');
    det = n + ' sealed headings';
    setAppTab('tl'); const tsecs = [...flowPane('tl').querySelectorAll(':scope > section.grp')].filter(x=> x.style.display!=='none' && !x.hidden); const n0 = n; tsecs.forEach(sec=> tryOne(sec, 'TL ' + flowTitle(sec))); if(n===n0) bad.push('no × in the TL menu'); det += `, ${n - n0} TL headings`;
    const dx = flowPane('tl').querySelector('#tl-drvname + .h2-x[data-rsx]'); if(dx) bad.push('a reset × took the driver ×\'s place');
  } finally{ try{ tlApply(keepTL); }catch(e){} back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.slice(0, 6).join('; ') || det + ' reset and restored', '.h2-x[data-rsx]'); });
tAdd('Structure','v361.words','"Cabinet" is now "Enclosure" in everything the menu shows, and the compact view is gone', ()=>{ const bad = [];
  document.querySelectorAll('.sidepane h2, .sidepane label, .sidepane .hint, .sidepane option, .sidepane h3').forEach(el=>{ if(/\bcabinet/i.test(el.textContent)) bad.push('"' + el.textContent.trim().slice(0, 40) + '"'); });
  const keep = APP.flags.compact; APP.flags.compact = true; appApply(); if(document.body.classList.contains('compact')) bad.push('compact view still switches on'); APP.flags.compact = keep; appApply();
  if(typeof ROADMAP!=='undefined' && ROADMAP.some(x=> x.id==='compact')) bad.push('compact still offered on the roadmap');
  for(const sh of document.styleSheets){ let rs = []; try{ rs = [...sh.cssRules]; }catch(e){} if(rs.some(x=> x.selectorText && /body\.compact/.test(x.selectorText))) bad.push('compact styles left'); }
  return res(!bad.length, bad.slice(0, 5).join('; ') || 'Enclosure everywhere; no compact view', '.sidepane h2'); });
tAdd('Visual','v361.display','Display lists end with Show floor grid, Grid transparency and Panel transparency on every tab', ()=>{ const bad = []; let n = 0;
  document.querySelectorAll('.sidepane section.grp').forEach(sec=>{ const h = sec.querySelector(':scope > h2'); if(!h || flowTitle(sec)!=='Display') return; const kids = [...sec.querySelectorAll('.field')].filter(x=> !x.querySelector('button.btn') && !x.parentElement.closest('.field'));
    const mv = DISP_LAST.map(q=> sec.querySelector(q)).filter(Boolean).map(el=> el.closest('.field')).filter((f, i, a)=> a.indexOf(f)===i); if(!mv.length) return; n++;
    const tail = kids.slice(-mv.length); if(mv.some((f, i)=> tail[i]!==f)) bad.push((sec.closest('.tabpane') || {}).id + ': ' + kids.map(k=> (k.textContent || '').trim().slice(0, 14)).join(' | ')); });
  return res(!bad.length && n >= 6, bad.slice(0, 3).join('; ') || n + ' Display lists end with grid and transparency'); });
tAdd('Visual','v361.cone','Driver cones, dust caps and tweeter faces are drawn after the see-through volume colour and stuffing, so neither shows through them', ()=>{ const keep = window.appTab, bad = []; let n = 0;
  try{ ['sealed','ported','print','ob'].forEach(id=>{ setAppTab(id); const t = GT[id]; gDraw(t); let late = -1, vol = 0; const drv = [];
      t.scene.traverse(o=>{ if(o.userData && o.userData.drvFront) drv.push(o); if(o.material && o.material.transparent && !o.userData.drvFront && o.material.depthWrite===false) late = Math.max(late, o.renderOrder); if(o.userData && o.userData.volume) vol++; });
      if(!drv.length){ bad.push(id + ': no driver faces'); return; } n += drv.length;
      drv.forEach(o=>{ if(!(o.material.transparent && o.material.depthWrite && o.renderOrder > late)) bad.push(id + ': a driver face is drawn before the volume'); }); });
    setAppTab('xo'); }finally{ setAppTab(keep); }
  return res(!bad.length, [...new Set(bad)].slice(0, 4).join('; ') || n + ' driver faces drawn last'); });
tAdd('Function','v361.drv','Crossover tab: the Woofer heading names the woofer; every driver heading has an × (faint when there is nothing to remove); the starting tweeter × makes a 2-way 1-way and the starting midrange × makes a 3-way 2-way', ()=>{ const back = flowTestKeep(), keepTab = window.appTab, bad = []; let det = '';
  try{ setAppTab('sealed'); encSync(); flowSetWays(2); flowBuild(); setAppTab('xo'); flowTags(); const xp = flowPane('xo'), wsec = [...xp.querySelectorAll(':scope > section.grp')].find(x=> flowTitle(x)==='Woofer'), wt = wsec && wsec.querySelector('.h2-drv');
    if(!wt || wt.hidden || !wt.textContent) bad.push('no woofer name on the Crossover tab'); else if(wt.textContent!==drvShort(GT.sealed.s.drvName)) bad.push('woofer name ' + wt.textContent);
    if(!(wt && wt.nextElementSibling && wt.nextElementSibling.classList.contains('h2-x'))) bad.push('no × beside the woofer on the Crossover tab');
    setAppTab('sealed'); flowTags(); const sp = flowPane('sealed'), tsec = [...sp.querySelectorAll(':scope > section.grp')].find(x=> (x.classList.contains('flow-link') ? x.dataset.title : flowTitle(x))==='Tweeter'), tx = tsec && tsec.querySelector('.h2-x:not([data-rsx])');
    if(!tx) bad.push('no × beside the tweeter'); else if(tx.classList.contains('idle')) bad.push('the tweeter × is faint in a 2-way'); else { tx.click(); if(flowWays()!==1) bad.push('the tweeter × did not make it 1-way (' + flowWays() + ')'); }
    flowSetWays(3); flowBuild(); flowTags(); const msec = [...sp.querySelectorAll(':scope > section.grp')].find(x=> (x.classList.contains('flow-link') ? x.dataset.title : flowTitle(x))==='Midrange'), mx = msec && msec.querySelector('.h2-x:not([data-rsx])');
    if(!mx) bad.push('no × beside the midrange'); else { mx.click(); if(flowWays()!==2) bad.push('the midrange × did not make it 2-way (' + flowWays() + ')'); }
    const wsc = [...GT.sealed.pane.querySelectorAll('section.grp')].find(x=> !x.dataset.borrow && flowIsDrv(x)), wx = wsc && wsc.querySelector('.h2-drv + .h2-x'); if(!wx || !wx.classList.contains('idle')) bad.push('the starting woofer × should be there and faint');
    det = 'woofer named on the Crossover tab; tweeter × → 1-way; midrange × → 2-way'; } finally{ back(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det, '.h2-x'); });
tAdd('Structure','v361.cuts','Cut-outs: on Sealed, Ported, Open Baffle and Free shape they are their own section (v3.80) with a Woofer card and a Terminals card, and no other section keeps a cut-out setting; the TL keeps them in its Enclosure', ()=>{ const bad = [];
  Object.keys(CUT_HOST).forEach(id=>{ const t = GT[id], sec = t.sections.find(x=> x.h==='Cut-outs'); if(!sec || !sec.f.some(f=> f.t==='hd' && f.l==='Woofer') || !sec.f.some(f=> f.t==='hd' && f.l==='Terminals') || !sec.f.some(f=> f.k==='clr' || f.k==='mount')) bad.push(id + ': no Cut-outs section with Woofer and Terminals cards');
    if(t.sections.some(x=> x!==sec && x.f.some(f=> ['mount','clr','_cuthd'].includes(f.k)))) bad.push(id + ': cut-out settings left in another section'); const el = t.pane.querySelector('[data-gf="clr"]'); if(!el || flowTitle(el.closest('section.grp'))!=='Cut-outs') bad.push(id + ': the settings are not under the Cut-outs heading'); });
  const tm = $('tl-sec-mnt'), ts = tm && tm.closest('section.grp'); if(!ts || flowTitle(ts)!=='Enclosure') bad.push('TL cut-outs not in Enclosure (' + (ts ? flowTitle(ts) : 'none') + ')');
  return res(!bad.length, bad.join('; ') || 'Cut-outs sections on 4 tabs, the TL in its Enclosure'); });
tAdd('Function','flow.ways4','3.5-way and 4-way: the menu gains the bass woofer / Upper midrange in order, the crossover gets the right bands, the baffle stacks the extra drivers, the fitted 4-way sums flat and its parts are listed', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), bad = []; let det = '';
  try{ setAppTab('sealed'); flowSetWays(3.5); flowBuild(); let T = flowTitles('sealed'); const x = GT.xo.s;
    if(x.ways!==3 || !x.half) bad.push('3.5-way not sent to the crossover'); if(!T.includes('Midrange')) bad.push('3.5-way: no Midrange');
    let d = GT.xo.compute(x); if(!d.w2 || !d.m) bad.push('3.5-way: missing the bass woofer or mid band');
    gRefresh(GT.sealed); clearTimeout(GT.sealed.timer); let L = mntBoxLayout('sealed', GT.sealed.d, GT.sealed.s); if(!L.front.some(o=> o.who==='Bass woofer')) bad.push('3.5-way: no bass woofer on the baffle');
    Object.assign(x, { mSens:90, uSens:92, tSens:91 }); flowSetWays(3); flowBuild(); xoFit(x); const r3 = GT.xo.compute(x).ripple; flowSetWays(4); flowBuild(); T = flowTitles('sealed'); const iM = T.indexOf('Midrange'), iU = T.indexOf('Upper midrange'), iT = T.indexOf('Tweeter'); if(!(iT >= 0 && iU===iT + 1 && iM===iU + 1 && T.indexOf('Woofer')===iM + 1)) bad.push('4-way order: ' + T.slice(0, 6).join(', '));
    if(x.ways!==4 || x.half) bad.push('4-way not sent to the crossover'); if(!(x.f3*2.4 <= x.f2 && x.f2*2.4 <= x.f1)) bad.push(`crossovers too close ${x.f3}/${x.f2}/${x.f1}`);
    xoFit(x); d = GT.xo.compute(x); if(!d.u || !d.m || !d.w || !d.t) bad.push('4-way: a band is missing'); if(d.net.length!==4) bad.push('4-way: ' + d.net.length + ' filter sections'); if(!(d.ripple <= r3 + 2)) bad.push(`the fitted 4-way sum ripples ${gFix(d.ripple, 1)} dB, the 3-way in the same box ${gFix(r3, 1)} dB`);
    const cl = Object.assign({}, GT.xo.defaults, { ways:4, bafH:0, bafW:0, Wb:0, wCone:'none', f3:250, f2:900, f1:3000, adj:null }), r1 = GT.xo.compute(cl).ripple, r0 = xoIdeal(cl); if(!(r1 < r0 + 1.5)) bad.push(`a clean 4-way ripples ${gFix(r1, 1)} dB, perfect drivers ${gFix(r0, 1)}`);
    const pk = (c, lo, hi)=> Math.max(...c.filter(p=> p[0] > lo && p[0] < hi).map(p=> p[1])); if(!(pk(d.u, x.f2*1.2, x.f1/1.2) > -6)) bad.push('the upper mid does not play between its crossovers'); if(!(pk(d.u, 20, x.f3) < -20)) bad.push('the upper mid leaks into the bass'); if(!(pk(d.m, x.f3*1.2, x.f2/1.2) > -6)) bad.push('the midrange does not play between its crossovers');
    gRefresh(GT.sealed); clearTimeout(GT.sealed.timer); L = mntBoxLayout('sealed', GT.sealed.d, GT.sealed.s); const who = L.front.map(o=> o.who); if(!['Tweeter','Upper mid','Midrange'].every(w=> who.includes(w))) bad.push('4-way baffle: ' + who.join(', ')); else { const y = w=> L.front.find(o=> o.who===w).y; if(!(y('Tweeter') > y('Upper mid') && y('Upper mid') > y('Midrange'))) bad.push('4-way baffle order'); }
    const rows = GT.xo.cut(d, x).map(q=> q.part); if(!rows.some(q=> /^Upper mid /.test(q))) bad.push('no upper mid parts in the list');
    flowTags(); const sp = flowPane('sealed'), us = [...sp.querySelectorAll(':scope > section.grp')].find(q=> (q.classList.contains('flow-link') ? q.dataset.title : flowTitle(q))==='Upper midrange'), ux = us && us.querySelector('.h2-x:not([data-rsx])');
    if(!ux || ux.classList.contains('idle')) bad.push('no active × beside the upper midrange'); else { ux.click(); if(flowWays()!==3) bad.push('the upper mid × did not make it 3-way (' + flowWays() + ')'); }
    det = `4-way ${x.f3}/${x.f2}/${x.f1} Hz: ${gFix(d.ripple, 1)} dB in the box (3-way ${gFix(r3, 1)}), clean ${gFix(r0, 1)} → ${gFix(r1, 1)} dB fitted, ${d.parts} parts; 3.5-way has its bass woofer`;
  } finally{ back(); keepAll(); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Visual','v363.path','Transmission line: the drivers are drawn over the blue sound-path line', ()=>{ const keep = window.appTab, bad = [];
  try{ setAppTab('tl'); refresh(); let pathO = -1, drv = []; group.traverse(o=>{ if(o.material && o.material.color && o.material.color.getHex && o.material.color.getHex()===0x2196f3) pathO = Math.max(pathO, o.renderOrder); if(o.userData && o.userData.drvFront) drv.push(o); });
    if(pathO < 0) bad.push('no path drawn'); if(!drv.length) bad.push('no driver faces'); if(drv.some(o=> !(o.renderOrder > pathO))) bad.push(`path ${pathO} is drawn after the drivers`); } finally{ setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'drivers over the path'); });
tAdd('Function','v363.pos','Driver positions: Set / drag puts each driver where it is typed, keeps it inside the baffle with a 5 mm margin, a drag on the model moves it and the menu follows, and the TL works the same', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ setAppTab('sealed'); encSync(); flowSetWays(2); flowBuild(); const t = GT.sealed; Object.assign(t.s, { vbMode:'vb', Vb:30 }); t.s.posMode = 'custom'; t.s.tPX = POS_UNSET; gRefresh(t); clearTimeout(t.timer);
    if(!(t.s.tPX > POS_UNSET + 1)) bad.push('Set / drag did not take the stacked positions'); const L0 = posLayout('sealed'), b = t.d.box, pw = b.wF || b.w;
    t.s.tPX = 40; t.s.tPY = Math.round(b.H*0.8); gRefresh(t); clearTimeout(t.timer); let L = posLayout('sealed'), tw = L.front.find(o=> o.who==='Tweeter'); if(!(tw && Math.abs(tw.x - 40) < 0.6 && Math.abs(tw.y - Math.round(b.H*0.8)) < 0.6)) bad.push('the tweeter is not where it was typed');
    t.s.tPX = 5000; gRefresh(t); clearTimeout(t.timer); L = posLayout('sealed'); tw = L.front.find(o=> o.who==='Tweeter'); const lim = pw/2 - POS_MARGIN - tw.R; if(!(Math.abs(tw.x - lim) < 1)) bad.push(`not held inside: x ${gFix(tw.x, 1)} (limit ${gFix(lim, 1)})`); if(Math.abs(t.s.tPX - Math.round(tw.x)) > 0.6) bad.push('the menu did not follow the clamp (' + t.s.tPX + ')');
    gDraw(t); const head = []; t.group.traverse(o=>{ if(o.userData && o.userData.drvDrag && o.userData.drvDrag.role==='w') head.push(o); }); if(!head.length) bad.push('the woofer is not draggable');
    else { gRen.render(t.scene, gCam); const el = gRen.domElement, rc = el.getBoundingClientRect(), w0 = L.front.find(o=> /^Woofer/.test(o.who)), wp = new THREE.Vector3(w0.x, w0.y, 0); head[0].getWorldPosition(wp); const sp = wp.clone().project(gCam), X = rc.left + (sp.x + 1)/2*rc.width, Y = rc.top + (1 - sp.y)/2*rc.height;
      const ev = (ty, x, y, bt)=> el.dispatchEvent(new PointerEvent(ty, { bubbles:true, cancelable:true, clientX:x, clientY:y, button:0, buttons:bt, pointerId:7 }));
      const y0 = t.s.wPY; edit3dSet(true); ev('pointerdown', X, Y, 1); if(!DRG.on) bad.push('a press on the woofer did not pick it'); else { ev('pointermove', X, Y - 40, 1); ev('pointerup', X, Y - 40, 0); clearTimeout(t.timer); if(!(t.s.wPY > y0 + 5)) bad.push(`dragging up did not raise the woofer (${y0} → ${t.s.wPY})`); else det = `woofer dragged ${y0} → ${t.s.wPY} mm up`; } }
    edit3dSet(false); const n0 = t.pane.querySelector('[data-gf="tPX"]'); if(!n0 || n0.style.display==='none') bad.push('no tweeter position in the menu');
    setAppTab('tl'); state.mntPosMode = 'custom'; refresh(); if(!(state.mntWPX > POS_UNSET + 1)) bad.push('TL Set / drag did not take the stacked positions'); state.mntWPY = 300; refresh(); const TL = mntTlLayout(computeDesign(state)), tw0 = TL.front.find(o=> /^Woofer/.test(o.who)); const dT = computeDesign(state), loT = dT.t + (dT.needsManifold ? dT.manifoldH + dT.it : 0) + POS_MARGIN + tw0.R;
    if(!(Math.abs(tw0.y - Math.max(300, loT)) < 1)) bad.push(`TL woofer at ${gFix(tw0.y, 0)} not 300 (or its lowest ${gFix(loT, 0)})`); else det += ', TL woofer placed';
  } finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Maths','v364.prport','Passive radiator: a very soft, light PR with the added mass is the same as a port (same tuning and response within 1 dB), and the tuning formula holds', ()=>{ const bad = [];
  const base = Object.assign({}, GT.ported.defaults, { Vb:40, Fb:30, Nd:1, Pin:1, hpf:0, bstep:false, tolBand:false, lining:'none', Ql:7 });
  const po = GT.ported.compute(Object.assign({}, base, { pType:'round', Dp:8 })), pr = GT.ported.compute(Object.assign({}, base, { pType:'pr', prN:1, prSd:300, prMms:1, prCms:5000, prQms:50 }));
  if(!pr.pr) return res(false, 'no PR model'); if(Math.abs(pr.pr.Fb - 30) > 0.05) bad.push('tuned to ' + gFix(pr.pr.Fb, 2) + ' Hz'); if(!(pr.pr.add > 0)) bad.push('no added mass');
  const Cab = 0.040/(PC.RHO*PC.C0*PC.C0), M = (1/Cab + 1/pr.pr.Cap)/Math.pow(2*Math.PI*30, 2)*pr.pr.N*pr.pr.Sp*pr.pr.Sp; if(Math.abs(M - pr.pr.M)/M > 1e-6) bad.push('mass formula');
  let mx = 0, at = 0; po.curve.forEach((q, i)=>{ if(q[0] < 20 || q[0] > 300) return; const dd = Math.abs(q[1] - pr.curve[i][1]); if(dd > mx){ mx = dd; at = q[0]; } }); if(mx > 1) bad.push(`PR vs port ${gFix(mx, 2)} dB at ${gFix(at, 0)} Hz`);
  return res(!bad.length, bad.join('; ') || `tuned ${gFix(pr.pr.Fb, 2)} Hz, within ${gFix(mx, 2)} dB of the port, F3 ${gFix(pr.f3, 1)} vs ${gFix(po.f3, 1)} Hz`); });
tAdd('Function','v364.prsb','Passive radiator from the Library (SB Acoustics SB16PFCR-00): Use puts it on Ported; one is too heavy for 38 Hz in 18.3 L (warned, with a fix), two take added mass to tune exactly, with the notch at Fp, its excursion, the cut list and the 3D model', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ const lib = (typeof libAll==='function' ? libAll(true) : []).find(x=> x.kind==='pr' && /SB16PFCR/.test((x.model || '') + (x.name || ''))) || { kind:'pr', brand:'SB Acoustics', model:'SB16PFCR-00', Fs:22, Qms:4.4, Vas:30, Sd:124, Mms:38, Cms:1.4, Xmech:10, frameD:176, cutout:144.5, flangeT:5.8, bcd:165, nH:4, hD:4.3 };
    det = (lib.id ? 'Library ' : 'built-in copy of ') + lib.model + ': ';
    flowType('ported'); if(FLOW.spk!=='ported') FLOW.spk = 'ported'; flowSetWays(2); const t = GT.ported; Object.assign(t.s, { Vb:18.3, Fb:38, prN:1 }); const msg = prUse(lib); clearTimeout(t.timer);
    if(t.s.pType!=='pr') bad.push('Use did not make it the passive radiator'); if(!/passive radiator on the Ported tab/.test(msg)) bad.push('message: ' + msg);
    t.s.prN = 1; gRefresh(t); clearTimeout(t.timer); let d = t.d; if(!d.pr || !(d.pr.need < 0) || !(d.pr.Fb < 38)) bad.push('one PR should be too heavy for 38 Hz'); else if(!t.notes(d, t.s).some(n=> /too heavy/.test(n[1]) && n[2])) bad.push('no too-heavy note with a fix');
    t.s.prN = 2; gRefresh(t); clearTimeout(t.timer); d = t.d; const p = d.pr;
    if(!(p.add > 5) || Math.abs(p.Fb - 38) > 0.05) bad.push(`two PRs: +${gFix(p.add, 1)} g, ${gFix(p.Fb, 2)} Hz`);
    if(!(p.Fp < p.Fb)) bad.push('Fp above Fb'); const at = f=> d.curve.reduce((a, q)=> Math.abs(Math.log(q[0]/f)) < Math.abs(Math.log(a[0]/f)) ? q : a, d.curve[0])[1]; if(!(at(p.Fp) < at(2*p.Fb) - 6)) bad.push(`no notch at Fp (${gFix(at(p.Fp), 1)} vs ${gFix(at(2*p.Fb), 1)} dB)`);
    if(!(p.x.x > 0 && isFinite(p.x.frac))) bad.push('no PR excursion'); if(!(d.f3 > 20 && d.f3 < 60)) bad.push('F3 ' + d.f3);
    const L = mntBoxLayout('ported', d, t.s); if(L.front.filter(o=> o.kind==='pr').length!==2) bad.push('not two PRs on the front'); if(L.front.some(o=> o.kind==='port')) bad.push('a port is still cut');
    if(!t.cut(d, t.s).some(r=> /Passive radiator/.test(r.part) && r.qty===2)) bad.push('no PR row in the cut list'); if(!t.stats(d, t.s).some(q=> q[0]==='PR tuning')) bad.push('no PR tuning readout');
    if(!/Fp = 1\/\(2π√\(M·Cms\)\)/.test(t.maths(d, t.s))) bad.push('maths'); gDraw(t); let n = 0; t.group.traverse(o=>{ if(o.isMesh && o.material && o.material.color && o.material.color.getHex()===0x8d939b) n++; }); if(n!==2) bad.push(n + ' PR diaphragms drawn');
    t.s.prFace = 'back'; gRefresh(t); clearTimeout(t.timer); const Lb = mntBoxLayout('ported', t.d, t.s); if(Lb.back.filter(o=> o.kind==='pr').length!==2 || Lb.front.some(o=> o.kind==='pr')) bad.push('PRs did not move to the back');
    if(!/(PR|passive radiator)/i.test(libKindMismatch({ kind:'pr' }))) bad.push('library message');
    det += `2 × +${gFix(p.add, 1)} g → ${gFix(p.Fb, 1)} Hz, Fp ${gFix(p.Fp, 1)} Hz, ${gFix(p.x.x, 1)} mm at ${gFix(d.L.P, 0)} W, Vd ${gFix(p.vdRatio, 1)}×`;
  } finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v364.face','Side and back mounting: a tweeter on the left side is cut in the side panel (3D, cut list, DXF), held inside it, heard 90° off axis by the crossover; a woofer on the back is cut in the back panel; the menu has Which panel', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ flowType('ported'); if(FLOW.spk!=='ported') FLOW.spk = 'ported'; flowSetWays(2); setAppTab('ported'); const t = GT.ported; Object.assign(t.s, { pType:'round', shape:'rect', tFace:'left', wFace:'front', posMode:'auto' }); gRefresh(t); clearTimeout(t.timer);
    if(!t.pane.querySelector('[data-gf="tFace"]')) bad.push('no Which panel in the menu');
    let L = mntBoxLayout('ported', t.d, t.s); const tw = L.left.find(o=> o.who==='Tweeter'); if(!tw || L.front.some(o=> o.who==='Tweeter')) bad.push('tweeter not on the left side');
    if(!t.cut(t.d, t.s).some(r=> /^3 · Left side · Tweeter/.test(r.part))) bad.push('no left-side row in the cut list');
    const nr = nestRows(); if(!nr.some(r=> r.name==='Left side' && r.holes && r.holes.length)) bad.push('DXF left side has no hole');
    gDraw(t); let rot = 0; t.group.traverse(o=>{ if(o.userData && o.userData.drvDrag && o.userData.drvDrag.role==='t' && o.parent && Math.abs(o.parent.rotation.y + Math.PI/2) < 1e-6) rot++; }); if(!rot) bad.push('tweeter not drawn on the left side');
    const g = f=> gDb(cAbs(xoDrv('t', GT.xo.s).G(f))); const side = g(10000); t.s.tFace = 'front'; gRefresh(t); clearTimeout(t.timer); const front = g(10000); if(!(front - side > 6)) bad.push(`side tweeter only ${gFix(front - side, 1)} dB down at 10 kHz`); else det = `side tweeter ${gFix(front - side, 1)} dB down at 10 kHz`;
    t.s.tFace = 'left'; t.s.posMode = 'custom'; gRefresh(t); clearTimeout(t.timer); t.s.tPX = 9999; gRefresh(t); clearTimeout(t.timer); L = mntBoxLayout('ported', t.d, t.s); const tw2 = L.left.find(o=> o.who==='Tweeter'), lim = t.d.box.D/2 - t.s.t - POS_MARGIN - tw2.R; if(!(Math.abs(tw2.x - lim) < 1)) bad.push(`side clamp ${gFix(tw2.x, 1)} vs ${gFix(lim, 1)}`);
    if(!L.warn.some(w=> /tweeter is on the left side/.test(w))) bad.push('no off-axis note');
    Object.assign(t.s, { tFace:'front', wFace:'back', posMode:'auto' }); gRefresh(t); clearTimeout(t.timer); L = mntBoxLayout('ported', t.d, t.s); if(!L.back.some(o=> /^Woofer/.test(o.who)) || L.front.some(o=> /^Woofer/.test(o.who))) bad.push('woofer not on the back');
    if(!t.cut(t.d, t.s).some(r=> /^2 · Back · Woofer/.test(r.part))) bad.push('no back woofer row');
  } finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v365.nest','Menu nesting: the drivers sit under Speaker type below the ways; the box sections stand side by side (v0.389: Material first, then the box, then Shape; nothing nested under an Enclosure, folding one never hides another)', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ setAppTab('sealed'); flowSetWays(2); flowBuild(); const sp = flowPane('sealed'), kids = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.style.display!=='none'), T = kids.map(flowSecT), at = n=> T.indexOf(n), sec = n=> kids[at(n)];
    if(!(at('Shape')===at('Speaker type') + 1 && at('Speaker location')===at('Shape') + 1 && at('Add driver')===at('Speaker location') + 1 && at('Tweeter')===at('Add driver') + 1 && at('Woofer')===at('Tweeter') + 1)) bad.push('drivers not under Speaker type: ' + T.join(', '));
    ['Woofer','Tweeter'].forEach(n=>{ const x = sec(n); if(!x || !x.classList.contains('flow-sub') || x.dataset.par!=='type') bad.push(n + ' not nested'); });
    if(!(at('Material')===at('Woofer') + 1 && at('Box')===at('Material') + 1 && at('Stuffing') > at('Box'))) bad.push('Material not first: ' + T.join(', '));
    const ty = sp.querySelector(':scope > section[data-flow="type"]'), ways = ty.querySelector('.waysel'), wf = sec('Woofer'); if(ways && wf && !(ways.compareDocumentPosition(wf) & Node.DOCUMENT_POSITION_FOLLOWING)) bad.push('Woofer above the ways');
    if(sp.querySelector(':scope > section.flow-sub[data-par="enc"]')) bad.push('a section is still nested under the Enclosure'); wsGo('main'); const enc = sec('Box'), mat = sec('Material'), wasE = enc.classList.contains('collapsed'), wasM = mat.classList.contains('collapsed');
    enc.classList.add('collapsed'); mat.classList.add('collapsed'); flowNestOpen(FLOW_NEST_OBS.takeRecords()); if(!mat.offsetParent) bad.push('folding Box hides Material'); enc.classList.toggle('collapsed', wasE); mat.classList.toggle('collapsed', wasM);
    setAppTab('tl'); flowBuild(); const TT = [...flowPane('tl').querySelectorAll(':scope > section.grp')].filter(x=> x.style.display!=='none').map(flowSecT), e = TT.indexOf('Enclosure');
    if(!(TT[e - 1]==='Stuffing' && TT.indexOf('Line tuning')===TT.indexOf('Material') + 1 && TT.indexOf('Line tuning') < TT.indexOf('Stuffing') && TT.indexOf('Material') >= 0)) bad.push('TL: ' + TT.join(', ')); else det = 'drivers nested; sealed and TL side by side'; }
  finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v365.edit','Edit on the 3D view: Sealed, Ported, Open Baffle and the TL have it; it lights up when on, and a driver only drags while it is on', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ ['sealed','ported','ob'].forEach(id=>{ if(!$('tab-' + id).querySelector('.g-edit')) bad.push('no Edit on ' + id); }); if(!$('btn-edit3d')) bad.push('no Edit on the TL');
    setAppTab('sealed'); flowSetWays(2); const t = GT.sealed; gRefresh(t); clearTimeout(t.timer); gDraw(t); edit3dSet(false); const b = t.pane.querySelector('.g-edit'), bg0 = getComputedStyle(b).backgroundColor;
    gRen.render(t.scene, gCam); const head = []; t.group.traverse(o=>{ if(o.userData && o.userData.drvDrag && o.userData.drvDrag.role==='w') head.push(o); }); const el = gRen.domElement, rc = el.getBoundingClientRect(), wp = new THREE.Vector3(); head[0].getWorldPosition(wp); const sp = wp.clone().project(gCam), X = rc.left + (sp.x + 1)/2*rc.width, Y = rc.top + (1 - sp.y)/2*rc.height;
    const ev = (ty, bt)=> el.dispatchEvent(new PointerEvent(ty, { bubbles:true, cancelable:true, clientX:X, clientY:Y, button:0, buttons:bt, pointerId:9 }));
    ev('pointerdown', 1); if(DRG.on) bad.push('dragged with Edit off'); ev('pointerup', 0);
    b.click(); if(!APP.edit3d || !b.classList.contains('on') || getComputedStyle(b).backgroundColor===bg0) bad.push('Edit did not light up'); ev('pointerdown', 1); if(!DRG.on) bad.push('Edit on but the woofer did not pick up'); ev('pointerup', 0);
    b.click(); if(APP.edit3d || b.classList.contains('on')) bad.push('Edit did not turn off'); else det = 'off: no drag; on: lit and drags';
  } finally{ edit3dSet(false); back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v366.handles','Resize handles: with Edit on a rectangular Sealed box shows 14 arrow handles (v0.392: 6 faces and 8 corners); pulling the right face handle widens the box in 5 mm steps and sets the volume and proportions; Edit off hides them', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ setAppTab('sealed'); flowSetWays(2); const t = GT.sealed; Object.assign(t.s, { shape:'rect', vbMode:'qtc' }); gRefresh(t); clearTimeout(t.timer); edit3dSet(true); gDraw(t);
    const hs = []; t.group.traverse(o=>{ if(o.userData && o.userData.boxHandle) hs.push(o); }); if(hs.length!==14 || hs.filter(o=> o.userData.boxHandle.n===1).length!==6 || hs.filter(o=> o.userData.boxHandle.n===3).length!==8) bad.push(hs.length + ' handles');
    const fx = hs.find(o=> o.userData.boxHandle.sx===1 && !o.userData.boxHandle.sy && !o.userData.boxHandle.sz); const W0 = t.d.box.W, H0 = t.d.box.H, V0 = +gFix(t.d.Vb > 0 ? t.d.Vb : t.s.Vb, 1);
    if(fx){ gRen.render(t.scene, gCam); const el = gRen.domElement, rc = el.getBoundingClientRect(), wp = new THREE.Vector3(); fx.getWorldPosition(wp); const sp = wp.clone().project(gCam), X = rc.left + (sp.x + 1)/2*rc.width, Y = rc.top + (1 - sp.y)/2*rc.height;
      const ev = (ty, x, bt)=> el.dispatchEvent(new PointerEvent(ty, { bubbles:true, cancelable:true, clientX:x, clientY:Y, button:0, buttons:bt, pointerId:11 }));
      ev('pointerdown', X, 1); if(!BXD.on) bad.push('the face handle did not pick up'); else { ev('pointermove', X + 60, 1); ev('pointerup', X + 60, 0); clearTimeout(t.timer);
        const b = t.d.box; if(!(b.W > W0 + 10)) bad.push(`pulling did not widen (${gFix(W0, 0)} → ${gFix(b.W, 0)})`); if(Math.abs(b.W/BOX_SNAP - Math.round(b.W/BOX_SNAP)) > 0.02) bad.push('width not on the 5 mm snap: ' + gFix(b.W, 2));
        if(Math.abs(b.H - H0) > 1.5) bad.push('height moved ' + gFix(H0, 1) + ' → ' + gFix(b.H, 1)); if(t.s.prop!=='custom' || t.s.vbMode!=='vb' || !(t.s.Vb > V0)) bad.push(`settings ${t.s.prop} ${t.s.vbMode} ${V0} → ${t.s.Vb} L`); else det = `${gFix(W0, 0)} → ${gFix(b.W, 0)} mm wide, ${V0} → ${t.s.Vb} L`; } }
    else bad.push('no right-face handle');
    edit3dSet(false); let n = 0; t.group.traverse(o=>{ if(o.userData && o.userData.boxHandle) n++; }); if(n) bad.push('handles left with Edit off');
  } finally{ edit3dSet(false); back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Visual','v366.hud','Readouts on the 3D view: one column down the left side with only Model accuracy, the speaker\'s level and F3', ()=>{ const keepTab = window.appTab, bad = []; let det = '';
  try{ setAppTab('ported'); const t = GT.ported; gRefresh(t); clearTimeout(t.timer); const hud = t.pane.querySelector('.g-hud'), vis = [...hud.querySelectorAll('.stat')].filter(x=> x.offsetParent), ks = vis.map(x=> x.classList.contains('acc') ? 'acc' : x.querySelector('.k').textContent.trim());
    if(!(vis.length===3 && ks[0]==='acc' && ks[1]==='Level' && ks.some(k=> /^F3/.test(k)))) bad.push('ported shows ' + ks.join(', '));
    if(innerWidth > 900){ const xs = vis.map(x=> Math.round(x.getBoundingClientRect().left)), ys = vis.map(x=> x.getBoundingClientRect().top), m = t.pane.querySelector('.g-main').getBoundingClientRect();
      if(Math.max(...xs) - Math.min(...xs) > 2 || ys.some((y, i)=> i && y <= ys[i-1])) bad.push('not one column'); if(Math.min(...xs) - m.left > 24) bad.push('not on the left side'); }
    setAppTab('tl'); const tv = [...$('hud').querySelectorAll('.stat')].filter(x=> x.offsetParent).map(x=> x.querySelector('.k').textContent.trim()); if(!(tv.length>=2 && /accuracy/i.test(tv[0]) && tv.slice(1).every(k=> /^(Level|F3)$/.test(k)))) bad.push('TL shows ' + tv.join(', '));
    det = ks.join(', ');
  } finally{ setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det, '.g-hud'); });
tAdd('Visual','v367.scale','Large screens scale smoothly: one --ui from ×1 at 1920 px to ×1.6 at 3200 px with no jump, applied to the header, menu, readouts and view buttons', ()=>{ const bad = [];
  [[1400,1],[1920,1],[2240,1.15],[2560,1.3],[2880,1.45],[3200,1.6],[3840,1.6]].forEach(([w, v])=>{ if(Math.abs(uiScale(w) - v) > 0.001) bad.push(w + ' px → ' + uiScale(w)); });
  for(let w = 1900; w < 3300; w += 10){ if(uiScale(w + 10) - uiScale(w) > 0.006) bad.push('jump at ' + w + ' px'); }
  const want = uiScale(innerWidth), cur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')); if(Math.abs(cur - want) > 0.001) bad.push(`--ui ${cur}, want ${want}`);
  if(innerWidth > 1920){ const z = parseFloat(getComputedStyle(document.querySelector('header')).zoom); if(Math.abs(z - want) > 0.01) bad.push('header zoom ' + z); }
  return res(!bad.length, bad.join('; ') || `×${want} at ${innerWidth} px`); });
tAdd('Function','v368.shapeface','Side and back mounting on shaped boxes: on a sloped, splayed and rounded Ported box a side tweeter and a back woofer are cut in their panels (3D, cut list, DXF), centred and held inside the panel, and the crossover hears the tweeter off axis', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = [], det = [];
  try{ flowType('ported'); if(FLOW.spk!=='ported') FLOW.spk = 'ported'; flowSetWays(2); setAppTab('ported'); const t = GT.ported, g = f=> gDb(cAbs(xoDrv('t', GT.xo.s).G(f)));
    Object.assign(t.s, { pType:'round', shape:'rect', tFace:'front', wFace:'front', posMode:'auto' }); gRefresh(t); clearTimeout(t.timer); const front = g(10000);
    [['slope','left'], ['splay','right'], ['round','left']].forEach(([sh, F])=>{ Object.assign(t.s, { shape:sh, tFace:F, wFace:'back', posMode:'auto' }); gRefresh(t); clearTimeout(t.timer); gDraw(t);
      const L = mntBoxLayout('ported', t.d, t.s), tw = L[F].find(o=> o.who==='Tweeter'), wo = L.back.find(o=> /^Woofer/.test(o.who)); if(!tw) bad.push(sh + ': tweeter not on the ' + F); if(!wo) bad.push(sh + ': woofer not on the back');
      if(L.front.some(o=> o.kind==='drv')) bad.push(sh + ': a driver left on the front');
      if(L.warn.some(w=> /runs off/.test(w))) bad.push(sh + ': ' + L.warn.find(w=> /runs off/.test(w)));
      const sf = shpFace(t.d.box, t.s.t, F); if(tw && !polyFit(sf.poly, tw.x, tw.y, tw.R)) bad.push(sh + ': tweeter not inside its panel');
      const rows = t.cut(t.d, t.s).map(r=> r.part); if(!rows.some(p=> new RegExp('^' + (F==='left' ? 3 : 4) + ' · ' + (F==='left' ? 'Left' : 'Right') + ' side · Tweeter').test(p))) bad.push(sh + ': no side row'); if(!rows.some(p=> /^2 · .*· Woofer/.test(p))) bad.push(sh + ': no back woofer row');
      const nr = nestRows(), sr = nr.find(r=> r.name===(F==='left' ? 'Left side' : 'Right side')); if(!sr || !sr.holes || !sr.holes.length) bad.push(sh + ': DXF side has no hole'); else if(!(sr.holes[0].x > 0 && sr.holes[0].x < sr.w && sr.holes[0].y > 0 && sr.holes[0].y < sr.h)) bad.push(`${sh}: DXF side hole ${gFix(sr.holes[0].x, 0)},${gFix(sr.holes[0].y, 0)} off its ${gFix(sr.w, 0)}×${gFix(sr.h, 0)} panel`);
      let wp = null; t.group.traverse(o=>{ if(!wp && o.userData && o.userData.drvDrag && o.userData.drvDrag.role==='t'){ wp = new THREE.Vector3(); o.getWorldPosition(wp); } }); if(!wp) bad.push(sh + ': tweeter not drawn'); else if(!(Math.abs(wp.x) > t.d.box.W/2 - 60 && Math.sign(wp.x)===(F==='left' ? -1 : 1))) bad.push(`${sh}: tweeter drawn at x ${gFix(wp.x, 0)}, not on the ${F} side`);
      const side = g(10000); if(!(front - side > 6)) bad.push(`${sh}: side tweeter only ${gFix(front - side, 1)} dB down`); det.push(sh + ' ✓'); });
    Object.assign(t.s, { shape:'splay', tFace:'left', posMode:'custom' }); gRefresh(t); clearTimeout(t.timer); t.s.tPX = 9999; gRefresh(t); clearTimeout(t.timer); const L = mntBoxLayout('ported', t.d, t.s), tw = L.left.find(o=> o.who==='Tweeter'), sf = shpFace(t.d.box, t.s.t, 'left'), x1 = Math.max(...sf.poly.map(q=> q[0])) - POS_MARGIN - tw.R;
    if(!(Math.abs(tw.x - x1) < 1)) bad.push(`splay side clamp ${gFix(tw.x, 1)} vs ${gFix(x1, 1)}`);
  } finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det.join(', ')); });
tAdd('Function','v368.shapesize','Resize handles on shaped boxes: a splayed Sealed box shows the 14 arrow handles (v0.392) with Edit on, a pulled size is built to within 2 mm (volume and proportions found for it), and pulling the right face handle widens it', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ setAppTab('sealed'); flowSetWays(2); const t = GT.sealed; Object.assign(t.s, { shape:'splay', vbMode:'qtc' }); gRefresh(t); clearTimeout(t.timer); edit3dSet(true); gDraw(t);
    const hs = []; t.group.traverse(o=>{ if(o.userData && o.userData.boxHandle) hs.push(o); }); if(hs.length!==14 || hs.filter(o=> o.userData.boxHandle.n===1).length!==6 || hs.filter(o=> o.userData.boxHandle.n===3).length!==8) bad.push(hs.length + ' handles');
    const b0 = t.d.box, W1 = Math.round(b0.W/5)*5 + 40, H1 = Math.round(b0.H/5)*5, D1 = Math.round(b0.D/5)*5 + 20; boxResizeShaped(t, W1, H1, D1); gRefresh(t); clearTimeout(t.timer); const b1 = t.d.box;
    if(Math.abs(b1.W - W1) > 2 || Math.abs(b1.H - H1) > 2 || Math.abs(b1.D - D1) > 2) bad.push(`built ${gFix(b1.W, 1)}×${gFix(b1.H, 1)}×${gFix(b1.D, 1)} for ${W1}×${H1}×${D1}`); if(t.s.shape!=='splay' || t.s.prop!=='custom' || t.s.vbMode!=='vb') bad.push('settings ' + [t.s.shape, t.s.prop, t.s.vbMode]);
    gDraw(t); const fx = []; t.group.traverse(o=>{ if(o.userData && o.userData.boxHandle && o.userData.boxHandle.sx===1 && !o.userData.boxHandle.sy && !o.userData.boxHandle.sz) fx.push(o); }); const W0 = t.d.box.W;
    if(fx[0]){ gRen.render(t.scene, gCam); const el = gRen.domElement, rc = el.getBoundingClientRect(), wp = new THREE.Vector3(); fx[0].getWorldPosition(wp); const sp = wp.clone().project(gCam), X = rc.left + (sp.x + 1)/2*rc.width, Y = rc.top + (1 - sp.y)/2*rc.height;
      const ev = (ty, x, bt)=> el.dispatchEvent(new PointerEvent(ty, { bubbles:true, cancelable:true, clientX:x, clientY:Y, button:0, buttons:bt, pointerId:12 }));
      ev('pointerdown', X, 1); if(!BXD.on) bad.push('the face handle did not pick up'); else { ev('pointermove', X + 60, 1); ev('pointerup', X + 60, 0); clearTimeout(t.timer); if(!(t.d.box.W > W0 + 10)) bad.push(`pulling did not widen (${gFix(W0, 0)} → ${gFix(t.d.box.W, 0)})`); else det = `${W1}×${H1}×${D1} built ${gFix(b1.W, 1)}×${gFix(b1.H, 1)}×${gFix(b1.D, 1)}; pulled ${gFix(W0, 0)} → ${gFix(t.d.box.W, 0)} mm`; } }
    else bad.push('no right-face handle');
  } finally{ edit3dSet(false); back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v368.obrear','Open Baffle mounted from behind: the menu has Mounted from; a woofer and tweeter mounted from behind get their pockets in the back face (cut list, DXF layer …-BACK), are drawn facing back, the woofer plays inverted and the tweeter off axis in the crossover; the baffle has width / height handles and wing-depth handles', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ flowType('ob'); if(FLOW.spk!=='ob') FLOW.spk = 'ob'; flowSetWays(2); setAppTab('ob'); const t = GT.ob, g = f=> gDb(cAbs(xoDrv('t', GT.xo.s).G(f)));
    if(!t.pane.querySelector('[data-gf="tFace"]') || !t.pane.querySelector('[data-gf="wFace"]')) bad.push('no Mounted from in the menu');
    Object.assign(t.s, { tFace:'front', wFace:'front', flT:6, mount:'flush', wing:0 }); gRefresh(t); clearTimeout(t.timer); const front = g(10000); if(xoDir('w')) bad.push('front woofer changed by xoDir');
    Object.assign(t.s, { tFace:'back', wFace:'back' }); gRefresh(t); clearTimeout(t.timer); gDraw(t); const L = mntObLayout(t.s, t.d);
    if(L.front.filter(o=> o.rear).length!==2) bad.push('not two drivers mounted from behind');
    if(!t.cut(t.d, t.s).some(r=> /Woofer/.test(r.part) && /in the back face/.test(r.b))) bad.push('no back-face pocket in the cut list');
    if(!/POCKET-[0-9_]+MM-BACK/.test(lsdPanelDxf().dxf)) bad.push('no POCKET-…-BACK layer in the DXF');
    let mir = 0; t.group.traverse(o=>{ if(o.userData && o.userData.drvDrag && o.parent && o.parent.scale.z < 0) mir++; }); if(!mir) bad.push('not drawn facing back');
    const q = xoDir('w'); if(!q || q(100)[0]!==-1) bad.push('woofer not inverted'); const rear = g(10000); if(!(front - rear > 6)) bad.push(`rear tweeter only ${gFix(front - rear, 1)} dB down`);
    if(!L.warn.some(w=> /inverted/.test(w))) bad.push('no note about the inversion');
    edit3dSet(true); gDraw(t); let n = 0; t.group.traverse(o=>{ if(o.userData && o.userData.boxHandle) n++; }); if(n!==8) bad.push(n + ' handles without wings');
    t.s.wing = 150; gRefresh(t); clearTimeout(t.timer); gDraw(t); const wh = []; n = 0; t.group.traverse(o=>{ if(o.userData && o.userData.boxHandle){ n++; if(o.userData.boxHandle.wing) wh.push(o); } }); if(n!==10 || wh.length!==2) bad.push(n + ' handles with wings');
    const S = hdlSpec('ob'); S.set(S.W + 50, S.H); S.setWing(200); gRefresh(t); clearTimeout(t.timer); if(t.s.wing!==200 || !(t.s.W > 0)) bad.push('handles did not set the baffle');
    det = `rear tweeter ${gFix(front - rear, 1)} dB down at 10 kHz, woofer inverted, ${n} handles`;
  } finally{ edit3dSet(false); back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v368.tlface','TL side and back mounting: Which panel is in the TL menu; a tweeter on the left side is cut in that side (3D, cut list, DXF) and heard off axis; a woofer on a side must fit the first lane, and the Checks\' fix narrows the line so it does', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ flowType('tl'); if(FLOW.spk!=='tl') FLOW.spk = 'tl'; flowSetWays(2); setAppTab('tl'); Object.assign(state, { mntTFace:'front', mntWFace:'front', mntPosMode:'auto', lockW:false, lockD:false, lockH:false, tilt:0 }); tlSyncUI(); refresh();
    const sec = $('tl-sec-mnt'); if(!sec || !sec.querySelector('[data-gf="mntTFace"]') || !sec.querySelector('[data-gf="mntWFace"]')) bad.push('no Which panel in the TL menu'); else if(sec.querySelector('[data-gf="mntWFace"] [data-v="back"]')) bad.push('the woofer offers the back');
    const g = f=> gDb(cAbs(xoDrv('t', GT.xo.s).G(f))), front = g(10000);
    state.mntTFace = 'left'; refresh(); let d = computeDesign(state), L = mntTlLayout(d); const tw = L.left.find(o=> o.who==='Tweeter'); if(!tw || L.front.some(o=> o.who==='Tweeter')) bad.push('tweeter not on the left side');
    if(!tlMntRows(d).some(r=> /^Left side · Tweeter/.test(r.part))) bad.push('no left-side row'); const ls = lsdPanelRows().find(r=> r.name==='Left side'); if(!ls || !ls.holes || ls.holes.length!==1) bad.push('DXF left side has no hole');
    let rot = 0; group.traverse(o=>{ if(o.userData && o.userData.drvDrag && o.userData.drvDrag.role==='t' && o.parent && Math.abs(o.parent.rotation.y + Math.PI/2) < 1e-6) rot++; }); if(!rot) bad.push('tweeter not drawn on the left side');
    const side = g(10000); if(!(front - side > 6)) bad.push(`side tweeter only ${gFix(front - side, 1)} dB down`);
    state.mntWFace = 'right'; refresh(); d = computeDesign(state); L = mntTlLayout(d); if(!L.right.some(o=> /^Woofer/.test(o.who))) bad.push('woofer not on the right side');
    let n = []; tlFaceChecks(d, n); const lc = n.find(x=> x[0]==='bad' && /first lane/.test(x[1])); if(!lc) bad.push('no first-lane check'); else if(!lc[2]) bad.push('no narrow-the-line fix');
    else { lc[2][1](state); tlSyncUI(); refresh(); d = computeDesign(state); L = mntTlLayout(d); if(L.lane.length) bad.push(`still too shallow after the fix (lane 1 ${gFix(d.laneDepths[0], 0)} mm)`); else det = `tweeter ${gFix(front - side, 1)} dB down; woofer on the side: line narrowed to ${gFix(d.wint, 0)} mm, lane 1 ${gFix(d.laneDepths[0], 0)} mm deep`; }
    if(!(d.wint < state.dia)) bad.push('the woofer on a side still sets the width');
  } finally{ back(); keepAll(); setAppTab(keepTab); try{ tlSyncUI(); refresh(); }catch(e){} }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v368.tlsize','TL resize handles: with Edit on the line shows 14 arrow handles (v0.392); a depth pull locks the depth at that size, and a third locked dimension unlocks the one pulled longest ago', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ setAppTab('tl'); Object.assign(state, { lockW:false, lockD:false, lockH:false, tilt:0 }); TL_LOCK_ORDER = []; tlSyncUI(); refresh(); edit3dSet(true);
    let n = 0, nf = 0; group.traverse(o=>{ if(o.userData && o.userData.boxHandle){ n++; if(o.userData.boxHandle.n===1) nf++; } }); if(n!==14 || nf!==6) bad.push(n + ' handles');
    const d0 = computeDesign(state), D1 = Math.round(d0.dext/5)*5 + 20; tlResize(d0.wext, d0.hext, D1, ['z']); refresh(); const d1 = computeDesign(state); if(!state.lockD || Math.abs(d1.dext - D1) > 2) bad.push(`depth ${gFix(d1.dext, 1)} for ${D1}, lock ${state.lockD}`);
    tlResize(d1.wext + 20, d1.hext, d1.dext, ['x']); tlResize(d1.wext, d1.hext + 100, d1.dext, ['y']); if(state.lockD || !state.lockW || !state.lockH) bad.push('locks ' + [state.lockW, state.lockD, state.lockH]); else det = `depth ${gFix(d1.dext, 0)} mm for ${D1}; then W and H locked, D released`;
  } finally{ edit3dSet(false); back(); keepAll(); setAppTab(keepTab); try{ tlSyncUI(); refresh(); }catch(e){} }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Structure','v368.docs','Maths and Guide describe v3.68: side and back panels on shaped boxes and shaped-box resizing (Sealed, Ported), mounting from behind and handles (Open Baffle), drivers off the front (Crossover), Which panel and handles (TL), and the common guide', ()=>{ const bad = [], chk = (txt, re, nm)=>{ if(!re.test(txt)) bad.push(nm); };
  ['sealed','ported','ob','xo'].forEach(id=>{ const t = GT[id]; if(!t.d) t.d = t.compute(t.s); });   // on its own the check may come before any tab was opened
  ['sealed','ported'].forEach(id=>{ const t = GT[id]; chk(t.maths(t.d, t.s), /Side and back panels on a shaped box/, id + ' maths panels'); chk(t.maths(t.d, t.s), /Resizing a shaped box/, id + ' maths resize'); chk(t.guide, /Panels and handles \(v3\.68\)/, id + ' guide'); });
  chk(GT.ob.maths(GT.ob.d, GT.ob.s), /Drivers mounted from behind/, 'ob maths'); chk(GT.ob.guide, /Mounted from/, 'ob guide'); chk(GT.xo.maths(GT.xo.d, GT.xo.s), /Drivers off the front panel/, 'xo maths');
  chk(TL_GUIDE, /Which panel/, 'TL guide'); chk(TL_GUIDE, /Resize handles/, 'TL guide handles'); const keep = $('mathdrawer-body').innerHTML; renderMathsPanel(computeDesign(state)); chk($('mathdrawer-body').textContent, /Drivers on a side or the back/, 'TL maths'); $('mathdrawer-body').innerHTML = keep;
  chk(DOC_COMMON, /the TL \(a pull locks that dimension/, 'common guide handles'); chk(DOC_COMMON, /on the TL the front or a side/, 'common guide panels');
  return res(!bad.length, bad.join('; ') || 'Sealed, Ported, Open Baffle, Crossover, TL and common guide'); });
tAdd('Visual','v369.ws','Workspace (wider than 900 px): menu, settings panel, 3D view from left to right, and the panel shows only the chosen step; every step can be reached and opening a section from another step moves the strip', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, keepStep = WS.step, cols = [...document.querySelectorAll('.sidepane > section.grp')].map(x=> [x, x.classList.contains('collapsed')]), bad = []; let det = '';
  try{ if(!wsOn()) return res(true, 'phone / small tablet: slide-over menu'); setAppTab('ported'); flowSetWays(2); wsGo('type');
    const rail = $('ws-rail'), sp = flowPane('ported'), main = $('tab-ported').querySelector('.mainpane'), rr = rail.getBoundingClientRect(), sr = sp.getBoundingClientRect(), mr = main.getBoundingClientRect();
    if(!(rr.right <= sr.left + 1 && sr.right <= mr.left + 1)) bad.push(`order: strip ${Math.round(rr.left)}–${Math.round(rr.right)}, view ${Math.round(mr.left)}–${Math.round(mr.right)}, panel ${Math.round(sr.left)}–${Math.round(sr.right)}`);
    const vis = ()=> [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.offsetParent).map(x=> flowSecT(x));
    let v = vis(); if(!(v.slice(0, 4).join()==='Speaker type,Shape,Speaker location,Add driver' && v.includes('Tweeter') && v.includes('Woofer') && v.slice(6).join()==='Add port,Port row')) bad.push('Type & Elements shows ' + v.join(', '));
    wsGo('drivers'); if(WS.step!=='type' || $('ws-rail').querySelector('[data-ws="drivers"]')) bad.push('a separate Drivers step is still there');
    wsGo('main'); v = vis(); if(!v.some(t=> /^(Enclosure|Box)/.test(t)) || v.includes('Woofer') || v.includes('Checks')) bad.push('Enclosure shows ' + v.join(', '));
    wsGo('checks'); v = vis(); if(!(v.length===1 && /^Checks/.test(v[0]))) bad.push('Checks shows ' + v.join(', '));
    wsGo('cut'); v = vis(); if(!(v.length===4 && /^Driver list/.test(v[0]) && /^Crossover parts/.test(v[1]) && /^Cut list/.test(v[2]) && /^Build pack/.test(v[3]))) bad.push('Cut list shows ' + v.join(', '));
    wsGo('display'); v = vis(); if(!(v.length===10 && v.some(t=> /^3D print$/.test(t)) && v.some(t=> /^Colours$/.test(t)) && v.some(t=> /^Data bubbles$/.test(t)) && v.some(t=> /^Graph$/.test(t)) && v.some(t=> /^Solver status$/.test(t)) && v.some(t=> /^Processor$/.test(t)) && /^General/.test(v[0]) && /^Display/.test(v[4]) && v.some(t=> /^Amp$/.test(t)) && v.some(t=> /^Graphics card/.test(t)))) bad.push('Settings shows ' + v.join(', '));
    wsGo('xo'); if(window.appTab!=='xo' || !rail.querySelector('[data-ws="xo"]').classList.contains('on')) bad.push('Crossover step did not open the Crossover');
    wsGo('main'); if(window.appTab!=='ported') bad.push('Enclosure did not come back from the Crossover');
    wsGo('checks'); const enc = [...sp.querySelectorAll(':scope > section.grp')].find(x=> /^(Enclosure|Box)/.test(flowSecT(x))); enc.classList.remove('collapsed'); WS_OBS.takeRecords().length;
    if(!enc.offsetParent) bad.push('an opened section from another step stays hidden');
    det = 'strip | panel | view; Type, Drivers, Enclosure, Crossover, Cut list, Checks and Display each show their own';
  } finally{ back(); keepAll(); WS.step = keepStep; setAppTab(keepTab); cols.forEach(([x, c])=> x.classList.toggle('collapsed', c)); wsApply(false); }
  return res(!bad.length, bad.join('; ') || det, '#ws-rail'); });
tAdd('Visual','v370.mob','Workspace on phones and small tablets: the steps are a bar along the bottom of an upright phone, a tap opens the panel on that step only, a second tap closes it', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, keepStep = WS.step, cols = [...document.querySelectorAll('.sidepane > section.grp')].map(x=> [x, x.classList.contains('collapsed')]), bad = []; let det = '';
  try{ if(wsOn()) return res(true, 'wide screen: the strip is on the left'); setAppTab('ported'); flowSetWays(2); document.body.classList.remove('side-open'); flowPane('ported').style.transition = 'none';
    const rail = $('ws-rail'), main = $('tab-ported').querySelector('.mainpane'), rr = rail.getBoundingClientRect(), mr = main.getBoundingClientRect(), side = document.body.classList.contains('ws-left');
    if(side ? !(rr.right <= mr.left + 1 && rr.left < 1 && rr.width < 80 && rr.bottom <= innerHeight + 1) : !(rr.top >= mr.bottom - 1 && rr.bottom <= innerHeight + 1 && rr.height > 40)) bad.push(`bar ${Math.round(rr.top)}–${Math.round(rr.bottom)}, model ends ${Math.round(mr.bottom)}`);
    if(rail.scrollWidth > rail.clientWidth + 2 && innerWidth > 600) bad.push('the bar scrolls on a tablet');
    rail.querySelector('[data-ws="type"]').click(); const sp = flowPane('ported'), vis = ()=> [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.offsetParent).map(x=> flowSecT(x));
    if(!document.body.classList.contains('side-open')) bad.push('a tap did not open the panel'); const v = vis(); if(!(v.includes('Woofer') && v.includes('Speaker type') && !v.includes('Checks'))) bad.push('the panel shows ' + v.join(', '));
    const spr = sp.getBoundingClientRect(); if(side ? sp.offsetLeft < rail.offsetWidth - 1 || getComputedStyle(sp).position==='static' : spr.bottom > rr.top + 1) bad.push('the panel covers the bar');
    rail.querySelector('[data-ws="type"]').click(); if(document.body.classList.contains('side-open')) bad.push('a second tap did not close it');
    lsdRun.fb.go.click(); lsdRun.fb.pop.querySelector('[data-op=all]').click(); const v2 = vis(); if(!(v2.length===1 && /^Checks/.test(v2[0]))) bad.push('Checks shows ' + v2.join(', '));
    sp.style.transition = ''; det = `bar of ${rail.querySelectorAll('.ws-ri').length} steps; tap opens that step, tap again closes`;
  } finally{ document.body.classList.remove('side-open'); back(); keepAll(); WS.step = keepStep; setAppTab(keepTab); cols.forEach(([x, c])=> x.classList.toggle('collapsed', c)); wsApply(false); }
  return res(!bad.length, bad.join('; ') || det, '#ws-rail'); });
tAdd('Visual','v369.calm','Calmer menu: sentence-case headings, no − / + buttons, the up / down arrows only on the row in use, panel numbers off by default', ()=>{ const keepTab = window.appTab, bad = [];
  try{ if(!wsOn()) return res(true, 'phone / small tablet'); setAppTab('sealed'); const sp = flowPane('sealed'), h = sp.querySelector(':scope > section.grp > h2');
    if(getComputedStyle(h).textTransform==='uppercase') bad.push('headings in capitals'); const nb = sp.querySelector('.numwrap .nstep'); if(nb && getComputedStyle(nb).display!=='none') bad.push('− / + still shown');
    const sp2 = sp.querySelector('.numwrap .spin'); if(sp2 && getComputedStyle(sp2).visibility!=='hidden') bad.push('arrows shown on an idle row');
    if(APP_KEY && !(JSON.parse(lsdLS.getItem(APP_KEY) || '{}').showNums===true) && APP.showNums!==false && !('showNums' in JSON.parse(lsdLS.getItem(APP_KEY) || '{}'))) bad.push('panel numbers on by default');
  } finally{ setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || 'quiet headings, arrows on hover, numbers off'); });
tAdd('Maths','v371.wgmath','Waveguide pair maths: the OS profile meets the throat and the coverage angle, the rim leaves the mouth along the wall (no kink), the dipole path and notch follow the rim, and the gain from Molloy\'s Q', ()=>{ const s = Object.assign({}, GT.ob.defaults, { twWg:true }), m = wgModel(s), bad = [];
  if(Math.abs(wgOS(9, 60, 1, 0) - 9) > 1e-9) bad.push('throat'); const big = wgOS(9, 60, 1, 1e5); if(Math.abs(Math.atan((wgOS(9, 60, 1, 1e5 + 1) - big)/1)*180/Math.PI - 60) > 0.01) bad.push('coverage angle');
  const W = 2*Math.sqrt(81 + 35*35*3); if(Math.abs(m.mouth[0] - W) > 0.01) bad.push('mouth ' + m.mouth[0]); const G = wgRings(s, 24), D = Math.sqrt(W*W/4 + 35*35) + 2*s.wgR*(G.pe - G.am) + 2*G.z1 - 35; if(Math.abs(m.D - D) > 0.01) bad.push('D ' + m.D);
  const r = G.rings, i0 = 24, a1 = r[i0+1][0], a0 = r[i0][0], b0 = r[i0-1][0], ang = (u, v)=> Math.atan2(v[0] - u[0], v[2] - u[2]); if(Math.abs(ang(b0, a0) - ang(a0, a1))*180/Math.PI > 15) bad.push('a kink at the mouth lip: ' + gFix(Math.abs(ang(b0, a0) - ang(a0, a1))*180/Math.PI, 0) + '°');
  if(Math.abs(m.fn - GC*1000/D) > 0.5 || Math.abs(m.fp - m.fn/2) > 0.5) bad.push('notch / peak'); const Q = 180/(Math.asin(Math.sin(Math.PI/3)*Math.sin(40*Math.PI/180))*180/Math.PI); if(Math.abs(m.Q - Q) > 1e-6 || !(m.gain > 1.5 && m.gain < 4)) bad.push('gain ' + m.gain);
  const h0 = cAbs(m.H(150)), hp = cAbs(m.H(m.fp)), h1 = cAbs(m.H(12000)); if(!(h0 < 0.6 && hp > 1.5 && h1 > 1)) bad.push(`response ${gFix(h0, 2)} at 150 Hz, ${gFix(hp, 2)} at the dipole peak, ${gFix(h1, 2)} at 12 kHz`);
  return res(!bad.length, bad.join('; ') || `mouth ${gFix(m.mouth[0], 0)} × ${gFix(m.mouth[1], 0)} mm, D ${gFix(m.D, 0)} mm, notch ${gFix(m.fn, 0)} Hz, gain ${gFix(m.gain, 1)} dB`); });
tAdd('Function','v371.wg','Waveguide pair on the Open Baffle: the STL half is a closed solid that fits a 220 mm bed, the baffle gets the pod opening, the model shows both halves, the cut list lists two halves, the Crossover hears it', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ flowType('ob'); if(FLOW.spk!=='ob') FLOW.spk = 'ob'; flowSetWays(2); const t = GT.ob; Object.assign(t.s, { twWg:false }); gRefresh(t); clearTimeout(t.timer); const g0 = xoDrv('t', GT.xo.s).G;
    Object.assign(t.s, { twWg:true, obView:'wg' }); gRefresh(t); clearTimeout(t.timer); const M = wgMesh(t.s, 48), E = {};
    for(let i=0;i<M.t.length;i+=3) for(let k=0;k<3;k++){ const a = M.t[i+k], b = M.t[i+(k+1)%3], key = a < b ? a + '_' + b : b + '_' + a; E[key] = (E[key] || 0) + 1; }
    const odd = Object.values(E).filter(v=> v!==2).length; if(odd) bad.push(odd + ' open edges'); if(!(M.vol > 1000)) bad.push('volume ' + M.vol);
    const u = PC.stl(M, 'x'); if(new DataView(u.buffer).getUint32(80, true)!==M.t.length/3) bad.push('STL triangle count'); const m = wgModel(t.s); if(!m.fits) bad.push('does not fit 220 mm');
    const L = mntObLayout(t.s, t.d), tw = L.front.find(o=> o.wg); if(!tw || !tw.rect || Math.abs(tw.w - m.hole[0]) > 0.01) bad.push('no pod opening in the baffle');
    gDraw(t); let halves = 0; t.group.traverse(o=>{ if(o.userData && o.userData.wgHalf) halves++; }); if(halves!==2) bad.push(halves + ' halves drawn');
    if(!t.cut(t.d, t.s).some(r=> /Waveguide half/.test(r.part) && r.qty===2)) bad.push('cut list'); if(!/Symmetrical waveguide pair/.test(t.maths(t.d, t.s))) bad.push('maths');
    const c = t.chart(t.d, t.s); if(!(c.fmax===20000 && /waveguide/i.test(c.title))) bad.push('graph');
    const g1 = xoDrv('t', GT.xo.s).G, dl = gDb(cAbs(g1(200))) - gDb(cAbs(g0(200))), dh = gDb(cAbs(g1(10000))) - gDb(cAbs(g0(10000))); if(!(dl < -3 && dh > 0)) bad.push(`crossover ${gFix(dl, 1)} dB at 200 Hz, ${gFix(dh, 1)} dB at 10 kHz`);
    let sz = []; ['x','y','z'].forEach((a, k)=>{ let lo = 1e9, hi = -1e9; for(let i=k;i<M.p.length;i+=3){ lo = Math.min(lo, M.p[i]); hi = Math.max(hi, M.p[i]); } sz.push(hi - lo); });
    det = `half ${sz.map(v=> gFix(v, 0)).join(' × ')} mm, ${M.t.length/3} triangles, closed; crossover ${gFix(dl, 1)} dB at 200 Hz (dipole loss), +${gFix(dh, 1)} dB at 10 kHz`;
  } finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v372.wgfind','The tweeter waveguide is found in the Drivers step of an Open Baffle (with the Woofer and Tweeter), and a one-way design says it needs a tweeter', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, keepStep = WS.step, cols = [...document.querySelectorAll('.sidepane > section.grp')].map(x=> [x, x.classList.contains('collapsed')]), bad = []; let det = '';
  try{ flowType('ob'); if(FLOW.spk!=='ob') FLOW.spk = 'ob'; flowSetWays(2); GT.ob.s.twWg = true; setAppTab('ob'); gRefresh(GT.ob); clearTimeout(GT.ob.timer); const sp = flowPane('ob'), w = [...sp.querySelectorAll(':scope > section.grp')].find(x=> flowSecT(x)==='Tweeter waveguide');   // v0.421 the row shows only for a design that uses the waveguide
    if(!w || wsStepOf(w)!=='type') bad.push('not in the Type & Elements step');
    if(wsOn()){ wsGo('drivers'); const v = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.offsetParent).map(x=> flowSecT(x)); if(!v.includes('Tweeter waveguide') || !v.includes('Woofer')) bad.push('Drivers shows ' + v.join(', ')); else det = 'Drivers: ' + v.join(', '); }
    flowSetWays(1); gRefresh(GT.ob); clearTimeout(GT.ob.timer); w.classList.remove('collapsed'); const hint = w.querySelector('[data-gf="_wgnotw"]') || [...w.querySelectorAll('*')].find(x=> /Needs a tweeter/.test(x.textContent) && !x.children.length);
    if(!hint || !hint.offsetParent && wsOn()) bad.push('no "needs a tweeter" message on a one-way');
  } finally{ back(); keepAll(); WS.step = keepStep; setAppTab(keepTab); cols.forEach(([x, c])=> x.classList.toggle('collapsed', c)); wsApply(false); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v373.pwg','Horn / waveguide → Planar waveguide: double-sided prints two identical closed halves that fit the plate with the dipole notch, single-sided is one waveguide with a 1 mm recess and no notch; STL export, parts list, graph and maths follow', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ flowType('horn'); const t = GT.print; if(window.appTab!=='print') setAppTab('print'); Object.assign(t.s, { shape:'pwg', pwgDbl:true, plate:'medium', split:true }); gRefresh(t); clearTimeout(t.timer); let d = t.d;
    if(!d.ok) return res(false, 'not valid: ' + d.err); if(!d.closed) bad.push('half not closed'); if(d.parts.length!==1 || !d.parts[0].fit) bad.push(`${d.parts.length} parts, fit ${d.parts[0] && d.parts[0].fit}`);
    const sel = t.pane.querySelector('select[data-g="shape"]'); if(sel && ![...sel.options].some(o=> o.value==='pwg' && !o.hidden)) bad.push('not in the Geometry list');
    if(!t.pane.querySelector('[data-gf="pwgDbl"]')) bad.push('no Double-sided switch'); const c = t.cut(d, t.s); if(!(c[0].qty===2 && /Waveguide half/.test(c[0].part))) bad.push('parts list should say two halves');
    const ch = t.chart(d, t.s); if(!ch.marks.some(m=> m.l==='notch')) bad.push('no dipole notch on the graph'); if(!/Symmetrical waveguide pair/.test(t.maths(d, t.s))) bad.push('maths');
    gDraw(t); let h2 = 0; t.group.traverse(o=>{ if(o.userData && o.userData.wgHalf) h2++; }); if(h2!==2) bad.push(h2 + ' halves drawn');
    const z2 = Math.min(...d.G.mesh.p.filter((v, i)=> i % 3===2 && Math.abs(d.G.mesh.p[i-2]) < 5 && Math.abs(d.G.mesh.p[i-1]) < 5)); const pk = d.G.pwg.p;
    t.s.pwgDbl = false; gRefresh(t); clearTimeout(t.timer); d = t.d; if(!d.ok || !d.closed) bad.push('single-sided not valid'); if(Math.abs(d.G.pwg.p - 1) > 1e-9) bad.push('single-sided recess ' + d.G.pwg.p);
    const ch1 = t.chart(d, t.s); if(ch1.marks.some(m=> m.l==='notch')) bad.push('single-sided shows a dipole notch'); if(t.cut(d, t.s)[0].qty!==1) bad.push('single-sided qty');
    gDraw(t); let h1 = 0; t.group.traverse(o=>{ if(o.userData && o.userData.wgHalf) h1++; }); if(h1!==1) bad.push(h1 + ' halves drawn single-sided');
    const B = prtBuild(t.s); const u = PC.stl(B.G.mesh, 'x'); if(new DataView(u.buffer).getUint32(80, true)!==B.G.mesh.t.length/3) bad.push('STL');
    det = `double: 2 × ${d.parts[0].size.map(v=> Math.round(v)).join(' × ')} mm halves (pocket ${gFix(pk, 1)} mm); single: one piece, 1 mm recess`;
  } finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Function','v374.sys','Library → Systems: Open closes the Library and lands on the design (its tab and saved step); the GRS PT2522-4 planar waveguide is a built-in system that opens on Horn / waveguide → Planar waveguide, double-sided; a saved design keeps its step', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, keepStep = WS.step, keepL = JSON.stringify(LIBU), keepP = JSON.stringify(GT.print.s), cols = [...document.querySelectorAll('.sidepane > section.grp')].map(x=> [x, x.classList.contains('collapsed')]), keepCol = JSON.stringify(FLOW.col), bad = []; let det = '';
  const openSys = id=>{ LV.lib = 'systems'; LV.sys = id; openOvl('library'); const ob = [...document.querySelectorAll('#ovl-tools button')].find(b=> b.textContent==='Open'); if(!ob){ bad.push('no Open for ' + id); return false; } ob.click(); return true; };
  try{ const y = sysAll().find(q=> q.id==='sys-pt2522-wg'); if(!y || !y.builtin) bad.push('no built-in waveguide system'); else if(!sysSummary(y).some(r=> r[0]==='Waveguide' && /Double-sided/.test(r[1]))) bad.push('the summary does not name the waveguide');
    setAppTab('sealed'); wsGo('checks');
    if(openSys('sys-pt2522-wg')){ const s = GT.print.s;
      if(ovlCur || !$('ovl').hidden) bad.push('the Library stayed open');
      if(window.appTab!=='print') bad.push('landed on ' + window.appTab);
      if(!(s.shape==='pwg' && s.pwgDbl===true && s.wgAH===60 && s.wgAV===40 && s.wgL===35 && s.wgR===25 && s.wgName==='GRS PT2522-4')) bad.push('waveguide settings ' + JSON.stringify([s.shape, s.pwgDbl, s.wgAH, s.wgAV, s.wgL, s.wgR]));
      if(WS.step!=='main') bad.push('step ' + WS.step); const on = $('ws-rail').querySelector('.ws-ri.on'); if(!on || on.dataset.ws!=='main') bad.push('the strip lights ' + (on && on.dataset.ws));
      const sp = flowPane('print'), open = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> !x.classList.contains('ws-off') && x.offsetParent); if(!open.length) bad.push('nothing on the Enclosure step');
      gRefresh(GT.print); clearTimeout(GT.print.timer); if(!GT.print.d || !GT.print.d.ok) bad.push('the waveguide does not build'); }
    setAppTab('room'); if(openSys('sys-our-2way')){ if(window.appTab!=='ported' || WS.step!=='main' || flowWays()!==2) bad.push(`our 2-way landed on ${window.appTab} step ${WS.step} ${flowWays()}-way`); }
    setAppTab('ported'); wsGo('checks'); const n = sysSnap('t'); if(!n || n.step!=='checks') bad.push('a saved design did not keep its step (' + (n && n.step) + ')');
    setAppTab('sealed'); wsGo('type'); sysApply(Object.assign({}, n, { step:'xo' })); if(window.appTab!=='xo') bad.push('a system saved on the Crossover step opened on ' + window.appTab);
    det = 'waveguide → Free shape, Planar waveguide double-sided, Enclosure step; our 2-way → Ported, Enclosure; a saved step comes back';
  } finally{ try{ closeOvl(); }catch(e){} LIBU = JSON.parse(keepL); libSave(); LV.lib = 'drivers'; LV.sys = null; LV.sysMsg = ''; const P = GT.print; P.s = JSON.parse(keepP); gChanged(P); back(); keepAll(); setAppTab(keepTab); WS.step = keepStep; try{ localStorage.setItem('lsd-ws-step', keepStep); }catch(e){} wsApply(false); FLOW.col = JSON.parse(keepCol); cols.forEach(([x, c])=> x.classList.toggle('collapsed', c)); }
  return res(!bad.length, bad.join('; ') || det, '#ws-rail'); });
tAdd('Function','v534.open','A saved design opens with its own crossover: the same level cuts and parts whatever was open before, also when it was saved without its parts, and automatic fitting starts again at the next change', ()=>{ const back = flowTestKeep(), tab = window.appTab, bad = [], X = GT.xo, sys = id=> sysAll().find(y=> y.id===id), was = ['ported', 'print', 'ob', 'room'].map(id=> [GT[id], JSON.stringify(GT[id].s)]);
  const see = ()=>{ const s = X.s; return JSON.stringify([XO_PADS.map(k=> s[k]), s.adj && s.adj.v, s.wSens, s.Wb]); }, open = y=>{ sysApply(y, true); const a = see(); gRefresh(GT[y.spk]); gRefresh(X); if(see()!==a) bad.push(y.id + ' changed after it opened: ' + a + ' then ' + see()); if(xoAutoDue(X.s)) bad.push(y.id + ' waits for another fit'); return a; };
  try{ const o = sys('sys-hps-orig'), got = ['sys-pt2522-wg', 'sys-hps-orig', 'sys-our-2way', 'sys-mjk-ob', 'sys-hps-now'].map(id=>{ sysApply(sys(id), true); return open(o); });
    if(new Set(got).size > 1) bad.push('depends on what was open: ' + [...new Set(got)].join(' / ')); { const c = X.s.padT; X.s.adj = null; xoFit(X.s); if(X.s.padT!==c) bad.push(`tweeter cut ${c}, a fresh fit gives ${X.s.padT}`); if(!(Math.abs(X.s.wSens - 96) < 0.3)) bad.push('woofer level ' + X.s.wSens); } if(!X.s.adj || !X.s.adj.v) bad.push('no parts');
    // set by hand with AUTO off, saved and opened again: with its parts, and as an older save without them
    X.s.auto = false; X.s.padT = 4.5; gRefresh(X); const y = sysSnap('t'), a = see(); if(!y.gt.xo.adj) bad.push('saved without its parts'); sysApply(sys('sys-our-2way'), true); if(open(y)!==a) bad.push('a saved design came back as ' + see() + ', was ' + a); const old = JSON.parse(JSON.stringify(y)); delete old.gt.xo.adj; const p = open(old); sysApply(sys('sys-pt2522-wg'), true); if(open(old)!==p || X.s.padT!==4.5) bad.push('an older save: ' + see() + ', was ' + p);
    const odd = JSON.parse(JSON.stringify(y)); (odd.gt.xo.adj = odd.gt.xo.adj || {}).t = ['x']; open(odd); if(!X.s.adj || X.s.adj.t.some(v=> !(v > 0))) bad.push('took parts that are not numbers');
    // AUTO on: a save made at today's woofer level keeps its cuts and parts; one made 1 dB lower is fitted once as it opens
    open(o); X.s.adj.t = X.s.adj.t.map(v=> v*1.07); const n = sysSnap('n'); if(!n.gt.xo.adj) bad.push('AUTO on: saved without its parts'); else { n.gt.xo.padT = 8; const k = JSON.stringify(n.gt.xo.adj.t); open(n); if(X.s.padT!==8 || JSON.stringify(X.s.adj.t)!==k) bad.push('AUTO on: did not keep its own parts');
      const l = JSON.parse(JSON.stringify(n)); l.gt.xo.wSens = +(n.gt.xo.wSens - 1).toFixed(1); open(l); const e = see(); open(o); if(see()!==e) bad.push('a save at the old level was not fitted again: ' + e); }
    // AUTO on: a changed driver or box fits again
    open(o); const f0 = X.s.fitSig, v0 = JSON.stringify(X.s.adj); X.s.tSens = 103; gRefresh(X); if(X.s.fitSig===f0 || JSON.stringify(X.s.adj)===v0 || !(X.s.padT < 9)) bad.push('a new tweeter level was not fitted: ' + X.s.padT);
    open(o); const f1 = X.s.fitSig; GT.ported.s.Vb = 40; gRefresh(GT.ported); gRefresh(X); if(X.s.fitSig===f1) bad.push('a new box was not fitted');
  } finally { was.forEach(([T, j])=>{ T.s = JSON.parse(j); gRefresh(T); clearTimeout(T.timer); T.last = gSnap(T); }); back(); try{ setAppTab(tab); }catch(e){} } return res(!bad.length, bad.join('; ').slice(0, 900) || 'five starting points, five kinds of save, and a refit after a change'); });
tAdd('Maths','v534.level','The woofer is as loud in the crossover as in the sealed box, in Compare and in a sum from volts: 2.83 V into the coil at Re', ()=>{ const back = flowTestKeep(), tab = window.appTab, bad = [], got = [], X = GT.xo, was = ['sealed', 'ported'].map(id=> [GT[id], JSON.stringify(GT[id].s)]);
  try{ ['sealed', 'ported'].forEach(id=>{ if(FLOW.spk==='print') encMaterial('sheets'); flowType(id); flowSetWays(2); [[30, 0.31, 42.6, 3.1, 118], [51, 0.51, 62.9, 5.3, 543.3]].forEach(([Fs, Qes, Vas, Re, Sd])=>{ const T = GT[id], s = T.s; Object.assign(s, { Fs, Qes, Qts:+(1/(1/Qes + 1/5)).toFixed(3), Vas, Re, Sd }); gRefresh(T); flowLinkXo(); gRefresh(X);
      const Cms = Vas/1000/(1.204*343*343*Math.pow(Sd/1e4, 2)), w = 2*Math.PI*Fs, Mms = 1/(w*w*Cms), Bl = Math.sqrt(w*Mms*Re/Qes), volts = 20*Math.log10(1.204/(2*Math.PI)*Sd/1e4*Bl*2.83/(Re*Mms)/2e-5);
      const box = T.d.spl + 10*Math.log10(8/T.d.ReEq), cmp = lsdCompare.measure(sysSnap('t')).sens, app = lsdLevel.drv({ Fs, Vas, Qes, Re }); got.push(X.s.wSens.toFixed(1)); [['volts', volts], ['the box', box], ['Compare', cmp], ['the level readout', app]].forEach(([n, v])=>{ if(!(Math.abs(X.s.wSens - v) < 0.3)) bad.push(`${id} ${Fs} Hz: crossover ${X.s.wSens}, ${n} ${(+v).toFixed(2)}`); }); }); });
  } finally { was.forEach(([T, j])=>{ T.s = JSON.parse(j); gRefresh(T); clearTimeout(T.timer); T.last = gSnap(T); }); back(); try{ setAppTab(tab); }catch(e){} } return res(!bad.length, bad.join('; ').slice(0, 900) || got.join(', ') + ' dB'); });
tAdd('Function','v374.dl','Opened outside the Claude app (GitHub Pages, a local file), downloads fall back to the browser: Save, STL, DXF and CSV save a file instead of "Unavailable here"', ()=>{
  if(window.claude && typeof window.claude.use==='function') return res(true, 'in the Claude app: its own downloads are used');
  const bad = []; if(!downloadsApi || !downloadsApi.browser || typeof downloadsApi.save!=='function') bad.push('no browser download fallback');
  else { const keep = URL.createObjectURL; let made = null; URL.createObjectURL = b=>{ made = b; return 'blob:test'; };
    try{ const a0 = HTMLAnchorElement.prototype.click; let clicked = null; HTMLAnchorElement.prototype.click = function(){ clicked = this.download; };
      try{ downloadsApi.save({ filename:'t.stl', data:new Uint8Array([1, 2, 3]) }); } finally{ HTMLAnchorElement.prototype.click = a0; }
      if(!made || made.size!==3) bad.push('the file was not made'); if(clicked!=='t.stl') bad.push('not saved as t.stl (' + clicked + ')'); }
    finally{ URL.createObjectURL = keep; } }
  return res(!bad.length, bad.join('; ') || 'a 3-byte t.stl is handed to the browser to save'); });
tAdd('Visual','v375.opt','The Checks step is Optimise, and the blue Optimise button is in the top bar on that step and on every other', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = [];
  try{ if(!WS_STEPS.some(q=> q[0]==='checks' && q[1]==='Optimise')) bad.push('the step is not called Optimise'); if($('ws-rail').querySelector('[data-ws="checks"]')) bad.push('the strip still has Optimise');
    setAppTab('sealed'); ['checks','main'].forEach(step=>{ wsGo(step); lsdRun.sync(); const b = lsdRun.bar.querySelector('.rb-opt'), r = b.getBoundingClientRect(), head = document.querySelector('header').getBoundingClientRect();
      if(!(r.height > 0 && r.bottom <= head.bottom + 1)) bad.push(step + ': no button in the top bar'); { const c = t531rgb(getComputedStyle(b.closest('.rb-optw')).borderTopColor); if(!(c[2] > c[0] + 40 && c[2] > c[1] + 10) && !b.classList.contains('done')) bad.push(step + ': not blue'); }; });
    const sp = flowPane('sealed'); wsGo('checks'); if(![...sp.querySelectorAll(':scope > section.grp')].some(x=> flowSecT(x)==='Checks')) bad.push('no Checks'); }
  finally{ document.body.classList.remove('side-open'); back(); keepAll(); setAppTab(keepTab); lsdRun.sync(); }
  return res(!bad.length, bad.join('; ') || 'in the top bar on both steps', '#run-bar'); });
tAdd('Visual','v375.ovlx','A window\'s × sits on the title line at the far right, even when the buttons beside the title wrap', ()=>{ const bad = []; let det = '';
  try{ ['roadmap','library','tests'].forEach(k=>{ if(!OVL[k]) return; openOvl(k); const x = $('ovl-close').getBoundingClientRect(), h = $('ovl-title').getBoundingClientRect(), w = document.querySelector('.ovl-win').getBoundingClientRect();
      if(Math.abs((x.top + x.bottom)/2 - (h.top + h.bottom)/2) > 12) bad.push(k + ': × not on the title line'); if(w.right - x.right > 24) bad.push(k + ': × not at the far right');
      const tl = $('ovl-tools').getBoundingClientRect(); if(tl.width > 0 && x.left < tl.right - 1 && x.bottom > tl.top + 1 && x.top < tl.bottom - 1) bad.push(k + ': × covers a button'); });
    det = '× on the title line, far right'; }
  finally{ try{ closeOvl(); }catch(e){} }
  return res(!bad.length, bad.join('; ') || det, '#ovl-close'); });
tAdd('Function','v375.box','Sealed box and Ported box are two entries of the Speaker type list, with no switch under it (v0.535); picking one opens it, also from another type', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = [];
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('sealed'); segSelAll(); const dd = ()=> $('tab-' + window.appTab).querySelector('.segsel-type'), pick = n=>{ const s = dd(), o = [...s.options].find(q=> q.textContent.startsWith(n)); s.value = o.value; s.dispatchEvent(new Event('change')); segSelAll(); }, reads = ()=> dd().options[dd().selectedIndex].textContent;
    if(document.querySelector('.boxkind')) bad.push('the Sealed | Ported switch is still there'); [['Ported box','ported'],['Sealed box','sealed'],['Transmission line','tl'],['Ported box','ported']].forEach(([n, id])=>{ pick(n); if(FLOW.spk!==id || window.appTab!==id) bad.push(n + ' opened ' + FLOW.spk); if(!reads().startsWith(n)) bad.push('the list reads ' + reads() + ' on ' + id); }); }
  finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || 'two entries, no switch', '.segsel-type'); });
tAdd('Structure','v375.shape','Material comes straight after the drivers (v0.389), then the box; Shape is right under Speaker type on Sealed, Ported and the open baffle (v0.535)', ()=>{ const bad = [], keep = window.appTab;
  try{ ['sealed','ported'].forEach(id=>{ setAppTab(id); flowBuild(); const T = [...flowPane(id).querySelectorAll(':scope > section.grp:not(.pt-row):not(.pt-add)')].filter(x=> x.style.display!=='none').map(flowSecT), e = T.indexOf('Material'), sh = T.indexOf('Shape'); if(!(e > 0 && T[e + 1]==='Box' && /^(Driver|Woofer)$/.test(T[e - 1]) && sh===1)) bad.push(id + ': ' + T.slice(Math.max(0, e - 1), e + 2).join(', ') + ' … Shape at ' + sh); });
    const bf = GT.ob.sections.find(x=> x.h==='Shape'); if(!bf || bf.f[0].k!=='shape') bad.push('Shape starts with ' + (bf && bf.f[0].k)); }
  finally{ setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'Shape under the type, Material before the box'); });
tAdd('Function','v375.tilt','Lean back on Sealed and Ported: the box tilts back onto its back bottom edge, the notes and Maths give the aim 3 m away, the set-back and the floor depth; the volume and cut list do not change; Edit handles step aside while it leans', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, keepE = APP.edit3d, bad = []; let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); ['sealed','ported'].forEach(id=>{ flowType(id); flowSetWays(2); const t = GT[id], s0 = JSON.stringify(t.s);
      t.s.tilt = 0; gRefresh(t); clearTimeout(t.timer); edit3dSet(true); gDraw(t); const b0 = new THREE.Box3(); t.group.children.forEach(c=>{ if(!(c.userData && (c.userData.boxHandles || c.userData.edm))) b0.expandByObject(c); }); const cut0 = JSON.stringify(t.cut(t.d, t.s)), hd0 = t.group.children.some(c=> c.userData && c.userData.boxHandles);
      t.s.tilt = 10; gRefresh(t); clearTimeout(t.timer); gDraw(t); const b1 = new THREE.Box3().setFromObject(t.group), sz0 = b0.getSize(new THREE.Vector3()), sz1 = b1.getSize(new THREE.Vector3()), r = 10*Math.PI/180;
      const want = sz0.z*Math.cos(r) + sz0.y*Math.sin(r); if(!(Math.abs(sz1.z - want) < 0.12*want)) bad.push(`${id}: floor depth ${Math.round(sz1.z)} vs ${Math.round(want)}`); if(!(sz1.z > sz0.z + 0.5*sz0.y*Math.sin(r))) bad.push(id + ': the model did not lean');
      if(b1.min.y < b0.min.y - 1 || !(b1.max.z < b0.max.z)) bad.push(id + ': it did not rest on its back bottom edge with the front raised');
      if(JSON.stringify(t.cut(t.d, t.s))!==cut0) bad.push(id + ': the cut list changed'); if(hd0 && t.group.children.some(c=> c.userData && (c.userData.boxHandles || c.userData.edm))) bad.push(id + ': handles or sizes still on a leaning box');
      const n = t.notes(t.d, t.s).map(x=> x[1]).join(' '), m = n.match(/aim (\d+) mm higher/); if(!m || Math.abs(+m[1] - 3000*Math.tan(r)) > 1) bad.push(id + ': no aim note (' + (m && m[1]) + ')'); if(!/sets? .* further back/.test(n) && !/further back/.test(n)) bad.push(id + ': no set-back for the tweeter');
      if(!/Lean back/.test(t.maths(t.d, t.s))) bad.push(id + ': no Lean back in the Maths');
      t.s.tilt = 0; gRefresh(t); clearTimeout(t.timer); gDraw(t); const b2 = new THREE.Box3(); t.group.children.forEach(c=>{ if(!(c.userData && (c.userData.boxHandles || c.userData.edm))) b2.expandByObject(c); }); if(Math.abs(b2.getSize(new THREE.Vector3()).z - sz0.z) > 1) bad.push(id + ': standing it up did not restore it');
      t.s = JSON.parse(s0); gRefresh(t); clearTimeout(t.timer); gDraw(t); });
    det = `10°: aims ${Math.round(3000*Math.tan(10*Math.PI/180))} mm higher at 3 m, rests on its back bottom edge, cut list unchanged`; }
  finally{ edit3dSet(keepE); back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Maths','v376.gd','Group delay from the complex model: a sealed box (no high-pass) has 2·Qtc/ω₀ at its corner (the 2nd-order result) and a ported box delays the bass more', ()=>{ const bad = [];
  const s = Object.assign({}, GT.sealed.defaults, { hpf:0, vbMode:'qtc', Qtc:0.707 }), d = GT.sealed.compute(s), want = 2*d.Qtc/(2*Math.PI*d.fc)*1000, got = boxGD(d.L, [d.fc])[0][1];
  if(!(Math.abs(got/want - 1) < 0.12)) bad.push(`sealed at fc ${gFix(got, 2)} ms vs ${gFix(want, 2)} ms`);
  const p = GT.ported.compute(Object.assign({}, GT.ported.defaults, { hpf:0 })), fs = gLog(15, 300, 80), gs = Math.max(...boxGD(d.L, fs).map(q=> q[1])), gp = Math.max(...boxGD(p.L, fs).map(q=> q[1]));
  if(!(gp > gs)) bad.push(`ported ${gFix(gp, 1)} ms not above sealed ${gFix(gs, 1)} ms`);
  const h = GT.sealed.compute(Object.assign({}, s, { hpf:30 })), gh = boxGD(h.L, [40])[0][1], g0 = boxGD(d.L, [40])[0][1]; if(!(gh > g0)) bad.push('the high-pass filter adds no delay');
  return res(!bad.length, bad.join('; ') || `sealed ${gFix(got, 2)} ms at fc (theory ${gFix(want, 2)}); ported ${gFix(gp, 1)} ms > sealed ${gFix(gs, 1)} ms; the high-pass adds delay`); });
tAdd('Maths','v376.step','Step response: a sealed box (Qtc 0.707, no high-pass) jumps to about 100 %, swings below zero like a 2nd-order high-pass and settles back to zero', ()=>{
  const d = GT.sealed.compute(Object.assign({}, GT.sealed.defaults, { hpf:0, vbMode:'qtc', Qtc:0.707 })), st = boxStep(d.L, d.f3), y = st.pts.map(q=> q[1]), mx = Math.max(...y.slice(0, 6)), mn = Math.min(...y), last = y[y.length - 1];
  return res(mx > 85 && mx < 125 && mn < -8 && mn > -40 && Math.abs(last) < 5, `peak ${gFix(mx, 0)} %, undershoot ${gFix(mn, 0)} %, end ${gFix(last, 1)} % over ${st.T} ms`); });
tAdd('Maths','v376.modes','Inside modes: fₙ = n·c/(2L) along the inside height, width and depth, sorted, with the ones below the woofer\'s top marked', ()=>{
  const d = GT.sealed.compute(Object.assign({}, GT.sealed.defaults)), M = boxModes(d, d, 'sealed'), b = d.box, h1 = M && M.list.find(m=> m.k==='H1'), w1 = M && M.list.find(m=> m.k==='W1');
  const ok = h1 && w1 && Math.abs(h1.f - 343/(2*b.h/1000)) < 0.01 && Math.abs(w1.f - 343/(2*b.w/1000)) < 0.01 && M.list.every((m, i)=> !i || m.f >= M.list[i-1].f) && M.list.every(m=> m.inBand===(m.f < M.top));
  return res(!!ok, ok ? `H1 ${Math.round(h1.f)} Hz, W1 ${Math.round(w1.f)} Hz, ${M.list.length} modes below 2 kHz` : 'wrong modes'); });
tAdd('Maths','v376.panel','Panel resonance (simply supported plate), and the window-brace pair\'s volume and panel spans (v0.390)', ()=>{ const want = Math.PI/2*0.018*Math.sqrt(3.5e9/(12*750*(1 - 0.0625)))*(1/0.36 + 1/0.16), got = panelF(600, 400, 18, 'mdf');
  const b = { w:300, h:600, d:250, shape:'rect' }, L = braceLay(b, { t:18, brace:'xb', sheet:'mdf', rib:25, bRad:0, bRows:'2', bCols:'2' }, 1, 'none');
  const aA = 300*600 - 4*106*262.5 - 18*300, aB = 250*600 - 4*81*262.5 - 18*300, vol = 18*(aA + aB)/1e6, f = Math.min(panelF(150, 600, 18, 'mdf'), panelF(125, 600, 18, 'mdf'), panelF(150, 125, 18, 'mdf'));   // v0.390: 25 mm ribs, a 38 mm slotted centre rib, 2 × 2 windows each
  return res(Math.abs(got/want - 1) < 1e-9 && L.n===2 && L.winA.length===4 && L.winB.length===4 && Math.abs(L.V - vol) < 1e-9 && Math.abs(L.f - f) < 1e-9 && panelF(600, 400, 18, 'ply') > got*1.5, `600×400×18 MDF ${gFix(got, 0)} Hz; the interlocked pair takes ${gFix(L.V, 3)} L and lifts a 300×600×250 box to ${gFix(L.f, 0)} Hz`); });
tAdd('Function','v376.brace','Bracing: Auto adds the side-to-side and then the front-to-back window brace until the largest free panel clears the target, keeps them off the drivers and ports (behind them, or cut back round them, v0.390), grows the box by their volume, and puts them in the cut list and the model; a box with low panel resonances gets a Brace it fix', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('sealed'); flowSetWays(2); const t = GT.sealed, s0 = JSON.stringify(t.s);
    Object.assign(t.s, { vbMode:'vb', Vb:90, shape:'rect', prop:'golden', brace:'none' }); gRefresh(t); clearTimeout(t.timer); const v0 = t.d.box.w*t.d.box.h*t.d.box.d/1e6, n0 = t.notes(t.d, t.s), fx = n0.find(x=> x[2] && /Brace it/.test(x[2][0]));
    if(!fx) bad.push('no Brace it fix on a 90 L box'); gDraw(t); const m0 = t.group.children.length;
    t.s.brace = 'auto'; gRefresh(t); clearTimeout(t.timer); const B = t.d.box.br, b = t.d.box;
    if(!B || !(B.n >= 1)) bad.push('Auto added no brace'); else {
      if(!(B.f >= B.target || B.n===2)) bad.push(`still ${Math.round(B.f)} Hz with ${B.n} brace(s)`);
      if(Math.abs(b.w*b.h*b.d/1e6 - (v0 + B.V)) > 0.02*v0) bad.push(`box ${gFix(b.w*b.h*b.d/1e6, 2)} L, want ${gFix(v0 + B.V, 2)} L`);
      const ob = braceObst(b.hW ? Object.assign({}, b, { h:b.hW }) : b, t.s, t.d.N, 'sealed').filter(o=> o.face==='front');
      ob.forEach(o=>{ if(B.hasA && B.zAf - B.t/2 < o.dep) bad.push(`the side-to-side brace (${Math.round(B.zAf)} mm back) hits the ${o.who}, ${Math.round(o.dep)} mm deep`);
        if(B.hasB && Math.abs(o.x) < o.fr + B.t/2 && !B.notF.some(n=> n[0] <= o.v - o.fr && n[1] >= Math.min(B.hi, o.v + o.fr) && B.di/2 - n[2] >= o.dep)) bad.push(`the front-to-back brace is not cut back clear of the ${o.who}`); });
      const rows = t.cut(t.d, t.s).filter(x=> /^Brace, /.test(x.part)); if(rows.length!==B.n || !rows.every(x=> /windows/.test(x.note))) bad.push('the braces are not in the cut list');
      gDraw(t); let nb = 0; t.group.traverse(c=>{ if(c.userData && c.userData.brace) nb++; }); if(nb!==B.n) bad.push(`${nb} brace(s) in the model for ${B.n}`);
      if(!/Panel resonance and bracing/.test(t.maths(t.d, t.s))) bad.push('no bracing Maths');
      const T = [...flowPane('sealed').querySelectorAll(':scope > section.grp')].filter(x=> x.style.display!=='none').map(flowSecT); if(!(T.indexOf('Bracing')===T.indexOf('Driver chambers') + 1 && T.indexOf('Bracing') > T.indexOf('Box'))) bad.push('Bracing not straight after Driver chambers: ' + T.join(', '));
      det = `90 L: ${B.n} window brace(s), ${B.rows} × ${B.cols} windows, ${Math.round(B.f0)} → ${Math.round(B.f)} Hz, +${gFix(B.V, 2)} L`; }
    t.s = JSON.parse(s0); gRefresh(t); clearTimeout(t.timer); gDraw(t); }
  finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det); });
tAdd('Visual','v376.views','Sealed / Ported graphs: Group delay reads in ms, Step on a linear time axis that the cursor and the graph window read back, Inside modes marks the modes and draws their planes in the model', ()=>{ const back = flowTestKeep(), keepAll = tKeepAll(), keepTab = window.appTab, bad = []; let det = '';
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('ported'); const t = GT.ported, v0 = t.s.view, svg = ()=> t.pane.querySelector('.g-svg'), panel = ()=> t.pane.querySelector('.g-fp');
    t.s.view = 'gd'; gRefresh(t); clearTimeout(t.timer); gDraw(t); if(svg().dataset.yu!=='ms' || svg().dataset.lin==='1') bad.push('group delay axis'); let g = gvParse(panel()); if(!g || !g.series.length || g.yu!=='ms') bad.push('the graph window cannot read group delay');
    t.s.view = 'step'; gRefresh(t); clearTimeout(t.timer); gDraw(t); const sv = svg(); if(sv.dataset.lin!=='1' || sv.dataset.xu!=='ms') bad.push('step axis not linear ms');
    g = gvParse(panel()); if(!g || !g.lin || !g.series.length) bad.push('the graph window cannot read the step'); else { const ax = fqAxes(sv), ts = [...sv.querySelectorAll('text.fq-axis-text[text-anchor="middle"]')].map(x=> [+x.getAttribute('x'), +x.textContent]).filter(q=> q[1] > 0); if(ts.length >= 2){ const [a, b] = [ts[0], ts[ts.length - 1]], mid = ax.toF((a[0] + b[0])/2); if(Math.abs(mid - (a[1] + b[1])/2) > 0.5) bad.push('the cursor does not read a linear axis'); } }
    t.s.view = 'modes'; gRefresh(t); clearTimeout(t.timer); gDraw(t); const mk = [...svg().querySelectorAll('text')].map(x=> x.textContent).filter(x=> /^[HWD]\d$/.test(x)); if(!mk.includes('H1')) bad.push('no H1 mark');
    const planes = []; t.group.traverse(o=>{ if(o.userData && o.userData.modePlane) planes.push(o.userData.modePlane); }); if(!planes.length) bad.push('no mode planes in the model');
    det = `group delay in ms; step 0–${g ? Math.round(g.fmax) : '?'} ms linear; modes ${mk.join(' ')}; ${planes.length} plane(s)`;
    t.s.view = v0; gRefresh(t); clearTimeout(t.timer); gDraw(t); }
  finally{ back(); keepAll(); setAppTab(keepTab); }
  return res(!bad.length, bad.join('; ') || det, '.g-fp'); });
tAdd('Maths','v377.grad','TL fill along the line: 100 % at the mouth is the even fill exactly; less at the mouth slows the line less (built longer) and the travel-time speed lies between none and the even fill', ()=>{ const bad = [], f = 40;
  const even = Object.assign({}, state, { stuffingDensity:60, stuffMouth:100 }), grad = Object.assign({}, even, { stuffMouth:30 }), none = Object.assign({}, even, { stuffingDensity:0 });
  if(tlSf(even, f)!==fillPhys(0.16*60, 'poly').sf(f)) bad.push('the even fill changed');
  const se = tlSf(even, f), sg = tlSf(grad, f), sn = tlSf(none, f); if(!(sg > se && sg < sn)) bad.push(`speed ${gFix(sg, 4)} not between ${gFix(se, 4)} and ${gFix(sn, 4)}`);
  const P = tlFillProfile(grad); if(!(P.dens.length===8 && Math.abs(P.dens[0] - 60*(1 - 0.7*0.5/8)) < 1e-9 && Math.abs(P.dens[7] - 60*(1 - 0.7*7.5/8)) < 1e-9)) bad.push('profile ' + P.dens.map(v=> v.toFixed(1)).join(','));
  const de = computeDesign(even), dg = computeDesign(grad); if(!(dg.lineLength > de.lineLength)) bad.push('the line is not built longer with less fill at the mouth');
  const re = tlSolve(de, even), rg = tlSolve(dg, grad); if(!re || !rg || !rg.pts.every(q=> isFinite(q.db))) bad.push('no solve'); else if(re.pts.every((q, i)=> Math.abs(q.db - rg.pts[i].db) < 1e-6)) bad.push('the response did not change');
