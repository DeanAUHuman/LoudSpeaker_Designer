
/* Build pack and design comparison (LSD). Two windows:
   OVL.pack     one printable file for the open design: shopping list, cut sheets, wiring picture.
   OVL.compare  two or three saved designs side by side: volume, bass depth, loudness, cost.
   A design is read by working it out on a copy of the settings and putting every setting back in the same tick. */
(function () {
  const PRICE_KEY = 'lsd-prices', PICK_KEY = 'lsd-compare', COL = ['#2f9bd8', '#e0862b', '#3fae6a'];
  const esc = s => escH(s), plain = s => String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/&deg;/g, '°').replace(/&amp;/g, '&');
  const n0 = v => Number.isFinite(v) ? String(Math.round(v)) : '—', n1 = v => Number.isFinite(v) ? (Math.round(v * 10) / 10).toFixed(1) : '—';
  const money = v => '$' + v.toFixed(v % 1 ? 2 : 0);
  const load = (k, d) => { try { const o = JSON.parse(lsdLS.getItem(k)); return o && typeof o === 'object' ? o : d; } catch (e) { return d; } };
  const keep = (k, o) => { try { lsdLS.setItem(k, JSON.stringify(o)); } catch (e) { lsdLog('build pack store', e); } };
  let PRICES = load(PRICE_KEY, {});
  const NKEY = 'lsd-pack-n', speakers = () => load(NKEY, {}).n === 2 ? 2 : 1;
  const setPrice = (key, v) => { if (v === '' || !(+v >= 0)) delete PRICES[key]; else PRICES[key] = +v; keep(PRICE_KEY, PRICES); };

  // ---- a design worked out on a copy ----------------------------------------------------------------------------
  // the settings a design is made of are swapped in, read, and put back before anything else can run
  const openSys = () => { if (FLOW.spk === 'meh') return { id: 'open', name: 'The design open now', spk: 'meh', ways: flowWays(), gt: {}, full: true }; const y = sysSnap('The design open now'); if (!y) return null; y.id = 'open'; y.full = true; Object.keys(y.gt).forEach(id => { y.gt[id] = JSON.parse(JSON.stringify(GT[id].s)); }); return y; };
  function withDesign(sys, fn) {
    const sv = { spk: FLOW.spk, ways: FLOW.home(), tab: window.appTab, gt: {}, tl: Object.assign({}, state) };
    Object.keys(GT).forEach(k => { sv.gt[k] = { s: GT[k].s, d: GT[k].d }; });
    try {
      FLOW.spk = sys.spk; FLOW.ways = sys.ways || 1;
      Object.keys(sys.gt || {}).forEach(id => { const t = GT[id]; if (!t) return; const o = sys.gt[id]; t.s = Object.assign({}, t.defaults);
        if (sys.full) t.s = JSON.parse(JSON.stringify(o)); else t.s = sysFill(id, o); t.d = null; });
      if (sys.tl) Object.assign(state, JSON.parse(sys.tl));
      window.appTab = sys.spk;
      const t = GT[sys.spk], d = sys.spk === 'tl' ? computeDesign(state) : sys.spk === 'meh' ? computeMEH(meh) : t.compute(t.s);
      if (t) t.d = d;
      if (flowHasXo()) GT.xo.d = GT.xo.compute(GT.xo.s);
      return fn(t, d);
    } finally {
      FLOW.spk = sv.spk; FLOW.ways = sv.ways; window.appTab = sv.tab;
      Object.keys(sv.gt).forEach(k => { GT[k].s = sv.gt[k].s; GT[k].d = sv.gt[k].d; });
      Object.keys(state).forEach(k => { if (!(k in sv.tl)) delete state[k]; }); Object.assign(state, sv.tl);
    }
  }

  // ---- the shopping list ----------------------------------------------------------------------------------------
  const unitKind = v => /[µnp]F$/.test(v) ? 'Capacitor' : /[mµn]H$/.test(v) ? 'Coil' : 'Resistor';
  function shopList(t, d, R, many) {
    const items = [], add = (group, name, qty, note, price) => { if (!(qty > 0)) return; const key = group + '|' + name, o = items.find(q => q.key === key);
      if (o) { o.qty += qty; if (note && o.note.indexOf(note) < 0) o.note += (o.note ? '; ' : '') + note; return; } items.push({ key, group, name, qty, note: note || '', price }); };
    const spk = FLOW.spk, s = t ? t.s : null, x = flowHasXo() ? GT.xo.s : null, ways = flowWays();
    // drivers
    if (spk === 'meh') { if (ways === 3) add('Drivers', meh.midLib >= 0 && MEH_CONE_LIB[meh.midLib] ? MEH_CONE_LIB[meh.midLib].name : 'Midrange (your own values)', meh.midCount, 'midrange');
      add('Drivers', meh.woofLib >= 0 && MEH_CONE_LIB[meh.woofLib] ? MEH_CONE_LIB[meh.woofLib].name : 'Woofer (your own values)', meh.woofCount, 'woofer');
      add('Drivers', meh.cdLib >= 0 && MEH_CD_LIB[meh.cdLib] ? MEH_CD_LIB[meh.cdLib].name : 'Compression driver (your own values)', 1, 'compression driver'); }
    else if (spk === 'tl') { add('Drivers', tlName() || 'Woofer (not picked from the Library)', Math.max(1, d.driverCount || 1), 'woofer'); }
    else if (s) { const prn = s.drvName || (spk === 'print' && s.wgName) || (spk === 'planar' || spk === 'esl' ? '' : 'Woofer (not picked from the Library)'); if (prn && lsdBoxes.many() && (spk === 'sealed' || spk === 'ported')) lsdBoxes.all().forEach(b => add('Drivers', b.s.drvName || prn, drvN(b.s), ways > 1 ? 'woofer' : 'driver')); else if (prn) add('Drivers', prn, drvN(s), ways > 1 ? 'woofer' : 'driver'); }
    if (x && x.half && spk !== 'meh') add('Drivers', spk === 'tl' ? tlName() || 'Woofer (not picked from the Library)' : s && s.drvName || 'Woofer (not picked from the Library)', spk === 'tl' ? Math.max(1, d.driverCount || 1) : drvN(s), 'bass woofer');
    if (x) [['m', 'Midrange', ways >= 3], ['u', 'Upper midrange', x.ways == 4], ['t', 'Tweeter', ways >= 2]].forEach(([k, label, on]) => { const nm = k === 'm' && x.ways == 4 ? 'Lower midrange' : label; if (on) add('Drivers', x[k + 'Name'] || nm + ' (not picked from the Library)', xoCopies(x, k), nm.toLowerCase()); });
    // crossover parts, split into the values you can buy
    if (x) GT.xo.cut(GT.xo.d, x).forEach(r => { const each = String(r.b).replace(/ in (parallel|series)$/, '').split(' + '), mult = Math.max(1, Math.round(r.qty / each.length));
      each.forEach(v => { const kind = unitKind(v); add('Crossover parts', kind + ' ' + v, mult, plain(r.part).replace(/ \(.*\)$/, '')); }); });
    // timber
    if (R) R.groups.forEach(g => { const M = (NEST_MATS[NEST.mat] || [NEST.mat])[0]; if (g.fresh) add('Timber', `${M} sheet ${R.W} × ${R.H} × ${g.thk} mm`, g.fresh, `${Math.round(100 * g.pk.usage)}% used`, Math.round(g.price * 100) / 100); });
    // panel designs: film, stators and magnets are bought too
    if ((spk === 'esl' || spk === 'planar') && t.cut) t.cut(d, s).forEach(r => { if (typeof r.thk !== 'number') add('Panel parts', `${plain(r.part).replace(/^[\d, ]+· /, '')}, ${plain(r.a)} × ${plain(r.b)} mm`, +r.qty || 1, plain(r.note)); });
    // lining and stuffing
    if (t && t.cut && d) t.cut(d, s).forEach(r => { const nm = plain(r.part).replace(/^[\d, ]+· /, ''); if (/^Lining/i.test(nm)) add('Lining and stuffing', `${nm}, ${plain(r.a)} × ${plain(r.b)} mm`, +r.qty || 1, typeof r.thk === 'number' ? r.thk + ' mm thick' : ''); });
    if (s && (spk === 'sealed' || spk === 'ported') && s.fill && s.fill !== 'none') add('Lining and stuffing', `Stuffing for ${n1(spk === 'sealed' ? d.Vb : s.Vb)} L of box`, 1, s.fill === 'full' ? 'filled' : 'some');
    // ports, radiators, terminals
    if (s && spk === 'ported' && d.pr) add('Hardware', 'Passive radiator ' + (s.prName || '(not picked)'), d.pr.N);
    else if (s && spk === 'ported' && !d.slot && d.Lp > 0) add('Hardware', `Port tube ${n0(s.Dp * 10)} mm bore, ${n0(d.Lp * 10)} mm long`, s.Np, 'cut to length');
    if (s && (spk === 'sealed' || spk === 'ported')) { if (s.term === 'posts') add('Hardware', 'Binding post', 2); else if (s.term === 'cup') add('Hardware', 'Terminal cup', 1);
      const L = mntBoxLayout(spk, d, s), all = L.front.concat(L.back || [], L.left || [], L.right || []), screws = all.filter(o => o.kind === 'drv').reduce((a, o) => a + (o.nH || 0), 0);
      add('Hardware', 'Driver screws', screws, 'count from the driver frames' + (all.some(o => o.kind === 'drv' && o.est && o.est.length) ? '; some frame sizes are estimates, check the driver' : '')); }
    if (spk === 'ob' || spk === 'th' || spk === 'fh' || spk === 'tl') { const L = spk === 'ob' ? mntObLayout(s, d) : spk === 'tl' ? mntTlLayout(d) : null, all = L ? L.front.concat(L.back || [], L.left || [], L.right || []) : [mntDrv(mntBox(s), 'Driver')], term = spk === 'tl' ? state.mntTerm : 'none'; add('Hardware', 'Driver screws', all.filter(o => !o.rect && o.kind !== 'term' && o.kind !== 'port').reduce((a, o) => a + (o.nH || 0), 0), 'count from the driver frames'); if (term === 'posts') add('Hardware', 'Binding post', 2); else if (term === 'cup') add('Hardware', 'Terminal cup', 1); }
    if (s && spk === 'print' && s.shape !== 'flat' && d.mass > 0) add('Hardware', 'Printing filament, grams', Math.ceil(d.mass * (s.shape === 'pwg' && s.pwgDbl ? 2 : 1)), 'estimate from the model');
    // consumables: rough amounts, for one speaker like everything above except the timber
    if (R && R.rows.length) add('Consumables', 'Wood glue, about 250 ml', 1, 'estimate, for each speaker');
    const nDrv = items.filter(q => q.group === 'Drivers').reduce((a, q) => a + q.qty, 0);
    if (nDrv) add('Consumables', 'Speaker wire, metres', Math.ceil(nDrv * 1 + (x ? 1.5 : 0.5)), 'estimate: 1 m for each driver');
    if (many > 1) items.forEach(q => { if (q.group !== 'Timber') q.qty *= many; });
    return items;
  }
  const shopCost = items => items.reduce((a, q) => { const p = PRICES[q.key] != null ? PRICES[q.key] : q.price; if (p != null) { a.total += p * q.qty; a.priced++; } else a.missing++; return a; }, { total: 0, priced: 0, missing: 0 });

  // ---- wiring ---------------------------------------------------------------------------------------------------
  // the crossover drawing exactly as the app draws it, with its colours written in so it prints from the file alone
  function xoPicture() {
    if (!window.lsdBoard) return '';
    const root = document.documentElement, was = root.getAttribute('data-theme');
    try {
      root.setAttribute('data-theme', 'light'); lsdBoard.paint();
      const src = document.querySelector('#tab-xo svg.xb-svg'); if (!src) return '';
      const copy = src.cloneNode(true), f = lsdBoard.B.full; copy.setAttribute('viewBox', `${f.x} ${f.y} ${f.w} ${f.h}`); copy.removeAttribute('width'); copy.removeAttribute('height'); copy.removeAttribute('class'); copy.removeAttribute('id'); copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const a = [...src.querySelectorAll('*')], z = [...copy.querySelectorAll('*')], hide = [];
      a.forEach((n, i) => { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') { hide.push(z[i]); return; }
        z[i].setAttribute('style', ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'font', 'paint-order'].map(k => k + ':' + cs.getPropertyValue(k)).join(';')); z[i].removeAttribute('class'); z[i].removeAttribute('id'); });
      hide.forEach(n => n.remove());
      return new XMLSerializer().serializeToString(copy);
    } finally { if (was === null) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', was); }
  }
  // no crossover: amplifier to the driver or drivers
  function plainWiring(name, n, mode) {
    const series = mode === 'series', sp = mode === 'sp' && n === 4, H = series || sp ? 150 : 50 + 60 * n, W = sp ? 420 : series ? 190 + 110 * n : 360;
    const line = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#000" stroke-width="2" fill="none"/>`, txt = (x, y, t, a) => `<text x="${x}" y="${y}" font-size="13" text-anchor="${a || 'middle'}">${esc(t)}</text>`;
    const spk = (x, y, label) => `<rect x="${x - 26}" y="${y - 14}" width="52" height="28" fill="#fff" stroke="#000" stroke-width="2"/>` + txt(x - 16, y + 5, '+') + txt(x + 16, y + 5, '−') + txt(x, y - 20, label);
    let o = `<rect x="10" y="30" width="64" height="${H - 50}" fill="#fff" stroke="#000" stroke-width="2"/>` + txt(42, H / 2, 'Amp') + txt(64, 48, '+') + txt(64, H - 28, '−');
    const top = 44, bot = H - 32;
    if (series) { o += line(74, top, 130, top); for (let i = 0; i < n; i++) { const x = 130 + i * 110; o += spk(x + 26, top, n > 1 ? 'Driver ' + (i + 1) : 'Driver'); if (i < n - 1) o += line(x + 52, top, x + 110, top); } const end = 130 + (n - 1) * 110 + 52; o += line(end, top, end + 20, top) + line(end + 20, top, end + 20, bot) + line(end + 20, bot, 74, bot); }
    else if (sp) { [0, 1].forEach(j => { const y = 44 + j * 62; o += line(100, y, 154, y) + spk(180, y, 'Driver ' + (2 * j + 1)) + line(206, y, 264, y) + spk(290, y, 'Driver ' + (2 * j + 2)) + line(316, y, 360, y); }); o += line(74, top, 100, top) + line(100, 44, 100, 106) + line(360, 44, 360, bot) + line(360, bot, 74, bot); }
    else { for (let i = 0; i < n; i++) { const y = 44 + i * 60; o += line(130, y, 200, y) + spk(226, y, n > 1 ? 'Driver ' + (i + 1) : 'Driver') + line(252, y, 300, y); }
      o += line(74, top, 130, top) + line(130, top, 130, 44 + (n - 1) * 60) + line(300, 44, 300, bot) + line(300, bot, 74, bot); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="font-family:system-ui,sans-serif" role="img" aria-label="Wiring of ${esc(name)}">${o}</svg>`;
  }
  function wiring(t, d) {
    if (FLOW.spk === 'meh') return { svg: '', say: 'The app has no passive crossover for a multi-entry horn, so no wiring picture is drawn.' };
    if (FLOW.spk === 'esl') return { svg: '', say: 'An electrostatic panel is not wired straight to an amplifier: it needs step-up transformers and a high-voltage bias supply. No wiring picture is drawn for it. Read the safety notes on its tab.' };
    if (flowHasXo()) { const svg = xoPicture(); if (svg) return { svg, say: 'Red + is the amplifier\'s + terminal. Follow each branch from there; every part shows the values to buy. Check the polarity marked at each driver.' }; }
    const s = t && t.s, n = s ? t.id === FLOW.spk && lsdBoxes.many() ? lsdBoxes.woofers() : drvN(s) : Math.max(1, (d && d.driverCount) || 1), mode = n > 1 ? wireFix(!s || !s.wire || s.wire === 'own' ? 'parallel' : s.wire, n) : '';
    return { svg: plainWiring('the drivers', n, mode), say: n > 1 ? `${n} drivers wired in ${WIRE_NM[mode] || 'parallel'}. Join like signs for parallel; join + of one to − of the next for series.` : 'Amplifier + to driver +, amplifier − to driver −.' };
  }

  // ---- what there is to show for the open design -----------------------------------------------------------------
  // panels larger than the sheet set in the Sheets window are left off the layouts, so say which
  const tooBig = R => R ? [...new Set(R.groups.reduce((a, g) => a.concat(g.pk.tooBig), []).map(q => q.name.replace(/^[\d, ]+· /, '')))] : [];
  const bigSay = P => P.big.length ? `${P.big.join(', ')} ${P.big.length > 1 ? 'do' : 'does'} not fit a ${P.R.W} × ${P.R.H} mm sheet and ${P.big.length > 1 ? 'are' : 'is'} not on the sheet layouts, the DXF or the timber to buy. Pick a bigger sheet in the Sheets window, or join the panel from pieces.` : '';
  function collect(sys, many) {
    const N = many === 1 || many === 2 ? many : speakers();
    const P = withDesign(sys, (t, d) => {
      // two speakers: the sheets are laid out again with every panel twice over, not doubled
      const one = lsdPanelRows; if (N > 1) lsdPanelRows = () => one().map(r => Object.assign({}, r, { qty: r.qty * N }));
      try {
      const R = nestRows().length ? nestRun() : null;
      const sheets = R && R.rows.length ? nestBuildSheets() : '';
      let parts = null;
      if (t && t.cut && d) { const L = cutLines(t); parts = { head: L[0], rows: L.slice(1).map(r => r.map(v => plain(v))) }; }
      else if (sys.spk === 'tl') { const D = computeDesign(state); parts = { head: ['Part', 'Qty', 'W', 'H / D', 'Thk', 'Note'], rows: buildCutList(D).concat(tlMntRows(D)).map(r => [r.part, r.qty, tfx(r.w), tfx(r.h), r.thk, r.note].map(v => plain(v))) }; }
      const clash = holeClash(lsdPanelRows());
      const stats = t && t.stats && d && d.ok !== false ? t.stats(d, t.s).map(q => [plain(q[0]), plain(q[1]), plain(q[2])]) : [];
      return { clash, sys, R, sheets, parts, stats, wire: wiring(t, d), n: N, broken: !!(d && d.ok === false), big: tooBig(R), shop: shopList(t, d, R, N), title: t ? t.title : sys.spk === 'meh' ? 'Multi Entry Horn' : 'Transmission Line', dxf: R && R.rows.length ? nestDxf(nestList(R)) : '' };
      } finally { lsdPanelRows = one; }
    });
    // the drawing was painted from the copy: paint it again from the real settings
    if (window.lsdBoard && GT.xo.d && GT.xo.pane) try { lsdBoard.paint(); } catch (e) { lsdLog('build pack repaint', e); }
    return P;
  }

  // ---- the one-file pack -----------------------------------------------------------------------------------------
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  function packHtml(P, name) {
    const rows = P.shop.map((q, i) => { const p = PRICES[q.key] != null ? PRICES[q.key] : q.price; return `<tr><td class="tick">☐</td><td>${esc(q.name)}${q.note ? `<small>${esc(q.note)}</small>` : ''}</td><td class="n">${q.qty}</td><td class="n"><input type="number" min="0" step="0.01" data-q="${q.qty}" value="${p != null ? p : ''}" aria-label="Price each of ${esc(q.name)}"></td><td class="n line"></td></tr>`; });
    let group = '', shop = ''; P.shop.forEach((q, i) => { if (q.group !== group) { group = q.group; shop += `<tr class="grp"><th colspan="5">${esc(group)}</th></tr>`; } shop += rows[i]; });
    let css = '', body = '';
    if (P.sheets) { const doc = new DOMParser().parseFromString(P.sheets, 'text/html'); css = [...doc.querySelectorAll('style')].map(e => e.textContent).join('\n'); doc.querySelectorAll('script').forEach(e => e.remove()); const h1 = doc.body.querySelector('h1'); if (h1) h1.remove(); body = doc.body.innerHTML; }
    if (P.parts) body += `<div class="wide">${P.sheets ? `<h2>Everything on the app's list${P.n > 1 ? ', for each speaker' : ''}</h2>` : ''}<table class="parts"><tr>${P.parts.head.map(h => `<th>${esc(plain(h))}</th>`).join('')}</tr>${P.parts.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    const forN = P.n > 1 ? `a pair (${P.n} speakers)` : 'one speaker';
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Build pack - ${esc(name)}</title>
<style>${css}
body{font:11pt system-ui,sans-serif;color:#000;background:#fff;max-width:1000px;margin:0 auto;padding:12px}
h1{font-size:18pt}.part{break-before:page}.part>h1:first-child{margin-top:0}small{display:block;color:#555}
table.shop{width:100%;border-collapse:collapse}.shop td,.shop th{border-bottom:1px solid #ccc;padding:4px 6px;text-align:left;vertical-align:top}.shop .n{text-align:right;white-space:nowrap}.shop .grp th{background:#eee}.shop input{width:7em;text-align:right}
.parts{width:100%;border-collapse:collapse}.parts td,.parts th{border-bottom:1px solid #ccc;padding:3px 6px;text-align:left;vertical-align:top}.wide{overflow-x:auto}.wire svg{min-width:0}.warn{border:2px solid #b00;padding:6px 10px}.wire svg{width:100%;height:auto;max-height:170mm}.stats td{padding:2px 14px 2px 0}nav a{margin-right:14px}
@media print{nav,button,.noprint{display:none}.shop input{border:0}body{padding:0;max-width:none}}</style></head><body>
<h1>Build pack: ${esc(name)}</h1><p class="for"><b>For ${forN}.</b> The shopping list and cut sheets cover ${P.n > 1 ? 'both' : 'one only: order twice this for a pair, or make the pack again with Speakers set to 2'}.${P.n > 1 ? ' The wiring picture and the figures below are for each speaker.' : ''}</p><p>${esc(P.title)}. Loudspeaker Designer v${esc(APP_VERSION)}, ${new Date().toISOString().slice(0, 10)}. Check sizes and part values against what you buy before you cut or solder.</p>
${P.broken ? '<p class="warn"><b>Do not build from this:</b> these settings do not make a working design. The app\'s checks on its tab say what is wrong.</p>' : ''}
${P.big.length ? `<p class="warn"><b>Check before cutting:</b> ${esc(bigSay(P))}</p>` : ''}
<nav><a href="#shop">Shopping list</a><a href="#wire">Wiring</a><a href="#cut">Cut sheets</a> <button onclick="print()">Print</button></nav>
<table class="stats">${P.stats.map(q => `<tr><td>${esc(q[0])}</td><td><b>${esc(q[1])}</b> ${esc(q[2])}</td></tr>`).join('')}</table>
<h2 id="shop">Shopping list</h2><table class="shop"><tr><th></th><th>Item</th><th class="n">Qty</th><th class="n">Price each</th><th class="n">Cost</th></tr>${shop}<tr><th></th><th>Total of the prices filled in</th><th></th><th></th><th class="n" id="total"></th></tr></table>
<p><small>Timber prices come from the price set in the app's Sheets window. Type the others in here. Glue and wire amounts are estimates.</small></p>
<div class="part wire" id="wire"><h1>Wiring${P.n > 1 ? ' (each speaker)' : ''}</h1>${P.wire.svg}<p>${esc(P.wire.say)}</p></div>
<div class="part" id="cut"><h1>${P.sheets ? 'Cut sheets' : P.parts ? 'Parts list' : 'Cut sheets'}</h1>${P.clash.map(c => `<p class="for"><b>Do not cut yet.</b> ${esc(c)}</p>`).join('')}${P.dxf ? `<p class="noprint"><a download="${esc(P.sys.spk)}-nested.dxf" href="data:application/dxf;base64,${b64(P.dxf)}">Download the sheets as a DXF file for a CNC or CAD</a></p>` : ''}${body || '<p>This design has no sheet panels or parts list.</p>'}</div>
<script>function sum(){let t=0;document.querySelectorAll('.shop input').forEach(i=>{const v=i.value===''?null:i.value*i.dataset.q;i.closest('tr').querySelector('.line').textContent=v===null?'':'$'+v.toFixed(2);if(v!==null)t+=v});document.getElementById('total').textContent='$'+t.toFixed(2)}document.addEventListener('input',sum);sum();<\/script></body></html>`;
  }
  const fileName = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'design';
  const designName = () => { if (FLOW.spk === 'meh') return 'Multi entry horn'; const spk = FLOW.spk, t = GT[spk], drv = spk === 'tl' ? tlName() : t && t.s.drvName || ''; return `${sysTypeName(spk)}${flowWays() > 1 ? ' ' + flowWays() + '-way' : ''}${drv ? ', ' + drvShort(drv) : ''}`; };

  const packSave = (P, b) => { const name = designName(); lsdSave('build-pack-' + fileName(name) + (speakers() > 1 ? '-pair' : '') + '.html', packHtml(P, name), b); };
  OVL.pack = { title: 'Build pack', render(body, tools) {
    tools.innerHTML = ''; const sys = openSys();
    if (!sys) { body.innerHTML = '<div class="ovl-empty">Nothing is designed yet.</div>'; return; }
    const name = designName(), many = speakers(); let P; try { P = collect(sys, many); } catch (e) { lsdLog('build pack', e); body.innerHTML = `<div class="ovl-empty">This design could not be put together: ${esc(e.message)}</div>`; return; }
    toolBtn(tools, 'Download build pack', b => packSave(P, b), 'primary').title = 'One file: shopping list, wiring picture and cut sheets. Open it in a browser and print';
    const C = shopCost(P.shop);
    body.innerHTML = `${P.broken ? '<p class="pc-warn">These settings do not make a working design, so do not build from this pack. The checks on the design\'s tab say what is wrong.</p>' : ''}${P.big.length ? `<p class="pc-warn">${esc(bigSay(P))}</p>` : ''}<label class="pc-many">Speakers to build <select data-many aria-label="Speakers to build"><option value="1">1</option><option value="2">2 (a pair)</option></select></label>
<span class="tip" tabindex="0" data-tip="Parts, wiring and cut list in one file">i</span>
<table class="pc-t"><tr><th>Item</th><th>Qty</th><th>Price each</th></tr>${P.shop.map(q => `<tr><td>${esc(q.name)}<small>${esc(q.group + (q.note ? ': ' + q.note : ''))}</small></td><td>${q.qty}</td><td><input type="number" min="0" step="0.01" data-pk="${esc(q.key)}" value="${PRICES[q.key] != null ? PRICES[q.key] : ''}" placeholder="${q.price != null ? q.price : 'price'}" aria-label="Price each of ${esc(q.name)}"></td></tr>`).join('')}</table>
<p class="pc-total"><b>${money(C.total)}</b> for the ${C.priced} priced item${C.priced === 1 ? '' : 's'}${C.missing ? `, ${C.missing} still without a price` : ''}.</p>`;
    const sel = body.querySelector('[data-many]'); sel.value = String(many); sel.addEventListener('change', () => { keep(NKEY, { n: +sel.value }); OVL.pack.render(body, tools); });
    body.querySelectorAll('[data-pk]').forEach(i => i.addEventListener('change', () => { setPrice(i.dataset.pk, i.value); const c = shopCost(P.shop); body.querySelector('.pc-total').innerHTML = `<b>${money(c.total)}</b> for the ${c.priced} priced item${c.priced === 1 ? '' : 's'}${c.missing ? `, ${c.missing} still without a price` : ''}.`; }));
  } };

  // ---- compare ---------------------------------------------------------------------------------------------------
  const median = a => { const b = a.slice().sort((p, q) => p - q); return b.length ? b[b.length >> 1] : NaN; };
  const at = (c, f) => { if (!c || !c.length || f < c[0][0] || f > c[c.length - 1][0]) return NaN; for (let i = 1; i < c.length; i++) if (f <= c[i][0]) { const a = c[i - 1], b = c[i], u = Math.log(f / a[0]) / Math.log(b[0] / a[0]); return a[1] + u * (b[1] - a[1]); } return NaN; };
  // where the level first comes up to ref - down, from the bottom: dips higher up are not the bass limit
  const bassTo = (c, down) => { for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i]; if (b[0] > 500) break; if (a[1] < -down && b[1] >= -down) return a[0] * Math.pow(b[0] / a[0], (-down - a[1]) / (b[1] - a[1])); } return NaN; };
  function measure(sys) {
    return withDesign(sys, (t, d) => {
      const spk = sys.spk, box = d && d.box, o = { name: sys.name, spk, type: sysTypeName(spk) + (sys.ways > 1 ? ' ' + sys.ways + '-way' : '') + (S => S ? `, box ${S.at} of ${S.list.length}` : '')(lsdBoxes.parse(((sys.gt || {})[spk] || {}).boxes, spk)), Vb: NaN, size: '', ext: NaN, shape: null, level: null, loud: null, sens: NaN, power: NaN, weight: NaN, sheets: NaN };
      if (spk === 'meh') { o.why = 'A multi-entry horn cannot be compared yet.'; o.shop = []; o.cost = shopCost([]); return o; }
      if (d && d.ok === false) o.why = 'These settings do not make a working design.';
      if (spk === 'tl') { const c = lsdSys.curve('tl'); if (c) o.shape = c.c;   /* the line's curve already has 0 dB at the driver's own level; its ripple higher up makes a poor reference */ o.size = `${n0(d.wext)} × ${n0(d.dext)} × ${n0(d.hext)}`; o.ext = d.wext * d.dext * d.hext / 1e6; }
      else {
        const s = t.s; if (box && box.W) { o.size = `${n0(box.W)} × ${n0(box.D)} × ${n0(box.H)}`; o.ext = box.W * box.D * box.H / 1e6; }
        else if (spk === 'ob' && s.W > 0 && s.H > 0) { o.size = `${n0(s.W)} × ${n0(Math.max(+s.wing || 0, +s.t || 0))} × ${n0(s.H)}`; } else if ((spk === 'th' || spk === 'bp') && s.W) { const x = t.stats(d, s).find(q => /External/.test(q[0])); if (x) { o.size = plain(x[1]).replace(/×/g, ' × '); o.ext = plain(x[1]).split('×').reduce((a, v) => a * +v, 1) / 1e6; } }
        o.Vb = spk === 'sealed' ? d.Vb : spk === 'ported' ? s.Vb : NaN; o.power = s.Pe > 0 ? s.Pe * drvN(s) : NaN;
        if (spk === 'sealed' || spk === 'ported') { o.sens = d.spl + 10 * Math.log10(8 / d.ReEq); o.shape = d.curve; o.level = d.curve.map(p => [p[0], p[1] + o.sens]); o.loud = d.L ? d.L.rows.map(r => [r.f, r.spl]) : null; o.f3 = d.f3; o.power = s.Pe * drvN(s); }
        else if (d.curve) { const horn = spk === 'th' || spk === 'fh' || spk === 'bp', ref = median(d.curve.filter(p => p[0] >= (horn ? 60 : 150) && p[0] <= (horn ? 200 : 400)).map(p => p[1])); o.shape = d.curve.map(p => [p[0], p[1] - ref]); if (horn) { o.level = d.curve; o.loud = d.max; o.sens = ref + 20 * Math.log10(2.83 / s.V); o.f3 = d.B && d.B.f3; o.power = s.Pe; } }
      }
      if (o.shape) { if (!(o.f3 > 0)) o.f3 = bassTo(o.shape, 3); o.f6 = bassTo(o.shape, 6); }
      const R = nestRows().length ? nestRun() : null; if (R) { o.weight = R.kg; o.sheets = R.sheets; }
      o.shop = shopList(t, d, R); o.cost = shopCost(o.shop);
      return o;
    });
  }
  // lines on a log frequency axis
  function graph(series, title, unit) {
    const S = series.filter(q => q.c && q.c.length); if (!S.length) return '';
    const W = Math.max(330, Math.min(640, window.innerWidth - 40)), H = Math.round(Math.max(230, W * 0.47)), L = 46, Rr = 10, T = 26, B = 28, f0 = 20, f1 = 500, vis = S.map(q => q.c.filter(p => p[0] >= f0 && p[0] <= f1 && isFinite(p[1])));
    const all = vis.flatMap(c => c.map(p => p[1])); let top = Math.ceil((Math.max(...all) + 3) / 6) * 6, bot = Math.max(top - 48, Math.floor(Math.min(...all) / 6) * 6); if (top - bot < 24) bot = top - 24;
    const X = f => L + (W - L - Rr) * Math.log(f / f0) / Math.log(f1 / f0), Y = v => T + (H - T - B) * (top - Math.max(bot, Math.min(top, v))) / (top - bot);
    let g = ''; for (let v = bot; v <= top; v += 6) g += `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" class="pc-grid"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    (W < 500 ? [20, 40, 60, 100, 200, 500] : [20, 30, 40, 60, 80, 100, 150, 200, 300, 500]).forEach(f => { g += `<line x1="${X(f)}" x2="${X(f)}" y1="${T}" y2="${H - B}" class="pc-grid"/><text x="${X(f)}" y="${H - B + 16}" text-anchor="middle">${f}</text>`; });
    const lines = vis.map((c, i) => `<polyline fill="none" stroke="${S[i].col}" stroke-width="2.2" points="${c.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}"/>`).join('');
    return `<figure class="pc-fig"><figcaption>${esc(title)} <small>${esc(unit)}</small></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}${lines}</svg></figure>`;
  }
  const allDesigns = () => { const o = FLOW.spk === 'meh' ? null : openSys(); return (o ? [o] : []).concat(sysAll()); };
  const picked = () => { const all = allDesigns(), saved = load(PICK_KEY, []); let ids = (Array.isArray(saved) ? saved : []).filter(id => all.some(y => y.id === id)); if (ids.length < 2) { const a = all[0], name = y => JSON.stringify([y.spk, y.gt && y.gt[y.spk] && y.gt[y.spk].drvName]), rest = all.slice(1), mine = rest.filter(y => !y.builtin).reverse(); const b = mine[0] || rest.find(y => y.spk === a.spk && name(y) !== name(a)) || rest.find(y => name(y) !== name(a)) || rest[0]; ids = [a, b].filter(Boolean).map(y => y.id); } return ids.slice(0, 3); };
  let pick = null;
  function compareHtml(M) {
    const cell = (label, f, note) => `<tr><th>${label}${note ? `<small>${note}</small>` : ''}</th>${M.map(m => `<td>${f(m)}</td>`).join('')}</tr>`;
    return `<table class="pc-t pc-cmp"><tr><th></th>${M.map((m, i) => `<th><i style="background:${COL[i]}"></i>${esc(m.name)}</th>`).join('')}</tr>
${cell('Type', m => esc(m.type))}
${cell('Net volume', m => m.Vb > 0 ? n1(m.Vb) + ' L' : '—', 'air inside, sealed and ported')}
${cell('Outside W × D × H', m => m.size ? esc(m.size) + ' mm' + (m.ext > 0 ? `<small>${n0(m.ext)} L of space</small>` : '') : '—')}
${cell('Bass to −3 dB', m => m.f3 > 0 ? n0(m.f3) + ' Hz' : '—')}
${cell('Bass to −6 dB', m => m.f6 > 0 ? n0(m.f6) + ' Hz' : '—')}
${cell('Sensitivity', m => Number.isFinite(m.sens) ? n1(m.sens) + ' dB' : '—', '2.83 V at 1 m')}
${cell('Loudest at 40 Hz', m => Number.isFinite(at(m.loud, 40)) ? n0(at(m.loud, 40)) + ' dB' : '—', 'at 1 m')}
${cell('Loudest at 100 Hz', m => Number.isFinite(at(m.loud, 100)) ? n0(at(m.loud, 100)) + ' dB' : '—')}
${cell('Rated power', m => m.power > 0 ? n0(m.power) + ' W' : '—', 'all bass drivers together')}
${cell('Timber', m => m.sheets > 0 ? `${m.sheets} sheet${m.sheets === 1 ? '' : 's'}, ${n1(m.weight)} kg` : '—')}
${cell('Cost so far', m => `<b>${money(m.cost.total)}</b>${m.cost.missing ? `<small>${m.cost.missing} item${m.cost.missing === 1 ? '' : 's'} not priced yet</small>` : ''}`, 'one speaker, priced items')}</table>
${M.some(m => m.why) ? M.filter(m => m.why).map(m => `<p class="ls-src">${esc(m.name)}: ${esc(m.why)}</p>`).join('') : ''}
${graph(M.map((m, i) => ({ c: m.shape, col: COL[i] })), 'Bass depth', 'dB, each against its own midband')}
${graph(M.map((m, i) => ({ c: m.loud, col: COL[i] })), 'Loudest', 'dB at 1 m')}
${M.some(m => !m.loud) ? '<span class="tip" tabindex="0" data-tip="Loudest level: not every type has it">i</span>' : ''}
${M.some(m => m.spk === 'tl') ? '<span class="tip" tabindex="0" data-tip="Lines have dips higher up: check the graph">i</span>' : ''}
${M.some(m => m.spk === 'ob') ? '<span class="tip" tabindex="0" data-tip="Open baffles fall in the bass by design">i</span>' : ''}
<span class="tip" tabindex="0" data-tip="Calculated, not measured">i</span>`;
  }
  OVL.compare = { title: 'Compare designs', render(body, tools) {
    tools.innerHTML = ''; const all = allDesigns(); pick = picked();
    const M = pick.map(id => { const y = all.find(q => q.id === id); try { return measure(y); } catch (e) { lsdLog('compare', e); return { name: y.name, type: sysTypeName(y.spk), why: 'Could not be worked out: ' + e.message, size: '', cost: { total: 0, missing: 0 } }; } });
    const prices = []; M.forEach(m => (m.shop || []).forEach(q => { if (!prices.some(p => p.key === q.key)) prices.push(q); }));
    body.innerHTML = `<div class="pc-pick">${[0, 1, 2].map(i => `<label><i style="background:${COL[i]}"></i><select data-ci="${i}" aria-label="Design ${i + 1}">${i === 2 ? '<option value="">No third design</option>' : ''}${all.map(y => `<option value="${esc(y.id)}" ${pick[i] === y.id ? 'selected' : ''}>${esc(y.name)}</option>`).join('')}</select></label>`).join('')}</div>
${compareHtml(M)}
<details class="pc-price"><summary>Prices (${prices.filter(q => PRICES[q.key] == null && q.price == null).length} missing)</summary><table class="pc-t">${prices.map(q => `<tr><td>${esc(q.name)}</td><td><input type="number" min="0" step="0.01" data-pk="${esc(q.key)}" value="${PRICES[q.key] != null ? PRICES[q.key] : ''}" placeholder="${q.price != null ? q.price : 'price'}" aria-label="Price each of ${esc(q.name)}"></td></tr>`).join('')}</table></details>`;
    const again = open => { const y = body.scrollTop; OVL.compare.render(body, tools); if (open) body.querySelector('.pc-price').open = true; body.scrollTop = y; };
    body.querySelectorAll('[data-ci]').forEach(sel => sel.addEventListener('change', () => { const ids = [...body.querySelectorAll('[data-ci]')].map(q => q.value).filter(Boolean); keep(PICK_KEY, ids); again(); }));
    body.querySelectorAll('[data-pk]').forEach(i => i.addEventListener('change', () => { setPrice(i.dataset.pk, i.value); again(true); }));
  } };

  // ---- where they are opened from --------------------------------------------------------------------------------
  const css = document.createElement('style'); css.textContent = '.pc-t{width:100%;border-collapse:collapse}.pc-t td,.pc-t th{border-bottom:1px solid var(--border);padding:5px 8px;text-align:left;vertical-align:top}.pc-t small,.pc-fig small{display:block;font-weight:400;color:var(--text-faint);font-size:.85em}.pc-t input{width:7em}.pc-cmp{table-layout:fixed}.pc-cmp td{overflow-wrap:anywhere}.pc-cmp i,.pc-pick i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;flex:none}.pc-pick{display:grid;gap:6px;margin-bottom:6px}.pc-pick label{display:flex;align-items:center}.pc-pick select{flex:1;min-width:0}.pc-warn{border:1px solid #c0392b;border-radius:7px;padding:8px 10px}.pc-many{display:flex;gap:8px;align-items:center}.pc-many select{width:auto}.pc-fig{margin:14px 0 0;max-width:720px}.pc-fig svg{width:100%;height:auto}.pc-fig text{fill:var(--text-faint);font-size:12px}.pc-fig figcaption{font-weight:600}.pc-grid{stroke:var(--border);stroke-width:1}.pc-price{margin-top:12px}@media(max-width:600px){.pc-cmp{font-size:12px}.pc-cmp td,.pc-cmp th{padding:4px}}';
  document.head.appendChild(css);
  const GUIDE = '<h3>Build pack and Compare designs</h3><p><b>Build pack</b> (a heading at the bottom of the <b>Lists</b> step) makes one file for the design that is open: a shopping list, the wiring picture and the cut sheets. Open it in a browser and print. Timber is priced from the Sheets window; type your other prices once and they are remembered. Set Speakers to build to 2 for a pair: the sheets are laid out again for both. Glue, wire and filament amounts are estimates.</p><p><b>Compare designs</b> (app menu) puts two or three designs side by side. Save a design first with Library, Systems, Save this design. Bass depth is where each curve falls 3 and 6 dB below its own midband. Loudest is worked out for sealed, ported and tapped horn designs. Cost adds only the items you have priced.</p>';
  TL_GUIDE += GUIDE; for (const id of Object.keys(GT)) if (id !== 'xo' && id !== 'room') GT[id].guide = (GT[id].guide || '') + GUIDE;
  window.lsdPack = { speakers, setSpeakers: n => keep(NKEY, { n: +n }), save: packSave, bigSay, collect, packHtml, openSys, withDesign, shopList, shopCost, setPrice, get prices() { return PRICES; }, set prices(o) { PRICES = o; keep(PRICE_KEY, PRICES); }, designName };
  window.lsdCompare = { measure, graph, at, bassTo, all: allDesigns };
})();
