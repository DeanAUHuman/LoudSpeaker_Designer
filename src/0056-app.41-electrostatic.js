// ---------------- ELECTROSTATIC ----------------
// v0.432 how far the air has to go round an open flat panel (m): the published added mass of a flat plate, per unit area and density
// v0.441 level of a film panel straight ahead at 1 m. q: m, k, r of the film per m2 (with any chamber in k), p: rms drive (Pa), De: bass path of an open panel (m) or 0 when the back is shut
function filmNear(s, f){ const W = s.W/2000, H = s.H/2000, k = 2*Math.PI*f/(C_SOUND/1000), nx = Math.max(4, Math.min(24, Math.ceil(k*W*W/2) + 3)), ny = Math.max(6, Math.min(90, Math.ceil(k*H*H/2) + 5)); let re = 0, im = 0; for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const x = (i + 0.5)/nx*W, y = (j + 0.5)/ny*H, r = Math.sqrt(1 + x*x + y*y), a = k*(r - 1); re += Math.cos(a)/r; im -= Math.sin(a)/r; } return Math.hypot(re, im)/nx/ny; }
// v0.451 the shut air behind a film, bd metres deep: a column that rings, 5 % of its wave number lost in the box and its lining. In the bass it is the spring rho c2 / bd
function filmBackZ(bd, f){ const c = C_SOUND/1000, a = 2*Math.PI*f/c*bd, b = 0.05*a, q = Math.cosh(2*b) - Math.cos(2*a); return [PC.RHO*c*Math.sinh(2*b)/q, -PC.RHO*c*Math.sin(2*a)/q]; }
function filmLevel(s, q, fs){ const rho = PC.RHO, c = C_SOUND/1000, A = s.W*s.H/1e6, a = Math.sqrt(A/Math.PI), m0 = q.De ? rho*q.De : rho*8/(3*Math.PI)*a;
  return fs.map(f=>{ const w = 2*Math.PI*f, x = w*a/c, R = q.De ? 2*rho*c*Math.pow(x, 4)/(8 + Math.pow(x, 4)) : rho*c*(x*x/2)/(1 + x*x/2), X = w*m0/(1 + x*x/1.5), y = w/c*Math.sqrt((s.W + 80)*(s.H + 80)/1e6/Math.PI)/1.4, v = q.p/Math.hypot(q.r + R + (q.bd > 0 ? filmBackZ(q.bd, f)[0] : 0), w*q.m - q.k/w + X + (q.bd > 0 ? filmBackZ(q.bd, f)[1] : 0)), dip = q.De ? Math.min(1, 2*Math.sin(Math.min(Math.PI/2, Math.PI*f*q.De/2/GC))) : (0.5 + y*y)/(1 + y*y); return [f, gDb(rho*f*A*v*dip*filmNear(s, f)/20e-6)]; }); }
const filmMid = c=>{ const v = c.filter(q=> q[0] > 400 && q[0] < 2500).map(q=> q[1]); return v.reduce((a, b)=> a + b, 0)/v.length; };
function panelDe(s){ const a = Math.min(s.W, s.H)/1000, r = Math.max(s.W, s.H)/Math.min(s.W, s.H), T = [[1, 0.579], [1.25, 0.642], [1.59, 0.704], [2, 0.757], [3.17, 0.840], [4, 0.872], [5, 0.897], [6.25, 0.917], [8, 0.934], [10, 0.947], [1000, 1]]; const h = a/2, b = h + 0.04; return gCurveAt(T, r)*(h*Math.sqrt(b*b - h*h) + b*b*Math.asin(h/b))/h; }   // with 40 mm of solid frame each side
// v0.432 the 1D estimate, with the 3D result over it as far up as it was solved
function filmCurves(t, d){ const r = window.lsdFilm3D ? lsdFilm3D(t) : null; if(!r || !r.ok) return { curves:[{ d:d.curve, cls:'fq-curve', area:true }], legend:[['var(--accent)', 'estimated on-axis SPL, 1 m']] };
  return { curves:[{ d:r.d, cls:'fq-curve' }, { d:d.curve, cls:'fq-raw' }], legend:[['var(--accent)', `${r.dim}, to ${gFix(r.d[r.d.length - 1][0], 0)} Hz`], ['var(--text-faint)', '1D estimate']] }; }
function filmRange(t, d){ const r = window.lsdFilm3D ? lsdFilm3D(t) : null, top = Math.ceil((Math.max(d.spl + 4, r && r.ok ? Math.max(...r.d.map(q=> q[1])) : 0) + 2)/5)*5; return { ymin:top - 50, ymax:top }; }
GT.esl = { title:'Electrostatic', short:'ESL', credit:'push-pull constant-charge model after Walker / Baxandall', tag:'Push-pull panel',
  defaults:{ W:300, H:1200, gap:2.5, Vb:3.5, Vamp:20, n:60, film:6, T:240, t:18 },
  sections:[
    { h:'Panel', f:[ { k:'W', t:'range', l:'Panel width', u:'mm', min:100, max:1500, step:5 }, { k:'H', t:'range', l:'Panel height', u:'mm', min:200, max:2800, step:5 },
      { k:'gap', t:'range', l:'Diaphragm-stator gap', u:'mm', min:0.5, max:5, step:0.1, tip:'Smaller: louder, but less voltage and bass' },
      { k:'film', t:'num', l:'Diaphragm film', u:'µm', min:2, max:25, step:0.5, tip:'PET, 3.5–6 µm is usual' },
      { k:'T', t:'range', l:'Film tension', u:'N/m', min:20, max:600, step:5, tip:'Too low and it can stick' } ] },
    WALL_SEC,
    { h:'Drive', tip:'Lethal voltages: training, insulation, interlocks', f:[
      { k:'Vb', t:'range', l:'Bias voltage', u:'kV', min:0.5, max:10, step:0.1 }, { k:'Vamp', t:'range', l:'Amplifier output', u:'V rms', min:1, max:60, step:0.5 },
      { k:'n', t:'range', l:'Step-up transformer ratio 1 :', min:20, max:250, step:1 } ] } ],
  compute(s){
    const A = s.W*s.H/1e6, d = s.gap/1000, Vs = Math.SQRT2*s.Vamp*s.n, Vb = s.Vb*1000;
    const p = EPS0*Vb*Vs/(d*d);                                // Pa, drive pressure (peak)
    const C = EPS0*A/(2*d);                                    // F, stator to stator
    const E = (Vb + Vs/2)/d/1e6;                               // kV/mm peak field
    const sig = s.film*1e-6*1390;                              // kg/m²
    const De = panelDe(s), mAir = RHO*De;   // air load, both sides of an open panel together, kg/m²
    const f0film = 0.5*Math.sqrt(s.T/sig)*Math.sqrt(1/Math.pow(s.W/1000,2) + 1/Math.pow(s.H/1000,2));
    const f0 = f0film*Math.sqrt(sig/(sig + mAir));                     // the moving air mass lowers the resonance
    const acc = p/(sig + mAir);
    const Dm = De/2, fs = gLog(20, 20000, 200), w0 = 2*Math.PI*f0, curve = filmLevel(s, { m:sig, k:(sig + mAir)*w0*w0, r:(sig + mAir)*w0/2, p:p/Math.SQRT2, De }, fs), spl = filmMid(curve);
    const Z20k = 1/(2*Math.PI*20000*C*s.n*s.n);
    return { A, p, C, E, sig, f0, f0film, mAir, spl, Dm, De, fs, curve, Z20k, Vs, xmaxBass:d*1000*0.5, ok:true };
  },
  stats:(d,s)=>[['Drive pressure', gFix(d.p,1), 'Pa pk'], ['Peak field', gFix(d.E,2), 'kV/mm', d.E > 2.5 ? 'bad' : d.E > 1.8 ? 'warn' : 'good'], ['Diaphragm resonance', gFix(d.f0,0), 'Hz', d.f0 < 30 ? 'warn' : 'good'], ['Est. SPL (mid-band)', gFix(d.spl,0), 'dB 1 m'], ['Amp load at 20 kHz', gFix(d.Z20k,1), 'Ω', d.Z20k < 2 ? 'warn' : 'good']],
  chart:(d,s)=>({ fmin:20, fmax:20000, ...filmRange('esl', d), ...filmCurves('esl', d), marks:[{ f:d.f0, l:'f0' }, { f:GC/(6*d.Dm), l:'dipole' }], title:'Estimated response (illustrative)' }),
  draw(g, d, s){ if(APP.showField) gFieldMesh(g, 'esl', s, d); gPanel(g, s, 'esl'); const b = 40; gLabel(g, 1, s.W*0.25, s.H*0.5 + b, s.gap + 8); gLabel(g, 2, -s.W/2 + 14, s.H*0.8 + b, 3); gLabel(g, 3, 0, s.H*0.3 + b, 2); gLabel(g, 4, 0, s.H + b*1.5, s.t + 3); },
  cut:(d,s)=>[{ part:'1 · Stator (perforated)', qty:2, a:s.W, b:s.H, thk:'1–2', note:'about 30–40% open area, insulated coating on the diaphragm side' }, { part:'2 · Spacer frame', qty:2, a:s.W, b:s.H, thk:String(s.gap), win:frameWin(s.W, s.H, 15), note:`an open frame with a 15 mm border: the window is ${Math.round(s.W - 30)} × ${Math.round(s.H - 30)} mm. Sets the diaphragm-stator gap; insulating material such as acrylic or polycarbonate, not timber` }, { part:'3 · Diaphragm film', qty:1, a:s.W, b:s.H, thk:(s.film/1000).toFixed(4), note:'Mylar, tensioned, with a high-resistance conductive coating' }, { part:'4 · Outer frame', qty:2, a:s.W+80, b:s.H+80, thk:s.t, win:frameWin(s.W + 80, s.H + 80, 40), note:`an open frame with a 40 mm border: the window is ${Math.round(s.W)} × ${Math.round(s.H)} mm` }],
  notes(d,s){ const n = [['warn','Safety: several kV bias and transformer outputs can kill. Build with insulation, a bleed resistor and a current-limited supply; this tab only models the panel.']];
    if(d.E > 2.5) n.push(['bad',`Peak field ${d.E.toFixed(2)} kV/mm is near air breakdown (about 3 kV/mm): arcing will damage the panel. Lower the bias or drive, or widen the gap.`, ...eslEfix(s)]); else if(d.E > 1.8) n.push(['warn',`Peak field ${d.E.toFixed(2)} kV/mm leaves little margin; insulate the stators.`, ...eslEfix(s)]);
    if(d.Z20k < 2) n.push(['warn',`The panel looks like ${d.Z20k.toFixed(1)} Ω to the amplifier at 20 kHz; many amplifiers won't be stable into that.`, (v=> v!=null ? [`Use a 1 : ${v} transformer`, o=>{ o.n = v; }] : null)(gSeek(GT.esl, s, 'n', x=> x.Z20k >= 2, -1))]);
    if(d.f0 < 30) n.push(['warn','Very low diaphragm resonance: the film may be too slack and can stick to a stator.', (v=> v!=null ? [`Raise the tension to ${v} N/m`, o=>{ o.T = v; }] : null)(gSeek(GT.esl, s, 'T', x=> x.f0 >= 35, 1))]); return n; },
  maths:(d,s)=>`<div class="mth"><h4>Drive force (push-pull, constant charge)</h4><div class="formula">Vs = √2 · V_amp · n = ${gFix(d.Vs/1000,2)} kV peak (stator to stator)
p = ε₀ · V_bias · Vs / d² = ${gFix(d.p,2)} Pa</div></div>
    <div class="mth"><h4>Capacitance and amplifier load</h4><div class="formula">C = ε₀ · A / (2d) = ${gFix(d.C*1e9,2)} nF
Z_amp(20 kHz) = 1 / (2π·20 kHz·C·n²) = ${gFix(d.Z20k,2)} Ω</div></div>
    <div class="mth"><h4>Diaphragm resonance (rectangular membrane)</h4><div class="formula">σ = t·ρ = ${gFix(d.sig*1000,2)} g/m²
f0 (film alone) = ½ · √(T/σ) · √(1/W² + 1/H²) = ${gFix(d.f0film,1)} Hz
with the air it moves (${gFix(d.mAir*1000,0)} g/m²): f0 · √(σ/(σ+m_air)) = ${gFix(d.f0,1)} Hz</div></div>
    <div class="mth"><h4>Level estimate</h4><p>Film speed v = p ÷ (film + tension + air), straight ahead p(1 m) = ρ₀·f·A·v·N, times the dipole loss. The air is a mass in the bass and a pure load, 2ρ₀c, in the treble (v0.441). N allows for the size of the panel: at 1 m the edges are further away than the middle, so a big panel does not add up fully in the treble. Front to back the air acts over D = K·π/4·width, plus what the 40 mm frame adds, = ${gFix(d.De*1000,0)} mm (K from the published added mass of flat plates, 0.58 for a square to 1 for a long strip): air load ρ₀·D, bass ×k·D/2. 2D and 3D solve the air properly; this estimate stays within about 3 dB of them. It ignores stator losses and segmentation.</p></div>`,
  guide:`<ul><li>Force grows with bias and signal voltage but falls with the square of the gap; the gap also limits bass excursion.</li><li>Keep the peak field well under about 3 kV/mm (air breakdown); coat the stators.</li><li>The panel is a capacitor: the step-up transformer ratio sets both the drive voltage and how hard the amplifier works at high frequencies.</li><li>Large panels beam at high frequencies; curved or segmented panels widen the dispersion.</li><li><b>Safety:</b> the bias supply and transformer secondaries are lethal. Enclose them and bleed the charge before touching.</li></ul>`,
  tests:[ ['ESL: capacitance ε₀A/2d', ()=>{ const d = GT.esl.compute(Object.assign({}, GT.esl.defaults, { W:1000, H:1000, gap:1 })); const e = EPS0*1/(0.002); return Math.abs(d.C-e)/e < 1e-9 ? '' : d.C+' vs '+e; }],
          ['ESL: breakdown warning fires', ()=> GT.esl.notes(GT.esl.compute(Object.assign({}, GT.esl.defaults, { Vb:9, gap:1 })), {}).some(n=> /breakdown/.test(n[1])) ? '' : 'no warning'] ],
};

