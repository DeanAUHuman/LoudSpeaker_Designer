(() => { const st = document.createElement('style'); st.textContent = `/* v0.534 the graph bar on a phone: Graph, the handle, the buttons */
.fp-gb{display:none;box-sizing:border-box;height:24px;align-items:center;justify-content:center;gap:7px;margin:0;padding:0 10px;border:1px solid var(--line);border-radius:7px;background:var(--panel);color:var(--text);font:600 12.5px/1 "IBM Plex Sans",system-ui,sans-serif;cursor:pointer;position:relative;z-index:7;} .fp-gb::after{content:"";position:absolute;inset:-5px -3px;} .fp-gb:focus-visible{outline:2px solid var(--accent);outline-offset:1px;}
body:is(.ph,.gm) .p2d-has > .fp-head > .fp-gb{display:flex;} body:is(.ph,.gm) .p2d-has > .p2d-rail:not(#_){display:none!important;} body.ph .p2d-has > .fp-head > .g-lev:not(#_){display:none!important;}
body.ph:not(.ph-side) .mainpane > :not(.p2d-has) > .fp-head > .g-lev ~ .fp-title:not(#_){display:none!important;}
body.ph .mainpane > .p2d-has:is(.g-fp,#freqpanel,#meh-freqpanel) > .fp-head{padding-left:5px;}
body.ph:not(.ph-side) .p2d-has > .fp-head > .fp-gb{flex:0 0 31%;}
body.ph:not(.ph-side) .p2d-has > .fp-grip{left:34%;right:auto;width:32%;} body.ph:not(.ph-side) .p2d-has > .fp-grip::after{width:calc(100% - 6px);height:22px;border-radius:7px;opacity:1;background:linear-gradient(var(--text-dim),var(--text-dim)) center calc(50% - 3px)/54px 2px no-repeat,linear-gradient(var(--text-dim),var(--text-dim)) center calc(50% + 3px)/54px 2px no-repeat,color-mix(in srgb,var(--text) 9%,var(--panel-2));}
body.ph.ph-side.fp-min .fp-head > .fp-gb:not(#_){display:none!important;}
#g-menu{position:fixed;z-index:58;box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;gap:1px 4px;padding:5px;border:1px solid var(--line);border-radius:10px;background:var(--panel);box-shadow:0 10px 30px rgba(0,0,0,.45);overflow-y:auto;overscroll-behavior:contain;} #g-menu[hidden]{display:none;}
#g-menu button{display:flex;align-items:center;gap:8px;height:32px;min-width:0;margin:0;padding:0 10px 0 7px;border:0;border-radius:7px;background:none;color:var(--text);font:500 13px/1 "IBM Plex Sans",system-ui,sans-serif;text-align:left;white-space:nowrap;cursor:pointer;} #g-menu button[aria-checked=true]{background:var(--lit,var(--panel-2));} #g-menu button:disabled{opacity:.4;} #g-menu button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;}
#g-menu i{flex:none;width:15px;height:15px;box-sizing:border-box;border:1.5px solid var(--text-dim);border-radius:4px;display:grid;place-items:center;} #g-menu [role=menuitemradio] i{border-radius:50%;} #g-menu [aria-checked=true] i{background:var(--accent);border-color:var(--accent);} #g-menu [aria-checked=true] i::after{content:"";width:7px;height:3.5px;border:solid var(--accent-ink,#fff);border-width:0 0 1.8px 1.8px;transform:translateY(-1px) rotate(-45deg);}
@media (max-height:500px){ #g-menu button{height:29px;} }
/* v0.534 the readouts: one line each, 22 px high, everywhere */
:is(.g-hud,#hud,#meh-hud) > .stat.stat:not(#_):not(#_):where(:not(.hud-hide):not(.hud-cut):not(.hud-ovl):not([hidden])){display:inline-flex!important;align-items:center;gap:4px;height:22px!important;min-height:0!important;min-width:0!important;width:auto;max-width:100%;padding:0 8px!important;box-sizing:border-box;flex:none;border:1px solid var(--line);border-radius:11px;background:var(--panel);box-shadow:none;backdrop-filter:none;overflow:hidden;}
:is(.g-hud,#hud,#meh-hud) > .stat.stat:not(#_):not(#_) > .k{margin:0!important;font-size:10.5px!important;line-height:1;letter-spacing:0;text-transform:none;white-space:nowrap!important;color:var(--text-dim);}
:is(.g-hud,#hud,#meh-hud) > .stat.stat:not(#_):not(#_) > .v{font-size:12.5px!important;line-height:1!important;white-space:nowrap!important;margin:0;} :is(.g-hud,#hud,#meh-hud) > .stat.stat:not(#_):not(#_) > .v .u{font-size:10px!important;margin-left:3px;}
:is(.g-hud,#hud,#meh-hud) > .stat.stat:is(.acc,.s-lev,.s-vol,.s-rs):not(#_):not(#_) > .k{display:none!important;}
:is(.g-hud,#hud,#meh-hud) > .stat.stat.acc:not(#_):not(#_)::after{display:none!important;} :is(.g-hud,#hud,#meh-hud) > .stat.stat.acc:not(#_):not(#_) > .v .u{color:inherit;font-size:inherit!important;font-weight:inherit;margin-left:0;}
:is(.g-hud,#hud,#meh-hud) > .stat.stat.acc.good:not(#_):not(#_){border-color:color-mix(in srgb,var(--good) 62%,var(--panel));background:color-mix(in srgb,var(--good) 20%,var(--panel));}
:is(.g-hud,#hud,#meh-hud) > .stat.stat.s-vol:not(#_):not(#_){border-color:var(--copper);} :is(.g-hud,#hud,#meh-hud) > .stat.stat.s-rs:not(#_):not(#_){border-color:var(--accent);} .stat:is(.s-vol,.s-rs) > .v{font-family:"IBM Plex Sans",system-ui,sans-serif!important;} .stat.s-rs > .v{color:var(--accent);}
.mainpane.mn:not(#_) > :is(.g-hud,#hud,#meh-hud):not(#_):not(#_){top:42px!important;}
.mainpane > :is(.lh-left,.lh-right):is(.g-hud,#hud,#meh-hud):not(#_):not(#_){max-width:46%!important;}
/* a model a panel has left little room: a long one may take two lines */
.mainpane.mn:not(#_) > :is(.g-hud,#hud,#meh-hud) > .stat.stat:not(#_):not(#_){height:auto!important;min-height:22px!important;flex-wrap:wrap;gap:0 4px;padding:2px 6px!important;} .mainpane.mn:not(#_) > :is(.g-hud,#hud,#meh-hud) > .stat.stat:not(#_):not(#_) > :is(.k,.v){white-space:normal!important;overflow-wrap:anywhere;min-width:0;flex:0 1 auto!important;line-height:1.2!important;} .mainpane.mn .ts-vb:not(#_){max-width:calc(100% - var(--tsw,74px) - 16px);padding:0 6px;gap:4px;font-size:12px;}
/* on a phone they stand in a row under the model */
body.ph .mainpane:not(#_) > :is(.g-hud,#hud,#meh-hud):not(#_):not(#_){left:6px!important;right:calc(var(--tsw,40px) + 8px)!important;top:auto!important;bottom:var(--phb,44%)!important;width:auto!important;max-width:none!important;display:flex!important;flex-flow:row wrap-reverse!important;align-items:center!important;justify-content:flex-start;gap:4px!important;overflow:visible!important;}
#flex-card.stat.stat:not(#_){height:auto;}
.edm-cell{border-radius:6px;}
`; (document.body || document.head).appendChild(st); })();

