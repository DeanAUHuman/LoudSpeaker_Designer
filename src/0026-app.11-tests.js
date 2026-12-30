// ---- v3.21 checks ----
const LIB_PEERLESS = 'Peerless TC9FD18-08 - Loudspeaker Database\nPeerless TC9FD18-08\n3.5″ full-range driver\nSensitivity\n85.1 dB\nSensitivity (1 W, 1 m, infinite baffle), SPL1W: 85.1 dB\nFrequency response: 70 – 20000 Hz\nResonance frequency (free air), fS: 130 Hz\nMechanical quality factor, QMS: 2.97\nElectrical quality factor, QES: 1.44\nTotal quality factor, QTS: 0.97\nMaximum linear excursion (one way), xmax: 3.9 mm\nPower handling, P: 30 W\nProgram power, Pmax: 60 W\nNominal impedance, Z: 8 Ω\nDC resistance, RE: 6.2 Ω\nInductance (1 kHz), LE: 0.108 mH\nForce factor, Bl: 3.13 N/A\nMotor constant, Bl/√RE: 1.26 N/√W\nEffective area, SD: 36.3 cm²\nMoving mass including air load, MMS: 2.67 g\nCompliance, CMS: 520 µm/N\nEquivalent volume of compliance, VAS: 0.978 L\nNet weight: 0.3 kg\nSimilar drivers\nOther 3″ full-range\nfS 105 Hz frameD 99 mm';
tAdd('Maths','lib.peerless','Library reads a loudspeakerdatabase.com style page (Peerless TC9FD18-08)', ()=>{ const r = libParseAny(libTrimPage(LIB_PEERLESS))[0];
  const want = { Fs:130, Qms:2.97, Qes:1.44, Qts:0.97, Xmax:3.9, Pe:30, Pmax:60, Znom:8, Re:6.2, Le:0.108, BL:3.13, Sd:36.3, Mms:2.67, Cms:0.52, Vas:0.978, SPL:85.1, weight:0.3 };
  const bad = Object.keys(want).filter(k=> !(Math.abs((r[k]||0) - want[k]) < 1e-6*Math.max(1, want[k])));
  return res(!bad.length && r.frameD===undefined && r.kind==='full' && r.name==='Peerless TC9FD18-08', bad.length ? 'wrong: '+bad.map(k=> k+'='+r[k]).join(', ') : (r.frameD!==undefined ? 'took a value from the similar-drivers list' : r.name+' · '+r.kind)); });
tAdd('Function','lib.review','Library import shows every value with its page label and needs a tick to save', ()=>{
  const keep = { mode:LV.mode, rows:LV.importRows, ok:LV.reviewOk }, prev = ovlCur;
  try{ LV.mode = 'import'; LV.importRows = libImportRows(libParseAny(libTrimPage(LIB_PEERLESS)), 'test', ''); LV.reviewOk = false; openOvl('library');
    const b = $('ovl-body'), inputs = b.querySelectorAll('[data-rv]').length, labs = b.querySelectorAll('.rv-lab').length, save = b.querySelector('[data-lact=commit]'), ok = b.querySelector('#lib-ok');
    const locked = save && save.disabled; ok.checked = true; ok.dispatchEvent(new Event('change')); const open = save && !save.disabled;
    const want = libReviewRows(LV.importRows[0].rec).length;
    return res(inputs===want && labs >= 15 && locked && open, `${inputs} values (${labs} with page labels), save ${locked ? 'locked' : 'NOT locked'} until ticked${open ? '' : ', did not unlock'}`, '#ovl-body .ls-rev'); }
  finally{ LV.mode = keep.mode; LV.importRows = keep.rows; LV.reviewOk = keep.ok; if(prev) openOvl(prev); else closeOvl(); } });
tAdd('Function','lib.sort','Library sorts by brand and size, and reverses', ()=>{ const L = [{ name:'B b', brand:'Zeta', sizeIn:8 }, { name:'A a', brand:'Alpha', sizeIn:15 }, { name:'C c', brand:'Alpha', sizeIn:4 }, { name:'D', sizeIn:undefined }];   // no brand: sorted by the first word of the name
 
  const b = libSortList(L, 'brand', false).map(r=> r.name).join(','), z = libSortList(L, 'sizeIn', false).map(r=> r.name).join(','), zr = libSortList(L, 'sizeIn', true).map(r=> r.name).join(',');
  return res(b==='A a,C c,D,B b' && z==='C c,B b,A a,D' && zr==='A a,B b,C c,D', `brand ${b} · size ${z} · size reversed ${zr}`); });
tAdd('Function','rm.order','Roadmap: open ideas first, built ideas last and grey, select all, build now / later', ()=>{ const prev = ovlCur; openOvl('roadmap');
  try{ const b = $('ovl-body'), t = $('ovl-tools'), rows = [...b.querySelectorAll('.rm-row')], doneRows = [...b.querySelectorAll('.rm-done .rm-row')];
    const firstDone = rows.findIndex(r=> r.closest('.rm-done')), lastOpen = rows.map(r=> !r.closest('.rm-done') && r.querySelector('[data-rm]') && !ROADMAP.find(x=> x.kind==='flag' && x.id===r.querySelector('[data-rm]').dataset.rm)).lastIndexOf(true);
    const btns = [...t.querySelectorAll('button')].map(x=> x.textContent);
    const okOrder = !doneRows.length || firstDone > lastOpen, grey = !doneRows.length || parseFloat(getComputedStyle(doneRows[0]).opacity) < 0.8;
    return res(okOrder && grey && btns.includes('Build now') && btns.includes('Build later') && (b.querySelector('#rm-all') || /Everything on the list is built/.test(b.textContent)), `${doneRows.length} built at the bottom${grey ? ' (grey)' : ' NOT grey'}, order ${okOrder ? 'ok' : 'wrong'}, buttons ${btns.slice(0,3).join(' / ')}`, '#ovl-body'); }
  finally{ if(prev) openOvl(prev); else closeOvl(); } });
tAdd('Function','print.export','Free shape: current design exports a valid STL, STEP and parts zip; as one piece it is closed, and split (v0.389: Split is off by default) every part is closed and fits the plate', ()=>{ const t = GT.print, d = t.compute(t.s); if(!d.ok) return res(true, 'no valid shape right now ('+d.err+')');
  const u = PC.stl(d.G.mesh, 'x'), n = new DataView(u.buffer).getUint32(80, true), st = PC.step(d.G.mesh, 'x'), z = PC.zip(d.parts.map((p, i)=> ({ name:'p'+i+'.stl', data:PC.stl(p.m, 'p') })));
  const ds = t.s.split ? d : t.compute(Object.assign({}, t.s, { split:true })), fitOk = ds.ok && ds.parts.every(p=> p.closed && p.fit) && d.parts.every(p=> p.closed);
  const ok = u.length===84+50*n && st.includes('CLOSED_SHELL') && new DataView(z.buffer).getUint32(0, true)===0x04034b50 && fitOk;
  return res(ok, `${n} triangles, ${d.parts.length} part(s)${t.s.split ? '' : ' (one piece; split: ' + ds.parts.length + ')'}, STEP ${(st.length/1e6).toFixed(1)} MB, all parts closed and fit when split: ${fitOk}`, '#print-sidebar'); });
tAdd('Structure','gt.keys','No two controls on a design tab share a setting name', ()=>{ const bad = []; Object.keys(GT).forEach(id=>{ const seen = {}; GT[id].sections.forEach(sec=> sec.f.forEach(f=>{ if(seen[f.k]) bad.push(id+'.'+f.k); seen[f.k] = 1; })); }); return res(!bad.length, bad.length ? 'shared: '+bad.join(', ') : 'all unique'); });
tAdd('Structure','log','Caught problems are logged for debugging', ()=>{ const n = window.LSD_LOG.length; window.lsdLog('self-test', new Error('test entry'), true); const ok = window.LSD_LOG.length===n+1 && window.LSD_LOG[n].msg==='test entry'; window.LSD_LOG.pop(); return res(ok, ok ? 'log works ('+n+' entries)' : 'log missing'); });
// ---- v3.22 checks ----
const MEAS_TEST_FRD = '* REW style export\n* Freq(Hz) SPL(dB) Phase(degrees)\n20, 70.0, 10\n100 80 0\n1000 86 -30\n10000 84 -170\n20000 80 -300';
tAdd('Maths','meas.parse','Measurements: FRD / ZMA files are read and interpolated', ()=>{ const a = measParse(MEAS_TEST_FRD, 'mic.txt'), z = measParse('10 6.4 0\n100 22 40\n1000 7.5 10\n10000 18 60', 'woofer.txt');
  const v = measAt(a, 1000), mid = measAt(a, Math.sqrt(100*1000)), out = measAt(a, 10);
  const ok = a.kind==='frd' && a.pts.length===5 && z.kind==='zma' && v[0]===86 && Math.abs(mid[0] - 83) < 1e-9 && out===null && measParse('', 'x').pts.length===0;
  return res(ok, `response ${a.pts.length} pts (${a.kind}), impedance read as ${z.kind}, 316 Hz → ${mid[0].toFixed(2)} dB`); });
tAdd('Maths','meas.ebu','Room check: Lm from the 1/3-octave bands 200 Hz–4 kHz and the ±3 dB test', ()=>{
  const flat = { pts:gLog(20, 20000, 400).map(f=> [f, 75 + Math.sin(f)*0.2, 0]) }, bump = { pts:gLog(20, 20000, 400).map(f=> [f, 75 + (f > 900 && f < 1100 ? 8 : 0), 0]) };
  const a = measEbu(flat), b = measEbu(bump);
  return res(a && !a.out.length && Math.abs(a.Lm - 75) < 0.3 && b && b.out.some(([f])=> f===1000), `flat: ${a.out.length} bands out, Lm ${a.Lm.toFixed(2)} · 8 dB bump at 1 kHz: ${b.out.map(([f])=> f).join(', ')} out`); });
tAdd('Function','meas.overlay','Measurements draw on a design graph with a legend entry', ()=>{ const keep = JSON.stringify(MEAS), t = GT.sealed;
  try{ const m = measParse(MEAS_TEST_FRD, 'test-overlay.frd'); m.id = 'mtest'; MEAS.files.push(m); MEAS.overlay.sealed = ['mtest']; gRefresh(t);
    const path = t.pane.querySelector('.g-svg path.fq-meas'), leg = [...t.pane.querySelectorAll('.fp-legend .ms-leg')].some(x=> /test-overlay/.test(x.textContent));
    return res(!!path && leg, path ? 'overlay drawn' + (leg ? ' with legend' : ', legend missing') : 'no overlay path', '#tab-sealed .g-fp'); }
  finally{ const o = JSON.parse(keep); MEAS.files = o.files; MEAS.overlay = o.overlay; MEAS.assign = o.assign; gRefresh(t); } });
