// ---- cut list ----
function mehFrame2(C){ return C.w - 2*C.encT > C.mw + 1 || C.h - 2*C.encT > C.mh + 1; }   // is there a gap to close round the mouth?
// a board of a horn with a second flare, in words: every angle is the tilt of the saw from square
function mehMitred(d, q, w0, w1){ const g = e=> (Math.atan(Math.abs(e))*180/Math.PI).toFixed(1); return `isosceles trapezoid. Cut this size first: it is the outer, wider face${q.e1 > 0 ? '' : ', at the length of the inner face'}. Then mitre the long edges ${q.mitre.toFixed(1)}&deg; from square, bevel the end ${g(q.e0)}&deg; ${w0}, and the other end ${g(q.e1)}&deg; ${w1}. The inner face is ${(q.throat - 2*q.w1).toFixed(0)} mm wide at the narrow end.`; }
function mehCutRows(d){
  const w = d.walls, rows = [];
  rows.push({ part:'Horn side wall', qty:2, a:w.side.throat, b:w.side.mouth, l:w.side.l, t:d.t,
    note:d.two ? mehMitred(d, w.side, 'at the throat end so it sits flush on ' + (d.z0 ? 'the adapter' : 'the CD plate'), 'where it meets the second flare') : `isosceles trapezoid. The length is the board you cut: ${w.side.slant.toFixed(0)} mm of inner face and ${(d.t*d.tH).toFixed(0)} mm for the bevelled ends. Top/bottom panels sit inside it (butt joint). Ends bevelled ${w.side.endBevel.toFixed(1)}&deg; so the throat end sits flush on ${d.z0 ? 'the throat adapter' : 'the CD plate'} and the mouth end is square to the axis; long edges bevelled ${d.buttTilt.toFixed(1)}&deg; from square to lie flush with the top/bottom panels' outer faces.` });
  rows.push({ part:'Horn top / bottom', qty:2, a:w.tb.throat, b:w.tb.mouth, l:w.tb.l, t:d.t,
    note:d.two ? mehMitred(d, w.tb, 'at the throat end so it sits flush on ' + (d.z0 ? 'the adapter' : 'the CD plate'), 'where it meets the second flare') : `isosceles trapezoid. The length is the board you cut: ${w.tb.slant.toFixed(0)} mm of inner face and ${(d.t*d.tV).toFixed(0)} mm for the bevelled ends. Fits between the side walls. Ends bevelled ${w.tb.endBevel.toFixed(1)}&deg; (throat end flush on ${d.z0 ? 'the throat adapter' : 'the CD plate'}); long edges bevelled ${d.buttTilt.toFixed(1)}&deg; from square to sit flat against the side walls' inner faces.` });
  if(d.two) [['Second flare side', d.walls2.side, d.trimH, d.trimV], ['Second flare top / bottom', d.walls2.tb, d.trimV, d.trimH]].forEach(([part, q, own, other])=> rows.push({ part, qty:2, a:q.throat, b:q.mouth, l:q.l, t:d.t, note:mehMitred(d, q, 'where it meets the first part', own ? 'at the mouth, so that end is flush with the side of the box' : 'at the mouth, square to the axis') + (other ? ' Plane off the corners that stand past the mouth.' : '') }));
  const pw = d.plateW;
  if(!d.z0) rows.push({ part:'CD mounting plate', qty:1, a:pw, b:pw, l:pw, t:d.t, note:`square, ${d.dt.toFixed(1)} mm throat hole` });
  const C = d.cabinet, e = C.encT;
  rows.push({ part:'Enclosure side', qty:2, a:C.h, b:C.h, l:C.d, t:e, note:'full height &times; depth; top/bottom sit between the sides' });
  rows.push({ part:'Enclosure top / bottom', qty:2, a:C.w-2*e, b:C.w-2*e, l:C.d, t:e, note:'width between the sides &times; depth' });
  rows.push({ part:'Enclosure back', qty:1, a:C.w-2*e, b:C.w-2*e, l:C.h-2*e, t:e, note:'inset between sides, top and bottom' + (mehFrame2(C) ? '' : '; the horn mouth fills the front opening') });
  if(mehFrame2(C)) rows.push({ part:'Enclosure front frame', qty:1, a:C.w-2*e, b:C.w-2*e, l:C.h-2*e, t:e, note:`inset like the back, with an opening of ${C.mw.toFixed(0)} &times; ${C.mh.toFixed(0)} mm in the middle for the horn mouth; the drivers need a box wider than the mouth` });
  [d.mid, d.woof].filter(b=> b && b.rp && b.rp.len > 0).forEach(b=> mehRpBoards(d, b).forEach(q=> rows.push(q)));
  return rows;
}
function mehCutNotes(d){
  const L = [d.two ? `The eight horn boards are mitred, so the same tilt is used on both boards of every joint. Each length and width is the board you cut before the bevels. At the break the outside corners stand a few mm proud: plane them off before you glue.` : `Butt joints: top/bottom panels fit between the side walls (walls meet at ${d.dihedral.toFixed(1)}&deg; inside). Every long edge is bevelled ${d.buttTilt.toFixed(1)}&deg; from square; every end is cut square to the horn axis so all four walls sit flush on ${d.z0 ? 'the end of the printed throat adapter, ' + Math.round(d.z0) + ' mm from the driver' : 'the CD mounting plate'}. The widths are those of the inner face; the lengths include the bevelled ends.`];
  [d.mid, d.woof].filter(Boolean).forEach(b=>{
    const wl = b.walls==='sides'?'side walls':b.walls==='tb'?'top/bottom walls':'all four walls';
    const bz = b.z - d.z0, along = b.walls==='tb' ? bz/Math.cos(d.aV) : b.walls==='sides' ? bz/Math.cos(d.aH) : null;
    const pos = along!==null ? Math.round(along)+' mm' : `${Math.round(bz/Math.cos(d.aH))} mm (sides) / ${Math.round(bz/Math.cos(d.aV))} mm (top/bottom)`;
    L.push(`${b.key==='mid'?'Mid':'Woofer'} entries on ${wl}: ${mehPortDesc(b)} per driver (${b.row?'row along the wall':'cluster'}${b.shape==='taper'?', small end at the horn face':''}${b.shape==='slot'?', long axis along the panel':''}${b.shape==='trap'?', legs parallel to the panel edges':''}${b.corners?', each column\'s outer edge 1 mm in from the inside corner line':''}), port group centred ${pos} from the throat edge, measured along the panel; driver centre ${Math.round(b.off)} mm further toward the mouth.`);
  });
  return L.join('<br>');
}
function mehRenderCut(d){
  const rows = mehCutRows(d);
  document.querySelector('#meh-cutlist-table tbody').innerHTML = rows.map(r=>`<tr><td style="border-bottom:none">${r.part}</td>
    <td class="mono" style="border-bottom:none">${r.qty}</td><td class="mono" style="border-bottom:none">${r.a.toFixed(0)}</td><td class="mono" style="border-bottom:none">${r.b.toFixed(0)}</td><td class="mono" style="border-bottom:none">${r.l.toFixed(0)}</td><td class="mono" style="border-bottom:none">${r.t}</td></tr>
    <tr><td colspan="6" style="color:var(--text-faint);font-size:10px;padding-top:0">${r.note}</td></tr>`).join('');
  $('meh-cut-note').innerHTML = mehCutNotes(d);
}
// Section view: clip everything on the +x side of the horn's vertical centre plane
// (per material, so the floor grid stays whole)
var mehSection = false, mehSectionPlane = new THREE.Plane(new THREE.Vector3(-1,0,0), 0);
function mehApplySection(){
  if(!mGroup) return;
  mRen.localClippingEnabled = true;
  mGroup.traverse(o=>{ if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ m.clippingPlanes = mehSection ? [mehSectionPlane] : null; m.clipShadows = true; m.needsUpdate = true; }); });
}
$('meh-btn-section').addEventListener('click', ()=>{
  mehSection = !mehSection;
  $('meh-btn-section').classList.toggle('on', mehSection);
  $('meh-sect').checked = mehSection;
  mehEnsureScene(); mehApplySection();
});
$('meh-sect').addEventListener('change', e=>{ if(mehSection!==e.target.checked) $('meh-btn-section').click(); });
// ---- DXF export: every panel's flat outline (inner face, 1:1 mm) with its port holes ----
// Minimal R12 ENTITIES-only DXF (LINE / CIRCLE / ARC / TEXT), which Fusion 360, most CAD
// and CAM packages open. Layers: OUTLINE (panel inner-face edge), PORTS (hole outlines on
// the inner face), PORTS_OUTER (a tapered port's big end), DRIVER (driver-frame centre mark),
// TEXT (labels). Panel coords: x across the panel, y from the throat edge toward the mouth.
function mehDxf(d, geo){
  const E = [], f = n=> (Math.round(n*1000)/1000).toString();
  const line = (x1,y1,x2,y2,l)=> E.push('0','LINE','8',l,'10',f(x1),'20',f(y1),'30','0','11',f(x2),'21',f(y2),'31','0');
  const circ = (x,y,r,l)=> E.push('0','CIRCLE','8',l,'10',f(x),'20',f(y),'30','0','40',f(r));
  const arc = (x,y,r,a0,a1,l)=> E.push('0','ARC','8',l,'10',f(x),'20',f(y),'30','0','40',f(r),'50',f(a0),'51',f(a1));
  const text = (x,y,hgt,s,l)=> E.push('0','TEXT','8',l||'TEXT','10',f(x),'20',f(y),'30','0','40',f(hgt),'1',String(s).replace(/[\r\n]/g,' '));
  const poly = (pts,l)=> pts.forEach((p,i)=>{ const q = pts[(i+1)%pts.length]; line(p[0],p[1],q[0],q[1],l); });
  let ox = 0; const gap = 40;
  const panels = [
    { key:'side', name:'HORN SIDE WALL', a:d.aH, tanO:Math.tan(d.aV), extra:d.two ? d.walls.side.w1 : d.t/Math.cos(d.aV), walls:['r'], z:d.zB, z0:d.z0, h0:d.dt/2, B:d.walls.side },
    { key:'tb',   name:'HORN TOP/BOTTOM', a:d.aV, tanO:Math.tan(d.aH), extra:d.two ? d.walls.tb.w1 : 0, walls:['t'], z:d.zB, z0:d.z0, h0:d.dt/2, B:d.walls.tb },
  ].concat(d.two ? [{ key:'side2', name:'SECOND FLARE SIDE', a:d.aH2, tanO:d.tV2, extra:d.walls2.side.w1, walls:[], z:d.f2, h0:d.Hz(d.zB)/2, B:d.walls2.side }, { key:'tb2', name:'SECOND FLARE TOP/BOTTOM', a:d.aV2, tanO:d.tH2, extra:d.walls2.tb.w1, walls:[], z:d.f2, h0:d.Wz(d.zB)/2, B:d.walls2.tb }] : []);
  panels.forEach(P=>{
    const V0 = (P.z0 || 0)/Math.cos(P.a), S = P.z/Math.cos(P.a) - V0, hw = v=> P.h0 + (v + V0)*Math.cos(P.a)*P.tanO + P.extra;
    const bv = Math.max(0, d.t*P.B.e1), S2 = S + d.t*P.B.e1, deg = e=> (Math.atan(Math.abs(e))*180/Math.PI).toFixed(1), w = 2*hw(d.two ? S + bv : S), cx = ox + w/2, Q = c=> d.two ? [[c-hw(0),0],[c+hw(0),0],[c+hw(S+bv),S+bv],[c-hw(S+bv),S+bv]] : [[c-hw(0),0],[c+hw(0),0],[c+hw(S),S],[c+hw(S),S+bv],[c-hw(S),S+bv],[c-hw(S),S]];
    poly(Q(cx), 'OUTLINE'); line(cx-hw(S), S, cx+hw(S), S, 'INNER_FACE'); { const o = d.t*P.B.e0; if(o > 0.01) line(cx-hw(0), o, cx+hw(0), o, 'OUTER_FACE'); if(bv <= 0 && S - S2 > 0.01) line(cx-hw(S2), S2, cx+hw(S2), S2, 'OUTER_FACE'); } const c0 = w/2, G = { poly:Q(c0), win:[], holes:[] }; if(geo) geo.push(G);
    text(ox, S + bv + 12, 10, `${P.name} x2 - seen on the inner face, ${d.t} mm stock, INNER_FACE and OUTER_FACE lines mark where the bevelled ends stop, throat end bevelled ${deg(P.B.e0)} deg, mouth end ${deg(P.B.e1)} deg, long edges ${d.two ? 'mitred ' + P.B.mitre.toFixed(1) : d.buttTilt.toFixed(1)} deg`);
    [d.mid, d.woof].filter(Boolean).forEach(b=>{
      if(!P.walls.some(w=> mehWallHas(b.walls, w))) return;
      const pl = mehPlacePorts(b, P.a, P.tanO, d.dt, d.zB, d.t), kE = pl.kE;
      pl.ports.forEach(({u, v:va})=>{
        const v = va - V0, x = cx + u;
        if(b.shape==='trap'){ const l = b.pg.l, v1 = v-l/2, v2 = v+l/2, hf = vv=> b.d/2 + (vv-v)*kE;
          poly([[x-hf(v1),v1],[x+hf(v1),v1],[x+hf(v2),v2],[x-hf(v2),v2]], 'PORTS'); const X = c0 + u; G.win.push([[X-hf(v1),v1,0],[X+hf(v1),v1,0],[X+hf(v2),v2,0],[X-hf(v2),v2,0]]); }
        else if(b.shape==='slot'){ const r = b.d/2, half = b.d*b.aspect/2 - r, X = c0 + u; G.win.push([[X+r,v-half,0],[X+r,v+half,1],[X-r,v+half,0],[X-r,v-half,1]]);
          line(x-r, v-half, x-r, v+half, 'PORTS'); line(x+r, v-half, x+r, v+half, 'PORTS');
          arc(x, v+half, r, 0, 180, 'PORTS'); arc(x, v-half, r, 180, 360, 'PORTS'); }
        else { G.holes.push({ x:c0 + u, y:v, r:b.d/2, label:'Port' }); circ(x, v, b.d/2, 'PORTS'); if(b.shape==='taper') circ(x, v, b.d*b.taperK/2, 'PORTS_OUTER'); }
      });
      const vd = b.z/Math.cos(P.a) + b.off - V0;                 // driver centre on this panel
      line(cx-10, vd, cx+10, vd, 'DRIVER'); line(cx, vd-10, cx, vd+10, 'DRIVER'); circ(cx, vd, b.frame/2, 'DRIVER');
      text(cx + b.frame/2 + 6, vd, 7, `${b.key==='mid'?'MID':'WOOFER'} centre ${Math.round(vd)} mm from throat edge`, 'TEXT');
    });
    ox += w + gap;
  });
  // CD plate + enclosure panels as plain rectangles
  const rect = (w_, h_, name, extraFn)=>{ poly([[ox,0],[ox+w_,0],[ox+w_,h_],[ox,h_]], 'OUTLINE'); text(ox, h_+12, 10, name); if(extraFn) extraFn(ox); ox += w_ + gap; };
  if(!d.z0){ rect(d.plateW, d.plateW, `CD PLATE x1 - ${d.t} mm, ${d.dt.toFixed(1)} mm throat hole`, x0=> circ(x0+d.plateW/2, d.plateW/2, d.dt/2, 'PORTS')); if(geo) geo.push({ holes:[{ x:d.plateW/2, y:d.plateW/2, r:d.dt/2, label:'Throat' }] }); }
  const C = d.cabinet, e = C.encT;
  {   // v0.472 always there: hiding the enclosure is only for the view
    rect(C.d, C.h, `ENCLOSURE SIDE x2 - ${e} mm`);
    rect(C.w-2*e, C.d, `ENCLOSURE TOP/BOTTOM x2 - ${e} mm`);
    rect(C.w-2*e, C.h-2*e, `ENCLOSURE BACK x1 - ${e} mm`); if(geo) geo.push({}, {}, {});
    if(mehFrame2(C)){ const x = (C.w - 2*e - C.mw)/2, y = (C.h - 2*e - C.mh)/2, W4 = c=> [[c+x,y],[c+x+C.mw,y],[c+x+C.mw,y+C.mh],[c+x,y+C.mh]]; rect(C.w-2*e, C.h-2*e, `ENCLOSURE FRONT FRAME x1 - ${e} mm`, x0=> poly(W4(x0), 'PORTS')); if(geo) geo.push({ win:[W4(0).map(q=> [q[0], q[1], 0])] }); }
  }
  [d.mid, d.woof].filter(b=> b && b.rp && b.rp.len > 0).forEach(b=> mehRpBoards(d, b).forEach(q=>{ const w = Math.max(q.a, q.b), Q = c=> [[c + (w - q.a)/2, 0], [c + (w + q.a)/2, 0], [c + (w + q.b)/2, q.l], [c + (w - q.b)/2, q.l]]; poly(Q(ox), 'OUTLINE'); text(ox, q.l + 12, 10, `${q.part.toUpperCase()} x${q.qty} - ${q.t} mm`); if(geo) geo.push({ poly:Q(0) }); ox += w + gap; }));
  return ['0','SECTION','2','ENTITIES', ...E, '0','ENDSEC','0','EOF'].join('\r\n');
}
$('meh-btn-dxf').addEventListener('click', async ()=>{
  const b = $('meh-btn-dxf'), o = b.textContent;
  if(!downloadsApi){ b.textContent = 'Unavailable here'; setTimeout(()=> b.textContent = o, 1500); return; }
  try{ const res = await downloadsApi.save({ filename:'meh-horn-panels.dxf', data: mehDxf(computeMEH(meh)) }); b.textContent = res.status==='saved' ? 'Saved' : 'Sent'; }
  catch(e){ b.textContent = e && e.code==='declined' ? 'Cancelled' : 'Could not save'; }
  setTimeout(()=> b.textContent = o, 1500);
});
$('meh-btn-thr').addEventListener('click', async ()=>{
  const b = $('meh-btn-thr'), o = 'Save adapter for printing (STL)', say = t=>{ b.textContent = t; setTimeout(()=> b.textContent = o, 2500); }, A = mehAdapter(computeMEH(meh), meh, true);
  if(!A || A.err) return say(A ? 'Does not fit yet: see Checks' : 'No room before the first holes');
  if(!downloadsApi) return say('Unavailable here');
  try{ const r = await downloadsApi.save({ filename:'horn-throat-adapter.stl', data:HornThroat.stl(A.tri) }); say(r.status==='saved' ? 'Saved' : 'Sent'); }catch(e){ say(e && e.code==='declined' ? 'Cancelled' : 'Could not save'); }
});
function mehCutText(sep){
  const d = computeMEH(meh), rows = mehCutRows(d);
  const q = s=> sep===',' ? `"${s}"` : s;
  return ['Part','Qty','Throat edge(mm)','Mouth edge(mm)','Length(mm)','Thickness(mm)'].join(sep) + '\n' +
    rows.map(r=>[q(r.part), r.qty, r.a.toFixed(0), r.b.toFixed(0), r.l.toFixed(0), r.t].join(sep)).join('\n') + '\n\n' +
    mehCutNotes(d).replace(/<br>/g,'\n').replace(/&deg;/g,'°').replace(/&times;/g,'x').replace(/&Oslash;/g,'Ø').replace(/&amp;/g,'&');
}
$('meh-btn-copy').addEventListener('click', ()=>{
  navigator.clipboard && navigator.clipboard.writeText(mehCutText('\t')).catch(()=>{});
  const b=$('meh-btn-copy'), o=b.textContent; b.textContent='Copied'; setTimeout(()=>b.textContent=o, 1200);
});
$('meh-btn-csv').addEventListener('click', async ()=>{
  const b=$('meh-btn-csv'), o=b.textContent;
  if(!downloadsApi){ b.textContent='Unavailable here'; setTimeout(()=>b.textContent=o,1500); return; }
  try{ const res = await downloadsApi.save({ filename:'meh-horn-cutlist.csv', data:mehCutText(',') }); b.textContent = res.status==='saved'?'Saved':'Sent'; }
  catch(e){ b.textContent = e && e.code==='declined' ? 'Cancelled' : 'Could not save'; }
  setTimeout(()=>b.textContent=o, 1500);
});

