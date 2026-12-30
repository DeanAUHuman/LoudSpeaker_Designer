
/* v0.450 lsdDock: where a drawing board's tool bar sits. fit() lays it out on its edge and answers how much room it takes there */
(() => {
  const KEY = 'lsd-dock', E4 = ['right', 'bottom', 'left', 'top']; let P = {}; const load = () => { try { const o = JSON.parse(lsdLS.getItem(KEY) || '{}'); P = o && typeof o === 'object' ? o : {}; } catch (e) { P = {}; } }; load();
  const D = window.lsdDock = { edges: E4, load, edge: id => E4.includes(P[id]) ? P[id] : 'right',
    set(id, e) { if (!E4.includes(e)) return; P[id] = e; try { lsdLS.setItem(KEY, JSON.stringify(P)); } catch (x) {} },
    grip: id => `<button type="button" class="tb-grip" data-dock="${id}" title="Drag the tools to another edge, or press to move them round" aria-label="Move the tools: now on the ${D.edge(id)}"><svg viewBox="0 0 12 16"><circle cx="4" cy="3" r="1.4"/><circle cx="8" cy="3" r="1.4"/><circle cx="4" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="4" cy="13" r="1.4"/><circle cx="8" cy="13" r="1.4"/></svg></button>`,
    // t: the bar; W, H: the board; I: what is already taken on each side
    fit(id, t, W, H, I) {
      const e = I.edge || D.edge(id), v = e === 'left' || e === 'right', L = (v ? H - I.top - I.bottom : W - I.left - I.right) - 4, G = [...t.querySelectorAll('.tb-g')], half = t.querySelector('i'), un = g => [...g.querySelectorAll('.tb-b')].reduce((a, b) => a + (!v && b.classList.contains('tb-x') ? 1.35 : 1), 0), co = matchMedia('(pointer:coarse)').matches, grip = v ? (co ? 22 : 14) : (co ? 24 : 16);
      const tot = G.reduce((a, g) => a + un(g), 0), min = v ? 23 : 25, max = v ? 32 : 36, i = G.findIndex(g => half && (half.compareDocumentPosition(g) & 4)), A = G.slice(0, i), B = G.slice(i), len = (S, gr) => (L - gr - (S.length - (gr ? 0 : 1)) * 8) / S.reduce((a, g) => a + un(g), 0);
      let u = len(G, grip), two = u < min; if (two) u = Math.min(len(A, grip), len(B, 0)); const heads = !two && (v ? (L - grip - G.length * 21) / tot >= 26 : u >= 28 && H > 380); if (heads && v) u = (L - grip - G.length * 21) / tot; u = Math.floor(Math.max(18, Math.min(max, u)));
      t.classList.add('tbar'); ['h', 'v', 'two', 'heads'].forEach(c => t.classList.toggle(c, c === 'h' ? !v : c === 'v' ? v : c === 'two' ? two : heads));
      t.style.setProperty('--tw', (v ? (two ? 30 : 34) : u) + 'px'); t.style.setProperty('--th', (v ? u : two ? 29 : Math.max(26, Math.min(30, u))) + 'px'); t.style.setProperty('--tg', two && v ? '6px 4px' : '8px');
      const s = t.style, px = x => x + 'px'; ['left', 'right', 'top', 'bottom', 'width', 'height'].forEach(k => s.setProperty(k, 'auto', 'important')); const put = (k, x) => s.setProperty(k, px(x), 'important');
      if (v) { put('top', I.top); put('height', H - I.top - I.bottom); put(e, I[e]); } else { put('left', I.left); put('width', W - I.left - I.right); put(e, I[e]); }
      if (v && two) put('width', 64);
      const out = Object.assign({}, I); out[e] = I[e] + (v ? t.offsetWidth : t.offsetHeight) + 6; return out; } };
  const near = (r, x, y) => { const d = { left: x - r.left, right: r.right - x, top: y - r.top, bottom: r.bottom - y }; return E4.reduce((a, k) => d[k] / (k === 'left' || k === 'right' ? r.width : r.height) < d[a] / (a === 'left' || a === 'right' ? r.width : r.height) ? k : a, 'right'); };
  const again = id => { document.dispatchEvent(new CustomEvent('lsd-dock', { detail: id })); };
  let G0 = null;
  document.addEventListener('pointerdown', e => { const g = e.target.closest && e.target.closest('.tb-grip'); if (!g) return; e.preventDefault(); e.stopPropagation(); const board = g.closest('.xb, .d2'); G0 = { id: g.dataset.dock, board, x: e.clientX, y: e.clientY, on: false, e: D.edge(g.dataset.dock) }; }, true);
  document.addEventListener('pointermove', e => { if (!G0) return; if (!G0.on && Math.hypot(e.clientX - G0.x, e.clientY - G0.y) < 8) return; e.preventDefault(); e.stopPropagation(); if (!G0.on) { G0.on = true; G0.drop = document.createElement('div'); G0.drop.className = 'tb-drop'; G0.board.appendChild(G0.drop); const t = G0.board.querySelector('.tbar'); if (t) t.classList.add('drag'); }
    const k = G0.e = near(G0.board.getBoundingClientRect(), e.clientX, e.clientY), s = G0.drop.style; s.left = k === 'right' ? 'auto' : '3px'; s.right = k === 'left' ? 'auto' : '3px'; s.top = k === 'bottom' ? 'auto' : '3px'; s.bottom = k === 'top' ? 'auto' : '3px'; s.width = k === 'left' || k === 'right' ? '40px' : 'auto'; s.height = k === 'top' || k === 'bottom' ? '40px' : 'auto'; }, true);
  const done = (e, ok) => { if (!G0) return; const g = G0; G0 = null; if (g.drop) g.drop.remove(); const t = g.board.querySelector('.tbar'); if (t) t.classList.remove('drag'); if (!ok) return; e.stopPropagation(); if (!g.on) g.e = E4[(E4.indexOf(g.e) + 1) % 4]; D.set(g.id, g.e); again(g.id); };
  document.addEventListener('pointerup', e => done(e, true), true); document.addEventListener('pointercancel', e => done(e, false), true);
  document.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('.tb-grip'); if (!g) return; const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'top', ArrowDown: 'bottom' }[e.key]; const id = g.dataset.dock; if (!k && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); D.set(id, k || E4[(E4.indexOf(D.edge(id)) + 1) % 4]); again(id); const n = document.querySelector(`.tb-grip[data-dock="${id}"]`); if (n) n.focus(); }, true);
  try { lsdLS.on(k => k === KEY, () => { load(); again('xo'); again('d2'); }); } catch (e) {}
})();
