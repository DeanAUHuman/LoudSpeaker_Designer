/* Claude Duet, 30 Dec 2026 (AUDIO list h): a graph that is not ticked is not drawn. Since v0.532 the graph list (.p2d-area) has no
   background, so when it takes the whole graph window (response off, or a 2D / 3D plot of its own) the response under it showed through:
   its curves, axes and port marks sat behind the polar plots. paintPanel now marks that case p2d-cover, and the response is hidden there. */
(() => { const st = document.createElement('style'); st.textContent = `
.p2d-cover > svg:not(#_){visibility:hidden!important;}
html body .mainpane > .p2d-cover > .fp-head .fp-legend:not(#_){visibility:hidden!important;}
`; (document.body || document.head).appendChild(st); })();

(() => {
  const C = () => window.lsdCurves, pan = () => [...document.querySelectorAll('.mainpane > :is(.g-fp,#freqpanel)')].find(e => e.offsetHeight && e.checkVisibility());   // at the right the window is fixed, so it has no offsetParent
  const drawn = e => !!e && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().height > 2;
  const set = L => { const c = C(); c.list.forEach(x => { if (!!c.on[x[0]] !== L.includes(x[0])) c.toggle(x[0]); }); c.refresh(); if (window.lsdRail && lsdRail.all) lsdRail.all(); };
  // the graphs one can see in the window, top to bottom: the response, then each block in the list under it
  const blocks = p => { const g = p.querySelector(':scope > svg'), a = p.querySelector(':scope > .p2d-area'), out = []; if (drawn(g)) out.push(['resp', g.getBoundingClientRect()]); if (a && drawn(a)) [...a.children].forEach(e => { if (!drawn(e) || !(e.matches('svg, .og-s, .og-old') || e.querySelector('svg'))) return; out.push([e.matches('.og-s') ? e.dataset.s : e.tagName.toLowerCase(), e.getBoundingClientRect()]); }); return out; };
  const keep = fn => () => { const back = flowTestKeep(), all = tKeepAll(), tab = window.appTab, st = WS.step, c = C(), was = Object.assign({}, c.on), pin = window.lsdPin && lsdPin.on, sw = lsdSwap.get(), min = APP.fpMin, bad = [];
    try { if (FLOW.spk === 'print') encMaterial('sheets'); if (min) fpSet(false); fn(bad); } catch (e) { bad.push(e.message + ' ' + String(e.stack).split('\n')[1]); }
    finally { c.list.forEach(x => { if (!!c.on[x[0]] !== !!was[x[0]]) c.toggle(x[0]); }); if (window.lsdPin && lsdPin.on !== pin) lsdPin.set(pin); if (lsdSwap.get() !== sw) lsdSwap.set(sw, false); if (!!APP.fpMin !== !!min) fpSet(min); all(); back(); setAppTab(tab); wsGo(st, true); c.refresh(); }
    return res(!bad.length, bad.slice(0, 6).join('; ') || 'as ticked'); };
  // every place the graph can stand that this window offers
  const places = () => { const r = [lsdSwap.get()]; lsdSwap.set(!r[0], false); if (lsdSwap.get() !== r[0]) r.push(!r[0]); lsdSwap.set(r[0], false); return r; };
  const each = (bad, fn) => ['sealed', 'ported'].forEach(t => { flowType(t); setAppTab(t); wsGo('main'); places().forEach(right => { lsdSwap.set(right, false); [false, true].forEach(pn => { if (window.lsdPin) lsdPin.set(pn); fn(t + (right ? ', right' : ', below') + (pn ? ', response kept at top' : ''), bad); }); }); });

  tAdd('Visual', 'duet.unticked', 'A graph that is not ticked is not drawn: with Response off, alone, with each other graph and with nothing ticked, at the right and below, after minimising and restoring', keep(bad => each(bad, (at, bad) => {
    const keys = C().list.map(x => x[0]).filter(k => k !== 'resp');
    [[]].concat(keys.map(k => [k]), [keys]).forEach(L => { set(L); const p = pan(); if (!p) { bad.push(at + ': no graph window'); return; }
      const g = p.querySelector(':scope > svg'), say = L.length ? L.join('+') : 'nothing ticked'; if (drawn(g)) bad.push(`${at}, ${say}: the response is drawn`);
      const k = p.querySelector('.fp-head .fp-legend'); if (k && k.querySelector('span') && drawn(k)) bad.push(`${at}, ${say}: the response key is shown`);
      if (!L.length && !/Every curve is off/.test(p.querySelector('.p2d-area').textContent)) bad.push(`${at}: nothing ticked, no note`); });
    set(['opol']); fpSet(true); fpSet(false); set(['opol']); { const p = pan(); if (p && drawn(p.querySelector(':scope > svg'))) bad.push(at + ': drawn again after minimise and restore'); }
    set(['resp']); { const p = pan(); if (!p || !drawn(p.querySelector(':scope > svg'))) bad.push(at + ': Response ticked but not drawn'); } })));

  tAdd('Visual', 'duet.overlap', 'Graphs that are ticked share the window and never lie on each other: each graph with Response, every pair, and all of them, at the right and below', keep(bad => each(bad, (at, bad) => {
    const keys = C().list.map(x => x[0]), L = [['resp']].concat(keys.filter(k => k !== 'resp').map(k => ['resp', k])); for (let i = 1; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) L.push([keys[i], keys[j]]); L.push(keys);
    L.forEach(on => { set(on); const p = pan(); if (!p) return; const a = p.querySelector(':scope > .p2d-area'); if (a) { a.scrollTop = 0; a.dispatchEvent(new Event('scroll')); } const B = blocks(p), say = on.join('+');
      for (let i = 1; i < B.length; i++) { const u = B[i - 1][1], v = B[i][1]; if (v.top < u.bottom - 2) { bad.push(`${at}, ${say}: ${B[i][0]} lies on ${B[i - 1][0]} by ${Math.round(u.bottom - v.top)} px`); break; } }
      if (on.includes('resp') && !B.some(b => b[0] === 'resp')) bad.push(`${at}, ${say}: Response ticked but not drawn`); }); })));
})();