// ---- maths drawer ----
function mehMaths(r){
  const d = r.d, n = v=>`<span class="num">${v}</span>`;
  const blk = (h, f, p)=> `<div class="mth"><h4>${h}</h4><div class="formula">${f}</div><p>${p}</p></div>`;
  let s = blk('Conical horn walls', `W(z) = d_t + 2z&middot;tan(H/2)\nH(z) = d_t + 2z&middot;tan(V/2)`,
    `Throat ${n(d.dt.toFixed(1)+' mm')} square, length ${n(Math.round(d.L)+' mm')} &rarr; mouth ${n(Math.round(d.Wm)+' &times; '+Math.round(d.Hm)+' mm')}.`);
  if(d.two) s += blk('Second flare', `W(z) = W(z_b) + 2(z &minus; z_b)&middot;tan(H&#8322;/2)   after the break z_b = L &minus; ${Math.round(d.f2)} mm`, `Opens to ${n(Math.round(d.H2)+' &times; '+Math.round(d.V2)+'&deg;')} from ${n(Math.round(d.Wz(d.zB))+' &times; '+Math.round(d.Hz(d.zB))+' mm')}. The 1D curve keeps the coverage of the first part and uses the bigger mouth for pattern control. What the break does to the beam is only in the 2D and 3D solves.`) + blk('Bevels with a second flare', `long edges = &frac12;&middot;arccos(sin(H/2)&middot;sin(V/2))\nbreak = &frac12;&middot;(H&#8322;/2 &minus; H/2)   mouth = 90&deg; &minus; H&#8322;/2 when H&#8322;/2 is over 45&deg;`, `All from square. Long edges ${n(d.walls.side.mitre.toFixed(1)+'&deg;')} on the first part and ${n(d.walls2.side.mitre.toFixed(1)+'&deg;')} on the second. The same rules hold for top and bottom with V.`);
  if(d.cx) s += blk('Coaxial compression driver', `throat = large &middot; LP(f<sub>x</sub>) + small &middot; HP(f<sub>x</sub>) &middot; e^(&minus;j&omega;(&Delta; &minus; delay))\n&Delta; = (path small &minus; path large) &divide; c`, `Crossover ${n(Math.round(d.cx.cxXo)+' Hz')}, paths ${n(d.cx.cdPath+' and '+d.cx.cxPath+' mm')}. Both leave the same exit, so the horn sees one source, in 1D, 2D and 3D. The sound of one diaphragm bouncing off the other is not modelled.`);
  [d.mid, d.woof].filter(b=> b && b.rp).forEach(b=>{ s += blk((b.key==='mid' ? 'Mid' : 'Woofer') + ' rear ports', `f<sub>b</sub> = c/2&pi; &middot; &radic;(1 &divide; (M &middot; V))\nM = [L &middot; ln(w&#8322;h&#8321; &divide; w&#8321;h&#8322;) &divide; (w&#8322;h&#8321; &minus; w&#8321;h&#8322;) + 0.85r&#8321;/S&#8321; + 0.85r&#8322;/S&#8322;] &divide; number of ports\nwith the same taper both ways the first part is L &divide; &radic;(S&#8321;S&#8322;)`, `${b.rp.len > 0 ? 'Length ' + n(b.rp.len.toFixed(0)+' mm') + ' for ' : 'No length gives '}${n(Math.round(b.fb)+' Hz')} in ${n(b.vb+' L')}. The bass is the vented-box response from the driver's own Fs, Qts and Vas with a box leak of 7. Up to v0.480 it was a fixed Butterworth curve at the tuning.`); });
  if(d.z0) s += blk('Throat adapter', `circle at the driver &rarr; rectangle at ${d.z0.toFixed(0)} mm`, `Its area grows all the way from ${n((Math.PI*d.dt*d.dt/400).toFixed(1)+' cm&sup2;')} to ${n((d.Az(d.z0)/100).toFixed(1)+' cm&sup2;')}. The curves treat it as part of the straight horn, which starts as a square of the same width.`);
  s += blk('Pattern control (Keele / Danley)', `f = K &divide; (&theta; &times; mouth)\nK = 25,300 m&middot;deg&middot;Hz  (patent: 10&#8310; in&middot;deg&middot;Hz)`,
    `Horizontal ${n(Math.round(d.fpcH)+' Hz')}, vertical ${n(Math.round(d.fpcV)+' Hz')}. Below these the beam widens; the graph lowers on-axis level using Molloy's Q = 180 &divide; asin(sin(&theta;/2)&middot;sin(&phi;/2)).`);
  [d.mid,d.woof].filter(Boolean).forEach(b=>{
    const nm = b.key==='mid'?'Mid':'Woofer';
    s += blk(`${nm} entry: quarter-wave rule`, `path = CD internal path + z\nf_null = c &divide; (4 &times; path)`,
      `Path ${n(Math.round(d.cd.path)+' + '+Math.round(b.z)+' = '+Math.round(b.path)+' mm')} &rarr; first null ${n(Math.round(b.fNull)+' Hz')}. Sound from the entry travels back to the CD diaphragm and returns; at a quarter wavelength that echo cancels. Keep the band's low-pass under it.`);
    s += blk(`${nm} entry: area rule (US8284976B2)`, `A(z) &le; &lambda;&sup2; &divide; 4&pi;   at the band's top`,
      `Area ${n(Math.round(b.A/100)+' cm&sup2;')} vs limit ${n(Math.round(b.Amax/100)+' cm&sup2;')} at ${Math.round(b.top)} Hz.`);
    s += blk(`${nm} port / front chamber`, `f_h = c/2&pi; &middot; &radic;(1 &divide; (M_p &middot; V_fc))\nround:  M_p = (L + 1.7r) &divide; &pi;r&sup2;\ntaper:  M_p = L &divide; &pi;r&#8321;r&#8322; + 0.85(1/&pi;r&#8321; + 1/&pi;r&#8322;)\nslot:   M_p = (L + 1.4r_eq) &divide; A   (per port; &divide; n in parallel)`,
      `${mehPortDesc(b)}, compression ${b.compRatio.toFixed(1)}:1, ${b.vfc} cc chamber &rarr; ${n(Math.round(b.fh)+' Hz')}. Feeding the horn it is a 2nd-order low-pass for this band; seen from inside the horn it is a side-branch resonator that notches every band passing it (T = 2Z_b &divide; (2Z_b + Z_horn)).`);
  });
  s += blk('Delay &amp; summation', `sum = &Sigma; band &middot; e^(&minus;j&omega;&tau;) &middot; polarity`,
    `Arrival paths from geometry plus each band's filters are summed as complex responses. Auto-align picked HF ${n(r.dly.hf.toFixed(2)+' ms')}${d.mid?', mids '+n(r.dly.mid.toFixed(2)+' ms'):''}, woofers ${n(r.dly.woof.toFixed(2)+' ms')}. Illustrative model: no enclosure diffraction, driver inductance or measured data.`);
  $('meh-mathdrawer-body').innerHTML = s;
}
$('meh-btn-maths').addEventListener('click', ()=>{ $('meh-guide').classList.remove('open'); $('meh-mathdrawer').classList.add('open'); if(mehLast) mehMaths(mehLast); });
$('meh-mathdrawer-close').addEventListener('click', ()=> $('meh-mathdrawer').classList.remove('open'));
$('meh-btn-guide').addEventListener('click', ()=>{ $('meh-mathdrawer').classList.remove('open'); $('meh-guide').classList.add('open'); });
$('meh-guide-close').addEventListener('click', ()=> $('meh-guide').classList.remove('open'));

