(() => { const st = document.createElement('style'); st.textContent = `/* v0.533 readouts: a pill only where a press opens something, plain words elsewhere */
.g-hud .stat, #hud .stat, #meh-hud .stat{display:flex;align-items:baseline;gap:6px;padding:4px 8px;background:none;border:1px solid transparent;box-shadow:none;border-radius:8px;min-width:0;white-space:nowrap;cursor:help;pointer-events:auto;text-shadow:0 0 3px var(--bg),0 0 6px var(--bg);}
.g-hud .stat.tap, #hud .stat.tap, #meh-hud .stat.tap{background:var(--accent-soft);border-color:var(--accent);cursor:pointer;text-shadow:none;}
.g-hud .stat.tap::after, #hud .stat.tap::after, #meh-hud .stat.tap::after{content:"\\203A";color:var(--accent);font-size:16px;font-weight:700;line-height:1;align-self:center;}
.g-hud .stat.acc .v, #hud .stat.acc .v, #meh-hud .stat.acc .v{font-size:14.5px;line-height:inherit;}
.g-hud.hud-col, #hud.hud-col, #meh-hud.hud-col{gap:2px;}
.g-hud.hud-col .stat, #hud.hud-col .stat, #meh-hud.hud-col .stat{align-self:flex-start;}
#run-bar .rb-ofb i:not([hidden]){width:auto;min-width:14px;height:14px;right:0;top:1px;padding:0 3px;box-sizing:border-box;border-radius:7px;font:700 9.5px/14px inherit;font-family:inherit;font-style:normal;text-align:center;color:#1b1f26;}
#run-bar .rb-ofb i.bad:not([hidden]){color:#fff;}
.fp-head .g-lev{font-size:11.5px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-right:8px;}
body.bub-notips .tip, body.bub-nowarn .sidepane :not(.g-notes) > .g-note.warn, body.bub-nowork #meh-busy{display:none!important;}
#bub-sec .bb-h{display:flex;justify-content:space-between;align-items:center;width:100%;height:32px;margin:3px 0 0;padding:0 8px;border:0;border-radius:8px;background:var(--panel-2);color:var(--text);font:inherit;font-size:13px;font-weight:600;cursor:pointer;}
#bub-sec .bb-h span{font-weight:500;color:var(--accent);} #bub-sec .checkline{display:flex;align-items:center;min-height:32px;margin:0 8px;} #bub-sec .bb-h:focus-visible,#col-sec button:focus-visible{outline:2px solid var(--accent);outline-offset:1px;}
#bub-sec .btn.rst, #col-sec .btn.rst{width:auto;margin:10px auto 0;display:block;}
#col-sec .cl-g{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0;} #col-sec .cl-b{display:flex;align-items:center;gap:8px;min-height:34px;padding:0 8px;border:1px solid var(--border);border-radius:8px;background:var(--panel-2);color:var(--text);font:inherit;font-size:13px;text-align:left;cursor:pointer;}
#col-sec .cl-b i{flex:none;width:20px;height:20px;border-radius:5px;} #col-sec .cl-b[aria-pressed=true]{border-color:var(--text);}
#col-sec .cl-x{border:1px solid var(--border);border-radius:10px;padding:10px;} #col-sec .cl-x>div{display:flex;align-items:center;justify-content:space-between;} #col-sec .cl-x input[type=text]{width:84px;font-family:"IBM Plex Mono",monospace;text-align:right;}
#col-sec .cl-q{margin:8px 0;gap:4px;} #col-sec .cl-q button{width:28px;height:28px;padding:0;border-radius:50%;border:2px solid transparent;cursor:pointer;} #col-sec .cl-q button[aria-pressed=true]{border-color:var(--text);}
#col-sec input[type=range].cl-hue{width:100%;height:14px;margin:4px 0;border-radius:7px;appearance:none;-webkit-appearance:none;background:linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red);} #col-sec .cl-hue::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;border:3px solid #fff;background:var(--hue,#f80);box-shadow:0 0 0 1px #0006;} #col-sec .cl-hue::-moz-range-thumb{width:18px;height:18px;border-radius:50%;border:3px solid #fff;background:var(--hue,#f80);}
#col-sec .cl-ok{margin-top:6px;font-size:12px;color:var(--good);} #col-sec .cl-ok.bad{color:var(--copper);}
/* one colour for one thing, on every graph */
.fq-curve{stroke:var(--c-resp);} .fq-area,.fq-band{fill:var(--c-resp);} .fq-mid{stroke:var(--c-baf);} .fq-raw{stroke:var(--c-drv);}
:is(#tab-xo,#tab-meh) .fq-mid, .fq-tgt.tg-mid{stroke:var(--c-m);} :is(#tab-xo,#tab-meh) .fq-woof, .fq-tgt.tg-woof{stroke:var(--c-w);} :is(#tab-xo,#tab-meh) .fq-hf, .fq-tgt.tg-hf{stroke:var(--c-t);}
.fp-legend i[style*="--accent"]{background:var(--c-resp)!important;} .fp-legend i[style*="--mid-c"]{background:var(--c-baf)!important;} .fp-legend i[style*="--text-faint"]{background:var(--c-drv)!important;}
:is(#tab-xo,#tab-meh) .fp-legend i[style*="--mid-c"]{background:var(--c-m)!important;} :is(#tab-xo,#tab-meh) .fp-legend i[style*="--good"]{background:var(--c-w)!important;} :is(#tab-xo,#tab-meh) .fp-legend i[style*="--copper"]{background:var(--c-t)!important;}
.ts .ts-t.ts-t.on:not(#_){background:var(--c-tool);color:var(--c-tool-ink);}
#bub-sec .field.bb, #col-sec .field.cl{display:block;} #bub-sec .bb .checkline{display:flex;width:auto;float:none;position:static;} #bub-sec .bb-h{box-sizing:border-box;} #col-sec .cl-b{font-size:12.5px;white-space:nowrap;padding:0 7px;gap:7px;}
/* the multi-entry horn says that it is working */
#meh-busy:not([hidden]){left:50%;top:56px;bottom:auto!important;transform:translateX(-50%);width:max-content;max-width:90%;height:auto;clip-path:none;overflow:visible;padding:6px 12px;border:1px solid var(--accent);border-radius:8px;background:var(--panel);color:var(--text);font-size:12.5px;pointer-events:none;z-index:6;}
.g-hud .stat .k, #hud .stat .k, #meh-hud .stat .k{white-space:nowrap;overflow-wrap:normal;} .g-hud .stat .v, #hud .stat .v, #meh-hud .stat .v{white-space:normal;overflow-wrap:normal;word-break:normal;}
/* Undo and Redo are on the strip beside the model */
.tabpane:has(.ts) .sidepane .histrow{display:none!important;}
:is(.g-hud,#hud,#meh-hud) > .stat .k{flex:none;word-break:normal!important;} :is(.g-hud,#hud,#meh-hud) > .stat.acc{gap:5px;} :is(.g-hud,#hud,#meh-hud) > .stat.acc .v{white-space:nowrap;flex:none;}
`; (document.body || document.head).appendChild(st); })();
/* v0.533 lsdLevel: how loud the finished speaker plays: 2.83 V, 1 m, the box, baffle and crossover counted. Never the bare driver's figure unless it says so */
window.lsdLevel = (() => {
  const L = { last: {} }, lg = x => 10 * Math.log10(x);
  // power average over a band, the points weighted by their share of the octaves
  const mean = (c, a, b, f = () => 0) => { let s = 0, w = 0; for (let i = 0; i < c.length; i++) { const p = c[i]; if (p[0] < a || p[0] > b || !isFinite(p[1])) continue; const q = Math.log((c[i + 1] || p)[0] / (c[i - 1] || p)[0]); s += q * Math.pow(10, (p[1] + f(p[0])) / 10); w += q; } return w ? lg(s / w) : NaN; };
  // the driver's own level at 2.83 V from its Fs, Vas and Qes, into a half space
  const drv = w => w && w.Fs > 0 && w.Vas > 0 && w.Qes > 0 && w.Re > 0 ? 112.1 + lg(9.64e-10 * w.Fs ** 3 * w.Vas / w.Qes) + lg(8 / w.Re) : NaN;
  L.drv = drv; L.mean = mean;
  L.calc = id => { const t = GT[id], s = t && t.s, d = t && t.d; if (id === 'meh' || id === 'esl' || id === 'planar') return null;
    if (flowHasXo()) { const X = GT.xo, x = X.s, D = X.compute(x); if (!D || !D.sum || !D.sum.length) return null;
      if (D.act) { const v = [['Tweeter', x.tSens], ['Mid', x.ways > 2 && x.mSens], ['Woofer', x.wSens]].filter(q => +q[1] > 0); return v.length ? { each: v, why: 'Each driver on its own amp channel' } : null; }
      const z = D.zMin > 0 ? D.zMin / 0.8 : NaN; return out(mean(D.sum, 300, 3000) + +x.wSens + 2 * lg(xoOwnN(x, 'w') || 1), z, '300 Hz to 3 kHz'); }
    const w = flowWoofer() || {};
    if (id === 'th' || id === 'fh' || id === 'bp') { if (!d || !d.B || !d.curve) return null; const lo = d.B.f3, hi = Math.max(lo * 1.3, Math.min(100, d.B.fu || 100)); return out(mean(d.curve, lo, hi) + 2 * lg(2.83 / s.V), 1.25 * w.Re, `${Math.round(lo)} to ${Math.round(hi)} Hz`); }
    const sub = w.Sd >= 200, a = sub ? Math.max(20, d && d.f3 || 30) : 300, b = sub ? Math.max(100, a * 1.5) : 3000, band = sub ? `${Math.round(a)} to ${Math.round(b)} Hz` : '300 Hz to 3 kHz';
    if (id === 'print') return d && d.curve ? out(mean(d.curve, a, b), 1.25 * w.Re, band) : null;
    let own = drv(w), re = w.Re, c = null, f; if (id === 'sealed' || id === 'ported') { if (!d || !d.curve) return null; own = d.spl + lg(8 / d.ReEq); re = d.ReEq; c = d.curve; f = d.bs && d.bs.db ? d.bs.db : undefined; } else { const q = lsdSys.curve(id); c = q && q.c; }
    if (!c || !isFinite(own)) return null; const top = c[c.length - 1], g = c.concat([1.26, 1.6, 2, 2.5, 3.2, 4, 5].map(k => [top[0] * k, top[1]]).filter(p => p[0] <= 4000)); return out(own + mean(g, a, b, f), 1.25 * re, band); };
  // the lowest frequency that reaches 3 dB under the driver's own level, as the box types say it
  L.f3 = id => { try { const q = lsdSys.curve(id), c = q && q.c, i = c ? c.findIndex(p => p[1] >= -3) : -1; if (i < 1) return 0; const a = c[i - 1], b = c[i]; return a[0] * Math.pow(b[0] / a[0], (-3 - a[1]) / (b[1] - a[1])); } catch (e) { return 0; } };
  const out = (v, z, band) => isFinite(v) ? { v, z, band, one: z > 0 ? v - lg(8 / z) : NaN } : null;
  L.text = r => !r ? '' : r.each ? r.each.map(q => `${q[0][0]} ${Math.round(q[1])}`).join(' · ') : String(Math.round(r.v));
  L.words = r => r.each ? r.each.map(q => `${q[0]} ${(+q[1]).toFixed(1)} dB`).join(', ') + ', each at 2.83 V, 1 m' : `Average ${r.band} at 2.83 V, 1 m, no room` + (isFinite(r.one) ? `. At 1 W: ${Math.round(r.one)} dB (${Math.round(r.z)} Ω)` : '');
  let tm = 0; L.soon = () => { clearTimeout(tm); tm = setTimeout(L.now, 200); };
  L.now = () => { clearTimeout(tm); const id = FLOW.spk; let r = null; try { r = drvStandIn(id) ? null : L.calc(id); } catch (e) { lsdLog('level', e); } L.last[id] = r; lsdBub.level(); return r; };
  return L;
})();

