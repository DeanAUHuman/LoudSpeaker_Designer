(function () {
  setTimeout(() => { const G = "<h4>Speaker location</h4><p>Under Type, and in the Room step under Placement: <b>In room</b>, <b>Against a wall</b>, <b>In a corner</b>, <b>Outdoors</b> or <b>Custom</b>. In room is where every design starts: speakers out from the walls, in an equal-sided triangle with the listener. Outdoors is open ground, with no walls, no ceiling and no room gain. The two places are the same setting.</p><ul><li>The speakers move there in the Room step. Move one by hand and the choice becomes Custom, with the distances you set.</li><li>A horn before the box that is sized by its lowest note gets the mouth for that place. Sizes you set stay.</li><li>The crossover graph and the In room graph show the bass that the floor and the walls add, and an automatic crossover is fitted to it. Parts as built, and parts with automatic fitting off, stay as they are.</li><li>The box itself, its tuning and its graph do not change. A folded horn keeps its sizes and plays in the new place.</li><li><b>Not set</b> counts no walls. After another choice it leaves the speakers and horns where that choice put them; one Undo takes the choice back.</li></ul>", M = "<h4>Speaker location</h4><div class=\"formula\">W / W<sub>free</sub> = 1 + &Sigma; sin(k r) / (k r),   r = the distance to each mirror image</div><p>The floor, the wall behind and the side wall act as mirrors, with an image for each surface, edge and corner (Waterhouse, 1955). The gain is taken from the sound power, 10&middot;lg(W): up to 3 dB for the floor, 6 dB with a wall and 9 dB in a corner at the lowest notes, and nothing where the images are many wavelengths away. The distances are those of the Room step. It leaves out the single dips a wall makes at one seat; the Room step shows those. An open baffle or panel facing you has an image of opposite sign behind it, so a wall takes bass away; that loss is counted down to &minus;13 dB, and the lowest notes right at a wall can lose a little more. A horn that was sized for its place already has the wall in its load, so it is not counted again.</p>"; ['sealed', 'ported', 'ob', 'fh', 'th', 'bp', 'esl', 'planar', 'xo', 'room', 'print'].forEach(id => { const t = GT[id]; if (!t) return; if (id !== 'xo' && typeof t.guide === 'string') t.guide += G; const m = t.maths; t.maths = function () { return (typeof m === 'function' ? m.apply(this, arguments) : m || '') + M; }; }); try { TL_GUIDE += G; } catch (e) {} }, 0);
  const P = window.lsdStand = { inTest: false, msg: '' }, R = () => GT.room.s, F = () => (typeof FLOW !== 'undefined' && FLOW && FLOW.spk) || '';
  const LIST = P.LIST = [['floor', 'In room'], ['wall', 'Against a wall'], ['corner', 'In a corner'], ['out', 'Outdoors'], ['custom', 'Custom']], WHERE = { floor: 'out in the room', out: 'outdoors', wall: 'against a wall', corner: 'in a corner', custom: 'where the Room step puts them' };
  const DIP = ['ob', 'esl', 'planar'], GAP = 0.05, up = v => Math.ceil(v * 20 - 1e-6) / 20, dn = v => Math.floor(v * 20 + 1e-6) / 20;
  P.place = () => { const v = GT.room && R().place; return LIST.some(q => q[0] === v) ? v : 'floor'; };
  const live = () => !(typeof tRunning !== 'undefined' && tRunning && !P.inTest);
  // ---- the sound power a source gains from the surfaces beside it ----
  // d = [to the side wall, to the wall behind, to the floor], m; 0 or less = that surface is not there. One mirror image for each surface, edge and corner (Waterhouse 1955).
  // dip: an open panel that faces the listener. Its image behind plays the other way round, so a wall takes bass away
  P.power = (f, d, dip) => { const k = 2 * Math.PI * f / (C_SOUND / 1000), a = d.map(v => v > 0 ? 2 * v : 0); let W = 1; for (let i = 1; i < 8; i++) { const q = [i & 1, i & 2, i & 4].map((b, j) => b ? a[j] : 0); if ((i & 1 && !a[0]) || (i & 2 && !a[1]) || (i & 4 && !a[2])) continue; const r = Math.hypot(...q), x = k * r, j0 = x < 1e-3 ? 1 : Math.sin(x) / x; if (!dip) { W += j0; continue; }
      const j1x = x < 0.02 ? 1 / 3 : (Math.sin(x) / x - Math.cos(x)) / (x * x), c2 = q[1] * q[1] / (r * r); W += (i & 2 ? -1 : 1) * 3 * ((1 - c2) * j1x + c2 * (j0 - 2 * j1x)); } return Math.max(0.05, W); };
  P.dist = (s, pl) => [pl === 'corner' || pl === 'custom' ? Math.max(0.1, (s.Wd - s.spkX) / 2) : 0, pl === 'wall' || pl === 'corner' || pl === 'custom' ? Math.max(0.1, +s.spkY) : 0, Math.max(0.1, +s.spkZ)];
  // the folded horn has its place in its own sum
  P.on = () => !!P.place() && live() && F() !== 'fh';
  P.open = () => P.place() === 'out' && live();   // outdoors: only the sound that comes straight to you, and the ground
  P.gain = f => P.on() ? Math.sqrt(P.power(f, P.dist(R(), P.place()), DIP.includes(F()))) : 1;
  P.db = f => 20 * Math.log10(P.gain(f));
  // the crossover: each driver's front with the gain on it. A horn before the box that was sized for its place has that in its own load
  P.bs = (s, f, k) => { const b = xoBS(s, f, k); if (!P.on()) return b; const o = lsdMouth.on(s, k); if (o && o.placed) return b; const g = P.gain(f); return [b[0] * g, b[1] * g]; };
  P.sig = () => { if (!P.on()) return ''; const p = P.place(); return p + P.dist(R(), p).map(v => Math.round(v * 100)).join() + (DIP.includes(F()) ? 'd' : ''); };
  // ---- what stands in the room ----
  P.size = () => { let W = 0, D = 0; try { const id = F(), d = id === 'tl' ? computeDesign(state) : GT[id] && GT[id].d; if (id === 'tl') { W = d.wext; D = d.dext; } else if (d && d.box) { W = d.box.WF || d.box.W; D = d.box.D; } else if (id === 'fh' && d && d.G) { W = d.G.W; D = d.G.D; } else if (d && d.H > 0 && d.W > 0) { W = d.W; D = DIP.includes(id) ? 0 : d.D || 0; } } catch (e) {} W = +W || +GT.xo.s.bafW || 250; return { W: W / 1000, D: (isFinite(D) && D > 0 ? D : DIP.includes(F()) ? 0 : 300) / 1000 }; };
  P.spots = (pl, s) => { const z = P.size(), was = P.place(), o = {}, y = Math.min(up(Math.max(0.2, z.D + GAP)), Math.max(0.2, s.L - 1)), x = Math.max(0.5, dn(s.Wd - z.W - 2 * GAP)); if (pl === 'wall' || pl === 'corner') o.spkY = y; if (pl === 'corner') o.spkX = Math.min(6, x); if (pl === 'floor' || pl === 'wall') { if ((s.Wd - s.spkX - z.W) / 2 < 0.4) o.spkX = Math.max(0.5, dn(Math.min(2.2, s.Wd - z.W - 0.8))); } if (pl === 'floor' && (was === 'wall' || was === 'corner' || s.spkY < z.D + 0.5)) o.spkY = Math.min(up(Math.max(1, z.D + 0.6)), Math.max(0.2, s.L - 1)); if (o.spkY && s.lisY < o.spkY + 0.5) o.lisY = Math.min(s.L - 0.4, +(o.spkY + 0.5).toFixed(2)); return o; };
  // ---- a horn before the box, sized by the app for its lowest note, takes the place too; sizes set by hand stay ----
  const homes = () => { const o = [[GT.xo.s, 'm'], [GT.xo.s, 'u'], [GT.xo.s, 't']]; const b = GT[F()]; if (b && b.s) o.unshift([b.s, 'w']); return o; }, NAME = { w: 'woofer', m: 'midrange', u: 'upper midrange', t: 'tweeter' };
  const horns = pl => { const said = []; if (!lsdMouth.AT[pl]) return said; homes().forEach(([s, k]) => { const f = lsdMouth.now(s, k); if (!f || f.type === 'wg' || f.pos !== 'behind' || f.at === pl) return; const q = Object.assign({}, f, { at: pl }); delete q.old; const n = lsdMouth.fit(s, k, q), r = v => Math.round(v); lsdMouth.take(s, k, n); said.push(r(n.W) !== r(f.W) || r(n.H) !== r(f.H) || r(n.L) !== r(f.L) ? `The ${NAME[k]} horn is sized for it: mouth ${r(f.W)} × ${r(f.H)} mm is now ${r(n.W)} × ${r(n.H)} mm, depth ${r(f.L)} mm is now ${r(n.L)} mm.` : `The ${NAME[k]} horn keeps the sizes you set.`); }); return said; };
  const spot = () => (R().place || '') + '|' + (F() === 'fh' ? GT.fh.s.place : ''); let msg = '', msgAt = '', seen = null; Object.defineProperty(P, 'msg', { get: () => msg && msgAt === spot() ? msg : '', set: v => { msg = v || ''; msgAt = spot(); } });
  P.moved = () => { const k = spot(); if (k !== seen) { seen = k; P.paint(); } };
  P.pick = v => { if (!LIST.some(q => q[0] === v) || v === (R().place || '')) return P.arrive(); const T = GT[F()], X = GT.xo, rm = GT.room, m = v => (+v).toFixed(2) + ' m';
    lsdBundle(() => { const s = R(), was = { y: s.spkY, x: s.spkX }, say = []; Object.assign(s, v && v !== 'custom' ? P.spots(v, s) : {}, { place: v }); rm.lastFix = null;
      if (s.spkY !== was.y) say.push(`In the room: ${m(s.spkY)} from the front wall, was ${m(was.y)}.`); if (s.spkX !== was.x) say.push(`Spacing: ${m(s.spkX)}, was ${m(was.x)}.`);
      say.push(...horns(v)); if (F() === 'fh' && FH_N[v] && T.s.place !== v) { T.s.place = v; say.push('The folded horn plays there now. Its sizes have not changed: press Size the horn for this driver to fit them to the place.'); }
      if (flowHasXo() && P.on() || flowHasXo() && !v && live()) say.push(xoBuiltOn(X.s) ? 'The crossover is as built, so its parts stay. The graphs show what the place does to it.' : !X.s.auto || !xoTS(X.s) ? 'The crossover parts stay as they are. The graphs show what the place does; press Optimise to fit them to it.' : 'The crossover is fitted to it again.');
      P.msg = say.join(' '); wasKey = key(); [rm, T, X].forEach(t => { if (t && t.hist) { t.lastFix = null; gChanged(t); } }); if (F() === 'tl') { try { tlSyncUI(); refresh(); } catch (e) { lsdLog('stand', e); } } });
    try { xoConPaint(); flowTags(); } catch (e) {} P.paint(); };
  // another speaker type was picked: its own horn takes the place that is set. A design that is opened keeps its own
  P.arrive = () => { const v = P.place(), id = F(), T = GT[id]; if (!live() || !lsdMouth.AT[v] || !T || !T.s) return P.paint(); const f = lsdMouth.BOX && lsdMouth.BOX.includes(id) || ['sealed', 'ported'].includes(id) ? lsdMouth.now(T.s, 'w') : null, w = f && f.type !== 'wg' && f.pos === 'behind' && f.at !== v, h = id === 'fh' && FH_N[v] && T.s.place !== v; if (!w && !h) return P.paint();
    const say = w ? horns(v) : []; if (h) { T.s.place = v; say.push('The folded horn plays there now. Its sizes have not changed: press Size the horn for this driver to fit them to the place.'); } P.msg = say.join(' '); T.lastFix = null; gChanged(T); P.paint(); };
  // ---- the room was changed: a speaker moved by hand is no longer snug at its wall, and an open crossover follows ----
  const key = () => { const s = R(); return s.place ? JSON.stringify([s.place, s.spkY, s.spkX, s.spkZ, s.Wd]) : ''; }; let wasKey = null, late = 0, last = null;
  P.look = () => { const s = R(), k = key(); if (wasKey === null) { wasKey = k; last = Object.assign({}, s); return; } if (k === wasKey) { last = Object.assign({}, s); return; } if (['floor', 'wall', 'corner'].includes(s.place) && last && last.place === s.place && live() && (s.spkY !== last.spkY || (s.place !== 'wall' && s.spkX !== last.spkX) || (s.place === 'corner' && s.Wd !== last.Wd))) { s.place = 'custom'; P.msg = 'You moved the speakers in the Room step, so this is Custom now.'; } last = Object.assign({}, s); wasKey = key(); if (!live()) return P.paint(); clearTimeout(late); late = setTimeout(() => { late = 0; if (flowHasXo()) gRefresh(GT.xo); }, 300); P.paint(); };
  P.took = () => { last = Object.assign({}, R()); };   // v0.535 another design was opened: its speakers were not moved by hand
  P.flush = () => { if (late) { clearTimeout(late); late = 0; if (flowHasXo()) gRefresh(GT.xo); } };
  // ---- the row under Type, and its text ----
  const sign = v => (v >= 0 ? '+' : '\u2212') + Math.abs(v).toFixed(1);
  P.text = () => { const p = P.place(); if (!p) return P.msg; const s = R(), d = P.dist(s, p); return (P.msg ? P.msg + ' ' : '') + (F() === 'fh' ? FH_N[p] && GT.fh.s.place !== p ? `This horn was saved for another place: it is worked out ${WHERE[GT.fh.s.place] || 'out in the room'}. Pick the place again to use it.` : '' : lsdMouth.raw && (o=> o && o.placed)(['sealed', 'ported'].includes(F()) ? lsdMouth.on(GT[F()].s, 'w') : null) ? 'The woofer horn is sized for this place, so its own sums hold the bass gain.' : `Bass gain: ${[40, 80, 160].map(f => `${sign(10 * Math.log10(P.power(f, d, DIP.includes(F()))))} dB at ${f} Hz`).join(', ')}.${flowHasXo() ? '' : ' It shows in the In room graph.'}`); };
  const put = (e, k, v) => { if (e[k] !== v) e[k] = v; };
  P.paint = () => { document.querySelectorAll('.sidepane > section[data-flow="type"]').forEach(sec => { let r = sec.parentElement.querySelector(':scope > [data-flow="loc"]'); if (!r) { r = document.createElement('section'); r.className = 'grp collapsed'; r.dataset.flow = 'loc'; r.innerHTML = '<h2 data-col="1"><span class="chev">▾</span>Speaker location<span class="tip" tabindex="0" data-tip="Walls and floor add bass">i</span></h2><div class="field st-f"><div class="field-row"><label>Speaker location</label></div><select class="segsel st-sel" aria-label="Speaker location">' + LIST.map(q => `<option value="${q[0]}">${q[1]}</option>`).join('') + '</select></div><div class="st-say" role="status" style="font-size:12px;line-height:1.45;color:var(--text-dim,#9aa1ab);padding:0 12px 8px" hidden></div>'; sec.after(r); r.querySelector('select').addEventListener('change', e => P.pick(e.target.value)); }
      const p = P.place(), all = P.text(), t = P.msg || (F() === 'fh' ? all : ''), n = r.querySelector('.st-say'), g = all.slice(P.msg ? P.msg.length + 1 : 0); put(r.querySelector('h2 > .tip').dataset, 'tip', F() !== 'fh' && g || 'Walls and floor add bass'); put(r.querySelector('select'), 'value', p); put(n, 'hidden', !t); put(n, 'textContent', t); }); };
})();
GT.room = { onSet(k, s, prev){ if(k==='place'){ const v = s.place; s.place = prev || ''; lsdStand.pick(v); } }, title:'Room Acoustics', short:'Room', credit:'EBU Tech 3276 and ITU-R BS.1116-3 targets; Sabine / Eyring; image-source reflections; modal sum after Kuttruff; Bonello; Welti', tag:'Modes, decay & reflections',
  defaults:{ place:'floor', L:5.5, Wd:4.0, Ht:2.5, airT:20, alt:0, rtMode:'surf', T60:0.4, floor:'woodj', ceil:'plaster', walls:'plaster', rug:4, windowA:2, curtainA:3, sofaA:3, panel:'mw100', panelA:0, trSide:false, trCeil:false, trFloor:false, trFront:false,
    spkY:1.0, spkX:2.2, spkZ:1.0, lisY:2.9, lisX:0, lisZ:1.1, bass:'stereo', rfz:'itu', seats:1, seatGap:0.6, rowGap:0.9, subCfg:'', subM:'', shape:'rect', Ht2:3.4, cutW:1.4, cutL:2, cutSide:'right', cutEnd:'back', solver:'1D' },
  sections:[
    { h:'Room', tip:'1D: plain rectangle. 3D: real shape', f:[ { k:'L', t:'range', l:'Length (front to back)', u:'m', min:2, max:15, step:0.05 }, { k:'Wd', t:'range', l:'Width', u:'m', min:2, max:12, step:0.05 }, { k:'Ht', t:'range', l:'Height', u:'m', min:2, max:6, step:0.05 },
      { k:'shape', t:'sel', l:'Shape', o:[['rect','Rectangle'],['l','L-shape'],['slopeW','Ceiling slopes left to right'],['slopeL','Ceiling slopes front to back']], tip:'Only 3D follows the real shape' },
      { k:'Ht2', t:'range', l:'Height at the other side', u:'m', min:2, max:6, step:0.05, tip:'Right or back wall', show:s=> s.shape==='slopeW' || s.shape==='slopeL' },
      { k:'cutW', t:'range', l:'Missing corner, width', u:'m', min:0.3, max:8, step:0.05, show:s=> s.shape==='l' }, { k:'cutL', t:'range', l:'Missing corner, length', u:'m', min:0.3, max:10, step:0.05, show:s=> s.shape==='l' },
      { k:'cutSide', t:'seg', l:'Missing corner, side', o:[['left','Left'],['right','Right']], show:s=> s.shape==='l' }, { k:'cutEnd', t:'seg', l:'Missing corner, end', o:[['front','Front'],['back','Back']], show:s=> s.shape==='l' } ] },
    { h:'Air', tip:'Warm air tunes ports higher', f:[ { k:'airT', t:'num', l:'Air temperature', u:'°C', min:-20, max:45, step:1 }, { k:'alt', t:'num', l:'Altitude', u:'m', min:0, max:5000, step:10 } ] },
    { h:'Surfaces & decay', tip:'Published absorption tables', f:[
      { k:'rtMode', t:'seg', l:'Decay time from', o:[['surf','Surfaces'],['set','I know it']] },
      { k:'T60', t:'range', l:'Measured RT60', u:'s', min:0.15, max:1.5, step:0.01, show:s=> s.rtMode==='set' },
      { k:'floor', t:'sel', l:'Floor', o:raOpts(['woodj','parquet','conc','carpetThin','carpetThick']), show:s=> s.rtMode==='surf' },
      { k:'walls', t:'sel', l:'Walls', o:raOpts(['plaster','conc']), show:s=> s.rtMode==='surf' },
      { k:'ceil', t:'sel', l:'Ceiling', o:raOpts(['plaster','conc']), show:s=> s.rtMode==='surf' },
      { k:'rug', t:'num', l:'Thick rug', u:'m²', min:0, max:60, step:0.5, show:s=> s.rtMode==='surf' },
      { k:'sofaA', t:'num', l:'Sofa / armchairs (footprint)', u:'m²', min:0, max:20, step:0.5, show:s=> s.rtMode==='surf' },
      { k:'windowA', t:'num', l:'Windows', u:'m²', min:0, max:40, step:0.5, show:s=> s.rtMode==='surf' },
      { k:'curtainA', t:'num', l:'Heavy curtains', u:'m²', min:0, max:40, step:0.5, show:s=> s.rtMode==='surf' } ] },
    { h:'Treatment', tip:'Deeper panels and an air gap work lower', f:[
      { k:'panel', t:'sel', l:'Panel type', o:raOpts(['mw50','mw100','mw50g50']) },
      { k:'panelA', t:'num', l:'Extra panel area (anywhere)', u:'m²', min:0, max:60, step:0.5 },
      { k:'trSide', t:'check', l:'Panels at the side-wall reflection points' }, { k:'trCeil', t:'check', l:'Ceiling cloud over the reflection point' },
      { k:'trFloor', t:'check', l:'Rug at the floor reflection point' }, { k:'trFront', t:'check', l:'Panels on the front wall behind the speakers' },
      { k:'rfz', t:'seg', l:'Early-reflection target', o:[['itu','ITU / EBU (−10 dB)'],['lede','LEDE (−20 dB)']], tip:'10 dB studio, 20 dB LEDE' } ] },
    { h:'Placement', btn:[['suggest','Find the smoothest bass (scan)'],['cardas','Cardas'],['thirds','Rule of thirds'],['p38','38% seat']], f:[ { k:'place', t:'sel', l:'Speaker location', o:lsdStand.LIST, tip:'Walls and corners add bass' }, { k:'spkY', t:'range', l:'Speakers from front wall', u:'m', min:0.2, max:5, step:0.05 }, { k:'spkX', t:'range', l:'Speaker spacing', u:'m', min:0.5, max:6, step:0.05 },
      { k:'spkZ', t:'range', l:'Woofer height', u:'m', min:0.1, max:2, step:0.05 }, { k:'lisY', t:'range', l:'Listener from front wall', u:'m', min:0.5, max:14, step:0.05 }, { k:'lisX', t:'range', l:'Listener across (0 = centre, + to the right)', u:'m', min:-3, max:3, step:0.05, tip:'Off centre changes side reflections' }, { k:'lisZ', t:'range', l:'Ear height', u:'m', min:0.6, max:1.6, step:0.05 },
      { k:'bass', t:'seg', l:'Bass from', o:[['stereo','Speakers'],['sub1','1 sub (corner)'],['sub2','2 subs'],['sub4','4 subs'],['opt','Optimised']], tip:'Opposite walls even out the bass' } ] },
    { h:'Seats & subwoofers', tip:'Evens bass across several seats', btn:[['optsubs','Optimise subs for all seats'],['subs','Match the subs to the speakers']], f:[
      { k:'seats', t:'seg', l:'Seats', o:[[1,'1'],[3,'Row of 3'],[6,'2 rows of 3']] },
      { k:'seatGap', t:'range', l:'Seat spacing', u:'m', min:0.4, max:1.2, step:0.05, show:s=> s.seats > 1 },
      { k:'rowGap', t:'range', l:'Row spacing', u:'m', min:0.6, max:2, step:0.05, show:s=> s.seats >= 6 } ] } ],
  action(a, s){
    if(a==='cardas' || a==='thirds' || a==='p38'){ const before = this.compute(s).flat;
      if(a==='cardas'){ s.spkY = +(0.447*s.Wd).toFixed(2); s.spkX = +(Math.max(0.5, s.Wd - 2*0.276*s.Wd)).toFixed(2); s.lisY = +Math.min(s.L - 0.4, s.spkY + 0.866*s.spkX).toFixed(2); }
      else if(a==='thirds'){ s.spkY = +(s.L/3).toFixed(2); s.lisY = +(2*s.L/3).toFixed(2); s.spkX = +Math.min(s.spkX, s.Wd - 1).toFixed(2); }
      else { s.lisY = +(0.62*s.L).toFixed(2); }
      s.spkY = Math.max(0.2, s.spkY); s.lisY = Math.max(s.spkY + 0.5, s.lisY);
      this.lastPreset = { name:{ cardas:'Cardas', thirds:'Rule of thirds', p38:'38% seat' }[a], before, key:null }; this.lastPreset.key = JSON.stringify(s); return; }
    if(a==='optsubs'){ if(s.solver==='3D' && s===this.s){ lsdOpt2.subs(); return; } this.lastOpt = raOptimise(s, this.compute(s).Tfn); return; }
    if(a!=='suggest') return;
    const modes = raModes(s, 400), fs = gLog(25, 200, 50), T = this.compute(s).Tfn;
    let best = null;
    for(let ly = 0.25*s.L; ly <= 0.75*s.L + 1e-9; ly += s.L/60){
      for(let sy = 0.3; sy <= Math.min(1.6, ly - 1.0) + 1e-9; sy += 0.1){
        const sx = Math.max(1.0, Math.min(s.Wd - 1.0, (ly - sy)*1.1547));
        const t = Object.assign({}, s, { lisY:ly, spkY:sy, spkX:sx });
        const r = raModal(t, modes, raSources(t), [raLisX(t), ly, t.lisZ], T, fs);
        const sc = raStd(r); if(!best || sc < best.sc) best = { sc, ly, sy, sx };
      }
    }
    if(best){ s.lisY = +best.ly.toFixed(2); s.spkY = +best.sy.toFixed(2); s.spkX = +best.sx.toFixed(2); this.lastScan = best.sc; this.lastScanKey = JSON.stringify(s); }
  },
  compute(s){
    const G3 = raShape(s), V = G3.V, floorA = G3.floor, wallA = G3.walls;
    const ref = [], area = { side:0, ceil:0, floor:0, front:0 };
    if(s.trSide) area.side = 2*2*0.6*1.2; if(s.trCeil) area.ceil = 1.2*1.8; if(s.trFloor) area.floor = 2.0*1.4; if(s.trFront) area.front = 2*0.6*1.2;
    const wallPanels = Math.min(wallA*0.8, s.panelA + area.side + area.front), wallCover = Math.min(wallA*0.9, wallPanels + s.windowA + s.curtainA);
    const floorCover = Math.min(floorA*0.95, s.rug + area.floor + s.sofaA);
    const parts = [[floorA - floorCover, s.floor], [Math.max(0, G3.ceil - area.ceil), s.ceil], [wallA - wallCover, s.walls], [Math.min(s.rug + area.floor, floorCover), 'carpetThick'], [s.sofaA, 'sofa'], [s.windowA, 'glass'], [s.curtainA, 'curtain'], [wallPanels + area.ceil, s.panel]].filter(p=> p[0] > 0);
    const some = l=> l.filter(p=> p[0] > 0), groups = { floor:some([[floorA - floorCover, s.floor], [Math.min(s.rug + area.floor, floorCover), 'carpetThick'], [s.sofaA, 'sofa']]), ceil:some([[Math.max(0, G3.ceil - area.ceil), s.ceil], [area.ceil, s.panel]]), walls:some([[wallA - wallCover, s.walls], [s.windowA, 'glass'], [s.curtainA, 'curtain'], [wallPanels, s.panel]]) };
    const rt = raRT(V, parts);
    const tmS = rt.slice(1).reduce((a,b)=> a + b.eyr, 0)/5;
    const Tm = s.rtMode==='set' ? s.T60 : tmS, Tlf = s.rtMode==='set' ? s.T60 : rt[0].eyr;
    const Ttarget = Math.min(0.4, Math.max(0.2, 0.25*Math.cbrt(V/100)));
    const fsch = 2000*Math.sqrt(Tm/V), B = 2.2/Tlf, dc = 0.057*Math.sqrt(2*V/Tm);
    const modes = raModes(s, 500), bon = raBonello(modes);
    const srcs = raSources(s), rcv = [raLisX(s), s.lisY, s.lisZ];
    const fs = gLog(15, 300, 220);
    const norm = arr=>{ const hi = arr.filter((v,i)=> fs[i] > 150).slice().sort((a,b)=>a-b); const m = hi[Math.floor(hi.length/2)]; return arr.map(v=> v - m); };
    // decay time at each mode's own frequency (interpolated between the octave bands)
    const Tfn = s.rtMode==='set' ? ()=> s.T60 : f=>{ if(f <= 125) return rt[0].eyr; for(let i=1;i<rt.length;i++) if(f <= rt[i].f){ const t = Math.log(f/rt[i-1].f)/Math.log(rt[i].f/rt[i-1].f); return rt[i-1].eyr + t*(rt[i].eyr - rt[i-1].eyr); } return rt[rt.length-1].eyr; };
    const P3 = s.solver==='3D' && s.place!=='out' && window.lsdRoom ? lsdRoom.ready(s) : null, oneD = P3 ? norm(raModal(s, modes, srcs, rcv, Tfn, fs)) : null;
    // v0.453 the 3D solve where there is one: the same frequencies, held flat above its top so every list keeps its length
    const c3 = P3 ? lsdRoom.info(P3) : null, ref3 = P3 ? (h=> h[Math.floor(h.length/2)])(raModal(s, modes, srcs, rcv, Tfn, fs).filter((v, i)=> fs[i] > 150).sort((a, b)=> a - b)) + gDb(4*Math.PI*GC*GC/(s.L*s.Wd*s.Ht)) : 0, get3 = p=>{ const c = lsdRoom.curve(P3, p, fs), m = ref3; return fs.map((f, i)=> (i < c.length ? c[i][1] : c[c.length-1][1]) - m); };
    const bassAt = p=> P3 ? get3(p) : norm(raModal(s, modes, srcs, p, Tfn, fs)), main = bassAt(rcv);
    const spkC = s.bass==='stereo' && typeof flowSpkCurve==='function' ? flowSpkCurve() : null;   // v3.47: the speaker design's own bass roll-off on top of the room
    const seatPts = s.seats > 1 ? raSeats(s) : null, seatCurves = seatPts ? seatPts.map(bassAt) : null;
    const seatL = bassAt([rcv[0]-0.6, rcv[1], rcv[2]]), seatB = bassAt([rcv[0], rcv[1]+0.6, rcv[2]]);
    const band = fs.map((f,i)=> i).filter(i=> fs[i]>=25 && fs[i]<=200);
    const flat = raStd(band.map(i=> main[i]));
    const msv = raStd(band.map(i=> Math.max(Math.abs(main[i]-seatL[i]), Math.abs(main[i]-seatB[i]))));
    // early reflections from the left speaker (image method)
    const spk = [s.Wd/2 - s.spkX/2, s.spkY, s.spkZ], a2k = k=> RA_MAT[k][1][4];
    const surf = [
      ['Left side wall', 0, 0, s.trSide ? s.panel : s.walls], ['Right side wall', 0, s.Wd, s.trSide ? s.panel : s.walls],
      ['Floor', 2, 0, s.trFloor || s.rug>0 ? 'carpetThick' : s.floor], ['Ceiling', 2, s.Ht, s.trCeil ? s.panel : s.ceil],
      ['Front wall (behind speaker)', 1, 0, s.trFront ? s.panel : s.walls], ['Back wall', 1, s.L, s.walls] ];
    const lim = s.rfz==='lede' ? -20 : -10;
    const refl = surf.map(([name, ax, pl, mat])=>{ const r = raReflect(spk, rcv, ax, pl); const lvl = r.geo + 10*Math.log10(Math.max(1e-6, 1 - a2k(mat)));
      const early = r.ms <= 15, behind = ax===1 && pl===0; const pass = !early || lvl <= lim || behind;
      return Object.assign(r, { name, ax, pl, mat, lvl, early, behind, pass }); });
    const rfzFail = refl.filter(r=> !r.pass);
    const ratio = raRatio(s.L, s.Wd, s.Ht);
    const sbir = [['front wall', s.spkY], ['side wall', spk[0]], ['floor', s.spkZ]].map(([n,d])=> ({ n, d, f:GC/(4*d) }));
    const dLis = Math.hypot(spk[0]-rcv[0], spk[1]-rcv[1], spk[2]-rcv[2]);
    const tri = s.lisY - s.spkY, angle = 2*Math.atan((s.spkX/2)/tri)*180/Math.PI;
    const absT = RA_PANEL_T[s.panel];
    const up = c3 ? c=> c.filter(p=> p[0] <= c3.top) : c=> c;
    return { V, P3, c3, groups, geo:G3, oneD:oneD ? fs.map((f,i)=> [f, oneD[i]]) : null, up, rt, Tm, Tlf, Tfn, Ttarget, fsch, B, dc, modes:modes.filter(m=> m.f < 200), allModes:modes, bon, fs, curve:up(fs.map((f,i)=> [f, main[i]])), seatL:up(fs.map((f,i)=> [f, seatL[i]])), seatB:up(fs.map((f,i)=> [f, seatB[i]])),
      flat, msv, refl, rfzFail, lim, ratio, sbir, dLis, angle, srcs, rcv, spk, withSpk:spkC ? up(fs.map((f,i)=> [f, main[i] + spkC.db(f)])) : null, spkName:spkC ? spkC.name : '', spkF6:spkC ? spkC.f6 : NaN, first:modes[0], absT, absLow:GC/(10*absT), absQ:GC/(4*absT), parts, ok:true,
      seatCurves:seatCurves ? seatCurves.map(c=> up(fs.map((f,i)=> [f, c[i]]))) : null, seatSpread:seatCurves ? raMsv(seatCurves.map(c=> band.map(i=> c[i]))) : null };
  },
  stats:(d,s)=>[['Lowest mode', gFix(d.first.f,1), 'Hz'], ['Schroeder', gFix(d.fsch,0), 'Hz'], ['RT60 (mid) / target', gFix(d.Tm,2)+' / '+gFix(d.Ttarget,2), 's', Math.abs(d.Tm - d.Ttarget) > 0.05 ? 'warn' : 'good'], ['Early reflections', d.rfzFail.length ? d.rfzFail.length+' too loud' : 'pass', '', d.rfzFail.length ? 'warn' : 'good'], ['Bass spread at seat', '±'+gFix(d.flat,1), 'dB']].concat(d.seatSpread!=null ? [['Seat-to-seat spread ('+s.seats+')', gFix(d.seatSpread,1), 'dB']] : []),
  chart:(d,s)=>({ fmin:15, fmax:300, ymin:-30, ymax:20, curves:(d.seatCurves ? d.seatCurves.map(c=> ({ d:c, cls:'fq-raw' })) : [{ d:d.seatL, cls:'fq-raw' }, { d:d.seatB, cls:'fq-raw' }]).concat(d.withSpk ? [{ d:d.withSpk, cls:'fq-woof' }] : []).concat([{ d:d.curve, cls:'fq-curve', area:false }]), marks:[{ f:d.fsch, l:'Schroeder' }].concat(d.sbir.filter(b=> b.f<300).map(b=> ({ f:b.f, l:'SBIR '+b.n.split(' ')[0] }))).concat((s.shape && s.shape!=='rect' ? [] : d.modes).filter(m=> m.kind===1).slice(0,5).map(m=> ({ f:m.f, l:m.n.join(''), cls:'fq-null' }))),
    legend:[['var(--accent)', d.c3 ? 'at the seat, solved in 3D' : 'at the seat'],['var(--text-faint)', d.seatCurves ? 'each of the '+s.seats+' seats' : '0.6 m left / 0.6 m back'],['var(--danger)','axial modes']].filter(l=> l[1]!=='axial modes' || !s.shape || s.shape==='rect').concat(d.withSpk ? [['var(--good)','with your ' + d.spkName]] : []), title:d.c3 ? 'Bass at the listening seat, solved in 3D' : 'Low-frequency response at the listening seat (modal model)' }),
  draw(g, d, s){ if(window.lsdRoom) lsdRoom.paint(); gRoom(g, s, d); if(APP.showMap) gRoomMap(g, s, d); },
  cut:(d,s)=> d.refl.map(r=> ({ part:r.name, qty:r.ms.toFixed(1)+' ms', a:(r.lvl>0?'+':'')+r.lvl.toFixed(1)+' dB'+(r.behind ? ' *' : (r.early ? (r.pass ? ' ✓' : ' ✗') : '')), b:r.f1.toFixed(0)+' Hz', thk:r.pt.map(v=> (Math.abs(v) < 0.005 ? 0 : v).toFixed(2)).join(', '),
    note:`${RA_MAT[r.mat][0]}${r.behind ? ' · behind the speaker; real speakers send little sound backwards above about 500 Hz' : ''}` })),
  cutTitle:'Early reflections', cutHead:['Surface','Delay','Level (2 kHz)','1st dip','Point x, y, z (m)'],
  notes(d,s){ const n = [];
    if(s.solver==='3D' && !d.P3) n.push(['info', window.lsdRoom && lsdRoom.err ? 'The 3D solve stopped: ' + lsdRoom.err : 'The graph is still 1D. Press Solve at the top for 3D.']);
    if(d.c3) n.push(['', `Bass solved in 3D up to ${d.c3.top.toFixed(0)} Hz: ${d.c3.cells.toLocaleString('en')} blocks of ${(d.c3.h*100).toFixed(0)} cm, ${(d.c3.ms/1000).toFixed(1)} s.`]);
    if(s.shape && s.shape!=='rect' && !d.P3) n.push(['warn', 'The 1D graph and the mode list treat this room as a plain rectangle.', s.solver!=='3D' ? ['Switch to 3D', o=>{ o.solver = '3D'; }] : null]);
    if([d.rcv].concat(raSources(s)).some(p=> !raInRoom(s, p))) n.push(['bad', 'The seat or a speaker is outside the room, in the missing corner or above the ceiling. Move it.']);
    if(d.withSpk) n.push(['', `The green curve adds your ${d.spkName}'s own bass roll-off` + (isFinite(d.spkF6) ? ` (6 dB down at about ${d.spkF6.toFixed(0)} Hz)` : '') + ' to the room\'s response at the seat. It follows the speaker design as you change it.']);
    if(this.lastPreset && this.lastPreset.key===JSON.stringify(s)) n.push(['', `${this.lastPreset.name} placement applied: bass spread ±${d.flat.toFixed(1)} dB (was ±${this.lastPreset.before.toFixed(1)} dB). Compare with the scan button, which searches this room.`]);
    if(s.bass==='opt') n.push(['', s.subCfg ? `Optimised subs: ${raSubText(s)}.` + (this.lastOpt && this.lastOpt.cfg===s.subCfg ? ` Seat-to-seat spread ${this.lastOpt.score.toFixed(1)} dB over 20–120 Hz (was ${this.lastOpt.before.toFixed(1)} dB with the previous setup), across ${this.lastOpt.seats} seats${this.lastOpt.dim ? ', on the 3D solve' : ''}.` : '') : 'Press "Optimise subs for all seats" to choose the sub positions.']);
    if(!d.ratio.ok) n.push(['warn', `Room proportions are outside the EBU / ITU range (1.1·W/H ≤ L/H ≤ 4.5·W/H − 4, each under 3×H)${d.ratio.near.length ? '; '+d.ratio.near.map(x=> x[1]).join(' and ')+' is close to a whole number, so modes stack' : ''}.`]);
    else if(d.ratio.near.length) n.push(['warn', `The ${d.ratio.near.map(x=> x[1]).join(' and ')} ratio is within 5% of a whole number: modes from two directions coincide.`]);
    if(!d.bon.ok) n.push(['warn', d.bon.rising ? `Coincident modes in sparse third-octaves (${d.bon.coinBad.join(', ')} Hz): Bonello check fails.` : 'Mode counts fall from one third-octave to the next (Bonello check fails): some notes will boom.', ['Run the bass scan', ()=>{ const b = GT.room.pane.querySelector('[data-gact="suggest"]'); if(b) b.click(); }, { nav:true }]]);
    const dT = d.Tm - d.Ttarget;
    if(Math.abs(dT) > 0.05) n.push(['warn', `Mid-band RT60 ${d.Tm.toFixed(2)} s is ${dT>0?'longer':'shorter'} than the ${d.Ttarget.toFixed(2)} s EBU target for this volume; ${dT>0?'add absorption':'remove some absorption or add diffusion'}.`, dT > 0 ? ['Add panels to reach the target', o=>{ const t = GT.room, T = p=> t.compute(Object.assign({}, o, { panelA:p })); let lo = o.panelA, hi = 60; const top = T(hi); if(top.Tm > top.Ttarget){ o.panelA = 60; return; } for(let i = 0; i < 8; i++){ const m = (lo + hi)/2, x = T(m); if(x.Tm > x.Ttarget) lo = m; else hi = m; } o.panelA = Math.ceil(hi*2)/2; }] : (s.panelA > 0 ? ['Remove the extra panels', o=>{ o.panelA = 0; }] : null)]);
    if(s.rtMode==='surf' && d.rt[0].eyr > 1.25*d.Tm) n.push(['info', `Bass decays much slower (${d.rt[0].eyr.toFixed(2)} s at 125 Hz) than the mids: thin panels don't reach the bass; use deep panels in corners.`]);
    d.rfzFail.forEach(r=> n.push(['warn', `${r.name}: reflection ${r.ms.toFixed(1)} ms late is only ${(-r.lvl).toFixed(1)} dB down (target ${-d.lim} dB). Treat ${r.pt.map(v=> (Math.abs(v) < 0.005 ? 0 : v).toFixed(2)).join(', ')} m (x across, y from front wall, z up).`, (k=> k && !s[k] ? ['Treat this point', o=>{ o[k] = true; }] : null)(roomTrKey(r.name))]));
    { const ks = [...new Set(d.rfzFail.map(r=> roomTrKey(r.name)).filter(k=> k && !s[k]))]; if(ks.length > 1) n.push(['', `${d.rfzFail.length} reflection points are too loud.`, ['Treat every failing reflection point', o=>{ ks.forEach(k=>{ o[k] = true; }); }]]); }
    const sb = d.sbir.slice().sort((a,b)=> a.d-b.d); for(let i=1;i<sb.length;i++) if(sb[i].d/sb[i-1].d < 1.2) n.push(['info', `The speaker is about the same distance from the ${sb[i-1].n} and the ${sb[i].n}: their dips land together near ${sb[i].f.toFixed(0)} Hz. Stagger the distances.`, ['Move the speakers to stagger the distances', o=>{ const v = roomStagger(o); if(v!=null) o.spkY = v; }]]);
    if(d.dLis > d.dc) n.push(['info', `You sit ${d.dLis.toFixed(1)} m from the speaker, beyond the ${d.dc.toFixed(1)} m critical distance, so the room's reflected sound outweighs the direct sound. That's normal at home; it's why the early reflections and decay time matter.`]);
    if(Math.abs(d.angle - 60) > 10) n.push(['info', `Listening angle ${d.angle.toFixed(0)}° (60° is the ITU / EBU equilateral layout).`]);
    if(s.spkX > s.Wd - 0.4) n.push(['bad','The speakers don\'t fit that far apart in this room.', ['Set the widest spacing that fits', o=>{ o.spkX = Math.floor((o.Wd - 0.4)*20)/20; }]]);
    if(GT.room.lastScan && GT.room.lastScanKey===JSON.stringify(s)) n.push(['info', `Scan result: bass spread ±${GT.room.lastScan.toFixed(1)} dB (25–200 Hz) at the suggested positions.`]);
    return n; },
  maths:(d,s)=>`<div class="mth"><h4>Room proportions (EBU Tech 3276 / ITU-R BS.1116)</h4><div class="formula">1.1·W/H ≤ L/H ≤ 4.5·W/H − 4,  L < 3H,  W < 3H
here: L/H = ${(d.ratio.l/d.ratio.h).toFixed(2)},  W/H = ${(d.ratio.w/d.ratio.h).toFixed(2)}  →  ${d.ratio.ok ? 'inside' : 'outside'} the range
avoid ratios within ±5% of a whole number${d.ratio.near.length ? ' (fails: '+d.ratio.near.map(x=> x[1]).join(', ')+')' : ' (passes)'}</div><p>Classic ratios (H : W : L): Louden 1 : 1.4 : 1.9, Sepmeyer 1 : 1.14 : 1.39 / 1 : 1.28 : 1.54 / 1 : 1.6 : 2.33. Ratios only spread the modes; they don't fix them.</p></div>
    <div class="mth"><h4>Decay time per octave (${s.rtMode==='set' ? 'measured value used' : 'from the surfaces'})</h4><div class="formula">Sabine T = 0.161·V / A,  A = Σ Sᵢαᵢ     Eyring T = 0.161·V / (−S·ln(1 − ᾱ))
${d.rt.map(b=> `${String(b.f).padStart(4)} Hz  ᾱ ${b.am.toFixed(2)}  Sabine ${b.sab.toFixed(2)} s  Eyring ${b.eyr.toFixed(2)} s`).join('\n')}
EBU target Tm = 0.25·(V/100 m³)^(1/3) = ${d.Ttarget.toFixed(2)} s (0.2–0.4 s), ±0.05 s from 200 Hz to 4 kHz</div><p>V = ${d.V.toFixed(1)} m³. Coefficients from published tables; furniture, doors and room shape change real results, so measure (REW) when you can.</p></div>
    <div class="mth"><h4>Schroeder frequency, mode bandwidth, critical distance</h4><div class="formula">f_S = 2000·√(T/V) = ${d.fsch.toFixed(0)} Hz
mode bandwidth B = 2.2 / T = ${d.B.toFixed(1)} Hz  (Q = f/B, the same as ωT/13.8)
critical distance d_c = 0.057·√(Q·V/T) = ${d.dc.toFixed(2)} m  (Q = 2, a typical speaker; more directional speakers push it out);  your seat is ${d.dLis.toFixed(2)} m away</div></div>
    <div class="mth"><h4>Modes and the Bonello check</h4><div class="formula">f(nx,ny,nz) = c/2·√((nx/L)² + (ny/W)² + (nz/H)²)
third-octave counts of the modes below 200 Hz: ${d.bon.bands.map(b=> b.c+':'+b.n).join('  ')}
rule: counts never fall, and bands with under 5 modes hold no coincident modes (within 5%; sources differ on the exact threshold) → ${d.bon.ok ? 'passes' : 'fails'}</div><p>${d.modes.slice(0,16).map(m=> m.n.join('')+' '+m.f.toFixed(1)).join(' · ')} Hz</p></div>
    <div class="mth"><h4>Early reflections (image source)</h4><div class="formula">mirror the speaker in the surface;  Δ = |image − ear| − |speaker − ear|
delay = Δ/c,  level = 20·log(r_direct/r_reflected) + 10·log(1 − α),  first comb dip f = c/(2Δ)
target: within 15 ms, at least ${-d.lim} dB down (${s.rfz==='lede' ? 'LEDE' : 'ITU-R BS.1116 / EBU 3276'}); the speaker is treated as radiating equally in every direction</div></div>
    <div class="mth"><h4>Speaker-boundary dips (Allison)</h4><div class="formula">${d.sbir.map(b=> `${b.n}: d = ${b.d.toFixed(2)} m → c/(4d) = ${b.f.toFixed(0)} Hz`).join('\n')}</div><p>Each boundary adds up to +6 dB at low frequencies and a dip where its round trip is half a wavelength. Equal distances stack the dips; stagger them.</p></div>
    <div class="mth"><h4>Porous absorber depth</h4><div class="formula">works down to ≈ c/(10·t),  absorbs fully from ≈ c/(4·t)   (t = depth incl. air gap)
${RA_MAT[s.panel][0]}: t = ${d.absT*1000} mm → ≈${d.absLow.toFixed(0)} Hz,  full above ≈${d.absQ.toFixed(0)} Hz</div></div>
    <div class="mth"><h4>Response at the seat</h4><div class="formula">p(ω) ∝ Σ ψₙ(src)·ψₙ(rcv) / (ωₙ² − ω² + jωωₙ/Qₙ),  Qₙ = ωₙ·T/13.8
bass spread 25–200 Hz: ±${d.flat.toFixed(1)} dB,  seat-to-seat variation (0.6 m): ${d.msv.toFixed(1)} dB</div></div>
    <div class="mth"><h4>Several seats and subwoofers</h4><div class="formula">spread = mean over f of σ(L₁(f) … Lₙ(f))   (Welti's mean spatial variance, in dB)
each sub: p = g·e^(−jωτ)·Σ ψₙ(sub)·ψₙ(seat) / (ωₙ² − ω² + jωωₙ/Qₙ)
search: 1–4 subs from 8 spots (corners, wall middles), delays 0–10 ms in 2.5 ms steps${d.seatSpread!=null ? `
now: ${d.seatSpread.toFixed(1)} dB across ${s.seats} seats` : ''}</div><p>Placement presets: Cardas puts the woofers 0.276 × room width from the side walls and 0.447 × width from the front wall; the rule of thirds puts the speakers a third of the way into the room and the seat at two thirds; the 38% seat sits 38% of the length from the back wall.</p></div>`,
  guide:`<ul><li><b>More than one seat?</b> Set Seats, then press <b>Optimise subs for all seats</b>: it tries one to four subs in the corners and wall middles, with delays, and keeps the setup with the most even bass across the seats. Then level-match and EQ the subs as one.</li><li><b>Start with placement.</b> The scan button moves the seat and speakers to the flattest modelled bass. The often-quoted 38% seat is only a starting point: it happens to sit near a null of the 4th length mode, so check it here or by measuring.</li>
    <li><b>Equilateral layout:</b> speakers and head form a 60° triangle (ITU / EBU), speakers ideally 1 m or more from walls, tweeters at ear height.</li>
    <li><b>Speaker-boundary dips</b> sit at c/(4d). Only very close to the wall (under about 0.3 m) pushes the front-wall dip above the bass; 0.6 m still leaves it near 140 Hz. Make the distances to the front wall, side wall and floor different.</li>
    <li><b>Early reflections:</b> the Early reflections list shows where the first reflections land (the mirror trick: a friend slides a mirror along the wall until you see the tweeter). Absorb the side-wall and ceiling points; ITU / EBU want reflections in the first 15 ms at least 10 dB down.</li>
    <li><b>Decay time:</b> aim for the EBU target (0.2–0.4 s for home rooms) and keep the bands even. Thin panels only treat the mids and highs: depth sets the lowest frequency (about c / 10t), so use deep panels or an air gap for bass, best in corners where every mode has a pressure maximum.</li>
    <li><b>Carpet</b> absorbs mids and highs, not the bass; a rug still helps the floor reflection.</li>
    <li><b>Two or four subwoofers</b> at wall midpoints (Welti) even out the bass across seats far better than one.</li>
    <li>Below the Schroeder frequency, EQ can cut peaks but can't fill nulls: move things first.</li></ul>`,
  tests:[ ['Room: first axial length mode = c / 2L', ()=>{ const d = GT.room.compute(Object.assign({}, GT.room.defaults, { L:5, Wd:4, Ht:2.5 })); return Math.abs(d.first.f - 343/10) < 0.01 ? '' : d.first.f.toFixed(2); }],
          ['Room: Schroeder frequency from the set RT60', ()=>{ const d = GT.room.compute(Object.assign({}, GT.room.defaults, { rtMode:'set', T60:0.4 })); const e = 2000*Math.sqrt(0.4/(5.5*4*2.5)); return Math.abs(d.fsch-e)<1e-9 ? '' : d.fsch; }],
          ['Room: floor bounce 1.0 m woofer, 1.2 m ear, 1 m apart → 122.8 Hz', ()=>{ const r = raReflect([0,0,1.0], [0,1,1.2], 2, 0); return Math.abs(r.f1-122.8) < 0.2 ? '' : r.f1.toFixed(1); }],
          ['Room: Sabine 0.161·V/A and Eyring below Sabine', ()=>{ RA_MAT._t = ['t', [.1,.1,.1,.3,.3,.3]]; const r = raRT(50, [[85,'_t']]); delete RA_MAT._t; return Math.abs(r[0].sab - 0.161*50/8.5) < 1e-9 && r[3].eyr < r[3].sab ? '' : r[0].sab+' / '+r[3].eyr; }],
          ['Room: EBU ratio rule (Louden passes, cube fails)', ()=> raRatio(4.75, 3.5, 2.5).ok && !raRatio(3, 3, 3).ok ? '' : 'wrong'],
          ['Room: side-wall reflection point halfway when speaker and ear are the same distance from the wall', ()=>{ const r = raReflect([1,1,1.1], [1,3,1.1], 0, 0); return Math.abs(r.pt[1]-2) < 1e-9 && Math.abs(r.pt[0]) < 1e-9 ? '' : r.pt.join(','); }],
          ['Room: Bonello fails for a cube', ()=> !raBonello(raModes({ L:3, Wd:3, Ht:3 }, 500)).ok ? '' : 'passed'],
          ['Room: modal sum with no delays is unchanged by the per-source rewrite', ()=>{ const s = Object.assign({}, GT.room.defaults, { bass:'sub2' }), m = raModes(s, 300), fs = gLog(20, 200, 30), src = raSources(s), r = [s.Wd/2, s.lisY, s.lisZ];
            const one = raModal(s, m, src, r, 0.4, fs), split = raModalCx(s, m, [src[0]], r, 0.4, fs).map((c, i)=>{ const d = raModalCx(s, m, [src[1]], r, 0.4, fs)[i]; return gDb(Math.hypot(c[0] + d[0], c[1] + d[1])); });
            const e = Math.max(...one.map((v, i)=> Math.abs(v - split[i]))); return e < 1e-9 ? '' : e.toExponential(2); }],
          ['Room: a 1 ms delay turns the phase by 360° at 1 kHz and 36° at 100 Hz', ()=>{ const s = Object.assign({}, GT.room.defaults), m = raModes(s, 300), r = [s.Wd/2, s.lisY, s.lisZ], p = [0.25, 0.25, 0.3];
            const a = raModalCx(s, m, [p], r, 0.4, [100]), b = raModalCx(s, m, [[...p, 0.001]], r, 0.4, [100]); const ph = Math.atan2(a[0][1], a[0][0]) - Math.atan2(b[0][1], b[0][0]); const deg = ((ph*180/Math.PI) % 360 + 360) % 360; return Math.abs(deg - 36) < 0.01 ? '' : deg.toFixed(3)+'°'; }],
          ['Room: the sub optimiser never leaves the seats less even than before', ()=>{ const s = Object.assign({}, GT.room.defaults, { seats:3, bass:'sub1' }), r = raOptimise(s, 0.4); return r.score <= r.before + 1e-9 && /\|/.test(s.subCfg) ? '' : r.score.toFixed(2)+' vs '+r.before.toFixed(2); }],
          ['Room: Cardas preset puts the woofers 0.276·W from the side walls and 0.447·W from the front', ()=>{ const s = Object.assign({}, GT.room.defaults, { Wd:4 }); GT.room.action('cardas', s); const side = (s.Wd - s.spkX)/2; return Math.abs(side - 1.104) < 0.01 && Math.abs(s.spkY - 1.79) < 0.01 ? '' : side.toFixed(3)+' / '+s.spkY; }],
          ['Room: placement scan does not make the bass worse', ()=>{ const s = Object.assign({}, GT.room.defaults); const before = GT.room.compute(s).flat; const t = Object.assign({}, s); GT.room.action('suggest', t); GT.room.lastScanKey = null; return GT.room.compute(t).flat <= before + 0.3 ? '' : before.toFixed(2)+' → '+GT.room.compute(t).flat.toFixed(2); }] ],
};

