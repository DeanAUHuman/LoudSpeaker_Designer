/* Duet job k (30 Dec 2026): the Drivers button beside Graphs. The Response graph of a speaker type shows each driver, through its crossover or raw, and the crossover's combined sum.
   Every line is a curve the crossover step already works out (GT.xo.d: w, w2, m, u, t, sum); raw lines are the crossover step's own driver models with no parts (xoModelResp). */
(() => { const st = document.createElement('style'); st.textContent = `/* the Drivers button and its tick list: the Graphs drop-down's looks */
.p2d-has > .fp-head > .fp-gb.fp-db{display:none;} .p2d-has > .fp-head > .fp-gb.fp-db.on:not(#_){display:flex;} body.ph.ph-side.fp-min .fp-head > .fp-db:not(#_){display:none!important;}
/* on a phone upright the two buttons share the left of the bar, and the handle moves right to make room */
.p2d-has > .fp-head > .fp-gb.fp-db{margin-left:4px;} body.ph:not(.ph-side) .p2d-has:has(> .fp-head > .fp-db.on) > .fp-head > .fp-gb:not(#_){flex:0 0 auto;padding:0 8px;gap:5px;}
body.ph:not(.ph-side) .p2d-has:has(> .fp-head > .fp-db.on) > .fp-head > :is(.fp-gb,.grid-btn,.gv-open,.fp-toggle):not(#_):not(#_){flex:0 0 calc((100vw - 74px)/5);width:calc((100vw - 74px)/5);min-width:0;padding:0;gap:2px;justify-content:center;font-size:clamp(10.5px,3vw,12px);} body.ph:not(.ph-side) .p2d-has:has(> .fp-head > .fp-db.on) > .fp-grip:not(#_){left:calc((100vw - 74px)*2/5 + 15px);right:calc((100vw - 74px)*3/5 + 14px);width:auto;}
#gd-menu{position:fixed;z-index:58;box-sizing:border-box;display:flex;flex-direction:column;gap:1px;min-width:170px;padding:5px;border:1px solid var(--line);border-radius:10px;background:var(--panel);box-shadow:0 10px 30px rgba(0,0,0,.45);overflow-y:auto;overscroll-behavior:contain;} #gd-menu[hidden]{display:none;}
#gd-menu .gd-row{display:flex;align-items:center;gap:4px;padding-right:6px;}
#gd-menu button{flex:1;display:flex;align-items:center;gap:8px;height:32px;min-width:0;margin:0;padding:0 10px 0 7px;border:0;border-radius:7px;background:none;color:var(--text);font:500 13px/1 "IBM Plex Sans",system-ui,sans-serif;text-align:left;white-space:nowrap;cursor:pointer;} #gd-menu button[aria-checked=true]{background:var(--lit,var(--panel-2));} #gd-menu button:disabled{opacity:.4;cursor:default;} #gd-menu button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;}
#gd-menu i{flex:none;width:15px;height:15px;box-sizing:border-box;border:1.5px solid var(--text-dim);border-radius:4px;display:grid;place-items:center;} #gd-menu [aria-checked=true] i{background:var(--accent);border-color:var(--accent);} #gd-menu [aria-checked=true] i::after{content:"";width:7px;height:3.5px;border:solid var(--accent-ink,#fff);border-width:0 0 1.8px 1.8px;transform:translateY(-1px) rotate(-45deg);}
#gd-menu b{flex:none;width:12px;height:3px;border-radius:2px;margin-left:auto;} #gd-menu hr{width:calc(100% - 12px);margin:3px 6px;border:0;border-top:1px solid var(--line);}
@media (max-height:500px){ #gd-menu button{height:29px;} }
.fq-dv{fill:none;stroke-width:1.5;opacity:.95;} .fq-dv.dv-w{stroke:var(--good);} .fq-dv.dv-w2{stroke:var(--text-faint);} .fq-dv.dv-m{stroke:color-mix(in srgb,var(--mid-c) 97%,var(--text));} .fq-dv.dv-u{stroke:#3b82c4;} .fq-dv.dv-t{stroke:var(--copper);} .fq-dv.dv-sum{stroke:color-mix(in srgb,var(--accent) 97%,var(--text));stroke-width:2;}
`; (document.body || document.head).appendChild(st); })();

