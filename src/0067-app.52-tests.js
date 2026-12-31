// ---- v3.47 maths and guide: the crossover as part of the speaker design, 2.5-way, the speaker in the room ----
docWrap('xo', (d, s)=>{ const h = xoHalf(s) && d.net ? d.net.find(n=> n.half) : null, o1 = xoHOrd(s)===1; return h && h.parts.length ? `<div class="mth"><h4>2.5-way bass woofer (v0.426)</h4><div class="formula">${o1 ? 'L5 = R / (2π·f5)' : 'L5 = 2·R / (2π·f5),  C5 = 1 / (2·R·2π·f5)'}   (R = ${d.model ? '1.25 × Re' : 'the woofer impedance'}, f5 = ${s.f5} Hz)
now: L5 = ${fmtL(h.parts[0].v)}${h.parts[1] ? ', C5 = ' + fmtC(h.parts[1].v) : ''} after the fit and rounding to parts you can buy
f5 = where |B(f)·(1 + LP(f))| is flattest from 50 Hz to 1 kHz, B = the woofer's baffle response
     (the rule of thumb 115 ÷ width gives ${s.Wb > 0 ? Math.round(115000/s.Wb) : '-'} Hz; it leaves out the lift just above the step)
low-pass: ${o1 ? '1 / (1 + j·f/f5), 6 dB / octave' : '1 / (1 + j·f/f5)², 12 dB / octave'}
amplifier load: the two woofer branches and the tweeter branch in parallel, except a band on its own amp</div><p>The .5 driver has this low-pass and nothing else: no level offset and no copy of the woofer's crossover. It makes up the up-to-6 dB the baffle loses in the bass, so no baffle-step coil is needed and no power is thrown away in a resistor. The baffle response is the diffraction model of the front, or the 3D solve when there is one, so f5 moves with the box width.</p></div>` : ''; },
  `<h4>Part of the speaker design</h4><ul><li>The <b>woofer</b> is the speaker design's driver: its Fs, Q, Re and sensitivity, the sealed box it sits in and the baffle width come across by themselves. Only its Le and the acoustic offset are set under Crossover. <b>Tweeter</b> and <b>Midrange</b> (and, in a 4-way, <b>Upper midrange</b>) have their own sections.</li><li><b>4-way</b> adds an upper midrange between the midrange and the tweeter, with a third crossover (woofer to midrange, f3). <b>3.5-way</b> is a 3-way with a second woofer that only fills in the bass below the baffle step.</li>
  <li><b>Keep the parts fitted to the drivers</b> fits the parts and the level cuts again after every change, so the level-cut sliders are hidden while it is on. Switch it off to set the level cuts yourself; the Fit button then runs when you press it.</li>
  <li><b>2.5-way</b> (under Speaker type): a second, identical woofer with its own low-pass at the baffle step, 1st or 2nd order. Both play the bass; the bass woofer fades out above the baffle step, which is worked out from the front. Two woofers in parallel are a 4 Ω load at best.</li></ul>`);
docWrap('xo', (d, s)=> `<div class="mth"><h4>Crossover as built (v0.427)</h4><div class="formula">each band: a circuit of the typed parts, solved node by node at every frequency (Y·v = i)
coil = DCR + jωL,  capacitor = ESR + 1/(jωC),  resistor = R
level compare: 1/3 octave means, 200 Hz to 10 kHz, mean difference removed, then rms
impedance compare: (model ÷ sweep − 1) × 100 %, then rms</div></div>`,
  `<h4>Crossover as built (v0.427)</h4><p>Press <b>Enter a crossover as built</b> in the Crossover section. For each band, list the parts in order from the amplifier to the driver: <b>In series</b> parts sit in the + wire (a second part on the same line sits side by side with the first), <b>Across driver</b> parts go from + to − (more parts on the same line follow one another, as in a Zobel). Coils take their measured resistance; leave it empty for an estimate. The values are used exactly as typed and Solve leaves them alone. <b>Wired + to −</b> flips a driver. <b>Compare with a sweep</b> takes a REW response or a DATS impedance of the finished speaker. <b>Back to the fitted crossover</b> drops the typed parts.</p>`);
docWrap('xo', (d, s)=> `<div class="mth"><h4>Wiring of several drivers (v0.426)</h4><div class="formula">n drivers, one filter        impedance   level at the same voltage
parallel                     Z / n       + 20·log n
series                       n · Z       + 0 dB
series-parallel (n = 4)      Z           + 6 dB
own filters                  Z / n at the amp, each filter made for one Z</div><p>A band on its own amp channel is left out of the main load: 1 / Z<sub>main</sub> = Σ 1 / Z<sub>branch</sub> over the bands still on the main amp. Its level is worked out as if both channels had the same gain.</p></div>`,
  `<h4>Links and separate amps (v0.426)</h4><ul><li>Drivers are linked in the <b>Type</b> step, with the link button on their row. The drawing says how a shared filter is wired and marks the .5 driver.</li><li>A band on its <b>own amp</b> has its own AMP symbol, below the bands on the main amp. <b>Main amp lowest</b> is the load of the main channel only; the checks say what each other channel sees.</li><li>The <b>.5 low-pass</b> frequency is set by the front and can not be typed; its slope can be 1st or 2nd order.</li></ul>`);
docWrap('xo', (d, s)=> d.brkSup!=null ? `<div class="mth"><h4>Cone breakup (v3.52)</h4><div class="formula">breakup f ≈ k / D,  D = 2·√(Sd/π) = ${gFix(2*Math.sqrt(118/Math.PI)*10, 0)} mm for Sd 118 cm²;  k ≈ 680 000 (metal), 520 000 (paper), 470 000 (PP) Hz·mm
woofer(f) = piston(f) × peak(f),  peak = (1 − x² + j·x·A/q) / (1 − x² + j·x/(A·q)),  x = f / ${s.wBrk} Hz,  A = 10^(${s.wBrkDb}/20),  q = ${(XO_CONES[s.wCone] || {}).q || '-'}
breakup down = median woofer level (${Math.max(150, Math.round((s.ways==3 ? s.f2 : s.f1)/6))} Hz … ½ crossover) − peak woofer level (0.85 … 1.2 × breakup) = ${gFix(d.brkSup, 1)} dB${d.notch ? `
trap: Ln + Cn + Rn in series across the woofer,  f = 1 / (2π·√(Ln·Cn)) = ${gFix(d.notch.f, 0)} Hz,  depth set by Rn = ${fmtR(d.notch.R)}` : ''}</div><p>A metal cone is stiff, so it stays a piston higher up, but when it does break up it rings with a tall, narrow peak (+10 to +15 dB). Zaph Audio's rule: keep that peak 20 dB or more below the passband. An LR4 low-pass takes about 24 dB per octave, so the crossover wants to sit about 1.3 octaves below the breakup: for the SB17NBAC (about 5.5 kHz) that is near 2.1 kHz, where Troels Gravesen and the SB Bromo design cross.</p></div>` : '',
  `<h4>Cone breakup</h4><ul><li>The cone and its breakup belong to the driver. Press <b>Edit in the Library</b> under <b>Woofer position</b>, then set <b>Cone</b>, <b>Breakup at</b> and <b>Breakup peak</b>. Left empty, they are estimated from the driver's notes and size. The first big peak on the maker's on-axis graph is better: type it in.</li><li><b>Save</b> puts the values you changed into the design that uses the driver. Nothing else in the design is touched, and Undo brings the old values back.</li><li><b>Notch the breakup</b> is a filter, so it is under <b>Crossover</b>.</li><li><b>Breakup down</b> should be 20 dB or more for metal and ceramic cones, 10 dB for paper and polypropylene.</li><li>To get there: 4th-order slopes first, then a lower crossover (down to about breakup ÷ 3.2), then the <b>breakup trap</b>. Each trap part sits across the woofer, so it costs nothing in the passband but adds three parts.</li><li>Keep the tweeter crossover at least 2 × its Fs with LR4 (2.5 × with 2nd-order slopes).</li></ul>`);
