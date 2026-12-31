/* Duet job e5 (30 Dec 2026), Dean: "Always have the graphs selector in a single button. Do the same for the export features". On a phone the full screen graph has one Graphs button with the tick list of graphs and one Export button with the copy and save tools, and no row scrolls sideways */
(() => { const st = document.createElement('style'); st.textContent = `/* the two buttons: the bar's own buttons with the small panel's Graphs arrow */
#ovl-tools > .gx-b{display:none;align-items:center;gap:7px;} #ovl-tools > .gx-b > i{width:0;height:0;border:4.5px solid transparent;border-top:6px solid var(--accent);border-bottom:0;} #ovl-tools > .gx-b[aria-expanded=true] > i{border-top:0;border-bottom:6px solid var(--accent);}
body.ph #ovl-tools > .gx-b:not(#_){display:inline-flex;} #ovl-tools > .gx-b[hidden]:not(#_):not(#_){display:none!important;} body.ph #ovl-tools:has(> .gx-b) > .gx-in:not(#_){display:none!important;}
body.ph .ovl-win:has(#ovl-body .gv-full) #ovl-tools:not(#_):not(#_){flex-wrap:wrap;overflow:visible;}
body.ph #ovl-body .gv-full > .gv-rail:not(#_):not(#_){display:none!important;}
body.ph #ovl-body .gv-legend:not(#_):not(#_){flex-wrap:wrap;overflow:visible;} body.ph #ovl-body .gv-chip:not(#_){flex:0 1 auto;min-width:0;}
/* the two lists: the small panel's Graphs list */
.gx-m{position:fixed;z-index:120;box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;gap:1px 4px;padding:5px;border:1px solid var(--line);border-radius:10px;background:var(--panel);box-shadow:0 10px 30px rgba(0,0,0,.45);overflow-y:auto;overscroll-behavior:contain;} .gx-m[hidden]{display:none;} #gx-exp{grid-template-columns:1fr;}
.gx-m button{display:flex;align-items:center;gap:8px;height:32px;min-width:0;margin:0;padding:0 10px 0 7px;border:0;border-radius:7px;background:none;color:var(--text);font:500 13px/1 "IBM Plex Sans",system-ui,sans-serif;text-align:left;white-space:nowrap;cursor:pointer;} .gx-m button[aria-checked=true]{background:var(--lit,var(--panel-2));} .gx-m button:disabled{opacity:.4;} .gx-m button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;}
.gx-m i{flex:none;width:15px;height:15px;box-sizing:border-box;border:1.5px solid var(--text-dim);border-radius:4px;display:grid;place-items:center;} .gx-m [aria-checked=true] i{background:var(--accent);border-color:var(--accent);} .gx-m [aria-checked=true] i::after{content:"";width:7px;height:3.5px;border:solid var(--accent-ink,#fff);border-width:0 0 1.8px 1.8px;transform:translateY(-1px) rotate(-45deg);}
.gx-m hr{grid-column:1/-1;width:calc(100% - 12px);margin:3px 6px;border:0;border-top:1px solid var(--line);}
.gx-m label{grid-column:1/-1;display:flex;align-items:center;gap:8px;height:32px;padding:0 7px;font:500 13px/1 "IBM Plex Sans",system-ui,sans-serif;color:var(--text);} .gx-m label select{flex:1;min-width:0;height:28px;font-size:13px;}
@media (max-height:500px){ .gx-m button,.gx-m label{height:29px;} }
`; (document.body || document.head).appendChild(st); })();
window.lsdGraphWin = (() => {
  const B = document.body, X = {}, EXP = ['Copy data', 'CSV', 'SVG'], DATA = ['gv-importbtn', 'gv-matchbtn', 'gv-clearbtn'];
  const mk = (id, label) => { const m = document.createElement('div'); m.id = id; m.className = 'gx-m'; m.hidden = true; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', label); B.appendChild(m); return m; };
  const GM = mk('gx-menu', 'Graphs to show'), EM = mk('gx-exp', 'Export'); let at = null;
  const tools = () => document.getElementById('ovl-tools'), rail = () => document.querySelector('#ovl-body .gv-rail');
  // the tools the Export list holds: the copy and save buttons, then the measurement ones
  const held = () => { const t = tools(); return t ? [...t.children].filter(b => b.matches('button.btn:not(.gx-b)') && (EXP.includes(b.dataset.gx || b.textContent.trim()) || DATA.some(c => b.classList.contains(c)))) : []; };
  const mark = () => held().forEach(b => { if (!b.dataset.gx) b.dataset.gx = b.textContent.trim(); b.classList.add('gx-in'); });
  const paintG = () => { const R = rail(); if (!R) { GM.innerHTML = ''; return; } const k = document.activeElement && GM.contains(document.activeElement) ? document.activeElement.dataset.c : '';
    GM.innerHTML = [...R.querySelectorAll(':scope > button[data-c]')].map(b => `<button type="button" role="menuitemcheckbox" data-c="${b.dataset.c}" aria-checked="${b.getAttribute('aria-pressed') === 'true'}"${b.disabled ? ' disabled' : ''}><i></i>${escH(b.textContent.trim())}</button>`).join('');
    const sm = R.querySelector('.gv-sm select'); if (sm) { GM.insertAdjacentHTML('beforeend', '<hr><label><span>Smoothing</span><select aria-label="Smoothing">' + [...sm.options].map(o => `<option value="${escH(o.value)}"${o.value === sm.value ? ' selected' : ''}>${escH(o.textContent)}</option>`).join('') + '</select></label>'); }
    if (k) { const b = GM.querySelector(`[data-c="${k}"]`); if (b) b.focus({ preventScroll: true }); } };
  const paintE = () => { const H = held(), vis = H.filter(b => !b.hidden), a = vis.filter(b => EXP.includes(b.dataset.gx)), d = vis.filter(b => !EXP.includes(b.dataset.gx));
    const row = b => `<button type="button" role="menuitem" data-i="${H.indexOf(b)}"${b.disabled ? ' disabled' : ''}>${escH(b.textContent.trim())}</button>`; EM.innerHTML = a.map(row).join('') + (a.length && d.length ? '<hr>' : '') + d.map(row).join(''); };
  const place = (m, b) => { m.style.maxHeight = ''; const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, r = b.getBoundingClientRect(), W = innerWidth, h = innerHeight, mh = m.offsetHeight, under = h - r.bottom - 10, over = r.top - 10, down = mh <= under || under >= over;
    m.style.maxHeight = Math.floor(down ? under : over) + 'px'; m.style.left = Math.max(5, Math.min(r.left, W - m.offsetWidth - 5)) / z + 'px'; m.style.top = (down ? r.bottom + 5 : Math.max(5, r.top - 5 - Math.min(mh, over))) / z + 'px'; };
  X.shut = () => { if (!at) return; at.b.setAttribute('aria-expanded', 'false'); at.m.hidden = true; at = null; };
  X.open = b => { X.shut(); if (window.lsdPhone && lsdPhone.shut) lsdPhone.shut(); if (window.lsdDrivers && lsdDrivers.shut) lsdDrivers.shut(); const m = b.dataset.gx === 'graphs' ? GM : EM; at = { b, m }; (m === GM ? paintG : paintE)(); m.hidden = false; b.setAttribute('aria-expanded', 'true'); place(m, b); };
  X.paint = () => { if (at) (at.m === GM ? paintG : paintE)(); };
  const btn = (t, kind, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn gx-b'; b.dataset.gx = kind; b.innerHTML = escH(label) + '<i></i>'; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', e => { e.stopPropagation(); if (at && at.b === b) X.shut(); else X.open(b); }); return b; };
  GM.addEventListener('click', e => { const m = e.target.closest('button[data-c]'); if (!m) return; e.stopPropagation(); const R = rail(), b = R && R.querySelector(`:scope > button[data-c="${m.dataset.c}"]`); if (b) b.click(); paintG(); if (at) place(GM, at.b); });
  GM.addEventListener('change', e => { const s = e.target.closest('select'); if (!s) return; const R = rail(), o = R && R.querySelector('.gv-sm select'); if (o) { o.value = s.value; o.dispatchEvent(new Event('change', { bubbles: true })); } paintG(); });
  EM.addEventListener('click', e => { const m = e.target.closest('button[data-i]'); if (!m) return; e.stopPropagation(); const b = held()[+m.dataset.i]; if (b) b.click(); setTimeout(X.paint, 0); });
  // a copy or save writes its word on its button for a moment: the list shows it too
  new MutationObserver(() => { if (at && at.m === EM) paintE(); }).observe(document.getElementById('ovl-tools'), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
  document.addEventListener('pointerdown', e => { if (at && !at.m.contains(e.target) && !at.b.contains(e.target)) X.shut(); }, true); window.addEventListener('resize', X.shut); document.addEventListener('keydown', e => { if (e.key === 'Escape' && at) { e.stopPropagation(); const b = at.b; X.shut(); b.focus(); } }, true);
  const render0 = OVL.graph.render; OVL.graph.render = function (body, t, first) { const r = render0.apply(this, arguments);
    try { if (t && !t.querySelector(':scope > .gx-b')) { t.prepend(btn(t, 'graphs', 'Graphs')); t.appendChild(btn(t, 'export', 'Export')); } if (t) { mark(); const g = t.querySelector(':scope > .gx-b[data-gx=graphs]'), e = t.querySelector(':scope > .gx-b[data-gx=export]'); if (g) g.hidden = !rail(); if (e) e.hidden = !held().length; if (e && e !== t.lastElementChild) t.appendChild(e); } if (at && at.b.hidden) X.shut(); X.paint(); } catch (e) { lsdLog('graph window buttons', e); } return r; };
  const close0 = OVL.graph.close; OVL.graph.close = function () { X.shut(); if (close0) return close0.apply(this, arguments); };
  X.menu = GM; X.exp = EM; return X;
})();
