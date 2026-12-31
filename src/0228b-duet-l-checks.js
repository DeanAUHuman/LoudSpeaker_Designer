
/* Duet list l step 1: checks for boards held where other boards meet them */
tAdd('Maths', 'duet.jointline', 'Wall vibration, board by board: a board held along a line, straight, part way or sloped, rings as the textbook and a finer mesh say', () => {
  const base = { t: 0.018, E: 3.5e9, rho: 750, nu: 0.3 }, all = v => ({ l: v, r: v, b: v, t: v }), f = o => panelJob({ fmax: 600, boards: [Object.assign({}, base, o)] }).boards[0].modes.map(m => m.f), bad = [], W = 0.6, H = 0.4, a = 0.4, near = (x, y, e) => Math.abs(x / y - 1) <= e;
  const hx = f({ W, H, edges: all('held'), holdX: [0.3] }), lx = f({ W, H, edges: all('held'), lines: [{ a: [0.3, 0], b: [0.3, H], how: 'held' }] });
  if (!near(lx[0], hx[0], 1e-6)) bad.push(`a full straight line ${lx[0].toFixed(1)} Hz, a brace line ${hx[0].toFixed(1)} Hz`);
  const half = f({ W: W / 2, H, edges: all('clamped') }), cl = f({ W, H, edges: all('clamped'), lines: [{ a: [0.3, 0], b: [0.3, H], how: 'clamped' }] });
  if (!near(cl[0], half[0], 0.01)) bad.push(`clamped down the middle ${cl[0].toFixed(1)} Hz, half the board clamped ${half[0].toFixed(1)} Hz`);
  // a hinged square held on its diagonal rings in the (1,2) minus (2,1) shape: 5 pi² against the square's 2 pi², so 2.5 times higher
  const sq = f({ W: a, H: a, edges: all('held') }), dg = f({ W: a, H: a, edges: all('held'), lines: [{ a: [0, 0], b: [a, a], how: 'held' }] });
  if (!near(dg[0], 2.5 * sq[0], 0.01)) bad.push(`diagonal ${dg[0].toFixed(1)} Hz, want ${(2.5 * sq[0]).toFixed(1)}`);
  // a sloped line that misses the grid: the mesh 2.5 times finer moves it less than 1 %
  const L = [{ a: [0, 0.05], b: [0.35, 0.4], how: 'held' }], off = f({ W: a, H: a, edges: all('held'), lines: L }), fine = f({ W: a, H: a, h: 0.008, edges: all('held'), lines: L });
  if (!near(off[0], fine[0], 0.01) || !(off[0] > sq[0] * 1.5)) bad.push(`sloped line ${off[0].toFixed(1)} Hz, finer mesh ${fine[0].toFixed(1)} Hz`);
  // a line part way across: above the free board, and no higher than the full line
  const pl = f({ W, H, edges: all('held') }), pt = f({ W, H, edges: all('held'), lines: [{ a: [0.3, 0], b: [0.3, 0.2], how: 'held' }] });
  if (!(pt[0] > pl[0] * 1.3 && pt[0] <= hx[0] * 1.0001 && pt[1] <= hx[1] * 1.0001)) bad.push(`part line ${pt.slice(0, 2).map(v => v.toFixed(1))} Hz, free ${pl[0].toFixed(1)}, full line ${hx.slice(0, 2).map(v => v.toFixed(1))}`);
  return res(!bad.length, bad.join('; ') || `full line = brace line ${lx[0].toFixed(1)} Hz; clamped middle ${cl[0].toFixed(1)} vs half board ${half[0].toFixed(1)} Hz; diagonal ${dg[0].toFixed(1)} vs ${(2.5 * sq[0]).toFixed(1)} Hz; sloped ${off[0].toFixed(1)} vs finer ${fine[0].toFixed(1)} Hz`); });
tAdd('Function', 'duet.jointss15', 'Wall vibration on the SS15 with the Delta 15LFA: each side is held where the horn boards meet it, sloped ones too, the top and bottom are held apart, boards nothing meets keep their tones, and Panel flex still colours every board', () => {
  const back = flowTestKeep(), all = tKeepAll(), keep = window.appTab, was = APP.showFlex, bad = []; let det = '';
  try { sysApply(sysAll().find(q => q.id === 'sys-ss15-delta'), true); setAppTab('th'); gRefresh(GT.th); clearTimeout(GT.th.timer); gDraw(GT.th);
    if (!window.lsdJoints) throw new Error('no joint lines in this version');
    const J = lsdJoints; let A0; window.lsdJoints = null; try { A0 = lsdShake.job(); } finally { window.lsdJoints = J; } const A1 = lsdShake.job(); if (A0.err || A1.err) throw new Error(A0.err || A1.err);
    const side = A1.list.find(q => /^Side/.test(q.name)), Ls = (side && side.P.lines) || [], sloped = Ls.filter(l => Math.abs(l.a[0] - l.b[0]) > 0.01 && Math.abs(l.a[1] - l.b[1]) > 0.01).length;
    if (Ls.length < 5 || sloped < 2) bad.push(`side held on ${Ls.length} lines, ${sloped} sloped`);
    if (Ls.some(l => [l.a, l.b].some(p => p[0] < -1e-3 || p[1] < -1e-3 || p[0] > side.P.W + 1e-3 || p[1] > side.P.H + 1e-3))) bad.push('a line runs off the side');
    const tb = A1.list.filter(q => /^Top and bottom/.test(q.name)); if (tb.length !== 2 || tb.filter(q => (q.P.lines || []).length).length !== 1 || tb.reduce((t, q) => t + q.qty, 0) !== 2) bad.push(`top and bottom: ${tb.map(q => q.name + ' x' + q.qty + ' ' + ((q.P.lines || []).length) + ' lines')}`);
    const b0 = A0.list.find(q => q.name === 'Back'), b1 = A1.list.find(q => q.name === 'Back'); if (!b0 || !b1 || JSON.stringify(b0.P) !== JSON.stringify(b1.P)) bad.push('the back changed though nothing meets it');
    const s0 = A0.list.find(q => /^Side/.test(q.name)), f0 = panelJob({ fmax: 600, boards: [s0.P] }).boards[0].modes[0].f, f1 = panelJob({ fmax: 600, boards: [side.P] }).boards[0].modes[0].f;
    if (!(f1 > 2.5 * f0)) bad.push(`side ${f0.toFixed(0)} Hz alone, ${f1.toFixed(0)} Hz held`);
    if (!lsdShake.store.has(A1.key)) lsdShake.store.set(A1.key, panelJob(A1.J)); lsdFlex.testing = true; APP.showFlex = true; gDraw(GT.th); const st = lsdFlex.stats;
    if (!st || st.found < st.of - 1) bad.push(`Panel flex placed ${st && st.found} of ${st && st.of}`);
    det = `side ${f0.toFixed(0)} Hz on its own edges, ${f1.toFixed(0)} Hz held on ${Ls.length} lines (${sloped} sloped); Panel flex ${st && st.found} of ${st && st.of} boards`; }
  catch (e) { bad.push(e.message); } finally { APP.showFlex = was; appApply(); lsdFlex.testing = false; all(); back(); setAppTab(keep); lsdFlex.redraw(); }
  return res(!bad.length, bad.join('; ') || det); });