function gRoomShape(s, W, H, L){ if(!window.lsdRoom || !s.shape || s.shape==='rect') return new THREE.BoxGeometry(W, H, L); const R = lsdRoom.R0(s), a = R.cutW, b = R.cutL, r = R.cutSide!=='left', k = R.cutEnd!=='front';
  let P = [[0,0],[R.W,0],[R.W,R.L],[0,R.L]]; if(R.shape==='l'){ const c = [[0,0],[R.W,0],[R.W,R.L-b],[R.W-a,R.L-b],[R.W-a,R.L],[0,R.L]]; P = c.map(p=> [r ? p[0] : R.W - p[0], k ? p[1] : R.L - p[1]]); }
  const sh = new THREE.Shape(P.map(p=> new THREE.Vector2(p[0]*1000 - W/2, L/2 - p[1]*1000))), g = new THREE.ExtrudeGeometry(sh, { depth:H, bevelEnabled:false }); g.rotateX(-Math.PI/2); g.translate(0, -H/2, 0);
  if(R.shape!=='l'){ const p = g.attributes.position; for(let i = 0; i < p.count; i++) if(p.getY(i) > 0) p.setY(i, 1000*rmTop(R, (p.getX(i) + W/2)/1000, (p.getZ(i) + L/2)/1000) - H/2); g.computeVertexNormals(); } return g; }