// ---------------- PLANAR MAGNETIC ----------------
GT.planar = { title:'Planar Magnetic', short:'Planar', credit:'conductor-on-film motor, mass-controlled radiation', tag:'Film + traces',
  defaults:{ W:120, H:600, runs:16, tw:3, tt:17, film:25, B:0.4, T:200, V:2.83, back:'open', bd:60, t:18, tMargin:4, tEnd:'square', tPad:15 },
  action(a, s){ if(a==='traces') openOvl('trace'); },
  sections:[
    { h:'Diaphragm', f:[ { k:'W', t:'range', l:'Width', u:'mm', min:10, max:1200, step:1 }, { k:'H', t:'range', l:'Height', u:'mm', min:30, max:2800, step:5 },
      { k:'film', t:'num', l:'Film thickness', u:'µm', min:6, max:75, step:1, tip:'Kapton or PET' }, { k:'T', t:'range', l:'Film tension', u:'N/m', min:20, max:1000, step:10 },
      { k:'back', t:'seg', l:'Rear', o:[['open','Open (dipole)'],['sealed','Sealed chamber']] }, { k:'bd', t:'range', l:'Chamber depth', u:'mm', min:5, max:400, step:1, show:s=> s.back!=='open', tip:'Shallow lifts the resonance' } ] },
    WALL_SEC,
    { h:'Motor', f:[ { k:'runs', t:'range', l:'Conductor runs across the width', min:2, max:120, step:1, tip:'One long trace, in series' },
      { k:'tw', t:'num', l:'Trace width', u:'mm', min:0.3, max:10, step:0.1 }, { k:'tt', t:'num', l:'Trace thickness', u:'µm', min:5, max:100, step:1 },
      { k:'B', t:'range', l:'Magnetic field in the gap', u:'T', min:0.1, max:1.2, step:0.01, tip:'About 0.3–0.6 T' },
      { k:'V', t:'num', l:'Drive voltage', u:'V rms', min:0.5, max:40, step:0.01 } ] },
    { h:'Trace pattern', tip:'One long trace; save as SVG or DXF in the designer', f:[
      { k:'tMargin', t:'num', l:'Edge margin', u:'mm', min:0, max:50, step:0.5 }, { k:'tEnd', t:'seg', l:'End turns', o:[['square','Square'],['round','Round']] },
      { k:'tPad', t:'num', l:'Terminal pad length', u:'mm', min:0, max:60, step:1 } ], btn:[['traces','Open the trace designer']] } ],
  compute(s){
    const L = s.runs*s.H/1000, wt = (s.tw/1000)*(s.tt*1e-6);
    const Re = 2.65e-8*L/wt, BL = s.B*L;
    const A = s.W*s.H/1e6, mFilm = A*s.film*1e-6*1400, mTrace = 2700*L*wt, aeq = Math.sqrt(A/Math.PI);
    const De = panelDe(s), mAir = s.back==='open' ? RHO*De*A : RHO*(8/(3*Math.PI))*aeq*A;
    const M = mFilm + mTrace + mAir, I = s.V/Re, acc = BL*I/M;
    const sigP = s.film*1e-6*1400 + mTrace/A;
    const f0t = 0.5*Math.sqrt(s.T/sigP)*Math.sqrt(1/Math.pow(s.W/1000,2) + 1/Math.pow(s.H/1000,2))*Math.sqrt(sigP/(sigP + mAir/A));   // incl. air load
    const f0 = s.back==='open' ? f0t : (()=>{ const c0 = C_SOUND/1000, K = M/A*Math.pow(2*Math.PI*f0t, 2) + RHO*c0*c0/((s.bd || 60)/1000), m0 = (mFilm + mTrace)/A; let lo = f0t, hi = 20000; for(let i=0;i<40;i++){ const f = Math.sqrt(lo*hi), w = 2*Math.PI*f, ka = w*aeq/c0; if(w*w*(m0 + mAir/A/(1 + ka*ka/1.5)) < K) lo = f; else hi = f; } return lo; })();   // the shut-in air is a second spring; the air in front weighs less once the panel is wide against the wavelength
    const fill = s.runs*s.tw/s.W;
    const fs = gLog(20, 20000, 200), w0 = 2*Math.PI*f0t, curve = filmLevel(s, { m:(mFilm + mTrace)/A, k:M/A*w0*w0, bd:s.back==='open' ? 0 : (s.bd || 60)/1000, r:M/A*w0/1.5, p:BL*I/A, De:s.back==='open' ? De : 0 }, fs), spl = filmMid(curve);
    const P = s.V*s.V/Re;
    return { L, Re, BL, M, mFilm, mTrace, spl, f0, f0t, fill, fs, curve, P, ok:true };
  },
  stats:(d,s)=>[['R<sub>e</sub>', gFix(d.Re,2), 'Ω'], ['BL', gFix(d.BL,2), 'T·m'], ['Moving mass', gFix(d.M*1000,2), 'g'], ['Est. SPL', gFix(d.spl,1), `dB @ ${s.V} V`], ['Resonance', gFix(d.f0,0), 'Hz']],
  chart:(d,s)=>({ fmin:20, fmax:20000, ...filmRange('planar', d), ...filmCurves('planar', d), marks:[{ f:d.f0, l:'f0' }], title:'Estimated response (illustrative)' }),
  draw(g, d, s){ if(APP.showField) gFieldMesh(g, 'planar', s, d); gPanel(g, s, 'planar'); const b = 30; gLabel(g, 1, s.W*0.25, s.H*0.5 + b, 14); gLabel(g, 2, 0, s.H*0.3 + b, 2); gLabel(g, 3, 0, s.H + b*1.5, s.t + 3); },
  cut:(d,s)=>[{ part:'1 · Magnet bar rows (front and back)', qty:2, a:s.W, b:s.H, thk:'—', note:'bars run the full height, between the conductor runs' }, { part:'2 · Diaphragm film with traces', qty:1, a:s.W, b:s.H + (s.tPad || 0)*(s.runs%2 ? 2 : 1), thk:(s.film/1000).toFixed(3), note:`${s.runs} runs × ${s.tw} mm aluminium, ${d.L.toFixed(1)} m in series` + (s.tPad > 0 ? `; ${Math.round(s.H)} mm of it moves, the rest carries the terminals ${s.runs%2 ? 'at both ends' : 'at the bottom'}` : '') }, { part:'3 · Frame', qty:2, a:s.W+60, b:s.H+60, thk:s.t, win:frameWin(s.W + 60, s.H + 60, 30), note:`an open frame with a 30 mm border: the window is ${Math.round(s.W)} × ${Math.round(s.H)} mm. Clamps and tensions the film` }].concat(planarBox(s).map((q, i)=> ({ part:`${4 + i} · ${q.nm}`, qty:q.qty, a:q.a, b:q.b, thk:+s.t, note:/back/.test(q.nm) ? `closes the chamber, ${Math.round(Math.max(+s.t, +s.bd || 60))} mm behind the film${(+s.bd || 60) < +s.t ? ': the frame alone is that deep, so thinner board is needed for the depth asked' : ''}; seal it airtight` : 'glued to the rear frame' }))),
  notes(d,s){ const n = []; if(d.fill > 0.8) n.push(['bad',`Traces cover ${(d.fill*100).toFixed(0)}% of the width; there's no room for the magnet gaps. Use fewer or narrower runs.`, (v=> v!=null ? [`Use ${v} runs`, o=>{ o.runs = v; }] : null)(gSeek(GT.planar, s, 'runs', x=> x.fill <= 0.7, -1)), (v=> v!=null ? [`Use ${v} mm traces`, o=>{ o.tw = v; }] : null)(gSeek(GT.planar, s, 'tw', x=> x.fill <= 0.7, -1))]);
    if(d.Re < 2) n.push(['warn',`Re ${d.Re.toFixed(2)} Ω is very low for most amplifiers; add runs or use thinner traces.`, (v=> v!==s.runs ? [`Use ${v} runs (about 6 Ω)`, o=>{ o.runs = v; }] : null)(Math.round(gClampK(GT.planar, 'runs', s.runs*6/d.Re)))]); if(d.Re > 16) n.push(['warn',`Re ${d.Re.toFixed(1)} Ω is high: sensitivity per volt drops.`, (v=> v!==s.runs ? [`Use ${v} runs (about 6 Ω)`, o=>{ o.runs = v; }] : null)(Math.round(gClampK(GT.planar, 'runs', s.runs*6/d.Re)))]);
    if(d.mTrace > d.mFilm*3) n.push(['warn','The traces weigh much more than the film; the diaphragm will be heavy and less efficient.', (v=> v!=null ? [`Use ${v} µm traces`, o=>{ o.tt = v; }] : null)(gSeek(GT.planar, s, 'tt', x=> x.mTrace <= x.mFilm*3, -1))]); return n; },
  maths:(d,s)=>`<div class="mth"><h4>Motor</h4><div class="formula">conductor length L = runs × H = ${gFix(d.L,2)} m
Re = ρ_Al · L / (w·t) = ${gFix(d.Re,3)} Ω   (ρ_Al = 2.65·10⁻⁸ Ω·m)
BL = B · L = ${gFix(d.BL,3)} T·m</div></div>
    <div class="mth"><h4>Moving mass</h4><div class="formula">film ${gFix(d.mFilm*1000,3)} g + traces ${gFix(d.mTrace*1000,3)} g + air load = ${gFix(d.M*1000,3)} g</div></div>
    <div class="mth"><h4>Level at 1 m (v0.441)</h4><div class="formula">speed v = BL·(V/Re)/A ÷ (film + tension + chamber + air),   p = ρ₀ · f · A · v · N
SPL ≈ ${gFix(d.spl,1)} dB at ${s.V} V rms, middle of the band (power ${gFix(d.P,2)} W)</div><p>With a closed back the bass is 6 dB down, because it goes all round the box. The air is a mass in the bass and a pure load, ρ₀c on each open side, in the treble. N allows for the size of the panel: at 1 m the edges are further away than the middle, so a tall panel does not add up fully in the treble.</p></div>`,
  guide:`<ul><li>More conductor length raises BL but also Re: sensitivity per watt depends on BL²/Re and the moving mass.</li><li>A stronger field is the most effective improvement; keep the magnet gaps clear of the traces.</li><li>Open-back planars behave as dipoles and need the same bass care as an open baffle.</li><li>Illustrative model: ignores beaming, break-up modes and eddy losses.</li></ul>`,
  tests:[ ['Planar: Re = ρL/(w·t)', ()=>{ const d = GT.planar.compute(Object.assign({}, GT.planar.defaults, { runs:10, H:1000, tw:1, tt:10 })); const e = 2.65e-8*10/(1e-3*1e-5); return Math.abs(d.Re-e)/e < 1e-9 ? '' : d.Re+' vs '+e; }] ],
};

