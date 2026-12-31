function xoInfoPaint(d){ const X = GT.xo, p = X && X.pane; if(!p || !d) return; const s = X.s, ohm = z=> Math.hypot(z[0], z[1]).toFixed(1) + ' Ω', D = d.D && d.D.w;
  const wi = p.querySelector('[data-info="wofInfo"]'); if(wi){ const h = drvWooferInfo(s); if(wi._h!==h){ wi._h = h; wi.innerHTML = h; } }
  const zi = p.querySelector('[data-info="zobInfo"]'), bi = p.querySelector('[data-info="bsInfo"]');
  if(zi){ let h = '';
    if(!D) h = 'No woofer to work from yet.';
    else if(xoSeries(s)) h = 'A Zobel is not used in series wiring.';
    else if(!(D.Le > 0)) h = 'This woofer has no voice-coil inductance (Le) entered, so there is nothing to correct. Add Le to the driver in the Library (see Woofer position, above).';
    else { const f = xoFw(s), w = 2*Math.PI*f, R = xoStockV('R', D.Re), C = xoStockV('C', D.Le/(D.Re*D.Re)), z = D.Z(f), y = cAdd(cDiv([1, 0], z), cDiv([1, 0], [R, -1/(w*C)])), zz = cDiv([1, 0], y);
      h = `<b>At the crossover (${xoHzL(f)})</b> the woofer is ${ohm(z)} on its own and ${ohm(zz)} with the Zobel. Its resistance is ${(+D.Re).toFixed(1)} Ω.<br><b>Parts:</b> ${(+R.toFixed(1))} Ω and ${+(C*1e6).toFixed(1)} µF across the woofer (Re, and Le ÷ Re²).<br><b>Use it</b> when the low-pass is above a few hundred Hz. Leave it off for a woofer direct to the amplifier or on a DSP.`; }
    if(zi._h !== h){ zi._h = h; zi.innerHTML = h; } }
  if(bi){ let W = 0; try{ if(flowLinkedW()) W = flowWoofer().W; }catch(e){} W = W || s.bafW || s.Wb; let h = '';
    if(!(W > 0)) h = 'Enter the baffle width under Woofer position to get the baffle-step figures.';
    else if(!D) h = 'No woofer to work from yet.';
    else if(xoSeries(s)) h = 'Baffle-step parts are not modelled in series wiring.';
    else { const f3 = 115000/W, R = +s.bscR || 0, now = s.bscL > 0 ? (R > 0 ? 20*Math.log10(1 + R/D.Re) : null) : 0, opt = (A, t)=>{ const n = bscNet(D.Re, f3, A); return `<button type="button" class="btn" data-bsc="${A}" title="${+(n.L*1000).toFixed(2)} mH with ${+n.R.toFixed(1)} Ω across it">${t}</button>`; };
      h = `<b>This front is ${Math.round(W)} mm wide</b>, so the step is centred near ${xoHzL(f3)}: below it the speaker loses up to 6 dB straight ahead.<br><b>Now:</b> ${s.bscL > 0 ? (now==null ? 'a coil with no resistor' : 'about ' + now.toFixed(1) + ' dB taken off above the step') : 'no correction'}.<br><b>Which to use:</b> about 3.5 dB for a speaker in a normal room, 6 dB for one well away from every wall, none for one against a wall or in it. The correction costs the same number of dB of sensitivity.<div class="xo-bsc">${opt(3.5, 'In a room, 3.5 dB')}${opt(6, 'Free standing, 6 dB')}<button type="button" class="btn" data-bsc="0">None</button></div>`; }
    if(bi._h !== h){ bi._h = h; bi.innerHTML = h; } } }
document.addEventListener('click', e=>{ const b = e.target.closest && e.target.closest('[data-bsc]'); if(!b) return; const X = GT.xo, s = X.s, A = +b.dataset.bsc, D = X.d && X.d.D && X.d.D.w; if(!D) return;
  let W = 0; try{ if(flowLinkedW()) W = flowWoofer().W; }catch(q){} W = W || s.bafW || s.Wb;
  if(A > 0){ const n = bscNet(D.Re, 115000/W, A); s.bscL = +(n.L*1000).toFixed(2); s.bscR = +n.R.toFixed(1); } else { s.bscL = 0; s.bscR = 0; }
  s.adj = null; X.lastFix = null; gChanged(X); });
