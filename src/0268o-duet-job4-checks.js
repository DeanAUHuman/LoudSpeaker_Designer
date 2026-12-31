/* checks written by Claude Duet, 30 Dec 2026, for AUDIO's job 4 (two older faults) */
(() => {

tAdd('Maths','duet.xogaps','A woofer without Vas or Qes (open baffle, line) gives the crossover its own Library sensitivity and resistance, not the ones of the driver before: 97 dB and 5.3 ohm, 6.4 ohm from 8 ohm nominal, 96.3 dB worked out from BL and Mms, +6.0 dB and half the ohms for two in parallel', ()=>{
  // hand-worked: SPL 97 dB at 8 ohm nominal is 97 + 10 log(8/8) = 97.0 dB at 2.83 V; Re from Znom 8 / 1.25 = 6.4 ohm.
  // BL 14.1, Mms 60 g, Fs 51, Re 5.3, Sd 543.3 cm2: Qes = 2pi*51*0.060*5.3/14.1^2 = 0.5126; Cms = 1/((2pi*51)^2*0.060), Vas = 1.204*343^2*Sd^2*Cms = 67.86 L;
  // 112.18 + 10 log(9.78e-10*51^3*67.86/0.5126) + 10 log(8/5.3) = 96.3 dB. Two in parallel: 10 log(2/0.5) = +6.02 dB, Re 5.3/2 = 2.65 ohm.
  const back = flowTestKeep(), all = tKeepAll(), keep = window.appTab, L0 = LIBU.drivers, X = GT.xo.s, bad = []; let n = 0;
  const B = { kind:'woofer', brand:'Probe', Fs:51, Qts:0.49, Sd:543.3, frameD:306, cutout:278 };
  const R = [['bare', Object.assign({ id:'dg1', model:'Gap bare', name:'Probe Gap bare', Re:5.3, SPL:97, Znom:8 }, B), 97, 5.3, 0],
    ['no Re', Object.assign({ id:'dg2', model:'Gap nore', name:'Probe Gap nore', SPL:97, Znom:8 }, B), 97, 6.4, 0],
    ['BL and Mms', Object.assign({ id:'dg3', model:'Gap mech', name:'Probe Gap mech', Re:5.3, BL:14.1, Mms:60 }, B), 96.3, 5.3, 0.513]];
  try{ if(FLOW.spk==='print') encMaterial('sheets'); LIBU.drivers = (L0 || []).concat(R.map(q=> q[1]));
    ['ob', 'tl'].forEach(spk=>{ flowType(spk); flowSetWays(2); setAppTab(spk);
      R.forEach(([w, r, dB, ohm, qes])=>{ X.wSens = 91.9; X.wRe = 3.1; X.wQes = 0.31;   // the starting woofer's
        if(spk==='tl'){ state.driverCount = 1; libUseTL(Object.assign({}, r)); refresh(); } else { const T = GT.ob; T.s.Nd = 1; T.useDriver(r, T.s); T.s.drvName = r.name; gRefresh(T); clearTimeout(T.timer); }
        flowLinkXo(); n++; if(Math.abs(X.wSens - dB) > 0.06) bad.push(`${spk}, ${w}: ${X.wSens} dB, not ${dB}`); if(Math.abs(X.wRe - ohm) > 0.006) bad.push(`${spk}, ${w}: ${X.wRe} ohm, not ${ohm}`); if(qes && Math.abs(X.wQes - qes) > 0.0015) bad.push(`${spk}, ${w}: Qes ${X.wQes}, not ${qes}`); });
      // two in parallel behind one filter: the level of both and half the resistance
      const r = R[0][1]; X.wSens = 91.9; X.wRe = 3.1;
      if(spk==='tl'){ libUseTL(Object.assign({}, r)); state.driverCount = 2; state.driverWiring = 'parallel'; refresh(); } else { const T = GT.ob; T.useDriver(r, T.s); T.s.drvName = r.name; T.s.Nd = 2; T.s.wire = 'parallel'; gRefresh(T); clearTimeout(T.timer); }
      flowLinkXo(); n++; const m = xoDrvM('w', X); if(Math.abs(X.wSens - 103.0) > 0.06) bad.push(`${spk}, two in parallel: ${X.wSens} dB, not 103.0`); if(Math.abs(m.Re - 2.65) > 0.006) bad.push(`${spk}, two in parallel: ${m.Re} ohm, not 2.65`); });
  } finally{ LIBU.drivers = L0; all(); back(); if(window.appTab!==keep) setAppTab(keep); }
  return res(!bad.length, bad.slice(0, 6).join('; ') || n + ' woofers on open baffle and line'); });

tAdd('Function','duet.sysrestart','A Free shape opened from the Library comes back after a restart with the same cut-out, flange and bolt circle it opened with', ()=>{
  // the Library system with no woofer of its own (the planar waveguide) keeps the woofer of the Free shape, here one with an empty hole whose Library record has Ø124 mm.
  // Fails when the open keeps the empty hole and the restart fills it from the Library (v0.536: 0 / 0 / 0, then 124 / 5 / 136).
  const back = flowTestKeep(), all = tKeepAll(), keep = window.appTab, L0 = LIBU.drivers, bad = [], K = ['frameD', 'cutD', 'flT', 'bcd', 'nH', 'hD'], see = s=> K.map(k=> s[k]).join(' / ');
  const r = { id:'dg4', kind:'woofer', brand:'Probe', model:'Gap hole', name:'Probe Gap hole', sizeIn:5, Fs:60, Qts:0.4, Qes:0.45, Vas:6, Sd:85, Re:5.6, SPL:87, Znom:8, frameD:146, cutout:124, flangeT:5, bcd:136, nH:4, hD:4.5, depth:70 };
  const sys = (SYS_BUILTIN || []).find(y=> y.spk==='print' && y.gt && y.gt.print && !('drvName' in y.gt.print)); if(!sys) return res(false, 'no Free shape system without a woofer to open');
  let a = '', b = '';
  try{ LIBU.drivers = (L0 || []).concat([r]); flowType('print'); setAppTab('print'); const T = GT.print; T.useDriver(r, T.s); T.s.drvName = r.name; Object.assign(T.s, { cutD:0, flT:0, bcd:0 }); gRefresh(T); clearTimeout(T.timer);
    sysPut(sys); a = see(GT.print.s);
    const t = Object.assign({}, GT.print, { s:Object.assign({}, GT.print.defaults), _sz:'' }); gTake(t, JSON.parse(JSON.stringify(GT.print.s))); b = see(t.s);   // what a restart reads back
    if(a!==b) bad.push(`opened with ${a}, after a restart ${b}`);
  } finally{ LIBU.drivers = L0; all(); back(); if(window.appTab!==keep) setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'frame, cut-out, flange, bolt circle ' + a); });

})();
