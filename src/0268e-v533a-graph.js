(() => { const st = document.createElement('style'); st.textContent = `/* v0.533 graphs, from Dean's phone (30 Dec) */
/* the key covers the curve buttons on a phone held upright: it is in the full screen graph */
body.ph .mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel) > .fp-head .fp-legend:not(#_):not(#_){display:none!important;}
/* lower curve buttons; each still takes a press 3 px outside itself */
body.ws-mob .p2d-rail{--rh:24px;gap:5px 4px;padding:3px 6px 1px;} body.ws-mob .p2d-rail button{position:relative;} body.ws-mob .p2d-rail button::after{content:"";position:absolute;inset:-3px -2px;}
/* upright, the first graph keeps a height one can read; with several, the rest scroll under it */
body.ws-mob:not(.ws-left):not(.fp-min) .mainpane > :is(.g-fp,#freqpanel,#meh-freqpanel):not(#_){min-height:min(205px,60%)!important;} body.ws-mob:not(.ws-left):not(.fp-min) .mainpane > .p2d-tall:is(.g-fp,#freqpanel,#meh-freqpanel):not(#_){min-height:min(290px,60%)!important;}
body.ws-mob :is(.lh-left,.lh-right) > .s-lev{max-width:98px;} body.ws-mob .lh-right:is(.g-hud,#hud,#meh-hud):not(#_){max-width:102px!important;}
/* the response graph scrolls with the others */
.p2d-free > svg:not(#_){position:absolute!important;left:7px;margin:0!important;pointer-events:none;height:var(--ph)!important;top:var(--pt);flex:none!important;} .p2d-free > .p2d-area::before{content:"";display:block;height:calc(var(--ph) + 4px);} .p2d-free.p2d-moved > .fp-head .fp-legend:not(#_){visibility:hidden;}
/* panel flex: a small bubble on the model */
#flex-card.stat:not(#_){left:auto;transform:none;width:max-content;max-width:min(230px,calc(100% - 16px));padding:6px 8px;border-radius:10px;font-size:11.5px;display:block;} #flex-card[hidden]:not(#_){display:none;}
#flex-card.stat .fx-row{display:block;} #flex-card.stat.stat select:not(#_){width:100%;min-width:132px;max-width:none;box-sizing:border-box;height:28px;font-size:12px;} #flex-card.stat .fx-scale{display:block;width:100%;min-width:132px;margin-top:5px;} #flex-card.stat .fx-marks{display:flex;justify-content:space-between;} #flex-card.stat .fx-line{margin-top:3px;}
@media (max-width:700px){ #flex-card.stat.stat:not(#_){width:92px;max-width:92px;padding:4px 5px;font-size:10.5px;line-height:1.2;} #flex-card.stat.stat select:not(#_){min-width:0;height:26px;font-size:11.5px;padding:0 4px;} #flex-card.stat.stat .fx-scale:not(#_){min-width:0;margin-top:3px;} #flex-card.stat .fx-marks{font-size:9px;} #flex-card.stat .fx-marks b:nth-child(2){display:none;} }
/* the full screen graph on a phone on its side: the plot gets the room, one title, one scroller */
@media (max-height:500px) and (min-width:560px){
  .ovl-win:has(#ovl-body .gv-full){width:100vw;height:100vh;height:100dvh;max-height:none;border:0;border-radius:0;}
  .ovl-win:has(#ovl-body .gv-full) .ovl-head{padding:3px 40px 3px 8px;gap:0;min-height:0;flex-wrap:nowrap;} .ovl-win:has(#ovl-body .gv-full) .ovl-head h3{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);}
  .ovl-win:has(#ovl-body .gv-full) #ovl-tools{flex:1 1 auto;margin:0;flex-wrap:nowrap;overflow-x:auto;gap:5px;scrollbar-width:none;} .ovl-win:has(#ovl-body .gv-full) #ovl-tools .btn{flex:none;padding:3px 10px;font-size:11px;min-height:26px;white-space:nowrap;} .ovl-win:has(#ovl-body .gv-full) #ovl-close{top:3px;right:8px;}
  .ovl-body:has(.gv-full){padding:4px 8px;overflow:hidden!important;}
  .gv-full, .gv-full.multi{height:100%;min-height:0;gap:8px;flex-direction:row;} .gv-full .gv-rail{flex:none;flex-direction:column;flex-wrap:nowrap;width:auto;position:static;margin:0;padding:0;overflow:hidden auto;scrollbar-width:none;} .gv-full .gv-rail button{flex:none;height:22px;}
  .gv-full .gv-stack, .gv-full.multi .gv-stack{flex:1;min-height:0;overflow:hidden auto;} .gv-stack .gv-block, .gv-stack.multi .gv-block{flex:none;display:grid;grid-template:auto minmax(0,1fr)/auto minmax(0,1fr);gap:2px 10px;height:100%;min-height:150px;align-items:center;}
  .gv-block h4{font-size:12px;line-height:20px;white-space:nowrap;} .gv-block h4 .gv-trust{font-size:10.5px;line-height:1.2;padding:1px 7px;} .gv-block .gv-legend{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:4px;} .gv-block .gv-chip{flex:none;font-size:10.5px;padding:1px 7px;white-space:nowrap;}
  .gv-block .gv-svg, .gv-stack.multi .gv-svg{grid-column:1/-1;width:100%;height:100%;min-height:0;} .gv-block > :is(.gv-foot,.gv-hint){grid-column:1/-1;}
  .gv-bar{min-height:22px;} .gv-bar:empty{display:none!important;}
}
`; (document.body || document.head).appendChild(st); })();
/* v0.533 lsdFlexAt: the panel flex bubble stands where it covers the model least, clear of the readouts and the buttons */
window.lsdFlexAt = (() => {
  const box = e => e.getBoundingClientRect(), hit = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const inHull = (h, x, y) => { let s = 0; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c) { if (s && (c > 0) !== (s > 0)) return false; s = c; } } return true; };
  const place = () => { const card = document.getElementById('flex-card'), main = card && card.parentElement; if (!card || card.hidden || !main || !main.clientWidth || !card.offsetWidth) return; if (card.classList.contains('fx-slide') && window.lsdFlexSlide) return lsdFlexSlide.place();   /* v0.537 (Duet, list m) the slider has its own place */ const id = window.appTab, m = box(main), z = m.width / main.offsetWidth || 1, fp = main.querySelector('#freqpanel, #meh-freqpanel, .g-fp'), right = window.lsdSwap && lsdSwap.get(), f = fp && fp.offsetHeight ? box(fp) : null, B = f && !right ? f.top : m.bottom, R = f && right && f.left > m.left + 60 ? f.left : m.right, w = card.offsetWidth * z, h = card.offsetHeight * z;
    const c = id === 'meh' ? typeof mCam !== 'undefined' && mCam && mRen ? { cam: mCam, el: mRen.domElement } : null : hdlCtx(), root = id === 'meh' ? mGroup : hdlRoot(id), S = c && root && c.el.clientWidth ? lsdHud.shapes({ cam: c.cam, el: c.el, root }).map(s => s.h) : [];
    const block = [...main.querySelectorAll('.g-hud > .stat, #hud > .stat, #meh-hud > .stat, .ts > *, .g-viewctl, #viewctl, #meh-viewctl, .ts-views, .ts-vb, #hs-cell, .edm-cell')].filter(e => e !== card && e.offsetParent && e.offsetWidth).map(box); let best = null;
    const nx = 10, ny = 8, x0 = m.left + 8, x1 = R - 8 - w, y0 = m.top + 6, y1 = B - 8 - h; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const l = x0 + Math.max(0, x1 - x0) * i / nx, t = y0 + Math.max(0, y1 - y0) * j / ny, r = { left: l, top: t, right: l + w, bottom: t + h }; let n = 0; for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { const x = l + w * (a + 0.5) / 6, y = t + h * (b + 0.5) / 4; if (S.some(q => inHull(q, x, y))) n++; } const cost = n / 24 + 6 * block.reduce((q, k) => q + hit(r, k), 0) / (w * h) + 0.004 * (ny - j) + 0.002 * i; if (!best || cost < best.cost - 1e-9) best = { cost, l, t, n }; }
    if (best) { card.style.left = Math.round((best.l - m.left) / z) + 'px'; card.style.top = Math.round((best.t - m.top) / z) + 'px'; } return best; };
  let tm = 0; place.soon = () => { clearTimeout(tm); tm = setTimeout(() => { try { place(); } catch (e) { lsdLog('flex bubble', e); } }, 160); };
  document.addEventListener('pointerup', () => { const c = document.getElementById('flex-card'); if (c && !c.hidden) place.soon(); }, true); window.addEventListener('resize', place.soon);
  { const c = document.getElementById('flex-card'); if (c && !c.hidden) place.soon(); }   // v0.537.1 a bubble opened with the app, before this script arrived
  return place;
})();

