// ---- v3.83 the drivers above the woofer: their order on the front (top first, set under Speaker type) and, in a box, a sealed chamber for each
var DRV_ROLES = { t:'Tweeter', u:'Upper mid', m:'Midrange', w:'Woofer' }, DRV_TITLES = { t:'Tweeter', u:'Upper midrange', m:'Midrange', w:'Woofer' };
// v3.87 the order of every driver on the front, the woofer included (top first)
function drvOrderGet(){ const o = (typeof FLOW!=='undefined' && FLOW && Array.isArray(FLOW.order) ? FLOW.order : []).filter((r, i, a)=> 'tumw'.includes(r) && a.indexOf(r)===i); ['t','u','m','w'].forEach(r=>{ if(!o.includes(r)) o.push(r); }); return o; }
function drvSeq(id){ const w = mntWays(id) || {}, on = { t:!!w.tw, u:!!w.up, m:!!w.mid, w:true }; return drvOrderGet().filter(r=> on[r]); }   // the drivers in use, top first
function drvDown(id){ const q = lsdMouth.drvIn(id); return q.slice(q.indexOf('w') + 1); }   // the drivers below the woofer, top first
function drvUp(id){ const q = lsdMouth.drvIn(id); return q.slice(0, q.indexOf('w')); }   // the drivers above the woofer, top first
function hnOn(id){ try{ return (id==='sealed' || id==='ported') && !!(GT.xo && GT.xo.s.tHorn) && flowHasXo(); }catch(e){ return false; } }
function mntUpDrv(r){ const D = mntDrv(mntXo(r), DRV_ROLES[r]); if(r==='t'){ D.tw = true; D.dome = GT.xo ? GT.xo.s.tDome : 26; } return GT.xo ? lsdMouth.hole(D, GT.xo.s, r) : D; }
const mntSp = D=> lsdMouth.sp(D);   // v0.516 the height a driver takes on the front, with its waveguide or horn
// v0.424 every driver of a band, top first
function mntUpDrvs(r){ return Array.from({ length:bandN(r) }, (_, i)=>{ const D = mntUpDrv(r); if(i) D.who = bandName(r, i); return D; }); }
// a new order for the drivers that are in use; the ones not in use keep their places
function drvOrderMerge(act){ const full = drvOrderGet(), q = act.slice(); return full.map(r=> act.includes(r) ? q.shift() : r); }
function drvOrderSet(act){ FLOW.order = drvOrderMerge(act); try{ lsdLS.setItem('lsd-order', JSON.stringify(FLOW.order)); }catch(e){} if(FLOW.spk==='print') prtSeqSync(GT.print.s);
  try{ if(GT.xo && flowLinkXo()) gChanged(GT.xo); }catch(e){} try{ const t = GT[FLOW.spk]; if(t && t.pane) gRefresh(t); else if(FLOW.spk==='tl') refresh(); }catch(e){} try{ mntSync(); }catch(e){} try{ flowBuild(); }catch(e){} drvOrderPaint(); }
// chamber volume: set by hand, or about 1.4 L for a 130 mm frame, growing with the cube of the size (a tweeter's back is sealed: it only needs room)
function chAuto(od){ return Math.min(8, Math.max(0.25, 1.4*Math.pow((od || 120)/130, 3))); }
function chVol(s, r, od){ if(r==='t') return 0; const v = +s[r + 'ChV'] || 0; return v > 0 ? v : chAuto(od); }
function boxHeadH(t){ const b = t && t.d && t.d.box; return b && b.hW ? b.h - b.hW : 0; }
function boxOuter(b, t){ if(ownBox(b)) return b; if(!b.shape || b.shape==='rect'){ Object.assign(b, { W:b.w + 2*t, H:b.h + 2*t, D:b.d + 2*t, WF:b.w + 2*t }); return b; }
  const pr = boxProfile(b), Q = polyOffset(pr.pts, t), us = Q.map(q=> q[0]), vs = Q.map(q=> q[1]), du = Math.max(...us) - Math.min(...us), dv = Math.max(...vs) - Math.min(...vs);
  if(pr.axis==='x') Object.assign(b, { W:b.w + 2*t, H:dv, D:du }); else Object.assign(b, { W:du, H:b.h + 2*t, D:dv });
  if(pr.axis==='z') Object.assign(b, { W:du, H:dv, D:b.d + 2*t });
  b.WF = b.shape==='splay' || b.shape==='cut' || b.shape==='hex' ? Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]) : b.W; return b; }
// inside cross-section (mm²) at a height y above the inside floor; a sloped back keeps its slope up past the woofer's chamber
function boxAreaAt(b, h0, dT0, y){ if(shpNew(b)) return shpArea(b, h0, y); if(b.shape==='round') return b.w*b.d - (4 - Math.PI)*b.r*b.r; if(b.shape==='splay') return b.d*(b.w + b.wF)/2;
  if(b.shape==='slope') return b.w*Math.max(0, b.d - (b.d - dT0)*y/h0); return b.w*b.d; }
// the woofer's chamber stays as it was (its net volume and tuning do not change); the other drivers' chambers stack above it, each behind a divider
// v3.85 which drivers share which chamber: a mid or upper mid has its own; a sealed-back tweeter sits on the front of the chamber below it (the woofer's if nothing else is below), unless it is given its own
// which drivers share which chamber: each mid, upper mid and the woofers have their own; a sealed-back tweeter sits on the front of the chamber below it (above it if it is the lowest), unless it is given its own
function chPlan(id, s){ const Q = id ? lsdMouth.drvIn(id) : ['w'], own = !!(s && s.tCh), G = []; let tw = false;
  Q.forEach(r=>{ if(r==='t' && !own){ tw = true; return; } G.push(tw ? ['t', r] : [r]); tw = false; });
  if(tw){ if(G.length) G[G.length - 1].push('t'); else G.push(['t']); }
  const wi = G.findIndex(g=> g.includes('w')), wg = wi >= 0 ? G[wi] : ['w'], at = wg.indexOf('w');
  return { zones:wi >= 0 ? G.slice(0, wi) : G, lower:wi >= 0 ? G.slice(wi + 1) : [], wRoles:wg.slice(0, at), wBelow:wg.slice(at + 1) }; }
function chNeed(roles, clr){ return roles.flatMap(r=> mntUpDrvs(r)).reduce((a, D, i)=> a + Math.max(D.cut || 0, (mntSp(D) || 0) + clr) + (i ? 10 : 0), 0); }
// the woofer's chamber keeps its shape and net volume; the other drivers' chambers stack above and below it (v3.87), each behind a divider
function boxHead(b, s, t, id){ const P = chPlan(id, s); return b.shape==='own' ? (P.zones.length || P.lower.length) && !b.bad ? lsdBody.stack(b, o=> boxHead0(o, s, t, id)) : (delete b.headPending, b) : b.shape==='taper' && (P.zones.length || P.lower.length) ? shpHead(b, shpK(s), Math.max(60, (+s.frameD || 0)*0.55, drvDepMin(s, t)), o=> boxHead0(o, s, t, id)) : boxHead0(b, s, t, id); }
function boxHead0(b, s, t, id){ delete b.headPending; const P = chPlan(id, s); let Z = P.zones, Lw = P.lower; if((b.shape==='slope' || b.shape==='taper' || b.shape==='own') && Lw.length){ Z = Z.concat(Lw); Lw = []; b.chSlope = true; } if(!Z.length && !Lw.length) return b;
  const h0 = b.h, dT0 = b.dT || b.d, clr = s.clr || 0; let short = false;
  const mk = (roles, y0, A)=>{ const main = roles.find(r=> r!=='t') || 't', hd = chNeed(roles, clr), need = hd + 20, Vs = roles.reduce((a, r)=> a + chVol(s, r, mntUpDrv(r).od)*bandN(r), 0), V = Vs*1e6; let h = 0, acc = 0;
    if(V > 0) while(acc < V && h < 4000){ const a = A(y0 + h + 0.5); if(!(a > 1000)){ short = true; break; } acc += a; h++; }
    h = Math.max(h, need); return { r:main, roles, hd, who:roles.map(q=> DRV_ROLES[q]).join(' + '), y0, y1:y0 + h, Vset:Vs, auto:roles.filter(q=> q!=='t').every(q=> !(+s[q + 'ChV'] > 0)) }; };
  const lower = []; let y = 0; Lw.slice().reverse().forEach(roles=>{ const z = mk(roles, y, ()=> boxAreaAt(b, h0, dT0, 0)); z.lower = true; lower.unshift(z); y = z.y1 + t; });
  const w0 = y, A = yy=> boxAreaAt(b, h0, dT0, yy - w0), upper = []; y = w0 + h0;
  Z.slice().reverse().forEach(roles=>{ y += t; const z = mk(roles, y, A); upper.unshift(z); y = z.y1; });
  const zones = upper.concat(lower); zones.forEach(z=>{ let v = 0; for(let yy = z.y0; yy < z.y1; yy++) v += A(yy + 0.5); z.V = v/1e6; });
  b.hW = h0; b.wY0 = w0; b.h = y; b.ch = zones; if(b.shape==='step') b.ys += w0; if(b.shape==='taper'){ b.wT = Math.max(1, shpWide(b, h0, y)); if(b.wT < 60) b.chWarn = 'The sides lean in too far for the other drivers\' chambers: use a wider top.'; } if(b.shape==='slope'){ b.dT = Math.max(1, b.d - (b.d - dT0)*y/h0); b.k = b.dT/b.d; if(b.dT < 60) short = true; }
  if(short) b.chWarn = 'The sloped back leaves too little depth at the top for the other drivers\' chambers: use less slope (a larger top depth), or a rectangular box.';
  return boxOuter(b, t); }