tAdd('Maths','xo.meas','Crossover fitted to measured files made from the modelled drivers gives the modelled result, with the phase worked out from the level curves', ()=>{ const keep = JSON.stringify(MEAS);
  try{ const base = Object.assign({}, GT.xo.defaults, { ways:2, wCone:'none', adj:null }), a = GT.xo.compute(base), fs = gLog(10, 40000, 240), W = 20*Math.log10(0.5);
    // files made from the modelled drivers themselves: impedance, and the on-axis output at a fixed drive voltage with the front in it
    const mk = k=>{ const D = xoDrvM(k, base); MEAS.files.push({ id:'z' + k, kind:'zma', name:'z' + k, pts:fs.map(f=>{ const v = D.Z(f); return [f, cAbs(v), Math.atan2(v[1], v[0])*180/Math.PI]; }) }, { id:'r' + k, kind:'frd', name:'r' + k, pts:fs.map(f=> [f, D.sens + gDb(cAbs(cMul(cDiv(cMul([D.Re, 0], D.G(f)), D.Z(f)), xoBS(base, f, k)))), 0]) }); }; mk('w'); mk('t');
    MEAS.assign = { xoWz:'zw', xoWr:'rw', xoTz:'zt', xoTr:'rt' }; const s1 = Object.assign({}, base, { meas:true, auto:false }), b = GT.xo.compute(s1), n = a.sum.map((q, i)=> [q[0], q[1] - b.sum[i][1]]).filter(q=> q[0] > 100 && q[0] < 12000), m = n.reduce((x, q)=> x + q[1], 0)/n.length, diff = Math.max(...n.map(q=> Math.abs(q[1] - m)));
    return res(diff < 1.2 && b.measUsed.length===4 && b.src.k==='measured' && Math.abs(xoWorst(b).d) < 3, `largest difference ${diff.toFixed(2)} dB, source ${b.src.k}, files used: ${b.measUsed.join(', ')}`); }
  finally{ const o = JSON.parse(keep); MEAS.files = o.files; MEAS.assign = o.assign; MEAS.overlay = o.overlay; } });
tAdd('Maths','box.exc','Sealed: excursion falls about 12 dB/octave above fc and max SPL never exceeds the thermal limit', ()=>{ const s = Object.assign({}, GT.sealed.defaults), d = GT.sealed.compute(s), at = f=> d.L.rows.reduce((b, r)=> Math.abs(r.f - f) < Math.abs(b.f - f) ? r : b);
  const r4 = at(4*d.fc).xP/at(8*d.fc).xP, over = d.L.rows.filter(r=> r.spl > r.sth + 1e-9).length;
  return res(r4 > 3.4 && r4 < 4.6 && over===0, `x(4fc)/x(8fc) = ${r4.toFixed(2)} (4 = 12 dB/oct), ${over} points above the thermal limit`); });
tAdd('Maths','box.bsc','Baffle-step network: 6 dB shelf, half way (−3 dB) at f3', ()=>{ const Re = 6, f3 = 400, n = bscNet(Re, f3, 6), H = f=>{ const w = 2*Math.PI*f, Z = cDiv(cMul([n.R, 0], [0, w*n.L]), [n.R, w*n.L]); return gDb(cAbs(cDiv([Re, 0], [Re + Z[0], Z[1]]))); };
  return res(Math.abs(H(5) - 0) < 0.05 && Math.abs(H(1e6) + 6) < 0.05 && Math.abs(H(f3) + 3) < 0.25, `LF ${H(5).toFixed(2)} dB, HF ${H(1e6).toFixed(2)} dB, at f3 ${H(f3).toFixed(2)} dB`); });
tAdd('Maths','ported.circuit','Ported: the circuit model follows the Thiele / Small alignment', ()=>{ const s = Object.assign({}, GT.ported.defaults, { Pin:0 }), d = GT.ported.compute(s);
  const ref = d.L.rows.find(r=> r.f >= 400).spl1, at = f=> d.L.rows.reduce((b, r)=> Math.abs(r.f - f) < Math.abs(b.f - f) ? r : b), cv = f=> d.curve.reduce((b, q)=> Math.abs(q[0]-f) < Math.abs(b[0]-f) ? q : b)[1];
  const errs = [0.7, 1, 1.5, 2].map(k=> Math.abs((at(k*s.Fb).spl1 - ref) - cv(k*s.Fb)));
  return res(Math.max(...errs) < 3 && d.vel > 0 && isFinite(d.vel), `shape error ${Math.max(...errs).toFixed(2)} dB against the alignment, port ${d.vel.toFixed(1)} m/s at ${d.L.P} W (full-Xmax bound ${d.velMax.toFixed(1)})`); });
tAdd('Function','tl.hist','Transmission Line: undo and redo restore the design', ()=>{ const keepTab = window.appTab, before = tlSnap(), fs0 = state.fs;
  try{ tlFlush(); const el = $('fs'); el.value = String(fs0 === 40 ? 45 : 40); el.dispatchEvent(new Event('input')); tlFlush();
    const changed = state.fs; tlUndo(); const back = state.fs; tlRedo(); const fwd = state.fs;
    return res(changed!==fs0 && back===fs0 && fwd===changed && +$('fs').value===fwd, `Fs ${fs0} → ${changed}, undo ${back}, redo ${fwd}`, '#tl-top'); }
  finally{ tlApply(before); } });
tAdd('Function','hornresp','Hornresp values window lists the current design', ()=>{ const prev = ovlCur, tab = window.appTab; openOvl('hornresp');
  try{ const txt = OVL.hornresp.txt || ''; const supported = tab==='tl' || (tab==='meh' && mehLast) || (GT[tab] && GT[tab].hornresp && GT[tab].d && GT[tab].d.ok!==false); const ok = /Hornresp input values/.test(txt) && (supported ? /S1 = |Vrc = /.test(txt) : /Open the/.test(txt)); return res(ok, txt.split('\n').slice(1, 4).join(' | ')); }
  finally{ if(prev) openOvl(prev); else closeOvl(); } });
// ---- v3.23 checks ----
tAdd('Maths','nest.pack','Sheet nesting: every part placed once, none overlapping, all inside the sheet', ()=>{ const parts = [[1200,600],[1200,600],[700,500],[700,500],[300,300],[2400,400],[900,900]].map((p, i)=> ({ id:i, name:'p'+i, w:p[0], h:p[1] })); const r = nestPack(parts, 2430, 1210, 3.2, true);
  const U = r.sheets.flatMap((sh, k)=> sh.used.map(u=> Object.assign({ k }, u))), ids = U.map(u=> u.id).sort().join(','), inside = U.every(u=> u.x >= -1e-6 && u.y >= -1e-6 && u.x + (u.rot ? u.w : u.w) <= 2430 + 3.2 + 1e-6 && u.y + u.h <= 1210 + 3.2 + 1e-6);
  let ov = 0; U.forEach((a, i)=> U.forEach((b, j)=>{ if(j <= i || a.k!==b.k) return; if(a.x < b.x + b.w + 3.2 - 1e-6 && b.x < a.x + a.w + 3.2 - 1e-6 && a.y < b.y + b.h + 3.2 - 1e-6 && b.y < a.y + a.h + 3.2 - 1e-6) ov++; }));
  const area = parts.reduce((a, p)=> a + p.w*p.h, 0), minSheets = Math.ceil(area/(2430*1210));
  return res(ids===parts.map(p=> p.id).sort().join(',') && !ov && inside && !r.tooBig.length && r.sheets.length <= minSheets + 1, `${r.sheets.length} sheets (area alone needs ${minSheets}), ${ov} overlaps, ${Math.round(100*r.usage)}% used`); });
tAdd('Function','nest.ui','Sheets window lays out the current tab\'s panels with weight and cost', ()=>{ const prev = ovlCur, tab = window.appTab; openOvl('nest');
  try{ const b = $('ovl-body'), R_ = nestRun(), ok = !R_.rows.length ? /no sheet panels/.test(b.textContent) : (b.querySelectorAll('.nest-svg').length===R_.sheets && R_.kg > 0 && /\$/.test(b.textContent));
    const html = R_.rows.length ? nestBuildSheets() : ''; const pages = (html.match(/class="pg"/g)||[]).length;
    return res(ok && (!R_.rows.length || pages===R_.rows.length), R_.rows.length ? `${R_.sheets} sheet(s), ${R_.kg.toFixed(1)} kg, $${R_.cost.toFixed(0)}, ${pages} build-sheet pages` : 'tab has no panels', '#ovl-body'); }
  finally{ if(prev) openOvl(prev); else closeOvl(); } });
tAdd('Function','share.sync','Share code (uncompressed form) round-trips a design', ()=>{ const tab = GT.sealed ? 'sealed' : 'tl', d = shareDesign(tab), code = 'LSD1.' + b64u(new TextEncoder().encode(JSON.stringify({ t:tab, v:APP_VERSION, d })));
  const back = JSON.parse(new TextDecoder().decode(unb64u(code.slice(5)))); const same = JSON.stringify(back.d)===JSON.stringify(d); return res(same && back.t===tab, `${code.length} characters, ${same ? 'same design' : 'design changed'}`); });
tAdd('Maths','polar','Polar model: −6 dB at half the coverage angle above pattern control, wider below', ()=>{ const a = polarLevel(90, 800, 4000, 45), b = polarLevel(90, 800, 400, 45), c = polarLevel(90, 800, 4000, 0);
  return res(Math.abs(a + 6) < 1e-9 && b > -6 && c===0, `45° at 4 kHz ${a.toFixed(1)} dB, at 400 Hz ${b.toFixed(1)} dB, on axis ${c} dB`); });
tAdd('Function','polar.ui','MEH polar map draws both planes', ()=>{ const prev = ovlCur; openOvl('polar'); try{ const cv = [...$('ovl-body').querySelectorAll('canvas')]; const px = cv.map(c=>{ const d = c.getContext('2d').getImageData(c.width - 2, 1, 1, 1).data; return d[3]; });
  return res(cv.length===2 && px.every(v=> v===255), `${cv.length} maps drawn`, '#ovl-body'); } finally{ if(prev) openOvl(prev); else closeOvl(); } });
// ---- v3.24 AI checks (pure parts here; the full call path is in Settings > Run AI tests) ----
tAdd('Maths','ai.parse','AI replies: JSON is read from plain, fenced or wrapped text, and junk is refused', ()=>{ const a = aiParseJson('{"answer":"x"}'), b = aiParseJson('Here you go:\n```json\n{"answer":"y"}\n```'), c = aiParseJson('Sure! {"answer":"z","changes":[]} hope that helps'), d = aiParseJson('no json here'), e = aiParseJson('');
  return res(a.ok && b.ok && b.value.answer==='y' && c.ok && c.value.answer==='z' && !d.ok && !e.ok, 'plain / fenced / wrapped read; junk and empty refused'); });