// ---- refresh ----
// Optimum entry position for the manual slider colours: recomputed (debounced)
// whenever anything other than the positions themselves changes.
function mehOptKey(){
  const o = Object.assign({}, meh);
  ['midZ','woofZ','mode','panelOpacity','encOpacity','showBeam','showBox','showDrivers','showGrid','showBands','showRaw','dlyHf','dlyMid','dlyWoof','polHf','polMid','polWoof'].forEach(k=> delete o[k]);
  return JSON.stringify(o);
}
function mehScheduleOpt(){
  const k = mehOptKey(); if(k===mehOpt.key) return;
  mehOpt = { key:k, mid:null, woof:null, pending:true };
  clearTimeout(mehOptTimer);
  mehOptTimer = setTimeout(()=>{
    mehRun('opt', meh).then(o=>{
      if(mehOpt.key !== k) return;                                   // settings changed again meanwhile
      mehOpt.mid = o.mid; mehOpt.woof = o.woof; mehOpt.pending = false; mehStatusPaint();
    }).catch(()=>{});
  }, 300);
}
function mehBandStatus(p){
  const r = mehLast; if(!r || !r.d[p]) return null;
  const b = r.d[p], o = meh.mode==='manual' ? mehOpt[p] : null;
  let delta = o ? Math.max(0, mehScore(r,p) - o.score) : 0;
  if(b.nullRatio < 0.9) delta = Math.max(delta, 3.5);
  if(!b.fit || !b.areaOK || b.clear===false) delta = Math.max(delta, 4);
  const hue = Math.round(120 - Math.min(1, Math.max(0, delta-0.4)/3.1)*120);   // within 0.4 dB of optimum = green; 120 green -> 60 yellow -> 0 red
  return { delta, hue, css:`hsl(${hue},70%,45%)`, o };
}
function mehStatusPaint(){
  ['mid','woof'].forEach(p=>{
    const st = mehBandStatus(p), dot = $('meh-'+p+'-optdot'), txt = $('meh-'+p+'-opttext');
    if(!st) return;
    dot.style.background = st.css;
    txt.textContent = mehOpt.pending ? 'finding optimum…' : st.o ? `optimum ≈ ${Math.round(st.o.z)} mm (${st.o.ripple.toFixed(1)} dB ripple)` : 'no clash-free position with this hardware — change walls / offset, or use Auto';
    const col = new THREE.Color(st.css);
    (mehRings[p]||[]).forEach(m=>{ m.material.color.copy(col); if(m.material.emissive) m.material.emissive.copy(col).multiplyScalar(0.25); });
  });
}
function mehPortDesc(b){
  if(b.shape==='trap') return `${b.nP} &times; tangential trapezoid ports, ${b.d.toFixed(1)} mm wide at centre &times; ${b.pg.l.toFixed(0)} mm long${b.corners?' (in the corners)':''}`;
  return b.shape==='slot' ? `${b.nP} &times; ${b.d.toFixed(1)} &times; ${(b.d*b.aspect).toFixed(0)} mm slots`
       : b.shape==='taper' ? `${b.nP} &times; &Oslash;${b.d.toFixed(1)}&rarr;${(b.d*b.taperK).toFixed(1)} mm tapered ports`
       : `${b.nP} &times; &Oslash;${b.d.toFixed(1)} mm ports`;
}
function mehAutoSummary(r){
  const d = r.d, bits = [];
  [d.mid, d.woof].filter(Boolean).forEach(b=>{
    const wl = b.walls==='sides'?'side walls':b.walls==='tb'?'top + bottom':'all four walls';
    bits.push(`<b>${b.key==='mid'?'Mids':(d.ways===3?'Woofers':'Cones')}</b>: ${b.n} on ${wl} at ${Math.round(b.z)} mm from the throat; ${mehPortDesc(b)} (${b.Lp} mm long, ${b.row?'row':'cluster'}), driver offset ${Math.round(b.off)} mm, ${b.vfc} cc front chamber, ${b.compRatio.toFixed(1)}:1 &rarr; null ${b.nullRatio.toFixed(2)}&times; band top, chamber ${Math.round(b.fh)} Hz.`);
  });
  const rp = r.ripple.max - r.ripple.min;
  bits.push(`${mehMark(rp<=(r.solved?6:3)?'ok':rp<=6||r.solved?'warn':'bad')} Summed ripple ${rp.toFixed(1)} dB${r.solved?' before EQ,':''} p-p; delays HF ${r.dly.hf.toFixed(2)}${d.ways===3?` / mids ${r.dly.mid.toFixed(2)}`:''} / woofers ${r.dly.woof.toFixed(2)} ms. Switch to Manual to see every check and fine-tune.`);
  $('meh-auto-note').innerHTML = bits.join('<br>');
  const bad = bits.join('').includes('>✗</b>'), warn = rp>(r.solved?6:3);
  $('meh-auto-chip').innerHTML = `<b style="color:var(${bad?'--danger':warn?'--copper':'--good'})">${bad?'✗':warn?'!':'✓'} ${rp.toFixed(1)} dB</b>`;
}
function mehRefresh(){
  airApply();
  const r = mehSolve(window.lsdMehSol ? lsdMehSol(meh) : meh);
  mehLast = r;
  if(meh.mode==='manual') mehScheduleOpt(); else mehAutoSummary(r);
  mehNotes(r); mehChecksPaint(r); mehHUD(r); mehChart(r);
  if(mScene && window.appTab==='meh'){
    mehBuildModel(r.d);
    if(mehFirstFrame){ mehFrame(); mehFirstFrame = false; }
  }
  mehRenderCut(r.d);
  if($('meh-mathdrawer').classList.contains('open')) mehMaths(r);
  ovlLive();
  mehStatusPaint();
  mehRecord();
}
// ---- undo / redo history + the design kept between visits ----
// Every settled change (400 ms after the last edit) becomes one undo step and is
// saved in this browser, so a reload comes back to the same design.
const MEH_SAVE_KEY = 'lsd-meh-design-v1';
let mehUnsaved = false, mehHist = [], mehFut = [], mehHistTimer = null, mehLastSnap = null, mehRestoring = false;
function mehSnap(){
  const o = Object.assign({}, meh);
  if(o.align==='auto') ['dlyHf','dlyMid','dlyWoof','polHf','polMid','polWoof'].forEach(k=> delete o[k]);   // derived
  return JSON.stringify(o);
}
function mehUndoUI(){ $('meh-undo').disabled = !mehHist.length; $('meh-redo').disabled = !mehFut.length; }
function mehCommit(){
  mehHistTimer = null; if((mehFirst || mehAutoDue) && !tRunning) return;   // the horn is not placed yet: an unplaced design is never saved
  const s = mehSnap(); if(!mehKept && !tRunning && window.appTab!=='meh'){ mehLastSnap = s; mehUnsaved = true; return; }   // nor one that nobody has opened, but Undo knows where it started
  if(s===mehLastSnap && !mehUnsaved) return; mehUnsaved = false;
  if(mehLastSnap && s!==mehLastSnap){ mehHist.push(mehLastSnap); if(mehHist.length>100) mehHist.shift(); mehFut = []; }
  mehLastSnap = s; mehUndoUI();
  try{ lsdLS.setItem(MEH_SAVE_KEY, s); }catch(e){}
}
function mehRecord(){
  if(mehRestoring) return;
  clearTimeout(mehHistTimer);
  mehHistTimer = setTimeout(mehCommit, 400);
}
// a change still waiting for its 400 ms settle is committed before undo/redo acts
function mehFlush(){ if(mehHistTimer){ clearTimeout(mehHistTimer); mehCommit(); } }
// keep only known settings of the right type (saved files / old versions can't break the app)
function mehSanitize(o){
  const out = {};
  if(!o || typeof o!=='object') return out;
  Object.keys(MEH_BASE).forEach(k=>{
    const v = o[k], t = typeof MEH_BASE[k];
    if(t==='number' && typeof v==='number' && isFinite(v)) out[k] = v;
    else if(t==='string' && typeof v==='string' && v.length<40) out[k] = v;
    else if(t==='boolean' && typeof v==='boolean') out[k] = v;
  });
  if(MEH_PRESETS[o.presetIdx]) out.presetIdx = +o.presetIdx; else delete out.presetIdx;
  return out;
}
function mehApply(obj){
  mehRestoring = true; mehAutoToken++; mehFirst = null; mehAutoDue = false; if(!tRunning) mehKept = true;   /* a design that was saved or loaded is never placed again */ if($('meh-busy')) $('meh-busy').hidden = true;
  Object.keys(meh).forEach(k=> delete meh[k]);
  Object.assign(meh, MEH_BASE, mehSanitize(obj));
  if(MEH_PRESETS[meh.presetIdx]){ $('meh-preset').value = meh.presetIdx; $('meh-preset-note').textContent = MEH_PRESETS[meh.presetIdx].note; }
  meh.showGrid = APP.grid;
  clearTimeout(mehHistTimer);
  mehSyncUI(); mehRefresh();
  mehRestoring = false;
  mehLastSnap = mehSnap(); mehUndoUI();
  try{ lsdLS.setItem(MEH_SAVE_KEY, mehLastSnap); }catch(e){}
}
function mehUndo(){ mehFlush(); if(!mehHist.length) return; mehFut.push(mehLastSnap); mehApply(JSON.parse(mehHist.pop())); }
function mehRedo(){ mehFlush(); if(!mehFut.length) return; mehHist.push(mehLastSnap); mehApply(JSON.parse(mehFut.pop())); }
$('meh-undo').addEventListener('click', mehUndo);
$('meh-redo').addEventListener('click', mehRedo);
document.addEventListener('keydown', e=>{
  if(window.appTab!=='meh' || !(e.ctrlKey||e.metaKey)) return;
  if(e.target.closest && e.target.closest('input[type=number], input[type=text], textarea, select')) return;   // leave text editing alone
  const k = e.key.toLowerCase();
  if(k==='z' && !e.shiftKey){ e.preventDefault(); mehUndo(); }
  else if(k==='y' || (k==='z' && e.shiftKey)){ e.preventDefault(); mehRedo(); }
});
$('meh-save').addEventListener('click', async ()=>{
  const b = $('meh-save'), o = b.innerHTML;
  const data = JSON.stringify({ app:'Loudspeaker Designer', tab:'Multi Entry Horns', version:APP_VERSION, design: JSON.parse(mehSnap()) }, null, 2);
  if(!downloadsApi){ b.textContent = 'Unavailable'; setTimeout(()=> b.innerHTML = o, 1500); return; }
  try{ const res = await downloadsApi.save({ filename:'meh-design.json', data }); b.textContent = res.status==='saved' ? 'Saved' : 'Sent'; }
  catch(e){ b.textContent = e && e.code==='declined' ? 'Cancelled' : 'Failed'; }
  setTimeout(()=> b.innerHTML = o, 1500);
});
$('meh-load').addEventListener('click', ()=> $('meh-load-file').click());
$('meh-load-file').addEventListener('change', ()=>{
  const f = $('meh-load-file').files[0]; if(!f) return;
  const rd = new FileReader();
  rd.onload = ()=>{
    const b = $('meh-load'), o = b.innerHTML;
    try{
      const j = JSON.parse(rd.result), design = j && j.design ? j.design : j;
      const clean = mehSanitize(design);
      if(Object.keys(clean).length < 5) throw new Error('not a design');
      if(mehLastSnap){ mehHist.push(mehLastSnap); mehFut = []; }
      mehApply(Object.assign({}, MEH_BASE, clean));
      b.textContent = 'Loaded';
    }catch(err){ b.textContent = 'Not a design'; }
    setTimeout(()=> b.innerHTML = o, 1500);
    $('meh-load-file').value = '';
  };
  rd.readAsText(f);
});