// keep the part of a polygon (u, v) between two heights
function polyClipV(P, v0, v1){ const cut = (Q, keep, at)=>{ const o = []; for(let i=0;i<Q.length;i++){ const a = Q[i], c = Q[(i+1)%Q.length], ia = keep(a[1]), ic = keep(c[1]);
      if(ia) o.push(a); if(ia!==ic){ const k = (at - a[1])/(c[1] - a[1]); o.push([a[0] + (c[0] - a[0])*k, at]); } } return o; };
  let Q = P; if(v0!=null) Q = cut(Q, v=> v >= v0, v0); if(v1!=null && Q.length) Q = cut(Q, v=> v <= v1, v1); return Q; }
// the dividers in the model: a panel the shape of the inside, under each chamber
function chDraw(g, d, s){ const b = d && d.box; if(!b || !b.ch || !b.ch.length) return; const t = +s.t || 18, pr = boxProfile(b), map = boxMap(pr, t), mat = gMat(0xd9c9a6, Math.max(0.6, APP.panelOp)), L = pr.len, l0 = pr.axis!=='y' ? -L/2 : 0;
  b.ch.forEach(z=>{ const d0 = z.lower ? z.y1 : z.y0 - t, d1 = d0 + t; let geo = null; if(ownBox(b)) geo = ownDivider(b, d0, t); else if(pr.axis==='y') geo = gPrismGeo(pr.pts, d0, d1, map); else { const Q = polyClipV(pr.pts, d0 + (b.shape==='step' ? 0.01 : 0), d1); if(Q.length >= 3) geo = gPrismGeo(Q, l0, l0 + L, map); }
    if(!geo) return; const m = new THREE.Mesh(geo, mat); m.userData.chamber = z.r; g.add(m); gEdges(m, g); }); }
function chDivDims(b, yd){ const r = Math.round; if(ownBox(b)){ const P = lsdBody.level(b, yd).flat(), x = P.map(p=> p[0]), z = P.map(p=> p[1]); return P.length ? { a:Math.max(...x) - Math.min(...x), b:Math.max(...z) - Math.min(...z), note:'; trim it to the inside of the box at that height' } : { a:b.w, b:b.d, note:'' }; } if(b.shape==='taper') return { a:b.w - (b.w - b.wT)*(yd - (b.D - b.d)/4)/b.h, b:b.d, note:'; bevel its two ends to the leaning sides' }; if(b.shape==='step') return { a:b.w, b:b.d - (yd > b.ys + 1 ? b.sd : 0), note:yd > b.ys && b.ys > yd - (+b.D - b.d)/2 - 1 ? '; level with the step' : '' };
  if(b.shape==='cut') return { a:b.w, b:b.d, note:`; cut its two front corners off at 45°, ${r(b.c)} mm each way` }; if(b.shape==='hex') return { a:b.w, b:b.d, note:`; a hexagon, ${r(b.wF)} mm at the front and back, every corner 120°` }; if(b.shape==='round') return { a:b.w, b:b.d, note:`; round its four corners to R${r(b.r)} mm to match the walls` };
  if(b.shape==='splay') return { a:b.w, b:b.d, note:`; a trapezium: ${r(b.w)} mm along the back, ${r(b.wF)} along the front` };
  if(b.shape==='slope'){ const pr = boxProfile(b), Q = polyClipV(pr.pts, yd - 0.5, yd + 0.5), us = Q.map(q=> q[0]); return { a:b.w, b:Math.max(...us) - Math.min(...us), note:'; bevel the back edge to the slope' }; }
  return { a:b.w, b:b.d, note:'' }; }
function chRows(d, s){ const b = d && d.box; if(!b || !b.ch || !b.ch.length) return []; const r = Math.round, t = +s.t || 18;
  return b.ch.map(z=>{ const top = z.lower ? z.y1 + t : z.y0, q = chDivDims(b, top - t/2); return { part:'Chamber divider (' + (z.lower ? 'above' : 'under') + ' the ' + z.who.toLowerCase() + ')', qty:1, a:r(q.a), b:r(q.b), thk:t, note:`glue to all four walls, its top ${r(top)} mm above the inside floor; seal every edge so no air passes between chambers` + q.note }; }); }
function chSay(z){ return z.r==='t' ? `${z.who} ${Math.round(z.y1 - z.y0)} mm high (a sealed space of its own)` : `${z.who} ${gFix(z.V, 1)} L${z.auto ? ' (auto)' : ''}`; }
function chNotes(id, d, s, n){ const b = d && d.box, S = b && s===GT[id].s && window.lsdD2 && lsdD2.solidOf ? lsdD2.solidOf(id) : null;
  if(b && d.ok!==false){ const L = mntBoxLayout(id, d, s).front.filter(o=> o.kind==='drv' && /woofer/i.test(o.who)), seen = {}; L.forEach(o=>{ if(seen[o.who.replace(/ \d+$/, '')]) return; const known = o.mdep > 0, reach = Math.ceil((known ? o.mdep : drvDepEst(o)) - s.t + (o.depth || 0) - 0.01), y = Math.min(Math.max(0, o.y - s.t), b.h), room = Math.floor((S ? lsdD2.depthAt(S, o.y) : ownBox(b) ? ownDeep(b, o.y) : b.shape==='slope' ? b.d - (b.d - b.dT)*y/b.h : b.d - (shpBack(b, s.t, o.y) ? b.sd : 0)) + 0.01), gap = room - reach; if(gap >= (known ? 8 : 0)) return; seen[o.who.replace(/ \d+$/, '')] = 1;
      n.push([gap < 0 && known ? 'bad' : 'warn', `The ${o.who.toLowerCase()} reaches ${known ? '' : 'about '}${reach} mm in behind the front, and the box is ${room} mm deep there, so it ${gap < 0 ? (known ? 'hits' : 'would hit') + ' the back' : 'almost touches the back'}.` + (known ? '' : ' Its depth is an estimate: check the datasheet.') + (S ? ' Make it deeper in 2D edit.' : ' Use a bigger volume, or a shallower driver.')]); }); }
  if(b && d.ok!==false && s.mDep > 0 && !drvHeld(s) && (!s.roomy || s.roomy===0.5)){ let q = null; try{ q = GT[id].compute(Object.assign({}, s, { roomy:1 })); }catch(e){} const z = x=> [x.W, x.D, x.H].map(Math.round).join(' × '); if(q && q.ok!==false && z(q.box)!==z(b)) n.push(['warn', `This box was ${s.roomy===0.5 ? 'saved before the app knew how deep the woofer is' : 'sized before the app made room for the woofer'}, so it keeps its size: ${z(b)} mm (W × D × H). With room for the woofer it would be ${z(q.box)} mm, and the cut list would change.`, ['Make room for the woofer', o=>{ o.roomy = 1; }], ['Keep this size', o=>{ o.roomy = o.roomy===0.5 ? 0.25 : -1; }]]); }
  if(b && d.Vdrv > 0.05) n.push(['', `The woofer${d.N > 1 ? 's take' : ' takes'} about ${gFix(d.Vdrv, 1)} L (worked out from ${d.N > 1 ? 'their' : 'its'} depth and size), so the box has grown by that much to keep ${gFix(d.Vb || s.Vb, 1)} L of air.`]);
  if(b && b.small){ const v = Math.ceil(b.small*1.02 + 0.5); n.push(['warn', `${gFix(d.Vb, 1)} L is too small for these drivers: with all of them on the front, the box is too shallow behind the woofer. They need about ${v} L.`, [`Make it ${v} L`, q=>{ if('vbMode' in q) q.vbMode = 'vb'; q.Vb = v; }]]); }
  if(!b || !b.ch || !b.ch.length) return; const t = +s.t || 18;
  const P = chPlan(id, s), tws = P.wRoles.length ? ' The tweeter\'s back is sealed, so it sits on the woofer chamber\'s front.' : (b.ch.some(z=> z.roles && z.roles.length > 1) ? ' The tweeter\'s back is sealed, so it shares a chamber\'s front.' : '');
  n.push(['', `${b.ch.some(z=> z.r!=='t') ? 'The midrange and upper mid each sit in their own sealed chamber, so they do not feel the woofer\'s air' : 'The tweeter sits in its own sealed chamber on top'}: ${b.ch.map(chSay).join(', ')}.${tws} The woofer's ${gFix(d.Vb, 1)} L chamber keeps its size, so its tuning is unchanged; the box is ${Math.round(b.h - b.hW + 0)} mm taller for them. Drag a driver row by its handle to change the order.`]);
  if(b.chSlope) n.push(['', 'A sloped box keeps the woofer chamber at the bottom, so the drivers set below the woofer sit in chambers above it.']);
  b.ch.forEach(z=>{ if(z.r!=='t' && z.V > z.Vset*1.5 + 0.2) n.push(['', `The ${z.who.toLowerCase()} chamber is ${gFix(z.V, 1)} L, more than the ${gFix(z.Vset, 1)} L set, because the driver needs that much height on the front. Fill it loosely with fibre if the mid sounds boomy.`]); });
  if(b.chWarn) n.push(['warn', b.chWarn]); }
