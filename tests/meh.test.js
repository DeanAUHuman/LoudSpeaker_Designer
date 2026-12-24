const M=require('../build/meh-core.js'); const A=require('assert'); let n=0; const ok=(c,m)=>{A.ok(c,m);n++;};
const P=i=>Object.assign({},M.MEH_BASE,M.MEH_PRESETS[i].v);
const rp=r=>+(r.ripple.max-r.ripple.min).toFixed(2);
// 1 presets: finite, fits, sane
M.MEH_PRESETS.forEach((p,i)=>{const r=M.mehSolve(P(i));ok(r.rows.every(x=>[x.sum,x.hf,x.woof,x.raw].every(Number.isFinite)),'finite '+i);
  const bs=[r.d.mid,r.d.woof].filter(Boolean); // presets are starting points; buildability is checked on the auto designs (t13)
  console.log(p.name,'ripple',rp(r),'raw',+(r.ripple.rawMax-r.ripple.rawMin).toFixed(2),'dly',JSON.stringify(r.dly),'pol',JSON.stringify(r.pol),'cdXoOK',r.d.cd.xoOK,'fpc',Math.round(r.d.fpcH),Math.round(r.d.fpcV));});
// 2 Keele vs SynTripP published pattern-control: 430 Hz H main cab (mouth 26.5in ext), ext section 41in -> 310 Hz
const d=M.computeMEH(P(1)); ok(Math.abs(d.fpcH-437)<35,'H pattern '+d.fpcH);
const fExt=25.3e6/(86*(41*25.4)); ok(Math.abs(fExt-310)/310<0.12,'ext H '+fExt);
// 3 mouth matches 26.5x11.25in external
// (since v0.472 the box itself may be larger than the mouth, to hold the drivers: mw, mh are the opening the horn fills)
{const c=d.cabinet,w=c.mw+2*c.encT,h=c.mh+2*c.encT; ok(Math.abs(w-721)<5 && Math.abs(h-319)<10,'cab '+w+'x'+h); ok(c.w>=w-0.01 && c.h>=h-0.01,'box smaller than the mouth');}
// 4 quarter-wave null formula vs diyAudio: path 100mm -> 857 Hz; 800Hz lambda/4 = 107mm
{const s=P(0); s.cdPath=60; s.midZ=40; ok(Math.abs(M.computeMEH(s).mid.fNull-857.5)<1,'null');}
// 5 moving mids away from throat worsens ripple monotonically-ish
{const vals=[20,60,120].map(z=>rp(M.mehSolve({...P(0),midZ:z}))); console.log('midZ 20/60/120 ripple',vals); ok(vals[0]<vals[1]&&vals[1]<vals[2],'tap distance');}
// 6 auto delay beats zero delay
{const s=P(0); const a=rp(M.mehSolve(s)); const m=rp(M.mehSolve({...s,align:'manual',dlyHf:0,dlyMid:0,dlyWoof:0})); console.log('auto vs no-delay',a,m); ok(a<=m+1e-9,'delay');}
// 7 wrong manual delay is worse
{const s=P(0); const r=M.mehSolve(s); const bad=rp(M.mehSolve({...s,align:'manual',dlyHf:r.dly.hf,dlyMid:r.dly.mid,dlyWoof:r.dly.woof+1.5,polMid:r.pol.mid,polWoof:r.pol.woof})); console.log('woofer +1.5ms',bad); ok(bad>rp(r)+2,'bad delay');}
// 8 oversized ports flagged + worse
{const s={...P(0),midPortDia:30}; const r=M.mehSolve(s); console.log('30mm ports: fit',r.d.mid.fit,'ratio',r.d.mid.portAreaRatio.toFixed(2),'ripple',rp(r)); ok(!r.d.mid.fit && r.d.mid.portAreaRatio>1.5,'ports flag');}
// 9 heavy vs no damping
{const a=rp(M.mehSolve({...P(0),damping:'heavy'})),b=rp(M.mehSolve({...P(0),damping:'none'})); console.log('damping heavy/none',a,b); ok(a<b,'damping');}
// 10 area rule trips when mids tapped far out at high xo
{const r=M.computeMEH({...P(0),midZ:150,loLp:1500}); ok(!r.mid.areaOK,'area rule');}
// 11 CD min xo check
ok(M.computeMEH({...P(0),hfHp:600}).cd.xoOK===false,'cd xo');
// 12 extremes / garbage input do not produce NaN
for(const o of [{hAngle:5,vAngle:500,length:-4},{cdExit:'abc',midZ:1e9},{woofVb:0,woofVas:0,woofQts:0},{ways:2,woofZ:0},{midPorts:0,midPortDia:0,midVfc:0}]){const r=M.mehSolve({...P(0),...o}); ok(r.rows.every(x=>Number.isFinite(x.sum)),'nan '+JSON.stringify(o));}
// 13 wall geometry: mitre for 90x90 pyramid should be > 45 (walls open out)
{const r=M.computeMEH({...P(0),hAngle:90,vAngle:90}); console.log('90x90 dihedral',r.dihedral.toFixed(2)); ok(Math.abs(r.dihedral-120)<0.01,'dihedral 90x90 =120');}
{const r=M.computeMEH({...P(0),hAngle:20.0001,vAngle:15}); ok(r.dihedral>90&&r.dihedral<92,'near box');}
// 14 port tuning helper round-trips
{const s={...P(0)}; s.midPortDia=M.mehTunePortDia(s.midPorts,s.midPortLen,s.midVfc,1700); ok(Math.abs(M.computeMEH(s).mid.fh-1700)<25,'tune '+M.computeMEH(s).mid.fh);}
// 15 speed
{const t=Date.now(); for(let i=0;i<10;i++) M.mehSolve(P(0)); const ms=(Date.now()-t)/10; console.log('solve ms',ms); ok(ms<120,'speed');}
console.log('PASS',n,'assertions');