/* v0.533 lsdPin: with several graphs open the response graph scrolls with them; Settings, Graph keeps it at the top instead */
window.lsdPin = (() => {
  const KEY = 'lsd-graphpin', P = { on: false }; const load = v => { P.on = v === '1'; }; load(lsdLS.getItem(KEY));
  const main = p => p.querySelector(':scope > svg'), move = p => { const a = p.querySelector(':scope > .p2d-area'), g = main(p); if (!a || !g) return; const y = p.classList.contains('p2d-free') ? a.scrollTop : 0; g.style.transform = y ? `translateY(${-y}px)` : ''; g.style.clipPath = y ? `inset(${y}px 0 0 0)` : ''; p.classList.toggle('p2d-moved', y > 6); };
  // free: the graph lies over a gap at the start of the scrolled list and moves with it
  P.fit = (h, free, top, room, many) => { const p = h.p; if (p.classList.contains('p2d-free') !== !!free) { p.classList.toggle('p2d-free', !!free); if (!free) h.area.scrollTop = 0; } if (free) { p.style.setProperty('--pt', top + 'px'); p.style.setProperty('--ph', P.high(room, many) + 'px'); } if (!h.pinWire) { h.pinWire = 1; h.area.addEventListener('scroll', () => move(p), { passive: true }); } move(p); };
  P.high = (room, many) => Math.round(Math.max(130, Math.min(room - 30, room / (many + 1)))); P.each = (room, many) => Math.round(Math.max(110, room / (many + 1) - 16));
  P.set = v => { P.on = !!v; lsdLS.setItem(KEY, v ? '1' : '0'); lsdCurves.refresh(); }; P.load = v => { load(v); lsdCurves.refresh(); }; lsdLS.on(k => k === KEY, (k, v) => P.load(v));
  return P;
})();
window.addEventListener('resize', () => setTimeout(() => lsdBub.level(), 200));