// ---- collapsible sidebar sections (both tabs): click a heading, arrow shows state ----
function initCollapsibles(root){
  root.querySelectorAll('.sidepane section.grp > h2').forEach(h2=>{   // h2 data-key: a fixed name for headings whose text changes (Checks counts)
    if(h2.dataset.col) return; h2.dataset.col = '1';
    const sid = h2.closest('.sidepane').id;
    const chev = document.createElement('span'); chev.className = 'chev'; chev.textContent = '\u25BE';
    const dot = h2.querySelector('.dot'); if(dot) dot.replaceWith(chev); else h2.prepend(chev);
    const sec = h2.parentElement, key = 'lsd-col2-'+sid+'-'+(h2.dataset.key || (h2.textContent||'').trim().replace(/\s+/g,' ').slice(0,24));
    let open = false; try{ open = lsdLS.getItem(key)==='0'; }catch(e){}
    if(!open) sec.classList.add('collapsed');
    h2.addEventListener('click', e=>{
      if(e.target.closest('.seg, .tip, .pop, button, select, input')) return;   // controls in the heading still work
      sec.classList.toggle('collapsed');
      try{ lsdLS.setItem(key, sec.classList.contains('collapsed') ? '1' : '0'); }catch(err){}
    });
  });
}
initCollapsibles(document);

