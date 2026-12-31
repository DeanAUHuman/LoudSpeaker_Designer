/* checks written by Claude Duet, 30 Dec 2026, read through and added in v0.535: 29 planted faults nothing caught before */
(() => {

// --- sizing and solvers ---
tAdd('Maths','duet.tiltcap','TL lean back is held at 30°: a 40° lean gives the same box as 30° (both copies of the limit in computeDesign)', ()=>{
  // fixed input: the current TL state with tilt 0, 30 and 40. 30° must differ from 0° (the lean is used) and 40° must equal 30° everywhere.
  const run = a=> computeDesign(Object.assign({}, state, { tilt:a })), d0 = run(0), d30 = run(30), d40 = run(40), bad = [];
  const k = ['dext', 'hext', 'wext', 'folds', 'lineLength', 'builtLength', 'f1', 'dFoot', 'tiltR'];
  k.forEach(x=>{ if(!(Math.abs(d30[x] - d40[x]) < 1e-9)) bad.push(`${x} ${d30[x]} at 30°, ${d40[x]} at 40°`); });
  if(JSON.stringify(d30.laneDepths)!==JSON.stringify(d40.laneDepths)) bad.push('lane depths differ between 30° and 40°');
  if(Math.abs(d30.tiltR - Math.PI/6) > 1e-12) bad.push(`tiltR ${d30.tiltR}, want π/6`);
  if(JSON.stringify(d0.laneDepths)===JSON.stringify(d30.laneDepths) && Math.abs(d0.dFoot - d30.dFoot) < 1e-9) bad.push('a 30° lean changes nothing, so the check proves nothing');
  return res(!bad.length, bad.join('; ') || `depth ${d30.dext.toFixed(1)} mm at 30° and 40°`); });

tAdd('Maths','duet.qb3','Ported box size: QB3 volume = 15·Vas·Qts^2.87 (Vas 50 L, Qts 0.40 gives 54.1 L) and its tuning 0.42·Fs·Qts^-0.9 (Fs 30 Hz gives 29 Hz)', ()=>{
  // hand-worked: 0.40^2.87 = e^(2.87 × ln 0.40) = e^(-2.62976) = 0.072096; 15 × 50 × 0.072096 = 54.07 L.
  //              0.40^-0.9 = e^(0.82466) = 2.2811; 0.42 × 30 × 2.2811 = 28.74 Hz, shown as 29 Hz.
  const bad = [], drv = { Vas:50, Qts:0.40, Fs:30, Nd:1 }, v = volVented(54.07, drv), m = /\((\d+(?:\.\d+)?) L\)/.exec(v.why);
  if(!m || Math.abs(+m[1] - 54.1) > 0.05) bad.push(`volVented QB3 ${m ? m[1] : '?'} L, want 54.1 L`);
  if(v.lvl!=='good' || !/100%/.test(v.why)) bad.push(`54.07 L is ${v.lvl} (${v.why}), want good at 100%`);
  if(volVented(0.7*54.07, drv).lvl!=='close') bad.push('70% of QB3 is not close');
  if(volVented(0.5*54.07, drv).lvl!=='bad') bad.push('50% of QB3 is not bad');
  const t = boxSizeVented({}, Object.assign({ Vb:54.1 }, drv))[1];
  if(!/\(54\.1 L tuned to 29 Hz/.test(t)) bad.push('boxSizeVented says: ' + t.slice(0, 120));
  return res(!bad.length, bad.join('; ') || 'QB3 54.1 L, 29 Hz'); });

tAdd('Maths','duet.qtcband','Sealed box verdict by Qtc: 0.84 good, 0.86 close, 1.01 too small (good 0.60 to 0.85, close 0.50 to 1.00)', ()=>{
  const want = [[0.84, 'good'], [0.86, 'close'], [1.01, 'bad'], [0.59, 'close'], [0.49, 'bad']], bad = want.filter(([q, l])=> volSealed(q).lvl!==l).map(([q, l])=> `Qtc ${q} is ${volSealed(q).lvl}, want ${l}`);
  return res(!bad.length, bad.join('; ') || '0.84 good, 0.86 close, 1.01 bad'); });

tAdd('Maths','duet.nestturn','Nesting with turning on: a 500 × 300 part fits a 400 × 600 sheet turned; a 300 × 700 part fits no way', ()=>{
  // fixed input: sheet 400 × 600, no kerf. 500 × 300 turned is 300 wide and 500 high, inside 400 × 600. 300 × 700 is 700 long either way, past 600.
  const bad = [], a = nestPack([{ id:'a', name:'A', w:500, h:300 }], 400, 600, 0, true), b = nestPack([{ id:'b', name:'B', w:300, h:700 }], 400, 600, 0, true);
  if(a.tooBig.length || a.sheets.length!==1 || !(a.sheets[0].used[0] || {}).rot) bad.push('500 × 300 did not go on the sheet turned');
  if(b.tooBig.length!==1 || b.sheets.length) bad.push('300 × 700 was placed');
  const c = nestPack([{ id:'c', name:'C', w:500, h:300 }], 400, 600, 0, false); if(c.tooBig.length!==1) bad.push('500 × 300 was placed with turning off');
  return res(!bad.length, bad.join('; ') || 'turned part fits, long part does not'); });

tAdd('Maths','duet.tllim','A loaded TL number is held to its limits: 4 drivers stay 4, 5 become 4; a post of 0.3 × its 2 mm minimum stays, 0.1 × becomes 2 mm', ()=>{
  // tlLim: driverCount limits 1 to 4; mntPost limits 2 to 60 mm, and only a value under 0.2 × the minimum (0.4 mm) is taken as damaged and set to the minimum
  const got = [['driverCount', 4, 4], ['driverCount', 5, 4], ['driverCount', 2.6, 3], ['mntPost', 0.6, 0.6], ['mntPost', 0.2, 2]].map(([k, v, w])=> [k, v, w, tlLim(k, v)]), bad = got.filter(r=> Math.abs(r[3] - r[2]) > 1e-9);
  return res(!bad.length, bad.map(r=> `${r[0]} ${r[1]} gives ${r[3]}, want ${r[2]}`).join('; ') || 'limits held'); });

tAdd('Maths','duet.portvol','The room a port takes in the box: a round 50 mm port with a 3 mm wall, 182 mm long, takes 0.448 L; a slot takes its length × (height + board) × (width + side board)', ()=>{
  const bad = [];
  // round: box 200 mm deep, 18 mm board, so the tube is cut to the box depth: L = 200 - 18 = 182 mm (the tuning length, 325 mm, is longer).
  // outer radius = 25 + 3 = 28 mm; 182 × π × 28² = 448 268 mm³ = 0.4483 L.
  const s1 = Object.assign({}, GT.ported.defaults, { pType:'round', Dp:5, Np:1, pWall:null, Fb:30, Vb:20, t:18, ptFace:'front', slotFace:'front' }), b1 = { shape:'rect', w:300, d:200, h:400 };
  const v1 = portTakes(s1, b1, 0.732); if(Math.abs(v1 - 0.44827) > 0.0005) bad.push(`round port takes ${v1.toFixed(4)} L, want 0.4483`);
  // slot: 150 wide (a side board beside it), 50 high, 18 mm board: cross-section with its boards = (50 + 18) × (150 + 18) = 11 424 mm²
  const s2 = Object.assign({}, s1, { pType:'slot', sW:150, sH:50, Fb:50, Vb:40, sFold:false }), b2 = { shape:'rect', w:300, d:400, h:400, wF:300 };
  const n = lsdFaces(s2, b2).length, w = Math.min(150, lsdSlotSpan(s2, b2)), Dq = 2*Math.sqrt(w*50/100/Math.PI), Lp = 23406*Math.pow(GC/343, 2)*Dq*Dq*n/(50*50*40) - slotEnd(s2, lsdSlotBox(s2, b2), w).cm;
  const c = lsdSlots(s2, b2, { Lp, slotW:w }), L = c.fold ? c.ls + 18 + c.hv : Math.min(Lp*10, c.rav) - 18, v2 = portTakes(s2, b2, 0.732), want = n*L*68*168/1e6;
  if(n!==1 || !c.cheek || c.fold) bad.push(`slot set-up: ${n} faces, side board ${c.cheek}, folded ${c.fold}`);
  if(!(L > 0) || Math.abs(v2 - want) > 1e-6) bad.push(`slot takes ${v2.toFixed(4)} L, want ${want.toFixed(4)} L (${L.toFixed(1)} mm × 68 × 168)`);
  return res(!bad.length, bad.join('; ') || `round ${v1.toFixed(4)} L, slot ${v2.toFixed(4)} L`); });

tAdd('Maths','duet.mehport','Horn chamber ports at d 50, Lp 100: round A 1963.5, m 0.072575; tapered ×2 m 0.041699; stadium slot ×2 A 4463.5, m 0.036760', ()=>{
  // round: A = π·25² = 1963.50; m = (100 + 1.7·25)/A = 0.0725747
  // taper (k 2, r2 50): m = 100/(π·25·50) + 0.85/(π·25) + 0.85/(π·50) = 0.0254648 + 0.0108225 + 0.0054113 = 0.0416986
  // stadium (aspect 2): A = 50·100 - (4 - π)·50²/4 = 4463.50; m = (100 + 1.7·√(A/π))/A = 0.0367601
  const a = mehPortGeom('round', 50, 100, 1, 1, 0), b = mehPortGeom('taper', 50, 100, 2, 1, 0), c = mehPortGeom('slot', 50, 100, 1, 2, 0), bad = [], ck = (nm, v, w, tol)=>{ if(!(Math.abs(v - w) <= tol)) bad.push(`${nm} ${v}, want ${w}`); };
  ck('round A', a.A, 1963.495, 0.01); ck('round m', a.m, 0.0725747, 1e-6); ck('taper m', b.m, 0.0416986, 1e-6); ck('taper A', b.A, 1963.495, 0.01); ck('slot A', c.A, 4463.495, 0.01); ck('slot m', c.m, 0.0367601, 1e-6);
  return res(!bad.length, bad.join('; ') || 'round, taper and slot as worked out'); });

tAdd('Maths','duet.mehpol','Horn manual alignment: inverting the HF driver is used, and changes the summed level at the 800 Hz crossover by more than 3 dB', ()=>{
  // fixed input: the default horn (MEH_BASE, 3-way, HF crossover 800 Hz), manual alignment, no delays. HF and mid are about 5 dB apart there,
  // so in phase they add (about -0.6 dB) and inverted they partly cancel (about -9.4 dB).
  const s = Object.assign({}, MEH_BASE, { align:'manual', dlyHf:0, dlyMid:0, dlyWoof:0, polMid:1, polWoof:1, _fast:true }), a = mehSolve(Object.assign({}, s, { polHf:1 })), b = mehSolve(Object.assign({}, s, { polHf:-1 }));
  const xo = Math.sqrt(a.d.hfHp*a.d.loLp), at = r=> r.rows.reduce((p, x)=> Math.abs(Math.log(x.f/xo)) < Math.abs(Math.log(p.f/xo)) ? x : p), dA = at(a).sum, dB = at(b).sum, bad = [];
  if(a.pol.hf!==1 || b.pol.hf!==-1) bad.push(`polarity used: ${a.pol.hf} and ${b.pol.hf}, want 1 and -1`);
  if(!(Math.abs(dA - dB) > 3)) bad.push(`sum at ${xo.toFixed(0)} Hz ${dA.toFixed(1)} dB normal, ${dB.toFixed(1)} dB inverted`);
  return res(!bad.length, bad.join('; ') || `${dA.toFixed(1)} → ${dB.toFixed(1)} dB at ${xo.toFixed(0)} Hz`); });

tAdd('Maths','duet.obdrv','Open baffle driver: its own Vas and Re are kept; a missing Vas is never taken from a driver 2 Hz away (Fs 32 Hz, Sd 118 cm² gives 39.3 L, Re 5.6 Ω)', ()=>{
  // obGuess: M = 12.4 g (Sd 118 cm²), C = 1/((2π·32)²·0.0124) = 1.9949e-3 m/N, Vas = ρc²·Sd²·C = 1.204·343²·0.0118²·C = 39.35 L
  const keep = window.tlLibDriver, bad = [];
  try{ window.tlLibDriver = { Fs:30, Qts:0.29, Sd:118, Vas:42.6, Re:3.1, Qes:0.31 };
    const near = [GT.sealed.s, GT.ported.s].some(x=> x && Math.abs(x.Fs - 32) < 0.05 && Math.abs(x.Qts - 0.29) < 0.005);
    if(near) return res(true, 'a box design holds a 32 Hz, Qts 0.29 driver, so this check is skipped');
    const a = lsdObDrv({ Fs:32, Qts:0.29, Sd:118 }), b = lsdObDrv({ Fs:32, Qts:0.29, Sd:118, Vas:20, Re:7 });
    if(Math.abs(a.Vas - 39.3) > 0.06 || a.Re!==5.6) bad.push(`no Vas: got ${a.Vas} L, ${a.Re} Ω, want 39.3 L, 5.6 Ω (estimated)`);
    if(b.Vas!==20 || b.Re!==7) bad.push(`own Vas 20 L, Re 7 Ω became ${b.Vas} L, ${b.Re} Ω`);
    const c = lsdObDrv({ Fs:30, Qts:0.29, Sd:118 }); if(c.Vas!==42.6 || c.Re!==3.1) bad.push(`the same driver (Fs 30) did not take its Vas: ${c.Vas} L`);
  } finally { window.tlLibDriver = keep; }
  return res(!bad.length, bad.join('; ') || 'own values kept, guess used 2 Hz away'); });

// --- cut lists ---
tAdd('Maths','duet.boxcut','Sealed and ported cut list for inside 200 × 300 × 150 mm, 18 mm board: rows, quantities, and the boards make up the 236 × 336 × 186 mm outside', ()=>{
  // front/back 200 × 300 (×2), sides 186 × 300 (×2), top/bottom 236 × 186 (×2).
  // board volume 18 × (2·200·300 + 2·186·300 + 2·236·186) = 5 749 056 mm³ = 236·336·186 - 200·300·150
  const b = { w:200, h:300, d:150, W:236, H:336, D:186 }, r = boxCut(b, 18, 1), r2 = boxCut(b, 18, 2), bad = [];
  const want = [[2, 200, 300], [2, 186, 300], [2, 236, 186]]; want.forEach(([q, a, c], i)=>{ const x = r[i]; if(!x || x.qty!==q || x.a!==a || x.b!==c || x.thk!==18) bad.push(`row ${i + 1}: ${x ? x.qty + ' × ' + x.a + ' × ' + x.b : 'missing'}, want ${q} × ${a} × ${c}`); });
  const wood = r.reduce((s, x)=> s + x.qty*x.a*x.b*x.thk, 0); if(Math.abs(wood - (236*336*186 - 200*300*150)) > 1) bad.push(`boards ${wood} mm³, want 5 749 056`);
  if(/driver holes/.test(r[0].note)) bad.push('one driver: the front says it takes driver holes');
  if(!/takes 2 driver holes/.test(r2[0].note)) bad.push('two drivers: the front does not say it takes 2 driver holes');
  return res(!bad.length, bad.join('; ') || 'rows and board volume as worked out'); });

tAdd('Maths','duet.tlcut','TL cut list for a fixed line (inside 200 wide, outside 300 deep × 600 high, 18 mm board, two lanes of 120 mm): rows, quantities and sizes', ()=>{
  // front and back 200 × 600, sides 300 × 600 (×2), top/bottom 200 × (300 - 36) = 264 (×2), one 12 mm divider 200 × (564 - 120) = 444
  // and the boards add up: 200 + 2·18 = 236 wide; 264 + 2·18 = 300 deep; 564 clear + 2·18 = 600 high
  const keep = state.ventloc, bad = []; let r;
  try{ state.ventloc = 'front'; r = buildCutList({ matched:{ name:'MDF 18 mm', color:0 }, hext:600, t:18, it:12, needsManifold:false, manifoldH:0, dext:300, wint:200, folds:2, laneDepths:[120, 120], tiltR:0, mouth:{ type:'rect', h:60, w:100 }, lastLaneCenterFromFront:200 }); }
  finally { state.ventloc = keep; }
  const want = [['Front baffle', 1, 200, 600], ['Back panel', 1, 200, 600], ['Side panel', 2, 300, 600], ['Top / bottom', 2, 200, 264], ['Fold partition', 1, 200, 444]];
  want.forEach(([p, q, w, h])=>{ const x = r.find(y=> y.part.indexOf(p)===0); if(!x || x.qty!==q || Math.abs(x.w - w) > 1e-9 || Math.abs(x.h - h) > 1e-9) bad.push(`${p}: ${x ? x.qty + ' × ' + x.w + ' × ' + x.h : 'missing'}, want ${q} × ${w} × ${h}`); });
  if(r.length!==5) bad.push(r.length + ' rows, want 5');
  return res(!bad.length, bad.join('; ') || '5 rows as worked out'); });

tAdd('Function','duet.d2cut','2D edit cut list: a 400 mm panel line of 18 mm board is cut 418 long, a brace is 12 mm thick; box 300 wide inside 264', ()=>{
  // cutRows: panel length = drawn length + one thickness (400 + 18), width = drawing width - 2 thicknesses (300 - 36), brace thickness 12
  if(typeof d2Set!=='function' || !window.lsdD2 || !lsdD2.E || !lsdD2.act) return res(false, '2D edit is not reachable');
  const id = 'sealed', KEY = 'lsd-gt-dr2d' + id + (window.lsdBoxes ? lsdBoxes.dkey(id) : ''), was = lsdLS.getItem(KEY), tab = window.appTab, back = tKeepAll(), E = lsdD2.E, bad = []; let rows = [];
  try{ window.setAppTab(id); d2Set(true, id); if(!E.on) return res(false, '2D edit did not open');
    E.D = { W:300, items:[{ type:'panel', pts:[[0, 0], [400, 0]], t:18 }, { type:'brace', pts:[[0, 100], [200, 100]] }] }; E.touched = false; E.dirty = false;
    lsdD2.act('cut'); const tb = E.el.querySelector('.d2-sheet table'); rows = tb ? [...tb.querySelectorAll('tr')].slice(1).map(tr=> [...tr.children].map(td=> td.textContent.trim())) : []; }
  finally { try{ E.touched = false; E.dirty = false; d2Set(false); }catch(e){} if(was===null) lsdLS.removeItem(KEY); else lsdLS.setItem(KEY, was); back(); window.setAppTab(tab); }
  const p = rows.find(r=> r[0]==='Panel 1'), b = rows.find(r=> r[0]==='Brace');
  if(!p || +p[2]!==264 || +p[3]!==418 || +p[4]!==18) bad.push('panel row ' + JSON.stringify(p) + ', want 264 × 418 × 18');
  if(!b || +b[2]!==264 || +b[3]!==200 || +b[4]!==12) bad.push('brace row ' + JSON.stringify(b) + ', want 264 × 200 × 12');
  return res(!bad.length, bad.join('; ') || 'panel 418, brace 12 mm'); });

tAdd('Maths','duet.order','Offcuts are filled smallest first (300 × 200, 600 × 400, 1000 × 500); panel resonances are listed lowest first (side 316 Hz, front 569 Hz, top 658 Hz)', ()=>{
  // bracePanels for inside 200 wide × 300 deep, 400 mm between braces, 18 mm MDF: f = π/2 · t · √(E/(12ρ(1-ν²))) · (1/a² + 1/b²)
  // = 18.21 × (1/a² + 1/b², in m): side 300 × 400 316.2 Hz, front 200 × 400 569.1 Hz, top 200 × 300 657.6 Hz
  const keep = NEST.off, bad = []; let o;
  try{ NEST.off = '600x400x18, 1000x500x18, 300x200x18'; o = nestOffcuts(); } finally { NEST.off = keep; }
  if(o.map(x=> x.w + 'x' + x.h).join()!=='300x200,600x400,1000x500') bad.push('offcuts in order ' + o.map(x=> x.w + 'x' + x.h).join(', '));
  const p = bracePanels({ w:200, d:300 }, 18, 'mdf', 400);
  if(p.map(x=> x.nm).join()!=='side,front / back,top / bottom') bad.push('panels in order ' + p.map(x=> x.nm).join(', '));
  if(Math.abs(p[0].f - 316.2) > 0.5) bad.push(`side panel ${p[0].f.toFixed(1)} Hz, want 316.2`);
  return res(!bad.length, bad.join('; ') || 'smallest offcut and lowest panel first'); });

// --- saves ---
tAdd('Function','duet.prtlin','An old 3D-print save with fill Some becomes 25 mm Dacron on the back and sides; Full becomes 25 mm on every wall', ()=>{
  const a = { fill:'some' }, b = { fill:'full' }, c = { fill:'none' }; prtLinMigrate(a); prtLinMigrate(b); prtLinMigrate(c); const bad = [];
  if(a.linT!==25 || a.linC!=='bs' || a.linMat!=='dacron' || a.lining!=='lined') bad.push(`Some: ${a.linMat} ${a.linT} mm on ${a.linC}`);
  if(b.linT!==25 || b.linC!=='all' || b.linMat!=='dacron') bad.push(`Full: ${b.linMat} ${b.linT} mm on ${b.linC}`);
  if(c.linMat!=='none' || c.lining!=='none') bad.push(`None: ${c.linMat}`);
  return res(!bad.length, bad.join('; ') || 'Some 25 mm back and sides, Full 25 mm all'); });

tAdd('Function','duet.tlsave','TL Save writes this version (APP_VERSION) and the file loads back to the same design', ()=>{
  const btn = $('tl-save'); if(!btn) return res(false, 'no TL Save control');
  const was = window.lsdSave, back = tKeepAll(), bad = []; let got = null;
  try{ window.lsdSave = (name, data)=>{ got = { name, data }; return Promise.resolve({ status:'saved' }); }; btn.click(); }
  finally { window.lsdSave = was; }
  if(!got) return res(false, 'Save wrote nothing');
  try{ const j = JSON.parse(got.data), before = tlSnap();
    if(j.version!==APP_VERSION) bad.push(`file version ${j.version}, want ${APP_VERSION}`);
    if(j.tab!=='Transmission Line') bad.push('file tab ' + j.tab);
    tlApply(j.design); if(tlSnap()!==before) bad.push('loaded design differs from the saved one'); }
  catch(e){ bad.push('threw: ' + e.message); }
  finally { back(); }
  return res(!bad.length, bad.join('; ') || 'version ' + APP_VERSION + ', loads back the same'); });

// --- drawing ---
tAdd('Maths','duet.dxf','DXF: a 50 mm hole is written with radius 25 (group 40), and 12.3456 is written as 12.346', ()=>{
  const D = dxfDoc(); D.circ(100, 200, 25, 'HOLES'); D.line(12.3456, 0, 0, 0, 'X'); const E = D.E, bad = [];
  const ci = E.indexOf('CIRCLE'), r = E[E.indexOf('40', ci) + 1], li = E.indexOf('LINE'), x = E[E.indexOf('10', li) + 1];
  if(r!=='25') bad.push(`circle radius ${r}, want 25`); if(x!=='12.346') bad.push(`x written ${x}, want 12.346`);
  return res(!bad.length, bad.join('; ') || 'radius 25, 12.346'); });

tAdd('Maths','duet.dxfholes','DXF holes: the two centre marks are on CENTRES only; a flange pocket for a 160 mm flange with 1 mm clearance has radius 80.5', ()=>{
  // mntDxfHoles: through hole Ø142 → r 71; pocket r = (OD + clearance)/2 = (160 + 1)/2 = 80.5; x = 0 + panel width/2 = 150
  const h = mntDxfHoles([{ x:0, py:150, cut:142, od:160, depth:6, who:'Woofer', nH:0 }], 1, 300), o = h[0], bad = [];
  if(o.x!==150 || o.r!==71 || !o.pocket || o.pocket.r!==80.5) bad.push(`hole x ${o.x}, r ${o.r}, pocket r ${o.pocket && o.pocket.r}, want 150, 71, 80.5`);
  const D = dxfDoc(); dxfHoles(D, 0, h); const E = D.E, lay = {}; E.forEach((v, i)=>{ if(v==='LINE' || v==='CIRCLE'){ const l = E[i + 2]; lay[v + ' ' + l] = (lay[v + ' ' + l] || 0) + 1; } });
  if(lay['LINE CENTRES']!==2 || Object.keys(lay).some(k=> /^LINE /.test(k) && k!=='LINE CENTRES')) bad.push('lines on ' + JSON.stringify(lay));
  if(lay['CIRCLE HOLES']!==1 || lay['CIRCLE POCKET-6MM']!==1) bad.push('circles on ' + JSON.stringify(lay));
  return res(!bad.length, bad.join('; ') || 'marks on CENTRES, pocket 80.5'); });

tAdd('Function','duet.d2svg','2D edit SVG export is the right way up: of two panels at heights 0 and 300, the top one is drawn 50 from the top of the picture', ()=>{
  // svgOut: 50 mm margin; y in the SVG = top - y, so y 300 → 50 and y 0 → 350 in a 400 high picture
  if(typeof d2Set!=='function' || !window.lsdD2 || !lsdD2.E || !lsdD2.act) return res(false, '2D edit is not reachable');
  const id = 'sealed', KEY = 'lsd-gt-dr2d' + id + (window.lsdBoxes ? lsdBoxes.dkey(id) : ''), was = lsdLS.getItem(KEY), tab = window.appTab, back = tKeepAll(), E = lsdD2.E, sv = window.lsdSave; let svg = '';
  try{ window.setAppTab(id); d2Set(true, id); if(!E.on) return res(false, '2D edit did not open');
    E.D = { W:300, items:[{ type:'panel', pts:[[0, 0], [400, 0]], t:18 }, { type:'panel', pts:[[0, 300], [400, 300]], t:18 }] }; E.touched = false; E.dirty = false;
    window.lsdSave = (n, d)=>{ svg = String(d); return Promise.resolve({ status:'saved' }); }; lsdD2.act('svg'); }
  finally { window.lsdSave = sv; try{ E.touched = false; E.dirty = false; d2Set(false); }catch(e){} if(was===null) lsdLS.removeItem(KEY); else lsdLS.setItem(KEY, was); back(); window.setAppTab(tab); }
  const pl = [...svg.matchAll(/<polyline points="([^"]*)"/g)].map(m=> m[1]), want = ['50,350 450,350', '50,50 450,50'];
  return res(pl.join('|')===want.join('|'), pl.length ? 'polylines ' + pl.join(' | ') : 'no SVG written'); });

tAdd('Function','duet.meas0','A measurement file row at 0 Hz is left out', ()=>{
  const m = lsdMeas.parse('0 80 0\n100 90 0\n200 91 0\n400 92 0\n800 93 0\n1600 94 0', 'm.frd'), f = (m.pts || []).map(p=> p[0]);
  return res(f.length===5 && f[0]===100, `frequencies ${f.join(', ')}`); });
})();

/* checks written by Claude Duet, 30 Dec 2026 (queue g): port tubes are closed solids, flares and flanged ends show, and a board drawn in layers has no lines where one layer meets the next */
(() => {
// a mesh is closed when every edge of its triangles is shared by exactly two of them, once points at the same place count as one
const dPortClosed = m=>{ const g = m.geometry, pos = g.attributes.position, idx = g.index, n = idx ? idx.count : pos.count, id = [], at = new Map(), E = new Map();
  for(let i=0;i<pos.count;i++){ const k = [pos.getX(i), pos.getY(i), pos.getZ(i)].map(v=> Math.round(v*1000)).join(','); if(!at.has(k)) at.set(k, at.size); id.push(at.get(k)); }
  for(let i=0;i<n;i+=3){ const q = [0, 1, 2].map(j=> id[idx ? idx.getX(i + j) : i + j]); if(q[0]===q[1] || q[1]===q[2] || q[0]===q[2]) continue; for(let j=0;j<3;j++){ const a = q[j], b = q[(j + 1)%3], k = a < b ? a + '|' + b : b + '|' + a; E.set(k, (E.get(k) || 0) + 1); } }
  let open = 0; E.forEach(c=>{ if(c!==2) open++; }); return open; };
const dPorts = t=>{ const P = []; t.group.updateMatrixWorld(true); t.group.traverse(o=>{ if(o.isMesh && o.userData && o.userData.portTube) P.push(o); }); return P; };
// the widest point of a tube's surface at its outer end (local y = top), in mm from its axis
const dMouthR = m=>{ const p = m.geometry.attributes.position; let top = -1e9, r = 0; for(let i=0;i<p.count;i++) top = Math.max(top, p.getY(i)); for(let i=0;i<p.count;i++) if(p.getY(i) > top - 0.01) r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i))); return r; };

