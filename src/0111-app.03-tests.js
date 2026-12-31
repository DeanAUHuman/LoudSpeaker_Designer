    const pf = profile(D), wt = (I.find(o => o.type === 'panel') || {}).t || 18;
    if (pf) { const iw = Math.max(50, D.W - 2 * wt), ys = pf.outer.map(q => q[1]), wy = I.filter(o => o.type === 'woofer').map(o => o.pts[0][1]), wm = wy.reduce((a, q) => a + q, 0) / (wy.length || 1), dv = wy.length ? I.filter(o => o.div).map(o => ({ y: (o.pts[0][1] + o.pts[1][1]) / 2, h: (o.t || wt) / 2 })) : [], yT = Math.min(Math.max(...ys) - wt, ...dv.filter(q => q.y > wm).map(q => q.y - q.h)), yB = Math.max(Math.min(...ys) + wt, ...dv.filter(q => q.y < wm).map(q => q.y + q.h)), ih = Math.max(50, yT - yB), dd = (ch.Vb + takes + (id === 'ported' && ch.pType ? v.port || 0 : 0)) * 1e6 / (iw * ih);   // v0.471 the port's room is part of the drawn box
      ch.prop = 'custom'; ch.rH = Math.round(Math.min(4, Math.max(0.5, ih / iw)) * 1000) / 1000; ch.rD = Math.round(Math.min(2.5, Math.max(0.3, dd / iw)) * 1000) / 1000;
      const y0 = Math.min(...ys), roles = { woofer: 'w', mid: 'm', tweeter: 't', upper: 'u' }; let moved = false;
      Object.keys(roles).forEach(k => { const r = roles[k], list = I.filter(o => (o.r === 'u' ? 'upper' : o.type) === k && o.size); if (!list.length || typeof posHas !== 'function' || !posHas(r)) return; ch[r + 'PY'] = Math.round(list.reduce((a, o) => a + o.pts[0][1], 0) / list.length - y0); ch[r + 'PX'] = 0; moved = true; });
      if (moved) ch.posMode = 'custom'; }
    if (slotL > 0) { let a = 8, b = 200; for (let i = 0; i < 26; i++) { const m = (a + b) / 2, L = t.compute(Object.assign({}, t.s, ch, { Fb: m })).Lp * 10; if (L > slotL) a = m; else b = m; } ch.Fb = Math.round((a + b) * 50) / 100; extra = `, tuning ${ch.Fb.toFixed(1)} Hz from the slot`; }   // v0.475 the tuning whose slot is as long as the drawn one
    return { ch, done: () => `Design follows the drawing: ${ch.Vb} L inside${extra}.` };
  }
  function useDesign(silent) {
    const id = E.id, say = m => { if (!silent) { E.msg = m; paint(); } return m; }, now = drawn(id, E.D);
    if (now.err) return say(now.err);
    const t = GT[id], base = fromDesign(id), was = (base.items.length && drawn(id, base).ch) || {}, moved = k => JSON.stringify(now.ch[k]) !== JSON.stringify(was[k]);
    // box sizes go together, and so do the driver positions; anything else goes only if the drawing changed it
    const size = ['Vb', 'rH', 'rD'].some(moved), pos = Object.keys(now.ch).some(k => /^[wbmut]P[XY]$/.test(k) && moved(k)), ch = {};
    Object.keys(now.ch).forEach(k => { if (/^(Vb|rH|rD|prop|shape|vbMode)$/.test(k) ? size : /^([wbmut]P[XY]|posMode)$/.test(k) ? pos : moved(k)) ch[k] = now.ch[k]; });
    Object.assign(t.s, ch); E.D.live = true; E.D.sig = sigOf(t.s); save(); if (Object.keys(ch).length) gChanged(t); else gDraw(t); say(now.done());
  }
  function preview() {
    const b = sheet('3D preview', '<div class="d2-gl"></div>'), el = b.querySelector('.d2-gl'), w = el.clientWidth || 320, h = el.clientHeight || 280;
    let ren; try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { el.textContent = '3D is not available here.'; return; }
    ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); ren.setSize(w, h); el.appendChild(ren.domElement);
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, w / h, 1, 40000), g = buildProfile(E.D).g; sc.add(g); sc.add(new THREE.AmbientLight(0xffffff, 0.65)); const sun = new THREE.DirectionalLight(0xffffff, 0.55); sun.position.set(1, 2, 1.5); sc.add(sun);
    const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3()), R = bb.getSize(new THREE.Vector3()).length() || 600;
    cam.position.set(c.x + R * 1.1, c.y + R * 0.5, c.z + R * 1.3);
    const ctl = new THREE.OrbitControls(cam, ren.domElement); ctl.target.copy(c); ctl.update();
    E.gl = { ren, ctl, raf: 0 }; const loop = () => { if (!E.gl) return; ren.render(sc, cam); E.gl.raf = requestAnimationFrame(loop); }; loop();
  }
  function svgOut() { const P = E.D.items.flatMap(o => o.type === 'curve' ? poly(o) : o.size ? [[-1, -1], [1, 1]].map(q => add(o.pts[0], mul(q, o.size / 2))) : o.pts); if (!P.length) return ''; const x0 = Math.min(...P.map(p => p[0])) - 50, x1 = Math.max(...P.map(p => p[0])) + 50, y0 = Math.min(...P.map(p => p[1])) - 50, y1 = Math.max(...P.map(p => p[1])) + 50, F = p => [+(p[0] - x0).toFixed(1), +(y1 - p[1]).toFixed(1)];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${x1 - x0}mm" height="${y1 - y0}mm" viewBox="0 0 ${x1 - x0} ${y1 - y0}" fill="none" stroke="#000">` + E.D.items.filter(o => o.type !== 'dim').map(o => o.type === 'port' && o.out && !o.sl ? sidePts(o).map(p => `<circle cx="${F(p)[0]}" cy="${F(p)[1]}" r="${o.d / 2}"/>`).join('') : o.size ? `<circle cx="${F(o.pts[0])[0]}" cy="${F(o.pts[0])[1]}" r="${o.size / 2}"/>` : `<polyline points="${poly(o).map(F).join(' ')}" stroke-width="${o.t || (o.type === 'port' ? o.d : 1)}" opacity="${o.type === 'port' ? 0.3 : 1}"/>`).join('') + '</svg>'; }

  function action(a, btn) {
    if (a === 'undo' || a === 'redo') return undo(a === 'redo');
    if (a === 'done') return d2Set(false);
    if (a === 'fit') { fit(); return paint(); }
    if (a === 'shut') return closeSheet();
    if (a === 'dims') { E.dims = !(APP.showDims !== false); try { eyeSet(['showDims'], E.dims); } catch (x) {} return paint(); }
    if (a === 'ball') { lsdPolar.set(!APP.showBall); return paint(); }
    if (a === 'ballgo') return lsdPolar.solve();
    if (a === 'from') return change(() => { E.D = fromDesign(E.id); E.sel = -1; fit(); }, 1);
    if (a === 'old') { const o = stored(E.id, 1); if (o) change(() => { delete o.live; delete o.sig; delete o.base; E.D = o; E.sel = -1; fit(); }, 1); return; }
    if (a === 'clear') return change(() => { E.D.items = []; E.sel = -1; E.start = null; }, 1);
    if (a === 'copy' || a === 'mirror') { const o = E.D.items[E.sel]; if (!o) { E.msg = 'Select a part first.'; return paint(); } return change(() => { const c = JSON.parse(JSON.stringify(o)); if (a === 'copy') c.pts = c.pts.map(p => add(p, [30, -30])); else { const P = E.D.items.filter(w => w.type === 'panel').flatMap(w => w.pts), X = P.length ? (Math.min(...P.map(p => p[0])) + Math.max(...P.map(p => p[0]))) / 2 : 0; c.pts = c.pts.map(p => [2 * X - p[0], p[1]]); if (c.size) c.ang = 180 - c.ang; } E.D.items.push(c); E.sel = E.D.items.length - 1; }); }
    if (a === 'cut') return cutList();
    if (a === '3d') return preview(); if (a === 'more') return lsdStrip.more(E.el); if (a === 'sec') return lsdStrip.section2(E.el, !lsdStrip.sec2);
    if (a === 'svg') { const s = svgOut(); if (!s) return; lsdSave('speaker-profile.svg', s, btn); }
  }

  function place() { lsdEditBoard.place(E.el, host(E.id)); }
  function build() {
    const el = document.createElement('div'); el.className = 'd2'; el.setAttribute('role', 'application'); el.setAttribute('aria-label', '2D drawing board');
    const B = (a, l, title) => `<button type="button" class="d2-b" data-a="${a}" title="${title || l}">${l}</button>`;
    const N = (a, k, l, t, c) => `<button type="button" class="ts-t${c ? ' ' + c : ''}" data-a="${a}" title="${t || l}" aria-label="${l}">${lsdStrip.svg(k)}<span class="ts-n">${l}</span></button>`, tg = g => lsdStrip.group(g[0], g[1].map(k => TOOLS.find(t => t[0] === k)).map(t => `<button type="button" class="d2-t ts-t" data-tool="${t[0]}" title="${t[1]}" aria-label="${t[1]}">${ic(t[3])}</button>`).join(''), 'd2-grp');
    el.innerHTML = `<svg class="d2-svg" xmlns="http://www.w3.org/2000/svg"></svg>
      <div class="ts-pop" role="menu" hidden>${B('3d', '3D preview')}${B('cut', 'Cut list')}${B('copy', 'Copy')}${B('mirror', 'Mirror', 'Mirrored copy, front to back')}${B('from', 'From design', 'Start again from the current design')}${B('old', 'Old drawing', 'Bring back the earlier drawing that no longer matched this design')}${B('clear', 'Clear')}${B('svg', 'Export SVG')}</div>
      <div class="d2-tools ts" role="toolbar" aria-label="Drawing tools">${lsdStrip.group('Undo', N('done', 'done', 'Done', 'Back to the 3D view', 'ts-done') + N('undo', 'undo', 'Undo') + N('redo', 'redo', 'Redo'), 'ts-top')}${GROUPS.slice(0, 2).map(tg).join('')}${lsdStrip.group('Snap', SNAPS.map(s => `<button type="button" class="d2-sn ts-t" data-snap="${s[0]}" title="Snap to ${s[1].toLowerCase()}" aria-label="Snap to ${s[1].toLowerCase()}">${lsdStrip.svg(s[0])}</button>`).join(''))}${GROUPS.slice(2).map(tg).join('')}${lsdStrip.group('Show', N('dims', 'dims', 'Sizes', 'Show or hide the sizes, here and in the 3D edit view') + N('sec', 'sec', 'Section view', 'See inside the box, or its outside') + N('fit', 'fit', 'Fit', 'Fit the drawing to the view') + N('ball', 'ball', 'Balloon', 'Show or hide the up and down polar curve') + N('more', 'more', 'More'))}</div>
      <div class="d2-bottom"><div class="d2-hint" aria-live="polite"></div><div class="d2-props"></div><span class="d2-ballf" hidden><input type="range" min="0" max="1000" step="5" aria-label="Polar frequency"><span class="mono"></span><button type="button" class="g-ballgo" data-a="ballgo" hidden>Solve now</button></span><div class="d2-snaps"><span class="d2-stat"></span></div></div>`;
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; E.msg = ''; if (b.dataset.a !== 'more') lsdStrip.moreShut(el); if (b.dataset.tool) { E.tool = b.dataset.tool; E.start = E.curve = E.hover = null; paint(); } else if (b.dataset.snap) { E.snaps[b.dataset.snap] = !E.snaps[b.dataset.snap]; paint(); } else if (b.dataset.a) action(b.dataset.a, b); });
    el.addEventListener('change', e => { if (e.target.dataset.p) setProp(e.target.dataset.p, parseFloat(e.target.value)); });
    el.querySelector('.d2-ballf input').addEventListener('input', e => lsdPolar.d2in(+e.target.value));
    const s = el.querySelector('.d2-svg'); s.addEventListener('pointerdown', down); s.addEventListener('pointermove', move); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); s.addEventListener('wheel', wheel, { passive: false }); s.addEventListener('contextmenu', e => e.preventDefault());
    return el;
  }
  function d2Set(on, id) {
    if (E.on) { closeSheet(); liveNow(); if (E.touched || E.D.live) save(); E.el.remove(); E.on = false; if (E.ro) E.ro.disconnect(); }
    document.querySelectorAll('.g-edit2d').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
    if (!on) return;
    id = id || window.appTab; if (!TABS.includes(id) || !host(id)) return;
    edit3dSet(false); E.on = true; E.id = id; E.sel = -1; E.tool = 'select'; E.start = E.curve = E.hover = E.drag = null; E.ptr.clear(); E.hist = []; E.fut = []; E.msg = ''; E.dirty = false; try { syncDrv(id); } catch (e) {}
    E.touched = false; const base = fromDesign(id), D = stored(id), K = D ? fitDrawing(id, D, base) : null; E.D = K || base;
    if (D && !K) { setAside(id, D); E.msg = 'This is your design as it is now. An earlier drawing did not match it, so it was set aside: Old drawing brings it back.'; }
    E.el = build(); if (!stored(id, 1)) E.el.querySelector('[data-a=old]').remove(); place(); paint(); fit(); paint();
    E.el.querySelector('[data-a=dims]').classList.toggle('on', E.dims); lsdStrip.section2(E.el);
    E.ro = lsdEditBoard.watch(E.el, host(id), () => { if (E.on) { fit(); paint(); } });
    const b = document.querySelector(`[data-d2="${id}"]`); if (b) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
  }
  window.d2Set = d2Set;
  // v0.537 the board shows the design again after a handle changed it; a drawing that was in use is set aside and can come back with Undo
  Object.assign(window.lsdD2, { fit, wallOf, setProp, wall: wallSet, scale: scaleTo }); window.lsdD2.fresh = (id, aside) => { const on = E.on && E.id === id, D = on ? E.D : stored(id), was = aside && D ? JSON.stringify(D) : null; if (aside && D) setAside(id, D); if (on) { E.D = fromDesign(id); E.sel = -1; E.touched = false; E.dirty = false; } return was; };
  window.lsdD2.back = (id, j) => { try { lsdLS.setItem(KEY(id), j); lsdLS.removeItem(OLD(id)); } catch (e) {} if (E.on && E.id === id) { E.D = JSON.parse(j); E.sel = -1; E.dirty = false; E.touched = true; } };
  // the outside outline of a drawing whose walls are straight and make one closed loop; null for anything else
  window.lsdD2.walls = A => { const W = A.D.items.filter(o => o.type === 'panel' && !o.div), th = (W[0] || {}).t || 18; if (A.D.items.some(o => o.type === 'curve' || o.type === 'open') || W.length < 3 || W.some(o => o.t !== th)) return null; const left = W.slice(1), P = [W[0].pts[0], W[0].pts[1]]; while (left.length) { const e = P[P.length - 1], i = left.findIndex(o => o.pts.some(p => dist(p, e) < 0.7)); if (i < 0) return null; const o = left.splice(i, 1)[0]; P.push(dist(o.pts[0], e) < 0.7 ? o.pts[1] : o.pts[0]); } if (dist(P[0], P.pop()) > 0.7) return null; return P.length > 2 ? lsdShape.offsetPoly(P, th / 2) : null; };
  window.lsdD2.E = E; window.lsdD2.build = buildProfile; window.lsdD2.act = action; window.lsdD2.repaint = paint; window.lsdD2.live = () => { E.dirty = true; liveNow(); }; window.lsdD2.custom = activeDrawing; window.lsdD2.resize = resizeDrawing; window.lsdD2.portOff = t => { const A = activeDrawing(t), p = A && A.D.items.find(o => o.type === 'port'); return !!p && (!!p.out || Math.abs(p.pts[0][0] - A.ox) > 25); };   // v0.422 the drawn port does not leave through the front, so no port tag there
  window.lsdD2.syncDrv = syncDrv; const pdd = window.posDragDone; if (pdd) window.posDragDone = function (id) { const r0 = pdd.apply(this, arguments); try { syncDrv(id); } catch (e) {} return r0; }; window.lsdD2.profile = profile; window.lsdD2.build = buildProfile; window.lsdD2.main = mainDraw; window.lsdD2.liveNow = liveNow;
  window.addEventListener('keydown', keys, true);

  // the two buttons; 2D edit first turns the model to its side profile
  function buttons() {
    TABS.forEach(id => {
      const e3 = id === 'tl' ? document.getElementById('btn-edit3d') : document.querySelector(`#tab-${id} .g-viewctl .g-edit`); if (!e3 || e3.parentElement.querySelector('[data-d2]')) return;
      e3.innerHTML = '&#10021;&nbsp; 3D edit';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'iconbtn g-edit2d'; b.dataset.d2 = id; b.textContent = '2D edit'; b.title = '2D edit: draw the speaker in side profile'; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', ev => { ev.stopPropagation(); if (E.on) return d2Set(false); try { wsGo('main'); lsdPane.clear(340); } catch (x) {} try { if (id !== 'tl') gFrame(GT[id], [1, 0, 0]); else if (typeof camera !== 'undefined' && typeof controls !== 'undefined') { const R = camera.position.distanceTo(controls.target); camera.position.set(controls.target.x + R, controls.target.y, controls.target.z); controls.update(); } } catch (x) {} setTimeout(() => d2Set(true, id), 260); });
      e3.after(b);
    });
  }
  buttons();
  // New: an empty sheet on the 2D board (the design stays as it was until a closed box is drawn)
  function newBlank(id) {
    id = id || (['sealed', 'ported', 'ob'].includes(window.appTab) ? window.appTab : 'ported');
    if (E.on) d2Set(false); window.setAppTab(id); setAside(id, stored(id));
    try { wsGo('main'); lsdPane.clear(340); } catch (x) {} try { gFrame(GT[id], [1, 0, 0]); } catch (x) {} d2Set(true, id);
    if (!E.on) return false; E.D = { items: [], W: (E.D && E.D.W) || 280 }; E.hist = []; E.fut = []; E.sel = -1; E.dirty = false; E.msg = ''; fit(); paint(); return true;
  }
  window.lsdD2.newBlank = newBlank; const hn = document.getElementById('hm-new'); if (hn) hn.addEventListener('click', () => { try { hmSet(false); } catch (e) {} newBlank(); });
  const tab0 = window.setAppTab; if (tab0) window.setAppTab = function (t) { if (E.on && t !== E.id) d2Set(false); return tab0.apply(this, arguments); };

  // ---- tests ----
  tAdd('Function', 'v397.d2', '2D edit: tools sit in four groups, drivers are named, and adding one puts it in the driver list', () => { const keep = window.appTab, was = lsdLS.getItem(KEY('sealed')), ways = FLOW.ways, bad = [];
    try { window.setAppTab('sealed'); flowSetWays(1); d2Set(true, 'sealed'); action('from'); if (E.el.querySelectorAll('.d2-grp').length !== 4) bad.push('not four tool groups'); if (!E.el.querySelector('[data-tool=mid]')) bad.push('no midrange tool');
      if (!E.el.querySelector('.d2-name')) bad.push('no driver name'); E.D.items.push({ type: 'tweeter', pts: [[0, 250]], size: 100, ang: 180 }); driverAdded('tweeter'); if (FLOW.ways < 2) bad.push('tweeter not added to the list'); }
    finally { d2Set(false); if (was === null) lsdLS.removeItem(KEY('sealed')); else lsdLS.setItem(KEY('sealed'), was); flowSetWays(ways); window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'groups, names, list'); });
  tAdd('Function', 'v472.d2drv', '2D edit: undo and delete take a driver out of the design as well, redo and undo bring it back, a driver is picked before the wall under it, and overlaps and an open box are flagged', () => { const back = flowTestKeep(), all = tKeepAll(), keep = window.appTab, was = lsdLS.getItem(KEY('sealed')), bad = [];
    try { if (FLOW.spk === 'print') encMaterial('sheets'); flowType('sealed'); flowSetWays(2); d2Set(true, 'sealed'); action('from'); const T = GT.sealed, nW = () => +T.s.Nd || 1, w = E.D.items.find(o => o.type === 'woofer'), add1 = type => { change(() => { E.D.items.push({ type, pts: [[w.pts[0][0], w.pts[0][1] - 5]], size: w.size, ang: w.ang }); }); driverAdded(type); };
      const n0 = nW(); add1('woofer'); if (nW() !== n0 + 1) bad.push('woofer not added'); if (!/overlap/.test(statText()) || !E.el.querySelector('.d2-stat').classList.contains('bad')) bad.push('overlap not flagged: ' + statText()); undo(); if (nW() !== n0) bad.push('undo leaves ' + nW() + ' woofers'); undo(true); if (nW() !== n0 + 1) bad.push('redo gives ' + nW()); undo();
      const t = E.D.items.findIndex(o => o.type === 'tweeter'), p = E.D.items[t].pts[0]; if (hit(p) !== t) bad.push('the wall is picked, not the tweeter'); change(() => { E.D.items.splice(t, 1); }); if (FLOW.ways !== 1) bad.push('tweeter deleted, still ' + FLOW.ways + '-way'); undo(); if (FLOW.ways !== 2) bad.push('undo gives ' + FLOW.ways + '-way');
      const k = E.D.items.findIndex(o => o.type === 'panel'); change(() => { E.D.items.splice(k, 1); }); if (!/Not closed/.test(statText()) || !E.el.querySelector('.d2-stat').classList.contains('bad')) bad.push('open box not flagged'); undo(); if (E.el.querySelector('.d2-stat').classList.contains('bad')) bad.push('a good drawing is flagged: ' + statText()); }
    finally { d2Set(false); if (was === null) lsdLS.removeItem(KEY('sealed')); else lsdLS.setItem(KEY('sealed'), was); all(); back(); window.setAppTab(keep); } return res(!bad.length, bad.join('; ') || 'undo, redo, delete, pick, flags'); });
  tAdd('Structure', 'v396.ui', '2D edit sits beside 3D edit on the box views and the TL, and the Guide describes it', () => { const bad = []; TABS.forEach(id => { if (!document.querySelector(`[data-d2="${id}"]`)) bad.push('no 2D edit on ' + id); }); if (!/3D edit/.test(document.getElementById('btn-edit3d').textContent)) bad.push('the 3D button is not renamed'); if (!GT.ported.guide.includes('2D edit')) bad.push('not in the Guide'); return res(!bad.length, bad.join(', ') || 'all there'); });
  tAdd('Function', 'v396.draw', '2D edit: snapping, trim, extend and the inside volume work', () => { const bad = [], P = (a, b) => ({ type: 'panel', pts: [a, b], t: 20 }), box = [P([10, 10], [10, 490]), P([10, 490], [290, 490]), P([290, 490], [290, 10]), P([290, 10], [10, 10])];
    const v = volume({ items: box, W: 240 }).litres; if (Math.abs(v - 260 * 460 * 200 / 1e6) > 0.8) bad.push('volume ' + v.toFixed(2)); if (volume({ items: box.slice(0, 3), W: 240 }).litres > 0.1) bad.push('an open box counts as closed');
    const on = { grid: true, end: true, mid: true, cross: true, on: true, sq: true }; if (snap([13, 12], box, { r: 10, step: 10, on }).kind !== 'end') bad.push('no end snap'); if (snap([150, 493], box, { r: 10, step: 10, on }).kind !== 'middle') bad.push('no middle snap');
    const a = P([0, 0], [100, 0]), c = P([60, -50], [60, 50]), tr = trim(a, [a, c], [80, 0]); if (tr.length !== 1 || Math.abs(tr[0].pts[1][0] - 60) > 0.01) bad.push('trim'); const e = P([0, 0], [30, 0]); if (!extend(e, [e, c], [29, 0]) || Math.abs(e.pts[1][0] - 60) > 0.01) bad.push('extend');
    return res(!bad.length, bad.join(', ') || v.toFixed(1) + ' L'); });
  tAdd('Function', 'v396.undo', '2D edit opens with a drawing of the design, and undo and redo step through changes', () => { const keep = window.appTab, was = lsdLS.getItem(KEY('ported')), bad = []; try { window.setAppTab('ported'); d2Set(true, 'ported'); action('from'); const n = E.D.items.length; if (n < 5) bad.push('only ' + n + ' parts'); if (E.el.querySelectorAll('[data-tool]').length !== TOOLS.length) bad.push('tools missing'); action('clear'); if (E.D.items.length) bad.push('clear'); undo(); if (E.D.items.length !== n) bad.push('undo'); undo(true); if (E.D.items.length) bad.push('redo'); }
    finally { d2Set(false); if (was === null) lsdLS.removeItem(KEY('ported')); else lsdLS.setItem(KEY('ported'), was); window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'open, clear, undo, redo'); });
  tAdd('Function', 'v415.d2prev', '2D edit: the 3D preview side panels are cut to the drawn outline, not squared off to its bounding box', () => { const bad = [], P = (a, b) => ({ type: 'panel', pts: [a, b], t: 18 });
    const L = [P([9, 9], [9, 421]), P([9, 421], [210, 421]), P([210, 421], [210, 300]), P([210, 300], [321, 300]), P([321, 300], [321, 9]), P([321, 9], [9, 9])], D = { items: L, W: 280 }, pf = profile(D);
    if (!pf) return res(false, 'no outline found for a closed drawing');
    const area = Math.abs(polyArea(pf.outer)), want = 330 * 430 - 111 * 121, box = 330 * 430; if (Math.abs(area - want) / want > 0.02) bad.push(`outline area ${area.toFixed(0)}, expected ${want}`); if (!(area < box * 0.95)) bad.push('the outline is the bounding rectangle');
    const bp = buildProfile(D), sides = bp.g.children.filter(c => c.geometry && c.geometry.type === 'ExtrudeGeometry' && !c.userData.wall); if (sides.length !== 2) bad.push(sides.length + ' side panels');
    sides.forEach(m => { const sz = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()); if (Math.abs(sz.x - 18) > 1) bad.push('side panel thickness ' + sz.x.toFixed(1)); });
    const sq = { items: [P([9, 9], [9, 421]), P([9, 421], [321, 421]), P([321, 421], [321, 9]), P([321, 9], [9, 9])], W: 280 }, ps = profile(sq); if (!ps || Math.abs(Math.abs(polyArea(ps.outer)) - 330 * 430) / (330 * 430) > 0.02) bad.push('a plain box outline is wrong');
    return res(!bad.length, bad.join(', ') || 'outline ' + area.toFixed(0) + ' mm² of ' + box); });
  tAdd('Function', 'v415.d2live', '2D edit follows the drawing live: no Use in design button, no toolbar button cut off, the design takes the drawn volume, and the model shows the drawn profile while it matches', () => {
    const keep = window.appTab, was = lsdLS.getItem(KEY('ported')), s0 = JSON.stringify(GT.ported.s), bad = [], t = GT.ported;
    try {
      window.setAppTab('ported'); d2Set(true, 'ported');
      if (E.el.querySelector('[data-a=use]')) bad.push('Use in design is still there');
      const host = E.el.getBoundingClientRect(); E.el.querySelectorAll('.d2-top .d2-b').forEach(b => { const r = b.getBoundingClientRect(); if (r.right > host.right + 1 || r.left < host.left - 1) bad.push('cut off: ' + b.textContent); });
      const P = (a, b) => ({ type: 'panel', pts: [a, b], t: 18 });
      E.D.items = [P([9, 9], [9, 421]), P([9, 421], [210, 421]), P([210, 421], [210, 300]), P([210, 300], [321, 300]), P([321, 300], [321, 9]), P([321, 9], [9, 9])]; E.D.W = 280; E.dirty = true; liveNow();
      const v = volume(E.D).litres; if (Math.abs(t.s.Vb - Math.round(v * 10) / 10) > 0.06) bad.push(`Vb ${t.s.Vb} against drawn ${v.toFixed(1)}`); if (t.s.prop !== 'custom') bad.push('the drawn front was not taken');
      gRefresh(t); clearTimeout(t.timer); gDraw(t);
      const cg = t.group.children.find(c => c.userData && c.userData.d2custom); if (!cg) bad.push('the model does not show the drawn profile');
      else { const pf = profile(E.D), sz = new THREE.Box3().setFromObject(cg).getSize(new THREE.Vector3()), dp = Math.max(...pf.outer.map(p => p[0])) - Math.min(...pf.outer.map(p => p[0])); if (Math.abs(sz.z - dp) > 3) bad.push(`model depth ${sz.z.toFixed(0)}, drawn ${dp.toFixed(0)}`); if (!(Math.abs(polyArea(pf.outer)) < sz.z * sz.y * 0.95)) bad.push('the model side is a plain rectangle'); }
      if (t.group.children.some(c => c.isMesh && c.visible && c.material.color && c.material.color.getHex() === 0x9aa1ab && !(c.parent !== t.group))) bad.push('the plain box is still drawn under it');
      t.s.Vb += 5; gRefresh(t); clearTimeout(t.timer); gDraw(t); if (t.group.children.some(c => c.userData && c.userData.d2custom)) bad.push('an old drawing is still shown after the design moved on');
    } finally { d2Set(false); if (was === null) lsdLS.removeItem(KEY('ported')); else lsdLS.setItem(KEY('ported'), was); Object.keys(t.s).forEach(k => delete t.s[k]); Object.assign(t.s, JSON.parse(s0)); gRefresh(t); clearTimeout(t.timer); window.setAppTab(keep); }
    return res(!bad.length, bad.join(', ') || 'live, drawn profile shown, detaches when the design moves on'); });
  tAdd('Maths', 'v417.series', 'Crossover: series wiring is solved as one chain (C across the woofer, L across the tweeter), rolls off at 6 dB per octave, keeps the summed ripple modest, and drops the parts it does not model', () => {
    const X = GT.xo, bad = [], b = Object.assign({}, X.defaults, { mode:'ts', wCone:'none', coil:'ideal', caps:'ideal', zOff:0, bscL:0, bafH:0, bafW:0, Wb:0, xoWire:'series', ways:2, f1:2100, zob:true, notch:false, adj:null });
    const d = X.compute(b); if(d.net.length !== 2 || d.net[0].parts.length !== 1 || d.net[1].parts.length !== 1) return res(false, 'series should have one part per driver');
    const Cx = 1/(2*Math.PI*2100*d.D.w.Re*1.25), Lx = d.D.t.Re*1.25/(2*Math.PI*2100); if(Math.abs(Math.log(d.net[0].parts[0].v/Cx)) > 0.7 || Math.abs(Math.log(d.net[1].parts[0].v/Lx)) > 0.7) bad.push('parts far from the 6 dB point');
    if(d.zob || d.notch) bad.push('Zobel or notch still modelled'); if(!(d.ripple < 8)) bad.push('ripple ' + d.ripple.toFixed(1) + ' dB');
    const at = f=>{ const i = d.fs.reduce((k, x, j)=> Math.abs(x - f) < Math.abs(d.fs[k] - f) ? j : k, 0); return i; };
    const rt = X.compute(Object.assign({}, b, { f1:2100 })); const lo = gDb(cAbs(xoModelResp(b, xoStockM(xoModelNet(b, null)), [525, 8400]).map(q=> q.T)[0])), hi = gDb(cAbs(xoModelResp(b, xoStockM(xoModelNet(b, null)), [525, 8400]).map(q=> q.T)[1]));
    if(!(hi - lo > 9 && hi - lo < 16)) bad.push('tweeter slope ' + (hi - lo).toFixed(1) + ' dB over two octaves-ish');
    const par = X.compute(Object.assign({}, b, { xoWire:'parallel' })); if(JSON.stringify(par.net.map(n=> n.parts.length)) === JSON.stringify(d.net.map(n=> n.parts.length))) bad.push('series is the same as parallel');
    if(!X.notes(d, b).some(n=> /Series wiring/.test(n[1]))) bad.push('no wiring line'); if(X.cut(d, b).some(r=> /Zobel|notch/i.test(r.part))) bad.push('Zobel or notch in the parts list');
    return res(!bad.length, bad.join(', ') || 'one chain, 6 dB per octave, flat sum, honest parts'); });
  tAdd('Function', 'v417.seriesboard', 'Crossover drawing board: in series wiring the two rows are one chain (no bass-reaches-tweeter warning) and the board is view-only', () => {
    const keep = window.appTab, X = GT.xo, o = X.s.xoWire, bad = []; try { window.setAppTab('xo'); X.s.xoWire = 'series'; gRefresh(X); clearTimeout(X.timer);
      const h = document.querySelector('#tab-xo .g-schem'); if(!h || !h.classList.contains('xb-ro')) bad.push('board is not read-only'); const t = h ? h.textContent : ''; if(/branch/.test(t)) bad.push('still says branch'); if(!/series chain/.test(t)) bad.push('rows not marked as the series chain'); if(/bass reaches/.test(t)) bad.push('parallel warning shown');
      X.s.xoWire = 'parallel'; gRefresh(X); clearTimeout(X.timer); if(h && h.classList.contains('xb-ro')) bad.push('stays read-only in parallel');
    } finally { X.s.xoWire = o; gRefresh(X); clearTimeout(X.timer); window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'one chain, view-only'); });
  tAdd('Function', 'v419.caption', 'The line "Inside the optimised window..." is gone from the menu', () => {
    const o = [...document.querySelectorAll('.opt-cap')].map(x=> x.textContent).join('|'); return res(!/optimised window|turns this blue/i.test(o) && !/optimised window|turns this blue/i.test(document.body.innerText), 'no such line in the menu'); });
  tAdd('Function', 'v419.step', 'Removing a driver marks its steps and ends on done; an unfinished marker shows a note on the next start and then clears', () => {
    const keep = window.appTab, ways = FLOW.ways, spk = FLOW.spk, bad = []; try { window.setAppTab('ported'); FLOW.spk = 'ported'; flowSetWays(3); drvHandles(); const ok = drvRemoveBand('m'); const m = JSON.parse(localStorage.getItem('lsd-laststep') || 'null');
      if(!ok) bad.push('removal refused'); else if(!m || !/:done$/.test(m.s)) bad.push('did not end on done: ' + (m && m.s));
      localStorage.setItem('lsd-laststep', JSON.stringify({ s:'x:m:ways', t:Date.now() })); const shown = lsdStepCheck(); const b = document.getElementById('app-step');
      if(!shown || !b || !/x:m:ways/.test(b.textContent)) bad.push('no note for an unfinished step'); if(b) b.remove(); if(localStorage.getItem('lsd-laststep')) bad.push('marker not cleared');
      localStorage.setItem('lsd-laststep', JSON.stringify({ s:'x:m:done', t:Date.now() })); if(lsdStepCheck()) bad.push('a finished marker showed a note');
    } finally { flowSetWays(ways); FLOW.spk = spk; try{ localStorage.removeItem('lsd-laststep'); }catch(e){} window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'steps marked, note shown only when unfinished'); });
  tAdd('Function', 'v418.dims', 'Show dimensions draws the sizes on the model with Edit off (read-only), and the Dims button in the tool strip drives the same switch', () => {
    const keep = window.appTab, A = APP.showDims, E0 = APP.edit3d, bad = []; try { window.setAppTab('ported'); const t = GT.ported; edit3dSet(false); APP.showDims = true; gDraw(t);
      if(!EDM.cells.length) bad.push('no sizes drawn'); const b = document.querySelector('#ported-main [data-gv=dims], #tab-ported [data-gv=dims]'), rs = document.querySelector('#tab-ported [data-gv=reset]'); if(!b || !rs) return res(false, 'no Dims or Reset button');
      if(!b.closest('.ts') || !rs.closest('.ts-views')) bad.push('Dims is not in the tool strip, or Home not in the views'); b.click(); if(APP.showDims !== false) bad.push('Dims did not turn the sizes off'); if(EDM.cells.length) bad.push('sizes still drawn'); if(b.getAttribute('aria-pressed') !== 'false') bad.push('button state'); b.click(); if(APP.showDims === false || !EDM.cells.length) bad.push('Dims did not turn the sizes back on');
      const he = document.querySelector('#tab-ported [data-keys=showDims] input'); if(he && he.checked !== (APP.showDims !== false)) bad.push('the Speaker type switch is out of step');
    } finally { APP.showDims = A; edit3dSet(!!E0); gDraw(GT.ported); window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'sizes shown, Dims beside Reset, one switch'); });
  tAdd('Function', 'v418.drvx', 'A × beside each driver move handle removes that driver; the drivers left keep their own settings in the standard slots', () => {
    const keep = window.appTab, ways = FLOW.ways, spk = FLOW.spk, X = GT.xo, k0 = JSON.stringify([X.s.tFs, X.s.mFs, X.s.uFs]), bad = []; try {
      window.setAppTab('ported'); FLOW.spk = 'ported'; flowSetWays(3); X.s.tFs = 111; X.s.mFs = 222; drvHandles(); const xs = [...flowPane('ported').querySelectorAll(':scope > section.grp > .drv-acts > .drx')];
      if(xs.length !== 3) bad.push(xs.length + ' × buttons on a 3-way, want 3 (v0.420: the woofer has one too)'); const h = xs[0] && xs[0].closest('section.grp').querySelector(':scope > .drv-acts > .drh'); if(xs[0] && (!h || !(xs[0].compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING))) bad.push('the handle is not after the × in the button row');
      if(!drvRemoveBand('m')) bad.push('removing the midrange refused'); else if(FLOW.ways !== 2 || X.s.tFs !== 111) bad.push('removing the midrange changed the tweeter or the ways');
      flowSetWays(3); X.s.tFs = 111; X.s.mFs = 222; if(!drvRemoveBand('t')) bad.push('removing the tweeter refused'); else if(FLOW.ways !== 2 || X.s.tFs !== 222) bad.push('the midrange did not take the tweeter slot (tFs ' + X.s.tFs + ')');
      flowSetWays(1); drvHandles(); if(flowPane('ported').querySelectorAll(':scope > section.grp > .drv-acts > .drx').length !== 1) bad.push('a single driver should have one ×');
    } finally { const a = JSON.parse(k0); X.s.tFs = a[0]; X.s.mFs = a[1]; X.s.uFs = a[2]; flowSetWays(ways); FLOW.spk = spk; window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || '× removes a band and keeps the rest'); });
  tAdd('Function', 'v417.new', 'New in the app menu (above Library) opens the 2D board with an empty sheet and leaves the design alone until a box is drawn', () => {
    const keep = window.appTab, was = lsdLS.getItem(KEY('ported')), s0 = JSON.stringify(GT.ported.s), bad = [];
    try { const n = document.getElementById('hm-new'), l = document.querySelector('#hm-menu [data-ovl=library]'); if (!n || !l) return res(false, 'no New or Library item');
      if (!(n.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING)) bad.push('New is not above Library');
      window.setAppTab('ported'); n.click(); if (!E.on || E.id !== 'ported') bad.push('the 2D board did not open'); else { if (E.D.items.length) bad.push('the sheet is not empty'); if (E.hist.length) bad.push('undo history is not clear'); }
      if (JSON.stringify(GT.ported.s) !== s0) bad.push('the design changed before anything was drawn'); if (!$('hm-menu').hidden) bad.push('the menu stayed open');
    } finally { d2Set(false); if (was === null) lsdLS.removeItem(KEY('ported')); else lsdLS.setItem(KEY('ported'), was); window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'New above Library, empty sheet'); });
  tAdd('Function', 'v416.link', '3D edit and 2D edit are one thing: the handles sit on the drawn box, pulling them scales the drawing and the shape stays, a driver moved in 3D moves in the drawing', () => {
    const keep = window.appTab, was = lsdLS.getItem(KEY('ported')), s0 = JSON.stringify(GT.ported.s), bad = [], t = GT.ported;
    try {
      window.setAppTab('ported'); d2Set(true, 'ported'); const P = (a, b) => ({ type: 'panel', pts: [a, b], t: 18 });
      E.D.items = [P([9, 9], [9, 421]), P([9, 421], [210, 421]), P([210, 421], [210, 300]), P([210, 300], [321, 300]), P([321, 300], [321, 9]), P([321, 9], [9, 9]), { type: 'woofer', pts: [[0, 150]], size: 170, ang: 180 }]; E.D.W = 280; E.dirty = true; liveNow(); d2Set(false);
      gRefresh(t); clearTimeout(t.timer); gDraw(t); const A = lsdD2.custom(t); if (!A) return res(false, 'no drawing is shown');
      const S = hdlSpec('ported'); if (!S || !S.drawn) bad.push('the handles are not on the drawn box'); else {
        if (Math.abs(S.D - A.Dd) > 1 || Math.abs(S.H - A.Hd) > 1 || Math.abs(S.W - A.W) > 1) bad.push(`handles ${S.W.toFixed(0)}x${S.H.toFixed(0)}x${S.D.toFixed(0)} against the drawing ${A.W}x${A.Hd.toFixed(0)}x${A.Dd.toFixed(0)}`);
        const a0 = Math.abs(polyArea(A.pf.outer)); S.set(S.W + 40, S.H + 30, S.D + 20); gRefresh(t); clearTimeout(t.timer); gDraw(t);
        const B = lsdD2.custom(t); if (!B) bad.push('the drawing was lost when a handle was pulled'); else {
          if (Math.abs(B.Dd - (A.Dd + 20)) > 3 || Math.abs(B.Hd - (A.Hd + 30)) > 3 || Math.abs(B.W - (A.W + 40)) > 1) bad.push(`pulled to ${B.W}x${B.Hd.toFixed(0)}x${B.Dd.toFixed(0)}`);
          if (!(Math.abs(polyArea(B.pf.outer)) < B.Dd * B.Hd * 0.95)) bad.push('the stepped shape was squared off'); if (!(Math.abs(polyArea(B.pf.outer)) > a0)) bad.push('the drawn area did not grow');
          if (Math.abs(t.s.Vb - Math.round(volume(B.D).litres * 10) / 10) > 0.06) bad.push('the design volume does not follow the drawing'); }
        t.s.posMode = 'custom'; t.s.wPY = 200; posDragDone('ported'); const D2 = JSON.parse(lsdLS.getItem(KEY('ported'))), w = D2.items.find(o => o.type === 'woofer'), B2 = lsdD2.custom(t) || A; if (!w || Math.abs(w.pts[0][1] - (200 + B2.oy)) > 1) bad.push('a driver moved in 3D did not move in the drawing'); }
    } finally { d2Set(false); if (was === null) lsdLS.removeItem(KEY('ported')); else lsdLS.setItem(KEY('ported'), was); Object.keys(t.s).forEach(k => delete t.s[k]); Object.assign(t.s, JSON.parse(s0)); gRefresh(t); clearTimeout(t.timer); window.setAppTab(keep); }
    return res(!bad.length, bad.join(', ') || 'handles on the drawn box, scale, shape kept, driver synced'); });
  const portTest = (fn) => { const keep = window.appTab, was = lsdLS.getItem(KEY('ported')), s0 = JSON.stringify(GT.ported.s), bad = [], t = GT.ported, P = (a, b) => ({ type: 'panel', pts: [a, b], t: 18 });
    const draw = () => { gRefresh(t); clearTimeout(t.timer); gDraw(t); const cg = t.group.children.find(c => c.userData && c.userData.d2custom), of = k => cg ? cg.children.filter(c => c.userData.d2port === k) : []; t.group.updateMatrixWorld(true); return { cg, of, box: m => new THREE.Box3().setFromObject(m) }; };
    const L = () => [P([9, 9], [9, 421]), P([9, 421], [210, 421]), P([210, 421], [210, 300]), P([210, 300], [321, 300]), P([321, 300], [321, 9]), P([321, 9], [9, 9])];
    try { window.setAppTab('ported'); d2Set(true, 'ported'); E.D.W = 280; fn({ t, bad, draw, L }); }
    finally { d2Set(false); if (was === null) lsdLS.removeItem(KEY('ported')); else lsdLS.setItem(KEY('ported'), was); Object.keys(t.s).forEach(k => delete t.s[k]); Object.assign(t.s, JSON.parse(s0)); gRefresh(t); clearTimeout(t.timer); window.setAppTab(keep); }
    return bad; };
  tAdd('Structure', 'v422.ldb', 'Roadmap: the dropped loudspeakerdatabase.com browsing idea is not listed or queued', () => { const bad = []; if (ROADMAP.some(r => r.id === 'ldb-feed')) bad.push('still on the roadmap'); if (rmDoc().items.some(r => r.id === 'ldb-feed')) bad.push('still queued'); return res(!bad.length, bad.join(', ') || 'gone'); });
  tAdd('Function', 'v489.longport', 'A port longer than the box is deep is drawn at its real length in 2D edit, and editing the drawing keeps the tuning and the volume', () => {
    const bad = portTest(({ t, bad }) => { Object.assign(t.s, { pType: 'round', shape: 'rect', ptFace: 'front', Vb: 6.4, Fb: 38, Dp: 4, Np: 1 });
      ['front', 'back'].forEach(F => { t.s.ptFace = F; t.s.Fb = 38; t.s.Vb = 6.4; gRefresh(t); clearTimeout(t.timer); gCommit(t); const Lp = t.d.Lp * 10; if (!(Lp > t.d.box.d)) { bad.push('the test port is not longer than the box'); return; }
        E.D = fromDesign('ported'); const p = E.D.items.find(o => o.type === 'port'), L = p ? Math.hypot(p.pts[1][0] - p.pts[0][0], p.pts[1][1] - p.pts[0][1]) : 0; if (Math.abs(L - Lp) > 1) bad.push(`${F}: drawn ${L.toFixed(0)} mm for ${Lp.toFixed(0)} mm`);
        E.dirty = true; liveNow(); gRefresh(t); if (Math.abs(t.s.Fb - 38) > 0.6) bad.push(`${F}: tuning moved to ${t.s.Fb} Hz`); if (Math.abs(t.s.Vb - 6.4) > 0.25) bad.push(`${F}: volume moved to ${t.s.Vb} L`); }); });
    return res(!bad.length, bad.join(', ') || 'front and back'); });
  tAdd('Function', 'v489.nofit', 'A port that is longer than the space in the box is a red problem and the Solve pill says it cannot fit', () => {
    const bad = portTest(({ t, bad }) => { d2Set(false); Object.assign(t.s, { pType: 'round', shape: 'rect', ptFace: 'front', Vb: 6.4, Fb: 38, Dp: 4, Np: 1 }); gRefresh(t); clearTimeout(t.timer); gCommit(t);
      if (!t.notes(t.d, t.s).some(n => n[0] === 'bad' && /does not fit/.test(n[1]))) bad.push('no red check');
      Object.assign(t.s, { Vb: 18, Dp: 5, Fb: 45 }); gRefresh(t); clearTimeout(t.timer); if (t.notes(t.d, t.s).some(n => n[0] === 'bad' && /does not fit/.test(n[1]))) bad.push('a port that fits is refused'); });
    return res(!bad.length, bad.join(', ') || 'refused, and a fitting port is not'); });
  tAdd('Function', 'v490.onecopy', 'A drawing with your own brace in it follows the design for everything else: wall thickness, port and driver size come from the design', () => {
    const bad = portTest(({ t, bad }) => { d2Set(false); Object.assign(t.s, { pType: 'round', shape: 'rect', ptFace: 'front', Vb: 18, Fb: 40, Dp: 5, Np: 1, t: 18, posMode: 'auto' }); gRefresh(t); clearTimeout(t.timer); gCommit(t); lsdLS.removeItem(KEY('ported'));
      d2Set(true, 'ported'); const P = E.D.items.filter(o => o.type === 'panel').flatMap(o => o.pts), x = Math.min(...P.map(q => q[0])), y = (Math.min(...P.map(q => q[1])) + Math.max(...P.map(q => q[1]))) / 2;
      E.D.items.push({ type: 'panel', pts: [[x, y], [x + 40, y]], t: 12 }); E.dirty = true; liveNow(); d2Set(false);
      t.s.t = 25; gRefresh(t); clearTimeout(t.timer); gCommit(t); const A = activeDrawing(t); if (!A) { bad.push('the drawing was dropped'); return; }
      const want = fromDesign('ported'), walls = A.D.items.filter(o => o.type === 'panel'), brace = walls.filter(o => o.t === 12);
      if (brace.length !== 1) bad.push('your brace was not kept'); if (walls.filter(o => o.t === 25).length !== 4) bad.push('the walls did not take the new thickness');
      const port = D => D.items.filter(o => o.type === 'port').map(o => [o.d, Math.round(Math.hypot(o.pts[1][0] - o.pts[0][0], o.pts[1][1] - o.pts[0][1]))].join()).join(); if (port(A.D) !== port(want)) bad.push(`port ${port(A.D)} for ${port(want)}`); });
    return res(!bad.length, bad.join(', ') || 'brace kept, the rest from the design'); });
  tAdd('Function', 'v492.cut', 'After a 2D edit the cut list, sheets and DXF are made from the drawing the 3D model shows', () => {
    const bad = portTest(({ t, bad, L }) => { t.s.pType = 'round'; E.D.items = L().concat([{ type: 'woofer', pts: [[0, 150]], size: 170, ang: 180 }, { type: 'panel', pts: [[9, 200], [80, 200]], t: 18 }]); E.dirty = true; liveNow(); d2Set(false); gRefresh(t); clearTimeout(t.timer); gDraw(t);
      const A = activeDrawing(t); if (!A) { bad.push('no drawing'); return; } const rows = t.cut(t.d, t.s), side = rows.find(r => r.part === 'Side panel'), walls = rows.filter(r => r.drawn && r.part !== 'Side panel');
      if (!side || Math.abs(side.a - A.Dd) > 0.6 || Math.abs(side.b - A.Hd) > 0.6) bad.push('the sides are not the drawn outline'); if (walls.length !== 7) bad.push(walls.length + ' drawn panels, want 7');
      const front = walls.find(r => r.part === 'Front baffle'); if (!front || !front.holes || !front.holes.length) bad.push('the front has no driver hole');
      const n = lsdPanelRows().filter(r => /drawing/.test(r.note || '')).length; if (n < 8) bad.push('the sheets have ' + n + ' drawn rows'); });
    return res(!bad.length, bad.join(', ') || 'panels, outline and holes from the drawing'); });
  tAdd('Function', 'v493.fit', 'Boards cut from a reshaped box go together: panel lengths, side outline and every cut-out match the drawing', () => {
    const bad = portTest(({ t, bad }) => { d2Set(false); Object.assign(t.s, { pType: 'round', shape: 'rect', ptFace: 'front', posMode: 'auto', t: 18, Dp: 5, Np: 1, Vb: 18, Fb: 40, term: 'posts' }); gRefresh(t); clearTimeout(t.timer); gCommit(t); lsdLS.removeItem(KEY('ported'));
      const s0 = JSON.stringify(t.s), t0 = 18;
      [['back out 80', (p, x1) => { if (Math.abs(p[0] - x1) < 1) p[0] += 80; }, 0], ['leaning front', (p, x1, x0, y1) => { if (Math.abs(p[0] - x0) < 1 && Math.abs(p[1] - y1) < 1) p[0] += 30; }, 30]].forEach(([nm, mv, lean]) => {
        Object.assign(t.s, JSON.parse(s0)); gRefresh(t); clearTimeout(t.timer); lsdLS.removeItem(KEY('ported')); d2Set(true, 'ported');
        const P = E.D.items.filter(o => o.type === 'panel').flatMap(o => o.pts), x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1])), H = y1 - y0 + t0;
        E.D.items.filter(o => o.type === 'panel').forEach(o => o.pts.forEach(p => mv(p, x1, x0, y1))); E.dirty = true; liveNow(); d2Set(false); gRefresh(t); clearTimeout(t.timer); gDraw(t);
        const A = activeDrawing(t); if (!A) { bad.push(nm + ': no drawing'); return; } const rows = t.cut(t.d, t.s), r = n => rows.find(q => q.part === n), front = r('Front baffle'), back = r('Back'), top = r('Top'), side = r('Side panel');
        const D = x1 - x0 + t0 + (nm === 'back out 80' ? 80 : 0), fl = Math.hypot(H - t0, lean), want = lean ? null : { 'Front baffle': H, Back: H, Top: D };
        if (!front || !back || !top || !side) { bad.push(nm + ': a panel is not named'); return; }
        if (!lean) { const B = buildProfile(A.D, { noDrv: true }), fp = []; B.g.traverse(m => { if (m.userData && m.userData.item) fp.push(...m.userData.fp); }); const xs = fp.map(p => p[0]), ys = fp.map(p => p[1]); [Math.min(...xs), Math.max(...xs)].forEach(x => [Math.min(...ys), Math.max(...ys)].forEach(y => { if (!fp.some(p => Math.hypot(p[0] - x, p[1] - y) < 0.6)) bad.push(nm + ': a corner is mitred the wrong way'); })); }
        if (want) Object.entries(want).forEach(([n, v]) => { if (Math.abs(r(n).b - v) > 0.8) bad.push(`${nm}: ${n} ${r(n).b} for ${v.toFixed(1)}`); }); else if (Math.abs(front.b - H * fl / (H - t0)) > 4) bad.push(`${nm}: front ${front.b} long`);
        if (Math.abs(side.b - H) > 0.8 || Math.abs(side.a - D) > 0.8) bad.push(`${nm}: side ${side.a} × ${side.b} for ${D.toFixed(1)} × ${H.toFixed(1)}`);
        const L = mntBoxLayout('ported', t.d, t.s), cnt = a => (a || []).length; if (cnt(front.holes) !== cnt(L.front) || cnt(back.holes) !== cnt(L.back)) bad.push(`${nm}: holes ${cnt(front.holes)}+${cnt(back.holes)} for ${cnt(L.front)}+${cnt(L.back)}`);
        const w = E.D.items.length && A.D.items.find(o => o.type === 'woofer'), h = (front.holes || []).find(q => /woofer/i.test(q.label)); if (w && h) { const want = (w.pts[0][1] - A.oy) * (lean ? fl / (H - t0) : 1); if (Math.abs(h.y - want) > (lean ? 3 : 1)) bad.push(`${nm}: woofer hole ${h.y.toFixed(0)} mm up, drawn ${want.toFixed(0)}`); } else bad.push(nm + ': no woofer hole');
      });
      Object.assign(t.s, JSON.parse(s0), { ptFace: 'left' }); gRefresh(t); clearTimeout(t.timer); lsdLS.removeItem(KEY('ported')); d2Set(true, 'ported'); const P = E.D.items.filter(o => o.type === 'panel').flatMap(o => o.pts), x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0]));
      E.D.items.filter(o => o.type === 'panel').forEach(o => o.pts.forEach(p => { if (Math.abs(p[0] - x1) < 1) p[0] += 80; })); E.dirty = true; liveNow(); d2Set(false); gRefresh(t); clearTimeout(t.timer); gDraw(t);
      const A = activeDrawing(t), left = t.cut(t.d, t.s).find(q => q.part === 'Left side'), port = A && A.D.items.find(o => o.type === 'port' && o.out), hole = left && (left.holes || []).find(q => /port/i.test(q.label));
      if (!port || !hole) bad.push('side port: no hole on the left side'); else { const X = port.pts[0][0] - x0 + 9, Y = port.pts[0][1] - A.oy; if (Math.abs(hole.x - (left.a - X)) > 1 || Math.abs(hole.y - Y) > 1) bad.push(`side port at ${hole.x.toFixed(0)}, ${hole.y.toFixed(0)}; drawn ${(left.a - X).toFixed(0)}, ${Y.toFixed(0)}`); } });
    return res(!bad.length, bad.join(', ') || 'lengths, sides and holes match'); });
  tAdd('Function', 'v494.sides', 'A reshaped box: four panels give a four-cornered side, a side port is cut as big as on the plain box, and a back port stays on the back', () => {
    const bad = portTest(({ t, bad }) => { d2Set(false); Object.assign(t.s, { pType: 'round', shape: 'rect', ptFace: 'left', posMode: 'auto', t: 18, Dp: 5, Np: 1, Vb: 56, Fb: 35 }); gRefresh(t); clearTimeout(t.timer); gCommit(t); const s0 = JSON.stringify(t.s);
      const run = (F, T, mv, pType) => { Object.assign(t.s, JSON.parse(s0), { ptFace: F, t: T, pType: pType || 'round' }); gRefresh(t); clearTimeout(t.timer); lsdLS.removeItem(KEY('ported')); d2Set(true, 'ported');
        const P = E.D.items.filter(o => o.type === 'panel').flatMap(o => o.pts), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1]));
        E.D.items.filter(o => o.type === 'panel').forEach(o => o.pts.forEach(p => mv(p, x1, y0, y1))); E.dirty = true; liveNow(); d2Set(false); gRefresh(t); clearTimeout(t.timer); gDraw(t); return t.cut(t.d, t.s); };
      [18, 25].forEach(T => [(p, x1, y0, y1) => { if (Math.abs(p[0] - x1) < 1 && Math.abs(p[1] - y1) < 1) p[0] -= 60; }, (p, x1, y0) => { if (Math.abs(p[0] - x1) < 1 && Math.abs(p[1] - y0) < 1) p[0] += 30; }].forEach((mv, i) => {
        const rows = run('back', T, mv), side = rows.find(r => r.part === 'Side panel'); if (!side || side.poly.length !== 4) bad.push(`${T} mm, box ${i}: the side has ${side ? side.poly.length : 'no'} corners`); if (t.s.ptFace !== 'back') bad.push(`${T} mm, box ${i}: the back port moved to the ${t.s.ptFace}`); }));
      const rows = run('left', 18, (p, x1) => { if (Math.abs(p[0] - x1) < 1) p[0] += 80; }), left = rows.find(r => r.part === 'Left side'), h = left && (left.holes || []).find(q => /port/i.test(q.label)), want = mntBoxLayout('ported', t.d, t.s).left.find(q => q.kind === 'port');
      if (!h || !want || Math.abs(h.r - want.cut / 2) > 0.1) bad.push(`side port hole Ø${h ? h.r * 2 : '?'} for Ø${want ? want.cut : '?'}`);
      run('back', 18, (p, x1) => { if (Math.abs(p[0] - x1) < 1) p[0] += 60; }); if (t.s.ptFace !== 'back') bad.push('wall out 60: the back port moved to the ' + t.s.ptFace); if (!t.notes(t.d, t.s).some(n => /stops \d+ mm short of the back panel/.test(n[1]))) bad.push('nothing says the port stops short'); if (!activeDrawing(t)) bad.push('the 3D model dropped the drawing');
      run('back', 18, (p, x1, y0, y1) => { if (Math.abs(p[0] - x1) < 1 && Math.abs(p[1] - y1) < 1) p[0] -= 60; }, 'pr'); if (!t.notes(t.d, t.s).some(n => /do not follow your reshaped/.test(n[1])) || !t.cut(t.d, t.s).some(r => /not your 2D drawing/.test(r.part))) bad.push('passive radiator box: the drawing is dropped without saying'); });
    return res(!bad.length, bad.join(', ') || 'corners, port hole, port face'); });
  tAdd('Function', 'v495.said', 'A reshaped box: what the cut list cannot draw is written on both DXF files and the printed sheets, and a shallow bend is mitred', () => {
    const bad = portTest(({ t, bad }) => { d2Set(false); Object.assign(t.s, { pType: 'round', shape: 'rect', ptFace: 'back', posMode: 'auto', t: 25, Dp: 5, Np: 1, Vb: 56, Fb: 35 }); gRefresh(t); clearTimeout(t.timer); gCommit(t); const s0 = JSON.stringify(t.s);
      const run = (mv, pType) => { Object.assign(t.s, JSON.parse(s0), { pType: pType || 'round' }); gRefresh(t); clearTimeout(t.timer); lsdLS.removeItem(KEY('ported')); d2Set(true, 'ported');
        const P = E.D.items.filter(o => o.type === 'panel'), X = P.flatMap(o => o.pts.map(p => p[0])), Y = P.flatMap(o => o.pts.map(p => p[1])); mv(P, Math.max(...X), Math.min(...Y), Math.max(...Y)); E.dirty = true; liveNow(); d2Set(false); gRefresh(t); clearTimeout(t.timer); gDraw(t); };
      const words = (what, re) => { setAppTab('ported'); const L = nestList(nestRun()), cnc = nestDxf(L), pan = lsdPanelDxf().dxf, page = nestBuildSheets(); [['panels DXF', pan], ['sheets DXF', cnc], ['printed sheets', page]].forEach(([n, txt]) => { if (!re.test(txt.replace(/\r?\n {0,2}/g, ' '))) bad.push(`${what}: nothing on the ${n}`); }); };
      const lean = (P, x1, y0, y1) => P.forEach(o => o.pts.forEach(p => { if (Math.abs(p[0] - x1) < 1 && Math.abs(p[1] - y1) < 1) p[0] -= 60; }));
      run((P, x1, y0, y1) => P.forEach(o => o.pts.forEach(p => { if (Math.abs(p[1] - y1) < 1) p[1] -= (y1 - y0) * (Math.abs(p[0] - x1) < 1 ? 0.7 : 0.6); }))); words('top lowered below the woofer', /NOT LISTED/);
      run(lean, 'pr'); words('passive radiators', /this is not your 2D drawing/);
      run((P, x1, y0, y1) => P.forEach(o => o.pts.forEach(p => { if (Math.abs(p[0] - x1) < 1) p[0] += Math.abs(p[1] - y1) < 1 ? 80 : 50; }))); words('port short of the wall', /mm short of/);
      // two back panels meeting at a shallow bend: each as long as its outer face (worked out here), and the side gets one corner there, not a notch
      [27, 2].forEach(out => { let want = 0; run((P, x1, y0, y1) => { const back = P.find(o => o.pts.every(p => Math.abs(p[0] - x1) < 1)), ym = (y0 + y1) / 2, a = [x1, y0], m = [x1 + out, ym], c = [x1, y1], h = back.t / 2;
          E.D.items.splice(E.D.items.indexOf(back), 1, { type: 'panel', t: back.t, pts: [a.slice(), m.slice()] }, { type: 'panel', t: back.t, pts: [m.slice(), c.slice()] });
          const l = Math.hypot(out, ym - y0), bend = Math.atan2(out, ym - y0); want = l + h * Math.tan(bend) + h * (1 - Math.sin(bend)) / Math.cos(bend); });
        const all = t.cut(t.d, t.s), rows = all.filter(r => r.drawn && /^Back/.test(r.part)), side = all.find(r => r.drawn && /Side panel/.test(r.part));
        if (rows.length !== 2 || !rows.every(r => Math.abs(r.b - want) < 0.4)) bad.push(`bend ${out} mm: back panels ${rows.map(r => r.b).join(' and ')} long for ${want.toFixed(1)}`); if (!side || side.poly.length !== 5) bad.push(`bend ${out} mm: the side has ${side ? side.poly.length : 'no'} corners`); }); });
    return res(!bad.length, bad.join(', ') || 'warnings written, bend mitred'); });
  tAdd('Maths', 'walls2.plates', 'Wall vibration, board by board: a hinged board rings at the exact tones, a clamped square at Leissa\'s, a strip held at one end at the beam\'s', () => {
    const E = 3.5e9, rho = 750, t = 0.018, nu = 0.3, D = E*t**3/12/(1 - nu*nu), m = rho*t, run = o => panelJob({ fmax: 600, boards: [Object.assign({ t, E, rho, nu }, o)] }).boards[0].modes, all = v => ({ l:v, r:v, b:v, t:v }), bad = [];
    const a = run({ W:0.4, H:0.6, edges:all('held') })[0].f, ex = Math.PI/2*Math.sqrt(D/m)*(1/0.16 + 1/0.36); if(Math.abs(a/ex - 1) > 0.005) bad.push('hinged ' + a.toFixed(1) + ' not ' + ex.toFixed(1));
    const c = run({ W:0.4, H:0.4, edges:all('clamped') })[0].f*2*Math.PI*0.16*Math.sqrt(m/D); if(Math.abs(c/35.985 - 1) > 0.005) bad.push('clamped ' + c.toFixed(2));
    const s = run({ W:0.02, H:0.5, nu:0, edges:{ b:'clamped' } })[0].f, sx = 1.8751**2/(2*Math.PI*0.25)*Math.sqrt(E*t*t/12/rho); if(Math.abs(s/sx - 1) > 0.005) bad.push('strip ' + s.toFixed(2) + ' not ' + sx.toFixed(2));
    return res(!bad.length, bad.join('; ') || 'three exact answers'); });
  tAdd('Maths', 'walls2.cube', 'Wall vibration: on a cube at a low note, six boards solved one by one give the same level as the whole-box solver', () => {
    const E = 3.5e9, rho = 750, t = 0.018, a = 0.4, V = a**3, air = 1.2, c = 343, f = 30, one = panelJob({ fmax: 600, boards: [{ W:a, H:a, t, E, rho, nu:0.25, edges:{ l:'clamped', r:'clamped', b:'clamped', t:'clamped' } }] }).boards[0];
    const q = wpSwing(one, f, 0.02, [1, 0], [0, 0]); let v = 0; one.modes.forEach((md, i) => { v += q[i][0]*md.Fp; }); const x = 6*v*air*c*c/V, mine = 20*Math.log10(x/(1 + x));
    const whole = wallJob({ t, E, rho, nu:0.25, h:0.05, W:a, H:a, D:a, eta:0.02, fs:[f, 1200], c, air, V, S:1, Mms:0, src:[{ x:a/2, y:a/2 }], Qair:1e9, discs:[] }).rows[0].all;
    return res(Math.abs(mine - whole) < 0.6, 'boards ' + mine.toFixed(2) + ' dB, whole box ' + whole.toFixed(2) + ' dB'); });
  tAdd('Function', 'walls2.every', 'Wall vibration reaches every type with flat boards: open baffle and horns give ringing tones and no loudness, a sloped box a level up to 70 Hz at most; the film panels give their frame\'s tones only', () => {
    const back = flowTestKeep(), all = tKeepAll(), keep = window.appTab, bad = [], W = lsdShake;
    try{ ['ob', 'th', 'fh', 'esl', 'planar', 'sealed'].forEach(id => { setAppTab(id); Object.assign(GT[id].s, GT[id].defaults, id==='sealed' ? { shape:'slope' } : {}); gRefresh(GT[id]); clearTimeout(GT[id].timer); const A = W.job(); if(A.err){ bad.push(id + ': ' + A.err); return; } A.J.fmax = 300; const R = panelJob(A.J), L = W.levels(A, R);
        if(id==='esl' || id==='planar'){ if(L) bad.push(id + ' shows a level'); if(!R.boards[0].modes.length) bad.push(id + ' no tones'); } else if(!L || (id!=='sealed' && !L.marks.length) || L.all.some(q => !isFinite(q[1]) || q[0] > 70 || q[0] > L.cut) || (id==='sealed' ? L.none : L.all.length > 0)) bad.push(id + ' level or range wrong');
        if(!GT[id].pane.querySelector('[data-gact="walls"]')) bad.push(id + ' has no Wall vibration section'); }); }
    catch(e){ bad.push(e.message); } finally{ back(); all(); setAppTab(keep); }
    return res(!bad.length, bad.join('; ') || 'six types'); });
  tAdd('Function', 'v422.slot', 'A slot port drawn in 2D edit sets the design (slot, height, width, tuning) and shows in the 3D model with its shelf; a narrower slot gets a side wall, and it detaches when the slot is changed in the settings', () => {
    const bad = portTest(({ t, bad, draw, L }) => { t.s.pType = 'round'; E.D.items = L().concat([{ type: 'port', sl: 1, pts: [[0, 33], [200, 33]], d: 30, w: 0, n: 1 }]); E.dirty = true; liveNow(); let m = draw();
      if (t.s.pType !== 'slot' || t.s.sH !== 30 || t.s.sW !== 0) bad.push(`design holds ${t.s.pType} ${t.s.sH} x ${t.s.sW}`); if (Math.abs(t.d.Lp * 10 - 200) > 4) bad.push(`the design slot is ${(t.d.Lp * 10).toFixed(0)} mm long, drawn 200`);
      if (!m.cg) { bad.push('the drawn box is not shown'); return; } if (m.of('shelf').length !== 1) bad.push(m.of('shelf').length + ' shelves, want 1 (the floor is the other wall)'); if (m.of('mouth').length !== 1) bad.push('no slot mouth'); if (m.of('cheek').length) bad.push('a full width slot has a side wall');
      else if (m.of('shelf')[0]) { const b = m.box(m.of('shelf')[0]); if (Math.abs(b.min.y - 48) > 1.5 || Math.abs(b.max.y - 66) > 1.5 || Math.abs(b.max.x - b.min.x - 244) > 1) bad.push(`shelf from ${b.min.y.toFixed(0)} to ${b.max.y.toFixed(0)} mm, ${(b.max.x - b.min.x).toFixed(0)} wide`); }
      if (!cutRows(E.D).some(r => r.part === 'Slot port shelf')) bad.push('no shelf on the cut list');
      E.sel = E.D.items.length - 1; setProp('w', 150); liveNow(); m = draw(); if (t.s.sW !== 150 || m.of('cheek').length !== 1) bad.push('a 150 mm slot has no side wall');
      t.s.sH = 45; m = draw(); if (m.cg) bad.push('the drawn slot is still shown after the slot height was changed in the settings');
      E.D = fromDesign('ported'); if (!E.D.items.some(o => o.type === 'port' && o.sl && o.d === 45)) bad.push('From design leaves the slot out');
      E.D.items = L(); E.D.W = 280; E.dirty = true; liveNow(); m = draw(); if (!m.cg || m.of('shelf').length !== 1) bad.push('a slot design whose drawing has no port does not show its slot'); });
    return res(!bad.length, bad.join(', ') || 'slot, shelf, side wall, detach'); });
  tAdd('Function', 'v422.side', 'A drawn round port can leave through the left or right side panel: the 3D model shows its mouth on that side and the tube going in, and the tuning does not change', () => {
    const bad = portTest(({ t, bad, draw, L }) => { t.s.pType = 'round'; E.D.items = L().concat([{ type: 'port', pts: [[160, 100], [260, 100]], d: 50, n: 1 }]); E.dirty = true; liveNow(); const fb = t.s.Fb; E.sel = E.D.items.length - 1; paint(); if (E.el.querySelectorAll('.d2-props label').length !== 1) bad.push('the bar holds more than the wall thickness');   // v0.537 Exit is in the Port menu

      [[-1, 'left'], [1, 'right']].forEach(([k, nm]) => { setProp('out', k); liveNow(); const m = draw(), tb = m.of('side')[0], mo = m.of('mouth')[0]; if (!tb || !mo) { bad.push('no ' + nm + ' side port in the model'); return; } const a = m.box(tb), b = m.box(mo), out = k > 0 ? a.max.x : -a.min.x;
        if (Math.abs(out - 140) > 0.5 || Math.abs(a.max.x - a.min.x - 100) > 0.5) bad.push(`${nm}: the tube runs ${a.min.x.toFixed(0)} to ${a.max.x.toFixed(0)} mm`); if (Math.abs(b.min.x - k * 140.6) > 0.2) bad.push(nm + ': the mouth is not on the side panel'); if (Math.abs((a.min.y + a.max.y) / 2 - 100) > 1) bad.push(nm + ': wrong height'); if (edmFront(t).some(o => o.kind === 'port')) bad.push(nm + ': a port tag is still on the front'); });
      if (t.s.Fb !== fb) bad.push(`tuning moved from ${fb} to ${t.s.Fb} Hz`); setProp('out', 0); liveNow(); if (draw().of('side').length) bad.push('the side port stays after As drawn'); });
    return res(!bad.length, bad.join(', ') || 'left, right, as drawn'); });
  tAdd('Function', 'v416.dims', 'Dims switch sits in the tool strip of the drawing board and drives the Show dimensions setting; the AUTO word is gone from the solve, optimise and 2D solver switches', () => {
    const keep = window.appTab, a0 = APP.showDims, bad = []; try {
      window.setAppTab('ported'); d2Set(true, 'ported'); const d = E.el.querySelector('[data-a=dims]'), u = E.el.querySelector('[data-a=undo]'); if (!d || !u) bad.push('no Dims or Undo'); else { if (!d.closest('.ts') || !u.closest('.ts')) bad.push('Dims or Undo is not in the tool strip');
        const was = APP.showDims !== false; action('dims'); if ((APP.showDims !== false) === was) bad.push('Dims did not change the setting'); action('dims'); if ((APP.showDims !== false) !== was) bad.push('Dims did not switch back'); }
      document.querySelectorAll('#run-bar .rb-auto').forEach(l => { if (l.textContent.trim()) bad.push('AUTO text on a solve switch'); }); const p = document.querySelector('.p2d-autol'); if (p && p.textContent.trim()) bad.push('AUTO text on the 2D solver switch');
    } finally { d2Set(false); APP.showDims = a0; window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'Dims left of Undo, no AUTO text'); });
  const G = `<h4>2D edit</h4><p><b>2D edit</b> (next to <b>3D edit</b>) turns the model side on and opens a drawing board: front on the left, floor at the bottom, sizes in mm. Opening it shows the Enclosure step. Pick a tool on the right. The tools stand in a strip on the right, in the order Edit, Draw, Snap, Drivers, Parts and View, with Done, Undo and Redo on top: panels, box, curves, drivers, ports, open ends, braces, damping, dimensions, and trim, extend, split and delete. Parts on one wall never lie over each other: pull one against another and it stops there with a red cross; pull it past the middle of the other and the two change places. A dashed line shows the middle of the wall and catches the part. While a part is picked, only its own sizes show. Grid moves things by 1 mm unless you type another size. The graph stays in view while you draw (v0.528): fold it away with its arrow for more room. A drawing belongs to one design (v0.470): when the design has moved on, the board draws the design as it is now, and <b>Old drawing</b> brings the earlier one back. Each driver shows its name; double-click a driver (or its name) to choose another from the Library. A tweeter or midrange you add joins the driver list under Type, a second woofer raises the number of drivers, and a passive radiator switches Ported to passive radiator. Deleting a driver here does not remove it from the list. Select a part to type its exact length, angle, thickness or size. Joined panel ends move together. <b>3D preview</b> shows the drawing at the box width, <b>Cut list</b> lists its panels, and the design follows the drawing live, with nothing to press: the inside volume and the port (round or slot) go into Sealed or Ported, the drawn front sets the baffle width and height, drivers you move on the front keep their heights, and Open baffle takes the baffle size. <b>Undo</b> and <b>Redo</b> step the drawing and the design together. The normal 3D model shows the drawn profile while the design still holds what the drawing wrote; if you change the volume or the proportions in the settings, the model goes back to its own box and the tile reads Inside instead of Live.</p><p>Inside volume = enclosed side area (panel thickness taken off) × (box width − 2 × thickness) − port tubes (a slot takes its air space, its shelf and any side wall). Select a port to switch it between <b>Round</b> and <b>Slot</b>. A slot has a height and a width (0 is the full inside width); draw it against a panel and that panel is one of its walls, and the model adds the shelf. Its tuning uses a round port of the same area, Dq = 2 × √(width × height / π), as in the Ported maths. <b>Exit</b> sends a round port out through the left or right side panel (seen from the front) at the point you drew, with the typed length going into the box; the tuning is the same wherever it leaves. The Ported cut list and DXF still put a round port on the front, so take the hole for a port drawn elsewhere from the drawing. In 3D edit the yellow handles and the size tags sit on the drawn box, and pulling them scales the drawing (and so the design); a driver you move in 3D moves in the drawing too. The depth used by the response maths is the volume divided by the drawn front area. Passive radiators and a transmission line's path are not simulated from the drawing; stuffing and the number labels still use the plain box.</p>`;
  TABS.forEach(id => { if (GT[id]) GT[id].guide += G; });
  try { TL_GUIDE += G; } catch (e) {}
})();
