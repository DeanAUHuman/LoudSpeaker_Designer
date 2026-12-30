// ---------------------------------------------------------------
// Approximate frequency response (illustrative, not a full solve)
// ---------------------------------------------------------------
function driverMagnitude(f, Fs, Qts){
  const x = f/Fs;
  const num = x*x;
  const denom = Math.sqrt(Math.pow(1-x*x,2) + Math.pow(x/Math.max(Qts,0.05),2));
  return num/Math.max(denom,1e-6);
}
// Fibre fill acts as acoustic resistance along the line: it slows the
// effective propagation speed (so the real standing-wave frequencies sit a
// little below the design target -- a well-known, simplified rule of
// thumb, not a full resistive-line solve) and absorbs energy, damping and
// broadening the resonance peaks -- much more so for the higher harmonics
// than the fundamental, since fill is a far better absorber at the shorter
// wavelengths those represent.
function stuffingEffects(){
  const density = Math.max(0, Math.min(1, (state.stuffingDensity||0)/100));
  const speedFactor = 1 - 0.15*density; // up to ~15% slower at max density
  return { density, speedFactor };
}
function lineResonanceBoost(f, f1, density){
  const harmonics = [ {n:1, amp:1.05}, {n:3, amp:0.5}, {n:5, amp:0.3}, {n:7, amp:0.2} ];
  const Qline = 7 * (1 - 0.55*density); // heavier fill broadens (damps) every peak
  let extra = 0;
  harmonics.forEach(h=>{
    const fi = f1*h.n;
    const bw = fi/Math.max(Qline,1.2);
    // The fundamental is barely touched; higher harmonics are absorbed
    // much more aggressively as density rises.
    const absorb = h.n===1 ? (1-0.25*density) : (1-0.8*density);
    extra += h.amp*Math.max(absorb,0.05) / (1 + Math.pow((f-fi)/(bw*0.5), 2));
  });
  return extra;
}
function computeResponseCurve(d){
  try{ const r = tlSolve(d); if(r){ d.solve = r; return r.pts; } }catch(e){ if(window.lsdLog) lsdLog('TL solve', e); }   // v3.56 the real line; the old resonance sketch is only a fallback before the solver loads
  const fMin=16, fMax=400, N=160;
  const { density, speedFactor } = stuffingEffects();
  const f1eff = d.f1;
  const pts = [];
  for(let i=0;i<=N;i++){
    const tt = i/N;
    const f = fMin*Math.pow(fMax/fMin, tt);
    const base = driverMagnitude(f, state.fs, state.qts);
    const boost = lineResonanceBoost(f, f1eff, density);
    const mag = base*(1+boost*0.85);
    const db = 20*Math.log10(Math.max(mag,0.002));
    pts.push({f, db});
  }
  return pts;
}
let FQ_W=640, FQ_H=150; const FQ_PAD_L=30, FQ_PAD_B=16, FQ_PAD_T=6, FQ_PAD_R=8;
const FQ_DBMIN=-30, FQ_DBMAX=9, FQ_FMIN=16, FQ_FMAX=1000;
function fqX(f){ return FQ_PAD_L + (Math.log(f/FQ_FMIN)/Math.log(FQ_FMAX/FQ_FMIN)) * (FQ_W-FQ_PAD_L-FQ_PAD_R); }
function fqY(db){ const c=Math.max(FQ_DBMIN,Math.min(FQ_DBMAX,db)); return FQ_PAD_T + (1-(c-FQ_DBMIN)/(FQ_DBMAX-FQ_DBMIN)) * (FQ_H-FQ_PAD_T-FQ_PAD_B); }
function renderFreqChart(d){
  const svg = $('freq-svg'); if(window.lsdGSize){ [FQ_W, FQ_H] = lsdGSize(svg); svg.setAttribute('viewBox', `0 0 ${FQ_W} ${FQ_H}`); } svg._d = d;
  const pts = computeResponseCurve(d);
  const path = (P, y)=> P.map((p,i)=> (i===0?'M':'L') + fqX(p.f).toFixed(1) + ' ' + fqY(y(p)).toFixed(1)).join(' '), linePath = path(pts, p=> p.db);
  let fEnd = d.solve ? d.solve.fPlane : 1e9, bs = null; try{ bs = tlBaffle(d, state); }catch(e){} const solid = pts.filter(p=> p.f <= fEnd), dash = pts.filter(p=> p.f >= fEnd*0.985);
  const areaPath = linePath + ` L ${fqX(pts[pts.length-1].f).toFixed(1)} ${fqY(FQ_DBMIN).toFixed(1)} L ${fqX(pts[0].f).toFixed(1)} ${fqY(FQ_DBMIN).toFixed(1)} Z`;

  const freqTicks = [20,50,100,200,500,1000];
  const dbTicks = [0,-10,-20,-30];
  let grid = '';
  freqTicks.forEach(f=>{
    const x = fqX(f);
    grid += `<line class="fq-grid" x1="${x.toFixed(1)}" y1="${FQ_PAD_T}" x2="${x.toFixed(1)}" y2="${FQ_H-FQ_PAD_B}"/>`;
    grid += `<text class="fq-axis-text" x="${x.toFixed(1)}" y="${FQ_H-3}" text-anchor="${f===1000 ? 'end' : 'middle'}">${f===1000 ? '1k' : f}</text>`;
  });
  dbTicks.forEach(db=>{
    const y = fqY(db);
    grid += `<line class="fq-grid" x1="${FQ_PAD_L}" y1="${y.toFixed(1)}" x2="${FQ_W-FQ_PAD_R}" y2="${y.toFixed(1)}"/>`;
    grid += `<text class="fq-axis-text" x="4" y="${(y+3).toFixed(1)}">${db}</text>`;
  });

  const { speedFactor } = stuffingEffects();
  const marks = [ {n:1,label:'f₁'}, {n:3,label:'3f₁'}, {n:5,label:'5f₁'} ]
    .map(h=>({...h, f:d.f1*h.n}))
    .filter(h=>h.f>=FQ_FMIN && h.f<=FQ_FMAX);
  let markSvg = '';
  marks.forEach(m=>{
    const x = fqX(m.f);
    markSvg += `<line class="fq-mark" x1="${x.toFixed(1)}" y1="${FQ_PAD_T}" x2="${x.toFixed(1)}" y2="${FQ_H-FQ_PAD_B}"/>`;
    markSvg += `<text class="fq-mark-text" x="${x.toFixed(1)}" y="${FQ_PAD_T+9}" text-anchor="middle">${m.label}</text>`;
  });

  svg.innerHTML = grid + `<path class="fq-area" d="${areaPath}"/>` + (bs ? `<path class="fq-mid" d="${path(pts, p=> p.db + bs.db(p.f))}"/>` : '') + `<path class="fq-curve" d="${path(solid, p=> p.db)}"/>` + (dash.length > 1 ? `<path class="fq-curve fq-dash" stroke-dasharray="4,3" d="${path(dash, p=> p.db)}"/>` : '') + markSvg;
  measDraw(svg, 'tl');
}