tAdd('Maths','ai.validate','AI changes: unknown settings, wrong types and out-of-range values are refused, never clamped', ()=>{ const F = [{ k:'Qtc', label:'Qtc', type:'num', min:0.5, max:1.2, value:0.707 }, { k:'fill', label:'Stuffing', type:'opt', opts:['none','some','full'], value:'some' }, { k:'bstep', label:'Baffle step', type:'check', value:true }, { k:'ways', label:'Ways', type:'opt', opts:[2,3], value:2 }];
  const v = aiValidateChanges([{ key:'Qtc', value:0.6 }, { key:'Qtc', value:0.65 }, { key:'Qtc2', value:1 }, { key:'fill', value:'lots' }, { key:'fill', value:'full' }, { key:'bstep', value:'false' }, { key:'ways', value:'3' }, { key:'ways', value:4 }, null], F);
  const v2 = aiValidateChanges([{ key:'Qtc', value:5 }], F), v3 = aiValidateChanges('nonsense', F);
  return res(v.ok.length===4 && v.ok.find(x=> x.k==='ways').v===3 && v.ok.find(x=> x.k==='bstep').v===false && v.rejected.length===5 && v2.ok.length===0 && /outside/.test(v2.rejected[0].reason) && v3.ok.length===0, `${v.ok.length} kept, ${v.rejected.length} refused; 5 is refused as out of range`); });
tAdd('Maths','ai.prompt','AI prompt carries the design, the memory and the task, and never an API key', ()=>{ const keep = JSON.stringify(AI.presets); AI.presets = AI.presets.map(x=> Object.assign({}, x)); const g = AI.presets.find(x=> x.id==='groq'); if(g) g.key = 'gsk_TESTKEY_123456';
  try{ const c = aiContext('sealed'), p = aiPrompt({ tab:c.title, fields:c.fields, results:c.results, notes:c.notes, memory:['note: I build with birch ply'], task:'Make it deeper' });
    const ok = /Qtc \|/.test(p) && /birch ply/.test(p) && /TASK: Make it deeper/.test(p) && !/gsk_TESTKEY/.test(p) && p.length <= 14100 && /ONLY one JSON object/.test(p);
    return res(ok, `${p.length} characters, ${c.fields.length} settings, results ${c.results ? 'included' : 'missing'}`); } finally{ AI.presets = JSON.parse(keep); } });
tAdd('Maths','ai.budget','AI call budget: blocks at the hourly limit, frees up after an hour', ()=>{ const now = Date.now(), log = [{ at:now - 10 }, { at:now - 20 }, { at:now - 3700e3 }];
  return res(!aiBudgetOk(log, 2, now) && aiBudgetOk(log, 3, now) && aiBudgetOk([{ at:now - 3700e3 }, { at:now - 3800e3 }], 1, now), 'limit enforced over a rolling hour'); });
tAdd('Maths','ai.errors','AI errors: every failure maps to a plain message', ()=>{ const codes = ['cancelled','not_granted','rate_limited','refused','empty_completion','invalid_json','sampling_disabled','upstream_error','something_new'].map(aiFromSampleCode); const bad = codes.filter(c=> !AI_ERRORS[c]);
  return res(!bad.length && aiErr('timeout').message.length > 20, bad.length ? 'unmapped: '+bad.join(', ') : 'all mapped'); });
tAdd('Structure','ai.fields','AI sees every design tab\'s settings with valid ranges', ()=>{ const bad = []; ['tl'].concat(Object.keys(GT)).forEach(tab=>{ const F = aiFields(tab); if(tab!=='tl' && !F.length && GT[tab].sections.length) bad.push(tab+': none');
    F.forEach(f=>{ if(f.type==='num' && !(f.min <= f.max && isFinite(f.min))) bad.push(tab+'.'+f.k+' range'); if(f.type==='opt' && !(f.opts && f.opts.length)) bad.push(tab+'.'+f.k+' options'); if(f.type==='num' && (f.value < f.min - 1e-9 || f.value > f.max + 1e-9) && tab!=='tl') bad.push(tab+'.'+f.k+'='+f.value+' outside'); }); });
  return res(!bad.length, bad.length ? bad.slice(0, 6).join('; ') : 'all tabs described'); });
tAdd('Function','ai.ui','AI assistant and AI Settings windows open and show their controls', ()=>{ const prev = ovlCur;
  try{ openOvl('ai'); const a = !!$('ovl-body').querySelector('[data-ai=explain]') && !!$('ovl-body').querySelector('#ai-q'); openOvl('settings'); const b = $('ovl-body').querySelectorAll('input[name=ai-act]').length===AI.presets.length && !!$('ovl-body').querySelector('#ai-self');
    return res(a && b, `assistant ${a ? 'ok' : 'missing controls'}, settings ${b ? AI.presets.length+' providers' : 'missing controls'}`, '#ovl-body'); } finally{ if(prev) openOvl(prev); else closeOvl(); } });
tAdd('Function','test.reenter','Opening the Test window before any run, while checks are running, does not start a second run (v3.24 hang fix)', ()=>{ const keep = tLast, prev = ovlCur, n0 = tRunning; let ok, d;
  try{ tLast = null; openOvl('test'); ok = tRunning===n0 && /Running the checks/.test($('ovl-body').textContent); d = ok ? 'window shows "running" and waits' : 'nested run started'; } finally{ tLast = keep; if(prev && prev!=='test') openOvl(prev); else if(prev) { ovlCur = prev; } else closeOvl(); }
  return res(ok, d, '#ovl-body'); });
tAdd('Function','hdr.lib','Library button in the header, just left of the theme button at the right end, opens the Library', ()=>{ const b = $('btn-lib'); if(!b) return res(false, 'no button', '.hright');
  const r = b.getBoundingClientRect(); if(!r.width) return res(false, 'hidden', '#btn-lib'); const top = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
  const prev = ovlCur; b.click(); const ok = ovlCur==='library'; if(prev) openOvl(prev); else closeOvl();
  const q = $('btn-theme').getBoundingClientRect(), next = innerWidth - q.right < 40 && q.left >= r.right && q.left - r.right < 24;
  return res(ok && next && (top===b || b.contains(top)), `${ok ? 'opens the Library' : 'did not open'}, ${next ? 'at the right end' : 'not at the right end'}${top===b || b.contains(top) ? '' : ', covered'}`, '#btn-lib'); });
tAdd('Function','print.ui','Free shape: wall port section only for enclosures, mount switch only when splitting; Size (v0.388, it replaced the Compact button) shrinks the shape on Compact and Undo restores it', ()=>{ const t = GT.print, keep = JSON.stringify(t.s), p = t.pane; let msg = []; const hist = t.hist.slice(), fut = t.fut.slice(), last = t.last;
  try{ const sec = h=> [...p.querySelectorAll('section.grp')].find(x=> x.querySelector('h2') && x.querySelector('h2').textContent.includes(h));
    Object.assign(t.s, { shape:'sphere', vent:'none', split:true, D:400, det:'lo', fill:'none', cQ:0.8, Fs:60, Qts:0.4, Qes:0.45, Vas:6, size:'custom' }); gRefresh(t);
    const vs = sec('Port'), mount = p.querySelector('[data-gf="mount1"]'), sz = p.querySelector('select[data-g="size"]');
    if(!vs || vs.style.display!=='none') msg.push('a sealed box shows a Port section'); t.s.vent = 'round'; gRefresh(t); if(!vs || vs.style.display==='none') msg.push('no Port section on a ported sphere'); t.s.vent = 'none'; gRefresh(t); if(false) msg.push(''); if(!sz || !sz.closest('[data-gf]') || sz.closest('[data-gf]').style.display==='none') msg.push('Size hidden on a sphere'); if(sec('Compact')) msg.push('the Compact section is still there'); if(!mount || mount.style.display==='none') msg.push('mount switch hidden while splitting');
    t.s.shape = 'os'; gRefresh(t); if(vs && vs.style.display!=='none') msg.push('port section shown on a horn');
    t.s.split = false; gRefresh(t); if(mount && mount.style.display!=='none') msg.push('mount switch shown without splitting');
    Object.assign(t.s, { shape:'sphere', split:true, D:400, size:'custom' }); gRefresh(t); gCommit(t); const before = t.s.D; sz.value = 'compact'; sz.dispatchEvent(new Event('change')); clearTimeout(t.timer); gCommit(t);
    if(!(t.s.D < before)) msg.push('Compact did not shrink ('+t.s.D+')'); if(t.s.size!=='compact') msg.push('Size reads ' + t.s.size); gHist(t, 'undo'); if(t.s.D!==before) msg.push('undo did not restore the size');
  } finally{ clearTimeout(t.timer); t.s = JSON.parse(keep); t.hist = hist; t.fut = fut; t.last = last; try{ lsdLS.setItem(G_KEY + t.id, keep); }catch(e){} gRefresh(t); }
  return res(!msg.length, msg.length ? msg.join('; ') : 'sections follow the shape; Compact shrinks and undoes', '#print-sidebar'); });
tAdd('Function','store.lib','Library drivers are kept even when browser storage is blocked, and brand + model is the label', ()=>{ const keep = JSON.stringify(LIBU), raw = lsdLS.getItem(LIB_KEY); let msg = [];
  try{ LIBU.drivers.push(libClean({ id:'utest1', brand:'Testbrand', model:'TB-1', Fs:50, Qts:0.4, Vas:10, Sd:120 })); libSave();
    const back = JSON.parse(lsdLS.getItem(LIB_KEY)||'{}'); if(!back.drivers || !back.drivers.some(d=> d.id==='utest1')) msg.push('not kept after saving');
    if(!lsdLS.synced(LIB_KEY) || !lsdLS.synced('lsd-gt-print') || lsdLS.synced('lsd-ai')) msg.push('wrong keys go to the database');
    const r = LIBU.drivers.find(d=> d.id==='utest1'); if(libLabel(r)!=='Testbrand TB-1') msg.push('label '+libLabel(r)); if(libLabel({ brand:'Peerless', model:'Peerless TC9' })!=='Peerless TC9') msg.push('brand repeated');
    const s = Object.assign({}, GT.print.defaults); drvUse(r, s); if(s.drvName!=='Testbrand TB-1') msg.push('tab label '+s.drvName);
  } finally{ LIBU = JSON.parse(keep); libSave(); void raw; }
  return res(!msg.length, msg.length ? msg.join('; ') : 'kept and labelled by brand + model ('+lsdLS.status+')', '#ovl-body'); });
