
/* Menus, 25 Dec 2026 (Dean): Measure on the left strip, the air path switch, Build pack as a heading in Lists. */
(function(){
  // ---- Measure: one item under Crossover that opens the three tools ----
  const r = wsRail(), xo = r.querySelector('[data-ws="xo"]');
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ws-ri'; b.id = 'ws-meas-btn'; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg><span>Measure</span>';
  xo.after(b);
  const m = document.createElement('div'); m.id = 'ws-meas'; m.className = 'hmenu'; m.setAttribute('role', 'menu'); m.hidden = true;
  const item = (k, ic, t, sm) => `<button class="hm-item" role="menuitem" type="button" data-ovl="${k}"><span class="ic">${ic}</span>${t}</button>`;
  m.innerHTML = item('sweep', '&#9678;', 'Sound sweep', 'sweep and microphone') + item('imp', '&#8486;', 'Impedance', 'driver values, parts') + item('meas', '&#8767;', 'My measurements', 'files, room check');
  document.body.appendChild(m);
  const show = on => { m.hidden = !on; b.setAttribute('aria-expanded', on ? 'true' : 'false'); if(!on) return;
    const a = b.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, w = m.offsetWidth, h = m.offsetHeight, side = document.body.classList.contains('ws-left');
    m.style.left = Math.max(6, Math.min(W - w - 6, side ? a.right + 8 : a.left + a.width/2 - w/2)) + 'px';
    m.style.top = Math.max(6, Math.min(H - h - 6, side ? a.top : a.top - h - 8)) + 'px'; };
  b.addEventListener('click', e => { e.stopPropagation(); hmSet(false); show(m.hidden); });
  document.addEventListener('click', e => { if(!m.hidden && !e.target.closest('#ws-meas-btn')) show(false); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && !m.hidden) show(false); });
  window.addEventListener('resize', () => show(false)); r.addEventListener('scroll', () => show(false), { passive: true });

  // ---- the air path: one switch beside Balloon and in Settings, Display, on the designs that draw the line ----
  const DRAWS = ['tl', 'th', 'fh'], on = t => t === 'tl' ? !!state.showFlowPath : APP.showPath !== false;
  const paint = () => { const t = window.appTab; btns.forEach(([id, x]) => { x.classList.toggle('on', on(id)); x.setAttribute('aria-pressed', on(id) ? 'true' : 'false'); });
    document.querySelectorAll('[data-pathsw]').forEach(c => { c.checked = on(c.dataset.pathsw); }); const c = $('chk-flowpath'); if(c) c.checked = on('tl'); };
  const set = v => { v = !!v; APP.showPath = v; if(state.showFlowPath !== v){ state.showFlowPath = v; try{ refresh(); }catch(e){ lsdLog('air path', e); } }
    ['th', 'fh'].forEach(id => { const g = GT[id] && GT[id].group; if(g) g.traverse(o => { if(o.userData.path) o.visible = v; }); });
    appApply(); paint(); };
  const btns = [];
  DRAWS.forEach(id => { const tab = $('tab-' + id), bar = id === 'tl' ? $('viewctl') : tab && tab.querySelector('.g-viewctl'); if(!bar) return;
    const x = document.createElement('button'); x.type = 'button'; x.className = 'iconbtn g-pathbtn'; x.textContent = 'Air path'; x.title = 'Show or hide the line the sound takes through the box';
    x.addEventListener('click', () => set(!on(id))); const ball = bar.querySelector('.g-ballbtn'); if(ball) bar.insertBefore(x, ball); else bar.appendChild(x); btns.push([id, x]); });
  const settings = () => ['th', 'fh'].forEach(id => { const sp = flowPane(id); if(!sp || sp.querySelector('[data-pathsw]')) return; const d = [...sp.querySelectorAll('section.grp')].find(q => flowTitle(q) === 'Display'); if(!d) return;
    const f = document.createElement('div'); f.className = 'field'; f.innerHTML = `<label class="checkline"><input type="checkbox" data-pathsw="${id}"> Show air path</label>`;
    f.querySelector('input').addEventListener('change', e => set(e.target.checked)); const g0 = d.querySelector('[data-app="grid"]'); if(g0) g0.closest('.field').before(f); else d.appendChild(f); });
  window.lsdAirPath = { set, on, paint };
  { const a = window.setAppTab; window.setAppTab = function(){ const o = a.apply(this, arguments); paint(); return o; }; }
  { const a = tlSyncUI; tlSyncUI = function(){ const o = a.apply(this, arguments); paint(); return o; }; }

  // ---- Build pack: the last heading in Lists, on every design that has a list ----
  const packs = [];
  function addPack(sp){
    const tab = sp.closest('.tabpane'); if(!tab || /^tab-(xo|room)$/.test(tab.id) || sp.querySelector(':scope > section[data-list="pack"]')) return;
    const cut = [...sp.querySelectorAll(':scope > section.grp')].filter(q => /^(Cut list|Parts list)$/.test(flowTitle(q))).pop(); if(!cut) return;
    const x = document.createElement('section'); x.className = 'grp collapsed'; x.dataset.list = 'pack'; if(cut.dataset.fo !== undefined) x.dataset.fo = +cut.dataset.fo + 0.1;
    x.innerHTML = '<h2><span class="dot"></span>Build pack</h2><div class="field"><div class="field-row"><label>Speakers to build</label></div><select data-bp="n" aria-label="Speakers to build"><option value="1">1</option><option value="2">2 (a pair)</option></select></div>'
      + '<span class="tip" tabindex="0" data-tip="Parts, wiring and cut list in one file">i</span><p class="pc-warn" data-bp="warn" hidden></p><div class="field"><button type="button" class="btn primary" data-bp="get" style="width:100%">Download build pack</button></div>'
      + '<div class="field"><button type="button" class="btn" data-ovl="pack" style="width:100%">Shopping list and prices</button></div>';
    const q = k => x.querySelector(`[data-bp="${k}"]`);
    q('n').addEventListener('change', e => { lsdPack.setSpeakers(e.target.value); packs.forEach(y => { y.querySelector('select').value = e.target.value; }); });
    q('get').addEventListener('click', () => { const w = q('warn'), say = t => { w.textContent = t; w.hidden = !t; };
      try{ const sys = lsdPack.openSys(); if(!sys) return say('Nothing is designed yet.'); const P = lsdPack.collect(sys, lsdPack.speakers());
        say([P.broken ? 'These settings do not make a working design, so do not build from this pack. The checks on the design\'s tab say what is wrong.' : '', P.big.length ? lsdPack.bigSay(P) : ''].filter(Boolean).join(' ')); lsdPack.save(P, q('get')); }
      catch(e){ lsdLog('build pack', e); say('This design could not be put together: ' + e.message); } });
    q('n').value = String(lsdPack.speakers()); x.querySelector('h2').addEventListener('click', () => { q('n').value = String(lsdPack.speakers()); });
    cut.after(x); packs.push(x); initCollapsibles(tab);
  }
  const all = () => { document.querySelectorAll('.sidepane').forEach(addPack); settings(); };
  // the Driver list and Crossover parts go in just before the cut list, so Build pack always stays after it
  all(); setTimeout(() => { all(); paint(); wsApply(false); }, 80);

  // ---- checks ----
  tAdd('Structure', 'menus.names', 'Menus: Drivers and Systems are two buttons with icons, Library says Library, one Assistants item, Measure is under Crossover with its three tools, and Build pack and the measuring items have left the LSD menu', () => { const bad = [], h = $('hm-menu'), L = k => h.querySelector(`[data-ovl="${k}"]`);
    if(!/^\s*Library\s*$/.test(L('library').textContent)) bad.push('Library text'); if(!L('ai') || !/Assistants/.test(L('ai').textContent)) bad.push('no Assistants'); ['settings', 'sweep', 'imp', 'meas', 'pack'].forEach(k => { if(L(k)) bad.push(k + ' still in the LSD menu'); });
    const R = [...wsRail().querySelectorAll('.ws-ri')], i = R.findIndex(x => x.id === 'ws-meas-btn'); if(i < 1 || R[i - 1].dataset.ws !== 'xo') bad.push('Measure is not under Crossover'); if(['sweep', 'imp', 'meas'].some(k => !m.querySelector(`[data-ovl="${k}"]`))) bad.push('a tool is missing');
    const d = document.createElement('div'); d.innerHTML = libSwitch(); const sw = [...d.querySelectorAll('[data-libsw]')]; if(!['drivers', 'systems'].every(k => sw.some(b => b.dataset.libsw === k)) || sw.some(b => !b.querySelector('svg'))) bad.push('no icons on Drivers / Systems');   // Duet o1: every Library item has its icon
    return res(!bad.length, bad.join('; ') || 'as asked', '#hm-menu'); });
  tAdd('Function', 'menus.path', 'Air path: the switch beside Balloon and the one in Settings hide and show the line together, on the line, the tapped horn and the folded horn only', () => { const keep = window.appTab, back = flowTestKeep(), was = APP.showPath, was2 = state.showFlowPath, bad = [];
    try{ ['th', 'fh', 'tl'].forEach(id => { flowType(id); setAppTab(id); const tab = $('tab-' + id), x = (id === 'tl' ? $('viewctl') : tab.querySelector('.g-viewctl')).querySelector('.g-pathbtn'), c = id === 'tl' ? $('chk-flowpath') : flowPane(id).querySelector('[data-pathsw]'); if(!x || !c){ bad.push(id + ': no switch'); return; }
        set(true); x.click(); if(on(id) || c.checked || x.classList.contains('on')) bad.push(id + ': the view switch did not turn it off');
        if(id !== 'tl') GT[id].group.traverse(o => { if(o.userData.path && o.visible) bad.push(id + ': the line still shows'); });
        c.checked = true; c.dispatchEvent(new Event('change')); if(!on(id) || !x.classList.contains('on')) bad.push(id + ': the Settings switch did not turn it on'); });
      if(document.querySelectorAll('.g-pathbtn').length !== 3) bad.push('the switch is on other designs'); }
    finally{ set(true); APP.showPath = was; state.showFlowPath = was2; appApply(); paint(); back(); setAppTab(keep); }
    return res(!bad.length, bad.join('; ') || 'both switches agree'); });
  tAdd('Function', 'menus.pack', 'Lists ends with a Build pack heading holding Speakers to build and Download build pack, on every design with a list', () => { const bad = [];
    packs.forEach(x => { const sp = x.parentElement, id = sp.closest('.tabpane').id; if(!x.querySelector('select') || !x.querySelector('[data-bp="get"]') || !x.querySelector('[data-ovl="pack"]')) bad.push(id + ': something is missing'); });
    if(packs.length < 8) bad.push('only on ' + packs.length + ' designs');
    return res(!bad.length, bad.join('; ') || packs.length + ' designs'); });
})();
/* Panel flex (25 Dec 2026, Dean): a still colour map on the panels of the live model. Nothing moves.
   Rectangular sealed and ported boxes are solved whole, so their colours are fixed: how loud that spot is next to the woofer.
   Every other type with flat boards is mapped board by board, where red only means "moves most", because its loudness is not trusted. */