// ---------------- CROSSOVER ----------------
const XO_N = { // normalised ladder values (R = 1, ω = 1), low-pass, series element first
  BW2:[1.4142,0.7071], LR2:[2,0.5], BW3:[1.5,1.3333,0.5], LR4:[1.8856,1.5910,0.9428,0.3536] };
const XO_DEN = { BW2:[1,1.4142136,1], LR2:[1,2,1], BW3:[1,2,2,1], LR4:[1,2.8284271,4,2.8284271,1], BW1:[1,1] };
function xoParts(type, f, R, hp){
  const w = 2*Math.PI*f;
  return XO_N[type].map((v,i)=>{ const series = i%2===0;
    if(!hp) return series ? { k:'L', v:v*R/w, series:true } : { k:'C', v:v/(R*w), series:false };
    return series ? { k:'C', v:1/(v*R*w), series:true } : { k:'L', v:R/(v*w), series:false }; });
}
// voltage transfer of a ladder (source -> elements in order -> load R), walking back from the load
function xoLadder(parts, R, f, pad){
  const w = 2*Math.PI*f, Z = p=> p.k==='L' ? [0, w*p.v] : (p.k==='C' ? [0, -1/(w*p.v)] : [p.v, 0]);
  const els = parts.slice(); if(pad){ els.push({ k:'R', v:pad.Rs, series:true }, { k:'R', v:pad.Rp, series:false }); }
  // R: a resistor (Ω), or a function f -> complex load (a measured impedance)
  let V = [1,0], I = [1/R, 0]; if(typeof R==='function'){ const z = R(f); I = z && (z[0] || z[1]) ? cDiv([1,0], z) : [1/8, 0]; }
  for(let i = els.length-1; i >= 0; i--){ const z = Z(els[i]); if(els[i].series){ const d = cMul(I, z); V = [V[0]+d[0], V[1]+d[1]]; } else { const d = cDiv(V, z); I = [I[0]+d[0], I[1]+d[1]]; } }
  return cDiv([1,0], V);
}
// ---- v3.42 crossover driver model from Thiele/Small data ----
// impedance: Re + lossy inductance K(jw)^0.7 (equal to wLe at 1 kHz) + motional Res/(1 + jQms(x - 1/x)); acoustic: (I·Re)·jxQms/(1 + jQms(x - 1/x)) · baffle step · sensitivity · offset
function xoDrv(p, s){ return s.meas ? xoMeasDrv(xoDrvM(p, s), p, s) : xoDrvM(p, s); }
function xoDrvM(p, s){ let Fs = +s[p+'Fs'], Qms = +s[p+'Qms'], Qes = +s[p+'Qes']; const Re = +s[p+'Re'], Le = (+s[p+'Le'] || 0)/1000*(p==='w' && flowLinked() && s.wLk > 0 ? +s.wLk : 1);   // v0.424 wLk: woofers sharing one filter share their inductance like their Re
  const BX = p==='w' ? (window.lsdSys ? lsdSys.woofer(s) : null) : (z=> z ? { z, T:()=> [1, 0], dim:'' } : null)(lsdMouth.load(s, p, { Fs, Qms, Qes, Re, sens:+s[p+'Sens'] || 85 }));   // v0.437 the woofer sits in the box being designed: its load and its port or line sound come from the solver core. v0.516 a tweeter or midrange behind a horn or waveguide feels the air in it
  if(p==='w' && !BX && s.wBox==='sealed' && GT.sealed){ try{ const sd = GT.sealed.compute(GT.sealed.s), F0 = GT.sealed.s.Fs; if(sd && sd.fc > 0 && F0 > 0){ const k = sd.fc/F0; Fs *= k; Qms *= k; Qes *= k; } }catch(e){} }
  const Res = Re*Qms/Qes, n = 0.7, w1 = 2*Math.PI*1000, cs = Math.cos(n*Math.PI/2), sn = Math.sin(n*Math.PI/2);
  const Z = f=>{ const w = 2*Math.PI*f, x = f/Fs, m = Le > 0 ? Le*Math.pow(w1, 1 - n)*Math.pow(w, n) : 0, bz = BX ? BX.z(f) : [0, 0], zm = cDiv([Res, 0], [1 + bz[0], Qms*(x - 1/x) + bz[1]]); return [Re + m*cs + zm[0], m*sn + zm[1]]; };
  const bk = p==='w' ? xoBrk(s) : null, G0 = f=>{ const x = f/Fs; if(BX){ const bz = BX.z(f); return cMul(cDiv([0, x*Qms], [1 + bz[0], Qms*(x - 1/x) + bz[1]]), BX.T(f)); } return cDiv([0, x*Qms], [1, Qms*(x - 1/x)]); }, G1 = bk ? (f=> cMul(G0(f), bk(f))) : G0, dq = typeof xoDir==='function' ? xoDir(p) : null, G2 = dq ? (f=> cMul(G1(f), dq(f))) : G1, wq = p==='t' && typeof wgXo==='function' ? wgXo() : null, G = wq ? (f=> cMul(G2(f), wq(f))) : G2;   // v3.71 wq: the tweeter in its waveguide pair   // v3.64 dq: a driver on a side or the back
  const Zc = f=>{ const w = 2*Math.PI*f, m = Le > 0 ? Le*Math.pow(w1, 1 - n)*Math.pow(w, n) : 0; return [Re + m*cs, m*sn]; }, Zmot = f=>{ const x = f/Fs, bz = BX ? BX.z(f) : [0, 0]; return cDiv([Res, 0], [1 + bz[0], Qms*(x - 1/x) + bz[1]]); };   // v0.451 the coil alone and the moving parts alone
  return { box:BX ? BX.dim : '', Fs, Qms, Qes, Re, Le, Res, Z, Zc, Zmot, G, G0, sens:+s[p+'Sens'] || 85 }; }
// v3.52 cone breakup: a real cone stops moving as one piece above a frequency set by its size and material. Metal and ceramic cones ring with a sharp peak (+10 to +15 dB), paper and polypropylene with a mild, damped one
const XO_CONES = { hard:{ k:680000, db:12, q:5, l:'Metal / ceramic' }, paper:{ k:520000, db:3, q:1.5, l:'Paper / fibre' }, pp:{ k:470000, db:2, q:1.2, l:'Polypropylene' }, none:{ l:'Ideal piston' } };
function xoBrk(s){ const c = XO_CONES[s.wCone]; if(!c || !c.k || !(s.wBrk > 0) || !(s.wBrkDb > 0)) return null; const A = Math.pow(10, s.wBrkDb/40), q = c.q, f0 = s.wBrk;
  return f=>{ const x = f/f0; return cDiv([1 - x*x, x*A/q], [1 - x*x, x/(A*q)]); }; }
function xoBrkGuess(sd, cone){ const c = XO_CONES[cone]; if(!c || !c.k || !(sd > 0)) return 0; const D = 2*Math.sqrt(sd/Math.PI)*10; return Math.round(c.k/D/100)*100; }   // e.g. a 6.5″ (Sd 118 cm²) metal cone: about 5.5 kHz
function xoConeOf(r){ let t = ((r.notes || '') + ' ' + (r.name || '') + ' ' + (r.model || '')).toLowerCase();
  t = t.replace(/(?:cast |die-cast |vented |aerodynamic )*(?:alumin\w*|magnes\w*|copper|metal)\s+(?:chassis|basket|frame|former|shorting ring|phase plug|voice coil|coil|wire|heatsink|ring)/g, ' ');   // the chassis and coil metals say nothing about the cone
  if(/(?:alumin\w*|ceramic|magnes\w*|titan\w*|metal|sandwich)[\s-]+(?:cone|diaphragm)|(?:nbac|bac|cac|dac|crc)\d/.test(t)) return 'hard';
  if(/polyprop\w*[\s-]+cone|\bpp\b[\s-]*cone|mfc\d|mineral[\s-]+filled/.test(t)) return 'pp';
  if(/(?:paper|papyrus|fib\w*|norex|pulp|cellul\w*|wood|bamboo|kevlar|curv)[\s-]+(?:cone|diaphragm)|nrx|pfc\d/.test(t)) return 'paper';
  if(/alumin|ceramic|magnes|titan/.test(t)) return 'hard'; if(/polyprop/.test(t)) return 'pp'; if(/paper|papyrus|fib|norex|pulp|cellul|kevlar/.test(t)) return 'paper'; return null; }
function drvCone(r){ if(!r) return null; const c = r.cone || xoConeOf(r) || (r.brk > 0 ? 'paper' : null); if(!c) return null; if(c==='none') return { cone:c, brk:0, db:0 };
  return { cone:c, brk:r.brk > 0 ? +r.brk : xoBrkGuess(r.Sd, c), db:r.brkDb!==undefined ? +r.brkDb : XO_CONES[c].db, estC:!r.cone, estF:!(r.brk > 0), estD:r.brkDb===undefined }; }   // v0.501