tAdd('Maths','store.merge','Database copy: a newer saved value loads into the app, an older one is replaced by this device\'s', ()=>{ const k = 'lsd-gt-zzztest'; let got = null; lsdLS.on(x=> x===k, (x, v)=>{ got = v; });
  lsdLS.merge({ [k]:{ v:'remote-new', t:Date.now() + 1e7 } }); const a = got==='remote-new' && lsdLS.getItem(k)==='remote-new';
  got = null; lsdLS.merge({ [k]:{ v:'remote-old', t:1 } }); const b = got===null && lsdLS.getItem(k)==='remote-new';
  lsdLS.removeItem(k);
  return res(a && b, `newer remote ${a ? 'loaded' : 'NOT loaded'}, older remote ${b ? 'ignored' : 'overwrote the local value'}`); });
tAdd('Function','flow.header','The header shows no design tabs, and every design still opens by name', ()=>{ const keep = window.appTab, msg = [];
  try{ if($('apptabs').offsetParent || getComputedStyle($('apptabs')).display!=='none') msg.push('the header still shows tabs'); if($('tabs-burger').offsetParent) msg.push('the tab menu button is still showing');
    ['sealed','ported','tl','print','ob','esl','planar','meh','xo','room'].forEach(id=>{ setAppTab(id); if(window.appTab!==id || $('tab-' + id).hidden) msg.push(id + ' did not open'); });
    const hs = $('hsum'); if(!hs || !hs.textContent.trim()) msg.push('no design summary in the header'); }
  finally{ setAppTab(keep); }
  return res(!msg.length, msg.join('; ') || 'no tabs in the header; 10 designs and views open', 'header'); });
tAdd('Function','gt.marks','Box tabs: numbered panels, light-blue stuffing or lining (the 3D print\'s is lining, v0.389) and a coloured air volume follow their switches', ()=>{ const keep = { n:APP.showNums, st:APP.showStuff, v:APP.showVol }, msg = [];
  const scan = (id, over)=>{ const t = GT[id], sx = Object.assign({}, t.defaults, over), d = t.compute(sx), g = new THREE.Group(); t.draw(g, d, sx); const lab = [], o = { lab, pts:null, vol:null, lin:null }; g.traverse(c=>{ if(c.userData.label) lab.push(c.userData.label); if(c.userData.stuffing) o.pts = c; if(c.userData.lining) o.lin = c; if(c.userData.volume) o.vol = c; }); o.d = d; return o; };
  try{ APP.showNums = APP.showStuff = APP.showVol = true;
    const a = scan('sealed', { fill:'some', vbMode:'qtc', Qtc:0.707 }); if([1,2,3,4,5,6].some(n=> !a.lab.includes(n))) msg.push('sealed panels '+a.lab.join(','));
    if(!a.pts || a.pts.material.color.getHex()!==0x8fd3ff) msg.push('sealed stuffing missing or not light blue'); if(!a.vol || a.vol.userData.volume!=='good') msg.push('Qtc 0.707 box not green ('+(a.vol && a.vol.userData.volume)+')');
    const tiny = scan('sealed', { vbMode:'vb', Vb:3, fill:'none' }); if(tiny.pts) msg.push('stuffing drawn with no stuffing'); if(!tiny.vol || tiny.vol.userData.volume!=='bad') msg.push('a far too small box is not red');
    const p = scan('ported', { pType:'slot', sH:40, sW:0 }); if(!p.lab.includes(7)) msg.push('slot shelf not numbered'); const ob = scan('ob', { Nd:2, wing:80 }); if(![1,2,3].every(n=> ob.lab.includes(n))) msg.push('open baffle parts '+ob.lab.join(','));
    APP.showParts = true; const pr = scan('print', { shape:'sphere', linMat:'dacron', linT:25, linC:'all', lining:'lined', vent:'none', split:true, plate:'small', D:260, det:'lo' }); if(pr.lab.length !== pr.d.parts.length) msg.push(`print: ${pr.lab.length} numbers for ${pr.d.parts.length} parts`); if(!pr.lin || !pr.vol) msg.push('print lining / volume missing'); if(pr.pts) msg.push('print still draws the old stuffing');
    APP.showNums = APP.showStuff = APP.showVol = false; const off = scan('sealed', { fill:'full' }); if(off.lab.length || off.pts || off.vol) msg.push('still drawn with the switches off');
  } finally{ APP.showNums = keep.n; APP.showStuff = keep.st; APP.showVol = keep.v; }
  return res(!msg.length, msg.length ? msg.join('; ') : 'numbers, stuffing and volume colour all follow the switches'); });
tAdd('Structure','gt.boxcut','Box model is built the way the cut list says (top and bottom over the sides, baffles between)', ()=>{ const t = GT.sealed, d = t.compute(t.s), g = new THREE.Group(); t.draw(g, d, t.s); const dims = []; g.traverse(c=>{ if(c.geometry && c.geometry.type==='BoxGeometry' && !c.userData.volume) dims.push(c.geometry.parameters); });
  const b = d.box, T = t.s.t, has = (w, h, dd)=> dims.some(p=> Math.abs(p.width - w) < 0.01 && Math.abs(p.height - h) < 0.01 && Math.abs(p.depth - dd) < 0.01);
  const ex = []; g.traverse(c=>{ if(c.geometry && c.geometry.type==='ExtrudeGeometry' && !c.userData.drvModel && !c.userData.brace && !c.userData.wall){ c.geometry.computeBoundingBox(); ex.push(c.geometry.boundingBox); } }), baf = sgn=>{ const L = ex.filter(bb=> (bb.max.z + bb.min.z)*sgn > 0); if(!L.length) return false; const z0 = Math.min(...L.map(bb=> bb.min.z)), z1 = Math.max(...L.map(bb=> bb.max.z)); return L.every(bb=> Math.abs(bb.max.x - bb.min.x - (b.W - 2*T)) < 0.05 && Math.abs(bb.max.y - bb.min.y - (b.H - 2*T)) < 0.05) && Math.abs(z1 - z0 - T) < 0.05 && Math.abs(Math.abs(sgn > 0 ? z1 : z0) - b.D/2) < 0.05; };
  const ok = has(b.W, T, b.D) && has(T, b.H - 2*T, b.D) && baf(1) && baf(-1); return res(ok, ok ? 'top/bottom W×D, sides between them, baffles (with their cut-outs) between all four' : 'panel sizes do not match the cut list'); });
tAdd('Maths','acc','Every model shows an accuracy estimate (30–100%) with its reasons, and generic driver data lowers it', ()=>{ const bad = []; ['sealed','ported','ob','esl','planar','xo','room','print'].forEach(id=>{ const t = GT[id], a = modelAccuracy(id, t.compute(t.s), t.s); if(!a || !(a.pct >= 30 && a.pct <= 100) || !a.text) bad.push(id); });
  const real = modelAccuracy('sealed', GT.sealed.compute(Object.assign({}, GT.sealed.defaults, { drvName:'Peerless TC9FD18-08' })), Object.assign({}, GT.sealed.defaults, { drvName:'Peerless TC9FD18-08' })), G0 = Object.assign({}, GT.sealed.defaults, { Fs:32, Qts:0.38, Qes:0.42, Vas:40, Sd:220, Xmax:6, Re:5.6, Pe:100, drvName:'Typical 8″ woofer' }), gen = modelAccuracy('sealed', GT.sealed.compute(G0), G0);
  const tl = /^\d+/.test(($('s-acc')||{}).textContent||''); return res(!bad.length && real.pct > gen.pct && tl, bad.length ? 'missing: '+bad.join(', ') : `real data ${real.pct}% vs generic ${gen.pct}%${tl ? '' : ', TL readout empty'}`); });
tAdd('Structure','lib.icon','Library button shows a book', ()=>{ const svg = $('btn-lib') && $('btn-lib').querySelector('svg'); const ok = !!svg && !svg.querySelector('rect, circle') && svg.querySelectorAll('path').length===1 && svg.getBoundingClientRect().width >= 16; return res(ok, ok ? 'book' : 'not a book', '#btn-lib'); });
tAdd('Function','lib.savebar','Library: Save sits first in the top bar and stays grey until there is something to save', ()=>{ const keep = LV.mode, prev = ovlCur; let msg = '';
  try{ LV.mode = 'sheet'; openOvl('library'); const tools = $('ovl-tools'), sv = $('lib-save');
    if(!sv || tools.firstElementChild!==sv) msg = 'Save is not the first button in the bar';
    else { if(!sv.disabled) msg = 'Save is live with nothing to save'; [...tools.children].find(b=> b.textContent==='New').click(); const was = sv.disabled, inp = $('ovl-body').querySelector('[data-lf=Fs]');
      inp.value = '33'; inp.dispatchEvent(new Event('input')); if(!msg && !was) msg = 'Save is live on an empty form'; else if(!msg && sv.disabled) msg = 'Save did not light up after a change'; } }
  finally{ LV.mode = keep==='new' ? 'sheet' : keep; LV.dirty = false; if(prev) openOvl(prev); else closeOvl(); }
  return res(!msg, msg || 'first in the bar, grey until a value changes', '#ovl-tools'); });
tAdd('Structure','tabs.libbtn','Library is in the Undo / Redo / Save / Load row of every tab that uses a driver, and only there', ()=>{ const rows = [...document.querySelectorAll('.sidetop .histrow')], bad = [];
  rows.forEach(r=>{ const pane = r.closest('.tabpane'), id = pane ? pane.id.replace('tab-', '') : '', uses = id==='tl' || id==='meh' || !!(GT[id] && GT[id].useDriver), has = !!r.querySelector('[data-ovl=library]'); if(uses!==has) bad.push(id + (has ? ' has' : ' lacks') + ' Library'); });
  const oneRow = rows.filter(r=> r.offsetParent).every(r=>{ const t = [...r.children].filter(b=> b.offsetParent).map(b=> Math.round(b.getBoundingClientRect().top)); return t.every(x=> Math.abs(x - t[0]) < 2); });
  return res(rows.length >= 10 && !bad.length && oneRow, bad.join(', ') || `${rows.length} rows${oneRow ? ', one line each' : ', buttons wrap'}`, '.sidetop .histrow'); });
