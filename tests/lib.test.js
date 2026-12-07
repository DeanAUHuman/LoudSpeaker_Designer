const fs=require('fs'); global.L=require('../build/lib-core.js');
const A=require('assert'); let n=0; const ok=(c,m)=>{A.ok(c,m);n++;};
const page=`Seven Fidelity E15F-S4
Brand: Seven Fidelity
Model: E15F-S4
Nominal diameter 15 in
Nominal impedance 4 Ω
Power handling (AES) 1,000 W
Peak power 2000 W
Sensitivity 97.5 dB
Frequency range 30 - 2,500 Hz
Fs 38 Hz
Re 3.1 Ω
Le 1.2 mH
Qms 6.1
Qes 0.31
Qts 0.29
Vas 132 l
Sd 855 cm²
Mms 118 g
Cms 0.15 mm/N
BL 22.8 T·m
Xmax 8.5 mm
Overall diameter 390 mm
Cutout diameter 356 mm
Mounting depth 175 mm
Net weight 9.8 kg`;
const r=L.libParseAny(page)[0]; console.log(JSON.stringify(r));
ok(r.Fs===38&&r.Qts===0.29&&r.Vas===132&&r.Sd===855&&r.Pe===1000&&r.Pmax===2000&&r.SPL===97.5,'basic');
ok(r.brand==='Seven Fidelity'&&r.model==='E15F-S4','names'); ok(r.fLo===30&&r.fHi===2500,'range '+r.fLo+' '+r.fHi);
ok(r.weight===9.8&&r.depth===175&&r.cutout===356&&r.frameD===390&&r.Znom===4&&r.Re===3.1&&r.Le===1.2,'mount');
ok(r.kind==='woofer','kind '+r.kind); console.log('warn',r.warn);
// inline, other units
const r2=L.libParseText('Fs: 32Hz, Qts: 0.35, Qes 0.40, Qms 2.8, Vas: 1.2 cu ft, Sd: 0.0132 m², Xmax 0.25 in, Le 450 uH');
console.log(JSON.stringify(r2)); ok(Math.abs(r2.Vas-33.98)<0.1&&Math.abs(r2.Sd-132)<0.01&&Math.abs(r2.Xmax-6.35)<0.01&&Math.abs(r2.Le-0.45)<1e-9,'units');
// comma decimal, tab table
const r3=L.libParseText('Fs\t45,5\tHz\nQts\t0,42\nVas\t12,3\tl'); ok(r3.Fs===45.5&&r3.Qts===0.42&&r3.Vas===12.3,'comma '+JSON.stringify(r3));
// derived Qts
const r4=L.libParseText('Fs 50 Hz\nQes 0.5\nQms 5'); ok(Math.abs(r4.Qts-0.4545)<1e-3,'derive');
// CSV multi
const csv='Brand,Model,Fs (Hz),Qts,Vas (L),Sd (cm2),Xmax (mm)\nAcme,W8,30,0.33,40,220,6\nAcme,M4,85,0.5,1.4,55,2';
const c=L.libParseAny(csv); console.log(JSON.stringify(c)); ok(c.length===2&&c[0].model==='W8'&&c[0].Sd===220&&c[1].Fs===85,'csv');
// JSON
const j=L.libParseAny(JSON.stringify([{brand:'X',model:'Y',fs:40,qts:0.3,vas:20,sd:130}])); ok(j[0].Fs===40&&j[0].Vas===20&&j[0].brand==='X','json '+JSON.stringify(j[0]));
// bad units flagged: since v3.4x the parser corrects a Vas typed in mL as litres and says so (fixed), or warns
const b=L.libParseText('Fs 32 Hz\nQts 0.35\nVas 50000 l'); ok((b.warn.length>0) || (b.Vas===50 && (b.fixed||[]).some(f=> /Vas/.test(f))),'warn '+JSON.stringify(b.fixed||b.warn));
// merge
const m=L.libMerge(r,{Fs:40,Xmech:20,sources:[{site:'b'}]},'site B'); ok(m.Fs===38&&m.Xmech===20&&m.conflicts.length===1,'merge');
// CD
const cd=L.libParseText('Compression driver\nThroat exit 1.4 in\nMinimum crossover 800 Hz\nFs 500 Hz'); ok(cd.kind==='cd'&&Math.abs(cd.exit-35.56)<0.01&&cd.minXo===800,'cd '+JSON.stringify(cd));
const sb=L.libSealed({Fs:30,Qts:0.33,Vas:40}); console.log('sealed',sb); ok(sb.Vb>0&&sb.f3>sb.fc*0.9,'sealed');
console.log('PASS',n);
const ex=L.libParseAny(JSON.stringify({drivers:[{brand:'A',model:'B',kind:'woofer',Fs:30,Qts:0.3,Vas:50,Sd:220,sources:[{site:'x',url:'https://x.com/a'}]}]}));
A.ok(ex[0].Fs===30&&ex[0].model==='B'&&ex[0].sources[0].url==='https://x.com/a','export roundtrip'); console.log('export ok');
