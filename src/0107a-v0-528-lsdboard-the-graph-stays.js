
/* v0.528 lsdEditBoard: where a 2D edit board sits. It ends where the graph starts, so the curves stay in view while the shape is pulled. Where the view is low and wide (a phone on its side) they sit side by side */
(() => {
  const st = document.createElement('style'); st.textContent = `.d2-side > :is(.g-fp,#freqpanel,#meh-freqpanel):is(.g-fp,#freqpanel,#meh-freqpanel):not(#_){left:50%!important;right:0!important;width:50%!important;top:0!important;bottom:0!important;height:100%!important;min-height:0!important;}
.d2-low > :is(.g-fp,#freqpanel,#meh-freqpanel):is(.g-fp,#freqpanel,#meh-freqpanel):not(#_){height:var(--d2fp)!important;min-height:0!important;}
.d2-side :is(.g-hud,#hud,#meh-hud):not(#_){left:8px!important;right:auto!important;max-width:calc(50% - 16px)!important;}   /* v0.529 the view buttons and the row of results, out of sight under the board, stay on its half: they lay over the graph's own buttons */

.d2.tight .d2-top .d2-b{padding:0 5px;} .d2.low .d2-top{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;scrollbar-width:none;} .d2.low .d2-top::-webkit-scrollbar{display:none;}
.d2.tight .d2-hint:not(.say){display:none;} .d2.tight .d2-bottom{gap:3px;}
.d2.low .d2-bottom{flex-direction:row;overflow-x:auto;scrollbar-width:none;} .d2.low .d2-bottom > *{flex:none;overflow:visible;width:auto;max-width:none;} .d2.low .d2-hint:not(.bad){display:none;}
.d2.low .d2-tools.tbar.h{flex-wrap:nowrap!important;justify-content:flex-start;overflow-x:auto!important;overflow-y:hidden!important;pointer-events:auto;scrollbar-width:none;touch-action:pan-x;} .d2.low .d2-tools > *{flex:none;} .d2.low .d2-tools i{display:none;}`; document.head.appendChild(st);
  const graph = main => window.lsdSwap && lsdSwap.get() ? null : [...main.children].find(e => e.matches('.g-fp, #freqpanel, #meh-freqpanel') && e.offsetHeight > 0) || null;
  const free = main => { if (main) main.classList.remove('d2-side', 'd2-low'); };
  const place = (el, host) => { const main = host.parentElement, s = el.style; if (el.parentElement !== main) main.appendChild(el); free(main);
    const W = main.clientWidth, H = main.clientHeight, g = graph(main); let w = W, h = g ? Math.max(0, Math.min(H, g.offsetTop)) : H; const min = document.body.classList.contains('fp-min');
    if (g && !min && h < 280) { if (W >= 560) { main.classList.add('d2-side'); w = Math.round(W / 2); h = H; } else { main.style.setProperty('--d2fp', Math.max(90, H - 280) + 'px'); main.classList.add('d2-low'); h = g.offsetTop; } }
    s.left = s.top = '0'; s.width = w + 'px'; s.height = h + 'px'; el.classList.toggle('tight', w < 620 || h < 480); el.classList.toggle('low', h < 330 || h < 400 && w < 520); };
  // the board follows the view and the graph: a turned phone, a graph made taller, folded away or brought back. Answers how to stop
  const watch = (el, host, redraw) => { const main = host.parentElement, g = [...main.children].find(e => e.matches('.g-fp, #freqpanel, #meh-freqpanel')), sig = () => [main.clientWidth, main.clientHeight, g && g.offsetTop, g && g.offsetHeight, !!graph(main)].join(); let was = sig(), on = true;
    const look = () => { if (!on || !main.offsetWidth) return; if (sig() === was) return; place(el, host); was = sig(); redraw(); }, ro = window.ResizeObserver ? new ResizeObserver(look) : null; if (ro) { ro.observe(main); if (g) ro.observe(g); }
    return { disconnect: () => { on = false; if (ro) ro.disconnect(); free(main); } }; };
  window.lsdEditBoard = { place, watch, graph };
})();
