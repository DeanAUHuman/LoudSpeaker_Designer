
/* v0.406: Solve and Optimise live in the top bar (a slim second row on phones). The bar mirrors and presses the pane's own controls. */
(function () {
  const B = document.body, hdr = document.querySelector('header'), right = hdr && hdr.querySelector('.hright'); if (!right) return;
  const bar = document.createElement('div'); bar.id = 'run-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Solve and optimise');
  bar.innerHTML = '<div class="rb-solve"><i class="rb-fill" aria-hidden="true"></i><div class="rb-dim">' + ['1D', '2D', '3D'].map(d => `<button type="button" data-v="${d}">${d}</button>`).join('') + '</div><button type="button" class="rb-go"></button><label class="rb-auto" title="Auto-solve: solve again after every change"><input type="checkbox" aria-label="Auto-solve"></label><button type="button" class="rb-x" title="Stop solving" aria-label="Stop solving" hidden>×</button></div><div class="rb-why" role="alert" hidden></div><div class="rb-optw"><button type="button" class="rb-opt">Optimise</button><label class="rb-auto rb-oauto" title="Auto-optimise: run Optimise again after every change"><input type="checkbox" aria-label="Auto-optimise"></label></div>';
  hdr.insertBefore(bar, right); B.classList.add('run-top');
  const q = s => bar.querySelector(s), optw = q('.rb-optw'), solve = q('.rb-solve'), go = q('.rb-go'), auto = q('.rb-auto input'), opt = q('.rb-opt'), dims = [...bar.querySelectorAll('.rb-dim button')];
  const src = () => { const pane = document.getElementById('tab-' + window.appTab), box = document.getElementById('p2d-box');
    return { opt: pane && pane.querySelector('.sidepane .optbtn'), box: pane && box && pane.contains(box) ? box : null }; };
  const put = (el, k, v) => { if (el[k] !== v) el[k] = v; };
  let xoBusy = 0; const state = v => { if (solve.dataset.st !== v) solve.dataset.st = v; };
  // v0.531 the Room has its own 1D and 3D: they are of the room, not of the speaker
  const onRoom = () => window.appTab === 'room' && !!window.lsdRoom && !!GT.room.d, running = () => onRoom() ? lsdRoom.now : window.lsdSolving, lastEnd = () => onRoom() ? lsdRoom.ended : window.lsdSolveLast && !tRunning ? lsdSolveLast() : window.lsdSolveEnd;
  let sync = function () {
    const s = src(), rm = onRoom(); const xo = window.appTab==='xo' && window.xoSolve && GT.xo.d; if (solve.classList.contains('room') !== rm) solve.classList.toggle('room', rm); put(opt, 'hidden', !s.opt); put(optw, 'hidden', !s.opt); put(solve, 'hidden', !s.box && !xo && !rm);
    if (s.opt) { put(opt, 'textContent', window.appTab === 'meh' && !document.getElementById('meh-busy').hidden ? 'Optimising…' : s.opt.textContent); put(opt, 'title', s.opt.title); put(opt, 'disabled', s.opt.disabled);
      const c = 'rb-opt ' + [...s.opt.classList].filter(n => n !== 'optbtn').join(' '); put(opt, 'className', c.trim()); optw.classList.toggle('done', opt.classList.contains('done')); }
    const run = running(), say = run ? run.pct > 0 ? `${run.stage || 'Solving'} ${Math.round(run.pct)}%` : (run.stage || 'Solving') + '…' : '';   // v0.517 the button is the progress bar: what is being solved, and how far it is
    if (rm) { const R = GT.room, d3 = R.s.solver === '3D', done = !d3 || !!R.d.P3; put(go, 'textContent', run ? say : done ? 'Solved ✓' : 'Solve'); put(go, 'title', run ? run.title : done ? '' : 'Solve the bass in the room in 3D'); put(go, 'disabled', false); state(done ? 'done' : 'due');
      dims.forEach(b => { const v = b.dataset.v, on = v === (d3 ? '3D' : '1D'); put(b.style, 'display', v === '2D' ? 'none' : ''); b.classList.toggle('active', on); if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', on); put(b, 'disabled', false); put(b, 'title', v === '1D' ? 'The room as a plain rectangle' : 'The real room shape, up to about 220 Hz'); }); }
    else if (xo) { const X = GT.xo, can = xoTS(X.s), nd = run ? '' : lsdSolve.need(), due = run || nd ? '' : lsdBoxDue(), fr = !run && !nd && !due && lsdFront.note(), busy = !!run || Date.now() < xoBusy, done = !busy && !nd && !fr && !due && (!can || window.xoSolved()); put(go, 'textContent', run ? say : busy ? 'Solving…' : nd ? 'Solve ' + nd : due ? 'Solve box' : fr ? 'Solve front' : done ? 'Solved ✓' : 'Solve'); put(go, 'title', run ? run.title || '' : nd ? `What is open needs ${nd}. Press to go to ${nd} and solve.` : due || (fr ? fr[1] : '')); put(go, 'disabled', !can && !due && !nd); state(done ? 'done' : 'due');
      put(auto, 'checked', !!X.s.auto); put(auto, 'disabled', !can); dims.forEach(b => { const on = b.dataset.v === lsdSolve.mode, r = document.querySelector(`#p2d-dim [data-v="${b.dataset.v}"]`); b.classList.toggle('active', on); if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', on); put(b, 'disabled', !lsdSolve.can && b.dataset.v !== '1D'); put(b, 'title', r ? r.title : ''); put(b.style, 'display', ''); }); }   // v0.530 the same 1D, 2D or 3D as the speaker behind it
    else if (s.box) {
      const rg = s.box.querySelector('#p2d-go'), ra = s.box.querySelector('#p2d-auto');
      if (rg) { put(go, 'textContent', run ? say : rg.textContent); put(go, 'disabled', rg.disabled); state(/^Can/.test(rg.textContent) ? 'bad' : rg.classList.contains('solved') ? 'done' : 'due'); }
      if (ra) { put(auto, 'checked', ra.checked); put(auto, 'disabled', ra.disabled); }
      dims.forEach(b => { put(b.style, 'display', ''); const r = s.box.querySelector(`#p2d-dim [data-v="${b.dataset.v}"]`); if (!r) return; const on = r.classList.contains('active'); b.classList.toggle('active', on); if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', on); put(b, 'disabled', r.disabled); put(b, 'title', r.title); });
    }
  };
  const paintRun = () => { const run = running(), end = run ? null : lastEnd(), f = bar.querySelector('.rb-fill'), x = bar.querySelector('.rb-x'), why = bar.querySelector('.rb-why'), lab = bar.querySelector('.rb-solve .rb-auto'), st = !!end && end.how === 'stopped', bad = !!end && end.how === 'failed'; const cls = (n, on) => { if (solve.classList.contains(n) !== on) solve.classList.toggle(n, on); }; cls('run', !!run); cls('stopped', st); cls('failed', bad);
    put(f.style, 'width', (run ? Math.max(0, Math.min(100, Math.round(run.pct || 0))) : st ? Math.max(6, end.pct) : bad ? 100 : 0) + '%'); put(x, 'hidden', !run); put(lab, 'hidden', !!run || onRoom()); if (run) { put(go, 'title', run.title || ''); put(go, 'disabled', false); state('run'); }
    if (end) { put(go, 'textContent', st ? 'Stopped' + (end.pct ? ` ${end.pct}%` : '') : 'Not solved'); put(go, 'title', st ? 'Stopped. Press to solve again.' : end.msg + ' Press to solve again.'); state('run'); }
    put(why, 'hidden', !bad || end.seen); if (bad) put(why, 'textContent', end.msg); };
  bar.querySelector('.rb-x').addEventListener('click', e => { e.stopPropagation(); stopNow(); sync(); }); bar.querySelector('.rb-why').addEventListener('click', () => { const e = lastEnd(); if (e) e.seen = true; sync(); });
  const roomOn = () => window.appTab === 'room' && !!window.lsdRoom, stopNow = () => { if (roomOn() && lsdRoom.busy && !(window.lsdOpt2 && lsdOpt2.busy)) return lsdRoom.stop(); if (window.lsdSolveStop) lsdSolveStop(); };
  const press = sel => { const s = src(); const r = s.box && s.box.querySelector(sel); if (r) r.click(); sync(); };
  dims.forEach(b => b.addEventListener('click', () => { if (onRoom()) { const R = GT.room; if (R.s.solver !== b.dataset.v) { if (lsdRoom.busy) stopNow(); lsdRoom.ended = null; R.s.solver = b.dataset.v; gChanged(R); } return sync(); } if (window.appTab === 'xo') { lsdSolverTest.setDim(b.dataset.v); return sync(); } press(`#p2d-dim [data-v="${b.dataset.v}"]`); }));
  go.addEventListener('click', () => { if (onRoom()) { if (!lsdRoom.busy && GT.room.s.solver === '3D' && !GT.room.d.P3) lsdRoom.solve(GT.room.s); return sync(); } if (window.appTab==='xo') { if (window.lsdSolving) return; if (lsdSolve.need() || lsdBoxDue()) { lsdSolve.press(); return sync(); } if (lsdFront.note()) { lsdFront.go(); return sync(); } xoBusy = Date.now() + 450; sync(); setTimeout(() => { window.xoSolve(); sync(); }, 40); return; } press('#p2d-go'); });
  auto.addEventListener('change', () => { if (window.appTab==='xo') { GT.xo.s.auto = auto.checked; gChanged(GT.xo); if (auto.checked) window.xoSolve(); return sync(); } press('#p2d-auto'); });
  opt.addEventListener('click', () => { const s = src(); if (s.opt) s.opt.click(); sync(); });
  const sync0 = sync; sync = () => { sync0(); paintRun(); }; setInterval(() => sync(), 150); sync();
  window.lsdRun = { sync: () => sync(), bar, stop: stopNow };
  if (typeof GT !== 'undefined') ['sealed', 'ported', 'ob', 'print', 'xo'].forEach(id => { if (GT[id] && typeof GT[id].guide === 'string') GT[id].guide += '<h3>Solve and Optimise</h3><p>Both buttons sit in the top bar (on an upright phone, in a row just under it), so they are there on every step. Solve carries the 1D / 2D / 3D choice and the Auto switch. The arrow at the left end of Optimise opens what it changed, with Undo, and what is still to look at, with the fix buttons. A dot on the arrow means a check needs a look.</p><h3>Model stays clear of the graph</h3><p>When you change the graph\'s size, the model is re-centred and scaled into the space the graph does not cover.</p>'; });
  tAdd('Visual', 'v406.run', 'Solve and Optimise are in the top bar, follow the pane and press its controls', () => {
    const keep = window.appTab, bad = [];
    try { window.setAppTab('sealed'); sync(); const s = src(); if (!s.opt) return res(false, 'no Optimise in the pane');
      if (!opt.offsetHeight || opt.getBoundingClientRect().bottom > hdr.getBoundingClientRect().bottom + 1) bad.push('Optimise is not in the top bar'); if (s.opt.offsetHeight) bad.push('old Optimise still shows');
      if (s.box) { if (!solve.offsetHeight) bad.push('Solve is not showing'); const ra = s.box.querySelector('#p2d-auto'), was = ra.checked; auto.click(); if (ra.checked === was) bad.push('Auto does not reach the solver'); auto.click(); if (ra.checked !== was) bad.push('Auto does not switch back');
        if (go.textContent !== s.box.querySelector('#p2d-go').textContent) bad.push('Solve text differs'); }
      if (bar.getBoundingClientRect().right > right.getBoundingClientRect().left + 1 && right.offsetTop === bar.offsetTop) bad.push('bar runs into the header buttons'); }
    finally { window.setAppTab(keep); sync(); }
    return res(!bad.length, bad.join(', ') || 'in the top bar and working'); }, '#run-bar');
})();