function chMaths(d, s){ const b = d && d.box; if(!b || !b.ch || !b.ch.length) return ''; const r = Math.round;
  return `<div class="mth"><h4>Driver chambers</h4><div class="formula">woofer chamber: ${gFix(d.Vb, 1)} L net, ${r(b.hW)} mm of the inside height (unchanged)\n${b.ch.map(z=> `${z.who}: ${r(z.y1 - z.y0)} mm high = ${gFix(z.V, 2)} L` + (z.r==='t' ? '' : `  (set ${gFix(z.Vset, 2)} L${z.auto ? ', auto' : ''})`)).join('\n')}\nauto volume ≈ 1.4 L × (frame Ø / 130 mm)³, at least the height the driver needs + 20 mm</div><p>A midrange shares no air with the woofer: the woofer's pressure would push its cone about. Each chamber is the box's inside section times its height, a divider (one board thick) under it. The auto size is a rule of thumb that puts a typical midrange's sealed resonance well below its crossover; for a particular driver use the maker's recommended volume (Driver chambers). A dome tweeter's back is already sealed, so it needs no chamber: it sits on the front of the chamber below it, unless Tweeter in its own chamber is ticked (for an open-back tweeter or a ribbon). When more drivers need more front, the box grows taller and gets narrower, then shallower, at the same net volume (v0.446).</p></div>`; }
['sealed','ported'].forEach(id=>{ const T = GT[id], c0 = T.cut, n0 = T.notes, m0 = T.maths, d0 = T.draw;
  T.cut = (d, s)=> c0(d, s).concat(chRows(d, s));
  T.notes = (d, s)=>{ const n = n0(d, s); try{ chNotes(id, d, s, n); }catch(e){} return n; };
  T.maths = (d, s)=> m0(d, s) + chMaths(d, s);
  T.draw = (g, d, s)=>{ d0(g, d, s); try{ chDraw(g, d, s); }catch(e){ if(window.lsdLog) lsdLog('chambers', e); } };
  T.guide += `<ul><li><b>2, 3 and 4-way boxes</b> (v3.83): the box grows so every driver fits on the front. The woofer keeps its chamber (and its net volume) at the bottom; the midrange, upper midrange and tweeter each get their own sealed chamber above it, behind a divider that is drawn in the model and listed in the cut list. Their sizes are under <b>Driver chambers</b> (0 = auto). Change the order with the six-dot handle on each driver row under Type & Elements (drag it, or focus it and use the arrow keys). Since v3.87 the woofer can go anywhere too: its chamber, port, slot and braces move with it and the other chambers sit above and below it. Since v0.423 the handle is at the far right of the row's buttons, and the whole row is a handle: drag it from anywhere that is not a control or a field.</li></ul>`; });
// ---- the Drivers, top to bottom list under Speaker type
// v3.87 the order is set on the driver rows themselves (their six-dot handles); this spot now says which drivers were picked to match
function drvOrderPaint(){ if(typeof FLOW==='undefined' || !FLOW || !FLOW.ready) return; const msg = FLOW.autoMsg || '', sig = msg;
  document.querySelectorAll('.drv-order').forEach(el=>{ el.hidden = true; el.innerHTML = ''; }); flowSayPaint();   // v0.388 the note is an i beside the drivers line
  try{ drvHandles(); }catch(e){} }
function drvOrderOpen(r){ const ti = DRV_TITLES[r] === 'Woofer' ? null : DRV_TITLES[r], sp = flowPane(window.appTab); if(!sp) return; if(typeof wsGo==='function' && wsOn && wsOn()) wsGo('drivers');
  const sec = [...sp.querySelectorAll(':scope > section.grp')].find(x=> ti ? flowSecT(x)===ti : flowIsDrv(x)); if(!sec) return; if(sec.classList.contains('collapsed')){ const h = sec.querySelector(':scope > h2'); if(h) h.click(); } try{ sec.scrollIntoView({ block:'nearest' }); }catch(e){} }
document.addEventListener('click', e=>{ const el = e.target.closest && e.target.closest('.drv-order button'); if(!el) return; const row = el.closest('.dro-row'), r = row && row.dataset.r; if(!r) return;
  if(el.classList.contains('dro-n')){ drvOrderOpen(r); return; }
  if(el.classList.contains('dro-mv')){ const up = drvUp(FLOW.spk), i = up.indexOf(r), j = i + (+el.dataset.d); if(i < 0 || j < 0 || j >= up.length) return; [up[i], up[j]] = [up[j], up[i]]; drvOrderSet(up); } });
// drag by the handle (pointer events, so it works with a finger too)
var DRO = null;
document.addEventListener('pointerdown', e=>{ const h = e.target.closest && e.target.closest('.drv-order .dro-row:not(.dro-lock) .dro-h'); if(!h) return; const row = h.parentElement, box = row.parentElement; e.preventDefault();
  DRO = { row, box, id:e.pointerId, moved:false }; row.classList.add('dro-drag'); try{ h.setPointerCapture(e.pointerId); }catch(x){} });
document.addEventListener('pointermove', e=>{ if(!DRO || e.pointerId!==DRO.id) return; const rows = [...DRO.box.querySelectorAll('.dro-row:not(.dro-lock)')], lock = DRO.box.querySelector('.dro-lock');
  for(const o of rows){ if(o===DRO.row) continue; const rc = o.getBoundingClientRect(), mid = rc.top + rc.height/2;
    if(e.clientY < mid && o.compareDocumentPosition(DRO.row) & Node.DOCUMENT_POSITION_FOLLOWING){ o.before(DRO.row); DRO.moved = true; break; }
    if(e.clientY > mid && o.compareDocumentPosition(DRO.row) & Node.DOCUMENT_POSITION_PRECEDING){ o.after(DRO.row); DRO.moved = true; break; } }
  if(lock && lock.nextElementSibling) lock.parentElement.appendChild(lock); });
['pointerup','pointercancel'].forEach(ev=> document.addEventListener(ev, e=>{ if(!DRO || e.pointerId!==DRO.id) return; const d = DRO; DRO = null; d.row.classList.remove('dro-drag');
  const order = [...d.box.querySelectorAll('.dro-row:not(.dro-lock)')].map(o=> o.dataset.r); if(d.moved){ d.box._sig = null; drvOrderSet(order); } }));
// ---- the midrange, upper midrange and tweeter settings sit in the speaker's Drivers step (they belong to the crossover, so they are lent, not copied)
function flowGiveBack(x){ const h = flowPane('xo'); delete x.dataset.borrow; if(h && x.parentElement!==h) h.insertBefore(x, h.querySelector(':scope > section.g-chk')); FLOW.borrowed = (FLOW.borrowed || []).filter(y=> y!==x);
  try{ const sc = GT.xo.sections[+x.dataset.gsec], v = sc && sc.show && !sc.show(GT.xo.s) ? 'none' : ''; if(x.style.display!==v) x.style.display = v; }catch(e){} }   // whatever the other tab did to it there, it shows as the crossover says
function flowBorrowInit(){ const p = GT.xo && GT.xo.pane; if(!p || p._lend) return; p._lend = 1; const q1 = Element.prototype.querySelector, qa = Element.prototype.querySelectorAll;
  p.querySelector = function(sel){ const r = q1.call(this, sel); if(r || /:scope/.test(sel)) return r; for(const x of (FLOW.borrowed || [])){ if(x.matches(sel)) return x; const y = q1.call(x, sel); if(y) return y; } return null; };
  p.querySelectorAll = function(sel){ const a = qa.call(this, sel); if(/:scope/.test(sel) || !(FLOW.borrowed || []).length) return a; const o = [...a]; FLOW.borrowed.forEach(x=>{ if(x.matches(sel)) o.push(x); o.push(...qa.call(x, sel)); }); return o; }; }
// ---- v3.87 move a driver by the six-dot handle on its own row (drag, or the arrow keys); the woofer can go anywhere too
function drvEmpty(){ return !!(typeof FLOW!=='undefined' && FLOW && FLOW.empty) && drvXok(); }
// the woofer's row in the Crossover step is a link to the speaker's, and has the same buttons
function drvXoLink(x){ return x.classList.contains('flow-link') && x.classList.contains('flow-sub') && !!x.closest('#tab-xo'); }
function drvHandles(){ if(typeof FLOW==='undefined' || !FLOW || !FLOW.ready) return; drvWrapUse(); const on = FLOW_XO.includes(FLOW.spk) && flowHasXo(), em = drvEmpty();
  document.querySelectorAll('.sidepane > section.grp:not(.flow-dup):not(.pt-row)').forEach(x=>{ const h = x.querySelector(':scope > h2'); if(!h) return; const R = flowDrvRole(x), xl = drvXoLink(x), drv = !!R && (!x.classList.contains('flow-link') || xl) && !x.classList.contains('flow-add'); x.classList.toggle('drv-gone', em && drv);   // v0.420 an empty design shows no driver rows
    const want = on && drv && R!=='b' && !em && !xl, wantX = drv && !em && !!GT[FLOW.spk] && drvXok();   // v0.423 one row of buttons at the bottom of each driver box
    { const old = h.querySelector(':scope > .drx'); if(old) old.remove(); }
    x.classList.toggle('has-drh', want); drvActs(x, R, want, wantX); });
  try{ drvDupSync(); }catch(e){ if(window.lsdLog) lsdLog('driver copies', e); } try{ drvAddSync(); }catch(e){ if(window.lsdLog) lsdLog('add driver card', e); } try{ drvLinkPaint(); }catch(e){ if(window.lsdLog) lsdLog('driver links', e); } }