['sealed', 'ported', 'ob'].forEach(id=> docWrap(id, ()=> '', `<h4>Cut-outs (CNC)</h4><p>The cut-out settings are at the end of the ${id==='ob' ? 'Baffle' : 'Enclosure'} section, under <b>Cut-outs</b>.</p><ul><li>Each driver hole has three parts: the <b>through hole</b> (the datasheet's cut-out), a <b>pocket</b> as wide as the flange plus the allowance and as deep as the flange is thick, so the driver sits flush, and the <b>screw holes</b> on their circle (the first at 45°).</li><li>The cut list gives every centre, measured on the outside face from the panel's left and bottom edges. The DXF puts through-cuts on HOLES, pockets on POCKET-&lt;depth&gt;MM and screw holes on DRILL-&lt;size&gt;MM: give each layer its own depth in your CAM program.</li><li>Values the app had to guess (no datasheet figure) are marked ESTIMATED: measure the driver before you cut.</li><li>Ports: the hole is the tube's outside (inside Ø + 2 × wall); a flared port's flange gets a pocket like a driver. The slot port's mouth is a rectangle at the bottom of the baffle. Terminals go on the back panel.</li></ul>`));
docWrap('sealed', (d, s)=> boxMathsV356(d, s, 'sealed'), `<h4>Accuracy (v3.56)</h4><ul><li><b>Stuffing</b> now comes from physics: Some (half the box at 8 g/L) acts about ×1.17 bigger, Full about ×1.35, and the fill's damping (Qa) lowers the Qtc a little. Finer fibres (glass, polyester) keep working higher up than wool.</li><li><b>Front edge roundover</b> (Box shape) softens the ripple the edges add; the woofer's real place on the front is used.</li><li>The <b>shaded band</b> is where real samples of the driver land (±10 % Fs and Qts, ±15 % Vas).</li><li><b>Max SPL</b> also shows the level at the drive power once the coil has heated and Bl has fallen with excursion.</li></ul>`);
docWrap('ported', (d, s)=> boxMathsV356(d, s, 'ported') + (d.comp ? `<div class="mth"><h4>Port compression (v3.56)</h4><div class="formula">loss at the ends: Δp = ½·ρ·K·v·|v|,  K = ${gFix(d.comp.K, 2)} (${({ free:'two free ends', one:'one flanged end', both:'two flanged ends' })[s.ends]}${s.pFlare ? ', flared' : ''})
as a resistance in series with the port: R = (4/3π)·ρ·K·v_peak / Ap = ${gFix(d.comp.R, 0)} Pa·s/m³
at Fb and ${gFix(d.L.P, 0)} W: v = ${gFix(d.comp.v0, 1)} → ${gFix(d.comp.v, 1)} m/s,  level −${gFix(d.comp.db, 2)} dB</div><p>After Salvatti, Devantier and Button, "Maximizing Performance from Loudspeaker Ports". Flared ends lose about a third as much.</p></div>
    <div class="mth"><h4>Box losses (v3.56)</h4><div class="formula">1/Q<sub>B</sub> = 1/Q<sub>L</sub> + 1/Q<sub>A</sub> = 1/${s.Ql} + 1/${isFinite(d.Qa) ? d.Qa : '∞'}  →  Q<sub>B</sub> = ${gFix(d.QB, 1)}</div><p>Leakage (QL, from how well the box is sealed) and absorption (QA, from lining) are both losses of the box; lining gives about QA 30.</p></div>` : ''),
  `<h4>Accuracy (v3.56)</h4><ul><li><b>Port compression</b>: at high power the port loses level at Fb. The check says how much; <b>Flared port ends</b> cut it to about a third.</li><li><b>Lining</b> adds absorption to the box losses.</li><li>The <b>pipe</b> mark on the graph is the port's own resonance (c ÷ 2L): keep it above the crossover or line the box near the port.</li><li>The <b>shaded band</b> is where real samples of the driver land.</li></ul>`);
docWrap('xo', (d, s)=> d.model ? `<div class="mth"><h4>Real parts (v3.56)</h4><div class="formula">coil: Z = DCR + jωL,  DCR ≈ c·√L(mH) + 0.005 Ω,  c = ${(XO_COILS[s.coil] || XO_COILS.ideal).c} (${(XO_COILS[s.coil] || XO_COILS.ideal).l})
capacitor: Z = ESR − j/(ωC),  ESR = ${(XO_CAPS[s.caps] || XO_CAPS.ideal).r} Ω (${(XO_CAPS[s.caps] || XO_CAPS.ideal).l})</div><p>The DCR fit follows typical air-core catalogue coils (Jantzen / ERSE): thicker wire or an iron core has less. Type your real coil's DCR from its label when you buy it.</p></div>
    <div class="mth"><h4>Each driver's diffraction (v3.56)</h4><div class="formula">${s.bafH > 0 ? `front ${s.bafW} × ${s.bafH} mm, woofer at (${s.wX}, ${s.wY}) mm, tweeter at (${s.tX}, ${s.tY}) mm from its middle${s.edgeR > 0 ? ', edges rounded ' + s.edgeR + ' mm' : ''}
S = Σ wᵢ·e^(−jk·dᵢ)·sinc(k·spreadᵢ/2) · 2J₁(ka)/ka,   wᵢ = the share of the view that piece of edge fills
H(f) = 1 − ½·S − (0.081 − 0.047j)·S·(1 − S)   (low f → 0.5, high f → 1; v0.442)` : 'no speaker front linked: one baffle-step shelf for all drivers, from the baffle width'}</div><p>A tweeter near an edge gets more ripple than a woofer in the middle, and it falls right in the crossover region, so each driver uses its own edges (Vanderkooy; Holland).</p></div>
    <div class="mth"><h4>Tolerance band</h4><div class="formula">20 runs, every part × (1 + N(0, 2.5 %)), clipped at ±6 %</div></div>` : '',
  `<h4>Accuracy (v3.56)</h4><ul><li>Pick the <b>Coils</b> and <b>Capacitors</b> you will buy: coil resistance lowers the woofer and raises the impedance; the fit allows for it. The Parts list shows each part's loss.</li><li>When the crossover is linked to a box, open baffle or line, each driver's <b>diffraction</b> comes from where it sits on that front.</li><li>The <b>shaded band</b> shows the spread with ±5 % parts.</li></ul>`);
docWrap('room', (d, s)=> `<div class="mth"><h4>Air (v3.56)</h4><div class="formula">c = 343·√(T/293.15 K) = ${gFix(GC, 1)} m/s,  ρ = 1.204·(P/101 325 Pa)·(293.15 K/T) = ${gFix(RHO, 3)} kg/m³
P = 101 325·(1 − 2.256·10⁻⁵·h)^5.256 Pa  at ${s.alt || 0} m</div><p>Every design uses these: port and line lengths, horn and room modes, radiation and efficiency.</p></div>`, `<h4>Air</h4><ul><li>Set the <b>air temperature</b> and <b>altitude</b> where the speakers will play. Warm air tunes ports and lines higher; altitude makes the air lighter.</li></ul>`);
docWrap('room', (d, s)=> d.withSpk ? `<div class="mth"><h4>Your speaker in the room</h4><div class="formula">green curve(f) = room response at the seat(f) + speaker(f) − speaker level around 150–400 Hz</div><p>The room model on its own assumes a source that is flat to 15 Hz. The green curve adds the bass roll-off of your ${escH(d.spkName)}${isFinite(d.spkF6) ? `, 6 dB down at about ${d.spkF6.toFixed(0)} Hz` : ''}. It is left out when subwoofers make the bass.</p></div>` : '',
  `<h4>Your speaker in the room</h4><ul><li>The <b>green curve</b> on the bass graph is the room's response with your speaker's own bass roll-off added. Change the box and it follows.</li><li><b>Optimise</b> in this view runs the bass scan (moving the speakers and the seat) and applies the room fixes the checks offer.</li></ul>`);
