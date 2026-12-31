// ===============================================================
// v3.47 FLOW: one left menu in the order a speaker is built.
// Speaker type (kind + ways) -> Woofer / Midrange / Tweeter -> Material -> Shape and enclosure -> Crossover -> Room -> Cut list, Display, Checks -> Optimise.
// Each design still lives in its own pane; the menu in the visible pane shows the other panes' sections as closed headings that switch the view when opened.
// ===============================================================
var FLOW = { spk:'sealed', ways:1, empty:false, ready:false, col:{ type:false, mat:true }, order:['t','u','m'], borrowed:[] };
const FLOW_LOW = ['fh', 'th', 'bp'];   // v0.523 bass types whose other drivers stand on top
var flowIsLow = id=> FLOW_LOW.includes(id || FLOW.spk);
{ let w = FLOW.ways; FLOW.home = ()=> w; Object.defineProperty(FLOW, 'ways', { enumerable:true, get:()=>{ try{ if(FLOW_LOW.includes(FLOW.spk)) return [1, 2, 3, 4].includes(+GT[FLOW.spk].s.nw) ? +GT[FLOW.spk].s.nw : 1; }catch(e){} return w; }, set:v=>{ w = v; } }); }
function flowPutWays(v){ if(flowIsLow()){ GT[FLOW.spk].s.nw = v; return; } FLOW.ways = v; try{ lsdLS.setItem('lsd-ways', String(v)); }catch(e){} }
const FLOW_SPK = ['sealed','ported','tl','print','ob','esl','planar','meh','th','fh','bp'];
const FLOW_XO = ['sealed','ported','tl','print','ob','fh','th','bp'];   // designs that take the passive crossover
const FLOW_TYPES = [['sealed','Sealed box'],['ported','Ported box'],['bp','Bandpass'],['tl','Transmission line'],['ob','Open baffle'],['esl','Electrostatic'],['planar','Planar'],['horn','Horn / waveguide'],['meh','Multi-entry horn'],['fh','Folded horn'],['th','Tapped horn']];
const FLOW_OFF = ['esl', 'planar'];   // v0.520 not ready yet: shown grey, a saved design of these types still opens
const FLOW_NAMES = { sealed:'Sealed box', ported:'Ported box', tl:'Transmission line', ob:'Open baffle', esl:'Electrostatic panel', planar:'Planar magnetic panel', horn:'Horn / waveguide', meh:'Multi-entry horn', th:'Tapped horn', fh:'Folded horn', bp:'Bandpass box' };
const FLOW_WAYS = [[1,'1-way'],[2,'2-way'],[2.5,'2.5-way'],[3,'3-way'],[3.5,'3.5-way'],[4,'4-way'],[5,'5-way']];   // v3.83 5-way: horns only
const FLOW_VIEW = { xo:'crossover', room:'room' };
function flowPane(tab){ const p = $('tab-' + tab); return p ? p.querySelector('.sidepane') : null; }
function flowName(){ const a = FLOW.spk; if(a==='print') return flowIsHorn() ? 'Horn / waveguide' : { sealed:'Sealed box', ported:'Ported box', tl:'Transmission line' }[encPrintType()] || 'Free shape'; return FLOW_NAMES[a] || a; }
function flowWaysOk(){ const a = FLOW.spk; return a==='meh' ? [2, 3] : (a==='esl' || a==='planar') ? [1] : flowIsLow(a) ? [1, 2, 3, 4] : [1, 2, 2.5, 3, 3.5, 4]; }
function flowWays(){ const a = FLOW.spk; return a==='meh' ? (meh.ways===2 ? 2 : 3) : (a==='esl' || a==='planar') ? 1 : FLOW.ways; }
function flowHasXo(){ return FLOW_XO.includes(FLOW.spk) && FLOW.ways > 1; }
function flowTitle(sec){ const h = sec.querySelector(':scope > h2'); if(!h) return ''; if(h.dataset.t) return h.dataset.t; return [...h.childNodes].filter(n=> n.nodeType===3).map(n=> n.textContent).join(' ').replace(/\s+/g, ' ').trim(); }
function flowSetTitle(sec, txt){ const h = sec.querySelector(':scope > h2'); if(!h) return; const n = [...h.childNodes].find(x=> x.nodeType===3 && x.textContent.trim()); if(n && n.textContent.trim()!==txt) n.textContent = n.textContent.replace(n.textContent.trim(), txt); }
const flowIsDrv = sec=> /^(Driver|Woofer)$/.test(flowTitle(sec)), flowIsTail = sec=> sec.classList.contains('g-chk') || /^(Build pack|Cut list|Parts list|Driver list|Crossover parts|General|3D print|Solver|Solver status|Graphics card|Graph|Processor|Amp|Display|Early reflections)$/.test(flowTitle(sec));
// the design sections of a pane in their original order (hidden ones left out)
function flowBody(tab){ const sp = flowPane(tab); if(!sp) return []; return [...new Set([...sp.querySelectorAll(':scope > section.grp')].concat(tab==='xo' ? (FLOW.borrowed || []) : []))].filter(x=> !x.dataset.flow && !(tab!=='xo' && x.dataset.borrow) && !x.classList.contains('flow-link') && !flowIsTail(x) && x.style.display!=='none' && !x.hidden).sort((a, b)=> (+a.dataset.fo) - (+b.dataset.fo)); }
// the whole menu, in build order, for the view that is showing
function flowEntries(view){ const spk = FLOW.spk, E = [], add = (tab, sec)=> E.push({ tab, sec, title:flowTitle(sec) });
  const body = flowBody(spk), xoOn = GT.xo && (flowHasXo() || view==='xo'), xb = xoOn ? flowBody('xo') : [], isDrvSec = x=> /^(Midrange|Upper midrange|Tweeter)$/.test(flowTitle(x));
  body.filter(flowIsDrv).forEach(x=> add(spk, x));
  xb.filter(isDrvSec).forEach(x=> add('xo', x));
  const mat = flowPane(spk).querySelector(':scope > section[data-flow="mat"]'); if(mat && !flowIsHorn()) E.push({ tab:spk, sec:mat, title:'Material' });
  body.filter(x=> !flowIsDrv(x)).sort((a, b)=> (spk==='tl' ? (flowTitle(b)==='Enclosure') - (flowTitle(a)==='Enclosure') : 0)).forEach(x=> add(spk, x));   // the TL's Enclosure holds its shape, so it follows Material
  xb.filter(x=> !isDrvSec(x)).forEach(x=> add('xo', x));
  if(view==='room') flowBody('room').forEach(x=> add('room', x)); else E.push({ tab:'room', sec:null, title:'Room' });
  return E; }
function flowLinkEl(e){ const s = document.createElement('section'); s.className = 'grp collapsed flow-link'; s.dataset.go = e.tab; s.dataset.title = e.title; if(e.title==='Room' || e.title==='Crossover') s.dataset.count = '1';
  const where = FLOW_VIEW[e.tab] || 'speaker';
  s.innerHTML = `<h2 data-col="1" role="button" tabindex="0" title="${escH(e.title)}: opens in the ${where} view"><span class="chev">▾</span>${escH(e.title)}</h2>`;
  const h = s.firstChild, go = ()=> flowGo(e.tab, e.title, s); h.addEventListener('click', go); h.addEventListener('keydown', ev=>{ if(ev.key==='Enter' || ev.key===' '){ ev.preventDefault(); go(); } });
  return s; }
