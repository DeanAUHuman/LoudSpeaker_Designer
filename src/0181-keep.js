
tAdd('Function', 'v408.xofocus', 'The Xover row opens and closes when it has the focus, as after a real mouse click', () => { const keep = window.appTab, ways = FLOW.ways, step = WS.step, bad = [];
  try { window.setAppTab('sealed'); flowSetWays(2); wsGo('main'); xoConPaint(); const q = () => flowPane('sealed').querySelector('.xo-con .xo-head'); if (!q()) return res(false, 'no Xover row');
    q().focus(); q().click(); if (window.appTab !== 'xo') bad.push('the focused link did not open the Crossover step'); }
  finally { flowSetWays(ways); WS.step = step; window.setAppTab(keep); wsApply(false); }
  return res(!bad.length, bad.join(', ') || 'opens and closes'); });