tAdd('Function','gt.checks','Box tabs: Checks is its own collapsible section, counts every check and colours it red, yellow or green', ()=>{ const t = GT.ported; let msg = '';
  gRefresh(t); const sec = t.pane.querySelector('section.grp.g-chk'), n = t.notes(t.d, t.s).length + (t.acc ? 1 : 0);
  if(!sec || sec.closest('.sidetop')) msg = 'Checks is not a section of its own';
  else { const h2 = sec.querySelector('h2'), shown = sec.querySelectorAll('.g-note').length, cnt = [...sec.querySelectorAll('.cb')].reduce((a, c)=> a + +c.textContent, 0);
    if(!h2.querySelector('.chev')) msg = 'not collapsible'; else if(shown!==n || cnt!==n) msg = `${shown} checks shown, counts add to ${cnt}, expected ${n}`;
    const key = 'lsd-col2-' + t.pane.querySelector('.sidepane').id + '-Checks'; if(!msg && lsdLS.getItem(key)===null && !sec.classList.contains('collapsed')) msg = 'not folded away by default';
    const col = k=>{ const d = document.createElement('div'); d.className = 'g-note ' + k; sec.querySelector('.g-notes').appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; };
    const red = col('bad'), yel = col('warn'), grn = col(''); const rgb = c=> c.match(/\d+/g).map(Number);
    const [r1, g1, b1] = rgb(red), [r2, g2, b2] = rgb(yel), [r3, g3, b3] = rgb(grn);
    if(!msg && !(r1 > g1 + 40 && r1 > b1 + 40)) msg = 'problems are not red (' + red + ')'; if(!msg && !(r2 > b2 + 60 && g2 > b2 + 40)) msg = 'warnings are not yellow (' + yel + ')'; if(!msg && !(g3 > r3 + 20 && g3 > b3 - 10)) msg = 'fine checks are not green (' + grn + ')'; }
  return res(!msg, msg || `${n} checks, coloured by status`, '.g-chk'); });
tAdd('Visual','menu.fit','Header menu fits the window: no text spills out and it scrolls when taller than the window', ()=>{ hmSet(true); const m = $('hm-menu'); let msg = '';
  try{ const r = m.getBoundingClientRect(); if(r.left < -1 || r.right > window.innerWidth + 1) msg = `menu ${Math.round(r.left)}–${Math.round(r.right)} px in a ${window.innerWidth} px window`;
    const spill = [...m.querySelectorAll('.hm-item, .hm-item small')].filter(e=> e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > r.right + 1); if(!msg && spill.length) msg = spill.length + ' items spill out (' + spill[0].textContent.trim().slice(0, 20) + ')';
    if(!msg && r.bottom > window.innerHeight + 1) msg = 'runs off the bottom of the window'; if(!msg && m.scrollHeight > m.clientHeight + 1 && getComputedStyle(m).overflowY==='visible') msg = 'taller than the window and cannot scroll'; }
  finally{ hmSet(false); }
  return res(!msg, msg || 'fits and scrolls', '#hm-menu'); });
tAdd('Function','tabs.groups','Speaker type lists every design, opens the one you pick from any view and lights it; Material shows on the boxes only', ()=>{ const keep = window.appTab, msg = [], kpr = JSON.stringify(GT.print.s), back = flowTestKeep();
  try{ setAppTab('sealed'); FLOW_TYPES.forEach(([m])=>{ const tb = m==='horn' ? 'print' : m; if(FLOW_OFF.includes(m)) flowType(m); else document.querySelector('.tabpane:not([hidden]) .typesel').querySelector(`[data-sel="${m}"]`).click(); if(window.appTab!==tb || $('tab-' + tb).hidden){ msg.push(m + ' not opened'); return; }
      const pane = $('tab-' + tb), sel = pane.querySelector('.typesel');
      if(!sel || sel.querySelectorAll('button').length!==FLOW_TYPES.length) msg.push(m + ' has no type list'); else if(!sel.querySelector(`[data-sel="${m}"]`).classList.contains('active') || sel.querySelectorAll('.active').length!==1) msg.push(m + ' not shown as picked');
      const mt = pane.querySelector('.matsel'), mts = mt && pane.querySelector('.sidepane > section[data-flow="mat"]'), mtOn = mts && mts.style.display!=='none'; if(ENC_TYPES.includes(m)){ if(!mtOn || !mt.querySelector('[data-mat="sheets"]').classList.contains('active')) msg.push(m + ' material not shown'); } else if(mtOn) msg.push(m + ' has a Material section');
      if($('hsum').textContent.toLowerCase().indexOf(FLOW_NAMES[m].toLowerCase()) < 0) msg.push('header summary wrong for ' + m); });
    setAppTab('ported'); setAppTab('room'); if(FLOW.spk!=='ported') msg.push('the Room view forgot the speaker'); if(!$('tab-room').querySelector('.typesel [data-sel="ported"]').classList.contains('active')) msg.push('the Room view does not show the speaker type');
    $('tab-room').querySelector('.typesel [data-sel="tl"]').click(); if(window.appTab!=='tl' || $('tab-tl').hidden) msg.push('a type picked in the Room view did not open'); }
  finally{ back(); const t = GT.print; Object.keys(t.s).forEach(x=> delete t.s[x]); Object.assign(t.s, JSON.parse(kpr)); t.lastFix = null; gRefresh(t); clearTimeout(t.timer); t.last = gSnap(t); setAppTab(keep); }
  return res(!msg.length, msg.join('; ') || '7 types, picked from any view', '.typesel'); });
tAdd('Function','b5.material','Material Free shape opens the print and the type sets it (Sealed closed, Ported vented, TL a line); Sheets goes back', ()=>{ const keep = window.appTab, ps = Object.assign({}, GT.print.s), msg = [], back = flowTestKeep();
  try{ setAppTab('tl'); $('tab-tl').querySelector('.matsel [data-mat="print"]').click(); if(window.appTab!=='print') msg.push('Free shape not opened'); else if(encPrintType()!=='tl') msg.push('print not made a line (' + encPrintType() + ')');
    const sel = $('tab-print').querySelector('.typesel'); sel.querySelector('[data-sel="sealed"]').click(); if(GT.print.s.vent!=='none' || prtFam(GT.print.s)!=='enc') msg.push('Sealed did not close the print');
    sel.querySelector('[data-sel="ported"]').click(); if(!['round','slot','wall'].includes(GT.print.s.vent)) msg.push('Ported did not add a port'); if(!sel.querySelector('[data-sel="ported"]').classList.contains('active')) msg.push('Ported not lit');
    if(!$('tab-print').querySelector('.matsel [data-mat="print"]').classList.contains('active')) msg.push('Free shape not lit');
    $('tab-print').querySelector('.matsel [data-mat="sheets"]').click(); if(window.appTab!=='ported') msg.push('Sheets opened ' + window.appTab); }
  finally{ back(); Object.keys(GT.print.s).forEach(k=> delete GT.print.s[k]); Object.assign(GT.print.s, ps); gRefresh(GT.print); clearTimeout(GT.print.timer); setAppTab(keep); }
  return res(!msg.length, msg.join('; ') || 'material and type work both ways', '.matsel'); });
tAdd('Visual','b5.layout','Undo row first, the Speaker type selector in the card style (13.5 px, v0.388), driver on the Driver heading, Checks last, all dropdown arrows one size', ()=>{ const keep = window.appTab, msg = [];
  try{ setAppTab('tl'); ['sealed','ob'].forEach(id=>{ setAppTab(id); const pane = $('tab-' + id), top = pane.querySelector('.sidetop'), h = top.querySelector('.histrow'), g = pane.querySelector('.segsel-type').parentElement.querySelector('.mr-v');
      if(top.querySelector('.seg, .typesel, .selhead')) msg.push(id + ': something besides the Undo row at the top');
      if(!(h && g && (h.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING))) msg.push(id + ': selector above the Undo row'); else if(g.getBoundingClientRect().top < h.getBoundingClientRect().bottom - 1) msg.push(id + ': selector overlaps Undo');
      const fs = parseFloat(getComputedStyle(g.parentElement.querySelector('.mr-v') || g).fontSize); if(Math.abs(fs - 14) > 0.3) msg.push(id + ' selector text ' + fs + 'px'); });
    document.querySelectorAll('.sidepane').forEach(p=>{ const ss = [...p.querySelectorAll(':scope > section.grp')], c = p.querySelector('section.g-chk'); if(c && ss[ss.length-1]!==c) msg.push(p.id + ': Checks not last'); });
    setAppTab('sealed'); const hd = GT.sealed.pane.querySelector('.h2-drv'); if(!hd || hd.hidden || hd.textContent!==drvShort(GT.sealed.s.drvName) || hd.title.indexOf(GT.sealed.s.drvName) < 0) msg.push('no driver name on the Driver heading'); else { const sec = hd.closest('section'), was = sec.classList.contains('collapsed'); hd.click(); if(ovlCur!=='library') msg.push('driver name did not open the Library'); if(sec.classList.contains('collapsed')!==was) msg.push('heading folded'); if(ovlCur) closeOvl(); }
    if(GT.sealed.pane.querySelector('.g-drvrow')) msg.push('old driver row still there'); if(!$('tl-drvname')) msg.push('TL Driver heading has no driver');
    const sz = [...GT.sealed.pane.querySelectorAll('section.grp:not(.ws-off) > h2 > .chev')].map(e=> getComputedStyle(e, '::after').fontSize + getComputedStyle(e, '::after').content); if(!sz.length || new Set(sz.map(v=> parseFloat(v))).size!==1 || sz.some(v=> !/[+\u2212]/.test(v))) msg.push('+ signs ' + sz.join('/'));
    const se = document.querySelector('.sidepane select'); if(se && !/gradient|url/.test(getComputedStyle(se).backgroundImage)) msg.push('drop-down lists keep the browser arrow'); }
  finally{ setAppTab(keep); }
  return res(!msg.length, msg.join('; ') || 'layout as asked', '.sidetop'); });
tAdd('Maths','tl.tilt','TL lean back keeps the line length, tuning and volume, lowers the enclosure and leans the model', ()=>{ const s0 = Object.assign({}, state, { tilt:0, lockH:false, lockD:false, lockW:false }), a = computeDesign(s0), b = computeDesign(Object.assign({}, s0, { tilt:15 })), c = Math.cos(15*Math.PI/180), msg = [];
  if(Math.abs(a.builtLength - b.builtLength) > 1 || Math.abs(a.f1 - b.f1) > 0.05) msg.push(`length ${a.builtLength.toFixed(0)} → ${b.builtLength.toFixed(0)} mm`);
  if(!b.heightClamped && !a.heightClamped && Math.abs(b.hint/(a.hint*c) - 1) > 0.01) msg.push(`lane height ${b.hint.toFixed(0)} vs ${(a.hint*c).toFixed(0)}`);
  if(!b.heightClamped && !a.heightClamped && Math.abs(b.lineVolumeL/a.lineVolumeL - 1) > 0.01) msg.push(`volume ${a.lineVolumeL.toFixed(1)} → ${b.lineVolumeL.toFixed(1)} L`);
  const fr = buildCutList(b).find(r=> /Front baffle/.test(r.part)); if(!fr || !/bevelled 15°/.test(fr.note) || Math.abs(fr.h - b.hext/c) > 0.5) msg.push('front panel not lengthened and bevelled');
  const keep = state.tilt; try{ state.tilt = 15; refresh(); if(group.matrixAutoUpdate || Math.abs(group.matrix.elements[6] + Math.tan(15*Math.PI/180)) > 1e-6) msg.push('the model does not lean'); } finally{ state.tilt = keep; refresh(); }
  if(!(state.tilt > 0) && !group.matrixAutoUpdate) msg.push('the lean was not cleared');
  return res(!msg.length, msg.join('; ') || `same ${b.builtLength.toFixed(0)} mm line, ${(a.hext - b.hext).toFixed(0)} mm lower at 15°`); });
