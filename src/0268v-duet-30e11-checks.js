/* checks written by Claude Duet, 30 Dec 2026 (queue 30e, job 11): Cancel during Optimise on a full Undo list */
(() => {
tAdd('Function', 'duet.cancelfull', 'Cancel while Optimise is solving, on a full Undo list (100 steps), leaves Undo exactly as it was: the oldest step is not lost', () => {
  const bad = [], keep = window.appTab, all = tKeepAll(), back = flowTestKeep(), P = OPT, L0 = OPT_LAST, O = window.lsdOpt2, A = lsdAutoOpt.AO, K = Object.assign({}, A), B0 = window.lsdBundleTest, step = optRun.step, was = optRun.was, T = GT.ported, X = GT.xo, H = [T.hist, X.hist, T.fut, X.fut];
  const fill = q => { const a = []; for (let i = 0; i < 100; i++) { const o = JSON.parse(q.last); o.__duetStep = i; a.push(JSON.stringify(o)); } return a; };
  window.lsdBundleTest = true;
  try { if (FLOW.spk === 'print') encMaterial('sheets'); flowType('ported'); setAppTab('ported'); T.s.Vb = 40; T.s.Fb = 55; gRefresh(T); clearTimeout(T.timer); T.timer = null; T.last = gSnap(T); clearTimeout(X.timer); X.timer = null; X.last = gSnap(X); OPT = {}; let busy = false;
    window.lsdOpt2 = { get busy() { return busy; }, stop: () => { busy = false; }, press: q => { busy = true; OPT_LAST.after = [q[0], optSnap(q[0])]; }, caption: () => '' };
    T.hist = fill(T); X.hist = fill(X); const w = [T.hist.slice(), X.hist.slice()], a = optSnap('ported');
    optRun({}); if (optSnap('ported') === a) bad.push('Optimise changed nothing, so this check sees nothing'); if (!busy) bad.push('the solved part did not start'); lsdSolveStop(); if (optSnap('ported') !== a) bad.push('the design is not put back');
    [T, X].forEach((q, i) => { if (JSON.stringify(q.hist) !== JSON.stringify(w[i])) bad.push(`${q.id}: ${q.hist.length} steps, the oldest is now step ${(JSON.parse(q.hist[0] || '{}').__duetStep)}`); }); }
  catch (e) { bad.push('threw ' + e.message); }
  finally { window.lsdOpt2 = O; optRun.step = step; optRun.was = was; window.lsdBundleTest = B0; OPT = P; OPT_LAST = L0; Object.assign(A, K); [T.hist, X.hist, T.fut, X.fut] = H; all(); back(); setAppTab(keep); gHistUI(T); gHistUI(X); try { optPaint(); } catch (e) { } }
  return res(!bad.length, bad.join('; ') || '100 steps kept', '#run-bar'); });
})();
(() => {
const run = (id, pre) => { const t = TESTS.find(q => q.id === id); if (!t) return res(false, 'no ' + id + ' to run'); const all = tKeepAll(), X = GT.xo, H = [X.hist.slice(), X.fut.slice(), X.timer, X.last]; let r;
  try { pre(); r = t.fn() || res(false, 'no result'); } catch (e) { r = res(false, 'threw ' + e.message); } finally { clearTimeout(X.timer); all(); [X.hist, X.fut, X.timer, X.last] = H; gHistUI(X); } return r; };
tAdd('Function', 'duet.cancelwait', 'v529.cancel holds when a crossover change is still waiting to be kept (as an earlier check can leave it): that change is its own Undo step, not Optimise\'s', () => {
  const r = run('v529.cancel', () => { const X = GT.xo, o = JSON.parse(X.last); o.xFc = (+o.xFc || 2100) + 7; X.last = JSON.stringify(o); X.timer = setTimeout(() => {}, 1e7); }); return res(r.s === 'pass', r.s === 'pass' ? 'kept apart' : 'v529.cancel: ' + r.d); });
tAdd('Function', 'duet.swapport', 'v533b.apart holds with a 120 mm tweeter (as v418.drvx leaves it): after the woofer and tweeter change places, the port the app placed does not land on the tweeter', () => {
  const r = run('v533b.apart', () => { GT.xo.s.tOD = 120; gRefresh(GT.xo); }); return res(r.s === 'pass', r.s === 'pass' ? 'clear' : 'v533b.apart: ' + r.d); });
})();
