// ---- v3.59 an × beside each chosen driver in the menu removes it: that slot goes back to the tab's starting driver ----
const DRX_PROBES = [{ name:'Probe A', brand:'Probe', model:'A', kind:'woofer', Fs:41, Qts:0.41, Qes:0.47, Qms:3.3, Vas:21, Sd:131, Xmax:4.4, Re:5.3, Le:0.41, Pe:51, SPL:86, Znom:8, sizeIn:6.5, frameD:171, cutout:142, flangeT:5.1, bcd:157, nH:6, hD:4.6, depth:71, weight:1.1 },
  { name:'Probe B', brand:'Probe', model:'B', kind:'woofer', Fs:23, Qts:0.33, Qes:0.36, Qms:5.1, Vas:63, Sd:333, Xmax:9.1, Re:3.3, Le:0.93, Pe:151, SPL:89, Znom:4, sizeIn:10, frameD:262, cutout:231, flangeT:7.3, bcd:247, nH:8, hD:5.6, depth:121, weight:3.3 }];
function drvKeys(t){ if(t._drvKeys) return t._drvKeys; const ks = new Set(['drvName']);
  DRX_PROBES.forEach(r=>{ const s = JSON.parse(JSON.stringify(t.defaults)); try{ t.useDriver(Object.assign({}, r), s); }catch(e){ return; } Object.keys(s).forEach(k=>{ if(k in t.defaults && JSON.stringify(s[k])!==JSON.stringify(t.defaults[k])) ks.add(k); }); });
  return (t._drvKeys = [...ks]); }
const TL_DRV_KEYS = ['fs','qts','dia','sdCm2','tlVas','tlQes','tlRe','mntODest','mntOD','mntCut','mntFlT','mntBcd','mntNH','mntHD','mntChk'];
function drvXSlot(el){ if(el.id==='tl-drvname') return 'tl'; const sec = el.closest('section'); if(sec && sec.classList.contains('flow-dup')) return '';
  if(el.classList.contains('flow-tag')){ const ti = sec ? (sec.classList.contains('flow-link') ? sec.dataset.title : flowTitle(sec)) : ''; if(ti==='Woofer'){ const a = FLOW.spk; return a==='tl' ? 'tl' : GT[a] && t_hasDrv(GT[a]) ? a : ''; } return ti==='Tweeter' ? 'xo:t' : ti==='Midrange' ? 'xo:m' : ti==='Upper midrange' ? 'xo:u' : ''; }
  const pane = el.closest('[data-borrow]') ? $('tab-xo') : el.closest('.tabpane'), id = pane ? pane.id.replace(/^tab-/, '') : ''; return GT[id] && t_hasDrv(GT[id]) ? id : ''; }
function t_hasDrv(t){ return !!(t && t.useDriver && 'drvName' in t.defaults); }
function drvXName(slot){ try{
  if(slot==='tl'){ const L = window.tlLibDriver; return L ? ((typeof libLabel==='function' ? libLabel(L) : '') || L.name || 'this driver') : ''; }
  if(/^xo:/.test(slot)){ const p = slot.slice(3), s = GT.xo.s, d = GT.xo.defaults; return s[p + 'Name'] && s[p + 'Name']!==d[p + 'Name'] ? s[p + 'Name'] : ''; }
  const t = GT[slot]; if(slot==='print' && t.s.hName && prtFam(t.s)==='horn') return t.s.hName; return t && t.s.drvName && t.s.drvName!==t.defaults.drvName ? t.s.drvName : ''; }catch(e){ return ''; } }
// v3.61 what the × beside a driver does: remove a chosen driver (back to the starting one); on the starting tweeter or midrange, remove that way
function drvXState(slot){ const nm = drvXName(slot); if(nm) return { act:'reset', tip:`Remove ${nm} (back to the starting driver)` }; const w = flowWays();
  if(slot==='xo:t') return w===2 || w===2.5 ? { act:'way', tip:'Remove the tweeter (makes it 1-way)' } : { act:'', tip:'Remove the midrange first, or pick fewer ways' };
  if(slot==='xo:m') return w===3 || w===3.5 ? { act:'way', tip:`Remove the midrange (makes it ${w===3.5 ? '2.5' : '2'}-way)` } : w===4 ? { act:'', tip:'Remove the upper midrange first' } : { act:'', tip:'' };
  if(slot==='xo:u') return w===4 ? { act:'way', tip:'Remove the upper midrange (makes it 3-way)' } : { act:'', tip:'' };
  return { act:'', tip:'The starting driver: nothing to remove' }; }
function drvRemoveWay(slot){ if(slot==='xo:t') flowSetWays(1); else if(slot==='xo:m') flowSetWays(flowWays()===3.5 ? 2.5 : 2); else if(slot==='xo:u') flowSetWays(3); try{ flowTags(); drvXSync(); }catch(e){} }
function drvXSync(){ document.querySelectorAll('.h2-drv').forEach(el=>{ const slot = drvXSlot(el); let x = el.nextElementSibling && el.nextElementSibling.classList.contains('h2-x') && !el.nextElementSibling.dataset.rsx ? el.nextElementSibling : null;
  if(!slot || el.hidden){ if(x) x.remove(); return; } const st = drvXState(slot); if(!x){ x = document.createElement('button'); x.type = 'button'; x.className = 'h2-x'; x.textContent = '×'; el.after(x); }
  x.dataset.drx = slot; x.dataset.act = st.act; x.classList.toggle('idle', !st.act); x.setAttribute('aria-disabled', st.act ? 'false' : 'true'); x.title = st.tip || 'Nothing to remove'; x.setAttribute('aria-label', x.title); }); }
function drvRemove(slot){ if(slot==='print' && GT.print.s.hName && prtFam(GT.print.s)==='horn'){ hornUse(null, GT.print.s); GT.print.lastFix = null; gChanged(GT.print); return; }   // v0.470 the horn goes back to your one driver
  if(slot==='tl'){ TL_DRV_KEYS.forEach(k=>{ if(k in TL_STATE0) state[k] = TL_STATE0[k]; }); if(state.tunemode==='fs') state.tunef = state.fs; window.tlLibDriver = null; const nt = $('driverlib-note'); if(nt) nt.style.display = 'none'; try{ tlSyncUI(); }catch(e){} refresh(); }
  else if(/^xo:/.test(slot)){ const p = slot.slice(3), t = GT.xo, d = t.defaults; Object.keys(d).forEach(k=>{ if(k.length > 1 && k[0]===p && /[A-Z]/.test(k[1]) && !/^[tm][XY]$/.test(k)) t.s[k] = d[k]; });
    (p==='t' ? ['Rt','twMin'] : p==='u' ? ['Ru'] : ['Rm']).forEach(k=>{ if(k in d) t.s[k] = d[k]; }); t.s.adj = null; t.lastFix = null; gChanged(t); }
  else { const t = GT[slot]; if(!t) return; drvKeys(t).forEach(k=>{ t.s[k] = JSON.parse(JSON.stringify(t.defaults[k])); }); t.lastFix = null; gChanged(t); }
  try{ drvXSync(); flowTags(); }catch(e){} }