tAdd('Structure','storage.create','Saving creates the app database record first (merging into a record that does not exist is refused)', ()=>{ const src = String(lsdLS.flush), ok = /set\(full\(\)\)/.test(src) && !/not_found/.test(src);
  return res(ok, ok ? 'first save uses set(), later ones update(); now: ' + lsdLS.status : 'saving still depends on update() working on a missing record'); });
tAdd('Maths','tl.tilthole','TL leaning front: driver holes stay round on the panel and are bored square to it', ()=>{ const th = 15*Math.PI/180, k = Math.tan(th), w = 260, h = 900, t = 18, r = 80, geo = frontBaffleGeometry(w, h, t, [{ x:0, y:450, r }], null, th), p = geo.attributes.position;
  const rim = z0=>{ const o = []; for(let i=0;i<p.count;i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if(Math.abs(z - z0) < 1e-6 && Math.abs(Math.abs(x) - w/2) > 1 && y > 1 && y < h - 1) o.push([x, y, z - k*y]); } return o; };
  const f = rim(t/2), b = rim(-t/2), bc = a=> [0,1,2].map(j=> (Math.min(...a.map(q=> q[j])) + Math.max(...a.map(q=> q[j])))/2), cf = bc(f), cb = bc(b);
  const rad = f.map(q=> Math.hypot(q[0]-cf[0], q[1]-cf[1], q[2]-cf[2])), dev = Math.max(...rad) - Math.min(...rad), ang = Math.atan2(cf[1]-cb[1], cf[2]-cb[2])*180/Math.PI;
  return res(f.length > 20 && dev < 0.5 && Math.abs(Math.max(...rad) - r) < 0.5 && Math.abs(ang - 15) < 0.2, `round to ${dev.toFixed(2)} mm (Ø${(2*Math.max(...rad)).toFixed(1)}), bored ${ang.toFixed(1)}° up from horizontal`); });
tAdd('Function','tl.vcube','The view cube shows the face the camera is looking at', ()=>{ const keep = camera.position.clone(), bad = [], faces = { front:[0,0,1], back:[0,0,-1], right:[1,0,0], left:[-1,0,0], top:[0,1,0], bottom:[0,-1,0] };
  try{ [[0.3, 0.5], [2.2, 1.1], [-1.0, 1.3], [3.0, 0.35], [-2.4, 0.8]].forEach(([az, pol])=>{ const tg = controls.target, R = camera.position.distanceTo(tg); camera.position.set(tg.x + R*Math.sin(pol)*Math.sin(az), tg.y + R*Math.cos(pol), tg.z + R*Math.sin(pol)*Math.cos(az)); controls.update(); updateViewCube();
      const v = camera.position.clone().sub(controls.target).normalize(), M = new DOMMatrix(vcubeEl.style.transform); let want = null, wb = -2, got = null, gb = -2;
      Object.entries(faces).forEach(([name, n])=>{ const dw = n[0]*v.x + n[1]*v.y + n[2]*v.z; if(dw > wb){ wb = dw; want = name; } const q = M.transformPoint(new DOMPoint(n[0], -n[1], n[2], 0)); if(q.z > gb){ gb = q.z; got = name; } });
      if(want!==got) bad.push(`${want} shown as ${got}`); }); }
  finally{ camera.position.copy(keep); controls.update(); updateViewCube(); }
  return res(!bad.length, bad.join('; ') || 'shows the right face from five directions', '#vcube-wrap'); });
tAdd('Structure','gt.cabinet','Menu order on every design: Speaker type, Driver, Material (v0.389, first), the box (Box, Port, Lining or Stuffing; the line on a TL), Bracing, Cut-outs, Driver positions, Limits & graph, Room, Cut list, Display, Checks, then Optimise; the 3D print reads Material, Box, Port, Lining, Printing, Cut-outs; v0.535: Shape and Speaker location sit straight under Speaker type; nothing nested; main headings only', ()=>{ const bad = [], keep = window.appTab;
  try{ FLOW_SPK.forEach(id=>{ setAppTab(id); const sp = flowPane(id), secs = [...sp.children].filter(x=> x.matches('section.grp:not(.pt-row):not(.pt-add)') && x.style.display!=='none' && !x.hidden), T = secs.map(flowTitle), at = n=> T.indexOf(n), box = ['sealed','ported','tl','print'].includes(id);
      if(T[0]!=='Speaker type') bad.push(id + ': starts with ' + T[0]); { const sh = ['sealed','ported','print','ob'].includes(id); if(sh ? T[1]!=='Shape' || T[2]!=='Speaker location' : T[1]!=='Speaker location') bad.push(id + ': under Speaker type ' + T.slice(1, 3).join(', ')); T.splice(1, sh ? 2 : 1); secs.splice(1, sh ? 2 : 1); } if(T[T.length-1]!=='Checks') bad.push(id + ': ends with ' + T[T.length-1]);
      const ob = secs[secs.length-1].nextElementSibling; if(!ob || !ob.matches('.optbox') || !ob.querySelector('.optbtn')) bad.push(id + ': no Optimise button under Checks');
      if(at('Room') < 0 || at('Room') > Math.max(at('Cut list'), at('Parts list'))) bad.push(id + ': Room not before the cut list');
      if(box){ const exp = id==='tl' ? ['Material','Line tuning','Stuffing','Enclosure'] : id==='print' ? ['Material','Box','Driver positions','Lining','Printing','Cut-outs'] : id==='sealed' ? ['Material','Box','Stuffing','Driver chambers','Bracing','Cut-outs','Driver positions','Wall vibration','Limits & graph'] : ['Material','Box','Port','Lining','Driver chambers','Bracing','Cut-outs','Driver positions','Wall vibration','Limits & graph'];
        const ad = ['sealed','ported'].includes(id) ? 1 : 0; if(ad && at('Add driver')!==1) bad.push(id + ': Add driver not first under Speaker type');
        if(at('Driver')!==1 + ad || exp.some((n, i)=> at(n)!==2 + ad + i) || secs.some(x=> x.classList.contains('flow-sub') && x.dataset.par==='enc')) bad.push(id + ': order is ' + T.slice(0, 2 + exp.length).join(', ')); } else if(at('Material') >= 0) bad.push(id + ': has Material');
      if(id==='ob' && at('Driver')!==(at('Add driver')===1 ? 2 : 1)) bad.push('ob: Driver not second');
      const sub = [...sp.querySelectorAll('h1, h3, h4, h5, .selhead')].filter(x=> x.offsetParent); if(sub.length) bad.push(id + ': ' + sub.length + ' sub-heading(s), e.g. ' + sub[0].textContent.trim().slice(0, 20));
      if(sp.querySelector('.encbox, .grpbox')) bad.push(id + ': old selector boxes still there'); });
    ['sealed','ported'].forEach(id=>{ const sec = GT[id].sections.find(x=> x.h==='Shape'); if(!sec || !['shape','prop','rH','rD'].every(k=> sec.f.some(f=> f.k===k))) bad.push(id + ': Shape section lacks the shape settings'); const bx = GT[id].sections.find(x=> x.h==='Box'); if(!bx || bx.f.some(f=> f.k==='shape')) bad.push(id + ': no Box section, or the shape is in it'); }); }
  finally{ setAppTab(keep); }
  return res(!bad.length, bad.join('; ') || 'build order on all 8 designs', '.sidepane'); });
tAdd('Function','gt.fixes','Checks offer working fixes: power and high-pass for too much excursion, a resized box for a poor Qtc or box size', ()=>{ const msg = [];
  const S = Object.assign({}, GT.sealed.defaults, { Fs:32, Qts:0.38, Qes:0.42, Vas:40, Sd:220, Xmax:6, Re:5.6, Pe:100, drvName:'Typical 8″ woofer', vbMode:'vb', Vb:40, Pin:100, hpf:0 }), d = GT.sealed.compute(S), ns = GT.sealed.notes(d, S), ex = ns.find(x=> /past Xmax/.test(x[1]));
  if(!ex || !ex[2] || !ex[3]) msg.push('excursion check has no power / high-pass fix'); else { const a = Object.assign({}, S); ex[2][1](a); const b = Object.assign({}, S); ex[3][1](b); const da = GT.sealed.compute(a), db = GT.sealed.compute(b);
    if(!(da.L.xFrac <= 1.001)) msg.push(`power fix leaves ${Math.round(da.L.xFrac*100)}% of Xmax`); if(!(db.L.xFrac <= 1.001 && b.hpf > 0)) msg.push(`high-pass fix leaves ${Math.round(db.L.xFrac*100)}% of Xmax`); if(!/Limits & graph/.test(ex[1])) msg.push('does not say where the power setting is'); }
  const sz = ns.find(x=> /^Box size/.test(x[1])); if(!sz || !/Qts is 0\.38/.test(sz[1]) || !/Qtc 0\.\d\d/.test(sz[1]) || !sz[2]) msg.push('box-size check lacks Qts, Qtc or a fix'); else { const c = Object.assign({}, S); sz[2][1](c); const dc = GT.sealed.compute(c); if(Math.abs(dc.Qtc - 0.707) > 0.005) msg.push('Qtc fix gives ' + dc.Qtc.toFixed(3)); }
  const P = Object.assign({}, GT.ported.defaults, { Vb:120 }), pn = GT.ported.notes(GT.ported.compute(P), P), pv = pn.find(x=> /^Box size/.test(x[1]));
  if(!pv || !pv[2]) msg.push('ported box-size check has no QB3 fix'); else { const c = Object.assign({}, P); pv[2][1](c); if(Math.abs(c.Vb - 15*Math.pow(c.Qts, 2.87)*c.Vas) > 0.1) msg.push('QB3 fix gave ' + c.Vb + ' L'); }
  const hpd = GT.sealed.compute(Object.assign({}, S, { hpf:40 })), r40 = hpd.curve.find(p=> p[0] >= 40), r0 = d.curve.find(p=> p[0] >= 40); if(!(r0[1] - r40[1] > 2.5)) msg.push('high-pass does not lower the response');
  if([...ns, ...pn].some(x=> /Air volume colour/.test(x[1]))) msg.push('still says "Air volume colour"');
  return res(!msg.length, msg.join('; ') || 'each fix lands inside the limit'); });