window.lsdDrivers = (() => {
  const D = {}, B = document.body, KEY = 'lsd-drivers', IDS = ['sealed', 'ported', 'ob', 'print', 'th', 'fh', 'bp'], ORDER = ['w', 'w2', 'm', 'u', 't'];
  // one colour per role, the crossover step's (the midrange and the sum a shade apart, so that the key never hides a box curve of the same colour)
  D.col = { w: 'var(--good)', w2: 'var(--text-faint)', m: 'color-mix(in srgb,var(--mid-c) 97%,var(--text))', u: '#3b82c4', t: 'var(--copper)', sum: 'color-mix(in srgb,var(--accent) 97%,var(--text))' };
  const NM = { w: 'Woofer', w2: 'Bass woofer', m: 'Midrange', u: 'Upper mid', t: 'Tweeter' };
  // ---- what is ticked: every role, Combined and Xover by default; what is unticked is kept
  let off = [], noXo = false, noSum = false; const load = v => { let o = null; try { o = JSON.parse(v || 'null'); } catch (e) {} off = o && Array.isArray(o.off) ? o.off.filter(k => ORDER.includes(k)) : []; noXo = !!(o && o.xo === false); noSum = !!(o && o.sum === false); };
  const save = () => { try { lsdLS.setItem(KEY, JSON.stringify({ off, xo: !noXo, sum: !noSum })); } catch (e) {} };
  load(lsdLS.getItem(KEY)); lsdLS.on(k => k === KEY, (k, v) => { load(v); D.repaint(); });
  D.state = () => ({ off: off.slice(), xo: !noXo, sum: !noSum });
  // ---- the crossover's own curves for this design, or why there are none
  D.ok = id => IDS.includes(id);
  D.src = id => { const one = !(FLOW.ways > 1), xd = GT.xo && GT.xo.d, why = !FLOW_XO.includes(FLOW.spk) || id !== FLOW.spk ? 'This speaker type has no crossover.' : one ? 'One driver, so there is no crossover. Add a driver to use one.' : !(xd && xd.ok && xd.net && xd.sum) ? 'No crossover fitted yet. Fit one in the Crossover step.' : '';
    return { one, xd: why ? null : xd, why }; };
  const roles = S => S.xd ? ORDER.filter(k => S.xd.net.some(n => n.key === k) && (k !== 'w2' || S.xd.w2)) : ['w'];
  const name = (S, k) => { const n = S.xd && S.xd.net.find(x => x.key === k); return n && n.drv ? n.drv : NM[k]; };
  // raw: the crossover step's driver models, each straight on the amplifier (no parts, pad, Zobel, notch or baffle-step coil), level as on the crossover step
  let rawFor = null, rawVal = null;
  D.raw = xd => { if (rawFor === xd) return rawVal; const s = Object.assign({}, GT.xo.s, { zob: false, bscL: 0, notch: false }), M = { D: xd.D, net: xd.net.map(n => Object.assign({}, n, { parts: [], pad: null, circ: null })) }, R = xoModelResp(s, M, xd.fs), B2 = { w: 'W', m: 'M', u: 'U', t: 'T' }, o = {};
    Object.keys(B2).forEach(k => { if (xd.net.some(n => n.key === k)) o[k] = R.map(r => [r.f, gDb(cAbs(r[B2[k]]) + 1e-12)]); }); rawFor = xd; rawVal = o; return o; };
  // the lines for one graph: [{ k, d, src }]
  D.lines = (id, c) => { const S = D.src(id), xo = !!S.xd && !noXo, L = []; if (!c || !c.curves || !c.curves.some(q => q.d && q.d.length)) return L;
    if (!S.xd) { if (S.one && !off.includes('w') && c.curves[0] && c.curves[0].d) L.push({ k: 'w', d: c.curves[0].d, src: 'box response' }); return L; }
    // a graph in dB SPL (horns, bandpass, Free shape): the crossover's 0 dB is the woofer's sensitivity at 2.83 V, 1 m; a graph at 1 W takes the woofer's own Re for 1 W (an estimate)
    const abs = c.ymax > 40, w1 = abs && /\b1 W\b/.test(c.title || ''), dB = abs ? S.xd.D.w.sens + 20 * Math.log10(xoOwnN(GT.xo.s, 'w')) - (w1 && S.xd.D.w.Re > 0 ? 20 * Math.log10(2.83 / Math.sqrt(S.xd.D.w.Re)) : 0) : 0, up = a => abs ? a.map(p => [p[0], p[1] + dB]) : a, raw = xo ? null : D.raw(S.xd), say = (xo ? 'crossover step' : 'crossover step, no parts') + (abs ? w1 ? ', at the woofer\'s sensitivity, 1 W from its Re (estimate)' : ', at the woofer\'s sensitivity' : '');
    roles(S).forEach(k => { if (off.includes(k)) return; const d = xo ? S.xd[k] : k === 'w2' ? null : raw[k]; if (d) L.push({ k, d: up(d), src: say }); });
    if (xo && !noSum) L.push({ k: 'sum', d: up(S.xd.sum), src: say }); return L; };
  // ---- the graph: lines go on top of what the type already draws; the axis widens to 20 kHz only when a line reaches past it
  const last = {}; let busy = false;
  D.add = (id, c, d) => { try { D.button && D.button(); } catch (e) {} if (!D.ok(id) || !c || !c.curves || c.lin || (GT[id] && GT[id].s && GT[id].s.view && GT[id].s.view !== 'resp' && GT[id].s.view !== 'modes')) return c; last[id] = { c, d };
    if (!(window.lsdCurves && lsdCurves.on.resp)) return c; const L = D.lines(id, c); if (!L.length) return c; const S = D.src(id), o = Object.assign({}, c, { curves: c.curves.slice(), legend: (c.legend || []).slice() });
    L.forEach(l => { o.curves.push({ d: l.d, cls: 'fq-dv dv-' + l.k }); o.legend.push([D.col[l.k], l.k === 'sum' ? 'Combined' : name(S, l.k)]); });
    const top = Math.max(...L.map(l => l.d.length ? l.d[l.d.length - 1][0] : 0)); if (top > o.fmax) o.fmax = Math.min(20000, top >= 19000 ? 20000 : top); if (L.some(l => l.d[0] && l.d[0][0] < o.fmin)) o.fmin = Math.max(10, Math.min(o.fmin, L[0].d[0][0]));
    const hi = Math.max(...L.flatMap(l => l.d.filter(p => p[0] >= o.fmin && p[0] <= o.fmax && isFinite(p[1])).map(p => p[1]))); if (hi > o.ymax) o.ymax = Math.min(o.ymax + 15, Math.ceil(hi / 5) * 5); o._dv = L.map(l => l.k + ':' + l.src); return o; };
  { const x0 = lsdXS.chart; lsdXS.chart = function (t, c, d) { return D.add(t, x0.apply(this, arguments), d); }; }
  // the graph again, from the type's own chart, when the crossover has changed after the type was drawn
  D.paint = id => { const t = GT[id], L = last[id], p = t && t.pane; if (!L || !p || busy) return; busy = true; try { const c = D.add(id, L.c, L.d), svg = p.querySelector('.g-svg');
      p.querySelector('.fp-title').textContent = c.title; p.querySelector('.fp-legend').innerHTML = (c.legend || []).map(([col, l]) => `<span><i style="background:${col}"></i>${l}</span>`).join(''); gChart(svg, c); if (!c.noMeas) measDraw(svg, id); try { gLegApply(p.querySelector('.g-fp')); } catch (e) {} } catch (e) { lsdLog('drivers', e); } finally { busy = false; } };
  D.repaint = () => { const id = window.appTab; if (D.ok(id)) D.paint(id); D.button(); if (at) paint(); };
  { const g0 = gRefresh; gRefresh = function (t) { const r = g0.apply(this, arguments); try { if (t === GT.xo && GT[FLOW.spk] && D.ok(FLOW.spk) && last[FLOW.spk]) D.paint(FLOW.spk); } catch (e) { lsdLog('drivers', e); } return r; }; }
  // ---- the button beside Graphs, on the Response graph of a speaker type
  const menu = document.createElement('div'); menu.id = 'gd-menu'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Drivers to show'); B.appendChild(menu); let at = null;
  const btns = []; IDS.forEach(id => { const h = GT[id] && GT[id].pane && GT[id].pane.querySelector('.g-fp > .fp-head'); if (!h) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'fp-gb fp-db'; b.innerHTML = 'Drivers<i></i>'; b.dataset.t = id; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', e => { e.stopPropagation(); if (at && at.b === b) D.shut(); else D.open(b); }); const g = h.querySelector(':scope > .fp-gb:not(.fp-db)'); if (g) g.after(b); else h.prepend(b); btns.push(b); });
  D.button = () => btns.forEach(b => { const id = b.dataset.t, p = b.closest('.g-fp'), v = GT[id].s && GT[id].s.view, on = D.ok(id) && window.lsdCurves && !!lsdCurves.on.resp && !(p && (p.classList.contains('p2d-own') || p.classList.contains('p2d-cover'))) && (!v || v === 'resp' || v === 'modes'); if (b.classList.contains('on') !== on) b.classList.toggle('on', on); if (!on && at && at.b === b) D.shut(); });
  const row = (k, txt, on, dis, col, tip) => `<div class="gd-row"><button type="button" role="menuitemcheckbox" data-k="${k}" aria-checked="${on && !dis}"${dis ? ' disabled' : ''}><i></i>${escH(txt)}${col ? `<b style="background:${col}"></b>` : ''}</button>${tip ? `<span class="tip" tabindex="0" data-tip="${escH(tip)}">i</span>` : ''}</div>`;
  const paint = () => { if (!at) return; const id = at.b.dataset.t, S = D.src(id), k0 = document.activeElement && menu.contains(document.activeElement) ? document.activeElement.dataset.k : '', xo = !!S.xd && !noXo;
    menu.innerHTML = roles(S).map(k => row(k, name(S, k), !off.includes(k), !S.xd && !S.one || k === 'w2' && !xo, D.col[k])).join('') + row('sum', 'Combined', !noSum, !xo, D.col.sum) + '<hr>' + row('xo', 'Xover', !noXo, !S.xd, '', S.why);
    if (k0) { const b = menu.querySelector(`[data-k="${k0}"]`); if (b && !b.disabled) b.focus({ preventScroll: true }); } };
  D.shut = () => { if (!at) return; at.b.setAttribute('aria-expanded', 'false'); at = null; menu.hidden = true; };
  D.open = b => { if (window.lsdPhone) lsdPhone.shut(); D.shut(); at = { b }; paint(); menu.hidden = false; b.setAttribute('aria-expanded', 'true'); menu.style.maxHeight = ''; const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, r = b.getBoundingClientRect(), W = innerWidth, h = innerHeight, mh = menu.offsetHeight, under = h - r.bottom - 10, over = r.top - 10, down = mh <= under || under >= over;
    menu.style.maxHeight = Math.floor(down ? under : over) + 'px'; menu.style.left = Math.max(5, Math.min(r.left, W - menu.offsetWidth - 5)) / z + 'px'; menu.style.top = (down ? r.bottom + 5 : Math.max(5, r.top - 5 - Math.min(mh, over))) / z + 'px'; };
  D.set = (k, v) => { if (k === 'xo') noXo = !v; else if (k === 'sum') noSum = !v; else { off = off.filter(x => x !== k); if (!v) off.push(k); } save(); D.repaint(); };
  menu.addEventListener('click', e => { const m = e.target.closest('button'); if (!m || !at || m.disabled) return; e.stopPropagation(); D.set(m.dataset.k, m.getAttribute('aria-checked') !== 'true'); });
  document.addEventListener('pointerdown', e => { if (at && !menu.contains(e.target) && !at.b.contains(e.target) && !(e.target.closest && e.target.closest('#lsd-pop'))) D.shut(); }, true); window.addEventListener('resize', () => D.shut());
  document.addEventListener('keydown', e => { if (at && e.key === 'Escape') { e.stopPropagation(); const b = at.b; D.shut(); b.focus(); } }, true);
  { const o = window.lsdPhone && lsdPhone.open; if (o) lsdPhone.open = function () { D.shut(); return o.apply(this, arguments); }; }
  { const t = window.setAppTab; window.setAppTab = function () { D.shut(); const r = t.apply(this, arguments); D.button(); return r; }; }
  // the Response switch and the solvers' own plot are set by the graph panel: follow them
  if (window.MutationObserver) { const mo = new MutationObserver(() => D.button()); btns.forEach(b => { const p = b.closest('.g-fp'); if (p) mo.observe(p, { attributes: true, attributeFilter: ['class'] }); const r = p && p.querySelector(':scope > .p2d-rail'); if (r) mo.observe(r, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); }); }
  D.menu = menu; D.paintMenu = paint; D.button(); return D;
})();