['click', 'keydown'].forEach(ev=> document.addEventListener(ev, e=>{ const x = e.target.closest && e.target.closest('.h2-x:not([data-rsx])'); if(!x) return; if(ev==='keydown' && e.key!=='Enter' && e.key!==' ') return; e.preventDefault(); e.stopPropagation(); if(x.classList.contains('idle')) return; if(x.dataset.act==='way') drvRemoveWay(x.dataset.drx); else drvRemove(x.dataset.drx); }, true));
// ---- v3.59 tight Nautilus sized by the whole shell: outer Ø (across the centre, through the start of the line) and the centre hole Ø.
// With the line length fixed, the spiral rate b is the one unknown: A from the outer Ø, the tip ratio q from the length, then the hole; the hole shrinks as b grows.
function prtShellFit(L, D, Hd, t, g, rMin){ const c = t + g/2, E = Math.exp; rMin = rMin || 2;
  const at = b=>{ const sq = Math.sqrt(1 + b*b), k = Math.tanh(PI_*b)/sq, A = (D + g)/((1 + k)*(1 + E(-b*PI_))), q = 1 - L*b/(A*sq);
    if(!(q > 0.005 && q < 0.97)) return null; const r0 = k*A - c, r1 = k*A*q - c; if(!(r1 > 2 && r0 > r1 && r0 >= rMin)) return null;
    return { b, k, A, q, r0, r1, H:A*q*(1 - k)*(1 + E(b*PI_)) + g }; };
  const pts = []; for(let b = 0.003; b < 3; b *= 1.015){ const p = at(b); if(p) pts.push(p); }
  if(!pts.length) return { err:`A ${L} mm line cannot curl into a Ø${D} mm shell with room for the driver (the tube must start at least Ø${Math.ceil(2*rMin)} mm): make the shell bigger or the line shorter.`, grow:true };
  const hMax = Math.max(...pts.map(p=> p.H)), hMin = Math.min(...pts.map(p=> p.H));
  if(Hd > hMax + 0.5) return { err:`With a ${D} mm shell and a ${L} mm line the centre hole can be at most Ø${Math.floor(hMax)} mm.`, hole:Math.floor(hMax) };
  if(Hd < hMin - 0.5) return { err:`With a ${D} mm shell and a ${L} mm line the centre hole must be at least Ø${Math.ceil(hMin)} mm (a smaller hole needs a longer line or a bigger shell).`, hole:Math.ceil(hMin) };
  let i = pts.findIndex((p, j)=> j > 0 && (pts[j - 1].H - Hd)*(p.H - Hd) <= 0); if(i < 0) i = pts.reduce((bi, p, j)=> Math.abs(p.H - Hd) < Math.abs(pts[bi].H - Hd) ? j : bi, 0);
  let lo = pts[Math.max(0, i - 1)].b, hi = pts[i].b; for(let n = 0; n < 60; n++){ const m = (lo + hi)/2, p = at(m); if(!p){ hi = m; continue; } if((p.H - Hd)*(at(lo) ? at(lo).H - Hd : 1) > 0) lo = m; else hi = m; }
  const p = at((lo + hi)/2) || pts[i]; return Object.assign(p, { D, Hd }); }
// ---- v3.60 an × on every menu heading: puts that section's settings back to where the tab started (undo brings them back).
// Driver/Woofer headings keep their own × (remove the chosen driver); a link heading (Crossover, Room …) resets the section it opens.
const TL_NUMS = { 'ext-thickness':'extThickness', 'int-thickness':'intThickness', 'driver-margin':'driverMargin', 'sd-cm2':'sdCm2' };
function secTarget(sec){ if(!sec) return null; if(sec.classList.contains('flow-link')){ const sp = flowPane(sec.dataset.go), t = sp && [...sp.querySelectorAll(':scope > section.grp')].find(x=> !x.classList.contains('flow-link') && flowTitle(x)===sec.dataset.title); return t ? secTarget(t) : null; }
  if(sec.dataset.flow || flowIsDrv(sec) || /^(Tweeter|Midrange|Upper midrange)$/.test(flowTitle(sec))) return null;
  const pane = sec.closest('.tabpane'), id = pane ? pane.id.replace(/^tab-/, '') : ''; let keys = [];
  if(id==='tl'){ sec.querySelectorAll('[id]').forEach(el=>{ const i = el.id, a = TL_SLIDERS.find(x=> x[0]===i) || TL_SEGS.find(x=> x[0]===i) || TL_CHECKS.find(x=> x[0]===i); if(a) keys.push(a[1]); else if(TL_NUMS[i]) keys.push(TL_NUMS[i]); });
    sec.querySelectorAll('[data-g]').forEach(el=> keys.push(el.dataset.g)); keys = [...new Set(keys)].filter(k=> k in TL_STATE0 && !TL_DRV_KEYS.includes(k)); return keys.length ? { tl:true, keys, sec } : null; }
  const t = GT[id]; if(!t) return null; keys = [...new Set([...sec.querySelectorAll('[data-gf]')].map(e=> e.dataset.gf))].filter(k=> k in t.defaults);
  return keys.length ? { t, keys, sec } : null; }
function secDirty(T){ const now = T.tl ? state : T.t.s, base = T.tl ? TL_STATE0 : T.t.defaults; return T.keys.some(k=> JSON.stringify(now[k])!==JSON.stringify(base[k])); }
function secReset(T){ if(!T) return false;
  if(T.tl){ T.keys.forEach(k=>{ state[k] = JSON.parse(JSON.stringify(TL_STATE0[k])); }); if(T.keys.includes('tunemode') && state.tunemode==='fs') state.tunef = state.fs; try{ tlSyncUI(); }catch(e){} refresh(); }
  else { T.keys.forEach(k=>{ T.t.s[k] = JSON.parse(JSON.stringify(T.t.defaults[k])); }); T.t.lastFix = null; gChanged(T.t); }
  try{ secXSync(); flowTags(); }catch(e){} return true; }
function secXSync(){ document.querySelectorAll('.sidepane section.grp > h2').forEach(h=>{ const sec = h.parentElement; let x = h.querySelector(':scope > .h2-x[data-rsx]'); const T = secTarget(sec);
  if(!T){ if(x) x.remove(); return; } if(!x){ x = document.createElement('button'); x.type = 'button'; x.className = 'h2-x'; x.dataset.rsx = '1'; x.textContent = '↺'; h.appendChild(x); }
  const dirty = secDirty(T), nm = sec.classList.contains('flow-link') ? sec.dataset.title : flowTitle(sec); x.classList.toggle('idle', !dirty); x.setAttribute('aria-disabled', dirty ? 'false' : 'true');
  x.title = dirty ? `Reset ${nm} to its starting settings (Undo brings them back)` : `${nm} is at its starting settings`; x.setAttribute('aria-label', x.title); }); }
['click', 'keydown'].forEach(ev=> document.addEventListener(ev, e=>{ const x = e.target.closest && e.target.closest('.h2-x[data-rsx]'); if(!x) return; if(ev==='keydown' && e.key!=='Enter' && e.key!==' ') return; e.preventDefault(); e.stopPropagation();
  const T = secTarget(x.closest('section.grp')); if(T && secDirty(T)) secReset(T); }, true));
// ---- v3.60 option rows with three or more choices are drop-downs. The buttons stay (hidden) as the one source of truth: the drop-down mirrors
// which is active, hidden or disabled, and picking an entry clicks its button, so every tab's own handlers, undo and checks work unchanged.
function segSelLabel(b){ if(!b.querySelector('.tab-bad')) return b.textContent.replace(/\s+/g, ' ').trim(); const c = b.cloneNode(true); c.querySelectorAll('.tab-bad').forEach(x=> x.remove()); const n = b.querySelector('.tab-bad'), cnt = n ? parseInt(n.textContent, 10) : 0;
  return c.textContent.replace(/\s+/g, ' ').trim() + (cnt > 0 ? ` (${cnt} to fix)` : ''); }
