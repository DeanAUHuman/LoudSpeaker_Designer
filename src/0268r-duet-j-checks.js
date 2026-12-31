/* Duet job j checks: the 3D model is never shown cleared while its view changes size */
tAdd('Visual', 'duet.sizedraw', 'While the graph edge is dragged, the graph folds and comes back, or the panel shuts and opens, the 3D model is drawn in the same step as each new size of its view, so no frame shows it blank', () => {
  const bad = [], seen = [], B = document.body, keep = window.appTab, all = tKeepAll(), wk = lsdLS.getItem('lsd-swap-w'), fold = !!APP.fpMin, pane = lsdPane.open;
  const P = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'), Q = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'height');
  // the renderer, scene and camera of the view on screen, and the call its ResizeObserver makes
  const pick = id => id === 'tl' ? (typeof renderer !== 'undefined' && renderer && { ren: renderer, sc: scene, cam: camera, ro: () => onResize() })
    : id === 'meh' ? (typeof mRen !== 'undefined' && mRen && { ren: mRen, sc: mScene, cam: mCam, ro: () => mehOnResize() })
    : (typeof gRen !== 'undefined' && gRen && GT[id] && GT[id].scene && { ren: gRen, sc: GT[id].scene, cam: gCam, ro: () => gResize(GT[id]) });
  const watch = v => { const c = v.ren.domElement, r = v.ren.render; c.__blank = false; c.__drawn = c.width + 'x' + c.height; const mk = D => ({ configurable: true, get() { return D.get.call(this); }, set(x) { const o = D.get.call(this); D.set.call(this, x); if (o !== D.get.call(this)) c.__blank = true; } });
    Object.defineProperty(c, 'width', mk(P)); Object.defineProperty(c, 'height', mk(Q)); v.ren.render = function () { const o = r.apply(this, arguments); c.__blank = false; c.__drawn = c.width + 'x' + c.height; return o; };
    return () => { delete c.width; delete c.height; v.ren.render = r; }; };
  // one frame: what the step did, then the drawing loop (drawn while something moves; when still, only if the canvas is not the size last drawn), then the ResizeObservers; the frame is shown after that
  const frame = (v, what, step, loop) => { step(); void document.body.offsetHeight; const c = v.ren.domElement; if (loop || c.__drawn !== c.width + 'x' + c.height) v.ren.render(v.sc, v.cam); v.ro(); seen.push(what); if (v.ren.domElement.__blank) bad.push(what + (loop ? '' : ' (no drawing that frame)')); };
  try {
    for (const id of ['ported', 'tl', 'meh']) { try { setAppTab(id); } catch (e) { continue; } const v = pick(id); if (!v || !v.ren.domElement.offsetParent) continue; const done = watch(v);
      try { for (const loop of [true, false]) { const L = id + (loop ? '' : ' still');
          if (!WS.up.matches) { lsdSwap.set(true, false); lsdSwap.apply(); v.ro(); const w = document.querySelector('.tabpane:not([hidden]) :is(.g-fp,#freqpanel,#meh-freqpanel)').offsetWidth || 400;
            [60, 0].forEach(d => frame(v, L + ': graph edge on the right to ' + (w + d) + ' px', () => lsdSwap.width(w + d, false), loop)); }
          frame(v, L + ': graph folded', () => fpSet(true), loop); frame(v, L + ': graph back', () => fpSet(false), loop);
          if (!WS.up.matches) { frame(v, L + ': panel shut', () => lsdPane.set(false, true), loop); frame(v, L + ': panel open', () => lsdPane.set(true, true), loop);
            lsdSwap.set(false, false); frame(v, L + ': graph at the bottom, folded', () => fpSet(true), loop); frame(v, L + ': graph at the bottom, back', () => fpSet(false), loop); } } }
      finally { done(); } }
  } finally { fpSet(fold); if (wk) lsdLS.setItem('lsd-swap-w', wk); else lsdLS.removeItem('lsd-swap-w'); lsdSwap.read(); lsdPane.set(pane, true); all(); setAppTab(keep); }
  if (!seen.length) return { s: 'warn', d: 'no 3D view to resize here' };
  return res(!bad.length, bad.length ? 'shown blank after: ' + bad.slice(0, 4).join('; ') + (bad.length > 4 ? ' and ' + (bad.length - 4) + ' more' : '') : seen.length + ' size changes, each drawn in the same frame');
});
