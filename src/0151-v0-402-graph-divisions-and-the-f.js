
/* v0.402: graph divisions, and the full screen icon sits left of the fold arrow */
(function () {
  const KEY = 'lsd-grid', DEF = { db: 0, freq: 0, other: 0 };
  let G = Object.assign({}, DEF); try { G = Object.assign(G, JSON.parse(lsdLS.getItem(KEY) || '{}')); } catch (e) {}
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, at, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text !== undefined) e.textContent = text; return e; };
  function undo(svg) { svg.querySelectorAll(':scope > g.rg').forEach(g => g.remove()); svg.querySelectorAll('[data-rg-off]').forEach(e => { e.style.display = ''; e.removeAttribute('data-rg-off'); }); }
  function regrid(svg) {
    if (svg.querySelector(':scope > g.rg')) return;
    const unit = svg.dataset.yu || 'dB', dbG = unit === 'dB', want = dbG ? G.db : G.other;
    if (!want && !G.freq) return;
    const vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number); if (vb.length !== 4) return; const W = vb[2], H = vb[3], gv = svg.classList.contains('gv-svg');
    const ys = [], xs = [];
    svg.querySelectorAll('text.fq-axis-text').forEach(t => { const x = +t.getAttribute('x'), y = +t.getAttribute('y'), mid = t.getAttribute('text-anchor') === 'middle';
      if (mid) { const f = gvFreq(t.textContent); if (f > 0 && y > H * 0.6) xs.push([x, f, t]); } else if (x <= 46 && /^\s*-?\d+(\.\d+)?\s*$/.test(t.textContent)) ys.push([y - (gv ? 4 : 3), +t.textContent, t]); });
    if (ys.length < 2) return; ys.sort((a, b) => a[0] - b[0]);
    const [y0, d0] = ys[0], [y1, d1] = ys[ys.length - 1]; if (y1 === y0 || d1 === d0) return;
    const yOf = d => y0 + (d - d0) * (y1 - y0) / (d1 - d0), dOf = y => d0 + (y - y0) * (d1 - d0) / (y1 - y0);
    // the plot box: from the grid lines already there
    const flat = [], up = [];
    svg.querySelectorAll('line.fq-grid').forEach(l => { const a = [+l.getAttribute('x1'), +l.getAttribute('y1'), +l.getAttribute('x2'), +l.getAttribute('y2')]; (a[1] === a[3] ? flat : up).push([a, l]); });
    svg.querySelectorAll('path[stroke="#8884"]').forEach(p => { const m = (p.getAttribute('d') || '').match(/^M([\d.]+) ([\d.-]+)H([\d.]+)$/); if (m) flat.push([[+m[1], +m[2], +m[3], +m[2]], p]); });
    const left = flat.length ? flat[0][0][0] : 34, right = flat.length ? flat[0][0][2] : W - 8;
    const top = up.length ? Math.min(up[0][0][1], up[0][0][3]) : 6, bot = up.length ? Math.max(up[0][0][1], up[0][0][3]) : H - 16;
    const g = el('g', { class: 'rg', 'pointer-events': 'none' }), line = (x1, y1_, x2, y2, major) => g.appendChild(el('line', { class: 'fq-grid', x1, y1: y1_, x2, y2, 'stroke-opacity': major ? 1 : 0.45 }));
    if (want) {
      const lo = Math.min(dOf(top), dOf(bot)), hi = Math.max(dOf(top), dOf(bot));
      let step = dbG ? want : [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 45, 90, 180, 360].find(k => (hi - lo) / k <= 12) || (hi - lo) / 10;
      const px = Math.abs(yOf(step) - yOf(0)), every = Math.max(1, Math.ceil(11 / px)), ref = ys[0][2], anchor = ref.getAttribute('text-anchor');
      flat.forEach(f => { f[1].style.display = 'none'; f[1].setAttribute('data-rg-off', ''); });
      ys.forEach(y => { y[2].style.display = 'none'; y[2].setAttribute('data-rg-off', ''); });
      for (let n = Math.ceil(lo / step - 1e-6); n * step <= hi + 1e-6; n++) { const v = +(n * step).toFixed(3), y = +yOf(v).toFixed(1), major = n % every === 0; line(left, y, right, y, major);
        if (major) g.appendChild(el('text', Object.assign({ class: ref.getAttribute('class'), x: ref.getAttribute('x'), y: y + (gv ? 4 : 3) }, anchor ? { 'text-anchor': anchor } : {}), v)); }
    }
    if (G.freq && xs.length > 1 && svg.dataset.lin !== '1') {
      xs.sort((a, b) => a[0] - b[0]); const [xa, fa] = xs[0], [xb, fb] = xs[xs.length - 1], xOf = f => xa + (xb - xa) * Math.log(f / fa) / Math.log(fb / fa), have = new Set(xs.map(q => q[1]));
      for (let e = 0; e <= 4; e++) for (let k = 1; k <= 9; k++) { const f = k * Math.pow(10, e), x = +xOf(f).toFixed(1); if (!have.has(f) && x >= left && x <= right) line(x, top, x, bot, false); }
    }
    const first = svg.querySelector(':scope > path:not([stroke="#8884"]), :scope > g'); svg.insertBefore(g, first);
  }
  const all = () => [...document.querySelectorAll('svg')].filter(s => s.querySelector('text.fq-axis-text'));
  const redo = () => all().forEach(s => { undo(s); regrid(s); });
  new MutationObserver(list => { if (!G.db && !G.freq && !G.other) return; const seen = new Set();
    for (const m of list) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!t) continue; const s = t.closest('svg'); if (s) seen.add(s); else m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'svg') seen.add(n); else n.querySelectorAll('svg').forEach(x => seen.add(x)); }); }
    seen.forEach(s => { if (s.querySelector('text.fq-axis-text')) regrid(s); }); }).observe(document.body, { childList: true, subtree: true });
  // ---- the control
  const ROWS = [['db', 'dB per line', [[0, 'Auto'], [1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10']]], ['freq', 'Frequency lines', [[0, 'Normal'], [1, 'Fine']]], ['other', 'Delay, phase, Ω, mm', [[0, 'Auto'], [1, 'Fine']]]];
  const pop = document.createElement('div'); pop.id = 'grid-pop'; pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Graph divisions'); document.body.appendChild(pop);
  const paint = () => { pop.innerHTML = '<h4>Graph divisions</h4>' + ROWS.map(([k, label, o]) => `<div class="gp-row"><span>${label}</span><div class="gp-seg">${o.map(([v, n]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${G[k] === v}">${n}</button>`).join('')}</div></div>`).join(''); };
  function set(k, v) { G[k] = v; try { lsdLS.setItem(KEY, JSON.stringify(G)); } catch (e) {} redo(); paint(); }
  function open(btn) { paint(); pop.hidden = false; const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = Math.max(6, Math.min(window.innerWidth - w - 6, r.left)) + 'px'; pop.style.top = (r.top - h - 6 > 6 ? r.top - h - 6 : Math.min(window.innerHeight - h - 6, r.bottom + 6)) + 'px'; }
  const button = cls => { const b = document.createElement('button'); b.type = 'button'; b.className = 'grid-btn' + (cls ? ' ' + cls : ''); b.title = 'Graph divisions'; b.setAttribute('aria-label', 'Graph divisions');
    b.addEventListener('click', e => { e.stopPropagation(); pop.hidden ? open(b) : pop.hidden = true; }); return b; };
  document.querySelectorAll('.fp-head .fp-title').forEach(t => t.after(button()));
  pop.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button[data-k]'); if (b) set(b.dataset.k, +b.dataset.v); });
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !e.target.closest('#grid-pop, .grid-btn')) pop.hidden = true; }, true);
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { pop.hidden = true; e.stopPropagation(); } }, true);
  const render = OVL.graph.render;
  OVL.graph.render = function (body, tools, first) { render.call(this, body, tools, first); if (first) tools.prepend(button('btn')); };
  const close = OVL.graph.close; OVL.graph.close = function () { pop.hidden = true; if (close) close.call(this); };
  window.lsdGrid = { set, get: () => Object.assign({}, G) };
  redo();
  if (typeof GT !== 'undefined') ['sealed', 'ported', 'ob', 'print', 'xo'].forEach(id => { if (GT[id] && typeof GT[id].guide === 'string') GT[id].guide += '<h3>Graph divisions</h3><p>Press the small grid button beside the graph title. Choose how many dB each line stands for, add fine frequency lines, or fine lines for delay, phase, impedance and travel. The curves do not change, only the grid. The choice is kept and used on every graph.</p>'; });
  tAdd('Visual', 'v402.grid', 'Graph divisions can be changed, go back to Auto, and the full screen icon is left of the fold arrow', () => {
    const keep = window.appTab, was = Object.assign({}, G), bad = [];
    try { window.setAppTab('sealed'); const p = document.querySelector('#sealed-main .g-fp'), svg = p.querySelector('.g-svg');
      set('db', 5); redo(); const g = svg.querySelector(':scope > g.rg'); if (!g) bad.push('no new lines'); else { const v = [...g.querySelectorAll('text')].map(t => +t.textContent); if (!v.length || v.some(x => Math.abs(x % 5) > 0.001)) bad.push('labels ' + v.join(',')); }
      set('db', 0); set('freq', 0); set('other', 0); if (svg.querySelector('g.rg, [data-rg-off]')) bad.push('Auto does not restore');
      if (!p.querySelector('.fp-head .grid-btn')) bad.push('no grid button'); const a = p.querySelector('.gv-open'), b = p.querySelector('.fp-toggle'); if (a && b && a.offsetWidth && !(a.getBoundingClientRect().right <= b.getBoundingClientRect().left + 0.5)) bad.push('full screen is not left of the arrow'); }
    finally { G = was; try { lsdLS.setItem(KEY, JSON.stringify(G)); } catch (e) {} redo(); window.setAppTab(keep); }
    return res(!bad.length, bad.join(', ') || '5 dB lines, restored, icons in order'); });
})();