const DRV_IC = { x:'<path d="M4 4l8 8M12 4l-8 8"/>', dup:'<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5V3a1.5 1.5 0 0 0-1.5-1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5"/>',
  link:'<path d="M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2.2-2.2a2.6 2.6 0 0 0-3.7-3.7L8 4.3"/><path d="M9.2 6.8a2.6 2.6 0 0 0-3.7 0L3.3 9a2.6 2.6 0 0 0 3.7 3.7L8 11.7"/>',
  ser:'<path d="M1 8h3M12 8h3M7 8h2"/><rect x="4" y="6" width="3" height="4"/><rect x="9" y="6" width="3" height="4"/>', par:'<path d="M1 8h3M12 8h3M4 4v8M12 4v8M4 4h8M4 12h8"/><rect x="6.5" y="2.5" width="3" height="3"/><rect x="6.5" y="10.5" width="3" height="3"/>',
  sp:'<path d="M1 8h2M13 8h2M3 4v8M13 4v8M3 4h2M3 12h2M11 4h2M11 12h2"/><rect x="5" y="2.8" width="2.4" height="2.4"/><rect x="8.6" y="2.8" width="2.4" height="2.4"/><rect x="5" y="10.8" width="2.4" height="2.4"/><rect x="8.6" y="10.8" width="2.4" height="2.4"/>',
  amp:'<path d="M2 5h4M2 11h4M10 5h4M10 11h4"/><path d="M8 2.5v11" stroke-dasharray="1.5 1.8"/>', grip:'<circle cx="5.5" cy="4" r=".7"/><circle cx="10.5" cy="4" r=".7"/><circle cx="5.5" cy="8" r=".7"/><circle cx="10.5" cy="8" r=".7"/><circle cx="5.5" cy="12" r=".7"/><circle cx="10.5" cy="12" r=".7"/>' };
const DRV_ACT_KEYS = ['x','dup','link','ser','par','sp','amp','grip'];
// what each button does on this row now; why = the reason shown when it can not be used yet
function drvActState(k, R, want, wantX, copy){ const n = wantX ? bandN(R) : 1, who = R==='b' ? 'bass woofer' : (DRV_ROLES[R] || 'driver').toLowerCase();
  if(k==='x') return wantX ? { t:'Remove the ' + (copy ? who + ' ' + (copy + 1) : who) } : { t:'Remove', why:'Removing a driver from its row works on the Sealed, Ported and Open Baffle designs.' };
  if(k==='dup'){ const why = wantX ? drvDupWhy(R) : drvDupWhy(''), pair = (R==='w' || R==='b') && (mntWays(FLOW.spk) || {}).half; return why ? { t:'Duplicate', why } : { t:'Duplicate the ' + who + (pair ? ' (in a 2.5 or 3.5-way this adds a woofer and its bass woofer)' : ' into a new row below') }; }
  if(k==='link'){ if(!wantX) return { t:'Link with other drivers', why:'Linking works on the Sealed, Ported and Open Baffle designs.' }; const mates = drvLinkMates(R).reduce((a, q)=> a + (q==='b' && !drvHalfOn() ? 0 : bandN(q)), 0); return mates < 2 ? { t:'Link with other drivers', why:'There is no second ' + who + ' to link with: press Duplicate first.' } : { t:'Link with other drivers: parallel, series, series-parallel' + (R==='w' || R==='b' ? ' or baffle step (.5)' : ''), on:!!(DLK && DLK.mode==='pick') }; }
  if(k==='amp'){ if(!wantX && !flowHasXo()) return { t:'Separate amp channel', why:'A separate amp works on the Sealed, Ported and Open Baffle designs.' }; const why = drvAmpWhy(R), on = !why && xoAmpSep(GT.xo.s, R==='b' ? 'w2' : R); return why ? { t:'Separate amp channel', why } : { t:on ? 'The ' + who + (n > 1 ? 's have their' : ' has its') + ' own amp channel. Press to go back to the main amp' : 'Give the ' + who + (n > 1 ? 's their' : ' its') + ' own amp channel', on }; }
  if(k==='grip') return want ? { t:'Drag to move' } : copy ? { t:'Move', why:'Copies stay together: drag the first ' + who + ' and they move with it.' } : { t:'Move', why:'This row keeps its place: there is nothing to swap it with.' };
  const t = k==='ser' ? 'Series' : k==='sp' ? 'Series-parallel' : 'Parallel', w = k==='ser' ? 'series' : k==='sp' ? 'sp' : 'parallel';
  if(!wantX) return { t:t, why:t + ' wiring works on the Sealed, Ported and Open Baffle designs.' };
  if(n < 2) return { t:t, why:t + ' wiring needs two or more of this driver: press Duplicate first.' };
  if(k==='sp' && n!==4) return { t:t, why:drvLinkWhy('sp', R) };
  const on = bandWire(R)===w; return { t:on && flowHasXo() && !xoSeries(GT.xo.s) ? t + ': the ' + n + ' ' + who + 's share one filter. Press again to give each its own' : t + ': wire the ' + n + ' ' + who + 's in ' + WIRE_NM[w] + (flowHasXo() ? ' on one filter' : ''), on }; }
function drvActs(x, R, want, wantX, copy){ let row = x.querySelector(':scope > .drv-acts'); const use = want || wantX || drvXoLink(x); x.classList.toggle('has-acts', use);
  if(!use){ if(row) row.remove(); const w = x.querySelector(':scope > .drv-why'); if(w) w.remove(); return; }
  if(!row){ row = document.createElement('div'); row.className = 'drv-acts'; DRV_ACT_KEYS.forEach(k=>{ const b = document.createElement('span'); b.setAttribute('role', 'button'); b.tabIndex = 0; b.dataset.a = k; b.innerHTML = '<svg viewBox="0 0 16 16">' + DRV_IC[k] + '</svg>'; row.appendChild(b); }); }
  if(x.lastElementChild !== row && !(x.lastElementChild && x.lastElementChild.matches('.drv-why, .drv-link, .lk-pick'))) x.appendChild(row);
  DRV_ACT_KEYS.forEach(k=>{ const b = row.querySelector('[data-a="' + k + '"]'), st = drvActState(k, R, want, wantX, copy), cls = ['dab']; if(k==='x' && !st.why) cls.push('drx'); if(k==='grip' && !st.why) cls.push('drh'); if(st.why) cls.push('off'); if(st.on) cls.push('on');
    const c = cls.join(' '), lab = k==='grip' && !st.why ? `Move the ${(DRV_ROLES[R] || 'driver').toLowerCase()}: drag up or down, or use the arrow keys` : st.t;
    if(b.className !== c) b.className = c; if(b.getAttribute('aria-label') !== lab){ b.setAttribute('aria-label', lab); b.title = st.why || st.t; } if(b.title !== (st.why || st.t)) b.title = st.why || st.t;
    b.setAttribute('aria-disabled', st.why ? 'true' : 'false'); if(k==='ser' || k==='par' || k==='sp' || k==='amp') b.setAttribute('aria-pressed', st.on ? 'true' : 'false'); b.dataset.r = R || ''; }); }
function drvActPress(b){ const sec = b.closest('section.grp'), R = b.dataset.r, k = b.dataset.a, T = GT[FLOW.spk]; if(sec.classList.contains('pt-row')) return lsdPorts.act(sec, b); sec.querySelectorAll(':scope > .drv-why').forEach(w=> w.remove());
  if(b.classList.contains('off')){ const w = document.createElement('div'); w.className = 'drv-why'; w.setAttribute('role', 'status'); w.textContent = b.title; sec.appendChild(w); setTimeout(()=> w.remove(), 6000); return; }
  if(k==='x') drvRemoveBand(R); else if(k==='dup') drvDuplicate(R); else if((k==='ser' || k==='par' || k==='sp') && T) drvWireSet(R, k==='ser' ? 'series' : k==='sp' ? 'sp' : 'parallel'); else if(k==='amp') drvAmpSet(R); else if(k==='link'){ if(DLK && DLK.mode==='pick') drvLinkClose(); else drvLinkOpen(sec.dataset.dup || R + '0'); drvHandles(); } }
['click', 'keydown'].forEach(ev=> document.addEventListener(ev, e=>{ const b = e.target.closest && e.target.closest('.drv-acts > .dab'); if(!b) return; if(ev==='keydown' && e.key!=='Enter' && e.key!==' ') return; e.preventDefault(); e.stopPropagation(); if(b.dataset.a!=='grip' || b.classList.contains('off')) drvActPress(b); }, true));
// the wiring buttons follow a change made in the row's own fields
['click', 'change'].forEach(ev=> document.addEventListener(ev, e=>{ if(e.target.closest && e.target.closest('.sidepane > section.grp.has-acts') && !e.target.closest('.drv-acts')) setTimeout(()=>{ try{ drvHandles(); }catch(x){} }, 0); }));
function drvXok(){ return typeof FLOW!=='undefined' && !!FLOW && ['sealed','ported','ob'].includes(FLOW.spk); }
// v0.420 an empty design (every driver removed): a + Add driver card opens the Library, a driver picked there brings the design back
function drvAddSync(){ const on = drvXok();
  document.querySelectorAll('.sidepane').forEach(sp=>{ let a = sp.querySelector(':scope > section.flow-add:not(.pt-add)'); const first = on ? [...sp.querySelectorAll(':scope > section.grp')].find(x=> !x.classList.contains('flow-add') && !x.classList.contains('flow-link') && flowDrvRole(x)) : null;
    if(!first){ if(a) a.remove(); return; }
    if(!a){ a = document.createElement('section'); a.className = 'grp flow-sub flow-add'; a.setAttribute('data-flow', 'type'); const h = document.createElement('h2'); h.setAttribute('role', 'button'); h.tabIndex = 0; h.title = 'Open the Library to add a driver'; h.innerHTML = '<span class="addp" aria-hidden="true">+</span>Add driver'; a.appendChild(h); }
    if(first.dataset.par) a.dataset.par = first.dataset.par; a.dataset.run = 'top bot'; if(a.nextElementSibling!==first) sp.insertBefore(a, first); }); }
