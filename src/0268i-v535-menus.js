(() => { const AR = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%2388a' stroke-width='1.6'/%3E%3C/svg%3E")`, FT = '"IBM Plex Sans",system-ui,sans-serif', T = '.sidepane.sidepane section[data-flow="type"] .gcard > .field:not(#_)', S = '.sidepane.sidepane.sidepane > section.grp';
const st = document.createElement('style'); st.textContent = `/* v0.535 the Type and Enclosure menus: one row for each choice, a + for more */
${S}[data-flow="type"]:not(.flow-add){background:none;margin:0 12px!important;border-radius:0;} ${S}[data-flow="type"]:not(.flow-add) > h2{display:none!important;}
${S}[data-flow="type"]:not(.ws-off) > .gcard:not(#_){display:block!important;background:none;padding:0;margin:0;border:0;box-shadow:none;border-radius:0;}
${T}{display:flex;flex-wrap:wrap;align-items:center;box-sizing:border-box;min-height:36px;margin:0 0 4px;padding:0 34px 0 12px;border:0;border-radius:8px;background:var(--sp-card);}
${T} > .field-row{flex:none;width:auto;margin:0;} ${T} > .field-row label{font-size:14px;font-weight:600;color:var(--text);}
${T} > select.segsel{display:none!important;} ${T} > .mr-v{display:flex;}
${T} > :not(.field-row):not(select.segsel):not(.mr-v){flex:1 0 100%;} ${T} > :is(.flow-say,.drv-order):empty{display:none;}
${S}:not(.flow-sub):not([data-flow="type"]){border-radius:8px;margin:0 12px 4px!important;}
${S}[data-mlab]:not(#_){margin-top:28px!important;} .sidepane > section.grp[data-mlab]::before{content:attr(data-mlab);position:absolute;left:4px;top:-20px;font-size:12px;font-weight:600;color:var(--text-dim);pointer-events:none;}
${S}:not(.flow-sub) > h2{min-height:36px;padding-left:12px;padding-right:8px;} ${S}:not(.flow-sub) > h2 > :is(.h2-sum,.g-chk-n){text-align:right!important;}
${S} > h2 > .h2-x{order:9;} ${S} > h2 > .h2-x.idle:not(#_){display:none!important;} ${S}.flow-sub > h2{padding-right:8px;} ${S} > h2 > .chev:not(#_){margin-left:0!important;transform:none!important;width:20px;font-size:0!important;text-align:center;flex:none;} ${S} > h2 > .chev::after{content:"\\2212";font:500 17px/1 system-ui,sans-serif;color:var(--text-dim);} ${S}.collapsed > h2 > .chev::after{content:"+";}
.sidepane .field select:not([multiple]):not(#_){background-image:${AR};background-repeat:no-repeat;background-position:right 10px center;background-size:10px 6px;}
.mr-v{order:10;flex:1 1 auto!important;width:auto;min-width:0;max-width:100%;height:34px;margin:0;padding:0 2px 0 8px;border:0;border-radius:6px;background:none;display:none;align-items:center;justify-content:flex-end;gap:6px;font:600 14px/1 ${FT};color:var(--accent);cursor:pointer;} .mr-v > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.3;} .mr-v > i{flex:none;width:10px;height:6px;background:${AR} no-repeat center/10px 6px;}
.mr-v:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;}
section.mr-drop > h2 > .mr-v{display:flex;padding-right:22px;} section.mr-drop > h2 > .mr-v.mr-long{flex:1 1 0!important;width:0;} section.mr-drop > h2:not(#_){flex-wrap:wrap!important;} ${S}.mr-drop > h2 > .chev:not(#_){margin-left:-20px!important;position:relative;z-index:1;} .sidepane.sidepane section.grp.mr-drop > h2 > .flow-tag:not(#_){display:none!important;}
${S} > h2 > .chev + .chev{display:none!important;}
${S}.mr-only > h2 > .chev{visibility:hidden;} .sidepane:not(.finding) > section.grp.mr-only > :not(h2):not(.st-say):not(#_){display:none!important;}
.sidepane > section.grp.collapsed > .st-say:not([hidden]):not(#_){display:block!important;}
.sidepane:not(.finding) > section.mr-drop .mr-dup:not(#_){display:none!important;}
#mr-pop{position:fixed;z-index:70;box-sizing:border-box;min-width:150px;max-width:300px;padding:4px;border:1px solid var(--line);border-radius:8px;background:var(--panel);box-shadow:0 10px 30px rgba(0,0,0,.45);overflow-y:auto;overscroll-behavior:contain;} #mr-pop[hidden]{display:none;}
#mr-pop button{display:block;width:100%;min-height:30px;margin:0;padding:5px 10px;border:0;border-radius:6px;background:none;color:var(--text);font:500 14px/1.3 ${FT};text-align:left;cursor:pointer;} #mr-pop small{display:block;font-size:11.5px;color:var(--text-dim);}
#mr-pop button:is(:hover,:focus-visible):not(:disabled),#mr-pop button[aria-selected=true]{background:var(--lit,var(--panel-2));outline:0;} #mr-pop button[aria-selected=true]{color:var(--accent);} #mr-pop button:disabled{opacity:.5;cursor:default;}
@media (pointer:coarse){ #mr-pop button{min-height:38px;} } @media (max-height:500px){ #mr-pop button{min-height:30px;} }`; document.head.appendChild(st); })();

/* v0.535 lsdPick: the lists of the menus, drawn by the app. A drop-down of the page stays the one source of truth: picking an entry sets it and tells it so */
window.lsdPick = (() => {
  const P = {}, pop = document.createElement('div'); pop.id = 'mr-pop'; pop.hidden = true; pop.setAttribute('role', 'listbox'); document.body.appendChild(pop); let at = null;
  P.pop = pop; P.shut = back => { if (!at) return; const a = at; at = null; pop.hidden = true; a.setAttribute('aria-expanded', 'false'); if (back) a.focus({ preventScroll: true }); };
  // L = [{ t, on, off, why, go }]
  // stays on the screen, and follows its row while the panel is still sliding into place
  const r0 = a => { const r = a.getBoundingClientRect(); return [r.top, r.right].map(Math.round).join(); }, put = a => { pop.style.maxHeight = ''; const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, q = a.getBoundingClientRect(), W = innerWidth, H = innerHeight, rt = Math.max(8, Math.min(H - 48, q.top)), rb = Math.max(rt, Math.min(H - 8, q.bottom)), b = pop.getBoundingClientRect(), h = b.height, w = b.width, under = H - rb - 8, over = rt - 8, down = h <= under || under >= over;
    pop.style.maxHeight = Math.floor(down ? under : over) / z + 'px'; pop.style.left = Math.max(5, Math.min(q.right - w, W - w - 5)) / z + 'px'; pop.style.top = (down ? rb + 2 : Math.max(5, rt - 2 - Math.min(h, over))) / z + 'px'; };
  const follow = (a, was, t0) => requestAnimationFrame(() => { if (at !== a) return; const now = r0(a); if (now !== was) { const y = pop.scrollTop; put(a); pop.scrollTop = y; } if (performance.now() - t0 < 900) follow(a, now, t0); });
  P.open = (a, L, name) => { const same = at === a; P.shut(); if (same || !L.length) return; at = a; pop.setAttribute('aria-label', name || ''); pop.innerHTML = L.map((o, i) => `<button type="button" role="option" data-i="${i}" aria-selected="${!!o.on}"${o.off ? ' disabled' : ''}>${escH(o.t)}${o.off && o.why ? `<small>${escH(o.why)}</small>` : ''}</button>`).join('');
    pop.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation(); const o = L[+b.dataset.i]; P.shut(true); if (!o.on) o.go(); };
    pop.hidden = false; a.setAttribute('aria-expanded', 'true'); put(a); follow(a, r0(a), performance.now()); const s = pop.querySelector('[aria-selected=true]:not(:disabled)') || pop.querySelector('button:not(:disabled)'); if (s) s.focus({ preventScroll: true }); if (s) pop.scrollTop = Math.max(0, s.offsetTop - pop.clientHeight / 2); };
  P.of = sel => { const n = sel.nextElementSibling, g = sel.classList.contains('segsel') && n && n.classList.contains('seg-hid') ? [...n.querySelectorAll(':scope > button')] : null;
    return [...sel.options].filter(o => !o.hidden).map(o => ({ t: o.textContent, on: o.selected, off: o.disabled, why: g && g[+o.value] && !o.textContent.toLowerCase().includes(g[+o.value].title.toLowerCase()) ? g[+o.value].title : '', go: () => { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); } })); };
  P.sel = (sel, a) => P.open(a || sel, P.of(sel), sel.getAttribute('aria-label') || '');
  const mine = e => { const s = e.target.closest && e.target.closest('select'); return s && s.closest('.sidepane') && !s.disabled && !s.multiple ? s : null; }; let tap = null;
  document.addEventListener('mousedown', e => { const s = e.button === 0 && mine(e); if (s) { e.preventDefault(); P.sel(s); } }, true);
  document.addEventListener('touchstart', e => { const s = mine(e); tap = s ? { s, x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { capture: true, passive: true });
  document.addEventListener('touchend', e => { const s = mine(e), t = e.changedTouches[0]; if (s && tap && tap.s === s && Math.hypot(t.clientX - tap.x, t.clientY - tap.y) < 10) { e.preventDefault(); P.sel(s); } tap = null; }, { capture: true, passive: false });
  document.addEventListener('keydown', e => { if (at) { const L = [...pop.querySelectorAll('button:not(:disabled)')], i = L.indexOf(document.activeElement), k = { ArrowDown: Math.min(L.length - 1, i + 1), ArrowUp: Math.max(0, i - 1), Home: 0, End: L.length - 1 }[e.key]; if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); P.shut(true); } else if (k !== undefined) { e.preventDefault(); e.stopPropagation(); if (L[k]) L[k].focus(); } return; }
    const s = (e.key === 'Enter' || e.key === ' ') && mine(e); if (s) { e.preventDefault(); P.sel(s); } }, true);
  document.addEventListener('pointerdown', e => { if (at && !pop.contains(e.target) && !at.contains(e.target)) P.shut(); }, true); window.addEventListener('resize', () => P.shut()); document.addEventListener('scroll', e => { if (at && !pop.contains(e.target)) P.shut(); }, true);
  Object.defineProperty(P, 'at', { get: () => at }); return P;
})();