// ---------------------------------------------------------------
// TL maths panel -- the formulas actually used above, with the current
// design's live numbers plugged in, and a line on why each one is used.
// ---------------------------------------------------------------
function renderMathsPanel(d){
  const body = $('mathdrawer-body');
  const fmt = (v,dp)=> Number(v).toFixed(dp===undefined?0:dp);
  const sections = [
    {
      h: 'Line length',
      f: 'L = c &divide; (4 &times; f_tune)',
      p: `A transmission line acts as an open-closed pipe resonator: the pipe length that puts a pressure antinode at the closed end and a velocity antinode at the open (mouth) end is 1/4 of the wavelength at the tuning frequency. That closed end is a sealed corner of the line itself (the far corner of the first lane, opposite where it folds into the second) -- not the driver mounting hole, which just couples into the line's side partway along its length. c = <span class="num">343,000mm/s</span> (speed of sound), f_tune = <span class="num">${fmt(d.tuneF)}Hz</span> &rarr; L = c&middot;sf/(4f) &minus; end correction = <span class="num">${fmt(d.lineLength)}mm</span> (stuffing speed factor sf = ${d.sf.toFixed(2)}, mouth end correction ${fmt(d.endCorr)}mm). Built path ${fmt(d.builtLength)}mm &rarr; first mode ${d.f1.toFixed(1)}Hz.`
    },
    {
      h: 'Driver piston area S<sub>d</sub>',
      f: d.driverCount>1 ? 'S_d = n_drivers &times; &pi; &times; (dia/2)&sup2;' : 'S_d = &pi; &times; (dia/2)&sup2;',
      p: d.driverCount>1
        ? `${d.driverCount} drivers (wired in ${state.driverWiring}) at <span class="num">${fmt(state.dia)}mm</span> each &rarr; combined S_d = <span class="num">${fmt(d.Sd)}mm&sup2;</span> (<span class="num">${fmt(d.SdSingle)}mm&sup2;</span> each). This combined area is the reference every other area in the line is expressed as a multiple of. Series/parallel wiring only changes the drivers' combined electrical impedance -- it isn't modelled here.`
        : `From the effective cone diameter (<span class="num">${fmt(state.dia)}mm</span>) &rarr; S_d = <span class="num">${fmt(d.Sd)}mm&sup2;</span>. This is the reference area every other area in the line is expressed as a multiple of.`
    },
    {
      h: 'Throat and terminus area (taper)',
      f: 'A_throat = S_d &times; startMult\nA_exit = A_throat &times; taper',
      p: `Start area <span class="num">${fmt(state.startmult,2)}&times;S_d</span> = <span class="num">${fmt(d.startArea)}mm&sup2;</span> at the driver, tapering linearly along the folded path to the exit area <span class="num">${fmt(d.endArea)}mm&sup2;</span> (taper ratio <span class="num">${fmt(state.taper,2)}</span>). A taper &lt;1 (King's practice) keeps the line's acoustic mass rising gently toward the mouth rather than stepping it.`
    },
    {
      h: 'Per-lane duct depth',
      f: 'depth_i = area(frac_i) &divide; width,  frac_i = (i+0.5)/folds',
      p: `The line is folded into <span class="num">${d.folds}</span> vertical lanes side by side across the enclosure's depth. Each lane's required duct depth is just its target cross-section area divided by the internal width (<span class="num">${fmt(d.wint)}mm</span>), sampled at its fractional position along the taper. Summed depths + divider thicknesses give the internal depth: <span class="num">${fmt(d.dIntTotal)}mm</span>.`
    },
    {
      h: 'Lane height & fold count',
      f: 'laneHeight = (L &minus; manifoldLen) &divide; folds',
      p: `All lanes stand the same height, so the line's total length is shared evenly across the fold count. Any length used by a front-terminus return manifold (see below) is subtracted first so the true acoustic length is unaffected. Current lane height: <span class="num">${fmt(d.hint)}mm</span>.`
    },
    {
      h: 'Terminus / mouth area',
      f: state.mouthType==='mltl'
        ? 'A_mouth = A_exit &times; mouthRatio\nslotWidth = 0.55 &times; internalWidth\nslotHeight = A_mouth &divide; slotWidth'
        : 'A_mouth = A_exit\nslotHeight = A_mouth &divide; panelWidth',
      p: state.mouthType==='mltl'
        ? `MLTL (mass-loaded) mouth: a rectangular slot narrower than the full internal width, sized to <span class="num">${fmt(state.mltlRatio,2)}&times;</span> the line's own exit area -- current slot <span class="num">${fmt(d.mouth.w)} &times; ${fmt(d.mouth.h)}mm</span> (area <span class="num">${fmt(d.mouth.area)}mm&sup2;</span>). A smaller ratio adds more mass-loading (lower, broader tuning); 1.0 approaches a plain open slot.`
        : `Slot mouth: cut the full width of whichever panel it's on, with height set so the open area exactly equals the line's own exit area -- no restriction is added, so the taper's designed exit geometry is preserved. Current slot: <span class="num">${fmt(d.mouth.w)} &times; ${fmt(d.mouth.h)}mm</span>.`
    },
    {
      h: 'Front-terminus return manifold',
      f: 'manifoldLen = distance(front face &rarr; centre of last lane)',
      p: d.needsManifold
        ? `A front terminus can't sit next to the line's actual end (the last lane, which stacks toward the BACK of the enclosure as folds accumulate). This build instead routes the last lane's air through a low return duct along the base back to a front vent -- manifold length <span class="num">${fmt(d.manifoldLen)}mm</span>, section height <span class="num">${fmt(d.manifoldH)}mm</span>. That length is subtracted from the lane-height sum above, so the reported tuning is unaffected by the detour.`
        : `Not used for the current terminus location (${state.ventloc==='rear'?'rear':'base'}) -- the line's last lane already sits at the correct wall, so no return duct is needed.`
    },
    {
      h: 'Internal / line volume',
      f: 'V = &Sigma;(width &times; depth_i &times; laneHeight) + manifold volume',
      p: `Summed lane volumes (plus the manifold's, if present) &rarr; <span class="num">${fmt(d.lineVolumeL,1)}L</span>. This is the air volume inside the folded duct itself, not a sealed box volume.`
    },
    {
      h: 'First standing-wave mode / sanity check',
      f: 'f1 = c &divide; (4 &times; L)',
      p: `By construction f1 should equal the tuning frequency exactly, since L was derived from f_tune in the first step: f_tune = <span class="num">${fmt(d.tuneF)}Hz</span>, f1 = <span class="num">${fmt(d.f1,2)}Hz</span>. Higher-order resonances shown on the response chart sit at odd multiples 3&times;f1, 5&times;f1, etc., which is why an open-closed pipe reinforces those harmonics.`
    },
    {
      h: 'Checks: tuning, Qts and mouth air speed',
      f: 'tuning within 0.7–1.3 × Fs;  Qts ≤ 0.6\nv_mouth = 2π·f_tune·Sd·Xmax ÷ A_mouth  (warn above 17 m/s, problem above 25 m/s)',
      p: (()=>{ const L = window.tlLibDriver; return L && L.Xmax > 0 && d.mouth && d.mouth.area > 0 ? `With the Library driver's Xmax of ${L.Xmax} mm: v = 2π × ${fmt(d.tuneF)} Hz × ${fmt(d.Sd)} mm² × ${L.Xmax} mm ÷ ${fmt(d.mouth.area)} mm² = ${(2*Math.PI*d.tuneF*(d.Sd*1e-6)*(L.Xmax*1e-3)/(d.mouth.area*1e-6)).toFixed(1)} m/s. This is a worst case: near the tuning the line loads the cone, so it moves less than Xmax.` : 'Pick a driver from the Library with its Xmax to get the mouth air speed. The tuning and Qts checks use the Driver section.'; })()
    },
    {
      h: 'Line response (v3.56)',
      f: 'each slice dx of area S: [p₁;U₁] = [cos k·dx, j·ρc/S·sin k·dx; j·S/(ρc)·sin k·dx, cos k·dx]·[p₂;U₂],  k = 2πf / c_fill · (1 − j·loss)\ncone: U = e·Bl/(Re·Sd) / (Z_driver + Z_radiation + Z_line),  mouth: U_m = U / (M₂₁·Z_mouth + M₂₂)\nSPL ∝ |U − U_m|,  shown against the driver on an infinite baffle at 400 Hz\nplane waves up to f = c / (2 × widest side of the line)',
      p: `The line is solved as a real tapered pipe (${fmt(d.lineLength)} mm, ${fmt(d.startArea)} → ${fmt(d.endArea)} mm²) driven by the driver's Thiele/Small model (Fs ${state.fs} Hz, Qts ${state.qts}, Vas ${state.tlVas} L, Qes ${state.tlQes}, Re ${state.tlRe} Ω), so its peaks, the mouth's output and the dips are calculated, not sketched. The graph turns dashed above ${d.solve && d.solve.fPlane ? fmt(d.solve.fPlane) : '–'} Hz, where half a wave fits across the line and sound no longer runs along it only: the 2D and 3D solves cover that part. The second curve adds the baffle step and edges of the cabinet front (v0.448).` + (d.solve && d.solve.fMouth ? ` The mouth's output peaks at about ${fmt(d.solve.fMouth)} Hz.` : '')
    },
    {
      h: 'Fibre fill (v3.56)',
      f: 'n = (cp·ρ + cf·m) / (cv·ρ + cf·m),   c_fill = c·√(n/γ)  (fully isothermal fill: about 0.85·c)\nfθ = 1/(2π·s²/(4α)),  s = fibre spacing;   above fθ the fill stops slowing the sound\n100 % fill density = 16 g/L (1 lb/ft³) of polyester',
      p: `${state.stuffingDensity > 0 ? `At ${state.stuffingDensity} % (${fmt(0.16*state.stuffingDensity, 1)} g/L) sound in the line travels at ${fmt(100*d.sf, 1)} % of c at the tuning frequency, so the line is built ${fmt(100*(1 - d.sf), 0)} % shorter.` : 'No fill: sound travels at c.'} The fibres also absorb the line's upper resonances (a flow-resistance estimate plus the thermal loss).${state.stuffMouth < 100 && state.stuffingDensity > 0 ? ` The fill falls off linearly to ${state.stuffMouth} % at the mouth: the line is solved in ${TL_FILL_K} sections, each with its own slowing and loss, and the speed used for the build length is the one with the same travel time, ${TL_FILL_K} ÷ Σ(1/sfᵢ).` : ''}`
    },
    {
      h: 'Drivers on a side or the back (v3.68)',
      f: 'side woofer: it fires into lane 1, so  hole ≤ lane-1 depth = A₁ / w_int  (A₁ = the lane\'s area, w_int = inside width)\nto fit a hole of Ø h with 5 mm each side:  w_int ≤ A₁ / (h + 10)   (the Checks offer this width as a lock)\nwith the woofer on a side the minimum width is 80 mm (not the driver + margins)\noff axis: 2·J₁(ka)/ka,  ka = 2πf·a/c  (a = cone or dome radius); from the back also the box shadow 1/(1 + jf/f_bs),  f_bs = 115 / W',
      p: `${(()=>{ try{ const L = mntTlLayout(d); return L.left.length || L.right.length || L.back.some(o=> o.kind==='drv') ? `Now: ${L.left.concat(L.right).map(o=> o.who + ' on the ' + o.face + ' side').concat(L.back.filter(o=> o.kind==='drv').map(o=> o.who + ' on the back')).join(', ')}. Lane 1 is ${fmt(d.laneDepths[0])} mm deep.` : 'All the drivers are on the front.'; }catch(e){ return ''; } })()} The side holes are measured on the side panel from its front edge and the bottom (cut list and DXF).`
    },
    {
      h: 'Resize handles (v3.68)',
      f: 'a face handle sets the outside W, D or H (5 mm steps) and locks it:  lockW → w_int = W − 2t;  lockD → w_int from the depth;  lockH → folds = round(line length · cos(lean) / lane height)',
      p: 'The same locks as the padlocks under Enclosure, so the line keeps its length and tuning; two at most, and a third pull unlocks the one pulled longest ago.'
    },
    {
      h: 'Lean (tilted front and back)',
      f: 'shear: y_top shifts back by H × tan(lean)',
      p: `Front, back and dividers lean together (${fmt(state.tilt||0,1)}°), so the line keeps its length; the driver and terminus holes are recut as ellipses so they stay round on the leaning panels.`
    },
  ];
  body.innerHTML = sections.map(s=>`<div class="mth"><h4>${s.h}</h4><div class="formula">${s.f}</div><p>${s.p}</p></div>`).join('');
}

