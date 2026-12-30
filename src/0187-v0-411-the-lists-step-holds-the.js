
/* v0.411: the Lists step holds the cut list, the drivers and the crossover parts of the speaker. */
(function(){
  const esc = v=> escH(String(v==null ? '' : v));
  const isCut = x=> /^(Cut list|Parts list)$/.test(flowTitle(x));
  function ensure(tab){
    const sp = FLOW_XO.includes(tab) && flowPane(tab); if(!sp) return null;
    let made = sp.querySelector(':scope > section[data-list="drv"]'); if(made) return sp;
    const cut = [...sp.querySelectorAll(':scope > section.grp')].find(isCut); if(!cut) return null;
    const sec = (key, title, head)=>{ const x = document.createElement('section'); x.className = 'grp'; x.dataset.list = key; if(cut.dataset.fo!==undefined) x.dataset.fo = +cut.dataset.fo - (key==='drv' ? 0.2 : 0.1);
      x.innerHTML = `<h2><span class="dot"></span>${title}</h2><div class="cutwrap"><table class="cutlist"><thead><tr>${head.map(h=> `<th>${h}</th>`).join('')}</tr></thead><tbody></tbody></table></div><div class="btnrow"><button class="btn" type="button" data-lc="copy">Copy</button><button class="btn primary" type="button" data-lc="csv">CSV</button></div>`;
      x.addEventListener('click', e=>{ const b = e.target.closest('[data-lc]'); if(!b) return; const rows = [head].concat(x._rows || []), csv = b.dataset.lc==='csv';
        const txt = rows.map(r=> r.map(v=> csv ? '"' + String(v).replace(/"/g, '""') + '"' : String(v)).join(csv ? ',' : '\t')).join('\n');
        if(csv) lsdSave(`${key==='drv' ? 'drivers' : 'crossover-parts'}.csv`, txt, b); else lsdCopy(txt, b); });
      return x; };
    const a = sec('drv', 'Driver list', ['Position','Qty','Driver']), b = sec('xo', 'Crossover parts', ['Part','Qty','Value','Buy (common values)','Loss']);
    cut.before(a, b); initCollapsibles($('tab-' + tab)); return sp;
  }
  function driverRows(tab, sp){
    const ALIAS = { 'Upper midrange':'Upper mid', 'Driver':'Woofer' }, names = {};
    [...sp.querySelectorAll(':scope > section.grp')].forEach(x=>{ if(x.classList.contains('flow-link') || !flowDrvRole(x)) return; const h = x.querySelector(':scope > h2 > .h2-drv'); if(!h) return; const t = flowSecT(x);
      const full = (h.title || '').replace(/:?\s*open the Library$/i, '').trim(), short = h.textContent.trim(); names[ALIAS[t] || t] = full || (short ? 'Not chosen (' + short + ')' : 'Not chosen'); });
    const count = {};
    try{ const L = tab==='tl' ? mntTlLayout(computeDesign(state)) : (tab==='sealed' || tab==='ported') ? mntBoxLayout(tab, GT[tab].d, GT[tab].s) : null;
      if(L) L.all.filter(o=> o.kind==='drv').forEach(o=>{ const w = o.who.replace(/ \d+$/, ''); count[w] = (count[w] || 0) + 1; }); if(L && hnOn(tab) && !count.Tweeter) count.Tweeter = 1; if(L) lsdMouth.tops(tab).forEach(r=>{ count[DRV_ROLES[r]] = 1; }); }catch(e){}   // v0.421 the horn-loaded tweeter is in the list though it is not on the baffle
    if(!Object.keys(count).length){ const nd = (GT[tab] && +GT[tab].s.Nd) || 1, w = flowWays();
      count.Tweeter = w > 1 ? bandN('t') : 0; if(w >= 4) count['Upper mid'] = bandN('u'); if(w >= 3) count.Midrange = bandN('m'); count.Woofer = nd; if(w % 1) count['Bass woofer'] = nd; }
    return ['Tweeter','Upper mid','Midrange','Woofer','Bass woofer'].filter(k=> count[k]).map(k=> [k==='Woofer' && flowWays()===1 ? 'Driver' : k, count[k], names[k] || names.Woofer || 'Not chosen']);
  }
  function xoRows(){
    if(flowWays() <= 1) return [];
    const X = GT.xo, d = X.compute(X.s); return X.cut(d, X.s).map(r=> [r.part, r.qty, r.a, r.b, r.thk]);
  }
  function fill(sec, rows, empty){
    const n = sec.querySelectorAll('th').length, h = rows.length ? rows.map(r=> '<tr>' + r.map(v=> `<td>${esc(v)}</td>`).join('') + '</tr>').join('') : `<tr><td colspan="${n}">${empty}</td></tr>`;
    sec._rows = rows; const tb = sec.querySelector('tbody'); if(sec._h!==h){ sec._h = h; tb.innerHTML = h; }
  }
  // sections exist as soon as the menu is built; a one-way speaker has no crossover parts
  window.lsdListSecs = tab=>{ const sp = ensure(tab); if(!sp) return; const x = sp.querySelector(':scope > section[data-list="xo"]'), v = tab===FLOW.spk && flowWays() > 1 ? '' : 'none'; if(x.style.display!==v) x.style.display = v; };
  let sig = '';
  function paint(){
    if(typeof FLOW==='undefined' || !FLOW.ready) return; const tab = window.appTab; if(tab!==FLOW.spk) return; const sp = ensure(tab); if(!sp) return;
    if(WS.step!=='cut') return;
    const s = JSON.stringify([tab, flowWays(), GT.xo.s, GT[tab] ? GT[tab].s : [state.driverCount, state.fs], [...sp.querySelectorAll('.h2-drv')].map(x=> x.title)]);
    if(s===sig && sp.querySelector(':scope > section[data-list="drv"] tbody tr')) return; sig = s;
    try{ fill(sp.querySelector(':scope > section[data-list="drv"]'), driverRows(tab, sp), 'No drivers yet.'); fill(sp.querySelector(':scope > section[data-list="xo"]'), xoRows(), 'No crossover: one driver.'); }catch(e){ console.error('lists', e); }
  }
  setInterval(paint, 400);
  window.lsdLists = paint;
  // the crossover board's List button
  window.lsdOpenParts = ()=>{ wsGo('cut'); if(!wsOn()) document.body.classList.add('side-open'); wsApply(false); paint();
    const x = flowPane(window.appTab) && flowPane(window.appTab).querySelector(':scope > section[data-list="xo"]'); if(!x) return; if(x.classList.contains('collapsed')) x.querySelector('h2').click(); setTimeout(()=> x.scrollIntoView({ block:'start' }), 60); };
  const G = '<h3>Lists</h3><p>The <b>Lists</b> step holds the <b>Driver list</b> (position, quantity and model), the <b>Crossover parts</b> (every part with the common values to buy and its loss) and the <b>Cut list</b>. They start closed: tap one to open it. Each has Copy and CSV. <b>List</b> on the crossover board takes you straight to the parts.</p>';
  FLOW_XO.forEach(id=>{ if(GT[id] && typeof GT[id].guide==='string') GT[id].guide += G; }); if(GT.xo && typeof GT.xo.guide==='string') GT.xo.guide += G;
  tAdd('Function','v411.lists','Lists step: cut list, driver list and crossover parts for the speaker, and the board\'s List button goes there', ()=>{ const back = flowTestKeep(), tab = window.appTab, step = WS.step, bad = [];
    try{ setAppTab('ported'); FLOW.spk = 'ported'; flowSetWays(2); flowBuild(); wsGo('xo'); window.lsdOpenParts(); const sp = flowPane('ported');
      if(window.appTab!=='ported' || WS.step!=='cut') bad.push('List went to ' + window.appTab + ' / ' + WS.step);
      const rows = k=> [...sp.querySelectorAll(`:scope > section[data-list="${k}"] tbody tr`)].map(r=> r.textContent);
      const d = rows('drv'), x = rows('xo'); if(d.length!==2 || !/Tweeter/.test(d[0]) || !/SB17NBAC/.test(d.join())) bad.push('driver list: ' + d.join(' / ')); if(x.length < 6 || !/µF/.test(x.join()) || !/H/.test(x.join())) bad.push('crossover parts rows: ' + x.length);
      const p = sp.querySelector(':scope > section[data-list="xo"]'); if(p.classList.contains('collapsed') || !p.offsetHeight) bad.push('parts section not open');
      const names = [...document.querySelectorAll('#ws-rail .ws-ri span')].map(e=> e.textContent); if(!names.includes('Lists') || names.includes('Cut list')) bad.push('step names ' + names.join()); }
    finally{ back(); setAppTab(tab); WS.step = step; wsApply(false); }
    return res(!bad.length, bad.join(', ') || 'drivers and parts listed; List opens them'); });
  tAdd('Visual','v411.menu','App menu has no Start here, Beginner mode or Which box; Which box is in the Library', ()=>{ const bad = [], t = $('hm-menu').textContent;
    ['Start here','Beginner','Which box'].forEach(k=>{ if(t.includes(k)) bad.push(k + ' still in the menu'); });
    try{ LV.lib = 'drivers'; LV.mode = 'view'; openOvl('library'); if(![...document.querySelectorAll('.ovl-win button')].some(b=> b.textContent==='Which box?')) bad.push('no Which box in the Library'); } finally{ closeOvl(); }
    return res(!bad.length, bad.join(', ') || 'menu trimmed; Which box in the Library'); });
  tAdd('Visual','v411.arrow','The graph\'s hide arrow stays at the right end, open or closed', ()=>{ const was = APP.fpMin, tab = window.appTab, bad = [];
    try{ ['ported','sealed','xo'].forEach(id=>{ setAppTab(id); const at = ()=>{ const p = GT[id].pane.querySelector('.g-fp'), b = p && p.querySelector('.fp-toggle'); if(!b || !b.offsetWidth) return null; return p.getBoundingClientRect().right - b.getBoundingClientRect().right; };
        fpSet(false); const a = at(); fpSet(true); const c = at(); if(a===null || c===null) return; if(Math.abs(a - c) > 12 || c > 24) bad.push(id + ': ' + Math.round(a) + ' px open, ' + Math.round(c) + ' px closed from the right'); }); }
    finally{ fpSet(was); setAppTab(tab); }
    return res(!bad.length, bad.join(', ') || 'same place, right end'); });
})();