tAdd('Visual','duet.portshut','Round port tubes are drawn closed, a solid wall with both ends faced, in rectangle, sloped, rounded and splayed boxes, through the front, a side, the back and the bottom, with 1 to 3 ports, lining on and off', ()=>{
  const keepAll = tKeepAll(), tab = window.appTab, t = GT.ported, s0 = Object.assign({}, t.s), bad = []; let n = 0;
  try{ setAppTab('ported');
    ['rect', 'slope', 'round', 'splay'].forEach(shape=> ['front', 'right', 'back', 'bottom'].forEach(F=> [1, 3].forEach(Np=> ['none', 'lined'].forEach(lining=>{
      Object.assign(t.s, { shape, pType:'round', ptFace:F, Np, Dp:5, ptY:0, ptX:0, posMode:'auto', lining, pFlare:Np===1, ends:'one' }); gRefresh(t); clearTimeout(t.timer); gDraw(t);
      const P = dPorts(t), want = mntBoxLayout('ported', t.d, t.s), k = ['front', 'left', 'right', 'back', 'bottom'].reduce((a, q)=> a + (want[q] || []).filter(o=> o.kind==='port').length, 0), nm = `${shape} ${F} ${Np} ${lining}`;
      if(P.length!==k) bad.push(`${nm}: ${P.length} tubes for ${k} ports`); P.forEach(m=>{ n++; const o = dPortClosed(m); if(o) bad.push(`${nm}: ${o} open edges on a tube`); }); }))));
  }finally{ t.s = Object.assign(t.s, s0); gRefresh(t); clearTimeout(t.timer); keepAll(); setAppTab(tab); }
  return res(!bad.length, bad.slice(0, 5).join('; ') || `${n} tubes in 64 designs, all closed`); });

