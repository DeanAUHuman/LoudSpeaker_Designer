// ---------------------------------------------------------------
// UI wiring
// ---------------------------------------------------------------
function $(id){ return document.getElementById(id); }

function bindSlider(id, key, fmt){
  const el = $(id), out = $('v-'+id);
  el.addEventListener('input', ()=>{
    state[key] = parseFloat(el.value);
    out.textContent = fmt ? fmt(state[key]) : el.value;
    refresh();
  });
}
bindSlider('fs','fs');
bindSlider('dia','dia'); function tlDiaHand(){ state.mntOD = state.dia; state.mntCut = 0; state.mntBcd = 0; state.mntODest = true; state.mntChk = false; }   // v0.471 a size set by hand moves the cut-outs too, marked as estimates
$('dia').addEventListener('input', ()=>{ tlDiaHand(); refresh(); });
bindSlider('qts','qts', v=>v.toFixed(2));
bindSlider('tunef','tunef');
bindSlider('folds','folds');
bindSlider('drivery','driverHeightPct', v=>v.toFixed(2));
bindSlider('tilt','tilt', v=>(+v).toFixed(1)+'°');
bindSlider('startmult','startmult', v=>v.toFixed(2));
bindSlider('taper','taper', v=>v.toFixed(2));
bindSlider('mltlratio','mltlRatio', v=>v.toFixed(2));
bindSlider('stuffingdensity','stuffingDensity', v=>v+'%');
bindSlider('stuffmouth','stuffMouth', v=>v+'%');   // v3.77
bindSlider('panelopacity','panelOpacity', v=>v.toFixed(2));

// keep the driver-size preset row in sync with manual diameter drags
$('dia').addEventListener('input', ()=>{
  document.querySelectorAll('#driverpreset button').forEach(b=> b.classList.toggle('active', parseFloat(b.dataset.v)===state.dia));
});
document.querySelectorAll('#driverpreset button').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('#driverpreset button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const v = parseFloat(btn.dataset.v);
    state.dia = v;
    $('dia').value = v;
    $('v-dia').textContent = v; tlDiaHand();
    refresh();
  });
});

$('ext-thickness').addEventListener('input', e=>{
  const v = parseFloat(e.target.value);
  if(!isNaN(v) && v>0){
    state.extThickness = v;
    if(state.linkThickness){ state.intThickness = v; $('int-thickness').value = v; }
    refresh();
  }
});
$('int-thickness').addEventListener('input', e=>{
  const v = parseFloat(e.target.value);
  if(!isNaN(v) && v>0){ state.intThickness = v; refresh(); }
});
$('driver-margin').addEventListener('input', e=>{
  const v = parseFloat(e.target.value);
  if(!isNaN(v) && v>=0){ state.driverMargin = v; refresh(); }
});
$('chk-link-thickness').addEventListener('change', e=>{
  state.linkThickness = e.target.checked;
  $('int-thickness').disabled = state.linkThickness;
  if(state.linkThickness){ state.intThickness = state.extThickness; $('int-thickness').value = state.extThickness; }
  refresh();
});

function segGroup(id, key, after){
  const wrap = $(id);
  wrap.querySelectorAll('button').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      wrap.querySelectorAll('button').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      state[key] = btn.dataset.v;
      if(after) after();
      refresh();
    });
  });
}
segGroup('tunemode','tunemode', ()=>{ $('customfreqwrap').style.display = state.tunemode==='custom' ? 'block':'none'; });
segGroup('ventloc','ventloc');
segGroup('mouthtype','mouthType', ()=>{ $('mltlratiowrap').style.display = state.mouthType==='mltl' ? 'block':'none'; });
segGroup('drivercount','driverCount', ()=>{
  const multi = Number(state.driverCount)>1;
  $('wiring-field').style.display = multi ? 'block' : 'none';
});
segGroup('driverwiring','driverWiring');
segGroup('resonators','resonators'); // placeholder toggle only, see state.resonators comment

$('chk-internals').addEventListener('change', e=>{ state.showInternals = e.target.checked; refresh(); });
$('chk-shell').addEventListener('change', e=>{ state.showShell = e.target.checked; refresh(); });
$('chk-flowpath').addEventListener('change', e=>{ lsdAirPath.set(e.target.checked); });
$('chk-stuffing').addEventListener('change', e=>{ state.showStuffing = e.target.checked; refresh(); });
$('chk-labels').addEventListener('change', e=>{ state.showLabels = e.target.checked; refresh(); });
$('chk-vol').addEventListener('change', e=>{ state.showVol = e.target.checked; refresh(); });

// ---------------------------------------------------------------
// Enclosure dimension locks -- pick any two of {width, depth, height} to
// pin them directly; the third is solved from the line design (see
// computeDesign's lock-handling above). A third lock is refused since
// the model only has two real free variables to solve with.
// ---------------------------------------------------------------
const dimLocks = { w:false, d:false, h:false };
const LOCK_NOTE_DEFAULT = '';
function lockCount(){ return Object.values(dimLocks).filter(Boolean).length; }
function setDimInputsEnabled(){
  $('val-w').disabled = !dimLocks.w;
  $('val-d').disabled = !dimLocks.d;
  $('val-h').disabled = !dimLocks.h;
  ['w','d','h'].forEach(dim=>{
    const btn = $('lock-'+dim);
    btn.classList.toggle('on', dimLocks[dim]);
    // closed padlock when locked, open padlock when unlocked
    btn.innerHTML = dimLocks[dim] ? '&#128274;' : '&#128275;';
  });
}
function updateDimFields(d){
  if(!dimLocks.w) $('val-w').value = Math.round(d.wext);
  if(!dimLocks.d) $('val-d').value = Math.round(d.dext);
  if(!dimLocks.h) $('val-h').value = Math.round(d.hext);
}

// When a dimension lock forces computeDesign to solve the fold count itself
// (see the lockH / lockW+lockD branches up top), the "Folds inside enclosure"
// slider stops being a free input -- dragging it changes state.folds, but
// computeDesign immediately overwrites that with the solved value, so the
// model never moves. That's not a rendering bug, it's the slider silently
// going inert with no visual sign of it -- which is exactly what "the folds
// slider isn't working" looks like from the outside. Disable it and show the
// actual solved value (which can exceed the slider's 1-5 range, since the
// solver allows up to 8) whenever that's happening, so it's visibly
// read-only instead of silently unresponsive.
function updateFoldsControl(d){
  const autoFolds = !!state.lockH || !!(state.lockW && state.lockD);
  $('folds').disabled = autoFolds;
  const note = $('folds-note');
  if(autoFolds){
    note.textContent = state.lockH
      ? 'Set by the locked height' : 'Set by the locked width and depth';
    note.style.display = 'block';
    if(d.folds<=5) $('folds').value = d.folds;
    $('v-folds').textContent = d.folds;
  } else {
    note.style.display = 'none';
  }
}