docWrap('print', (d, s)=> d.ok && d.G && d.G.naut && d.G.tight ? `<div class="mth"><h4>Tight Nautilus shell (v3.58)</h4><div class="formula">path: r(θ) = A·e^(−bθ),  tube outer radius ρ_o(θ) = k·r(θ) − gap/2,  k = tanh(πb) / √(1 + b²)
⇒ r(θ) − r(θ + 2π) = √(1 + b²)·(ρ_o(θ) + ρ_o(θ + 2π) + gap): neighbouring turns are exactly the gap apart, measured across the tube
the tube is a cone along the line: ρ(x) = ρ₀ + (ρ₁ − ρ₀)·x/L, ρ₀ = ${Math.round(d.G.rho(0))} mm, ρ₁ = ${Math.round(d.G.rho(s.Lline))} mm
q = (ρ₁ + wall + gap/2) / (ρ₀ + wall + gap/2) = ${gFix(d.G.nautP.q, 3)}
L = (ρ₀ + wall + gap/2)·(1 − q)·(1 + b²) / (b·tanh πb) = ${s.Lline} mm  ⇒  b = ${gFix(d.G.nautP.b, 4)},  k = ${gFix(d.G.nautP.k, 3)}
turns = ln(1/q) / (2πb) = ${gFix(d.G.turns, 2)}${d.G.shF ? `
sized by the shell (v3.59): outer Ø = A·(1 + k)·(1 + e^(−πb)) − gap = ${s.shD} mm,  hole Ø = A·q·(1 − k)·(1 + e^(πb)) + gap = ${s.shH} mm
A from the outer Ø, q = 1 − L·b / (A·√(1 + b²)) from the length; b is searched until the hole matches (the hole shrinks as b grows)
⇒ tube Ø${Math.round(2*d.G.shF.r0)} mm at the driver → Ø${Math.round(2*d.G.shF.r1)} mm at the tip` : ''}${d.G.fil ? `
fillet: in the plane across the line, a circle of radius f = ${gFix(d.G.fil, 1)} mm touches both turns (centre R₁ + f and R₂ + f from theirs, D apart); the web fills the valley under it on both faces` : ''}</div><p>Because the tube is a fixed fraction of the spiral's radius, every part of the shell is the same shape scaled down, the way a real shell grows, and each turn rests on the one inside it. The line's length and taper are unchanged, so the acoustics are the same as before; only the coil is tighter. A line shorter than the minimum for its taper cannot close up this way: the check gives the length it needs.</p></div>` : d.ok && d.G && d.G.naut ? `<div class="mth"><h4>Nautilus shell (Coil)</h4><div class="formula">path: r(θ) = A·e^(−bθ),  θ = 0 … 2π × ${s.turns} turns
tube: ρ(x) = ρ₀ + (ρ₁ − ρ₀)·x / L,  ρ₀ = ${Math.round(d.G.rho(0))} mm, ρ₁ = ${Math.round(d.G.rho(s.Lline))} mm  (√ of the tip area ratio ${s.nTip})
line tuning (the Hz box beside Line length): f = c / (4·(L_line + 0.6·a_tip)); a typed f sets L by L ← L + c/4·(1/f − 1/f_now), repeated on the real model
b = ln(ρ₀/ρ₁) / (2π·turns),  A = L·b / (√(1 + b²)·(1 − e^(−2πb·turns)))  so the path is L = ${s.Lline} mm long
turns nest when r(θ) − r(θ + 2π) ≥ ρ(θ) + ρ(θ + 2π) + 2·wall + gap</div><p>The tube radius falls in step with the spiral's radius, so every part of the shell is the same shape scaled down: that is what makes it look like a shell, and it keeps each turn tucked inside the one before.${d.G.port ? ` The port (Ø${s.eD} mm, ${s.eL} mm straight${s.eExit==='ahead' ? '' : ' after a 90° bend'}) is part of the line in the Webster model: its area and length add to the line's, and its end radiates.` : ''}</p></div>` : '',
  `<h4>Nautilus shell</h4><ul><li><b>Coil: Nautilus shell</b> curls the tapered line like a shell, after the B&W Nautilus: <b>Tip area</b> sets how small it gets, <b>Curl</b> whether it curls down beneath the driver or up above it.</li><li><b>Line length</b> has a Hz box beside it: that is the line's quarter-wave tuning. Type a Hz and the length is solved for it (the line in the wall works the same way).</li><li><b>Size by: Shell</b> (tight shells) sets the whole shell's <b>outer Ø</b> and <b>centre hole Ø</b>; the tube's start and tip and the turns are worked out for your line length. If the hole cannot be reached, the check gives the range and offers the nearest.</li><li><b>Shell fit: Tight</b> (the default) winds it so every turn rests on the one inside it, only the <b>Gap</b> apart, and works out the turns itself; a smaller tip gives more turns. <b>Set turns</b> lets you choose the turns (they only have to clear each other).</li><li><b>Fillet between turns</b> fills the sharp V where turns meet with a rounded web on both faces. Split parts keep their web; in the STEP file it is a second body to Combine.</li><li><b>End of line</b>: Closed is an absorber (fill it heavily), Open a transmission line, Port narrows the end into a port of its own diameter and length that leaves out of the side of the shell or straight on.</li><li>If the turns do not fit inside each other the check says how many do and offers that.</li></ul>`);
docWrap('print', (d, s)=> d.ok ? `<div class="mth"><h4>Drive power and high-pass</h4><div class="formula">e = √(P·Re),  P = ${prtP(s)} W ${s.Pin > 0 ? '(Drive power)' : '(the driver\'s rated power, Drive power at 0)'}
port speed v = √2·|U_port|·HP(f) / A_port,  HP = 2nd-order Butterworth at ${s.hpf > 0 ? s.hpf + ' Hz' : 'off'}
${d.A && d.A.vMax > 0 ? `here ${gFix(d.A.vMax, 1)} m/s at ${gFix(d.A.fV, 0)} Hz` : 'no port on this shape: the drive power sets the level and the cone travel only'}</div><p>The same drive and filter as the Sealed and Ported tabs, so a printed port is judged the same way as a wooden one.</p></div>` : '',
  `<h4>This tab</h4><ul><li>Free shape is the <b>Build from</b> (Material) choice at the top of the Type step: Sealed, Ported and TL set the print (closed, with a port, or a line in the wall / the spiral).</li><li><b>Drive power</b> and <b>High-pass</b> work as on the box tabs and set the port speed check.</li><li>The Checks find the nearest size that prints as a closed solid, nudge the clearance, choose a bigger bed or split the parts.</li></ul>`);
// ---- v3.68 Maths and Guide: side and back panels on every box shape, resize handles on shaped boxes, the open baffle mounted from behind, the crossover's off-axis drivers
const DOC_FACE368 = (d, s)=> `<div class="mth"><h4>Side and back panels on a shaped box (v3.68)</h4><div class="formula">a panel's usable area: its inside face, between the top and bottom panels (splayed and rounded boxes: the flat part of each wall)
sloped box: each side is its end panel, the side profile (front, top, sloped back, bottom); the back is the sloped panel
a hole fits when its circle (Ø with the flange) plus 3 mm stays inside that area
Auto puts a side or back driver in the middle of its panel at the driver's height</div><p>Across on a panel is measured as you look at it from outside. The cut list gives each centre from the panel's left and bottom edges as it is cut (along the slope on the sloped back), and the DXF draws it there.</p></div>
<div class="mth"><h4>Resizing a shaped box with the handles (v3.68)</h4><div class="formula">start: w, h, d = outside − 2t;   then up to 8 times:  build the box from Vb = w·h·d·a, rH = h/w, rD = d/w
w ← w · W_wanted / W_built,   h ← h · H_wanted / H_built,   d ← d · D_wanted / D_built   (until within 0.1 %)</div><p>A shaped box's outside size is not simply the inside plus two panels (mitres, the slope, round corners), so the app searches for the net volume and proportions that build the size you pulled to. The driver's minimum width and depth still hold.</p></div>`;
docWrap('sealed', DOC_FACE368, `<h4>Panels and handles (v3.68)</h4><ul><li><b>Which panel</b> works on every box shape: a side or back driver on a sloped, splayed or rounded box is cut in that panel, and the Checks say if it does not fit.</li><li><b>Resize handles</b> work on shaped boxes too; the box keeps its shape and the volume follows the size.</li></ul>`);
docWrap('ported', DOC_FACE368, `<h4>Panels and handles (v3.68)</h4><ul><li><b>Which panel</b> works on every box shape, for the drivers and the passive radiators; a side or back one on a sloped, splayed or rounded box is cut in that panel, and the Checks say if it does not fit.</li><li><b>Resize handles</b> work on shaped boxes too; the port is re-tuned for the new volume.</li></ul>`);
docWrap('ob', (d, s)=> `<div class="mth"><h4>Drivers mounted from behind (v3.68)</h4><div class="formula">open baffle (dipole): front and back waves are equal and opposite, so a woofer or midrange mounted from behind gives  p_front → −p_front  (H × −1)
tweeter (sealed back) mounted from behind: heard from behind, 2·J₁(ka)/ka · 1/(1 + jf/f_bs),  f_bs = 115 / W
pocket from behind: cut in the back face, depth = flange thickness</div><p>${(()=>{ try{ const L = mntObLayout(s, d), r = L.front.filter(o=> o.rear); return r.length ? 'Now mounted from behind: ' + r.map(o=> o.who.toLowerCase()).join(', ') + '.' : 'All the drivers are mounted from the front.'; }catch(e){ return ''; } })()} The Crossover tab uses the flipped or off-axis response, so its fit and sum include it.</p></div>
<div class="mth"><h4>Resize handles (v3.68)</h4><div class="formula">width W = 2·|x|,  height H = y (top handle) or H₀ − y (bottom handle, the baffle stays on the floor),  both in 5 mm steps
wing depth = (distance back) / cos(wing angle) / (taper at half height)</div><p>The handles sit on the baffle as it leans, so a pull follows the leaning panel. If the drivers need more height than you pull to, the baffle is made taller to take them (the Checks say by how much).</p></div>`,
  `<h4>Mounting and handles (v3.68)</h4><ul><li><b>Mounted from</b> (Cut-outs, under Driver positions): Front or Behind for each driver. A woofer or midrange mounted from behind plays inverted (swap its wires to put it back in phase); a tweeter mounted from behind faces away. The pocket for its flange goes in the back face.</li><li><b>Resize handles</b> (Edit on the 3D view): the side handles set the width, the top and bottom ones the height, and the handle on each wing's back edge its depth.</li></ul>`);