function flowBuild(){ if(!FLOW.ready) return; const view = window.appTab, sp = flowPane(view); if(!sp) return; if(window.lsdListSecs) window.lsdListSecs(FLOW.spk);
  const lend = FLOW_XO.includes(view) && flowHasXo(); (FLOW.borrowed || []).slice().forEach(x=>{ if(!lend || x.parentElement!==sp || x.style.display==='none' || x.hidden) flowGiveBack(x); });   // v3.83
  const tS = GT[FLOW.spk]; if(tS && tS.pane) tS.sections.forEach((sc, i)=>{ if(sc.show){ const el = tS.pane.querySelector(`[data-gsec='${i}']:not([data-borrow])`); if(el){ const v = sc.show(tS.s) ? '' : 'none'; if(el.style.display!==v) el.style.display = v; } } });
  if(tS && tS.id!=='xo') GT.xo.sections.forEach((sc, i)=>{ if(sc.show){ const el = document.querySelector(`[data-gsec='${i}'][data-borrow='xo']`) || GT.xo.pane.querySelector(`[data-gsec='${i}']:not([data-borrow])`), v = sc.show(GT.xo.s) ? '' : 'none'; if(el && el.style.display!==v) el.style.display = v; } });   // v0.504 the crossover's own drivers too
  // v3.83 a section that follows the ways (Driver chambers) is right in every view
  // the bass driver is the Woofer once there is a crossover
  FLOW_XO.forEach(id=>{ const p = flowPane(id); if(!p) return; [...p.querySelectorAll(':scope > section.grp')].filter(x=> !x.classList.contains('flow-link') && flowIsDrv(x)).forEach(x=> flowSetTitle(x, id===FLOW.spk && flowHasXo() ? 'Woofer' : 'Driver')); });
  sp.querySelectorAll(':scope > section.flow-link').forEach(x=> x.remove());
  const E = flowEntries(view), isLend = e=> lend && e.tab==='xo' && !!e.sec && /^(Midrange|Upper midrange|Tweeter)$/.test(e.title);
  E.forEach(e=>{ if(isLend(e) && !e.sec.dataset.borrow){ e.sec.dataset.borrow = 'xo'; (FLOW.borrowed = FLOW.borrowed || []).push(e.sec); } });   // v3.83 lent to the Drivers step, so opening one no longer jumps to the crossover
  const real = new Set(E.filter(e=> (e.tab===view || isLend(e)) && e.sec).map(e=> e.sec));
  const order = [sp.querySelector(':scope > section[data-flow="type"]')].concat(E.map(e=> (e.tab===view || isLend(e)) && e.sec ? e.sec : flowLinkEl(e)));
  const rest = [...sp.querySelectorAll(':scope > section.grp')].filter(x=> !x.dataset.flow && !real.has(x)).sort((a, b)=> (a.classList.contains('g-chk') ? 1 : 0) - (b.classList.contains('g-chk') ? 1 : 0) || (+a.dataset.fo) - (+b.dataset.fo));
  // a Material section that is not part of this view's speaker (never the case in practice) stays out of the way at the end of the design sections
  const matHere = sp.querySelector(':scope > section[data-flow="mat"]'), all = flowNest(order.concat(matHere && !order.includes(matHere) ? [matHere] : []).concat(rest).concat([sp.querySelector(':scope > .optbox')]).filter(Boolean), order);   // v3.65 nested
  const cur = [...sp.children].filter(x=> all.includes(x)); if(cur.length!==all.length || cur.some((x, i)=> x!==all[i])) all.forEach(x=> sp.appendChild(x));
  if(matHere) matHere.style.display = (view===FLOW.spk && E.some(e=> e.sec===matHere)) ? '' : 'none';
  sp.dataset.fsig = flowVis(sp); flowTags(); mntSync();
  lsdStand.paint(); if(typeof tabBadges==='function') tabBadges(); }
// which design sections are showing: when a setting adds or removes a section, the menu is put back in order
function flowVis(sp){ return [...sp.querySelectorAll(':scope > section.grp[data-fo]')].sort((a, b)=> (+a.dataset.fo) - (+b.dataset.fo)).map(x=> x.style.display==='none' || x.hidden ? 0 : 1).join(''); }
// open a section that lives in another view: switch the view, open it, and keep the heading where the finger is
function flowGo(tab, title, from){ const y = from && from.isConnected ? from.getBoundingClientRect().top : null; setAppTab(tab);
  const sp = flowPane(tab); if(!sp) return; const sec = [...sp.querySelectorAll(':scope > section.grp')].find(x=> !x.classList.contains('flow-link') && flowTitle(x)===title); if(!sec) return;
  if(sec.dataset.flow) flowColSet(sec.dataset.flow, false); else if(sec.classList.contains('collapsed')) sec.querySelector('h2').click();
  if(y!=null) sp.scrollTop += sec.getBoundingClientRect().top - y; }
function flowColSet(key, closed){ FLOW.col[key] = !!closed; try{ lsdLS.setItem('lsd-flow-col', JSON.stringify(FLOW.col)); }catch(e){} document.querySelectorAll(`.sidepane > section[data-flow="${key}"]`).forEach(x=> x.classList.toggle('collapsed', !!closed)); }
function flowSay(){ const a = FLOW.spk, w = flowWays();   // v0.533 a few words, in the i of the heading
  return a==='fh' ? (GT.fh.s.load==='both' ? 'Short horn in front, folded horn behind' : GT.fh.s.load==='back' ? 'Driver heard directly, horn for the bass' : 'Subwoofer: add a low-pass')
    : a==='bp' || a==='th' ? 'Subwoofer: add a low-pass' : a==='meh' ? 'All drivers share one horn' : w===2.5 || w===3.5 ? 'Second woofer adds bass only' : ''; }