let firstRun = true;
function refresh(){
  try{ airApply(); }catch(e){}
  try{ if(typeof POS_ROLES!=='undefined' && POS_ROLES) posInit('tl'); }catch(e){}   // v3.63
  const d = computeDesign(state);
  updateHUD(d);
  updateDimFields(d);
  updateFoldsControl(d);
  updateWidthClampNote(d);
  updateHeightClampNote(d);
  updateStuffingNote(d);
  if(typeof tlMntSync==='function') tlMntSync();
  if(window.tlDrvBox) tlFormSync(window.tlDrvBox);
  tlChecksPaint(d);
  if($('tl-sect')) $('tl-sect').checked = !!state.sectionView;
  if(scene) rebuildModel(d);
  if(scene && firstRun){ frameCamera(d); firstRun = false; }
  renderCutList(d);
  if($('mathdrawer').classList.contains('open')) renderMathsPanel(d);
  renderFreqChart(d);
  tlTrack();
  ovlLive();
}
// ---- TL history: snapshots of the design state; 'var' because the first refresh runs before this block is reached ----
var TL_SKIP = ['showGrid'], tlHist = [], tlFut = [], tlLast = null, tlTimer = null, tlApplying = false;
function tlSnap(){ const o = {}; Object.keys(state).forEach(k=>{ if(!TL_SKIP.includes(k)) o[k] = state[k]; }); return JSON.stringify(o); }
function tlHistUI(){ const u = document.getElementById('tl-undo'), r = document.getElementById('tl-redo'); if(u) u.disabled = !(tlHist && tlHist.length); if(r) r.disabled = !(tlFut && tlFut.length); }
function tlFlush(){ if(!tlTimer) return; clearTimeout(tlTimer); tlTimer = null; const s = tlSnap(); if(s===tlLast) return; tlHist.push(tlLast); if(tlHist.length > 100) tlHist.shift(); tlFut = []; tlLast = s; try{ lsdLS.setItem('lsd-tl', s); }catch(e){} tlHistUI(); }
function tlTrack(){ if(tlApplying || !Array.isArray(tlHist)) return; if(tlLast==null){ tlLast = tlSnap(); tlHistUI(); return; } clearTimeout(tlTimer); tlTimer = setTimeout(tlFlush, 400); }
const TL_SLIDERS = [['fs','fs'],['dia','dia'],['qts','qts',v=>v.toFixed(2)],['tunef','tunef'],['folds','folds'],['drivery','driverHeightPct',v=>v.toFixed(2)],['tilt','tilt',v=>(+v||0).toFixed(1)+'°'],['startmult','startmult',v=>v.toFixed(2)],['taper','taper',v=>v.toFixed(2)],['mltlratio','mltlRatio',v=>v.toFixed(2)],['stuffingdensity','stuffingDensity',v=>v+'%'],['stuffmouth','stuffMouth',v=>v+'%'],['panelopacity','panelOpacity',v=>v.toFixed(2)]];
const TL_SEGS = [['tunemode','tunemode'],['ventloc','ventloc'],['mouthtype','mouthType'],['drivercount','driverCount'],['driverwiring','driverWiring'],['resonators','resonators']];
const TL_CHECKS = [['chk-internals','showInternals'],['chk-shell','showShell'],['chk-flowpath','showFlowPath'],['chk-stuffing','showStuffing'],['chk-labels','showLabels'],['chk-vol','showVol'],['chk-link-thickness','linkThickness']];
// put every TL control back in step with state (each step guarded, so one missing control can't stop the rest)
function tlSyncUI(){ const g = (fn, what)=>{ try{ fn(); }catch(e){ lsdLog('TL sync '+what, e); } };
  TL_SLIDERS.forEach(([id, k, fmt])=> g(()=>{ const el = $(id), o = $('v-'+id); if(el) el.value = state[k]; if(o) o.textContent = fmt ? fmt(+state[k]) : state[k]; }, id));
  TL_SEGS.forEach(([id, k])=> g(()=>{ const w = $(id); if(w) w.querySelectorAll('button').forEach(b=> b.classList.toggle('active', String(b.dataset.v)===String(state[k]))); }, id));
  TL_CHECKS.forEach(([id, k])=> g(()=>{ if($(id)) $(id).checked = !!state[k]; }, id));
  g(()=>{ $('customfreqwrap').style.display = state.tunemode==='custom' ? 'block' : 'none'; $('mltlratiowrap').style.display = state.mouthType==='mltl' ? 'block' : 'none'; $('wiring-field').style.display = Number(state.driverCount) > 1 ? 'block' : 'none'; }, 'visibility');
  g(()=>{ $('ext-thickness').value = state.extThickness; $('int-thickness').value = state.intThickness; $('int-thickness').disabled = !!state.linkThickness; $('driver-margin').value = state.driverMargin; $('sd-cm2').value = state.sdCm2; }, 'numbers');
  g(()=>{ dimLocks.w = !!state.lockW; dimLocks.d = !!state.lockD; dimLocks.h = !!state.lockH; setDimInputsEnabled(); }, 'locks');
  g(()=> document.querySelectorAll('#driverpreset button').forEach(b=> b.classList.toggle('active', parseFloat(b.dataset.v)===state.dia)), 'presets');
}
// apply a saved snapshot; only known keys of the same type are taken, so an old or foreign file can't break the tab
// v0.474 a saved number far outside its limits is held at the nearest limit, so a damaged save cannot hang the page
let TL_LIMS = null; function tlLim(k, v){ if(!isFinite(v)) return TL_STATE0[k]; if(v===TL_STATE0[k]) return v; if(!TL_LIMS){ TL_LIMS = { wint:[60, 1500], tlVas:[0.1, 2000], tlQes:[0.05, 5], tlRe:[0.5, 50], driverCount:[1, 4], sdCm2:[0, 5000], lockedWext:[60, 5000], lockedDext:[60, 5000], lockedHext:[60, 5000], mntOD:[20, 800], mntCut:[0, 800], mntFlT:[0, 60], mntBcd:[0, 800], mntNH:[0, 24], mntHD:[0, 30], mntClr:[0, 30], mntPost:[2, 60], mntTermD:[10, 300] }; TL_SLIDERS.concat([['ext-thickness','extThickness'],['int-thickness','intThickness'],['driver-margin','driverMargin']]).forEach(([id, q])=>{ const e = $(id); if(e && e.min!=='' && e.max!=='') TL_LIMS[q] = [+e.min, +e.max]; }); }
  const L = TL_LIMS[k]; if(!L) return v; if(v < 0 && L[0] >= 0 || L[0] > 0 && v < L[0]*0.2) return L[0]; return v > L[1]*5 || (k==='folds' || k==='driverCount') && v > L[1] ? L[1] : k==='folds' || k==='driverCount' ? Math.max(1, Math.round(v)) : v; }