GT.xo = { title:'Crossover', short:'XO', credit:'passive network solved into Thiele/Small driver models (lossy voice-coil inductance after Wright / Leach; motional impedance; baffle step), or into measured impedance and response files', tag:'Passive network', schematic:true,
  defaults:{ wLeOld:'', lineN:0, lineOld:0, wSd:0, wXm:0, wPe:0, mSd:0, mXm:0, mPe:0, uSd:0, uXm:0, uPe:0, tSd:0, tXm:0, tPe:0, nW:1, wLk:1, nT:1, nM:1, nU:1, wireT:'own', wireM:'own', wireU:'own', ampW:false, ampB:false, ampT:false, ampM:false, ampU:false, hOrd:2, built:'', circ:'', conW:'xo', conT:'xo', conM:'xo', conU:'xo', conWT:'LR2', conWF:2000, conTT:'LR2', conTF:2500, conMT:'LR2', conMF:500, conMF2:3000, conUT:'LR2', conUF:1200, conUF2:4000, act:false, dspDev:'flex8', dspFs:48000, dspN:5, dspUp:6, dspBs:true, dspLow:'auto', dspLowF:0, dspSubs:false, dspGW:0, dspGB:0, dspGM:0, dspGU:0, dspGT:0, dspFir:false, dspFirLo:0, dspFit:'', dspHand:false, ways:2, type:'LR4', xoWire:'parallel', f1:2100, f2:500, Rw:4, Rm:8, Rt:4, padT:3, padM:0, invT:false, invM:false, zob:true, Lew:0.13, Rew:3.1, meas:false, twMin:0, bscL:0, bscR:0,
    mode:'ts', wFs:30, wQms:4.3, wQes:0.31, wRe:3.1, wLe:0.13, wLeSrc:'', wSens:90, wBox:'free', zAuto:1, measT:'min', mFs:70, mQms:3, mQes:0.5, mRe:5.6, mLe:0.4, mSens:89, tFs:680, tQms:2.7, tQes:1.88, tRe:3.2, tLe:0.04, tSens:90, Wb:200, zOff:20, adj:null, half:false, f5:400, auto:true, fitSig:'', wCone:'hard', wBrk:5500, wBrkDb:12, notch:false, nL:0.12, nC:7.0, nR:10, tName:'SB Acoustics SB26ADC-C000-4', mName:'', wName:'', tChk:true, mChk:false, coil:'air16', caps:'film', tolBand:true, bafW:0, bafH:0, bafS:'', bafZ:0, bafZm:0, bafZu:0, wX:0, wY:0, tX:0, tY:0, mX:0, mY:0, edgeR:0, mFr:'', uFr:'', tFr:'', mTop:false, uTop:false, tTop:false, zSeat:0, tHorn:false, hnW:300, hnH:162, hnL:201, hnFW:360, hnFH:200, hnFT:15, hnDO:100, hnDL:60, hnTh:25, tOD:100, tCut:71, tMount:'flush', tFlT:3, tBcd:88.5, tNH:4, tHD:4, tDome:26, tODest:false, mOD:120, mCut:0, mMount:'flush', mFlT:0, mBcd:0, mNH:4, mHD:4, mODest:true, f3:250, Ru:8, padU:0, invU:false, uFs:140, uQms:2.5, uQes:0.6, uRe:3.4, uLe:0.08, uSens:91, uName:'', uChk:false, uX:0, uY:0, uOD:85, uCut:0, uMount:'flush', uFlT:0, uBcd:0, uNH:4, uHD:4, uODest:true },
  action(a, s){ if(a==='built'){ openOvl('built'); return; } if(a==='fit') xoFit(s); },
  // Library drivers: a tweeter (or compression driver) sets the tweeter load and its lowest safe crossover; a woofer sets the woofer load, Re and Le
  useDriver(r, s, force){ const z = r.Znom > 0 ? +r.Znom : r.Re > 0 ? Math.round(r.Re*1.25*10)/10 : 0; if(!z) return 'This driver needs its impedance (Re or nominal).';
    const p = force || ((r.kind==='tweeter' || r.kind==='cd' || r.minXo > 0 || r.Fs > 400) ? 't' : (s.ways >= 3 && r.kind==='mid') ? xoMidBand(r, s) : 'w');   // v3.87 a slot can be named
    if(p==='t'){ s.Rt = z; s.twMin = r.minXo > 0 ? Math.round(r.minXo) : r.Fs > 0 ? Math.round(2*r.Fs/10)*10 : 0; } else if(p==='m') s.Rm = z; else if(p==='u') s.Ru = z; else { s.Rw = z; if(r.Re > 0) s.Rew = +(+r.Re).toFixed(2); if(r.Le > 0) s.Lew = +(+r.Le).toFixed(2); }
    const qms = r.Qms > 0 ? +r.Qms : (r.Qts > 0 && r.Qes > r.Qts ? 1/(1/r.Qts - 1/r.Qes) : 0), cl = (k, v)=> gClampK(GT.xo, k, v);
    if(r.Fs > 0) s[p+'Fs'] = cl(p+'Fs', +(+r.Fs).toFixed(1)); if(qms > 0) s[p+'Qms'] = cl(p+'Qms', +qms.toFixed(2)); if(r.Qes > 0) s[p+'Qes'] = cl(p+'Qes', +(+r.Qes).toFixed(3)); if(r.Re > 0) s[p+'Re'] = cl(p+'Re', +(+r.Re).toFixed(2)); if(r.Le >= 0 && r.Le!=null) s[p+'Le'] = cl(p+'Le', +(+r.Le).toFixed(3));
    s[p+'Sd'] = r.Sd > 0 ? +(+r.Sd).toFixed(2) : 0; s[p+'Xm'] = r.Xmax > 0 ? +(+r.Xmax).toFixed(2) : 0; s[p+'Pe'] = r.Pe > 0 ? +(+r.Pe).toFixed(0) : 0;   // v0.451
    if(r.SPL > 0) s[p+'Sens'] = cl(p+'Sens', +(+r.SPL + 10*Math.log10(8/z)).toFixed(1)); s[p+'Name'] = (typeof libLabel==='function' ? libLabel(r) : '') || r.name || '';
    if(p!=='w'){ s[p+'OD'] = r.frameD > 0 ? Math.round(+r.frameD*2)/2 : p==='t' ? 100 : Math.round(r.sizeIn > 0 ? r.sizeIn*25.4*1.15 : 120); s[p+'Chk'] = !!r.mntConf && r.mntConf!=='high'; if(p==='t'){ s.tExit = r.exit > 0 ? +(+r.exit).toFixed(1) : 0; s.tCd = r.kind==='cd'; } s[p+'ODest'] = !(r.frameD > 0); s[p+'Cut'] = r.cutout > 0 ? +r.cutout : 0; s[p+'FlT'] = r.flangeT > 0 ? +r.flangeT : 0; s[p+'Bcd'] = r.bcd > 0 ? +r.bcd : 0; if(r.nH > 0) s[p+'NH'] = +r.nH; if(r.hD > 0) s[p+'HD'] = +r.hD; s[p+'Dep'] = r.depth > 0 ? +r.depth : 0; s[p+'Mag'] = r.magD > 0 ? +r.magD : 0; }
    s.adj = null; return null; },
  sections:[
    { h:'Midrange', show:s=> s.ways >= 3, tip:'The midrange driver. From driver data: its Thiele/Small values (the Library fills these when you Use a midrange). Sensitivity is at 2.83 V / 1 m.', f:[
      { k:'mFs', t:'num', l:'Mid Fs', u:'Hz', min:20, max:1000, step:0.5, show:xoTS }, { k:'mQms', t:'num', l:'Mid Qms', min:0.5, max:30, step:0.01, show:xoTS }, { k:'mQes', t:'num', l:'Mid Qes', min:0.1, max:5, step:0.01, show:xoTS },
      { k:'mRe', t:'num', l:'Mid Re', u:'Ω', min:1, max:32, step:0.01, show:xoTS }, { k:'mLe', t:'num', l:'Mid Le', u:'mH', min:0, max:3, step:0.01, show:xoTS }, { k:'mSens', t:'num', l:'Mid sensitivity', u:'dB', min:70, max:110, step:0.1, show:xoTS },
      { k:'mSd', t:'num', l:'Mid cone area (0 = from the Library)', u:'cm²', min:0, max:3000, step:0.1, show:xoTS }, { k:'mXm', t:'num', l:'Mid Xmax, one way (0 = from the Library)', u:'mm', min:0, max:60, step:0.05, show:xoTS }, { k:'mPe', t:'num', l:'Mid rated power (0 = from the Library)', u:'W', min:0, max:5000, step:1, show:xoTS },
      { k:'padM', t:'range', l:'Mid level cut (L-pad)', u:'dB', min:0, max:15, step:0.5, show:s=> !xoAutoOn(s) }, { k:'invM', t:'check', l:'Invert mid polarity' } ].concat(mntXoFields('m', 'Mid')) },
    { h:'Upper midrange', show:s=> s.ways==4, tip:'The upper midrange of a 4-way, between the midrange and the tweeter. From driver data: its Thiele/Small values (the Library fills these when you Use a small midrange). Sensitivity is at 2.83 V / 1 m.', f:[
      { k:'uFs', t:'num', l:'Upper mid Fs', u:'Hz', min:20, max:2000, step:0.5, show:xoTS }, { k:'uQms', t:'num', l:'Upper mid Qms', min:0.5, max:30, step:0.01, show:xoTS }, { k:'uQes', t:'num', l:'Upper mid Qes', min:0.1, max:5, step:0.01, show:xoTS },
      { k:'uRe', t:'num', l:'Upper mid Re', u:'Ω', min:1, max:32, step:0.01, show:xoTS }, { k:'uLe', t:'num', l:'Upper mid Le', u:'mH', min:0, max:3, step:0.01, show:xoTS }, { k:'uSens', t:'num', l:'Upper mid sensitivity', u:'dB', min:70, max:110, step:0.1, show:xoTS },
      { k:'uSd', t:'num', l:'Upper mid cone area (0 = from the Library)', u:'cm²', min:0, max:3000, step:0.1, show:xoTS }, { k:'uXm', t:'num', l:'Upper mid Xmax, one way (0 = from the Library)', u:'mm', min:0, max:60, step:0.05, show:xoTS }, { k:'uPe', t:'num', l:'Upper mid rated power (0 = from the Library)', u:'W', min:0, max:5000, step:1, show:xoTS },
      { k:'padU', t:'range', l:'Upper mid level cut (L-pad)', u:'dB', min:0, max:15, step:0.5, show:s=> !xoAutoOn(s) }, { k:'invU', t:'check', l:'Invert upper mid polarity' } ].concat(mntXoFields('u', 'Upper mid')) },
    { h:'Tweeter', tip:'Its data comes from the Library', f:[
      { k:'tFs', t:'num', l:'Tweeter Fs', u:'Hz', min:200, max:5000, step:1, show:xoTS }, { k:'tQms', t:'num', l:'Tweeter Qms', min:0.3, max:20, step:0.01, show:xoTS }, { k:'tQes', t:'num', l:'Tweeter Qes', min:0.1, max:10, step:0.01, show:xoTS },
      { k:'tRe', t:'num', l:'Tweeter Re', u:'Ω', min:1, max:32, step:0.01, show:xoTS }, { k:'tLe', t:'num', l:'Tweeter Le', u:'mH', min:0, max:1, step:0.001, show:xoTS }, { k:'tSens', t:'num', l:'Tweeter sensitivity', u:'dB', min:70, max:115, step:0.1, show:xoTS },
      { k:'tSd', t:'num', l:'Tweeter cone area (0 = from the Library)', u:'cm²', min:0, max:3000, step:0.1, show:xoTS }, { k:'tXm', t:'num', l:'Tweeter Xmax, one way (0 = from the Library)', u:'mm', min:0, max:60, step:0.05, show:xoTS }, { k:'tPe', t:'num', l:'Tweeter rated power (0 = from the Library)', u:'W', min:0, max:5000, step:1, show:xoTS },
      { k:'twMin', t:'num', l:'Tweeter lowest safe crossover (0 = not set)', u:'Hz', min:0, max:20000, step:10 },
      { k:'padT', t:'range', l:'Tweeter level cut (L-pad)', u:'dB', min:0, max:15, step:0.5, show:s=> !xoAutoOn(s) }, { k:'invT', t:'check', l:'Invert tweeter polarity' } ].concat(mntXoFields('t', 'Tweeter')) },
    { h:'Crossover', tip:'Filters between the drivers', f:[
      { k:'ways', t:'seg', l:'Ways', o:[[2,'2 WAY'],[3,'3 WAY'],[4,'4 WAY']], show:()=> false },
      { k:'xoWire', t:'seg', l:'Wiring', o:[['parallel', 'Parallel'], ['series', 'Series']], show:()=> false, tip:'Series: 2-way, 1st order only' },
      { k:'type', t:'seg', l:'Filter', show:s=> !xoSeries(s) && !xoOnRows(s), o:[['BW2','BW 2nd'],['LR2','LR 2nd'],['BW3','BW 3rd'],['LR4','LR 4th']], tip:'LR sums flat; BW2 +3 dB; BW3 flat' },
      { k:'f1', t:'range', l:'Crossover (to tweeter)', u:'Hz', min:500, max:8000, step:10, show:s=> !xoOnRows(s) }, { k:'f2', t:'range', l:'Crossover (to the midrange; mid to upper mid in a 4-way)', u:'Hz', min:80, max:2000, step:5, show:s=> s.ways >= 3 && !xoOnRows(s) }, { k:'f3', t:'range', l:'Crossover (woofer to midrange, 4-way)', u:'Hz', min:40, max:1000, step:5, show:s=> s.ways==4 && !xoOnRows(s) },
      { k:'f5', t:'range', l:'Bass woofer rolls off at', u:'Hz', min:100, max:1500, step:10, show:xoHalf, tip:'Set at the baffle step for you' },
      { k:'hOrd', t:'seg', l:'Bass woofer slope', o:[[1,'1st order'],[2,'2nd order']], show:xoHalf, tip:'2nd order: less midrange' },
      { k:'tolBand', t:'check', l:'Show part tolerance band', show:xoTS, tip:'Parts within ±5 %' },
      { k:'auto', t:'check', l:'Fit the parts again after every change', show:xoTS, tip:'Off: your part values stay' },
      { k:'meas', t:'check', l:'Use measured drivers', tip:'Files from My measurements' },
      { k:'measT', t:'seg', l:'Timing between the drivers', o:[['min','From the shapes'],['one','From the files']], show:s=> !!s.meas, tip:'From level curves and driver distance' },
      { k:'wCone', t:'seg', l:'Woofer cone', o:[['hard','Metal / ceramic'],['paper','Paper / fibre'],['pp','Polyprop.'],['none','Ideal']], show:()=> false, tip:'Metal rings sharply, paper gently' },
      { k:'wBrk', t:'num', l:'Cone breakup at', u:'Hz', min:1000, max:20000, step:50, show:()=> false, tip:'From the datasheet’s response curve' },
      { k:'wBrkDb', t:'range', l:'Breakup peak', u:'dB', min:0, max:20, step:0.5, show:()=> false },
      { k:'offFit', t:'check', l:'Fit for the room too', show:s=> xoTS(s) && !xoSeries(s), tip:'Also evens out off-axis sound' },
      { k:'notch', t:'check', l:'Notch the breakup (series notch)', show:s=> xoTS(s) && s.wCone!=='none', tip:'Blocks the woofer’s breakup peak' },
      { k:'nL', t:'num', l:'Notch coil Ln', u:'mH', min:0.02, max:3, step:0.01, show:s=> xoTS(s) && s.notch && s.wCone!=='none' && !xoAutoOn(s) }, { k:'nC', t:'num', l:'Notch capacitor Cn', u:'µF', min:0.1, max:100, step:0.01, show:s=> xoTS(s) && s.notch && s.wCone!=='none' && !xoAutoOn(s) }, { k:'nR', t:'num', l:'Notch resistor Rn', u:'Ω', min:0, max:50, step:0.1, show:s=> xoTS(s) && s.notch && s.wCone!=='none' && !xoAutoOn(s) },
      { k:'coil', t:'seg', l:'Coils', o:[['ideal','Ideal'],['air18','Air 18 AWG'],['air16','Air 16 AWG'],['air14','Air 14 AWG'],['iron18','Iron core']], show:xoTS, tip:'Thicker wire, less loss' }, { k:'caps', t:'seg', l:'Capacitors', o:[['ideal','Ideal'],['film','Film'],['np','Electrolytic (NP)']], show:xoTS, tip:'Film loses least' },
      { k:'zobInfo', t:'info', l:'' }, { k:'zob', t:'check', l:'Zobel on the woofer' },
      { k:'wofInfo', t:'info', l:'' }, { k:'wFs', t:'num', l:'Woofer Fs', u:'Hz', min:10, max:500, step:0.5, show:()=> false }, { k:'wQms', t:'num', l:'Woofer Qms', min:0.5, max:30, step:0.01, show:()=> false }, { k:'wQes', t:'num', l:'Woofer Qes', min:0.1, max:5, step:0.01, show:()=> false },
      { k:'wRe', t:'num', l:'Woofer Re', u:'Ω', min:0.1, max:256, step:0.01, show:()=> false }, { k:'wLe', t:'num', l:'Woofer Le', u:'mH', min:0, max:5, step:0.01, show:()=> false }, { k:'wSens', t:'num', l:'Woofer sensitivity', u:'dB', min:70, max:110, step:0.1, show:()=> false },
      { k:'wSd', t:'num', l:'Woofer cone area (0 = from the Library)', u:'cm²', min:0, max:3000, step:0.1, show:()=> false }, { k:'wXm', t:'num', l:'Woofer Xmax, one way (0 = from the Library)', u:'mm', min:0, max:60, step:0.05, show:()=> false }, { k:'wPe', t:'num', l:'Woofer rated power (0 = from the Library)', u:'W', min:0, max:5000, step:1, show:()=> false },
      { k:'wBox', t:'seg', l:'Woofer mounted', o:[['free','Infinite baffle'],['sealed','In the Sealed box']], show:s=> xoTS(s) && !flowLinked(), tip:'Sealed: uses the Sealed design’s box' },
      { k:'Wb', t:'num', l:'Baffle width (0 = none)', u:'mm', min:0, max:1000, step:1, show:s=> xoTS(s) && !flowLinkedW(), tip:'Bass drops up to 6 dB below 115 ÷ width (m)' },
      { k:'zAuto', t:'check', l:'Work out the acoustic offset', show:s=> !xoMeasTime(s), tip:'About 0.17 × cone diameter, less the horn' }, { k:'zOff', t:'num', l:'Woofer behind the tweeter (acoustic offset)', u:'mm', min:-400, max:200, step:1, show:s=> !s.zAuto && !xoMeasTime(s), tip:'Below zero with a horn' },
      { k:'bsInfo', t:'info', l:'' }, { k:'bscL', t:'num', l:'Baffle-step coil (0 = none)', u:'mH', min:0, max:20, step:0.01 }, { k:'bscR', t:'num', l:'Resistor across the coil', u:'Ω', min:0, max:50, step:0.1, show:s=> s.bscL > 0 } ],
      btn:[['fit','Fit the crossover to these drivers'],['built','Enter a crossover as built']] } ],
  compute(s){
    return xoModelCompute(s);
  },
  stats:(d,s)=>[['Filter', s.type+' '+xoWaysLabel(s), ''], ['Crossover', s.ways==4 ? s.f3+' / '+s.f2+' / '+s.f1 : s.ways==3 ? s.f2+' / '+s.f1 : s.f1, 'Hz'], ['Summed ripple', gFix(d.ripple,1), 'dB p-p', d.ripple > 3 ? 'warn' : 'good']].concat(xoWorst(d) ? [['Off target', gFix(Math.abs(xoWorst(d).d), 1), 'dB', Math.abs(xoWorst(d).d) > 3 ? 'warn' : 'good']] : []).concat(d.brkSup!=null ? [['Breakup down', gFix(d.brkSup, 0), 'dB', d.brkSup >= (s.wCone==='hard' ? 20 : 10) ? 'good' : d.brkSup >= (s.wCone==='hard' ? 12 : 6) ? 'warn' : 'bad']] : []).concat(d.model ? [[(d.amps || []).length ? 'Main amp lowest' : 'Lowest impedance', gFix(d.zMin,1)+' at '+gFix(d.zMinF,0), 'Ω / Hz', d.zMin < 3.2 ? 'warn' : 'good']] : [['Parts', d.parts, '']]),
  chart:(d0,s)=>{ const Q = d0.loud, d = Q ? Object.assign({}, d0, { w:Q.curves.w, t:Q.curves.t, m:Q.curves.m || null, u:Q.curves.u || null, w2:Q.curves.w2 || null, sum:Q.curves.sum, tolb:null }) : d0; return { fmin:20, fmax:20000, ymin:-30, ymax:6, curves:(Q ? [{ d:d0.sum, cls:'fq-raw' }] : []).concat([{ d:d.w, cls:'fq-woof' }]).concat(d.w2 ? [{ d:d.w2, cls:'fq-raw' }] : []).concat(d.m ? [{ d:d.m, cls:'fq-mid' }] : []).concat(d.u ? [{ d:d.u, cls:'fq-umid' }] : []).concat([{ d:d.t, cls:'fq-hf' }, { d:d.sum, cls:'fq-curve' }]).concat(d.tgt && !xoBuiltOn(s) ? [['w','woof'],['w2','raw'],['m','mid'],['u','umid'],['t','hf']].filter(q=> d.tgt[q[0]]).map(q=> ({ d:d.tgt[q[0]].filter(p=> p[1] > -30), cls:'fq-tgt tg-' + q[1] })) : []).concat(d.tolb ? [{ band:d.tolb, cls:'fq-band' }] : []),
    marks:[{ f:s.f1, l:'xo' }].concat(s.ways >= 3 ? [{ f:s.f2, l:'xo' }] : []).concat(s.ways==4 ? [{ f:s.f3, l:'xo' }] : []).concat(d.w2 ? [{ f:s.f5, l:'.5' }] : []), legend:[['var(--accent)','sum'],['var(--good)','woofer'],['var(--copper)','tweeter']].concat(d.tolb ? [['var(--accent)','band: parts ±5 %']] : []).concat(s.ways >= 3 ? [['var(--mid-c)', s.ways==4 ? 'midrange' : 'mid']] : []).concat(s.ways==4 ? [['#3b82c4','upper mid']] : []).concat(d.w2 ? [['var(--text-faint)','bass woofer']] : []).concat(d.tgt && !xoBuiltOn(s) && Object.keys(d.tgt).length ? [['var(--text-dim)','dashed: target']] : []).concat(Q ? [['var(--text-faint)','sum at small signal']] : []), title:(Q ? `At ${gFix(Q.P, 0)} W, ` : 'On-axis response, ') + (d.src ? d.src.k==='mixed' ? 'some drivers measured, the rest modelled' : d.src.l : 'modelled drivers') + ' (dB, woofer sensitivity = 0)' }; },
  svg(d, s){ // schematic (v0.388: each part's value sits inside its box, so no wire runs through a number; 3-way and up get one row per driver)
    const NB = xoBranches(d.net), stack = NB.length >= 3, sw = 58, sh = 44, gap = 66, val = p=> p.k==='L' ? fmtL(p.v) : p.k==='C' ? fmtC(p.v) : fmtR(p.v);
    const shunt = (cx, y, k, v, cls)=> `<line class="xs-w" x1="${cx}" y1="${y}" x2="${cx}" y2="${y+60}"/><line class="xs-w" x1="${cx}" y1="${y+60+sh}" x2="${cx}" y2="${y+170}"/><rect class="xs-p${cls||''}" x="${cx-sw/2}" y="${y+60}" width="${sw}" height="${sh}" rx="5"/><text class="xs-t" x="${cx}" y="${y+78}">${k}</text><text class="xs-v xs-in" x="${cx}" y="${y+93}">${v}</text>`;
    const series = (cx, y, k, v, cls, w)=>{ w = w || 40; return `<rect class="xs-p${cls||''}" x="${cx+2}" y="${y-10}" width="${w}" height="20" rx="4"/><text class="xs-t" x="${cx+2+w/2}" y="${y+4}">${k}</text><text class="xs-v" x="${cx+2+w/2}" y="${y-16}">${v}</text>`; };
    const col = (n, x0)=>{ let out = `<text class="xs-h" x="${x0}" y="22">${n.drv}${xoAmpSep(s, n.key) ? ' (own amp)' : ''}</text>`, y = 60, cx = x0, parts = ''; const pad = sw/2 - 12;
      n.parts.forEach((p, i)=>{ if(p.series){ parts += series(cx, y, p.k + (i+1), val(p)); cx += 50; } else { cx += pad; parts += shunt(cx, y, p.k + (i+1), val(p)); cx += gap - pad; } });
      if(n.pad){ parts += series(cx, y, 'Rs', fmtR(n.pad.Rs), ' xs-r'); cx += 50 + pad; parts += shunt(cx, y, 'Rp', fmtR(n.pad.Rp), ' xs-r'); cx += gap - pad; }
      if((n.key==='w' || n.half) && d.zob){ const zx = cx + sw/2, zh = 36;
        parts += `<line class="xs-w" x1="${zx}" y1="${y}" x2="${zx}" y2="${y+34}"/><rect class="xs-p xs-r" x="${zx-sw/2}" y="${y+34}" width="${sw}" height="${zh}" rx="5"/><line class="xs-w" x1="${zx}" y1="${y+34+zh}" x2="${zx}" y2="${y+88}"/><rect class="xs-p" x="${zx-sw/2}" y="${y+88}" width="${sw}" height="${zh}" rx="5"/><line class="xs-w" x1="${zx}" y1="${y+88+zh}" x2="${zx}" y2="${y+170}"/>`
          + `<text class="xs-t" x="${zx}" y="${y+48}">Rz</text><text class="xs-v xs-in" x="${zx}" y="${y+62}">${fmtR(d.zob.R)}</text><text class="xs-t" x="${zx}" y="${y+102}">Cz</text><text class="xs-v xs-in" x="${zx}" y="${y+116}">${fmtC(d.zob.C)}</text>`;
        cx = zx + sw/2 + 10; }
      if(n.key==='w' && d.notch){ parts += series(cx, y, 'Ln+Cn+Rn', 'trap across woofer ' + (d.notch.f/1000).toFixed(1) + ' kHz', ' xs-r', 56); cx += 66; }
      const dx = cx + 24; parts += `<line class="xs-w" x1="${dx}" y1="${y}" x2="${dx}" y2="${y+63}"/><line class="xs-w" x1="${dx}" y1="${y+107}" x2="${dx}" y2="${y+170}"/><circle class="xs-d" cx="${dx}" cy="${y+85}" r="22"/><text class="xs-t" x="${dx}" y="${y+89}">${n.key==='u' ? 'U' : n.key==='m' ? 'M' : n.drv[0]}</text>`;
      out += `<line class="xs-w xs-rail" x1="${x0-10}" y1="${y}" x2="${cx+50}" y2="${y}"/><line class="xs-w xs-rail" x1="${x0-10}" y1="${y+170}" x2="${cx+50}" y2="${y+170}"/>` + parts;   // the rails first, so every part is drawn over them
      return { out, end:cx + 50 }; };
    if(stack){ let W = 0; const rows = NB.map((c, i)=>{ const r = col(c, 20); W = Math.max(W, r.end + 20); return `<g transform="translate(0 ${i*250})">${r.out}</g>`; });
      return `<svg class="xs xs-stack" viewBox="-20 0 ${W + 20} ${NB.length*250 + 10}" preserveAspectRatio="xMidYMin meet"><text class="xs-v" x="-14" y="54" style="text-anchor:start">+ amp</text>${rows.join('')}</svg>`; }
    let x = 20; const cols = NB.map(c=>{ const r = col(c, x); x = Math.max(x + 260, r.end + 50); return r.out; });
    return `<svg class="xs" viewBox="-20 0 ${x} 260" preserveAspectRatio="xMidYMid meet"><text class="xs-v" x="-14" y="54" style="text-anchor:start">+ amp</text>${cols.join('')}</svg>`;
  },
  cut:(d,s)=>{ const r = [], fm = { L:fmtL, C:fmtC, R:fmtR };
    const row = (part, k, v, mult, loss)=>{ const sp = xoSplit(k, v); r.push({ part, qty:sp.length*(mult || 1), a:fm[k](xoStockV(k, v)), b:sp.map(x=> fm[k](x)).join(' + ') + (sp.length > 1 ? (k==='C' ? ' in parallel' : ' in series') : ''), thk:loss || '' }); };
    const coil = p=>{ const g = p.g || s.coil, dcr = xoCoilDcr(p, s); return p.r >= 0 && p.r !== null ? gFix(dcr, 2) + ' Ω DCR (set by you' + (XO_COILS[g] && g!=='ideal' ? ', ' + XO_COILS[g].l : '') + ')' : g && g!=='ideal' ? '≈ ' + gFix(dcr, 2) + ' Ω DCR (' + XO_COILS[g].l + ')' : 'ideal'; };
    const cap = p=> s.caps && s.caps!=='ideal' ? '≈ ' + gFix(xoLossy(p, s).esr, 2) + ' Ω ESR (' + XO_CAPS[s.caps].l + ')' : 'ideal';
    const nw = xoOwnN(s, 'w'); d.net.forEach(n=>{ const pn = xoPartNames(n.parts), N = n.n || 1, ea = N > 1 ? `, one for each of the ${N}` : ''; n.parts.forEach((p, i)=> row(`${n.drv} ${pn[i]} (${n.circ ? 'wired by hand' : p.series ? 'series' : 'parallel'}${ea})`, p.k, p.v, N, p.k==='L' ? coil(p) : p.k==='C' ? cap(p) : ''));
      if(n.pad){ row(n.drv+` L-pad Rs (series${ea})`, 'R', n.pad.Rs, N); row(n.drv+` L-pad Rp (parallel${ea})`, 'R', n.pad.Rp, N); } });
    if(d.notch){ row(`Woofer notch Rn (Ln, Cn and Rn in series, wired across the woofer: ${(d.notch.f/1000).toFixed(1)} kHz)`, 'R', d.notch.R, nw); row('Woofer notch Ln', 'L', d.notch.L, nw); row('Woofer notch Cn', 'C', d.notch.C, nw); }
    if(d.zob){ const zq = (d.net.some(n=> n.half) ? 2 : 1)*nw; row('Zobel Rz', 'R', d.zob.R, zq); row('Zobel Cz', 'C', d.zob.C, zq); }
    if(s.bscL > 0 && !xoSeries(s) && xoConOf(s, 'W')!=='none' && !(d.net[0] && d.net[0].circ)){ row('Baffle-step coil (in series with the woofer)', 'L', s.bscL/1000, nw, coil({ k:'L', v:xoStockV('L', s.bscL/1000) })); if(s.bscR > 0) row('Baffle-step resistor (across the coil)', 'R', s.bscR, nw); } return r; },
  cutHead:['Part','Qty','Value','Buy (common values)','Loss'],
  notes(d,s){ const n = [];
    if(d.loud) d.loud.drv.forEach(q=>{ const hot = q.dT > 180, far = q.Xm > 0 && q.x > q.Xm*1.15; if(hot || far) n.push(['warn', `At ${gFix(d.loud.P, 0)} W the ${q.n.toLowerCase()} ${far ? `moves ${gFix(q.x, 1)} mm at ${Math.round(q.f)} Hz, past its ${gFix(q.Xm, 1)} mm` : ''}${hot && far ? ', and ' : ''}${hot ? `its coil gets ${Math.round(q.dT)} °C hotter` : ''}. Tap the AMP to set less power${far && q.f < 60 ? ' or add a high-pass' : ''}.`]); });
    [['w','woofer'],['m','midrange'],['u','upper mid'],['t','tweeter']].forEach(([k, nm])=>{ if((k==='m' && s.ways < 3) || (k==='u' && s.ways!=4)) return; const N = xoCopies(s, k); if(N < 2) return; const sh = xoShare(s, k);
      n.push(['', sh ? `${N} ${nm}s share one filter, wired in ${WIRE_NM[sh]}: it is worked out for ${sh==='series' ? N + ' ×' : sh==='sp' ? '1 ×' : '1/' + N + ' of'} one ${nm}'s impedance.` : `${N} ${nm}s, each with its own copy of the filter, all in parallel at the amplifier: that band draws ${N} times the current.` + (d.model ? '' : ' Plain resistors and measured files show each band at one driver\'s level.')]); });
    { const sp = xoAmpKeys(s).filter(k=> xoAmpSep(s, k)); if(sp.length) n.push(['', sp.map(k=>{ const q = (d.net.find(x=> x.key===k) || {}).drv || k, a = (d.amps || []).find(x=> x.k===k); return `The ${q.toLowerCase()} has its own amp channel${a ? ` and shows it ${a.z.toFixed(1)} Ω at its lowest (${a.f.toFixed(0)} Hz)` : ''}.`; }).join(' ') + ' The levels here assume every channel has the same gain, and the filter parts stay between amp and driver.']); }
    if(xoSeries(s)){ const pw = (d.net.find(x=> x.key==='w') || { parts:[{ v:0 }] }).parts[0], pt = (d.net.find(x=> x.key==='t') || { parts:[{ v:0 }] }).parts[0]; n.push(['', `Series wiring: amplifier + → woofer with ${fmtC(xoStockV('C', pw.v))} across it → tweeter with ${fmtL(xoStockV('L', pt.v))} across it → amplifier −. One current runs through both. 1st order (6 dB per octave); Zobel, notch and baffle-step parts are not modelled in series.`]); }
    if(d.brkSup!=null){ const hard = s.wCone==='hard', need = hard ? 20 : 10, sup = d.brkSup, lo = Math.max(1000, Math.round(s.wBrk/3.2/50)*50);
      if(sup < need) n.push([sup < need - 8 ? 'bad' : 'warn', `The woofer's cone breakup (+${s.wBrkDb} dB at ${(s.wBrk/1000).toFixed(1)} kHz) is only ${sup.toFixed(0)} dB below the music. ${hard ? 'A metal or ceramic cone rings audibly unless its breakup is 20 dB or more down' : 'Keep a paper or plastic cone\'s breakup 10 dB or more down'} (Zaph's measure).`,
        !s.notch ? [`Add a notch at ${(s.wBrk/1000).toFixed(1)} kHz`, o=>{ o.notch = true; o.fitSig = ''; xoNotchFit(o); }] : null, s.type!=='LR4' ? ['Use 4th-order slopes (LR4)', o=>{ o.type = 'LR4'; o.invT = false; }] : null, s.f1 > lo*1.05 && s.ways==2 ? [`Lower the crossover to ${lo} Hz`, o=>{ o.f1 = lo; }] : null]);
      else n.push(['', `Cone breakup (${(s.wBrk/1000).toFixed(1)} kHz) sits ${sup.toFixed(0)} dB below the music${s.notch ? ', with the notch' : ''}: inside the ${need} dB a ${hard ? 'metal' : 'soft'} cone needs.`]); }
    if(xoTS(s) && s.tFs > 0){ const need = { BW2:2.5, LR2:2.5, BW3:2.2, LR4:2.0 }[s.type] || 2.2, r = s.f1/s.tFs, up = Math.min(8000, Math.ceil(need*s.tFs/50)*50);
      if(r < need && !(s.twMin > 0 && s.f1 < s.twMin)) n.push(['warn', `The tweeter crossover (${s.f1} Hz) is only ${r.toFixed(1)} × the tweeter's resonance (${s.tFs} Hz): a ${s.type} high-pass wants ${need} × or more, or the tweeter rings and works hard near its Fs.`, [`Move the crossover up to ${up} Hz (${need} × Fs)`, o=>{ o.f1 = up; }]]); }
    if(s.twMin > 0){ if(s.f1 < s.twMin) n.push(['bad', `The tweeter crossover (${s.f1} Hz) is below the tweeter's lowest safe crossover (${s.twMin} Hz): it will be driven too hard and distort or fail.`, [`Raise the crossover to ${Math.min(8000, Math.ceil(s.twMin/10)*10)} Hz`, o=>{ o.f1 = Math.min(8000, Math.ceil(o.twMin/10)*10); }]]); else n.push(['', `Tweeter crossover ${s.f1} Hz is above its lowest safe crossover (${s.twMin} Hz).`]); }
    if(xoHalf(s)){ const fb = xoStepF(s), o1 = xoHOrd(s)===1;
      n.push(['', `${xoFlowW(s)}-way: both woofers play the bass, and the bass woofer has a low-pass of its own at ${s.f5} Hz (${o1 ? '1st order, one coil' : '2nd order, a coil and a capacitor'}). Together they lift the bass by up to 6 dB, which makes up for the baffle step${fb ? ` (${fb} Hz for this front)` : ''}. Two woofers in parallel halve the load the amplifier sees.`, !flowLinked() && fb && Math.abs(s.f5 - fb) > 5 ? [`Set it to the baffle step (${fb} Hz)`, o=>{ o.f5 = fb; }] : null]);
      if(s.bscL > 0) n.push(['warn', 'A baffle-step coil and the 2.5-way bass woofer both make up for the baffle step: together they overdo it.', ['Remove the baffle-step coil', o=>{ o.bscL = 0; o.bscR = 0; }]]); }
    if(s.bscL > 0 && !xoSeries(s) && xoConOf(s, 'W')!=='none' && !(d.net[0] && d.net[0].circ)) n.push(['', `Baffle-step network: a ${s.bscL} mH coil with ${s.bscR} Ω across it, in series with the woofer ahead of the low-pass. It is in the graph and the parts list.`]);
    if(d.ripple > 3){ const pol = xoConKey(s).length || xoBuiltOn(s) ? null : xoPolar(s), idl = xoConKey(s).length ? 0 : xoIdeal(s); n.push(['warn', `The sum ripples ${d.ripple.toFixed(1)} dB.` + (pol ? ` On these slopes the ${pol.n} should be wired the other way round.` : idl > 2.5 ? ` Even perfect drivers would ripple ${idl.toFixed(1)} dB on these slopes${s.ways >= 3 ? ', because the crossover points are too close together' : ''}.` : ''), pol ? [`${pol.set.invT===true && pol.n==='tweeter' ? 'Invert' : 'Flip'} the ${pol.n}`, o=>{ Object.assign(o, pol.set); }] : null]); }
    const midChk = (c, lo, hi, nm, fix)=>{ if(!c) return; const pk = Math.max(...c.filter(p=> p[0] > lo && p[0] < hi).map(p=> p[1])); if(pk > 1) n.push(['warn',`The ${nm}'s two filters load each other and peak +${pk.toFixed(1)} dB inside its band. Widen the gap between the crossovers or use a padded / impedance-compensated ${nm} section.`, hi/lo < 3 ? ['Widen the gap to 3 : 1', fix] : null]); else if(hi/lo < 3) n.push(['warn',`The ${nm} band is under ~1.5 octaves wide; the filters interact. Keep the crossovers at least 3:1 apart.`, ['Widen the gap to 3 : 1', fix]]); };
    if(s.ways==3) midChk(d.m, s.f2, s.f1, 'mid', o=>{ o.f2 = Math.max(80, Math.round(o.f1/3/5)*5); });
    if(s.ways==4){ midChk(d.m, s.f3, s.f2, 'midrange', o=>{ o.f3 = Math.max(40, Math.round(o.f2/3/5)*5); }); midChk(d.u, s.f2, s.f1, 'upper mid', o=>{ o.f2 = Math.max(80, Math.round(o.f1/3/5)*5); if(o.f3*2.4 > o.f2) o.f3 = Math.max(40, Math.round(o.f2/3/5)*5); }); }
    if(s.offFit && !xoSeries(s) && !xoBuiltOn(s) && window.lsdOffFit){ const r = lsdOffFit.report(s); n.push(['', r ? `Fitted for the room too: uneven by ${r.on.toFixed(1)} dB straight ahead, ${r.lw.toFixed(1)} dB over the listening window and ${r.pir.toFixed(1)} dB in the room (rms).` : `Fitted straight ahead only for now. ${lsdOffFit.why} Then the fit can hear the room too.`]); }
    if(d.model){ if(xoBuiltOn(s)) n.push(['', `Crossover as built: the parts are used exactly as typed. The sum ripples ${d.ripple.toFixed(1)} dB peak-to-peak through the crossover.`]); else { const W = xoWorst(d), sl = xoSeries(s) ? '1st order' : s.type, far = W && Math.abs(W.d) > 3, base = `Fitted to the ${d.src.k==='mixed' ? 'drivers (' + d.src.l + ')' : d.src.l} so that each driver's output, not the filter alone, is ${sl}.`;
        if(d.moved) n.push(['warn', `The drivers' load has changed since these parts were fitted: the woofer is now ${+(+d.D.w.Re).toFixed(2)} Ω. Your parts are kept as they were, because "Fit the parts again after every change" is off.`, ['Fit the parts again', o=>{ xoFit(o); o.fitSig = xoSig(o); }]]);
        if(!d.fitted) n.push(['warn', `The crossover changed after these parts were fitted, so they no longer give ${sl} at ${s.f1} Hz.`, ['Fit the parts again', o=>{ xoFit(o); o.fitSig = xoSig(o); }]]);
        else if(far) n.push(['warn', `${base} The ${W.n} still ends up ${Math.abs(W.d).toFixed(0)} dB ${W.d > 0 ? 'above' : 'below'} its target at ${xoHzL(W.f)}: these drivers do not reach ${sl} there with this filter. The sum ripples ${d.ripple.toFixed(1)} dB.`, ['Look for a crossover point that fits better', o=>{ xoSeek(o, W); }]]);
        else n.push(['', `${base} The largest miss is ${W ? Math.abs(W.d).toFixed(1) + ' dB, on the ' + W.n + ' at ' + xoHzL(W.f) : 'none'}; the sum ripples ${d.ripple.toFixed(1)} dB (baffle step ${s.bscL > 0 ? 'compensated' : 'left in'}).`]); }
      if(d.zMin < 3.2) n.push(['warn', `The amplifier sees ${d.zMin.toFixed(1)} Ω at ${d.zMinF.toFixed(0)} Hz: below 3.2 Ω many amplifiers run hot.` + (xoHalf(s) ? ' Two woofers in parallel are a 4 Ω speaker at best: use an amplifier rated for 4 Ω, or 8 Ω woofers.' : '')]);
      const file = xoKeys(s).some(k=> XO_MZ[k].some(q=> measById(MEAS.assign[q])));
      if(!s.meas && file) n.push(['warn', 'You have measurement files picked for these drivers, but the crossover is fitted to the modelled ones.', ['Use the measured drivers', o=>{ o.meas = true; }]]);
      else if(s.meas && !file) n.push(['warn', 'No measurement files are picked yet, so the drivers are still modelled. Choose an impedance and a response for each driver.', ['Open My measurements', ()=> openOvl('meas'), { nav:true }]]);
      if(d.src.k!=='measured') n.push(['info', 'Modelled from the drivers\' Thiele/Small data: voice-coil resistance and lossy inductance, the resonance peak, cone output from the current drawn, cone breakup, sensitivity, the front\'s own diffraction and the acoustic offset. A real driver differs by a few dB, so measure the built speaker and use those files before you buy the final parts.']); }
    return n; },
  maths:(d,s)=>`${xoSeries(s) ? '<div class="mth"><h4>Series crossover (1st order)</h4><div class="formula">Z₁ = Z<sub>w</sub> ∥ Z<sub>C</sub>,  Z₂ = Z<sub>t</sub> ∥ Z<sub>L</sub>,  V<sub>w</sub> = Z₁ ÷ (Z₁ + Z₂),  V<sub>t</sub> = Z₂ ÷ (Z₁ + Z₂)</div><p>The two drivers share one current. C = 1 ÷ (2π·f·R<sub>w</sub>) across the woofer and L = R<sub>t</sub> ÷ (2π·f) across the tweeter, with R = 1.25 × Re. With equal resistive loads the input impedance is the constant R and V<sub>w</sub> + V<sub>t</sub> = 1; with real drivers the network is solved with each driver\'s own impedance, so the drivers load each other.</p></div>' : ''}<div class="mth"><h4>The acoustic target</h4><div class="formula">|driver × filter| = |H(f)| × the woofer's own bass end × the front's baffle response
BW2: 1/(s²+√2s+1)   LR2: 1/(s+1)²
BW3: 1/(s³+2s²+2s+1) LR4: 1/(s²+√2s+1)²   (s = j·f/fc, inverted for a high-pass)</div><p>H(f) is the slope you pick. It is what the microphone would show, so the driver's own roll-off counts toward it and the filter supplies the rest. The driver is ${d.src ? d.src.k==='mixed' ? 'part measured, part modelled: ' + d.src.l : d.src.k : 'modelled'} here. The parts come from a search over the whole network and never from a table of values.</p></div>
    <div class="mth"><h4>Bands by ways (v3.62)</h4><div class="formula">2-way:   woofer LP f1 · tweeter HP f1
2.5-way: + bass woofer = its own LP at f5, 1st or 2nd order
3-way:   woofer LP f2 · mid HP f2 × LP f1 · tweeter HP f1
3.5-way: the 3-way + a bass woofer (its own LP at f5)
4-way:   woofer LP f3 · midrange HP f3 × LP f2 · upper mid HP f2 × LP f1 · tweeter HP f1${s.ways==4 ? `
now:     f3 = ${s.f3} Hz, f2 = ${s.f2} Hz, f1 = ${s.f1} Hz` : ''}</div><p>Each band is a real ladder into its driver's modelled impedance, so a mid's high- and low-pass load each other. The fit scales every part (and the level cuts) so each band follows its target slopes and the sum stays flat through every crossover. Keep neighbouring crossovers at least about 3 : 1 apart.</p></div>
    <div class="mth"><h4>L-pad and Zobel</h4><div class="formula">k = 10^(−dB/20),  Rs = R(1−k),  Rp = R·k/(1−k)
Zobel: Rz = Re,  Cz = Le / Re² = ${d.zob ? fmtC(d.zob.C) : '—'}  (Re = DC resistance, not the nominal impedance)</div></div>`,
  guide:`<ul><li><b>Series wiring</b> (2-way, 1st order): open the woofer\'s or tweeter\'s Xover row and set Wiring to Series. It is one setting for both. The woofer has a capacitor across it, the tweeter a coil across it, and they are chained, so one current runs through both. The Filter choice and the drawing board do not apply to it. Zobel, notch and baffle-step parts are not modelled in series.</li><li><b>The drawing</b> (v0.388): each part shows its value inside its box; from 3-way up each driver's network has its own row (scroll if it runs past the window).</li><li><b>Midrange, upper midrange and tweeter</b> (v3.83): the same settings also open in the speaker's Type & Elements step, so you can set them without leaving the speaker.</li><li><b>LR4</b> is the usual choice: flat sum, in-phase drivers, steep slopes that protect the tweeter.</li><li>Cross the tweeter at least an octave above its resonance.</li><li>Use an L-pad to bring a more sensitive tweeter down to the woofer's level.</li><li><b>The slope is acoustic</b> (v0.450): LR4 means the driver and its filter together roll off as LR4. The graph shows each driver's target as a dashed line of its own colour, and <b>Off target</b> says how far the worst one is from it. The parts are fitted to do that whenever something changes.</li><li><b>Fit the crossover to these drivers</b> does it by hand when <b>Fit the parts again after every change</b> is off.</li><li><b>Measured drivers</b>: pick an impedance and a response for each driver in <b>My measurements</b>. The crossover then fits to those; a driver without files stays modelled, and the title of the graph says which it is.</li></ul>`,
  tests:[ ['Crossover: the ladder the fit starts from is LR2 into 8 Ω at 2 kHz', ()=>{ const p = xoParts('LR2', 2000, 8, false); return Math.abs(p[0].v*1e3-1.2732)<0.001 && Math.abs(p[1].v*1e6-4.9736)<0.001 ? '' : fmtL(p[0].v)+', '+fmtC(p[1].v); }],
          ['Crossover: LR4 through ideal drivers sums flat', ()=>{ const v = gLog(100, 20000, 60).map(f=> gDb(cAbs(cAdd(xoH('LR4', f, 2000, false), xoH('LR4', f, 2000, true))))); return Math.max(...v.map(Math.abs)) < 0.01 ? '' : Math.max(...v.map(Math.abs)).toFixed(3) + ' dB'; }] ],
};