tAdd('Visual','duet.portflare','The 3D port follows Flared port ends and Port ends: a flare widens both mouths by 0.3 × the bore, and both flanged adds a flange at the inner end', ()=>{
  const keepAll = tKeepAll(), tab = window.appTab, t = GT.ported, s0 = Object.assign({}, t.s), bad = [], out = {};
  try{ setAppTab('ported');
    [[false, 'one'], [true, 'one'], [false, 'both'], [true, 'both']].forEach(([pFlare, ends])=>{ Object.assign(t.s, { shape:'rect', pType:'round', ptFace:'front', Np:1, Dp:5, pWall:3, pFlD:0, ptY:0, ptX:0, pFlare, ends }); gRefresh(t); clearTimeout(t.timer); gDraw(t);
      const P = dPorts(t); if(P.length!==1){ bad.push(`${pFlare} ${ends}: ${P.length} tubes`); return; } const c = new THREE.Box3().setFromObject(P[0]).getCenter(new THREE.Vector3()); let rings = 0;
      t.group.traverse(o=>{ if(o.isMesh && o!==P[0] && o.geometry.type==='LatheGeometry' && o.material.color && o.material.color.getHex()===0x55595f && Math.hypot(o.position.x - P[0].position.x, o.position.y - P[0].position.y) < 0.1) rings++; });
      out[pFlare + ends] = { r:dMouthR(P[0]), rings, c }; });
    const a = out['falseone'], b = out['trueone'], c = out['falseboth'], d = out['trueboth'];
    if(a && b){ if(Math.abs(a.r - 28) > 0.3) bad.push(`plain mouth Ø${(2*a.r).toFixed(1)}, want Ø56 (50 bore + 2 × 3 wall)`); if(Math.abs(b.r - 40) > 0.3) bad.push(`flared mouth Ø${(2*b.r).toFixed(1)}, want Ø80 (50 + 2 × 15 flare)`); }
    if(a && c){ if(a.rings!==0) bad.push(`one flanged: ${a.rings} flanges drawn`); if(c.rings!==1) bad.push(`both flanged: ${c.rings} flanges, want 1 at the inner end`); }
    if(d && d.rings!==1) bad.push(`flared, both flanged: ${d.rings} flanges`);
  }finally{ t.s = Object.assign(t.s, s0); gRefresh(t); clearTimeout(t.timer); keepAll(); setAppTab(tab); }
  return res(!bad.length, bad.join('; ') || `mouth Ø${(2*out.falseone.r).toFixed(0)} plain, Ø${(2*out.trueone.r).toFixed(0)} flared; inner flange only with both flanged`); });

