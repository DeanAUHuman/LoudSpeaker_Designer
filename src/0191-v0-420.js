
/* v0.420 */
(function () {
  // ---- readouts step aside when a graph would cover them
  function hudOvl() {
    const panels = lsdFixed('#freqpanel, #meh-freqpanel, .g-fp').filter(p => p.offsetParent && p.clientHeight);
    const els = [...document.querySelectorAll('.g-hud > .stat, #hud > .stat, #meh-hud > .stat, #hs-cell')];
    els.forEach(x => x.classList.remove('hud-ovl'));
    if (!panels.length) return;
    const rs = panels.map(p => p.getBoundingClientRect());
    els.forEach(x => { if (!x.offsetParent) return; const a = x.getBoundingClientRect(); if (!a.width) return;
      if (rs.some(b => a.bottom > b.top + 1 && a.top < b.bottom - 1 && a.right > b.left + 1 && a.left < b.right - 1)) x.classList.add('hud-ovl'); });
  }
  window.hudOvl = () => { hudOvl(); last = state(); };
  // v0.488 the twice-a-second backstop does nothing while the graph and read-outs are as it left them
  let last = ''; const state = () => lsdFixed('#freqpanel, #meh-freqpanel, .g-fp, .g-hud, #hud, #meh-hud, #hs-cell').map(e => { if (!e.offsetParent) return ''; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, e.textContent.length, e.childElementCount].join(); }).join(';') + window.innerWidth + 'x' + window.innerHeight;
  let q = 0; const soon = () => { if (!q) q = requestAnimationFrame(() => { q = 0; try { hudOvl(); last = state(); } catch (e) {} }); };
  window.addEventListener('resize', soon);
  if (window.ResizeObserver) { const ro = new ResizeObserver(soon); document.querySelectorAll('#freqpanel, #meh-freqpanel, .g-fp, .g-hud, #hud, #meh-hud').forEach(e => ro.observe(e)); }
  document.querySelectorAll('.g-hud, #hud, #meh-hud').forEach(h => new MutationObserver(soon).observe(h, { childList: true }));
  setInterval(() => { if (state() !== last) soon(); }, 500); soon();

  // ---- the one-line value bar of the full screen graph window
  const U = (ch, f) => ch.lin ? f : Math.log(f), Ui = (ch, u) => ch.lin ? u : Math.exp(u);
  const short = t => String(t || '').replace(/\s*[(·].*$/, '').trim();
  function barSet() {
    const b = document.getElementById('gv-bar'); if (!b) return; const cs = GV.charts || [];
    if (!cs.length) { b.innerHTML = ''; return; }
    const seen = c => { const s = document.querySelector(`#ovl-body .gv-block[data-id="${c.id}"] svg.gv-svg`), v = document.getElementById('ovl-body'); if (!s || !v) return 0; const a = s.getBoundingClientRect(), b = v.getBoundingClientRect(); return Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); }, last = cs.find(c => c.id === GV.lastId), ch = last && (cs.length < 2 || seen(last) > 40) ? last : cs.length < 2 ? cs[0] : cs.reduce((p, c) => seen(c) > seen(p) ? c : p, cs[0]), cur = ch.lin ? GV.curL : GV.cur, many = cs.length > 1;
    if (!cur) { b.innerHTML = ''; return; }
    const parts = [`<b class="mono gb-f">${gvFmt(cur)} ${ch.xu}</b>`];
    if (many) parts.unshift(`<span class="gb-t">${escH(short(ch.title))}</span>`);
    ch.series.filter(s => !s.beam && !GV.hide[ch.id + '|' + s.name]).forEach(s => { const d = gvInterp(s.pts, cur); parts.push(`<span class="gb-s"><i style="background:${s.color}"></i>${escH(s.name)} <b class="mono">${isFinite(d) ? d.toFixed(1) + ' ' + (s.z ? 'Ω' : ch.yu) : '—'}</b></span>`); });
    b.innerHTML = parts.join('');
    const keep = many ? 2 : 1; let cut = false;
    while (b.scrollWidth > b.clientWidth + 1 && b.children.length > keep + 1) { b.lastElementChild.remove(); cut = true; }
    if (cut) { const m = document.createElement('span'); m.className = 'gb-more'; m.textContent = '…'; b.appendChild(m); while (b.scrollWidth > b.clientWidth + 1 && b.children.length > keep + 2) b.children[b.children.length - 2].remove(); }
  }
  window.gvBarSet = barSet; document.addEventListener('scroll', e => { const t = e.target; if (GV.charts && GV.charts.length > 1 && t && t.closest && t.closest('#ovl-body')) barSet(); }, true);
  const draw0 = gvDraw; gvDraw = function () { const r = draw0.apply(this, arguments); try { barSet(); } catch (e) {} return r; };
  const reset0 = gvReset; gvReset = function () { GV.pinned = false; return reset0.apply(this, arguments); };
  function hook(body) {
    body.querySelectorAll('.gv-block').forEach(blk => { const svg = blk.querySelector('svg.gv-svg'); if (!svg) return; const id = blk.dataset.id;
      svg.addEventListener('pointerdown', e => { GV.lastId = id; GV.pinned = true; const ch = (GV.charts || []).find(c => c.id === id); if (!ch || !ch.geo || !GV.view) return;
        const r = svg.getBoundingClientRect(), px = e.clientX - r.left, g = ch.geo; if (px < g.L || px > g.W - g.R) return;
        const v = ch.lin ? GV.cv[id] : GV.view, f = Ui(ch, U(ch, v.f0) + (U(ch, v.f1) - U(ch, v.f0)) * (px - g.L) / (g.W - g.L - g.R)); if (ch.lin) GV.curL = f; else GV.cur = f; gvDraw(); }, true);
      svg.addEventListener('pointermove', () => { GV.lastId = id; }, true);
      svg.addEventListener('pointerleave', e => { if (GV.pinned || e.pointerType !== 'mouse') e.stopImmediatePropagation(); }, true); });
  }
  const render0 = OVL.graph.render;
  OVL.graph.render = function (body, tools, first) { if (first) { GV.pinned = false; GV.lastId = null; } const r = render0.apply(this, arguments); try { hook(body); barSet(); } catch (e) {} return r; };
  if (typeof GT !== 'undefined') ['sealed', 'ported', 'ob', 'print', 'xo'].forEach(id => { if (GT[id] && typeof GT[id].guide === 'string') GT[id].guide += '<h3>Reading a graph value</h3><p>In the full screen graph, tap or click a graph and the bar along the bottom shows the values at that point, on one line. It keeps the last point you touched. On a phone the buttons and curve switches sit in single rows you can swipe along, and the readouts over the 3D view hide themselves when a tall graph would cover them.</p>'; });

  tAdd('Function', 'v420.gvbar', 'Full screen graph: a one-line bar at the bottom shows the values where you tap or click a graph, keeps them when a finger lifts, and never overflows', () => {
    const bad = [], keep = window.appTab, pn = GV.panel;
    try { window.setAppTab('sealed'); GV.panel = document.querySelector('#sealed-main .g-fp'); openOvl('graph');
      const bar = $('gv-bar'), svg = document.querySelector('#ovl-body .gv-block svg.gv-svg'); if (!bar || !svg) return res(false, 'no bar or graph');
      if (!bar.offsetParent) bad.push('bar not shown'); if (bar.textContent.trim() && !GV.cur) bad.push('words before a tap');
      const r = svg.getBoundingClientRect(), pe = (t, x) => svg.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: r.top + r.height / 2, pointerId: 7, pointerType: 'touch', bubbles: true, cancelable: true }));
      pe('pointerdown', r.left + r.width * 0.5); pe('pointerup', r.left + r.width * 0.5); svg.dispatchEvent(new PointerEvent('pointerleave', { pointerId: 7, pointerType: 'touch' }));
      if (!bar.querySelector('.gb-f') || !bar.querySelector('.gb-s')) bad.push('no values after a tap: ' + bar.textContent);
      const w = document.querySelector('.ovl-win').getBoundingClientRect(), b = bar.getBoundingClientRect(); const ui = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1; if (b.bottom > w.bottom + 1 || b.height > 40 * ui) bad.push('bar outside the window or tall: ' + Math.round(b.height));   /* the window is scaled by --ui on big screens */
      if (bar.scrollWidth > bar.clientWidth + 1) bad.push('bar overflows ' + bar.scrollWidth + ' > ' + bar.clientWidth);
      bar.style.width = '180px'; barSet(); if (bar.scrollWidth > bar.clientWidth + 1) bad.push('narrow bar overflows'); bar.style.width = ''; barSet(); }
    finally { try { closeOvl(); } catch (e) {} GV.panel = pn; window.setAppTab(keep); }
    return res(!bad.length, bad.join('; ') || 'values after a tap, kept, one line', '#gv-bar'); });
  tAdd('Visual', 'v420.hudovl', 'Readouts over the 3D view hide when a graph covers them and come back when it does not', () => {
    const bad = [], keep = window.appTab, user = window.lsdGraphHeight ? lsdGraphHeight.get() : 0;
    try { window.setAppTab('ported'); lsdGraphHeight.set(0); hudOvl(); const hud = document.querySelector('#ported-main .g-hud, .tabpane:not([hidden]) .g-hud'), p = document.querySelector('.tabpane:not([hidden]) .g-fp');
      const n0 = [...hud.querySelectorAll(':scope > .stat')].filter(x => x.offsetParent).length; if (!n0) bad.push('no readouts to start with');
      lsdGraphHeight.set(10000); hudOvl(); const pr = p.getBoundingClientRect(), vis = [...hud.querySelectorAll(':scope > .stat')].filter(x => x.offsetParent && (a => a.bottom > pr.top + 1 && a.top < pr.bottom - 1 && a.right > pr.left + 1 && a.left < pr.right - 1)(x.getBoundingClientRect()));
      if (vis.length) bad.push(vis.length + ' readouts still cover the graph');
      lsdGraphHeight.set(0); hudOvl(); const n1 = [...hud.querySelectorAll(':scope > .stat')].filter(x => x.offsetParent).length; if (n1 < n0) bad.push('readouts did not come back: ' + n0 + ' then ' + n1); }
    finally { try { lsdGraphHeight.set(user); } catch (e) {} hudOvl(); window.setAppTab(keep); }
    return res(!bad.length, bad.join('; ') || 'hidden under a tall graph, back at normal height', '.g-hud'); });
  tAdd('Visual', 'v420.grip', 'The handle of the graph is a short bar: in the middle of the graph bar at the bottom, on the left edge at the right (v0.532); on an upright phone the middle third (v0.534)', () => {
    const p = document.querySelector('.tabpane:not([hidden]) :is(.g-fp, #freqpanel, #meh-freqpanel)'), g = p && p.querySelector(':scope > .fp-grip'); if (!g || !g.offsetParent && getComputedStyle(p).position !== 'fixed' || APP.fpMin) return res(true, 'no graph handle on this view');
    const c = getComputedStyle(g, '::after'), w = parseFloat(c.width), h = parseFloat(c.height), r = g.getBoundingClientRect(), q = p.getBoundingClientRect(), side = lsdSwap.get(), ok = side ? w < 8 && h > 30 && r.left - q.left < 4 && r.height > q.height * 0.9 : document.body.classList.contains('ph') ? h > 18 && w > 60 && Math.abs(r.width - q.width * 0.32) < 4 && r.top - q.top < 4 : h < 8 && w > 30 && Math.abs(r.width - q.width) < 4 && r.top - q.top < 4;
    return res(ok, `${side ? 'right' : 'bottom'}: ${Math.round(w)} x ${Math.round(h)} px`, '.fp-grip'); });
  tAdd('Visual', 'v420.gvhead', 'On a phone the full screen graph window header is compact: the buttons and curve switches are one row each', () => {
    if (innerWidth > 700) return res(true, 'phone layout only (checked in the 375 px sweep)');
    const bad = [], keep = window.appTab, pn = GV.panel;
    try { window.setAppTab('sealed'); GV.panel = document.querySelector('#sealed-main .g-fp'); openOvl('graph');
      const h = document.querySelector('.ovl-head').getBoundingClientRect().height, t = $('ovl-tools'), rail = document.querySelector('#ovl-body .gv-rail');
      if (h > 72) bad.push('header ' + Math.round(h) + ' px'); if (t.scrollHeight > 34) bad.push('buttons wrap: ' + t.scrollHeight); if (rail && rail.getBoundingClientRect().height > 36) bad.push('curve switches wrap: ' + Math.round(rail.getBoundingClientRect().height));
      const bar = $('gv-bar'); if (!bar.offsetParent) bad.push('no value bar'); }
    finally { try { closeOvl(); } catch (e) {} GV.panel = pn; window.setAppTab(keep); }
    return res(!bad.length, bad.join('; ') || 'compact', '.ovl-head'); });
})();
