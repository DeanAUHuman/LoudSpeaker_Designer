
/* v0.485 slow sums off the main thread. An open baffle needs two large solves for every new size (the air the baffle moves, and the front-to-back distance), which held the app for
   many seconds on a phone. Now the app carries on with the last answers, dims the numbers that are waiting, solves in a background worker and then repeats the refresh, so the final
   figures are the same as before. While a handle or a driver is being pulled only the 3D model is redrawn. Without a worker, or while the checks run, everything is worked out on the spot as before */
(function () {
  const air = window.obAirAdd, deff = obDeff, B = window.lsdBg = { jobs: null, last: {}, busy: false, queue: new Map(), stale: new Set(), seq: 0, off: !window.Worker };
  const dKey = q => JSON.stringify([q.rows, q.wd, q.bot, q.ang]);
  window.obAirAdd = (s, d) => { if (!B.jobs) return B.last.air = air(s, d); const k = air.key(s, d); if (air.seen.has(k)) return B.last.air = air.seen.get(k);
    B.jobs.set(k, { kind: 'air', key: k, s: JSON.parse(JSON.stringify(s)), d: { N: d.N, H: d.H, xC: d.xC, ys: d.ys, O: d.O } }); return B.last.air; };
  if (FLOW.spk !== 'ob' && window.appTab !== 'ob') B.last.air = 0;   // v0.528 not solved at the start: the first look at an open baffle shows at once, dimmed, and the solve follows
  window.obAirAdd.air = air;
  obDeff = function (s, O, H, xC, ys) { const q = obSheet(s, O, H), key = dKey(q), slot = 'de' + (s.Nd || 1);
    if (!B.jobs || OBL.has(key)) return B.last[slot] = deff(s, O, H, xC, ys);
    if (!(B.last[slot] > 0)) return B.last[slot] = deff(s, O, H, xC, ys);   // nothing to stand in with yet: work it out now
    B.jobs.set(key, { kind: 'deff', key, q }); return B.last[slot]; };
  // run fn with the slow solves noted down instead of done; returns the ones that were missing
  B.note = fn => { if (B.jobs) { fn(); return []; } const m = B.jobs = new Map(); try { fn(); } finally { B.jobs = null; } return [...m.values()]; };
  B.can = () => !B.off && !!window.lsdBooted && !(typeof tRunning !== 'undefined' && tRunning) && B.last.air !== undefined;
  const dim = () => { ['ob', 'xo'].forEach(id => { const p = document.getElementById('tab-' + id); if (p) p.classList.toggle('lsd-wait', B.stale.size > 0); }); };
  let w = null, url = null;
  const source = () => [polyRay, obWing, obPlateD, obSheet, obMesh, obSolve, tlSolveMulti, tlSheet].map(String).join('\n') + '\nconst room = ' + air.room + ';\nconst solve = ' + air.solve + `;
onmessage = e => { const j = e.data; try { postMessage({ key: j.key, kind: j.kind, out: j.kind === 'air' ? solve(j.s, j.d) : obSolve(j.q.rows, i => j.q.wd[i], j.q.bot, j.q.ang) }); } catch (x) { postMessage({ key: j.key, err: String(x && x.message || x) }); } };`;
  const finish = () => { if (B.queue.size || B.busy || B.holding()) return; if (window.lsdGfx && lsdGfx.busy()) { clearTimeout(B.later); B.later = setTimeout(finish, 100); return; } const ids = [...B.stale]; B.stale.clear(); dim(); ids.forEach(id => { try { const t = GT[id]; gChanged(t); gDraw(t); if (id === 'ob') B.xo(); } catch (e) { lsdLog('background sums', e); } }); };
  B.xo = () => { const X = GT.xo; if (!X || FLOW.spk !== 'ob' || !flowHasXo()) return; const idle = !X.timer; gRefresh(X); if (!idle || X.timer) return; const n = gSnap(X); if (n !== X.last) { X.last = n; if (!tRunning) lsdLS.setItem(G_KEY + 'xo', n); } };
  const fail = why => { lsdLog('background sums', why); B.off = true; if (w) w.terminate(); w = null; B.busy = false; B.queue.clear(); finish(); };
  const pump = () => { if (B.busy) return; const j = B.queue.values().next().value; if (!j) return finish();
    try { if (!w) { url = url || URL.createObjectURL(new Blob([source()], { type: 'text/javascript' })); w = new Worker(url);
        w.onmessage = e => { const m = e.data; if (m.err) return fail(m.err); if (m.kind === 'air') air.seen.set(m.key, m.out); else { if (OBL.size > 40) OBL.clear(); OBL.set(m.key, m.out); } B.queue.delete(m.key); B.busy = false; pump(); };
        w.onerror = e => fail(e.message || 'worker failed'); }
      B.busy = true; w.postMessage(j); } catch (e) { fail(e.message); } };
  // only the newest sizes are worth solving
  B.send = jobs => { const run = B.busy ? B.queue.keys().next().value : null, keep = run ? B.queue.get(run) : null; B.queue.clear(); if (keep) B.queue.set(run, keep); jobs.forEach(j => B.queue.set(j.key, j)); pump(); };
  const g0 = gRefresh;
  gRefresh = function (t) { if (!(t && t.id === 'ob' && B.can())) return g0.apply(this, arguments);
    let r; const self = this, args = arguments, jobs = B.note(() => { r = g0.apply(self, args); });
    if (jobs.length) { B.stale.add('ob'); dim(); B.send(jobs); } return r; };
  // ---- pulling a handle or a driver: the model follows, the figures wait for the release ----
  B.pulled = new Set(); B.holding = () => (typeof BXD !== 'undefined' && BXD.on) || (typeof DRG !== 'undefined' && DRG.on);
  const quick = () => !(typeof tRunning !== 'undefined' && tRunning) || B.inTest;
  B.model = id => { if (id === 'tl') return rebuildModel(computeDesign(state)); const t = GT[id]; B.note(() => { let d = null, ch = false; try { d = t.compute(t.s); } catch (e) {} try { POS_D = d; ch = posInit(id); } catch (e) { ch = true; } finally { POS_D = null; } if (ch) try { d = t.compute(t.s); } catch (e) { d = null; } if (d) { t.d = d; gDraw(t); } }); };
  B.release = id => { B.pulled.delete(id); if (id === 'tl') { setTimeout(() => { if (!B.holding()) refresh(); }, 30); return; } const t = GT[id]; clearTimeout(t.timer); gCommit(t);   // undo and save at once
    B.stale.add(id); if (id === 'ob') dim();
    const jobs = id === 'ob' && B.can() ? B.note(() => { try { posInit(id); posLayout(id, true); posLayout(id, false); t.compute(t.s); } catch (e) {} }) : [];
    if (jobs.length) B.send(jobs); else setTimeout(finish, 30); };
  const redraw0 = hdlRedraw, apply0 = boxDragApply, to0 = posDragTo, done0 = posDragDone;
  hdlRedraw = function (id, done) { if (!quick()) return redraw0(id, done); if (B.holding()) { B.pulled.add(id); return B.model(id); } if (done || B.pulled.has(id)) return B.release(id); return redraw0(id, done); };
  boxDragApply = function () { if (!quick() || BXD.id === 'tl') return apply0(); B.note(apply0); };   // fitting a shaped box asks for the size several times
  posDragTo = function (id, r, x, y) { if (!quick() || !DRG.on || id === 'tl') return to0(id, r, x, y); const o = posObj(id); if (!o) return;
    B.note(() => { if (posMode(id) !== 'custom') { o.posMode = 'custom'; posInit(id); } o[posKey(id, r, 'X')] = x; o[posKey(id, r, 'Y')] = y; }); B.pulled.add(id); B.model(id); };
  posDragDone = function (id) { if (!quick() || !B.pulled.has(id)) return done0(id); GT[id].lastFix = null; B.release(id); };
  const css = document.createElement('style'); css.textContent = '.lsd-wait .g-hud, .lsd-wait .g-notes, .lsd-wait .g-fp svg{opacity:.45;transition:opacity .2s;}'; document.head.appendChild(css);
})();
docWrap('ob', null, `<h4>Changing the size (v0.485)</h4><p>Each new size needs the air on the baffle and the front-to-back distance solved again. They are solved in the background: the numbers and graph dim while they wait, then update. While you pull a handle only the model moves.</p>`);
docWrap('sealed', null, `<h4>Pulling a handle (v0.485)</h4><p>While you pull a handle or a driver only the model moves. The numbers and graph update when you let go.</p>`);
docWrap('ported', null, `<h4>Pulling a handle (v0.485)</h4><p>While you pull a handle or a driver only the model moves. The numbers and graph update when you let go.</p>`);
tAdd('Function', 'v485.bg', 'Slow open-baffle sums: noted down, not done, while a handle is pulled; the model follows the pull; the background sources hold everything they need; and a background answer is the same as the one worked out on the spot', () => { const bad = [], B = window.lsdBg, T = GT.ob, keep = window.appTab, all = tKeepAll(); try { setAppTab('ob'); gRefresh(T); const W0 = T.d && T.s.W;
    T.s.W = W0 + 35; const t0 = performance.now(), jobs = B.note(() => { T.d = T.compute(T.s); }), ms = performance.now() - t0; if (!jobs.some(j => j.kind === 'air') || !jobs.some(j => j.kind === 'deff')) bad.push('noted only ' + jobs.map(j => j.kind).join());
    const d = T.compute(T.s), j = jobs.filter(q => q.kind === 'air').pop(); if (j) { const src = [polyRay, obWing, obPlateD, obSheet, obMesh, obSolve, tlSolveMulti, tlSheet].map(String).join('\n') + '\nconst room = ' + obAirAdd.air.room + ';\nreturn (' + obAirAdd.air.solve + ')(s, d);', v = new Function('s', 'd', src)(j.s, j.d); const k = obAirAdd.air.key(j.s, j.d), v2 = obAirAdd.air.seen.get(k); if (v2 !== undefined && Math.abs(v - v2) > 1e-9) bad.push('background air ' + v + ' is not ' + v2); }
    B.inTest = true; try { B.model('ob'); } finally { B.inTest = false; } if (Math.abs(T.d.H - d.H) > 0.5) bad.push('the model did not follow'); }
  catch (e) { bad.push(e.message); } finally { all(); setAppTab(keep); } return res(!bad.length, bad.join('; ') || 'noted, followed, same answer'); });