/* v0.533 lsdBub: which data bubbles show, their words, and touch */
window.lsdBub = (() => {
  const B = {}, KEY = 'lsd-bub'; let S = { off: false, v: {} };
  const load = v => { try { const o = JSON.parse(v || 'null'); S = { off: !!(o && o.off), v: o && o.v && typeof o.v === 'object' ? o.v : {} }; } catch (e) { S = { off: false, v: {} }; } };
  const norm = t => t.replace(/\(.*?\)/g, '').replace(/\bat [\d.]+ ?W\b|[^a-z0-9 ]/gi, '').trim().toLowerCase().replace(/\s+/g, '-');
  const G = [['model', 'Model', { 'model-accuracy': 1, level: 1, f3: 1, 'qtc-f3': 1, plays: 1, 'box-volume': 1 }], ['xo', 'Crossover', { crossover: 1, 'lowest-impedance': 1, 'main-amp-lowest': 1, level: 1 }], ['room', 'Room', { 'lowest-mode': 1, 'bass-spread-at-seat': 1, level: 1 }], ['graph', 'Graph', { values: 1, level: 1 }], ['panels', 'Panels', { tips: 1, names: 1, warn: 1 }], ['msg', 'Messages', { faded: 1, work: 1, fail: 1, change: 1 }]];
  const FIX = { graph: [['values', 'Values at the pointer'], ['level', 'Level']], panels: [['tips', 'i popups'], ['names', 'Button names'], ['warn', 'Warnings']], msg: [['fail', 'Failed saves and solves', 1], ['change', 'Changed numbers', 1], ['faded', 'Why a button is faded'], ['work', 'Working notes']] };
  const LIST = { xo: ['Model accuracy', 'Level', 'Crossover', 'Summed ripple', 'Off target', 'Breakup down', 'Lowest impedance'], room: ['Model accuracy', 'Level', 'Lowest mode', 'Schroeder', 'RT60 / target', 'Early reflections', 'Bass spread at seat', 'Seat-to-seat spread'] };
  const LOCK = { 'msg.fail': 1, 'msg.change': 1 }, WORDS = { f3: '3 dB down here', 'qtc-f3': '3 dB down here', external: 'Outside, W × D × H', 'external-size': 'Outside, W × D × H', size: 'Outside, W × H × D', 'net-volume': 'Air inside, parts taken off', 'internal-volume': 'Air inside', 'lowest-mode': 'The room rings lowest here', schroeder: 'Single modes matter below this', 'bass-spread-at-seat': 'Peaks and dips, 20 to 200 Hz', 'lowest-impedance': 'The hardest load for the amp', 'main-amp-lowest': 'The hardest load for the amp', crossover: 'Where the drivers hand over', 'summed-ripple': 'Highest to lowest, whole speaker', 'off-target': 'Furthest from the target slope', 'breakup-down': 'How far cone breakup is held down', excursion: 'Share of safe cone travel', 'max-spl': 'Loudest at rated power', 'port-air-speed': 'Over 17 m/s can chuff', plays: 'The band it covers, −3 dB', 'baffle-step': 'Bass spreads round the box below this' };
  B.on = k => { if (LOCK[k]) return true; if (S.off) return false; if (k in S.v) return !!S.v[k]; const [g, n] = k.split('.'), q = G.find(x => x[0] === g); return !!(q && q[2][n]); };
  B.set = (k, v) => { if (LOCK[k]) return; S.v[k] = v ? 1 : 0; save(); }; B.master = v => { S.off = !v; save(); }; B.reset = () => { S = { off: false, v: {} }; APP.allDims = false; save(); redraw(); }; B.get = () => JSON.stringify(S); B.load = v => { load(v); apply(); };
  const save = () => { lsdLS.setItem(KEY, JSON.stringify(S)); apply(); };
  const redraw = () => { try { appApply(); boxHandlesSync(); if (GT[window.appTab]) gDraw(GT[window.appTab]); } catch (e) { lsdLog('sizes', e); } };
  const hudOf = id => { const p = document.getElementById('tab-' + id); return p && p.querySelector('.g-hud, #hud, #meh-hud'); }, grp = id => id === 'xo' || id === 'room' ? id : 'model';
  const kOf = st => norm((st.querySelector('.k') || st).textContent), lab = st => st.querySelector('.k').textContent.replace(/\(.*?\)|\bat [\d.]+ ?W\b/g, '').replace(/\s+/g, ' ').trim();
  // the readouts of one view: level added, the rest shown or hidden
  B.hud = (hud, id) => { if (!hud) return; const g = grp(id), set = (cls, k, v, u, acc) => { let e = hud.querySelector(':scope > .' + cls); if (!v) { if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.className = 'stat ' + cls; e.innerHTML = '<div class="k"></div><div class="v mono"></div>'; const a = cls !== 's-lev' && hud.querySelector(':scope > .s-lev') || hud.querySelector(':scope > .stat.acc'); a ? a.after(e) : hud.prepend(e); } const h = escH(v) + (u ? `<span class="u">${u}</span>` : ''); e.firstChild.textContent = k; if (e.lastChild._h !== h) { e.lastChild._h = h; e.lastChild.innerHTML = h; } };
    if (id === 'xo') { const s = GT.xo.s; set('s-xo', 'Crossover', s.ways == 4 ? `${s.f3} / ${s.f2} / ${s.f1}` : s.ways == 3 ? `${s.f2} / ${s.f1}` : String(s.f1), 'Hz'); }
    const r = lsdLevel.last[FLOW.spk]; set('s-lev', 'Level', r ? lsdLevel.text(r) : '', 'dB');
    if (id === 'tl' || id === 'ob') { const f = lsdLevel.f3(id); set('s-f3', 'F3', f ? String(Math.round(f)) : '', 'Hz'); }
    if (id === 'print') hud.querySelectorAll(':scope > .stat').forEach(st => { if (kOf(st) === 'qtc-f3') { const v = st.querySelector('.v'), m = /\/\s*([\d.]+)/.exec(v.textContent); if (m) { st.querySelector('.k').textContent = 'F3'; v.innerHTML = m[1] + '<span class="u">Hz</span>'; } } });
    hud.querySelectorAll(':scope > .stat').forEach(st => { const k = st.classList.contains('acc') ? 'model-accuracy' : kOf(st), hide = !B.on(g + '.' + k) || k === 'sensitivity' || k === 'level' && !st.classList.contains('s-lev'); if (st.classList.contains('hud-hide') !== hide) st.classList.toggle('hud-hide', hide); }); };
  B.level = () => { ['xo', 'room', FLOW.spk].forEach(id => B.hud(hudOf(id), id)); const r = lsdLevel.last[FLOW.spk], t = r && B.on('graph.level') ? r.each ? lsdLevel.text(r) + ' dB' : Math.round(r.v) + ' dB 2.83V/1m' + (window.appTab === 'room' ? ', no room' : '') : ''; const p = document.getElementById('tab-' + window.appTab), h = p && p.querySelector('.fp-head'); if (h) { let e = h.querySelector('.g-lev'); if (!e && t) { e = document.createElement('span'); e.className = 'g-lev'; h.prepend(e); } if (e) { e.hidden = !t; if (e._t !== t || e._w !== h.clientWidth) { e._t = t; e._w = h.clientWidth; e.textContent = t; if (t && e.scrollWidth > e.clientWidth + 1) e.textContent = t.replace(' 2.83V/1m', ''); if (t && e.scrollWidth > e.clientWidth + 1) e.textContent = t.split(' 2.83V')[0]; if (t && e.scrollWidth > e.clientWidth + 1) e.textContent = ''; } } } };
  const hf = window.hudFilter; window.hudFilter = function (hud, id) { hf.apply(this, arguments); B.hud(hud, id); lsdLevel.soon(); };
  const ft = window.flowTags; window.flowTags = function () { const r = ft.apply(this, arguments); if (lsdLevel.last[FLOW.spk] === undefined) lsdLevel.now(); else lsdLevel.soon(); return r; };
  const rows = g => { if (FIX[g]) return FIX[g]; const id = g === 'model' ? FLOW.spk : g, hud = hudOf(id), seen = {}, out = [], add = (n, k) => { if (k !== 'sensitivity' && !seen[k]) { seen[k] = 1; out.push([k, n]); } }; (g === 'model' ? ['Model accuracy', 'Level'].concat(['sealed', 'ported'].includes(id) ? ['Box volume'] : []) : LIST[g]).forEach(n => add(n === 'Model accuracy' ? 'Accuracy' : n, norm(n)));
    if (hud) hud.querySelectorAll(':scope > .stat').forEach(st => { if (st.classList.contains('acc') || st.classList.contains('s-rs')) return; add(lab(st), kOf(st)); }); return out; };
  B.rows = rows;
  const apply = () => { const c = document.body.classList; c.toggle('bub-notips', !B.on('panels.tips')); c.toggle('bub-nowarn', !B.on('panels.warn')); c.toggle('bub-nowork', !B.on('msg.work')); B.level(); paint(); };
  // ---- Settings, Data bubbles
  const sec = document.createElement('section'); sec.className = 'grp collapsed'; sec.id = 'bub-sec'; sec.innerHTML = '<h2 data-col="1" role="button" tabindex="0"><span class="chev">▾</span>Data bubbles</h2><div class="field bb"></div>'; const body = sec.lastChild, open = {};
  const chk = (k, n, on, dis) => `<label class="checkline"><input type="checkbox" data-bb="${k}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''}> ${escH(n)}</label>`;
  const paint = () => { if (sec.classList.contains('collapsed') || !sec.isConnected) return; const o = chk('*', 'Show data bubbles', !S.off) + G.map(([g, n]) => { const R = rows(g), x = R.filter(r => B.on(g + '.' + r[0])).length + (g === 'model' && APP.allDims ? 1 : 0), N = R.length + (g === 'model' ? 1 : 0); return `<button type="button" class="bb-h" data-bg="${g}" aria-expanded="${!!open[g]}">${n}<span>${x} of ${N} on ${open[g] ? '▾' : '▸'}</span></button>` + (open[g] ? R.map(r => chk(g + '.' + r[0], r[1], B.on(g + '.' + r[0]), S.off || r[2])).join('') + (g === 'model' ? chk('dims', 'Show all sizes', !!APP.allDims) : '') : ''); }).join('') + '<button type="button" class="btn rst" data-bb="reset">Reset to defaults</button>'; if (body._h !== o) { const a = document.activeElement, k = body.contains(a) && (a.dataset.bb || a.dataset.bg); body._h = o; body.innerHTML = o; if (k) { const q = body.querySelector(`[data-bb="${k}"],[data-bg="${k}"]`); if (q) q.focus(); } } };
  body.addEventListener('change', e => { const k = e.target.dataset.bb; if (!k) return; if (k === '*') B.master(e.target.checked); else if (k === 'dims') { APP.allDims = e.target.checked; redraw(); paint(); } else B.set(k, e.target.checked); });
  body.addEventListener('click', e => { const g = e.target.closest('[data-bg]'); if (g) { open[g.dataset.bg] = !open[g.dataset.bg]; paint(); } else if (e.target.closest('[data-bb=reset]')) B.reset(); });
  B.sec = sec; B.paint = paint; B.open = g => { open[g] = true; paint(); };
  // ---- touch: a press on a plain readout says what it is; a held button says its name, and the hold does not press it
  const stOf = e => { const s = e.target && e.target.closest && e.target.closest('.g-hud > .stat, #hud > .stat, #meh-hud > .stat'); return s && !s.classList.contains('tap') ? s : null; };
  B.words = st => st.classList.contains('s-lev') ? lsdLevel.words(lsdLevel.last[FLOW.spk]) + (window.appTab === 'room' ? '. Without the room' : '') : WORDS[st.classList.contains('acc') ? 'acc' : kOf(st)] || lab(st); WORDS.acc = 'How close these figures should be';
  let swallow = 0, hold = 0, from = null;
  window.addEventListener('click', e => { if (swallow && Date.now() - swallow < 700) { swallow = 0; e.preventDefault(); e.stopImmediatePropagation(); return; } swallow = 0; const st = stOf(e); if (!st) return; e.stopImmediatePropagation(); if (st._p && lsdTips.at() === st) { st._p = 0; lsdTips.hide(); } else { st._p = 1; lsdTips.say(st, B.words(st), true); } }, true);
  document.addEventListener('mouseover', e => { const st = stOf(e); if (st && !lsdTips.at()) { st._p = 0; lsdTips.say(st, B.words(st)); } });
  const nameOf = b => (b.title || b.dataset.ttl || b.getAttribute('aria-label') || '').split(/[.:·\n]/)[0].trim(), end = () => { clearTimeout(hold); hold = 0; from = null; };
  B.held = (b, dis) => { hold = 0; swallow = Date.now() + 1e5; lsdTips.say(b, dis ? b.title || nameOf(b) : nameOf(b), true); };
  window.addEventListener('pointerdown', e => { end(); if (e.pointerType !== 'touch' || !e.isPrimary) return; const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('button, .btn, [role=button], [role=tab]'); if (!b || b.closest('h2, .mv-h')) return; const dis = b.disabled || b.getAttribute('aria-disabled') === 'true'; if (!B.on(dis ? 'msg.faded' : 'panels.names') || !nameOf(b)) return; from = [e.clientX, e.clientY]; hold = setTimeout(() => B.held(b, dis), 450); }, true);
  window.addEventListener('pointermove', e => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 10) end(); }, true);
  window.addEventListener('pointerup', () => { end(); if (swallow > Date.now()) swallow = Date.now(); }, true); window.addEventListener('pointercancel', () => { end(); swallow = 0; }, true);
  document.addEventListener('contextmenu', e => { if (swallow) e.preventDefault(); }, true);
  // names off: the browser's own hover words go too
  document.addEventListener('mouseover', e => { const b = e.target.closest && e.target.closest('button[title], button[data-ttl]'); if (!b) return; const on = B.on(b.disabled ? 'msg.faded' : 'panels.names'); if (!on && b.title) { b.dataset.ttl = b.title; b.removeAttribute('title'); } else if (on && b.dataset.ttl) { b.title = b.dataset.ttl; delete b.dataset.ttl; } }, true);
  load(lsdLS.getItem(KEY)); lsdLS.on(k => k === KEY, (k, v) => B.load(v)); setTimeout(apply, 0);
  return B;
})();