docWrap('xo', (d, s)=> `<div class="mth"><h4>Drivers off the front panel (v3.68)</h4><div class="formula">on a side (any box, the TL):  H × 2·J₁(ka)/ka,  ka = 2πf·a/c,  a = cone or dome radius
on the back:  H × 2·J₁(ka)/ka × 1/(1 + jf/f_bs),  f_bs = 115 / (front width in m)
open baffle, woofer or midrange mounted from behind:  H × (−1)</div><p>Which panel (Sealed, Ported, TL) and Mounted from (Open Baffle) set this per driver; the fit and the sum use it.</p></div>`);
var TL_GUIDE = `<ul><li><b>2, 3 and 4-way</b> (v3.83): the drivers sit on the front in the order set by the six-dot handles under <b>Type & Elements</b>, above and below the woofer; the woofer moves up or down just enough to make room (v3.87), and a note says if the front is too short for them all. A midrange needs its own sealed box behind it (a pod or a divided-off top section), not the line.</li><li><b>Driver data</b>: enter Vas, Qes and Re (or Use a Library driver). Since v3.56 the line is solved from them, so the response shows the real peaks and dips of this line.</li><li><b>Tune</b> the line to the driver's Fs or a little below: the line is a quarter wavelength long at the tuning frequency, so a 32 Hz line is about 2.6 m of folded path. The <b>Line length</b> box beside the tuning shows that length; type a length and the tuning is set to build it.</li>
<li><b>Start area</b> about 1.0–1.6 × the cone area, tapering to roughly 0.3–0.7 × at the mouth: the taper smooths the line's own resonances (the air-volume colour shows whether the start area suits the driver).</li>
<li><b>Drivers</b> with Qts about 0.3–0.5 and a low Fs suit lines; high-Qts drivers give a boomy peak at the tuning.</li>
<li><b>Stuffing</b>: light fibre in the first third of the line damps the 3rd and 5th harmonics and slows the sound, so the line is built shorter for the same tuning. Add it a little at a time and listen or measure. <b>Fill at the mouth end</b> lets the fill fall off along the line: 30–60 % (heavier at the driver, lighter toward the mouth) is the usual way to tame the upper modes while keeping the bass.</li><li><b>Driver checks</b>: the Checks flag driver data that does not add up (a Vas in the wrong units, Qts above Qes) and a driver whose Qts is too low or too high for a line, with its EBP and the box types it suits; <b>See which box suits it</b> compares them for this driver.</li>
<li><b>Driver position</b>: a driver set part-way along the line (about a third) cancels the line's 3rd harmonic; the Driver height setting moves it along the first lane.</li>
<li><b>Mouth</b>: a full-width slot keeps the line's area; a smaller MLTL mouth adds mass loading for deeper bass from a shorter line, with some ripple.</li>
<li><b>Lean back</b> tilts the front, back and dividers together: the line keeps its length and tuning, and the holes stay round on the leaning panels.</li>
<li>Check the design in <b>Hornresp</b> (button below) for a full simulation, then measure what you build.</li></ul>
<h4>Checks on this tab</h4><ul><li>The <b>Checks</b> section (last in the pane) tests the tuning against the driver's Fs, the driver's Qts, lanes stretched to fit the driver, a width held at the driver's size, the stuffing and, for a Library driver with Xmax, the air speed at the mouth. Each comes with a fix and <b>Undo</b>.</li>
<li>Locking a third dimension offers to swap it for one of the two already locked.</li>
<li><b>Resize handles</b> (Edit on the 3D view): pull a face, edge or corner. Each pull locks that dimension at the new size (W, D or H) and the line solves the rest; height moves in whole folds. Only two can be locked, so a third pull unlocks the oldest.</li>
<li><b>Which panel</b> (Cut-outs, under Driver positions): a driver can go on a side, and the tweeter and midranges on the back. A woofer on a side fires into the first lane, so that lane has to be deeper than the woofer's hole; the Checks offer to narrow the line until it is (a narrow, deep line), or to put the woofer back on the front. A side or back driver is heard off axis; the Crossover tab includes it. Side mounting suits an upright line: on a leaning one the Checks offer to stand it up.</li></ul>`;
OVL.gguide = { title:()=> window.appTab==='tl' ? 'Transmission Line guide' : (GT[window.appTab] ? GT[window.appTab].title+' guide' : 'Guide'), live:false, render(body){ if(window.appTab==='tl'){ body.innerHTML = `<div class="guide">${TL_GUIDE}</div><p>Drivers: click the driver\'s name on the <b>Driver</b> heading (or <b>Library</b> under the app name), pick one and press <b>Use</b>.</p><div class="guide">${DOC_COMMON}</div><p class="ls-src">Method: quarter-wave transmission line after Bailey (1965) and King. Figures are models for comparing ideas; measure what you build.</p>`; return; } const t = GT[window.appTab]; body.innerHTML = t ? `<div class="guide">${t.guide}</div>${t.useDriver ? '<p>Drivers: click the driver\'s name on the <b>Driver</b> heading (or <b>Library</b> under the app name), pick one and press <b>Use</b>. <b>Use on every tab</b> in the Library sends it to Sealed, Ported, Open Baffle, Free shape and the TL at once.</p>' : ''}<div class="guide">${DOC_COMMON}</div><p class="ls-src">Method: ${escH(t.credit)}. Figures are small-signal models for comparing ideas; measure what you build.</p>` : ''; } };
OVL.gcut = { title:()=> (GT[window.appTab] ? GT[window.appTab].title+' '+(GT[window.appTab].cutTitle || (GT[window.appTab].schematic ? 'parts list' : 'cut list')).toLowerCase() : 'Cut list'), live:true, render(body, tools, first){
  const t = GT[window.appTab]; if(!t){ body.innerHTML = ''; return; }
  body.innerHTML = '<table class="cutlist">'+t.pane.querySelector('.g-cut').innerHTML+'</table>';
  if(first){ tools.innerHTML = '<span class="ovl-live">live</span>'; toolBtn(tools, 'Copy', b=> gHist(t,'copy',b)); toolBtn(tools, 'CSV', b=> gHist(t,'csv',b)); if(['sealed','ported','ob','esl','planar','th','fh','bp'].includes(window.appTab) || (t.sheetsOf && t.sheetsOf(t.s))) toolBtn(tools, 'DXF', b=> lsdDxfSave(b)); } } };