function flowSync(){ if(!FLOW.ready) return; const a = FLOW.spk, ty = a==='print' ? (flowIsHorn() ? 'horn' : encPrintType()) : a, w = flowWays(), ok = flowWaysOk(), view = window.appTab;
  document.querySelectorAll('.typesel button').forEach(b=>{ const on = b.dataset.sel===ty; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
  const isBox = ty==='sealed' || ty==='ported'; if(isBox && FLOW.boxKind!==ty){ FLOW.boxKind = ty; try{ lsdLS.setItem('lsd-boxkind', ty); }catch(e){} }   // v3.75 one Box type
  document.querySelectorAll('.boxkind').forEach(g=>{ g.hidden = !isBox; g.querySelectorAll('button').forEach(b=>{ const on = b.dataset.bk===ty; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); }); });
  document.querySelectorAll('.waysel button').forEach(b=>{ const v = +b.dataset.w, hid = a==='meh' ? v!==Math.round(v) : v===5; if(b.hidden!==hid) b.hidden = hid; b.classList.toggle('active', v===w); b.disabled = !ok.includes(v); b.title = ok.includes(v) ? '' : (a==='meh' ? 'Only 2-way and 3-way multi-entry horns are modelled so far' : flowIsLow(a) ? 'A baffle-step pair needs a flat front, which this type does not have' : 'A panel is one full-range driver'); });   // v3.83 a horn has whole ways
  document.querySelectorAll('.waysel').forEach(g=>{ try{ segSelOne(g); }catch(e){} });
  flowSayPaint();   // v0.388 with the auto-pick note in an i
  document.querySelectorAll('.matsel button').forEach(b=>{ const on = b.dataset.mat===(a==='print' ? 'print' : 'sheets'); b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
  { const horn = flowIsHorn(), P = { sealed:1, ported:1, tl:1, horn:1 };   // v0.535 one type menu: what can't be printed is faded, and says why
    document.querySelectorAll('.typesel button').forEach(b=>{ const k = b.dataset.sel, off = FLOW_OFF.includes(k), no = a==='print' && !horn && !P[k]; b.disabled = off || no; b.title = off ? 'Not ready yet' : no ? 'Sheets only' : ''; });
    document.querySelectorAll('.matsel button').forEach(b=>{ const no = b.dataset.mat==='print' ? a!=='print' && !P[a] : horn; b.disabled = no; b.title = no ? (horn ? 'Horns are Free shape only' : 'Sealed, ported and line only') : ''; }); }
  flowHornShapes();
  const hs = $('hsum'); if(hs) hs.innerHTML = `<b>${escH(flowName())}</b><i> &middot; </i><span>${w}-way</span>`; try{ drvOrderPaint(); }catch(e){} }
function flowType(ty){ const fromHorn = FLOW.spk==='print' && prtFam(GT.print.s)==='horn'; if(ty==='horn'){ if(FLOW.spk!=='print') FLOW.hornFrom = 'sheets'; else if(!fromHorn) FLOW.hornFrom = 'print'; if(window.appTab!=='print') setAppTab('print'); const s = GT.print.s; if(prtFam(s)!=='horn'){ s.shape = PRT_FAM[FLOW.hornShape]==='horn' ? FLOW.hornShape : 'os'; GT.print.first = true; GT.print.lastFix = null; gChanged(GT.print); } encSync(); return; }   // v3.55 horns and waveguides are their own type, built on the Free shape tab
  if(ENC_TYPES.includes(ty)){ if(fromHorn && FLOW.hornFrom!=='print'){ try{ lsdLS.setItem('lsd-enc-type', ty); }catch(e){} FLOW.hornShape = GT.print.s.shape; encSetPrint(ty); setAppTab(ty); encSync(); } else { encType(ty); if(fromHorn){ const P = GT.print; if(PRT_SZ[P.s.size]) prtSizeApply(P.s); P.first = true; gChanged(P); } } } else setAppTab(ty); if(ty==='ob') obEarFix(); }
function flowSetWays(w){ const a = FLOW.spk; if(!flowWaysOk().includes(w)) return; if(FLOW.empty){ FLOW.empty = false; try{ drvHandles(); }catch(e){} }   // v0.420 choosing the bands brings an emptied design back
  if(a==='meh'){ const b = $('tab-meh').querySelector(`[data-k="ways"] button[data-v="${w}"]`); if(b && meh.ways!==w) b.click(); flowSync(); flowBuild(); optPaint(); return; }
  flowPutWays(w); if(flowIsLow()) gChanged(GT[a]); if(GT.xo){ const x = GT.xo.s; if(w < 2) x.nT = 1; if(w < 3) x.nM = 1; if(w!==4) x.nU = 1; if(w < 2) x.ampW = x.ampT = false; if(w < 3) x.ampM = false; if(w!==4) x.ampU = false; if(w!==2.5 && w!==3.5) x.ampB = false; }
  if(a==='ob') obEarFix();   // v0.421 the tweeter stays at ear height when the bands change
  if(a==='print') prtSeqSync(GT.print.s);   // v0.388 the print's own driver list
  if(w > 1 && GT.xo){ const x = GT.xo.s, nw = w===4 ? 4 : w >= 3 ? 3 : 2, nh = w===2.5 || w===3.5; if(x.ways!==nw || !!x.half!==nh){ x.ways = nw; x.half = nh; GT.xo.lastFix = null; if(nw===4) xoOrder4(x); } flowLinkXo(); gChanged(GT.xo); }
  if(w===1 && window.appTab==='xo'){ setAppTab(a); return; }
  if(a==='tl'){ try{ refresh(); }catch(e){} }   // v3.83 the line's model shows the new drivers
  if(GT[window.appTab]) gSync(GT[window.appTab]); flowSync(); flowBuild(); optPaint(); }
// v0.420 the guide for removing drivers (sealed, ported, open baffle)
{ const X = GT.xo, n0 = X.notes; X.notes = (d, s)=>{ const n = n0(d, s); if(s===X.s) try{ xoLeNote(s, n); if(s.lineOld > 0 && !s.act && flowLinked() && FLOW.spk==='tl') n.push(['warn', `This line has ${Math.round(state.driverCount)} drivers. The crossover now counts them all, so the woofer load is ${+(+s.wRe).toFixed(2)} Ω and no longer ${+(+s.lineOld).toFixed(2)} Ω. The parts you set are kept as you saved them.`, ['Go back to fitted parts', o=>{ o.lineOld = 0; ['W', 'T', 'M', 'U'].forEach(K=>{ if(o['con' + K]==='custom') o['con' + K] = 'xo'; }); o.circ = ''; o.built = ''; o.adj = null; o.fitSig = ''; }], ['Keep mine', o=>{ o.lineOld = 0; }]]); }catch(e){ if(window.lsdLog) lsdLog('woofer Le', e); } return n; }; }
{ const xs = GT.xo.stats; GT.xo.stats = function(d, s){ setTimeout(()=>{ try{ xoInfoPaint(d); }catch(e){ if(window.lsdLog) lsdLog('crossover info', e); } }, 0); return xs.apply(this, arguments); };
  GT.xo.guide += '<ul><li><b>Driver row buttons in the Crossover step</b>: every driver, the woofer too, has the same row of buttons as under Type.</li><li><b>Impedance correction</b>: the Zobel is a resistor (Re) in series with a capacitor (Le ÷ Re²) across the woofer. The section shows the woofer\'s impedance at the crossover with and without it.</li><li><b>Baffle step</b>: the centre is about 115 ÷ baffle width in metres, in Hz. The three buttons set the coil and resistor for 3.5 dB, 6 dB or none; R = Re × (10^(dB/20) − 1) and L = R × √(Re ÷ (Re + R)) ÷ (2π f).</li></ul>'; }
['sealed','ported','ob'].forEach(id=>{ const T = GT[id]; if(T && typeof T.guide==='string') T.guide += '<ul><li><b>Driver row buttons</b> (v0.423): each driver row ends in one row of buttons. From the left: remove (×), duplicate, link, series, parallel, series-parallel, separate amp channel, and the move handle on the far right. <b>Duplicate</b> (v0.424) adds a copy of that driver in its own row below, up to 4 per band: it is on the front, in the box size, in the cut list and driver list, and in the crossover. Each copy gets its own copy of the filter, in parallel at the amplifier, so every copy lowers the impedance. The copies share the first one\'s settings and move with it. <b>Series</b> and <b>parallel</b> work on any band with two or more drivers: they put them on one shared filter (fewer parts); press the lit one again to go back to a filter each. × takes the copies away one at a time. In a 2.5 or 3.5-way, duplicating the woofer adds a woofer and its bass woofer. A faded button says why when you tap it.</li><li><b>Link</b> (v0.426): press the link button, tap the numbered boxes to join, then <b>Link</b> and pick the wiring. <b>Parallel</b>, <b>Series</b> and <b>Series-parallel</b> (four drivers: two pairs in series, the pairs in parallel, the impedance of one) put drivers of one kind on one shared filter. <b>Baffle step (.5)</b> turns half of the woofers into .5 drivers: each has its own row and a low-pass of its own, 1st or 2nd order, at the baffle step worked out from the front, and nothing else. A coloured dot beside the name marks each set; tap it to change the wiring or unlink.</li><li><b>Separate amp</b> (v0.426): the last button before the move handle gives that band its own amp channel. Its branch moves to its own amp in the crossover drawing and no longer loads the main amp. The filter stays between amp and driver, and both channels are taken to have the same gain. One band always stays on the main amp.</li><li><b>Removing drivers</b> (v0.420): every driver row under Type &amp; Elements has a × at the left of its button row. On a tweeter, upper mid or midrange it removes that band; the drivers left keep their own settings and fall into the standard slots. On the <b>woofer</b> of a 2, 3 or 4-way the lowest driver left becomes the box woofer: its own Fs, Qts, Qes and Re are used, its Vas is worked back from its sensitivity (the same relation the crossover uses), and its size and Xmax are estimates unless it is a Library driver, so pick the real driver in the Library. Removing the <b>last driver</b> empties the design: no model, graph or readouts. The <b>+ Add driver</b> row is always at the top of the driver list and opens the Library: a woofer fills the woofer slot, a tweeter or midrange adds its band (after a woofer is in), and in an empty design a woofer brings the design back. Choosing the Bands again also brings it back.</li></ul>'; });
// ---- the crossover's woofer comes from the speaker design ----
function flowWoofer(one){ const spk = FLOW.spk; if(!FLOW_XO.includes(spk)) return null; let o = null;
  if(spk==='tl'){ const L0 = window.tlLibDriver, L = L0 && Math.abs(L0.Fs - state.fs) <= 0.03*state.fs && Math.abs(L0.Qts - state.qts) <= 0.03*state.qts ? L0 : {};   // the Library driver only while the sliders still match it
    o = { Fs:+state.fs, Qts:+state.qts, Qes:L.Qes > 0 ? +L.Qes : 0, Re:L.Re > 0 ? +L.Re : 0, Le:L.Le > 0 ? +L.Le : 0, Vas:L.Vas > 0 ? +L.Vas : 0, Sd:+state.sdCm2 > 0 ? +state.sdCm2 : +L.Sd || 0, Xmax:+L.Xmax || 0, Pe:+L.Pe || 0, box:'free' }; if(L.Fs > 0) xoGapFill(o, L); try{ o.W = computeDesign(state).wext; }catch(e){}
    const N = Math.max(1, Math.round(state.driverCount || 1)); if(!one && (N > 1 || (GT.xo.s.wLk > 0 && GT.xo.s.wLk!==1))){ const k = wireK(state.driverWiring, N); if(!(L.Fs > 0)){ if(!(o.Re > 0)) o.Re = +state.tlRe || 0; if(!(o.Qes > 0)) o.Qes = +state.tlQes || 0; if(!(o.Vas > 0)) o.Vas = +state.tlVas || 0; } o.nG = N; o.wLk = k; o.Re *= k; o.Vas *= N; o.Sd *= N; o.Pe *= N; } }   // the line's drivers are one group in the line: one filter, all of them behind it. one = the figures of a single driver
  else { const t = GT[spk]; if(!t) return null; const s = xoGapFill(Object.assign({}, t.s), xoGapRec(t.s)), own = s.wire==='own' && drvXok() && s.Nd > 1, m = !own && s.Nd > 1 && (s.Vas > 0 || s.Re > 0) ? drvMulti(s) : s; o = { nW:own ? bandClamp(s.Nd) : 1, wLk:m===s ? 1 : wireK(s.wire, drvN(s)), SPL8:s.SPL8 || 0, nG:m.nCone || 1, Fs:+m.Fs, Qts:+m.Qts, Qes:+m.Qes || 0, Re:+m.Re || 0, Le:+s.Le || 0, Vas:+m.Vas || 0, Sd:+m.Sd || 0, Xmax:+m.Xmax || 0, Pe:+m.Pe || 0, box:spk==='sealed' ? 'sealed' : 'free' };
    const d = t.d; if(d && d.box && d.box.W > 0) o.W = d.box.W; else if(spk==='ob' && s.W > 0) o.W = s.W; }
  return o; }
// the woofer's coil inductance follows the driver, once per driver: a value set for this driver in the Library stays. A design saved before Le was kept says so (xoLeNote) and is left alone
// wLe is the value of one driver, as on its datasheet. xoDrvM applies the wiring (wLk), once: two in series count double, two in parallel half
// v0.511 what is read back when the app opens: named, so that the checks can see that it ran and run it again
var LSD_START = { ran:[], get:{} }; function lsdReadBack(name, fn){ LSD_START.get[name] = fn; fn(); LSD_START.ran.push(name); }
const LE_KEY = 'lsd-le', LE_MEM = {}, LE_SB17 = 0.13;   // the value last used for each driver whose Le is not known, so that it gets its own back after another one was in between, after a reload too
function leMemRead(){ let o = null; try{ o = JSON.parse(lsdLS.getItem(LE_KEY) || '{}'); }catch(e){} if(o && typeof o==='object') Object.keys(o).forEach(k=>{ if(+o[k] > 0 && +o[k] <= 5) LE_MEM[k] = +o[k]; }); }
lsdReadBack('le', leMemRead); lsdLS.on(k=> k===LE_KEY, leMemRead);
function leMemSave(nm, v){ if(tRunning) return; let o = {}; try{ o = JSON.parse(lsdLS.getItem(LE_KEY) || '{}') || {}; }catch(e){} if(o[nm]===v || !(v > 0 || nm in o)) return; delete o[nm]; if(v > 0) o[nm] = v; const K = Object.keys(o); if(K.length > 60) delete o[K[0]]; try{ lsdLS.setItem(LE_KEY, JSON.stringify(o)); }catch(e){} }
const LE_HAND = 'Your driver';   // what a box calls the driver of a line whose sliders were set by hand, or that was saved without its Library driver
// v0.511 no name and "Your driver" are one and the same driver: its value stays. A known value goes only when another driver without one is picked, and then wLeOld keeps it for the note
function xoLeLink(w, x, set){ const nm0 = drvWooferName(), hand = !nm0 || nm0===LE_HAND, nm = nm0 || LE_HAND, had = x.wLeSrc || '', was = had.split('|')[0], now = +x.wLe || 0; let Le = +w.Le || 0;
  if(!(Le > 0) && had && was!==nm){ const r = drvWooferRec(); Le = r && r.Le > 0 ? +r.Le : 0; if(!(Le > 0) && nm0) set.wLe = nm in LE_MEM ? LE_MEM[nm] : hand ? now : nm===DRV_DEF.drvName ? LE_SB17 : 0; }
  const sig = nm + '|' + (+Le.toFixed(3)); if(Le > 0 && sig!==had) set.wLe = +Math.min(5, Le).toFixed(2); if(Le > 0 || !had || was!==nm) set.wLeSrc = sig;
  const v = 'wLe' in set ? set.wLe : now; if(v > 0) set.wLeOld = ''; else if(now > 0 && was!==nm) set.wLeOld = now + '|' + (was || 'the driver before'); if(LE_MEM[nm]!==v){ LE_MEM[nm] = v; if(!(Le > 0)) leMemSave(nm, v); } }
function xoLeNote(s, n){ if(flowLinked() && xoTS(s) && s.wLeOld && !(s.wLe > 0)){ const [v, who] = s.wLeOld.split('|'), nm = drvWooferName() || 'driver set by hand'; if(+v > 0){ n.push(['warn', `No coil inductance (Le) is known for the ${nm}, so the crossover now counts none. The ${+v} mH it used before belongs to ${who}. Add the right value to the driver in the Library.`, [`Use ${+v} mH anyway`, o=>{ o.wLe = +v; o.wLeOld = ''; o.fitSig = ''; }], ['Count none', o=>{ o.wLeOld = ''; }]]); return; } }
  if(!flowLinked() || !xoTS(s) || FLOW.spk==='tl') return; const T = GT[FLOW.spk], nm = drvWooferName(); if(!T || !nm) return;
  if(!(T.s.Le > 0)){ const r = drvWooferRec(), v = r && r.Le > 0 ? +Math.min(5, r.Le).toFixed(2) : 0;
    if(v > 0 && Math.abs(v - s.wLe) > 0.02) n.push(['warn', `The crossover uses ${+(+s.wLe).toFixed(2)} mH for the woofer's coil, but the Library gives ${v} mH for the ${nm}. This design was saved before the two were linked.`, [`Use ${v} mH`, o=>{ T.s.Le = +r.Le; o.wLe = v; o.wLeSrc = nm + '|' + (+(+r.Le).toFixed(3)); o.fitSig = ''; }], [`Keep ${+(+s.wLe).toFixed(2)} mH`, o=>{ T.s.Le = +(+o.wLe).toFixed(4); o.wLeSrc = nm + '|' + (+T.s.Le.toFixed(3)); }]]);
    else if(!(v > 0) && s.wLe > 0 && !(s.wLe===0.13 && nm==='SB Acoustics SB17NBAC35-4')) n.push(['warn', `The crossover uses ${+(+s.wLe).toFixed(2)} mH for the woofer's coil, but ${nm===LE_HAND ? 'the driver was set by hand, without a name. Check that it is the right value for your driver.' : `no inductance (Le) is known for the ${nm}, so that value may belong to another driver. Check the datasheet.`}`, [`Keep ${+(+s.wLe).toFixed(2)} mH`, o=>{ T.s.Le = +(+o.wLe).toFixed(4); o.wLeSrc = nm + '|' + (+T.s.Le.toFixed(3)); }], ['Count none', o=>{ o.wLe = 0; o.wLeSrc = nm + '|0'; o.fitSig = ''; }]]);
    else if(s.wLe===0) n.push(['', `No coil inductance (Le) is given for the ${nm}, so the crossover counts none. Add it to the driver in the Library if you know it.`]); } }
function flowLinkXo(){ if(!GT.xo || !flowHasXo()) return false; const w = flowWoofer(); if(!w || !(w.Fs > 0)) return false; const x = GT.xo.s, set = {}, cl = (v, lo, hi)=> Math.min(hi, Math.max(lo, v));
  { const N = FLOW.spk==='tl' ? Math.max(1, Math.round(state.driverCount || 1)) : 1; if(x.lineN!==N){ if(!(x.lineN > 0) && N > 1 && !(x.wLk > 0 && x.wLk!==1) && xoTS(x)){   // lineN: how many drivers of the line this crossover counts; 0 in a design saved before it counted them
      if(x.circ && !x.act) x.lineOld = +x.wRe || 0; else if(!x.auto && x.adj && !x.adj.z) x.adj = Object.assign({}, x.adj, { z:[+x.wRe, (+x.wLe || 0)/1000] }); }
    x.lineN = N; } if(N < 2) x.lineOld = 0; }
  set.nW = w.nW || 1; set.wLk = +(w.wLk || 1).toFixed(4);
  set.wFs = +cl(w.Fs, 10, 500).toFixed(1);
  if(w.Qts > 0){ const qes = w.Qes > w.Qts*1.02 ? w.Qes : w.Qts*1.1; set.wQes = +cl(qes, 0.1, 5).toFixed(3); set.wQms = +cl(1/(1/w.Qts - 1/qes), 0.5, 30).toFixed(2); }
  if(w.Re > 0) set.wRe = +cl(w.Re, 0.1, 256).toFixed(2);
  xoLeLink(w, x, set);
  if(w.Vas > 0 && w.Qes > 0 && w.Re > 0) set.wSens = +cl(112.18 + 10*Math.log10(9.78e-10*Math.pow(w.Fs, 3)*w.Vas/w.Qes) + 10*Math.log10(8/w.Re), 70, 110).toFixed(1);   // v0.534 the coil at Re: the flat-band current is V/Re, and the crossover adds the coil's inductance itself
  else if(w.SPL8 > 0) set.wSens = +cl(w.SPL8 + 10*Math.log10((w.nG || 1)/(w.wLk || 1)), 70, 110).toFixed(1);   // v0.537 no Vas or Qes: the Library's sensitivity, for the drivers behind this filter
  set.wBox = w.box; if(w.W > 0) set.Wb = Math.round(cl(w.W, 0, 1000));
  Object.assign(set, flowBaffleGeo() || { bafW:0, bafH:0, bafS:'', bafZ:0, bafZm:0, bafZu:0 });   // v3.56 each driver's place on the front
  if(xoHalf(x)){ const f = xoStepF(Object.assign({}, x, set)); if(f) set.f5 = f; }   // v0.426 the .5 low-pass sits at the baffle step
  let ch = false; Object.keys(set).forEach(k=>{ if(isFinite(set[k]) || typeof set[k]==='string'){ if(x[k]!==set[k]){ x[k] = set[k]; if(k!=='wLeSrc') ch = true; } } }); return ch; }
// v3.56 the front of the speaker and each driver's centre on it (mm, from the middle of the front), for per-driver diffraction in the crossover
function flowBaffleGeo(){ try{ const spk = FLOW.spk, r = v=> Math.round(v); let W, H, L, R = 0, sg = '', bz = 0, bm = 0, bu = 0;
  if(spk==='sealed' || spk==='ported'){ const t = GT[spk], d = t.d; if(!d || !d.box) return null; L = mntBoxLayout(spk, d, t.s); W = d.box.WF || d.box.W; H = d.box.H; R = t.s.edgeR || 0; sg = shpSig(d.box, t.s.t); bz = shpBack(d.box, t.s.t, (L.front.find(o=> o.tw) || { y:0 }).y); const m = L.front.find(o=> o.who==='Midrange'), u = L.front.find(o=> o.who==='Upper mid'); bm = m ? shpBack(d.box, t.s.t, m.y) : 0; bu = u ? shpBack(d.box, t.s.t, u.y) : 0; }
  else if(spk==='ob'){ const t = GT.ob, d = t.d; if(!d || !d.H) return null; L = mntObLayout(t.s, d); W = t.s.W; H = d.H; }
  else if(spk==='tl'){ const d = computeDesign(state); L = mntTlLayout(d); W = d.wext; H = d.hext; }
  else if(flowIsLow(spk)){ const d = GT[spk].d, G = d && d.ok && d.G; if(!G) return null; W = G.W || d.box.W; H = G.H; const mo = spk==='bp' ? G.front.length ? G.front[0].y : G.F.slot ? G.yT - G.F.h/2 : H/2 : spk==='fh' ? (G.t + G.yM)/2 : H/4; L = { front:[{ kind:'drv', who:'Woofer', x:0, y:mo }] }; }
  else return null;
  const wv = L.front.find(o=> o.kind==='drv' && !o.tw && /^Woofer/.test(o.who)), hd = lsdMouth.heads(), on = r=>{ const h = hd.find(q=> q.r===r); return h ? { x:0, y:H + h.y0 + h.H/2 } : null; }, horn = GT.xo.s.tFr && hnOn(spk) && lsdMouth.on(GT.xo.s, 't'), tv = L.front.find(o=> o.tw) || on('t') || (horn ? { x:0, y:H + 35 + horn.g.H/2 } : null), mv = L.front.find(o=> o.who==='Midrange') || on('m'), uv = L.front.find(o=> o.who==='Upper mid') || on('u');
  if(!wv || !tv || !(W > 0 && H > 0)) return null;
  return { bafW:r(W), bafH:r(H), wX:r(wv.x), wY:r(wv.y - H/2), tX:r(tv.x), tY:r(tv.y - H/2), mX:mv ? r(mv.x) : 0, mY:mv ? r(mv.y - H/2) : 0, uX:uv ? r(uv.x) : 0, uY:uv ? r(uv.y - H/2) : 0, edgeR:r(R), bafS:sg, bafZ:bz, bafZm:bm, bafZu:bu }; }catch(e){ return null; } }
// Library "Use" follows the design, not the view: a tweeter or midrange goes to the crossover, and a woofer picked in the crossover view goes to the speaker
// v0.450 the Library opened from one driver changes that driver
function drvSlotOpen(k){ LV.lib = 'drivers'; LV.mode = 'view'; LV.kind = k==='t' ? 'tweeter' : k==='w' ? '' : 'mid'; LV.q = ''; LV.brand = ''; openOvl('library'); FLOW.slot = k; }
function drvSlotFits(r, k){ const hi = r.kind==='tweeter' || r.kind==='cd'; return k==='t' ? hi || r.minXo > 0 || r.Fs > 250 : !hi; }
function flowUseRoute(r){ if(!FLOW.ready || !GT.xo) return undefined; const slot = FLOW.slot; FLOW.slot = '';
  if(slot && slot!=='w' && flowHasXo() && drvSlotFits(r, slot)){ const t = GT.xo, nm = { t:'tweeter', m:'midrange', u:'upper midrange' }[slot], e = t.useDriver(r, t.s, slot); if(e) return e; t.lastFix = null; gChanged(t); flowBuild(); return 'Used as the ' + nm + ' of this ' + flowWays() + '-way design.'; }
  const view = window.appTab, hi = r.kind==='tweeter' || r.kind==='cd' || r.minXo > 0 || r.Fs > 400;
  if(FLOW.adding && drvXok()){ FLOW.adding = false; const mid0 = !hi && r.kind==='mid';   // v0.420 + Add driver: a tweeter or midrange adds its band
    if((hi || mid0) && FLOW.empty) return 'Add a woofer first: the box is designed around the woofer.';
    if(hi && FLOW.ways < 2) flowSetWays(2); else if(mid0 && FLOW.ways < 3) flowSetWays(3); }
  const mid = r.kind==='mid' && FLOW.ways >= 3;
  if(flowHasXo() && view===FLOW.spk && (hi || mid)){ const t = GT.xo, e = t.useDriver(r, t.s); if(e) return e; t.lastFix = null; gChanged(t); flowBuild(); const um = !hi && xoMidBand(r, t.s)==='u'; return 'Used as the ' + (hi ? 'tweeter' : um ? 'upper midrange' : 'midrange') + ' of this ' + flowWays() + '-way design. It is under ' + (hi ? 'Tweeter' : um ? 'Upper midrange' : 'Midrange') + ' in the menu.'; }
  if(view==='xo' && flowLinked() && !hi && !mid){ const spk = FLOW.spk; let e = null;
    if(spk==='tl'){ const m = libUseTL(r); if(!window.tlLibDriver || window.tlLibDriver.id!==r.id) return m; } else { const t = GT[spk]; e = t.useDriver(r, t.s); if(e) return e; t.lastFix = null; gChanged(t); }
    if(r.Le > 0) GT.xo.s.wLe = +Math.min(5, +r.Le).toFixed(2); flowLinkXo(); GT.xo.lastFix = null; gChanged(GT.xo); return 'Used as the woofer of the ' + flowName().toLowerCase() + '; the crossover follows it.'; }
  return undefined; }
// everything the fitted parts depend on (the level cuts and the fit itself are results, so they are left out)
function xoSig(s){ let fc = 0; try{ if(s.wBox==='sealed' && GT.sealed && GT.sealed.d) fc = Math.round(GT.sealed.d.fc); }catch(e){}
  return JSON.stringify([s.ways, !!s.half, s.type, s.f1, s.f2, s.f5, !!s.zob, s.bscL, s.bscR, s.xoWire, s.hOrd, s.nW, s.nT, s.nM, s.nU, s.wireT, s.wireM, s.wireU, s.wLk, s.mX, s.tDome, s.mOD, s.uOD, s.tHorn ? s.hnL : 0, s.zAuto===1 ? s.zOff===20 : s.zAuto, xoMeasSig(s), xoEdgeA(s, 'w'), s.wFs, s.wQms, s.wQes, s.wRe, s.wLe, s.wSens, s.wBox, fc, window.lsdSys ? lsdSys.sig(s) : '', s.wCone, s.wBrk, s.wBrkDb, !!s.notch, s.mFs, s.mQms, s.mQes, s.mRe, s.mLe, s.mSens, s.uFs, s.uQms, s.uQes, s.uRe, s.uLe, s.uSens, s.f3, !!s.invU, s.uX, s.uY, s.tFs, s.tQms, s.tQes, s.tRe, s.tLe, s.tSens, s.Wb, s.zOff, !!s.invT, !!s.invM, s.coil, s.caps, s.bafW, s.bafH, s.wX, s.wY, s.tX, s.tY, s.mY, s.edgeR].concat(lsdMouth.sig(s) ? [lsdMouth.sig(s)] : []).concat(s.bafS ? [s.bafS, s.bafZ, s.bafZm, s.bafZu] : []).concat(xoConKey(s)).concat(xoCopyKey(s)).concat(window.lsdFR && lsdFR.sig(s) ? [lsdFR.sig(s)] : []).concat(window.lsdAmp && lsdAmp.Rg() > 0 ? ['Rg' + lsdAmp.Rg().toFixed(4)] : []).concat(s.offFit && window.lsdOffFit ? [lsdOffFit.sig(s)] : []).concat(lsdStand.sig() ? ['at ' + lsdStand.sig()] : [])); }
var xoAutoT = null;
function xoBuiltOn(s){ return window.xoBuilt ? xoBuilt.on(s) : !!(s && s.built); }   // v0.427 parts typed in as built are never fitted
function xoAutoDue(s){ return xoAutoOn(s) && !xoBuiltOn(s) && (flowHasXo() || window.appTab==='xo') && !(s.adj && s.adj.key===xoAdjKey(s) && s.fitSig===xoSig(s)); }
function xoAutoKick(){ const t = GT.xo; if(!t || tRunning || !xoAutoDue(t.s)) return; clearTimeout(xoAutoT);
  xoAutoT = setTimeout(function fit(){ if(window.lsdGfx && lsdGfx.busy()){ xoAutoT = setTimeout(fit, 100); return; } const s = t.s; if(xoPart()){ if(!xoPart.due && !xoPart.test){ xoPart.due = 1; document.addEventListener('DOMContentLoaded', ()=> setTimeout(xoAutoKick, 0)); } return; } if(tRunning || !xoAutoDue(s)) return; try{ xoFit(s); s.fitSig = xoSig(s); }catch(e){ return; }
    const own = !t.timer; gRefresh(t); clearTimeout(t.timer); t.timer = null; if(own){ t.last = gSnap(t); try{ lsdLS.setItem(G_KEY + t.id, t.last); }catch(e){} } else t.timer = setTimeout(()=> gCommit(t), 400); }, 220); }   // v0.450 the fit belongs to the step that asked for it
function flowWaysFromXo(){ if(!GT.xo || FLOW.ways===1 || tRunning) return; const x = GT.xo.s, w = xoFlowW(x); if(w!==FLOW.ways){ flowPutWays(w); flowSync(); flowBuild(); } }
// the speaker's own bass roll-off, for the Room graph: dB relative to its level around 150-400 Hz
function flowSpkCurve(){ if(typeof FLOW==='undefined' || !FLOW || !FLOW.ready) return null; const Q = window.lsdSys ? lsdSys.curve(FLOW.spk) : null; if(!Q) return null;   // v0.437 the best solve there is, for the line too
  const c = Q.c.filter(p=> p && p[0] > 0 && isFinite(p[1])); if(c.length < 8) return null;
  const mid = c.filter(p=> p[0] >= 150 && p[0] <= 400).map(p=> p[1]).sort((a, b)=> a - b); if(!mid.length) return null; const ref = mid[Math.floor(mid.length/2)];
  const db = f=>{ if(f <= c[0][0]) return Math.min(6, c[0][1] - ref); for(let i = 1; i < c.length; i++) if(f <= c[i][0]){ const a = c[i-1], b = c[i], u = Math.log(f/a[0])/Math.log(b[0]/a[0]); return Math.min(6, a[1] + u*(b[1] - a[1]) - ref); } return Math.min(6, c[c.length-1][1] - ref); };
  let f6 = NaN; for(let i = c.length - 1; i >= 0; i--){ if(c[i][0] > 300) continue; if(c[i][1] - ref < -6){ f6 = c[i][0]; break; } }
  return { db, f6, name:flowName().replace(/^[A-Z3]/, m=> m==='3' ? m : m.toLowerCase()) }; }
function flowEnter(t){ if(FLOW_SPK.includes(t) && FLOW.spk!==t){ FLOW.spk = t; try{ if(!tRunning) lsdLS.setItem('lsd-spk', t); }catch(e){} } }
function flowShown(t, y){ if(!FLOW.ready) return; try{ if(flowHasXo() && flowLinkXo()){ GT.xo.lastFix = null; gChanged(GT.xo); } }catch(e){ lsdLog('flow link', e); }
  flowSync(); flowBuild(); const sp = flowPane(t); if(sp && y!=null && Math.abs(sp.scrollTop - y) > 1) sp.scrollTop = y; optPaint(); }
function flowAfter(id){ if(typeof FLOW==='undefined' || !FLOW || !FLOW.ready) return;
  try{ if(id===FLOW.spk && flowHasXo() && !tRunning && flowLinkXo()){ GT.xo.lastFix = null; gChanged(GT.xo); }
    if(id==='xo'){ xoAutoKick(); flowWaysFromXo(); }
    if(id==='print' || id==='meh') flowSync();
    if(id===window.appTab){ const sp = flowPane(id); if(sp && sp.dataset.fsig!==undefined && sp.dataset.fsig!==flowVis(sp)) flowBuild(); }
    optPaint(); flowTags(); mntSync(); }catch(e){ if(window.lsdLog) lsdLog('flow', e); } }
// ---- v3.53 heading summaries: each menu heading shows what is set inside it ----
function drvShort(n){ let t = String(n || '').trim(); if(!t) return ''; const brands = (typeof LIB_BRANDS!=='undefined' ? LIB_BRANDS.map(b=> b[0]) : []).concat(['SB Acoustics', 'SATORI', 'Scanspeak']);
  for(let k = 0; k < 2; k++) brands.forEach(b=>{ if(t.toLowerCase().startsWith(b.toLowerCase() + ' ')) t = t.slice(b.length).trim(); }); return t || String(n); }
function flowOpt(id, k, v){ const t = GT[id]; if(!t) return v; for(const sc of t.sections) for(const f of (sc.f || [])) if(f.k===k && Array.isArray(f.o)){ const o = f.o.find(x=> x[0]===v); return o ? String(o[1]).replace(/\s*\(.*\)$/, '') : v; } return v; }
const flowHz = f=> f >= 1000 ? (+(f/1000).toFixed(f % 1000 ? 1 : 0)) + ' kHz' : Math.round(f) + ' Hz';
function flowSum(tab, title){ const S = id=> GT[id] ? GT[id].s : {}, D = id=> GT[id] ? GT[id].d : null, spk = FLOW.spk, j = a=> a.filter(Boolean).join(' · ');
  try{ switch(title){
    case 'Speaker type': { const w = flowWays(), nm = { sealed:'Sealed', ported:'Ported', tl:'TL', ob:'Open baffle', esl:'ESL', planar:'Planar', meh:'Multi-entry horn', th:'Tapped horn', fh:'Folded horn', bp:'Bandpass' }[spk] || (spk==='print' ? flowName() : spk); return j([nm, w > 1 ? w + '-way' : '']); }
    case 'Woofer': { const nm = spk==='tl' ? tlName() : GT[spk] ? S(spk).drvName : '', nd = GT[spk] && window.appTab!==spk && S(spk).Nd > 1 ? Math.round(S(spk).Nd) : 1; return nm ? { txt:(nd > 1 ? nd + ' × ' : '') + drvShort(nm), full:nm, lib:true } : ''; }   // v0.421 four identical woofers say so on the row
    case 'Tweeter': { const x = S('xo'); return { txt:(window.appTab!==spk && bandN('t') > 1 ? bandN('t') + ' × ' : '') + (drvShort(x.tName) || ('Fs ' + x.tFs + ' Hz')), full:x.tName || '', lib:true }; }
    case 'Midrange': { const x = S('xo'); return { txt:(window.appTab!==spk && bandN('m') > 1 ? bandN('m') + ' × ' : '') + (drvShort(x.mName) || ('Fs ' + x.mFs + ' Hz')), full:x.mName || '', lib:true }; }
    case 'Upper midrange': { const x = S('xo'); return { txt:(window.appTab!==spk && bandN('u') > 1 ? bandN('u') + ' × ' : '') + (drvShort(x.uName) || ('Fs ' + x.uFs + ' Hz')), full:x.uName || '', lib:true }; }
    case 'Material': return spk==='print' ? S('print').wall + ' / ' + S('print').tf + ' mm' : spk==='tl' ? 'Sheet · ' + state.extThickness + ' mm' : GT[spk] && S(spk).t ? 'Sheet · ' + S(spk).t + ' mm' : '';
    case 'Shape': return tab==='print' ? flowOpt('print', 'shape', S('print').shape) : j([flowOpt(tab, 'shape', S(tab).shape), flowOpt(tab, 'prop', S(tab).prop)]);
    case 'Enclosure': if(tab==='tl'){ const d = computeDesign(state); return Math.round(d.hext) + ' mm tall'; } { const d = D('sealed'), s = S('sealed'); return j([gFix(d && d.VbE > 0 ? d.VbE : s.Vb, 1) + ' L', 'Qtc ' + gFix(d && d.Qtc > 0 ? d.Qtc : s.Qtc, 2)]); }
    case 'Enclosure & port': { const s = S('ported'); return j([gFix(s.Vb, 1) + ' L', gFix(s.Fb, 0) + ' Hz']); }
    case 'Box': { if(tab==='print'){ const d = D('print'); return d && d.ok ? j([gFix(d.cavL, 1) + ' L', d.A && d.A.Qtc > 0 ? 'Qtc ' + gFix(d.A.Qtc, 2) : flowOpt('print', 'size', S('print').size)]) : flowOpt('print', 'size', S('print').size); } if(tab==='ported'){ const s = S('ported'); return j([gFix(s.Vb, 1) + ' L', 'Q' + 'L ' + s.Ql]); } const d = D('sealed'), s = S('sealed'); return j([gFix(d && d.VbE > 0 ? d.VbE : s.Vb, 1) + ' L', 'Qtc ' + gFix(d && d.Qtc > 0 ? d.Qtc : s.Qtc, 2)]); }
    case 'Lining': { const L = linModel(S(tab==='print' ? 'print' : 'ported')); return L.on ? j([L.name[0].toUpperCase() + L.name.slice(1), Math.round(L.th) + ' mm']) : 'Bare'; }
    case 'Bracing': { const s = S(tab), m = braceMode(s), B = GT[tab] && GT[tab].d && GT[tab].d.box && GT[tab].d.box.br; return m==='none' ? 'No braces' : j([m==='auto' ? 'Auto · ' + s.braceF + ' Hz' : m==='x' ? 'Single' : 'Interlocked pair', B && B.n ? B.rows + ' × ' + B.cols + ' windows' : '']); }
    case 'Driver positions': return tab==='print' ? (S('print').dy ? (S('print').dy > 0 ? '+' : '−') + Math.abs(S('print').dy) + ' mm' : 'Middle') : flowOpt(tab, 'posMode', S(tab).posMode);
    case 'Woofer position': { const x = S('xo'); return x.Wb > 0 ? Math.round(x.Wb) + ' mm' : drvShort(drvWooferName()); }
    case 'Impedance correction': return S('xo').zob ? 'Zobel on' : 'off';
    case 'Baffle step': { const x = S('xo'); return x.bscL > 0 ? x.bscL + ' mH' : 'none'; }
    case 'Parts': { const x = S('xo'); return j([flowOpt('xo', 'coil', x.coil), flowOpt('xo', 'caps', x.caps)]); }
    case 'Limits & graph': { const s = S(tab); return j([s.Pin > 0 ? s.Pin + ' W' : 'rated W', s.hpf > 0 ? 'HP ' + s.hpf + ' Hz' : '']); }
    case 'Port': { if(tab==='ported'){ const s = S('ported'); return j([gFix(s.Fb, 0) + ' Hz', s.pType==='round' ? 'Ø' + Math.round(s.Dp*10) + (s.Np > 1 ? ' × ' + s.Np : '') : s.pType==='slot' ? 'slot' : 'passive radiator']); } const s = S('print'); return s.vent==='none' ? 'Sealed' : s.vent==='line' ? Math.round(s.vLen) + ' mm' : j([flowOpt('print', 'vent', s.vent), s.vFb > 0 ? s.vFb + ' Hz' : '']); }
    case 'Cut-outs': { const s = tab==='tl' ? tlMntS() : S(tab), W = mntDrv(mntBox(s), ''); return 'Ø' + gFix(W.cut, 1) + (W.depth > 0 ? ' · Ø' + gFix(W.od + (s.clr || 0), 1) + ' × ' + gFix(W.depth, 1) : ''); }
    case 'Compact': return 'Q ' + S('print').cQ;
    case 'Printing': { const s = S('print'); return j([String(flowOpt('print', 'plate', s.plate)).split(/ \(| · /)[0], s.split ? 'split' : 'one piece']); }
    case 'Line tuning': return Math.round(+state.tunef) + ' Hz';
    case 'Stuffing': if(tab==='sealed'){ const s = S('sealed'); return s.fill > 0 ? flowOpt('sealed', 'fill', s.fill) : 'none'; } return +state.stuffingDensity > 0 ? state.stuffingDensity + ' g/L' : 'none';
    case 'Baffle': { const s = S('ob'); return s.W + ' × ' + s.H + ' mm'; }
    case 'Wings & base': { const s = S('ob'); return s.wing > 0 ? s.wing + ' mm wings' : 'no wings'; }
    case 'Panel': case 'Diaphragm': { const s = S(tab); return s.W + ' × ' + s.H + ' mm'; }
    case 'Drive': return S('esl').Vb + ' kV bias';
    case 'Folding': { const s = S('fh'), k = s.load==='both' && s.N%2===0 ? s.N + 1 : s.N; return k + (k===1 ? ' lane' : ' lanes'); }
    case 'Horn': if(tab==='fh'){ const s = S('fh'); return j([s.load==='both' ? 'Front and back' : s.load==='back' ? 'Back loaded' : 'Front loaded', s.L + ' cm']); } if(tab==='th'){ const s = S('th'); return s.fold==='ss15' ? 'SS15' : j([s.L + ' cm', 'one fold']); } return '';
    case 'Motor': { const s = S('planar'); return j([s.runs + ' runs', s.B + ' T']); }
    case 'Crossover': { const x = S('xo'); return j([xoSeries(x) ? 'Series 1st' : x.type, flowHz(x.f1), x.ways==3 ? flowHz(x.f2) : '']); }
    case 'Room': { const r = S('room'); return r.L + ' × ' + r.Wd + ' × ' + r.Ht + ' m'; }
    case 'Surfaces & decay': { const d = D('room'); return d && d.t60 > 0 ? 'RT ' + gFix(d.t60, 2) + ' s' : 'T60 ' + S('room').T60 + ' s'; }
    case 'Treatment': { const r = S('room'); return r.panelA > 0 ? r.panelA + ' m² panels' : 'none'; }
    case 'Seats & subwoofers': { const r = S('room'); return j([r.seats > 1 ? r.seats + ' seats' : '1 seat', r.subs > 0 ? r.subs + ' sub' + (r.subs > 1 ? 's' : '') : '']); }
    case 'Presets': return typeof meh!=='undefined' && meh ? meh.ways + '-way' : '';
  } }catch(e){} return ''; }
// ---- v0.388 the Type & Elements note: what was picked sits in an "i" beside the line that says which drivers are in use
function flowSayPaint(){ if(typeof FLOW==='undefined' || !FLOW) return; const msg = FLOW.autoMsg || '', txt = flowSay();
  document.querySelectorAll('.flow-say').forEach(e=>{ const sig = txt + '|' + msg; if(e._sig===sig) return; e._sig = sig; e.innerHTML = escH(txt) + (msg ? ` <span class="tip tip-r" tabindex="0" data-tip="${escH(msg)}">i</span>` : ''); }); }
// ---- v0.388 a number box opens the phone's number pad (settings that can go negative keep the full keyboard: the number pad has no minus key)
function numPad(root){ (root || document).querySelectorAll('input[type=number]:not([inputmode])').forEach(el=>{ el.inputMode = +el.min < 0 ? 'text' : 'decimal'; }); }