/* v0.533 lsdCol: nine colours, one set for each theme */
window.lsdCol = (() => {
  const C = {}, KEY = 'lsd-cols', D = [['hand', 'Handles', '#FF8A28', '#D96400'], ['tool', 'Selected tools', '#5FB0B6', '#2F6E73'], ['t', 'Tweeter', '#F5C84B', '#9A6A00'], ['m', 'Midrange', '#7BDC8B', '#2F7D3A'], ['w', 'Woofer', '#5AA5FF', '#2563B0'], ['box', 'Box outline', '#1B1D21', '#1B1D21'], ['resp', 'Response line', '#5FB0B6', '#2F6E73'], ['baf', 'With baffle', '#A88BEB', '#7B5CC4'], ['drv', 'Driver alone', '#9AA1AB', '#4F5662']], QUICK = ['#FF8A28', '#FFD93D', '#5AC8FF', '#FFFFFF', '#3B8CFF', '#FF5A5A', '#B78BFF', '#3DD1B4'];
  let S = { dark: {}, light: {} }, side = '', pick = 'hand'; const okHex = v => /^#[0-9a-f]{6}$/i.test(v);
  const now = () => { const t = document.documentElement.dataset.theme; return t === 'dark' || t === 'light' ? t : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; };
  const load = v => { S = { dark: {}, light: {} }; try { const o = JSON.parse(v || 'null'); ['dark', 'light'].forEach(t => D.forEach(d => { const x = o && o[t] && o[t][d[0]]; if (okHex(x)) S[t][d[0]] = x; })); } catch (e) {} };
  C.def = (k, t) => { const d = D.find(x => x[0] === k); return d[t === 'light' ? 3 : 2]; }; C.get = (k, t = now()) => S[t][k] || C.def(k, t); C.ink = () => parseInt(C.get('box').slice(1), 16); C.list = D;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  C.seen = (k, t) => con(C.get(k, t), k === 'box' ? '#C9A978' : t === 'dark' ? '#14171C' : '#F4F5F7') >= (k === 'hand' || k === 't' ? 2.5 : 3);
  const hue = h => { const [r, g, b] = rgb(h), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; return !d ? 0 : Math.round(60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4)); }, ofHue = (h, t) => { const L = t === 'dark' ? 0.6 : 0.36, a = Math.min(L, 1 - L) * 0.95, f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + (f(0) + f(8) + f(4)).toUpperCase(); };
  let was = ''; const apply = () => { const st = document.documentElement.style; D.forEach(d => st.setProperty('--c-' + d[0], C.get(d[0]))); st.setProperty('--hdl', C.get('hand')); st.setProperty('--c-tool-ink', con(C.get('tool'), '#FFFFFF') >= 3 ? '#fff' : '#14171C'); const h = parseInt(C.get('hand').slice(1), 16), k = h + '/' + C.ink(); if ('HDL_COL' in window) window.HDL_COL = h; if (was && was !== k) try { const t = GT[window.appTab]; boxHandlesSync(); if (t && t.group && t.d) gDraw(t); } catch (e) { lsdLog('colours', e); } was = k; paint(); };
  C.apply = apply; C.set = (k, v, t = now()) => { if (!okHex(v)) return false; if (v.toUpperCase() === C.def(k, t)) delete S[t][k]; else S[t][k] = v.toUpperCase(); lsdLS.setItem(KEY, JSON.stringify(S)); apply(); return true; }; C.reset = () => { S = { dark: {}, light: {} }; lsdLS.setItem(KEY, JSON.stringify(S)); apply(); }; C.load = v => { load(v); apply(); }; C.changed = () => Object.keys(S.dark).length + Object.keys(S.light).length; C.raw = () => JSON.stringify(S);
  const sec = document.createElement('section'); sec.className = 'grp collapsed'; sec.id = 'col-sec'; sec.innerHTML = '<h2 data-col="1" role="button" tabindex="0"><span class="chev">▾</span>Colours</h2><div class="field cl"></div>'; const body = sec.lastChild;
  const paint = () => { if (sec.classList.contains('collapsed') || !sec.isConnected) return; const t = side || now(), d = D.find(x => x[0] === pick), v = C.get(pick, t), ok = C.seen(pick, t);
    const o = `<div class="field-row"><label>Colours for</label></div><div class="seg" role="group" aria-label="Colours for">${['dark', 'light'].map(x => `<button type="button" data-cs="${x}" class="${x === t ? 'active' : ''}" aria-pressed="${x === t}">${x === 'dark' ? 'Dark' : 'Light'}</button>`).join('')}</div><div class="cl-g">${D.map(x => `<button type="button" class="cl-b" data-ck="${x[0]}" aria-pressed="${x[0] === pick}"><i style="background:${C.get(x[0], t)}"></i>${x[1]}</button>`).join('')}</div>`
      + `<div class="cl-x"><div><b>${d[1]}</b><input type="text" data-cx="1" value="${v}" maxlength="7" spellcheck="false" aria-label="${d[1]} colour code"></div><div class="cl-q">${QUICK.map(q => `<button type="button" data-cq="${q}" style="background:${q}" aria-label="${q}" aria-pressed="${q === v}"></button>`).join('')}</div><input type="range" class="cl-hue" min="0" max="359" value="${hue(v)}" style="--hue:${v}" aria-label="Hue"><div class="cl-ok ${ok ? '' : 'bad'}">${ok ? '✓ Easy to see' : 'Hard to see'} on ${pick === 'box' ? 'wood' : t === 'dark' ? 'the dark background' : 'the light background'}</div></div><button type="button" class="btn rst" data-cr="1">Reset to defaults</button>`;
    if (body._h !== o) { const a = document.activeElement, q = body.contains(a) && ['ck', 'cq', 'cs'].map(n => a.dataset[n] && `[data-${n}="${a.dataset[n]}"]`).find(Boolean); body._h = o; body.innerHTML = o; if (q) { const e = body.querySelector(q); if (e) e.focus(); } } };
  body.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const x = b.dataset, t = side || now(); if (x.cs) { side = x.cs; paint(); } else if (x.ck) { pick = x.ck; paint(); } else if (x.cq) C.set(pick, x.cq, t); else if (x.cr) C.reset(); });
  body.addEventListener('input', e => { if (!e.target.classList.contains('cl-hue')) return; const v = ofHue(+e.target.value, side || now()); e.target.style.setProperty('--hue', v); body.querySelector('[data-cx]').value = v; });
  body.addEventListener('change', e => { const t = side || now(); if (e.target.classList.contains('cl-hue')) C.set(pick, ofHue(+e.target.value, t), t); else if (e.target.dataset.cx) { const v = e.target.value.trim().replace(/^#?/, '#'); if (!C.set(pick, v, t)) e.target.value = C.get(pick, t); } });
  C.sec = sec; C.paint = paint; C.pick = k => { pick = k; paint(); };
  // both sections sit under General
  [lsdBub, C].forEach(X => { const h = X.sec.firstChild, flip = () => { X.sec.classList.toggle('collapsed'); X.paint(); }; h.onclick = e => { if (!e.target.closest('.mv-h, .tip')) flip(); }; h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }; });
  const sp = window.setPlace; window.setPlace = function () { const r = sp.apply(this, arguments), p = flowPane(window.appTab), g = p && p.querySelector(':scope > #set-sec'); if (g) { if (WS.step !== 'display') [C.sec, lsdBub.sec].forEach(s => s.classList.add('collapsed')); if (g.nextElementSibling !== C.sec) g.after(C.sec); if (C.sec.nextElementSibling !== lsdBub.sec) C.sec.after(lsdBub.sec); paint(); lsdBub.paint(); } return r; };
  lsdRows.own.Colours = () => C.changed() ? C.changed() + ' changed' : 'Default'; lsdRows.own['Data bubbles'] = () => { const n = JSON.parse(lsdBub.get()); return n.off ? 'Off' : Object.keys(n.v).length ? 'Changed' : 'On'; };
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', apply);
  load(lsdLS.getItem(KEY)); lsdLS.on(k => k === KEY, (k, v) => C.load(v)); apply();
  return C;
})();