function segSelOne(g){ const bs = [...g.querySelectorAll(':scope > button')]; let sel = g.previousElementSibling && g.previousElementSibling.classList.contains('segsel') ? g.previousElementSibling : null;
  const inl = g.parentElement && g.parentElement.classList.contains('field-row') && bs.reduce((a, b)=> a + segSelLabel(b).length, 0) > 15;   // v3.80
  if(bs.length < 3 && !inl && !g.classList.contains('matsel')){ if(sel){ sel.remove(); g.classList.remove('seg-hid'); } return; }
  if(!sel){ sel = document.createElement('select'); sel.className = 'segsel' + (g.classList.contains('typesel') ? ' segsel-type' : ''); const lab = g.getAttribute('aria-label') || (g.closest('.field') && g.closest('.field').querySelector('label') ? g.closest('.field').querySelector('label').textContent.replace(/\s+i$/, '').trim() : '');
    if(lab) sel.setAttribute('aria-label', lab); g.before(sel); g.classList.add('seg-hid');
    sel.addEventListener('change', ()=>{ let b = g.querySelectorAll(':scope > button')[+sel.value];
      if(b && !b.disabled) b.click(); segSelOne(g); }); }
  const tySel = g.classList.contains('typesel');   // v0.535 Sealed box and Ported box are two entries
  const want = bs.map((b, i)=> [String(i), segSelLabel(b), b.style.display==='none' || b.hidden, !!b.disabled]), sig = JSON.stringify(want);
  if(sel._sig!==sig){ sel._sig = sig; sel.innerHTML = want.map(([v, l, h, d])=> `<option value="${v}"${h ? ' hidden' : ''}${d ? ' disabled' : ''}>${escH(l)}</option>`).join(''); }
  const ai = bs.findIndex(b=> b.classList.contains('active') || b.getAttribute('aria-pressed')==='true' || b.getAttribute('aria-selected')==='true'), v = ai < 0 ? '' : String(ai);
  const part = ai < 0 && tySel && g.closest('#tab-print') && GT.print.s.shape==='port'; let po = sel.querySelector('option[value="port"]'); if(part && !po){ po = document.createElement('option'); po.value = 'port'; po.hidden = true; po.textContent = 'Flared port'; sel.appendChild(po); }   // v0.448 a port on its own is not a speaker type, but the box should not be blank
  if(sel.value!==v) sel.value = v; if(part) sel.value = 'port'; else if(ai < 0) sel.selectedIndex = -1; { const tt = ai >= 0 ? want[ai][1] : ''; if(sel.title !== tt) sel.title = tt; } }
function segSelAll(){ document.querySelectorAll('.sidepane .seg, .sidepane .typesel, .sidepane .matsel').forEach(g=>{ try{ segSelOne(g); }catch(e){ if(window.lsdLog) lsdLog('drop-down', e); } }); }
// v0.529 something added or taken away outside the menus has no option rows in it: the lines of the size labels change on every frame while the model turns
function segSelFar(m){ return m.type==='childList' && !m.target.closest('.sidepane') && ![...m.addedNodes].some(n=> n.nodeType===1 && (n.matches('.sidepane, .seg, .typesel') || n.querySelector('.sidepane, .seg, .typesel'))); }
let segSelQ = 0; try{ new MutationObserver(ms=>{ if(segSelQ) return; if(ms.every(m=> m.target.closest && (m.target.closest('.segsel') || segSelFar(m) || (m.type==='attributes' && (m.oldValue === m.target.getAttribute(m.attributeName) || !m.target.closest('.sidepane')))))) return; segSelQ = requestAnimationFrame(()=>{ segSelQ = 0; segSelAll(); }); })
  .observe(document.body, { subtree:true, childList:true, attributes:true, attributeOldValue:true, attributeFilter:['class', 'style', 'disabled', 'hidden', 'aria-pressed', 'aria-selected'] }); }catch(e){}
try{ segSelAll(); }catch(e){}
// ---- v3.61 Cut-outs live inside the enclosure's own section, under a sub-heading ----
const CUT_HOST = { sealed:'Enclosure', ported:'Enclosure &amp; port', ob:'Baffle', print:'Shape' };
function gMergeCuts(t){ const i = t.sections.findIndex(x=> x.h==='Cut-outs'), host = t.sections.find(x=> x.h===CUT_HOST[t.id]); if(i < 0 || !host) return;
  const c = t.sections[i]; t.sections.splice(i, 1); host.f = host.f.concat([{ k:'_cuthd', t:'hd', l:'Cut-outs', tip:c.tip }], c.f.map(f=> Object.assign({}, f, { cut:true })));
  if(['sealed','ported','ob'].includes(t.id)){ host.f = host.f.concat(POS_FIELDS.map(f=> Object.assign({}, f, { cut:true }))); Object.assign(t.defaults, POS_DEF); }   // v3.63 driver positions
  if(['sealed','ported'].includes(t.id)){ host.f = host.f.concat(FACE_FIELDS.map(f=> Object.assign({}, f, { cut:true }))); Object.assign(t.defaults, FACE_DEF); }
  if(t.id==='ob'){ host.f = host.f.concat(OB_FACE_FIELDS.map(f=> Object.assign({}, f, { cut:true }))); Object.assign(t.defaults, FACE_DEF); } }   // v3.68 front or behind   // v3.64 which panel
// ---- v3.61 Display: Show floor grid, Grid transparency and the panel transparency sliders go to the bottom of the list (above any buttons) ----
const DISP_LAST = ['[data-app="grid"]', '[data-app="gridOpacity"]', '#panelopacity', '[data-app="panelOp"]', '[data-k="panelOpacity"]', '[data-k="encOpacity"]'];
function dispOrder(){ document.querySelectorAll('.sidepane section.grp').forEach(sec=>{ const h = sec.querySelector(':scope > h2'); if(!h || flowTitle(sec)!=='Display') return;
  const kids = [...sec.querySelectorAll('.field')].filter(x=> !x.parentElement.closest('.field')), mv = [];   // v3.80 the settings may sit in a card inside the section
  DISP_LAST.forEach(q=>{ const el = sec.querySelector(q), f = el && el.closest('.field'); if(f && kids.includes(f) && !mv.includes(f)) mv.push(f); });
  if(!mv.length) return; const anchor = kids.find(f=> !mv.includes(f) && f.querySelector('button.btn') && kids.indexOf(f) > Math.min(...mv.map(m=> kids.indexOf(m)))), rest = kids.filter(f=> !mv.includes(f)), box = anchor ? anchor.parentElement : (rest.length ? rest[rest.length - 1].parentElement : sec);
  mv.forEach(f=> anchor ? box.insertBefore(f, anchor) : box.appendChild(f)); }); }
setTimeout(()=>{ try{ dispOrder(); }catch(e){ if(window.lsdLog) lsdLog('Display order', e); } }, 0);
// ---- v3.63 drivers placed by hand. Auto stacks them up the middle; Set / drag keeps each driver (a group of woofers moves together)
// where you put it, held inside the baffle with a margin to the panels around it. The menu and a drag on the model both write the same numbers.
var POS_ROLES = [['w','Woofer'],['b','Bass woofer'],['m','Midrange'],['u','Upper mid'],['t','Tweeter']], POS_UNSET = -99999, POS_MARGIN = 5;
var POS_DEF = Object.assign({ posMode:'auto' }, ...POS_ROLES.map(([r])=> ({ [r+'PX']:POS_UNSET, [r+'PY']:POS_UNSET })));
function posRole(who){ return /^Woofer/.test(who || '') ? 'w' : who==='Bass woofer' ? 'b' : /^Midrange( \d)?$/.test(who) ? 'm' : /^Upper mid( \d)?$/.test(who) ? 'u' : /^Tweeter( \d)?$/.test(who) ? 't' : ''; }
function posHas(r){ try{ const w = flowWays(), xo = flowHasXo(); return r==='w' ? true : r==='t' ? xo : r==='m' ? xo && w >= 3 : r==='u' ? xo && w===4 : r==='b' ? xo && (w===2.5 || w===3.5) : false; }catch(e){ return r==='w'; } }
var POS_FIELDS = [{ k:'_poshd', t:'hd', l:'Driver positions', tip:'Auto stacks; Set lets you drag' },
  { k:'posMode', t:'seg', l:'Place the drivers', o:[['auto','Auto (stacked)'],['custom','Set / drag']] }].concat(...POS_ROLES.map(([r, nm])=> [
  { k:r+'PX', t:'num', l:nm + ' across (from the centre)', u:'mm', min:-1500, max:1500, step:1, show:s=> s.posMode==='custom' && posHas(r) },
  { k:r+'PY', t:'num', l:nm + ' up (its centre, from the bottom)', u:'mm', min:0, max:3000, step:1, show:s=> s.posMode==='custom' && posHas(r) }]));