/* v0.534 lsdLens: Home, a view from the front right without perspective: the camera stands far off behind a long lens. Any other view goes back to the normal lens */
window.lsdLens = (() => {
  const L = {}, A = Math.PI / 6, E = Math.PI / 9, HOME = [Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)];
  L.dir = HOME;
  L.ctx = id => id === 'tl' ? typeof camera !== 'undefined' && camera && controls ? { cam: camera, ctl: controls } : null : id === 'meh' ? typeof mCam !== 'undefined' && mCam && mCtl ? { cam: mCam, ctl: mCtl } : null : typeof gCam !== 'undefined' && gCam && gCtl ? { cam: gCam, ctl: gCtl } : null;
  // near and far follow the distance, so that faces close to each other still draw in the right order
  const depth = c => { const o = c.cam._lens, d = c.cam.position.distanceTo(c.ctl.target); if (Math.abs(d / (o.d || 1) - 1) < 0.05) return; o.d = d; c.cam.near = Math.max(1, d * 0.3); c.cam.far = d + o.far; c.cam.updateProjectionMatrix(); };
  L.flat = id => { const c = L.ctx(id); return !!(c && c.cam._lens && c.cam._lens.on); };
  L.set = (id, on) => { const c = L.ctx(id); if (!c) return; let o = c.cam._lens; if (!o) { if (!on) return; o = c.cam._lens = { fov: c.cam.fov, near: c.cam.near, far: c.cam.far, max: c.ctl.maxDistance, on: false }; c.ctl.addEventListener('change', () => { if (o.on) depth(c); }); }
    if (o.on === !!on) return; const k = Math.tan(o.fov * Math.PI / 360) / Math.tan(3 * Math.PI / 360); o.on = !!on; o.d = 0; c.cam.fov = on ? 6 : o.fov; c.ctl.maxDistance = on ? o.max * k : o.max; const d = c.cam.position.clone().sub(c.ctl.target).multiplyScalar(on ? k : 1 / k); if (!on) { c.cam.near = o.near; c.cam.far = o.far; } c.cam.position.copy(c.ctl.target).add(d); c.cam.updateProjectionMatrix(); c.ctl.update(); if (on) depth(c); };
  const tl = () => { const c = L.ctx('tl'); if (!c) return; const d = Math.max(100, c.cam.position.distanceTo(c.ctl.target)); c.cam.position.copy(c.ctl.target).addScaledVector(new THREE.Vector3(...HOME), d); c.ctl.update(); if (window.appTab === 'tl') lsdFit.run(true); };
  L.home = id => { if (id === 'tl') tl(); else if (id === 'meh') mehFrame(HOME); else gFrame(GT[id], HOME); };
  // a new model is framed from Home while Home is the view
  { const g = gFrame; gFrame = function (t, d) { return g.call(this, t, d || (L.flat(t && t.id) ? HOME : d)); }; const m = mehFrame; mehFrame = function (d) { return m.call(this, d || (L.flat('meh') ? HOME : d)); }; const f = frameCamera; frameCamera = function () { const r = f.apply(this, arguments); if (L.flat('tl')) tl(); return r; }; }
  return L;
})();