// The enclosure can never be narrower than the driver itself (see the
// minWint floor in computeDesign) -- if a locked width, or the depth
// solver, asked for something narrower, the actual build silently used
// the floor instead. Surface that plainly, and keep the Width field
// honest by snapping its displayed value to what was actually built.
function updateWidthClampNote(d){
  const note = $('minwidth-note');
  if(d.widthClamped){
    note.style.display = 'block';
    if(dimLocks.w){
      state.lockedWext = d.wext;
      $('val-w').value = Math.round(d.wext);
    }
  } else {
    note.style.display = 'none';
  }
}
function updateStuffingNote(d){
  const note = $('stuffing-note');
  const { density, speedFactor } = stuffingEffects();
  if(density<=0){
    note.textContent = '';
  } else {
    note.textContent = `At ${Math.round(density*100)}% density sound travels about ${Math.round((1-speedFactor)*100)}% slower in the line, so the line is built ${Math.round((1-speedFactor)*100)}% shorter to stay tuned to ${d.tuneF.toFixed(0)} Hz. The response graph's resonance peaks are damped and broadened -- most for the higher harmonics, least for the fundamental.` + (state.stuffMouth < 100 ? ` The fill falls off along the line to ${state.stuffMouth}% of it at the mouth (${Math.round(0.16*state.stuffingDensity*state.stuffMouth/100*10)/10} g/L there, ${Math.round(0.16*state.stuffingDensity*10)/10} g/L at the driver).` : '');
  }
}
function updateHeightClampNote(d){
  const note = $('minheight-note');
  if(d.heightClamped){
    note.style.display = 'block';
    $('minheight-tune').textContent = `Stretched to fit the drivers: ${d.builtLength.toFixed(0)} mm, ${d.f1.toFixed(1)} Hz instead of ${d.tuneF.toFixed(0)} Hz. Use fewer folds.`;
    if(dimLocks.h){
      state.lockedHext = d.hext;
      $('val-h').value = Math.round(d.hext);
    }
  } else {
    note.style.display = 'none';
  }
}
['w','d','h'].forEach(dim=>{
  $('lock-'+dim).addEventListener('click', ()=>{
    if(!dimLocks[dim] && lockCount()>=2){
      // only two can be locked: offer to swap one of the locked ones for this one
      const note = $('lock-note'), nm = { w:'width', d:'depth', h:'height' };
      note.innerHTML = `Only two dimensions can be locked at once. ${['w','d','h'].filter(x=> x!==dim && dimLocks[x]).map(x=> `<button class="btn tl-lockswap" data-off="${x}" data-on="${dim}">Unlock ${nm[x]} and lock ${nm[dim]}</button>`).join(' ')}`;
      note.querySelectorAll('.tl-lockswap').forEach(b=> b.addEventListener('click', ()=>{ note.textContent = LOCK_NOTE_DEFAULT; $('lock-'+b.dataset.off).click(); $('lock-'+b.dataset.on).click(); }));
      clearTimeout(note._t); note._t = setTimeout(()=>{ if(!note.matches(':hover')) note.textContent = LOCK_NOTE_DEFAULT; }, 9000);
      return;
    }
    dimLocks[dim] = !dimLocks[dim];
    state.lockW = dimLocks.w; state.lockD = dimLocks.d; state.lockH = dimLocks.h;
    if(dimLocks[dim]){
      const d = computeDesign(state);
      if(dim==='w'){ state.lockedWext = d.wext; $('val-w').value = Math.round(d.wext); }
      if(dim==='d'){ state.lockedDext = d.dext; $('val-d').value = Math.round(d.dext); }
      if(dim==='h'){ state.lockedHext = d.hext; $('val-h').value = Math.round(d.hext); }
    }
    setDimInputsEnabled();
    refresh();
  });
});
['w','d','h'].forEach(dim=>{
  $('val-'+dim).addEventListener('input', e=>{
    const v = parseFloat(e.target.value);
    if(isNaN(v)) return;
    if(dim==='w') state.lockedWext = v;
    if(dim==='d') state.lockedDext = v;
    if(dim==='h') state.lockedHext = v;
    refresh();
  });
});
setDimInputsEnabled();

// ---------------------------------------------------------------
// Cut list drawer
// ---------------------------------------------------------------
// the opening one lane leaves into the next: the drawing, the solver and the cut list all use this height
// v0.471 the last turn is always at the top, because the mouth is always at the bottom of the last lane; the turns before it alternate
function tlTop(d, i){ return (d.folds - 2 - i)%2===0; }
function tlTurnGap(d, i, innerH){ return Math.min(Math.max((d.laneDepths[i] + d.laneDepths[i + 1])/2, 30), innerH*0.6); }
// the middle of a base mouth, mm from the back edge of the bottom panel
function tlBaseY(d){ const m = d.mouth, r = m.type==='round' ? m.r : m.h/2, D = d.dext - 2*d.t; return Math.max(r + 8, Math.min(D - r - 8, D - d.lastLaneCenterFromFront)); }
function buildCutList(d){
  const outerMat = d.matched;
  const innerH = d.hext - 2*d.t - (d.needsManifold ? d.manifoldH+d.it : 0); // clear height available to the zigzag lanes
  const topD = d.dext - 2*d.t;
  const rows = [
    { part:'Front baffle', qty:1, w:d.wint, h:d.hext, mat:outerMat, thk:d.t, note:'driver + terminus cutouts -- sits inset between the side panels' },
    { part:'Back panel', qty:1, w:d.wint, h:d.hext, mat:outerMat, thk:d.t, note:'sits inset between the side panels' },
    { part:'Side panel', qty:2, w:d.dext, h:d.hext, mat:outerMat, thk:d.t, note:'full depth and height -- overhangs the front/back panel edges' },
  ].concat(state.ventloc==='base' ? [{ part:'Top panel', qty:1, w:d.wint, h:topD, mat:outerMat, thk:d.t }, { part:'Bottom panel', qty:1, w:d.wint, h:topD, mat:outerMat, thk:d.t, note:`the line\'s mouth is cut in it, ${Math.round(tlBaseY(d))} mm from its back edge to the middle of the opening` }] : [{ part:'Top / bottom', qty:2, w:d.wint, h:topD, mat:outerMat, thk:d.t }]);
  for(let i=0;i<d.folds-1;i++){ const gap = tlTurnGap(d, i, innerH); rows.push({ part:'Fold partition ' + (d.folds > 2 ? (i + 1) + ' (lane divider)' : '(lane divider)'), qty:1, w:d.wint, h:innerH - gap, mat:outerMat, thk:d.it, note:`stops ${Math.round(gap)} mm short of the ${tlTop(d, i) ? 'top' : 'bottom'} for the air path` }); }
  if(d.needsManifold) rows.push({ part:'Return manifold floor', qty:1, w:d.wint, h:Math.max(10, topD - d.laneDepths[d.folds - 1]), mat:outerMat, thk:d.it, note:`from the front baffle back; stops ${Math.round(d.laneDepths[d.folds - 1])} mm short of the back panel, so the last lane opens into it` });
  if(d.tiltR > 0){ const deg = +(d.tiltR*180/Math.PI).toFixed(1), cT = Math.cos(d.tiltR), off = Math.round(d.hext*Math.tan(d.tiltR));   // leaning: front, back and dividers are longer and bevelled; the sides are parallelograms
    rows.forEach(r=>{ if(/Front baffle|Back panel|Fold partition/.test(r.part)){ r.h = r.h/cT; r.note = (r.note ? r.note + ' -- ' : '') + `leans back ${deg}°: top and bottom edges bevelled ${deg}°` + (/Fold/.test(r.part) ? '' : '; holes stay round, cut square to the panel; measure their heights along the panel (vertical height ÷ ' + cT.toFixed(3) + ')'); }
      else if(/Side panel/.test(r.part)){ const S = d.hext*Math.tan(d.tiltR); r.poly = [[0, 0], [r.w, 0], [r.w + S, r.h], [S, r.h]]; r.w += S; r.note = (r.note ? r.note + ' -- ' : '') + `parallelogram leaning back ${deg}°: the top edge sits ${off} mm further back than the bottom edge`; } }); }
  return rows.filter(r=>r.qty>0);
}

// the material's own name without the sheet it was named after: the dividers can be thinner
function tlMatName(r){ return typeof r.thk==='number' ? r.mat.name.replace(/\s*\d+(\.\d+)?\s*mm/i, '').trim() + ` ${+(+r.thk).toFixed(1)} mm` : ''; }
function renderCutList(d){
  const rows = buildCutList(d).concat(tlMntRows(d));
  const tbody = document.querySelector('#cutlist-table tbody');
  tbody.innerHTML = rows.map(r=>`<tr>
      <td><span class="matdot" style="background:#${r.mat.color.toString(16).padStart(6,'0')}"></span>${r.part}${r.note?`<div style="color:var(--text-faint);font-size:10px;margin-top:2px">${r.note}</div>`:''}</td>
      <td class="mono">${r.qty}</td>
      <td class="mono">${tfx(r.w)}</td>
      <td class="mono">${tfx(r.h)}</td>
      <td class="mono">${r.thk}</td>
    </tr>`).join('');
  return rows;
}

$('btn-copy').addEventListener('click', ()=>{
  const rows = (d0=> buildCutList(d0).concat(tlMntRows(d0)))(computeDesign(state));
  const text = 'Part\tQty\tW(mm)\tH/D(mm)\tThk(mm)\tMaterial\tNote\n' + rows.map(r=>`${r.part}\t${r.qty}\t${tfx(r.w)}\t${tfx(r.h)}\t${r.thk}\t${tlMatName(r)}\t${r.note || ''}`).join('\n');
  navigator.clipboard && navigator.clipboard.writeText(text).catch(()=>{});
  const btn = $('btn-copy'); const orig = btn.textContent; btn.textContent='Copied'; setTimeout(()=>btn.textContent=orig, 1200);
});
let downloadsApi = null;
if(window.claude && typeof window.claude.use === 'function'){
  window.claude.use('downloads').then(api=>{ downloadsApi = api; }).catch(()=>{ downloadsApi = null; });
} else downloadsApi = { browser:true, save({ filename, data }){ return new Promise((ok, no)=>{ try{   // v3.74 opened on its own (GitHub Pages, a local file): the browser saves it
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type:'application/octet-stream' })), a = document.createElement('a'); a.href = url; a.download = filename || 'download'; a.style.display = 'none';
  document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 1500); ok({ status:'saved' }); }catch(e){ no(e); } }); } };
