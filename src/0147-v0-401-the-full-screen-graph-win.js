
/* v0.401: the full screen graph window has the same curve buttons and graphs as the small panel */
(function () {
  const C = () => window.lsdCurves;
  const hasRail = () => !!(GV.panel && GV.panel.classList.contains('p2d-has') && C());
  const span = (v, up) => { const a = v.filter(Number.isFinite).slice().sort((x, y) => x - y); let lo = Math.min(0, a[Math.floor(a.length * 0.02)] ?? 0), hi = a[Math.floor(a.length * up)] ?? 1; if (hi - lo < 1e-6) hi = lo + 1; return [lo, hi + (hi - lo) * 0.12]; };
  function chartOf(id, title, series, yu, note) {
    const xs = series.flatMap(s => s.pts.map(p => p[0])), ys = series.filter(s => !s.z).flatMap(s => s.pts.map(p => p[1])), y = span(ys, yu === 'Ω' || yu === 'mm' ? 0.999 : 0.98);
    return { id, title, series, marks: [], areas: [], xu: 'Hz', yu, lin: false, fmin: Math.max(1, Math.min(...xs)), fmax: Math.max(...xs), ymin: y[0], ymax: y[1], note };
  }
  const line = (name, color, f, v, extra) => Object.assign({ cls: 'gv-s', name, color, pts: f.map((x, i) => [x, v[i]]).filter(p => Number.isFinite(p[1])) }, extra || {});
  function fromPanel() {
    const d = GV.panel && gvParse(GV.panel); if (!d || !d.series.length) return null;
    const svg = GV.panel.querySelector('svg'), areas = [], fx = [], dy = [];
    svg.querySelectorAll('text.fq-axis-text').forEach(t => { const x = +t.getAttribute('x'), y = +t.getAttribute('y'); if (t.getAttribute('text-anchor') === 'middle') { const f = gvFreq(t.textContent); if (f > 0) fx.push([x, f]); } else { const v = parseFloat(t.textContent); if (isFinite(v)) dy.push([y - 3, v]); } });
    fx.sort((a, b) => a[0] - b[0]); dy.sort((a, b) => a[0] - b[0]);
    if (fx.length > 1 && dy.length > 1) { const [x0, f0] = fx[0], [x1, f1] = fx[fx.length - 1], [y0, d0] = dy[0], [y1, d1] = dy[dy.length - 1];
      const toF = x => d.lin ? f0 + (x - x0) * (f1 - f0) / (x1 - x0) : f0 * Math.pow(f1 / f0, (x - x0) / (x1 - x0)), toD = y => d0 + (y - y0) * (d1 - d0) / (y1 - y0);
      svg.querySelectorAll('path.fq-area').forEach(p => { if (getComputedStyle(p).display === 'none') return; const n = (p.getAttribute('d') || '').match(/-?\d+(?:\.\d+)?/g); if (!n || n.length < 6) return; const pts = []; for (let i = 0; i + 1 < n.length; i += 2) pts.push([toF(+n[i]), toD(+n[i + 1])]); const cs = getComputedStyle(p); areas.push({ pts, color: cs.fill, op: +cs.fillOpacity * +cs.opacity }); }); }
    GV.panel.querySelectorAll('.fp-legend > span.off').forEach(s => { const n = s.textContent.trim(); if (GV.seen && !GV.seen[n]) { GV.seen[n] = 1; GV.hide['resp|' + n] = true; } });
    return Object.assign(d, { id: 'resp', areas });
  }
  function charts() {
    const out = [], msg = [];
    if (!hasRail()) { const d = fromPanel(); if (!d) msg.push('This graph has nothing to show yet.'); return { out: d ? [d] : [], msg }; }
    const c = C(), on = c.on;
    if (on.resp || c.fixed) {
      const s = c.solvedResp();
      if (!s) { const d = fromPanel(); if (d) out.push(d); else msg.push('Response has nothing to show yet.'); }
      else if (!s.r) msg.push(s.why);
      else { const r = s.r, v = s.view, L = [];
        L.push(line('1D', '#999999', r.one.map(p => p.f), r.one.map(p => p.db), { dash: '6 4' }));
        if (r.spl) L.push(line('All the bass, ' + v, '#e8833a', r.freqs, r.spl));
        L.push(line('Straight ahead, ' + v, '#5cc46a', r.bem.out.map(o => o.f), r.bem.out.map(o => o.db[0])));
        L.push(line('Impedance', '#4a9fd8', r.freqs, r.Z, { z: true }));
        const ch = chartOf('resp', 'Response (' + v + ')', L, 'dB', s.stale ? s.say : ''); ch.old = s.stale; ch.ymin = -30; ch.ymax = 9; ch.zmax = Math.max(...r.Z) * 1.1; out.push(ch); }
    }
    const keys = c.list.map(k => k[0]).filter(k => k !== 'resp' && !c.isOff(k) && on[k]);
    if (keys.length) {
      let d; try { d = c.data(); } catch (e) { d = { why: 'Could not work this out for this design.' }; }
      for (const k of keys) { const y = d[k], f = (k === 'xc' || k === 'pv') && d.qf ? d.qf : d.f, [name, unit] = c.info[k];
        if (!y) { msg.push(name + ': ' + (d.why || (k === 'pv' ? 'this design has no port.' : 'not available for this type yet.'))); continue; }
        out.push(chartOf(k, name + ' · ' + d.src + (k === 'xc' || k === 'pv' ? ' at ' + (+d.P).toFixed(0) + ' W' : ''), [line(name, '#4a9fd8', f, y)], unit, c.old)); out[out.length - 1].old = !!c.old; }
    }
    if (on.orm || on.odi) { const M = lsdPolar.get(window.appTab), o = M ? null : lsdPolar.old(window.appTab); if (M || o) out.push(...lsdOff.charts(M || o, on, chartOf, line).map(ch => o ? Object.assign(ch, { old: true, note: 'Out of date' }) : ch)); }
    if (!out.length && !msg.length && !c.list.some(q => on[q[0]])) msg.push('Every curve is off. Turn one on with the buttons.');
    return { out, msg };
  }
  const shown = (ch, s) => !GV.hide[ch.id + '|' + s.name];
  const val = (s, f) => gvInterp(s.pts, f);
  const viewOf = ch => ch.lin ? GV.cv[ch.id] : { f0: GV.view.f0, f1: GV.view.f1, y0: GV.cv[ch.id].y0, y1: GV.cv[ch.id].y1 };
  const U = (ch, f) => ch.lin ? f : Math.log(f), Ui = (ch, u) => ch.lin ? u : Math.exp(u);
  function draw1(ch, block) {
    const svg = block.querySelector('svg.gv-svg'), W = svg.clientWidth || 800, H = svg.clientHeight || 300, L = 48, R = 14, T = 12, B = 30, v = viewOf(ch);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.dataset.yu = ch.yu; svg.dataset.lin = ch.lin ? '1' : '0'; svg.style.opacity = ch.old ? 0.4 : ''; ch.geo = { W, H, L, R, T, B };
    const x = f => L + (U(ch, f) - U(ch, v.f0)) / (U(ch, v.f1) - U(ch, v.f0)) * (W - L - R), y = d => T + (v.y1 - d) / (v.y1 - v.y0) * (H - T - B), zy = z => H - B - (H - T - B) * 0.75 * z / (ch.zmax || 1), cid = 'gvc-' + ch.id;
    const ys = (() => { const s = v.y1 - v.y0, st = [0.1, 0.2, 0.5, 1, 2, 3, 5, 10, 20, 45, 90, 180, 360, 720, 1800].find(k => s / k <= 8) || Math.pow(10, Math.ceil(Math.log10(s / 8))); const a = []; for (let k = Math.ceil(v.y0 / st) * st; k <= v.y1 + 1e-9; k += st) a.push(+k.toFixed(2)); return a; })();
    let o = `<defs><clipPath id="${cid}"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></clipPath></defs>`;
    (ch.lin ? gvTicksY(v.f0, v.f1) : gvTicksF(v.f0, v.f1)).forEach(f => { o += `<line class="fq-grid" x1="${x(f)}" x2="${x(f)}" y1="${T}" y2="${H - B}"/><text class="fq-axis-text gv-t" x="${x(f)}" y="${H - B + 16}" text-anchor="middle">${gvFmt(f)}</text>`; });
    ys.forEach(d => { o += `<line class="fq-grid" x1="${L}" x2="${W - R}" y1="${y(d)}" y2="${y(d)}"/><text class="fq-axis-text gv-t" x="${L - 6}" y="${y(d) + 4}" text-anchor="end">${d}</text>`; });
    o += `<text class="fq-axis-text gv-t" x="${W - R}" y="${H - 4}" text-anchor="end">${ch.xu}</text><text class="fq-axis-text gv-t" x="4" y="${T + 4}">${ch.yu}</text><g clip-path="url(#${cid})">`;
    ch.areas.forEach(a => { o += `<path d="${a.pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ',' + y(p[1]).toFixed(1)).join('')}Z" fill="${a.color}" fill-opacity="${a.op}" stroke="none"/>`; });
    ch.marks.forEach(m => { if (m.f < v.f0 || m.f > v.f1) return; o += `<line class="${m.cls}" x1="${x(m.f)}" x2="${x(m.f)}" y1="${T}" y2="${H - B}"/><text class="${/null/.test(m.cls) ? 'fq-null-text' : 'fq-mark-text'} gv-t" x="${x(m.f) + 3}" y="${T + 12}">${escH(m.l)}</text>`; });
    const sy = s => s.z ? zy : y;
    ch.series.forEach(s => { if (!shown(ch, s)) return; const p = s.pts.filter(q => isFinite(q[1])).map((q, i) => (i ? 'L' : 'M') + x(q[0]).toFixed(1) + ',' + sy(s)(q[1]).toFixed(1)).join(''); o += s.cls === 'gv-s' ? `<path class="gv-line" d="${p}" fill="none" stroke="${s.color}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>` : `<path class="${s.cls} gv-line" d="${p}"/>`; });
    const cur = ch.lin ? GV.curL : GV.cur;
    if (cur) { o += `<line class="gv-cross" x1="${x(cur)}" x2="${x(cur)}" y1="${T}" y2="${H - B}"/>`; ch.series.forEach(s => { if (!shown(ch, s) || s.beam) return; const d = val(s, cur); if (isFinite(d)) o += `<circle cx="${x(cur)}" cy="${sy(s)(d)}" r="3.5" fill="${s.color}" stroke="var(--panel)" stroke-width="1.5"/>`; }); }
    svg.innerHTML = o + `</g><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="none" stroke="var(--border)"/>`;
    block.querySelector('.gv-read').innerHTML = cur ? `<b class="mono">${gvFmt(cur)} ${ch.xu}</b>` + ch.series.filter(s => shown(ch, s) && !s.beam).map(s => { const d = val(s, cur); return `<span><i style="background:${s.color}"></i>${escH(s.name)} <b class="mono">${isFinite(d) ? d.toFixed(1) + ' ' + (s.z ? 'Ω' : ch.yu) : '—'}</b></span>`; }).join('') : '';
  }
  gvDraw = function () { if (!GV.charts || !GV.view) return; GV.charts.forEach(ch => { const b = document.querySelector(`#ovl-body .gv-block[data-id="${ch.id}"]`); if (b) draw1(ch, b); }); };
  const fRange = () => { const a = GV.charts.filter(c => !c.lin); return a.length ? [Math.min(...a.map(c => c.fmin)), Math.max(...a.map(c => c.fmax))] : [20, 20000]; };
  gvClamp = function () {
    const clamp = (v, lo, hi, lin) => { const u = f => lin ? f : Math.log(f), ui = x => lin ? x : Math.exp(x), l0 = u(lo), l1 = u(hi), mn = lin ? (l1 - l0) / 50 : Math.log(1.25); let a = u(v.f0), b = u(v.f1);
      if (b - a > l1 - l0) { a = l0; b = l1; } if (b - a < mn) { const m = (a + b) / 2; a = m - mn / 2; b = m + mn / 2; } if (a < l0) { b += l0 - a; a = l0; } if (b > l1) { a -= b - l1; b = l1; } v.f0 = ui(a); v.f1 = ui(b); };
    const [lo, hi] = fRange(); clamp(GV.view, lo, hi, false);
    GV.charts.forEach(c => { const v = GV.cv[c.id]; if (c.lin) clamp(v, c.fmin, c.fmax, true); if (v.y1 - v.y0 < 0.5) { const m = (v.y0 + v.y1) / 2; v.y0 = m - 0.25; v.y1 = m + 0.25; } });
  };
  const home = () => { const [lo, hi] = fRange(); GV.view = { f0: lo, f1: hi }; GV.cv = {}; GV.charts.forEach(c => GV.cv[c.id] = { f0: c.fmin, f1: c.fmax, y0: c.ymin, y1: c.ymax }); };
  gvReset = function () { home(); gvClamp(); gvDraw(); };
  // fx: the frequency (or time) to zoom around; ch: the graph under the pointer
  gvZoom = function (fx, k, axis, ch) {
    if (axis === 'y') (ch ? [ch] : GV.charts).forEach(c => { const v = GV.cv[c.id], m = (v.y0 + v.y1) / 2; v.y0 = m + (v.y0 - m) * k; v.y1 = m + (v.y1 - m) * k; });
    else (ch && ch.lin ? [[GV.cv[ch.id], ch]] : [[GV.view, { lin: false }]].concat(ch ? [] : GV.charts.filter(c => c.lin).map(c => [GV.cv[c.id], c]))).forEach(([v, c]) => { const m = U(c, fx || Ui(c, (U(c, v.f0) + U(c, v.f1)) / 2)); v.f0 = Ui(c, m + (U(c, v.f0) - m) * k); v.f1 = Ui(c, m + (U(c, v.f1) - m) * k); });
    gvClamp(); gvDraw();
  };
  function bind(ch, svg) {
    const pos = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const xv = () => ch.lin ? GV.cv[ch.id] : GV.view;
    const at = px => { const g = ch.geo, v = xv(); return Ui(ch, U(ch, v.f0) + (U(ch, v.f1) - U(ch, v.f0)) * (px - g.L) / (g.W - g.L - g.R)); };
    let pts = {}, drag = null;
    svg.addEventListener('wheel', e => { const p = pos(e), g = ch.geo; if (p[0] < g.L || p[0] > g.W - g.R || p[1] < g.T || p[1] > g.H - g.B) return; e.preventDefault(); e.stopPropagation(); gvZoom(at(pos(e)[0]), e.deltaY > 0 ? 1.2 : 1 / 1.2, (e.shiftKey || e.ctrlKey) ? 'y' : 'x', ch); }, { passive: false });
    const start = () => { const ids = Object.keys(pts); drag = { v: Object.assign({}, xv()), y: Object.assign({}, GV.cv[ch.id]), p: pts[ids[0]], d: null, dir: null }; if (ids.length === 2) { const [a, b] = ids.map(i => pts[i]); drag.d = Math.hypot(a[0] - b[0], a[1] - b[1]); drag.mid = at((a[0] + b[0]) / 2); } };
    const several = () => !!svg.closest('.gv-stack.multi');
    svg.addEventListener('pointerdown', e => { try { svg.setPointerCapture(e.pointerId); } catch (x) {} pts[e.pointerId] = pos(e); start(); });
    svg.addEventListener('pointermove', e => {
      const p = pos(e), ids = Object.keys(pts); if (pts[e.pointerId]) pts[e.pointerId] = p;
      if (drag && ids.length === 2 && drag.d) { const [a, b] = ids.map(i => pts[i]); Object.assign(xv(), { f0: drag.v.f0, f1: drag.v.f1 }); gvZoom(drag.mid, drag.d / Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])), 'x', ch); return; }
      // v0.412: a finger on one of several graphs: wait to see which way it goes. Up or down scrolls the page and leaves the graph alone.
      const swipe = e.pointerType === 'touch' && several();
      if (swipe && drag && ids.length === 1 && drag.dir !== 'side') { const ax = Math.abs(p[0] - drag.p[0]), ay = Math.abs(p[1] - drag.p[1]); if (!drag.dir && Math.max(ax, ay) >= 8) drag.dir = ax > ay ? 'side' : 'scroll'; if (drag.dir !== 'side') return; }
      if (drag && ids.length === 1) { const g = ch.geo, v = drag.v, r = (U(ch, v.f1) - U(ch, v.f0)) * (p[0] - drag.p[0]) / (g.W - g.L - g.R), dy = swipe ? 0 : (drag.y.y1 - drag.y.y0) * (p[1] - drag.p[1]) / (g.H - g.T - g.B);
        Object.assign(xv(), { f0: Ui(ch, U(ch, v.f0) - r), f1: Ui(ch, U(ch, v.f1) - r) }); Object.assign(GV.cv[ch.id], { y0: drag.y.y0 + dy, y1: drag.y.y1 + dy }); gvClamp(); }
      const g = ch.geo, f = (!window.lsdBub || lsdBub.on('graph.values')) && (p[0] >= g.L && p[0] <= g.W - g.R) ? at(p[0]) : null; if (ch.lin) GV.curL = f; else GV.cur = f; gvDraw();
    });
    const up = e => { delete pts[e.pointerId]; if (!Object.keys(pts).length) drag = null; else start(); };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('pointerleave', () => { if (!drag && (GV.cur || GV.curL)) { GV.cur = GV.curL = null; gvDraw(); } });
    svg.addEventListener('dblclick', gvReset);
  }
  gvCsv = function () {
    return GV.charts.map(c => { const ss = c.series.filter(s => !s.beam); if (!ss.length) return ''; const fs = ss[0].pts.map(p => p[0]);
      return (GV.charts.length > 1 ? c.title + '\n' : '') + (c.lin ? 'Time' : 'Frequency') + ' (' + c.xu + '),' + ss.map(s => '"' + s.name + ' (' + (s.z ? 'Ω' : c.yu) + ')"').join(',') + '\n' + fs.map(f => [f.toFixed(2)].concat(ss.map(s => { const v = val(s, f); return isFinite(v) ? v.toFixed(2) : ''; })).join(',')).join('\n'); }).join('\n\n');
  };
  gvSvgExport = function () {
    let y = 0, w = 0; const parts = [...document.querySelectorAll('#ovl-body .gv-block')].map(b => { if (b.classList.contains('gv-off')) { let x = 0, h = 0, o = `<text x="8" y="${y + 14}" font-family="sans-serif" font-size="13" fill="${getComputedStyle(b.querySelector('h4')).color}">${escH(b.querySelector('h4').firstChild.textContent)}</text>`; b.querySelectorAll('.og-v canvas, .og-v svg').forEach(e => { const q = e.getBoundingClientRect(), W = Math.round(q.width), H = Math.round(q.height); if (e.tagName === 'CANVAS') o += `<image x="${x}" y="${y + 20}" width="${W}" height="${H}" href="${e.toDataURL('image/png')}"/>`; else { const cl = e.cloneNode(true), a = e.querySelectorAll('*'), c = cl.querySelectorAll('*'); a.forEach((n, i) => { const cs = getComputedStyle(n); ['stroke', 'fill', 'stroke-width', 'stroke-dasharray', 'fill-opacity', 'font-size', 'font-family'].forEach(p => c[i].setAttribute(p, cs.getPropertyValue(p))); c[i].removeAttribute('class'); }); o += `<svg x="${x}" y="${y + 20}" width="${W}" height="${H}" viewBox="${e.getAttribute('viewBox')}">${cl.innerHTML}</svg>`; } x += W + 10; h = Math.max(h, H); }); w = Math.max(w, x); y += h + 26; return o; } const src = b.querySelector('svg.gv-svg'), cl = src.cloneNode(true), a = src.querySelectorAll('*'), c = cl.querySelectorAll('*');
      a.forEach((e, i) => { const cs = getComputedStyle(e); ['stroke', 'fill', 'stroke-width', 'stroke-dasharray', 'fill-opacity', 'opacity', 'font-size', 'font-family', 'font-weight'].forEach(p => { const v = cs.getPropertyValue(p); if (v && v !== 'normal') c[i].setAttribute(p, v); }); c[i].removeAttribute('class'); });
      const [, , W, H] = cl.getAttribute('viewBox').split(' ').map(Number); w = Math.max(w, W);
      const g = `<text x="8" y="${y + 14}" font-family="sans-serif" font-size="13" fill="${getComputedStyle(b.querySelector('h4')).color}">${escH(b.querySelector('h4').textContent)}</text><svg x="0" y="${y + 20}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${cl.innerHTML}</svg>`; y += H + 26; return g; });
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${y}" style="background:${getComputedStyle(document.querySelector('.ovl-win')).backgroundColor}">${parts.join('')}</svg>`;
  };
  OVL.graph = {
    title: () => (GV.panel && (GV.panel.querySelector('.fp-title') || {}).textContent) || 'Graph', live: true,
    render(body, tools, first) {
      if (first) { GV.hide = {}; GV.seen = {}; GV.cur = GV.curL = null; GV.view = null; GV.cv = null;
        toolBtn(tools, '−', () => gvZoom(null, 1.4, 'x')).title = 'Zoom out';
        toolBtn(tools, '+', () => gvZoom(null, 1 / 1.4, 'x')).title = 'Zoom in (frequency)';
        toolBtn(tools, 'Reset', gvReset).title = 'Show the whole graph (or double-click it)';
        toolBtn(tools, 'Copy data', b => lsdCopy(gvCsv(), b)).title = 'Copy every curve as CSV text';
        toolBtn(tools, 'CSV', b => lsdSave('frequency-response.csv', gvCsv(), b)).title = 'Download every curve as a CSV file';
        toolBtn(tools, 'SVG', b => lsdSave('frequency-response.svg', gvSvgExport(), b)).title = 'Download the graphs as they look now';
      }
      if (!first && body.querySelector('[data-pcf]:active, .offb:active')) return;
      const { out, msg } = charts(), was = GV.charts, old = !first && GV.cv ? { view: GV.view, cv: GV.cv } : null, sig = c => c.id + ':' + c.lin + ':' + c.yu + ':' + c.title;
      GV.charts = out; GV.data = out[0] || null;
      const rail = hasRail() ? `<div class="gv-rail" aria-label="Curves to show">${C().list.map(c => `<button type="button" data-c="${c[0]}" aria-pressed="${!!C().on[c[0]]}">${c[1]}</button>`).join('')}</div>` : '';
      const offs = hasRail() ? lsdPolar.blocks(C().on, window.appTab) : '', multi = out.length + (offs.match(/gv-off/g) || []).length > 1;
      const top = body.querySelector('.gv-stack'), scroll = top ? top.scrollTop : 0, outer = first ? 0 : body.scrollTop;
      body.innerHTML = `<div class="gv-full${multi ? ' multi' : ''}">${rail}<div class="gv-stack${multi ? ' multi' : ''}">${out.map(c => `<div class="gv-block" data-id="${c.id}"><h4>${escH(c.title)}${c.note ? ` <em>${escH(c.note)}</em>${c.old ? ' <button type="button" class="og-solve" data-ogo="again">Solve</button>' : ''}` : ''}</h4><div class="gv-legend">${c.series.map(s => { const k = c.id + '|' + s.name; return `<label class="gv-chip ${GV.hide[k] ? 'off' : ''}"><input type="checkbox" data-gvs="${escH(k)}" ${GV.hide[k] ? '' : 'checked'}><i style="background:${s.color}"></i>${escH(s.name)}</label>`; }).join('')}</div><svg class="gv-svg"></svg><div class="gv-read"></div>${c.foot ? `<div class="gv-foot">${c.foot}</div>` : ''}</div>`).join('')}${offs}${msg.map(m => `<div class="ovl-empty">${escH(m)}</div>`).join('')}</div></div>`;
      body.querySelectorAll('[data-gvs]').forEach(c => c.addEventListener('change', () => { GV.hide[c.dataset.gvs] = !c.checked; c.closest('.gv-chip').classList.toggle('off', !c.checked); gvDraw(); }));
      body.querySelectorAll('.gv-rail button').forEach(b => b.addEventListener('click', () => { C().toggle(b.dataset.c); OVL.graph.render(body, tools, false); }));
      if (offs) lsdPolar.wire(body, window.appTab, () => OVL.graph.render(body, tools, false)); body.querySelectorAll('[data-off=csv]').forEach(b => b.onclick = () => lsdOff.save('off-axis curves.csv', lsdOff.csv(lsdOff.last), b));
      home();
      if (old && was) { const same = id => { const a = was.find(c => c.id === id), b = out.find(c => c.id === id); return a && b && sig(a) === sig(b); };
        if (old.view && out.some(c => !c.lin && same(c.id))) GV.view = old.view; out.forEach(c => { if (same(c.id)) GV.cv[c.id] = old.cv[c.id]; }); }
      gvClamp(); out.forEach(c => bind(c, body.querySelector(`.gv-block[data-id="${c.id}"] svg`))); gvDraw(); body.querySelector('.gv-stack').scrollTop = scroll; body.scrollTop = outer;
    },
    close() { GV.panel = null; GV.charts = null; }
  };
  // v0.478 the wheel scrolls the graphs from anywhere on the screen that is not on a graph itself
  document.addEventListener('wheel', e => { if (ovlCur !== 'graph' || e.ctrlKey || e.defaultPrevented) return; const body = document.getElementById('ovl-body'), st = body && body.querySelector('.gv-stack'); if (!st) return; const sc = st.scrollHeight > st.clientHeight + 1 && getComputedStyle(st).overflowY !== 'visible' ? st : body;
    for (let n = e.target; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) { if (n === sc || n === body) break; if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && n.closest('#ovl')) return; }
    e.preventDefault(); sc.scrollTop += e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? sc.clientHeight : 1); }, { passive: false });
  // arrow keys pan; the built-in handler works on one graph, so it is replaced here
  window.addEventListener('keydown', e => { if (ovlCur !== 'graph' || e.target.closest('input') || !/^Arrow/.test(e.key) || !GV.charts) return; e.preventDefault(); e.stopPropagation();
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const v = GV.view, r = Math.log(v.f1 / v.f0) * 0.1 * (e.key === 'ArrowLeft' ? -1 : 1); v.f0 *= Math.exp(r); v.f1 *= Math.exp(r); gvClamp(); }
    else GV.charts.forEach(c => { const v = GV.cv[c.id], d = (v.y1 - v.y0) * 0.1 * (e.key === 'ArrowUp' ? 1 : -1); v.y0 += d; v.y1 += d; }); gvDraw(); }, true);
  if (typeof GT !== 'undefined') ['sealed', 'ported', 'ob', 'print', 'xo'].forEach(id => { if (GT[id] && typeof GT[id].guide === 'string') GT[id].guide += '<h3>Full screen graph</h3><p>Press the crossed arrows at the top right of the graph. The buttons beside it turn Response, Delay, Phase, Impedance, Cone travel and Port speed on and off, the same switches as on the small panel. Each one that is on gets its own graph. Zoom, drag, point to read values, and copy or download the data. On a phone with several graphs showing, swipe up or down to scroll through them, swipe sideways on a graph to move along it, and pinch to zoom.</p>'; });
  tAdd('Function', 'v401.full', 'The full screen graph window has the same curve buttons as the small panel and draws each one that is on', () => {
    const keep = window.appTab, bad = []; let was = null;
    try { window.setAppTab('sealed'); GT.sealed.s.view = GT.sealed.s.view; const p = document.querySelector('#sealed-main .g-fp'); was = Object.assign({}, C().on);
      ['resp', 'gd', 'ph', 'Z', 'xc', 'pv', 'orm', 'odi', 'omap', 'opol', 'obal'].forEach(k => { if (!!C().on[k] !== (k === 'resp')) C().toggle(k); }); GV.panel = p; openOvl('graph');
      const rail = [...document.querySelectorAll('#ovl-body .gv-rail button')]; if (rail.length !== 11 || rail.length !== p.querySelectorAll('.p2d-rail button').length) bad.push(rail.length + ' buttons');
      if (document.querySelectorAll('#ovl-body .gv-block').length !== 1) bad.push('response not alone');
      for (const k of ['gd', 'Z', 'xc']) document.querySelector(`#ovl-body .gv-rail [data-c="${k}"]`).click();
      const blocks = [...document.querySelectorAll('#ovl-body .gv-block')]; if (blocks.length !== 4) bad.push(blocks.length + ' graphs for 4 buttons'); if (blocks.some(b => !b.querySelector('svg .gv-line'))) bad.push('a graph has no curve');
      if (!/Impedance/.test(gvCsv())) bad.push('data misses a graph'); closeOvl(); }
    finally { if (was) Object.keys(was).forEach(k => { if (!!C().on[k] !== !!was[k]) C().toggle(k); }); if (ovlCur) closeOvl(); window.setAppTab(keep); }
    return res(!bad.length, bad.join(', ') || '12 buttons, 4 graphs together'); });
})();