/* v0.534 lsdPhone: the readouts of a phone in a row under the model, and the Graph button with its tick list */
window.lsdPhone = (() => {
  const P = {}, B = document.body, SEL = '.mainpane > :is(.g-fp, #freqpanel, #meh-freqpanel)', H = lsdHud, place = H.place;
  P.row = () => { const id = window.appTab, pane = document.getElementById('tab-' + id), main = pane && pane.querySelector('.mainpane'), hud = main && main.querySelector('.g-hud, #hud, #meh-hud'); if (!hud || !main.clientHeight) return; const fp = window.lsdSwap && lsdSwap.get() ? null : [...main.children].find(e => e.matches('.g-fp, #freqpanel, #meh-freqpanel') && e.offsetHeight), b = (fp ? main.clientHeight - fp.offsetTop : 0) + 6 + 'px'; if (main.style.getPropertyValue('--phb') !== b) main.style.setProperty('--phb', b); };
  H.place = () => { if (!B.classList.contains('ph')) return place(); P.row(); const V = H.view(); if (!V) return null; ['lh-left', 'lh-right', 'lh-bottom'].forEach(c => V.hud.classList.remove(c)); V.hud.querySelectorAll('.hud-cut').forEach(e => e.classList.remove('hud-cut')); H.at = 'phone'; if (window.hudOvl) hudOvl(); EDM.hud = null; if (['sealed', 'ported'].includes(V.id)) try { edmPlace(GT[V.id]); } catch (e) { lsdLog('size labels', e); } return { side: 'phone', cost: 0, area: 0 }; };
  { const h = hudFit; hudFit = function (e) { if (B.classList.contains('ph')) { if (e) e.querySelectorAll(':scope > .hud-cut').forEach(x => x.classList.remove('hud-cut')); return; } return h.apply(this, arguments); }; }
  if (window.hudOvl) { const o = hudOvl; window.hudOvl = function () { if (B.classList.contains('ph')) P.row(); return o.apply(this, arguments); }; }
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => P.row()); document.querySelectorAll('.mainpane, ' + SEL).forEach(e => ro.observe(e)); }
  { const t = window.setAppTab; window.setAppTab = function () { P.shut(); const r = t.apply(this, arguments); P.row(); return r; }; }
  // ---- the Graph button
  const menu = document.createElement('div'); menu.id = 'g-menu'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Graphs to show'); B.appendChild(menu); let at = null;
  const rail = p => p.querySelector(':scope > .p2d-rail');
  const paint = () => { if (!at) return; const R = [...rail(at.p).children], k = document.activeElement && menu.contains(document.activeElement) ? document.activeElement.dataset.c : ''; menu.innerHTML = R.map(b => `<button type="button" role="menuitemcheckbox" data-c="${b.dataset.c}" aria-checked="${b.getAttribute('aria-pressed') === 'true'}"${b.disabled ? ' disabled' : ''}><i></i>${escH(b.firstChild.textContent)}</button>`).join(''); if (k) { const b = menu.querySelector(`[data-c="${k}"]`); if (b) b.focus({ preventScroll: true }); } };
  P.shut = () => { if (!at) return; at.b.setAttribute('aria-expanded', 'false'); at = null; menu.hidden = true; };
  P.open = b => { const p = b.closest('.g-fp, #freqpanel, #meh-freqpanel'); P.shut(); if (!p || !rail(p)) return; if (B.classList.contains('fp-min')) { const t = p.querySelector('.fp-toggle'); if (t) t.click(); } at = { b, p }; paint(); menu.hidden = false; b.setAttribute('aria-expanded', 'true'); menu.style.maxHeight = ''; const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, r = b.getBoundingClientRect(), W = window.innerWidth, h = window.innerHeight, mh = menu.offsetHeight, under = h - r.bottom - 10, over = r.top - 10, down = mh <= under || under >= over; menu.style.maxHeight = Math.floor(down ? under : over) + 'px'; menu.style.left = Math.max(5, Math.min(r.left, W - menu.offsetWidth - 5)) / z + 'px'; menu.style.top = (down ? r.bottom + 5 : Math.max(5, r.top - 5 - Math.min(mh, over))) / z + 'px'; };
  document.querySelectorAll(SEL + ' > .fp-head').forEach(h => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fp-gb'; b.innerHTML = 'Graphs<i></i>'; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', e => { e.stopPropagation(); if (at && at.b === b) P.shut(); else P.open(b); }); h.prepend(b); });
  menu.addEventListener('click', e => { const m = e.target.closest('button'); if (!m || !at) return; e.stopPropagation(); const b = rail(at.p).querySelector(`[data-c="${m.dataset.c}"]`); if (b) b.click(); paint(); });
  document.addEventListener('pointerdown', e => { if (at && !menu.contains(e.target) && !at.b.contains(e.target)) P.shut(); }, true); window.addEventListener('resize', P.shut);
  document.addEventListener('keydown', e => { if (at && e.key === 'Escape') { e.stopPropagation(); const b = at.b; P.shut(); b.focus(); } }, true);
  P.menu = menu; P.paint = paint; P.row(); return P;
})();

