// ---------------- build the tab panes ----------------
const G_KEY = 'lsd-gt-';
// v0.395 designs saved before this version lose the old 30 Hz high-pass preset; newer saves carry hpfV, so a 30 you set yourself stays
// v0.472 saved settings go back in one place: only keys the tab knows, of the right kind, and a number that is damaged (not a number, or far outside its field) is put back in range
// v0.535 a design saved without a place is In room; speakers moved by hand are Custom. Only the untouched seat goes to the new triangle
function roomIn(o){ if(typeof o.place==='string' && o.place) return o; const D = { spkY:1, spkX:2.2, spkZ:1 }, moved = Object.keys(D).some(k=> typeof o[k]==='number' && Math.abs(o[k] - D[k]) > 1e-6), r = Object.assign({}, o, { place:moved ? 'custom' : 'floor' }); if(!moved && r.lisY===3.3) r.lisY = 2.9; return r; }
function gTake(t, o){ if(!o || typeof o!=='object') return t.s; if(t.id==='print' && o.vent && o.vent!=='none' && !('vAuto' in o)) o = Object.assign({}, o, { vAuto:true }); /* saved before the switch was: it was on */ if(t.id==='ported' && 'Fb' in o && !('pHold' in o)) o = Object.assign({}, o, { pHold:'' }); /* v0.537.1 saved before a port length could be held */ if(t===GT.room) o = roomIn(o); if(!t._lim){ t._lim = {}; (t.sections || []).forEach(q=> (q.f || []).forEach(f=>{ if(f && f.k && typeof f.min==='number' && typeof f.max==='number' && !t._lim[f.k]) t._lim[f.k] = [f.min/(f.scale || 1), f.max/(f.scale || 1)]; else if(f && f.lim) t._lim[f.k] = f.lim; else if(f && f.k && Array.isArray(f.o) && f.o.length && f.o.every(o=> typeof o[0]==='number')) (t._pick = t._pick || {})[f.k] = f.o.map(o=> o[0]); })); }
  Object.keys(t.defaults).forEach(k=>{ let v = o[k]; if(typeof v!==typeof t.defaults[k]) return; if(v===null && t.defaults[k]!==null || Array.isArray(v)!==Array.isArray(t.defaults[k])) return; if(typeof v==='number'){ if(!isFinite(v)) return; const P = t._pick && t._pick[k]; if(P && (v < Math.min(...P) || v > Math.max(...P))) return; const L = t._lim[k]; if(L && !(v===t.defaults[k]) && !(v===0 && /^[tmu]OD$/.test(k))){ if(v < 0 && L[0] >= 0 || L[0] > 0 && v < L[0]*0.2 || L[0] < 0 && v < L[0]*5) v = L[0]; else if(L[1] > 0 && v > L[1]*5) v = L[1]; } } t.s[k] = v; }); t._sz = ''; t._open = null; if(t===GT.room && window.lsdStand && lsdStand.took) lsdStand.took(); let up = t.id==='xo'; try{ up = up || FLOW.ready; }catch(e){} if(!up){ t._open = JSON.parse(JSON.stringify(o)); return t.s; } return Object.assign(t.s, drvSettle(t, o)); }
function hpf30Clean(o){ if(o && o.hpf!==undefined && !(o.hpfV>=2)){ o.hpf = 0; o.hpfV = 2; } return o; }   // v0.537: every woofer high-pass saved before is cleared, once
APP.panelOp = 0.35; try{ const o = JSON.parse(lsdLS.getItem(APP_KEY)||'{}'); if(typeof o.panelOp==='number' && o.panelOp>=0.05 && o.panelOp<=1) APP.panelOp = o.panelOp; }catch(e){}
let gRen = null, gCam = null, gCtl = null;
function gEnsureRen(){
  if(gRen) return;
  gRen = new THREE.WebGLRenderer({ antialias:true, alpha:true }); gRen.setPixelRatio(Math.min(devicePixelRatio, 2)); gRen.outputEncoding = THREE.sRGBEncoding; gRen.localClippingEnabled = true; gRen.domElement.style.touchAction = 'none';
  gCam = new THREE.PerspectiveCamera(38, 1, 1, 60000); gCtl = new THREE.OrbitControls(gCam, gRen.domElement); gCtl.enableDamping = true; gCtl.dampingFactor = 0.08;
  (function loop(){ requestAnimationFrame(loop); const t = GT[window.appTab]; if(!t || !t.scene || t.schematic) return; gCtl.update(); if(window.lsdGfx) lsdGfx.frame(gRen, gCtl, gCam); if(window.lsdNeedDraw && !lsdNeedDraw(gRen, t.scene, gCam)) return; gRen.render(t.scene, gCam); try{ edmPlace(t); }catch(e){} })();
}
// a typed value outside the allowed range is used at the nearest limit, and the field says so
function gClampNote(el, f, typed, v){ const box = el.closest('.field'); if(!box) return; let n = box.querySelector('.g-clamp'); if(!n){ n = document.createElement('div'); n.className = 'g-clamp'; box.appendChild(n); }
  n.textContent = `${typed} is ${typed < f.min ? 'below the lowest' : 'above the highest'} allowed (${f.min}–${f.max}${f.u ? ' ' + f.u : ''}): using ${v}.`; clearTimeout(n._t); n._t = setTimeout(()=> n.remove(), 5000); }
// v3.40: every number in a left pane can be typed and stepped (number boxes and slider values)
function lsdSpinBtns(){ return '<span class="spin"><button type="button" data-sd="1" tabindex="-1" aria-label="Up">&#9650;</button><button type="button" data-sd="-1" tabindex="-1" aria-label="Down">&#9660;</button></span>'; }
function lsdSpin(root){ (root || document).querySelectorAll('.sidepane input[type=number]:not([data-spin]), .sidepane .readout:not([data-spin])').forEach(el=>{
    if(el.tagName==='INPUT'){ el.dataset.spin = '1'; if(!el.hasAttribute('inputmode')) el.inputMode = +el.min < 0 ? 'text' : 'decimal'; if(el.parentElement.classList.contains('numwrap')){ el.insertAdjacentHTML('afterend', lsdSpinBtns()); return; }
      const w = document.createElement('span'); w.className = 'spinwrap' + (el.classList.contains('dimval') ? '' : ' full'); el.replaceWith(w); w.appendChild(el); w.insertAdjacentHTML('beforeend', lsdSpinBtns()); return; }
    const fd = el.closest('.field'), rg = fd && fd.querySelector('input[type=range]'); if(!rg){ el.dataset.spin = '0'; return; }
    el.dataset.spin = '1'; el.classList.add('ro-edit'); el.tabIndex = 0; el.inputMode = +rg.min < 0 ? 'text' : 'decimal'; el.title = 'Click to type a value'; const w = document.createElement('span'); w.className = 'rowend'; el.replaceWith(w); w.appendChild(el); w.insertAdjacentHTML('beforeend', lsdSpinBtns()); }); }
function lsdFire(el){ el.dispatchEvent(new Event('input', { bubbles:true })); el.dispatchEvent(new Event('change', { bubbles:true })); }
function lsdRoEdit(el){ if(el.isContentEditable) return; const rg = el.closest('.field').querySelector('input[type=range]'); if(!rg || rg.disabled) return;
  const old = el.textContent, shown = parseFloat(old), k = isFinite(shown) && +rg.value ? shown/(+rg.value) : 1;
  el.contentEditable = 'true'; el.textContent = isFinite(shown) ? String(shown) : ''; el.focus(); const sel = window.getSelection(), r = document.createRange(); r.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(r);
  const done = ok=>{ el.removeEventListener('keydown', kd); el.removeEventListener('blur', bl); el.contentEditable = 'false'; const typed = parseFloat(el.textContent.replace(',', '.')); el.textContent = old; if(!ok || !isFinite(typed)) return;
    const v = typed/k, mn = +rg.min, mx = +rg.max, c = Math.min(mx, Math.max(mn, v)); if(c!==v) gClampNote(el, { min:+(mn*k).toFixed(4), max:+(mx*k).toFixed(4), u:'' }, typed, +(c*k).toFixed(4)); rg.value = c; lsdFire(rg); };
  const kd = e=>{ if(e.key==='Enter'){ e.preventDefault(); done(true); } else if(e.key==='Escape'){ e.preventDefault(); done(false); } }, bl = ()=> done(true);
  el.addEventListener('keydown', kd); el.addEventListener('blur', bl); }