// ---------------- ROOM ----------------
// ---------------- ROOM ACOUSTICS ----------------
// Sources: EBU Tech 3276 and ITU-R BS.1116-3 (room ratios, RT60 target, early reflections, listening layout),
// Sabine / Eyring and critical distance (Kuttruff), image-source reflections, Bonello (JAES 1981),
// Welti (AES 8748, multiple subwoofers), Cox (porous absorber depth), absorption data from
// published tables (acoustic.ua compilation, pyroomacoustics database).
const RA_BANDS = [125,250,500,1000,2000,4000];
const RA_MAT = {
  conc:['Concrete / brick (sealed)', [.01,.01,.02,.02,.02,.05]],
  plaster:['Plasterboard on studs', [.30,.12,.08,.06,.06,.05]],
  woodj:['Timber floor on joists', [.15,.11,.10,.07,.06,.07]],
  parquet:['Parquet on concrete', [.04,.04,.07,.06,.06,.07]],
  carpetThin:['Thin carpet on concrete', [.02,.06,.14,.37,.60,.65]],
  carpetThick:['Thick carpet on underlay', [.15,.25,.50,.60,.70,.70]],
  glass:['Window glass', [.35,.25,.18,.12,.07,.04]],
  curtain:['Heavy curtains (draped)', [.30,.45,.65,.56,.59,.71]],
  sofa:['Upholstered sofa / chairs', [.70,.76,.81,.84,.84,.81]],
  mw50:['50 mm mineral wool panel', [.17,.45,.80,.89,.97,.94]],
  mw100:['100 mm mineral wool panel', [.43,.86,1.0,1.0,1.0,1.0]],
  mw50g50:['50 mm panel + 50 mm gap (≈ 100 mm panel)', [.43,.86,1.0,1.0,1.0,1.0]],   // Cox: spacing off the wall performs about like the thicker panel
};
const RA_PANEL_T = { mw50:0.05, mw100:0.10, mw50g50:0.10 };
const raOpts = keys=> keys.map(k=> [k, RA_MAT[k][0]]);
// Sabine and Eyring per octave band from a list of [area m², material key]
function raRT(V, parts){
  const S = parts.reduce((a,p)=> a + p[0], 0);
  return RA_BANDS.map((f,i)=>{ const A = parts.reduce((a,p)=> a + p[0]*RA_MAT[p[1]][1][i], 0), am = Math.min(0.99, A/S);
    return { f, A, am, sab:0.161*V/A, eyr:0.161*V/(-S*Math.log(1-am)) }; });
}
// EBU Tech 3276 / ITU-R BS.1116 room-ratio rule
function raRatio(L, W, H){
  const l = Math.max(L, W), w = Math.min(L, W), h = H;
  const ok1 = 1.1*w/h <= l/h + 1e-9 && l/h <= 4.5*w/h - 4 + 1e-9, ok2 = l < 3*h && w < 3*h;
  const near = [[l/w,'length / width'],[l/h,'length / height'],[w/h,'width / height']].filter(([r])=> Math.abs(r - Math.round(r)) <= 0.05*Math.round(r));
  return { ok: ok1 && ok2, ok1, ok2, near, l, w, h };
}
// mirror-image first reflection of src off one plane to rcv
function raReflect(src, rcv, axis, plane){
  const img = src.slice(); img[axis] = 2*plane - src[axis];
  const dist = (a,b)=> Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
  const rd = dist(src, rcv), rr = dist(img, rcv), dl = rr - rd;
  const t = (plane - img[axis])/(rcv[axis] - img[axis]);
  const pt = [0,1,2].map(k=> img[k] + t*(rcv[k] - img[k]));
  return { rd, rr, dl, ms:dl/GC*1000, geo:20*Math.log10(rd/rr), f1:GC/(2*dl), pt };
}
// Bonello: first 48 modes per third octave; counts must not fall, and bands under 5 modes must not hold coincident modes
function raBonello(modes){
  const first = modes.filter(m=> m.f < 200), top = 200;   // modes counted up to 200 Hz
  const cs = [16,20,25,31.5,40,50,63,80,100,125,160,200,250,315,400], out = [];
  cs.forEach(c=>{ const lo = c/Math.pow(2,1/6), hi = c*Math.pow(2,1/6); if(lo > top) return; const inb = first.filter(m=> m.f>=lo && m.f<hi); let coin = false; for(let i=1;i<inb.length;i++) if(inb[i].f - inb[i-1].f < 0.05*inb[i].f) coin = true; out.push({ c, n:inb.length, coin }); });
  const used = out.slice(out.findIndex(b=> b.n>0));
  const rising = used.every((b,i)=> i===0 || b.n >= used[i-1].n), coinBad = used.filter(b=> b.n<5 && b.coin).map(b=> b.c);
  return { bands:used, rising, coinBad, ok: rising && !coinBad.length };
}
function raModes(s, fmax){
  const m = [];
  const ma = Math.ceil(2*s.L*fmax/GC), mb = Math.ceil(2*s.Wd*fmax/GC), mc = Math.ceil(2*s.Ht*fmax/GC);
  for(let a=0;a<=ma;a++) for(let b=0;b<=mb;b++) for(let c=0;c<=mc;c++){ if(!a&&!b&&!c) continue; const f = (GC/2)*Math.sqrt(Math.pow(a/s.L,2)+Math.pow(b/s.Wd,2)+Math.pow(c/s.Ht,2)); if(f < fmax) m.push({ n:[a,b,c], f, kind:[a,b,c].filter(Boolean).length }); }
  return m.sort((x,y)=> x.f-y.f);
}
// modal sum at rcv from in-phase sources (x across, y from front wall, z up)
// modal sum at a receiver; each source is [x, y, z] with an optional delay (s) and gain as 4th / 5th values
function raModalCx(s, modes, srcs, rcv, T, fs){
  if(s.place==='out') return raOpenCx(srcs, rcv, fs);   // v0.535 outdoors: no walls and no ceiling
  const psi = (m, p)=> Math.cos(m.n[0]*Math.PI*p[1]/s.L)*Math.cos(m.n[1]*Math.PI*p[0]/s.Wd)*Math.cos(m.n[2]*Math.PI*p[2]/s.Ht);
  const Tf = typeof T==='function' ? T : ()=> T;
  const pre = modes.map(m=> ({ wn:2*Math.PI*m.f, kr:psi(m, rcv)*Math.pow(2, m.kind), ks:srcs.map(p=> psi(m, p)) }));
  pre.forEach(q=>{ q.Q = q.wn*Tf(q.wn/(2*Math.PI))/13.8; });
  return fs.map(f=>{ const w = 2*Math.PI*f; let RE = 0, IM = 0;
    srcs.forEach((p, si)=>{ let re = -1/(w*w), im = 0;
      pre.forEach(q=>{ const dr = q.wn*q.wn - w*w, di = w*q.wn/q.Q, dd = dr*dr + di*di, k = q.ks[si]*q.kr; re += k*dr/dd; im -= k*di/dd; });
      const tau = p[3] || 0, g = p[4]===undefined ? 1 : p[4], c = Math.cos(w*tau), sn = Math.sin(w*tau);
      RE += g*(re*c + im*sn); IM += g*(im*c - re*sn); });
    return [RE, IM]; });
}
// open ground: each source straight to the ear, and off the ground
function raOpenCx(srcs, rcv, fs){ return fs.map(f=>{ let RE = 0, IM = 0; const w = 2*Math.PI*f; srcs.forEach(p=> [p[2], -p[2]].forEach(z=>{ const r = Math.max(0.1, Math.hypot(p[0]-rcv[0], p[1]-rcv[1], z-rcv[2])), a = -w*(r/GC + (p[3] || 0)), g = (p[4]===undefined ? 1 : p[4])/r; RE += g*Math.cos(a); IM += g*Math.sin(a); })); return [RE, IM]; }); }
function raModal(s, modes, srcs, rcv, T, fs){ return raModalCx(s, modes, srcs, rcv, T, fs).map(c=> gDb(Math.hypot(c[0], c[1]))); }
// subwoofer spots the optimiser can choose from: the four corners and the four wall midpoints, near the floor
const RA_SUBNAMES = ['front-left corner','front-right corner','back-left corner','back-right corner','front wall middle','back wall middle','left wall middle','right wall middle'];
function raSubPos(s){ const z = 0.3, e = 0.25; return [[e,e,z],[s.Wd-e,e,z],[e,s.L-e,z],[s.Wd-e,s.L-e,z],[s.Wd/2,e,z],[s.Wd/2,s.L-e,z],[e,s.L/2,z],[s.Wd-e,s.L/2,z]]; }
// "ids|delays", e.g. "4,5|0,2.5": subs at the front and back wall middles, the second 2.5 ms late
function raParseSubs(s){ const [a, b] = String(s.subCfg||'').split('|'), P = raSubPos(s), dl = (b||'').split(',').map(Number); return (a||'').split(',').filter(x=> x!=='').map(Number).filter(i=> i>=0 && i<8).map((i, k)=> [P[i][0], P[i][1], P[i][2], (isFinite(dl[k]) ? dl[k] : 0)/1000]); }
function raSubText(s){ const [a, b] = String(s.subCfg||'').split('|'), dl = (b||'').split(',').map(Number); return (a||'').split(',').filter(x=> x!=='').map((i, k)=> RA_SUBNAMES[+i] + (dl[k] ? ` (+${dl[k]} ms)` : '')).join(', '); }
// listening seats: one, a row of three, or two rows of three
function raLisX(s){ return Math.min(s.Wd - 0.3, Math.max(0.3, s.Wd/2 + (+s.lisX || 0))); }
function raSeats(s){ const c = [raLisX(s), s.lisY, s.lisZ], g = s.seatGap, rows = s.seats >= 6 ? [0, s.rowGap] : [0], xs = s.seats >= 3 ? [-g, 0, g] : [0];
  const out = []; rows.forEach(dy=> xs.forEach(dx=> out.push([Math.min(s.Wd - 0.2, Math.max(0.2, c[0] + dx)), Math.min(s.L - 0.2, c[1] + dy), c[2]]))); return out; }
