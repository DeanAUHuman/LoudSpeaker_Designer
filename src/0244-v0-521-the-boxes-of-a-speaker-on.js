
/* v0.521 the boxes of a speaker: one, or several stacked from the floor up
// s.boxes on the settings of the box being edited ('' = one box): { at:'A', list:[{ id, type, set, link }], who:{ t:'A', m:'A', u:'A' } }.
// The box being edited keeps its settings in GT[type].s, where every slider, drawing and solver works on them. A linked box keeps none: it reads those of the box it is linked to */
window.lsdBoxes = (() => {
  const B = { TYPES: ['sealed', 'ported'], memo: new Map() }, IDS = 'ABCDEFGH', copy = o => JSON.parse(JSON.stringify(o));
  const ready = () => typeof FLOW !== 'undefined' && FLOW && FLOW.ready && !FLOW.empty && B.TYPES.includes(FLOW.spk), home = () => GT[FLOW.spk].s;
  // what is stored, checked: a damaged text counts as one box
  B.parse = (t, type) => { if (!t || typeof t !== 'string') return null; let o; try { o = JSON.parse(t); } catch (e) { return null; }
    if (!o || !Array.isArray(o.list) || o.list.length < 2 || o.list.length > IDS.length) return null; const ids = o.list.map(b => b && b.id); if (ids.some((x, i) => !IDS.includes(x) || !x || ids.indexOf(x) !== i) || !ids.includes(o.at)) return null;
    const by = id => o.list.find(b => b.id === id); for (const b of o.list) { if (b.id === o.at) { if (type && b.type !== type) return null; continue; } if (!B.TYPES.includes(b.type)) return null; if (b.link) { const to = by(b.link); if (!to || to.link && to.id !== o.at || to === b) return null; } else if (!b.set || typeof b.set !== 'object') return null; }
    const who = {}; ['t', 'm', 'u'].forEach(k => who[k] = o.who && ids.includes(o.who[k]) ? o.who[k] : ids[ids.length - 1]); return { at: o.at, list: o.list.map(b => ({ id: b.id, type: b.type, set: b.set || null, link: b.link || '' })), who }; };
  B.held = null; B.state = s => B.held && !s ? B.held.S : ready() || s ? B.parse((s || home()).boxes, s ? null : FLOW.spk) : null;
  B.cur = S => B.held ? B.held.id : (S || B.state() || { at: 'A' }).at;
  B.many = () => !!B.state();
  // every box, from the floor up: { id, type, s, d, on (being edited), link }
  const fill = (type, set) => { const T = GT[type], t = Object.assign({}, T, { s: Object.assign({}, T.defaults) }); gTake(t, set); t.s.boxes = ''; return t.s; };
  // work as if another box was the one being edited: its settings and its design take the place of those of the open one, and go back whatever happens
  const within = (S, id, type, s, d, fn) => { const T = GT[type], was = [FLOW.spk, T.s, T.d, B.held]; FLOW.spk = type; T.s = s; T.d = d; B.held = { S, id, type }; try { return fn(T); } finally { [FLOW.spk, T.s, T.d, B.held] = was; } };
  B.in = (id, fn) => { const S = B.state(), b = B.all().find(q => q.id === id); return b ? within(S, id, b.type, b.s, b.d, T => fn(T, b)) : undefined; };
  const crew = (S, id) => ['t', 'm', 'u'].filter(r => S.who[r] === id).join('');
  const design = (S, id, type, s) => { const c = crew(S, id), top = id === S.list[S.list.length - 1].id, k = type + JSON.stringify(s) + C_SOUND + c + top + FLOW.ways + (c || top ? JSON.stringify([GT.xo.s, FLOW.order]) : ''); let d = B.memo.get(k); if (!d) { d = within(S, id, type, s, null, T => T.compute(s)); if (B.memo.size > 40) B.memo.delete(B.memo.keys().next().value); B.memo.set(k, d); } return d; };
  B.all = () => { if (B.held) return B.held.L || []; if (!ready()) return []; const S = B.state(), s = home(); if (!S) return [{ id: 'A', type: FLOW.spk, s, d: GT[FLOW.spk].d, on: true, link: '' }];
    const own = b => b.id === S.at ? { type: FLOW.spk, s } : { type: b.type, s: fill(b.type, b.set) }, by = id => S.list.find(b => b.id === id);
    return S.list.map(b => { const o = own(b.link ? by(b.link) : b), on = b.id === S.at; return { id: b.id, type: o.type, s: o.s, d: on && !B.held ? GT[FLOW.spk].d || GT[FLOW.spk].compute(s) : design(S, b.id, o.type, o.type === FLOW.spk && o.s === s ? Object.assign({}, s, { boxes: '' }) : o.s), on, link: b.link }; }); };
  B.all1 = () => B.many() && !B.held ? B.woofers() : bandN('w');
  B.woofers = () => B.all().reduce((n, b) => n + drvN(b.s), 0);
  // ---- a box reshaped in 2D edit keeps its drawing under its own name; linked boxes share one ----
  B.away = () => !!B.held && B.held.id !== B.held.S.at;
  const root = (S, id) => { const b = S.list.find(q => q.id === id), r = b && (b.link || b.id); return S.list.filter(q => (q.link || q.id) === r).map(q => q.id).sort()[0]; }, dk = (S, id) => S ? '-' + root(S, id) : '';
  B.dkey = t => { if (B.held) return B.held.type === t ? dk(B.held.S, B.held.id) : ''; const S = t === FLOW.spk && B.state(); return S ? dk(S, S.at) : ''; };
  const DR = 'lsd-gt-dr2d', carry = (old, S) => { try { if (typeof tRunning !== 'undefined' && tRunning && !B.inTest) return; const read = (Q, id, ty) => lsdLS.getItem(DR + ty + dk(Q, id)), was = new Map(), T = FLOW.spk, one = old || { at: 'A', list: [{ id: 'A', type: T }] }; one.list.forEach(b => was.set(b.id, read(old, b.id, b.type))); const list = S ? S.list : [{ id: one.at, type: T }], done = new Set(); list.filter(b => !b.link).forEach(b => { const k = DR + b.type + dk(S, b.id), v = was.get(b.id); if (done.has(k) || v === undefined) return; done.add(k); if (lsdLS.getItem(k) === v) return; if (v) lsdLS.setItem(k, v); else lsdLS.removeItem(k); }); } catch (e) { lsdLog('box drawings', e); } };
  const regroup = fn => (...a) => { const T = FLOW.spk, old = B.state(), r = fn(...a); if (r && FLOW.spk === T) carry(old, B.state()); return r; };
  const put = S => { home().boxes = S && S.list.length > 1 ? JSON.stringify(S) : ''; };
  // the same air for each woofer, and the same port area for each: the box and its port by the number of woofers
  B.scaled = (type, s, n) => { const o = Object.assign({}, s, { Nd: n }), k = n / drvN(s); if (k === 1) return o; if (type === 'sealed' ? s.vbMode !== 'qtc' : true) o.Vb = +(s.Vb * k).toFixed(2);
    if (type === 'ported') { if (s.pType === 'slot') { const b0 = GT.ported.compute(s), b1 = GT.ported.compute(o); o.sH = Math.max(10, Math.round(s.sH * k * (b0.slotW || 1) / (b1.slotW || 1))); if (s.sW > 0) o.sW = s.sW; } else if (s.Np > 1 && Number.isInteger(s.Np * k)) o.Np = s.Np * k; else o.Dp = +(s.Dp * Math.sqrt(k)).toFixed(1); } return o; };
  B.why = kind => { if (!ready()) return 'Separate boxes work on the Sealed and Ported designs so far.'; const n = B.woofers(); if (kind === 'each' && n < 2) return 'There is one woofer: press Duplicate first, then each can have its own box.'; if (typeof mntWays === 'function' && (mntWays(FLOW.spk) || {}).half) return 'A baffle-step (.5) pair still shares one box.'; return ''; };
  // a box for each woofer, all linked to the lowest; the tweeter and midrange stay in the top one
  B.each = () => { if (B.why('each')) return false; const n = B.woofers(); B.one(); const T = GT[FLOW.spk], s = T.s; Object.assign(s, B.scaled(FLOW.spk, s, 1)); const list = []; for (let i = 0; i < n; i++) list.push({ id: IDS[i], type: FLOW.spk, link: i ? 'A' : '' }); put({ at: 'A', list, who: { t: IDS[n - 1], m: IDS[n - 1], u: IDS[n - 1] } }); return true; };
  // all in one box again: the box being edited grows to hold them
  B.one = () => { const S = B.state(); if (!S) return false; const n = B.woofers(), s = home(), k = n; s.boxes = ''; Object.assign(s, B.scaled(FLOW.spk, s, k)); return true; };
  // edit another box: the settings change places. A box linked to the one being edited has the same ones, so only the mark moves
  B.edit = id => { const S = B.state(); if (!S || S.at === id) return false; const from = S.list.find(b => b.id === S.at), to = S.list.find(b => b.id === id); if (!to) return false; const spk = FLOW.spk, cur = copy(home()); delete cur.boxes; const top = b => b.link || b.id;
    if (top(from) === top(to)) { S.list.forEach(b => { if (b.link || b.id === from.id || b.id === to.id) { if (top(b) === top(to) || b === from) b._g = 1; } }); S.list.forEach(b => { if (b._g) { b.link = b === to ? '' : to.id; b.set = null; delete b._g; } }); S.at = id; put(S); return true; }
    const head = to.link ? S.list.find(b => b.id === to.link) : to, set = head.set, type = head.type; if (from.link) { const h = S.list.find(b => b.id === from.link); h.set = cur; h.type = spk; } else { from.set = cur; from.type = spk; }
    S.list.forEach(b => { if (b !== to && (b === head || b.link === head.id)) { b.link = id; b.set = null; b.type = type; } }); to.link = ''; to.set = null; to.type = type; S.at = id;
    B.swap(spk, type, () => { GT[type].s = fill(type, set); put(S); }); return true; };
  // the settings of another box come in. With another type its history goes on where this one stopped, so Undo steps back through both
  B.swap = (spk, type, fn) => { const A = GT[spk], T = GT[type], last = A.last; if (type !== spk) { clearTimeout(A.timer); A.timer = null; const h = A.hist, o = JSON.parse(last); o.__bx = spk; A.s.boxes = ''; A.last = gSnap(A); try { lsdLS.setItem('lsd-gt-' + spk, A.last); } catch (e) {} B.busy = true; try { flowType(type); } finally { B.busy = false; } fn(); clearTimeout(T.timer); T.timer = null; T.hist = h.concat([JSON.stringify(o)]).slice(-100); T.fut = []; T.last = gSnap(T); try { lsdLS.setItem('lsd-gt-' + type, T.last); } catch (e) {} gHistUI(A); gHistUI(T); } else fn(); };
  // Undo or Redo reached the moment the other box was opened
  B.jump = (t, a) => { const o = JSON.parse((a === 'undo' ? t.hist : t.fut).pop()), T = GT[o.__bx], c = JSON.parse(t.last), h = t.hist, f = t.fut; delete o.__bx; c.__bx = t.id; (a === 'undo' ? f : h).push(JSON.stringify(c)); t.s.boxes = ''; t.last = gSnap(t); try { lsdLS.setItem('lsd-gt-' + t.id, t.last); } catch (e) {} B.busy = true; try { flowType(T.id); } finally { B.busy = false; } clearTimeout(T.timer); T.timer = null; t.hist = []; t.fut = []; T.hist = h; T.fut = f; gApply(T, o); gHistUI(t); };
  // the link switch: boxes with the same woofers
  const woof = s => [s.drvName, s.Fs, s.Qts, s.Sd, s.Vas, drvN(s)].join('|');
  B.mates = id => { const L = B.all(), b = L.find(x => x.id === id); return b ? L.filter(x => x !== b && woof(x.s) === woof(b.s)) : []; };
  B.optNote = () => { const L = B.many() ? B.all() : [], a = L.find(b => b.on), g = b => b.link || b.id, o = a ? L.filter(b => g(b) !== g(a)).map(b => b.id) : []; return o.length ? `Optimise worked on box ${L.filter(b => g(b) === g(a)).map(b => b.id).join(' and ')}. ${o.length > 1 ? 'Boxes ' + o.join(', ') + ' stay as they were: open each one' : 'Box ' + o[0] + ' stays as it was: open it'} and press Optimise for that one too.` : ''; };
  B.same = (a, b) => a.type === b.type && JSON.stringify(Object.assign({}, a.s, { boxes: '' })) === JSON.stringify(Object.assign({}, b.s, { boxes: '' }));
  B.unlink = id => { const S = B.state(), b = S && S.list.find(x => x.id === id); if (!b) return false; const L = B.all(), mine = L.find(x => x.id === id), cur = o => { const c = copy(o.s); delete c.boxes; return c; };
    if (b.link) { b.type = mine.type; b.link = ''; b.set = id === S.at ? null : cur(mine); } else { const kids = S.list.filter(x => x.link === id); if (!kids.length) return false; const h = kids[0], o = L.find(x => x.id === h.id); h.link = ''; h.type = o.type; h.set = cur(o); kids.slice(1).forEach(x => x.link = h.id); } put(S); return true; };
  // link id to the box to: id takes over the settings of to
  B.link = (id, to) => { const S = B.state(); if (!S || id === to || !B.mates(id).some(x => x.id === to)) return false; if (S.at === id) B.edit(to); const Q = B.state(), b = Q.list.find(x => x.id === id), t = Q.list.find(x => x.id === to), head = t.link || t.id; if (b.link === head || head === id) return false;
    const kids = Q.list.filter(x => x.link === id); if (kids.length) { const o = B.all().find(x => x.id === id), c = copy(o.s); delete c.boxes; kids[0].link = ''; kids[0].type = o.type; kids[0].set = c; kids.slice(1).forEach(x => x.link = kids[0].id); } b.link = head; b.set = null; put(Q); return true; };
  B.group = id => { const S = B.state(); if (!S) return [id]; const b = S.list.find(x => x.id === id), r = b.link || b.id; return S.list.filter(x => (x.link || x.id) === r).map(x => x.id); };
  // the tweeter, midrange or upper midrange to another box
  B.move = (r, id) => { const S = B.state(); if (!S || S.who[r] === id || !S.list.some(b => b.id === id)) return false; S.who[r] = id; put(S); return true; };
  // another type for the box being edited; the boxes linked to it go along
  B.retype = (type, go) => { const S = B.state(), spk = FLOW.spk; if (!S || type === spk || !B.TYPES.includes(type)) return false; const g = B.group(S.at), n = drvN(home()), wire = home().wire; B.swap(spk, type, () => { S.list.forEach(b => { if (g.includes(b.id)) b.type = type; }); if (go) go(); const T = GT[type]; Object.assign(T.s, B.scaled(type, T.s, n)); if (wire) T.s.wire = wire; T.s.boxes = JSON.stringify(S); }); B.offer = null; return true; };
  // what a solved result belongs to: this box alone, with the drivers in it, not the ones beside it
  B.solveSet = t => { const s = GT[t] && GT[t].s; if (!s || !s.boxes) return s; const S = t === FLOW.spk && B.state(); return Object.assign({}, s, { boxes: S ? crew(S, B.cur(S)) : '' }); };
  const KEEP = []; B.keep = (t, q) => { if (!KEEP.some(o => o.q === q)) KEEP.push({ t, q }); if (KEEP.length > 8) KEEP.shift(); };
  B.kept = (t, key) => { const o = KEEP.find(o => o.t === t && o.q.snap === key); return o ? o.q : null; };
  // one woofer from the box being edited to another one, or to a new box under it. A size that was set stays; B.offer holds the size with the air each woofer had, for a button. A new box starts with that air
  const alone = id => { if (B.group(id).length > 1) B.unlink(id); }, name = s => [s.drvName, s.Fs, s.Qts, s.Sd, s.Vas].join('|');
  B.whyMove = id => { if (!ready()) return B.why('each'); if (typeof mntWays === 'function' && (mntWays(FLOW.spk) || {}).half) return B.why('each'); const s = home(), S = B.state(); if (id === 'new') { if (drvN(s) < 2) return 'This box has one woofer: it already has a box of its own.'; return S && S.list.length >= IDS.length ? 'Eight boxes is the most.' : ''; }
    const o = B.all().find(b => b.id === id); return !o || o.on ? 'It is in this box.' : name(o.s) !== name(s) ? 'Only the same woofers can share a box, and box ' + id + ' has another model.' : drvN(o.s) >= BAND_MAX ? 'Box ' + id + ' is full.' : ''; };
  B.moveW = id => { if (B.whyMove(id)) return false; let S = B.state(); if (S) { alone(S.at); if (id !== 'new') alone(id); S = B.state(); } const T = GT[FLOW.spk], s = T.s, n = drvN(s), at = S ? S.at : 'A', less = () => { const w = B.scaled(FLOW.spk, copy(s), n - 1); offer.push({ id: at, set: pick(w) }); s.Nd = n - 1; }, offer = [], pick = o => { const q = {}; ['Vb', 'Dp', 'Np', 'sH'].forEach(k => { if (k in o) q[k] = o[k]; }); return q; }, end = id => { const L = B.state() ? offer : offer.filter(o => o.id === id).map(o => ({ id: 'A', set: o.set })); B.offer = L.filter(o => { const b = B.all().find(q => q.id === o.id); return b && Object.keys(o.set).some(k => b.s[k] !== o.set[k]); }); return id; };
    if (id === 'new') { const one = B.scaled(FLOW.spk, copy(s), 1); delete one.boxes; if (!S) S = { at, list: [{ id: at, type: FLOW.spk }], who: { t: at, m: at, u: at } }; const nu = IDS.split('').find(q => !S.list.some(b => b.id === q)); S.list.splice(S.list.findIndex(b => b.id === at), 0, { id: nu, type: FLOW.spk, set: one, link: '' }); less(); put(S); return end(nu); }
    const to = S.list.find(b => b.id === id), old = fill(to.type, to.set), big = B.scaled(to.type, old, drvN(old) + 1); offer.push({ id, set: pick(big) }); const nw = copy(old); delete nw.boxes; nw.Nd = drvN(old) + 1; to.set = nw; if (n > 1) { less(); put(S); return end(id); }
    put(S); B.edit(id); S = B.state(); S.list = S.list.filter(b => b.id !== at); ['t', 'm', 'u'].forEach(r => { if (S.who[r] === at) S.who[r] = id; }); put(S); return end(id); };
  // the sizes on offer
  B.resize = () => { const L = B.offer || []; if (!L.length) return false; const S = B.state(); L.forEach(o => { const own = (t, q) => Object.keys(o.set).forEach(k => { if (k in GT[t].defaults) q[k] = o.set[k]; }); if (!S || o.id === S.at) own(FLOW.spk, home()); else { const b = S.list.find(q => q.id === o.id); if (b && b.set) own(b.type, b.set); } }); if (S) put(S); B.offer = null; return true; };
  ['each', 'one', 'link', 'unlink', 'moveW'].forEach(k => { const f = B[k]; B[k] = (...a) => { if (B.deep) return f(...a); B.deep = true; try { return regroup(f)(...a); } finally { B.deep = false; } }; });
  // one place up in the stack
  B.up = id => { const S = B.state(), i = S ? S.list.findIndex(b => b.id === id) : -1; if (i < 0 || i === S.list.length - 1) return false; [S.list[i], S.list[i + 1]] = [S.list[i + 1], S.list[i]]; put(S); return true; };
  return B;
})();