document.addEventListener('click', e=>{ const t = e.target.closest && e.target.closest('.spin button'); if(t){ e.preventDefault(); const box = t.closest('.rowend, .spinwrap, .numwrap'), d = +t.dataset.sd;
    const inp = box && (box.querySelector('input[type=number]') || (box.closest('.field') && box.closest('.field').querySelector('input[type=range]'))); if(!inp || inp.disabled) return; if(d > 0) inp.stepUp(); else inp.stepDown(); lsdFire(inp); return; }
  const ro = e.target.closest && e.target.closest('.ro-edit'); if(ro) lsdRoEdit(ro); });
document.addEventListener('keydown', e=>{ const ro = e.target.closest && e.target.closest('.ro-edit'); if(ro && !ro.isContentEditable && (e.key==='Enter' || e.key===' ')){ e.preventDefault(); lsdRoEdit(ro); } });
// ---- v3.41 DXF (R12, ENTITIES only: LINE / CIRCLE / ARC / TEXT / POLYLINE), 1:1 mm ----
function dxfDoc(){ const E = [], f = n=> (Math.round(n*1000)/1000).toString();
  return { E, line:(x1,y1,x2,y2,l)=> E.push('0','LINE','8',l,'10',f(x1),'20',f(y1),'30','0','11',f(x2),'21',f(y2),'31','0'),
    circ:(x,y,r,l)=> E.push('0','CIRCLE','8',l,'10',f(x),'20',f(y),'30','0','40',f(r)), arc:(x,y,r,a0,a1,l)=> E.push('0','ARC','8',l,'10',f(x),'20',f(y),'30','0','40',f(r),'50',f(a0),'51',f(a1)),
    text(x,y,h,str,l){ E.push('0','TEXT','8',l||'TEXT','10',f(x),'20',f(y),'30','0','40',f(h),'1',String(str).replace(/[\r\n]/g,' ').slice(0, 250)); },
    rect(x,y,w,h,l){ this.line(x,y,x+w,y,l); this.line(x+w,y,x+w,y+h,l); this.line(x+w,y+h,x,y+h,l); this.line(x,y+h,x,y,l); },
    pline(pts, w, l){ E.push('0','POLYLINE','8',l,'66','1','10','0','20','0','30','0','40',f(w),'41',f(w)); pts.forEach(p=> E.push('0','VERTEX','8',l,'10',f(p[0]),'20',f(p[1]),'30','0')); E.push('0','SEQEND','8',l); },
    out(){ return ['0','SECTION','2','ENTITIES', ...E, '0','ENDSEC','0','EOF'].join('\r\n'); } }; }
// what the cut list says is wrong or left out: rows with no size never reach a panel, so the drawings carry them as words
function lsdCutWarn(){ const tab = window.appTab, t = GT[tab], out = []; if(!(tab==='sealed' || tab==='ported') || !t || !t.d || !t.cut) return out;
  try{ const plain = v=> String(v == null ? '' : v).replace(/<[^>]+>/g, '');
    t.cut(t.d, t.s).forEach(r=>{ const part = plain(r.part), note = plain(r.note), m = note.match(/CHECK: ([\s\S]*)$/);
      const say = /^NOT LISTED/.test(part) || /could not be turned into a cut list/.test(part) ? part + ' - ' + note : /^CHECK/.test(part) ? part + ' - ' + note : m ? 'CHECK, ' + part + ': ' + m[1] : '';
      if(say && !out.includes(say)) out.push(say); }); }catch(e){ lsdLog('cut list warnings', e); }
  if(tab==='ported') lsdSlotIssues(t.d, t.s).forEach(x=> out.push('CHECK, slot port: ' + x[1]));
  return out; }
// the same words as DXF text (never lines, so nothing here can be cut), wrapped to a readable length
function lsdWarnDxf(D, x, y, h, layer){ const L = []; lsdCutWarn().forEach(w=>{ let line = ''; w.replace(/[\u2013\u2014]/g, '-').replace(/\u00d8/g, 'dia ').split(' ').forEach(q=>{ if(line && (line + ' ' + q).length > 110){ L.push(line); line = '  ' + q; } else line = line ? line + ' ' + q : q; }); if(line) L.push(line); });
  L.forEach((t, i)=> D.text(x, y + (L.length - 1 - i)*h*1.6, h, t, layer)); return L.length; }
// the current tab's flat panels (from the cut list) with the holes the app knows
function lsdPanelRows(){ const tab = window.appTab, rows = nestRows();
  if(tab==='tl'){ const d = computeDesign(state), L = mntTlLayout(d); rows.forEach(r=>{ if(/front baffle/i.test(r.name)) r.holes = mntDxfHoles(L.front, L.clr, r.w); else if(/^back panel/i.test(r.name)) r.holes = mntDxfHoles(L.back, L.clr, r.w); else if(/^bottom panel/i.test(r.name)) r.holes = mntDxfHoles(L.bottom, L.clr, r.w); });
    const si = rows.findIndex(r=> /^side panel/i.test(r.name)); if(si >= 0 && (L.left.length || L.right.length)){ const sr = rows[si], S = d.tiltR > 0 ? d.hext*Math.tan(d.tiltR) : 0, sh = (H, sg)=> S ? H.map(h=> Object.assign({}, h, { x:h.x - S/2 + (sg > 0 ? h.y : d.hext - h.y)*Math.tan(d.tiltR) })) : H;   // v0.471 a leaning line: the back is on the right of the right side and on the left of the left one
      rows.splice(si, 1, Object.assign({}, sr, { qty:1, name:'Left side', holes:sh(mntDxfHoles(L.left, L.clr, sr.w), -1) }, sr.poly ? { poly:sr.poly.map(p=> [sr.w - p[0], p[1]]).reverse() } : {}), Object.assign({}, sr, { qty:1, name:'Right side', holes:sh(mntDxfHoles(L.right, L.clr, sr.w), 1) })); } }   // v3.68 the sides   // v3.55 every cut-out, pocket and screw hole
  const t = GT[tab]; if(t && t.d && t.cut) t.cut(t.d, t.s).forEach(r=>{ if(typeof r.a==='number' && typeof r.b==='number' && r.a > 0 && r.b > 0 && typeof r.thk!=='number' && !/Port tube|Passive radiator/.test(r.part)) rows.push({ name:r.part, qty:r.qty, w:r.a, h:r.b, thk:String(r.thk), note:nestStrip(r.note), win:r.win }); });
  return rows; }
function lsdPanelDxf(){ const D = dxfDoc(), rows = lsdPanelRows(); let ox = 0;
  rows.forEach(r=>{ const ln = (P, l)=> P.forEach((p, i)=>{ const q = P[(i + 1)%P.length]; D.line(ox + p[0], p[1], ox + q[0], q[1], l); }); if(r.poly) ln(pthClean(r.poly), 'OUTLINE'); else D.rect(ox, 0, r.w, r.h, 'OUTLINE'); (r.win || []).forEach(w=>{ D.E.push('0','POLYLINE','8','HOLES','66','1','10','0','20','0','30','0','70','1'); pthClean(w).forEach(p=> D.E.push('0','VERTEX','8','HOLES','10',(ox + p[0]).toFixed(3),'20',p[1].toFixed(3),'30','0','42',(p[2] || 0).toFixed(6))); D.E.push('0','SEQEND','8','HOLES'); }); dxfHoles(D, ox, r.holes);
    D.text(ox, r.h + 14, 10, `${String(r.name).replace(/<[^>]+>/g, '')} x${r.qty} - ${r.thk} mm - ${Math.round(r.w)} x ${Math.round(r.h)}`, 'TEXT'); if(r.note) D.text(ox, -14, 6, r.note, 'NOTES'); ox += r.w + 60; });
  lsdWarnDxf(D, 0, Math.max(0, ...rows.map(r=> r.h)) + 50, 10, 'NOTES');
  return { dxf:D.out(), n:rows.length }; }