function gRoom(g, s, d){
  const M = 1000, L = s.L*M, W = s.Wd*M, H = s.Ht*M;
  const box = new THREE.Mesh(gRoomShape(s, W, H, L), new THREE.MeshStandardMaterial({ color:0xc9ced6, transparent:true, opacity:0.06, depthWrite:false, side:THREE.BackSide }));
  box.position.set(0, H/2, 0); if(s.place!=='out'){ g.add(box); gEdges(box, g); }
  const toW = p=> new THREE.Vector3(p[0]*M - W/2, p[2]*M, -L/2 + p[1]*M);
  const spkM = new THREE.MeshStandardMaterial({ color:0x2f6e73, roughness:0.6 }), subM = new THREE.MeshStandardMaterial({ color:0x3b3f47, roughness:0.7 });
  const L0 = [s.Wd/2 - s.spkX/2, s.spkY, s.spkZ], R0 = [s.Wd/2 + s.spkX/2, s.spkY, s.spkZ];
  [L0, R0].forEach(p=>{ const v = toW(p); const m = new THREE.Mesh(new THREE.BoxGeometry(250, 1000, 300), spkM); m.position.set(v.x, 500, v.z); g.add(m); });
  if(s.bass!=='stereo') d.srcs.forEach(p=>{ const v = toW(p); const m = new THREE.Mesh(new THREE.BoxGeometry(400, 420, 400), subM); m.position.set(v.x, 210, v.z); g.add(m); });
  const head = new THREE.Mesh(new THREE.SphereGeometry(110, 24, 16), new THREE.MeshStandardMaterial({ color:0xb5702f })); const r = toW(d.rcv); head.position.copy(r); g.add(head);
  { const cm = new THREE.MeshStandardMaterial({ color:0x6b5a4a, roughness:0.9 }), seat = new THREE.Mesh(new THREE.BoxGeometry(560, 120, 560), cm), back = new THREE.Mesh(new THREE.BoxGeometry(560, 560, 120), cm), sy = Math.max(300, r.y - 650);
    seat.position.set(r.x, sy, r.z + 60); back.position.set(r.x, sy + 340, r.z + 340); g.add(seat); g.add(back); }
  const pts = [toW([L0[0], L0[1], d.rcv[2]]), r, toW([R0[0], R0[1], d.rcv[2]]), toW([L0[0], L0[1], d.rcv[2]])];
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color:0xb5702f, transparent:true, opacity:0.6 })));
  // first-reflection points (left speaker) with their ray, coloured by the early-reflection check
  d.refl.forEach(f=>{
    if(f.behind || s.place==='out' && f.name!=='Floor') return;
    const col = !f.early ? 0x9aa1ab : (f.pass ? 0x3f9a5c : 0xd0503a);
    const p = toW(f.pt), sp = toW(d.spk);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([sp, p, r]), new THREE.LineBasicMaterial({ color:col, transparent:true, opacity:0.55 })));
    const dot = new THREE.Mesh(new THREE.CircleGeometry(f.ax===2 ? 140 : 110, 32), new THREE.MeshBasicMaterial({ color:col, side:THREE.DoubleSide, transparent:true, opacity:0.85, depthWrite:false }));
    dot.position.copy(p); if(f.ax===0) dot.rotation.y = Math.PI/2; else if(f.ax===2) dot.rotation.x = Math.PI/2; dot.position.x += f.ax===0 ? (f.pl===0 ? 6 : -6) : 0; dot.position.y += f.ax===2 ? (f.pl===0 ? 6 : -6) : 0; g.add(dot);
    // panels drawn where treatment is switched on
    const panel = (w, h, rot)=>{ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 60), new THREE.MeshStandardMaterial({ color:0x8a9bb0, roughness:0.95, transparent:true, opacity:0.7, depthWrite:false })); m.position.copy(p); rot(m); g.add(m); };
    if(s.trSide && f.ax===0) panel(1200, 600, m=>{ m.rotation.y = Math.PI/2; m.position.x += f.pl===0 ? 35 : -35; });
    if(s.trCeil && f.ax===2 && f.pl===s.Ht) panel(1800, 1200, m=>{ m.rotation.x = Math.PI/2; m.position.y -= 80; });
    if(s.trFloor && f.ax===2 && f.pl===0) panel(2000, 1400, m=>{ m.rotation.x = Math.PI/2; m.scale.z = 0.2; m.position.y += 8; });
  });
}