// a saved driver is taken only when it is one: names as text, numbers as numbers
function tlDrvOk(r){ if(!r || typeof r!=='object' || Array.isArray(r) || !(+r.Fs > 0 && +r.Qts > 0 && +r.Sd > 0)) return null; const q = {}; Object.keys(r).forEach(k=>{ const v = r[k]; if(typeof v==='number' ? isFinite(v) : typeof v==='boolean' || (typeof v==='string' && v.length < 2000)) q[k] = v; }); return q; }
function tlApply(json){ let o; try{ o = typeof json==='string' ? JSON.parse(json) : json; }catch(e){ lsdLog('TL load', e); return false; } if(!o || typeof o!=='object') return false; if(typeof optAsIs==='function') optAsIs();   // v0.515 a line that is opened or brought back stays as it is, like every other type
  tlApplying = true;
  if('dia' in o && !('mntCut' in o)){ const own = o.dia===TL_STATE0.dia; o = Object.assign({}, o); ['mntOD', 'mntCut', 'mntFlT', 'mntBcd', 'mntODest'].forEach(k=>{ if(!(k in o)) o[k] = own ? TL_STATE0[k] : k==='mntOD' ? +o.dia : k==='mntODest' ? true : 0; }); }   // v0.510 a line saved before it held cut-outs does not take those of the line open now
  try{ state.tlDrv = tlDrvOk(o.tlDrv); Object.keys(state).forEach(k=>{ if(k==='tlDrv' || TL_SKIP.includes(k) || !(k in o)) return; const a = state[k], b = o[k]; const z = TL_STATE0[k]; if(b===null ? z===null : typeof b===typeof z || (z===null && typeof b==='number')) state[k] = typeof b==='number' ? tlLim(k, b) : b; }); tlSyncUI(); refresh(); }
  catch(e){ lsdLog('TL apply', e); } finally{ tlApplying = false; }
  tlLast = tlSnap(); tlHistUI(); return true; }
function tlBun(L, a){ const s = L[L.length - 1]; if(!s.includes('"__b"')) return false; lsdBunGo(JSON.parse(s).__b, a); return true; }   // v0.515 a step that changed the crossover too is taken back in both
function tlKeep(){ try{ lsdLS.setItem('lsd-tl', tlLast); }catch(e){} }
function tlUndo(){ tlFlush(); if(!tlHist.length || tlBun(tlHist, 'undo')) return; tlFut.push(tlLast); tlApply(tlHist.pop()); try{ lsdLS.setItem('lsd-tl', tlLast); }catch(e){} }
function tlRedo(){ tlFlush(); if(!tlFut.length || tlBun(tlFut, 'redo')) return; tlHist.push(tlLast); tlApply(tlFut.pop()); try{ lsdLS.setItem('lsd-tl', tlLast); }catch(e){} }
$('tl-undo').addEventListener('click', tlUndo); $('tl-redo').addEventListener('click', tlRedo);
$('tl-save').addEventListener('click', e=> lsdSave('tl-design.json', JSON.stringify({ app:'Loudspeaker Designer', tab:'Transmission Line', version:APP_VERSION, design:JSON.parse(tlSnap()) }, null, 2), e.currentTarget));
$('tl-load').addEventListener('click', ()=> $('tl-load-file').click());
$('tl-load-file').addEventListener('change', e=>{ const f = e.target.files[0]; if(!f) return; const rd = new FileReader(); rd.onload = ()=>{ try{ const j = JSON.parse(rd.result); tlFlush(); tlHist.push(tlLast); tlFut = []; if(tlApply(j && j.design ? j.design : j)) tlKeep(); }catch(err){ lsdLog('TL load file', err); } e.target.value = ''; }; rd.readAsText(f); });

$('btn-reset').addEventListener('click', ()=>{
  frameCamera(computeDesign(state));
});

$('btn-section').addEventListener('click', ()=>{
  state.sectionView = !state.sectionView;
  $('btn-section').classList.toggle('on', state.sectionView);
  refresh();
});
$('tl-sect').addEventListener('change', e=>{ if(!!state.sectionView!==e.target.checked) $('btn-section').click(); });

$('btn-maths').addEventListener('click', ()=>{
  $('mathdrawer').classList.add('open');
  renderMathsPanel(computeDesign(state));
});
$('mathdrawer-close').addEventListener('click', ()=>{ $('mathdrawer').classList.remove('open'); });