// mean over frequency of the spread (standard deviation, dB) across seats: Welti's mean spatial variance, as a deviation
function raMsv(levels){ const nf = levels[0].length; let tot = 0; for(let i=0;i<nf;i++) tot += raStd(levels.map(L=> L[i])); return tot/nf; }
// v0.453 volume and surface areas of the room's real shape
function raShape(s){ const L = s.L, W = s.Wd, H = s.Ht, k = s.shape || 'rect'; if(k==='l'){ const f = L*W - Math.min(s.cutW, W - 0.8)*Math.min(s.cutL, L - 0.8); return { V:f*H, floor:f, ceil:f, walls:2*(L + W)*H }; }
  if(k==='slopeW' || k==='slopeL'){ const h = (H + s.Ht2)/2, d = Math.abs(s.Ht2 - H), run = k==='slopeW' ? W : L, across = k==='slopeW' ? L : W; return { V:L*W*h, floor:L*W, ceil:across*Math.hypot(run, d), walls:2*run*h + across*(H + s.Ht2) }; } return { V:L*W*H, floor:L*W, ceil:L*W, walls:2*(L + W)*H }; }
// v0.535 how far the speakers and the seat can go in this room; outdoors has no walls
function raMax(s){ const o = s.place==='out', r = v=> Math.floor(v*20 + 1e-6)/20; return { spkY:o ? 5 : r(s.L - 0.3), spkX:o ? 6 : r(s.Wd - 0.2), lisY:o ? 14 : r(s.L - 0.2), lisX:o ? 3 : r(s.Wd/2 - 0.3), spkZ:o ? 2 : r(s.Ht - 0.1), lisZ:o ? 1.6 : r(s.Ht - 0.1) }; }
function raFit(s){ const m = raMax(s); Object.keys(m).forEach(k=>{ if(+s[k] > m[k]) s[k] = m[k]; }); if(+s.lisX < -m.lisX) s.lisX = -m.lisX; return s; }
function raInRoom(s, p){ return !(window.lsdRoom && s.shape && s.shape!=='rect') || rmTop(lsdRoom.R0(s), p[0], p[1]) > p[2]; }
// a sub meant for the missing corner stands beside the step instead
function raKeepIn(s, p){ if(s.shape!=='l' || raInRoom(s, p)) return p; const q = p.slice(), w = Math.min(s.cutW, s.Wd - 0.8); q[0] = s.cutSide!=='left' ? s.Wd - w - 0.25 : w + 0.25; return q; }
function raSources(s){ return raSources0(s).map(p=> raKeepIn(s, p)); }
function raSources0(s){
  const L = [s.Wd/2 - s.spkX/2, s.spkY, s.spkZ], R = [s.Wd/2 + s.spkX/2, s.spkY, s.spkZ], z = 0.3, e = 0.25;
  if(s.bass==='opt'){ const o = raParseSubs(s); if(o.length) return o; }
  return { stereo:[L, R], own:[[Math.max(0.15, Math.min(s.Wd - 0.15, +s.subX || 0.5)), Math.max(0.15, Math.min(s.L - 0.15, +s.subY || 0.4)), z]], sub1:[[e, e, z]], sub2:[[s.Wd/2, e, z], [s.Wd/2, s.L-e, z]], sub4:[[s.Wd/2, e, z], [s.Wd/2, s.L-e, z], [e, s.L/2, z], [s.Wd-e, s.L/2, z]] }[s.bass] || [L, R];
}
// search sub positions and delays for the most even bass across the seats (one seat: a row of three around it is used)
function raOptimise(s, T, X){
  const seats = s.seats > 1 ? raSeats(s) : raSeats(Object.assign({}, s, { seats:3 })), fs = gLog(20, 120, 36), modes = raModes(s, 300), P = raSubPos(s);
  const H = X ? X.H : P.map(p=> seats.map(r=> raModalCx(s, modes, [p], r, T, fs))), DL = [0, 2.5, 5, 7.5, 10];
  const score = (ids, dls)=>{ let tot = 0, lvl = 0; for(let i=0;i<fs.length;i++){ const w = 2*Math.PI*fs[i], L = seats.map((_, si)=>{ let re = 0, im = 0; ids.forEach((c, k)=>{ const h = H[c][si][i], tau = dls[k]/1000, co = Math.cos(w*tau), sn = Math.sin(w*tau); re += h[0]*co + h[1]*sn; im += h[1]*co - h[0]*sn; }); return gDb(Math.hypot(re, im)/ids.length); }); tot += raStd(L); lvl += L.reduce((a, b)=> a + b, 0)/L.length; } return { msv:tot/fs.length, lvl:lvl/fs.length }; };
  const ref = score([0], [0]);
  let best = null;
  const tryCfg = (ids)=>{ const n = ids.length, combos = []; const rec = (k, cur)=>{ if(k===n){ combos.push(cur.slice()); return; } (k===0 ? [0] : DL).forEach(d=>{ cur.push(d); rec(k+1, cur); cur.pop(); }); }; rec(0, []);
    combos.forEach(dls=>{ const r = score(ids, dls), pen = Math.max(0, ref.lvl - 6 - r.lvl)*0.5, sc = r.msv + pen; if(!best || sc < best.sc - 1e-9) best = { sc, msv:r.msv, ids:ids.slice(), dls }; }); };
  for(let a=0;a<8;a++){ tryCfg([a]); for(let b=a+1;b<8;b++){ tryCfg([a,b]); for(let c=b+1;c<8;c++){ tryCfg([a,b,c]); for(let d=c+1;d<8;d++) tryCfg([a,b,c,d]); } } }
  // the setup before optimising, scored the same way
  const cur = raSources(s), H0 = X ? X.H0 : seats.map(r=> raModalCx(s, modes, cur, r, T, fs)), before = (()=>{ let t = 0; for(let i=0;i<fs.length;i++) t += raStd(H0.map(h=> gDb(Math.hypot(h[i][0], h[i][1])))); return t/fs.length; })();
  s.bass = 'opt'; s.subCfg = best.ids.join(',') + '|' + best.dls.join(',');
  return { cfg:s.subCfg, score:best.msv, before, seats:seats.length };
}
const raStd = a=>{ const m = a.reduce((x,y)=>x+y,0)/a.length; return Math.sqrt(a.reduce((x,y)=> x+(y-m)*(y-m), 0)/a.length); };
/* v0.518 where the speaker stands: one choice, kept with the room, that the room, the horns and the crossover follow.
   '' = not set: everything is worked out as before. */