// B: where a driver's centre may go before its radius: { x0, x1, y0, y1 } in the layout's own coordinates
function mntPlace(out, s, B){ if(!POS_ROLES) return out; const drv = out.filter(o=> o.kind==='drv'), custom = s && s.posMode==='custom', clr = (s && s.clr) || 0, Rm = o=> Math.max(o.cut || 0, o.od > 0 ? o.od + clr : 0)/2;
  POS_ROLES.forEach(([r])=>{ const g = drv.filter(o=> posRole(o.who)===r); if(!g.length) return; const cx = g.reduce((a, o)=> a + o.x, 0)/g.length, cy = g.reduce((a, o)=> a + o.y, 0)/g.length;
    if(!custom || !(s[r+'PX'] > POS_UNSET + 1)) return; let tx = +s[r+'PX'], ty = +s[r+'PY'];
    const lo = Math.max(...g.map(o=> B.x0 + Rm(o) - (o.x - cx))), hi = Math.min(...g.map(o=> B.x1 - Rm(o) - (o.x - cx))), loy = Math.max(...g.map(o=> B.y0 + Rm(o) - (o.y - cy))), hiy = Math.min(...g.map(o=> B.y1 - Rm(o) - (o.y - cy)));
    tx = lo <= hi ? Math.max(lo, Math.min(hi, tx)) : (lo + hi)/2; ty = loy <= hiy ? Math.max(loy, Math.min(hiy, ty)) : (loy + hiy)/2;
    g.forEach(o=>{ o.x += tx - cx; o.y += ty - cy; }); });
  return out; }
let POS_D = null;   // the design worked out from the numbers as they stand, if there is one
function posLayout(id, auto){ try{ if(id==='tl'){ const keep = state.mntPosMode; if(auto) state.mntPosMode = 'auto'; try{ return mntTlLayout(computeDesign(state)); } finally{ state.mntPosMode = keep; } }
  const t = GT[id]; if(!t) return null; const s = auto ? Object.assign({}, t.s, { posMode:'auto' }) : t.s, d = !auto && POS_D || t.compute(s); if(!d) return null; return id==='ob' ? mntObLayout(s, d) : d.box ? mntBoxLayout(id, d, s) : null; }catch(e){ return null; } }
function posKey(id, r, a){ return id==='tl' ? 'mnt' + r.toUpperCase() + 'P' + a : r + 'P' + a; }
function posObj(id){ return id==='tl' ? state : GT[id] ? GT[id].s : null; }
function posMode(id){ const o = posObj(id); return o ? (id==='tl' ? o.mntPosMode : o.posMode) : 'auto'; }
// in Set / drag mode: a driver with no position yet takes its stacked one, and every stored position is snapped to where the baffle lets it go
function posInit(id){ const o = posObj(id); if(!o || posMode(id)!=='custom') return false; let ch = false;
  const A = POS_ROLES.some(([r])=> !(o[posKey(id, r, 'X')] > POS_UNSET + 1)) ? posLayout(id, true) : null, L = posLayout(id, false), cen = (Lx, r)=>{ const g = Lx ? (Lx.all || Lx.front).filter(q=> q.kind==='drv' && posRole(q.who)===r) : []; return g.length ? [Math.round(g.reduce((a, q)=> a + q.x, 0)/g.length), Math.round(g.reduce((a, q)=> a + q.y, 0)/g.length)] : null; };
  POS_ROLES.forEach(([r])=>{ const kx = posKey(id, r, 'X'), ky = posKey(id, r, 'Y'); let c = null;
    if(!(o[kx] > POS_UNSET + 1)){ c = cen(A, r); } else { const at = cen(L, r); if(at && (Math.abs(at[0] - o[kx]) > 0.5 || Math.abs(at[1] - o[ky]) > 0.5)) c = at; }
    if(c){ o[kx] = c[0]; o[ky] = c[1]; ch = true; } });
  return ch; }
// ---- dragging a driver on the 3D model ----
var DRV_TAG = null; const DRG = { on:false };
function drvDragCtx(){ const id = window.appTab; if(id==='tl') return typeof renderer!=='undefined' && renderer && group ? { id, cam:camera, ctl:controls, root:group, el:renderer.domElement } : null;
  const t = GT[id]; if(!t || !['sealed','ported','ob'].includes(id) || !t.group || typeof gRen==='undefined' || !gRen) return null; return { id, cam:gCam, ctl:gCtl, root:t.group, el:gRen.domElement, t }; }
function drvRay(ctx, e){ const r = ctx.el.getBoundingClientRect(), v = new THREE.Vector2(((e.clientX - r.left)/r.width)*2 - 1, -((e.clientY - r.top)/r.height)*2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, ctx.cam); return rc; }
function drvHit(ctx, e){ const hs = drvRay(ctx, e).intersectObject(ctx.root, true); return hs.find(q=> q.object.userData && q.object.userData.drvDrag && q.object.userData.drvDrag.role) || null; }
function posDragTo(id, r, x, y){ const o = posObj(id); if(!o) return;
  if(posMode(id)!=='custom'){ if(id==='tl') state.mntPosMode = 'custom'; else o.posMode = 'custom'; posInit(id); }
  o[posKey(id, r, 'X')] = x; o[posKey(id, r, 'Y')] = y;
  if(id==='tl'){ refresh(); try{ tlMntSync(); }catch(e){} } else { const t = GT[id]; gRefresh(t); gDraw(t); } }
function posDragDone(id){ if(id==='tl'){ posInit('tl'); refresh(); try{ tlMntSync(); }catch(e){} return; } const t = GT[id]; posInit(id); t.lastFix = null; gChanged(t); gDraw(t); }
document.addEventListener('pointerdown', e=>{ if(!APP.edit3d) return; const ctx = drvDragCtx(); if(!ctx || e.target!==ctx.el || e.button!==0) return; if(DRG.on) return; const h = drvHit(ctx, e); if(!h) return;
  const tag = h.object.userData.drvDrag, at = lsdApart.centre(ctx.id, tag.role) || [tag.x, tag.y]; let fr = h.object.parent, gz = h.object; while(gz && !(gz.userData && gz.userData.drvGizmo)) gz = gz.parent; if(gz) fr = gz.parent; /* v0.392 a blue handle drags in the box's own frame */ fr.updateMatrixWorld(true); const m = fr.matrixWorld.clone(), inv = m.clone().invert(), lp = h.point.clone().applyMatrix4(inv);
  Object.assign(DRG, { on:true, pid:e.pointerId, ctx, m, inv, z:lp.z, dx:lp.x - at[0], dy:lp.y - at[1], role:tag.role, moved:false, next:null, x0:Math.round(at[0]), y0:Math.round(at[1]), lock:null }); if(window.lsdMove) lsdMove.pick(tag.role); ctx.ctl.enabled = false; ctx.el.style.cursor = 'grabbing';
  try{ ctx.el.setPointerCapture(e.pointerId); }catch(er){} e.preventDefault(); e.stopPropagation(); }, true);