tAdd('Function','gt.fixbtn','A fix button in the Checks list changes the design', ()=>{ const t = GT.sealed, keep = Object.assign({}, t.s); let msg = '';
  try{ Object.assign(t.s, { vbMode:'vb', Vb:60, Pin:100, Xmax:6 }); gRefresh(t); const b = [...t.pane.querySelectorAll('.g-fix')].find(x=> /Qtc 0\.707/.test(x.textContent)); if(!b) msg = 'no resize button shown'; else { b.click(); if(t.s.vbMode!=='qtc' || t.s.Qtc!==0.707) msg = 'button did not change the box'; } }
  finally{ Object.keys(t.s).forEach(k=> delete t.s[k]); Object.assign(t.s, keep); gRefresh(t); clearTimeout(t.timer); }
  return res(!msg, msg || 'the button resizes the box', '.g-chk'); });
tAdd('Structure','rm.audit','Roadmap holds the usability-audit ideas, each with a size, a reason and its source', ()=>{ const a = ROADMAP.filter(r=> /^au-/.test(r.id)), bad = a.filter(r=> !r.t || !r.why || !RM_SIZE[r.size] || !/audit/i.test(r.src||'')), dup = a.length - new Set(a.map(r=> r.id)).size;
  return res(a.length >= 33 && !bad.length && !dup, `${a.length} audit ideas${bad.length ? ', ' + bad.length + ' incomplete' : ''}${dup ? ', ' + dup + ' duplicate ids' : ''}`); });
tAdd('Maths','lib.ldb.parse','Library reads pages copied from loudspeakerdatabase.com (and ignores Bl/√Re)', ()=>{ const list = 'Peerless SLS-P830669\n12″ Woofer 8Ω\nfS\t26 Hz\nSD\t507 cm²\n25 - 1500 Hz\nQTS\t0.39\nxmax\t11 mm\nSPL1W\t89.6 dB\nBl/√RE\t5.2\nPmax\t400 W';
  const page = 'Peerless SLS-P830669 - 12″ Woofer 8Ω\nhttps://loudspeakerdatabase.com/Peerless/SLS-P830669\nfS 26 Hz\nQES 0.43\nQMS 4.6\nQTS 0.39\nVAS 155 l\nSD 507 cm²\nRE 6.2 Ω\nLE 1.3 mH\nMMS 76 g\nBL 13.4 Tm\nxmax 11 mm\nSPL1W 89.6 dB\nBl/√RE 5.4';
  const a = libParseText(list), b = libParseText(page), src = ldbSource(page), bad = [];
  if(!(a.Fs===26 && a.Sd===507 && a.Qts===0.39 && a.Xmax===11 && a.SPL===89.6 && a.Pmax===400 && a.sizeIn===12 && a.kind==='woofer' && a.Znom===8)) bad.push('list: ' + ['Fs','Sd','Qts','Xmax','SPL','Pmax','sizeIn','kind','Znom'].map(k=> k + '=' + a[k]).join(' '));
  if(a.BL!==undefined || a.Re!==undefined) bad.push(`Bl/√Re read as BL ${a.BL} / Re ${a.Re}`);
  if(!(b.Vas===155 && b.Qes===0.43 && b.Re===6.2 && b.BL===13.4 && b.Mms===76)) bad.push('page: ' + ['Vas','Qes','Re','BL','Mms'].map(k=> k + '=' + b[k]).join(' '));
  if(src.site!=='loudspeakerdatabase.com' || !/SLS-P830669$/.test(src.url)) bad.push('source not recorded');
  const rows = libImportRows([a], 'x', ''); if(!(rows[0] && rows[0].rec.brand==='Peerless' && rows[0].rec.model==='SLS-P830669')) bad.push('brand / model ' + (rows[0] && rows[0].rec.brand) + ' / ' + (rows[0] && rows[0].rec.model));
  return res(!bad.length, bad.join('; ') || 'list and page both read, source kept'); });
tAdd('Function','lib.ldb.search','Library: the loudspeakerdatabase.com search opens in the browser with your size range, and its addresses are explained, not fetched', ()=>{ const keep = { mode:LV.mode, msg:LV.importMsg, url:LV.url, lo:LV.ldbLo, hi:LV.ldbHi, spl:LV.ldbSpl }, prev = ovlCur, bad = [];
  if(ldbUrl(6, 8, 88)!=='https://loudspeakerdatabase.com/search/6.0_size_in_8.0/88.0_spl1w') bad.push('search address ' + ldbUrl(6, 8, 88));
  try{ LV.mode = 'import'; LV.importRows = null; openOvl('library'); const b = $('ovl-body'), go = b.querySelector('#ldb-go'), lo = b.querySelector('#ldb-lo');
    if(!go || go.target!=='_blank') bad.push('no search link opening in the browser'); else { const hi = b.querySelector('#ldb-hi'); lo.value = '10'; lo.dispatchEvent(new Event('input')); hi.value = '12'; hi.dispatchEvent(new Event('input')); if(!/10\.0_size_in_12\.0$/.test(go.href)) bad.push('link does not follow the size'); }
    b.querySelector('#lib-url').value = 'https://loudspeakerdatabase.com/Peerless/SLS-P830669'; b.querySelector('[data-lact=fetch]').click();
    if(!/select all/.test(LV.importMsg||'') || /Reading/.test(($('ovl-body').querySelector('[data-lact=fetch]')||{}).textContent||'')) bad.push('the address was not explained'); }
  finally{ Object.assign(LV, { mode:keep.mode, importMsg:keep.msg, url:keep.url, ldbLo:keep.lo, ldbHi:keep.hi, ldbSpl:keep.spl }); if(prev) openOvl(prev); else closeOvl(); }
  return res(!bad.length, bad.join('; ') || 'opens the search, follows the size, explains the block', '#ovl-body .ldb'); });
tAdd('Function','lib.usenow','Library review: Use on this tab saves the checked driver and puts it into the design', ()=>{ const keep = { mode:LV.mode, rows:LV.importRows, ok:LV.reviewOk, sel:LV.sel, tab:window.appTab }, drivers = LIBU.drivers.slice(), prev = ovlCur, t = GT.sealed, ks = Object.assign({}, t.s); let msg = '';
  try{ if(window.appTab!=='sealed') setAppTab('sealed');
    LV.mode = 'import'; LV.importRows = libImportRows([libParseText('Testbrand T-123\n8″ Woofer 8Ω\nfS 31 Hz\nQTS 0.41\nQES 0.45\nVAS 41 l\nSD 220 cm²\nxmax 7 mm\nRE 5.8 Ω')], 'loudspeakerdatabase.com', ''); LV.reviewOk = false; openOvl('library');
    const b = $('ovl-body'), ok = b.querySelector('#lib-ok'), u = b.querySelector('[data-lact=commituse]'); if(!u || !u.disabled) msg = 'no locked Use on this tab button';
    else { ok.checked = true; ok.dispatchEvent(new Event('change')); if(u.disabled) msg = 'did not unlock'; else { u.click(); if(LIBU.drivers.length!==drivers.length + 1) msg = 'not saved'; else if(t.s.drvName!=='Testbrand T-123' || t.s.Fs!==31) msg = 'not put into the design (' + t.s.drvName + ')'; } } }
  finally{ LIBU.drivers = drivers; libSave(); Object.keys(t.s).forEach(k=> delete t.s[k]); Object.assign(t.s, ks); gRefresh(t); clearTimeout(t.timer); Object.assign(LV, { mode:keep.mode, importRows:keep.rows, reviewOk:keep.ok, sel:keep.sel }); if(keep.tab!=='sealed') setAppTab(keep.tab); if(prev) openOvl(prev); else closeOvl(); }
  return res(!msg, msg || 'saved and used in one step', '#ovl-body .rv-ok'); });
tAdd('Function','b1.fixundo','A fix button says what it changed and Undo puts it back', ()=>{ const t = GT.sealed, keep = Object.assign({}, t.s); let msg = '';
  try{ Object.assign(t.s, { vbMode:'vb', Vb:60, Pin:100, Xmax:6, hpf:0 }); t.lastFix = null; gRefresh(t); const b = [...t.pane.querySelectorAll('.g-fix')].find(x=> /^Set power/.test(x.textContent));
    if(!b) msg = 'no power fix'; else { b.click(); const fd = t.pane.querySelector('.g-fixdone'); if(fd.hidden || !/Drive power .*\(was 100 W\)/.test(fd.textContent)) msg = 'no description: ' + fd.textContent.slice(0, 80);
      else { fd.querySelector('.g-undo').click(); if(t.s.Pin!==100) msg = 'Undo left power at ' + t.s.Pin; else if(!t.pane.querySelector('.g-fixdone').hidden) msg = 'line stayed after Undo'; } } }
  finally{ Object.keys(t.s).forEach(k=> delete t.s[k]); Object.assign(t.s, keep); t.lastFix = null; gRefresh(t); clearTimeout(t.timer); }
  return res(!msg, msg || 'says "Drive power 31 W (was 100 W)" and Undo restores it', '.g-fixdone'); });
tAdd('Function','b1.hud','Readouts are coloured by status, a red or yellow one opens its check, and the Speaker type button counts problems', ()=>{ const t = GT.ported, keep = Object.assign({}, t.s), keepTab = window.appTab, msg = [];
  try{ setAppTab('ported'); Object.assign(t.s, { Pin:100, hpf:0 }); gRefresh(t); const ex = [...t.pane.querySelectorAll('.g-hud .stat')].find(x=> /Excursion/i.test(x.textContent)), ps = [...t.pane.querySelectorAll('.g-hud .stat')].find(x=> /Port air/i.test(x.textContent));
    if(!ex || !ex.classList.contains('lv-bad') || !ex.classList.contains('tap')) msg.push('excursion readout not red'); if(!ps || !ps.classList.contains('lv-bad')) msg.push('port speed readout not red');
    const sel = t.pane.querySelector('.typesel [data-sel="ported"] .tab-bad'); if(!sel || !(+sel.textContent >= 1)) msg.push('no count on the Ported button');
    const sec = t.pane.querySelector('section.g-chk'), was = sec.classList.contains('collapsed'); sec.classList.add('collapsed'); if(ex) ex.click(); if(sec.classList.contains('collapsed')) msg.push('tapping did not open Checks'); if(was) sec.classList.add('collapsed'); document.body.classList.remove('side-open'); }
  finally{ Object.keys(t.s).forEach(k=> delete t.s[k]); Object.assign(t.s, keep); gRefresh(t); clearTimeout(t.timer); setAppTab(keepTab); }
  if(!GT.sealed.d) gRefresh(GT.sealed); const acc = GT.sealed.pane.querySelector('.g-hud .stat.acc'); if(!acc || !acc.classList.contains('tap')) msg.push('accuracy readout not tappable');
  return res(!msg.length, msg.join('; ') || 'colours, tap-through and counts work', '.g-hud'); });