function xoConeFrom(r){ if(!GT.xo || !r) return; const c = drvCone(r); if(!c) return; const x = GT.xo.s; x.wCone = c.cone; if(c.cone!=='none'){ x.wBrk = c.brk > 0 ? gClampK(GT.xo, 'wBrk', c.brk) : x.wBrk; x.wBrkDb = c.db; } x.fitSig = ''; }
const drvConeKind = r=> !['tweeter','cd','pr'].includes(r.kind);
function drvConeRows(r){ if(!drvConeKind(r)) return ''; const c = drvCone(r), est = ' <span class="ls-est">estimate</span>', row = (a, b)=> `<tr><td>${a}</td><td class="mono">${b}</td></tr>`;
  if(!c) return row('Cone', 'not given'); return row('Cone', XO_CONES[c.cone].l + (c.estC ? est : '')) + (c.cone==='none' ? '' : (c.brk > 0 ? row('Breakup at', Math.round(c.brk) + ' Hz' + (c.estF ? est : '')) : '') + row('Breakup peak', '+' + c.db + ' dB' + (c.estD ? est : ''))); }
function drvConeForm(r){ const g = drvCone(Object.assign({}, r, { brk:undefined, brkDb:undefined })) || {}, n = (k, l, u, v, ph)=> `<label class="lf"><span>${l} <i>${u}</i></span><input type="number" step="any" data-lcone="${k}" value="${v!==undefined ? v : ''}" placeholder="${ph ? 'about ' + ph : ''}"></label>`;
  return `<div class="ls-grp"><h5>Cone breakup</h5><label class="lf"><span>Cone</span><select data-lcone="cone"><option value="">From the notes</option>${Object.keys(XO_CONES).map(k=> `<option value="${k}"${r.cone===k ? ' selected' : ''}>${XO_CONES[k].l}</option>`).join('')}</select></label>${n('brk', 'Breakup at', 'Hz', r.brk, g.brk)}${n('brkDb', 'Breakup peak', 'dB', r.brkDb, g.db)}<span class="tip" tabindex="0" data-tip="First big peak on the maker’s graph">i</span></div>`; }
// the woofer in the design: its name, and its Library entry when there is one
function drvWooferName(){ const x = GT.xo.s; if(!flowLinked()) return x.wName || ''; return FLOW.spk==='tl' ? (window.tlLibDriver || tlName()===DRV_DEF.drvName ? tlName() : '') : (GT[FLOW.spk].s.drvName || ''); }
function drvWooferRec(){ const n = drvWooferName(); if(FLOW.spk==='tl' && flowLinked() && window.tlLibDriver){ const t = LIBU.drivers.find(r=> r.id===window.tlLibDriver.id); if(t) return t; } return n ? LIBU.drivers.find(r=> libLabel(r)===n) || null : null; }
// a woofer that is not in the Library: an entry filled in from the design's own numbers
function drvWooferDraft(){ const x = GT.xo.s, r = { kind:'woofer', model:drvWooferName() || 'My woofer' }, put = (k, v, d)=>{ if(+v > 0) r[k] = +(+v).toPrecision(d || 5); };
  if(flowLinked()){ const w = FLOW.spk==='tl' ? flowWoofer(true) : GT[FLOW.spk].s; ['Fs','Qts','Qes','Re','Vas','Sd','Xmax','Pe'].forEach(k=> put(k, w[k])); if(FLOW.spk==='tl'){ if(!r.Sd) put('Sd', computeDesign(state).SdSingle/100, 4); if(!r.Vas) put('Vas', state.tlVas); if(!r.Qes) put('Qes', state.tlQes); if(!r.Re) put('Re', state.tlRe); } if(r.Qes > r.Qts*1.001) put('Qms', 1/(1/r.Qts - 1/r.Qes), 4); put('frameD', FLOW.spk==='tl' ? (state.mntODest ? 0 : state.mntOD) : w.odEst ? 0 : w.frameD); put('cutout', FLOW.spk==='tl' ? state.mntCut : w.cutD); }
  else { put('Fs', x.wFs); put('Qms', x.wQms); put('Qes', x.wQes); put('Re', x.wRe); put('Sd', x.wSd); put('Xmax', x.wXm); put('Pe', x.wPe); if(x.wSens > 0 && x.wRe > 0) r.SPL = +(x.wSens - 10*Math.log10(8/(Math.round(x.wRe*12.5)/10))).toFixed(1); }
  put('Le', x.wLe); return Object.assign(r, drvDesignCone()); }
function drvDesignCone(){ const x = GT.xo.s; return Object.assign({ cone:x.wCone }, x.wCone==='none' ? {} : { brk:+x.wBrk, brkDb:+x.wBrkDb }); }
function drvSpecOpen(){ const r = drvWooferRec(); LV.lib = 'drivers'; LV.q = ''; LV.brand = ''; LV.kind = ''; LV.useMsg = ''; LV.importRows = null; LV.dirty = false; LV.draft = null; LV.pre = null;
  if(r){ LV.sel = r.id; LV.mode = 'edit'; const c = drvDesignCone(); LV.pre = { id:r.id, v:Object.fromEntries(Object.entries(c).filter(([k])=> r[k]===undefined)) }; } else { LV.mode = 'new'; LV.draft = drvWooferDraft(); }
  openOvl('library'); if(!r){ LV.dirty = true; libSaveState($('ovl-body')); } }
document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('[data-wofedit]')) drvSpecOpen(); });
// an entry was edited: put only the values that were changed into the design that uses it, so a cut-out or a box size set by hand stays. Gives the places it went to
function drvApplyEdit(old, rec, draft){ const X = GT.xo, x = X.s, nm = libLabel(old), done = [], same = k=> old[k]===rec[k]; let err = '';
  const diff = (s, use)=>{ const a = JSON.parse(JSON.stringify(s)), b = JSON.parse(JSON.stringify(s)), e = use(Object.assign({}, rec), b); if(e){ err = e; return false; } if(use(Object.assign({}, old), a)) return false; let ch = false; Object.keys(b).forEach(k=>{ if(JSON.stringify(a[k])!==JSON.stringify(b[k])){ s[k] = b[k]; ch = true; } }); return ch; };
  const lk = flowLinked(), id = FLOW.spk, T = GT[id], cone = ()=>{ let ch = false; const set = (k, v)=>{ if(x[k]!==v){ x[k] = v; ch = true; } }, c = drvCone(rec); if(!c || !drvConeKind(rec)) return false;
    if(!same('cone')) set('wCone', c.cone); if(c.cone!=='none'){ if(!same('brk') || !same('cone')) if(c.brk > 0) set('wBrk', gClampK(X, 'wBrk', c.brk)); if(!same('brkDb') || !same('cone')) set('wBrkDb', c.db); }
    if(!same('Le') && rec.Le >= 0) set('wLe', +gClampK(X, 'wLe', +rec.Le).toFixed(3)); return ch; };
  lsdBundle(()=>{ let xc = false;
    if(id==='tl'){ const L = window.tlLibDriver; if(draft ? lk : L && (L.id===rec.id || libLabel(L)===nm)){ const mk = Object.keys(state).filter(k=> /^mnt/.test(k) || k==='dia'), keep = {}; mk.forEach(k=> keep[k] = state[k]); const mnt = ['frameD','cutout','Sd'].every(same);
        if(Object.keys(LIB_FIELDS).some(k=> !same(k))){ if(!(rec.Fs > 0 && rec.Qts > 0 && rec.Sd > 0)) err = libUseTL(rec); else { libUseTL(rec); if(mnt){ Object.assign(state, keep); $('dia').value = state.dia; $('v-dia').textContent = state.dia; refresh(); } done.push('woofer'); } } else { window.tlLibDriver = Object.assign({}, rec); tlTrack(); }
        if(lk){ flowLinkXo(); xc = cone() || xc; if(xc && !done.length) done.push('woofer'); } } }
    else if(T && T.s && T.useDriver && !FLOW.empty && (draft ? lk : T.s.drvName===nm)){ const ch = diff(T.s, (r, s)=> id==='ported' || id==='sealed' || id==='ob' ? drvUse(r, s) : T.useDriver(r, s)); if(lk) xc = cone() || xc; if(ch){ T.lastFix = null; gChanged(T); if(lk) flowLinkXo(); xc = xc || lk; } if(ch || xc) done.push('woofer'); }
    if(!lk && (draft || (nm && x.wName===nm))){ const ch = diff(x, (r, s)=> X.useDriver(r, s, 'w')), c2 = cone(); if(ch || c2){ xc = true; done.push('woofer'); } }
    if(!draft) [['t','tweeter'],['m','midrange'],['u','upper midrange']].forEach(([p, l])=>{ if(nm && x[p + 'Name']===nm && diff(x, (r, s)=> X.useDriver(r, s, p))){ xc = true; done.push(l); } });
    if(xc){ x.fitSig = ''; X.lastFix = null; gChanged(X); } });
  if(done.length) flowBuild(); return { done:[...new Set(done)], err }; }
function drvWooferInfo(s){ if(!xoTS(s)) return 'The woofer is taken from your measured files.'; const n = drvWooferName(), r = drvWooferRec(), v = (a, b, u)=> `${a} ${+(+b).toFixed(2)}${u}`;
  return `<b>${n ? escH(n) : 'Woofer'}</b><br>${[v('Fs', s.wFs, ' Hz'), v('Qms', s.wQms, ''), v('Qes', s.wQes, ''), v('Re', s.wRe, ' Ω'), v('Le', s.wLe*(flowLinked() && s.wLk > 0 ? s.wLk : 1), ' mH'), v('', s.wSens, ' dB').trim()].join(' · ')}<br><b>Cone:</b> ${s.wCone==='none' ? 'ideal, no breakup' : XO_CONES[s.wCone].l.toLowerCase() + ', breaks up at ' + Math.round(s.wBrk) + ' Hz, +' + s.wBrkDb + ' dB'}<div class="xo-bsc"><button type="button" class="btn" data-wofedit title="${r ? 'Open this driver in the Library to change its specs and cone breakup' : 'Save this woofer to the Library and change its specs and cone breakup there'}">${r ? 'Edit in the Library' : 'Add to the Library and edit'}</button></div>`; }
// a breakup trap (coil, capacitor and resistor in series, across the woofer's terminals), tuned to the breakup: L and C set the frequency, R the depth; it shorts the woofer only near its tuning.
// v3.52 note: a series parallel-tank was tried first, but behind a 4th-order low-pass the branch impedance at breakup is already high (≈13 Ω), so it only took ≈1 dB off
function xoNotchFit(s){ if(!s.notch || !xoTS(s) || !(s.wBrk > 0) || !xoBrk(s)) return; const nf = s.wBrk, fw = xoFw(s);
  const fq = gLog(fw/3, Math.min(15000, Math.max(3*s.f1, 1.3*nf)), 48), lo = Math.max(150, fw/6);
  const score = ()=>{ const M = xoModelNet(s, s.adj), R = xoModelResp(s, M, fq), bd = R.filter(r=> r.f < Math.min(15000, 3*s.f1)).map(r=> gDb(cAbs(r.S)) - (s.bscL > 0 ? 0 : gDb(cAbs(r.bs)))), rip = Math.max(...bd) - Math.min(...bd);
    const pass = R.filter(r=> r.f >= lo && r.f <= fw/2).map(r=> gDb(cAbs(r.W))).sort((a, b)=> a - b), ref = pass.length ? pass[pass.length >> 1] : 0, pk = Math.max(...R.filter(r=> r.f > 0.85*nf && r.f < 1.2*nf).map(r=> gDb(cAbs(r.W))));
    return (ref - pk) - 3*rip; };   // more breakup suppression, but every dB of extra ripple costs three
  let best = null; [0.2, 0.3, 0.45, 0.68].forEach(Lm=>{ s.nL = Lm; s.nC = +(1e6/(Math.pow(2*Math.PI*nf, 2)*Lm/1000)).toFixed(2); [1, 2, 3, 5, 8].forEach(R=>{ s.nR = R; const e = score(); if(!best || e > best.e) best = { e, L:Lm, C:s.nC, R }; }); });
  s.nL = best.L; s.nC = best.C; s.nR = best.R; }
