
/* v0.528 lsdCover: after a press on Solve or Optimise the page goes grey, with a circle that fills where the share done is known and turns where it is not, and Cancel. Work that is over within half a second never shows it: it fades in after that by itself, also while the page is busy. Work the app starts by itself shows on the Solve button only */
window.lsdCover = (() => {
  const C = 2 * Math.PI * 44, WAIT = 500, st = document.createElement('style');
  st.textContent = `#lsd-cover{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(70,74,80,.62);animation:lcv-in .18s ${WAIT}ms both;will-change:opacity;outline:none;touch-action:none;} #lsd-cover[hidden]{display:none!important;} @keyframes lcv-in{from{opacity:0}to{opacity:1}}
#lsd-cover .lcv-box{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:min(300px,86vw);padding:20px 26px;border-radius:16px;border:1px solid var(--border);background:var(--panel);color:var(--text);text-align:center;}
#lsd-cover .lcv-ring{position:relative;width:112px;height:112px;} #lsd-cover svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);} #lsd-cover circle{fill:none;stroke-width:8;stroke:var(--border);} #lsd-cover circle.on{stroke:var(--accent);stroke-linecap:round;stroke-dasharray:${C.toFixed(1)};transition:stroke-dashoffset .2s;}
#lsd-cover.turn svg{animation:lcv-turn 1.1s linear infinite;will-change:transform;} @keyframes lcv-turn{from{transform:rotate(-90deg)}to{transform:rotate(270deg)}} @media(prefers-reduced-motion:reduce){#lsd-cover.turn svg{animation-duration:4s;}}
#lsd-cover b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:24px;font-variant-numeric:tabular-nums;} #lsd-cover .lcv-say{font-size:14px;line-height:1.35;} #lsd-cover button{width:auto;min-width:96px;min-height:40px;}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'lsd-cover'; el.hidden = true; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Working');
  el.innerHTML = `<div class="lcv-box"><div class="lcv-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="on" cx="50" cy="50" r="44"/></svg><b></b></div><div class="lcv-say"></div><button type="button" class="btn">Cancel</button></div>`;
  document.body.appendChild(el); const q = s => el.querySelector(s), arc = q('.on'), num = q('b'), say = q('.lcv-say'), no = q('button');
  let armed = 0, idle = 0, seen = false, iv = 0, back = null;
  // what is running now: its words, the share done (null: not known) and whether it can be stopped
  const now = () => { const o = window.lsdOpt2, s = window.lsdSolving; if (o && o.busy) return { say: o.caption(), pct: o.share, stop: true }; if (s) return { say: s.title || 'Solving', pct: s.pct, stop: true }; const r = window.appTab === 'room' && window.lsdRoom && lsdRoom.now; if (r) return { say: r.title, pct: r.pct, stop: true }; if (typeof OPT_BUSY !== 'undefined' && OPT_BUSY) return { say: 'Placing the drivers and ports', pct: null, stop: false }; return null; };
  const put = (e, k, v) => { if (e[k] !== v) e[k] = v; };
  const paint = w => { const known = w.pct != null && isFinite(w.pct), p = known ? Math.max(0, Math.min(100, Math.round(w.pct))) : 0; el.classList.toggle('turn', !known); arc.style.strokeDashoffset = (C * (1 - (known ? p / 100 : 0.25))).toFixed(1); put(num, 'textContent', known ? p + '%' : ''); put(say, 'textContent', w.say); put(no, 'hidden', !w.stop); };
  const show = w => { paint(w); if (!el.hidden) return; back = document.activeElement; el.hidden = false; try { el.focus({ preventScroll: true }); } catch (e) {} };
  const hide = () => { armed = 0; seen = false; idle = 0; clearInterval(iv); iv = 0; if (el.hidden) return; const mine = el.contains(document.activeElement); el.hidden = true; if (mine && back && back.isConnected && back.focus) try { back.focus({ preventScroll: true }); } catch (e) {} back = null; };
  const tick = () => { if (!armed) return hide(); const w = now(); if (w) { seen = true; idle = 0; return show(w); } if (++idle >= (seen ? 3 : 10)) hide(); };   // a box, then its front, count as one piece of work
  const arm = () => { armed = performance.now(); idle = 0; seen = false; if (!iv) iv = setInterval(tick, 100); };
  const cancel = () => { if (no.hidden) return; hide(); try { if (window.lsdRun && lsdRun.stop) lsdRun.stop(); else if (window.lsdSolveStop) lsdSolveStop(); } catch (e) { lsdLog('cancel', e); } if (window.lsdSolving) window.lsdSolving = null; try { if (window.lsdRun) lsdRun.sync(); } catch (e) { lsdLog('cancel', e); } };   // v0.531 whatever the work does, the screen is free
  no.addEventListener('click', cancel);
  document.addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return cancel(); } if (e.target === no && (e.key === 'Enter' || e.key === ' ')) return; e.preventDefault(); e.stopPropagation(); if (e.key === 'Tab' && !no.hidden) no.focus(); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.rb-go, #p2d-go, .g-ballgo'); if (b && !(typeof tRunning !== 'undefined' && tRunning)) arm(); }, true);
  // Optimise's quick pass holds the page while it runs, so the cover is put up first and the pass follows two frames later
  const opt = ev => { if (typeof tRunning !== 'undefined' && tRunning || (window.lsdOpt2 && lsdOpt2.busy) || OPT_BUSY || (typeof drvEmpty === 'function' && drvEmpty())) return optRun(ev); if (!el.hidden) return; arm(); clearInterval(iv); iv = 0; show({ say: 'Optimising', pct: null, stop: false });
    let went = false; const go = () => { if (went) return; went = true; try { optRun(ev); } finally { idle = 0; seen = true; if (armed && !iv) iv = setInterval(tick, 100); tick(); if (!now()) hide(); } }; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(go, 0))); setTimeout(go, 400); };
  return { el, now, arm, tick, show, hide, opt, cancel, get on() { return !el.hidden; } };
})();
