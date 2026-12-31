/* v0.537 (Duet, list m) Panel flex: an upright slider down the left of the model in place of the tone list.
   Dean, 30 Dec 2026: "users should be able to see flex at freq much lower eg, 20hz, 30, 40 50 etc", "could there be a slider down the side of the model?", "Label as "Flex @ 40Hz"".
   20 Hz at the bottom, log scale, 1 Hz steps; the top is 500 Hz, or 1 or 1.5 kHz when a ringing tone lies above 500 Hz. The ringing tones are marked beside it and take a press.
   Rectangular sealed and ported boxes solve any frequency (lsdWalls.at); boards solved one by one snap to their ringing tones. */
window.lsdFlexSlide = (() => {
  const F0 = 20, F1 = 500, W = 96;
  let I = null, card = null, el = null, sig = '', raf = 0, want = 0, drag = null;
  const ms = { last: 0, n: 0, sum: 0, max: 0 };
  const hiOf = () => F1;   // Dean: 20 to 500 Hz
  const pos = f => Math.max(0, Math.min(1, Math.log(f / F0) / Math.log(I.hi / F0)));
  const freq = p => F0 * Math.pow(I.hi / F0, Math.max(0, Math.min(1, p)));
  const near = f => I.marks.reduce((a, t) => a === null || Math.abs(Math.log(t / f)) < Math.abs(Math.log(a / f)) ? t : a, null);
  const fit = (f, exact) => !(f > 0) ? null : I.snap ? near(f) : Math.max(F0, Math.min(I.hi, exact ? f : Math.round(f)));   // a ringing tone is shown at the tone itself
  const nice = f => String(Math.round(f));
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // the slider's own markup, built again only when the marks or the ends change
  function build() {
    card.classList.add('fx-slide'); card._h = '\u0000slide';
    card.innerHTML = `<label class="fs-lab">Flex @ <input class="fs-num" type="text" inputmode="numeric" maxlength="4" autocomplete="off" spellcheck="false" aria-label="Panel flex frequency, Hz">Hz</label>`
      + `<div class="fs-body"><div class="fs-track" role="slider" tabindex="0" aria-label="Panel flex frequency" aria-orientation="vertical" aria-valuemin="${F0}" aria-valuemax="${I.hi}"><i class="fs-rail"></i><i class="fs-fill"></i><b class="fs-thumb"></b></div>`
      + `<div class="fs-marks">${I.marks.map(t => `<button type="button" class="fs-mark" data-f="${t}" aria-label="${nice(t)} Hz ringing tone" style="bottom:${(100 * pos(t)).toFixed(2)}%"><i></i><span>${nice(t)}</span></button>`).join('')}</div></div>`
      + `<div class="fs-key"><span class="fx-key"><i></i></span><span class="fx-marks">${I.whole ? `<b>${I.lo} dB</b><b>0 dB</b>` : '<b>still</b><b>moves most</b>'}</span><span class="tip" tabindex="0">i</span></div>`;
    el = { num: card.querySelector('.fs-num'), track: card.querySelector('.fs-track'), thumb: card.querySelector('.fs-thumb'), fill: card.querySelector('.fs-fill'), tip: card.querySelector('.tip'), marks: [...card.querySelectorAll('.fs-mark')] };
    bind();
  }
  // labels of marks too close to the one below lose their words, not their dot
  function thin() { if (!el) return; const h = el.track.clientHeight; let y = -99; el.marks.forEach(b => { const v = pos(+b.dataset.f) * h; b.classList.toggle('fs-bare', v - y < 13); if (v - y >= 13) y = v; }); }
  function paint() { if (!el) return; const f = I.now, p = pos(f), t = nice(f);
    el.thumb.style.bottom = `calc(13px + ${p.toFixed(4)} * (100% - 26px))`; el.fill.style.height = `calc(${p.toFixed(4)} * (100% - 26px))`;
    el.track.setAttribute('aria-valuenow', t); el.track.setAttribute('aria-valuetext', t + ' Hz');
    if (document.activeElement !== el.num) el.num.value = t; el.num.style.width = Math.max(2, t.length) + 0.2 + 'ch';
    el.marks.forEach(b => b.classList.toggle('on', Math.abs(+b.dataset.f - f) < 0.6));
    el.tip.dataset.tip = (I.whole ? `Red is as loud as the woofer, blue ${-I.lo} dB lower.` : 'Red: where this tone moves most. Boards are shown one by one, at their ringing tones.') + (I.line ? ` At ${t} Hz: ${I.line}.` : ''); }

  // a new frequency: the slider moves at once, the model on the next frame
  function go(f, now, exact) { f = fit(f, exact); if (f === null) return; I.now = f; paint(); if (f === I.drawn && !raf) return; want = f; if (now) return draw(); if (!raf) raf = requestAnimationFrame(draw); }
  function draw() { raf = 0; const f = want; if (!f) return; want = 0; I.drawn = f; const t0 = performance.now(); try { lsdFlex.setTone(f); } finally { const d = performance.now() - t0; ms.last = d; ms.n++; ms.sum += d; ms.max = Math.max(ms.max, d); } }
  const fromY = y => { const r = el.track.getBoundingClientRect(), k = 13; return freq(1 - (y - r.top - k) / Math.max(1, r.height - 2 * k)); };
  const step = (d, big) => { const f = I.now; if (I.snap || big) { const L = I.marks.filter(t => d > 0 ? t > f + 0.5 : t < f - 0.5); if (L.length) return go(d > 0 ? L[0] : L[L.length - 1]); if (I.snap) return; return go(d > 0 ? I.hi : F0); } go(Math.round(f) + d); };
  function bind() {
    const T = el.track;
    T.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); T.focus({ preventScroll: true }); T.setPointerCapture(e.pointerId); drag = e.pointerId; card.classList.add('fs-drag'); go(fromY(e.clientY)); });
    T.addEventListener('pointermove', e => { if (drag === e.pointerId) go(fromY(e.clientY)); });
    const end = e => { if (drag !== e.pointerId) return; drag = null; card.classList.remove('fs-drag'); };
    T.addEventListener('pointerup', end); T.addEventListener('pointercancel', end); T.addEventListener('lostpointercapture', end);
    T.addEventListener('keydown', e => { const k = e.key, d = k === 'ArrowUp' || k === 'ArrowRight' ? 1 : k === 'ArrowDown' || k === 'ArrowLeft' ? -1 : 0;
      if (d) step(d, false); else if (k === 'PageUp' || k === 'PageDown') step(k === 'PageUp' ? 1 : -1, true); else if (k === 'Home') go(I.snap ? I.marks[0] : F0); else if (k === 'End') go(I.snap ? I.marks[I.marks.length - 1] : I.hi); else return; e.preventDefault(); });
    card.querySelector('.fs-marks').addEventListener('click', e => { const b = e.target.closest('.fs-mark'); if (b) go(+b.dataset.f, true, true); });
    const N = el.num, take = () => { const v = parseFloat(N.value.replace(',', '.')); if (v > 0) go(v, true); else paint(); };
    N.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); take(); N.blur(); } else if (e.key === 'Escape') { N.value = nice(I.now); N.blur(); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); step(e.key === 'ArrowUp' ? 1 : -1, false); N.value = nice(I.now); } });
    N.addEventListener('change', take); N.addEventListener('blur', () => { N.value = nice(I.now); }); N.addEventListener('focus', () => N.select());
  }

  // called from lsdFlex.sync whenever the map is shown: { whole, tones, now, top, lo, line }
  function show(c, info) {
    card = c; const hi = hiOf(info.tones), marks = info.tones.filter(t => t >= F0 && t <= hi).map(t => Math.round(t * 100) / 100); if (!info.whole && !marks.length) marks.push(F1);
    I = { whole: info.whole, snap: !info.whole, hi, lo: info.lo, marks, line: info.line, now: info.now > 0 ? Math.max(F0, Math.min(hi, info.now)) : marks[0] || F1 }; I.drawn = I.now;
    if (info.now > hi) { const f0 = I.now; setTimeout(() => go(f0), 0); }   // the map was at a tone above the slider
    const s = [I.whole, hi, marks.join()].join('|'); if (s !== sig || card._h !== '\u0000slide' || !card.querySelector('.fs-track')) { if (drag !== null && card.querySelector('.fs-track')) return; sig = s; build(); }   // never rebuilt under a finger
    paint(); requestAnimationFrame(thin);
  }
  // down the left of the model: under the View button and the readouts, over the graph or the readouts below, never on the tool strip (the size labels on the model move with it, so they are not counted)
  function place() {
    if (!card || card.hidden || !card.classList.contains('fx-slide')) return null; const main = card.parentElement; if (!main || !main.clientWidth) return null;
    const box = e => e.getBoundingClientRect(), m = box(main), z = m.width / main.offsetWidth || 1, fp = main.querySelector('#freqpanel, #meh-freqpanel, .g-fp'), f = fp && fp.offsetHeight && fp.offsetParent ? box(fp) : null;
    let x = m.left + 8, top = m.top + 6, bot = m.bottom - 6;
    if (f && f.left <= m.left + 24 && f.bottom - f.top > (m.bottom - m.top) * 0.6) x = f.right + 8;   // the graph beside the model, on its left
    const w = W * z, mid = (top + bot) / 2, col = r => r.right > x - 2 && r.left < x + w + 2;
    const block = [...main.querySelectorAll('.g-hud > .stat, #hud > .stat, #meh-hud > .stat, .ts > *, .g-viewctl, #viewctl, #meh-viewctl, .ts-views, .ts-vb, #hs-cell, .g-view, .vw-btn')].filter(e => e !== card && !card.contains(e) && e.offsetParent && e.offsetWidth).map(box).concat(f ? [f] : []);
    block.forEach(r => { if (!col(r) || r.bottom <= top || r.top >= bot) return; if ((r.top + r.bottom) / 2 < mid) top = Math.max(top, r.bottom + 8); else bot = Math.min(bot, r.top - 8); });
    const h = Math.max(0, Math.min(bot - top, 440 * z));
    card.style.left = Math.round((x - m.left) / z) + 'px'; card.style.top = Math.round((top - m.top) / z) + 'px'; card.style.height = Math.round(h / z) + 'px';
    card.classList.toggle('fs-short', h / z < 190); requestAnimationFrame(thin);
    return { left: x, top, w, h };
  }
  const css = document.createElement('style'); css.textContent = `
#flex-card.fx-slide.fx-slide.fx-slide:not(#_):not(#_){left:8px;transform:none;width:${W}px;max-width:${W}px;min-width:0!important;padding:6px 6px 5px;border-radius:10px;display:flex;flex-direction:column;gap:4px;box-sizing:border-box;font-size:11.5px;line-height:1.2;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;}
#flex-card.fx-slide[hidden]:not(#_):not(#_){display:none;}
#flex-card.fx-slide .fs-lab{display:flex;align-items:baseline;white-space:nowrap;font-weight:600;font-size:12px;color:var(--text);margin:0;}
#flex-card.fx-slide .fs-num{all:unset;box-sizing:content-box;font:inherit;color:var(--accent);text-align:center;min-width:2ch;margin:0 0 0 3px;border-bottom:1px dashed var(--text-dim);cursor:text;touch-action:manipulation;user-select:text;-webkit-user-select:text;}
#flex-card.fx-slide .fs-num:focus{border-bottom:1px solid var(--accent);}
#flex-card.fx-slide .fs-body{flex:1;min-height:60px;display:flex;position:relative;}
#flex-card.fx-slide .fs-track{position:relative;flex:none;width:36px;height:100%;cursor:ns-resize;touch-action:none;outline:none;}
#flex-card.fx-slide .fs-rail,#flex-card.fx-slide .fs-fill{position:absolute;left:16px;width:4px;border-radius:2px;}
#flex-card.fx-slide .fs-rail{top:13px;bottom:13px;background:var(--border);}
#flex-card.fx-slide .fs-fill{bottom:13px;height:0;background:var(--accent);}
#flex-card.fx-slide .fs-thumb{position:absolute;left:5px;width:26px;height:26px;bottom:13px;border-radius:50%;background:var(--panel);border:2px solid var(--accent);box-sizing:border-box;transform:translateY(50%);box-shadow:0 1px 4px rgba(0,0,0,.35);}
#flex-card.fx-slide .fs-track:focus-visible .fs-thumb{outline:2px solid var(--accent);outline-offset:2px;}
#flex-card.fx-slide.fs-drag .fs-thumb{transform:translateY(50%) scale(1.08);}
#flex-card.fx-slide .fs-marks{position:absolute;left:30px;right:0;top:13px;bottom:13px;}
#flex-card.fx-slide .fs-mark{all:unset;position:absolute;left:0;height:22px;display:flex;align-items:center;gap:4px;transform:translateY(50%);cursor:pointer;color:var(--text-dim);font-size:10.5px;white-space:nowrap;padding-right:4px;}
#flex-card.fx-slide .fs-mark i{display:block;width:8px;height:2px;background:currentColor;border-radius:1px;}
#flex-card.fx-slide .fs-mark.on{color:var(--accent);font-weight:600;}
#flex-card.fx-slide .fs-mark.fs-bare span{display:none;}
#flex-card.fx-slide .fs-mark:focus-visible{outline:2px solid var(--accent);border-radius:4px;}
#flex-card.fx-slide .fs-key{display:grid;grid-template-columns:1fr auto;column-gap:4px;align-items:center;}
#flex-card.fx-slide .fs-key .fx-key{grid-column:1;} #flex-card.fx-slide .fs-key .fx-marks{grid-column:1/-1;grid-row:2;font-size:9.5px;} #flex-card.fx-slide .fs-key .tip{grid-column:2;grid-row:1;margin:0;}
#flex-card.fx-slide .fs-key .fx-marks b:last-child{white-space:nowrap;}
#flex-card.fx-slide.fx-slide .fs-key .fx-marks b:not(#_){display:inline;font-weight:400;}
@media (max-width:700px){ #flex-card.fx-slide.fx-slide.fx-slide:not(#_):not(#_){width:88px;max-width:88px;padding:5px 5px 4px;} #flex-card.fx-slide .fs-lab{font-size:11.5px;} }
#flex-card.fx-slide.fs-short .fs-key .fx-marks{display:none;}
`; document.head.appendChild(css);
  return { show, place, flush: () => { if (raf) { cancelAnimationFrame(raf); draw(); } }, get ms() { return Object.assign({ mean: ms.n ? ms.sum / ms.n : 0 }, ms); }, get now() { return I && I.now; }, go, get range() { return I && { lo: F0, hi: I.hi, marks: I.marks.slice(), snap: I.snap }; } };
})();
