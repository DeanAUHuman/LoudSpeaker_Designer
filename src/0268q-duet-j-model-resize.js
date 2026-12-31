/* Duet job j (30 Dec 2026): the 3D model stays drawn while its view changes size.
   Giving a WebGL canvas a new size clears it. The views were resized by their ResizeObservers, which run after the frame has been drawn and before it is shown,
   so each step of a size change showed one empty frame: the flicker while the graph's edge is dragged, the graph folds, the panel opens or shuts, the window or a phone turns.
   Now the drawing loop takes up a new size just before it draws (one size change and one drawing a frame), and a size change made later in the frame is drawn at once. */
(function () {
  const R = window.lsdSizeDraw = { now: 0, loop: 0 };
  let drawing = false;
  // the view a renderer belongs to: its scene, camera, the function that gives it its size, and what is placed over it after drawing
  const view = ren => {
    if (typeof gRen !== 'undefined' && ren === gRen) { const t = typeof GT !== 'undefined' && GT[window.appTab], h = t && document.getElementById(t.id + '-viewport');
      return t && t.scene && !t.schematic && h && ren.domElement.parentElement === h ? { ren, scene: t.scene, cam: gCam, fit: () => gResize(t), after: () => { try { edmPlace(t); } catch (e) {} } } : null; }
    if (typeof renderer !== 'undefined' && ren === renderer) return window.appTab === 'tl' && scene ? { ren, scene, cam: camera, fit: () => onResize() } : null;
    if (typeof mRen !== 'undefined' && ren === mRen) return window.appTab === 'meh' && mScene ? { ren, scene: mScene, cam: mCam, fit: () => mehOnResize() } : null;
    return null; };
  // the canvas is not the size its view now has
  const off = ren => { const c = ren.domElement, h = c.parentElement; if (!h || !h.clientWidth || !h.clientHeight) return false; const pr = ren.getPixelRatio(); return c.width !== Math.floor(h.clientWidth * pr) || c.height !== Math.floor(h.clientHeight * pr); };
  const draw = v => { drawing = true; try { if (window.lsdNeedDraw) lsdNeedDraw(v.ren, v.scene, v.cam); v.ren.render(v.scene, v.cam); if (v.after) v.after(); } finally { drawing = false; } };
  // the drawing loop: a new size is taken up before the frame is drawn, so the canvas is never shown cleared
  const hook = ren => { if (!ren || ren.__sizeDraw) return; ren.__sizeDraw = true; const r = ren.render;
    ren.render = function () { if (!drawing && off(ren)) { const v = view(ren); if (v) { drawing = true; try { v.fit(); R.loop++; } finally { drawing = false; } } } return r.apply(this, arguments); }; };
  // a size given at any other time (a ResizeObserver, a resize event, a panel or the graph moving) is drawn in the same step
  const wrap = (f, ren) => function () { const g = ren(), c = g && g.domElement, w = c && c.width, h = c && c.height, out = f.apply(this, arguments);
    if (c && !drawing && (c.width !== w || c.height !== h)) { const v = view(g); if (v) { R.now++; draw(v); } } return out; };
  if (typeof gResize === 'function') gResize = wrap(gResize, () => typeof gRen !== 'undefined' && gRen);
  if (typeof onResize === 'function') onResize = wrap(onResize, () => typeof renderer !== 'undefined' && renderer);
  if (typeof mehOnResize === 'function') mehOnResize = wrap(mehOnResize, () => typeof mRen !== 'undefined' && mRen);
  // renderers made later (the shared one of the design tabs, the horn's) are hooked when they are made
  if (typeof gEnsureRen === 'function') { const e = gEnsureRen; gEnsureRen = function () { const o = e.apply(this, arguments); hook(gRen); return o; }; }
  if (typeof mehEnsureScene === 'function') { const e = mehEnsureScene; mehEnsureScene = function () { const o = e.apply(this, arguments); hook(mRen); return o; }; }
  try { hook(typeof renderer !== 'undefined' && renderer); hook(typeof gRen !== 'undefined' && gRen); hook(typeof mRen !== 'undefined' && mRen); } catch (e) { lsdLog('3D size', e); }
  R.view = view; R.off = off; R.hook = hook;
})();
