
/* v0.487 a screen you have already seen shows at once when you tap its tab; its figures (dimmed for a moment) are brought up to date just after. The sums are the same ones as before */
(function () {
  const waiting = new Map(); let on = false;
  const mark = (t, x) => { const p = document.getElementById('tab-' + t.id); if (p) p.classList.toggle('lsd-wait', x || !!(window.lsdBg && lsdBg.stale.has(t.id))); };
  const g0 = gRefresh;
  const run = () => { const list = [...waiting.values()]; waiting.clear(); list.forEach(t => { mark(t, false); try { g0(t); if (window.appTab === t.id) gDraw(t); } catch (e) { lsdLog('screen refresh', e); } }); };
  const later = t => { if (!waiting.size) requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(run, 0))); waiting.set(t.id, t); mark(t, true); };
  gRefresh = function (t) { if (on && t && t.d && t.noteList) return later(t); if (t) waiting.delete(t.id); return g0.apply(this, arguments); };
  window.lsdSwitch = { run, waiting, tap: fn => { on = true; try { fn(); } finally { on = false; } } };
  document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('.apptab, .ws-ri') || (typeof tRunning !== 'undefined' && tRunning)) return; on = true; setTimeout(() => { on = false; }, 0); }, true);
})();
/* v0.487 the 3D views are drawn when something moves or changes (and twice a second as a backstop), not on every frame */
(function () {
  let touched = performance.now(); const seen = new WeakMap(), touch = () => { touched = performance.now(); };
  ['pointerdown', 'pointerup', 'wheel', 'keydown', 'input', 'change', 'click', 'resize', 'touchmove'].forEach(n => window.addEventListener(n, touch, { capture: true, passive: true }));
  window.addEventListener('pointermove', e => { if (e.buttons) touch(); }, { capture: true, passive: true });
  window.lsdNeedDraw = (ren, scene, cam) => { const now = performance.now(), c = ren.domElement, p = cam.position, q = cam.quaternion, key = [p.x, p.y, p.z, q.x, q.y, q.z, q.w, cam.zoom, cam.fov, cam.aspect, c.width, c.height, scene.uuid].join();
    let s = seen.get(ren); if (!s) seen.set(ren, s = { key: '', last: 0, n: 0 }); if (key === s.key && now - touched > 700 && now - s.last < 500) return false; s.key = key; s.last = now; s.n++; return true; };
  lsdNeedDraw.touch = touch; lsdNeedDraw.count = ren => (seen.get(ren) || { n: 0 }).n;
  const g = gDraw; gDraw = function () { touch(); return g.apply(this, arguments); };
  const r = rebuildModel; rebuildModel = function () { touch(); return r.apply(this, arguments); };
  const m = mehRefresh; mehRefresh = function () { touch(); return m.apply(this, arguments); };
})();
tAdd('Function', 'v487.tap', 'A screen already seen shows at once when its tab is tapped, and its figures are brought up to date just after', () => { const bad = [], keep = window.appTab, all = tKeepAll(); try { setAppTab('sealed'); setAppTab('ported'); const t = GT.sealed; lsdSwitch.tap(() => setAppTab('sealed')); if (!lsdSwitch.waiting.has('sealed')) bad.push('the refresh did not wait'); if (document.getElementById('tab-sealed').hidden) bad.push('the screen did not show');
    lsdSwitch.run(); if (lsdSwitch.waiting.size || document.getElementById('tab-sealed').classList.contains('lsd-wait')) bad.push('the screen stayed waiting'); const n = t.noteList; gRefresh(t); if (lsdSwitch.waiting.size) bad.push('an ordinary refresh waited'); }
  finally { all(); setAppTab(keep); } return res(!bad.length, bad.join('; ') || 'shown, then refreshed'); });
tAdd('Function', 'v487.draw', '3D views are drawn when the view moves or something changes, and left alone while still', () => { const bad = [], ren = { domElement: { width: 10, height: 10 } }, sc = { uuid: 'a' }, cam = { position: { x: 0, y: 0, z: 1 }, quaternion: { x: 0, y: 0, z: 0, w: 1 }, zoom: 1, fov: 45, aspect: 1 };
  if (!lsdNeedDraw(ren, sc, cam)) bad.push('the first frame was skipped'); cam.position.x = 5; if (!lsdNeedDraw(ren, sc, cam)) bad.push('a moved view was skipped'); lsdNeedDraw.touch(); if (!lsdNeedDraw(ren, sc, cam)) bad.push('a change was skipped'); return res(!bad.length, bad.join('; ') || 'drawn when needed'); });