document.addEventListener('pointermove', e=>{ if(DRG.dmv) return;
  if(!DRG.on){ if(!APP.edit3d) return; const ctx = drvDragCtx(); if(!ctx || e.target!==ctx.el || e.buttons) return; if(DRG.hov) return; DRG.hov = requestAnimationFrame(()=>{ DRG.hov = 0; try{ ctx.el.style.cursor = drvHit(ctx, e) ? 'grab' : ''; }catch(er){} }); return; }
  if(e.pointerId!==DRG.pid) return;
  const n = new THREE.Vector3(0, 0, 1).transformDirection(DRG.m), p0 = new THREE.Vector3(0, 0, DRG.z).applyMatrix4(DRG.m), pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, p0), hit = new THREE.Vector3();
  if(!drvRay(DRG.ctx, e).ray.intersectPlane(pl, hit)) return; const lp = hit.applyMatrix4(DRG.inv); let nx = Math.round(lp.x - DRG.dx), ny = Math.round(lp.y - DRG.dy);
  if(e.shiftKey){ if(!DRG.lock && Math.hypot(nx - DRG.x0, ny - DRG.y0) > 3) DRG.lock = Math.abs(nx - DRG.x0) > Math.abs(ny - DRG.y0) ? 'x' : 'y'; if(DRG.lock==='x') ny = DRG.y0; else if(DRG.lock==='y') nx = DRG.x0; } else DRG.lock = null;   // v0.392 Shift: across only or up and down only
  if(window.lsdMove){ [nx, ny] = lsdMove.snap(nx, ny, e.ctrlKey, DRG.role); lsdMove.want = [nx, ny]; } DRG.next = [nx, ny];   // v0.392 clicks onto the centre line
  if(!DRG.raf) DRG.raf = requestAnimationFrame(()=>{ DRG.raf = 0; if(!DRG.on || !DRG.next) return; posDragTo(DRG.ctx.id, DRG.role, DRG.next[0], DRG.next[1]); DRG.moved = true; });
  e.preventDefault(); e.stopPropagation(); }, true);
['pointerup','pointercancel'].forEach(n=> document.addEventListener(n, e=>{ if(!DRG.on || DRG.dmv || e.pointerId!==DRG.pid) return; DRG.on = false; const ctx = DRG.ctx; ctx.ctl.enabled = true; ctx.el.style.cursor = '';
  if(DRG.next && !DRG.moved){ posDragTo(ctx.id, DRG.role, DRG.next[0], DRG.next[1]); DRG.moved = true; } if(DRG.moved) posDragDone(ctx.id); if(window.lsdMove){ lsdMove.want = null; lsdMove.place(true); } e.stopPropagation(); }, true));

// ---- v3.64 which panel each driver goes on (Sealed and Ported, rectangular boxes): front, a side or the back ----
var FACE_OPTS = [['front','Front'],['left','Left side'],['right','Right side'],['back','Back']];
var FACE_DEF = Object.assign({}, ...POS_ROLES.map(([r])=> ({ [r+'Face']:'front' })));
var FACE_FIELDS = [{ k:'_facehd', t:'hd', l:'Which panel', tip:'Front, a side or the back, for each driver (every box shape). A driver on a side is heard 90° off axis and one on the back faces away, so its treble falls away above the frequency where its cone is as big as the sound wave (ka = 1); the Crossover tab includes that loss. On a side, "across" in Driver positions runs from the middle of the side towards the front.' }].concat(
  POS_ROLES.map(([r, nm])=> ({ k:r+'Face', t:'seg', l:nm + ' on', o:FACE_OPTS, show:s=> posHas(r) })));
// v3.68 the TL: front or a side for every driver; the tweeter and midranges also the back (the back panel is not over the first lane)
var TL_FACE_FIELDS = [{ k:'_facehd', t:'hd', l:'Which panel', tip:'Side woofers sit over the first lane' }].concat(
  POS_ROLES.map(([r, nm])=> ({ k:r+'Face', t:'seg', l:nm + ' on', o:(r==='w' || r==='b') ? FACE_OPTS.filter(q=> q[0]!=='back') : FACE_OPTS, show:s=> posHas(r) })));
// v3.68 the open baffle: each driver mounted from the front or from behind (the same panel, the hole and pocket from the other face)
var OB_FACE_FIELDS = [{ k:'_facehd', t:'hd', l:'Mounted from', tip:'A driver mounted from behind sits on the back face of the baffle, facing backwards. An open baffle radiates both ways, so a woofer or midrange mounted from behind sounds the same but inverted in front (the Crossover tab includes the flip; swapping its wires puts it back in phase). A tweeter mounted from behind faces away from you, so its treble falls away; the Crossover tab includes that too. Its flush pocket is cut in the back face.' }].concat(
  POS_ROLES.map(([r, nm])=> ({ k:r+'Face', t:'seg', l:nm, o:[['front','Front'],['back','Behind']], show:s=> posHas(r) })));
function faceName(f){ return ({ left:'left side', right:'right side', back:'back', bottom:'bottom', fb:'front and back', lr:'two sides' })[f] || 'front'; }
// ka = 1: above this the piston beams, so a driver heard from 90° or behind loses its treble
function faceKa1(o){ const a = o.tw ? (o.dome || 26)/2 : (o.cut || o.od || 100)*0.4; return PC.C0/(2*Math.PI*a/1000); }
// the off-axis response the crossover hears: a piston at 90° (2·J1(ka)/ka), and from the back also the box's shadow (a first-order fall above the baffle step)
function xoDir(p){ try{ const spk = FLOW.spk, r = { w:'w', w2:'b', m:'m', u:'u', t:'t' }[p]; let face = 'front', W = 0.25, sdW = 100, ob = false;   // v3.68 every box shape, the TL and the open baffle
    if(spk==='sealed' || spk==='ported'){ const T = GT[spk], s = T.s; face = s[r + 'Face'] || 'front'; W = T.d && T.d.box ? (T.d.box.WF || T.d.box.W)/1000 : 0.25; sdW = +s.Sd || 100; }
    else if(spk==='tl'){ face = state['mnt' + r.toUpperCase() + 'Face'] || 'front'; if((r==='w' || r==='b') && face==='back') face = 'front'; W = (computeDesign(state).wext || 250)/1000; sdW = state.sdCm2 > 0 ? state.sdCm2 : Math.PI*Math.pow(0.8*(state.dia || 165)/2, 2)/100; }
    else if(spk==='ob'){ const s = GT.ob.s; face = s[r + 'Face']==='back' ? 'back' : 'front'; W = (+s.W || 500)/1000; sdW = +s.Sd || 100; ob = true; }
    else return null;
    if(face==='front') return null; if(ob && p!=='t') return ()=> [-1, 0];   // an open-baffle (dipole) driver mounted from behind: the same both ways, but inverted in front
    const X = GT.xo.s;
    const a = p==='t' ? (X.tDome || 26)/2000 : p==='w' ? Math.sqrt(sdW/1e4/Math.PI) : ((p==='m' ? X.mOD : X.uOD) || 100)*0.35/1000, fbs = 115/Math.max(0.05, W);
    return f=>{ const x = 2*Math.PI*f/PC.C0*a, h = x < 1e-3 ? 1 : 2*PC.J1(x)/x; return face==='back' ? cMul([h, 0], cDiv([1, 0], [1, f/fbs])) : [h, 0]; }; }catch(e){ return null; } }