tAdd('Maths','b1.defaults','Every starting design opens without a red problem (Sealed and Ported without any warning)', ()=>{ const bad = []; Object.keys(GT).forEach(id=>{ const t = GT[id], s = Object.assign({}, t.defaults), d = t.compute(s), n = t.notes ? t.notes(d, s) : [];
    const red = n.filter(x=> x[0]==='bad'), warn = n.filter(x=> x[0]==='warn'); if(red.length) bad.push(id + ': ' + red[0][1].slice(0, 40)); if(['sealed','ported'].includes(id) && warn.length) bad.push(id + ' warns: ' + warn[0][1].slice(0, 40)); });
  return res(!bad.length, bad.join('; ') || 'no red anywhere at the start'); });
tAdd('Structure','b1.display','Show / hide switches only where they apply (v0.388: on the headings, not in Display): Box and Stuffing or Lining on Sealed, Ported and the 3D print, Printing on the print (v0.389), and the drivers in Settings, Display (v0.450), never on a driver row; Ported port in mm; the TL placeholder and second Library button are hidden', ()=>{ const bad = [], keep = window.appTab, back = flowTestKeep(), keepAll = tKeepAll();
  try{ Object.keys(GT).forEach(id=>{ const p = GT[id].pane; if(p.querySelector('.sidepane [data-app="showStuff"], .sidepane [data-app="showVol"], .sidepane [data-app="showDrv"]')) bad.push(id + ': still in Display'); });
    const want = { sealed:['showVol','showStuff'], ported:['showVol','showStuff'], print:['showVol','showStuff','showParts'], ob:[], esl:[], planar:[] }, drv = { sealed:1, ported:1, print:1, ob:1, esl:0, planar:0 };
    Object.keys(want).forEach(id=>{ if(id==='print'){ flowType('sealed'); encMaterial('print'); } else { if(FLOW.spk==='print') encMaterial('sheets'); flowType(id); } if(window.appTab!==id) return; flowTags(); const sp = flowPane(id), got = [...sp.querySelectorAll('.h2-eye')].map(e=> e.dataset.keys);
      want[id].forEach(k=>{ if(!got.includes(k)) bad.push(id + ': no ' + k + ' switch'); }); got.forEach(k=>{ if(!want[id].includes(k)) bad.push(id + ': stray ' + k + ' switch'); });
      const ty = sp.querySelector(':scope > section[data-flow="type"]'), ds = [...sp.querySelectorAll(':scope > section.grp')].find(x=> flowTitle(x)==='Display'), de = ds && ds.querySelector('.drv-eye'), wf = ty && ty.querySelector('.waysel'), shown = !!(de && !de.closest('.field').hidden);
      if(drv[id] && !shown) bad.push(id + ': no drivers switch in Display'); if(!drv[id] && shown) bad.push(id + ': a drivers switch where nothing is drawn');
      if(ty && ty.querySelector('.drv-eye')) bad.push(id + ': the drivers switch is still in Speaker type'); if(ty && [...ty.querySelectorAll('.field-row label')].map(x=> x.firstChild.textContent.trim()).join()!=='Speaker type,Build from,Bands') bad.push(id + ': the rows are not Speaker type, Build from, Bands'); }); }
  finally{ try{ if(FLOW.spk==='print') encMaterial('sheets'); }catch(e){} back(); keepAll(); setAppTab(keep); }
  const dp = GT.ported.pane.querySelector('[data-g="Dp"]'); if(!dp || Math.abs(+dp.value - GT.ported.s.Dp*10) > 0.01) bad.push('port diameter not shown in mm'); if(!/mm/.test([...GT.ported.pane.querySelectorAll('.g-hud .stat')].map(x=> x.textContent).join())) bad.push('port length not in mm');
  if($('btn-driverlib').offsetParent || $('resonators').offsetParent) bad.push('TL placeholder or second Library still shown');
  return res(!bad.length, bad.join('; ') || 'switches on the right headings only; mm; placeholders hidden'); });
tAdd('Function','b1.guard','A typed number outside its range is used at the limit and the field says so; + / − steppers change it', ()=>{ const t = GT.sealed, keep = Object.assign({}, t.s); let msg = '';
  try{ const el = t.pane.querySelector('[data-g="Fs"]'); el.value = '2'; el.dispatchEvent(new Event('change')); const n = el.closest('.field').querySelector('.g-clamp'); if(t.s.Fs!==5) msg = 'Fs not limited (' + t.s.Fs + ')'; else if(!n || !/using 5/.test(n.textContent)) msg = 'no explanation shown';
    const st = el.parentElement.querySelector('.nstep[data-d="1"]'); if(!st) msg = msg || 'no stepper'; else { st.click(); if(Math.abs(t.s.Fs - 5.1) > 1e-6) msg = msg || 'stepper gave ' + t.s.Fs; } }
  finally{ Object.keys(t.s).forEach(k=> delete t.s[k]); Object.assign(t.s, keep); gRefresh(t); clearTimeout(t.timer); t.pane.querySelectorAll('.g-clamp').forEach(x=> x.remove()); }
  return res(!msg, msg || 'limited, explained and stepped'); });
tAdd('Function','b1.conflict','Settings that fight say who wins: Qtc-set volume and the TL third lock', ()=>{ const t = GT.sealed, msg = []; const n = t.notes(t.compute(t.defaults), t.defaults).find(x=> /set by the target Qtc/.test(x[1])); if(!n || !n[2]) msg.push('no Qtc / volume note');
  const keep = { w:dimLocks.w, d:dimLocks.d, h:dimLocks.h }; try{ ['w','d','h'].forEach(x=>{ if(dimLocks[x]) $('lock-'+x).click(); }); $('lock-w').click(); $('lock-d').click(); $('lock-h').click(); const sw = $('lock-note').querySelectorAll('.tl-lockswap');
    if(sw.length!==2) msg.push('third lock offers ' + sw.length + ' swaps'); else { sw[0].click(); if(!(dimLocks.h && lockCount()===2)) msg.push('swap did not lock height'); else if(!$('lock-h').classList.contains('on') || $('lock-w').classList.contains('on') || $('val-w').disabled===false) msg.push('lock buttons did not follow the swap'); } }
  finally{ ['w','d','h'].forEach(x=>{ if(dimLocks[x]) $('lock-'+x).click(); }); ['w','d','h'].forEach(x=>{ if(keep[x] && !dimLocks[x]) $('lock-'+x).click(); }); $('lock-note').textContent = LOCK_NOTE_DEFAULT; }
  return res(!msg.length, msg.join('; ') || 'both explain and offer the switch'); });
tAdd('Function','b1.save','Save problems show a banner with Retry and a backup; the real database passes create / read / update / delete', ()=>{ const bn = $('save-banner'); if(!bn) return res(false, 'no banner');
  const st = lsdLS.status, bad = /failed|not saved/.test(st); if(typeof window.lsdSaveBanner==='function') window.lsdSaveBanner(); if(bad===bn.hidden) return res(false, 'banner ' + (bn.hidden ? 'hidden' : 'shown') + ' while status is "' + st + '"');
  if(!lsdLS.db) return res(true, 'no app database in this view (' + st + '); banner logic ok');
  if(!window.lsdHealth){ window.lsdHealth = { pending:true }; lsdLS.health().then(r=>{ window.lsdHealth = r; }); return { s:'warn', d:'checking the app database… run the tests again in a moment' }; }
  if(window.lsdHealth.pending) return { s:'warn', d:'still checking the app database' }; const h = window.lsdHealth; window.lsdHealth = null; return res(h.ok!==false, 'app database: ' + h.msg); });
tAdd('Function','b2.tlchecks','Transmission Line: Checks section with fixes that say what they changed, and Undo', ()=>{ const keep = Object.assign({}, state), msg = [];
  try{ Object.assign(state, { qts:0.8, stuffingDensity:0 }); tlSyncUI(); refresh(); const sec = $('tl-checks'), notes = [...sec.querySelectorAll('.g-note')];
    if(!notes.some(x=> /Qts 0.80 is high/.test(x.textContent) && x.classList.contains('warn'))) msg.push('no Qts warning');
    const b = [...sec.querySelectorAll('.g-fix')].find(x=> /Stuff the line/.test(x.textContent)); if(!b) msg.push('no stuffing fix'); else { b.click(); const fd = $('tl-checks').querySelector('.g-fixdone');
      if(state.stuffingDensity!==40) msg.push('fix gave ' + state.stuffingDensity + '%'); else if(fd.hidden || !/Fill density 40% \(was 0%\)/.test(fd.textContent)) msg.push('no description: ' + fd.textContent.slice(0, 60));
      else { fd.querySelector('.g-undo').click(); if(state.stuffingDensity!==0) msg.push('Undo left ' + state.stuffingDensity + '%'); } }
    if(!$('tl-checks').querySelector('.g-chk-n .cb')) msg.push('no counts'); }
  finally{ TLCHK.lastFix = null; Object.keys(keep).forEach(k=>{ state[k] = keep[k]; }); tlSyncUI(); refresh(); }
  return res(!msg.length, msg.join('; ') || 'warnings, fix, description and Undo all work', '#tl-checks'); });
tAdd('Function','b2.mehchecks','Multi Entry Horns: every check in one Checks section; the HF high-pass fix raises it to the compression driver minimum', ()=>{ const keep = Object.assign({}, meh), msg = [];
  try{ meh.hfHp = 300; mehSyncUI(); mehRefresh(); const sec = $('meh-checks'), n = sec.querySelectorAll('.g-note').length; if(n < 8) msg.push('only ' + n + ' checks');
    const b = [...sec.querySelectorAll('.g-fix')].find(x=> /Raise the HF high-pass/.test(x.textContent)); if(!b) msg.push('no high-pass fix');
    else { b.click(); const min = mehLast.d.cd.minXo; if(!(meh.hfHp >= min)) msg.push('high-pass ' + meh.hfHp + ' < ' + Math.round(min)); const fd = $('meh-checks').querySelector('.g-fixdone'); if(fd.hidden || !/was 300 Hz/.test(fd.textContent)) msg.push('no description');
      else { fd.querySelector('.g-undo').click(); if(meh.hfHp!==300) msg.push('Undo gave ' + meh.hfHp); } }
    if(!(window.mehBad >= 0)) msg.push('no problem count'); }
  finally{ MEHCHK.lastFix = null; Object.keys(keep).forEach(k=>{ meh[k] = keep[k]; }); mehSyncUI(); mehRefresh(); }
  return res(!msg.length, msg.join('; ') || 'checks gathered; fix and Undo work', '#meh-checks'); });
// find a fix button by its label on a design state (without touching the tab)