// ---------------------------------------------------------------
// Library -- a small built-in set of representative driver
// archetypes (Fs/Qts/diameter), replacing the old CSV/PDF spec importer.
// That importer depended on regex-scraping arbitrary datasheet text and
// an external pdf.js CDN load, which made it unreliable in practice;
// these are illustrative "typical" values for common driver classes, not
// a specific real product's spec sheet, so there's nothing to fail to
// parse -- clicking the button just cycles through and applies one.
// ---------------------------------------------------------------
const DRIVER_LIBRARY = [
  { name:'Typical 4″ full-range (low-Qₜs)', dia:102, fs:65, qts:0.30 },
  { name:'Typical 5.25″ paper woofer',            dia:133, fs:45, qts:0.32 },
  { name:'Typical 6.5″ paper woofer',             dia:165, fs:32, qts:0.35 },
  { name:'Typical 6.5″ long-throw woofer',        dia:165, fs:28, qts:0.28 },
  { name:'Typical 8″ woofer',                     dia:200, fs:26, qts:0.33 },
  { name:'Typical 10″ woofer',                    dia:250, fs:22, qts:0.30 },
  { name:'Typical 12″ woofer',                    dia:300, fs:20, qts:0.28 },
];
let driverLibIndex = -1;
$('btn-driverlib').addEventListener('click', ()=>{
  driverLibIndex = (driverLibIndex+1) % DRIVER_LIBRARY.length;
  const d = DRIVER_LIBRARY[driverLibIndex];
  state.fs = d.fs; $('fs').value = d.fs; $('v-fs').textContent = d.fs;
  state.qts = d.qts; $('qts').value = d.qts; $('v-qts').textContent = d.qts.toFixed(2);
  state.dia = d.dia; $('dia').value = d.dia; $('v-dia').textContent = d.dia;
  document.querySelectorAll('#driverpreset button').forEach(b=> b.classList.toggle('active', parseFloat(b.dataset.v)===d.dia));
  const note = $('driverlib-note');
  note.style.display = 'block';
  note.textContent = `Applied: ${d.name} -- Fs ${d.fs}Hz, Qts ${d.qts.toFixed(2)}, ${d.dia}mm. These are illustrative typical values, not a real product's spec sheet -- fine-tune with the sliders above. Click again for the next entry.`;
  refresh();
});

// boot
initScene();
refresh();
// a share code in the address (#lsd=…) opens that design once the app has started
setTimeout(()=>{ try{ const h = location.hash || ''; if(h.startsWith('#lsd=')) shareDecode(h).then(o=> shareApply(o)).catch(e=> lsdLog('share link', e)); }catch(e){ lsdLog('share link', e); } }, 0);
// reopen the last TL design (kept by the history); a broken saved copy is ignored
try{ const o = lsdLS.getItem('lsd-tl'); if(o) tlApply(o); }catch(e){ lsdLog('TL restore', e); }

