/* v0.532 lsdSwap: where the graph is, and the panel that slides out of the main menu. The graph stands in a column on the right unless the user put it at the bottom; an upright phone always has it underneath.
   "Keep graph on the right" (on): a graph on the right never moves by itself, the model gives up the room. Off: while a panel is open the graph goes to the bottom if the model would be narrower than the panel, and comes back when it closes */
(function () {
  const KEY = 'lsd-swap', WK = 'lsd-swap-w', PK = 'lsd-graph-keep', B = document.body, EL = document.documentElement;
  let want = true, keep = true, wide = 0, force = false, sig = '';
  const read = () => { try { want = lsdLS.getItem(KEY) !== '0'; keep = lsdLS.getItem(PK) !== '0'; wide = +lsdLS.getItem(WK) || 0; } catch (e) {} }; read();
  const save = (k, v) => { try { v === null ? lsdLS.removeItem(k) : lsdLS.setItem(k, v); } catch (e) {} };
  // v0.534 on a phone held sideways the graph is always beside the model
  const SIDE = window.matchMedia('(max-height:500px) and (max-width:960px)'); SIDE.addEventListener('change', () => { if (apply()) settle(); });
  // how the width is shared out: menu, panel, model, graph
  function plan(W = window.innerWidth) {
    const ui = parseFloat(getComputedStyle(EL).getPropertyValue('--ui')) || 1, up = WS.up.matches, open = !up && !B.classList.contains('pane-off'), rail = 56 * ui, pw = Math.round(Math.max(264, Math.min(W > 900 ? 320 : 312, W * 0.42)) * ui), room = W - rail - (open ? pw : 0);
    const base = Math.max(300, wide || Math.max(360, Math.min(680 * ui, W * 0.36))), least = open ? 152 : 260, fold = B.classList.contains('fp-min'), gw = fold ? Math.round(30 * ui) : Math.round(Math.max(200, Math.min(base, room - least)));
    const side = SIDE.matches && !up, right = want || side, drop = !side && want && open && !keep && !force && !fold && room - Math.min(base, room) < pw;
    return { up, open, pw, gw, drop, side, right: right && !up && !drop, model: room - (right && !up && !drop ? gw : 0) };
  }
  // the classes and widths the page is laid out by; true when something changed
  function apply() {
    const p = plan(), s = JSON.stringify(p); if (!p.open) force = false;
    B.classList.toggle('swap', p.right); B.style.setProperty('--pw', p.pw + 'px'); B.style.setProperty('--gw', p.gw + 'px'); if (s === sig) return false; sig = s; buttons(); return true;
  }
  function settle() {
    window.dispatchEvent(new Event('resize')); document.querySelectorAll('.tabpane > .mainpane').forEach(narrow);
    requestAnimationFrame(() => { if (window.lsdRedrawGraphs) lsdRedrawGraphs(); if (window.lsdCurves) lsdCurves.refresh();
      const t = typeof GT !== 'undefined' && GT[window.appTab]; if (t && t.group && !t.schematic && typeof gCam !== 'undefined' && gCam) { gResize(t); const d = gCam.position.clone().sub(gCtl.target); gFrame(t, [d.x, d.y, d.z]); } });
  }
  const buttons = () => { const p = plan(); document.querySelectorAll('.fp-pos').forEach(b => { const t = p.right ? 'Move the graph to the bottom' : 'Move the graph to the right'; b.hidden = p.up || p.side; b.dataset.to = p.right ? 'bottom' : 'right'; if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); } }); };
  // v: true right, false bottom. Asked for the right while it is down because a panel is open: it goes there until the panel closes
  function set(v, store) { force = !!v; want = !!v; if (store !== false) save(KEY, want ? '1' : '0'); else if (!v) force = false; apply(); settle(); }
  function setKeep(v, store) { keep = !!v; force = false; if (store !== false) save(PK, keep ? '1' : '0'); apply(); settle(); }
  // a model with little room: its buttons stand in one column and the readouts under each other, without size labels
  function narrow(m) { const w = WS.up.matches ? 9999 : m.clientWidth; if (m.clientWidth) { m.classList.toggle('mn', w < 300); m.classList.toggle('mm', w >= 300 && w < 680); const T = typeof GT !== 'undefined' && GT[window.appTab]; if (T && m.contains(document.getElementById(T.id + '-viewport')) && EDM.narrow !== (w < 300)) { EDM.narrow = w < 300; if (T.group) T.group.traverse(o => { if (o.userData.edmDim) o.visible = !EDM.narrow; }); } } }
  if (window.ResizeObserver) { const ro = new ResizeObserver(L => L.forEach(e => narrow(e.target))); document.querySelectorAll('.tabpane > .mainpane').forEach(m => ro.observe(m)); }

  // ---- the panel
  const still = () => (typeof tRunning !== 'undefined' && tRunning) || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches;
  let out = null; const gone = () => { if (out) { out.classList.remove('pn-out'); out = null; } };
  window.lsdPane = {
    // v0.536 a drawing that needs room: the panel steps aside where the model would get less than w; its button opens it again
    clear(w) { if (!WS.up.matches && lsdPane.open && plan().model < w) lsdPane.set(false, true); }, get open() { return WS.up.matches ? B.classList.contains('side-open') : !B.classList.contains('pane-off'); },
    set(v, quick) {
      if (WS.up.matches) { B.classList.toggle('side-open', !!v); return; }
      if (v === !B.classList.contains('pane-off')) return; gone(); const side = typeof flowPane === 'function' && flowPane(window.appTab), main = side && side.parentElement.querySelector('.mainpane'), x0 = main ? main.getBoundingClientRect() : null;
      B.classList.toggle('pane-off', !v); apply(); settle(); if (quick || !side || !main || still()) return;
      const x1 = main.getBoundingClientRect(); main.style.setProperty('--pn-dx', Math.round((x0.left + x0.right - x1.left - x1.right) / 2) + 'px'); main.classList.remove('pn-mv'); void main.offsetWidth; main.classList.add('pn-mv'); side.classList.remove('pn-in');
      if (v) side.classList.add('pn-in'); else { out = side; side.classList.add('pn-out'); }
      setTimeout(() => { main.classList.remove('pn-mv'); side.classList.remove('pn-in'); if (out === side) gone(); }, 300); } };
  // the panel starts closed where it would take half the room
  if (window.innerWidth <= 900) B.classList.add('pane-off');
  // code that asks for the phone's panel, and code that takes the class away itself
  new MutationObserver(() => { if (!WS.up.matches && B.classList.contains('side-open')) { B.classList.remove('side-open'); lsdPane.set(true); } if (apply()) settle(); }).observe(B, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('resize', () => { apply(); }); WS.up.addEventListener('change', () => { apply(); });
  lsdLS.on(k => k === KEY || k === PK || k === WK, () => { setTimeout(() => { read(); if (apply()) settle(); }, 0); });
  window.lsdSwap = { set, get: () => B.classList.contains('swap'), get want() { return want; }, get keep() { return keep; }, setKeep, read() { read(); force = false; apply(); settle(); }, reset() { want = keep = true; wide = 0; force = false; apply(); settle(); }, plan, apply, narrow, buttons,
    width(w, done) { wide = w; save(WK, w ? String(w) : null); apply(); if (done !== false) settle(); else if (window.lsdRedrawGraphs) lsdRedrawGraphs(); } };
  apply(); setTimeout(settle, 0);
  if (typeof GT !== 'undefined') ['sealed', 'ported', 'ob', 'print', 'xo'].forEach(id => { if (GT[id] && typeof GT[id].guide === 'string') GT[id].guide += '<h3>Where the graph is</h3><p>The graph is in a column on the right. The button beside the grid, on the bar of the graph, moves it to the bottom and back, and the app remembers it. Drag the edge of the graph for its size; double-click for the normal size. <b>Keep graph on the right</b>, in Settings under Graph, is on: the model gets narrower while a panel is open. Off, the graph goes to the bottom while a panel is open if the model would be too narrow, then comes back.</p>'; });
  tAdd('Visual', 'v404.swap', 'The button on the graph bar moves the graph from the right to the bottom and back, keeps Solve and Optimise in reach, and the old Swap switch is gone (v0.532)', () => {
    if (WS.up.matches) return res([...document.querySelectorAll('.fp-pos')].every(b => !b.offsetWidth) && !lsdSwap.get(), 'an upright phone always has the graph underneath');
    const keepT = window.appTab, step = WS.step, w0 = want, k0 = keep, f0 = force, raw = lsdLS.getItem(KEY), bad = [];
    try { window.setAppTab('sealed'); wsGo('display'); setKeep(true, false); const tab = $('tab-sealed'), p = tab.querySelector('.g-fp'), main = tab.querySelector('.mainpane'), b = p.querySelector('.fp-pos'); if (!b) return res(false, 'no button');
      if (document.querySelector('.swap-sw') || /Swap Graph/.test(tab.querySelector('.sidepane').textContent)) bad.push('the Swap switch is still in Settings');
      set(true, false); const a = p.getBoundingClientRect(), m = main.getBoundingClientRect(); if (!(a.left >= m.right - 2 && a.height > window.innerHeight * 0.7 && a.right >= innerWidth - 1)) bad.push('graph is not a column on the right');
      lsdRun.sync(); const o = lsdRun.bar.querySelector('.rb-opt').getBoundingClientRect(); if (!(o.height > 0 && o.bottom <= a.top + 1)) bad.push('Optimise is not in the top bar');
      b.click(); const a2 = p.getBoundingClientRect(), m2 = main.getBoundingClientRect(); if (!(a2.width > m2.width - 2 && a2.bottom >= m2.bottom - 1 && a2.top > m2.top + 100)) bad.push('does not go to the bottom'); if (lsdLS.getItem(KEY) !== '0') bad.push('the choice is not kept'); b.click(); if (!lsdSwap.get()) bad.push('does not come back'); }
    finally { save(KEY, raw); set(w0, false); keep = k0; force = f0; apply(); WS.step = step; window.setAppTab(keepT); wsApply(false); }
    return res(!bad.length, bad.join(', ') || 'both ways', '.fp-pos'); });
})();