['click', 'keydown'].forEach(ev=> document.addEventListener(ev, e=>{ const a = e.target.closest && e.target.closest('section.flow-add:not(.pt-add)'); if(!a) return; if(ev==='keydown' && e.key!=='Enter' && e.key!==' ') return; e.preventDefault(); e.stopPropagation(); openOvl('library'); FLOW.adding = true; }, true));   // v0.420 a Library Use right after this adds the driver (a tweeter or midrange adds a band)
function drvUnempty(){ if(!FLOW.empty) return; FLOW.empty = false; try{ flowSync(); flowBuild(); }catch(e){} try{ drvHandles(); }catch(e){} }
function drvWrapUse(){ ['sealed','ported','ob'].forEach(id=>{ const t = GT[id]; if(!t || !t.useDriver || t._drvWrap) return; t._drvWrap = 1; const u0 = t.useDriver; t.useDriver = function(){ const e = u0.apply(this, arguments); if(!e && FLOW.empty) drvUnempty(); return e; }; }); }
// v0.418 remove a driver: the band goes, the drivers left keep their own settings and fall into the standard slots (t | t,m | t,u,m)
// v0.420 the woofer too: the lowest driver left becomes the box woofer (its own Fs, Qts, Qes, Re; Vas from its sensitivity; size and Xmax estimated unless it is a Library driver); the last driver leaves the design empty
function lsdStep(s){ try{ window.localStorage.setItem('lsd-laststep', JSON.stringify({ s:s, t:Date.now() })); }catch(e){} }
function lsdStepCheck(){ try{ const raw = window.localStorage.getItem('lsd-laststep'); if(!raw) return false; const m = JSON.parse(raw); window.localStorage.removeItem('lsd-laststep'); if(!m || !m.s || /:done$/.test(m.s) || Date.now() - m.t > 6e5) return false;
    let b = document.getElementById('app-step'); if(!b){ b = document.createElement('div'); b.id = 'app-step'; b.setAttribute('role','alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:200;background:#7a5a00;color:#fff;font:12px/1.4 system-ui,sans-serif;padding:8px 12px;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer'; b.title = 'Click to hide'; b.onclick = ()=> b.remove(); document.body.appendChild(b); }
    b.textContent = 'Last time the app stopped while removing a driver, at step "' + m.s + '". Copy this text to Claude.'; return true; }catch(e){ return false; } }
window.addEventListener('load', ()=> setTimeout(lsdStepCheck, 1200));
function drvDonorWoofer(D){ const X = GT.xo && GT.xo.s; if(!X) return null; const g = k=> X[D + k], Fs = +g('Fs'), Qms = +g('Qms'), Qes = +g('Qes'), Re = +g('Re'), Sens = +g('Sens'), OD = +g('OD'), nm = String(g('Name') || '').trim();
  const lib = nm && typeof libAll==='function' ? libAll(true).find(q=> q.name===nm || ((q.brand || '') + ' ' + (q.model || '')).trim()===nm) : null;
  if(lib && lib.Fs > 0 && lib.Qts > 0 && lib.Vas > 0 && lib.Sd > 0) return { r:lib, est:false, name:lib.name || nm };
  if(!(Fs > 0 && Qms > 0 && Qes > 0)) return null;
  const r = { name:nm || (DRV_TITLES[D] + ' (was the ' + DRV_TITLES[D].toLowerCase() + ')'), Fs:Fs, Qes:Qes, Qts:+(1/(1/Qms + 1/Qes)).toFixed(3) }; if(Re > 0) r.Re = Re;
  r.Vas = +Math.max(0.2, Qes/(9.78e-10*Math.pow(Fs, 3))*Math.pow(10, ((Sens > 0 ? Sens : 88) - 112.18 - 10*Math.log10(8/(Re > 0 ? Re : 4)))/10)).toPrecision(3);   // the inverse of the crossover's own sensitivity line
  r.Sd = OD > 0 ? +(Math.PI/4*Math.pow(0.66*OD/10, 2)).toFixed(0) : 50; r.Xmax = 2; if(OD > 0) r.frameD = OD; return { r, est:true, name:r.name }; }
// v0.424 the speaker and the crossover both follow a change in how many drivers a band has or how they are wired
function drvBandGo(){ const T = GT[FLOW.spk], X = GT.xo; try{ if(FLOW.spk==='ob') obEarFix(); }catch(e){} try{ flowSync(); }catch(e){} try{ gChanged(T); }catch(e){} if(X && flowHasXo()){ try{ flowLinkXo(); X.lastFix = null; gChanged(X); }catch(e){} } try{ flowTags(); }catch(e){} try{ drvHandles(); }catch(e){} }
// v0.426 links between driver rows. A wiring set is one band on one shared filter (parallel, series, series-parallel); a baffle-step set is the woofers and their .5 drivers
const DL_COL = ['#e0b050', '#5fb6b0', '#c77dd6', '#e07a6a', '#7aa8e8', '#9ad06b'], WIRE_NM = { parallel:'parallel', series:'series', sp:'series-parallel', own:'own' };
var DLK = null;   // the link card: { mode:'pick', from, pick:Set } or { mode:'set', set:'w'|'h', R, at }
function drvHalfOn(){ return drvXok() && !drvEmpty() && !!(mntWays(FLOW.spk) || {}).half; }
function drvSets(){ const out = []; if(!drvXok() || drvEmpty()) return out; const h = drvHalfOn(), ids = R=> Array.from({ length:bandN(R) }, (_, i)=> R + i);
  ['t','u','m','w','b'].forEach(R=>{ if(R==='b' ? !h : R!=='w' && !drvSeq(FLOW.spk).includes(R)) return; if(bandN(R) < 2) return; const w = bandWire(R); if(w!=='own') out.push({ set:'w', R, type:w, rows:ids(R) }); });
  if(h) out.push({ set:'h', R:'w', type:'half', rows:ids('w').concat(ids('b')) });
  out.forEach((q, i)=>{ q.col = DL_COL[i % DL_COL.length]; }); return out; }
function drvSetSay(q){ return q.type==='half' ? 'Baffle step (.5)' : q.rows.length + ' in ' + WIRE_NM[q.type]; }
function drvIdName(id){ const i = +id.slice(1); return (id[0]==='b' ? 'Bass woofer' : DRV_TITLES[id[0]] || DRV_ROLES[id[0]]) + (i ? ' ' + (i + 1) : ''); }
function drvRowList(){ const home = flowPane(window.appTab); return !home ? [] : [...home.querySelectorAll(':scope > section.grp.has-acts:not(.pt-row)')].filter(x=> !x.classList.contains('drv-gone')).map(x=> ({ x, id:x.dataset.dup || flowDrvRole(x) + '0', R:x.dataset.dupr || flowDrvRole(x) })); }
const drvLinkMates = R=> R==='w' || R==='b' ? ['w','b'] : [R];
// why a wiring can not be picked now ('' = it can)
function drvLinkWhy(type, R){ const n = bandN(R), who = R==='b' ? 'bass woofer' : (DRV_ROLES[R] || 'driver').toLowerCase();
  if(type==='half'){ if(R!=='w' && R!=='b') return 'The baffle step is a job for the woofers: the .5 driver is a second woofer that only plays the bass.'; if(drvHalfOn()) return ''; if(!flowHasXo()) return 'A baffle-step pair needs a crossover: add a tweeter first.';
    if(FLOW.ways!==2 && FLOW.ways!==3) return 'A baffle-step pair works in a 2-way or a 3-way.'; if(!flowWaysOk().includes(FLOW.ways + 0.5)) return 'This design can not take a .5 woofer.'; return n===2 || n===4 ? '' : 'The baffle step needs 2 or 4 woofers: half of them become the .5 drivers.'; }
  if(n < 2) return drvHalfOn() && (R==='w' || R==='b') ? 'The woofer and the bass woofer have different filters, so they can not share one. Unlink the baffle step first, or press Duplicate for a second pair.' : 'This needs two or more of the ' + who + ': press Duplicate first.';
  return type==='sp' && n!==4 ? 'Series-parallel needs 4 of the ' + who + ': two pairs in series, the pairs in parallel. There ' + (n===1 ? 'is 1' : 'are ' + n) + ' now.' : ''; }
// turn half of the woofers into baffle-step (.5) drivers, or back into full woofers
function drvHalfSet(on){ if(on===drvHalfOn() || (on && drvLinkWhy('half', 'w'))) return false; const T = GT[FLOW.spk], n = bandN('w'), W = FLOW.ways;
  if(on){ T.s.Nd = n/2; flowSetWays(W + 0.5); } else { T.s.Nd = Math.min(BAND_MAX, n*2); if(n===1) T.s.wire = 'own'; flowSetWays(Math.floor(W)); } drvBandGo(); return true; }
function drvLinkSet(R, type){ if(drvLinkWhy(type, R)) return false; if(type==='half') return drvHalfOn() || drvHalfSet(true); if(R==='w' || R==='b') GT[FLOW.spk].s.wire = type; else GT.xo.s['wire' + R.toUpperCase()] = type; drvBandGo(); return true; }
function drvUnlink(q){ if(q.set==='h') return drvHalfSet(false); if(q.R==='w' || q.R==='b') GT[FLOW.spk].s.wire = 'own'; else GT.xo.s['wire' + q.R.toUpperCase()] = 'own'; drvBandGo(); return true; }
function drvAmpWhy(R){ if(!flowHasXo()) return 'A separate amp channel needs two or more bands: add a tweeter first.'; if(xoSeries(GT.xo.s)) return 'In a series crossover the drivers share one current, so they can not have separate amps.';
  const s = GT.xo.s, k = R==='b' ? 'w2' : R; return !xoAmpSep(s, k) && xoAmpKeys(s).filter(q=> !xoAmpSep(s, q)).length < 2 ? 'One band has to stay on the main amp.' : ''; }
function drvAmpSet(R){ if(drvAmpWhy(R)) return false; const s = GT.xo.s, k = R==='b' ? 'w2' : R; s['amp' + xoAmpK(k)] = !xoAmpSep(s, k); drvBandGo(); return true; }
function drvLinkOpen(id, set){ if(window.appTab==='xo') try{ wsGo('type'); }catch(e){} DLK = set ? { mode:'set', set:set.set, R:set.R, at:id } : { mode:'pick', from:id, pick:new Set([id]), say:'' }; drvLinkPaint(); const c = document.querySelector('.drv-link'); if(c) try{ c.scrollIntoView({ block:'nearest' }); }catch(e){} }
function drvLinkClose(){ DLK = null; drvLinkPaint(); }
function drvLinkCard(){ const b = (k, l, o)=>{ o = o || {}; return `<button type="button" class="btn dl-b${o.on ? ' on' : ''}${o.why ? ' off' : ''}" data-dl="${k}"${o.on!==undefined ? ` aria-pressed="${!!o.on}"` : ''}${o.why ? ' aria-disabled="true"' : ''} title="${escH(o.why || o.t || l)}">${l}</button>`; };
  if(DLK.mode==='pick') return `<div class="dl-h">Pick the drivers to link</div><div class="dl-say">${escH(DLK.say || 'Tap the boxes, then Link')}</div><div class="dl-r">${b('go', 'Link', DLK.pick.size < 2 ? { why:'Pick at least two drivers.' } : {})}${b('no', 'Cancel')}</div>`;
  const R = DLK.R, n = bandN(R), w = bandWire(R), own = flowHasXo() && !xoSeries(GT.xo.s), x = GT.xo.s, h = drvHalfOn();
  if(DLK.set==='h') return `<div class="dl-h">Baffle step (.5)</div><div class="dl-kv"><span>Low-pass</span><b>${Math.round(x.f5)} Hz</b></div><div class="dl-say">Baffle step, front ${Math.round(x.Wb)} mm wide</div><div class="dl-kv"><span>Slope, order</span><span class="dl-r">${b('o1', '1st', { on:xoHOrd(x)===1, t:'1st order: one coil' })}${b('o2', '2nd', { on:xoHOrd(x)===2, t:'2nd order: a coil and a capacitor' })}</span></div><div class="dl-r">${b('un', 'Unlink', { t:'Turn the .5 drivers back into full woofers' })}${b('no', 'Done')}</div>`;
  const o = [['parallel', 'Parallel'], ['series', 'Series'], ['sp', 'Series-parallel'], ['half', 'Baffle step (.5)']].filter(q=> q[0]!=='half' || R==='w' || R==='b');
  return `<div class="dl-h">${n > 1 ? n + ' ' + escH(drvIdName(R + '0').toLowerCase()) + 's' : escH(drvIdName(R + '0'))}</div><div class="dl-g">${o.map(([k, l])=> b(k, l, { on:k==='half' ? h : n > 1 && w===k, why:drvLinkWhy(k, R) })).join('')}</div><div class="dl-say">${escH(DLK.say || (n < 2 ? '' : w==='own' ? 'Own filters' : 'They share one filter, wired in ' + WIRE_NM[w] + '.'))}</div><div class="dl-r">${n > 1 && w!=='own' && own ? b('un', 'Unlink', { t:'Give each one its own filter' }) : ''}${b('no', 'Done')}</div>`; }
function drvLinkPaint(){ const L = drvRowList(), sets = drvSets(), pick = DLK && DLK.mode==='pick' ? DLK : null;
  if(DLK){ const have = L.some(q=> q.id===(DLK.at || DLK.from)); if(!have){ const q = L.find(q=> q.R===(DLK.R || DLK.from[0])) || (DLK.set==='h' ? L.find(q=> q.R==='w') : null); if(!q || pick) DLK = null; else DLK.at = q.id; } if(DLK && DLK.set==='h' && !drvHalfOn()) DLK = null; }
  document.querySelectorAll('.sidepane .drv-link').forEach(c=>{ if(!DLK || c.dataset.at!==(DLK.at || DLK.from) || !L.some(q=> q.x===c.parentElement)) c.remove(); });
  document.querySelectorAll('.sidepane .lk-pick').forEach(c=>{ if(!pick || !DLK || !L.some(q=> q.x===c.parentElement)) { c.parentElement.classList.remove('lk-on'); c.remove(); } });
  L.forEach((q, i)=>{ const h = q.x.querySelector(':scope > h2'); let d = h.querySelector(':scope > .drv-dots'); const mine = sets.filter(z=> z.rows.includes(q.id)), key = mine.map(z=> z.set + z.R + z.type + z.col).join('|');
    if(!mine.length){ if(d) d.remove(); } else { if(!d){ d = document.createElement('span'); d.className = 'drv-dots'; const t = [...h.childNodes].find(c=> c.nodeType===3 && c.textContent.trim()); if(t) t.after(d); else h.prepend(d); }
      if(d._k!==key){ d._k = key; d.innerHTML = mine.map(z=> `<span role="button" tabindex="0" data-set="${z.set}${z.R}" style="--dc:${z.col}" aria-label="${escH(drvSetSay(z))}: change or unlink" title="${escH(drvSetSay(z))}. Tap to change or unlink"></span>`).join(''); } }
    if(pick && DLK){ let o = q.x.querySelector(':scope > .lk-pick'); if(!o){ o = document.createElement('button'); o.type = 'button'; o.className = 'lk-pick'; o.innerHTML = '<b></b>'; q.x.appendChild(o); q.x.classList.add('lk-on'); } const can = drvLinkMates(pick.from[0]).includes(q.R), on = pick.pick.has(q.id), cl = 'lk-pick' + (on ? ' on' : '') + (can ? '' : ' off');
      if(o.className!==cl) o.className = cl; if(o.firstChild.textContent!==String(i + 1)) o.firstChild.textContent = i + 1; o.dataset.id = q.id; o.setAttribute('aria-pressed', on); o.setAttribute('aria-label', (i + 1) + ': ' + drvIdName(q.id)); } });
  if(!DLK) return; const at = L.find(q=> q.id===(DLK.at || DLK.from)); if(!at){ DLK = null; return; } let c = at.x.querySelector(':scope > .drv-link'); if(!c){ c = document.createElement('div'); c.className = 'drv-link'; c.dataset.at = at.id; c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Link drivers'); at.x.appendChild(c); }
  const t = drvLinkCard(); if(c._h!==t){ const a = c.contains(document.activeElement) && document.activeElement.dataset.dl; c._h = t; c.innerHTML = t; if(a){ const f = c.querySelector('[data-dl="' + a + '"]') || c.querySelector('[data-dl="no"]'); if(f) f.focus({ preventScroll:true }); } } }
function drvLinkPress(k){ if(!DLK) return; if(k==='no') return drvLinkClose();
  if(k==='go'){ if(DLK.pick.size < 2){ DLK.say = 'Pick at least two drivers.'; return drvLinkPaint(); } const ids = [...DLK.pick], R = ids[0][0], mix = ids.some(q=> q[0]!==R), n = bandN(R); DLK = { mode:'set', set:mix ? 'h' : 'w', R:mix ? 'w' : R, at:DLK.from, say:!mix && ids.length < n ? 'All ' + n + ' are linked: they share the same filter settings.' : '' }; return drvLinkPaint(); }
  if(k==='o1' || k==='o2'){ GT.xo.s.hOrd = +k[1]; drvBandGo(); return drvLinkPaint(); }
  if(k==='un'){ const q = DLK; DLK = null; drvUnlink(q); return drvLinkPaint(); }
  const why = drvLinkWhy(k, DLK.R); if(why){ DLK.say = why; return drvLinkPaint(); } DLK.say = ''; const at = DLK.at; drvLinkSet(DLK.R, k); if(k==='half') DLK = { mode:'set', set:'h', R:'w', at }; drvLinkPaint(); }
['click', 'keydown'].forEach(ev=> document.addEventListener(ev, e=>{ const T = e.target; if(!T.closest) return; if(ev==='keydown'){ if(e.key==='Escape' && DLK){ drvLinkClose(); return; } if(e.key!=='Enter' && e.key!==' ') return; }
  const d = T.closest('.drv-dots > span'), p = T.closest('.lk-pick'), b = T.closest('.drv-link [data-dl]'); if(!d && !p && !b){ if(T.closest('.drv-link')) e.stopPropagation(); return; } e.preventDefault(); e.stopPropagation();
  if(d){ const x = d.closest('section.grp'), id = x.dataset.dup || flowDrvRole(x) + '0', q = drvSets().find(z=> z.set + z.R===d.dataset.set); if(q) drvLinkOpen(id, q); }
  else if(p){ if(!DLK || !DLK.pick) return; const id = p.dataset.id; if(p.classList.contains('off')) DLK.say = 'A ' + drvIdName(id).toLowerCase() + ' needs its own filter, so it can not be wired with a ' + drvIdName(DLK.from).toLowerCase() + '. Pick drivers of one kind.'; else { DLK.pick.has(id) ? DLK.pick.delete(id) : DLK.pick.add(id); DLK.say = ''; } drvLinkPaint(); }
  else { drvLinkPress(b.dataset.dl); const c = document.querySelector('.drv-link'); if(c) try{ c.scrollIntoView({ block:'nearest' }); }catch(q){} } }, true));
function drvDupWhy(R){ if(!drvXok()) return 'Duplicate works on the Sealed, Ported and Open Baffle designs.'; if(R==='t' && hnOn(FLOW.spk)) return 'The horn carries one tweeter, so it can not be duplicated.'; if(lsdMouth.up(R)) return 'The box on top holds one driver, so it can not be duplicated.'; if(R==='t' && FLOW.spk==='ob' && GT.ob.s.twWg) return 'The waveguide pair holds one tweeter, so it can not be duplicated.';
  return bandN(R) >= BAND_MAX ? BAND_MAX + ' of the same driver is the most one band can hold.' : ''; }
function drvDuplicate(R){ if(R==='b') R = 'w'; const T = GT[FLOW.spk], X = GT.xo; if(!T || FLOW.empty || !'tumw'.includes(R) || drvDupWhy(R)) return false; const n = bandN(R);
  if(R==='w'){ if(n===1) T.s.wire = flowHasXo() ? 'own' : 'parallel'; T.s.Nd = n + 1; } else { const K = R.toUpperCase(); if(n===1) X.s['wire' + K] = 'own'; X.s['n' + K] = n + 1; }
  drvBandGo(); return true; }
function drvWireSet(R, w){ const T = GT[FLOW.spk], v = bandWire(R)===w && flowHasXo() && !xoSeries(GT.xo.s) ? 'own' : w; if(R==='w' || R==='b') T.s.wire = v; else GT.xo.s['wire' + R.toUpperCase()] = v; drvBandGo(); }
// the copies' own rows, right under the first one; they show the first one's driver and filter
function drvDupSync(){ const on = drvXok() && !drvEmpty(), home = on ? flowPane(window.appTab==='xo' && flowHasXo() ? 'xo' : FLOW.spk) : null;
  document.querySelectorAll('.sidepane > section.flow-dup').forEach(x=>{ if(x.parentElement!==home) x.remove(); }); if(!home) return;
  const have = new Map([...home.querySelectorAll(':scope > section.flow-dup')].map(x=> [x.dataset.dup, x])), first = [...home.querySelectorAll(':scope > section.grp')].filter(x=> (!x.classList.contains('flow-link') || drvXoLink(x)) && 'tumw'.includes(flowDrvRole(x) || '-'));
  first.forEach(o=>{ const R = flowDrvRole(o), n = bandN(R), d0 = o.querySelector(':scope > h2 > .h2-drv'), runs = (o.dataset.run || '').split(' ').filter(Boolean); let at = o;
    if(n > 1 && !o._dupRun){ o._dupRun = 1; }
    const cps = Array.from({ length:n - 1 }, (_, i)=> [R, i + 1]).concat(R==='w' && drvHalfOn() ? Array.from({ length:n }, (_, i)=> ['b', i]) : []);   // v0.426 the .5 drivers have rows too
    for(const [Q, i] of cps){ const id = Q + i; let x = have.get(id); have.delete(id);
      if(!x){ x = document.createElement('section'); x.className = 'grp flow-sub flow-dup collapsed'; x.dataset.dup = id; x.dataset.dupr = Q; x.dataset.flow = 'dup'; x.innerHTML = '<h2 data-col="1" role="button" tabindex="0"><span class="chev">▾</span></h2>'; const h = x.firstChild; h.appendChild(document.createTextNode('')); const e = document.createElement('span'); e.className = 'h2-drv'; e.setAttribute('role', 'button'); e.tabIndex = 0; h.appendChild(e); }
      const h = x.firstChild, tx = [...h.childNodes].find(q=> q.nodeType===3), e = h.querySelector('.h2-drv'), nm = Q==='b' ? drvIdName(id) : (flowSecT(o) || bandName(R, 0)) + ' ' + (i + 1); if(tx.textContent!==nm) tx.textContent = nm; h.title = nm + ': a copy of the first one. Open the shared settings';
      if(d0){ if(e.textContent!==d0.textContent) e.textContent = d0.textContent; e.title = d0.title; e.hidden = d0.hidden; }
      x.dataset.par = 'type'; x.classList.toggle('ws-off', o.classList.contains('ws-off')); if(at.nextElementSibling!==x) at.after(x); at = x; drvActs(x, Q, false, true, i); } });
  have.forEach(x=> x.remove());
  // round the ends of the block of driver rows, copies included
  const rows = [...home.querySelectorAll(':scope > section.grp')].filter(x=> x.dataset.dup || first.includes(x)); if(rows.some(x=> x.dataset.dup)) rows.forEach((x, i)=>{ const v = [i ? '' : 'top', i===rows.length - 1 ? 'bot' : ''].filter(Boolean).join(' '), vv = i===0 && !(x.dataset.run || '').includes('top') ? v.replace('top', '').trim() : v; if((x.dataset.run || '')!==vv) x.dataset.run = vv; });
  else if(first.length){ const l = first[first.length - 1]; if(!(l.dataset.run || '').includes('bot')) l.dataset.run = ((l.dataset.run || '') + ' bot').trim(); } }
// a copy has no settings of its own: its row opens the first one's, its driver name the Library
['click', 'keydown'].forEach(ev=> document.addEventListener(ev, e=>{ const h = e.target.closest && e.target.closest('section.flow-dup > h2'); if(!h || (ev==='keydown' && e.key!=='Enter' && e.key!==' ')) return; e.preventDefault(); e.stopPropagation();
  const x = h.parentElement, o = [...x.parentElement.querySelectorAll(':scope > section.grp')].find(q=> flowDrvRole(q)===x.dataset.dupr.replace('b', 'w')); if(!o) return; if(e.target.closest('.h2-drv')){ const n = o.querySelector(':scope > h2 > .h2-drv'); if(n) n.click(); return; }
  if(o.classList.contains('collapsed')) o.querySelector(':scope > h2').click(); try{ o.scrollIntoView({ block:'nearest' }); }catch(q){} }, true));
function drvRemoveBand(R){ const spk = FLOW.spk, T = GT[spk], X = GT.xo; if(!T || !drvXok() || FLOW.empty) return false; const W = FLOW.ways;
  if('tum'.includes(R) && X && bandN(R) > 1){ lsdStep('x:' + R + ':count'); X.s['n' + R.toUpperCase()] = bandN(R) - 1; drvBandGo(); lsdStep('x:' + R + ':done'); return true; }   // v0.424 a band of several loses one
  if((R==='w' || R==='b') && (+T.s.Nd || 1) > 1){ lsdStep('x:' + R + ':count'); T.s.Nd = (+T.s.Nd) - 1; try{ flowSync(); }catch(e){} try{ gChanged(T); }catch(e){} try{ flowTags(); }catch(e){} try{ drvHandles(); }catch(e){} lsdStep('x:' + R + ':counted'); return true; }   // v0.421 a woofer row of N drivers loses one, not all
  if(R==='b'){ const nb = { 2.5:2, 3.5:3 }[W]; if(!nb || !flowWaysOk().includes(nb)) return false; lsdStep('x:b:ways'); flowSetWays(nb); try{ gChanged(T); }catch(e){} try{ drvHandles(); }catch(e){} lsdStep('x:b:done'); return true; }
  if(R==='w' && W===1){ lsdStep('x:w:empty'); FLOW.empty = true; FLOW.autoMsg = ''; try{ flowSync(); flowBuild(); }catch(e){} try{ gChanged(T); }catch(e){} try{ drvHandles(); }catch(e){} lsdStep('x:w:done'); return true; }
  if(!['t','u','m','w'].includes(R)) return false; const nw = { 4:3, 3.5:2.5, 3:2, 2.5:1, 2:1 }[W]; if(!nw || !flowWaysOk().includes(nw)) return false;
  const std = { 1:[], 2:['t'], 2.5:['t'], 3:['t','m'], 3.5:['t','m'], 4:['t','u','m'] }, now = std[W]; let D = R;
  if(R==='w'){ D = ['m','u','t'].find(q=> now.includes(q)); if(!D) return false; }
  const rest = ['t','u','m'].filter(q=> now.includes(q) && q!==D), to = std[nw]; if(!now.includes(D)) return false;
  let wo = null; if(R==='w'){ wo = drvDonorWoofer(D); if(!wo) return false; }
  const move = (S, a, b)=>{ if(!S) return; if('wireT' in S){ const A = a.toUpperCase(), Q = b.toUpperCase(); S['n' + Q] = S['n' + A]; S['wire' + Q] = S['wire' + A]; S['n' + A] = 1; S['amp' + Q] = !!S['amp' + A]; S['amp' + A] = false; } Object.keys(S).filter(k=> k.length > 1 && k[0]===a && /[A-Z]/.test(k[1])).forEach(k=>{ S[b + k.slice(1)] = S[k]; }); };
  if(wo){ lsdStep('x:w:woofer'); const e = drvUse(wo.r, T.s); if(e) return false; T.s.drvName = wo.name; if(T.s.Nd > 1) T.s.Nd = 1; if(wo.est) FLOW.autoMsg = 'The ' + DRV_TITLES[D].toLowerCase() + ' is now the woofer. Its Fs, Qts, Qes and Re are its own; Vas comes from its sensitivity, and the size and Xmax are estimates. Pick the real driver in the Library to replace them.'; else FLOW.autoMsg = 'The ' + DRV_TITLES[D].toLowerCase() + ' is now the woofer (' + wo.name + ', from the Library).'; }
  lsdStep('x:' + R + ':settings'); rest.forEach((a, i)=>{ const b = to[i]; if(b && a!==b){ move(T.s, a, b); move(X && X.s, a, b); } });
  lsdStep('x:' + R + ':ways'); flowSetWays(nw); lsdStep('x:' + R + ':speaker'); try{ gChanged(T); }catch(e){} lsdStep('x:' + R + ':handles'); try{ drvHandles(); }catch(e){} try{ drvOrderPaint(); }catch(e){} lsdStep('x:' + R + ':done'); return true; }
function drvMove(R, dir){ const q = drvSeq(FLOW.spk), i = q.indexOf(R), j = i + dir; if(i < 0 || j < 0 || j >= q.length) return false; [q[i], q[j]] = [q[j], q[i]]; drvOrderSet(q); return true; }
function drvRefocus(R){ requestAnimationFrame(()=>{ const sec = [...flowPane(FLOW.spk).querySelectorAll(':scope > section.grp')].find(x=> flowDrvRole(x)===R), k = sec && sec.querySelector(':scope > .drv-acts > .drh'); if(k) k.focus(); }); }
document.addEventListener('keydown', e=>{ const k = e.target.closest && e.target.closest('.drh'); if(!k || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); const R = flowDrvRole(k.closest('section.grp')); if(drvMove(R, e.key==='ArrowUp' ? -1 : 1)) drvRefocus(R); });
document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('.drh')){ e.stopPropagation(); e.preventDefault(); } if(e.target.closest && e.target.closest('.drv-auto-x')){ FLOW.autoMsg = ''; drvOrderPaint(); } }, true);   // a handle never folds its row
var DRH = null, DRP = null, DRH_END = 0;
// v0.420 the whole driver row moves, not only the six dots: press anywhere on it that is not a control or a field and drag
document.addEventListener('pointerdown', e=>{ if(DRH || !e.target.closest || e.target.closest('.drh') || (e.pointerType==='mouse' && e.button!==0)) return; const sec = e.target.closest('.sidepane > section.grp.has-drh'); if(!sec || e.target.closest('input,select,textarea,button,a,.drv-acts,.drv-why,.drv-link,.tip,.gcard,.xo-body,.numwrap')) return;
  DRP = { sec, id:e.pointerId, x:e.clientX, y:e.clientY, touch:e.pointerType!=='mouse', t:0 }; if(DRP.touch) DRP.t = setTimeout(drvPressGo, 350); }, true);