// LIB-CORE-START
// ===============================================================
// Library core: one normalised record for every driver, a
// datasheet / web-page / CSV / JSON parser, unit cleaning, sanity checks
// and merging of the same driver from several sources. Pure functions
// (no DOM) so they're tested standalone in Node.
// ===============================================================
// field: [label, unit, min, max]
const LIB_FIELDS = {
  Fs:['Resonance frequency Fs','Hz',5,20000], Re:['DC resistance Re','Ω',0.5,100], Le:['Voice-coil inductance Le','mH',0,20],
  Qms:['Mechanical Q Qms','',0.3,40], Qes:['Electrical Q Qes','',0.05,10], Qts:['Total Q Qts','',0.05,5],
  Vas:['Equivalent volume Vas','L',0.001,5000], Sd:['Cone area Sd','cm²',0.5,5000], Mms:['Moving mass Mms','g',0.01,2000],
  Cms:['Compliance Cms','mm/N',0.001,20], BL:['Force factor BL','T·m',0.5,60], Xmax:['Linear excursion Xmax','mm',0,60],
  Xmech:['Mechanical limit Xmech','mm',0,120], Znom:['Nominal impedance','Ω',1,64], Pe:['Power handling (RMS / AES)','W',0.5,10000],
  Pmax:['Peak power','W',1,40000], SPL:['Sensitivity (1 W / 1 m)','dB',60,120], fLo:['Usable range from','Hz',1,20000], fHi:['Usable range to','Hz',20,100000],
  sizeIn:['Nominal size','in',0.5,30], frameD:['Overall diameter','mm',10,1000], magD:['Magnet Ø','mm',10,400], cutout:['Baffle cutout','mm',10,1000], flangeT:['Flange thickness','mm',0.5,40], bcd:['Screw circle Ø','mm',10,1000], nH:['Screw holes','',0,16], hD:['Screw hole Ø','mm',1,20], depth:['Mounting depth','mm',5,600], weight:['Net weight','kg',0.01,100],
  exit:['Throat exit','mm',5,120], path:['Internal path to exit','mm',5,200], minXo:['Min crossover','Hz',100,20000], top:['Upper limit','Hz',1000,50000], body:['Body diameter','mm',20,500],
};
// label patterns (lower-case text) for each field, most specific first
const LIB_LABELS = [
  ['Fs', /(?:\bf\s*s\b|\bfs\b|\bf0\b|resonan(?:ce|t) freq(?:uency)?|free[- ]air resonance)/],
  ['Qts', /(?:\bq\s*ts\b|total q\b)/], ['Qes', /(?:\bq\s*es\b|electrical q\b)/], ['Qms', /(?:\bq\s*ms\b|mechanical q\b)/],
  ['Vas', /(?:\bv\s*as\b|equivalent (?:air )?(?:compliance )?volume)/], ['Sd', /(?:\bs\s*d\b|effective (?:piston |cone |radiating )?area|piston area|cone area)/],
  ['Re', /(?:\br\s*e\b|\br\s*evc\b|\brdc\b|dc resistance)/], ['Le', /(?:\bl\s*e\b|\blevc\b|voice ?coil inductance|inductance)/],
  ['Mms', /(?:\bm\s*ms\b|moving mass)/], ['Cms', /(?:\bc\s*ms\b|suspension compliance|\bcompliance\b)/], ['BL', /(?:\bbl\b|b\s*x\s*l|force factor|motor strength)/],
  ['Xmech', /(?:\bx\s*mech\b|\bx\s*lim\b|\bx\s*dam|mechanical (?:limit|excursion))/], ['Xmax', /(?:\bx\s*max\b|linear (?:excursion|displacement)|max(?:imum)? linear)/],
  ['Znom', /(?:nominal impedance|\bz\s*nom\b|^impedance\b|\bimpedance\b)/], ['SPL', /(?:sensitivity|\bspl\s*1\s*w\b|\bspl\b|efficiency.*db)/],
  ['Pmax', /(?:peak power|max(?:imum)? power|program power|music power|\bpmax\b)/], ['Pe', /(?:rms power|power rating|rated power handling|power handling|aes power|continuous power|nominal power|rated power|\bpe\b|\bpower\b)/],
  ['flangeT', /(?:flange thickness|frame thickness|faceplate thickness)/], ['bcd', /(?:bolt circle|screw circle|hole circle|\bpcd\b|\bbcd\b)/],
  ['frameD', /(?:overall diameter|outer diameter|frame diameter|overall dia)/], ['cutout', /(?:cut[- ]?out|baffle hole|mounting hole)/],
  ['depth', /(?:mounting depth|overall depth|\bdepth\b)/], ['weight', /(?:net weight|\bweight\b)/],
  ['exit', /(?:throat (?:exit|diameter)|exit diameter|\bthroat\b)/], ['path', /(?:internal path|phase plug path)/], ['minXo', /(?:min(?:imum)?\.? (?:recommended )?crossover|crossover (?:min|frequency))/],
  ['sizeIn', /(?:nominal (?:size|diameter)|\bsize\b)/], ['fRange', /(?:frequency (?:range|response)|usable (?:range|response))/],
];
const LIB_UNITS = {
  Vas:[[/cu\.?\s*ft|ft3|ft³|cubic f/,28.3168],[/in3|in³|cu\.?\s*in/,0.016387],[/cm3|cm³|\bcc\b|\bml\b/,0.001],[/dm3|dm³|\bl\b|lit/,1],[/(?:^|[^a-z])m3|(?:^|[^a-z])m³/,1000]],
  Sd:[[/mm2|mm²/,0.01],[/cm2|cm²/,1],[/\bcm\b/,1],[/sq\.?\s*in|in2|in²/,6.4516],[/(?:^|[^a-z])m2|(?:^|[^a-z])m²/,1e4]],
  Le:[[/[uµμ]h/,0.001],[/mh/,1],[/\bh\b/,1000]],
  Mms:[[/kg/,1000],[/\bg|gram/,1]], Cms:[[/[uµμ]m\/n/,0.001],[/mm\/n/,1],[/m\/n/,1000]],
  Xmax:[[/mm/,1],[/in|"|″/,25.4]], Xmech:[[/mm/,1],[/in|"|″/,25.4]],
  frameD:[[/mm/,1],[/cm/,10],[/in|"|″/,25.4]], cutout:[[/mm/,1],[/cm/,10],[/in|"|″/,25.4]], depth:[[/mm/,1],[/cm/,10],[/in|"|″/,25.4]],
  exit:[[/mm/,1],[/cm/,10],[/in|"|″/,25.4]], path:[[/mm/,1],[/cm/,10],[/in|"|″/,25.4]], body:[[/mm/,1],[/cm/,10],[/in|"|″/,25.4]],
  weight:[[/kg/,1],[/lb/,0.45359],[/\bg\b|gram/,0.001]], Fs:[[/khz/,1000],[/hz/,1]], minXo:[[/khz/,1000],[/hz/,1]], top:[[/khz/,1000],[/hz/,1]],
  sizeIn:[[/mm/,1/25.4],[/cm/,1/2.54],[/in|"|″|inch/,1]],
};
function libNum(s){ const m = String(s).replace(/(\d),(\d{1,2})(?!\d)/g,'$1.$2').replace(/(\d)[ ,](?=\d{3}\b)/g,'$1').match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/i); return m ? parseFloat(m[0]) : NaN; }
function libUnit(field, v, unitText){
  const u = (unitText||'').toLowerCase(), t = LIB_UNITS[field];
  if(t){ for(const [re,f] of t) if(re.test(u)) return v*f; }
  // unit missing: common heuristics
  if(field==='Sd' && v < 0.2) return v*1e4;          // m²
  if(field==='Cms' && v < 0.005) return v*1000;      // m/N
  if(field==='Le' && v > 30) return v/1000;           // µH
  if(field==='Mms' && v < 0.005) return v*1000;       // kg
  if(field==='Vas' && v < 0.002 && v > 0) return v*1000; // m³
  return v;
}
// v3.46: makers a datasheet may only name in its small print (sub-brands before the parent company)
const LIB_BRANDS = [['Peerless',/\bpeerless\b/i],['Vifa',/\bvifa\b/i],['SB Acoustics',/\bsb acoustics\b/i],['Scan-Speak',/\bscan-?speak\b/i],['SEAS',/\bseas\b(?! ?on)/],['Dayton Audio',/\bdayton audio\b/i],['Tang Band',/\btang ?band\b/i],['Faital Pro',/\bfaital\b/i],['B&C Speakers',/\bb ?& ?c speakers\b/i],['Eminence',/\beminence\b/i],['Beyma',/\bbeyma\b/i],['18 Sound',/\b18 ?sound\b/i],['Celestion',/\bcelestion\b/i],['Purifi',/\bpurifi\b/i],['Audax',/\baudax\b/i],['Visaton',/\bvisaton\b/i],['Fountek',/\bfountek\b/i],['Markaudio',/\bmark ?audio\b/i],['Morel',/\bmorel\b/i],['Wavecor',/\bwavecor\b/i],['Accuton',/\baccuton\b/i],['Fostex',/\bfostex\b/i],['Lavoce',/\blavoce\b/i],['RCF',/\brcf\b/],['Monacor',/\bmonacor\b/i],['GRS',/\bgrs\b/],['Tymphany',/\btymphany\b/i]];
function libSlug(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
// One text block (datasheet, web page, table row) -> one record.
// ---- v3.45 PDF datasheets: pdf.js (cdnjs) reads the text, rebuilt into lines, then the same reader as pasted text ----
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
function libLoadScript(src){ return new Promise((ok, no)=>{ const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ()=> no(new Error('could not load the PDF reader')); document.head.appendChild(s); }); }
function pdfLines(items){ const rows = []; (items || []).forEach(it=>{ if(!it || !it.str || !it.str.trim()) return; const x = it.transform[4], y = it.transform[5], h = Math.abs(it.transform[3]) || 8; let r = rows.find(q=> Math.abs(q.y - y) < Math.max(2, h*0.45)); if(!r){ r = { y, a:[] }; rows.push(r); } r.a.push([x, it.str]); });
  rows.sort((a, b)=> b.y - a.y); return rows.map(r=> r.a.sort((p, q)=> p[0] - q[0]).map(p=> p[1]).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n'); }
async function libPdfText(buf){ if(!window.pdfjsLib) await libLoadScript(PDFJS + 'pdf.min.js'); if(!window.pdfjsWorker){ try{ await libLoadScript(PDFJS + 'pdf.worker.min.js'); }catch(e){} }
  const L = window.pdfjsLib; L.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
  const doc = await L.getDocument({ data:new Uint8Array(buf), isEvalSupported:false, disableFontFace:true }).promise, out = [];
  for(let i = 1; i <= Math.min(doc.numPages, 12); i++){ const tc = await (await doc.getPage(i)).getTextContent(); out.push(pdfLines(tc.items)); } return out.join('\n'); }
function libParseText(text){
  const rec = {}, src = String(text||'').replace(/\r/g,'').replace(/[   ]/g,' ').replace(/\bbl\s*\/\s*(?:√|sqrt)\s*\(?\s*re\b\)?/gi, 'motor factor');   // Bl/√Re (loudspeakerdatabase.com) is neither Bl nor Re
  const lines = src.split('\n').map(l=> l.trim()).filter(Boolean);
  // split "a: 1 | b: 2" style lines into separate cells too
  const cells = [];
  lines.forEach(l=>{ l.split(/\s{3,}|\t|\||;(?=\s*[A-Za-z])/).forEach(c=>{ c = c.trim(); if(c) cells.push(c); }); cells.push(l); });
  const numRe = /(-?\d+(?:[.,]\d+)?(?:e-?\d+)?)\s*((?:[a-zA-Zµμ²³\/"″.·*][a-zA-Z0-9µμ²³\/"″.·*]*)?(?:\s?[a-zA-Z²³\/][a-zA-Z0-9²³\/]*)?)?/;
  for(let i=0;i<cells.length;i++){
    const cell = cells[i], low = cell.toLowerCase(), used = [];
    for(const [f, re] of LIB_LABELS){
      if(rec[f]!==undefined && f!=='fRange') continue;
      const m = low.match(re); if(!m) continue;
      if(used.some(([a,b])=> m.index < b && m.index + m[0].length > a)) continue;
      used.push([m.index, m.index + m[0].length]);
      let rest = cell.slice(m.index + m[0].length).replace(/^\s*(?:\([^)]*\)|\[[^\]]*\])/,'');
      // v3.46: a bracketed note before the value ("Power Rating (IEC 268-5) 30 W") is not the value
      { const k = rest.search(/\d/), o = rest.search(/[(\[]/); if(o >= 0 && o < k){ const r2 = rest.replace(/\([^)]*\)|\[[^\]]*\]/g, ' '); if(/\d/.test(r2)) rest = r2; } }
      // "label, SYMBOL: value": take what follows the colon, so a symbol with digits in it (SPL1W) is not read as the value
      const ci = rest.indexOf(':'); if(ci >= 0 && ci < 32 && /\d/.test(rest.slice(ci+1, ci+14))) rest = rest.slice(ci+1);
      rest = rest.replace(/^[\s:=()\[\]a-zA-Z,._-]{0,24}?(?=[-\d])/,'');
      // value may be on the next cell (tables pasted as label / value)
      if(!/\d/.test(rest) && cells[i+1] && /^\s*-?\d/.test(cells[i+1])) rest = cells[i+1];
      if(f==='fRange'){ const r = rest.match(/(\d+(?:[.,]\d+)?)\s*(k?hz)?\s*(?:-|–|to|…|\.\.)\s*(\d+(?:[.,]\d+)?)\s*(k?hz)?/i); if(r && rec.fLo===undefined){ const k1 = /k/i.test(r[2]||'') ? 1000:1, k2 = /k/i.test(r[4]||'') ? 1000:1; rec.fLo = libNum(r[1])*k1; rec.fHi = libNum(r[3])*k2; } continue; }
      const at = rest.search(/\d/); if(at < 0 || at > 30) continue;
      const n = rest.match(numRe); if(!n) continue;
      let v = libNum(n[1]); if(!isFinite(v)) continue;
      // v3.46: sensitivity is the dB figure, never the test voltage or distance ("(2.83V | 1W @ 1m) 84 dB")
      if(f==='SPL' && (/^\s*v\b|^\s*m\b|^\s*w\b/i.test(n[2]||'') || v < 50 || v > 130)){ used.pop(); continue; }
      // unit: text right after the number, or unit words in the label itself ("Vas (L)")
      const unit = (n[2]||'') + ' ' + (cell.slice(0, m.index + m[0].length + 12).match(/\(([^)]*)\)|\[([^\]]*)\]/)||['','',''])[1];
      rec[f] = libUnit(f, v, unit);
      (rec.ev || (rec.ev = {}))[f] = { label:cell.slice(0, 110), raw:(n[1] + ' ' + (n[2]||'')).trim() };
    }
  }
  // brand / model from obvious labels or the first line
  const lab = (re)=>{ const l = lines.find(x=> re.test(x)); return l ? l.replace(re,'').replace(/^[\s:=-]+/,'').trim() : ''; };
  rec.brand = lab(/^(?:brand|manufacturer|make)\b/i) || '';
  if(!rec.brand){ const b = LIB_BRANDS.find(([, re])=> re.test(src)); if(b) rec.brand = b[0]; }
  rec.model = lab(/^(?:model|part (?:no|number)|type)\b/i) || '';
  if(!rec.model && lines[0] && lines[0].length < 80 && !/\d\s*(hz|mm|db|w)\b/i.test(lines[0])) rec.name = lines[0].replace(/\s+[-–|·]\s+[^-–|·]{3,48}$/, '').trim();
  if(/compression driver|\bthroat\b|horn driver/i.test(src)) rec.kind = 'cd';
  else if(/full[- ]?range/i.test(src)) rec.kind = 'full';
  // a size-and-type line such as "8″ Woofer 8Ω" or "2 x 6.5″ Mid bass" (loudspeakerdatabase.com and many shops)
  const tre = /^(?:\d+\s*x\s*)?(\d+(?:[.,]\d+)?)\s*(?:″|"|”|in\b|inch)\s*(sub\s*woofer|woofer|mid\s*bass|mid\s*range|midrange|mid\b|full\s*range|coaxial|tweeter|low\s*frequency)/i;
  const tl = lines.find(l=> tre.test(l)); if(tl){ const m = tl.match(tre), ty = m[2].toLowerCase().replace(/\s+/g, ''); if(rec.sizeIn===undefined) rec.sizeIn = libNum(m[1]);
    if(!rec.kind) rec.kind = /midbass/.test(ty) ? 'midbass' : /^mid/.test(ty) ? 'mid' : /tweeter/.test(ty) ? 'tweeter' : /full|coaxial/.test(ty) ? 'full' : 'woofer'; }
  if(rec.Znom===undefined){ const z = lines.slice(0, 6).join(' ').match(/(\d+(?:[.,]\d+)?)\s*(?:Ω|ohms?\b)/i); if(z){ rec.Znom = libNum(z[1]); (rec.ev || (rec.ev = {})).Znom = { label:z[0], raw:z[0] }; } }
  if(rec.name) rec.name = rec.name.replace(/\s+\d+(?:[.,]\d+)?\s*Ω\s*$/, '').trim();
  if(rec.name && rec.brand && !rec.model && rec.name.toLowerCase().indexOf(rec.brand.toLowerCase()) < 0){ rec.model = rec.name; rec.name = rec.brand + ' ' + rec.model; }
  else if(rec.name && rec.brand && !rec.model && rec.name.toLowerCase().indexOf(rec.brand.toLowerCase() + ' ') === 0) rec.model = rec.name.slice(rec.brand.length + 1).trim();
  return libClean(rec);
}
// a web page: drop everything from a "similar / related drivers" list onwards, so their values can't fill gaps
function libTrimPage(t){ const L = String(t||'').split('\n'); const i = L.findIndex((l, k)=> k > 5 && /^\s*(similar|related|other|compare|you (?:may|might) also)\b.{0,40}(drivers?|loudspeakers?|speakers?|woofers?|products?)\b/i.test(l)); return i > 0 ? L.slice(0, i).join('\n') : String(t||''); }
// a record exported by this app: copy known fields straight across
function libFromExport(o){
  const r = {};
  Object.keys(LIB_FIELDS).forEach(f=>{ const v = Number(o[f]); if(o[f]!==undefined && o[f]!=='' && isFinite(v)) r[f] = v; });
  ['brand','model','name','kind','notes'].forEach(k=>{ if(typeof o[k]==='string') r[k] = o[k].slice(0,120); }); LIB_CONE.forEach(k=>{ if(o[k]!==undefined && o[k]!=='') r[k] = k==='cone' ? o[k] : Number(o[k]); });
  if(Array.isArray(o.fixed)) r.fixed = o.fixed.filter(x=> typeof x==='string').slice(0, 8).map(x=> x.slice(0, 160));
  if(Array.isArray(o.sources)) r.sources = o.sources.filter(x=> x && typeof x==='object').slice(0,10).map(x=>({ site:String(x.site||'').slice(0,80), url:/^https?:\/\//.test(x.url||'') ? String(x.url).slice(0,400) : '', fetched:String(x.fetched||'').slice(0,30) }));
  return libClean(r);
}
// CSV with a header row, or JSON (object / array) -> records
function libParseAny(text){
  const t = String(text||'').trim(); if(!t) return [];
  if(/^[\[{]/.test(t)){
    try{ let j = JSON.parse(t); if(j && j.drivers) j = j.drivers; if(!Array.isArray(j)) j = [j];
      return j.filter(o=> o && typeof o==='object').map(o=> (o.Fs!==undefined || o.kind) ? libFromExport(o) : libParseText(Object.keys(o).map(k=> k+': '+(typeof o[k]==='object' ? JSON.stringify(o[k]) : o[k])).join('\n'))); }catch(e){}
  }
  const lines = t.split(/\r?\n/).filter(l=> l.trim());
  const sep = lines[0] && (lines[0].split('\t').length > 3 ? '\t' : (lines[0].split(',').length > 3 ? ',' : (lines[0].split(';').length > 3 ? ';' : null)));
  const numCells = l=> l.split(sep).filter(c=> /^\s*"?-?\d+(?:[.,]\d+)?\s*"?\s*$/.test(c)).length;
  if(sep && lines.length > 1 && numCells(lines[0]) < 2 && numCells(lines[1]) >= 2){
    const split = l=>{ const out = []; let cur = '', q = false; for(const ch of l){ if(ch==='"'){ q = !q; continue; } if(ch===sep && !q){ out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(s=> s.trim()); };
    const head = split(lines[0]);
    return lines.slice(1).map(l=>{ const c = split(l); return libParseText(head.map((h,i)=> h+': '+(c[i]||'')).join('\n')); }).filter(r=> Object.keys(r).length > 4);
  }
  return [libParseText(t)];
}
// Fill derivable values, check ranges and physics, infer kind and name.
// v3.52: a value in the wrong unit (Cms in µm/N, Le in µH, Sd in mm², Vas in mL or ft³, Mms in kg) is put right when the corrected value agrees with the driver's other parameters
const LIB_REPAIR = [['Cms', 0.001, 'µm/N', 'mm/N'], ['Le', 0.001, 'µH', 'mH'], ['Sd', 0.01, 'mm²', 'cm²'], ['Vas', 0.001, 'mL', 'L'], ['Vas', 28.3168, 'ft³', 'L'], ['Mms', 1000, 'kg', 'g'], ['Cms', 1000, 'm/N', 'mm/N']];
function libFits(r){ let n = 0, ok = 0;
  if(r.Fs>0 && r.Mms>0 && r.Cms>0){ n++; const f = 1/(2*Math.PI*Math.sqrt(r.Mms/1000*r.Cms/1000)); if(Math.abs(f - r.Fs)/r.Fs <= 0.15) ok++; }
  if(r.Vas>0 && r.Sd>0 && r.Cms>0){ n++; const v = 1.204*343*343*Math.pow(r.Sd/1e4, 2)*(r.Cms/1000)*1000; if(Math.abs(v - r.Vas)/r.Vas <= 0.25) ok++; }
  return { n, ok }; }
function libRepair(r){ const done = [];
  LIB_REPAIR.forEach(([f, k, from, to])=>{ const v = r[f]; if(typeof v!=='number' || !(v > 0)) return; const [, , mn, mx] = LIB_FIELDS[f], out = v < mn || v > mx, a = libFits(r);
    if(!out && a.ok===a.n) return; const t = Object.assign({}, r, { [f]:v*k }), b = libFits(t), inR = v*k >= mn && v*k <= mx;
    if(inR && ((b.n > 0 && b.ok===b.n && b.ok > a.ok) || (out && b.n===0))){ r[f] = +(v*k).toPrecision(6); done.push(`${LIB_FIELDS[f][0]} ${+v.toPrecision(4)} read as ${from}: ${+r[f].toPrecision(4)} ${to}`); } });
  return done; }
const LIB_CONE = ['cone','brk','brkDb'];   // v0.501 cone material, breakup frequency (Hz) and peak (dB)
function libClean(r){
  if(r.cone!==undefined && !['hard','paper','pp','none'].includes(r.cone)) delete r.cone; if(r.brk!==undefined && !(r.brk >= 300 && r.brk <= 30000)) delete r.brk; if(r.brkDb!==undefined && !(r.brkDb >= 0 && r.brkDb <= 20)) delete r.brkDb;
  const w = [], fixed = libRepair(r); if(fixed.length) r.fixed = (r.fixed || []).filter(x=> !fixed.includes(x)).concat(fixed);
  if(r.Qts===undefined && r.Qes>0 && r.Qms>0) r.Qts = r.Qes*r.Qms/(r.Qes+r.Qms);
  if(r.Qes===undefined && r.Qts>0 && r.Qms>r.Qts) r.Qes = r.Qts*r.Qms/(r.Qms-r.Qts);
  if(r.Sd===undefined && r.sizeIn>0 && r.kind!=='cd'){ const d = r.sizeIn*25.4*(0.78 + 0.004*r.sizeIn); r.Sd = Math.PI*Math.pow(d/20,2); r.SdEstimated = true; }   // effective diameter grows from ~0.8 to ~0.84 of nominal size
  if(r.sizeIn===undefined && r.Sd>0){ r.sizeIn = Math.round((2*Math.sqrt(r.Sd/Math.PI)*10/0.78)/25.4*2)/2; }
  if(r.sizeIn===undefined && r.frameD>0) r.sizeIn = Math.round(r.frameD/25.4);
  Object.keys(LIB_FIELDS).forEach(f=>{ const v = r[f]; if(v===undefined) return; const [lab,u,mn,mx] = LIB_FIELDS[f];
    if(typeof v!=='number' || !isFinite(v)){ delete r[f]; return; }
    if(v < mn || v > mx){ w.push(`${lab} ${+v.toPrecision(4)} ${u} is outside the usual ${mn}–${mx} ${u}; check the units`); } });
  if(r.Qts>0 && r.Qes>0 && r.Qms>0){ const q = r.Qes*r.Qms/(r.Qes+r.Qms); if(Math.abs(q-r.Qts)/r.Qts > 0.08) w.push(`Qts ${r.Qts.toFixed(2)} doesn't match Qes and Qms (they give ${q.toFixed(2)})`); }
  if(r.Vas>0 && r.Sd>0 && r.Cms>0){ const v = 1.204*343*343*Math.pow(r.Sd/1e4,2)*(r.Cms/1000)*1000; if(Math.abs(v-r.Vas)/r.Vas > 0.25) w.push(`Vas ${r.Vas.toFixed(1)} L doesn't match Sd and Cms (they give ${v.toFixed(1)} L)`); }
  if(r.Fs>0 && r.Mms>0 && r.Cms>0){ const f = 1/(2*Math.PI*Math.sqrt(r.Mms/1000*r.Cms/1000)); if(Math.abs(f-r.Fs)/r.Fs > 0.15) w.push(`Fs ${r.Fs.toFixed(1)} Hz doesn't match Mms and Cms (they give ${f.toFixed(1)} Hz)`); }
  if(r.kind==='pr'){ w.splice(0, w.length, ...w.filter(x=> !/^Fs .* doesn't match|^Vas .* doesn't match/.test(x))); }   // a passive radiator's numbers are for its unloaded cone
  if(!r.kind) r.kind = (r.exit>0 || r.path>0) ? 'cd' : (r.Fs > 700 ? 'tweeter' : ((r.sizeIn && r.sizeIn <= 5 && r.Fs >= 60) ? 'mid' : (r.sizeIn && r.sizeIn <= 7 ? 'midbass' : 'woofer')));
  if(!r.name) r.name = [r.brand, r.model].filter(Boolean).join(' ') || (r.sizeIn ? r.sizeIn+'″ ' : '') + ({cd:'compression driver',tweeter:'tweeter',mid:'midrange',midbass:'mid/bass',woofer:'woofer'}[r.kind]);
  r.warn = w;
  return r;
}
// same driver from another source: fill gaps, keep existing values, record disagreements
function libMerge(a, b, srcLabel){
  const out = Object.assign({}, a), conf = (a.conflicts||[]).slice();
  Object.keys(LIB_FIELDS).forEach(f=>{
    if(b[f]===undefined) return;
    if(out[f]===undefined){ out[f] = b[f]; return; }
    if(Math.abs(out[f]-b[f]) > Math.max(1e-9, 0.05*Math.abs(out[f]))) conf.push(`${LIB_FIELDS[f][0]}: ${+out[f].toPrecision(4)} kept, ${srcLabel||'other source'} says ${+b[f].toPrecision(4)} ${LIB_FIELDS[f][1]}`);
  });
  LIB_CONE.forEach(k=>{ if(out[k]===undefined && b[k]!==undefined) out[k] = b[k]; });
  out.conflicts = conf; out.sources = (a.sources||[]).concat(b.sources||[]);
  return libClean(out);
}
function libKey(r){ return libSlug((r.brand||'')+' '+(r.model||r.name||'')); }
// small-signal sealed box for the spec sheet: Qtc 0.707 alignment
function libSealed(r, qtc){
  qtc = qtc || 0.707; if(!(r.Fs>0 && r.Qts>0 && r.Vas>0) || r.Qts >= qtc) return null;
  const a = Math.pow(qtc/r.Qts,2)-1, Vb = r.Vas/a, fc = r.Fs*qtc/r.Qts;
  const f3 = fc*Math.sqrt((1/(2*qtc*qtc)-1) + Math.sqrt(Math.pow(1/(2*qtc*qtc)-1,2)+1));
  return { Vb, fc, f3, qtc };
}
function libSealedDb(f, fc, q){ const x = f/fc, x2 = x*x; return 10*Math.log10(x2*x2/((1-x2)*(1-x2) + x2/(q*q))); }
// LIB-CORE-END

// MEH-CORE-START