function xoNotchEl(s){ return s.notch && xoTS(s) && s.nL > 0 && s.nC > 0 ? { R:Math.max(0.1, +s.nR || 0), L:s.nL/1000, C:s.nC/1e6 } : null; }
const XO_BAF = { key:'', e:{} };
// the cone each driver's edges are lit by (m)
function xoEdgeA(s, p){ if(p==='t') return (+s.tDome || 26)/2000; if(p==='m' || p==='u') return ((p==='m' ? +s.mOD : +s.uOD) || 100)*0.35/1000; const T = GT[FLOW.spk], q = T && T.s && T.s.Sd > 0 && ['sealed', 'ported', 'print', 'ob', 'th', 'fh', 'bp'].includes(FLOW.spk) ? +T.s.Sd : state.sdCm2 > 0 ? +state.sdCm2 : 100; return Math.sqrt(q/1e4/Math.PI); }
function xoBS(s, f, p){ if(p==='w' && flowIsLow()) return [1, 0]; if(p && s.bafH > 0 && s.bafW > 0 && typeof bafEdges==='function'){ const key = [xoEdgeA(s, 'w'), s.tDome, s.mOD, s.uOD, s.bafW, s.bafH, s.wX, s.wY, s.tX, s.tY, s.mX, s.mY, s.uX, s.uY, s.edgeR, s.bafS || '', window.lsdFR ? lsdFR.stamp + (tRunning ? 't' : '') + lsdFR.sig(s) : '', lsdMouth.sig(s)].join(',');   // v3.56 each driver's own edges
    if(XO_BAF.key!==key) shpWith(s.bafS, ()=>{ XO_BAF.key = key; XO_BAF.e = {}; ['w','t','m','u'].forEach(q=>{ const o = lsdMouth.on(s, q), x = +s[q+'X'] || 0, y = +s[q+'Y'] || 0; const h = !o && lsdMouth.up(q) ? lsdMouth.heads().find(z=> z.r===q) : null; XO_BAF.e[q] = o ? lsdMouth.edges(o, s.bafW, s.bafH, x, y, s.edgeR, q==='t' && s.tCd, q) : h ? Object.assign(bafEdges(h.W, h.H, 0, 0, 0, xoEdgeA(s, q)), { wb:window.lsdFR ? lsdFR.onTop(q) : null }) : bafEdges(s.bafW, s.bafH, x, y, s.edgeR, xoEdgeA(s, q)); }); }); return bafH(f, XO_BAF.e[p]); }
  { const o = p ? lsdMouth.on(s, p) : null; if(o) return bafH(f, { fr:p==='t' && s.tCd ? Object.assign(lsdMouth.edge(o), { cd:true, placed:true }) : Object.assign(lsdMouth.edge(o), { placed:true }) }); }
  if(!(s.Wb > 0)) return [1, 0]; const fb = 115/(s.Wb/1000); return cMul([0.5, 0], cDiv([1, 2*f/fb], [1, f/fb])); }
// ladder with complex elements: returns load voltage / input voltage and the branch input impedance
function xoLad(els, Zl, f){ const w = 2*Math.PI*f, Z = p=> p.k==='L' ? [p.dcr || 0, w*p.v] : p.k==='C' ? [p.esr || 0, -1/(w*p.v)] : p.k==='LR' ? cDiv(cMul([p.R, 0], [p.dcr || 0, w*p.v]), [p.R + (p.dcr || 0), w*p.v]) : p.k==='TANK' ? cDiv([1, 0], [1/p.R, w*p.C - 1/(w*p.L)]) : [p.v, 0];
  let V = [1, 0], I = cDiv([1, 0], Zl); for(let i = els.length - 1; i >= 0; i--){ const z = Z(els[i]); if(els[i].series){ const d = cMul(I, z); V = [V[0] + d[0], V[1] + d[1]]; } else { const d = cDiv(V, z); I = [I[0] + d[0], I[1] + d[1]]; } }
  return { H:cDiv([1, 0], V), Zin:cDiv(V, I) }; }
// v3.62 the bands by ways: woofer low-pass at fw; [bass woofer (2.5 / 3.5): the same low-pass plus one coil]; [midrange band-pass fw → fh];
// [upper mid (4-way) band-pass f2 → f1]; tweeter high-pass at f1. fw = f1 (2-way), f2 (3-way), f3 (4-way); fh = f1 (3-way), f2 (4-way)
const xoFw = s=> s.ways==4 ? s.f3 : s.ways==3 ? s.f2 : s.f1, xoFmHi = s=> s.ways==4 ? s.f2 : s.f1;
const xoFlowW = x=> x.ways==4 ? 4 : x.ways==3 ? (x.half ? 3.5 : 3) : x.half ? 2.5 : 2;
const xoWaysLabel = s=> xoFlowW(s) + '-way';
function xoMidBand(r, s){ return s.ways==4 && (r.sizeIn > 0 ? r.sizeIn <= 4 : r.Fs >= 150) ? 'u' : 'm'; }
// three crossovers want at least about 2.4 : 1 between them; if they are not, spread them from the tweeter crossover down
function xoOrder4(x){ if(x.f3 > 0 && x.f3*2.4 <= x.f2 && x.f2*2.4 <= x.f1) return; x.f1 = Math.max(x.f1, 3000); x.f2 = Math.max(400, Math.min(2000, Math.round(x.f1/3.3/10)*10)); x.f3 = Math.max(60, Math.min(1000, Math.round(x.f2/3.3/5)*5)); x.adj = null; }
const xoAdjKey = s=> JSON.stringify([s.ways, s.type, s.f1, s.f2, !!s.zob, s.bscL > 0].concat(s.ways==4 ? ['f3', s.f3] : []).concat(xoHalf(s) ? ['h5', s.f5, xoHOrd(s)] : []).concat(xoConKey(s)));   // the 2- and 3-way keys are as before, so saved fits survive
function xoNetBy(M, k){ return M.net.find(n=> n.key===k) || null; }
// v0.397 each driver's connector: 'xo' the crossover, 'none' straight to the amp, 'custom' its own filter
/* values you can actually buy: common film capacitors, air-core coils and power resistors. One part when it is within 3 %, else two common ones (capacitors in parallel, coils and resistors in series). */
var XO_STOCK = { C:[0.1,0.12,0.15,0.18,0.22,0.27,0.33,0.39,0.47,0.56,0.68,0.82,1,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2,10,12,15,18,22,27,33,39,47,56,68,82,100].map(v=> v*1e-6),
  L:[0.05,0.1,0.15,0.18,0.2,0.22,0.25,0.27,0.3,0.33,0.39,0.4,0.45,0.47,0.5,0.56,0.6,0.65,0.7,0.8,0.9,1,1.2,1.5,1.8,2,2.2,2.5,2.7,3,3.3,3.9,4.7,5.6,6.8,8.2,10].map(v=> v*1e-3),
  R:[0.22,0.33,0.47,0.68,1,1.2,1.5,1.8,2.2,2.7,3,3.3,3.9,4.7,5.6,6.8,8.2,10,12,15,18,22,27,33,39,47,56,68,82,100,120,150,180,220] };
const XO_SPLIT = new Map();
function xoSplit(k, v){
  const list = XO_STOCK[k]; if(!list || !(v > 0)) return [v]; const key = k + v.toPrecision(10); let out = XO_SPLIT.get(key); if(out) return out;
  let one = list[0]; list.forEach(x=>{ if(Math.abs(x - v) < Math.abs(one - v)) one = x; }); const e1 = Math.abs(one - v)/v;
  if(e1 <= 0.0005) out = [one];
  else { let two = null, e2 = Infinity; for(let i = list.length - 1; i >= 0; i--) for(let j = i; j >= 0; j--){ const e = Math.abs(list[i] + list[j] - v)/v; if(e < e2 - 1e-9){ e2 = e; two = [list[i], list[j]]; } }
    out = e2 <= 0.0005 ? two : e1 <= 0.03 || e2 >= e1 ? [one] : two; }
  if(XO_SPLIT.size > 4000) XO_SPLIT.clear(); XO_SPLIT.set(key, out); return out;
}
function xoStockV(k, v){ return v > 0 && XO_STOCK[k] ? +xoSplit(k, v).reduce((a, b)=> a + b, 0).toPrecision(12) : v; }
// the parts a list really holds: every value snapped to what can be bought
function xoStockM(M, exact){ if(exact) return M; const P = p=> Object.assign({}, p, { v:xoStockV(p.k, p.v) });
  M.net = M.net.map(n=> n.circ ? n : Object.assign({}, n, { parts:n.parts.map(P), pad:n.pad ? { Rs:xoStockV('R', n.pad.Rs), Rp:xoStockV('R', n.pad.Rp) } : n.pad })); M.stock = true; return M; }
/* v0.409: custom crossover wiring. Each driver's branch is its own little circuit across the amplifier:
   { X, p:[{t:'R'|'L'|'C', a:[x,y], b:[x,y], v}], w:[[x1,y1,x2,y2]] } on a grid; amp + (0,0), amp − (0,8), driver (X,0) and (X,8). */
var XO_H = 8;
function xoCircStore(s){ try{ return s.circ ? JSON.parse(s.circ) : {}; }catch(e){ return {}; } }
// part names: standard circuit items keep their own (Rz, Rn, Rs...), the rest count by type
function xoPartNames(list){ const n = {}; return list.map(q=>{ if(q.nm) return q.nm; const t = q.t || q.k; n[t] = (n[t] || 0) + 1; return t + n[t]; }); }
function xoRowK(key){ return (key==='w2' ? 'w' : key).toUpperCase(); }
function xoWired(s, key){ return s['con' + xoRowK(key)]==='custom' && !!xoCircStore(s)[key]; }
function xoOnSeg(p, w){ const dx = w[2]-w[0], dy = w[3]-w[1], px = p[0]-w[0], py = p[1]-w[1], L2 = dx*dx + dy*dy; if(!L2) return false; if(Math.abs(dx*py - dy*px) > 1e-6) return false; const t = (px*dx + py*dy)/L2; return t >= -1e-9 && t <= 1 + 1e-9; }
// which points are the same electrical node: wire ends, and anything that lands on a wire. Wires that only cross are not joined.
function xoCircNodes(c){
  const id = new Map(), pts = [], par = [], key = p=> p[0] + ',' + p[1];
  const add = p=>{ const k = key(p); if(!id.has(k)){ id.set(k, pts.length); par.push(pts.length); pts.push(p); } return id.get(k); };
  const find = i=>{ while(par[i]!==i){ par[i] = par[par[i]]; i = par[i]; } return i; }, join = (i, j)=>{ par[find(i)] = find(j); };
  const T = [[0,0],[0,XO_H],[c.X,0],[c.X,XO_H]]; T.forEach(add);
  c.p.forEach(q=>{ add(q.a); add(q.b); }); c.w.forEach(w=>{ add([w[0],w[1]]); add([w[2],w[3]]); });
  c.w.forEach(w=>{ const i = add([w[0],w[1]]); pts.forEach((p, j)=>{ if(xoOnSeg(p, w)) join(j, i); }); });
  (c.j || []).forEach(([a, b])=> join(add(a), add(b)));   // v0.477 parts that are shorted
  return { node:p=> find(id.get(key(p))) };
}
function xoCircTopo(c){ const n = xoCircNodes(c); return { src:n.node([0,0]), gnd:n.node([0,XO_H]), dp:n.node([c.X,0]), dm:n.node([c.X,XO_H]), el:c.p.map(q=> [n.node(q.a), n.node(q.b)]) }; }
/* v0.477 a part can be shorted (a wire around it) or switched off (lifted out) and stay in the design: q.off is 'short' or 'open'.
   xoCircLive is the circuit the solvers, lists and exports see; the drawing board keeps the whole one. */
