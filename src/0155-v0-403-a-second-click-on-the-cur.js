
/* v0.403: a handle sets the graph height */
(function () {
  const KEY = 'lsd-fp-h', B = document.body, SEL = '#freqpanel, #meh-freqpanel, .g-fp';
  let user = 0; try { user = +lsdLS.getItem(KEY) || 0; } catch (e) {}
  const limit = (h, p) => { const room = (p && p.parentElement && p.parentElement.clientHeight) || window.innerHeight; return Math.round(Math.max(120, Math.min(room - 90, h))); };
  const shownPanel = () => [...document.querySelectorAll(SEL)].find(p => p.offsetParent !== null && p.clientHeight);
  function squash() {
    document.querySelectorAll(SEL).forEach(p => p.querySelectorAll(':scope > svg').forEach(s => { const vb = (s.getAttribute('viewBox') || '').split(/\s+/).map(Number); if (vb.length === 4 && s.clientWidth && s.clientHeight) s.style.setProperty('--unsq', Math.max(1, Math.min(2.1, (s.clientHeight / vb[3]) / (s.clientWidth / vb[2]))).toFixed(3)); s.style.setProperty('--sq', ((s.clientWidth / vb[2]) / (s.clientHeight / vb[3])).toFixed(3)); }));
  }
  // the drawn size of a design graph: its real size once the height is your own, so nothing is stretched
  window.lsdGSize = svg => { const w = svg.clientWidth, h = svg.clientHeight; if (!w || !h) return [640, 150]; const H = Math.max(56, Math.round(h / 1.3)); return [Math.max(150, Math.round(H * w / h)), H]; };   // v0.532 always, 1.3 px to a unit: axis numbers of 11 px
  function redraw() {
    [['freq-svg', renderFreqChart], ['meh-freq-svg', mehChart]].forEach(([id, draw]) => { const s = document.getElementById(id); if (s && s._d && s.clientHeight) try { draw(s._d); gLegApply(s.parentElement); } catch (e) { lsdLog('graph', e); } });
    if (typeof GT === 'undefined') return;
    Object.values(GT).forEach(t => { const s = t.pane && t.pane.querySelector('.g-svg'); if (!s || !s._c || !s.clientHeight) return; gChart(s, s._c); if (!s._c.noMeas) measDraw(s, t.id); try { gLegApply(s.closest('.g-fp')); } catch (e) {} });
  }
  function apply() {
    B.classList.toggle('fp-user', !!user);
    if (user) B.style.setProperty('--fp-u', limit(user, shownPanel()) + 'px'); else B.style.removeProperty('--fp-u');
    redraw(); squash();
  }
  // once the drag ends: redraw what is sized from the graph, and re-frame the model in the space left over
  function settle() {
    apply(); window.dispatchEvent(new Event('resize')); if (window.lsdCurves) lsdCurves.refresh();
    const t = typeof GT !== 'undefined' && GT[window.appTab]; if (t && t.group && !t.schematic && typeof gCam !== 'undefined' && gCam) { const d = gCam.position.clone().sub(gCtl.target); gFrame(t, [d.x, d.y, d.z]); }
  }
  function set(h, done) { user = h; try { h ? lsdLS.setItem(KEY, String(h)) : lsdLS.removeItem(KEY); } catch (e) {} done === false ? apply() : settle(); }
  document.querySelectorAll(SEL).forEach(p => {
    const g = document.createElement('div'); g.className = 'fp-grip'; g.tabIndex = 0; g.setAttribute('role', 'separator'); g.setAttribute('aria-orientation', 'horizontal'); g.setAttribute('aria-label', 'Graph height: drag, or use the up and down arrow keys'); g.title = 'Drag to set the graph height. Double-click for the normal height.';
    p.appendChild(g);
    let at = null;
    g.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); g.setPointerCapture(e.pointerId); at = { x: e.clientX, w: p.offsetWidth, side: B.classList.contains('swap') && B.classList.contains('ws-desk'), y: e.clientY, h: p.offsetHeight, moved: false }; });
    g.addEventListener('pointermove', e => { if (!at || Math.abs(at.side ? e.clientX - at.x : e.clientY - at.y) < 3 && !at.moved) return; at.moved = true; if (at.side) { lsdSwap.width(at.w + at.x - e.clientX, false); return; } set(limit(at.h + at.y - e.clientY, p), false); if (window.lsdCurves) lsdCurves.refresh(); });
    const up = () => { if (at && at.moved) { if (at.side) lsdSwap.width(p.offsetWidth); else settle(); } at = null; };
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('click', e => e.stopPropagation());
    g.addEventListener('dblclick', e => { e.stopPropagation(); if (B.classList.contains('swap') && B.classList.contains('ws-desk')) lsdSwap.width(0); else set(0); });
    g.addEventListener('keydown', e => { if (B.classList.contains('swap') && B.classList.contains('ws-desk') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); lsdSwap.width(p.offsetWidth + (e.key === 'ArrowLeft' ? 40 : -40)); return; } if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); e.stopPropagation(); set(limit(p.offsetHeight + (e.key === 'ArrowUp' ? 24 : -24), p)); });
    if (window.ResizeObserver) { let was = ''; const s = p.querySelector(':scope > svg'); new ResizeObserver(() => { const k = s ? s.clientWidth + 'x' + s.clientHeight : ''; if (k === was) return; was = k; redraw(); squash(); if (window.lsdRail) lsdRail.fit(p); }).observe(s || p); }
  });
  window.addEventListener('resize', () => { if (user) apply(); });
  window.lsdGraphHeight = { set, get: () => user }; window.lsdRedrawGraphs = () => { redraw(); squash(); };
  apply();
  if (typeof GT !== 'undefined') ['sealed', 'ported', 'ob', 'print', 'xo'].forEach(id => { if (GT[id] && typeof GT[id].guide === 'string') GT[id].guide += '<h3>More room for the model and graph</h3><p>Drag the handle on the top edge of the graph to set its height; double-click it for the normal height. Press the lit step again (Type, Enclosure and so on) to close its panel, and any step to open one.</p>'; });
  tAdd('Visual', 'v403.pane', 'A second click on the current step closes the panel and gives the model its room', () => {
    if (!wsOn()) return res(true, 'phone: a second tap closes the panel (checked by v370.mob)');
    const keep = window.appTab, step = WS.step, open = lsdPane.open, bad = [];
    try { window.setAppTab('sealed'); wsGo('type'); const main = $('tab-sealed').querySelector('.mainpane'), side = $('tab-sealed').querySelector('.sidepane'), w0 = main.getBoundingClientRect().width, b = $('ws-rail').querySelector('[data-ws="type"]');
      b.click(); const w1 = main.getBoundingClientRect().width; if (side.getClientRects().length) bad.push('menu still shows'); if (!(w1 > w0 + 100)) bad.push(`model ${Math.round(w0)} to ${Math.round(w1)}`);
      b.click(); if (!side.getClientRects().length) bad.push('a third click does not bring it back'); b.click(); $('ws-rail').querySelector('[data-ws="main"]').click(); if (!side.getClientRects().length) bad.push('another step does not bring it back'); }
    finally { WS.step = step; window.setAppTab(keep); wsApply(false); lsdPane.set(open, true); }
    return res(!bad.length, bad.join(', ') || 'hides, widens, comes back'); });
  tAdd('Visual', 'v403.grip', 'The graph height follows the handle and goes back to normal', () => {
    const keep = window.appTab, was = user, sw = lsdSwap.get(), bad = [];
    try { window.setAppTab('sealed'); if (sw) lsdSwap.set(false, false); const p = document.querySelector('#sealed-main .g-fp'), g = p.querySelector(':scope > .fp-grip'); if (!g) return res(false, 'no handle');
      set(0); const h0 = p.offsetHeight; set(limit(h0 + 90, p)); if (Math.abs(p.offsetHeight - limit(h0 + 90, p)) > 2) bad.push(`asked ${h0 + 90}, got ${p.offsetHeight}`); set(0); if (Math.abs(p.offsetHeight - h0) > 2) bad.push('normal height not restored'); }
    finally { set(was); if (sw) lsdSwap.set(true, false); window.setAppTab(keep); }
    return res(!bad.length, bad.join(', ') || 'taller, then normal again'); });
})();