// ---- light / dark switch ----
const THEME_SUN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
const THEME_MOON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path fill="currentColor" d="M20.500 14.500A8.500 8.500 0 1 1 9.500 3.500a7 7 0 0 0 11 11z"/></svg>';
function setPaint(){ [['#set-theme', document.documentElement.getAttribute('data-theme')], ['#set-units', APP.units]].forEach(([q, v])=> document.querySelectorAll(q + ' button').forEach(b=>{ const on = b.dataset.v===v; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); }));
  const tb = $('btn-theme'), dk = document.documentElement.getAttribute('data-theme')==='dark', tt = dk ? 'Light theme' : 'Dark theme'; if(tb && tb.title!==tt){ tb.innerHTML = dk ? THEME_SUN : THEME_MOON; tb.title = tt; tb.setAttribute('aria-label', tt); } }   // v0.531 the sun or moon at the right end of the top bar   // v0.446 the General section in Settings
function applyTheme(dark){
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  setPaint();
  // the TL scene paints its own background colour -- re-read it from the page
  if(typeof scene!=='undefined' && scene) scene.background = new THREE.Color(getComputedStyle(document.body).getPropertyValue('background-color')||'#f3f5f7');
}
const THEME_DEFAULT = 'dark';   // v3.84 the app starts dark; Theme in Settings switches, and the choice is remembered
let lsdDark = THEME_DEFAULT==='dark';
try{ const v = lsdLS.getItem('lsd-theme'); if(v) lsdDark = v==='dark'; }catch(e){}
applyTheme(lsdDark);
if($('btn-theme')) $('btn-theme').addEventListener('click', ()=> themeSet(!lsdDark));
function themeSet(dark){ lsdDark = !!dark; applyTheme(lsdDark); try{ lsdLS.setItem('lsd-theme', lsdDark ? 'dark' : 'light'); }catch(e){} }