// tests for every design tab
Object.keys(GT).forEach(id=>{ const t = GT[id];
  tAdd('Maths', id+'.finite', t.title+': current design computes', ()=>{ const d = t.compute(t.s); const bad = (d.curve || d.sum).filter(p=> !isFinite(p[1])).length; return res(d && bad===0, bad ? bad+' non-finite points' : 'finite'); });
  (t.tests||[]).forEach(([n, fn], i)=> tAdd('Maths', id+'.t'+i, n, ()=>{ const e = fn(); return res(!e, e || 'matches'); }));
});
tAdd('Structure','gt.tabs','Every design tab has the standard layout', ()=>{ const bad = Object.keys(GT).filter(id=>{ const p = GT[id].pane; return !(p.querySelector('.sidetop .histrow') && p.querySelector('.g-hud') && p.querySelector('.g-fp') && [...p.querySelectorAll('section.grp > h2')].some(h=> /display/i.test(h.textContent))); }); return res(!bad.length, bad.length ? 'missing parts: '+bad.join(', ') : Object.keys(GT).length+' tabs'); });

tAdd('Visual','gl.gen','Design-tab 3D view renders', ()=>{ const t = GT[window.appTab]; if(!t) return res(true, 'not on a design tab'); if(t.schematic) return res(!!t.pane.querySelector('.g-schem svg'), 'schematic drawn'); return glCheck(gRen, t.scene, gCam, '#'+t.id+'-viewport'); });

// ---------------- full-screen graph window (click any frequency-response panel) ----------------
// Reads the curves straight out of the panel's SVG (every tab draws the same way), converts them
// back to Hz / dB using the axis labels, and redraws them large with zoom, pan and a readout.
const GV = { panel:null, view:null, hide:{}, data:null, cur:null, drag:null, pts:{} };
const GV_NAMES = { 'fq-curve':'Response', 'fq-hf':'HF', 'fq-mid':'Mids', 'fq-umid':'Upper mids', 'fq-woof':'Woofers', 'fq-raw':'Reference', 'fq-old':'Out of date', 'fq-tgt':'Target', 'fq-bwh':'H beamwidth', 'fq-bwv':'V beamwidth' };
function gvFreq(t){ const m = String(t).trim().match(/^([\d.]+)\s*(k?)/i); return m ? parseFloat(m[1])*(m[2] ? 1000 : 1) : NaN; }
// ---- graph cursor: frequency and each curve's level under the pointer ----
function fqAxes(svg){ const fx = [], dy = []; svg.querySelectorAll('text.fq-axis-text').forEach(t=>{ const x = +t.getAttribute('x'), y = +t.getAttribute('y'), v = t.textContent;
    if(t.getAttribute('text-anchor')==='middle'){ const f = gvFreq(v); if(f > 0) fx.push([x, f]); } else { const d = parseFloat(v); if(isFinite(d)) dy.push([y - 3, d]); } });
  if(fx.length < 2 || dy.length < 2) return null; fx.sort((a, b)=> a[0] - b[0]); dy.sort((a, b)=> a[0] - b[0]); const [x0, f0] = fx[0], [x1, f1] = fx[fx.length-1], [y0, d0] = dy[0], [y1, d1] = dy[dy.length-1];
  const lin = svg.dataset.lin==='1'; return { lin, toF:x=> lin ? f0 + (x - x0)*(f1 - f0)/(x1 - x0) : f0*Math.pow(f1/f0, (x - x0)/(x1 - x0)), toD:y=> d0 + (y - y0)*(d1 - d0)/(y1 - y0), xMin:Math.min(x0, x1) - 2, xMax:Math.max(x0, x1) + 2 }; }
function fqHover(svg, cx, cy, tip){ const ax = fqAxes(svg), m = svg.getScreenCTM && svg.getScreenCTM(); if(!ax || !m){ tip.hidden = true; return null; }
  const p = new DOMPoint(cx, cy).matrixTransform(m.inverse()); if(p.x < ax.xMin || p.x > ax.xMax){ tip.hidden = true; return null; } const f = ax.toF(p.x), panel = svg.closest('#freqpanel, #meh-freqpanel, .g-fp');
  let rows = []; try{ const g = gvParse(panel); rows = (g ? g.series : []).filter(x=> !x.beam && x.cls!=='fq-tgt').map(x=> [x.name, gvInterp(x.pts, f), x.color]).filter(r=> isFinite(r[1])).slice(0, 4); }catch(e){}
  const xu = svg.dataset.xu || 'Hz', yu = svg.dataset.yu || 'dB';
  tip.innerHTML = `<b>${gvFmt(f)} ${xu}</b>` + (rows.length ? rows.map(r=> `<div><i style="background:${r[2]}"></i>${escH(r[0])}: ${r[1].toFixed(1)} ${yu}</div>`).join('') : `<div>${ax.toD(p.y).toFixed(1)} ${yu}</div>`);
  tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.min(window.innerWidth - w - 6, cx + 14) + 'px'; tip.style.top = Math.max(6, cy - h - 10) + 'px'; return { f, rows }; }
(function(){ const tip = document.createElement('div'); tip.id = 'fq-hover'; tip.hidden = true; document.body.appendChild(tip); let raf = 0, last = null;
  document.addEventListener('pointermove', e=>{ const svg = e.pointerType!=='touch' && e.target.closest && e.target.closest('#freqpanel svg, #meh-freqpanel svg, .g-fp svg'); if(!svg){ tip.hidden = true; return; }
    last = [svg, e.clientX, e.clientY]; if(raf) return; raf = requestAnimationFrame(()=>{ raf = 0; if(last) fqHover(last[0], last[1], last[2], tip); }); }); })();
