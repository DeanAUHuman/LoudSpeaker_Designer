
/* v0.394 (beta): 2D / 3D field solvers (FEM inside, BEM outside) for the Transmission Line tab. */
(function () {
  const tab = document.getElementById('tab-tl'); if (!tab) return;
  const sec = document.createElement('section'); sec.className = 'grp'; sec.id = 'p2d';
  sec.innerHTML = `<h2 data-key="2D solver"><span class="dot"></span>2D solver (beta)</h2>
  <span class="tip" tabindex="0" data-tip="2D: one slice. 3D: the whole width">i</span>
  <div class="lf-row p2d-set"><label class="rv-f">Cell size<select id="p2d-h"><option value="20">Draft 20 mm</option><option value="10" selected>Normal 10 mm</option><option value="6">Fine 6 mm</option></select></label>
  <label class="rv-f">Extra lining resistance Pa·s/m²<input id="p2d-r" type="number" min="0" max="5000" step="50" value="0"></label></div>
  <div class="lf-row" style="flex-wrap:wrap"><button class="btn primary" id="p2d-run" style="display:none">Solve</button><button class="btn" id="p2d-stop" disabled>Cancel</button><button class="btn" id="p2d-frd" disabled>Save FRD</button><button class="btn" id="p2d-zma" disabled>Save ZMA</button></div>
  <details class="ls-src"><summary>How it works</summary><b>Inside</b>: the folded air on a fine grid, with every divider and the front channel in its place; each cell has the density and stiffness of the fibre at that point of the line. <b>3D</b> adds the waves across the width, up to the sixth. <b>Outside</b>: boundary elements on the real cabinet, with the cones on the front and the mouth on its own panel. Inside, driver and outside push on each other both ways. Le is ignored, the panels are rigid, and a lean is not modelled.</details>
  <p class="ls-src" id="p2d-warn" style="color:#e8a23a"></p>
  <p class="ls-src" id="p2d-msg" aria-live="polite">Not solved yet.</p>
  <svg id="p2d-svg" viewBox="0 0 320 180" style="width:100%;display:none"></svg>
  <p class="ls-src" id="p2d-leg"></p>
  <div id="p2d-map" style="display:none"><label class="rv-f">Field at <b id="p2d-fv"></b><input id="p2d-f" type="range" min="0" value="8" style="width:100%"></label>
  <svg id="p2d-polar" viewBox="0 0 180 180" style="width:100%;max-width:260px;display:block;margin:auto"></svg><p class="ls-src" id="p2d-pt"></p>
  <img id="p2d-cv" alt="Pressure field inside the box" style="width:100%;width:100%;max-height:420px;object-fit:contain;image-rendering:pixelated"><span class="tip" tabindex="0" data-tip="Side view, front on the left">i</span></div>`;
  (document.getElementById('sec-cutlist')?.parentElement || tab).appendChild(sec);
  { const st = document.createElement('section'); st.className = 'grp'; st.id = 'p2d-setsec'; st.innerHTML = '<h2 data-key="Solver"><span class="dot"></span>Solver</h2><span class="tip" tabindex="0" data-tip="Smaller cells: finer, slower">i</span>'; st.appendChild(sec.querySelector('.p2d-set'));   // v0.446 in the Settings step
    const pn = document.getElementById('sidebar'), dp = pn && [...pn.querySelectorAll(':scope > section.grp')].find(x => typeof flowTitle === 'function' && flowTitle(x) === 'Display'); if (dp) dp.after(st); else sec.after(st); }
  if (typeof initCollapsibles === "function") initCollapsibles(document);
  const q = id => document.getElementById('p2d-' + id);

  // ---- v0.394: solver box under Optimise, curve switches on every graph, one woofer everywhere ----
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(lsdLS.getItem(k)); lsdLS.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const start = v => ({ view: '1D', dim: v === '3D' ? '3D' : '2D' });   // v0.528 the app always opens in 1D
  let { view, dim } = start(store('lsd-solver')), auto = store('lsd-autosolve2') !== false;
  let worker = null, result = null, running = null, failed = '', lastKey = '', since = 0;
  const R = {}; // last result for each design tab
  const curTab = () => window.appTab;
  const vw = () => view;
  const XS = window.lsdXS, isX = t => !!XS && XS.can(t); let xfail = '';
  const solvable = (t = curTab()) => isX(t) || t === 'tl' || (t === 'ob' && GT.ob.d && GT.ob.d.ok && !GT.ob.d.mouth) || (t === 'esl' && !!GT.esl.d) || (t === 'planar' && !!GT.planar.d && GT.planar.s.back === 'open');
  // v0.530 settings that only change how something is shown or bolted on: a solved result stays good through them
  const IDLE = ['view', 'obView', 'bcd', 'nH', 'hD', 'chk', 'odEst', 'szNew', 'tolBand', 'prBcd', 'prNH', 'prHD', 'explode', 'split', 'hBcd', 'hHD'], IDLE_TL = ['panelOpacity', 'showLabels', 'showInternals', 'showShell', 'showGrid', 'showFlowPath', 'sectionView', 'showStuffing', 'showVol', 'mntBcd', 'mntNH', 'mntHD', 'mntChk', 'mntODest'];
  const lean = (o, L) => { if (!o) return o; const r = Object.assign({}, o); L.forEach(k => delete r[k]); return r; };
  // v0.530 the box as it is made: a midrange or tweeter set on the crossover can change it, and no setting of the box itself says so
  const spots = (t, d) => { try { const L = mntBoxLayout(t, d, GT[t].s); return L.all.concat(L.back || []).concat(L.front).filter(o => !o.tw && (o.kind !== 'drv' || /woofer/i.test(o.who))).map(o => [o.kind, o.face, o.x, o.y, o.od]); } catch (e) { return 0; } };   // where the woofers and ports sit
  const made = t => { const d = GT[t] && GT[t].d; if (!d) return 0; const r = v => typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(r) : v && typeof v === 'object' ? Object.keys(v).sort().map(k => [k, r(v[k])]) : v; return t === 'ob' ? r([d.H, d.O, d.De, d.xC, d.ys, d.N]) : t === 'sealed' || t === 'ported' ? r([d.box, d.VbE, d.N, spots(t, d)]) : 0; };
  const key = (t = curTab()) => JSON.stringify([t, t === 'tl' ? lean(state, IDLE_TL) : t === 'meh' && XS ? XS.mehKey() : lean(window.lsdBoxes ? lsdBoxes.solveSet(t) : GT[t] && GT[t].s, IDLE), made(t), q('h').value, q('r').value, vw(t), GC, RHO, window.lsdD2 && lsdD2.shapeKey ? lsdD2.shapeKey(t) : ''].concat(t === FLOW.spk && lsdMouth.woofer() ? [lsdMouth.woofer().sig] : []).concat(window.lsdAmp && lsdAmp.Rg() > 0 ? [lsdAmp.Rg()] : []));
  // v0.530 solve once, use everywhere: the last results are kept, so going to 1D and back, to the other solver and back, or an Undo needs no new solve. pick: the one that belongs to the design as it is now, else the last one of this solver, which then shows as out of date
  const KEPT = []; const keepR = (t, q) => { KEPT.unshift({ t, q }); if (KEPT.length > 8) KEPT.pop(); return q; };
  const pick = t => { if (view === '1D' || !KEPT.length || (typeof tRunning !== 'undefined' && tRunning && !pick.inTest)) return; const q = R[t], k = key(t); if (q && q.snap === k) return; const o = KEPT.find(o => o.t === t && o.q.snap === k) || (!q || q.view !== view) && !(window.lsdBoxes && lsdBoxes.many()) && KEPT.find(o => o.t === t && o.q.view === view); if (o) R[t] = o.q; };
  // v0.437 a fresh 2D or 3D answer of any design, for the crossover and the room: sound per volt against the 0 dB cone, and impedance
  let runs = 0; window.lsdSolved = t => { try { pick(t); let q = R[t]; if (window.lsdBoxes && lsdBoxes.many()) { if (q) lsdBoxes.keep(t, q); if (!q || q.snap !== key(t)) q = lsdBoxes.kept(t, key(t)) || q; if (q && !lsdBoxes.held) R[t] = q; } if (q && q.xs) return vw(t) === '1D' || !solvable(t) || q.snap !== key(t) || (tRunning && !window.lsdSolved.inTest) ? null : q.sys || (q.sys = XS.sys(t, q.d, ++runs)); if (!q || vw(t) === '1D' || !solvable(t) || q.snap !== key(t) || (tRunning && !window.lsdSolved.inTest) || !q.r.spl || !q.r.Z.length) return null; if (q.sys) return q.sys; const r = q.r, s = t === 'tl' ? state : GT[t].s, rad = Math.PI / 180; return q.sys = { id: ++runs, dim: q.view, f: r.freqs, Z: r.freqs.map((f, i) => [r.Z[i] * Math.cos(r.zphase[i] * rad), r.Z[i] * Math.sin(r.zphase[i] * rad)]), p: r.freqs.map((f, i) => { const m = Math.pow(10, r.spl[i] / 20), a = [m * Math.cos(r.phase[i] * rad), m * Math.sin(r.phase[i] * rad)]; return t === 'tl' ? a : cDiv(a, hpz(s, f)); }) }; } catch (e) { return null; } };
  window.lsdSolverTest = { start, R, can: (t, d) => { const v = view; view = d; try { return !!solvable(t) && vw(t) === d; } finally { view = v; } }, key, vw, setDim: d => setDim(d) };
  const feed = () => { try { if (typeof FLOW !== 'undefined' && FLOW.ready && !tRunning && flowHasXo() && flowLinked()) { GT.xo.lastFix = null; gChanged(GT.xo); } } catch (e) { lsdLog('solver to crossover', e); } };
  if (XS) XS.look = t => { pick(t); const q = R[t], v = vw(t); return isX(t) ? { v, d: q && q.xs ? q.d : null, ok: !!(q && q.xs && v !== '1D' && q.snap === key(t)) } : null; };
  const solved = (t = curTab()) => { if (vw() === '1D') return true; pick(t); return !!(R[t] && R[t].snap === key(t)); };
  // v0.530 why what is drawn is not the answer for the design on the screen
  const oldSay = (t = curTab()) => !R[t] || solved(t) ? '' : R[t].view === undefined || R[t].view === vw() ? 'Out of date' : `Solved in ${R[t].view}, not in ${vw()} yet`;
  // v0.425 with 3D, the front of the speaker is solved to 20 kHz as well (lsdFR)
  const FR = window.lsdFR, frCan = () => view === '3D' && lsdGpu.S.full && !!FR.geo(), frOk = () => !frWant() || FR.ok(), allOk = () => solved() && frOk(); let frRun = 0, frFail = '', frAsk = false, frSeen = false;
  // v0.514 the front is solved only for something open that uses it: the crossover and its parts on every type, and the sound off to the side on designs whose own solve does not give it (lines and open baffles)
  const frNeed = () => { const t = curTab(), xo = flowHasXo() && xoTS(GT.xo.s); if (xo && (t === 'xo' || (typeof WS !== 'undefined' && WS.step === 'cut') || ovlCur === 'pack' || ovlCur === 'built' || ovlCur === 'dsp')) return true;
    return t === FLOW.spk && !isX(t) && (APP.showBall || ovlCur === 'polar' || ((ovlCur === 'graph' || !document.body.classList.contains('fp-min')) && OFF.some(k => on[k[0]]))); };
  const frWant = () => frCan() && (curTab() === FLOW.spk ? solvable() : true) && frNeed();
  // the box behind it is solved in 3D and still as it was solved
  const frBox = () => { pick(FLOW.spk); const q = R[FLOW.spk]; return frCan() && !!q && q.snap === key(FLOW.spk); };
  // the note on the crossover while its curves still use the quick estimate
  const frNote = () => { const old = !!(FR.data && FR.data.spk === FLOW.spk && !FR.fits()), go = ['Solve the front now', () => { frFail = ''; front(); }, { nav: true }]; if (tRunning && !frNote.inTest || !lsdGpu.S.use || FR.ok() || !(frBox() || old && frCan())) return null; if (!FR.busy && !FR.err && FR.fits() && FR.low()) return ['info', `The front was solved on the processor, to ${(FR.data.fs[FR.data.fs.length - 1] / 1000).toFixed(1)} kHz. Above that the curves and the fitted parts use the quick estimate of the baffle edges. The graphics card can solve it to 20 kHz.`, go]; return FR.busy ? ['info', 'The front is being solved in 3D. The curves and the fitted parts are brought up to date when it finishes.'] : ['info', `${FR.err ? 'The front could not be solved in 3D: ' + FR.err + '. ' : old ? 'The front was solved in 3D before the box or a driver on it changed. ' : ''}The curves and the fitted parts use the quick estimate of the baffle edges until the front is solved in 3D${old ? ' again' : ''}.`, go]; };
  window.lsdBoxDue = () => { const t = FLOW.spk; pick(t); const q = R[t]; if (tRunning && !lsdBoxDue.inTest || view === '1D' || !solvable(t) || q && q.snap === key(t)) return ''; return q ? q.view === undefined || q.view === view ? `Out of date: the box has changed since it was solved in ${view}. Press to solve it again.` : `The box is not solved in ${view} yet. Press to solve it.` : `The box is not solved in ${view} yet. Press to solve it.`; };
  window.lsdFront = { go: () => { frFail = ''; front(); }, need: frNeed, want: frWant, note: frNote, box: frBox };
  // ---- v0.530 one mode for the whole app, and one press ----
  // something open now uses the sound off to the side; a graph of the line that 1D does not have
  const offOpen = () => APP.showBall || ovlCur === 'polar' || ((ovlCur === 'graph' || !document.body.classList.contains('fp-min')) && OFF.some(k => on[k[0]])), home1 = () => { const c = curTab(); return c === 'xo' ? FLOW.spk : c; };
  const lineOpen = () => curTab() === 'tl' && (ovlCur === 'graph' || !document.body.classList.contains('fp-min')) && Object.keys(INFO).some(k => on[k]);
  // the mode that what is open needs, when the app is not in it: the Solve button then says so. Opening something never changes the mode, only a press does
  const need = () => { const t = home1(); if (view === '3D' || !solvable(t)) return ''; if (window.lsdPolar && offOpen() && !lsdPolar.get(curTab())) { const g = lsdPolar.missing(curTab()).go, d = g === 'front' ? '3D' : g; if (d && d !== view && !(view === '2D' && isX(t))) return d; } return view === '1D' && lineOpen() ? dim : ''; };
  // the front, when something open uses it; a press asks for it also with "when a graph needs it" switched off
  let asked = false; const frDue = () => { const t = home1(); return !FR.ok() && (frWant() || (asked && view === '3D' && !!FR.geo() && t === FLOW.spk && !isX(t) && offOpen())); };
  // a press on Solve: only what is missing or has changed, the box first and the front after it, and the step you are on stays open
  const press = d => { if (worker || FR.busy) return false; failed = frFail = ''; const t = home1(); if (d && view === '2D' && isX(t)) d = ''; const n = d || need(); if (d === '3D' && !solvable(t)) { if (FR.geo() && !FR.ok()) front(); return true; } if (n && n !== view) setDim(n); asked = true; if (view === '1D' || !solvable(t)) return true; if (!solved(t)) run(t); else if (frDue()) front(); return true; };
  window.lsdSolve = { need, press, pick, keep: keepR, kept: KEPT, idle: { box: IDLE, tl: IDLE_TL }, key: t => key(t), old: t => oldSay(t), get mode() { const t = home1(); return solvable(t) ? view : '1D'; }, get can() { return !!solvable(home1()); }, get view() { return view; } };
  // opening something that needs it starts it, once
  function front() { if (worker || FR.busy || !FR.geo()) return; frAsk = false; const k = FR.key(FR.geo()); setTimeout(() => { if (curTab() === 'xo') gRefresh(GT.xo); }, 0); const over = e => { if (me !== frRun) return; lsdLog('the front', e); FR.stop(); FR.err = String(e && e.message || e); frFail = k; ended('failed', 'The front could not be solved in 3D: ' + FR.err + '.'); load(null); lsdGpu.paint(); refreshUI(); }, me = ++frRun;
    try { load('3D: the front, 20 Hz to 20 kHz', 0); lsdGpu.paint(); refreshUI(); FR.run((x, who) => { if (me === frRun) load('3D: the front, on the ' + who, x); }).then(ok => { if (me !== frRun) return; try { if (!ok && FR.err) ended('failed', 'The front could not be solved in 3D: ' + FR.err + '.'); load(null); if (!ok) frFail = k; lsdGpu.paint(); refreshUI(); if (curTab() === 'xo') gRefresh(GT.xo); } catch (e) { over(e); } }, over); } catch (e) { over(e); } }
  window.lsdSolveFront = front;

  const sw = document.createElement('div'); sw.className = 'p2d-seg'; sw.id = 'p2d-dim';
  sw.innerHTML = '<button data-v="1D" title="The normal instant line or box model">1D</button><button data-v="2D" title="2D slice solver (quick)">2D</button><button data-v="3D" title="3D: the real shape">3D</button>';
  const box = document.createElement('div'); box.id = 'p2d-box'; box.style.cssText = 'display:flex;flex-direction:column;gap:6px;margin-bottom:10px';
  box.innerHTML = '<div class="p2d-bar"><button type="button" class="btn" id="p2d-go"></button><label class="checkline p2d-autol" title="Auto-solve: solve again after every change"><input type="checkbox" id="p2d-auto" aria-label="Auto-solve"></label></div><div class="ls-src" id="p2d-note" style="margin:0"></div><div class="p2d-fr" id="p2d-fr" hidden><span class="ls-src" id="p2d-frs"></span></div>';
  box.firstChild.prepend(sw); const stSay = document.createElement('span'); stSay.className = 'ls-src'; stSay.id = 'p2d-st'; stSay.style.margin = '0';   // v0.478 it sits in Settings, Solvers
  const go = () => box.querySelector('#p2d-go'), autoBox = box.querySelector('#p2d-auto');
  autoBox.checked = auto; autoBox.onchange = () => { auto = autoBox.checked; failed = ''; store('lsd-autosolve2', auto); };
  function setDim(d) {
    view = d; store('lsd-solver', d); failed = '';
    if (d !== '1D') { dim = d; sec.querySelector('h2').childNodes.forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) n.textContent = d + ' solver (beta)'; }); }
    if (worker) stop('Cancelled.');
    asked = false; refreshUI(); feed();
  }
  [...sw.children].forEach(b => b.onclick = () => setDim(b.dataset.v));
  go().onclick = () => { if (window.lsdOpt2 && lsdOpt2.busy) { lsdOpt2.stop(); setTimeout(() => go().click(), 60); return; } press(); };
  function paintBox() {
    const ok = solvable(), v = ok ? vw() : '1D';
    [...sw.children].forEach(b => { const on = b.dataset.v === v; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); b.disabled = !ok && b.dataset.v !== '1D'; });
    const done = !ok || allOk(), busy = FR.busy || !!worker && running === curTab(), g = go();
    const nd = busy || !ok ? '' : need(); let noFit = ''; if (done && !busy) try { const n = uiNotes(curTab()).find(x => x && x[0] === 'bad' && /does not fit|cannot be built|longer than the box/i.test(x[1])); if (n) noFit = String(n[1]); } catch (e) {}
    const txt = busy ? 'Solving…' : noFit ? 'Can’t fit ✗' : nd ? 'Solve ' + nd : done ? 'Solved ✓' : 'Solve', tip = noFit || (nd ? `What is open needs ${nd}. Press to go to ${nd} and solve.` : done || busy ? '' : oldSay());
    if (g.title !== tip) g.title = tip;
    if (g.textContent !== txt) g.textContent = txt;
    g.classList.toggle('solved', done && !busy && !nd);
    g.parentElement.style.background = noFit ? '#b23b3b' : done && !busy && !nd ? '#2f8f4e' : '#6b7280';
    const n = box.querySelector('#p2d-note'), t = xfail && failed === key() ? xfail : !ok ? '2D / 3D not ready for this type yet.' : (v !== '1D' ? oldSay() : '');
    if (n.textContent !== t) n.textContent = t;
    { const L = window.lsdSys ? lsdSys.levels(curTab()).find(x => x.dim === v) : null, mx = L && L.solver && isX(curTab()) && XS.get(curTab()), rq = !mx && R[curTab()] && solved() && v !== '1D' ? R[curTab()].r.bem.out : [], hi = mx && mx.ok ? mx.d.top : rq.length ? rq[rq.length - 1].f : L && L.solver ? L.range[1] : 0; if (L && L.status === 'unchecked' && !tRunning) { const C = LSDCore, id = L.checks.filter(k => !C.done[k] && !C.pend[k]); if (id.length) window.lsdSlvUsed = 1, lsdSys.soon(id, () => refreshUI()); }
      const x = !L ? '' : L.solver ? v + ': ' + (L.status === 'unchecked' ? 'checking' : L.status) + ', to ' + (hi >= 1000 ? (hi / 1000).toFixed(0) + ' kHz' : Math.round(hi) + ' Hz') : v + ': not modelled', e = stSay; if (e.textContent !== x) e.textContent = x; }
    const fr = box.querySelector('#p2d-fr'), fd = FR.data, xg = isX(curTab()) && v !== '1D' && !(frWant() && (FR.busy || fd)) && XS.get(curTab()), show = xg ? WS.step !== 'display' && !!xg.d : ok && v === '3D' && WS.step !== 'display' && (frWant() || !!fd); if (fr.hidden === show) fr.hidden = !show;
    if (show && xg) { const x = xg.ok ? 'Solved to ' + (xg.d.top >= 19900 ? '20' : (xg.d.top / 1000).toFixed(1)) + ' kHz' + (xg.d.enc ? ', inside and all round.' : ', all round.') : 'Out of date.', sp = fr.firstChild; if (sp.textContent !== x) sp.textContent = x; }
    else if (show) { const top = fd ? fd.fs[fd.fs.length - 1] : 0, x = FR.busy ? 'Solving the front…' : FR.err && frFail && frFail === FR.key(FR.geo()) ? 'Front not solved: ' + FR.err + '.' : FR.ok() && fd ? 'Front solved to ' + (top >= 19900 ? '20' : (top / 1000).toFixed(1)) + ' kHz.' : !frWant() ? 'Front: solved when a graph needs it.' : fd ? 'Front out of date.' : 'Front to 20 kHz: not solved yet.', sp = fr.firstChild; if (sp.textContent !== x) sp.textContent = x; }
  }

  // switches on the left of every graph window
  const CURVES = [['resp', 'Response'], ['gd', 'Delay'], ['ph', 'Phase'], ['Z', 'Impedance'], ['xc', 'Cone travel'], ['pv', 'Port speed']];
  const INFO = { gd: ['Group delay', 'ms'], ph: ['Phase', '°'], Z: ['Impedance', 'Ω'], xc: ['Cone travel, peak', 'mm'], pv: ['Port / mouth air speed, peak', 'm/s'] };
  const OFF = [['orm', 'In room'], ['odi', 'Directivity'], ['omap', 'Off-axis'], ['opol', 'Polar'], ['obal', 'Balloon']], isOff = k => OFF.some(o => o[0] === k), curves = t => (XS && XS.views(curTab()) || (t === 'xo' ? CURVES.slice(0, 4) : CURVES)).concat(OFF);   // v0.478 the sound off to the side
  const onTake = o => { const q = Object.assign({ resp: true, gd: false, ph: false, Z: false, xc: false, pv: false, orm: false, odi: false, omap: false, opol: false, obal: false }, o || {}); delete q.walls; return q; }, on = onTake(store('lsd-curves'));   // a design saved with the old Walls graph on opens cleanly
  const css = document.createElement('style');
  css.textContent = '.p2d-seg{display:flex;border:1px solid var(--border);border-radius:8px;overflow:hidden}.p2d-seg button{flex:1;border:0;background:transparent;color:var(--text-dim);font:600 12px inherit;font-family:inherit;padding:6px 0;cursor:pointer}.p2d-seg button.active{background:var(--accent);color:var(--accent-ink)}.p2d-seg button:disabled{opacity:.4;cursor:default}body.fp-min .p2d-rail,body.fp-min .p2d-area{display:none!important}body:not(.fp-min) .p2d-tall{height:56%!important}.p2d-area{position:absolute;left:0;right:0;bottom:0;overflow:auto;background:var(--panel);z-index:3;padding:0 6px;display:none}';
  document.head.appendChild(css);
  const panels = [['xo', '#xo-main .g-fp'], ['tl', '#freqpanel'], ['meh', '#meh-freqpanel'], ['sealed', '#sealed-main .g-fp'], ['ported', '#ported-main .g-fp'], ['ob', '#ob-main .g-fp'], ['print', '#print-main .g-fp'], ['th', '#th-main .g-fp'], ['fh', '#fh-main .g-fp']];
  function hook(t, sel) {
    const p = document.querySelector(sel); if (!p) return null;
    if (p._p2d) return p._p2d;
    if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
    p.classList.add('p2d-has');
    const mine = curves(t);
    const rail = document.createElement('div'); rail.className = 'p2d-rail'; rail.setAttribute('aria-label', 'Curves to show');
    const area = document.createElement('div'); area.className = 'p2d-area';
    rail.innerHTML = mine.map(c => `<button type="button" data-c="${c[0]}"><span>${c[1]}</span><b></b></button>`).join('');
    rail.addEventListener('wheel', e => { if (rail.scrollHeight <= rail.clientHeight) return; e.preventDefault(); e.stopPropagation(); rail.scrollTop += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; }, { passive: false });
    rail.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (XS && XS.views(curTab()) && !isOff(b.dataset.c)) { XS.setView(curTab(), b.dataset.c); return; } on[b.dataset.c] = !on[b.dataset.c]; store('lsd-curves', on); refreshUI(); };
    p.append(rail, area); return p._p2d = { p, rail, area, sig: '' };
  }
  const unwrap = a => { let off = 0; return a.map((v, i) => { if (i) { const d = v + off - (a[i - 1] + off); if (d > 180) off -= 360; else if (d < -180) off += 360; } return v + off; }); };
  const delay = (f, ph) => { const u = unwrap(ph); return f.map((x, i) => { const a = Math.max(0, i - 1), b = Math.min(f.length - 1, i + 1); return -(u[b] - u[a]) / (360 * (f[b] - f[a])) * 1000; }); };
  // small-signal Thiele/Small model for sealed, ported and free-air (open baffle impedance and travel)
  const printBox = () => { const d = GT.print.d, s = GT.print.s; return !!(d && d.cavL > 0 && s.shape !== 'pwg' && s.Vas > 0 && s.Sd > 0 && (d.closed || s.pFb > 0 || prtGraphBox(s, d).ported)); };
  function lumped(t) {
    if (t === 'print') { const s = GT.print.s, d = GT.print.d, b = prtGraphBox(s, d); return model('ported', Object.assign({ Ql: 7 }, s, { Vb: b.Vb, Fb: b.Fb, pType: 'round' }), { N: d.N, Ap: b.Ap, VbE: b.Vb }, b.ported); }   // Duet 30 Dec 2026: by the port the shape has (s.vent), not by d.closed
    return model(t, t === 'ob' ? obDriver() : GT[t].s, GT[t].d, t === 'ported' && GT.ported.s.pType !== 'pr' && GT.ported.s.Fb > 0);
  }
  // the app's high-pass (BOX_HP) is part of the 1D curve, so the solvers and the curve switches carry it too
  const hpz = (s, f) => s && s.hpf > 0 ? hp2c(f, s.hpf, Math.SQRT1_2) : [1, 0];
  function withHP(r, s) {
    if (!(s.hpf > 0)) return r;
    const g = f => Math.hypot(...hpz(s, f)), ang = f => { const h = hpz(s, f); return Math.atan2(h[1], h[0]) * 180 / Math.PI; }, dbg = f => 20 * Math.log10(g(f));
    if (r.spl) r.spl = r.spl.map((v, i) => v + dbg(r.freqs[i]));
    if (r.phase) r.phase = r.phase.map((v, i) => v + ang(r.freqs[i]));
    r.bem.out.forEach(o => o.db = o.db.map(v => v + dbg(o.f)));
    r.q.forEach(o => { const k = g(o.f); o.qc = o.qc.map(v => v * k); o.qm = o.qm.map(v => v * k); });
    return r;
  }
  function model(t, s, d, isPorted) {
    const N = d.N || 1, RHO = 1.204, C = 343, Re = (s.Re || 6) / N, Sd = s.Sd * N / 1e4;
    const drv = tl2dDriver({ Sd, Fs: s.Fs, Vas: s.Vas * N / 1000, Qts: s.Qts, Qes: Math.max(s.Qes || s.Qts * 1.1, s.Qts * 1.01), Re });
    const V = Math.sqrt(((d.L && d.L.P) || 10) * Re), Vb = t === 'sealed' ? (d.VbE || d.Vb) / 1000 : t === 'ported' ? s.Vb / 1000 : 0, Cab = Vb / (RHO * C * C), ported = isPorted;
    const out = { f: [], Z: [], ph: [], xc: [], pv: [], P: (d.L && d.L.P) || 10 };
    const cd = (a, b) => { const m = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; }, mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
    for (let i = 0; i <= 200; i++) {
      const f = 10 * Math.pow(100, i / 200), w = 2 * Math.PI * f;
      let Zc = [0, 0], Za = [0, 0], Zp = null;
      if (Cab) { Zc = [0, -1 / (w * Cab)]; Za = Zc;
        if (ported) { const wb = 2 * Math.PI * s.Fb, Map = 1 / (wb * wb * Cab); Zp = [wb * Map / 30, w * Map];
          const leak = (s.Ql > 0 ? s.Ql : 7) / (wb * Cab), y = cd([1, 0], Zc), yp = cd([1, 0], Zp); Za = cd([1, 0], [y[0] + yp[0] + 1 / leak, y[1] + yp[1]]); } }
      const Zm = [drv.Rms + drv.Bl * drv.Bl / Re + Sd * Sd * Za[0], w * drv.Mms - 1 / (w * drv.Cms) + Sd * Sd * Za[1]];
      const u = cd([drv.Bl * V / Re, 0], Zm), cur = [(V - drv.Bl * u[0]) / Re, -drv.Bl * u[1] / Re];
      let U = [Sd * u[0], Sd * u[1]], Up = null;
      if (Zp) { Up = cd(mul(U, Za), Zp); U = [U[0] - Up[0], U[1] - Up[1]]; }
      out.f.push(f); out.Z.push(V / Math.hypot(...cur)); out.ph.push(Math.atan2(U[0], -U[1]) * 180 / Math.PI);
      const H = hpz(s, f), k = Math.hypot(...H); out.ph[out.ph.length - 1] += Math.atan2(H[1], H[0]) * 180 / Math.PI;
      out.xc.push(k * Math.hypot(...u) * Math.SQRT2 / w * 1000); out.pv.push(Up ? k * Math.hypot(...Up) * Math.SQRT2 / d.Ap : 0);
    }
    out.gd = delay(out.f, out.ph); if (!ported) out.pv = null;
    if (t === 'ob') { out.gd = out.ph = null; }
    return out;
  }
  function series() {
    const t = curTab();
    if (vw() !== '1D' && isX(t) && R[t] && R[t].xs) return XS.series(t, R[t].d);
    if (vw() !== '1D' && solvable() && R[t]) {
      const r = R[t].r, m = R[t].meta, V = Math.sqrt(m.P * m.Re), pts = r.q;
      return { f: r.freqs, Z: r.Z, ph: r.phase ? unwrap(r.phase) : null, gd: r.phase ? delay(r.freqs, r.phase) : null, P: m.P, qf: pts.map(o => o.f),
        xc: pts.map(o => Math.hypot(...o.qc) * V * Math.SQRT2 / (m.Sd * 2 * Math.PI * o.f) * 1000),
        pv: m.Am ? pts.map(o => Math.hypot(...o.qm) * V * Math.SQRT2 / m.Am) : null, src: R[t].view };
    }
    if (t === 'xo') { const d = GT.xo.d || {}; if (!d.ph) return { why: 'Fit the crossover to see this curve.' }; const f = d.fs.slice(), ph = unwrap(d.ph); return { f, ph, gd: delay(f, d.ph), Z: d.z ? d.z.map(p => Array.isArray(p) ? p[1] : p) : null, src: 'crossover', why: 'Not used on the crossover.' }; }
    if (t === 'sealed' || t === 'ported' || t === 'ob' || (t === 'print' && printBox())) return Object.assign(lumped(t), { src: '1D' });
    return { why: t === 'tl' ? vw() === '1D' ? `Solve in ${dim} to see this curve.` : 'Press Solve to see this curve.' : 'Not available for this type yet.' };
  }
  function chart(W, H, f, y, unit, fmin, fmax) {
    const fin = y.filter(Number.isFinite).slice().sort((a, b) => a - b); let lo = Math.min(0, fin[Math.floor(fin.length * 0.02)] ?? 0), hi = fin[Math.floor(fin.length * (unit === 'Ω' || unit === 'mm' ? 0.999 : 0.98))] ?? 1;
    if (hi - lo < 1e-6) hi = lo + 1; hi += (hi - lo) * 0.08;
    const X = v => 34 + (W - 42) * Math.log(v / fmin) / Math.log(fmax / fmin), Y = v => 6 + (H - 22) * (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo), dp = hi - lo < 10 ? 1 : 0;
    let s = '';
    for (let k = 0; k < 4; k++) { const v = lo + (hi - lo) * k / 3; s += `<path d="M34 ${Y(v)}H${W - 8}" stroke="#8884" fill="none"/><text class="fq-axis-text" x="2" y="${Y(v) + 3}">${v.toFixed(dp)}</text>`; }
    for (const v of [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]) if (v >= fmin && v <= fmax) s += `<text class="fq-axis-text" x="${X(v)}" y="${H - 3}" text-anchor="middle"${v >= fmax*0.93 ? ' dx="-8"' : ''}>${v}</text>`;
    s += `<path d="${f.map((v, i) => (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(y[i]).toFixed(1)).join(' ')}" fill="none" stroke="#4a9fd8" stroke-width="1.8"/>`;
    return `<svg data-yu="${unit}" viewBox="0 0 ${W} ${H}" style="width:100%;height:${H}px;display:block">${s}</svg>`;
  }
  function graphName(h, k) { h.p.classList.toggle('p2d-solo', !!k); const el = h.p.querySelector('.fp-title'); if (!el) return;
    if (k) { if (el.textContent !== el._solo) el._was = el.textContent; el._solo = (curves(curTab()).find(c => c[0] === k) || [k, k])[1]; if (el.textContent !== el._solo) el.textContent = el._solo; }
    else if (el._solo) { if (el.textContent === el._solo) el.textContent = el._was; el._solo = null; } }
  function paintPanel(t, h) {
    const t2 = curTab(), v = solvable() ? vw() : '1D', has = !!R[t2];
    const hv = XS && XS.views(t2); { const g = hv ? hv.map(a => a.join()).join() : ''; if (h.vs !== g) { h.vs = g; h.rail.innerHTML = curves(t).map(c => `<button type="button" data-c="${c[0]}"><span>${c[1]}</span><b></b></button>`).join(''); } }
    const offs = window.lsdPolar && lsdPolar.small ? OFF.map(o => o[0]).filter(k => on[k]) : [];
    if (hv) { const c = XS.view(t2); h.rail.querySelectorAll('button').forEach(b => { if (isOff(b.dataset.c)) return; const o = b.dataset.c === c; b.setAttribute('aria-pressed', o); b.disabled = !!hv.find(a => a[0] === b.dataset.c)[2]; b.lastChild.textContent = o ? 'ON' : 'OFF'; }); if (!offs.length) { if (window.lsdPin) lsdPin.fit(h, false); h.area.style.display = 'none'; h.p.classList.remove('p2d-tall'); h.p.style.paddingBottom = ''; h.sig = ''; } }
    h.rail.querySelectorAll('button').forEach(b => { const k = b.dataset.c; if (hv && !isOff(k)) return; const s = on[k] ? 'ON' : 'OFF'; b.setAttribute('aria-pressed', on[k]); if (b.lastChild.textContent !== s) b.lastChild.textContent = s; });
    if (hv && !offs.length) { h.p.classList.remove('p2d-cover'); graphName(h, ''); return; }
    const old = v === '1D' ? '' : oldSay(t2), extras = hv ? [] : Object.keys(INFO).filter(k => on[k] && !(t2 === 'xo' && (k === 'xc' || k === 'pv'))), xt = isX(t2), own = hv ? false : xt ? !on.resp : v !== '1D' || !on.resp, many = extras.length + offs.length, show = own || many;
    h.area.style.display = show ? 'block' : 'none'; const solo = !hv && !on.resp && many === 1, got = !!(offs.length && lsdPolar.get(t2)), pic = got && offs.some(k => k === 'omap' || k === 'opol' || k === 'obal'), count = extras.length + (got ? offs.length : Math.min(1, offs.length));
    h.p.classList.toggle('p2d-tall', (on.resp ? count > 0 : count > 1) || pic); h.p.classList.toggle('p2d-own', !!(show && own && on.resp)); h.p.classList.toggle('p2d-cover', !!(show && own));   /* Duet 30 Dec: the area takes the whole graph, so the response under it is not drawn */ graphName(h, solo ? extras.concat(offs)[0] : ''); if (!show) { if (window.lsdPin) lsdPin.fit(h, false); h.p.style.paddingBottom = ''; h.sig = ''; return; }
    const pr = h.p.getBoundingClientRect(), head = h.p.querySelector('.fp-head,.g-fp-head,h3'), top = head ? Math.max(0, Math.max(head.getBoundingClientRect().bottom, h.rail.offsetHeight ? h.rail.getBoundingClientRect().bottom : 0) - pr.top) : 34;
    const free = !own && window.lsdPin && !lsdPin.on, at = own || free ? top : Math.max(top + (document.body.classList.contains('ws-mob') ? 125 : 90), Math.round(pr.height * 0.52));
    h.area.style.top = at + 'px';
    const pad = own || free ? '' : Math.max(0, Math.round(pr.height - at + 4)) + 'px'; if (h.p.style.paddingBottom !== pad) { h.p.style.paddingBottom = pad; h.p.style.boxSizing = 'border-box'; }
    const W = Math.max(240, h.area.clientWidth - 12), room = Math.max(90, pr.height - at - 4); if (window.lsdPin) lsdPin.fit(h, free, top, room, many);
    const sig = JSON.stringify([key(), has && R[t2].snap, on, W, room, free, offs.length ? lsdPolar.stamp(t2) : 0]); if (h.area.querySelector('[data-pcf]:active, .offb:active')) return; if (sig === h.sig) return; h.sig = sig;
    let html = '';
    if (own && on.resp) {
      if (v !== '1D' && has) { const Hh = Math.round(many ? Math.max(110, room * 0.55) : Math.max(100, room - 36));
        result = R[t2].r; html += `<div class="ls-src" style="margin:0;opacity:${solved() ? 1 : 0.7}">${solved() ? R[t2].msg : old + ': press Solve.'}</div><svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:${Hh}px;display:block;opacity:${solved() ? 1 : 0.4}">${plot(W, Hh)}</svg><div class="ls-src" style="margin:0">${old ? '<b class="lsd-old">' + old + '.</b> ' : ''}${t2 === 'ob' ? 'Green: straight ahead, ' + R[t2].view : `Orange: all the bass, ${R[t2].view}. Green: straight ahead, with the box edges`}. Grey: 1D. Blue: ohms.</div>`; }
      else if (v !== '1D') html += '<div class="ls-src">Press Solve to run the ' + v + ' solver.</div>';
    }
    const each = free ? lsdPin.each(room, many) : Math.max(96, Math.floor((own && on.resp ? room * 0.45 : room) / Math.max(1, many)) - 16);
    if (extras.length) {
      let d; try { d = series(); } catch (e) { d = { why: 'Could not work this out for this design.' }; }
      for (const k of extras) {
        const y = d[k], f = (k === 'xc' || k === 'pv') && d.qf ? d.qf : d.f;
        html += `<div class="ls-src" style="margin:2px 0 0"><b>${INFO[k][0]}</b> (${INFO[k][1]})${y ? ' · ' + d.src + (k === 'xc' || k === 'pv' ? ' at ' + (+d.P).toFixed(0) + ' W' : '') + (old ? ' · <b class="lsd-old">' + old + '</b>' : '') : ''}</div>`;
        html += y ? (old ? chart(W, each, f, y, INFO[k][1], f[0], f[f.length - 1]).replace('<svg ', '<svg opacity="0.4" ') : chart(W, each, f, y, INFO[k][1], f[0], f[f.length - 1]) ) : `<div class="ls-src">${d.why || (k === 'pv' ? 'This design has no port.' : 'Not available for this type yet.')}</div>`;
      }
    }
    if (offs.length) html += lsdPolar.small(t2, offs, each);
    if (!html) html = '<div class="ls-src">Every curve is off. Turn one on above.</div>';
    h.area.innerHTML = html; if (offs.length) lsdPolar.smallWire(h.area, t2);
  }

  // v0.401 what the full screen graph window needs from this panel
  window.lsdCurves = { say: stSay, get old() { return solvable() && vw() !== '1D' ? oldSay() : ''; }, refresh: () => refreshUI(), on, onTake, info: INFO, data: () => series(),
    get list() { return XS && XS.views(curTab()) ? OFF : curves(curTab()); }, get fixed() { return !!(XS && XS.views(curTab())); }, isOff,
    toggle(k) { on[k] = !on[k]; store('lsd-curves', on); refreshUI(); },
    solvedResp() { const t = curTab(), v = solvable() ? vw() : '1D'; if (v === '1D' || isX(t)) return null; return R[t] ? { r: R[t].r, view: R[t].view, stale: !solved(), say: oldSay(), ob: t === 'ob' } : { why: 'Press Solve to run the ' + v + ' solver.' }; } };
  // one woofer across every design
  const WOOF = ['tl', 'sealed', 'ported', 'ob', 'print', 'meh', 'fh', 'th', 'bp'], seen = {}, applied = {}; let shared = null;
  const dsig = r => r ? [r.Fs, r.Qts, r.Sd].map(x => (+x).toFixed(x === r.Sd ? 0 : 1)).join('/') : '';
  function readDrv(t) {
    let r = null;
    if (t === 'tl') { if (window.tlLibDriver) r = Object.assign({}, tlLibDriver, { name: tlName() }); else if (tlName() === DRV_DEF.drvName) { r = Object.assign({ name: DRV_DEF.drvName }, DRV_DEF); delete r.drvName; } else { const x = tlDrvSrc(); r = { name: x.drvName, Fs: x.Fs, Qts: x.Qts, Qes: x.Qes, Vas: x.Vas, Sd: x.Sd, Xmax: x.Xmax, Re: x.Re }; } }
    else if (t === 'meh') r = { name: 'Woofer', Fs: meh.woofFs, Qts: meh.woofQts, Sd: meh.woofSd, Vas: meh.woofVas, frameD: meh.woofFrame, depth: meh.woofDepth };
    else if (GT[t]) { r = drvRec(GT[t].s); }
    return r && r.Fs > 0 && r.Sd > 0 ? r : null;
  }
  function writeDrv(t, r) {
    if (t === 'tl') return libUseTL(Object.assign({}, r));
    if (t === 'meh') return libUseMEH(r, 'woof');
    const g = GT[t], src = Object.assign({ drvName: r.name }, r); delete src.name; const e = drvCarry(src, t, true); if (!e && (t === 'fh' || t === 'th')) hornForDrv(t); return e;
  }
  const SZ = ['frameD', 'cutD', 'flT', 'bcd', 'nH', 'hD', 'mDep', 'magD', 'odEst', 'chk'], szSeen = {}, szGot = {}; let sz = null, szN = 0;
  const szRead = t => { const M = t === 'tl' ? tlMntMap() : null, s = M ? state : GT[t] && GT[t].s; if (!s || !WOOF.includes(t) || t === 'meh') return null; const v = {}; SZ.forEach(k => { const q = M ? M[k] : k; if (q in s) v[k] = s[q]; }); const nm = M ? tlName() : s.drvName; return 'cutD' in v && nm ? { nm, v } : null; }, szSig = r => r ? r.nm + SZ.map(k => r.v[k]).join() : '';
  // the sizes of `to` are its driver's own or an estimate, so nobody typed them there
  const szPlain = r => { const L = drvLibOf(r.nm) || {}; return !(r.v.cutD > 0) || r.v.cutD === L.cutout; };
  function shareSz(from, to) { const a = from && szRead(from); if (a) { if (szSeen[from] !== undefined && szSeen[from] !== szSig(a)) sz = { id: ++szN, r: a, typed: 1 }; else if (!sz || sz.r.nm !== a.nm || !sz.typed) sz = szPlain(a) ? sz : { id: ++szN, r: a }; szSeen[from] = szSig(a); szGot[from] = szN; }
    const b = to && sz && szRead(to); if (!b) return; if (b.nm === sz.r.nm && szGot[to] !== sz.id && szSig(b) !== szSig(sz.r) && (sz.typed || szPlain(b))) { const M = to === 'tl' ? tlMntMap() : null, s = M ? state : GT[to].s; SZ.forEach(k => { const q = M ? M[k] : k; if (k in sz.r.v && k in b.v && q in s) s[q] = sz.r.v[k]; }); if (M) { tlSyncUI(); refresh(); } else gChanged(GT[to]); } szGot[to] = sz.id; szSeen[to] = szSig(szRead(to)); }
  function shareDrv(from, to) {
    if (typeof tRunning !== 'undefined' && tRunning) return;
    shareDrv0(from, to); try { shareSz(from, to); } catch (e) { try { lsdLog('driver sizes', e); } catch (x) {} }
  }
  function shareDrv0(from, to) {
    if (typeof tRunning !== 'undefined' && tRunning) return;
    try {
      const a = from && WOOF.includes(from) && !drvStandIn(from) ? readDrv(from) : null;
      if (a && (!shared || dsig(a) !== seen[from])) { if (!shared || (seen[from] !== undefined)) shared = a; seen[from] = dsig(a); applied[from] = dsig(shared); }
      if (!shared && to && drvStandIn(to)) { const k = ['ported', 'sealed', 'tl', 'print', 'ob', 'fh', 'th', 'bp'].find(q => q !== to && !drvStandIn(q)); shared = k ? readDrv(k) : null; }   // v0.469 never a stand-in: the driver of your box instead
      if (!to || !WOOF.includes(to) || !shared) return;
      const b = readDrv(to); if (!b) return;
      if (to === 'meh' && hornKeeps(mehKept, at0, applied.meh, dsig(shared))) applied.meh = dsig(shared); if (applied[to] !== dsig(shared)) { if (dsig(b) !== dsig(shared)) writeDrv(to, shared); applied[to] = dsig(shared); }
      seen[to] = dsig(readDrv(to));
    } catch (e) { try { lsdLog('woofer share', e); } catch (x) {} }
  }
  // a saved horn is left as it was when it is first opened; it takes the box's woofer only once that is changed
  const at0 = [], start0 = () => WOOF.forEach(q => { try { szSeen[q] = szSig(szRead(q)); } catch (e) {} if (q !== 'meh') try { const x = dsig(readDrv(q)); if (x && !at0.includes(x)) at0.push(x); } catch (e) {} }); start0(); lsdLS.on(k => /^lsd-(gt-|tl)/.test(k), () => setTimeout(start0, 0));
  const hornKeeps = (kept, start, a, sig) => kept && a === undefined && start.includes(sig);
  let home = typeof FLOW !== 'undefined' ? FLOW.spk : '';   // v0.527 the type you are on
  const tabWas = setAppTab;
  setAppTab = function (t) { const from = window.appTab; if (from) { shareDrv(from, null); } tabWas(t); const to = window.appTab; if (to !== from && !(to === home && drvStandIn(to))) shareDrv(null, to); if (WOOF.includes(to) && !(typeof tRunning !== 'undefined' && tRunning)) home = to; refreshUI(); };
  window.__lsdShare = { keep: () => { const k = [shared, Object.assign({}, seen), Object.assign({}, applied), at0.slice()]; return () => { shared = k[0]; at0.splice(0, at0.length, ...k[3]); [[seen, k[1]], [applied, k[2]]].forEach(([o, w]) => { Object.keys(o).forEach(q => delete o[q]); Object.assign(o, w); }); }; }, hornKeeps, clear: L => { shared = null; [seen, applied].forEach(o => Object.keys(o).forEach(q => delete o[q])); at0.splice(0, at0.length, ...(L || [])); }, szClear: () => { sz = null; [szSeen, szGot].forEach(o => Object.keys(o).forEach(q => delete o[q])); start0(); }, sig: dsig, read: readDrv, share: shareDrv, state: () => ({ shared, seen, applied }) };

  function place() {
    const pane = document.getElementById('tab-' + curTab()); if (!pane) return;
    const ob = pane.querySelector('.sidepane .optbox'), usable = WOOF.includes(curTab()) || curTab() === 'th' || curTab() === 'fh' || curTab() === 'meh' || curTab() === 'esl' || curTab() === 'planar';
    if (ob && usable && ob.firstElementChild !== box) ob.prepend(box);
  }
  function refreshUI() {
    if (!ready) return;
    place(); paintBox();
    for (const [t, sel] of panels) { const h = hook(t, sel); if (h && t === curTab()) paintPanel(t, h); }
    const ft = curTab(); if (ft === 'esl' || ft === 'planar') { const c = window.lsdFilm3D(ft), on3 = !!(c && c.ok) && c.dim, t = GT[ft]; if (t && t.d && t._on3 !== on3) { t._on3 = on3; gRefresh(t); } }   // the graph follows the 1D / 3D switch
    if (ft === 'meh' && XS) { const g = XS.get('meh'), st = g.v + (g.ok ? g.d.ms : ''); if (window._mehXs !== st && mehLast) { window._mehXs = st; mehRefresh(); } }
    if (isX(ft) && GT[ft]) { const g = XS.get(ft), st = g.v + (g.ok ? g.d.ms : ''), t = GT[ft]; if (t.d && t._xs !== st) { t._xs = st; gRefresh(t); } }
    const mine = R[ft];
    if (curTab() === 'tl' && mine && mine.drawn !== true) { result = mine.r; draw(); mine.drawn = true; }
  }
  window.lsdTlIn = v => { const k = dim; dim = v; try { return JSON.parse(JSON.stringify(tlInputs())); } finally { dim = k; } };
  function tlInputs() {
    const d = computeDesign(state), h = +q('h').value;
    let holes = [];
    try { holes = mntTlLayout(d).front.filter(o => !o.rect && o.kind !== 'port' && !/tweet/i.test(o.who || '')); } catch (e) {}
    const eff = 2 * Math.sqrt(d.SdSingle / Math.PI);
    const drivers = holes.length ? holes.map(o => ({ y: o.y - d.t, dia: eff })) : [{ y: d.hext * state.driverHeightPct - d.t, dia: eff * d.driverCount }];
    const G = { depth: d.dext - 2 * d.t, height: d.hext - 2 * d.t, wint: d.wint, it: d.it, lanes: d.laneDepths, front: d.needsManifold,
      manifoldH: d.manifoldH, mouthH: d.mouth.h, mouthW: d.mouth.w, vent: state.ventloc, drivers };
    const t = { Sd: d.Sd / 1e6, Fs: state.fs, Vas: (state.tlVas || 40) * d.driverCount / 1000, Qts: state.qts,
      Qes: Math.max(state.tlQes || state.qts * 1.1, state.qts * 1.01), Re: state.tlRe || 6 };
    const freqs = []; for (let i = 0; i <= 320; i++) freqs.push(16 * Math.pow(400 / 16, i / 320));
    const fieldFreqs = []; for (let i = 0; i < 32; i++) fieldFreqs.push(20 * Math.pow(400 / 20, i / 31));
    const mh = d.mouth.h, mc = state.ventloc === 'front' ? d.t + mh / 2 : state.ventloc === 'rear' ? d.t + 6 + mh / 2 : d.lastLaneCenterFromFront + d.t;
    const box = { D: d.dext, H: d.hext, W: d.wext, drivers: drivers.map(o => ({ y: o.y + d.t, dia: o.dia })), mouth: { face: state.ventloc, c: mc, len: mh, w: d.mouth.w } };
    const bemFreqs = []; for (let i = 0; i < 48; i++) bemFreqs.push(20 * Math.pow(400 / 20, i / 47));
    const hz = { 20: 40, 10: 30, 6: 20 }[h];
    // keep the BEM mesh near 350 panels so a large box does not take minutes
    const area = (2 * box.D * box.H + box.W * box.H + box.W * box.D) / 1e6, size = Math.max(0.045, Math.sqrt(area / 350));
    let P = 10; try { P = (d.L && d.L.P) || (state.power > 0 ? state.power : 10); } catch (e) {}
    return { meta: { P, Re: t.Re, Sd: t.Sd, Am: d.mouth.h * d.mouth.w / 1e6 }, dim, box, size, G, h, t, c: C_SOUND / 1000, one: computeResponseCurve(d), o: { freqs, fieldFreqs, bemFreqs, hz, resist: +q('r').value || 0, c: C_SOUND / 1000, T: 0.8 } };
  }
  // open baffle: no inside to mesh, so the driver runs as in free air and boundary elements radiate both faces
  // the open baffle keeps only Fs, Qts and Sd: take the rest from the same woofer on a box design
  function obDriver(s0) {
    const s = s0 || GT.ob.s, same = x => x && Math.abs(x.Fs - s.Fs) < 0.05 && Math.abs(x.Qts - s.Qts) < 0.005 && x.Vas > 0;
    const o = [window.tlLibDriver, GT.sealed.s, GT.ported.s].find(x => same(x) && Math.abs((x.Sd || s.Sd) - s.Sd) < 0.02 * s.Sd) || obGuess(s);   // v0.475 never another driver's values
    const r = Object.assign({}, s); ['Vas', 'Re', 'Qes', 'Le', 'Pe'].forEach(k => { if (!(r[k] > 0)) delete r[k]; });   // v0.471 a value the driver does not give is worked out, not taken as nought
    return Object.assign({ Vas: o.Vas, Re: o.Re }, o.Qes > 0 ? { Qes: o.Qes } : {}, r);
  }
  function obInputs() {
    const s = obDriver(), d = GT.ob.d, N = d.N || 1, C = C_SOUND / 1000, RHO = 1.204, Re = (s.Re || 6) / N, Sd = s.Sd * N / 1e4, P = 10;
    const drv = tl2dDriver({ Sd, Fs: s.Fs, Vas: s.Vas * N / 1000, Qts: s.Qts, Qes: Math.max(s.Qes || s.Qts * 1.1, s.Qts * 1.01), Re }, C); if (d.on) drv.Mms *= d.on.k;   // v0.476 with the air of the baffle
    const th = Math.max(s.t || 25, 40), dia = 2 * Math.sqrt(s.Sd * 100 / Math.PI), ys = d.ys && d.ys.length ? d.ys : [d.yC || s.y];
    const motion = f => { const w = 2 * Math.PI * f, a = drv.Rms + drv.Bl * drv.Bl / Re, b = w * drv.Mms - 1 / (w * drv.Cms), m = a * a + b * b; return [drv.Bl / Re * a / m, -drv.Bl / Re * b / m]; };
    const w4 = 2 * Math.PI * 400, ref = RHO * w4 * Sd * (drv.Bl / Re) / Math.hypot(drv.Rms + drv.Bl * drv.Bl / Re, w4 * drv.Mms - 1 / (w4 * drv.Cms)) / (2 * Math.PI);
    const Hb = d.H || s.H, xc = d.xC || 0, G = obSheet(s, d.O, Hb), M = obMesh(G.rows, i => G.wd[i], G.bot, G.ang), big = Math.max(...M.P.map(p => { const v = p.v, l = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0)); return Math.max(l(v[0], v[1]), l(v[0], v[3])); })) / 1000, top = vw('ob') === '2D' ? 2000 : Math.min(2000, Math.max(400, C / (3.5 * big)));   // v0.445 as far as the panels allow, as for the films
    const freqs = [], Z = []; for (let i = 0; i <= 320; i++) { const f = 16 * Math.pow(top / 16, i / 320), u = motion(f); freqs.push(f); Z.push(1 / Math.hypot((1 - drv.Bl * u[0]) / Re, drv.Bl * u[1] / Re)); }
    const qs = []; for (let i = 0; i < 64; i++) { const f = 20 * Math.pow(top / 20, i / 63), u = motion(f), qc = [u[0] * Sd, u[1] * Sd]; qs.push({ f, qc, qm: qc, ref }); }
    const sheet = { quads: M.P.map(p => p.v), base: M.P.map(p => !!p.base), ctr: M.P.map(p => p.c), off: Math.abs(xc) > 1 };
    const two = vw('ob') === '2D', obox = { round: two && d.De > 0 ? lsdXS.roundOB(s, d) : undefined, D: th, H: Hb, W: s.W, sheet, drivers: ys.map(y => ({ x: xc, y, dia })), mouth: { face: 'rear', c: ys[0], len: dia, w: dia } };
    const area = (2 * th * s.H + s.W * s.H + s.W * th) / 1e6;
    return { dim: two ? '2D' : '3D', ob: { qs, Z, freqs }, box: obox, size: Math.max(0.045, Math.sqrt(area / 350)), c: C, G: {}, one: d.curve.map(p => Array.isArray(p) ? { f: p[0], db: p[1] } : p), o: { freqs }, meta: { P, Re, Sd, Am: 0 } };
  }
  window.tlObIn = obInputs; window.lsdObDrv = obDriver;
  // a panel: film, frame 40 mm wide and the air on both sides
  function filmInputs(t) {
    const s = GT[t].s, d = GT[t].d, C = C_SOUND / 1000, A = s.W * s.H / 1e6, b = 40, W = s.W + 2 * b, H = s.H + 2 * b, m = t === 'esl' ? d.sig : (d.mFilm + d.mTrace) / A, air = t === 'esl' ? d.mAir : d.M / A - m, Qr = t === 'esl' ? 2 : 1.5, w0 = 2 * Math.PI * d.f0;
    const ny = Math.max(12, Math.min(36, 2 * Math.round(6 * H / W))), th = k => H * (1 - Math.cos(Math.PI * (k + 0.5) / (ny + 1))) / 2, rows = Array.from({ length: ny + 1 }, (_, k) => ({ y: th(k), hw: W / 2 })); rows.forEach((r, k) => { if (k < ny) r.tc = (th(k + 0.5) - r.y) / (rows[k + 1].y - r.y); });
    const M = obMesh(rows, () => 0, 0, 0), big = Math.max(...M.P.map(p => Math.max(p.v[1][0] - p.v[0][0], p.v[3][1] - p.v[0][1]))) / 1000, top = Math.min(2000, Math.max(300, C / (3.5 * big))), qs = Array.from({ length: 44 }, (_, i) => ({ f: 20 * Math.pow(top / 20, i / 43), qc: [0, 0], qm: [0, 0], ref: 20e-6 }));
    const two = vw(t) === '2D', film = { p: t === 'esl' ? d.p / Math.SQRT2 : d.BL * (s.V / d.Re) / A, m, k: (m + air) * w0 * w0, r: (m + air) * w0 / Qr }, q2 = two ? Array.from({ length: 50 }, (_, i) => ({ f: 20 * Math.pow(100, i / 49), qc: [0, 0], qm: [0, 0], ref: 20e-6 })) : qs;
    return { dim: two ? '2D' : '3D', ob: { qs: q2, Z: [], freqs: [] }, box: { round: two ? lsdXS.roundFilm(s, film) : undefined, D: 40, H, W, sheet: { quads: M.P.map(p => p.v), base: M.P.map(() => true), ctr: M.P.map(p => p.c) }, move: { w: s.W, y0: b, y1: b + s.H }, film }, size: 0.05, c: C, G: {}, one: [], o: { freqs: [] }, meta: { P: 1, Re: 1, Sd: A, Am: 0 } };
  }
  window.lsdFilmIn = filmInputs;
  // the solved curve for the panel graphs, only while it belongs to the design on screen
  window.lsdFilm3D = t => { try { return curTab() === t && vw() !== '1D' && R[t] && !R[t].xs && R[t].view === vw() ? { dim: vw(), d: R[t].r.bem.out.map(o => [o.f, o.db[0] + gDb(filmNear(GT[t].s, o.f))]), ok: solved() } : null; } catch (e) { return null; } };
  const PORT_IN = { '2D': 0.6, '3D': 0.85 }; window.lsdPortIn = PORT_IN;   // the box end of the port: the solver finds this air mass itself, so it comes off the port's length (in port radii)
  // what is being solved, in one word for the button
  const stage = t => /the front,/.test(t) ? 'Front' : /preparing/.test(t) ? 'Starting' : /baffle/.test(t) ? 'Baffle' : /in the line/.test(t) ? 'Line' : /panel/.test(t) ? 'Panel' : /horn/.test(t) ? 'Horn' : /box|air inside/.test(t) ? 'Box' : 'Solving';
  // how the last solve ended, while that is still about the design on the screen: stopped, or failed with its reason
  const ended = (how, msg) => { const g = window.lsdSolving; window.lsdSolveEnd = { how, msg: msg || '', stage: g ? g.stage : '', pct: g && g.pct > 0 ? Math.round(g.pct) : 0, tab: window.appTab, dim: view, key: key(FLOW.spk) }; };
  window.lsdSolveLast = () => { const e = window.lsdSolveEnd; if (!e) return null; if (window.lsdSolving || e.dim !== view || e.key !== key(FLOW.spk)) return window.lsdSolveEnd = null; return e; };
  window.lsdSolveStop = () => { const O = window.lsdOpt2; if (O && O.busy) { try { optCancel(); } catch (e) { lsdLog('cancel', e); } if (O.busy) O.stop(); } cancel(); };
  const card = document.createElement('div'); card.id = 'p2d-busy'; card.setAttribute('role', 'status');
  card.style.cssText = 'display:none;position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);pointer-events:none';   // v0.517 the Solve button shows it; this stays for screen readers
  card.innerHTML = '<b id="p2d-bt"></b><div id="p2d-bb" role="progressbar" aria-valuemin="0" aria-valuemax="100" style="height:8px;margin:7px 0;border-radius:4px;background:#333944;overflow:hidden"><div id="p2d-bf" style="height:100%;width:0;background:#5fb0b7;transition:width .2s"></div></div><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span id="p2d-bs"></span><button class="btn" id="p2d-bx" tabindex="-1" style="flex:none;width:auto;padding:3px 10px;color:#eef1f4">Cancel</button></div>';
  document.body.appendChild(card); const cq = id => card.querySelector('#p2d-' + id);   // v0.531 on the page itself, never inside a view: a view that is drawn afresh took it away, and the next solve hung on it
  let tick = null, t0 = 0, pct = null;
  const secs = () => { cq('bs').textContent = (pct == null ? '' : pct + '% · ') + Math.round((performance.now() - t0) / 1000) + ' s so far'; };
  function load(title, frac, cancel = true) {
    window.lsdSolving = title == null ? null : { dim: /\b2D\b/.test(title) ? '2D' : '3D', pct: frac == null ? null : frac * 100, stage: stage(title), title };
    if (title != null) window.lsdSolveEnd = null; if (window.lsdRun) lsdRun.sync();
    if (window.lsdPolar && lsdPolar.line) document.querySelectorAll('.og-miss').forEach(el => { try { lsdPolar.line(el); } catch (e) { lsdLog('solve message', e); } });   // a message under a graph never stops a solve
    if (title == null) { card.style.display = 'none'; clearInterval(tick); tick = null; return; }
    if (!tick) { t0 = performance.now(); tick = setInterval(secs, 500); card.style.display = 'block'; }
    pct = frac == null ? null : Math.round(frac * 100);
    cq('bt').textContent = title; cq('bf').style.width = (pct == null ? 100 : pct) + '%'; cq('bf').style.opacity = pct == null ? 0.35 : 1;
    if (pct == null) cq('bb').removeAttribute('aria-valuenow'); else cq('bb').setAttribute('aria-valuenow', pct);
    cq('bx').style.display = cancel ? '' : 'none'; secs();
  }
  function stop(msg) { if (msg && window.lsdSolving && !/^(Solved|Cancelled)/.test(msg)) ended('failed', msg); load(null); if (worker) worker.terminate(); worker = null; q('run').disabled = false; q('stop').disabled = true; if (msg) q('msg').textContent = msg; }
  function job(m, progress) {
    if (m.ob) { const bem = (m.box.round ? tlRound : tlRadiate)(m.box, m.ob.qs, { c: m.c, size: m.size, onProgress: x => progress(x, 'Outside (BEM)') }); return { r: { bem, q: m.ob.qs, Z: m.ob.Z, freqs: m.ob.freqs, fields: [] }, g: { nx: 0, ny: 0 } }; }
    const g = tl2dGrid(m.G, m.h);   // the older slice and brick solvers: kept as a second opinion for the checks
    if (!g.cells.length || (!g.open.length && m.G.vent !== 'none')) return { error: 'The slice has no ' + (g.cells.length ? 'mouth' : 'driver opening') + '. Choose a finer cell size.' };
    const drv = tl2dDriver(m.t, m.c), opt = Object.assign(m.o, { onProgress: x => progress(x, 'Inside') });
    const r = m.dim === '3D' ? tl3dSolve(m.G, drv, Object.assign(opt, { grid: g })) : tl2dSolve(g, drv, opt);
    r.bem = tlRadiate(m.box, r.q, { c: m.c, size: m.size, onProgress: x => progress(x, 'Outside (BEM)') });
    return { r, g: { nx: g.nx, ny: g.ny, width: g.width } };
  }
  function run(t = curTab()) {
    if (window.lsdOpt2 && lsdOpt2.busy) return;
    stop();
    if (!solvable(t)) return; xfail = '';
    if (view === '1D') { view = dim; store('lsd-solver', view); }
    if (isX(t)) { let snap = key(t); const mine = vw(), W = worker = { terminate: () => XS.stop() }; running = t; q('run').disabled = true; q('stop').disabled = false; load(mine + ': preparing', null); paintBox();
      const bad = e => { if (worker !== W) return; failed = snap; xfail = 'Solve failed: ' + (e && e.message || e); stop(xfail); refreshUI(); };
      setTimeout(() => { if (worker !== W) return; let p; snap = key(t); try { p = lsdSys.guard(t + ' solver input', () => XS.solve(t, mine, x => { if (worker === W) load(mine + ': ' + XS.say(t), x); })); } catch (e) { return bad(e); }
        p.then(d => { if (worker !== W) return; const msg = `Solved ${mine}: ${d.n} panels, to ${(d.top / 1000).toFixed(1)} kHz, in ${(d.ms / 1000).toFixed(1)} s.${d.note ? ' ' + d.note[0].toUpperCase() + d.note.slice(1) + '.' : ''}`; R[t] = { r: { spl: null, Z: [], freqs: [], q: [], bem: { out: [] }, fields: [] }, xs: true, d, snap, view: mine, meta: {}, msg }; keepR(t, R[t]); stop(msg); refreshUI(); feed(); if (t === home1() && frDue()) front(); }, bad); }, 30); return; }
    let inp; try { inp = JSON.parse(JSON.stringify(lsdSys.guard(t + ' solver input', () => t === 'tl' ? tlInputs() : t === 'ob' ? obInputs() : filmInputs(t)))); } catch (e) { failed = key(t); q('msg').textContent = 'Could not read this design: ' + e.message; box.querySelector('#p2d-note').textContent = q('msg').textContent; return; }
    const started = performance.now(), snap = key(t), mine = vw(); running = t;
    const finish = m => {
      if (m.error) { failed = snap; stop(m.error); refreshUI(); return; }
      result = { ...m.r, g: m.g, one: inp.one, freqs: inp.o.freqs, dim: inp.dim };
      window.__p2d = result;
      const msg = inp.ob ? `Solved ${inp.dim}: ${m.r.bem.panels} BEM panels, in ${((performance.now() - started) / 1000).toFixed(1)} s.` : `Solved ${inp.dim}: ${m.r.cells ? m.r.cells + ' cells' : m.r.nodes ? m.r.nodes + ' FEM nodes' : m.g.nx + '×' + m.g.ny + ' cells'}, ${m.r.bem.panels} BEM panels, in ${((performance.now() - started) / 1000).toFixed(1)} s.`;
      R[t] = { r: result, snap, view: mine, meta: inp.meta, msg }; keepR(t, R[t]);
      stop(msg); q('frd').disabled = q('zma').disabled = false; if (t === 'tl') { draw(); R[t].drawn = true; } if (inp.box.film) gRefresh(GT[t]); refreshUI(); feed(); if (t === home1() && frDue()) front();
    };
    if (t === 'tl') { const W = worker = { terminate: () => XS.stop() }; running = t; q('run').disabled = true; q('stop').disabled = false; load(mine + ': preparing', null); paintBox();
      XS.lineSolve(inp, x => { if (worker === W) load(mine + ': the air in the line and round the box', x); }).then(m => { if (worker === W) finish(m); }, e => { if (worker !== W) return; failed = snap; xfail = 'Solve failed: ' + (e && e.message || e); stop(xfail); refreshUI(); }); return; }
    const { one, meta, ...send } = inp;
    const here = () => { worker = null; q('msg').textContent = 'Solving here; the window will pause until it finishes…';
      load('Solving here; the page will pause', null, false);
      setTimeout(() => { try { finish(job(send, () => {})); } catch (e) { failed = snap; stop('Solve failed: ' + e.message); } }, 60); };
    q('run').disabled = true; q('msg').textContent = 'Solving…'; load(`Solving ${inp.dim}: preparing`, null);
    try {
      const src = document.getElementById('p2d-core').textContent + ';' + (send.box && send.box.round ? document.getElementById('wb-core').textContent + ';' : '') + job.toString() + ';onmessage=e=>postMessage(job(e.data,(x,stage)=>postMessage({progress:x,stage})))';
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    } catch (e) { return here(); }
    q('stop').disabled = false;
    worker.onerror = () => { if (worker) worker.terminate(); q('stop').disabled = true; here(); };
    worker.onmessage = e => { const m = e.data; if (m.progress != null) { q('msg').textContent = `${m.stage}… ${Math.round(m.progress * 100)}%`; load(inp.ob ? (inp.dim + (inp.box.film ? ': around the panel' : ': around the baffle')) : m.stage === 'Inside' ? `${inp.dim} step 1 of ${frWant() ? 3 : 2}: inside the box` : `${inp.dim} step 2 of ${frWant() ? 3 : 2}: outside the box`, m.progress); } else finish(m); };
    worker.postMessage(send); paintBox();
  }
  // v0.455 one design tried off the screen: the same solve as SOLVE, on a copy, with the tab put back at once. Gives level against frequency.
  let tried = null, halt = null; const trySolve = async (t, o, d, prog) => { const T = t === 'tl' ? null : GT[t], s0 = T ? T.s : JSON.stringify(state), d0 = T && T.d, v0 = view; let p, inp = null;
    try { if (T) { T.s = Object.assign({}, s0, o); T.d = T.compute(T.s); if (!T.d || T.d.ok === false) throw new Error('that size does not fit'); } else Object.assign(state, o); view = d; if (isX(t)) p = XS.solve(t, d, prog); else { inp = JSON.parse(JSON.stringify(t === 'tl' ? tlInputs() : obInputs())); if (t === 'tl') p = XS.lineSolve(inp, prog); } }
    finally { view = v0; if (T) { T.s = s0; T.d = d0; } else { const k = JSON.parse(s0); Object.keys(state).forEach(q => { if (!(q in k)) delete state[q]; }); Object.assign(state, k); } }
    if (t === 'ob') { const { one, meta, ...send } = inp; p = new Promise((ok, no) => { const src = document.getElementById('p2d-core').textContent + ';' + (send.box && send.box.round ? document.getElementById('wb-core').textContent + ';' : '') + job.toString() + ';onmessage=e=>postMessage(job(e.data,(x,stage)=>postMessage({progress:x,stage})))', W = tried = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); W.onerror = e => no(new Error(e.message || 'the solve stopped')); W.onmessage = e => { const m = e.data; if (m.progress != null) { if (prog) prog(m.progress); return; } W.terminate(); tried = null; m.error ? no(new Error(m.error)) : ok(m); }; W.postMessage(send); }); }
    const m = await Promise.race([p, new Promise((_, no) => { halt = no; })]); if (isX(t)) return (m.C.resp || m.C.curve).map(q => [q[0], q[1]]); return t === 'tl' ? m.r.spl.map((v, i) => [inp.o.freqs[i], v]) : m.r.bem.out.map(q => [q.f, q.db[0]]); };
  window.lsdTry = { solve: trySolve, stop: () => { XS.stop(); if (tried) { tried.terminate(); tried = null; } if (halt) halt(new Error('stopped')); }, dim: () => vw(), can: t => solvable(t) && (t === 'tl' || t === 'ob' || isX(t)), now: () => run(), get busy() { return !!worker; } };
  function plot(W, H) {
    const r = result, end = r.bem.out[r.bem.out.length - 1].f, top = end > 1100 ? 2000 : end > 450 ? 1000 : 400, X = f => 30 + (W - 38) * Math.log(Math.min(f, top) / 16) / Math.log(top / 16), Y = db => 8 + (H - 30) * (9 - Math.max(-30, Math.min(9, db))) / 39;
    const zmax = Math.max(...r.Z) * 1.1, path = (f, v, y) => f.map((x, i) => (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + y(v[i]).toFixed(1)).join(' ');
    let s = '';
    for (const db of [6, 0, -6, -12, -18, -24, -30]) s += `<path d="M30 ${Y(db)}H${W - 8}" stroke="#8884" fill="none"/><text class="fq-axis-text" x="2" y="${Y(db) + 3}">${db}</text>`;
    for (const f of [20, 50, 100, 200].concat(top > 400 ? [500, 1000] : [400], top > 1000 ? [2000] : [])) s += `<text class="fq-axis-text" x="${X(f)}" y="${H - 10}" text-anchor="${f === top ? 'end' : 'middle'}">${f >= 1000 ? f / 1000 + 'k' : f}</text>`;
    s += `<path d="${path(r.one.filter(p => p.f >= 16 && p.f <= top).map(p => p.f), r.one.filter(p => p.f >= 16 && p.f <= top).map(p => p.db), Y)}" fill="none" stroke="#999" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    if (r.spl) s += `<path d="${path(r.freqs, r.spl, Y)}" fill="none" stroke="#e8833a" stroke-width="2"/>`;
    s += `<path d="${path(r.bem.out.map(o => o.f), r.bem.out.map(o => o.db[0]), Y)}" fill="none" stroke="#5cc46a" stroke-width="2"/>`;
    s += `<path d="${path(r.freqs, r.Z, z => H - 22 - (H - 100) * z / zmax)}" fill="none" stroke="#4a9fd8" stroke-width="1"/>`;
    return s;
  }
  function draw() {
    const r = result, zmax = Math.max(...r.Z) * 1.1;
    q('leg').textContent = `Orange: all the bass, solved in ${r.dim}. Green: straight ahead in open air, with the edges of the box. Grey dashed: 1D. Blue: impedance, peak ${(zmax / 1.1).toFixed(0)} Ω.`;
    // agreement check: first frequency where 1D and 2D differ by more than 3 dB
    const at = f => r.spl[r.freqs.findIndex(x => x >= f - 1e-9)], split = r.one.find(p => p.f >= 20 && p.f <= 400 && Math.abs(at(p.f) - p.db) > 3);
    q('leg').textContent += split ? ` 1D and ${r.dim} agree within 3 dB from 20 Hz to about ${split.f.toFixed(0)} Hz.` : ` 1D and ${r.dim} agree within 3 dB from 20 to 400 Hz.`;
    q('svg').innerHTML = plot(320, 180); q('svg').style.display = q('map').style.display = 'block';
    q('f').max = r.fields.length - 1; map(); polar();
  }
  function polar() {
    const r = result, fr = r.fieldFreqs[+q('f').value], o = r.bem.out.reduce((a, b) => Math.abs(b.f - fr) < Math.abs(a.f - fr) ? b : a);
    const R = a => 70 * Math.max(0, 1 + (o.db[a] - o.db[0]) / 30), pt = (a, side) => { const t = r.bem.angles[a] * Math.PI / 180; return (90 + side * R(a) * Math.sin(t)).toFixed(1) + ' ' + (90 - R(a) * Math.cos(t)).toFixed(1); };
    const half = side => r.bem.angles.map((_, a) => (a ? 'L' : 'M') + pt(a, side)).join(' ');
    q('polar').innerHTML = [70, 46.7, 23.3].map(c => `<circle cx="90" cy="90" r="${c}" fill="none" stroke="#8884"/>`).join('') + `<path d="${half(1)}" fill="none" stroke="#5cc46a" stroke-width="2"/><path d="${half(-1)}" fill="none" stroke="#5cc46a" stroke-width="2"/><text class="fq-axis-text" x="90" y="14" text-anchor="middle">front</text>`;
    q('pt').textContent = `Outside, top view at ${o.f.toFixed(0)} Hz. Rings are 10 dB apart. Back is ${(o.db[o.db.length - 1] - o.db[0]).toFixed(1)} dB from front.`;
  }
  function map() {
    const r = result, n = +q('f').value, F = r.fields[n], { nx, ny, width } = r.g, cv = document.createElement('canvas'); cv.width = nx; cv.height = ny;
    const cx = cv.getContext('2d'), im = cx.createImageData(nx, ny), max = Math.max(...F) || 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = j * nx + i, o = ((ny - 1 - j) * nx + i) * 4, v = F[c] / max;
      const col = width[c] ? [255 * Math.min(1, v * 1.6), 255 * Math.max(0, v * 1.6 - 0.6), 255 * (v < 0.5 ? v : Math.max(0, 1 - v))] : [154, 161, 171];
      im.data.set([col[0], col[1], col[2], 255], o); }
    cx.putImageData(im, 0, 0); q('cv').src = cv.toDataURL(); q('fv').textContent = r.fieldFreqs[n].toFixed(1) + ' Hz';
  }
  function save(ext, mag, ph) {
    const head = `* Loudspeaker Designer ${result.dim} solver (beta), not validated against measurement. freq(Hz) ${ext === 'frd' ? 'dB(relative)' : 'ohm'} phase(deg)\n`;
    lsdSave('LSD-' + result.dim + '.' + ext, head + result.freqs.map((f, i) => `${f.toFixed(3)} ${mag[i].toFixed(3)} ${ph[i].toFixed(2)}`).join('\n'), q(ext));
  }
  const cancel = () => { const g = window.lsdSolving, fr = FR.busy || !!(g && g.stage === 'Front'), each = (...L) => L.forEach(f => { try { f(); } catch (e) { lsdLog('cancel', e); } }); frRun++;   // v0.531 every step on its own: whatever a stalled solve left behind, the screen is free afterwards
    each(() => { if (g) ended('stopped'); }, () => { if (fr) { const q = FR.geo(); frFail = q ? FR.key(q) : ''; } else failed = key(); }, () => FR.stop(), () => { if (worker) worker.terminate(); }); worker = null; window.lsdSolving = null; each(() => load(null)); clearInterval(tick); tick = null;
    each(() => { if (!fr) stop('Cancelled.'); }, () => lsdGpu.paint(), refreshUI, () => { if (fr && curTab() === 'xo') gRefresh(GT.xo); }); }; q('bx').onclick = cancel; q('run').onclick = () => { failed = ''; run(); }; q('stop').onclick = cancel; q('f').oninput = () => { map(); polar(); };
  q('frd').onclick = () => save('frd', result.spl, result.phase); q('zma').onclick = () => save('zma', result.Z, result.zphase);
  function notes() {
    const w = [];
    if ((state.tilt || 0) > 0) w.push('Lean is not modelled: the box is solved upright. Set lean to 0 to compare like with like.');
    const t = w.join(' '); if (q('warn').textContent !== t) q('warn').textContent = t;
  }
  TL_GUIDE += `<h4>3D graphics (v0.529)</h4><p>Settings, General, <b>3D graphics</b> sets how sharp the model is drawn: Low, Medium, High or Auto. Auto is sharp at rest, a little softer while you turn the model, and lower still on a device that cannot keep up. It changes the picture only, never a result, a cut list or an export, and each device keeps its own.</p><h4>Settings and the graphics card (v0.425)</h4><p>The app always opens in 1D (v0.528); press 2D or 3D when you want a solve. While a solve or an Optimise you started runs, the page is covered: the circle shows the share done, or turns where that is not known, and Cancel stops it. Work the app starts by itself shows on the Solve button. The last step on the left strip is <b>Settings</b>. It holds <b>General</b> (units and dark or light theme), <b>Display</b>, <b>Solver</b> (transmission line: cell size and extra lining resistance) and <b>Graphics card</b>. The AI provider is in the LSD menu, <b>AI Settings</b>. <b>Use the graphics card</b> lets the 3D solve of the speaker's front run on it. <b>Look again</b> searches for the card, <b>Test it</b> times it against the processor and compares the answers. With two graphics chips, <b>Which card</b> asks for the fastest or the low-power one; the browser decides. Without a usable card the processor does the same work to a lower top frequency.</p><p><b>Solve the front in 3D when a graph needs it</b> (v0.514): pick <b>3D</b> on the solver bar and press <b>Solve</b>. That solves the box and the bass, and on sealed and ported boxes the sound all round. The front, each driver from 20 Hz to 20 kHz, is solved when you open something that uses it: the <b>Crossover</b> and its parts on every type, and <b>In room</b>, <b>Directivity</b>, <b>Off-axis</b>, <b>Polar</b> and <b>Balloon</b> on transmission lines and open baffles. Until then those use the quick edge estimate or say that they wait. <b>Use the 3D result in the curves</b> puts it in the crossover and the box response in place of the quick edge estimate, until the front changes. <b>Off-axis</b> beside the graph shows the level at every angle, with the drivers added through their crossover.</p><h4>2D and 3D solvers (beta)</h4><p>While it solves, the Solve button is the progress bar: it fills up and names what is being solved, such as <b>Box 12%</b> or <b>Front 63%</b>. <b>×</b> stops it. A stopped solve keeps its fill in orange, a failed one turns red with the reason under it, and a finished one is green. On the bar above <b>Optimise</b>, pick <b>2D</b> or <b>3D</b> and press <b>Solve</b> (grey until solved, green after), or switch on <b>Auto-solve</b>. Every design works in all three. <b>1D</b> brings back the normal graph. The switches at the left of every graph turn response, group delay, phase, impedance, cone travel and port air speed on or off. The woofer you choose on one design is carried to the others. Field maps, polar plot and export are under <b>Enclosure</b>. 2D is a slice through depth and height; 3D adds the waves across the width. Both take a few seconds, read your <b>Stuffing</b> settings, and solve the sound outside the box at the same time, so the green curve includes the edges of the box (v0.444). Orange is the same result for a cone and mouth on a half space; grey dashed is the 1D line model. Save FRD or ZMA to use a result elsewhere. These results have not been checked against measurement.</p>`;
  const FRMATHS = `<h4>The front from 20 Hz to 20 kHz (v0.425)</h4><p>Boundary elements on the outside of the box: the pressure equation plus j/k times its slope equation (Burton and Miller, 1971), which has one answer at every frequency, also where the inside of the box would resonate. Flat four-sided panels, about 6 to the wavelength until the panel limit (14 000 on a graphics card, 1 700 on the processor, on half the box when the drivers are in the middle), then fewer: the processor stops at the frequency where 3 are left, the graphics card goes on to 20 kHz. On a wide open baffle that left 1.8 to the wavelength at 20 kHz, on our 2-way 2.6. Against a finer mesh the open baffle was within about 0.35 dB up to 16 kHz and up to 1.5 dB out at 20 kHz, off to the side. The panels grow towards the back. It runs when an open graph uses it, not with every solve (v0.514): on one test computer it was 26 to 99 % of the time of a first 3D solve. The self term of the slope equation uses the exact value for a flat rectangle. The equations are solved by GMRES to 0.1 % without storing the matrix. Result for each driver: its sound straight ahead divided by the same flat piston in an endless wall, so &minus;6 dB in the deep bass. Checked against the exact field of a source inside the box: within about 0.6 dB. Not included: the drivers' frames, the tweeter waveguide, box shapes other than a rectangle, and drivers on the sides or back. The front roundover is a true quarter round. Copies of a driver count as standing where the first one is.</p>`, FRGUIDE = `<h4>Settings and the graphics card (v0.425)</h4><p>The last step on the left strip is <b>Settings</b>. It holds <b>General</b> (units and dark or light theme), <b>Display</b>, <b>Solver</b> (transmission line: cell size and extra lining resistance) and <b>Graphics card</b>. The AI provider is in the LSD menu, <b>AI Settings</b>. <b>Use the graphics card</b> lets the 3D solve of the speaker's front run on it. <b>Look again</b> searches for the card, <b>Test it</b> times it against the processor and compares the answers. With two graphics chips, <b>Which card</b> asks for the fastest or the low-power one; the browser decides. Without a usable card the processor does the same work to a lower top frequency.</p><p><b>Solve the front in 3D when a graph needs it</b> (v0.514): pick <b>3D</b> on the solver bar and press <b>Solve</b>. That solves the box and the bass, and on sealed and ported boxes the sound all round. The front, each driver from 20 Hz to 20 kHz, is solved when you open something that uses it: the <b>Crossover</b> and its parts on every type, and <b>In room</b>, <b>Directivity</b>, <b>Off-axis</b>, <b>Polar</b> and <b>Balloon</b> on transmission lines and open baffles. Until then those use the quick edge estimate or say that they wait. <b>Use the 3D result in the curves</b> puts it in the crossover and the box response in place of the quick edge estimate, until the front changes. <b>Off-axis</b> beside the graph shows the level at every angle, with the drivers added through their crossover.</p>`;
  TL_GUIDE += '<h4>Optimise with the solver on 2D or 3D (v0.455)</h4><ul><li>Optimise first does its quick checks, then solves small changes to the line start, the driver height and the stuffing one by one, up to 16 of them. The button turns to <b>Stop</b>.</li><li>The line under the button says what changed and by how much. <b>Undo</b> brings your first design back. On 1D it stays quick and makes no solves.</li></ul>';
  TL_GUIDE += '<h4>Polar views and the balloon (v0.456)</h4><ul><li>The graph has <b>In room</b>, <b>Directivity</b>, <b>Off-axis</b>, <b>Polar</b> and <b>Balloon</b> switches, and <b>Balloon</b> beside the view buttons puts the sound in every direction on the 3D model. In the 2D drawing it is the up and down curve. The switch and its transparency are also in Settings, Display.</li></ul>';
  TL_GUIDE += '<h4>Room for every driver (v0.457)</h4><ul><li>A line is never made shorter than its front needs: every driver on it, stacked with 10 mm between them. When that stretches the lanes, Checks says how far the tuning moves.</li><li>If positions you set by hand overlap, Checks offers <b>Space the drivers apart</b>, which puts them back in the automatic stack.</li></ul>';
  const MATHS = FRMATHS + `<h4>Room for every driver (v0.457)</h4><div class="formula">clear height &ge; woofers + &Sigma;(other driver + 10 mm) + 12 mm at the top</div><h4>Sound in every direction (v0.456)</h4><div class="formula">balloon radius = 1 + (level − loudest) / 30 dB</div><p>The far sound is worked out from the solved pressure on the surface in 112 directions, or 182 when the front is not the same left and right, and blended in dB between them.</p><h4>Optimise on solved results (v0.455)</h4><div class="formula">score = evenness (dB) + 2·log₂(F3/40) + 2·log₂(F6/40)
evenness = rms distance of the solved curve from a straight sloping line, from just above F6 up to 300 Hz</div><p>Lower is better, so one octave less bass costs as much as 4 dB of unevenness: our choice, not a standard. A change must gain at least 0.15 to be kept. The line start stays within 0.2 of yours, between 1.0 and 1.6 times the cone. With the solver on 3D the winner must also beat the start in 3D.</p>` + `<h4>The line in 2D and 3D (v0.444)</h4><div class="formula">div( grad p / &rho;' ) + &omega;&sup2; p / K' = 0,   &rho;' = &rho; n (1 &minus; j&delta;),   1/K' = n (1 &minus; j&delta;) / &rho;c&sup2;</div><p>n is how much the fibre slows the sound and &delta; how much it takes out, the same two numbers as the 1D line, for each of the parts of your fill from the closed end to the mouth; plain air has n = 1 and a small &delta; for the folds. An extra lining resistance r adds &minus;jr/&omega; to the density. The air is a grid through depth and height with every divider in place; cells cut by a panel count for the part that is air. <b>3D</b> adds cosine waves across the width, up to the sixth. A complex LDL&prime; band solve gives the pressure at the cone and at the mouth for a unit flow at each.</p><p><b>Outside</b>: boundary elements on the real cabinet, with the cones and the mouth in their places, give the same four pressures and the sound at every angle. <b>Driver</b>: your Thiele/Small set, pushed on by both air spaces; the mouth is a tube as long as the panel is thick. Le is ignored, and the floor and a lean are left out.</p><p><b>Level</b>: 0 dB is the same cone on an infinite baffle at 400 Hz.</p>`;
  const NOTE = `<h4>Solver box and curve switches</h4><p>On the bar above <b>Optimise</b>: <b>1D</b> is the normal instant model. <b>2D</b> and <b>3D</b> solve the shape itself; <b>Solver status</b> in Settings says which solver takes this design, how high it goes and what it leaves out. <b>Solve</b> is grey until the result matches the design, then green; <b>Auto-solve</b> repeats it after a change.</p><p>The switches left of a graph turn response, group delay, phase, impedance, cone travel and port speed on or off. In 1D, sealed, ported and plain 3D-print boxes use the small-signal Thiele/Small model; the crossover shows the summed delay, phase and impedance. Group delay = &minus;d(phase)/d&omega;. Curves a design cannot work out say so. A box high-pass filter is applied to the 1D, 2D and 3D curves alike (impedance is unaffected). The woofer chosen on one design is carried to the others.</p>`;
  const OBNOTE = `<h4>Open baffle: 1D and 3D</h4><p>The 3D solver treats the baffle, wings and base as one thin sheet of dipole panels: each carries the pressure difference between its two sides. The panels push on each other as vortex rings (exact at very low frequency) plus a part that grows with frequency, and only the cone moves. It follows the shaped top, wings, base and a driver set off centre. In the deep bass 1D and 3D agree within about half a dB; higher up 3D is the better one, because 1D counts the edge ray by ray. Both leave out the lean, the board thickness and the floor.</p>`;
  for (const id of ['esl', 'planar']) { const g = GT[id], add = `<h4>3D solve (v0.432)</h4><p>Pick <b>3D</b> on the solver bar and press <b>Solve</b>. The film is a limp sheet pushed evenly over its area; the frame is 40 mm of solid border; both are dipole panels in open air. Film speed = (drive pressure &minus; pressure difference across the film) / (j&omega;&sigma; + r + k/j&omega;), with the pressure difference solved for every panel, so the air load, the sound going round the edge and the beaming come from the shape and not from a formula. k and r give the resonance and Q of the 1D model. The top frequency is where the panels become too coarse, about 3.5 to a wavelength; above it use the 1D curve. The level is the far-field level brought to 1 m. The stators are taken as open, and the floor is left out.</p>`; g.guide += add; const m0 = g.maths; g.maths = (d, s) => m0(d, s) + `<div class="mth">${add}</div>`; }
  for (const id of ['sealed', 'ported', 'ob', 'print', 'xo']) { const g = GT[id]; if (!g) continue; const add = NOTE + (id === 'ob' ? OBNOTE : ''); g.guide += add + (id === 'print' ? '' : FRGUIDE); const m0 = g.maths; g.maths = (d, s) => m0(d, s) + `<div class="mth">${add}</div>` + (id === 'print' ? '' : `<div class="mth">${FRMATHS}</div>`); }
  if (typeof mehMaths === 'function') { const mm = mehMaths; mehMaths = function (r) { mm(r); document.getElementById('meh-mathdrawer-body').insertAdjacentHTML('beforeend', NOTE); }; }
tAdd('Maths','v425.exact','Full-range 3D solver: a sound source hidden inside the box gives the exact level outside it, in front, to the side and behind, also at a frequency where the box itself resonates', ()=>{ const bad = []; let worst = 0;
  [[500, 0], [1130, 0], [1500, 20]].forEach(([f, R])=>{ const m = wbMesh({ W:0.2, H:0.3, D:0.22, R:R/1000 }, 0.03, true), k = 2*Math.PI*f/343, c = [0, 0.05, -0.07], vr = new Float64Array(m.n), vi = new Float64Array(m.n), P = m.P;
    for(let i=0;i<m.n;i++){ const a = i*8, x = P[a] - c[0], y = P[a+1] - c[1], z = P[a+2] - c[2], r = Math.hypot(x, y, z), g = 1/(4*Math.PI*r), gr = Math.cos(k*r)*g, gi = -Math.sin(k*r)*g, cs = (x*P[a+4] + y*P[a+5] + z*P[a+6])/r; vr[i] = (gi/r + k*gr)*cs; vi[i] = -(gr/r - k*gi)*cs; }
    const B = wbRhs(m, k, [vr, vi]), L = wbLocal(m, k), it = wbGm(B, 1e-3, 60); let r = it.next(); while(!r.done) r = it.next(wbAddLocal(m, L, r.value, wbFarSum(m, k, r.value)));
    [[0, 0, 1], [Math.SQRT1_2, 0, Math.SQRT1_2], [1, 0, 0], [0, 0, -1]].forEach(d=>{ const a = wbFar(m, k, r.value.X[0], vr, d, c), b = wbFar(m, k, r.value.X[1], vi, d, c), e = Math.abs(20*Math.log10(Math.hypot(a[0] - b[1], a[1] + b[0])*4*Math.PI)); worst = Math.max(worst, e); if(!(e < 0.6)) bad.push(f + ' Hz: ' + e.toFixed(2) + ' dB off'); }); });
  return res(!bad.length, bad.join('; ') || 'within ' + worst.toFixed(2) + ' dB of the exact answer'); });
tAdd('Maths','v425.step','Full-range 3D solver: a driver on a box is 6 dB down in the deep bass (sound all round) compared with an endless wall, and level with it on average in the treble', ()=>{ const m = wbMesh({ W:0.2, H:0.3, D:0.22, R:0 }, 0.03, true), v = wbDisc(m, 0, 0.04, 0.02), at = f=>{ const k = 2*Math.PI*f/343, L = wbLocal(m, k), it = wbGm(wbRhs(m, k, [v]), 1e-3, 60); let r = it.next(); while(!r.done) r = it.next(wbAddLocal(m, L, r.value, wbFarSum(m, k, r.value))); return 20*Math.log10(Math.hypot(...wbFar(m, k, r.value.X[0], v, [0, 0, 1], [0, 0.04, 0]))*2*Math.PI); };
  const lo = at(30), hi = [1500, 1900, 2300, 2700, 3100].map(at).reduce((a, b)=> a + b, 0)/5; return res(Math.abs(lo + 6.02) < 0.1 && Math.abs(hi) < 2, 'bass ' + lo.toFixed(2) + ' dB, treble average ' + hi.toFixed(1) + ' dB'); });
tAdd('Structure','v425.settings','The left strip ends with Settings (it was Display), which opens General, Display, Amp and Graphics card on every design, and Solver on the transmission line (v0.446)', ()=>{ const keep = window.appTab, back = flowTestKeep(), bad = [], b = wsRail().querySelector('.ws-ri[data-ws="display"]'); if(!b || b.textContent.trim()!=='Settings') bad.push('the last step says ' + (b && b.textContent));
  try{ ['sealed','ported','ob','tl','meh','esl','planar'].forEach(id=>{ if(FLOW.spk==='print') encMaterial('sheets'); flowType(id); wsGo('display'); const sp = flowPane(window.appTab), vis = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> x.getClientRects().length).map(x=> flowTitle(x)); if(vis.join('|')!==(id==='tl' ? 'General|Colours|Data bubbles|3D print|Display|Solver|Amp|Solver status|Graphics card|Processor|Graph' : 'General|Colours|Data bubbles|3D print|Display|Amp|Solver status|Graphics card|Processor|Graph')) bad.push(id + ' shows ' + vis.join(', ')); }); }
  finally{ wsGo('type'); back(); setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'General, Display and Graphics card on seven designs'); }, '#ws-rail');
tAdd('Function','v425.card','Graphics card section: says what it found or why not, the switches work and are remembered, and turning the card off sends the work to the processor', ()=>{ const bad = [], S = lsdGpu.S, k = Object.assign({}, S), sec = document.getElementById('gpu-sec'), say = ()=> document.getElementById('gpu-say').textContent, st = lsdGpu.state;
  try{ lsdGpu.paint(); if(!sec || !say()) bad.push('nothing is said about the card'); const on = document.getElementById('gpu-on'); if(!on.checked) on.click(); lsdGpu.state = 'ready'; lsdGpu.paint(); if(!lsdGpu.ready() || !/^Found/.test(say())) bad.push('a ready card reads "' + say() + '"'); on.click(); if(lsdGpu.ready() || !/processor/.test(say())) bad.push('off reads "' + say() + '"'); on.click(); lsdGpu.state = 'none'; lsdGpu.why = 'Reason.'; lsdGpu.paint(); if(!/Reason/.test(say())) bad.push('no reason given when there is no card'); if(!(JSON.parse(lsdLS.getItem('lsd-gpu')) || {}).on) bad.push('the switch is not remembered'); }
  finally{ Object.assign(S, k); lsdLS.setItem('lsd-gpu', JSON.stringify(S)); lsdGpu.state = st; if(st==='look') lsdGpu.state = 'none'; lsdGpu.paint(); }
  return res(!bad.length, bad.join('; ') || 'found, off, none and remembered'); }, '#gpu-sec');
tAdd('Function','v425.use','The 3D solve of the front feeds the box and crossover curves while the front is as it was solved, not after it changes, and the off-axis map draws it', ()=>{ const bad = [], F = lsdFR, keep = F.data, kt = F.inTest, back = flowTestKeep(), tab = window.appTab, ov = ovlCur, su = lsdGpu.S.use;
  try{ if(FLOW.spk==='print') encMaterial('sheets'); flowType('sealed'); setAppTab('sealed'); flowSetWays(2); const g = F.geo(); if(!g || g.drv.length < 2) return res(false, 'no front found'); const fs = F.freqs(20000), h = F.angles(true), n = h.length + F.vang.length, half = [0.5, 0.1]; F.inTest = true; lsdGpu.S.use = true;
    F.data = { v:1, key:F.key(g), spk:g.spk, W:g.W, H:g.H, D:g.D, R:g.R, sym:true, oy:0, h, eng:'processor', ms:1, n:10, pw:6, fs, drv:g.drv.map(d=> Object.assign({}, d, { H:fs.map(()=> half), A:fs.map(()=> Array.from({ length:n }, (_, i)=> [0.5*Math.cos((i < h.length ? h[i] : F.vang[i - h.length])*Math.PI/360), 0])) })) }; F.stamp++;
    const d = g.drv.find(o=> o.role==='w'), e = bafEdges(g.W, g.H, d.x, d.y, g.R), v = bafH(300, e); if(!e.wb || v[0]!==0.5 || v[1]!==0.1) bad.push('the solved value is not used'); if(bafEdges(g.W + 30, g.H, d.x, d.y, g.R).wb) bad.push('used on a wider front'); if(!F.ok()) bad.push('the solve reads as out of date');
    const M = F.field(); if(!M || !M.L.every(r=> r.every(isFinite))) bad.push('the map has holes'); const cu = Object.assign({}, lsdCurves.on); lsdPolar.open(['omap']); const cv = document.querySelectorAll('#ovl-body canvas'); if(cv.length!==2 || !cv[0].getContext('2d').getImageData(cv[0].width >> 1, cv[0].height >> 1, 1, 1).data[3]) bad.push('the map does not draw: ' + [cv.length, cv[0] && cv[0].width, cv[0] && cv[0].height, document.querySelector('#ovl-body').textContent.slice(0, 160)]); closeOvl(); Object.assign(lsdCurves.on, cu); lsdCurves.refresh();
    lsdGpu.S.use = false; if(bafEdges(g.W, g.H, d.x, d.y, g.R).wb) bad.push('still used with the switch off'); }
  finally{ F.data = keep; F.inTest = kt; lsdGpu.S.use = su; F.stamp++; if(ovlCur && !ov) closeOvl(); back(); setAppTab(tab); }
  return res(!bad.length, bad.join('; ') || 'used, dropped when the front changes, drawn on the map'); });
tAdd('Structure','v425.docs','Maths and Guide describe the full-range 3D solve and the Graphics card section', ()=> res(/Burton/.test(GT.sealed.maths(GT.sealed.d || GT.sealed.compute(GT.sealed.s), GT.sealed.s)) && /Graphics card/.test(GT.sealed.guide) && /Graphics card/.test(TL_GUIDE) && /<b>Off-axis<\/b>/.test(GT.xo.guide), 'sealed, TL and crossover'));
  tAdd('Maths', 'v394.ob', 'Open baffle 3D (boundary elements) agrees in shape with the 1D dipole path model below 100 Hz', () => { setTimeout(() => {}, 0); const i = obInputs(), o = tlRadiate(i.box, i.ob.qs.filter((x, n) => n % 6 === 0 && x.f < 100), { c: i.c, size: i.size }).out, at = f => i.one.reduce((a, b) => Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a).db;
    const diff = o.map(p => p.db[0] - at(p.f)), mid = diff.reduce((a, b) => a + b, 0) / diff.length, worst = Math.max(...diff.map(x => Math.abs(x - mid))); return res(worst < 4, 'shape within ' + worst.toFixed(1) + ' dB, level offset ' + mid.toFixed(1) + ' dB'); });
  tAdd('Maths', 'v394.hp', 'A box high-pass filter lowers the solver curves and cone travel by its own response', () => { const s = { hpf: 40 }, r = withHP({ freqs: [40], spl: [0], phase: [0], bem: { out: [{ f: 40, db: [0] }] }, q: [{ f: 40, qc: [1, 0], qm: [1, 0] }] }, s);
    return res(Math.abs(r.spl[0] + 3.01) < 0.05 && Math.abs(r.bem.out[0].db[0] + 3.01) < 0.05 && Math.abs(r.phase[0] - 90) < 0.5 && Math.abs(r.q[0].qc[0] - 0.7071) < 0.001, r.spl[0].toFixed(2) + ' dB at the corner'); });
  const maths0 = renderMathsPanel;
  renderMathsPanel = function (d) { maths0(d); document.getElementById('mathdrawer-body').insertAdjacentHTML('beforeend', MATHS + window.lsdRearDoc); };
  const duct = (n, m) => { const g = { nx: n, ny: m, hx: 1 / n, hy: 0.2 / m, width: new Float64Array(n * m).fill(0.2), open: [], cells: [], mouthW: 0.2 };
    for (let j = 0; j < m; j++) { g.open.push({ i: n - 1, j, side: 'R' }); g.cells.push(j * n); } return g; };
  const DRV = () => tl2dDriver({ Sd: 0.0133, Fs: 30, Vas: 0.0426, Qts: 0.29, Qes: 0.31, Re: 3.1 });
  const peaks = r => r.Z.map((z, i) => i && i < r.Z.length - 1 && z > r.Z[i - 1] && z > r.Z[i + 1] && z > 5 ? 20 + i / 2 : 0).filter(Boolean);
  const F = Array.from({ length: 241 }, (_, i) => 20 + i / 2), near = (p) => p.length === 2 && Math.abs(p[0] - 25.5) <= 1 && Math.abs(p[1] - 89.5) <= 2;
  tAdd('Maths', 'v394.2d', '2D solver: a 1 m duct with driver and open mouth peaks at 25.5 and 89.5 Hz (exact)', () => { const p = peaks(tl2dSolve(duct(50, 10), DRV(), { freqs: F, T: 0.7 })); return res(near(p), p.join(' / ') + ' Hz'); });
  tAdd('Maths', 'v394.3d', '3D solver (FEM): the same duct gives the same peaks', () => { const p = peaks(tl3dSolve({ wint: 200, drivers: [{ y: 100, dia: 1000 }] }, DRV(), { grid: duct(50, 8), nz: 3, freqs: F, T: 0.7 })); return res(near(p), p.join(' / ') + ' Hz'); });
  tAdd('Maths', 'v394.bem', 'BEM: a small source in a box radiates equally front and back at 25 Hz', () => { const r = tlRadiate({ D: 220, H: 970, W: 276, drivers: [{ y: 600, dia: 150 }], mouth: { face: 'front', c: 60, len: 60, w: 240 } }, [{ f: 25, qc: [-1, 0], qm: [0, 0], ref: 1.204 * 2 * Math.PI * 25 / (4 * Math.PI) }]).out[0].db;
    return res(Math.abs(r[0]) < 0.5 && Math.abs(r[18]) < 0.5, `front ${r[0].toFixed(2)} dB, back ${r[18].toFixed(2)} dB`); });
  tAdd('Structure', 'v394.ui', 'The Solver switch (1D / 2D / 3D) and solver section are present, and Maths and Guide describe them', () => res(!!document.getElementById('p2d-dim') && !!document.getElementById('p2d-busy') && !!document.getElementById('p2d') && /2D and 3D solvers/.test(TL_GUIDE), 'switch, section, guide'), '#p2d-dim');
  let ready = false;
  setTimeout(() => { ready = true; if (WOOF.includes(curTab())) home = curTab(); if (!drvStandIn(curTab())) { shareDrv(curTab(), null); seen[curTab()] = dsig(readDrv(curTab())); shared = readDrv(curTab()); applied[curTab()] = dsig(shared); } refreshUI(); }, 600);
  setInterval(() => {
    if (!ready || (typeof tRunning !== 'undefined' && tRunning)) return;
    notes(); refreshUI();
    const k = key(), now = performance.now(); if (k !== lastKey) { lastKey = k; since = now; }
    const n = next(k, now); if (n === 'front') front(); else if (n) run();
  }, 500);
  const next = (k, now) => { { const w = frWant(); if (w && !frSeen) frAsk = true; if (!w) frAsk = false; frSeen = w; }
    if (frAsk && !worker && !FR.busy && frBox() && !FR.ok() && FR.key(FR.geo()) !== frFail) return 'front';
    if (auto && view !== '1D' && !worker && !FR.busy && solvable() && !solved() && k !== failed && now - since > 1500) return 'box';
    if (auto && lsdGpu.ready() && !lsdGpu.soft && !worker && !FR.busy && frBox() && solved() && !frOk() && FR.key(FR.geo()) !== frFail && now - since > 1500) return 'front';   // by itself only with a real card: on the processor it waits for SOLVE
    return ''; };
  lsdFront.next = next;
})();