function xoCircLive(c){ if(!c || !c.p.some(q=> q.off)) return c; const nm = xoPartNames(c.p), o = { X:c.X, p:[], w:c.w, j:[] };
  c.p.forEach((q, i)=>{ if(q.off==='short') o.j.push([q.a, q.b]); else if(!q.off) o.p.push(Object.assign({}, q, { nm:nm[i] })); }); return o; }
// what may be done to part i: a part in line with the driver can be shorted, one that runs to ground can only be switched off, one with another path beside it can be either
function xoOffKind(c, i){ const T = xoCircTopo(c), [a, b] = T.el[i], bad = k=>{ const t = xoCircTopo(xoCircLive({ X:c.X, w:c.w, p:c.p.map((q, m)=> m===i ? Object.assign({}, q, { off:k }) : q) })); return t.src===t.gnd || t.dp===t.dm; };
  const reach = (from, no)=>{ const S = new Set([from]), Q = [from]; while(Q.length){ const n = Q.shift(); if(n===no) continue; T.el.forEach(([x, y], m)=>{ if(m===i) return; const o = x===n ? y : y===n ? x : -1; if(o >= 0 && !S.has(o)){ S.add(o); Q.push(o); } }); } return S; };
  const full = (from, no)=>{ const S = new Set([from]), Q = [from]; while(Q.length){ const n = Q.shift(); if(n!==no) T.el.forEach(([x, y])=>{ const o = x===n ? y : y===n ? x : -1; if(o >= 0 && !S.has(o)){ S.add(o); Q.push(o); } }); } return S; };
  const swap = !full(T.src, T.gnd).has(T.dp) && full(T.src, T.gnd).has(T.dm), pos = swap ? T.dm : T.dp, neg = swap ? T.dp : T.dm;   // the end of the driver that the signal reaches first
  const line = (from, no, to)=>{ if(to===no || a===no || b===no) return false; const A = reach(a, no), B = reach(b, no); return (A.has(from) && B.has(to)) || (B.has(from) && A.has(to)); };
  const ser = a===b || line(T.src, T.gnd, pos) || (neg!==T.gnd && line(T.gnd, T.src, neg)), short = ser && !bad('short'); return { short, open:!short || (a!==b && (reach(a, T.gnd).has(b) && a!==T.gnd && b!==T.gnd)) }; }
// nodal analysis with 1 V on the amplifier: the voltage across the driver and the impedance this branch shows the amplifier
function xoCircSolve(c, vals, Zl, f){
  const T = c._t || (Object.defineProperty(c, '_t', { value:xoCircTopo(c), writable:true, enumerable:false }), c._t);
  if(T.src===T.gnd) return { H:[0,0], Zin:[1e-3,0], short:true };
  const w = 2*Math.PI*f, Z = p=> p.k==='L' ? [p.dcr || 0, w*p.v] : p.k==='C' ? [p.esr || 0, -1/(w*p.v)] : [p.v, 0];
  const inv = z=>{ const m = z[0]*z[0] + z[1]*z[1]; return m > 1e-18 ? [z[0]/m, -z[1]/m] : [1e9, 0]; };
  const br = []; T.el.forEach(([a,b], i)=>{ if(a!==b && vals[i]) br.push([a, b, inv(Z(vals[i]))]); }); if(T.dp!==T.dm) br.push([T.dp, T.dm, inv(Zl)]);
  const ix = new Map(); [T.dp, T.dm].concat(...br.map(x=> [x[0], x[1]])).forEach(n=>{ if(n!==T.src && n!==T.gnd && !ix.has(n)) ix.set(n, ix.size); });
  const N = ix.size, A = [], B = []; for(let i=0;i<N;i++){ A.push(Array.from({ length:N }, ()=> [0,0])); B.push([0,0]); A[i][i][0] += 1e-9; }
  br.forEach(([a, b, y])=>{ [[a,b],[b,a]].forEach(([m, o])=>{ const i = ix.get(m); if(i===undefined) return; A[i][i][0] += y[0]; A[i][i][1] += y[1];
    const j = ix.get(o); if(j!==undefined){ A[i][j][0] -= y[0]; A[i][j][1] -= y[1]; } else if(o===T.src){ B[i][0] += y[0]; B[i][1] += y[1]; } }); });
  for(let k=0;k<N;k++){ let p = k, best = 0; for(let i=k;i<N;i++){ const m = Math.hypot(A[i][k][0], A[i][k][1]); if(m > best){ best = m; p = i; } }
    if(p!==k){ [A[k],A[p]] = [A[p],A[k]]; [B[k],B[p]] = [B[p],B[k]]; }
    for(let i=k+1;i<N;i++){ if(!A[i][k][0] && !A[i][k][1]) continue; const m = cDiv(A[i][k], A[k][k]); for(let j=k;j<N;j++){ const d = cMul(m, A[k][j]); A[i][j] = [A[i][j][0]-d[0], A[i][j][1]-d[1]]; } const d = cMul(m, B[k]); B[i] = [B[i][0]-d[0], B[i][1]-d[1]]; } }
  const V = new Array(N); for(let i=N-1;i>=0;i--){ let r = B[i]; for(let j=i+1;j<N;j++){ const d = cMul(A[i][j], V[j]); r = [r[0]-d[0], r[1]-d[1]]; } V[i] = cDiv(r, A[i][i]); }
  const v = n=> n===T.src ? [1,0] : n===T.gnd ? [0,0] : V[ix.get(n)] || [0,0];
  let I = [0,0]; br.forEach(([a, b, y])=>{ if(a!==T.src && b!==T.src) return; const o = v(a===T.src ? b : a), d = cMul(y, [1-o[0], -o[1]]); I = [I[0]+d[0], I[1]+d[1]]; });
  const vp = v(T.dp), vm = v(T.dm), mag = Math.hypot(I[0], I[1]);
  return { H:[vp[0]-vm[0], vp[1]-vm[1]], Zin:mag > 1e-9 ? cDiv([1,0], I) : [1e9, 0] };
}
// is the driver wired to the amplifier at all (through any parts)?
function xoCircLinked(c){ const T = xoCircTopo(c), adj = new Map(), put = (a,b)=>{ (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); }; T.el.forEach(([a,b])=> put(a,b));
  const reach = from=>{ const seen = new Set([from]), q = [from]; while(q.length){ (adj.get(q.shift()) || []).forEach(n=>{ if(!seen.has(n)){ seen.add(n); q.push(n); } }); } return seen; };
  const P = reach(T.src), M = reach(T.gnd); return (P.has(T.dp) && M.has(T.dm)) || (P.has(T.dm) && M.has(T.dp)); }
// the fitted ladder of one row, laid out on the grid
function xoCircGen(n, s, zob, notch){
  const c = { X:0, p:[], w:[] }, H = XO_H; let x = 1, last = 0;
  const top = to=>{ if(to > last) c.w.push([last,0,to,0]); };
  const series = (t, v, nm)=>{ top(x); c.p.push(Object.assign({ t, v, a:[x,0], b:[x+4,0] }, nm ? { nm } : {})); last = x+4; x += 5; };
  const shunt = list=>{ const h = list.length===1 ? [[2,6]] : list.length===2 ? [[1,4],[4,7]] : [[1,3],[3,5],[5,7]]; c.w.push([x,0,x,h[0][0]]); list.forEach((e, i)=> c.p.push(Object.assign({ t:e[0], v:e[1], a:[x,h[i][0]], b:[x,h[i][1]] }, e[2] ? { nm:e[2], q:/^R[zn]|^[LC]n|^Cz/.test(e[2]) ? 1 : 0 } : {}))); c.w.push([x,h[h.length-1][1],x,H]); x += 5; };
  const bare = n.key==='w' || n.key==='w2', live = s['con' + xoRowK(n.key)]!=='none';
  if(n.key==='w' && live && s.bscL > 0){ top(x); c.p.push({ t:'L', v:xoStockV('L', s.bscL/1000), a:[x,0], b:[x+4,0], nm:'Lbs' }); if(s.bscR > 0){ c.p.push({ t:'R', v:xoStockV('R', +s.bscR), a:[x,3], b:[x+4,3], nm:'Rbs' }); c.w.push([x,0,x,3], [x+4,0,x+4,3]); } last = x+4; x += 6; }
  n.parts.forEach(p=> p.series ? series(p.k, p.v) : (x===1 ? (x = 2) : 0, shunt([[p.k, p.v]])));
  if(n.pad){ series('R', n.pad.Rs, 'Rs'); shunt([['R', n.pad.Rp, 'Rp']]); }
  if(bare && zob) shunt([['R', zob.R, 'Rz'], ['C', zob.C, 'Cz']]);
  if(n.key==='w' && notch) shunt([['R', notch.R, 'Rn'], ['L', notch.L, 'Ln'], ['C', notch.C, 'Cn']]);
  c.X = Math.max(x + 2, 7); top(c.X); c.w.push([0,H,c.X,H]); return c;
}

function xoConOf(s, K){ return s['con' + K] || 'xo'; }
function xoConKey(s){ return ['W','T','M','U'].flatMap(K=>{ const c = xoConOf(s, K); return c==='xo' ? [] : c==='none' ? [K + c] : [K + c, s['con'+K+'T'], s['con'+K+'F'], s['con'+K+'F2'] || 0]; }); }
function xoConNet(s, net, Rof){ const CS = xoCircStore(s); net.forEach(n=>{ const K = (n.key==='w2' ? 'w' : n.key).toUpperCase(), c = xoConOf(s, K); if(c==='xo' || (n.key==='w2' && !CS.w2)) return;   // the .5 driver keeps its own low-pass
    if(c==='custom' && CS[n.key]){ n.raw = CS[n.key]; n.circ = xoCircLive(n.raw); n.parts = n.circ.p.map(q=> ({ k:q.t, v:q.v, q:q.q, nm:q.nm, g:q.g, r:q.r, series:null })); n.pad = null; return; }
    if(c==='none'){ n.parts = []; n.pad = null; return; }
    const ty = s['con'+K+'T'], f = s['con'+K+'F'], R = Rof(K.toLowerCase()), own = K==='W' ? xoParts(ty, f, R, false) : K==='T' ? xoParts(ty, f, R, true) : xoParts(ty, f, R, true).concat(xoParts(ty, s['con'+K+'F2'], R, false));
    n.parts = own; }); return net; }