/* v0.535 lsdMenu: a heading with one choice in it is that choice; the rest of its settings open with the + */
window.lsdMenu = (() => {
  const M = {}, B = document.body, KEY = 'lsd-graph-row', shown = f => !f.hidden && f.style.display !== 'none', q = s => s.replace(/\s+/g, ' ').trim();
  M.withRow = fn => (...a) => { const k = M.row; M.setRow(true); try { return fn(...a); } finally { M.setRow(k); } };   // for the checks
  M.names = { sealed: { Box: 'Box size' }, ported: { Box: 'Box size' }, print: { Box: 'Box size' } };
  const name = (id, t) => t === 'Limits & graph' ? 'Limits' : t === 'Port' && id === 'print' && GT.print.s.vent === 'line' ? 'Line' : (M.names[id] || {})[t] || t;
  // the shown name of a heading; the code goes on finding it by the old one
  const rename = (id, sec, t) => { const h = sec.querySelector(':scope > h2'), n = [...h.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()), v = name(id, t); if (!n || !v || n.textContent.trim() === v) return; if (!h.dataset.t) h.dataset.t = t; n.textContent = v; };
  const fields = sec => [...sec.querySelectorAll('.field')].filter(f => f.closest('section.grp') === sec && !f.parentElement.closest('.field') && shown(f) && !f.matches('.gsubhd') && f.querySelector('input, select, button'));
  const btns = (b, on) => b.map(x => ({ t: q(x.textContent), on: on(x), off: x.disabled, why: x.title, go: () => x.click() }));
  const fromField = f => { const s = f.querySelector('select'); if (s) { if (s.classList.contains('segsel') && s.nextElementSibling && s.nextElementSibling.classList.contains('seg-hid')) segSelOne(s.nextElementSibling); const o = s.options[s.selectedIndex]; return { f, list: () => lsdPick.of(s), txt: o ? q(o.textContent) : '–' }; }
    const g = f.querySelector('.seg'); if (g) { const b = [...g.querySelectorAll('button')].filter(shown), lit = b.some(x => x.classList.contains('active')), on = x => lit ? x.classList.contains('active') : x.getAttribute('aria-pressed') === 'true', a = b.find(on); return { f, list: () => btns(b, on), txt: a ? q(a.textContent) : '–' }; }
    return f.querySelectorAll('input').length === 1 && f.querySelector('input[type=checkbox]') ? tick(f, 'Off', 'On') : null; };
  const tick = (f, a, b) => { const c = f.querySelector('input'); return { f, txt: c.checked ? b : a, list: () => [[a, false], [b, true]].map(([t, v]) => ({ t, on: c.checked === v, go: () => c.click() })) }; };
  const gf = (sec, k) => { const f = sec.querySelector(`[data-gf="${k}"]`); return f && shown(f) ? f : null; };
  // the one choice of a heading, and whether there is more to open
  M.prim = (sec, t) => { const F = fields(sec), more = f => F.some(x => x !== f && !x.contains(f)); let p = null;
    const K = { Shape: 'shape', Bracing: 'brace', Lining: 'linMat', Box: 'size' }[t]; if (K && (t !== 'Box' || gf(sec, K))) { const f = gf(sec, K); p = f && fromField(f); if (p) p.more = more(f) || t === 'Lining' && !!sec.querySelector('.g-presets button'); return p; }
    if (t === 'Driver chambers') { const f = gf(sec, 'tCh'), bx = sec.querySelector('.bx-f'); if (f) { p = tick(f, 'Auto', 'One each'); p.more = more(f); return p; }
      if (!bx || !shown(bx)) return null; const b = [...bx.querySelectorAll('.bx-two button')], on = x => x.classList.contains('on'), a = b.find(on), say = bx.querySelector('.bx-say'); return { f: null, txt: a ? (a === b[0] ? 'One box' : 'Box each') : '–', list: () => btns(b, on).map(o => Object.assign(o, { why: say ? q(say.textContent) : '' })), more: !!bx.querySelector('.bx-list, .bx-b') }; }
    if (F.length !== 1 || sec.matches('.has-drh, .flow-add, .flow-sub, .g-chk') || [...sec.querySelectorAll('button')].some(b => !b.closest('h2, .field') && shown(b) && shown(b.parentElement))) return null; p = fromField(F[0]); if (p) p.more = false; return p; };
  // the button that shows a value and opens its list
  const val = (h, txt, go) => { let b = h.querySelector(':scope > .mr-v'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'mr-v'; b.innerHTML = '<span></span><i></i>'; b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', e => { e.stopPropagation(); go(b); }); h.appendChild(b); } if (b.firstChild.textContent !== txt) { b.firstChild.textContent = txt; b.title = txt; b.classList.toggle('mr-long', txt.length > 16); } return b; };
  const say = (b, l) => { if (b.getAttribute('aria-label') !== l) b.setAttribute('aria-label', l); };
  const top = sec => sec.querySelectorAll('.field').forEach(f => { const s = f.querySelector(':scope > select.segsel'); if (!s) return; const g = s.nextElementSibling, on = g && g.classList.contains('seg-hid') ? g.querySelector(':scope > button.active') : s.options[s.selectedIndex], c = on && on.cloneNode(true); if (c) c.querySelectorAll('.tab-bad').forEach(x => x.remove()); const txt = c ? q(c.textContent.replace(/\(.*(to fix|ready yet)\)/, '')) : '–'; let b = f.querySelector(':scope > .mr-v'); if (!b) { b = val(f, txt, a => lsdPick.sel(s, a)); s.after(b); s.parentElement.insertBefore(b, s); } say(val(f, txt), s.getAttribute('aria-label') + ': ' + txt); });
  const row = (id, sec, t) => { const h = sec.querySelector(':scope > h2'), p = M.prim(sec, t), cl = (c, v) => { if (sec.classList.contains(c) !== v) sec.classList.toggle(c, v); }; cl('mr-drop', !!p); cl('mr-only', !!p && !p.more); sec.querySelectorAll('.mr-dup').forEach(x => { if (!p || x !== p.f) x.classList.remove('mr-dup'); }); if (!p) return; if (p.f && !p.f.classList.contains('mr-dup')) p.f.classList.add('mr-dup');
    say(val(h, p.txt, () => M.open(sec)), name(id, t) + ': ' + p.txt); };
  M.fromField = fromField;
  M.open = sec => { const t = flowSecT(sec), p = M.prim(sec, t); if (p) lsdPick.open(sec.querySelector(':scope > h2 > .mr-v'), p.list(), t); };
  M.paint = sp => { if (!sp || !FLOW.ready) return; const id = window.appTab, k = WS.step, A = [...sp.querySelectorAll(':scope > section.grp')];
    A.forEach(sec => { if (sec.dataset.flow === 'type' && !sec.classList.contains('flow-add')) top(sec); if (sec.dataset.flow === 'type' || sec.matches('.flow-link, .flow-add, .pt-row') || !sec.querySelector(':scope > h2')) return; const st = wsStepOf(sec), t = flowSecT(sec); if (st === 'type' || st === 'main') { rename(id, sec, t); row(id, sec, t); } });
    // the name of a group sits over its first row
    const vis = A.filter(x => !x.classList.contains('ws-off') && shown(x)).sort((a, b) => (+a.style.order || 0) - (+b.style.order || 0)), first = k === 'type' ? vis.find(x => x.matches('.flow-add, .has-drh, .flow-sub') || flowIsDrv(x)) : k === 'main' && id !== 'xo' && id !== 'room' ? vis.find(x => MV.MAKE.includes(flowSecT(x))) : null, lab = k === 'type' ? 'Drivers' : 'Making it';
    A.forEach(x => { if (x !== first && x.dataset.mlab && !x.classList.contains('pt-add')) x.removeAttribute('data-mlab'); }); if (first && first.dataset.mlab !== lab) first.dataset.mlab = lab; };
  // a row with nothing more in it opens its list wherever it is pressed
  document.addEventListener('click', e => { const h = e.target.closest && e.target.closest('.sidepane:not(.finding) > section.mr-only > h2'); if (!h || e.target.closest('.mr-v, .mv-h, .tip, .h2-x')) return; e.preventDefault(); e.stopPropagation(); M.open(h.parentElement); }, true);
  const us = window.uiSync; window.uiSync = function (sp) { const r = us.apply(this, arguments); try { if (window.lsdPorts) lsdPorts.paint(sp); M.paint(sp); } catch (e) { lsdLog('menu rows', e); } return r; };
  // ---- one Graphs button, or the row of buttons (never on a phone)
  const rowPaint = () => { B.classList.toggle('gm', !M.row); window.dispatchEvent(new Event('resize')); }, load = v => { M.row = v === '1'; };
  M.setRow = v => { M.row = !!v; try { lsdLS.setItem(KEY, M.row ? '1' : '0'); } catch (e) {} rowPaint(); }; load(lsdLS.getItem(KEY)); lsdLS.on(k => k === KEY, (k, v) => { load(v); rowPaint(); }); rowPaint();
  // ---- Settings, 3D print
  const ps = document.createElement('section'); ps.className = 'grp collapsed'; ps.id = 'print-sec'; ps.innerHTML = '<h2 data-col="1" role="button" tabindex="0"><span class="chev">▾</span>3D print</h2>'; ps.appendChild(window.PRT_SPLITS);
  { const h = ps.firstChild, flip = () => ps.classList.toggle('collapsed'); h.onclick = e => { if (!e.target.closest('.mv-h, .tip')) flip(); }; h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }; }
  const sp0 = window.setPlace; window.setPlace = function () { const r = sp0.apply(this, arguments), p = flowPane(window.appTab), a = p && (p.querySelector(':scope > #bub-sec') || p.querySelector(':scope > #set-sec')); if (a) { if (WS.step !== 'display') ps.classList.add('collapsed'); if (a.nextElementSibling !== ps) a.after(ps); } return r; };
  { const o = GT.print.onSet; GT.print.onSet = (k, s, prev) => { if (k === 'shape' && PRT_FAM[prev] === 'line' && PRT_FAM[s.shape] === 'enc') s.vent = 'line'; return o(k, s, prev); }; }   // a line stays a line when its shape changes
  setTimeout(() => { try { lsdStand.paint(); wsApply(false); } catch (e) { lsdLog('menu rows', e); } }, 0);
  return M;
})();

/* v0.535 Outdoors in the Room step: open ground only, so nothing about walls, ceiling or the room's own notes */
(() => { const R = GT.room, out = s => s.place === 'out', wrap = (k, fn) => { const o = R[k]; R[k] = function (d, s) { const r = o.apply(this, arguments); return out(s) ? fn(r, d, s) : r; }; };
  wrap('notes', (n, d) => [['', 'Outdoors: open ground, with no walls, no ceiling and no room gain. The graph is the direct sound and its bounce off the ground.']].concat(n.filter(x => d.withSpk && /own bass roll-off/.test(x[1]))));
  wrap('stats', r => r.filter(x => /^Bass spread/.test(x[0]))); wrap('cut', r => r.filter(x => x.part === 'Floor'));
  wrap('chart', c => { c.marks = c.marks.filter(m => /floor/.test(m.l)); return c; });
})();