// ---- top-level app tabs ----
// Extra tabs register here: TABS[id] = { show(), hide() }
const TABS = {};
// v3.39: Enclosure = Material (Sheets / Free shape) then type (Sealed / Ported / TL); with Free shape the type sets the print
const ENC_TYPES = ['sealed','ported','tl'];
function encPrintType(){ const s = GT.print.s, f = prtFam(s); return f==='line' || (f==='enc' && s.vent==='line') ? 'tl' : f==='enc' ? (s.vent==='none' ? 'sealed' : 'ported') : null; }
function encSpk(){ return typeof FLOW!=='undefined' && FLOW && FLOW.spk ? FLOW.spk : window.appTab; }
function encCurType(){ const a = encSpk(); return a==='print' ? encPrintType() : ENC_TYPES.includes(a) ? a : null; }
function encSync(){ const mat = encSpk()==='print' ? 'print' : 'sheets';
  document.querySelectorAll('.matsel button').forEach(b=>{ b.classList.toggle('active', b.dataset.mat===mat); b.setAttribute('aria-selected', b.dataset.mat===mat); }); if(typeof flowSync==='function' && FLOW.ready) flowSync(); }
function encSetPrint(ty){ const s = GT.print.s, f = prtFam(s), ch = {};
  if(ty==='sealed'){ if(f!=='enc') ch.shape = 'sphere'; ch.vent = 'none'; }
  if(ty==='ported'){ if(f!=='enc') ch.shape = 'sphere'; ch.vent = ['round','slot','wall'].includes(s.vent) ? s.vent : 'round'; }
  if(ty==='tl'){ if(f==='enc') ch.vent = 'line'; else ch.shape = 'spiral'; }
  if(Object.keys(ch).some(k=> s[k]!==ch[k])){ Object.assign(s, ch); GT.print.lastFix = null; gChanged(GT.print); } }