function gvParse(panel){
  const svg = panel.querySelector('svg'); if(!svg) return null;
  const fx = [], dy = [];
  svg.querySelectorAll('text.fq-axis-text').forEach(t=>{ const x = +t.getAttribute('x'), y = +t.getAttribute('y'), v = t.textContent;
    if(t.getAttribute('text-anchor')==='middle'){ const f = gvFreq(v); if(f > 0) fx.push([x, f]); }
    else { const d = parseFloat(v); if(isFinite(d)) dy.push([y - 3, d]); } });
  if(fx.length < 2 || dy.length < 2) return null;
  fx.sort((a,b)=> a[0]-b[0]); dy.sort((a,b)=> a[0]-b[0]);
  const [x0,f0] = fx[0], [x1,f1] = fx[fx.length-1], [y0,d0] = dy[0], [y1,d1] = dy[dy.length-1];
  const lin = svg.dataset.lin==='1', toF = x=> lin ? f0 + (x-x0)*(f1-f0)/(x1-x0) : f0*Math.pow(f1/f0, (x-x0)/(x1-x0)), toD = y=> d0 + (y-y0)*(d1-d0)/(y1-y0);   // v3.76 a linear (time) axis
  const legend = [...panel.querySelectorAll('.fp-legend span')].map(s=>{ const i = s.querySelector('i'); return [i ? getComputedStyle(i).backgroundColor : '', s.textContent.trim()]; });
  const series = [];
  svg.querySelectorAll('path').forEach((p, idx)=>{
    const cls = (p.getAttribute('class')||'').split(' ')[0]; if(!cls || cls==='fq-area') return;
    const nums = (p.getAttribute('d')||'').match(/-?\d+(?:\.\d+)?/g); if(!nums || nums.length < 4) return;
    const pts = []; for(let i=0;i+1<nums.length;i+=2) pts.push([toF(+nums[i]), toD(+nums[i+1])]);
    const col = getComputedStyle(p).stroke; const lg = legend.find(l=> l[0] && l[0]===col);
    const beam = /bw[hv]/.test(cls);
    series.push({ id:cls+'-'+idx, cls, pts, beam, name:(lg ? lg[1] + (cls==='fq-tgt' ? ' target' : '') : (GV_NAMES[cls] || cls.replace('fq-',''))) + (series.some(s=> s.cls===cls) ? ' '+(series.filter(s=> s.cls===cls).length+1) : ''), color:col });
  });
  const marks = [];
  svg.querySelectorAll('line').forEach(l=>{ const c = l.getAttribute('class')||''; if(!/fq-(mark|null)/.test(c)) return; const x = +l.getAttribute('x1'); const txt = [...svg.querySelectorAll('text')].find(t=> /mark-text|null-text/.test(t.getAttribute('class')||'') && Math.abs(+t.getAttribute('x') - x) < 4);
    marks.push({ f:toF(x), cls:c, l:txt ? txt.textContent : '' }); });
  const title = (panel.querySelector('.fp-title')||{}).textContent || 'Frequency response';
    const fa = series.length ? Math.min(...series.map(s=> s.pts[0][0])) : f0, fb = series.length ? Math.max(...series.map(s=> s.pts[s.pts.length-1][0])) : f1;
  return { series, marks, title, lin, xu:svg.dataset.xu || 'Hz', yu:svg.dataset.yu || 'dB', fmin:lin ? Math.min(fa, f0) : Math.max(1, Math.min(fa, f0)), fmax:Math.max(fb, f1), ymin:Math.min(d0,d1), ymax:Math.max(d0,d1) + (Math.max(d0,d1) - Math.min(d0,d1))*0.15 };
}
function gvTicksF(a, b){ const out = []; for(let e = Math.floor(Math.log10(a)); e <= Math.ceil(Math.log10(b)); e++){ const base = Math.pow(10, e); const span = Math.log10(b/a); (span < 0.6 ? [1,1.2,1.5,2,2.5,3,4,5,6,7,8,9] : span < 1.4 ? [1,2,3,5,7] : [1,2,5]).forEach(m=>{ const f = m*base; if(f>=a && f<=b) out.push(f); }); } return out; }
function gvTicksY(a, b){ const span = b-a, st = [0.5,1,2,3,5,10,20].find(s=> span/s <= 10) || 20; const out = []; for(let v = Math.ceil(a/st)*st; v <= b+1e-9; v += st) out.push(+v.toFixed(2)); return out; }
const gvFmt = f=> f>=1000 ? (+(f/1000).toFixed(f>=10000?0:2))+'k' : (+f.toFixed(f<20?1:0))+'';
function gvInterp(pts, f){ if(!pts.length || f < pts[0][0] || f > pts[pts.length-1][0]) return NaN; for(let i=1;i<pts.length;i++){ if(pts[i][0] >= f){ const [fa,da] = pts[i-1], [fb,db] = pts[i]; const t = Math.log(f/fa)/Math.log(fb/fa || 1); return da + (db-da)*(isFinite(t)?t:0); } } return NaN; }
function gvU(f){ return GV.data && GV.data.lin ? f : Math.log(f); } function gvUi(u){ return GV.data && GV.data.lin ? u : Math.exp(u); }   // v3.76 the x axis is log frequency or linear time
function gvDraw(){
  const svg = $('gv-svg'); if(!svg || !GV.data) return;
  const W = svg.clientWidth || 800, H = svg.clientHeight || 400, L = 48, R = 14, T = 12, B = 30, v = GV.view;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const x = f=> L + (gvU(f) - gvU(v.f0))/(gvU(v.f1) - gvU(v.f0))*(W-L-R), y = d=> T + (v.y1-d)/(v.y1-v.y0)*(H-T-B), xu = GV.data.xu || 'Hz', yu = GV.data.yu || 'dB';
  GV.x = x; GV.y = y; GV.W = W; GV.H = H; GV.L = L; GV.R = R; GV.T = T; GV.B = B;
  let o = `<defs><clipPath id="gv-clip"><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}"/></clipPath></defs>`;
  (GV.data.lin ? gvTicksY(v.f0, v.f1) : gvTicksF(v.f0, v.f1)).forEach(f=>{ o += `<line class="fq-grid" x1="${x(f)}" x2="${x(f)}" y1="${T}" y2="${H-B}"/><text class="fq-axis-text gv-t" x="${x(f)}" y="${H-B+16}" text-anchor="middle">${gvFmt(f)}</text>`; });
  gvTicksY(v.y0, v.y1).forEach(d=>{ o += `<line class="fq-grid" x1="${L}" x2="${W-R}" y1="${y(d)}" y2="${y(d)}"/><text class="fq-axis-text gv-t" x="${L-6}" y="${y(d)+4}" text-anchor="end">${d}</text>`; });
  o += `<text class="fq-axis-text gv-t" x="${W-R}" y="${H-4}" text-anchor="end">${xu}</text><text class="fq-axis-text gv-t" x="4" y="${T+4}">${yu}</text><g clip-path="url(#gv-clip)">`;
  GV.data.marks.forEach(m=>{ if(m.f < v.f0 || m.f > v.f1) return; o += `<line class="${m.cls}" x1="${x(m.f)}" x2="${x(m.f)}" y1="${T}" y2="${H-B}"/><text class="${/null/.test(m.cls) ? 'fq-null-text' : 'fq-mark-text'} gv-t" x="${x(m.f)+3}" y="${T+12}">${escH(m.l)}</text>`; });
  GV.data.series.forEach(s=>{ if(GV.hide[s.name]) return; const p = s.pts.filter(q=> isFinite(q[1])).map((q,i)=> (i?'L':'M')+x(q[0]).toFixed(1)+','+y(q[1]).toFixed(1)).join(''); o += `<path class="${s.cls} gv-line" d="${p}"/>`; });
  if(GV.cur){ const f = GV.cur; o += `<line class="gv-cross" x1="${x(f)}" x2="${x(f)}" y1="${T}" y2="${H-B}"/>`;
    GV.data.series.forEach(s=>{ if(GV.hide[s.name] || s.beam) return; const d = gvInterp(s.pts, f); if(isFinite(d)) o += `<circle cx="${x(f)}" cy="${y(d)}" r="3.5" fill="${s.color}" stroke="var(--panel)" stroke-width="1.5"/>`; }); }
  o += `</g><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="none" stroke="var(--border)"/>`;
  svg.innerHTML = o;
  const rd = $('gv-read');
  if(rd){ if(GV.cur){ rd.innerHTML = `<b class="mono">${gvFmt(GV.cur)} ${xu}</b>` + GV.data.series.filter(s=> !GV.hide[s.name] && !s.beam).map(s=>{ const d = gvInterp(s.pts, GV.cur); return `<span><i style="background:${s.color}"></i>${escH(s.name)} <b class="mono">${isFinite(d) ? d.toFixed(1)+' '+yu : '—'}</b></span>`; }).join(''); }
    else rd.innerHTML = ''; }
}
function gvClamp(){ const v = GV.view, d = GV.data;
  const lf0 = gvU(d.fmin), lf1 = gvU(d.fmax), mn = d.lin ? (lf1 - lf0)/50 : Math.log(1.25); let a = gvU(v.f0), b = gvU(v.f1);
  if(b - a > lf1 - lf0){ a = lf0; b = lf1; } if(b - a < mn){ const m = (a+b)/2; a = m - mn/2; b = m + mn/2; }
  if(a < lf0){ b += lf0 - a; a = lf0; } if(b > lf1){ a -= b - lf1; b = lf1; }
  v.f0 = gvUi(a); v.f1 = gvUi(b);
  if(v.y1 - v.y0 < 2){ const m = (v.y0+v.y1)/2; v.y0 = m-1; v.y1 = m+1; } if(v.y1 - v.y0 > 200){ const m = (v.y0+v.y1)/2; v.y0 = m-100; v.y1 = m+100; } }
function gvZoom(fx, k, axis){ const v = GV.view;
  if(axis!=='y'){ const c = gvU(fx || gvUi((gvU(v.f0) + gvU(v.f1))/2)); v.f0 = gvUi(c + (gvU(v.f0)-c)*k); v.f1 = gvUi(c + (gvU(v.f1)-c)*k); }
  else { const c = (v.y0+v.y1)/2; v.y0 = c + (v.y0-c)*k; v.y1 = c + (v.y1-c)*k; }
  gvClamp(); gvDraw(); }
