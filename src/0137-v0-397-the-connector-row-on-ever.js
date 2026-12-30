
/* v0.397: the Connector row on every driver under Type. */
(function () {
  const ROLE = { t: 'T', m: 'M', u: 'U', w: 'W', b: 'B' }, NAME = { B: 'Bass woofer', T: 'Tweeter', M: 'Midrange', U: 'Upper midrange', W: 'Woofer' };
  const hz = f => f >= 1000 ? +(f / 1000).toFixed(2) + ' kHz' : Math.round(f) + ' Hz';
  const TY = [['BW2', 'BW 2nd'], ['LR2', 'LR 2nd'], ['BW3', 'BW 3rd'], ['LR4', 'LR 4th']];
  function xoverLabel(s, K) { const fw = xoFw(s), fh = xoFmHi(s); return (xoSeries(s) ? 'Series 1st' : s.type) + ' @ ' + (K === 'W' ? hz(fw) : K === 'T' ? hz(s.f1) : K === 'M' ? hz(fw) + ' to ' + hz(fh) : hz(s.f2) + ' to ' + hz(s.f1)); }
  const OPEN = new Set(), TYN = { BW2: 'BW 2nd', LR2: 'LR 2nd', BW3: 'BW 3rd', LR4: 'LR 4th' };
  const xKeys = (s, K) => K === 'W' ? [s.ways === 4 ? 'f3' : s.ways === 3 ? 'f2' : 'f1'] : K === 'T' ? ['f1'] : K === 'M' ? [s.ways === 4 ? 'f3' : 'f2', s.ways === 4 ? 'f2' : 'f1'] : ['f2', 'f1'];
  function value(s, K) { const c = xoConOf(s, K); if (window.xoWiredK && window.xoWiredK(s, K)) return 'Custom'; if (c === 'none') return 'None (direct)'; if (c === 'custom') return 'Custom ' + s['con' + K + 'T'] + ' @ ' + hz(s['con' + K + 'F']); return xoverLabel(s, K); }
  function tag(s, K) { if (K === 'B') return xoWired(s, 'w2') ? 'Custom' : (xoHOrd(s) === 1 ? 'LP_1st' : 'LP_LR2') + ' @ ' + hz(s.f5); const c = xoConOf(s, K); if (window.xoWiredK && window.xoWiredK(s, K)) return 'Custom'; if (c === 'none') return 'None'; return (K === 'W' ? 'LP_' : K === 'T' ? 'HP_' : 'BP_') + (c === 'custom' ? s['con' + K + 'T'] : xoSeries(s) ? '1st' : s.type); }
  function linkHtml(s, K) { return `<div class="xo-head xo-link" role="button" tabindex="0" data-xok="${K}" data-go="xo" title="Open the Crossover step" aria-label="${NAME[K]} crossover ${tag(s, K)}: open the Crossover step"><span class="xo-lab">Xover${K === 'B' ? '<i class="xo-half" title="Baffle-step driver: a low-pass at the baffle step and nothing else">.5</i>' : ''}</span><span class="xo-val">${tag(s, K)}</span><span class="chev xo-chev">▾</span></div>`; }
  function html(s, K) {
    if (window.appTab !== 'xo' || K === 'B') return linkHtml(s, K);
    const c = xoConOf(s, K), opt = (v, l, on) => `<option value="${v}"${on ? ' selected' : ''}>${l}</option>`;
    const row = (l, ctl) => `<div class="field"><div class="field-row"><label>${l}</label>${ctl}</div></div>`;
    const sel = (attr, k, cur, label, cls) => `<select ${attr}="${k}" class="${cls || ''}" aria-label="${NAME[K]} ${label}">${TY.map(x => opt(x[0], TYN[x[0]], cur === x[0])).join('')}</select>`;
    const num = (attr, k, l, cur) => row(l, `<input type="text" inputmode="numeric" ${attr}="${k}" value="${cur}" aria-label="${NAME[K]} ${l}">`);
    const two = s.ways === 2 && !s.half && (K === 'W' || K === 'T'), ser = xoSeries(s);
    let body = row('Connection', `<select class="xo-consel" data-con="con${K}" aria-label="${NAME[K]} xover">${opt('none', 'None (direct to amp)', c === 'none')}${opt('xo', 'Crossover', c === 'xo')}${opt('custom', 'Custom', c === 'custom')}</select>`);
    if (two) body = row('Wiring', `<select data-xo="xoWire" aria-label="${NAME[K]} wiring">${opt('parallel', 'Parallel', !ser)}${opt('series', 'Series', ser)}</select>`) + `<div class="xo-note">${ser ? 'Series: the woofer and tweeter share one current in a chain (1st order, 6 dB per octave). Few parts, but keep the crossover high.' : 'Parallel: each driver has its own filter from the amplifier.'} One setting for both drivers.</div>` + body;
    const names = K === 'W' ? ['Low-pass Hz'] : K === 'T' ? ['High-pass Hz'] : ['From Hz', 'To Hz'];
    if (c === 'xo') body += (ser ? '' : row('Filter', sel('data-xo', 'type', s.type, 'filter'))) + xKeys(s, K).map((k, i) => num('data-xo', k, names[i], s[k])).join('');
    if (c === 'custom') body += row('Filter', sel('data-con', 'con' + K + 'T', s['con' + K + 'T'], 'filter')) + names.map((n, i) => num('data-con', 'con' + K + 'F' + (i ? '2' : ''), n, s['con' + K + 'F' + (i ? '2' : '')])).join('');
    if (K === 'T' && c === 'none') body += '<div class="xo-warn">A tweeter wired straight to the amp gets the bass too and can burn out.</div>';
    const open = OPEN.has(K);
    if (window.xoConExtra) body += window.xoConExtra(s, K);
    return `<div class="xo-head" role="button" tabindex="0" aria-expanded="${open}" data-xok="${K}"><span class="xo-lab">Xover</span><span class="xo-val">${value(s, K)}</span><span class="chev xo-chev">▾</span></div><div class="xo-body${open ? '' : ' shut'}">${body}</div>`;
  }
  // label under the driver's name, value under its model, the fold arrow under its fold arrow
  function align(sec) {
    const fr = sec.querySelector(':scope > .fr-con'), box = sec.querySelector(':scope > .xo-con') || fr, h = sec.querySelector(':scope > h2'); if (!box || !h) return;
    const drv = h.querySelector('.h2-drv'), chev = h.querySelector('.chev'), name = [...h.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (!drv || !chev || !name) return;
    const r = document.createRange(); r.selectNodeContents(name); const x = box.getBoundingClientRect().left, n = r.getBoundingClientRect(), d = drv.getBoundingClientRect(), hr = h.getBoundingClientRect(); if (!d.width || !box.getBoundingClientRect().width) return;
    const cs = getComputedStyle(drv), cc = getComputedStyle(chev), z = hr.width / (h.offsetWidth || 1) || 1;
    const set = (k, v) => { box.style.setProperty(k, v); if (fr) fr.style.setProperty(k, v); }; set('--lx', Math.round((n.left - x) / z) + 'px'); set('--vx', Math.round((d.left - x) / z) + 'px'); set('--vw', Math.round(d.width / z) + 'px'); set('--fs', cs.fontSize); set('--fw', cs.fontWeight);
    const cb = chev.getBoundingClientRect(); set('--cr', Math.max(0, Math.round((hr.right - (cb.left + cb.width / 2)) / z - chev.offsetWidth / 2)) + 'px'); set('--cs', cc.fontSize);
  }
  window.xoConAlign = align;
  function paint() {
    try { if (window.xoPanePaint) window.xoPanePaint(); } catch (e) {}
    if (typeof FLOW === 'undefined' || !FLOW || !FLOW.ready || !GT.xo) return; const sp = flowPane(window.appTab); if (!sp) return; const show = flowHasXo();
    sp.querySelectorAll(':scope > section.grp:not(.pt-row)').forEach(sec => {
      const K = sec.classList.contains('flow-link') && !(window.appTab==='xo' && sec.classList.contains('flow-sub')) ? undefined : ROLE[flowDrvRole(sec) || sec.dataset.dupr]; let box = sec.querySelector('.xo-con'), fb = sec.querySelector(':scope > .fr-con'); const fr = K ? lsdFrontUI.html(K) : '';
      if (!fr) { if (fb) fb.remove(); } else { if (!fb) { fb = document.createElement('div'); fb.className = 'fr-con'; (box || sec.querySelector(':scope > h2')).after(fb); if (window.ResizeObserver) new ResizeObserver(() => align(sec)).observe(fb); } if (fb._h !== fr && !(document.activeElement && fb.contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName))) { fb._h = fr; fb.innerHTML = fr; } }
      if (!K || !show) { if (box) box.remove(); if (fr) align(sec); return; }
      if (!box) { box = document.createElement('div'); box.className = 'xo-con'; const hd = sec.querySelector(':scope > h2'); hd.after(box); if (window.ResizeObserver) new ResizeObserver(() => align(sec)).observe(sec); }
      const h = html(GT.xo.s, K); if (box._h !== h && !(document.activeElement && box.contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName))) { box._h = h; box.innerHTML = h; }
      align(sec);
    });
  }
  document.addEventListener('change', e => {
    const el = e.target.closest && e.target.closest('.xo-con [data-con], .xo-con [data-xo]'); if (!el) return; const own = el.dataset.con !== undefined, k = own ? el.dataset.con : el.dataset.xo, s = GT.xo.s; let v = el.value;
    if (el.tagName === 'INPUT') { v = parseFloat(v); if (!isFinite(v)) return paint(); v = own ? Math.max(20, Math.min(20000, v)) : gClampK(GT.xo, k, v); }
    s[k] = v; if (own) window.xoUnwire(s, k.slice(3, 4)); s.adj = null; GT.xo.lastFix = null; el.blur(); gChanged(GT.xo); paint();
  });
  const flip = e => { const hd = e.target.closest && e.target.closest('.xo-head'); if (!hd) return; if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); } e.stopPropagation(); if (hd.dataset.fok) { const F = hd.dataset.fok, O = lsdFrontUI.open; O.has(F) ? O.delete(F) : O.add(F); paint(); return; } if (hd.dataset.go) { wsGo(hd.dataset.go); return; } const K = hd.dataset.xok; OPEN.has(K) ? OPEN.delete(K) : OPEN.add(K); paint(); };
  document.addEventListener('click', flip, true); document.addEventListener('keydown', flip, true);
  const ft = window.flowTags; window.flowTags = function () { const r = ft.apply(this, arguments); try { paint(); } catch (e) {} return r; };
  window.xoConPaint = paint; window.xoConHtml = html; window.xoConOpen = OPEN; paint();
  const G = '<h4>Xover</h4><p>Each driver under Type has an <b>Xover</b> row that opens like the driver row above it: pick the connection, filter and frequency there. The crossover setting, such as LR4 @ 2.1 kHz (the normal choice), wires it through the crossover. <b>None (direct to amp)</b> leaves the parts out: the driver plays its natural response, with no level cut. <b>Custom</b> gives that driver its own filter type and frequency. The automatic fit only shapes the drivers still on the crossover setting. Do not run a tweeter direct to the amp.</p>';
  Object.keys(GT).forEach(id => { if (FLOW_XO.includes(id) || id === 'xo') GT[id].guide = (GT[id].guide || '') + G; });
  try { TL_GUIDE += G; } catch (e) {}
  const m0 = GT.xo.maths; GT.xo.maths = function () { return (m0 ? m0.apply(this, arguments) : '') + '<h4>Xover drop-down</h4><p>None: the driver branch has no series or shunt parts and no level pad, so it sees the amplifier voltage (the woofer also loses its Zobel, baffle-step coil and notch). Custom: that driver has its own filter type and frequency, fitted to its own acoustic target. When any driver is not on the crossover setting, the fit matches each driver to its own target and no longer tries to flatten the sum.</p>'; };
  tAdd('Function', 'v397.con', 'Connector: none takes the parts off a driver, custom gives it its own filter, and each driver under Type has the choice', () => { const keep = window.appTab, ways = FLOW.ways, s = GT.xo.s, was = JSON.stringify(s), bad = [];
    try { window.setAppTab('sealed'); flowSetWays(2); paint(); if (flowPane('sealed').querySelectorAll('.xo-con .xo-link').length < 2) bad.push('not on both drivers');
      s.conT = 'none'; let n = xoNetBy(xoModelNet(s, null), 't'); if (n.parts.length || n.pad) bad.push('direct still has parts'); s.conT = 'custom'; s.conTT = 'LR2'; s.conTF = 3000; n = xoNetBy(xoModelNet(s, null), 't'); if (n.parts.length !== 2) bad.push('custom parts ' + n.parts.length); }
    finally { Object.assign(s, JSON.parse(was)); flowSetWays(ways); window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'none, custom, on both drivers'); });
  tAdd('Structure', 'v398.ui', 'Solver is one bar with 1D 2D 3D, Solve and Auto, the buttons are in capitals, and Connector shows on closed drivers', () => { const keep = window.appTab, ways = FLOW.ways, bad = []; try { window.setAppTab('sealed'); flowSetWays(2); paint(); const bar = document.querySelector('.p2d-bar'); if (!bar || !bar.querySelector('#p2d-dim') || !bar.querySelector('#p2d-go') || !bar.querySelector('#p2d-auto')) bad.push('not one bar');
      const sp = flowPane('sealed'); if (getComputedStyle(sp.querySelector('.optbtn')).textTransform !== 'uppercase') bad.push('Optimise not capitals'); const c = [...sp.querySelectorAll(':scope > section.grp .xo-con')]; if (c.length < 2) bad.push('connector missing'); else if (c.some(x => !x.getClientRects().length && x.closest('section').getClientRects().length)) bad.push('connector hidden'); }
    finally { flowSetWays(ways); window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'bar, capitals, connectors'); });
  tAdd('Structure', 'v397.opt', 'Solver sits above Optimise and the Optimise explanation is a hover popup', () => { const keep = window.appTab, bad = []; try { window.setAppTab('sealed'); const ob = flowPane('sealed').querySelector('.optbox'), box = document.getElementById('p2d-box'); if (box && box.parentElement === ob && ob.firstElementChild !== box) bad.push('Solver is below'); if (/Best size/.test(ob.querySelector('.opt-cap').textContent)) bad.push('the text still shows'); } finally { window.setAppTab(keep); } return res(!bad.length, bad.join(', ') || 'order and popup'); });
})();