function drvPressGo(){ const p = DRP; if(!p || DRH) return; clearTimeout(p.t); DRP = null; const sec = p.sec; DRH = { sec, sp:sec.parentElement, id:p.id, moved:false, press:true }; sec.classList.add('drh-drag'); try{ sec.setPointerCapture(p.id); }catch(x){} }
document.addEventListener('pointermove', e=>{ if(!DRP || e.pointerId!==DRP.id) return; const dx = e.clientX - DRP.x, dy = e.clientY - DRP.y;
  if(DRP.touch){ if(Math.hypot(dx, dy) > 10){ clearTimeout(DRP.t); DRP = null; } } else if(Math.abs(dy) > 5 && Math.abs(dy) > Math.abs(dx)) drvPressGo(); }, true);
document.addEventListener('touchmove', e=>{ if(DRH && DRH.press && e.cancelable) e.preventDefault(); }, { passive:false });
['pointerup','pointercancel'].forEach(ev=> document.addEventListener(ev, e=>{ if(DRP && e.pointerId===DRP.id){ clearTimeout(DRP.t); DRP = null; } if(DRH && e.pointerId===DRH.id && DRH.moved) DRH_END = Date.now(); }, true));
document.addEventListener('pointerdown', ()=>{ DRH_END = 0; }, true);
document.addEventListener('click', e=>{ if(Date.now() - DRH_END < 2000 && e.target.closest && e.target.closest('.sidepane > section.grp.has-drh')){ DRH_END = 0; e.stopPropagation(); e.preventDefault(); } }, true);   // a drag never folds the row or opens the crossover
document.addEventListener('pointerdown', e=>{ const k = e.target.closest && e.target.closest('.drh'); if(!k) return; const sec = k.closest('section.grp'); e.preventDefault(); e.stopPropagation();
  DRH = { sec, sp:sec.parentElement, id:e.pointerId, moved:false }; sec.classList.add('drh-drag'); try{ k.setPointerCapture(e.pointerId); }catch(x){} }, true);