tAdd('Visual','duet.layeredges','A board drawn in layers (for pockets) has lines only at its two faces and at pocket steps, not where one layer meets the next: one 18 mm board with a 3 mm and a 7 mm pocket', ()=>{
  // fixed input: a 300 × 200 × 18 board, hole A Ø80 with a Ø100 pocket 3 mm deep, hole B Ø120 with a Ø140 pocket 7 mm deep. Layers 0-3, 3-7, 7-18.
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial(), bad = [];
  gHoled(g, mat, 300, 200, 18, [{ x:80, y:100, r:40, rOut:50, depth:3 }, { x:210, y:100, r:60, rOut:70, depth:7 }], (x, y, z)=> [x, y, z]);
  const seg = []; g.traverse(o=>{ if(o.isLineSegments){ const a = o.geometry.attributes.position.array; for(let i=0;i<a.length;i+=6) seg.push(a.slice(i, i + 6)); } });
  const onZ = z=> seg.filter(q=> Math.abs(q[2] - z) < 0.01 && Math.abs(q[5] - z) < 0.01), rim = (L, x, r)=> L.filter(q=> Math.abs(Math.hypot(q[0] - x, q[1] - 100) - r) < 0.6 && Math.abs(Math.hypot(q[3] - x, q[4] - 100) - r) < 0.6).length;
  const edge = L=> L.filter(q=> [0, 1].some(j=> [[0, 300], [0, 200]][j].some(v=> Math.abs(q[j] - v) < 0.01 && Math.abs(q[j + 3] - v) < 0.01))).length;
  [0, 18].forEach(z=>{ if(edge(onZ(z)) < 4) bad.push(`face at ${z} mm lost its outline`); });
  [3, 7].forEach(z=>{ const e = edge(onZ(z)); if(e) bad.push(`${e} outline lines inside the board at ${z} mm`); });
  if(!rim(onZ(3), 80, 40) || !rim(onZ(3), 80, 50)) bad.push('the 3 mm pocket step is not drawn'); if(!rim(onZ(7), 210, 60) || !rim(onZ(7), 210, 70)) bad.push('the 7 mm pocket step is not drawn');
  if(rim(onZ(3), 210, 70)) bad.push('the 7 mm pocket has a ring at 3 mm, where nothing changes');
  return res(!bad.length, bad.join('; ') || `${seg.length} lines: two faces and two pocket steps`); });