$('btn-dxf-tl').addEventListener('click', e=> lsdDxfSave(e.currentTarget));
$('btn-csv').addEventListener('click', async ()=>{
  const rows = (d0=> buildCutList(d0).concat(tlMntRows(d0)))(computeDesign(state));
  const csv = 'Part,Qty,W(mm),H or D(mm),Thickness(mm),Material,Note\n' + rows.map(r=>`"${r.part}",${r.qty},${tfx(r.w)},${tfx(r.h)},${r.thk},"${tlMatName(r)}","${String(r.note || '').replace(/"/g, '""')}"`).join('\n');
  const btn = $('btn-csv'); const orig = btn.textContent;
  if(!downloadsApi){ btn.textContent = 'Unavailable here'; setTimeout(()=>btn.textContent=orig, 1500); return; }
  try{
    const res = await downloadsApi.save({ filename:'tl-cutlist.csv', data: csv });
    btn.textContent = res.status==='saved' ? 'Saved' : 'Sent';
  }catch(e){
    btn.textContent = e && e.code==='declined' ? 'Cancelled' : 'Could not save';
  }
  setTimeout(()=>btn.textContent=orig, 1500);
});

// ---------------------------------------------------------------
// Three.js scene
// ---------------------------------------------------------------
let scene, camera, renderer, controls, group, labelGroup;
const sectionPlane = new THREE.Plane(new THREE.Vector3(-1,0,0), 0);

// ---------------------------------------------------------------
// CAD-style ghosted appearance: panels render as lightly-tinted glass
// (transparent, no wood texture) with their edges drawn as crisp black
// wireframe lines on top, like a Fusion/SolidWorks x-ray view. The
// selected material's colour is kept only as a faint tint so swatch
// choice still reads, while the model stays see-through.
// ---------------------------------------------------------------
function panelMaterial(mat, offsetUnits){
  // Base panel colour is a fixed neutral grey (not the selected material's
  // own colour) to keep the ghosted CAD look consistent regardless of
  // material choice; opacity is user-adjustable via the Display section's
  // transparency slider.
  const tint = new THREE.Color(0x9aa1ab);
  // `transparent`/`depthWrite` were previously hardcoded true/false at any
  // opacity, including fully opaque (1.0). Three.js doesn't depth-sort
  // transparent objects against each other properly (no per-pixel depth
  // write), so at opacity=1 -- where panels should behave like solid,
  // mutually-occluding geometry -- internal panels could still show
  // through outer ones, and outer panels could vanish depending on draw
  // order. Switch to a real opaque material once opacity is (essentially)
  // 1 so normal depth testing/writing takes over; keep the ghosted
  // transparent behaviour below that.
  const opaque = state.panelOpacity >= 0.999;
  return new THREE.MeshStandardMaterial({
    color: tint,
    transparent: !opaque,
    opacity: state.panelOpacity,
    roughness: 0.95,
    metalness: 0,
    depthWrite: opaque,
    side: THREE.DoubleSide,
    // Internal baffle panels (dividers, manifold floor) are built to sit
    // exactly flush against the outer shell (side walls, top/bottom) --
    // real enclosure joinery, but it leaves two triangles occupying the
    // literal same plane in space at every one of those seams. The GPU's
    // depth test can't reliably pick a winner between two coincident
    // surfaces (z-fighting), which is what made an internal divider like
    // panel 8 flicker/show through at its edges even once occlusion was
    // otherwise fixed above. A small polygonOffset nudges one side's
    // fragment depth so the shell always wins the tie consistently instead
    // of flickering -- offsetUnits is 0 for the shell, positive for
    // internal baffle panels (see the two panelMaterial() calls below).
    polygonOffset: !!offsetUnits,
    polygonOffsetFactor: offsetUnits || 0,
    polygonOffsetUnits: offsetUnits || 0,
  });
}

// v0.529 the lines of a part: the same ones, in the same order, as THREE.EdgesGeometry (r128), but the corners are matched as numbers instead of text, which is many times faster. It was most of the time of a redraw
function lsdEdges(geometry, angle){
  const pos = geometry.getAttribute('position'), idx = geometry.getIndex(), n = idx ? idx.count : pos.count, dot = Math.cos(Math.PI/180*(angle===undefined ? 1 : angle)), P = pos.count;
  let size = 16; while(size < 2*P) size *= 2; const slot = new Int32Array(size).fill(-1), id = new Int32Array(P), R = new Float64Array(3*P), X = new Float64Array(3*P);
  for(let i=0;i<P;i++){ const x = X[3*i] = pos.getX(i), y = X[3*i+1] = pos.getY(i), z = X[3*i+2] = pos.getZ(i), a = R[3*i] = Math.round(x*1e4), b = R[3*i+1] = Math.round(y*1e4), c = R[3*i+2] = Math.round(z*1e4);
    let h = (Math.imul(a|0, 73856093) ^ Math.imul(b|0, 19349663) ^ Math.imul(c|0, 83492791)); h = (h ^ (h >>> 15)) & (size - 1);
    for(;;){ const k = slot[h]; if(k < 0){ slot[h] = i; id[i] = i; break; } if(R[3*k]===a && R[3*k+1]===b && R[3*k+2]===c){ id[i] = k; break; } h = (h + 1) & (size - 1); } }
  const E = new Map(), i0 = [], i1 = [], N = [], out = [], put = k=> out.push(X[3*k], X[3*k+1], X[3*k+2]), v = [0, 0, 0], q = [0, 0, 0];
  for(let i=0;i<n;i+=3){ for(let j=0;j<3;j++){ v[j] = idx ? idx.getX(i + j) : i + j; q[j] = id[v[j]]; } if(q[0]===q[1] || q[1]===q[2] || q[2]===q[0]) continue;
    const a = 3*v[0], b = 3*v[1], c = 3*v[2], ux = X[c] - X[b], uy = X[c+1] - X[b+1], uz = X[c+2] - X[b+2], wx = X[a] - X[b], wy = X[a+1] - X[b+1], wz = X[a+2] - X[b+2];
    let nx = uy*wz - uz*wy, ny = uz*wx - ux*wz, nz = ux*wy - uy*wx; const l = nx*nx + ny*ny + nz*nz, k = l > 0 ? 1/Math.sqrt(l) : 0; nx *= k; ny *= k; nz *= k;
    for(let j=0;j<3;j++){ const m = (j + 1)%3, back = E.get(q[m]*P + q[j]);
      if(back!==undefined && back >= 0){ if(nx*N[3*back] + ny*N[3*back+1] + nz*N[3*back+2] <= dot){ put(v[j]); put(v[m]); } E.set(q[m]*P + q[j], -1); }
      else { const key = q[j]*P + q[m]; if(!E.has(key)){ E.set(key, i0.length); i0.push(v[j]); i1.push(v[m]); N.push(nx, ny, nz); } } } }
  E.forEach(e=>{ if(e >= 0){ put(i0[e]); put(i1[e]); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); return g; }

// Adds a black wireframe outline (including internal hole boundaries,
// e.g. driver/vent cutouts) as a child of the given mesh so it moves
// and rotates with it automatically.
function addEdgeLines(mesh, opacity){
  const edges = lsdEdges(mesh.geometry, 20);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color:window.lsdCol ? lsdCol.ink() : 0x1b1d21, transparent:true, opacity: opacity===undefined?0.85:opacity })
  );
  line.raycast = ()=>{}; // decorative only, don't interfere with any future picking
  mesh.add(line);
  return line;
}

function initScene(){
  const host = $('viewport');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(getComputedStyle(document.body).getPropertyValue('background-color')||'#f3f5f7');

  camera = new THREE.PerspectiveCamera(38, host.clientWidth/host.clientHeight, 1, 8000);
  camera.position.set(900, 650, 1050);

  renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.localClippingEnabled = true;
  host.appendChild(renderer.domElement); renderer.domElement.style.touchAction = 'none';

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(0,150,0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 200;
  controls.maxDistance = 4400;

  const hemi = new THREE.HemisphereLight(0xffffff, 0x555a63, 0.75);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xffffff, 0.9);
  dir.position.set(300,600,400);
  scene.add(dir);
  const fill = new THREE.DirectionalLight(0xffffff, 0.25);
  fill.position.set(-400,200,-300);
  scene.add(fill);

  // v0.529 the shadow pass and the floor that caught it are gone: no part ever cast a shadow, so they cost time on every frame and drew nothing

  window.gridHelper = new THREE.GridHelper(2000, 40, 0x4a4f57, 0x4a4f57);
  window.gridHelper.material.transparent = true; window.gridHelper.material.opacity = APP.gridOpacity; window.gridHelper.material.depthWrite = false;
  scene.add(window.gridHelper);

  group = new THREE.Group();
  scene.add(group);

  // Panel-number labels live in their own persistent group, separate from
  // `group` (which is fully torn down and rebuilt every refresh): the
  // sprites are pooled and reused frame to frame (see getLabelSprite)
  // rather than recreated -- rebuilding a canvas texture per panel on
  // every single slider drag was needless per-frame cost.
  labelGroup = new THREE.Group();
  scene.add(labelGroup);

  window.addEventListener('resize', onResize);
  animate();
  $('loading').style.display='none';
}

