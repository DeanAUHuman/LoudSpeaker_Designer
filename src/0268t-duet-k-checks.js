/* checks written by Claude Duet, 30 Dec 2026 (job k): the Drivers button beside Graphs, on the Response graph */
(() => {
tAdd('Function', 'duet.drivers', 'Drivers beside Graphs: each driver by its role, Combined and Xover, all ticked by default and kept; Xover shows the crossover step\'s own curves and Combined is its sum, unticked the drivers raw and Combined greyed out; Xover greyed out with its reason when there is no crossover', () => {
  const bad = [], back = flowTestKeep(), all = tKeepAll(), keep = window.appTab, K = 'lsd-drivers', was = lsdLS.getItem(K), D = window.lsdDrivers, xs = Object.assign({}, GT.xo.s);
  const svgOf = id => GT[id].pane.querySelector('.g-svg'), cls = id => [...svgOf(id).querySelectorAll('path.fq-dv')].map(p => p.getAttribute('class').split(' ').pop()).join(','), cv = (id, k) => (svgOf(id)._c.curves.find(c => c.cls === 'fq-dv dv-' + k) || {}).d;
  const go = (id, w) => { flowType(id); flowSetWays(w); setAppTab(id); gRefresh(GT.xo); gRefresh(GT[id]); };
  try {
    if (!D) return res(false, 'no Drivers button');
    lsdLS.setItem(K, JSON.stringify({ off: [], xo: true, sum: true }));
    ['sealed', 'ported', 'ob', 'print', 'th', 'fh', 'bp'].forEach(id => { go(id, 2); const b = GT[id].pane.querySelector('.fp-head > .fp-db'), g = b && b.previousElementSibling; if (!b || !b.classList.contains('on')) bad.push(id + ': no Drivers button'); else if (!(g && g.matches('.fp-gb'))) bad.push(id + ': Drivers is not beside Graphs'); if (cls(id) !== 'dv-w,dv-t,dv-sum') bad.push(id + ': lines ' + cls(id)); });
    go('ported', 2); const xd = GT.xo.d;
    if (cv('ported', 'sum') !== xd.sum || cv('ported', 'w') !== xd.w || cv('ported', 't') !== xd.t) bad.push('the lines are not the crossover step\'s own curves');
    const lg = GT.ported.pane.querySelector('.fp-legend').textContent; if (!/Woofer.*Tweeter.*Combined/.test(lg)) bad.push('key: ' + lg);
    if (svgOf('ported')._c.fmax !== 20000) bad.push('axis stops at ' + svgOf('ported')._c.fmax + ' Hz');
    const b = GT.ported.pane.querySelector('.fp-db'); b.click(); const M = D.menu, txt = () => [...M.querySelectorAll('button')].map(x => x.dataset.k + (x.getAttribute('aria-checked') === 'true' ? '+' : '-') + (x.disabled ? 'x' : '')).join(' ');
    if (M.hidden) bad.push('the list does not open'); else if (txt() !== 'w+ t+ sum+ xo+') bad.push('list ' + txt()); if (!M.querySelector('hr')) bad.push('no line above Xover');
    M.querySelector('[data-k=xo]').click(); const raw = cv('ported', 'w');
    if (txt() !== 'w+ t+ sum-x xo-') bad.push('Xover off: list ' + txt()); if (cls('ported') !== 'dv-w,dv-t') bad.push('Xover off: lines ' + cls('ported'));
    { const i = xd.fs.findIndex(f => f > 3 * GT.xo.s.f1); if (!(raw && raw[i] && raw[i][1] > xd.w[i][1] + 10)) bad.push('the raw woofer is still cut by its filter'); }
    if (JSON.parse(lsdLS.getItem(K)).xo !== false) bad.push('Xover off is not kept');
    M.querySelector('[data-k=xo]').click(); M.querySelector('[data-k=t]').click(); if (cls('ported') !== 'dv-w,dv-sum') bad.push('Tweeter off: lines ' + cls('ported')); if (/Tweeter/.test(GT.ported.pane.querySelector('.fp-legend').textContent)) bad.push('the key names a hidden line');
    M.querySelector('[data-k=t]').click(); D.shut();
    go('ported', 3); if (cls('ported') !== 'dv-w,dv-m,dv-t,dv-sum') bad.push('3-way: lines ' + cls('ported'));
    go('ported', 2); GT.xo.s.act = true; gRefresh(GT.xo); gRefresh(GT.ported); if (!GT.xo.d.act || cv('ported', 'w') !== GT.xo.d.w || cv('ported', 'sum') !== GT.xo.d.sum) bad.push('the active crossover is not shown');
    GT.xo.s.act = xs.act; gRefresh(GT.xo);
    go('sealed', 1); GT.sealed.pane.querySelector('.fp-db').click(); { const x = M.querySelector('[data-k=xo]'), tip = x && x.parentElement.querySelector('.tip'); if (!x || !x.disabled || !tip || !/One driver/.test(tip.dataset.tip)) bad.push('1-way: Xover is not greyed out with its reason'); } D.shut();
    go('ported', 2); const d0 = GT.xo.d; GT.xo.d = null; GT.ported.pane.querySelector('.fp-db').click(); { const x = M.querySelector('[data-k=xo]'), tip = x && x.parentElement.querySelector('.tip'); if (!x || !x.disabled || !tip || !/No crossover fitted/.test(tip.dataset.tip)) bad.push('no crossover yet: Xover is not greyed out with its reason'); } D.shut(); GT.xo.d = d0;
  } catch (e) { bad.push('threw ' + e.message); } finally { if (D) D.shut(); Object.assign(GT.xo.s, xs); if (was === null) lsdLS.removeItem(K); else lsdLS.setItem(K, was); all(); back(); setAppTab(keep); if (GT[keep]) try { gRefresh(GT[keep]); } catch (e) {} }
  return res(!bad.length, bad.slice(0, 5).join('; ') || 'buttons on 7 types; Xover on and off, Combined, kept, 3-way, active, 1-way and no crossover');
});
})();