function lsdDxfSave(b){ const o = lsdPanelDxf(); if(!o.n){ const t0 = b.textContent; b.textContent = 'No flat panels'; setTimeout(()=> b.textContent = t0, 1500); return; } lsdSave(`${window.appTab}-panels.dxf`, o.dxf, b); }
// ---- planar trace pattern: a boustrophedon of runs, 1:1 in mm (origin at the film's bottom-left corner) ----
function trcGeom(s){ const W = s.W, H = s.H, m = Math.max(0, s.tMargin || 0), N = Math.max(1, Math.round(s.runs)), tw = s.tw, p = (W - 2*m)/N, y0 = m + tw/2, y1 = H - m - tw/2, round = s.tEnd==='round' && p/2 >= tw*0.75, pad = Math.max(0, s.tPad || 0);
  const xs = Array.from({ length:N }, (_, i)=> m + p*(i + 0.5)), path = [[xs[0], 0]], arcs = [];
  for(let i = 0; i < N; i++){ const up = i%2===0, ya = up ? y0 : y1, yb = up ? y1 : y0; if(i===0) path.push([xs[0], ya]); else path.push([xs[i], ya]); path.push([xs[i], yb]);
    if(i < N - 1){ if(round){ const cy = yb, cx = (xs[i] + xs[i+1])/2; arcs.push({ cx, cy, r:p/2, top:up }); for(let k = 1; k < 12; k++){ const a = Math.PI - k*Math.PI/12; path.push([cx + (p/2)*Math.cos(a), cy + (up ? 1 : -1)*(p/2)*Math.sin(a)]); } } else path.push([xs[i+1], yb]); } }
  const endTop = N%2===1; path.push([xs[N-1], endTop ? H : 0]);
  let len = 0; for(let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i-1][0], path[i][1] - path[i-1][1]);
  const pw = Math.max(tw, 4), pads = [{ x:xs[0] - pw/2, y:-pad, w:pw, h:pad }, { x:xs[N-1] - pw/2, y:endTop ? H : -pad, w:pw, h:pad }];
  const Re = 2.65e-8*(len/1000)/((tw/1000)*(s.tt*1e-6));
  return { W, H, m, N, p, tw, path, pads, len, Re, round, gapMin:p - tw }; }
