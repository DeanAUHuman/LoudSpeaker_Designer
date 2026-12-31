/* check written by Claude Duet, 30 Dec 2026 (AUDIO queue 30e, job 2): a crossover opens exactly as it was saved */
(() => {
tAdd('Function','duet.xoheld','With automatic fitting off, a saved crossover opens with the same level cuts and the same parts, also when its parts were kept from an earlier crossover point; with it on, a second save and open changes nothing', ()=>{
  const back = flowTestKeep(), tab = window.appTab, bad = [], X = GT.xo, sys = id=> sysAll().find(y=> y.id===id), was = ['ported', 'sealed', 'print', 'ob', 'room'].map(id=> [GT[id], JSON.stringify(GT[id].s)]);
  // what the crossover shows: the three cuts and every part value on the board
  const see = ()=>{ gRefresh(X); clearTimeout(X.timer); return JSON.stringify([[X.s.padT, X.s.padM, X.s.padU], X.d.net.map(n=> [n.key, n.parts.map(p=> [p.k, +(+p.v).toPrecision(6)]), n.pad ? +n.pad.Rs.toPrecision(6) : 0])]); };
  const open = y=>{ sysApply(sys('sys-pt2522-wg'), true); sysApply(JSON.parse(JSON.stringify(y)), true); gRefresh(GT[y.spk]); return see(); };
  try{ sysApply(sys('sys-our-2way'), true); gRefresh(GT[FLOW.spk]); X.s.auto = false; see(); if(!X.s.adj || !X.s.adj.v) bad.push('no fitted parts to start from');
    // AUTO off: cuts by hand
    X.s.padT = 4.5; const a = see(), ya = sysSnap('a'); if(open(ya)!==a) bad.push('AUTO off: came back as ' + see() + ', was ' + a);
    // AUTO off: the crossover point moved, so the board keeps the parts it had (held); then a cut by hand
    const f0 = X.s.f1; X.s.f1 = Math.round(f0*1.25/50)*50; X.s.padT = 3; const b = see(); if(!xoModelNet(X.s, X.s.adj).held) bad.push('the parts were not held, so this proves nothing');
    const yb = sysSnap('b'), ob = open(yb); if(ob!==b) bad.push('AUTO off, parts kept from ' + f0 + ' Hz: came back as ' + ob + ', was ' + b); if(open(sysSnap('b2'))!==ob) bad.push('AUTO off: a second save and open changed it');
    // AUTO on: one refit as it opens is allowed; a second save and open must change nothing
    const yc = JSON.parse(JSON.stringify(yb)); yc.gt.xo.auto = true; const c1 = open(yc), c2 = open(sysSnap('c')); if(c2!==c1) bad.push('AUTO on: the second open gave ' + c2 + ', the first ' + c1); if(open(sysSnap('c2'))!==c2) bad.push('AUTO on: a third open changed it');
  } finally { was.forEach(([T, j])=>{ T.s = JSON.parse(j); gRefresh(T); clearTimeout(T.timer); T.last = gSnap(T); }); back(); try{ setAppTab(tab); }catch(e){} }
  return res(!bad.length, bad.join('; ').slice(0, 900) || 'cuts by hand, parts held from an earlier crossover point, and automatic fitting: each opens as saved'); });
})();
