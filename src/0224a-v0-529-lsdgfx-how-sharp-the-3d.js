/* v0.529 lsdGfx: how sharp the 3D views are drawn, and quiet while the model is turned. It changes the picture only: never a sum, a cut list or an export.
   High: always the sharpest. Medium and Low: less sharp, and less again while it moves. Auto: the sharpest at rest, less while it moves, and lower still on a device that cannot keep up.
   busy(): the user is turning or zooming; sums that would hold the page up wait for wait() */
window.lsdGfx = (() => {
  const KEY = 'lsd-gfx', LEVELS = ['low', 'medium', 'high', 'auto'], G = { level: 'auto', step: 0, KEY, LEVELS }, seen = new WeakMap(), STEPS = [1.5, 1.25, 1, 0.75];
  let held = false, turned = false, input = -1e9, last = -1e9, gaps = [], prev = 0, before = 0, rest = -1e9;
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
  // the steps that make a difference on this screen: the same sharpness twice is no step
  G.steps = d => STEPS.map(v => Math.min(v, d)).filter((v, i, L) => !i || v < L[i - 1]);
  // pixels drawn per screen point, at rest and while the view moves
  G.ratio = (level, moving, d, step) => level === 'high' ? d : level === 'medium' ? Math.min(d, moving ? 1 : 1.5) : level === 'low' ? Math.min(d, moving ? 0.75 : 1) : moving ? G.steps(d)[Math.min(step || 0, G.steps(d).length - 1)] : d;
  // Auto, after a stretch of moving frames (ms between them): the next step. ms0: how it went at the sharpest step. A device that is no faster at the last step is held up by something else, so the sharpness comes back
  G.decide = (step, n, ms, ms0) => ms > 21 ? step < n - 1 ? step + 1 : ms0 && ms > 0.9 * ms0 ? 0 : step : step;
  G.still = () => G.level === 'low' || (G.level === 'auto' && G.step > 0 && G.step >= G.steps(dpr()).length - 1);   // the woofer keeps still where drawing is slow
  const med = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
  const now = () => performance.now(), pulled = () => (typeof BXD !== 'undefined' && BXD.on) || (typeof DRG !== 'undefined' && DRG.on);
  const judge = t => { if (gaps.length < 16) return; const ms = med(gaps), n = G.steps(dpr()).length; gaps = []; if (G.level !== 'auto' || t < rest) return; if (!G.step) before = ms;
    const to = G.decide(G.step, n, ms, before); if (to < G.step) rest = t + 60000; G.step = to; };
  // called once a frame, before drawing
  G.frame = (ren, ctl, cam) => { const t = now(); let s = seen.get(ren);
    if (!s) { seen.set(ren, s = { p: cam.position.clone(), q: ctl.target.clone(), mv: false }); ctl.addEventListener('start', () => { held = true; turned = false; input = now(); }); ctl.addEventListener('end', () => { held = false; input = now(); }); }
    const d = cam.position.distanceTo(s.p) + ctl.target.distanceTo(s.q), moved = d > (held ? 4e-4 : 3e-3) * cam.position.distanceTo(ctl.target) && (held || t - input < 1500); s.p.copy(cam.position); s.q.copy(ctl.target);
    if (moved) { last = t; turned = true; }
    const mv = t - last < 180 || !!pulled(); if (mv && s.mv && moved && t - prev < 250) gaps.push(t - prev); else if (!mv) gaps = []; prev = t; s.mv = mv; judge(t);
    const r = G.ratio(G.level, mv, dpr(), G.step); if (Math.abs(ren.getPixelRatio() - r) > 0.01) ren.setPixelRatio(r); return mv; };
  G.busy = () => !(typeof tRunning !== 'undefined' && tRunning && !G.inTest) && ((held && turned) || now() - last < 250);
  G.wait = v => G.busy() ? new Promise(ok => { const h = setInterval(() => { if (!G.busy()) { clearInterval(h); ok(v); } }, 60); }) : v;
  ['pointerup', 'pointercancel', 'blur'].forEach(n => window.addEventListener(n, () => { held = false; }, true));   // a finger that left the page
  G.set = v => { G.level = LEVELS.includes(v) ? v : 'auto'; G.step = 0; before = 0; rest = -1e9; gaps = []; lsdLS.setItem(KEY, G.level); G.paint(); if (window.lsdNeedDraw) lsdNeedDraw.touch(); };
  G.paint = () => document.querySelectorAll('#set-gfx button').forEach(b => { const on = b.dataset.v === G.level; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  { const v = lsdLS.getItem(KEY); if (LEVELS.includes(v)) G.level = v; } G.paint(); return G;
})();