function xoModelNet(s, adj){ const w3 = s.ways >= 3, w4 = s.ways==4, ty = s.type, fw = xoFw(s), fh = xoFmHi(s), gd = k=> xoGroup(xoDrv(k, s), s, k), tagN = N=> N.map(q=>{ q.n = xoOwnN(s, q.key); return q; }), D = { w:gd('w'), m:w3 ? gd('m') : null, u:w4 ? gd('u') : null, t:gd('t') }, A = adj && adj.key===xoAdjKey(s) ? adj : null;
  const sc = (parts, k)=> parts;
  // v0.450 the fitted scales go on last, so a driver with its own filter is fitted too. Parts fitted to an earlier target keep their values until the next solve
  const fin = N=>{ const V = adj && adj.v && N.every(n=> n.circ || (adj.v[n.key] || []).length===n.parts.length) ? adj.v : null, H = !A || (!s.auto && !xoHand) ? V : null; if(H && A) fin.moved = N.some(n=> !n.circ && n.parts.some((p, i)=> A[n.key] && A[n.key][i] > 0 && Math.abs(xoStockV(p.k, p.v*A[n.key][i])/H[n.key][i] - 1) > 0.005)); N.forEach(n=>{ if(n.circ) return; n.parts = n.parts.map((p, i)=> Object.assign({}, p, { v:H ? H[n.key][i] : p.v*(A && A[n.key] && A[n.key][i] > 0 ? A[n.key][i] : 1) })); }); fin.held = !!H; return tagN(N); };
  const pad = (R, dB)=>{ if(!(dB > 0)) return null; const k = Math.pow(10, -dB/20); return { Rs:R*(1 - k), Rp:R*k/(1 - k) }; };
  const net = [{ key:'w', drv:'Woofer', parts:sc(xoParts(ty, fw, D.w.Re*1.25, false), 'w') }];
  if(xoHalf(s)) net.push({ key:'w2', drv:'Bass woofer', half:true, parts:sc(xoHalfParts(s, D.w.Re*1.25), 'w2') });   // v0.426 2.5 / 3.5-way: its own low-pass at the baffle step, nothing else
  if(w3) net.push({ key:'m', drv:w4 ? 'Lower mid' : 'Mid', parts:sc(xoParts(ty, fw, D.m.Re*1.25, true).concat(xoParts(ty, fh, D.m.Re*1.25, false)), 'm'), pad:pad(D.m.Re*1.25, s.padM) });
  if(w4) net.push({ key:'u', drv:'Upper mid', parts:sc(xoParts(ty, s.f2, D.u.Re*1.25, true).concat(xoParts(ty, s.f1, D.u.Re*1.25, false)), 'u'), pad:pad(D.u.Re*1.25, s.padU) });
  net.push({ key:'t', drv:'Tweeter', parts:sc(xoParts(ty, s.f1, D.t.Re*1.25, true), 't'), pad:pad(D.t.Re*1.25, s.padT) });
  if(xoSeries(s)){ const fc = s.f1, Rw = D.w.Re*1.25, Rt = D.t.Re*1.25; return { D, net:fin([{ key:'w', drv:'Woofer', parts:sc([{ k:'C', v:1/(2*Math.PI*fc*Rw), series:false }], 'w') }, { key:'t', drv:'Tweeter', parts:sc([{ k:'L', v:Rt/(2*Math.PI*fc), series:false }], 't') }]), fitted:!!A, held:fin.held, moved:!!fin.moved }; }   // v0.417 series: C across the woofer, L across the tweeter, the two in one chain
  xoConNet(s, net, k=> D[k].Re*1.25); return { D, net:fin(net), fitted:!!A, held:fin.held, moved:!!fin.moved }; }
// the woofer that the impedance correction was worked out for: with the fitting switched off, the one at the last fit
function xoZobW(s, w){ const z = !s.auto && s.adj && s.adj.key===xoAdjKey(s) && Array.isArray(s.adj.z) ? s.adj.z : null; return z && z[0] > 0 && z[1] > 0 ? { Re:z[0], Le:z[1] } : w; }
function xoModelResp(s, M, fs, P){ const D = M.D, ZW = xoZobW(s, M.D.w), ref = D.w.sens + 20*Math.log10(xoOwnN(s, 'w')), sv = M.stock ? xoStockV : (k, v)=> v, zob = s.zob && D.w.Le > 0 && xoConOf(s, 'W')!=='none' ? ((R, C)=> ({ R:R + (xoLossy({ k:'C', v:C }, s).esr || 0), C }))(sv('R', ZW.Re), sv('C', ZW.Le/(ZW.Re*ZW.Re))) : null, tau = xoMeasTime(s) ? 0 : xoZ(s)/1000/343, SEP = xoAmpKeys(s).filter(k=> xoAmpSep(s, k)), Rg = window.lsdAmp ? lsdAmp.Rg() : 0;   // v0.451 what the amplifier's output and the cable put in line
  const els = n=>{ const e = n.parts.map(p=> xoLossy(p, s)); if(n.pad) e.push({ k:'R', v:n.pad.Rs, series:true }, { k:'R', v:n.pad.Rp, series:false }); return e; };   // v3.56 coils carry their DCR, capacitors their ESR
  const bsc = ()=> s.bscL > 0 && xoConOf(s, 'W')!=='none' ? [xoLossy({ k:'LR', v:sv('L', s.bscL/1000), R:s.bscR > 0 ? sv('R', s.bscR) : 1e6, series:true }, s)] : [];
  const nW = xoNetBy(M, 'w'), n2 = xoNetBy(M, 'w2'), nM = xoNetBy(M, 'm'), nU = xoNetBy(M, 'u'), nT = xoNetBy(M, 't'), nEl0 = xoConOf(s, 'W')!=='none' ? xoNotchEl(s) : null, nEl = nEl0 ? ((R, L, C)=> ({ R:R + (xoLossy({ k:'L', v:L }, s).dcr || 0) + (xoLossy({ k:'C', v:C }, s).esr || 0), L, C }))(sv('R', nEl0.R), sv('L', nEl0.L), sv('C', nEl0.C)) : null;
  const hw = !!(nW && nW.circ), eW = hw ? [] : bsc().concat(els(nW)), eW2 = n2 ? (n2.circ ? [] : els(n2)) : null, eM = nM ? els(nM) : null, eU = nU ? els(nU) : null, eT = els(nT), Z0 = { a:[0, 0], Zin:[1e9, 0] };
  return fs.map((f, fi)=>{ const o = P ? P.R[fi] : null, use = (k, fn)=> o && o.b && P.k!==k ? o.b[k] : fn(), w = 2*Math.PI*f, bs = o ? o.bs : lsdStand.bs(s, f, 'w'), bsT = o ? o.bsT : lsdStand.bs(s, f, 't'), bsM = o ? o.bsM : nM ? lsdStand.bs(s, f, 'm') : bs, bsU = o ? o.bsU : nU ? lsdStand.bs(s, f, 'u') : bs, dl = [Math.cos(w*tau), -Math.sin(w*tau)], dly = (q)=>{ const e = tau ? (xoZk(s, q) - xoZ(s))/1000/343 : 0; return e ? cMul(dl, [Math.cos(w*e), -Math.sin(w*e)]) : dl; };
    if(xoSeries(s) && nW && nT && nW.parts.length===1 && nT.parts.length===1){ const pw = nW.parts[0], pt = nT.parts[0], lw = xoLossy(pw, s), lt = xoLossy(pt, s), zc = [lw.esr || 0, -1/(w*pw.v)], zl = [lt.dcr || 0, w*pt.v], par = (a, b)=> cDiv(cMul(a, b), cAdd(a, b)), zw = D.w.Z(f), zt = D.t.Z(f), z1 = par(zw, zc), z2 = par(zt, zl), zs = cAdd(z1, z2), iw = cDiv(cDiv(z1, zs), zw), it = cDiv(cDiv(z2, zs), zt);
      const A1 = (d, I, pol, delay, b)=>{ const a = cMul(cMul(cMul([I[0]*d.Re, I[1]*d.Re], d.G(f)), b), [Math.pow(10, (d.sens - ref)/20)*pol, 0]); return delay ? cMul(a, dl) : a; }, aW = A1(D.w, iw, 1, true, bs), aT = A1(D.t, it, s.invT ? -1 : 1, false, bsT);
      const g = Rg > 0 ? cDiv(zs, [zs[0] + Rg, zs[1]]) : [1, 0], Wg = cMul(aW, g), Tg = cMul(aT, g);
      return { f, b:{ w:{ a:aW, H:cMul(iw, zw) }, t:{ a:aT, H:cMul(it, zt) } }, g:{ w:g, t:g }, W:Wg, W2:Z0.a, M:Z0.a, U:Z0.a, T:Tg, S:cAdd(Wg, Tg), Z:cAbs(zs), bs, bsT, bsM:bs, bsU:bs }; }
    const band = (d, e, extra, pol, delay, trap, bsx, n)=>{ if(n && n.circ){ extra = null; trap = null; } const zd = d.Z(f); let y = cDiv([1, 0], zd); if(extra) y = cAdd(y, cDiv([1, 0], [extra.R, -1/(w*extra.C)])); if(trap) y = cAdd(y, cDiv([1, 0], [trap.R, w*trap.L - 1/(w*trap.C)])); const zl = cDiv([1, 0], y), r = n && n.circ ? xoCircSolve(n.circ, n.parts.map(p=> xoLossy(p, s)), zd, f) : xoLad(e, zl, f), I = cDiv(r.H, zd);
      let a = cMul(cMul(cMul([I[0]*d.Re, I[1]*d.Re], d.G(f)), bsx || bs), [Math.pow(10, (d.sens - ref)/20)*pol, 0]); if(delay) a = cMul(a, delay===true ? dl : dly(delay)); const N = n && n.n > 1 ? n.n : 1; return N===1 ? { a, Zin:r.Zin, H:r.H } : { a:[a[0]*N, a[1]*N], Zin:[r.Zin[0]/N, r.Zin[1]/N], H:r.H }; };   // v0.424 N copies of the branch: N times the sound, 1/N of the impedance
    const W = use('w', ()=> band(D.w, eW, zob, 1, true, nEl, bs, nW)), T = use('t', ()=> band(D.t, eT, null, s.invT ? -1 : 1, false, null, bsT, nT)), Mm = nM ? use('m', ()=> band(D.m, eM, null, s.invM ? -1 : 1, 'm', null, bsM, nM)) : Z0, U = nU ? use('u', ()=> band(D.u, eU, null, s.invU ? -1 : 1, 'u', null, bsU, nU)) : Z0, W2 = n2 ? use('w2', ()=> band(D.w, eW2, zob, 1, true, null, null, n2)) : Z0;
    const BZ = { w:W, t:T, m:Mm, u:U, w2:W2 }, Yin = [W, T, Mm, U, W2].filter(b=> !SEP.length || !SEP.some(k=> BZ[k]===b)).reduce((y, b)=> cAdd(y, cDiv([1, 0], b.Zin)), [0, 0]), Zt = cDiv([1, 0], Yin);
    const g = {}, A = {}; ['w','w2','m','u','t'].forEach(k=>{ const z = SEP.includes(k) ? BZ[k].Zin : Zt; g[k] = Rg > 0 ? cDiv(z, [z[0] + Rg, z[1]]) : [1, 0]; A[k] = Rg > 0 ? cMul(BZ[k].a, g[k]) : BZ[k].a; });
    return { f, b:BZ, g, W:A.w, W2:A.w2, M:A.m, U:A.u, T:A.t, S:cAdd(cAdd(cAdd(cAdd(A.w, A.w2), A.m), A.u), A.t), Z:cAbs(Zt), Zs:SEP.length ? SEP.map(k=> cAbs(BZ[k].Zin)) : null, bs, bsT, bsM, bsU }; }); }