function gvReset(){ const d = GV.data; GV.view = { f0:d.fmin, f1:d.fmax, y0:d.ymin, y1:d.ymax }; gvDraw(); }
function gvFAt(px){ const v = GV.view; return gvUi(gvU(v.f0) + (gvU(v.f1) - gvU(v.f0))*(px - GV.L)/(GV.W - GV.L - GV.R)); }
function gvBind(svg){
  const pos = e=>{ const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  svg.addEventListener('wheel', e=>{ e.preventDefault(); const [px] = pos(e); const k = e.deltaY > 0 ? 1.2 : 1/1.2; gvZoom(gvFAt(px), k, (e.shiftKey || e.ctrlKey) ? 'y' : 'x'); }, { passive:false });
  svg.addEventListener('pointerdown', e=>{ svg.setPointerCapture(e.pointerId); GV.pts[e.pointerId] = pos(e); GV.drag = { v:Object.assign({}, GV.view), p:pos(e), d:null }; const ids = Object.keys(GV.pts); if(ids.length===2){ const [a,b] = ids.map(i=> GV.pts[i]); GV.drag.d = Math.hypot(a[0]-b[0], a[1]-b[1]); GV.drag.mid = gvFAt((a[0]+b[0])/2); } });
  svg.addEventListener('pointermove', e=>{ const p = pos(e);
    if(GV.pts[e.pointerId]) GV.pts[e.pointerId] = p;
    const ids = Object.keys(GV.pts);
    if(GV.drag && ids.length===2 && GV.drag.d){ const [a,b] = ids.map(i=> GV.pts[i]); const d = Math.hypot(a[0]-b[0], a[1]-b[1]); GV.view = Object.assign({}, GV.drag.v); gvZoom(GV.drag.mid, GV.drag.d/Math.max(10,d), 'x'); return; }
    if(GV.drag && ids.length===1){ const v = GV.drag.v, dx = p[0] - GV.drag.p[0], dy = p[1] - GV.drag.p[1], w = GV.W - GV.L - GV.R, h = GV.H - GV.T - GV.B;
      const r = (gvU(v.f1) - gvU(v.f0))*dx/w; GV.view = { f0:gvUi(gvU(v.f0) - r), f1:gvUi(gvU(v.f1) - r), y0:v.y0 + (v.y1-v.y0)*dy/h, y1:v.y1 + (v.y1-v.y0)*dy/h }; gvClamp(); }
    GV.cur = (p[0] >= GV.L && p[0] <= GV.W - GV.R) ? gvFAt(p[0]) : null; gvDraw(); });
  const up = e=>{ delete GV.pts[e.pointerId]; if(!Object.keys(GV.pts).length) GV.drag = null; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('pointerleave', ()=>{ if(!GV.drag){ GV.cur = null; gvDraw(); } });
  svg.addEventListener('dblclick', gvReset);
}
function gvSvgExport(){ const src = $('gv-svg'), cl = src.cloneNode(true), a = src.querySelectorAll('*'), b = cl.querySelectorAll('*');
  a.forEach((e,i)=>{ const cs = getComputedStyle(e); ['stroke','fill','stroke-width','stroke-dasharray','opacity','font-size','font-family','font-weight'].forEach(p=>{ const v = cs.getPropertyValue(p); if(v && v!=='normal') b[i].setAttribute(p, v); }); b[i].removeAttribute('class'); });
  cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); cl.removeAttribute('id'); cl.setAttribute('style', 'background:'+getComputedStyle(document.querySelector('.ovl-win')).backgroundColor);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + cl.outerHTML; }
function gvCsv(){ const d = GV.data, ss = d.series.filter(s=> !s.beam); const fs = ss.length ? ss[0].pts.map(p=> p[0]) : [];
  return (d.lin ? 'Time' : 'Frequency') + ' (' + (d.xu || 'Hz') + '),' + ss.map(s=> '"'+s.name+' (' + (d.yu || 'dB') + ')"').join(',') + '\n' + fs.map(f=> [f.toFixed(2)].concat(ss.map(s=>{ const v = gvInterp(s.pts, f); return isFinite(v) ? v.toFixed(2) : ''; })).join(',')).join('\n'); }
OVL.graph = { title:()=> (GV.data ? GV.data.title : 'Graph'), live:true, render(body, tools, first){
  const keep = GV.view;
  GV.data = GV.panel ? gvParse(GV.panel) : null;
  if(!GV.data){ body.innerHTML = '<div class="ovl-empty">This graph has nothing to show yet.</div>'; return; }
  $('ovl-title').textContent = GV.data.title;
  if(first){
    GV.hide = {}; GV.cur = null;
    toolBtn(tools, '−', ()=> gvZoom(null, 1.4, 'x')).title = 'Zoom out';
    toolBtn(tools, '+', ()=> gvZoom(null, 1/1.4, 'x')).title = 'Zoom in (frequency)';
    toolBtn(tools, 'Reset', gvReset).title = 'Show the whole graph (or double-click it)';
    toolBtn(tools, 'Copy data', b=> lsdCopy(gvCsv(), b)).title = 'Copy every curve as CSV text';
    toolBtn(tools, 'CSV', b=> lsdSave('frequency-response.csv', gvCsv(), b)).title = 'Download every curve as a CSV file';
    toolBtn(tools, 'SVG', b=> lsdSave('frequency-response.svg', gvSvgExport(), b)).title = 'Download the graph as it looks now';
    GV.view = null;
  }
  body.innerHTML = `<div class="gv-wrap"><div class="gv-legend">${GV.data.series.map(s=> `<label class="gv-chip ${GV.hide[s.name]?'off':''}"><input type="checkbox" data-gvs="${escH(s.name)}" ${GV.hide[s.name]?'':'checked'}><i style="background:${s.color}"></i>${escH(s.name)}</label>`).join('')}</div>
    <svg id="gv-svg" class="gv-svg"></svg><div class="gv-read" id="gv-read"></div></div>`;
  body.querySelectorAll('[data-gvs]').forEach(c=> c.addEventListener('change', ()=>{ GV.hide[c.dataset.gvs] = !c.checked; c.closest('.gv-chip').classList.toggle('off', !c.checked); gvDraw(); }));
  GV.view = keep && !first ? keep : { f0:GV.data.fmin, f1:GV.data.fmax, y0:GV.data.ymin, y1:GV.data.ymax };
  gvClamp(); gvBind($('gv-svg')); gvDraw();
}, close(){ GV.panel = null; GV.pts = {}; GV.drag = null; } };
document.addEventListener('keydown', e=>{ if(ovlCur!=='graph' || e.target.closest('input')) return;
  const k = e.key; if(k==='+' || k==='=') gvZoom(null, 1/1.4, 'x'); else if(k==='-') gvZoom(null, 1.4, 'x'); else if(k==='0') gvReset();
  else if(k==='ArrowLeft' || k==='ArrowRight'){ const v = GV.view, r = (gvU(v.f1) - gvU(v.f0))*0.1*(k==='ArrowLeft' ? -1 : 1); v.f0 = gvUi(gvU(v.f0) + r); v.f1 = gvUi(gvU(v.f1) + r); gvClamp(); gvDraw(); }
  else if(k==='ArrowUp' || k==='ArrowDown'){ const v = GV.view, d = (v.y1-v.y0)*0.1*(k==='ArrowUp' ? 1 : -1); v.y0 += d; v.y1 += d; gvDraw(); } else return; e.preventDefault(); });
window.addEventListener('resize', ()=>{ if(ovlCur==='graph') gvDraw(); });
// every frequency panel opens it
function fpSet(min){
  APP.fpMin = !!min; document.body.classList.toggle('fp-min', APP.fpMin);
  document.querySelectorAll('.fp-toggle').forEach(b=>{ b.innerHTML = APP.fpMin ? '&#9650;' : '&#9660;'; b.title = APP.fpMin ? 'Show the graph' : 'Hide the graph to a bar'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-expanded', APP.fpMin ? 'false' : 'true'); });
  if(window.lsdSwap) lsdSwap.apply(); if(window.appTab==='meh' && typeof mehOnResize==='function') mehOnResize();
}
function gvHook(panel){ if(!panel || panel.dataset.gv) return; panel.dataset.gv = '1'; panel.classList.add('gv-src'); 
  const hd = panel.querySelector('.fp-head'); if(hd){ const b = document.createElement('span'); b.className = 'gv-open'; b.innerHTML = '&#10530; Expand'; hd.querySelector('.fp-title').after(b);
    const ps = document.createElement('button'); ps.type = 'button'; ps.className = 'fp-pos'; ps.innerHTML = '<i></i>'; hd.appendChild(ps); ps.addEventListener('click', e=>{ e.stopPropagation(); lsdSwap.set(!lsdSwap.get()); });
    const tg = document.createElement('button'); tg.className = 'fp-toggle'; tg.type = 'button'; hd.appendChild(tg);
    tg.addEventListener('click', e=>{ e.stopPropagation(); fpSet(!APP.fpMin); }); }
  panel.addEventListener('click', e=>{ if(e.target.closest('button, a, input')) return; GV.panel = panel; openOvl('graph'); }); }
[$('freqpanel'), $('meh-freqpanel')].concat([...document.querySelectorAll('.g-fp')]).forEach(gvHook);
fpSet(false);
// tooltip bubbles open toward the inside of their pane
function tipSide(e){ const t = e.target && e.target.closest ? e.target.closest('.tip') : null; if(!t) return;
  const r = t.getBoundingClientRect(), box = t.closest('.sidepane, .ovl-body, .mainpane, header'), pr = box ? box.getBoundingClientRect() : { left:0, right:innerWidth }, c = r.left + r.width/2;
  t.classList.toggle('tip-r', c + 125 > pr.right); t.classList.toggle('tip-l', !(c + 125 > pr.right) && c - 125 < pr.left); }
document.addEventListener('mouseover', tipSide); document.addEventListener('focusin', tipSide);
tAdd('Function','graph','Graph window opens with zoom and readout', ()=>{
  const panel = document.querySelector('.tabpane:not([hidden]) #freqpanel, .tabpane:not([hidden]) #meh-freqpanel, .tabpane:not([hidden]) .g-fp'); if(!panel) return res(false, 'no graph on this tab');
  const d = gvParse(panel); if(!d || !d.series.length) return res(false, 'could not read the curves', '#'+panel.closest('.tabpane').id+' svg');
  const bad = d.series.filter(s=> s.pts.some(p=> !isFinite(p[0]) || p[0] <= 0)).length;
  return res(!bad && d.fmax > d.fmin, `${d.series.length} curves, ${gvFmt(d.fmin)}–${gvFmt(d.fmax)} Hz${bad ? ', '+bad+' unreadable' : ''}`);
});
tAdd('Maths','graph.axis','Graph window reads Hz back from the axis', ()=>{
  const p = document.createElement('div'); p.innerHTML = '<div class="fp-head"><span class="fp-title">t</span><span class="fp-legend"></span></div><svg viewBox="0 0 640 150"><text class="fq-axis-text" x="30" y="147" text-anchor="middle">20</text><text class="fq-axis-text" x="632" y="147" text-anchor="middle">20k</text><text class="fq-axis-text" x="4" y="33">0</text><text class="fq-axis-text" x="4" y="137">-30</text><path class="fq-curve" d="M331 30 L632 134"/></svg>';
  document.body.appendChild(p); const d = gvParse(p); p.remove();
  const f = d && d.series[0].pts[0][0], db = d && d.series[0].pts[1][1];
  return res(d && Math.abs(f - 632.5) < 2 && Math.abs(db + 30) < 0.01, d ? `${f.toFixed(1)} Hz, ${db.toFixed(1)} dB` : 'no parse');
});
// 3D view must not be buried under the readouts, buttons or view cube (all screen sizes)
tAdd('Visual','sideovf','Left pane and windows never scroll sideways', ()=>{ const els = [...document.querySelectorAll('.tabpane:not([hidden]) .sidepane, #ovl:not([hidden]) .ovl-body')].filter(e=> e.clientWidth); const bad = els.filter(e=> e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX!=='hidden'); return res(!bad.length, bad.length ? bad.map(e=> (e.id||e.className)+' '+e.scrollWidth+'/'+e.clientWidth).join(', ') : els.length+' panes fit', bad.length ? bad.map(e=> e.id ? '#'+e.id : '.ovl-body').join(',') : null); });
tAdd('Function','gcam','Each design tab keeps its own 3D view when you switch tabs', ()=>{ const start = window.appTab; setAppTab('sealed'); const a = gCam.position.clone(); setAppTab('room'); const r = gCam.position.clone(); setAppTab('sealed'); const b = gCam.position.clone(); setAppTab(start); return res(a.distanceTo(b) < 1 && a.distanceTo(r) > 1, a.distanceTo(b) < 1 ? 'views kept per tab' : 'sealed view moved after visiting room'); }, true);
tAdd('Function','fpmin','Graph panel hides to a bar and comes back', ()=>{ const was = APP.fpMin; fpSet(true); const p = document.querySelector('.tabpane:not([hidden]) #freqpanel, .tabpane:not([hidden]) #meh-freqpanel, .tabpane:not([hidden]) .g-fp'); const size = ()=> p ? p.getBoundingClientRect()[lsdSwap.get() ? 'width' : 'height'] : 0, hMin = size(); fpSet(false); const hMax = size(); fpSet(was); return res(!p || (hMin < 45 && hMax > 100), p ? `bar ${Math.round(hMin)} px, open ${Math.round(hMax)} px` : 'no graph', '.fp-toggle'); });
tAdd('Function','hdr','Header menu and Library button take a real click; the theme choice in Settings switches', ()=>{ const hb = $('hm-btn'), tb = $('btn-lib'); const hit = el=>{ const r = el.getBoundingClientRect(); if(!r.width) return 'hidden'; const top = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); return top && el.contains(top) ? '' : 'covered by '+(top ? (top.id || top.className || top.tagName) : 'nothing'); };
  const ov = $('ovl'), ovWas = ov.hidden; ov.hidden = true; const a = hit(hb), b = hit(tb); ov.hidden = ovWas; if(a || b) return res(false, [a && 'menu button '+a, b && 'Library button '+b].filter(Boolean).join('; '), 'header');
  const th = document.documentElement.getAttribute('data-theme'), tq = v=> $('set-sec').querySelector(`#set-theme [data-v="${v}"]`).click(); tq(th==='dark' ? 'light' : 'dark'); const th2 = document.documentElement.getAttribute('data-theme'); tq(th);
  hmSet(false); hb.click(); const open = !$('hm-menu').hidden; hmSet(false);
  return res(open && th2 !== th, `menu ${open ? 'opens' : 'did not open'}, theme ${th2 !== th ? 'switches' : 'did not switch'}`, 'header'); });
tAdd('Visual','cover','3D view stays clear of overlays', ()=>{
  const p = visPane(); if(!p) return res(true, 'n/a');
  const main = p.querySelector('.mainpane'), fp = p.querySelector('#freqpanel, #meh-freqpanel, .g-fp'); if(!main || !main.clientWidth) return res(true, 'hidden');
  const mr = main.getBoundingClientRect(), fr = fp && fp.getBoundingClientRect(), bottom = fr && fr.left < mr.right - 2 ? fr.top : mr.bottom, area = mr.width*Math.max(1, bottom - mr.top);
  const els = [...p.querySelectorAll('.stat, .iconbtn, #vcube-wrap')].filter(e=> e.offsetParent && getComputedStyle(e).visibility!=='hidden');
  let cov = 0; const seen = [];
  els.forEach(e=>{ const r = e.getBoundingClientRect(); const w = Math.max(0, Math.min(r.right, mr.right) - Math.max(r.left, mr.left)), h = Math.max(0, Math.min(r.bottom, bottom) - Math.max(r.top, mr.top)); if(w*h > 0){ cov += w*h; seen.push(e); } });
  const pct = cov/area*100;
  const overFp = fp ? els.filter(e=>{ const r = e.getBoundingClientRect(), f = fp.getBoundingClientRect(); return e.closest('.g-hud, #hud, #meh-hud') && r.bottom > f.top + 1 && r.top < f.bottom && r.right > f.left + 1 && r.left < f.right; }).length : 0;
  const lim = mr.width < 300 ? 36 : window.innerWidth < 600 ? 20 : 15;   // v0.532 beside an open panel in a small window the model gives up its width, not its buttons
  return { s: pct > lim || overFp ? 'fail' : (pct > lim*2/3 ? 'warn' : 'pass'), d: `${pct.toFixed(0)}% of the 3D view covered${overFp ? ', '+overFp+' readouts over the graph' : ''} (limit ${lim}%)`, sel: pct > 10 || overFp ? '#'+p.id+' .stat' : null };
});

appApply();
