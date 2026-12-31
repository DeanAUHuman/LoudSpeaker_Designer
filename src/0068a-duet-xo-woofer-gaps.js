// v0.537 (Duet) the crossover's woofer when the design does not carry its Vas, Qes or Re (an open baffle or a line needs only Fs and Qts):
// the missing values come from the woofer's own Library record, and never stay at the driver that was there before.
// Order for each: the design's own value, the record's, then one worked out from the record (Qes from Qms or BL and Mms, Vas from Cms or Mms, Re from Znom).
// SPL8 is the record's sensitivity at 2.83 V for one driver, the crossover's own way (Znom, else Re x 1.25), used only when Vas and Qes are still unknown.
function xoGapRec(s){ if(!s || !(s.Fs > 0) || !(s.Qts > 0)) return null; const r = typeof drvLibOf==='function' ? drvLibOf(s.drvName) : null;
  return r && Math.abs(r.Fs - s.Fs) <= 0.03*s.Fs && Math.abs(r.Qts - s.Qts) <= 0.03*s.Qts ? r : null; }   // only while the design's driver is still that record
function xoGapFill(o, r){ if(!r) return o; const Fs = +o.Fs || +r.Fs, w = 2*Math.PI*Fs, Sd = (+o.Sd || +r.Sd || 0)/1e4, Mms = r.Mms > 0 ? r.Mms/1000 : 0;
  if(!(o.Re > 0)) o.Re = r.Re > 0 ? +r.Re : r.Znom > 0 ? +(r.Znom/1.25).toFixed(2) : 0;
  if(!(o.Qes > 0)){ let q = r.Qes > 0 ? +r.Qes : 0; if(!q && r.Qms > o.Qts*1.02) q = 1/(1/o.Qts - 1/r.Qms); if(!q && r.BL > 0 && Mms > 0 && o.Re > 0) q = w*Mms*o.Re/(r.BL*r.BL); if(q > 0) o.Qes = +q.toPrecision(4); }
  if(!(o.Vas > 0)){ let v = r.Vas > 0 ? +r.Vas : 0, C = r.Cms > 0 ? r.Cms/1000 : Mms > 0 ? 1/(w*w*Mms) : 0; if(!v && C > 0 && Sd > 0) v = 1.204*343*343*Sd*Sd*C*1000; if(v > 0) o.Vas = +v.toPrecision(4); }
  if(r.SPL > 0){ const z = r.Znom > 0 ? +r.Znom : o.Re > 0 ? o.Re*1.25 : 0; if(z > 0) o.SPL8 = +r.SPL + 10*Math.log10(8/z); }
  return o; }
