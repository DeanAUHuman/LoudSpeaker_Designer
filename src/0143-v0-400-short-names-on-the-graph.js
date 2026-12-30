
/* v0.400: short names on the graph header; the full ones stay for the full-screen graph */
(function () {
  const SHORT = [[/^in the box/i, 'box'], [/baffle step/i, '+baffle'], [/^driver alone/i, 'driver'], [/driver tolerance/i, '±tol'], [/parts ±5/i, '±5%']];
  const leg = s => { const m = SHORT.find(x => x[0].test(s)); return m ? m[1] : s.replace(/\s*\(.*?\)/g, '').trim(); };
  const title = s => /response/i.test(s) ? 'Response' : s.replace(/\s*\(.*?\)/g, '').trim();
  function tidy() {
    document.querySelectorAll('.fp-head .fp-title').forEach(e => { const s = title(e.textContent.trim()); if (e.getAttribute('data-s') !== s) { e.setAttribute('data-s', s); e.title = e.textContent.trim(); } });
    document.querySelectorAll('.fp-head .gv-open').forEach(e => { if (!e.getAttribute('aria-label')) { e.setAttribute('aria-label', 'Full screen graph'); e.title = 'Full screen graph'; } });
    document.querySelectorAll('.fp-head .fp-legend > span').forEach(e => { if (!e.textContent.trim()) return; const s = leg(e.textContent.trim()); if (e.getAttribute('data-s') !== s) e.setAttribute('data-s', s); });
  }
  let due = 0; new MutationObserver(() => { if (!due) due = requestAnimationFrame(() => { due = 0; tidy(); }); }).observe(document.body, { childList: true, subtree: true, characterData: true }); tidy();
  window.lsdTidyLegend = tidy;
  tAdd('Visual', 'v400.clean', 'Graph header is one short line, menus have no description lines, and Xover opens like a driver row', () => { const keep = window.appTab, ways = FLOW.ways, bad = []; try { window.setAppTab('sealed'); flowSetWays(2); wsGo('type'); tidy(); if (window.xoConPaint) xoConPaint(); const sp = flowPane('sealed'), say = sp.querySelector('.flow-say'); if (say && parseFloat(getComputedStyle(say).fontSize) > 0 && say.getClientRects().length) bad.push('the description line shows');
      const hd = document.querySelector('#sealed-main .g-fp .fp-head'); if (hd && hd.offsetParent && hd.offsetHeight > 30) bad.push('graph header ' + hd.offsetHeight + 'px'); const x = sp.querySelector('.xo-head'); if (!x || !x.querySelector('.xo-chev')) bad.push('no fold arrow on Xover'); else if (!x.classList.contains('xo-link')) bad.push('Xover is not a link to the Crossover step'); }
    finally { flowSetWays(ways); window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'one line, no captions, opens'); });
})();