// faces and clamps for a box layout's drivers, before the ports and passive radiators go on
function mntFaces(out, s, b, t){ const rect = !(b.shape && b.shape!=='rect');   // v3.68 every box shape
  out.forEach(o=>{ let f = s[posRole(o.who) + 'Face'] || 'front'; if(!['front','left','right','back'].includes(f)) f = 'front'; o.face = f; if(f==='left' || f==='right') o.x = 0; });
  const pw0 = b.wF || b.w, Bf = { x0:-pw0/2 + POS_MARGIN, x1:pw0/2 - POS_MARGIN, y0:t + POS_MARGIN, y1:b.H - t - POS_MARGIN }, Bs = { x0:-b.D/2 + t + POS_MARGIN, x1:b.D/2 - t - POS_MARGIN, y0:Bf.y0, y1:Bf.y1 }, Bb = Object.assign({}, Bf, { x0:-b.w/2 + POS_MARGIN, x1:b.w/2 - POS_MARGIN });
  ['front','back','left','right'].forEach(F=>{ const g = out.filter(o=> o.face===F); if(!g.length) return; if(rect || F==='front'){ mntPlace(g, s, F==='front' ? Bf : F==='back' ? Bb : Bs); return; }
    const sf = shpFace(b, t, F); if(!sf) return; if(s.posMode!=='custom') g.forEach(o=>{ const sp = polySpan(sf.poly, o.y); if(sp) o.x = (sp[0] + sp[1])/2; });   // v3.68 centred on the panel at the driver's height
    const xs = sf.poly.map(q=> q[0]), ys = sf.poly.map(q=> q[1]); mntPlace(g, s, { x0:Math.min(...xs) + POS_MARGIN, x1:Math.max(...xs) - POS_MARGIN, y0:Math.min(...ys) + POS_MARGIN, y1:Math.max(...ys) - POS_MARGIN }); }); }
// split a layout's list by panel; the side panels' own coordinates and checks
function mntSplit(out, backs, warn, b, t, clr){ const left = out.filter(o=> o.face==='left'), right = out.filter(o=> o.face==='right'), bk = out.filter(o=> o.face==='back'), all = out.slice();
  out.splice(0, out.length, ...out.filter(o=> !o.face || o.face==='front')); bk.forEach(o=> backs.unshift(o));
  const R = o=> Math.max(o.cut, o.od > 0 ? o.od + clr : 0)/2;
  [[left, 'left side'], [right, 'right side']].forEach(([L, nm])=>{ L.forEach(o=>{ o.px = o.x + b.D/2; o.py = o.y - t; o.R = R(o); if((!b.shape || b.shape==='rect') && (Math.abs(o.x) + o.R > b.D/2 - t - 3 || o.py - o.R < 3 || o.py + o.R > b.h - 3)) warn.push(`The ${o.who.toLowerCase()} (Ø${gFix(o.R*2, 0)} mm with its flange) runs off the ${nm} (${gFix(b.D - 2*t, 0)} mm between the front and back panels).`); });
    for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++) if(Math.hypot(L[i].x - L[j].x, L[i].y - L[j].y) < L[i].R + L[j].R - 0.5) warn.push(`The ${L[i].who.toLowerCase()} and the ${L[j].who.toLowerCase()} cut-outs overlap on the ${nm}.`); });
  all.filter(o=> o.kind==='drv' && o.face && o.face!=='front').forEach(o=>{ const f = faceKa1(o); warn.push(`The ${o.who.toLowerCase()} is on the ${faceName(o.face)}: you hear it ${o.face==='back' ? 'from behind' : '90° off axis'}, so its output falls away above about ${f >= 1000 ? gFix(f/1000, 1) + ' kHz' : gFix(f, 0) + ' Hz'} (where its cone is as big as the sound wave). The Crossover tab's response includes it.`); });
  return { left, right, all }; }
function mntBkCheck(backs, warn, b){ if(b) backs.forEach(o=>{ if(o.rect) return; if(Math.abs(o.x) + o.R > b.w/2 - 3 || o.py - o.R < 3 || o.py + o.R > b.h - 3) warn.push(`The ${o.who.toLowerCase()} (Ø${gFix(o.R*2, 0)} mm) runs off the back panel (${gFix(b.w, 0)} × ${gFix(b.h, 0)} mm between the other panels).`); });
   for(let i=0;i<backs.length;i++) for(let j=i+1;j<backs.length;j++){ const a = backs[i], c = backs[j]; if(a.kind==='term' && c.kind==='term') continue; if(Math.hypot(a.x - c.x, a.y - c.y) < a.R + c.R - 0.5) warn.push(`The ${a.who.toLowerCase()} and the ${c.who.toLowerCase()} overlap on the back panel.`); } }
// one driver or passive radiator, facing +z in g's frame
function mntDrawOne(g, o, zF){ if(o.m) return lsdMouth.draw(g, o, zF); const zf = o.depth > 0 && o.od > 0 ? zF - o.depth : zF;
  if(o.kind==='pr') return gPR(g, o.od, o.x, o.y, zf + 4);
  if(o.kind==='port') return gPortTube(g, o, zF, o.len);
  DRV_TAG = { role:posRole(o.who), x:o.x, y:o.y, who:o.who }; try{ if(o.tw) gTweeter(g, o.od, o.dome || 26, o.x, o.y, zf + Math.max(2, o.depth || 3), o.depth || 3); else gDriver(g, o.od, o.x, o.y, zF, o); } finally{ DRV_TAG = null; } }
function mntDrawFaced(g, L){ if(!L.hw || L.shaped) return; const one = (list, rot, z)=> (list || []).forEach(o=>{ if(!['drv','pr','port'].includes(o.kind)) return; const sub = new THREE.Group(); sub.rotation.y = rot; g.add(sub); mntDrawOne(sub, o, z); });
  one(L.left, -Math.PI/2, L.hw); one(L.right, Math.PI/2, L.hw); one(L.back, Math.PI, L.hd); }
// a passive radiator: a surround and a flat diaphragm, no magnet
function gPR(g, od, x, y, z){ if(APP.showDrv===false) return; const r = od/2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r*0.9, r*0.07, 12, 48), new THREE.MeshStandardMaterial({ color:0x2a2d33, roughness:0.6 })); ring.position.set(x, y, z); g.add(ring);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r*0.83, 48), new THREE.MeshStandardMaterial({ color:0x8d939b, roughness:0.45, metalness:0.3, side:THREE.DoubleSide })); disc.position.set(x, y, z + 1); g.add(disc);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(r*0.3, 32), new THREE.MeshStandardMaterial({ color:0x6f757d, roughness:0.5, side:THREE.DoubleSide })); cap.position.set(x, y, z + 1.6); g.add(cap); [ring, disc, cap].forEach(drvFront); }