window.lsdFlex = (() => {
  const LO = -40;   // the blue end of the scale, dB against the woofer; the red end is 0 dB, as loud as the woofer
  const level = (all, v) => all + 20 * Math.log10(Math.max(1e-4, v)), tone = db => Math.max(0, Math.min(1, (db - LO) / -LO));
  const tabOf = () => window.appTab, grp = t => t === 'tl' ? group : t === 'meh' ? mGroup : GT[t] && !GT[t].schematic ? GT[t].group : null;
  const ALL = ['tl', 'meh'].concat(Object.keys(GT).filter(id => !GT[id].schematic && id !== 'xo' && id !== 'room'));
  let dock = null, bpick = 0, card = null, stats = null, testing = false;
  const quiet = () => typeof tRunning !== 'undefined' && tRunning && !testing && !lsdWalls.testing;

  // what there is to show on this design: { whole } | { boards } | { no: why }
  function state_(id) {
    if (!ALL.includes(id)) return { no: 'Open a speaker design first.' };
    if (id === 'print') return { no: 'A printed shell is curved all over, with no flat board to solve, so there is nothing to show.' };
    if (window.appTab !== id) return { no: '' };
    const w = lsdWalls.state(); if (!w.err) return { whole: w };
    const A = lsdShake.job(); if (A.err) return { no: A.err };
    return { boards: A, R: lsdShake.store.get(A.key) };
  }
  const boardTones = (A, R) => { const f = []; R.boards.forEach((B, i) => A.list[i].kind !== 'inside' && B.modes.forEach(m => { if (m.f < 1000) f.push(m.f); })); f.sort((a, b) => a - b); return f.filter((x, i) => !i || x > f[i - 1] * 1.08).slice(0, 8); };

  const clear = g => g.children.filter(c => c.name === 'flexmap').forEach(c => { g.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); });
  const skin = () => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false });

  // ---- board by board: find each flat board of the job among the model's panels ----
  function panels(g) {
    const out = [], inv = new THREE.Matrix4(); g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
    const walk = o => { if (o.name === 'flexmap' || o.name === 'wallmap' || o.name === 'polarball' || o.userData.drvDrag || o.visible === false) return;
      if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0x9aa1ab && o.geometry.attributes.position) {
        const M = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), P = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : P.count, V = i => new THREE.Vector3().fromBufferAttribute(P, ix ? ix.getX(i) : i).applyMatrix4(M), tris = [];
        for (let i = 0; i < n; i += 3) { const a = V(i), b = V(i + 1), c = V(i + 2), x = b.clone().sub(a).cross(c.clone().sub(a)), ar = x.length() / 2; if (ar > 1e-6) tris.push({ p: [a, b, c], n: x.normalize(), a: ar }); }
        if (tris.length) out.push(tris);
      }
      o.children.forEach(walk); };
    walk(g); return out.map(frame).filter(Boolean);
  }
  // a panel's own axes: n through its thickness, u and v along its face
  function frame(tris) {
    const D = []; tris.forEach(t => { let d = D.find(q => Math.abs(q.n.dot(t.n)) > 0.999); if (!d) D.push(d = { n: t.n.clone(), a: 0 }); d.a += t.a; });
    const n = D.sort((a, b) => b.a - a.a)[0].n; if (n.x + n.y * 1.1 + n.z * 1.2 < 0) n.negate();
    const face = tris.filter(t => Math.abs(t.n.dot(n)) > 0.999);
    let u = null, best = 0; face.forEach(t => [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => { const e = t.p[j].clone().sub(t.p[i]); e.addScaledVector(n, -e.dot(n)); const l = e.length(); if (l < 1) return; e.divideScalar(l); const w = face.length < 60 ? l : 0; if (w > best) { best = w; u = e; } }));
    if (!u) u = Math.abs(n.x) < 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    u.addScaledVector(n, -u.dot(n)).normalize(); let v = n.clone().cross(u).normalize();
    const lim = a => { let lo = Infinity, hi = -Infinity; tris.forEach(t => t.p.forEach(p => { const x = p.dot(a); lo = Math.min(lo, x); hi = Math.max(hi, x); })); return [lo, hi]; };
    // the box round the face with the smallest area (a sloped or holed board's longest triangle edge need not be its side)
    let A = Infinity, U = u; face.forEach(t => [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => { const e = t.p[j].clone().sub(t.p[i]); e.addScaledVector(n, -e.dot(n)); if (e.length() < 1) return; e.normalize(); const q = n.clone().cross(e), a = lim(e), b = lim(q), area = (a[1] - a[0]) * (b[1] - b[0]); if (area < A - 1) { A = area; U = e; } }));
    u = U; v = n.clone().cross(u).normalize();
    // up is up, so a board's heights match the drawing of it
    if (Math.abs(u.y) > Math.abs(v.y)) { const t = u; u = v; v = t; } if (v.y < -1e-6 || Math.abs(v.y) <= 1e-6 && v.z > 0) v.negate(); u = v.clone().cross(n).normalize();
    const lu = lim(u), lv = lim(v), ln = lim(n);
    return { n, u, v, lu, lv, ln, face, tris, W: lu[1] - lu[0], H: lv[1] - lv[0], T: ln[1] - ln[0] };
  }
  function match(F, list) {
    let best = null; list.forEach((q, i) => { const W = q.P.W * 1000, H = q.P.H * 1000, t = q.P.t * 1000; if (F.T > t + 1.5) return;
      [[F.W, F.H, false], [F.H, F.W, true]].forEach(([a, b, sw]) => { const ea = Math.abs(a - W), eb = Math.abs(b - H); if (ea > Math.max(8, 0.06 * W) || eb > Math.max(8, 0.06 * H)) return; const e = ea / W + eb / H + (sw ? 0.001 : 0); if (!best || e < best.e) best = { i, sw, e }; }); });
    return best;
  }
  const inFace = (F, x, y) => F.face.some(t => { const q = t.p.map(p => [p.dot(F.u) - x, p.dot(F.v) - y]), s = q.map((a, i) => { const b = q[(i + 1) % 3]; return a[0] * b[1] - a[1] * b[0]; }); return s.every(v => v >= -1e-6) || s.every(v => v <= 1e-6); });
  function paintBoards(g, A, R, f) {
    const G = new THREE.Group(); G.name = 'flexmap'; const done = [], found = new Set();
    panels(g).forEach(F => { const m = (window.lsdJoints ? lsdJoints.match : match)(F, A.list); if (!m) return;   // Duet list l: a top and a bottom held differently are two boards
      const mid = F.u.clone().multiplyScalar((F.lu[0] + F.lu[1]) / 2).addScaledVector(F.v, (F.lv[0] + F.lv[1]) / 2);
      if (done.some(d => d.i === m.i && d.mid.distanceTo(mid) < 3 && Math.abs(d.n.dot(F.n)) > 0.999 && Math.abs(d.at - (F.ln[0] + F.ln[1]) / 2) < A.list[m.i].P.t * 1000)) return;
      done.push({ i: m.i, mid, n: F.n, at: (F.ln[0] + F.ln[1]) / 2 }); found.add(m.i);
      const B = R.boards[m.i], P = A.list[m.i].P; let j = -1; B.modes.forEach((q, k) => { if (Math.abs(Math.log2(q.f / f)) < 0.12 && (j < 0 || Math.abs(q.f - f) < Math.abs(B.modes[j].f - f))) j = k; });
      const nu = B.X.length, w = j < 0 ? null : B.modes[j].w; let top = 0; if (w) for (let k = 0; k < w.length; k++) top = Math.max(top, Math.abs(w[k]));
      const at = (Z, t) => { let k = 0; while (k < Z.length - 2 && Z[k + 1] < t) k++; return [k, Math.max(0, Math.min(1, (t - Z[k]) / (Z[k + 1] - Z[k])))]; };
      const val = (s, t) => { if (!w) return 0; const x = (m.sw ? t : s) * P.W, y = (m.sw ? s : t) * P.H, [k, tx] = at(B.X, x), [l, ty] = at(B.Y, y), z = (I, K) => w[I + nu * K]; return Math.abs((z(k, l) * (1 - tx) + z(k + 1, l) * tx) * (1 - ty) + (z(k, l + 1) * (1 - tx) + z(k + 1, l + 1) * tx) * ty) / (top || 1); };
      const nx = Math.max(6, Math.min(48, Math.round(F.W / 14))), ny = Math.max(6, Math.min(48, Math.round(F.H / 14))), X = i => F.lu[0] + F.W * i / nx, Y = i => F.lv[0] + F.H * i / ny;
      const keep = []; for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) if (inFace(F, X(a + 0.5), Y(b + 0.5))) keep.push([a, b]);
      [F.ln[0] - 1.2, F.ln[1] + 1.2].forEach(off => { const pos = [], col = [], idx = [];
        for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) { const p = F.u.clone().multiplyScalar(X(a)).addScaledVector(F.v, Y(b)).addScaledVector(F.n, off), c = lsdJet(Math.min(1, val(a / nx, b / ny))); pos.push(p.x, p.y, p.z); col.push(c[0] / 255, c[1] / 255, c[2] / 255); }
        keep.forEach(([a, b]) => { const k = a + (nx + 1) * b; idx.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); });
        const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); e.setIndex(idx);
        const M = new THREE.Mesh(e, skin()); M.userData.flexmap = A.list[m.i].name; M.raycast = () => {}; G.add(M); }); });
    g.add(G); return { found: found.size, of: A.list.length };
  }

  // ---- the map on the model (called after every redraw of it) ----
  function paint(id, g) {
    g = g || grp(id); if (!g) return; clear(g); g.children.filter(c => c.name === 'wallmap').forEach(c => g.remove(c)); stats = null;
    if (!APP.showFlex || window.appTab !== id || quiet()) { sync(); return; }
    const S = state_(id);
    if (S.whole) lsdWalls.paint3(g, id);
    else if (S.boards && S.R) { const T = boardTones(S.boards, S.R); if (!T.some(f => Math.abs(f - bpick) < 0.6)) bpick = T[0] || 0; if (bpick) stats = paintBoards(g, S.boards, S.R, bpick); }
    sync();
  }
  const redraw = () => { const id = tabOf(), g = grp(id); try { paint(id, g); if (GT[id] && GT[id].section) gApplySection(GT[id]); } catch (e) { lsdLog('panel flex', e); } };
  const need = S => S.whole ? !S.whole.r : S.boards ? !S.R : false;
  async function solve() { const S = state_(tabOf()); if (S.no !== undefined || !need(S)) return redraw(); const p = S.whole ? lsdWalls.solve() : lsdShake.solve(); sync(); try { await p; } finally { redraw(); } }
  const set = (on, go) => { APP.showFlex = !!on; appApply(); redraw(); if (on && go !== false && !quiet()) solve(); };

  // ---- the switches, the tone picker, the key and the line under the map ----
  const bars = [], boxes = [];
  const key = () => `<span class="fx-key"><i></i></span>`;
  function line(S) {
    if (S.whole) { const r = S.whole.r, s = lsdWalls.score(r), now = lsdWalls.pick || s.f, q = lsdWalls.at(r, now), rel = v => v < 0 ? `${Math.abs(v).toFixed(0)} dB below` : `${v.toFixed(0)} dB above`;
      return `${rel(q.all)} the woofer`; }
    const miss = stats ? stats.of - stats.found : 0;
    return miss ? `${miss} of ${stats.of} boards not shown` : '';
  }
  function sync() {
    const id = tabOf(), S = state_(id), on = !!APP.showFlex && !S.no;
    bars.forEach(([t, b]) => { if (t !== id) return; const no = state_(t).no; b.disabled = !!no; b.title = no || 'Colour the panels by how much they flex. Nothing moves'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    boxes.forEach(([t, c, why]) => { if (t !== id) return; const no = state_(t).no; c.disabled = !!no; c.checked = !!APP.showFlex && !no; why.textContent = no || ''; why.hidden = !no; });
    if (!card) return;
    const tab = $('tab-' + id), main = tab && tab.querySelector('.mainpane');
    if (dock) { dock.style.removeProperty('bottom'); dock = null; }
    if (!on || !main) { card.hidden = true; return; }
    if (card.parentElement !== main) main.appendChild(card);
    let h;
    if (need(S)) h = `<div class="fx-row"><span>${lsdWalls.busy || lsdShake.busy ? 'Solving the panels…' : 'The panels have not been solved for this design.'}</span>${lsdWalls.busy || lsdShake.busy ? '' : '<button type="button" class="btn" data-fx="go">Solve</button>'}</div>`;
    else { const whole = !!S.whole, T = whole ? lsdWalls.tones(S.whole.r) : boardTones(S.boards, S.R), now = whole ? (lsdWalls.pick || lsdWalls.score(S.whole.r).f) : bpick, top = whole ? lsdWalls.score(S.whole.r).f : 0, list = whole && !T.some(f => Math.abs(f - top) < 0.6) ? T.concat(top).sort((a, b) => a - b) : T;
      if (window.lsdFlexSlide) { card.hidden = false; lsdFlexSlide.show(card, { whole, tones: list, now, top, lo: LO, line: line(S) }); if (window.lsdFlexAt && !window.lsdTurnDrag) lsdFlexAt(); return; }   // v0.537 (Duet, list m) the slider down the left of the model
      h = `<div class="fx-row"><select data-fx="tone" aria-label="Ringing tone">${list.map(f => `<option value="${f}"${Math.abs(f - now) < 0.6 ? ' selected' : ''}>${Math.round(f)} Hz${whole && Math.abs(f - top) < 0.6 && innerWidth > 700 ? ' (loudest)' : ''}</option>`).join('')}</select><span class="fx-scale">${key()}<span class="fx-marks">${whole ? `<b>${LO} dB</b><b>${LO / 2}</b><b>0 dB</b>` : '<b>still</b><b></b><b>moves most</b>'}</span></span></div><div class="fx-line">${line(S)}</div>`; }
    card.hidden = false; if (card._h !== h) { card._h = h; card.innerHTML = h; }
    const fp = main.querySelector('#freqpanel, #meh-freqpanel, .g-fp'), mr = main.getBoundingClientRect(), seen = fp && fp.offsetParent && !(window.lsdSwap && lsdSwap.get()), r = seen ? fp.getBoundingClientRect() : null;
    if (window.lsdFlexAt) { if (!window.lsdTurnDrag) lsdFlexAt(); lsdFlexAt.soon(); }   // v0.533 a bubble on the model, clear of it where there is room; never in the graph's window
  }
  function setTone(f) { const S = state_(tabOf()); if (S.whole) lsdWalls.set('pick', f); else bpick = f; redraw(); }

  card = document.createElement('div'); card.id = 'flex-card'; card.className = 'stat'; card.hidden = true;
  card.addEventListener('change', e => { if (e.target.dataset.fx === 'tone') setTone(+e.target.value); });
  card.addEventListener('click', e => { if (e.target.closest('[data-fx="go"]')) solve(); });
  const css = document.createElement('style'); css.textContent = '#flex-card{position:absolute;left:50%;transform:translateX(-50%);z-index:6;box-sizing:border-box;width:min(430px,calc(100% - 16px));padding:7px 10px;background:var(--panel);border:1px solid var(--border);border-radius:9px;font-size:11.5px;line-height:1.35;color:var(--text);margin:0}#flex-card[hidden]{display:none}#flex-card.dock{width:100%;border-radius:0;border-width:1px 0 0}#flex-card .fx-row{display:flex;align-items:center;gap:10px;justify-content:space-between}#flex-card select{width:auto;flex:none;padding:2px 22px 2px 7px;font-size:11.5px}#flex-card .btn{width:auto;flex:none;padding:3px 12px;min-height:0}#flex-card .fx-scale{flex:1;min-width:0}#flex-card .fx-key i{display:block;height:8px;border-radius:4px;background:linear-gradient(90deg,' + [0, 0.25, 0.5, 0.75, 1].map(v => `rgb(${lsdJet(v).slice(0, 3).join(',')})`).join(',') + ')}#flex-card .fx-marks{display:flex;justify-content:space-between;gap:6px;color:var(--text-dim);font-size:10px}#flex-card .fx-marks b{font-weight:400;min-width:0;flex:none;white-space:nowrap}#flex-card .fx-marks b:last-child{text-align:right;flex:0 1 auto;white-space:normal}#flex-card select{max-width:46%}#flex-card .fx-line{margin-top:4px}'; document.head.appendChild(css);
  ALL.forEach(id => { const tab = $('tab-' + id), bar = id === 'tl' ? $('viewctl') : id === 'meh' ? $('meh-viewctl') : tab && tab.querySelector('.g-viewctl'); if (bar) { const b = document.createElement('button'); b.type = 'button'; b.className = 'iconbtn g-flexbtn'; b.textContent = 'Panel flex'; b.addEventListener('click', () => set(!APP.showFlex)); const ball = bar.querySelector('.g-ballbtn'); if (ball) bar.insertBefore(b, ball); else bar.appendChild(b); bars.push([id, b]); } });
  const settings = () => ALL.forEach(id => { const sp = flowPane(id); if (!sp || sp.querySelector('[data-flexsw]')) return; const d = [...sp.querySelectorAll('section.grp')].find(q => flowTitle(q) === 'Display'); if (!d) return;
    const f = document.createElement('div'); f.className = 'field'; f.innerHTML = `<label class="checkline"><input type="checkbox" data-flexsw="${id}"> Show panel flex</label><div class="ls-src" hidden></div>`;
    const c = f.querySelector('input'); c.addEventListener('change', () => set(c.checked)); boxes.push([id, c, f.querySelector('.ls-src')]); const g0 = d.querySelector('[data-app="grid"]'); if (g0) g0.closest('.field').before(f); else d.appendChild(f); });
  settings(); setTimeout(() => { settings(); sync(); }, 90);
  // follow every redraw of a model, and a change of tab
  Object.keys(GT).forEach(i => { const t = GT[i]; if (!t.draw || t.schematic) return; const dr = t.draw; t.draw = function (g) { const r = dr.apply(this, arguments); try { if (window.appTab === i && g === t.group && (APP.showFlex || lsdWalls.testing)) paint(i, g); } catch (e) { lsdLog('panel flex', e); } return r; }; });
  { const a = window.refresh; window.refresh = function () { const r = a.apply(this, arguments); try { if (window.appTab === 'tl') paint('tl'); } catch (e) { lsdLog('panel flex', e); } return r; }; }
  { const a = window.mehBuildModel; window.mehBuildModel = function () { const r = a.apply(this, arguments); setTimeout(() => { try { if (window.appTab === 'meh') paint('meh'); } catch (e) { lsdLog('panel flex', e); } }); return r; }; }
  { const a = window.setAppTab; window.setAppTab = function () { const o = a.apply(this, arguments); try { redraw(); } catch (e) {} return o; }; }
  window.addEventListener('resize', () => setTimeout(sync, 60));
  setTimeout(redraw, 120);

  // ---- checks ----
  tAdd('Maths', 'flex.scale', 'Panel flex: the colours are fixed to the woofer, so 10 times less flex is 20 dB lower on the scale and a braced box moves towards blue', () => { const bad = [], W = lsdWalls;
    if (tone(0) !== 1 || tone(LO) !== 0 || Math.abs(tone(-20) - 0.5) > 1e-9 || Math.abs(level(-6, 0.1) - (-26)) > 1e-9) bad.push('the scale');
    const run = o => { const J = W.job('ported', tWallS(o)).J, r = wallJob(Object.assign({}, J, { h: 0.08, fs: LSDCore.logf(60, 900, 40) })); return { r, s: W.score(r) }; }, a = run({ brace: 'none' }), b = run({ brace: 'xb' });
    const less = { shape: a.r.shape, modes: a.r.modes, rows: a.r.rows.map(q => Object.assign({}, q, { all: q.all - 20, A: q.A.map(c => [c[0] / 10, c[1] / 10]) })) }; if (Math.abs(a.s.peak - W.score(less).peak - 20) > 0.01) bad.push('10 times less flex is not 20 dB lower');
    const mean = x => x.r.rows.reduce((t, q) => t + tone(q.all), 0) / x.r.rows.length; if (!(mean(b) < mean(a) - 0.02)) bad.push(`braces do not turn it bluer (${mean(a).toFixed(2)} to ${mean(b).toFixed(2)})`);
    return res(!bad.length, bad.join('; ') || `peak ${a.s.peak.toFixed(0)} dB without braces, ${b.s.peak.toFixed(0)} dB with; mean colour ${mean(a).toFixed(2)} to ${mean(b).toFixed(2)}`); });
  tAdd('Function', 'flex.boards', 'Panel flex on a horn maps its own boards without moving the model, says that red only means moves most, and is off with a reason on a printed shell', () => { const keep = window.appTab, back = flowTestKeep(), all = tKeepAll(), was = APP.showFlex, bad = []; let det = '';
    try { testing = true; flowType('th'); setAppTab('th'); const A = lsdShake.job(); if (A.err) return res(false, A.err); if (!lsdShake.store.has(A.key)) lsdShake.store.set(A.key, panelJob(A.J, () => {})); APP.showFlex = true; gDraw(GT.th); let n = 0, m = 0; GT.th.group.traverse(o => { if (o.userData.flexmap) n++; }); if (!n) bad.push('no board is coloured'); if (!stats || stats.found < stats.of - 1) bad.push(`placed ${stats && stats.found} of ${stats && stats.of}`);
      det = stats ? `${stats.found} of ${stats.of} boards` : ''; if (!/moves most/.test(card.textContent) || /dB/.test(card.textContent)) bad.push('label: ' + card.textContent.slice(0, 80));
      const sw = $('tab-th').querySelector('.g-flexbtn'), c = flowPane('th').querySelector('[data-flexsw]'); if (!sw.classList.contains('on') || !c.checked) bad.push('the two switches differ');
      flowType('print'); setAppTab('print'); if (!$('tab-print').querySelector('.g-flexbtn').disabled || !flowPane('print').querySelector('[data-flexsw]').disabled || !card.hidden) bad.push('printed shell: the switch is not off'); }
    catch (e) { bad.push(e.message); } finally { APP.showFlex = was; appApply(); testing = false; all(); back(); setAppTab(keep); redraw(); }
    return res(!bad.length, bad.join('; ') || det); });
  return { set, solve, paint, sync, redraw, level, tone, state: state_, setTone, panels, match, inFace, grp, get stats() { return stats; }, set testing(v) { testing = v; } };   // panels, match, inFace, grp: Duet list l step 1 (joint lines)
})();
