/* checks written by Claude Duet, 30 Dec 2026 (job e5): the full screen graph on a phone, one Graphs button and one Export button */
tAdd('Function', 'duet.gxphone', 'Full screen graph on a phone: one Graphs button opens the tick list of graphs and Smoothing, one Export button opens Copy data, CSV and SVG, the row of graph buttons and the copy and save buttons are out of the bar, and no row scrolls sideways', () => {
  const B = document.body, was = B.className, keep = window.appTab, pn = GV.panel, C = window.lsdCurves, bad = []; let on0 = null;
  try { B.classList.add('ph'); window.setAppTab('sealed'); on0 = Object.assign({}, C.on); ['gd', 'Z', 'xc'].forEach(k => { if (!C.on[k]) C.toggle(k); });
    GV.panel = document.querySelector('#sealed-main .g-fp'); openOvl('graph');
    const T = document.getElementById('ovl-tools'), shown = e => !!(e && e.offsetParent && e.getBoundingClientRect().width > 0), G = T.querySelectorAll(':scope > .gx-b[data-gx=graphs]'), E = T.querySelectorAll(':scope > .gx-b[data-gx=export]');
    if (G.length !== 1 || !shown(G[0])) return res(false, 'no Graphs button in the graph window');
    if (E.length !== 1 || !shown(E[0])) bad.push('no Export button in the graph window');
    const rail = document.querySelector('#ovl-body .gv-rail'); if (shown(rail)) bad.push('the row of graph buttons still shows');
    const loose = [...T.children].filter(b => shown(b) && /^(Copy data|CSV|SVG|Import|Clear measured|Match level)$/.test(b.textContent.trim())).map(b => b.textContent.trim()); if (loose.length) bad.push('still in the bar: ' + loose.join(', '));
    G[0].click(); const M = document.getElementById('gx-menu'), names = [...M.querySelectorAll('button[data-c]')].map(b => b.dataset.c), want = [...rail.querySelectorAll(':scope > button[data-c]')].map(b => b.dataset.c);
    if (M.hidden) bad.push('Graphs opens nothing'); else { if (names.join() !== want.join()) bad.push('Graphs lists ' + names.length + ' of ' + want.length + ' graphs');
      const ph = M.querySelector('button[data-c="ph"]'), n0 = document.querySelectorAll('#ovl-body .gv-block').length, p0 = !!C.on.ph; if (ph) { ph.click(); const n1 = document.querySelectorAll('#ovl-body .gv-block').length; if (!!C.on.ph === p0 || n1 === n0) bad.push('a tick does not change the graphs'); if ((M.querySelector('button[data-c="ph"]') || {}).getAttribute('aria-checked') !== String(!!C.on.ph)) bad.push('the tick does not follow'); } else bad.push('no Phase in the list');
      if (rail.querySelector('.gv-sm select') && !M.querySelector('label select')) bad.push('Smoothing is gone');
      const r = M.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + 1 || r.top < 0) bad.push('the list runs off the screen'); }
    E[0].click(); const X = document.getElementById('gx-exp'), ex = [...X.querySelectorAll('button')].map(b => b.textContent.trim()); if (!M.hidden) bad.push('the Graphs list stays open under Export');
    ['Copy data', 'CSV', 'SVG'].forEach(w => { if (!ex.includes(w)) bad.push('Export has no ' + w); });
    E[0].click(); if (!X.hidden) bad.push('a second press does not shut Export');
    const side = [...document.querySelectorAll('#ovl *')].filter(e => shown(e) && e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX) && !e.matches('svg, svg *')).map(e => e.id || String(e.className).split(' ')[0]); if (side.length) bad.push('scrolls sideways: ' + side.join(', '));
    closeOvl(); if (!M.hidden || !X.hidden) bad.push('a list stays open after the window shuts'); }
  finally { if (ovlCur) closeOvl(); if (on0) Object.keys(C.on).forEach(k => { if (!!C.on[k] !== !!on0[k]) C.toggle(k); }); B.className = was; GV.panel = pn; window.setAppTab(keep); }
  return res(!bad.length, [...new Set(bad)].join('; ') || 'one Graphs and one Export button, nothing scrolls sideways', '#ovl-tools'); });
/* v413.compact, new spec on a phone: the curve buttons are now the rows of the Graphs list, and those rows must stay tall enough to tap */
{ const t = TESTS.find(x => x.id === 'v413.compact'); if (t) { const f0 = t.fn; t.name += '; on a phone the rows of the Graphs list in the full screen graph'; t.fn = () => { if (!document.body.classList.contains('ph')) return f0(); const bad = [];
  try { window.setAppTab('sealed'); GV.panel = document.querySelector('#sealed-main .g-fp'); openOvl('graph'); const g = document.querySelector('#ovl-tools > .gx-b[data-gx=graphs]'); if (!g) bad.push('no Graphs button'); else { g.click(); const b = document.querySelector('#gx-menu button[data-c]'), h = b ? b.getBoundingClientRect().height : 0; if (!b) bad.push('no rows'); else if (h < 21.5) bad.push('row smaller than the phone size (' + h + ' px)'); } closeOvl(); } finally { if (ovlCur) closeOvl(); }
  return res(!bad.length, bad.join(', ') || 'list rows ok at ' + innerWidth + ' px', '#gx-menu'); }; } }