// ---- v3.64 passive radiators (Ported: Port type → Passive radiator) ----
function prNotes(d, s, n){ const p = d.pr, nm = s.prName || 'the passive radiator', pl = p.N > 1;
  if(p.need < -0.05) n.push(['warn', `${p.N > 1 ? p.N + ' × ' : ''}${nm} ${pl ? 'are' : 'is'} too heavy to tune ${gFix(s.Vb, 1)} L to ${gFix(s.Fb, 1)} Hz: with no added mass ${pl ? 'they tune' : 'it tunes'} to ${gFix(p.Fb, 1)} Hz. A bigger box, ${pl ? 'another' : 'a second'} passive radiator or a lighter one reaches ${gFix(s.Fb, 0)} Hz.`, [`Tune to ${gFix(p.Fb, 1)} Hz`, o=>{ o.Fb = Math.floor(p.Fb*2)/2; }], p.N < 4 ? [`Use ${p.N + 1} passive radiators`, o=>{ o.prN = p.N + 1; }] : null]);
  else n.push(['', `Tuned to ${gFix(p.Fb, 1)} Hz: add ${gFix(p.add, 1)} g to ${pl ? 'each of the ' + p.N + ' passive radiators' : 'the passive radiator'} (${gFix(p.M0*1000, 1)} g → ${gFix(p.M*1000, 1)} g). Glue the mass to the centre of the diaphragm, front or back, spread evenly.`]);
  n.push(['', `The passive radiator's own resonance with the added mass is Fp = ${gFix(p.Fp, 1)} Hz (${gFix(p.Fs0, 1)} Hz as supplied): the output has a notch there, and below it falls away faster than a port's (the suspension stops the PR moving the air).`]);
  if(p.x.frac > 1) n.push([p.x.frac > 1.5 ? 'bad' : 'warn', `At ${gFix(d.L.P, 0)} W each passive radiator moves ${gFix(p.x.x, 1)} mm at ${gFix(p.x.f, 0)} Hz, past its Xmax ${s.prXmax} mm.`, p.N < 4 ? [`Use ${p.N + 1} passive radiators`, o=>{ o.prN = p.N + 1; }] : null]);
  if(p.vdRatio < 2) n.push([p.vdRatio < 1.5 ? 'warn' : '', `The passive radiator${pl ? 's displace' : ' displaces'} ${gFix(p.vdRatio, 1)} × the woofer's air (Sd × Xmax: ${gFix(p.Vd, 0)} cm³ against ${gFix(s.Sd*s.Xmax/10, 0)} cm³). Two to three times is the usual aim so the PR runs out of travel after the woofer does.`, p.vdRatio < 2 && p.N < 4 ? [`Use ${p.N + 1} passive radiators`, o=>{ o.prN = p.N + 1; }] : null]);
  else n.push(['', `The passive radiator${pl ? 's displace' : ' displaces'} ${gFix(p.vdRatio, 1)} × the woofer's air (Sd × Xmax), so ${pl ? 'they keep' : 'it keeps'} up with the woofer.`]);
  if(p.sdRatio < 1) n.push(['warn', `The passive radiator area (${gFix(p.N*s.prSd, 0)} cm²) is smaller than the woofer's (${gFix(s.Sd, 0)} cm²): it has to move further than the woofer at tuning. Aim for 1.5–2 ×.`]); }
function prMaths(d, s){ const p = d.pr, f = v=> gFix(v, 3);
  return `<div class="mth"><h4>Passive radiator (v3.64)</h4><div class="formula">N = ${p.N},  Sp = ${gFix(s.prSd, 0)} cm²,  Mms = ${gFix(s.prMms, 1)} g,  Cms = ${gFix(s.prCms, 3)} mm/N,  Qms = ${s.prQms}
Cab = Vb/(ρc²) = ${f(1e9*(s.Vb/1000/(PC.RHO*PC.C0*PC.C0)))}×10⁻⁹ m⁵/N,   Cap = N·Cms·Sp² = ${f(1e9*p.Cap)}×10⁻⁹ m⁵/N
Map = M/(N·Sp²) = ${gFix(p.Map, 1)} kg/m⁴,   Rap = √(Mms/Cms)/(Qms·N·Sp²) = ${gFix(p.Rap, 0)} Pa·s/m³
Zp = Rap + jωMap + 1/(jωCap)        (in place of the port's Rap + jωMap)
Fb = √((1/Cab + 1/Cap)/Map)/2π = ${gFix(p.Fb, 2)} Hz
M for ${gFix(s.Fb, 1)} Hz = (1/Cab + 1/Cap)/(2πFb)² · N·Sp² = ${gFix(p.M0*1000 + p.need, 1)} g  →  add ${gFix(p.add, 1)} g each
Fp = 1/(2π√(M·Cms)) = ${gFix(p.Fp, 2)} Hz   (the notch: Zp = Rap there, so the PR and cone outputs nearly cancel)
x(PR) = √2·|Up|·√P/(N·Sp·ω) = ${gFix(p.x.x, 2)} mm peak at ${gFix(p.x.f, 0)} Hz  (Xmax ${s.prXmax} mm)
Vd ratio = N·Sp·Xmax(PR)/(Sd·Xmax) = ${gFix(p.vdRatio, 2)}</div><p>The response is the same circuit as the port (cone, box with leakage QL, vent branch), read at 1 W and set against the driver's own level above resonance (ρ·e·Bl·Sd/(2π·Re·Mms)), so it reads like the port's Thiele / Small curve. With a very soft suspension (Cms → ∞) the passive radiator is exactly a port of the same mass.</p></div>`; }
// Each PR is a mass Mms on a suspension Cms with losses Qms; N of them in parallel make the vent branch Zp = Rap + jωMap + 1/(jωCap).
// The box (Cab) and the PR mass tune to Fb: ωb² = (1/Cab + 1/Cap)/Map, so the mass to add for a target Fb is Map·N·Sp² − Mms.
// The PR's own resonance Fp = 1/(2π√(M·Cms)) is a zero of the output: a notch there, and below it the output falls faster than a port's.
var PT_DEF = { ptFace:'front', ptY:0, ptX:0 };   // v0.434 where a round port sits
var PR_DEF = { prName:'SB Acoustics SB16PFCR-00', prN:1, prSd:124, prMms:38, prCms:1.4, prQms:4.4, prXmax:10, prFrameD:176, prCut:144.5, prBcd:165, prNH:4, prHD:4.3, prFace:'front' };
var PR_FIELDS = [{ k:'_prhd', t:'hd', l:'Passive radiator', show:s=> s.pType==='pr', tip:'A cone with no motor, in place of a port' },
  { k:'prN', t:'seg', l:'Number of passive radiators', o:[[1,'1'],[2,'2'],[3,'3'],[4,'4']], show:s=> s.pType==='pr' },
  { k:'prSd', t:'num', l:'PR cone area S<sub>d</sub>', u:'cm²', min:10, max:3000, step:1, show:s=> s.pType==='pr' },
  { k:'prMms', t:'num', l:'PR moving mass M<sub>ms</sub> (as supplied)', u:'g', min:1, max:3000, step:0.5, show:s=> s.pType==='pr' },
  { k:'prCms', t:'num', l:'PR compliance C<sub>ms</sub>', u:'mm/N', min:0.01, max:50, step:0.01, show:s=> s.pType==='pr' },
  { k:'prQms', t:'num', l:'PR mechanical Q<sub>ms</sub>', min:0.5, max:50, step:0.1, show:s=> s.pType==='pr' },
  { k:'prXmax', t:'num', l:'PR X<sub>max</sub> (one way)', u:'mm', min:1, max:60, step:0.5, show:s=> s.pType==='pr' },
  { k:'prFace', t:'seg', l:'Passive radiators on', o:FACE_OPTS, show:s=> s.pType==='pr' },
  { k:'prFrameD', t:'num', l:'PR frame diameter', u:'mm', min:30, max:600, step:0.5, show:s=> s.pType==='pr' },
  { k:'prCut', t:'num', l:'PR cut-out', u:'mm', min:20, max:600, step:0.5, show:s=> s.pType==='pr' }];
function prModel(s, Cab, Fb){ const N = Math.max(1, Math.round(+s.prN || 1)), Sp = (+s.prSd || 100)/1e4, M0 = (+s.prMms || 30)/1000, Cms = (+s.prCms || 1)/1000, Q = Math.max(0.5, +s.prQms || 5);
  const Rms = Math.sqrt(M0/Cms)/Q, Cap = N*Cms*Sp*Sp, wT = 2*Math.PI*Fb, Mneed = (1/Cab + 1/Cap)/(wT*wT)*N*Sp*Sp, M = Math.max(M0, Mneed), Map = M/(N*Sp*Sp), Rap = Rms/(N*Sp*Sp);
  const FbA = Math.sqrt((1/Cab + 1/Cap)/Map)/(2*Math.PI), Fp = 1/(2*Math.PI*Math.sqrt(M*Cms));
  return { N, Sp, M0, M, Cms, Cap, Map, Rap, Rms, add:(M - M0)*1000, need:(Mneed - M0)*1000, Fb:FbA, Fmax:Math.sqrt((1/Cab + 1/Cap)*N*Sp*Sp/M0)/(2*Math.PI), Fp, Fs0:1/(2*Math.PI*Math.sqrt(M0*Cms)),
    Vd:N*(+s.prSd)*(+s.prXmax)/10, z:f=>{ const w = 2*Math.PI*f; return [Rap, w*Map - 1/(w*Cap)]; } }; }
