/* Duet o1: Maths, Guide and Hornresp Outputs are Library items beside Drivers and Systems.
   Maths and Guide are a tree (left) and a page (right). The pages are cut from the text the app already
   has (the maths and guide windows, the TL and MEH drawers, DOC_COMMON) at its headings; nothing is
   rewritten. A section that stands word for word in several places is kept once, under Common (or under
   Walls and panel flex, Amp or Measuring), and linked from each place. Hornresp Outputs is the Hornresp
   window itself. The Settings buttons open these pages. */
var lsdDocs = (() => {
  const KINDS = { maths: 'Maths', guide: 'Guide', hornresp: 'Hornresp Outputs' };
  const TOPICS = [['xo', 'Crossover'], ['room', 'Room'], ['walls', 'Walls and panel flex'], ['amp', 'Amp'], ['meas', 'Measuring'], ['common', 'Common']];
  const ROUTE = [['walls', /vibration|flex|cabinet walls|board by board/i], ['amp', /amplifier|\bamps?\b/i], ['meas', /measur|impedance|sound sweep|\bREW\b|microphone/i]];
  const OPEN_KEY = 'lsd-docs-open';
  const S = { sel: {}, q: { maths: '', guide: '' }, paged: false, cache: {}, open: null };
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const typeList = () => (typeof FLOW_TYPES !== 'undefined' ? FLOW_TYPES : []).map(([k, l]) => [k === 'horn' ? 'print' : k, k === 'horn' ? l + ' (Free shape)' : l]);
  // ---- where the text comes from: the windows and drawers the Settings buttons open today ----
  function asTab(id, fn) { const was = window.appTab; window.appTab = id; try { return fn(); } finally { window.appTab = was; } }
  function srcMaths(id) {
    if (id === 'tl') { try { renderMathsPanel(computeDesign(state)); return $('mathdrawer-body').innerHTML; } catch (e) { return ''; } }
    if (id === 'meh') { if (typeof mehLast === 'undefined' || !mehLast) return null; try { mehMaths(mehLast); return $('meh-mathdrawer-body').innerHTML; } catch (e) { return ''; } }
    const t = GT[id]; if (!t) return ''; let made = false;
    if (!t.d) { try { t.d = t.compute(t.s); made = true; } catch (e) { return ''; } }
    try { const b = document.createElement('div'); asTab(id, () => OVL.gmaths.render(b)); return b.innerHTML; } catch (e) { return ''; } finally { if (made) t.d = undefined; }
  }
  function srcGuide(id) {
    if (id === 'meh') { const g = document.querySelector('#meh-guide .db'); return g ? g.innerHTML : ''; }
    if (!GT[id] && id !== 'tl') return '';
    try { const b = document.createElement('div'); asTab(id, () => OVL.gguide.render(b)); return b.innerHTML; } catch (e) { return ''; }
  }
  // ---- cut a page of html into sections at its h3 / h4 headings, keeping every node ----
  function split(html) {
    const box = document.createElement('div'); box.innerHTML = html; const out = []; let cur = null;
    const lead = (el, h) => { for (const c of el.childNodes) { if (c.nodeType === 3 && !c.textContent.trim()) continue; return c === h; } return false; };
    const add = (n, wrap) => { if (!cur) { cur = { title: '', parts: [] }; out.push(cur); } cur.parts.push([n, wrap]); };
    const walk = (par, wrap) => { [...par.childNodes].forEach(n => {
      if (n.nodeType === 1 && /^H[34]$/.test(n.tagName)) { cur = { title: norm(n.textContent), parts: [] }; out.push(cur); add(n, wrap); return; }
      if (n.nodeType === 1 && n.querySelector('h3,h4')) { const hs = n.querySelectorAll('h3,h4');
        if (hs.length === 1 && lead(n, hs[0])) { cur = { title: norm(hs[0].textContent), parts: [] }; out.push(cur); add(n, wrap); return; }
        walk(n, wrap.concat([n.cloneNode(false)])); return; }
      if (n.nodeType === 3 && !n.textContent.trim() && !cur) return;
      add(n, wrap); }); };
    walk(box, []);
    return out.map(s => { const host = document.createElement('div'); let run = null, runW = null;
      s.parts.forEach(([n, w]) => { if (!w.length) { host.appendChild(n.cloneNode(true)); run = null; return; }
        if (run && runW === w[w.length - 1]) { run.appendChild(n.cloneNode(true)); return; }
        let top = null, at = null; w.forEach(x => { const c = x.cloneNode(false); if (at) at.appendChild(c); else top = c; at = c; }); at.appendChild(n.cloneNode(true)); host.appendChild(top); run = at; runW = w[w.length - 1]; });
      let title = s.title; if (!title) { const m = /^([A-Z][A-Za-z ]{1,28}):/.exec(norm(host.textContent)); title = m ? m[1] : 'Overview'; }
      return { title, html: host.innerHTML, text: norm(host.textContent) }; }).filter(s => s.text || /<(img|svg|table)/i.test(s.html));
  }
  // ---- the books of one kind: speaker types, then the topics; shared sections once ----
  function build(kind) {
    const src = id => kind === 'maths' ? srcMaths(id) : srcGuide(id);
    const books = typeList().map(([id, label]) => ({ id, label, group: 'types', raw: src(id) }))
      .concat(TOPICS.map(([id, label]) => ({ id, label, group: 'topics', raw: id === 'xo' || id === 'room' ? src(id) : '' })));
    books.forEach(b => { b.none = b.raw === null; b.items = b.none ? [{ title: 'Overview', html: '<div class="ovl-empty">Open the Multi-entry horn once to work out its maths.</div>', text: '' }] : b.raw ? split(b.raw) : []; b.items.forEach((s, i) => Object.assign(s, { id: b.id + ':' + i, book: b.id })); });
    const key = s => s.title + '\n' + norm(s.html), seen = {};
    books.forEach(b => b.items.forEach(s => { const k = key(s); (seen[k] = seen[k] || []).push(s); }));
    const byId = {}, home = id => books.find(b => b.id === id); let n = 0;
    Object.values(seen).forEach(L => { if (L.length < 2) return; const s0 = L[0], r = ROUTE.find(([, re]) => re.test(s0.title)), h = home(r ? r[0] : 'common');
      const keep = { id: h.id + ':s' + (n++), book: h.id, title: s0.title, html: s0.html, text: s0.text, shared: L.map(s => s.book) };
      h.items.push(keep); L.forEach(s => { s.link = keep.id; s.html = ''; }); });
    books.forEach(b => { if (b.group !== 'types' && b.id !== 'xo' && b.id !== 'room') return; b.items.forEach(s => { if (s.link) return; const r = ROUTE.find(([, re]) => re.test(s.title)); if (r) home(r[0]).items.push({ id: r[0] + ':l' + s.id, book: r[0], title: s.title, from: b.label, link: s.id }); }); });
    if (kind === 'guide' && typeof LSD_GUIDE_START !== 'undefined') books.unshift({ id: 'start', label: 'Getting started', group: 'topics', items: LSD_GUIDE_START.map((p, n) => ({ id: 'start:' + n, book: 'start', title: p[0], html: p[1], text: p[1].replace(/<[^>]+>/g, ' ') })) });
    books.forEach(b => b.items.forEach(s => { byId[s.id] = s; }));
    return { kind, books, byId };
  }
  function lib(kind, fresh) { if (fresh || !S.cache[kind]) S.cache[kind] = build(kind); return S.cache[kind]; }
  const target = (L, s) => s && s.link ? L.byId[s.link] : s;
  // ---- remembered open branches ----
  function opened() { if (S.open) return S.open; let o = null; try { o = JSON.parse(lsdLS.getItem(OPEN_KEY) || 'null'); } catch (e) {} S.open = o && typeof o === 'object' ? o : {}; ['maths', 'guide'].forEach(k => { if (!Array.isArray(S.open[k])) S.open[k] = ['types']; }); return S.open; }
  function setOpen(kind, id, on) { const o = opened(), L = o[kind], i = L.indexOf(id); if (on && i < 0) L.push(id); if (!on && i >= 0) L.splice(i, 1); try { lsdLS.setItem(OPEN_KEY, JSON.stringify(o)); } catch (e) {} }
  const isOpen = (kind, id) => opened()[kind].includes(id);
  function inUse() { const t = typeof FLOW !== 'undefined' && FLOW.spk ? FLOW.spk : window.appTab; return t === 'horn' ? 'print' : t; }
  // ---- search: every word somewhere in the page ----
  const words = q => norm(q).toLowerCase().split(' ').filter(Boolean);
  function hits(L, q) { const w = words(q); if (!w.length) return null; const m = new Set(); L.books.forEach(b => b.items.forEach(s => { const t = target(L, s); const tx = ((t && t.text) || '') .toLowerCase() + ' ' + s.title.toLowerCase(); if (w.every(x => tx.includes(x))) m.add(s.id); })); return m; }
  function mark(el, q) { const w = words(q); if (!w.length) return; const re = new RegExp('(' + w.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = []; while (tw.nextNode()) L.push(tw.currentNode);
    L.forEach(t => { if (!re.test(t.textContent)) return; re.lastIndex = 0; const f = document.createElement('span'); f.innerHTML = escH(t.textContent).replace(re, '<mark>$1</mark>'); t.replaceWith(...f.childNodes); }); }
  // ---- drawing ----
  function treeHtml(L, kind, M) {
    const sel = S.sel[kind], row = (id, lvl, label, kids, extra) => `<li role="treeitem" class="dc-n${kids ? ' dc-br' : ''}${!kids && id === sel ? ' on' : ''}" data-dc="${escH(id)}" aria-level="${lvl}"${kids ? ` aria-expanded="${M || isOpen(kind, id) ? 'true' : 'false'}"` : ` aria-selected="${id === sel}"`}><div class="dc-row" tabindex="-1">${kids ? '<span class="dc-tw" aria-hidden="true"></span>' : ''}<span class="dc-l">${label}</span>${extra || ''}</div>${kids ? `<ul role="group">${kids}</ul>` : ''}</li>`;
    const items = (b, lvl) => b.items.filter(s => !M || M.has(s.id)).map(s => row(s.id, lvl, escH(s.title), '', s.link ? `<span class="dc-from">${escH(s.from || (L.byId[s.link] ? L.books.find(x => x.id === L.byId[s.link].book).label : ''))}</span>` : '')).join('');
    const book = (b, lvl) => { const k = items(b, lvl + 1); if (!k) return ''; return row('b:' + b.id, lvl, escH(b.label), k); };
    const types = L.books.filter(b => b.group === 'types').map(b => book(b, 2)).join(''), topics = L.books.filter(b => b.group === 'topics' && b.id !== 'start').map(b => book(b, 1)).join(''), first = L.books.filter(b => b.id === 'start').map(b => book(b, 1)).join('');
    const t = types ? row('types', 1, 'Speaker types', types) : '';
    return (first + t + topics) || `<li class="ovl-empty">No pages match.</li>`;
  }
  function pageHtml(L, kind) { const s = L.byId[S.sel[kind]], t = target(L, s); if (!t) return '';
    const b = L.books.find(x => x.id === t.book); return `<div class="dc-path">${escH(b ? b.label : '')}</div><div class="guide">${t.html}</div>`; }
  function selectFirst(L, kind, bookId) { const b = L.books.find(x => x.id === bookId); if (!b) return; const cur = L.byId[S.sel[kind]]; if (cur && cur.book === bookId) return; S.sel[kind] = b.items[0] ? b.items[0].id : null; }
  function reveal(L, kind, id) { const s = L.byId[id]; if (!s) return; const b = L.books.find(x => x.id === s.book); if (b && b.group === 'types') setOpen(kind, 'types', true); setOpen(kind, 'b:' + s.book, true); }
  function render(body, tools, first) {
    const kind = LV.lib;
    if (kind === 'hornresp') {
      if (first || !body.querySelector('.dc-hr')) { body.innerHTML = libSwitch() + '<div class="dc-hr"></div>'; libSwitchWire(body, tools); }
      OVL.hornresp.render(body.querySelector('.dc-hr'), tools, first); return;
    }
    if (first) tools.innerHTML = '';
    const L = lib(kind, first || S.dirty); S.dirty = false;
    if (first) { const want = S.want || inUse(); S.want = ''; if (S.wantItem && L.byId[S.wantItem]) S.sel[kind] = S.wantItem; else selectFirst(L, kind, want); S.wantItem = ''; if (S.sel[kind]) reveal(L, kind, S.sel[kind]); }
    else if (!L.byId[S.sel[kind]]) selectFirst(L, kind, inUse());
    const keepTree = !first && body.querySelector('.dc-tree'), st = keepTree ? keepTree.scrollTop : 0, pg = !first && body.querySelector('.dc-page'), ps = pg ? pg.scrollTop : 0, focused = document.activeElement && document.activeElement.id === 'dc-q';
    const q = S.q[kind] || '', M = hits(L, q);
    body.innerHTML = libSwitch() + `<div class="ls-wrap dc-wrap${S.paged ? ' dc-paged' : ''}"><div class="ls-list dc-side">
      <input type="text" id="dc-q" placeholder="Search the ${kind === 'maths' ? 'maths' : 'guide'}" value="${escH(q)}" aria-label="Search the ${KINDS[kind].toLowerCase()}">
      <ul class="dc-tree" role="tree" aria-label="${KINDS[kind]}">${treeHtml(L, kind, M)}</ul></div>
      <div class="ls-sheet dc-page" tabindex="-1"><button type="button" class="btn dc-back">&lsaquo; ${KINDS[kind]}</button><div class="dc-body">${pageHtml(L, kind)}</div></div></div>`;
    libSwitchWire(body, tools); wire(body, tools, L, kind);
    const tr = body.querySelector('.dc-tree'); tr.scrollTop = st; const p2 = body.querySelector('.dc-page'); p2.scrollTop = ps; if (q) mark(body.querySelector('.dc-body'), q);
    rove(tr, kind, false); if (focused) { const i = body.querySelector('#dc-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  const rows = tr => [...tr.querySelectorAll('.dc-row')].filter(r => r.offsetParent !== null || !tr.offsetParent);
  function rove(tr, kind, focus) { const L = rows(tr); if (!L.length) return; let r = tr.querySelector('li.on > .dc-row') || L[0]; if (!L.includes(r)) r = L[0]; L.forEach(x => x.tabIndex = -1); r.tabIndex = 0; if (focus) r.focus(); }
  function wire(body, tools, L, kind) {
    const tr = body.querySelector('.dc-tree'), rer = () => render(body, tools, false);
    const pick = (li, focus) => { const id = li.dataset.dc; if (li.classList.contains('dc-br')) { const on = li.getAttribute('aria-expanded') !== 'true'; li.setAttribute('aria-expanded', on); if (!S.q[kind]) setOpen(kind, id, on); return; }
      const s = L.byId[id]; if (!s) return; S.sel[kind] = id; S.paged = true; rer(); const r = body.querySelector(`li[data-dc="${CSS.escape(id)}"] > .dc-row`); if (focus && r && r.offsetParent) r.focus(); else { const p = body.querySelector('.dc-page'); if (p && getComputedStyle(body.querySelector('.dc-side')).display === 'none') p.focus(); } };
    tr.addEventListener('click', e => { const r = e.target.closest('.dc-row'); if (!r) return; pick(r.parentElement, true); });
    tr.addEventListener('keydown', e => { const r = e.target.closest('.dc-row'); if (!r) return; const li = r.parentElement, L2 = rows(tr), i = L2.indexOf(r), br = li.classList.contains('dc-br'), ex = li.getAttribute('aria-expanded') === 'true';
      const go = x => { if (!x) return; L2.forEach(y => y.tabIndex = -1); x.tabIndex = 0; x.focus(); }, k = e.key;
      if (k === 'ArrowDown') go(L2[i + 1]); else if (k === 'ArrowUp') go(L2[i - 1]); else if (k === 'Home') go(L2[0]); else if (k === 'End') go(L2[L2.length - 1]);
      else if (k === 'ArrowRight') { if (br && !ex) { li.setAttribute('aria-expanded', 'true'); if (!S.q[kind]) setOpen(kind, li.dataset.dc, true); } else if (br) go(L2[i + 1]); }
      else if (k === 'ArrowLeft') { if (br && ex) { li.setAttribute('aria-expanded', 'false'); if (!S.q[kind]) setOpen(kind, li.dataset.dc, false); } else { const p = li.parentElement.closest('li.dc-br'); if (p) go(p.firstElementChild); } }
      else if (k === 'Enter' || k === ' ') pick(li, true); else return; e.preventDefault(); });
    const qEl = body.querySelector('#dc-q'); qEl.addEventListener('input', () => { S.q[kind] = qEl.value; clearTimeout(S.qT); S.qT = setTimeout(() => { if (qEl.isConnected) rer(); }, typeof tRunning !== 'undefined' && tRunning ? 0 : 200); });
    body.querySelector('.dc-back').addEventListener('click', () => { S.paged = false; rer(); const r = body.querySelector('li.on > .dc-row'); if (r) r.focus(); });
    body.querySelector('.dc-page').addEventListener('click', e => { const a = e.target.closest('a[href^="#dc:"]'); if (!a) return; e.preventDefault(); });
  }
  // open a page from anywhere (the Settings buttons): kind is maths, guide or hornresp; book a tab id
  function open(kind, book) { LV.lib = kind; S.want = book === 'horn' ? 'print' : book || ''; S.paged = !!book; if (typeof openOvl === 'function') openOvl('library'); }
  const css = document.createElement('style');
  css.textContent = `#ovl-body .libsw{max-width:none;} #ovl-body .libsw button{flex:1 1 0;white-space:nowrap;min-width:0;}
.dc-side .dc-tree{list-style:none;margin:0;padding:0;overflow:auto;max-height:calc(88vh - 190px);}
.dc-tree ul{list-style:none;margin:0;padding:0 0 0 14px;} .dc-tree li[aria-expanded="false"] > ul{display:none;}
.dc-row{display:flex;align-items:baseline;gap:6px;padding:5px 8px;border-radius:7px;cursor:pointer;font-size:12px;color:var(--text);border:1px solid transparent;}
.dc-row:hover{border-color:var(--border);} .dc-row:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;}
.dc-br > .dc-row{font-weight:600;} li.on > .dc-row{border-color:var(--accent);background:var(--accent-soft);}
.dc-tw{flex:none;width:10px;color:var(--text-faint);} .dc-tw::before{content:'\\25B8';} li[aria-expanded="true"] > .dc-row .dc-tw::before{content:'\\25BE';}
.dc-l{min-width:0;overflow-wrap:anywhere;} .dc-from{margin-left:auto;flex:none;font-size:10.5px;color:var(--text-faint);} .dc-none{padding:2px 8px;color:var(--text-faint);font-size:11px;}
.dc-page{overflow:auto;max-height:calc(88vh - 150px);} .dc-path{font-size:10.5px;color:var(--text-faint);text-transform:uppercase;letter-spacing:.06em;margin:0 0 6px;}
.dc-back{display:none;margin:0 0 10px;} .dc-page mark{background:var(--accent-soft);color:inherit;border-radius:2px;}
@media (max-width:700px){ #ovl-body .libsw{display:grid;grid-template-columns:repeat(6,1fr);} #ovl-body .libsw button{grid-column:span 2;padding:9px 4px;font-size:14px;gap:6px;border-right:1px solid var(--border);border-bottom:1px solid var(--border);}
  #ovl-body .libsw button:nth-child(n+4){grid-column:span 3;border-bottom:0;} #ovl-body .libsw button:nth-child(3),#ovl-body .libsw button:last-child{border-right:0;}
  .dc-wrap.dc-paged .dc-side{display:none;} .dc-wrap:not(.dc-paged) .dc-page{display:none;} .dc-wrap.dc-paged .dc-back{display:inline-flex;}
  .dc-side .dc-tree,.dc-page{max-height:none;} .dc-row{padding:8px;font-size:13px;} }`;
  document.head.appendChild(css);
  return { open, build, split, lib, render, state: S, inUse, srcMaths, srcGuide, KINDS };
})();
// the Library: Drivers, Systems, Maths, Guide, Hornresp Outputs
{ const icon = { drivers: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>', systems: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7" r="1.5"/>',
    maths: '<path d="M5 6h14M5 12h6M8 9v6M14 15l5 5M19 15l-5 5"/>', guide: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V5.5"/>', hornresp: '<path d="M3 10v4h3l7 5V5L6 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>' };
  const NAMES = [['drivers', 'Drivers'], ['systems', 'Systems'], ['maths', 'Maths'], ['guide', 'Guide'], ['hornresp', 'Hornresp Outputs']];
  const cur = () => NAMES.some(([k]) => k === LV.lib) ? LV.lib : 'drivers';
  libSwitch = function () { const c = cur(); return `<div class="seg libsw" role="tablist" aria-label="Library">${NAMES.map(([k, t]) => `<button type="button" role="tab" data-libsw="${k}" aria-selected="${c === k}" class="${c === k ? 'active' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon[k]}</svg>${t}</button>`).join('')}</div>`; };
  libSwitchWire = function (body, tools) { body.querySelectorAll('[data-libsw]').forEach(b => b.addEventListener('click', () => { if (cur() === b.dataset.libsw) return; LV.lib = b.dataset.libsw; LV.sysMsg = ''; if (lsdDocs.KINDS[LV.lib]) { lsdDocs.state.paged = false; lsdDocs.state.want = ''; } OVL.library.render(body, tools, true); })); };
  const r0 = OVL.library.render, live0 = Object.getOwnPropertyDescriptor(OVL.library, 'live').get;
  OVL.library.render = function (body, tools, first) { if (lsdDocs.KINDS[LV.lib]) return lsdDocs.render(body, tools, first); return r0.apply(this, arguments); };
  Object.defineProperty(OVL.library, 'live', { configurable: true, enumerable: true, get() { if (LV.lib === 'hornresp') return true; if (LV.lib === 'maths') { lsdDocs.state.dirty = true; return true; } if (LV.lib === 'guide') return false; return live0.call(this); } });
  // the buttons under Display (Settings at v0.537) open the same pages here
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.mathsbtn[data-ovl="gmaths"], .mathsbtn[data-ovl="gguide"], .mathsbtn[data-ovl="hornresp"], #btn-maths, #meh-btn-maths, #meh-btn-guide'); if (!b) return;
    const kind = b.id === 'btn-maths' || b.id === 'meh-btn-maths' || b.dataset.ovl === 'gmaths' ? 'maths' : b.id === 'meh-btn-guide' || b.dataset.ovl === 'gguide' ? 'guide' : 'hornresp';
    const pane = b.closest('[id^="tab-"]'), book = pane ? pane.id.slice(4) : window.appTab;
    e.preventDefault(); e.stopPropagation(); try { hmSet(false); } catch (x) {} document.body.classList.remove('side-open'); lsdDocs.open(kind, book); }, true);
}
