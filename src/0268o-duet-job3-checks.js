/* checks written by Claude Duet, 30 Dec 2026 (job 3 of DUET-QUEUE-2026-12-30e): Free shape port graphs */
(() => {
tAdd('Maths','duet.prtports','Free shape with a round, slot or in-the-wall port: Delay, Phase, Impedance, Cone travel and Port speed are those of an ordinary ported box with the same driver, inside volume, tuning and port area, and a sealed shape stays sealed', ()=>{
  const back = flowTestKeep(), all = tKeepAll(), tab = window.appTab, T = GT.print, P = GT.ported, s0 = JSON.stringify(T.s), ps0 = P.s, pd0 = P.d, bad = []; let n = 0;
  // two impedance peaks with the dip between them near the tuning is what a vented box has; one peak is a sealed box
  const peaks = (f, y)=> f.filter((x, i)=> i > 0 && i < y.length - 1 && x < 300 && y[i] > y[i-1] && y[i] >= y[i+1]);
  const dip = (f, y, a, b)=> { let k = -1; f.forEach((x, i)=> { if(x > a && x < b && (k < 0 || y[i] < y[k])) k = i; }); return f[k]; };
  const off = (a, b)=> { let w = 0; a.forEach((v, i)=> { const e = Math.abs(v - b[i])/Math.max(1e-9, Math.abs(b[i]), 1e-3); if(e > w) w = e; }); return w; };
  try {
    flowType('ported'); encMaterial('print');
    [['sq','round'], ['sq','slot'], ['sq','wall'], ['sphere','round'], ['rbox','slot'], ['sq','none']].forEach(([shape, vent])=>{
      Object.assign(T.s, JSON.parse(s0), { shape, vent, vAuto:true, vFb:42, hpf:0 }); clearTimeout(T.timer); gRefresh(T); const d = T.d, tag = shape + '/' + vent;
      if(!d || !d.ok){ bad.push(tag + ': no design'); return; } n++;
      const a = lsdCurves.data(); if(!a || !a.Z){ bad.push(tag + ': no graphs (' + (a && a.why) + ')'); return; }
      const zp = peaks(a.f, a.Z);
      if(vent==='none'){ if(zp.length !== 1 || a.pv) bad.push(`${tag}: ${zp.length} impedance peaks${a.pv ? ', and a port speed' : ''}, want a sealed box`); return; }
      const V = d.G.vent, fb = V.Fb, Vb = d.cavL*prtFillK(T.s, d.cavL), Ap = V.A/1e6;
      if(zp.length !== 2) bad.push(`${tag}: ${zp.length} impedance peak(s) at ${zp.map(x=> x.toFixed(0)).join(', ')} Hz, a ported box has 2`);
      else { const m = dip(a.f, a.Z, zp[0], zp[1]); if(Math.abs(m/fb - 1) > 0.1) bad.push(`${tag}: impedance dip at ${m.toFixed(1)} Hz, tuning ${fb.toFixed(1)} Hz`); }
      if(!a.pv) bad.push(tag + ': no port speed');
      // the ordinary ported box, same driver, volume, tuning, leak (Ql 7) and port area
      const ps = Object.assign({}, P.defaults, { Fs:T.s.Fs, Qts:T.s.Qts, Qes:T.s.Qes, Vas:T.s.Vas, Sd:T.s.Sd, Re:T.s.Re, hpf:0, Ql:7, pType:'round', Np:1, Vb, Fb:fb });
      window.setAppTab('ported'); P.s = ps; P.d = Object.assign({}, P.compute(ps), { Ap }); const b = lsdCurves.data(); window.setAppTab('print');
      const k = Math.sqrt(a.P/b.P), w = { Z:off(a.Z, b.Z), ph:off(a.ph, b.ph), gd:off(a.gd, b.gd), xc:off(a.xc, b.xc.map(v=> v*k)), pv:a.pv && b.pv ? off(a.pv, b.pv.map(v=> v*k)) : 1 };
      Object.keys(w).forEach(q=> { if(!(w[q] < 1e-6)) bad.push(`${tag}: ${q} differs from the ported box by ${(w[q]*100).toFixed(2)}%`); });
      P.s = ps0; P.d = pd0; });
  } catch(e){ bad.push('stopped: ' + e.message); }
  finally { P.s = ps0; P.d = pd0; Object.assign(T.s, JSON.parse(s0)); clearTimeout(T.timer); gRefresh(T); encMaterial('sheets'); back(); all(); window.setAppTab(tab); }
  return res(!bad.length, bad.slice(0, 6).join('; ') || `${n} shapes: vented ones match the ported box, the sealed one stays sealed`); });
})();