function trcSvg(s, forPrint){ const g = trcGeom(s), pad = Math.max(0, s.tPad || 0), m = 10, VW = g.W + 2*m, VH = g.H + 2*pad + 2*m;
  const pts = g.path.map(q=> `${(q[0] + m).toFixed(3)},${(g.H - q[1] + pad + m).toFixed(3)}`).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" ${forPrint ? `width="${VW}mm" height="${VH}mm"` : 'class="trc-svg"'} viewBox="0 0 ${VW} ${VH}"><rect x="${m}" y="${pad + m}" width="${g.W}" height="${g.H}" fill="none" stroke="#888" stroke-width="0.3" stroke-dasharray="2 1"/>
    <polyline points="${pts}" fill="none" stroke="#b87333" stroke-width="${g.tw}" stroke-linejoin="${g.round ? 'round' : 'miter'}" stroke-linecap="butt"/>
    ${g.pads.map(p=> `<rect x="${(p.x + m).toFixed(3)}" y="${(g.H - p.y - p.h + pad + m).toFixed(3)}" width="${p.w}" height="${p.h}" fill="#b87333"/>`).join('')}
    <text x="${m}" y="${VH - 2}" font-size="${Math.max(3, Math.min(8, g.W/40))}" font-family="monospace" fill="#555">Planar trace ${g.W} x ${g.H} mm, ${g.N} runs, ${g.tw} mm traces, length ${Math.round(g.len)} mm, Re ${g.Re.toFixed(2)} ohm (1:1)</text></svg>`; }
function trcDxf(s){ const g = trcGeom(s), D = dxfDoc(); D.rect(0, 0, g.W, g.H, 'FILM'); D.pline(g.path, g.tw, 'TRACE'); g.pads.forEach(p=> D.rect(p.x, p.y, p.w, p.h, 'PADS'));
  D.text(0, g.H + 12, 6, `Planar trace: ${g.N} runs, ${g.tw} mm wide (polyline width), length ${Math.round(g.len)} mm, Re ${g.Re.toFixed(2)} ohm`, 'TEXT'); return D.out(); }
OVL.trace = { title:'Planar trace designer', live:true, render(body, tools, first){ const s = GT.planar.s, g = trcGeom(s);
  body.innerHTML = `<p><b>${g.N} runs</b> of ${g.tw} mm trace at ${g.p.toFixed(2)} mm pitch (${g.gapMin.toFixed(2)} mm gap between traces), ${s.tEnd==='round' ? (g.round ? 'round' : 'square (too tight for round)') : 'square'} end turns, ${s.tMargin} mm margin.
    Trace length <b>${(g.len/1000).toFixed(2)} m</b>, Re <b>${g.Re.toFixed(2)} Ω</b> (aluminium, ${s.tt} µm). Change any value in the Planar tab and this window follows.</p>
    ${g.gapMin < 0.5 ? '<div class="note ls-warn">The gap between traces is under 0.5 mm: hard to etch reliably. Use fewer or narrower runs.</div>' : ''}<div class="trc-wrap">${trcSvg(s, false)}</div>
    <p>SVG saves at true size (mm): print it at 100% scale, no fit-to-page. DXF has the centre line as a polyline with the trace width, the film outline and the pads on their own layers.</p>`;
  if(first){ tools.innerHTML = '<span class="ovl-live">live</span>'; toolBtn(tools, 'SVG (1:1)', b=> lsdSave('planar-trace.svg', trcSvg(GT.planar.s, true), b)); toolBtn(tools, 'DXF', b=> lsdSave('planar-trace.dxf', trcDxf(GT.planar.s), b)); toolBtn(tools, 'Copy SVG', b=> lsdCopy(trcSvg(GT.planar.s, true), b)); } } };
// ---- field maps: 2-D line-charge model of the magnet array (planar) or the charged diaphragm and perforated stators (ESL) ----
function lsdJet(t){ t = Math.max(0, Math.min(1, t)); const r = Math.max(0, Math.min(1, 1.5 - Math.abs(4*t - 3))), g = Math.max(0, Math.min(1, 1.5 - Math.abs(4*t - 2))), b = Math.max(0, Math.min(1, 1.5 - Math.abs(4*t - 1))); return [r*255|0, g*255|0, b*255|0]; }
function fieldMap(kind, s, d){ const src = [], rects = []; let x0, x1, z0, z1, ref, refV, unit;
  if(kind==='planar'){ const W = s.W, bars = Math.max(2, s.runs + 1), bw = W/bars*0.45, hm = 6, zc = 8; x0 = -W/2; x1 = W/2; z0 = -13; z1 = 13;
    for(let i = 0; i < bars; i++){ const xc = -W/2 + (i + 0.5)*W/bars, sg = i%2 ? -1 : 1; [[1, sg], [-1, -sg]].forEach(([side, pol])=>{ const zf = side*zc; rects.push([xc - bw/2, zf - hm/2, bw, hm, 'mag']); for(let k = 0; k < 6; k++){ const x = xc - bw/2 + bw*(k + 0.5)/6; src.push([x, zf + hm/2, pol]); src.push([x, zf - hm/2, -pol]); } }); }
    for(let i = 0; i < s.runs; i++){ const x = -W/2 + (i + 0.5)*W/s.runs; rects.push([x - s.tw/2, -0.4, s.tw, 0.8, 'trace']); }
    ref = [-W/2 + 0.5*W/s.runs, 0]; refV = s.B; unit = 'T'; }
  else { const g = s.gap, pit = 3, bw = pit*0.65; x0 = -4*pit; x1 = 4*pit; z0 = -(g + 2.5); z1 = g + 2.5;
    for(let x = -40; x <= 40; x += 0.5) src.push([x, 0, 1]);
    for(let k = -14; k <= 14; k++){ const xc = k*pit; [-1, 1].forEach(sd=>{ rects.push([xc - bw/2, sd > 0 ? g : -g - 1.5, bw, 1.5, 'stator']); for(let j = 0; j < 4; j++) src.push([xc - bw/2 + bw*(j + 0.5)/4, sd*g, -0.75]); }); }
    rects.push([x0, -0.15, x1 - x0, 0.3, 'film']); ref = [0, g/2]; refV = d && isFinite(d.E) ? d.E : 1; unit = 'kV/mm'; }
  const fld = (x, z)=>{ let bx = 0, bz = 0; for(const q of src){ const dx = x - q[0], dz = z - q[1], r2 = dx*dx + dz*dz + 1e-4; bx += q[2]*dx/r2; bz += q[2]*dz/r2; } return Math.hypot(bx, bz); };
  const k = refV/fld(ref[0], ref[1]), nx = 220, nz = Math.max(24, Math.round(nx*(z1 - z0)/(x1 - x0))), v = new Float32Array(nx*nz);
  const inside = (x, z)=> rects.some(r=> r[4]!=='trace' && r[4]!=='film' && x >= r[0] && x <= r[0] + r[2] && z >= r[1] && z <= r[1] + r[3]);
  for(let j = 0; j < nz; j++) for(let i = 0; i < nx; i++){ const x = x0 + (i + 0.5)*(x1 - x0)/nx, z = z1 - (j + 0.5)*(z1 - z0)/nz; v[j*nx + i] = inside(x, z) ? -1 : k*fld(x, z); }
  return { kind, x0, x1, z0, z1, nx, nz, v, rects, refV, unit, max:2*refV }; }
function fieldCanvas(F){ const c = document.createElement('canvas'), sc = 3; c.width = F.nx*sc; c.height = F.nz*sc; const g = c.getContext('2d'), img = g.createImageData(F.nx, F.nz);
  for(let i = 0; i < F.v.length; i++){ const val = F.v[i], col = val < 0 ? [70, 72, 78] : lsdJet(val/F.max); img.data[i*4] = col[0]; img.data[i*4+1] = col[1]; img.data[i*4+2] = col[2]; img.data[i*4+3] = 255; }
  const tmp = document.createElement('canvas'); tmp.width = F.nx; tmp.height = F.nz; tmp.getContext('2d').putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, 0, c.width, c.height);
  const X = x=> (x - F.x0)/(F.x1 - F.x0)*c.width, Z = z=> (F.z1 - z)/(F.z1 - F.z0)*c.height;
  F.rects.forEach(r=>{ g.fillStyle = r[4]==='trace' ? '#e09a4a' : r[4]==='film' ? 'rgba(255,255,255,.75)' : r[4]==='stator' ? '#9aa1ab' : '#3a3d44'; g.fillRect(X(r[0]), Z(r[1] + r[3]), Math.max(1, X(r[0] + r[2]) - X(r[0])), Math.max(1, Z(r[1]) - Z(r[1] + r[3]))); });
  const lw = Math.min(160, c.width*0.3); for(let i = 0; i < lw; i++){ const cc = lsdJet(i/lw); g.fillStyle = `rgb(${cc})`; g.fillRect(c.width - lw - 8 + i, 6, 1, 10); }
  g.fillStyle = '#fff'; g.font = '600 13px monospace'; g.textAlign = 'right'; g.fillText(`0 – ${F.max.toFixed(F.unit==='T' ? 2 : 1)} ${F.unit}`, c.width - lw - 14, 16); return c; }
function gFieldMesh(g, kind, s, d){ const F = fieldMap(kind, s, d), tex = new THREE.CanvasTexture(fieldCanvas(F)), b = kind==='esl' ? 40 : 30;
  const pw = kind==='planar' ? s.W : Math.min(s.W, 300), pd = pw*(F.z1 - F.z0)/(F.x1 - F.x0), ph = Math.max(pd, pw*0.4), m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map:tex, side:THREE.DoubleSide, transparent:true, opacity:0.95 }));
  m.position.set(0, s.H + 2*b + 40 + ph/2, 0); m.name = 'fieldmap'; g.add(m); return F; }
// ---- room bass map at ear height for one frequency, relative to the listening seat ----
function roomMap(s, d, f){ if(d.P3 && f <= d.c3.top) return lsdRoom.map(d.P3, s, f); const modes = raModes(s, Math.max(250, f*1.6)), srcs = raSources(s), nx = 48, ny = Math.max(12, Math.round(48*s.L/s.Wd)), v = new Float32Array(nx*ny), z = s.lisZ;
  const at = (x, y)=>{ const c = raModalCx(s, modes, srcs, [x, y, z], d.Tfn, [f])[0]; return gDb(Math.hypot(c[0], c[1])); }, ref = at(raLisX(s), s.lisY);
  for(let j = 0; j < ny; j++) for(let i = 0; i < nx; i++) v[j*nx + i] = at((i + 0.5)*s.Wd/nx, (j + 0.5)*s.L/ny) - ref; return { nx, ny, v, f }; }
function gRoomMap(g, s, d){ const f = Math.max(20, Math.min(200, +APP.mapF || 40)), R = roomMap(s, d, f), c = document.createElement('canvas'); c.width = R.nx; c.height = R.ny; const x = c.getContext('2d'), img = x.createImageData(R.nx, R.ny);
  for(let i = 0; i < R.v.length; i++){ const col = lsdJet((R.v[i] + 15)/30); img.data[i*4] = col[0]; img.data[i*4+1] = col[1]; img.data[i*4+2] = col[2]; img.data[i*4+3] = isNaN(R.v[i]) ? 0 : 255; } x.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.magFilter = THREE.LinearFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(s.Wd*1000, s.L*1000), new THREE.MeshBasicMaterial({ map:tex, side:THREE.DoubleSide, transparent:true, opacity:0.55, depthWrite:false }));
  m.rotation.x = -Math.PI/2; m.position.set(0, s.lisZ*1000, 0); m.name = 'bassmap'; g.add(m); return R; }
// ---- v3.45 units: a display layer over the SI maths. Metric every time the app opens; imperial converts what is shown and typed ----
const U_IMP = { 'mm':['in', 1/25.4], 'cm':['in', 1/2.54], 'm':['ft', 3.28084], 'L':['ft³', 0.0353147], 'cm²':['in²', 0.155], 'mm²':['in²', 0.00155], 'm²':['ft²', 10.7639], 'm³':['ft³', 35.3147], 'm/s':['ft/s', 3.28084] };
const U_NOM = { 1:25, 1.5:38, 2:50, 2.5:65, 3:75, 3.5:90, 4:100, 4.5:115, 5:130, 5.25:130, 5.5:140, 6:150, 6.5:165, 7:180, 8:200, 10:250, 12:300, 15:380, 18:460, 21:530, 24:610 };
const U_RX = /(-?\d+(?:\.\d+)?)((?:\s*[×x]\s*-?\d+(?:\.\d+)?)*)(\s?)(mm²|cm²|m²|m³|mm|cm|m\/s|m|L)(?![A-Za-z²³\/])/g, U_IN = /(\d+(?:\.\d+)?)\s?(?:″|"|-inch\b| inch\b)/g, U_UNIT = /^(mm²|cm²|m²|m³|mm|cm|m\/s|m|L)(?![A-Za-z²³\/])/;
const U_SKIP = 'script,style,textarea,input,svg,.mth,.formula,#mathdrawer,#meh-mathdrawer,.no-units';
const uImp = ()=> APP.units==='imperial';
function uNum(v, u){ const x = v*U_IMP[u][1], a = Math.abs(x), t = U_IMP[u][0], dp = t==='in' ? (a < 10 ? 2 : a < 100 ? 1 : 0) : t==='ft³' || t==='ft' ? (a < 10 ? 2 : 1) : 1; return String(+x.toFixed(dp)); }
function uFieldUnit(el){ const fd = el.closest('.field'), h = fd && fd.querySelector('label .hint'); if(!h) return null; const o = h.dataset.u0 || h.textContent.trim(); return U_IMP[o] ? o : null; }
function uCtx(p, node){ if(p.closest('.readout')) return uFieldUnit(p);
  if(p.classList.contains('v') && p.closest('.stat') && node.parentElement===p){ const u = p.querySelector('.u'); const m = u && (u.dataset.u0 || u.textContent).match(U_UNIT); return m ? m[1] : null; }
  const td = p.closest('td'); if(td && td.closest('table.cutlist') && !td.closest('#tab-room, #tab-xo')){ const tb = td.closest('table'), i = [...td.parentElement.children].indexOf(td), th = tb.querySelectorAll('thead th, tr:first-child th')[i]; if(!th) return null; const ht = th.dataset.u0 || th.textContent;
    const m = ht.match(/\((mm|cm|m)\)/); if(m) return m[1]; if(/^(W|H|D|W \/ A|H \/ B|H \/ D|Thk|Length|Throat \/ W|Mouth \/ W)$/.test(ht.trim())) return 'mm'; }
  return null; }
const uRec = new WeakMap();
function uConvText(node){ if(!uImp() && !uRec.has(node) && !/[″"]|inch/.test(node.nodeValue)) return;   // v0.484 nothing to convert
  const p = node.parentElement; if(!p || p.closest(U_SKIP)) return; const r = uRec.get(node); let orig = r && node.nodeValue===r.conv ? r.orig : node.nodeValue; if(!orig || !/\d|mm|cm|L|m/.test(orig)) { if(r) uRec.delete(node); return; }
  let out = orig;
  if(uImp()){ const ctx = uCtx(p, node);
    if(ctx && /^\s*[-\d.\s×x\/–]+$/.test(orig)) out = orig.replace(/-?\d+(?:\.\d+)?/g, n=> uNum(+n, ctx));
    else if(p.matches('.hint') || (p.matches('.u') && p.closest('.stat'))){ const m = orig.match(/^(\s*)(mm²|cm²|m²|m³|mm|cm|m\/s|m|L)(?![A-Za-z²³\/])/); if(m){ p.dataset.u0 = m[2]; out = m[1] + U_IMP[m[2]][0] + orig.slice(m[0].length); } }
    else if(p.matches('th')){ out = orig.replace(/\((mm|cm|m)\)/, (a, u)=>{ p.dataset.u0 = orig; return '(' + U_IMP[u][0] + ')'; }); }
    else out = orig.replace(U_RX, (a, n, rest, sp, u)=> [n].concat((rest.match(/-?\d+(?:\.\d+)?/g) || [])).map(x=> uNum(+x, u)).join(' × ') + (sp || ' ') + U_IMP[u][0]); }
  else out = orig.replace(U_IN, (a, n)=> (U_NOM[+n] || Math.round(+n*25.4)) + ' mm');
  if(out!==orig){ uRec.set(node, { orig, conv:out }); if(node.nodeValue!==out) node.nodeValue = out; } else { if(r) uRec.delete(node); if(node.nodeValue!==orig) node.nodeValue = orig; } }
function uRoots(){ const r = lsdFixed('.sidepane, #hud, #meh-hud, .g-hud').slice(); if(ovlCur && !['gmaths','hornresp','changelog','tests','roadmap','license','meas','ai'].includes(ovlCur)) r.push($('ovl-body')); return r; }
function uWalk(root){ if(!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while((n = w.nextNode())) uConvText(n); }
// number boxes in a length / volume unit get a twin box in imperial units; the real box keeps the SI value the app reads
function uProxies(){ document.querySelectorAll('.sidepane input[type=number]').forEach(inp=>{ if(inp.dataset.px) return; const u = uFieldUnit(inp), on = uImp() && u;
    if(!on){ if(inp._px){ inp._px.remove(); inp._px = null; inp.classList.remove('u-hide'); } return; }
    if(!inp._px){ const px = document.createElement('input'); px.type = 'number'; px.className = inp.className; px.dataset.px = '1'; px.dataset.spin = '1'; px.step = 'any'; px.setAttribute('aria-label', (inp.getAttribute('aria-label') || 'value') + ' in ' + U_IMP[u][0]);
      px.addEventListener('change', ()=>{ const v = parseFloat(px.value); if(!isFinite(v)) return; let si = v/U_IMP[u][1]; const st = parseFloat(inp.step); if(st > 0) si = Math.round(si/st)*st; inp.value = +si.toFixed(6); lsdFire(inp); });
      inp.after(px); inp._px = px; inp.classList.add('u-hide'); }
    const px = inp._px; px.disabled = inp.disabled; if(document.activeElement!==px && inp.value!=='') px.value = uNum(+inp.value, u); }); }
function uApplyAll(){ uRoots().forEach(uWalk); uProxies(); setPaint(); }
function uSet(u){ APP.units = u==='imperial' ? 'imperial' : 'metric'; uApplyAll(); }
(function(){ let q = false; const IN = '.sidepane, #hud, #meh-hud, .g-hud, #ovl-body'; let L = [];
  const mo = new MutationObserver(ms=>{ if(!uImp()){ ms.forEach(m=>{ if(m.type==='characterData') L.push(m.target); else m.addedNodes.forEach(n=> L.push(n)); }); } if(q) return; q = true; queueMicrotask(()=>{ q = false; if(uImp()){ L = []; const roots = uRoots(); mo.takeRecords(); roots.forEach(uWalk); uProxies(); return; }
    const M = L.filter(n=> n.isConnected && /[″"]|inch/.test(n.textContent)); L = []; if(!M.length) return; const R = new Set(uRoots()); M.forEach(n=>{ if(!n.isConnected) return; const e = n.nodeType===3 ? n.parentElement : n.nodeType===1 ? n : null, r = e && e.closest(IN); if(!r || !(R.has(r) || [...R].some(x=> x.contains(r)))) return; if(n.nodeType===3) uConvText(n); else if(/[″"]|inch/.test(n.textContent)) uWalk(n); }); mo.takeRecords(); }); });
  window.addEventListener('DOMContentLoaded', ()=>{}); setTimeout(()=> mo.observe(document.body, { subtree:true, childList:true, characterData:true }), 0); setInterval(()=>{ if(uImp()) uProxies(); }, 300); })();
function gField(id, f){
  const tip = f.tip ? ` <span class="tip" tabindex="0" data-tip="${escH(f.tip)}">i</span>` : '';
  const lab = `${f.l}${f.u && f.t!=='range' ? ' <span class="hint">'+f.u+'</span>' : ''}${tip}`;
  if(f.t==='range') return `<div class="field" data-gf="${f.k}"><div class="field-row"><label>${lab}${f.u ? ' <span class="hint">'+f.u+'</span>' : ''}</label><span class="readout mono" data-gout="${f.k}"></span>${f.pair ? `<span class="gpair" title="${escH(f.pair.tip || 'Type a frequency and the length is solved for it')}">= <input type="number" class="dimval mono" data-gpair="${f.k}" min="5" max="2000" step="1"> <span class="hint">${f.pair.u}</span></span>` : ''}</div><div class="slidewrap"><input type="range" data-g="${f.k}" min="${f.min}" max="${f.max}" step="${f.step}"></div></div>`;
  if(f.t==='num') return `<div class="field" data-gf="${f.k}"><div class="field-row"><label>${lab}</label><span class="numwrap"><button type="button" class="nstep" data-d="-1" aria-label="Less" tabindex="-1">−</button><input type="number" class="dimval mono" data-g="${f.k}" min="${f.min}" max="${f.max}" step="${f.step}"><button type="button" class="nstep" data-d="1" aria-label="More" tabindex="-1">+</button></span></div></div>`;
  if(f.t==='seg') return `<div class="field" data-gf="${f.k}"><div class="field-row"><label>${lab}</label></div><div class="seg" data-gseg="${f.k}">${f.o.map(([v,t])=> `<button data-v="${v}">${t}</button>`).join('')}</div></div>`;
  if(f.t==='check') return `<div class="field" data-gf="${f.k}"><label class="checkline"><input type="checkbox" data-g="${f.k}"> ${f.l}</label>${tip}</div>`;
  if(f.t==='info') return `<div class="field xo-info" data-gf="${f.k}" data-info="${f.k}"></div>`;
  if(f.t==='hd') return `<div class="field gsubhd" data-gf="${f.k}"><h3>${f.l}${tip}</h3></div>`;   // v3.61 a sub-heading inside a section
  if(f.t==='sel') return `<div class="field" data-gf="${f.k}"><div class="field-row"><label>${lab}</label></div><select data-g="${f.k}">${f.o.map(([v,t])=> `<option value="${v}">${t}</option>`).join('')}</select></div>`;
  return '';
}
// ---- v3.80 the settings panel: each tab's settings regrouped into small sections in a logical order, each split into cards ('|' starts a new card, '#Name' a card with a name above it)
var UI_CUT_TIP = 'Holes, pockets and screws, as in the cut list';
var UI_POS_TIP = 'Auto stacks them; Set lets you place them';
var UI_LIN_FIELDS = [
  { k:'linMat', t:'seg', l:'Material', o:[['none','Bare'],['felt','Felt'],['foam','Foam'],['dacron','Dacron'],['denim','Denim'],['wool','Wool']], tip:'Fibre also makes the box act bigger' },
  { k:'linT', t:'num', l:'Thickness', u:'mm', min:3, max:100, step:1, show:s=> s.linMat!=='none', tip:'Thicker works lower: 25 mm from 1.4 kHz' },
  { k:'linC', t:'seg', l:'Walls covered', o:[['all','All walls'],['bs','Back + sides'],['back','Back only']], show:s=> s.linMat!=='none', tip:'All walls soak up the most' } ];
var UI_LAYOUT = {
  sealed:[ { keep:'Driver' },
    { h:'Box', from:'Enclosure', tip:'Set by bass shape or volume', f:['vbMode','Qtc','Vb'] },
    { h:'Stuffing', tip:'Fibre makes the box act bigger', f:['fill','fibre'] },
    { keep:'Shape', add:[{ k:'t', l:'Board thickness' }] }, { keep:'Bracing' }, { h:'Driver chambers', tip:'A sealed space each for the mids', f:[{ k:'mChV', t:'num', show:()=> !!(mntWays(FLOW.spk) || {}).mid, l:'Midrange chamber (0 = auto)', u:'L', min:0, max:20, step:0.1, tip:'About 1.4 L for a 130 mm frame' }, { k:'uChV', t:'num', l:'Upper mid chamber (0 = auto)', u:'L', min:0, max:20, step:0.1, show:()=> !!(mntWays('sealed') || {}).up }, { k:'tCh', t:'check', show:()=> !!(mntWays(FLOW.spk) || {}).tw, l:'Each driver in its own chamber', tip:'Usual: off, dome backs are sealed' }] },
    { h:'Cut-outs', tip:UI_CUT_TIP, f:['#Woofer','frameD','cutD','mount','flT','bcd','nH','hD','clr','#Terminals','term','postD','termD'] },
    { h:'Driver positions', tip:UI_POS_TIP, f:['posMode','wPX','wPY','bPX','bPY','mPX','mPY','uPX','uPY','tPX','tPY','#Which panel','wFace','bFace','mFace','uFace','tFace'] },
    { keep:'Wall vibration' }, { keep:'Limits & graph', split:['view','|'] } ],
  ported:[ { keep:'Driver' },
    { h:'Box', from:'Enclosure &amp; port', tip:'Air space and leaks', f:['Vb','Ql'] },
    { h:'Port', tip:'Sets the box’s lowest notes', f:['Fb','|','pType','prFace','ptFace','slotFace','stand','Dp','Np','ptY','ptX','slY','sH','sW','sFold','|','ends','pFlare','@PR'] },
    { h:'Lining', tip:'Soaks up midrange and port noise', f:UI_LIN_FIELDS },
    { keep:'Shape', add:[{ k:'t', l:'Board thickness' }] }, { keep:'Bracing' }, { h:'Driver chambers', tip:'A sealed space each for the mids', f:[{ k:'mChV', t:'num', show:()=> !!(mntWays(FLOW.spk) || {}).mid, l:'Midrange chamber (0 = auto)', u:'L', min:0, max:20, step:0.1, tip:'About 1.4 L for a 130 mm frame' }, { k:'uChV', t:'num', l:'Upper mid chamber (0 = auto)', u:'L', min:0, max:20, step:0.1, show:()=> !!(mntWays('ported') || {}).up }, { k:'tCh', t:'check', show:()=> !!(mntWays(FLOW.spk) || {}).tw, l:'Each driver in its own chamber', tip:'Usual: off, dome backs are sealed' }] },
    { h:'Cut-outs', tip:UI_CUT_TIP, f:['#Woofer','frameD','cutD','mount','flT','bcd','nH','hD','clr','#Terminals','term','postD','termD','#Port tube','pWall','pFlD','pFlT'] },
    { h:'Driver positions', tip:UI_POS_TIP, f:['posMode','wPX','wPY','bPX','bPY','mPX','mPY','uPX','uPY','tPX','tPY','#Which panel','wFace','bFace','mFace','uFace','tFace'] },
    { keep:'Wall vibration' }, { keep:'Limits & graph', split:['view','|'] } ],
  ob:[ { keep:'Driver' },
    { h:'Shape', f:['shape','topW','rad','taperW','cutC','stepD'] },
    { h:'Baffle', from:'Baffle', f:['W','H','tilt',{ k:'t', l:'Board thickness' }] },
    { keep:'Wings & base' }, { keep:'Wall vibration' },
    { h:'Cut-outs', tip:UI_CUT_TIP, f:['#Woofer','frameD','cutD','mount','flT','bcd','nH','hD','clr','#Terminals','postD'] },
    { h:'Driver positions', tip:UI_POS_TIP, f:['y','x','|','posMode','wPX','wPY','bPX','bPY','mPX','mPY','uPX','uPY','tPX','tPY','#Mounted from','wFace','bFace','mFace','uFace','tFace'] },
    { keep:'Tweeter waveguide' } ],
  print:[ { h:'Box', show:s=> prtFam(s)==='enc', tip:'Sized for your woofer; changed by hand is Custom', f:['size','D','W','H','Dp'] },   // v0.389 the same order as a sheet box
    { keep:'Shape', drop:['_cuthd','hNH','hBcd','hHD','mount','flT','bcd','nH','hD','clr','term','postD','termD','size','D','W','H','Dp','fill','dy'] }, { keep:'Port' }, { h:'Driver positions', show:s=> PRT_FLAT.includes(s.shape) && s.shape!=='hour' && prtSeq(s).length < 2, tip:'With two or more drivers they are stacked', f:['dy'] },
    { h:'Lining', show:s=> prtFam(s)==='enc', tip:'Soaks up midrange inside', f:UI_LIN_FIELDS.map(f=> f.k==='linC' ? Object.assign({}, f, { show:s=> s.linMat!=='none' && PRT_FLAT.includes(s.shape) }) : f) },
    { keep:'Printing' },
    { h:'Cut-outs', tip:UI_CUT_TIP, f:['hNH','hBcd','hHD','#Woofer','mount','flT','bcd','nH','hD','clr','#Terminals','term','postD','termD'] },
    { keep:'Driver' } ],
  xo:[ { keep:'Midrange' }, { keep:'Upper midrange' }, { keep:'Tweeter' },
    { h:'Crossover', from:'Crossover', f:['ways','xoWire','type','|','f1','f2','f3','f5','hOrd','|','meas','measT','auto','offFit','notch','nL','nC','nR'] },
    { h:'Woofer position', tip:'Position and mounting; specs are in the Library', f:['wofInfo','wBox','Wb','zAuto','zOff','wFs','wQms','wQes','wRe','wLe','wSens','wSd','wXm','wPe','wCone','wBrk','wBrkDb'] },
    { h:'Impedance correction', tip:'Flattens the woofer’s impedance', f:['zobInfo','zob'] },
    { h:'Baffle step', tip:'Makes up the bass lost round the box', f:['bsInfo','bscL','bscR'] },
    { h:'Parts', tip:'Part types and their tolerance', f:['coil','caps','tolBand'] } ] };
function uiRegroup(t){ const L = UI_LAYOUT[t.id]; if(!L) return; const old = t.sections, all = {}, used = new Set();
  old.forEach(sc=> (sc.f || []).forEach(f=>{ if(!all[f.k]) all[f.k] = f; }));
  const take = it=>{ if(it && typeof it==='object'){ const f = all[it.k]; if(f && !it.t){ used.add(it.k); return Object.assign({}, f, it); } if(it.t){ used.add(it.k); return it; } return null; }
    if(it==='|'){ return { k:'_card' + (take.n = (take.n || 0) + 1), t:'hd', l:'' }; } if(typeof it==='string' && it[0]==='#'){ return { k:'_card' + (take.n = (take.n || 0) + 1), t:'hd', l:it.slice(1) }; }
    if(it==='@PR'){ return null; } const f = all[it]; if(!f) return null; used.add(it); return f; };
  const out = [];
  L.forEach(spec=>{ if(spec.keep){ const sc = old.find(x=> x.h===spec.keep); if(!sc) return; let f = sc.f.filter(x=> !(spec.drop || []).includes(x.k) && !used.has(x.k));
      if(spec.split){ const i = f.findIndex(x=> x.k===spec.split[0]); if(i >= 0) f.splice(i + 1, 0, take('|')); }
      f.forEach(x=>{ if(x.k) used.add(x.k); }); (spec.add || []).forEach(a=>{ const g = take(a); if(g) f = f.concat([g]); }); out.push(Object.assign({}, sc, { f })); return; }
    let f = []; spec.f.forEach(it=>{ if(it==='@PR'){ (typeof PR_FIELDS!=='undefined' ? PR_FIELDS : []).forEach(p=>{ if(all[p.k] && !used.has(p.k)){ used.add(p.k); f.push(all[p.k]); } }); return; } const g = take(it); if(g) f.push(g); });
    while(f.length && f[f.length - 1].t==='hd' && /^_card/.test(f[f.length - 1].k)) f.pop();
    const from = spec.from ? old.find(x=> x.h===spec.from) : null, sec = { h:spec.h, f };
    if(from){ if(from.tip) sec.tip = from.tip; if(from.btn) sec.btn = from.btn; if(from.show) sec.show = from.show; } if(spec.tip) sec.tip = spec.tip; if(spec.show) sec.show = spec.show;
    if(f.some(x=> !x.k || !/^_card/.test(x.k))) out.push(sec); });
  // anything the layout did not place stays in the last section, so no setting is ever lost
  const left = []; old.forEach(sc=> (sc.f || []).forEach(f=>{ if(f.k && !used.has(f.k) && !/^_(cut|pos|face)hd$/.test(f.k) && !(t.id==='ported' && f.k==='lining') && !(t.id==='print' && f.k==='_cuthd')) left.push(f); }));
  if(left.length && out.length){ const last = out[out.length - 1]; last.f = last.f.concat(left); }
  t.uiLeft = left.map(f=> f.k); t.sections = out;
  { const q = out.find(x=> x.h==={ sealed:'Limits & graph', ported:'Limits & graph', ob:'Baffle', xo:'Parts' }[t.id]); if(q) q.btn = (q.btn || []).concat([['vary','How much do real parts vary?']]); }   // v0.465
  if(t.id==='ported') Object.assign(t.defaults, { linMat:'none', linT:25, linC:'bs' });
  if(t.id==='sealed' || t.id==='ported') Object.assign(t.defaults, { mChV:0, uChV:0, tCh:false }); }   // v3.83
// ---- v3.80 wall lining: material, thickness and the walls covered → how much bigger the air acts and how much the box soaks up
var LIN_MAT = { felt:{ n:'felt', g:0.15, a:1.0 }, foam:{ n:'foam', g:0.10, a:0.8 }, dacron:{ n:'Dacron', g:0.35, a:1.0 }, denim:{ n:'denim', g:0.30, a:1.1 }, wool:{ n:'wool', g:0.40, a:1.2 } };
function linModel(s){ let mat = s.linMat && s.linMat!=='none' ? s.linMat : (s.lining==='lined' ? 'felt' : 'none'); const M = LIN_MAT[mat];
  if(!M) return { on:false, gain:1, Qa:Infinity, mat:'none' };
  const th = Math.max(1, +s.linT || 25)/1000, V = Math.max(0.5, +s.Vb || 20)/1000, w = Math.cbrt(V/1.296), w2 = w*w,   // a box about 1.62 : 1 : 0.8 (height : width : depth)
    cov = s.linC==='all' ? 'all' : s.linC==='back' ? 'back' : 'bs', area = (cov==='all' ? 7.43 : cov==='back' ? 1.62 : 4.21)*w2, vol = area*th, frac = Math.min(0.9, vol/V);
  return { on:true, mat, name:M.n, th:th*1000, cov, area, vol:vol*1000, frac, gain:1 + M.g*frac, Qa:Math.max(5, 10/(M.a*frac)), fAbs:343/(10*th) }; }
function linCovName(c){ return c==='all' ? 'all walls' : c==='back' ? 'the back' : 'the back and sides'; }
// ---- v3.80 the order of the sections in the menu, and the group names above them
var UI_RANK = { Material:5, 'Line tuning':9, Box:10, Port:11, Lining:12, Stuffing:13, 'Driver chambers':14, Shape:21, Baffle:21, Enclosure:22, Bracing:23, 'Wings & base':24, 'Cut-outs':25, 'Driver positions':26, 'Limits & graph':40 };
var UI_RANK_TABS = ['sealed','ported','ob','tl'];
function uiRankSort(out, tab){ if(!UI_RANK_TABS.includes(tab)) return out; const idx = [], items = [];
  out.forEach((x, i)=>{ const T = x && x.matches && x.matches('section.grp') ? flowSecT(x) : ''; if(T && UI_RANK[T]!=null && !x.classList.contains('g-chk') && x.style.display!=='none' && !x.hidden){ idx.push(i); items.push(x); } });
  items.map((x, i)=> [x, i]).sort((a, b)=> (UI_RANK[flowSecT(a[0])] - UI_RANK[flowSecT(b[0])]) || (a[1] - b[1])).forEach(([x], j)=>{ out[idx[j]] = x; }); return out; }
function uiGroupOf(T, tab){ if(/^(Box|Port|Lining|Driver chambers)$/.test(T) || (T==='Stuffing' && tab!=='tl')) return 'The box'; if(T==='Line tuning' || (T==='Stuffing' && tab==='tl')) return 'The line';
  if(/^(Material|Shape|Baffle|Bracing|Wings & base|Cut-outs|Driver positions)$/.test(T) || (T==='Enclosure' && tab==='tl')) return 'Building it'; if(T==='Limits & graph') return 'Graph'; return ''; }
function uiGlab(sp){ if(!sp) return; const tab = uiTabOf(sp); let prev = null; if(true){ /* v0.389 no group labels: every enclosure lists Material, Box, Shape in one order */ sp.querySelectorAll(':scope > section[data-glab]').forEach(x=> x.removeAttribute('data-glab')); return; }
  [...sp.querySelectorAll(':scope > section.grp')].forEach(x=>{ const vis = x.style.display!=='none' && !x.hidden && !(x.classList.contains('ws-off') && x.classList.contains('collapsed')) && !x.classList.contains('find-out');
    if(!vis){ x.removeAttribute('data-glab'); return; } const g = uiGroupOf(flowSecT(x), tab); if(g && g!==prev) x.dataset.glab = g; else x.removeAttribute('data-glab'); prev = g || null; }); }
// ---- v3.80 the panel's cards: each open section's settings sit in white cards, one per group (a sub-heading starts a new one, named above it)
function uiCardSec(sec){ if(!sec || sec.classList.contains('flow-link') || sec.querySelector(':scope > section.sub')) return; let card = null;
  [...sec.children].forEach(el=>{ if(el.tagName==='H2' || el.classList.contains('drv-acts') || el.matches('.drv-why, .drv-link, .lk-pick, .st-say') || el.classList.contains('xo-con') || el.classList.contains('fr-con') || el.classList.contains('bx-con') || el.classList.contains('gcard-lab') || el.classList.contains('g-presets') || el.classList.contains('ui-msg')) return;
    if(el.tagName==='SECTION'){ card = null; return; } if(el.classList.contains('gcard')){ card = el; return; }
    if(el.classList.contains('gsubhd')){ const h = el.querySelector('h3'), txt = h ? h.textContent.trim() : '', own = /^_card/.test(el.dataset.gf || ''); let lab = null;
      if(own && txt){ lab = document.createElement('div'); lab.className = 'gcard-lab'; lab.innerHTML = h.innerHTML; sec.insertBefore(lab, el); }   // a card name the layout added sits above the card; a section's own sub-heading (with its own rules for showing) stays inside it
      card = document.createElement('div'); card.className = 'gcard'; card._lab = lab; card._hd = own ? el : null; sec.insertBefore(card, el); card.appendChild(el); return; }
    if(!card){ card = document.createElement('div'); card.className = 'gcard'; sec.insertBefore(card, el); } card.appendChild(el); }); }
// every control inline: the name on the left, the control in the one column on the right
function uiInline(sp){ sp.querySelectorAll('.field:not([data-inl])').forEach(f=>{ if(f.closest('section[data-flow="type"], .grid3, .two-col')) return; f.dataset.inl = '1';
  const row = f.querySelector(':scope > .field-row'); if(!row) return;
  [...f.children].filter(c=> c.matches('select, .seg') && !c.classList.contains('typesel') && !c.classList.contains('waysel')).forEach(c=> row.appendChild(c));
  const lab = row.querySelector(':scope > label'); if(lab && uiNumOf(f)){ lab.classList.add('ui-scrub'); if(!lab.title) lab.title = 'Drag left or right to change'; } }); }
function uiShown(el){ return !el.hidden && el.style.display!=='none' && getComputedStyle(el).display!=='none'; }
function uiCardSync(sp){ sp.querySelectorAll('.gcard').forEach(c=>{ const kids = [...c.children].filter(x=> x!==c._hd); const on = kids.some(uiShown);
  if(c.hidden===on) c.hidden = !on; if(c._lab){ const lv = on; if(c._lab.hidden===lv) c._lab.hidden = !lv; } }); }
// runs of closed cards: only the outer corners of each run are round; an open card stands on its own
function uiRuns(sp){ const secs = [...sp.querySelectorAll(':scope > section.grp')], vis = x=> x && uiShown(x);
  const nb = (s, d)=>{ let e = s[d]; while(e && !(e.matches && e.matches('section.grp') && vis(e))){ if(e.matches && !e.matches('section.grp') && vis(e)) return null; e = e[d]; } return e || null; };
  secs.forEach(s=>{ if(!vis(s)){ if(s.dataset.run) delete s.dataset.run; return; } const p = nb(s, 'previousElementSibling'), n = nb(s, 'nextElementSibling'), open = !s.classList.contains('collapsed');
    const top = open || !p || !p.classList.contains('collapsed') || s.hasAttribute('data-glab'), bot = open || !n || !n.classList.contains('collapsed') || (n && n.hasAttribute('data-glab')), v = [top ? 'top' : '', bot ? 'bot' : ''].filter(Boolean).join(' ');
    if(s.dataset.run!==v) s.dataset.run = v; }); }   // an attribute, not a class: it only draws the corners
function uiSync(sp){ if(!sp) return; try{ sp.querySelectorAll(':scope > section.grp, :scope > section.grp > section.sub').forEach(uiCardSec); uiInline(sp); uiFindBox(sp); uiDots(sp); uiPresets(sp); uiRstSync(sp); uiCardSync(sp); uiGlab(sp); uiRuns(sp); }catch(e){ if(window.lsdLog) lsdLog('panel', e); } }
function uiSyncAll(){ document.querySelectorAll('.sidepane').forEach(uiSync); }
function uiSyncNow(){ const t = window.appTab, sp = t==='tl' ? $('sidebar') : t==='meh' ? $('meh-sidebar') : flowPane(t); uiSync(sp); }
document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('.sidepane section.grp > h2')) requestAnimationFrame(uiSyncNow); });
// Board thickness lives under Material (where the boards are chosen); Material says what it is built from on one line
function uiMatMove(){ { const P = GT.print, sp = P && P.pane && flowPane('print'), mat = sp && sp.querySelector(':scope > section[data-flow="mat"]'); if(mat){ const box = mat.querySelector('.gcard') || mat; ['wall','tf'].forEach(k=>{ const f = P.pane.querySelector(`[data-gf="${k}"]`); if(f && f.parentElement!==box) box.appendChild(f); }); } }   // v0.389 the print's wall and front plate under Material
  { const sp = flowPane('tl'), mat = sp && sp.querySelector(':scope > section[data-flow="mat"]'), e = $('ext-thickness'), lk = $('chk-link-thickness'); if(mat && e){ const box = mat.querySelector('.gcard') || mat; [e.closest('.two-col'), lk && lk.closest('.field')].forEach(x=>{ if(x && x.parentElement!==box) box.appendChild(x); }); } }   // v0.389 and the TL's panel thicknesses
  ['sealed','ported'].forEach(id=>{ const t = GT[id]; if(!t || !t.pane) return; const sp = flowPane(id), mat = sp && sp.querySelector(':scope > section[data-flow="mat"]'), f = t.pane.querySelector('[data-gf="t"]'), sh = t.pane.querySelector('[data-gf="sheet"]'); if(!mat || !f) return;
    const box = mat.querySelector('.gcard') || mat; if(f.parentElement!==box) box.appendChild(f); if(sh && sh.parentElement!==box) box.insertBefore(sh, f); });   // v0.533 MDF or birch ply too
  matPlace(); }
// v0.437 what the box is built from: a full-width switch in a cell of its own, always right above Material, shown when Material is
const MAT_SW = '<div class="matsel" role="tablist" aria-label="Build from"><button type="button" role="tab" data-mat="sheets"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5L12 21l9-4.5"/></svg><span>Sheets</span></button><button type="button" role="tab" data-mat="print"><svg viewBox="0 0 48 48" aria-hidden="true" style="stroke-width:3.2"><path d="M24 5C33 5 39 18 39 28C39 37 32 43 24 43C16 43 9 37 9 28C9 18 15 5 24 5Z"/><circle cx="24" cy="29" r="7.5"/><circle cx="24" cy="29" r="2"/><circle cx="24" cy="14.5" r="3"/></svg><span>Free shape</span></button></div>'.replace(' id=""', '');
function matPlace(){ document.querySelectorAll('.sidepane > section[data-flow="mat"]').forEach(m=>{ const bf = m._bf; if(!bf) return; const ty = m.parentElement.querySelector(':scope > section[data-flow="type"]'); if(ty && bf.nextElementSibling!==ty) ty.before(bf);
  bf.classList.toggle('no-mat', m.style.display==='none'); bf.classList.toggle('ws-off', typeof WS!=='undefined' && !!WS && WS.step!=='type'); }); }