document.addEventListener('pointermove', e=>{ if(!DRH || e.pointerId!==DRH.id) return; const rows = [...DRH.sp.querySelectorAll(':scope > section.grp')].filter(x=> x.querySelector(':scope > .drv-acts > .drh'));
  for(const o of rows){ if(o===DRH.sec) continue; const rc = o.getBoundingClientRect(), mid = rc.top + Math.min(rc.height, 50)/2;
    if(e.clientY < mid && o.compareDocumentPosition(DRH.sec) & Node.DOCUMENT_POSITION_FOLLOWING){ o.before(DRH.sec); DRH.moved = true; break; }
    if(e.clientY > mid && o.compareDocumentPosition(DRH.sec) & Node.DOCUMENT_POSITION_PRECEDING){ o.after(DRH.sec); DRH.moved = true; break; } } });
['pointerup','pointercancel'].forEach(ev=> document.addEventListener(ev, e=>{ if(!DRH || e.pointerId!==DRH.id) return; const d = DRH; DRH = null; d.sec.classList.remove('drh-drag'); if(!d.moved) return;
  const order = [...d.sp.querySelectorAll(':scope > section.grp')].map(flowDrvRole).filter(r=> r && r!=='b'); drvOrderSet(order); }));
// the open baffle: room kept above and below the woofers for the other drivers (the baffle grows if it must)
// v0.421 the tweeter (or a full-range driver) sits at seated ear height by default: the driver block's height is set from the drivers on the baffle, until the height is changed by hand
function obEarFix(){ try{ const t = GT.ob; if(!t) return; const s = t.s; if(!(s.earH > 0) || s.posMode==='custom') return; if(!(s.y===s._earY || s.y===350 || s.y===900)) return;
    const s1 = Object.assign({}, s, { y:s.H/2 }), d = t.compute(s1), L = mntObLayout(s1, d), top = L.front.find(o=> o.tw) || L.front.slice().sort((a, b)=> b.y - a.y)[0]; if(!top) return;
    const y = Math.round((s.earH - (top.y - d.yC))/5)*5; if(y !== s.y){ s.y = y; } s._earY = y; }catch(e){} }