function onResize(){
  const host = $('viewport');
  if(!host.clientWidth || !host.clientHeight) return; // TL tab hidden
  camera.aspect = host.clientWidth/host.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(host.clientWidth, host.clientHeight);
}

function animate(t){
  requestAnimationFrame(animate);
  if(window.appTab && window.appTab!=='tl') return; // don't render the hidden tab
  controls.update(); const moving = window.lsdGfx ? lsdGfx.frame(renderer, controls, camera) : false, alive = !!window.__cone && !(APP.flags && APP.flags.calm) && !(window.lsdGfx && lsdGfx.still());
  // a little life in the woofer: gentle breathing motion, purely for fun
  if(alive && window.__coneBaseZ !== undefined){
    const breathe = Math.sin((t||0)*0.0016) * 1.6;
    window.__cone.position.z = window.__coneBaseZ + breathe;
  }
  updateViewCube();
  const due = !window.lsdNeedDraw || lsdNeedDraw(renderer, scene, camera); animate.n = (animate.n || 0) + 1;   // v0.529 at rest the woofer moves on every second frame
  if(due || moving || (alive && animate.n % 2)) renderer.render(scene, camera);
}

// ---------------------------------------------------------------
// Fusion-style ViewCube: mirrors the OrbitControls azimuth/polar angles
// as a CSS 3D rotation so the little cube always shows the same face the
// main camera is currently looking at, and snaps the camera to a
// canonical view when a face is clicked.
// ---------------------------------------------------------------
const vcubeEl = document.getElementById('vcube');
function updateViewCube(){
  if(!controls || !vcubeEl) return;
  const az = controls.getAzimuthalAngle();   // radians, around Y
  const polar = controls.getPolarAngle();    // radians, 0=top .. PI=bottom
  const rx = (polar - Math.PI/2) * (180/Math.PI);
  const ry = az * (180/Math.PI);
  vcubeEl.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${(-ry).toFixed(2)}deg)`;   // world → screen (CSS y points down)
}
function viewCubeGoTo(view){
  if(!camera || !controls) return;
  const t = controls.target;
  const dist = Math.max(camera.position.distanceTo(t), 200);
  const eps = dist*0.0008; // tiny offset on the up-axis views so OrbitControls doesn't gimbal-lock
  const offsets = {
    front:  [0, 0, dist],
    back:   [0, 0, -dist],
    right:  [dist, 0, 0],
    left:   [-dist, 0, 0],
    top:    [eps, dist, eps],
    bottom: [eps, -dist, eps],
  };
  const off = offsets[view];
  if(!off) return;
  camera.position.set(t.x+off[0], t.y+off[1], t.z+off[2]);
  camera.lookAt(t);
  controls.update();
}
document.querySelectorAll('.vc-face').forEach(face=>{
  face.addEventListener('click', ()=> viewCubeGoTo(face.dataset.view));
});

// Orbit-nudge arrows ringed around the ViewCube -- rotate the camera
// around the current target by a fixed step, same idiom as Fusion's cube.
function orbitNudge(azStep, polarStep){
  if(!camera || !controls) return;
  const t = controls.target;
  const offset = camera.position.clone().sub(t);
  const radius = offset.length();
  let az = Math.atan2(offset.x, offset.z) + azStep;
  let polar = Math.acos(Math.max(-1, Math.min(1, offset.y/radius))) + polarStep;
  polar = Math.max(0.12, Math.min(Math.PI-0.12, polar));
  camera.position.set(
    t.x + radius*Math.sin(polar)*Math.sin(az),
    t.y + radius*Math.cos(polar),
    t.z + radius*Math.sin(polar)*Math.cos(az)
  );
  camera.lookAt(t);
  controls.update();
}
const ORBIT_STEP = Math.PI/8; // 22.5 deg per click
$('vc-arrow-left').addEventListener('click', ()=> orbitNudge(-ORBIT_STEP, 0));
$('vc-arrow-right').addEventListener('click', ()=> orbitNudge(ORBIT_STEP, 0));
$('vc-arrow-up').addEventListener('click', ()=> orbitNudge(0, -ORBIT_STEP));
$('vc-arrow-down').addEventListener('click', ()=> orbitNudge(0, ORBIT_STEP));

// ventBox may be a rectangle {x,y,w,h} (slot mouth / general cutout) or a
// circle {x,y,r} (MLTL round port).
function addPanelHole(shape, vent){
  if(!vent) return;
  const p = new THREE.Path();
  if(vent.r!==undefined){
    p.absarc(vent.x, vent.y, vent.r, 0, Math.PI*2, false);
  } else {
    p.moveTo(vent.x-vent.w/2, vent.y-vent.h/2);
    p.lineTo(vent.x+vent.w/2, vent.y-vent.h/2);
    p.lineTo(vent.x+vent.w/2, vent.y+vent.h/2);
    p.lineTo(vent.x-vent.w/2, vent.y+vent.h/2);
    p.closePath();
  }
  shape.holes.push(p);
}
// driverHoles: array of {x,y,r} circular cutouts (zero or more -- e.g. one
// per driver on the front baffle, or none at all on a plain back/bottom
// panel) alongside the panel's own optional terminus vent (ventBox).
// tilt (radians, TL lean back): the model is sheared back afterwards, which would stretch every hole up the panel. So each hole
// is drawn cos(tilt) shorter here (round again once sheared) and its rim is moved up through the panel so the bore ends up square
// to the leaning face: a real hole cut with the panel lying flat.
function frontBaffleGeometry(w,h,t, driverHoles, ventBox, tilt){
  const c = Math.cos(tilt||0), sn = Math.sin(tilt||0);
  const shape = new THREE.Shape();
  shape.moveTo(-w/2,0); shape.lineTo(w/2,0); shape.lineTo(w/2,h); shape.lineTo(-w/2,h); shape.closePath();
  (driverHoles||[]).forEach(dh=>{
    const hole = new THREE.Path();
    hole.absellipse(dh.x, dh.y, dh.r, dh.r*c, 0, Math.PI*2, false, 0);
    shape.holes.push(hole);
  });
  if(ventBox && tilt && ventBox.r!==undefined){ const p = new THREE.Path(); p.absellipse(ventBox.x, ventBox.y, ventBox.r, ventBox.r*c, 0, Math.PI*2, false, 0); shape.holes.push(p); }
  else addPanelHole(shape, ventBox && tilt ? Object.assign({}, ventBox, { h:ventBox.h*c }) : ventBox);
  const geo = new THREE.ExtrudeGeometry(shape, { depth:t, bevelEnabled:false });
  geo.translate(0,0,-t/2);
  if(tilt){ const p = geo.attributes.position, k = sn*c; for(let i=0;i<p.count;i++){ const x = p.getX(i), y = p.getY(i); if(Math.abs(Math.abs(x) - w/2) < 1e-3 || y < 1e-3 || Math.abs(y - h) < 1e-3) continue; p.setY(i, y + p.getZ(i)*k); } p.needsUpdate = true; geo.computeVertexNormals(); }
  return geo;
}

function disposeMesh(obj){
  if(obj.children && obj.children.length){
    obj.children.slice().forEach(disposeMesh); // e.g. the edge-line overlay added by addEdgeLines
  }
  if(obj.geometry) obj.geometry.dispose();
  if(obj.material){
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); });
  }
}

// ---------------------------------------------------------------
// Section-view cut-face fill: when the clipping plane slices a panel
// away, Three.js's clipping just leaves the cut open (hollow) -- there's
// no automatic solid cap. To get a proper CAD-style "filled and hatched"
// section, we slice each enclosure panel's own geometry against the SAME
// plane (world x=0) ourselves: walk its triangles, find the edges that
// cross x=0, and chain the crossing points into closed 2D loops in the
// (y,z) plane. Because the panels (including their driver/vent holes)
// are proper closed solids, this naturally produces an outer contour
// plus one loop per hole that happens to cross the cut -- exactly the
// shape a real cross-section would show, holes and all, with no need to
// special-case any particular panel or cutout.
// ---------------------------------------------------------------
function hatchTexture(){
  const c = document.createElement('canvas'); c.width=64; c.height=64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e9e1d2';
  ctx.fillRect(0,0,64,64);
  ctx.strokeStyle = 'rgba(90,66,40,0.6)';
  ctx.lineWidth = 3.2;
  for(let x=-64; x<128; x+=13){
    ctx.beginPath();
    ctx.moveTo(x,64);
    ctx.lineTo(x+64,0);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60,44,26,0.9)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1,1,62,62);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function sliceMeshCrossSectionAtX0(mesh){
  const geo = mesh.geometry;
  const posAttr = geo.attributes.position;
  mesh.updateWorldMatrix(true, false);
  const m = mesh.matrixWorld;
  const count = posAttr.count;
  const idx = geo.index ? geo.index.array : (()=>{ const a = new Uint32Array(count); for(let i=0;i<count;i++) a[i]=i; return a; })();
  const worldCache = new Array(count);
  function worldVert(i){
    if(!worldCache[i]){
      const p = new THREE.Vector3(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      p.applyMatrix4(m);
      worldCache[i] = p;
    }
    return worldCache[i];
  }
  const edgeCache = new Map();
  function crossPoint(ia, ib){
    const key = ia<ib ? ia+'_'+ib : ib+'_'+ia;
    if(edgeCache.has(key)) return edgeCache.get(key);
    const pa = worldVert(ia), pb = worldVert(ib);
    const tt = (0 - pa.x) / (pb.x - pa.x);
    const pt = { y: pa.y + (pb.y-pa.y)*tt, z: pa.z + (pb.z-pa.z)*tt };
    edgeCache.set(key, pt);
    return pt;
  }
  const segments = [];
  for(let f=0; f+2<idx.length; f+=3){
    const ia=idx[f], ib=idx[f+1], ic=idx[f+2];
    const sa = worldVert(ia).x >= 0, sb = worldVert(ib).x >= 0, sc = worldVert(ic).x >= 0;
    if(sa===sb && sb===sc) continue;
    const pts = [];
    if(sa!==sb) pts.push(crossPoint(ia,ib));
    if(sb!==sc) pts.push(crossPoint(ib,ic));
    if(sc!==sa) pts.push(crossPoint(ic,ia));
    if(pts.length===2) segments.push(pts);
  }
  return segments;
}

function chainSegmentsIntoLoops(segments){
  const EPS = 5e-3;
  const key = p => Math.round(p.y/EPS)+','+Math.round(p.z/EPS);
  const remaining = segments.slice();
  const loops = [];
  while(remaining.length){
    const first = remaining.pop();
    const loop = [first[0], first[1]];
    let guard = 0;
    while(guard++ < 10000){
      const tail = loop[loop.length-1];
      if(loop.length>2 && key(tail)===key(loop[0])) break; // closed
      let found = -1, nextPt = null;
      for(let i=0;i<remaining.length;i++){
        const [p1,p2] = remaining[i];
        if(key(p1)===key(tail)){ found=i; nextPt=p2; break; }
        if(key(p2)===key(tail)){ found=i; nextPt=p1; break; }
      }
      if(found===-1) break;
      remaining.splice(found,1);
      loop.push(nextPt);
    }
    if(loop.length>=3) loops.push(loop);
  }
  return loops;
}

function loopSignedArea(loop){
  let a = 0;
  for(let i=0;i<loop.length;i++){
    const p1=loop[i], p2=loop[(i+1)%loop.length];
    a += p1.y*p2.z - p2.y*p1.z;
  }
  return a/2;
}

// Dependency-free polygon-with-holes triangulation (no reliance on
// THREE.ShapeUtils, which has been removed in some three.js builds):
// bridge each hole into the outer contour with a zero-width slit, turning
// it into one simple polygon, then ear-clip that.
function polyArea2(pts){
  let a=0;
  for(let i=0;i<pts.length;i++){
    const p1=pts[i], p2=pts[(i+1)%pts.length];
    a += p1.u*p2.v - p2.u*p1.v;
  }
  return a/2;
}
function mergeHoleIntoContour(contour, hole){
  let best = { d:Infinity, ci:0, hi:0 };
  for(let ci=0; ci<contour.length; ci++){
    for(let hi=0; hi<hole.length; hi++){
      const dx=contour[ci].u-hole[hi].u, dy=contour[ci].v-hole[hi].v;
      const dist = dx*dx+dy*dy;
      if(dist<best.d) best = { d:dist, ci, hi };
    }
  }
  const rotatedHole = hole.slice(best.hi).concat(hole.slice(0,best.hi));
  return contour.slice(0, best.ci+1)
    .concat(rotatedHole)
    .concat([rotatedHole[0], contour[best.ci]])
    .concat(contour.slice(best.ci+1));
}
function earClipTriangulate(poly){
  const n = poly.length;
  if(n<3) return [];
  let idxs = poly.map((_,i)=>i);
  if(polyArea2(poly) < 0) idxs.reverse();
  function cross(a,b,c){
    return (poly[b].u-poly[a].u)*(poly[c].v-poly[a].v) - (poly[b].v-poly[a].v)*(poly[c].u-poly[a].u);
  }
  function pointInTri(p,a,b,c){
    const d1=cross(b,c,p), d2=cross(c,a,p), d3=cross(a,b,p);
    const hasNeg=(d1<0)||(d2<0)||(d3<0), hasPos=(d1>0)||(d2>0)||(d3>0);
    return !(hasNeg && hasPos);
  }
  const triangles = [];
  let guard = 0;
  while(idxs.length>3 && guard++<8000){
    let earFound = false;
    for(let i=0;i<idxs.length;i++){
      const iPrev = idxs[(i-1+idxs.length)%idxs.length];
      const iCur = idxs[i];
      const iNext = idxs[(i+1)%idxs.length];
      if(cross(iPrev,iCur,iNext) <= 0) continue; // reflex vertex, not an ear
      let blocked = false;
      for(let j=0;j<idxs.length;j++){
        const jp = idxs[j];
        if(jp===iPrev||jp===iCur||jp===iNext) continue;
        if(pointInTri(jp, iPrev, iCur, iNext)){ blocked=true; break; }
      }
      if(blocked) continue;
      triangles.push([iPrev, iCur, iNext]);
      idxs.splice(i,1);
      earFound = true;
      break;
    }
    if(!earFound) break; // degenerate loop -- bail out with whatever we've clipped so far
  }
  if(idxs.length===3) triangles.push([idxs[0], idxs[1], idxs[2]]);
  return triangles;
}

function buildCapGeometry(loops){
  if(!loops.length) return null;
  loops.sort((a,b)=> Math.abs(loopSignedArea(b)) - Math.abs(loopSignedArea(a)));
  const toUV = loop => loop.map(p=>({u:p.y, v:p.z}));
  const contour = toUV(loops[0]);
  const holes = loops.slice(1).map(toUV);
  let poly = contour;
  try{ holes.forEach(h=>{ poly = mergeHoleIntoContour(poly, h); }); }catch(e){ poly = contour; }
  const tris = earClipTriangulate(poly);
  if(!tris.length) return null;
  const positions = new Float32Array(poly.length*3);
  const uvs = new Float32Array(poly.length*2);
  const TILE = 40; // mm per hatch texture repeat
  poly.forEach((p,i)=>{
    positions[i*3] = 0; positions[i*3+1] = p.u; positions[i*3+2] = p.v;
    uvs[i*2] = p.u/TILE; uvs[i*2+1] = p.v/TILE;
  });
  const indices = [];
  tris.forEach(tri=> indices.push(tri[0], tri[1], tri[2]));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs,2));
  geo.setIndex(indices);
  return geo;
}

// The clipping plane keeps x<=0 (see sectionPlane below); the cap must sit
// just inside that kept material so it isn't itself clipped away.
const SECTION_CAP_X = -0.4;

function buildSectionCaps(group){
  const hatchMat = new THREE.MeshBasicMaterial({ map: hatchTexture(), side: THREE.DoubleSide });
  const caps = [];
  group.children.slice().forEach(child=>{
    if(!(child.userData && child.userData.sectionCap)) return;
    const segments = sliceMeshCrossSectionAtX0(child);
    if(!segments.length) return;
    const loops = chainSegmentsIntoLoops(segments);
    const geo = buildCapGeometry(loops);
    if(!geo) return;
    const mesh = new THREE.Mesh(geo, hatchMat);
    mesh.position.x = SECTION_CAP_X;
    mesh.userData.isSectionCapMesh = true;
    caps.push(mesh);
  });
  return caps;
}

// Traces the acoustic path the air actually follows -- NOT from the
// driver mounting hole (the driver just couples into the side of the
// line partway along its length), but from the line's true closed end:
// the sealed corner of the first lane diagonally opposite where it
// crosses into the second lane, which is the actual pressure-antinode
// terminus the line length is measured from. From there the path
// runs down/up through each folded lane (mirroring the divider
// open-corner logic in rebuildModel exactly, so the line drawn here
// always matches the geometry actually built) and out through whichever
// terminus is selected -- using the same corrected
// lastLaneCenterFromFront-aligned exit position as the real vent holes, so
// the arrow only ever points somewhere that is genuinely open and correct.
function buildFlowPathArrow(d, driverY){
  const holder = new THREE.Group();
  const t = d.t, it = d.it;
  const zFront = d.dext/2 - t; // front inner face, matches rebuildModel's zCursor start
  const hLo = t + (d.needsManifold ? d.manifoldH + it : 0);
  const hHi = d.hext - t;
  const innerH = hHi - hLo;

  // Walk the lanes once to get each lane's Z-centre and each divider's
  // open-corner Z / crossing height, using the identical arithmetic
  // rebuildModel uses to place the dividers themselves.
  const zCenters = [];
  const crossY = [];
  let zCursor = zFront;
  for(let i=0;i<d.folds;i++){
    const laneFrontZ = zCursor;
    zCursor -= d.laneDepths[i];
    zCenters.push((laneFrontZ + zCursor) / 2);
    if(i < d.folds-1){
      const notchTop = tlTop(d, i);
      const cornerOpenH = Math.min(Math.max((d.laneDepths[i]+d.laneDepths[i+1])/2, 30), innerH*0.6);
      crossY.push(notchTop ? (hHi - cornerOpenH/2) : (hLo + cornerOpenH/2));
      zCursor -= it;
    }
  }

  // The closed end of lane 0: the corner OPPOSITE its crossing into lane 1
  // (a genuinely sealed corner -- solid panel on every side except the
  // driver hole through the front baffle, which sits elsewhere on this
  // same wall). With only one lane (no crossing at all), fall back to the
  // driver's own height since there's no folding to define a distinct
  // closed corner.
  let startY;
  if(d.folds > 1){
    const notchTop0 = tlTop(d, 0); // lane0/lane1 crossing parity, kept explicit for clarity
    startY = notchTop0 ? hLo : hHi; // opposite of the open (crossing) corner
  } else {
    startY = driverY;
  }
  // Start the drawn path at lane 0's own closed corner (inside the top or
  // bottom panel, wherever that corner actually sits) rather than first
  // running a leg forward to the front baffle (panel 1) -- the closed end
  // is a sealed pocket within the lane itself, not a hole through the
  // baffle, so the arrow shouldn't visit the baffle before its first turn.
  const pts = [ new THREE.Vector3(0, startY, zCenters[0]) ];
  let entryY = startY;
  for(let i=0;i<d.folds;i++){
    if(i>0) pts.push(new THREE.Vector3(0, entryY, zCenters[i]));
    if(i < d.folds-1){
      pts.push(new THREE.Vector3(0, crossY[i], zCenters[i]));
      pts.push(new THREE.Vector3(0, crossY[i], zCenters[i+1]));
      entryY = crossY[i];
    }
  }

  const lastZ = zCenters[d.folds-1];
  const mouth = d.mouth;
  let arrowTip, arrowDir = new THREE.Vector3();
  if(state.ventloc==='rear'){
    const rearMouthY = t + (mouth.type==='round' ? mouth.r : mouth.h/2) + 6;
    pts.push(new THREE.Vector3(0, rearMouthY, lastZ));
    pts.push(new THREE.Vector3(0, rearMouthY, -d.dext/2 + t));
    arrowTip = new THREE.Vector3(0, rearMouthY, -d.dext/2 - 8);
    arrowDir.set(0,0,-1);
  } else if(state.ventloc==='base'){
    pts.push(new THREE.Vector3(0, hLo, lastZ));
    pts.push(new THREE.Vector3(0, t, lastZ));
    arrowTip = new THREE.Vector3(0, -8, lastZ);
    arrowDir.set(0,-1,0);
  } else { // front terminus -- via the return manifold, per needsManifold
    const manifoldY = t + d.manifoldH/2;
    pts.push(new THREE.Vector3(0, hLo, lastZ));
    pts.push(new THREE.Vector3(0, manifoldY, lastZ));
    pts.push(new THREE.Vector3(0, manifoldY, d.dext/2 - t));
    arrowTip = new THREE.Vector3(0, manifoldY, d.dext/2 + 8);
    arrowDir.set(0,0,1);
  }
  pts.push(arrowTip);

  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05);
  const segs = Math.max(16, pts.length*6);
  const tubeGeo = new THREE.TubeGeometry(curve, segs, 3.2, 8, false);
  const flowMat = new THREE.MeshBasicMaterial({ color:0x2196f3, transparent:true, opacity:0.9, depthTest:false, depthWrite:false });
  const tube = new THREE.Mesh(tubeGeo, flowMat);
  tube.renderOrder = 20;   // v3.63 under the drivers (30), over the panels and the volume
  holder.add(tube);

  const coneMat = new THREE.MeshBasicMaterial({ color:0x2196f3, transparent:true, opacity:0.95, depthTest:false, depthWrite:false });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(9, 22, 14), coneMat);
  cone.position.copy(arrowTip);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), arrowDir.clone().normalize());
  cone.renderOrder = 20;
  holder.add(cone);

  return holder;
}

// Visualises the stuffing (fibre fill) toggled on in the Stuffing section
// as a loose scatter of small off-white points filling each lane's actual
// duct volume -- a rough "fluff" impression rather than a literal fill
// model, purely so the density slider has a visible effect in the 3D view
// to go with the maths shown in the graph. Point count scales with the
// density slider; nothing is drawn at 0%.
function buildStuffingFill(d){
  const holder = new THREE.Group();
  const density = Math.max(0, Math.min(1, (state.stuffingDensity||0)/100));
  if(density<=0) return holder;
  const t = d.t, it = d.it;
  const hLo = t + (d.needsManifold ? d.manifoldH + it : 0);
  const hHi = d.hext - t;
  if(hHi<=hLo) return holder;
  const positions = [];
  const perLanePerDepth = 0.55; // points per mm of lane depth, scaled by density below
  let zCursor = d.dext/2 - t;
  for(let i=0;i<d.folds;i++){
    const laneFrontZ = zCursor;
    zCursor -= d.laneDepths[i];
    const laneBackZ = zCursor;
    const mth = Math.max(0, Math.min(100, state.stuffMouth==null ? 100 : +state.stuffMouth))/100, count = Math.max(6, Math.round(d.laneDepths[i]*perLanePerDepth*density*(1 - (1 - mth)*(i + 0.5)/Math.max(1, d.folds))));   // v3.77 thinner toward the mouth
    for(let k=0;k<count;k++){
      const x = (Math.random()-0.5) * (d.wint-10);
      const y = hLo + 5 + Math.random()*Math.max(1,(hHi-hLo-10));
      const z = laneBackZ + 3 + Math.random()*Math.max(1,(laneFrontZ-laneBackZ-6));
      positions.push(x,y,z);
    }
    if(i < d.folds-1) zCursor -= it;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0x8fd3ff,   // light blue, the same as the other tabs' stuffing
    size: 7,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.55 + density*0.35,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.sectionCap = true;
  holder.add(pts);
  return holder;
}

// Stamps a small numbered disc onto a panel so panels can be pointed at
// and discussed unambiguously ("panel 4"). Sprites are pooled by number in
// labelSpritePool and reused across rebuilds -- rebuildModel runs on every
// single slider drag, so recreating a canvas + texture + material per
// panel per frame was pure waste (and, on a slower machine, exactly the
// kind of per-frame cost that makes a control feel unresponsive). A
// pooled sprite lives in the persistent `labelGroup` (see initScene),
// never in `group`, so it's untouched by group's full dispose-and-rebuild
// sweep -- only its position is updated each time it's placed.
const labelSpritePool = {};
function getLabelSprite(n){
  if(labelSpritePool[n]) return labelSpritePool[n];
  const size = 128;
  const cnv = document.createElement('canvas'); cnv.width = cnv.height = size;
  const ctx = cnv.getContext('2d');
  ctx.beginPath(); ctx.arc(size/2, size/2, size*0.42, 0, Math.PI*2);
  ctx.fillStyle = 'rgba(255,122,0,0.94)'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 60px -apple-system,sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(n), size/2, size/2 + 3);
  const tex = new THREE.CanvasTexture(cnv);
  const mat = new THREE.SpriteMaterial({ map:tex, depthTest:false, transparent:true });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(48,48,1); // 2x the original size
  spr.renderOrder = 998;
  labelSpritePool[n] = spr;
  return spr;
}
// Bounding box is computed from the mesh rather than mesh.position, since
// several panel meshes bake an off-centre origin into their geometry
// (e.g. the extruded baffle shapes span local y 0..h, not -h/2..h/2).
function labelPanel(mesh, n){
  if(!state.showLabels) return null;
  const box = new THREE.Box3().setFromObject(mesh);
  const center = box.getCenter(new THREE.Vector3());
  const spr = getLabelSprite(n);
  spr.position.copy(center);
  labelGroup.add(spr); // re-parenting an already-added sprite is a cheap no-op move
  return spr;
}

function rebuildModel(d){
  while(group.children.length){
    const child = group.children[0];
    disposeMesh(child);
    group.remove(child);
  }
  // Labels are pooled (see getLabelSprite) and live outside `group`, so
  // clear last frame's placements WITHOUT disposing -- they get re-added
  // (or left unused, still pooled for next time) as each panel is built.
  while(labelGroup.children.length) labelGroup.remove(labelGroup.children[0]);
  window.__cone = null;
  window.__casterLift = 0;
  let panelNo = 0;

  const shellMat = panelMaterial(d.matched, 0);
  const baffleMat = panelMaterial(d.matched, 1); // offset back slightly so it never z-fights the shell at their flush seams
  baffleMat.side = THREE.DoubleSide; // belt-and-braces: partitions stay visible from inside the cavity regardless of winding
  const t = d.t;
  const driverDia = state.dia;
  const driverY = d.hext*state.driverHeightPct;
  const mouth = d.mouth;

  // Shared vertical bounds of the usable front-baffle/lane zone: below hLo
  // sits the wall thickness (and, when present, the front-terminus return
  // manifold + its floor panel); above hHi is the top panel. Internal fold
  // dividers are built within exactly this band (see below) -- driver
  // cutouts are now clamped to the same band, so a driver can never overlap
  // the manifold/partition structure.
  const hLo = t + (d.needsManifold ? d.manifoldH + d.it : 0), hHi = d.hext - t;

  // Build a {x,y,w,h} or {x,y,r} hole descriptor for whichever panel the
  // terminus lands on, from the mouth geometry computeDesign worked out.
  function mouthHoleAt(y){
    return mouth.type==='round' ? { x:0, y, r:mouth.r } : { x:0, y, w:mouth.w, h:mouth.h };
  }

  // One or more drivers cut into the front baffle stacked above/below each
  // other (not side by side), evenly spaced and centred on the configured
  // driver height. Spacing is clamped so multiple drivers never run off the
  // panel's edges, and the whole stack is then clamped, as a block, to sit
  // at least `driverMargin` clear of the baffle's top/bottom edges (hHi/hLo)
  // -- the same edges the internal partitions respect -- so a large driver
  // can never overlap the manifold floor or an internal divider.
  // v3.55 the drivers (and a 2-way's tweeter) come from the cut-out layout, which uses the same stacking and clamping (tlDriverHoles)
  const TLM = mntTlLayout(d), tlc = TLM.clr, driverHoles = TLM.front.filter(o=> !o.rect && o.kind!=='port').map(o=> ({ x:o.x, y:o.y, r:o.cut/2, rOut:o.od > 0 && o.depth > 0 ? (o.od + tlc)/2 : 0, depth:o.od > 0 ? o.depth : 0 }));

  if(state.showShell){
    // front baffle (with holes) -- sits INSIDE the side panels now (width =
    // wint, captured between their inner faces) rather than spanning the
    // full external width, since the sides overhang and wrap around the
    // front/back edges (see the sides block below). Outer face still
    // flush with +dext/2, inner face at +dext/2-t.
    const ventBox = state.ventloc==='front' ? mouthHoleAt(t + d.manifoldH/2) : null;
    const deps = [...new Set(driverHoles.filter(h=> h.depth > 0 && h.depth < t - 0.2).map(h=> +h.depth))].sort((a, b)=> a - b), cuts = [0].concat(deps, [t]), kT = Math.sin(d.tiltR || 0)*Math.cos(d.tiltR || 0);
    let front = null;   // v3.55 one layer per pocket depth: a pocket is wider than the through hole below it; the innermost layer is the panel the labels and section caps use
    for(let k=0;k<cuts.length-1;k++){ const z0 = cuts[k], z1 = cuts[k+1], geo = frontBaffleGeometry(d.wint, d.hext, z1 - z0, driverHoles.map(h=> ({ x:h.x, y:h.y, r:h.depth >= z1 - 1e-6 && h.rOut > h.r ? h.rOut : h.r })), ventBox, d.tiltR);
      if(kT) geo.translate(0, (t/2 - (z0 + z1)/2)*kT, 0); const m = new THREE.Mesh(geo, shellMat); m.position.set(0, 0, d.dext/2 - (z0 + z1)/2);
      if(k < cuts.length - 2){ m.userData.sectionCap = true; group.add(m); addEdgeLines(m); } else front = m; }
    front.userData.sectionCap = true;
    group.add(front);
    addEdgeLines(front);
    labelPanel(front, ++panelNo);
    gMntParts(group, TLM, null, d.dext/2, -d.dext/2, 0); lsdMouth.headsDraw(group, 'tl', d);

    // back panel -- same inset-width treatment as the front baffle, for the
    // same reason. The line's last lane is genuinely adjacent to this
    // panel, so a rear terminus vents directly from it, low, with no
    // manifold needed.
    let back;
    if(state.ventloc==='rear'){
      const rearMouthY = t + (mouth.type==='round' ? mouth.r : mouth.h/2) + 6;
      const backGeo = frontBaffleGeometry(d.wint, d.hext, t, TLM.back.filter(o=> o.who!=='Line mouth').map(o=> ({ x:-o.x, y:o.y, r:o.cut/2 })), mouthHoleAt(rearMouthY), d.tiltR);   // v3.68 back-mounted drivers too
      back = new THREE.Mesh(backGeo, shellMat);
      back.position.set(0, 0, -d.dext/2 + t/2);
    } else if(TLM.back.length){ back = new THREE.Mesh(frontBaffleGeometry(d.wint, d.hext, t, TLM.back.map(o=> ({ x:-o.x, y:o.y, r:o.cut/2 })), null, 0), shellMat); back.position.set(0, 0, -d.dext/2 + t/2); }   // the terminals' holes
    else {
      back = new THREE.Mesh(new THREE.BoxGeometry(d.wint, d.hext, t), shellMat);
      back.position.set(0, d.hext/2, -d.dext/2 + t/2);
    }
    back.userData.sectionCap = true;
    group.add(back);
    addEdgeLines(back);
    labelPanel(back, ++panelNo);

    // sides -- run the FULL external depth AND height, overhanging the
    // front and back panels (which now sit inset between them, see above)
    // instead of being captured between front/back. This flips which pair
    // of panels laps over the other: the sides' end grain shows at the
    // front/back edges, and front/back butt up against the sides' inner
    // faces.
    const sideH = d.hext;
    [-1,1].forEach(sgn=>{
      const SL = sgn < 0 ? TLM.left : TLM.right;   // v3.68 a side with drivers in it
      if(SL && SL.length){ const ms = gHoled(group, shellMat, d.dext, sideH, t, mntHoles3D(SL, tlc), sgn < 0 ? (x, y, z)=> [-d.wext/2 + z, y, x - d.dext/2] : (x, y, z)=> [d.wext/2 - z, y, d.dext/2 - x]); labelPanel(ms[ms.length - 1], ++panelNo); return; }
      const side = new THREE.Mesh(new THREE.BoxGeometry(t, sideH, d.dext), shellMat);
      side.position.set(sgn*(d.wext/2 - t/2), d.hext/2, 0);
      group.add(side);
      addEdgeLines(side);
      labelPanel(side, ++panelNo);
    });

    // top / bottom -- captured between the sides (width = wint, flush with
    // each side's inner face) and between front/back. A base terminus
    // vents straight down through the exact z-position of the line's last
    // lane (see lastLaneCenterFromFront in computeDesign) -- not an
    // arbitrary fixed spot -- so it actually connects to the end of the line.
    const topD = d.dext - 2*t;
    [ {y:t/2, tag:'bottom'}, {y:d.hext-t/2, tag:'top'} ].forEach(p=>{
      let mesh;
      if(p.tag==='bottom' && state.ventloc==='base'){
        const localY = tlBaseY(d);
        const geo = frontBaffleGeometry(d.wint, topD, t, [], mouthHoleAt(localY));
        geo.rotateX(Math.PI/2);
        geo.translate(0,0,-topD/2);
        mesh = new THREE.Mesh(geo, shellMat);
        mesh.position.set(0,p.y,0);
      } else {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(d.wint, t, topD), shellMat);
        mesh.position.set(0,p.y,0);
      }
      mesh.userData.sectionCap = true;
      group.add(mesh);
      addEdgeLines(mesh);
      labelPanel(mesh, ++panelNo);
    });

    // Front-terminus return manifold: a low horizontal duct spanning the
    // full internal depth, separated from the zigzag lanes above by a
    // floor divider. Like the fold dividers themselves, this is a plain
    // straight-cut panel running the full internal width (side to side)
    // -- NOT a panel with a hole drilled through it -- that simply stops
    // short in depth exactly where the last lane (the line's real end,
    // see lastLaneCenterFromFront) begins, leaving that whole lane's
    // footprint open so air can drop straight down into the manifold and
    // run forward to the front-baffle mouth. Hidden along with the other
    // internal partitions when "Show internal fold baffles" is off,
    // since it's part of the internal structure.
    if(d.needsManifold && state.showInternals){
      const lastDepth = d.laneDepths[d.folds-1];
      // Runs flush to the front baffle's inner face (sealing the duct's
      // ceiling right up to the baffle -- pulling this back used to leave
      // an actual open gap between the duct and the lane-stack behind the
      // baffle) and stops short in depth exactly where the last lane
      // begins, leaving that whole lane's footprint open at the back.
      // The vent hole cut into the baffle sits entirely BELOW this panel
      // (y: t to t+manifoldH, vs. the panel's y: hLo-it to hLo -- see the
      // Y placement below), so the panel is never actually visible through
      // the opening; the earlier "exposed at the line exit" look was the
      // ghosted-material depth-sorting issue fixed in panelMaterial().
      const floorLen = Math.max(10, topD - lastDepth);
      const floorCenterZ = topD/2 - floorLen/2;
      const floor = new THREE.Mesh(new THREE.BoxGeometry(d.wint, d.it, floorLen), baffleMat);
      // Y-centre placed so the floor's TOP face lands exactly on hLo (flush
      // against the lowest internal divider, which sits on hLo) instead of
      // the old centre-on-hLo placement that left a half-thickness gap.
      floor.position.set(0, hLo - d.it/2, floorCenterZ);
      floor.userData.sectionCap = true;
      group.add(floor);
      addEdgeLines(floor);
      labelPanel(floor, ++panelNo);
    }
  }

  if(state.showInternals && d.folds>1){
    // Vertical zigzag lanes across the depth: a divider between lane i and
    // lane i+1 runs the FULL internal width and stops short of the top or
    // bottom wall (alternating) so the air turns the corner across the
    // whole width -- no drilled/cut hole in the middle of the panel. The
    // open corner's height is sized to the average cross-sectional depth
    // of the two lanes it joins, so the turn keeps roughly the same
    // flow area/aspect ratio as the ducts on either side of it rather
    // than being an arbitrary slot. When a front-terminus manifold is
    // present, the whole zigzag stack sits raised above it.
    // hLo/hHi are the shared band computed above (reused so the driver
    // clamp and the manifold floor stay perfectly consistent with these
    // dividers).
    const innerH = hHi - hLo;
    let zCursor = d.dext/2 - t; // front inner face
    for(let i=0;i<d.folds;i++){
      zCursor -= d.laneDepths[i];
      if(i < d.folds-1){
        const notchTop = tlTop(d, i);
        const cornerOpenH = Math.min(
          Math.max((d.laneDepths[i]+d.laneDepths[i+1])/2, 30),
          innerH*0.6
        );
        const panelH = innerH - cornerOpenH;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(d.wint, panelH, d.it), baffleMat);
        const centerY = notchTop ? (hLo + panelH/2) : (hHi - panelH/2);
        mesh.position.set(0, centerY, zCursor - d.it/2);
        mesh.userData.sectionCap = true;
        group.add(mesh);
        addEdgeLines(mesh);
        labelPanel(mesh, ++panelNo);
        zCursor -= d.it;
      }
    }
  }

  if(state.showFlowPath){
    group.add(buildFlowPathArrow(d, driverY));
  }

  if(state.showStuffing){
    group.add(buildStuffingFill(d));
  }
  // air volume tinted by the line's start area against the cone (1.0–1.6 × Sd is the usual range)
  if(state.showVol){ const lv = volLevel(state.startmult, 1.0, 1.6, 0.9, 1.9), col = { good:0x3fbf5f, close:0xf2c230, bad:0xe0453a }[lv];
    const vg = new THREE.BoxGeometry(Math.max(1, d.wint), Math.max(1, d.hext - 2*d.t), Math.max(1, d.dext - 2*d.t)); vg.translate(0, d.hext/2, 0);
    const vm = new THREE.Mesh(vg, new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:0.18, depthWrite:false, side:THREE.DoubleSide })); vm.userData.volume = lv; vm.renderOrder = 1; group.add(vm); }

  if(state.sectionView){
    const caps = buildSectionCaps(group);
    caps.forEach(m=> group.add(m));
  }

  try{ if(typeof hdlDraw==='function') hdlDraw('tl'); }catch(e){}   // v3.68 resize handles
  window.gridHelper.visible = APP.grid; window.gridHelper.material.opacity = APP.gridOpacity;
  renderer.clippingPlanes = state.sectionView ? [sectionPlane] : [];

  group.position.y = window.__casterLift || 0;
  labelGroup.position.y = group.position.y; // keep labels aligned with the model they mark
  // leaning: shear the whole model back (z' = z - tan(lean)·y), centred on half height, so front, back and every divider lean together
  [group, labelGroup].forEach(o=>{ if(d.tiltR > 0){ const k = Math.tan(d.tiltR); o.matrixAutoUpdate = false; o.matrix.set(1,0,0,0, 0,1,0,(window.__casterLift||0), 0,-k,1,k*d.hext/2, 0,0,0,1); o.matrixWorldNeedsUpdate = true; } else if(!o.matrixAutoUpdate){ o.matrixAutoUpdate = true; o.updateMatrix(); } });
  controls.target.set(0, d.hext*0.45 + (window.__casterLift||0), 0);
}

$('sd-cm2').addEventListener('change', e=>{ state.sdCm2 = Math.max(0, Math.min(3000, parseFloat(e.target.value)||0)); e.target.value = state.sdCm2; refresh(); });
function updateHUD(d){
  $('sd-auto').textContent = state.sdCm2 > 0 ? '' : '≈ ' + (d.SdSingle/100).toFixed(0);
  $('s-length').innerHTML = d.builtLength.toFixed(0)+'<span class="u">mm</span>';
  $('s-vol').innerHTML = d.lineVolumeL.toFixed(1)+'<span class="u">L</span>';
  { const q = lsdMouth.outer('tl', d, d.wext, d.tiltR > 0 ? d.dFoot : d.dext, d.hext); $('s-ext').innerHTML = `${q.W.toFixed(0)}&times;${q.D.toFixed(0)}&times;${q.H.toFixed(0)}${q.more ? '<span class="u">mm, with the ' + q.more + '</span>' : ''}`; }
  $('s-f1').innerHTML = d.f1.toFixed(1)+'<span class="u">Hz</span>';
  { const a = modelAccuracy('tl', d, state); if(a){ $('s-acc').innerHTML = a.pct+'<span class="u">%</span>'; $('s-accbox').className = 'stat acc ' + (a.pct >= 80 ? 'good' : a.pct >= 65 ? 'mid' : 'low'); $('s-accbox').title = a.text; } }
}

// "Reset view" fits the camera to the model's ACTUAL bounding box (read
// straight from the live scene graph, so it's correct for every mesh
// currently shown -- shell, internals, flow arrow, stuffing, whatever's
// toggled on) padded by a 10mm margin on every side, rather than the old
// fixed-angle guess from the nominal external dimensions alone.
function frameCamera(d){
  const margin = 10;
  const box = group ? new THREE.Box3().setFromObject(group) : null;
  if(!box || box.isEmpty()){
    // Nothing built yet (e.g. very first call before the first rebuild) --
    // fall back to the old approximate framing from nominal dimensions.
    const r = Math.max(d.hext, d.wext, d.dext) * 1.35 + 260;
    camera.position.set(r*0.62, d.hext*0.68 + r*0.28, r*0.75);
    controls.target.set(0, d.hext*0.45, 0);
    return;
  }
  box.expandByScalar(margin);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const fitHeightDist = (size.y/2) / Math.tan(vFov/2);
  const fitWidthDist = (size.x/2) / Math.tan(vFov/2) / camera.aspect;
  const fitDepthDist = (size.z/2) / Math.tan(vFov/2); // account for the box's own depth so its near/far corners stay in view too
  const distance = Math.max(fitHeightDist, fitWidthDist) + fitDepthDist;
  // Same pleasant isometric-ish viewing direction the old fixed framing
  // used, just scaled out to whatever distance actually fits this model.
  const dir = new THREE.Vector3(0.62, 0.50, 0.75).normalize();
  camera.position.copy(center).addScaledVector(dir, distance);
  controls.target.copy(center);
}