// the circuit's response at 1 W, relative to the driver's own mass-controlled level (flat above Fs), so it reads like the Thiele / Small curve
function prCurve(L, s){ const D = L.D, e1 = Math.sqrt(s.Re), ref = PC.spl([PC.RHO*e1*D.Bl*D.Sd/(2*Math.PI*D.Re*D.Mms), 0]), mp = {}; L.rows.forEach(r=>{ mp[r.f] = r.spl1 - ref; }); return f=> mp[f]; }
// how far each passive radiator moves at the drive power (peak, 20–300 Hz)
function prExc(L, pr, s){ let best = { x:0, f:0 }; L.rows.forEach(r=>{ if(r.f < 20 || r.f > 300) return; const x = Math.SQRT2*r.Up*Math.sqrt(L.P)/(pr.N*pr.Sp*2*Math.PI*r.f)*1000; if(x > best.x) best = { x, f:r.f }; }); return Object.assign(best, { frac:s.prXmax > 0 ? best.x/s.prXmax : NaN }); }
// Library → Use on a passive radiator: it becomes the Ported tab's passive radiator
function prUse(r){ const t = GT.ported; if(!t) return 'No Ported tab.'; const s = t.s, nm = [r.brand, r.model].filter(Boolean).join(' ') || r.name || 'Passive radiator';
  const Sd = +r.Sd || 0; if(!(Sd > 0)) return 'This passive radiator has no cone area (Sd), so it cannot tune a box: add Sd to it first.';
  let Cms = +r.Cms || 0, Mms = +r.Mms || 0; const Vas = +r.Vas || 0, Fs = +r.Fs || 0;
  if(!(Cms > 0) && Vas > 0) Cms = Vas/1000/(PC.RHO*PC.C0*PC.C0*Math.pow(Sd/1e4, 2))*1000;
  if(!(Mms > 0) && Fs > 0 && Cms > 0) Mms = 1000/(Math.pow(2*Math.PI*Fs, 2)*Cms/1000);
  if(!(Cms > 0) && Fs > 0 && Mms > 0) Cms = 1000/(Math.pow(2*Math.PI*Fs, 2)*Mms/1000);
  if(!(Mms > 0 && Cms > 0)) return 'This passive radiator needs its moving mass (Mms) and either Cms, Vas or Fs.';
  Object.assign(s, { pType:'pr', prName:nm, prSd:Sd, prMms:+Mms.toFixed(1), prCms:+Cms.toFixed(3), prQms:+r.Qms > 0 ? +r.Qms : 5, prXmax:+(r.Xmax || r.Xmech || 10) });
  if(r.frameD > 0) s.prFrameD = +r.frameD; if(r.cutout > 0) s.prCut = +r.cutout; if(r.bcd > 0) s.prBcd = +r.bcd; if(r.nH > 0) s.prNH = +r.nH; if(r.hD > 0) s.prHD = +r.hD;
  try{ if(FLOW.spk!=='ported') flowType('ported'); }catch(e){} try{ gRefresh(t); gChanged(t); }catch(e){}
  const d = t.d, pr = d && d.pr; return pr ? `${nm} is now the passive radiator on the Ported tab: ${pr.N} × ${gFix(pr.M0*1000, 1)} g, tuned to ${gFix(pr.Fb, 1)} Hz` + (pr.add > 0.05 ? ` with ${gFix(pr.add, 1)} g added to each.` : '.') : nm + ' is now the passive radiator on the Ported tab.'; }
// ---- v3.65 the menu nests: the drivers sit under Speaker type (below the ways), and Material, Shape and Stuffing under the Enclosure.
// The sections stay siblings in the pane (so every tool that walks the menu still finds them); a nested one is indented under its parent,
// folds away with its parent (a nested one opened on its own still shows).
var FLOW_DRV_T = /^(Driver|Woofer|Bass woofer|Midrange|Upper midrange|Tweeter)$/, FLOW_ENC_SUB = ['Shape','Material','Stuffing','Bracing'];   // v3.75 the box shape first
function flowSecT(x){ return !x || !x.matches || !x.matches('section.grp') ? '' : x.classList.contains('flow-link') ? x.dataset.title : x.dataset.flow==='mat' ? 'Material' : flowTitle(x); }
// v3.86 the drivers' settings follow the Drivers, top to bottom list (the woofers last)
function flowDrvRole(x){ const T = flowSecT(x), R = { 'Tweeter':'t', 'Upper midrange':'u', 'Midrange':'m' }[T]; return R || (T==='Bass woofer' ? 'b' : flowIsDrv(x) ? 'w' : ''); }
function flowDrvRank(x){ const R = flowDrvRole(x), o = drvOrderGet(); return R==='b' ? o.indexOf('w') + 0.5 : R ? o.indexOf(R) : 10; }
function flowNest(all, shown){ const out = all.slice(), live = new Set(shown || all);
  out.forEach(x=>{ if(x && x.classList){ x.classList.remove('flow-sub'); delete x.dataset.par; delete x.dataset.pid; } });
  const type = out.find(x=> x && x.dataset && x.dataset.flow==='type');
  const pane = type && type.parentElement; if(pane && !pane._nestObs && typeof FLOW_NEST_OBS!=='undefined' && FLOW_NEST_OBS){ pane._nestObs = 1; FLOW_NEST_OBS.observe(pane, { subtree:true, attributes:true, attributeFilter:['class'] }); }
  if(type){ type.dataset.pid = 'type'; const ds = out.filter(x=> x!==type && live.has(x) && FLOW_DRV_T.test(flowSecT(x))); ds.forEach(x=> out.splice(out.indexOf(x), 1)); ds.sort((a, b)=> flowDrvRank(a) - flowDrvRank(b)); out.splice(out.indexOf(type) + 1, 0, ...ds); ds.forEach(x=>{ x.classList.add('flow-sub'); x.dataset.par = 'type'; }); }
  uiRankSort(out, FLOW.spk); if(type){ const loc = pane && pane.querySelector(':scope > section[data-flow="loc"]'), up = [out.find(x=> x!==type && live.has(x) && flowSecT(x)==='Shape'), loc].filter(Boolean); up.forEach(x=>{ if(out.includes(x)) out.splice(out.indexOf(x), 1); }); out.splice(out.indexOf(type) + 1, 0, ...up); }   // v0.535 Shape and Speaker location sit under the type
    // v3.80 the sections stand side by side in a logical order (no longer nested under the Enclosure)
  return out; }
function flowNestOpen(ms){ ms.forEach(m=>{ const x = m.target; if(!x.classList || !x.dataset || !x.dataset.pid || !x.classList.contains('collapsed')) return; if(x.dataset.pid==='type' && document.body.classList.contains('ws')) return;   // v3.86 in the Type & Elements step the drivers stand on their own const sp = x.parentElement; if(!sp) return;
  sp.querySelectorAll(`:scope > section.flow-sub[data-par="${x.dataset.pid}"]:not(.collapsed)`).forEach(c=> c.classList.add('collapsed')); }); }   // folding a parent folds what is nested in it
var FLOW_NEST_OBS = new MutationObserver(flowNestOpen);