function encType(ty){ try{ lsdLS.setItem('lsd-enc-type', ty); }catch(e){} if(encSpk()==='print'){ if(window.appTab!=='print') setAppTab('print'); encSetPrint(ty); encSync(); } else setAppTab(ty); }
function encMaterial(m){ const cur = encCurType(); let last = null; try{ last = lsdLS.getItem('lsd-enc-type'); }catch(e){}
  if(m==='print'){ if(encSpk()!=='print'){ const from = encSpk(), moved = encCarry(from, 'print'), one = lsdOne.print(from); setAppTab('print'); if(one){ prtSeqSync(GT.print.s); gChanged(GT.print); gRefresh(GT.print); clearTimeout(GT.print.timer); gCommit(GT.print); try{ gDraw(GT.print); gFrame(GT.print); }catch(e){} encSync(); return; } if(cur && cur!==encPrintType()) encSetPrint(cur); const P = GT.print.s; prtSeqSync(P); if((moved || P._szNew!==false || (g=>{ try{ return !GT.print.compute(P).ok; }catch(e){ return false; } })()) && P.size && P.size!=='custom'){ prtSizeApply(P); P._szNew = false; gChanged(GT.print); gRefresh(GT.print); clearTimeout(GT.print.timer); gCommit(GT.print); try{ gDraw(GT.print); gFrame(GT.print); }catch(e){} } } }   // v0.388
  else if(encSpk()==='print'){ const to = cur || (ENC_TYPES.includes(last) ? last : 'sealed'); encCarry('print', to); const one = lsdOne.box(to); setAppTab(to); if(one){ gChanged(GT[to]); gRefresh(GT[to]); clearTimeout(GT[to].timer); gCommit(GT[to]); try{ gDraw(GT[to]); gFrame(GT[to]); }catch(e){} } }
  encSync(); }
// v3.34: header groups. Enclosure = Sealed / Ported / TL / Free shape, Panel = Open Baffle / ESL / Planar; a selector at the top of the left pane picks the member
var TAB_GROUPS = { cab:{ label:'Enclosure', members:['sealed','ported','tl','print'], names:{ sealed:'Sealed', ported:'Ported', tl:'TL', print:'Free shape' } },
  panel:{ label:'Panel', members:['ob','esl','planar'], names:{ ob:'Open Baffle', esl:'Electrostatic', planar:'Planar' } } };
