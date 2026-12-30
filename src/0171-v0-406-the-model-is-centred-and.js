
/* v0.406: the model is centred and scaled into the part of the 3D view the graph (and the top buttons) do not cover */
(function () {
  const seen = {};
  function parts() {
    const id = window.appTab;
    if (id === 'tl') return typeof camera !== 'undefined' && camera && renderer ? { id, cam: camera, ctl: controls, group, host: renderer.domElement.parentElement, fp: document.getElementById('freqpanel') } : null;
    if (id === 'meh') return typeof mCam !== 'undefined' && mCam && mRen ? { id, cam: mCam, ctl: mCtl, group: mGroup, host: mRen.domElement.parentElement, fp: document.getElementById('meh-freqpanel') } : null;
    const t = typeof GT !== 'undefined' && GT[id]; if (!t || t.schematic || !t.group || !gCam || !gRen) return null;
    return { id, cam: gCam, ctl: gCtl, group: t.group, host: gRen.domElement.parentElement, fp: t.pane && t.pane.querySelector('.g-fp') };
  }
  // pixels covered at the bottom (graph) and at the top (view buttons, phone read-outs)
  function cover(p) {
    const v = p.host.getBoundingClientRect(), W = p.host.clientWidth, H = p.host.clientHeight; let bottom = 0, top = 0, low = 0;
    const f = p.fp && p.fp.getClientRects().length ? p.fp.getBoundingClientRect() : null;
    if (f && f.height && f.left < v.right - v.width / 3 && f.right > v.left + v.width / 3 && f.top < v.bottom && f.top > v.top) bottom = v.bottom - f.top;
    const pane = document.getElementById('tab-' + p.id);
    if (pane) pane.querySelectorAll('.ts-views, .g-hud, #hud, #meh-hud').forEach(e => { if (!e.getClientRects().length || e.classList.contains('open')) return; if (document.body.classList.contains('ph') && !e.classList.contains('ts-views')) { if (e.offsetHeight) low = e.offsetHeight + 8; return; } const r = e.getBoundingClientRect();
      if (r.top < v.top + v.height * 0.35 && r.left < v.right - v.width / 3 && r.right > v.left + v.width / 3) top = Math.max(top, r.bottom - v.top); });
    if (document.body.classList.contains('ph-side')) top = Math.max(top, 34);   // under the View button
    return { W, H, right: window.lsdStrip && !lsdStrip.off ? Math.min(W * 0.55, lsdStrip.width(p.id)) : 0, bottom: Math.round(Math.max(0, Math.min(bottom + low, H * 0.85))), top: Math.round(Math.max(0, Math.min(top, H * 0.3))) };
  }
  function place(p, c) { p.cam.setViewOffset(c.W, c.H, c.right / 2, (c.bottom - c.top) / 2, c.W, c.H); }
  function fit(p, c) {
    const box = new THREE.Box3().setFromObject(p.group); if (box.isEmpty()) return;
    const mid = box.getCenter(new THREE.Vector3()), dir = p.cam.position.clone().sub(p.ctl.target).normalize();
    const look = new THREE.Matrix4().lookAt(dir, new THREE.Vector3(), p.cam.up), x = new THREE.Vector3().setFromMatrixColumn(look, 0), y = new THREE.Vector3().setFromMatrixColumn(look, 1);
    const tv = Math.tan(THREE.MathUtils.degToRad(p.cam.fov) / 2), ty = tv * Math.max(40, c.H - c.bottom - c.top) / c.H / 1.1, tx = tv * (c.W - c.right) / c.H / 1.1;
    let d = 1; for (let i = 0; i < 8; i++) { const q = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(mid), near = q.dot(dir);
      d = Math.max(d, near + Math.abs(q.dot(x)) / tx, near + Math.abs(q.dot(y)) / ty); }
    p.cam.position.copy(mid).addScaledVector(dir, d); p.ctl.target.copy(mid); p.ctl.update();
  }
  // force: re-scale now. Otherwise only when the space has changed, so the user's own zoom is left alone.
  function run(force) {
    const p = parts(); if (!p || !p.host || !p.host.clientWidth || !p.host.clientHeight || !p.group || !p.group.children.length) return false;
    const c = cover(p), key = [c.W, c.H, c.bottom, c.top, c.right].join();
    place(p, c);
    if (force || seen[p.id] !== key) { seen[p.id] = key; fit(p, c); }
    return true;
  }
  const wrap = (name, f) => f && function () { const r = f.apply(this, arguments); run(true); return r; };
  if (typeof gFrame === 'function') gFrame = wrap('g', gFrame);
  if (typeof frameCamera === 'function') frameCamera = wrap('tl', frameCamera);
  if (typeof mehFrame === 'function') mehFrame = wrap('meh', mehFrame);
  let queued = false; const soon = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; run(false); }); };
  if (window.ResizeObserver) { const ro = new ResizeObserver(soon); document.querySelectorAll('#freqpanel, #meh-freqpanel, .g-fp').forEach(e => ro.observe(e)); }
  window.addEventListener('resize', soon); window.addEventListener('pointerup', soon);
  setInterval(() => run(false), 200);
  window.lsdFit = { run, parts, cover };
  tAdd('Visual', 'v406.fit', 'The model is centred and scaled into the space the graph leaves, at any graph height', () => {
    const keep = window.appTab, was = window.lsdGraphHeight && lsdGraphHeight.get(), swap = window.lsdSwap && lsdSwap.get(), bad = [];
    try { window.setAppTab('sealed'); if (swap) lsdSwap.set(false, false);
      for (const h of [0, 160, 420]) { lsdGraphHeight.set(h); if (!run(true)) return res(true, 'no 3D view to measure'); const p = parts(), c = cover(p); p.cam.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(p.group); let lo = 1e9, hi = -1e9, l = 1e9, r = -1e9;
        for (let i = 0; i < 8; i++) { const q = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(p.cam), px = (q.x + 1) / 2 * c.W, py = (1 - q.y) / 2 * c.H; lo = Math.min(lo, py); hi = Math.max(hi, py); l = Math.min(l, px); r = Math.max(r, px); }
        const vis = c.H - c.bottom - c.top; if (lo < c.top - 2 || hi > c.H - c.bottom + 2) bad.push(`height ${h}: model runs outside the clear space`); else if (hi - lo < vis * 0.6 && r - l < c.W * 0.6) bad.push(`height ${h}: model is too small`);
        if (Math.abs((lo + hi) / 2 - (c.top + vis / 2)) > vis * 0.12 || Math.abs((l + r) / 2 - (c.W - c.right) / 2) > c.W * 0.1) bad.push(`height ${h}: model is off centre`); } }
    finally { lsdGraphHeight.set(was || 0); if (swap) lsdSwap.set(true, false); window.setAppTab(keep); }
    return res(!bad.length, bad.join('; ') || 'fits and centred at three heights'); });
})();