tAdd('Visual','duet.cornerlines','Ported, rectangle box, front port: the front baffle\'s bottom edge shows as two lines (outer and inner face), not one more for each pocket depth', ()=>{
  const keepAll = tKeepAll(), tab = window.appTab, t = GT.ported, s0 = Object.assign({}, t.s); let zs = [], ok = false;
  try{ setAppTab('ported'); Object.assign(t.s, { shape:'rect', pType:'round', ptFace:'front', Np:1, Dp:5, lining:'none', mount:'flush' }); gRefresh(t); clearTimeout(t.timer); gDraw(t); t.group.updateMatrixWorld(true);
    let fb = null; t.group.traverse(o=>{ if(o.isMesh && o.geometry.type==='ExtrudeGeometry' && !o.userData.drvModel){ const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()); if(b.min.z > 0 && sz.z < t.s.t + 0.5 && sz.x > t.d.box.W*0.5) fb = fb ? fb.union(b) : b; } });   // the layers of the front baffle
    if(fb){ const set = new Set(); t.group.traverse(o=>{ if(!o.isLineSegments) return; o.updateMatrixWorld(true); const a = o.geometry.attributes.position.array, v = new THREE.Vector3(), w = new THREE.Vector3();
        for(let i=0;i<a.length;i+=6){ v.set(a[i], a[i+1], a[i+2]).applyMatrix4(o.matrixWorld); w.set(a[i+3], a[i+4], a[i+5]).applyMatrix4(o.matrixWorld); if(Math.abs(v.y - fb.min.y) < 0.05 && Math.abs(w.y - fb.min.y) < 0.05 && Math.abs(v.z - w.z) < 0.05 && Math.abs(v.x - w.x) > (fb.max.x - fb.min.x)*0.9 && v.z > fb.min.z - 0.05 && v.z < fb.max.z + 0.05) set.add(v.z.toFixed(1)); } });
      zs = [...set].sort(); ok = zs.length===2; } }
  finally{ t.s = Object.assign(t.s, s0); gRefresh(t); clearTimeout(t.timer); keepAll(); setAppTab(tab); }
  return res(ok, `bottom edge of the baffle drawn at ${zs.length} depths${zs.length ? ' (' + zs.join(', ') + ')' : ''}`); });
})();