/* v0.534 lsdBoxFit: a readout when the volume is far off for the woofer (a tap sets it), and Reset shape after Optimise when the proportions were set by hand */
window.lsdBoxFit = (() => {
  const F = {}, IDS = ['sealed', 'ported'];
  // what Optimise would size the box to, worked out on a copy
  F.best = id => { const t = GT[id], o = JSON.parse(JSON.stringify(t.s)); if (id === 'ported') { t.action('suggest', o); return { V: +o.Vb, set: { Vb: o.Vb, Fb: o.Fb } }; }
    const T = optQtc(o.Qts); o.vbMode = 'qtc'; o.Qtc = gClampK(t, 'Qtc', T.q); let d = lsdTrial(() => t.compute(o)); if (d && !d.fellBack && Math.abs(d.Qtc - o.Qtc) <= 0.02) return { V: d.Vb, set: { vbMode: 'qtc', Qtc: o.Qtc } };
    const fill = { none: 1, some: 1.1, full: 1.2 }[o.fill] || 1; o.vbMode = 'vb'; o.Vb = +gClampK(t, 'Vb', o.Vas * drvN(o) / (Math.pow(T.q / o.Qts, 2) - 1) / fill).toFixed(1); d = lsdTrial(() => t.compute(o)); return d ? { V: d.Vb, set: { vbMode: 'vb', Vb: o.Vb } } : null; };
  // only when the box is in the red, and the best is clearly another size
  F.off = id => { if (!IDS.includes(id) || id !== FLOW.spk || drvStandIn(id)) return null; const t = GT[id], d = t.d, v = d && optVol(id, d); if (!v || v.lvl === 'good' || v.lvl === 'close') return null; const b = F.best(id), V = id === 'ported' ? +t.s.Vb : d.Vb; return b && b.V > 0 && isFinite(b.V) && V > 0 && Math.abs(b.V / V - 1) > 0.15 ? { V, b } : null; };
  const busy = () => OPT_BUSY || window.lsdOpt2 && lsdOpt2.busy;
  // the design is still as Optimise left it, with proportions of its own
  F.shape = id => { const L = OPT_LAST, t = GT[id]; if (!IDS.includes(id) || id !== FLOW.spk || !L || busy() || !L.key.split(',').includes(id)) return false; const s = JSON.stringify(t.s); if (L._box === undefined) L._box = s; return L._box === s && t.s.prop === 'custom'; };
  F.was = id => { const H = GT[id].hist; for (let i = H.length - 1; i >= 0; i--) { try { const p = JSON.parse(H[i]).prop; if (p && p !== 'custom') return p; } catch (e) {} } return GT[id].defaults.prop; };
  const put = (id, set) => { const t = GT[id]; if (t.timer) { clearTimeout(t.timer); gCommit(t); } Object.assign(t.s, set); t.lastFix = null; gChanged(t); gCommit(t); gDraw(t); };
  F.fix = id => { const o = F.off(id); if (o) put(id, o.b.set); }; F.reset = id => put(id, { prop: F.was(id) });
  const n1 = v => String(v >= 100 ? Math.round(v) : +v.toFixed(1)), pill = (hud, cls, k, txt, tip) => { let e = hud.querySelector(':scope > .' + cls); if (!txt) { if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.className = 'stat tap ' + cls; e.tabIndex = 0; e.setAttribute('role', 'button'); e.innerHTML = `<div class="k">${k}</div><div class="v mono"></div>`; hud.appendChild(e); } if (e._t !== txt) { e._t = txt; e.lastChild.textContent = txt; e.title = tip; e.setAttribute('aria-label', txt + '. ' + tip); } return e; };
  const h0 = lsdBub.hud; lsdBub.hud = (hud, id) => { if (hud && IDS.includes(id)) { let o = null, r = false; try { o = F.off(id); r = F.shape(id); } catch (e) { lsdLog('box readouts', e); } pill(hud, 's-vol', 'Box volume', o ? `${n1(o.V)} L, best ${n1(o.b.V)} L` : '', 'Set the best volume'); pill(hud, 's-rs', 'Reset shape', r ? 'Reset shape' : '', 'Put the proportions back'); } h0(hud, id); const e = hud && hud.querySelector(':scope > .s-rs'); if (e && e.classList.contains('hud-hide')) e.classList.remove('hud-hide'); };
  const go = e => { const s = e.target.closest && e.target.closest('.g-hud > :is(.s-vol,.s-rs)'); if (!s || e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); const id = window.appTab; s.classList.contains('s-vol') ? F.fix(id) : F.reset(id); };
  document.addEventListener('click', go, true); document.addEventListener('keydown', go, true);
  { const p = optPaint; optPaint = function () { const r = p.apply(this, arguments); lsdLevel.soon(); return r; }; }
  return F;
})();
