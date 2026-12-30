
/* v0.413: graph register and trust labels (tap to open), wiring tests, smoothing, auto-optimise */
(function () {
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(lsdLS.getItem(k)); lsdLS.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  // ---- the register: for each graph, what it uses, what it ignores, what it assumes, and what it has been checked against ----
  // A label can never claim more than the evidence: nothing is checked against an outside source yet, so every graph says Modelled only.
  const LABELS = { model: 'Modelled only', est: 'Estimate', ref: 'Reference-checked', meas: 'Measured-checked', none: 'Not registered' };
  const NOTHING = 'Nothing yet';
  const LUMPED = ['Driver data', 'Box volume and tuning', 'High-pass filter, if set'];
  const LUMPED_NO = ['Baffle size and driver position (these shape the on-axis response graph only)', 'Edge roundover (response graph only)'];
  const REG = {
    xo: { resp: { label: 'model', uses: ['Crossover frequency and filter type', 'Woofer and tweeter position on the baffle', 'Baffle width and edge roundover', 'Driver electrical data'], ignores: [], assumes: ['Edge diffraction from edge sources (Vanderkooy / Holland) on a flat baffle'], checked: NOTHING },
          curves: { label: 'model', uses: ['Filter type, frequencies and driver electrical data (the circuit solve)', 'Driver position on the baffle'], ignores: [], assumes: ['The crossover is solved as a circuit'], checked: NOTHING } },
    sealed: { resp: { label: 'model', uses: ['Driver data and box volume', 'Driver height on the baffle', 'Edge roundover', 'High-pass filter, if set'], ignores: [], assumes: ['Lumped box model, baffled-piston radiation, Vanderkooy edge diffraction'], checked: NOTHING },
              curves: { label: 'model', uses: LUMPED, ignores: LUMPED_NO, assumes: ['Lumped small-signal model'], checked: NOTHING } },
    ported: { resp: { label: 'model', uses: ['Driver data, box volume, tuning and port leakage (Ql)', 'Driver height on the baffle', 'Edge roundover'], ignores: [], assumes: ['4th-order vented box (Thiele / Small), Vanderkooy edge diffraction'], checked: 'One real system: the House Party Speaker woofer, swept at 1 m in a room (level matched, 40-500 Hz, RMS about 2.6 dB). One system in one room, so it stays Modelled only.' },
              curves: { label: 'model', uses: LUMPED, ignores: LUMPED_NO, assumes: ['Lumped small-signal model'], checked: 'One real system: the House Party Speaker DATS impedance (box resonances within 1 Hz of the measurement with the port as built; peak heights match with Ql about 30).' } },
    ob: { resp: { label: 'model', uses: ['Driver data', 'Driver height and offset', 'Baffle size and shape, wings, bottom plate', 'Dipole cancellation from the ways to the edge, 32 rays'], ignores: [], assumes: ['Dipole cancellation from the edge waves; bass level from the baffle solve'], checked: NOTHING },
          curves: { label: 'model', uses: ['Driver data'], ignores: ['Baffle size, shape and driver position'], assumes: ['Lumped small-signal model'], checked: NOTHING } },
    print: { resp: { label: 'model', uses: ['Box size and shape, driver data, vent', 'Wall thickness'], ignores: ['Spiral curl, bends and outside shape (unconfirmed: read from the code, not yet run)', 'Diffraction for vented enclosures (unconfirmed: read from the code)'], assumes: ['Spiral: line length, area, damping and mouth. Horns: a 1D radius profile'], checked: NOTHING },
             curves: { label: 'model', uses: LUMPED, ignores: LUMPED_NO, assumes: ['Lumped small-signal model'], checked: NOTHING } },
    solver: { label: 'model', uses: ['Driver data, box volume, line or port', 'Driver height'], ignores: ['Sideways driver position (unconfirmed: read from the code, not yet run)', 'Edge roundover (unconfirmed: the box is sharp-edged)'], assumes: ['Finite elements inside the box, then BEM; beta'], checked: NOTHING }
  };
  const NONE = { label: 'none', uses: ['This graph has not been through the wiring test yet'], ignores: [], assumes: [], checked: NOTHING };
  const OFFREG = { label: 'model', uses: ['The solved sound in every direction', 'The crossover and the level of each driver'], ignores: ['The way a real cone or dome breaks up'], assumes: ['Each cone is a flat piston', 'Angles and groups of ANSI/CTA-2034-A for In room and Directivity'], checked: NOTHING };
  const entry = ch => { const t = window.appTab, R = REG[t]; if (/^(orm|odi|omap|opol|obal)$/.test(ch && ch.id || '')) return OFFREG; if (/\((2D|3D)\)/.test(ch && ch.title || '')) return REG.solver; return R ? (ch && ch.id === 'resp' ? R.resp : R.curves) : NONE; };
  window.lsdTrust = { REG, LABELS, entry };

  // ---- tap-to-open label beside each graph title ----
  let pop = null, popBtn = null;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function closeReg() { if (pop) pop.hidden = true; if (popBtn) popBtn.setAttribute('aria-expanded', 'false'); popBtn = null; }
  function openReg(btn, e) {
    if (!pop) { pop = document.createElement('div'); pop.id = 'gv-reg'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'What this graph rests on'); document.body.appendChild(pop); }
    if (popBtn === btn && !pop.hidden) { closeReg(); return; }
    const list = a => a.length ? a.map(x => `<div>${esc(x)}</div>`).join('') : '<div class="dim">Nothing known</div>';
    pop.innerHTML = `<div class="gr-h"><strong>${esc(e.title)}</strong><button type="button" class="gr-x" aria-label="Close">&#10005;</button></div>`
      + `<b>Uses</b>${list(e.uses)}<b>Ignores</b>${e.ignores.length ? e.ignores.map(x => `<div class="bad">${esc(x)}</div>`).join('') : '<div class="dim">Nothing known</div>'}<b>Assumes</b>${list(e.assumes)}<b>Checked against</b><div>${esc(e.checked)}</div>`;
    pop.hidden = false; popBtn = btn; btn.setAttribute('aria-expanded', 'true');
    pop.querySelector('.gr-x').onclick = closeReg;
    if (window.innerWidth > 700) { const r = btn.getBoundingClientRect(), w = Math.min(300, window.innerWidth - 16); pop.style.width = w + 'px'; pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px'; pop.style.top = Math.min(r.bottom + 6, window.innerHeight - pop.offsetHeight - 8) + 'px'; pop.style.right = pop.style.bottom = 'auto'; }
    else { pop.style.width = pop.style.left = pop.style.top = pop.style.right = pop.style.bottom = ''; }
  }
  document.addEventListener('pointerdown', ev => { if (pop && !pop.hidden && !ev.target.closest('#gv-reg, .gv-trust')) closeReg(); }, true);
  window.addEventListener('keydown', ev => { if (ev.key === 'Escape' && pop && !pop.hidden) { ev.stopPropagation(); ev.preventDefault(); closeReg(); } }, true);

  // ---- smoothing: fractional-octave power average of the dB curves in the full screen graph window ----
  const SM = [['0', 'Off'], ['24', '1/24 oct'], ['12', '1/12 oct'], ['6', '1/6 oct'], ['3', '1/3 oct']];
  const smN = () => { const v = store('lsd-smooth'); return SM.some(o => o[0] === String(v)) ? +v : 0; };
  function smooth(pts, n) {
    if (!n || pts.length < 3) return pts;
    const u = pts.map(p => Math.log2(p[0])), w = pts.map((p, i) => Math.max(((i < pts.length - 1 ? u[i + 1] : u[i]) - (i ? u[i - 1] : u[i])) / 2, 1e-9)), half = 0.5 / n, out = []; let lo = 0, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      while (u[lo] < u[i] - half - 1e-12) lo++; while (hi < pts.length && u[hi] <= u[i] + half + 1e-12) hi++;
      let s = 0, ws = 0; for (let j = lo; j < hi; j++) { s += w[j] * Math.pow(10, pts[j][1] / 10); ws += w[j]; }
      out.push([pts[i][0], 10 * Math.log10(s / ws)]);
    }
    return out;
  }
  window.lsdSmooth = smooth;
  const gvDraw0 = gvDraw;
  gvDraw = function () {
    try { const on = !!document.querySelector('#ovl-body .gv-sm'), n = on ? smN() : 0;
      (GV.charts || []).forEach(ch => { if (ch.lin || ch.yu !== 'dB') return;
        if (n && ch.areas && ch.areas.length) { ch._areas = ch.areas; ch.areas = []; } else if (!n && ch._areas) { ch.areas = ch._areas; ch._areas = null; }
        ch.series.forEach(s => { if (s.z || s.beam) return; if (!s.raw) s.raw = s.pts; if (s._n !== n) { s.pts = smooth(s.raw, n); s._n = n; } }); });
    } catch (e) { if (window.lsdLog) lsdLog('smoothing', e); }
    return gvDraw0.apply(this, arguments);
  };

  function decorate(body) {
    const charts = GV.charts || [];
    body.querySelectorAll('.gv-block').forEach(b => {
      const h = b.querySelector('h4'); if (!h || h.querySelector('.gv-trust')) return;
      const ch = charts.find(c => c.id === b.dataset.id) || { id: b.dataset.id, title: h.textContent }, e = entry(ch), t = document.createElement('button');
      t.type = 'button'; t.className = 'gv-trust ' + e.label; t.setAttribute('aria-haspopup', 'dialog'); t.setAttribute('aria-expanded', 'false');
      t.innerHTML = esc(LABELS[e.label]) + ' <span aria-hidden="true">&#9432;</span>'; t.title = 'Tap to see what this graph uses, ignores and assumes';
      t.addEventListener('click', ev => { ev.stopPropagation(); openReg(t, Object.assign({ title: (h.firstChild && h.firstChild.textContent || ch.title || 'Graph').trim() }, e)); });
      h.appendChild(t);
    });
    const rail = body.querySelector('.gv-rail');
    if (rail && !rail.querySelector('.gv-sm')) {
      const l = document.createElement('label'); l.className = 'gv-sm'; l.innerHTML = '<span>Smoothing</span><select aria-label="Smoothing">' + SM.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('') + '</select>';
      const sel = l.querySelector('select'); sel.value = String(smN());
      sel.addEventListener('change', () => { store('lsd-smooth', +sel.value); if (GV.charts) gvDraw(); });
      rail.appendChild(l);
    }
  }
  const render0 = OVL.graph.render;
  OVL.graph.render = function (body, tools, first) { render0.call(this, body, tools, first); try { decorate(body); } catch (e) { if (window.lsdLog) lsdLog('trust label', e); } };
  const close0 = OVL.graph.close; OVL.graph.close = function () { closeReg(); if (close0) close0.call(this); };

  // ---- wiring: change a setting, see which graph moves ----
  // resp = the small response graph, drawn from the design; curves = Delay, Phase, Impedance, Cone travel and Port speed.
  const val = (cur, v) => typeof v === 'function' ? v(cur) : v;
  function probe(tab, change, where, pre) {
    const t = GT[tab]; if (!t) return { err: 'no tab ' + tab };
    const keep = JSON.parse(JSON.stringify(t.s)), was = window.appTab; let a, b, err = '';
    const grab = () => { try { gRefresh(t); } catch (e) { err = 'refresh: ' + e.message; } clearTimeout(t.timer); try { gDraw(t); } catch (e) { err = 'draw: ' + e.message; }
      if (where === 'resp') { const p = document.querySelector('#' + tab + '-main .g-fp'); return p ? [...p.querySelectorAll('svg path')].map(x => x.getAttribute('d')).join(';') : ''; }
      try { return JSON.stringify(window.lsdCurves.data(), (k, v) => typeof v === 'number' ? +v.toFixed(3) : v); } catch (e) { return 'ERR ' + e.message; } };
    try {
      window.setAppTab(tab); if (pre) pre(t);
      const miss = Object.keys(change).filter(k => !(k in t.s)); if (miss.length) return { err: 'no such setting ' + miss };
      a = grab(); const k1 = JSON.parse(JSON.stringify(t.s)); Object.keys(change).forEach(k => { t.s[k] = val(t.s[k], change[k]); }); b = grab(); Object.assign(t.s, k1);
    } finally { Object.assign(t.s, keep); try { grab(); } catch (e) {} window.setAppTab(was); }
    if (!a) return { err: err || 'no graph' };
    const n = s => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), x = n(a), y = n(b); if (x.length !== y.length) return { moved: true, by: 99 };
    let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - y[i])); return { moved: m > 0.05, by: m };
  }
  const custom = t => { t.s.posMode = 'custom'; posInit(t === GT.sealed ? 'sealed' : 'ported'); };
  const up = d => v => v + d, mul = k => v => v * k;
  // [tab, graph, setting(s), what the user does, expected: 'moves' or 'ignored' (then the register must say so)]
  const WIRE = [
    ['xo', 'resp', { f1: 3000 }, 'Crossover frequency', 'moves'], ['xo', 'resp', { type: 'LR2' }, 'Filter type', 'moves'], ['xo', 'resp', { wY: up(-100) }, 'Woofer moved up or down', 'moves'],
    ['xo', 'resp', { tY: up(60) }, 'Tweeter moved up or down', 'moves'], ['xo', 'resp', { tX: up(80) }, 'Tweeter moved sideways', 'moves'], ['xo', 'resp', { edgeR: 30 }, 'Baffle edge roundover', 'moves'], ['xo', 'resp', { bafW: 400 }, 'Baffle width', 'moves'],
    ['xo', 'curves', { f1: 3000 }, 'Crossover frequency (circuit curves)', 'moves'], ['xo', 'curves', { wY: up(-100) }, 'Woofer moved (circuit curves)', 'moves'],
    ['sealed', 'resp', { edgeR: 30 }, 'Baffle edge roundover', 'moves'], ['sealed', 'resp', { wPY: up(120) }, 'Woofer moved up or down', 'moves', custom], ['sealed', 'resp', { hpf: 110 }, 'High-pass filter', 'moves'],
    ['sealed', 'curves', { Vas: mul(1.5) }, 'Driver Vas', 'moves'], ['sealed', 'curves', { edgeR: 30 }, 'Baffle edge roundover (curves)', 'ignored'],
    ['ported', 'resp', { edgeR: 30 }, 'Baffle edge roundover', 'moves'], ['ported', 'resp', { wPY: up(120) }, 'Woofer moved up or down', 'moves', custom], ['ported', 'resp', { Ql: 3 }, 'Port leakage Ql', 'moves'],
    ['ported', 'curves', { Fb: mul(1.3) }, 'Port tuning Fb', 'moves'], ['ported', 'curves', { Ql: 3 }, 'Port leakage Ql (curves)', 'moves'],
    ['ob', 'resp', { y: mul(0.7) }, 'Driver moved up', 'moves'], ['ob', 'resp', { x: 100 }, 'Driver moved sideways', 'moves'], ['ob', 'resp', { W: 600 }, 'Baffle width', 'moves'], ['ob', 'curves', { Fs: mul(1.3) }, 'Driver Fs', 'moves']
  ];
  window.lsdWire = { WIRE, probe };
  ['xo', 'sealed', 'ported', 'ob'].forEach(tab => tAdd('Function', 'v413.wire.' + tab, tab + ': changing each setting moves the graph it should, and a graph that ignores a setting says so in its register', () => {
    const bad = [], rows = WIRE.filter(w => w[0] === tab);
    rows.forEach(([, where, ch, what, expect, pre]) => {
      const r = probe(tab, ch, where, pre); if (r.err) { bad.push(what + ': ' + r.err); return; }
      if (expect === 'moves' && !r.moved) bad.push(what + ' does not move the ' + where + ' graph');
      if (expect === 'ignored') { if (r.moved) bad.push(what + ' now moves the graph: update the register'); else if (!(REG[tab][where].ignores || []).some(x => x.toLowerCase().includes(Object.keys(ch)[0] === 'edgeR' ? 'roundover' : Object.keys(ch)[0] === 'Ql' ? 'leakage' : 'position'))) bad.push(what + ' is ignored but the register does not say so'); }
    });
    return res(!bad.length, bad.join('; ') || rows.length + ' settings behave as registered', '#' + tab + '-main .g-fp');
  }));
  tAdd('Structure', 'v413.register', 'Every graph with a wiring test has a register entry with a valid label, what it uses and what it was checked against', () => {
    const bad = [];
    Object.keys(REG).forEach(k => ['resp', 'curves'].concat(k === 'solver' ? [] : []).forEach(w => { const e = k === 'solver' ? REG.solver : REG[k][w]; if (k === 'solver' && w === 'curves') return; if (!e) { bad.push(k + '.' + w + ' missing'); return; }
      if (!LABELS[e.label]) bad.push(k + ' label'); if (!e.uses.length) bad.push(k + '.' + w + ' uses nothing'); if (!e.checked) bad.push(k + ' checked'); if (e.label !== 'model' && e.checked === NOTHING) bad.push(k + ' claims more than it was checked against'); }));
    ['xo', 'sealed', 'ported', 'ob'].forEach(t => { if (!WIRE.some(w => w[0] === t)) bad.push(t + ' has no wiring test'); });
    return res(!bad.length, bad.join('; ') || Object.keys(REG).length + ' graphs registered; none claims a check it has not had');
  });
  tAdd('Function', 'v413.label', 'Every graph in the full screen window has a Modelled only label; tapping it opens the register and the cross closes it', () => {
    const keep = window.appTab, bad = []; let was = null;
    try { window.setAppTab('sealed'); was = Object.assign({}, window.lsdCurves.on); ['resp', 'gd', 'ph', 'Z', 'xc', 'pv'].forEach(k => { if (!!window.lsdCurves.on[k] !== (k === 'resp' || k === 'Z')) window.lsdCurves.toggle(k); });
      GV.panel = document.querySelector('#sealed-main .g-fp'); openOvl('graph');
      const tb = [...document.querySelectorAll('#ovl-body .gv-block .gv-trust')], bl = document.querySelectorAll('#ovl-body .gv-block');
      if (!tb.length || tb.length !== bl.length) bad.push(tb.length + ' labels for ' + bl.length + ' graphs');
      if (tb[0]) { if (!/Modelled only/.test(tb[0].textContent)) bad.push('label text'); tb[0].click(); const p = document.getElementById('gv-reg');
        if (!p || p.hidden) bad.push('register did not open'); else { if (!/Uses/.test(p.textContent) || !/Checked against/.test(p.textContent)) bad.push('register is missing rows'); const r = p.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1) bad.push('register runs off the screen'); p.querySelector('.gr-x').click(); if (!p.hidden) bad.push('cross does not close it'); } }
      closeOvl(); }
    finally { if (was) Object.keys(was).forEach(k => { if (!!window.lsdCurves.on[k] !== !!was[k]) window.lsdCurves.toggle(k); }); if (ovlCur) closeOvl(); window.setAppTab(keep); }
    return res(!bad.length, bad.join(', ') || 'label, register and close work', '#ovl-body');
  });
  tAdd('Maths', 'v413.smooth', 'Smoothing is a fractional-octave power average: flat stays flat, a narrow dip shrinks, a wider window smooths more, Off changes nothing', () => {
    const f = [], flat = [], dip = []; for (let i = 0; i <= 480; i++) { const x = 20 * Math.pow(1000, i / 480); f.push(x); flat.push([x, 3]); dip.push([x, Math.abs(Math.log2(x / 1000)) < 0.02 ? -20 : 0]); }
    const a = smooth(flat, 6), b = smooth(dip, 12), c = smooth(dip, 3), mid = d => d[Math.round(480 * Math.log(1000 / 20) / Math.log(1000))][1];
    const one = smooth([[100, 0], [200, 0], [400, 0]], 0), e = Math.abs(smooth([[100, 10], [110, 10], [120, 10]], 3)[1][1] - 10);
    const bad = []; if (Math.max(...a.map(p => Math.abs(p[1] - 3))) > 1e-9) bad.push('flat curve changed'); if (!(mid(b) > -20 + 1)) bad.push('dip not smoothed'); if (!(mid(c) > mid(b))) bad.push('wider window does not smooth more'); if (one[1][1] !== 0 || e > 1e-9) bad.push('Off or constant changed');
    if (!(mid(c) < 0 && mid(c) > -20)) bad.push('smoothed dip out of range'); return res(!bad.length, bad.join('; ') || 'dip -20 dB becomes ' + mid(b).toFixed(1) + ' (1/12) and ' + mid(c).toFixed(1) + ' (1/3)');
  });
  tAdd('Function', 'v413.smoothui', 'The smoothing selector is in the graph rail, changes the drawn curve and is remembered', () => {
    const keep = window.appTab, was = store('lsd-smooth'), bad = [];
    try { window.setAppTab('sealed'); GV.panel = document.querySelector('#sealed-main .g-fp'); openOvl('graph'); const sel = document.querySelector('#ovl-body .gv-rail .gv-sm select');
      if (!sel) bad.push('no selector in the rail'); else { sel.value = '0'; sel.dispatchEvent(new Event('change')); const raw = JSON.stringify(GV.charts[0].series[0].pts);
        sel.value = '3'; sel.dispatchEvent(new Event('change')); if (JSON.stringify(GV.charts[0].series[0].pts) === raw) bad.push('1/3 oct left the curve unchanged'); if (store('lsd-smooth') !== 3) bad.push('choice not remembered');
        sel.value = '0'; sel.dispatchEvent(new Event('change')); if (JSON.stringify(GV.charts[0].series[0].pts) !== raw) bad.push('Off does not give the raw curve back'); }
      closeOvl(); }
    finally { store('lsd-smooth', was || 0); if (ovlCur) closeOvl(); window.setAppTab(keep); }
    return res(!bad.length, bad.join(', ') || 'selector works', '#ovl-body .gv-sm');
  });
  tAdd('Visual', 'v413.compact', 'On a computer the curve buttons are compact; on a phone they stay tall enough to tap', () => {
    const bad = []; try { window.setAppTab('sealed'); GV.panel = document.querySelector('#sealed-main .g-fp'); openOvl('graph'); const b = document.querySelector('#ovl-body .gv-rail button'); if (!b) bad.push('no buttons'); else { const h = b.getBoundingClientRect().height; const ui = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1; if (innerWidth > 700 && h > 22 * ui) bad.push('button ' + h + ' px tall'); if (innerWidth <= 700 && h < 21.5) bad.push('button smaller than the phone size (' + h + ' px)'); } closeOvl(); } finally { if (ovlCur) closeOvl(); }
    return res(!bad.length, bad.join(', ') || 'ok at ' + innerWidth + ' px', '#ovl-body .gv-rail');
  });

  // ---- auto-optimise: a switch on the Optimise button; after a change settles, Optimise runs again ----
  const AO = { on: store('lsd-autoopt') === true, snap: '', since: Date.now(), lastRun: '', wait: true, spk: '' };
  const aoDecide = o => !!(o.on && !o.busy && !o.done && o.snap !== o.lastRun && o.now - o.since >= o.hold);
  ['pointerdown', 'keydown', 'input', 'change', 'click', 'wheel'].forEach(k => document.addEventListener(k, () => { AO.wait = false; }, { capture: true, passive: true }));
  const sw = () => document.querySelector('#run-bar .rb-oauto input');
  const tick = now => { if (window.lsdGfx && lsdGfx.busy()) return;
    try { const s = sw(); if (s && s.checked !== AO.on && document.activeElement !== s) s.checked = AO.on;
      if (!AO.on || typeof FLOW === 'undefined' || !FLOW.ready) return; const scope = flowScope(); if (scope[0] === 'meh' || scope[0] === 'room') return;
      const snap = scope.map(optSnap).join('|'); if (AO.spk !== scope[0]) { AO.spk = scope[0]; AO.wait = true; } if (AO.wait) { AO.snap = AO.lastRun = snap; AO.since = now; return; } if (snap !== AO.snap) { AO.snap = snap; AO.since = now; }
      if (aoDecide({ on: AO.on, busy: OPT_BUSY, done: optState().done, snap, lastRun: AO.lastRun, since: AO.since, now, hold: 1200 })) { AO.lastRun = snap; optRun(); const after = flowScope().map(optSnap).join('|'); AO.lastRun = after; AO.snap = after; AO.since = now; }
    } catch (e) { if (window.lsdLog) lsdLog('auto optimise', e); }
  };
  window.lsdAutoOpt = { AO, aoDecide, tick }; setInterval(() => tick(Date.now()), 300);
  document.addEventListener('change', ev => { const s = ev.target; if (s && s.matches && s.matches('#run-bar .rb-oauto input')) { AO.on = s.checked; AO.lastRun = ''; AO.wait = false; AO.since = 0; try { const c = flowScope(); AO.spk = c[0]; AO.snap = c.map(optSnap).join('|'); } catch (e) {} store('lsd-autoopt', AO.on); } });
  tAdd('Function', 'v413.autoopt', 'Optimise has an AUTO switch: it is remembered, it only runs after a change has settled, never while busy, never twice for the same design', () => {
    const bad = [], s = sw(), d = aoDecide, base = { on: true, busy: false, done: false, snap: 'b', lastRun: 'a', since: 0, now: 2000, hold: 1200 };
    if (!s) bad.push('no switch in the bar'); if (!d(base)) bad.push('does not run when it should'); if (d(Object.assign({}, base, { on: false }))) bad.push('runs while off'); if (d(Object.assign({}, base, { busy: true }))) bad.push('runs while busy');
    if (d(Object.assign({}, base, { done: true }))) bad.push('runs when already optimised'); if (d(Object.assign({}, base, { snap: 'a' }))) bad.push('runs twice for one design'); if (d(Object.assign({}, base, { now: 500 }))) bad.push('runs before the change settles');
    return res(!bad.length, bad.join(', ') || 'switch present; decision rule holds', '#run-bar .rb-oauto');
  });

  // ---- guide and maths text for the tabs with the full screen graph ----
  ['sealed', 'ported', 'ob', 'print', 'xo'].forEach(id => { const t = GT[id]; if (!t) return;
    if (typeof t.guide === 'string') t.guide += '<h3>Label, smoothing and AUTO</h3><p>Every graph in the full screen window carries a <b>Modelled only</b> label. Tap it to see what that graph uses, what it ignores, what it assumes and what it has been checked against (nothing yet, so no graph claims more than that). <b>Smoothing</b> (bottom of the buttons) averages the dB curves over 1/24, 1/12, 1/6 or 1/3 octave; Off shows the raw curve. It only changes what is drawn and exported from that window. The <b>AUTO</b> switch on the Optimise button runs Optimise again about a second after you stop changing the design; Undo still puts the design back.</p>';
    if (typeof t.maths === 'function') { const m0 = t.maths; t.maths = (d, s) => m0(d, s) + '<div class="mth"><h4>Smoothing (graph window)</h4><div class="formula">L<sub>smooth</sub>(f) = 10·log₁₀( ∫ 10<sup>L(f′)/10</sup> dlog f′ / ∫ dlog f′ ),  |log₂(f′/f)| ≤ 1/(2n)</div><p>A power average over a window of 1/n octave centred on each frequency (n = 24, 12, 6 or 3). It is applied to dB curves only (not delay, phase, impedance or the shaded area) and changes only what the window draws and exports.</p></div>'; } });
})();