// v0.430 a layout people really build: the tweeter at seated ear height, the top just above it, golden-ratio width, wings and a base, and the woofers low when a midrange sits between them
const OB_TOP = 90;   // mm of baffle above the tweeter's flange
function obStart(s){ const d0 = GT.ob.compute(Object.assign({}, s, { posMode:'auto', y:s.H/2, x:0 })), L = mntObLayout(Object.assign({}, s, { posMode:'auto', y:s.H/2, x:0 }), d0), F = L.front.filter(o=> o.kind==='drv'), W = F.filter(o=> posRole(o.who)==='w'), up = F.filter(o=> !W.includes(o)), top = F.find(o=> o.tw) || F.slice().sort((a, b)=> b.y - a.y)[0], ear = s.earH > 0 ? s.earH : 1050, hh = o=> (o.wg ? o.h : o.od)/2, bot = Math.min(...F.map(o=> o.y - hh(o)));
  let H = Math.round((ear + hh(top) + OB_TOP)/10)*10; const need = top.y - bot + 30; let y = ear; if(need > ear) { y = Math.ceil(need/10)*10; H = Math.round((y + hh(top) + OB_TOP)/10)*10; } H = Math.min(2200, H);
  const wide = Math.max(...F.map(o=> Math.max(o.od || 0, o.w || 0))); Object.assign(s, { shape:'rect', H, W:Math.max(Math.round(0.618*H/10)*10, Math.ceil((wide + 80)/10)*10), x:0, tilt:0, wing:Math.max(200, Math.min(300, s.wing || 0)), wShape:'taper', wTop:50, bot:true, botD:Math.max(250, s.botD || 0) });
  POS_ROLES.forEach(([r])=>{ s[r+'PX'] = POS_UNSET; s[r+'PY'] = POS_UNSET; });
  const dy = y - top.y, lowUp = up.length ? Math.min(...up.map(o=> o.y - hh(o))) + dy : 1e9, wH = W.length ? Math.max(...W.map(o=> o.y + hh(o))) - Math.min(...W.map(o=> o.y - hh(o))) : 0;
  if(posHas('m') && W.length && lowUp - wH > 130){ s.posMode = 'custom'; up.forEach(o=>{ const r = posRole(o.who); if(!r) return; const g = up.filter(q=> posRole(q.who)===r); s[r+'PX'] = 0; s[r+'PY'] = Math.round(g.reduce((a, q)=> a + q.y, 0)/g.length + dy); }); s.wPX = 0; s.wPY = Math.round(70 + wH/2); s.y = s.wPY; s._earY = undefined; }
  else { s.posMode = 'auto'; s.y = Math.round((d0.yC + dy)/5)*5; s._earY = s.y; } }
function obStackH(L, s){ return L.reduce((a, r)=>{ const D = mntUpDrv(r); return a + ((r==='t' && s.twWg ? wgModel(s).hole[1] : mntSp(D)) + 10)*bandN(r); }, 0); }