/* v0.450 the crossover's one rule: a slope such as LR4 is what comes out of the driver, never what the filter does on its own.
   Every driver is its measured impedance and response when the design uses them, else the modelled ones, and the parts are fitted
   until driver and filter together follow the target. No part value reaches the screen, a list or a solver before that. */
const xoTy = s=> xoSeries(s) ? 'BW1' : s.type, XO_MZ = { w:['xoWz','xoWr'], m:['xoMz','xoMr'], u:['xoUz','xoUr'], t:['xoTz','xoTr'] };
const xoKeys = s=> ['w'].concat(s.ways >= 3 ? ['m'] : [], s.ways==4 ? ['u'] : [], ['t']);
function xoMf(s, k, i){ return s.meas ? measById(MEAS.assign[XO_MZ[k][i]]) : null; }
function xoMeasSig(s){ return s.meas ? 'm' + s.measT + xoKeys(s).map(k=> [0, 1].map(i=>{ const m = xoMf(s, k, i); return m ? m.id + ':' + m.pts.length : '-'; }).join()).join('|') : ''; }
// levels come from the files only when every driver has one; the timing only when they do and one microphone position is stated
const xoMeasAll = s=> !!s.meas && xoKeys(s).every(k=> !!xoMf(s, k, 1)), xoMeasTime = s=> xoMeasAll(s) && s.measT==='one' && xoKeys(s).every(k=> xoMf(s, k, 1).pts.some(p=> Math.abs(p[2]) > 0.5));   // v0.467 a file without phase has no timing in it
// what the curves are worked out from, in words
function xoSource(s){ const K = xoKeys(s), nm = { w:'woofer', m:s.ways==4 ? 'lower mid' : 'midrange', u:'upper mid', t:'tweeter' }, f = K.map(k=> [!!xoMf(s, k, 1), !!xoMf(s, k, 0)]);
  if(f.every(q=> q[0] && q[1])) return { k:'measured', l:'measured drivers' }; if(!f.some(q=> q[0] || q[1])) return { k:'modelled', l:'modelled drivers' };
  return { k:'mixed', l:K.map((k, i)=> nm[k] + (f[i][0] && f[i][1] ? ' measured' : f[i][0] ? ' response measured, impedance modelled' : f[i][1] ? ' impedance measured, response modelled' : ' modelled')).join(', ') }; }
// the phase that goes with a level curve when nothing is added to it (minimum phase): the Hilbert transform on a log scale, the level carried on at its end slopes
const XO_MP = new Map();
function xoMinPh(P){ const n = 260, a = Math.log(5), b = Math.log(80000), h = (b - a)/(n - 1), x = Array.from({ length:n }, (_, i)=> a + i*h), lg = P.map(p=> [Math.log(p[0]), p[1]*Math.LN10/20]), N = lg.length, L0 = lg[0][0], L1 = lg[N-1][0];
  const at = u=>{ let i = 1; while(i < N - 1 && lg[i][0] < u) i++; const p = lg[i-1], q = lg[i]; return p[1] + (q[1] - p[1])*(u - p[0])/((q[0] - p[0]) || 1); }, sl = (u0, u1)=>{ const s = (at(u1) - at(u0))/(u1 - u0); return Math.max(-4, Math.min(4, s)); };
  const w = Math.min(0.35, (L1 - L0)/4), s0 = Math.max(0, sl(L0, L0 + w)), s1 = Math.min(0, sl(L1 - w, L1)), v = x.map(u=> u < L0 ? at(L0) + s0*(u - L0) : u > L1 ? at(L1) + s1*(u - L1) : at(u));
  // phase(u0) = 1/pi * integral of dL/du * ln coth(|u - u0|/2) du, the weight integrated exactly over the bin it is sharp in
  const W = Array.from({ length:n }, (_, k)=>{ const m = 24; let s = 0; for(let i = 0; i < m; i++){ const d = Math.abs((k + (i + 0.5)/m - 0.5)*h) || 1e-9; s += Math.log(1/Math.tanh(d/2)); } return s/m; }), ph = x.map((_, j)=>{ let s = 0; for(let i = 0; i < n - 1; i++){ const d = v[i+1] - v[i], k = Math.abs(i + 0.5 - j); s += d*(W[Math.floor(k)] + W[Math.ceil(k)])/2; }
    return (s + s0*Math.PI*Math.PI/4*0)/Math.PI; });
  // what the two end slopes add from beyond the grid
  const tail = (d)=>{ let s = 0; for(let i = 0; i < 400; i++) s += Math.log(1/Math.tanh((d + (i + 0.5)*0.05)/2))*0.05; return s; };
  x.forEach((u, j)=>{ ph[j] += (s0*tail(u - a + 1e-6) + s1*tail(b - u + 1e-6))/Math.PI; });
  return f=>{ const t = (Math.log(f) - a)/h, i = Math.max(0, Math.min(n - 2, Math.floor(t))), q = Math.max(0, Math.min(1, t - i)); return ph[i]*(1 - q) + ph[i+1]*q; }; }
function xoMpOf(m){ let E = XO_MP.get(m.id); if(!E || E.p!==m.pts){ E = { p:m.pts, ph:xoMinPh(m.pts) }; XO_MP.set(m.id, E); } return E; }
// v0.467 when the sound arrives (s): the travel time that best explains the file's phase beyond the phase its level carries. It works on wrapped phase, however few points a turn has
function xoArrive(m){ const E = xoMpOf(m); if(E.t!==undefined) return E.t; const P = m.pts.filter(p=> p[0] >= 15 && p[0] <= 20000 && isFinite(p[1])), top = P.map(p=> p[1]).sort((a, b)=> a - b)[Math.floor(0.95*(P.length - 1))], L = P.filter(p=> p[1] > top - 20); E.t = 0; if(L.length < 6) return 0;
  const n = Math.min(300, L.length), l0 = Math.log(L[0][0]), l1 = Math.log(L[L.length-1][0]), A = []; let j = 0; for(let i = 0; i < n; i++){ const f = Math.exp(l0 + (l1 - l0)*i/(n - 1)); while(j < L.length - 1 && L[j][0] < f) j++; if(A[A.length-1]!==L[j]) A.push(L[j]); }
  const fs = A.map(p=> 2*Math.PI*p[0]), ph = A.map(p=> p[2]*Math.PI/180 - E.ph(p[0])), at = t=>{ let a = 0, b = 0; for(let i = 0; i < fs.length; i++){ const q = ph[i] + fs[i]*t; a += Math.cos(q); b += Math.sin(q); } return Math.hypot(a, b)/fs.length; };
  let h = 1/(6*A[A.length-1][0]), b = [0, 0]; for(let t = -0.005; t < 0.08; t += h){ const v = at(t)*(1 - Math.abs(t)); if(v > b[1]) b = [t, v]; } if(b[1] < 0.35) return 0; let v = at(b[0]), t = b[0]; for(let i = 0; i < 24; i++){ const u = at(t + h), w = at(t - h); if(u > v && u >= w){ t += h; v = u; } else if(w > v){ t -= h; v = w; } else h /= 2; } return E.t = t; }
const xoArrive0 = s=> Math.min(...xoKeys(s).map(k=> xoArrive(xoMf(s, k, 1))));   // the first arrival: common to all drivers, so it is taken out
function xoMeasH(s, m){ if(xoMeasTime(s)){ const t = xoArrive(m), t0 = xoArrive0(s), q = { kind:'frd', pts:m.pts.map(p=>{ const a = p[2] + 360*p[0]*t; return [p[0], p[1], a - 360*Math.round(a/360)]; }) }; return f=>{ const c = measCx(q, f), w = -2*Math.PI*f*(t - t0); return c ? cMul(c, [Math.cos(w), Math.sin(w)]) : [1e-4, 0]; }; } const E = xoMpOf(m); return f=>{ const c = measCx(m, f); if(!c) return [1e-4, 0]; const a = cAbs(c), p = E.ph(f); return [a*Math.cos(p), a*Math.sin(p)]; }; }
// a driver with its measured files put in: the impedance as the load; the response, taken at a fixed drive voltage, as the output
function xoMeasDrv(d, p, s){ const z = xoMf(s, p, 0), r = xoMf(s, p, 1); if(!z && !r) return d; const o = Object.assign({}, d), Zm = d.Z; if(z){ const g = z.pts, a = g[0][0], b = g[g.length-1][0]; o.Z = f=> measCx(z, Math.max(a, Math.min(b, f))) || Zm(f); }
  if(r){ const H = xoMeasH(s, r), lo = p==='t' ? s.f1*1.2 : p==='w' ? Math.max(120, xoFw(s)/4) : p==='m' ? xoFw(s) : s.f2, hi = p==='t' ? 10000 : p==='w' ? xoFw(s)*0.8 : p==='m' ? xoFmHi(s) : s.f1, k = measMean(r, Math.min(lo, hi*0.7), hi), bs0 = gLog(Math.min(lo, hi*0.7), hi, 12).reduce((a, f)=> a + gDb(cAbs(xoBS(s, f, p))), 0)/12, lev = (isFinite(k) ? k : r.pts.reduce((a, q)=> a + q[1] - gDb(cAbs(d.G(q[0])) + 1e-6), 0)/r.pts.length) - bs0, g = Math.pow(10, -lev/20), a0 = r.pts[0][0], b0 = r.pts[r.pts.length-1][0], tm = xoMeasTime(s) ? xoArrive(r) - xoArrive0(s) : 0;
    const own = f=>{ const a = cMul(H(f), o.Z(f)), b = xoBS(s, f, p); return cDiv([a[0]*g/d.Re, a[1]*g/d.Re], b); }, join = e=>{ const q = cDiv(own(e), d.G(e)), F = [0, 0.1, 0.2, 0.3].map(x=> e===a0 ? Math.min(b0, e*2**x) : Math.max(a0, e/2**x)), c = F.reduce((x, f)=> x + gDb(cAbs(own(f)) + 1e-9) - gDb(cAbs(d.G(f)) + 1e-9), 0)/F.length, m = Math.pow(10, c/20)/(cAbs(q) || 1); return [q[0]*m, q[1]*m]; }, JN = {};
    o.G = f=>{ if(f >= a0 && f <= b0) return own(f); const e = f < a0 ? a0 : b0, c = JN[e] || (JN[e] = join(e)), w = -2*Math.PI*(f - e)*tm; return cMul(cMul(d.G(f), c), [Math.cos(w), Math.sin(w)]); }; o.G0 = o.G; o.mr = true; if(xoMeasAll(s)) o.sens = lev; }
  o.meas = [z && z.name, r && r.name].filter(Boolean); return o; }
// how far the woofer (and mid) plays behind the tweeter, mm: typed, or from the shapes: a cone's centre sits about 0.17 of its diameter back, and a horn puts its driver a horn's length back
// v0.535 the same for one driver: on a stepped front the midrange can stand on the upper front, beside the tweeter
function xoZk(s, k){ return xoZ(s) + (s.zAuto ? k==='m' ? +s.bafZm || 0 : k==='u' ? +s.bafZu || 0 : 0 : 0); }
function xoZ(s){ if(s.zAuto===1) s.zAuto = s.zOff===20; if(!s.zAuto) return +s.zOff || 0; let D = 0.13; try{ D = 2*xoEdgeA(s, 'w'); }catch(e){} return Math.round(170*D - (+s.bafZ || 0) - (s.tHorn && !s.tFr ? +s.hnL || 0 : 0) + lsdMouth.proud(s, 't') - lsdMouth.proud(s, 'w')); }   // v0.516 a horn worked out by the app carries its own delay