function tabGroupOf(t){ for(const g in TAB_GROUPS) if(TAB_GROUPS[g].members.includes(t)) return g; return null; }
function tabGroupLast(g){ let t = null; try{ t = lsdLS.getItem('lsd-grp-' + g); }catch(e){} return TAB_GROUPS[g].members.includes(t) && !(typeof FLOW_OFF!=='undefined' && FLOW_OFF.includes(t)) ? t : TAB_GROUPS[g].members[0]; }
function setAppTab(t){
  if(TAB_GROUPS[t]) t = tabGroupLast(t);
  if(!$('tab-'+t)) t = 'tl';
  const flowPrev = window.appTab && $('tab-'+window.appTab) ? $('tab-'+window.appTab).querySelector('.sidepane') : null, flowY = flowPrev ? flowPrev.scrollTop : null;
  window.appTab = t;
  if(typeof flowEnter==='function') flowEnter(t);
  const grp = tabGroupOf(t); if(grp){ try{ lsdLS.setItem('lsd-grp-' + grp, t); }catch(e){} }
  document.querySelectorAll('.apptab').forEach(b=> b.classList.toggle('active', b.dataset.tab===t || (!!grp && b.dataset.tab===grp)));
  document.querySelectorAll('.grpsel button').forEach(b=> b.classList.toggle('active', b.dataset.sel===t)); if(typeof encSync==='function') encSync();
  document.querySelectorAll('.tabpane').forEach(p=> p.hidden = p.id!=='tab-'+t);
  tabsLabel();
  document.querySelector('header').classList.remove('tabs-open');
  try{ lsdLS.setItem('lsd-tab', t); }catch(e){}
  if(t==='tl'){ onResize(); }
  else if(t==='meh'){ mehEnsureScene(); mehOnResize(); if(mehAutoDue && meh.mode==='auto') mehRunAuto(); mehRefresh(); }
  else if(TABS[t] && TABS[t].show) TABS[t].show();
  ovlLive();
  if(typeof flowShown==='function') flowShown(t, flowY);
  try{ hsCellPlace(); }catch(e){}   // v3.78
}
document.querySelectorAll('.apptab').forEach(b=> b.addEventListener('click', ()=> setAppTab(b.dataset.tab)));
function tabsLabel(){ const cur = document.querySelector('#apptabs .apptab.active .'+(window.innerWidth<600?'tshort':'tfull')) || document.querySelector('.apptab.active .'+(window.innerWidth<600?'tshort':'tfull')), g = tabGroupOf(window.appTab); if(cur) $('tabs-cur').textContent = cur.textContent + (g ? ' · ' + TAB_GROUPS[g].names[window.appTab] : ''); }
// tabs collapse to short labels, then to a burger menu, when the header runs out of room
function fitTabs(){
  const hd = document.querySelector('header'), nav = $('apptabs');
  const open = hd.classList.contains('tabs-open');
  hd.classList.remove('tabs-collapsed','tabs-short','tabs-open');
  const over = ()=> nav.scrollWidth > nav.clientWidth + 1;
  if(over()){ hd.classList.add('tabs-short'); if(over() || window.innerWidth < 560) hd.classList.add('tabs-collapsed'); }
  if(open && hd.classList.contains('tabs-collapsed')) hd.classList.add('tabs-open');
  tabsLabel();
}
$('tabs-burger').addEventListener('click', e=>{ e.stopPropagation(); document.querySelector('header').classList.toggle('tabs-open'); $('hm-menu').hidden = true; });
window.addEventListener('resize', fitTabs);
if(window.ResizeObserver) new ResizeObserver(fitTabs).observe(document.querySelector('header'));
// header menu
function hmSet(open){ $('hm-menu').hidden = !open; $('hm-btn').setAttribute('aria-expanded', open ? 'true' : 'false'); }
$('hm-btn').addEventListener('click', e=>{ e.stopPropagation(); hmSet($('hm-menu').hidden); document.querySelector('header').classList.remove('tabs-open'); });
document.addEventListener('click', e=>{
  if(!e.target.closest('#hm-menu, #hm-btn')) hmSet(false);
  if(!e.target.closest('#apptabs, #tabs-burger')) document.querySelector('header').classList.remove('tabs-open');
});
document.addEventListener('click', e=>{ const b = e.target.closest('[data-ovl]'); if(!b) return; hmSet(false); document.body.classList.remove('side-open'); openOvl(b.dataset.ovl); });
$('ovl-close').addEventListener('click', closeOvl);
document.querySelector('#ovl .ovl-back').addEventListener('click', closeOvl);
document.addEventListener('keydown', e=>{
  if(e.key!=='Escape') return;
  if(!$('ovl').hidden) closeOvl();
  else if(!$('hm-menu').hidden) hmSet(false);
  else document.body.classList.remove('side-open');
  document.querySelector('header').classList.remove('tabs-open');
});
// phones / tablets: the left pane slides over the 3D view
$('side-toggle').addEventListener('click', ()=> document.body.classList.toggle('side-open'));
$('side-back').addEventListener('click', ()=> document.body.classList.remove('side-open'));
// keep each 3D view sized to its box, whatever moves it (pane slide, rotation, zoom level)
if(window.ResizeObserver){
  new ResizeObserver(()=>{ if(window.appTab==='tl') onResize(); }).observe($('viewport'));
  new ResizeObserver(()=>{ if(window.appTab==='meh') mehOnResize(); }).observe($('meh-viewport'));
}
// app-wide Display settings (grid on/off + transparency, same on every tab)
document.querySelectorAll('[data-app]').forEach(el=> el.addEventListener('input', ()=>{
  APP[el.dataset.app] = el.type==='checkbox' ? el.checked : parseFloat(el.value);
  appApply(); if(el.dataset.app==='showDrv' && window.appTab==='tl') refresh();
}));
// Cut list window: shows the current tab's cut list, live
OVL.cutlist = { title:()=> (window.appTab==='meh' ? 'Horn cut list' : 'Cut list'), live:true, render(body, tools, first){
  const pre = window.appTab==='meh' ? 'meh-' : '';
  const tbl = $(pre+'cutlist-table'); if(!tbl){ body.innerHTML = '<div class="ovl-empty">This tab has no cut list.</div>'; return; }
  body.innerHTML = '<table class="cutlist">'+tbl.innerHTML+'</table>' + (pre && $('meh-cut-note').innerHTML ? '<div class="note" style="margin-top:12px">'+$('meh-cut-note').innerHTML+'</div>' : '');
  if(first){
    tools.innerHTML = '<span class="ovl-live">live</span>';
    [['Copy','btn-copy'],['CSV','btn-csv']].concat(pre ? [['DXF','btn-dxf']] : [['DXF','btn-dxf-tl']]).forEach(([t,id])=>{
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = t;
      b.addEventListener('click', ()=> $(pre+id).click()); tools.appendChild(b);
    });
  }
}};
{ let saved = null; try{ saved = lsdLS.getItem(MEH_SAVE_KEY); }catch(e){}
  let restored = false;
  if(saved){ try{ const o = JSON.parse(saved); if(Object.keys(mehSanitize(o)).length > 5){ mehApply(o); restored = true; } }catch(e){} }
  if(!restored) mehLoadPreset(0);
}
let lsdStart = 'sealed';
try{ lsdStart = lsdLS.getItem('lsd-tab') || 'sealed'; }catch(e){}

// =====================================================================
// v3.12 header-menu windows: CHANGELOG, ROADMAP, LICENSE, TEST, LIBRARY
// =====================================================================
const escH = s=> String(s==null?'':s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const WHO_REQ = 'Dean Hawes', WHO_BUILT = 'Claude (Anthropic)';
async function lsdSave(filename, data, btn){
  const o = btn ? btn.textContent : '';
  if(!downloadsApi){ if(btn){ btn.textContent = 'Unavailable here'; setTimeout(()=> btn.textContent = o, 1500); } return false; }
  try{ const r = await downloadsApi.save({ filename, data }); if(btn) btn.textContent = r.status==='saved' ? 'Saved' : 'Sent'; }
  catch(e){ if(btn) btn.textContent = e && e.code==='declined' ? 'Cancelled' : 'Could not save'; }
  if(btn) setTimeout(()=> btn.textContent = o, 1500);
  return true;
}
function lsdCopy(text, btn){
  const o = btn ? btn.textContent : '';
  const done = ok=>{ if(btn){ btn.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(()=> btn.textContent = o, 1300); } };
  if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=>done(true), ()=>done(false)); else done(false);
}
function toolBtn(tools, label, fn, cls){ const b = document.createElement('button'); b.className = 'btn'+(cls?' '+cls:''); b.textContent = label; b.addEventListener('click', ()=> fn(b)); tools.appendChild(b); return b; }

// ---------------- CHANGELOG (newest first; add an entry with every release) ----------------
