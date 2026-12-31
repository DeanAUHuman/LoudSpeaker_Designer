// ---- apply a driver to the current tab ----
function libUseTL(r){
  if(!(r.Fs>0 && r.Qts>0 && r.Sd>0)) return 'This driver needs Fs, Qts and Sd for the transmission-line tab.';
  window.tlLibDriver = Object.assign({}, r);   // full T/S data, for the Hornresp values
  if(r.Vas > 0) state.tlVas = +(+r.Vas).toPrecision(4); state.tlQes = r.Qes > 0 ? +(+r.Qes).toPrecision(3) : +(r.Qts*1.1).toFixed(3); if(r.Re > 0) state.tlRe = +(+r.Re).toPrecision(3);   // v3.56 the line solver needs them
  const cl = (v,a,b)=> Math.min(b, Math.max(a, v)), msgs = [];
  const dia = Math.round((r.frameD > 0 ? r.frameD : 2*Math.sqrt(r.Sd/Math.PI)*10/0.8)/5)*5;
  state.sdCm2 = +r.Sd.toFixed(1); $('sd-cm2').value = state.sdCm2;
  const fs = cl(Math.round(r.Fs),16,200), qts = cl(+r.Qts.toFixed(2),0.2,1.2), d = cl(dia,75,380);
  const adv = qts > 0.6 ? ` Qts ${qts} is high for a transmission line: expect a bass peak (lines are usually built for Qts 0.3–0.5).` : '';
  if(fs!==Math.round(r.Fs)) msgs.push(`Fs clamped to ${fs} Hz`); if(qts!==+r.Qts.toFixed(2)) msgs.push(`Qts clamped to ${qts}`); if(d!==dia) msgs.push(`diameter clamped to ${d} mm`);
  state.fs = fs; $('fs').value = fs; $('v-fs').textContent = fs;
  state.qts = qts; $('qts').value = qts; $('v-qts').textContent = qts.toFixed(2);
  state.dia = d; $('dia').value = d; $('v-dia').textContent = d;
  state.mntODest = !(r.frameD > 0) || !!r.odEst; state.mntOD = r.frameD > 0 ? Math.round(+r.frameD*2)/2 : d; state.mntCut = r.cutout > 0 ? +r.cutout : 0; state.mntFlT = r.flangeT > 0 ? +r.flangeT : 0; state.mntBcd = r.bcd > 0 ? +r.bcd : 0; { const q = drvScrews(state.mntOD || 0); state.mntNH = r.nH > 0 ? +r.nH : q[0]; state.mntHD = r.hD > 0 ? +r.hD : q[1]; } state.mntChk = !!r.mntConf && r.mntConf!=='high';   // v3.55 its mounting, for the cut-outs
  if(state.tunemode==='fs'){ state.tunef = fs; }
  document.querySelectorAll('#driverpreset button').forEach(b=> b.classList.toggle('active', parseFloat(b.dataset.v)===d));
  const note = $('driverlib-note'); note.style.display = 'block';
  note.textContent = `Using ${libLabel(r)} from the Library: Fs ${fs} Hz, Qts ${qts.toFixed(2)}, driver size ${d} mm, Sd ${r.Sd.toFixed(0)} cm².` + (msgs.length ? ' '+msgs.join(', ')+' to this tab\'s range.' : '') + adv;
  refresh();
  return `Applied to the Transmission Line tab.${msgs.length ? ' '+msgs.join(', ')+'.' : ''}${adv}`;
}
function libUseMEH(r, band){
  if(band==='cd'){
    if(!(r.exit>0)) return 'A compression driver needs its throat exit diameter.';
    Object.assign(meh, { cdLib:-1, cdExit:r.exit, cdPath:r.path>0 ? r.path : meh.cdPath, cdFs:r.Fs>0 ? r.Fs : meh.cdFs, cdTop:r.top>0 ? r.top : meh.cdTop, cdBody:r.body>0 ? r.body : meh.cdBody, cdMinXo:r.minXo>0 ? r.minXo : meh.cdMinXo });
  } else {
    if(!(r.Sd>0 && r.Fs>0 && r.Qts>0)) return 'A cone driver needs Sd, Fs and Qts.';
    meh[band+'Lib'] = -1;
    meh[band+'Sd'] = +r.Sd.toFixed(1); meh[band+'Fs'] = +r.Fs.toFixed(1); meh[band+'Qts'] = +r.Qts.toFixed(3);
    if(r.Vas>0) meh[band+'Vas'] = +r.Vas.toFixed(2);
    if(r.frameD>0) meh[band+'Frame'] = Math.round(r.frameD);
    if(r.depth>0) meh[band+'Depth'] = Math.round(r.depth);
    meh[band+'Vfc'] = mehVfcEstimate(meh[band+'Sd'], meh[band+'Depth']);
  }
  if(meh.mode==='auto') mehRunAuto(); else { mehSyncUI(); mehRefresh(); }
  mehRecord();
  return `Applied to the MEH ${band==='cd' ? 'compression driver' : (band==='mid' ? 'mids' : (meh.ways===3 ? 'woofers' : 'cones'))}.` + (meh.mode==='auto' ? ' Auto is re-placing the drivers and ports for it.' : '');
}
// ---- fetch a web page's text through the Claude app's browser ----
// HTML -> text with line breaks at block ends and tabs between table cells (the parser splits label / value cells on tabs)
function libHtmlText(html){
  const d = new DOMParser().parseFromString(String(html).replace(/<\/(td|th)>/gi, '\t</$1>').replace(/<(br|\/p|\/div|\/li|\/tr|\/h\d|\/dt|\/dd|\/section|\/table)\b[^>]*>/gi, '$&\n'), 'text/html');
  d.querySelectorAll('script,style,noscript,svg,template').forEach(e=> e.remove());
  return (d.title ? d.title + '\n' : '') + String(d.body ? d.body.textContent : '').split('\n').map(l=> l.replace(/[ \u00a0]+/g, ' ').trim()).filter(Boolean).join('\n');
}
async function libFetchDirect(url){
  const ctl = new AbortController(), tm = setTimeout(()=> ctl.abort(), 8000);
  try{ const r = await fetch(url, { signal:ctl.signal, credentials:'omit' }); if(!r.ok) throw new Error('HTTP '+r.status); return libHtmlText(await r.text()); }
  finally{ clearTimeout(tm); }
}
async function libFetchUrl(url){
  try{ const t = await libFetchDirect(url); if(t && t.length > 200) return libTrimPage(t); }catch(e){ if(window.lsdLog) lsdLog('library direct read', e); }
  return libTrimPage(await libFetchBrowser(url));
}
async function libFetchBrowser(url){
  const mcp = window.claude && window.claude.use ? await window.claude.use('mcp') : null;
  if(!mcp) throw { code:'no_mcp' };
  await mcp.callTool('host:claude_browser', 'navigate', { url });
  const r = await mcp.callTool('host:claude_browser', 'get_page_text', { max_chars:60000 });
  let t = r && r.payload; if(typeof t!=='string') t = ((r && r.content)||[]).filter(c=> c.type==='text').map(c=> c.text).join('\n');
  return String(t||'');
}
function libFetchErr(e){
  const c = e && e.code;
  return ({ no_mcp:'That site does not let other pages read it directly, and the app\'s browser is only available in the Claude app. Open the driver page yourself, select all, copy, and paste it into the box below.',
    server_not_connected:'Web import works when this page is opened in the Claude desktop app (the app\'s browser reads the page). Here, open the driver page yourself, copy its text and use Paste.',
    not_granted:'Permission to use the browser was not given.', cancelled:'The browser request was cancelled.', approval_required:'The app is waiting for you to approve the browser request.',
    tool_error:'The browser could not read that page: '+(e && e.message || ''), blocked_by_policy:'Your organisation blocks this.' }[c]) || ('Could not read the page ('+(c||'error')+').');
}
function libImportRows(recs, site, url){
  const all = libAll(true);
  return recs.filter(r=> Object.keys(LIB_FIELDS).some(f=> r[f]!==undefined)).map(r=>{
    if(site) r.sources = [{ site, url:url||'', fetched:new Date().toISOString().slice(0,10) }];
    // a page title like "Peerless TC9FD18-08": first word as the brand, the rest as the model (the review screen lets you change both)
    if(!r.brand && !r.model && r.name && /^\S+\s+\S/.test(r.name) && !/^(typical|generic)\b/i.test(r.name)){ const w = r.name.trim().split(/\s+/); r.brand = w[0]; r.model = w.slice(1).join(' '); }
    const k = libKey(r), match = k && all.find(x=> !x.builtin && libKey(x)===k);
    return { rec:r, add:true, merge: match ? match.id : null };
  });
}
function libCommitImport(){
  if(!LV.reviewOk) return 'Tick "I\'ve checked these values" first.';
  let n = 0, m = 0;
  (LV.importRows||[]).forEach(row=>{
    if(!row.add) return;
    const r = row.rec; delete r.SdEstimated;
    if(r.ev) Object.keys(r.ev).forEach(f=>{ if(r[f]===undefined) delete r.ev[f]; });
    if(row.merge){ const i = LIBU.drivers.findIndex(x=> x.id===row.merge); if(i>=0){ const id = LIBU.drivers[i].id; LIBU.drivers[i] = Object.assign(libMerge(LIBU.drivers[i], r, (r.sources&&r.sources[0]&&r.sources[0].site)||'import'), { id }); m++; LV.sel = id; return; } }
    const id = 'u'+Date.now().toString(36)+n; LIBU.drivers.push(Object.assign(r, { id, added:new Date().toISOString().slice(0,10) })); LV.sel = id; n++;
  });
  libSave(); LV.importRows = null; LV.mode = 'sheet'; LV.reviewOk = false;
  return `Added ${n}${m ? ', merged '+m : ''}.`;
}
// ---- spec sheet ----
function libPlot(r){
  const a = libSealed(r, 0.707), b = libSealed(r, 0.5);
  if(!a) return '';
  const W = 520, H = 170, x = f=> 34 + (Math.log10(f/10)/Math.log10(100))*(W-44), y = db=> 10 + (-db/30)*(H-30);
  const path = s=>{ let p = ''; for(let i=0;i<=120;i++){ const f = 10*Math.pow(100, i/120); p += (i?'L':'M')+x(f).toFixed(1)+','+y(Math.max(-30, Math.min(3, libSealedDb(f, s.fc, s.qtc)))).toFixed(1); } return p; };
  const grid = [10,20,50,100,200,500,1000].map(f=> `<line class="fq-grid" x1="${x(f)}" x2="${x(f)}" y1="10" y2="${H-20}"/><text class="fq-axis-text" x="${x(f)}" y="${H-6}" text-anchor="middle">${f>=1000?'1k':f}</text>`).join('') +
    [0,-10,-20,-30].map(d=> `<line class="fq-grid" x1="34" x2="${W-10}" y1="${y(d)}" y2="${y(d)}"/><text class="fq-axis-text" x="28" y="${y(d)+3}" text-anchor="end">${d}</text>`).join('');
  return `<div class="ls-plot"><div class="ls-plot-h">Sealed-box response (small-signal model)</div><svg viewBox="0 0 ${W} ${H}">${grid}
    <path class="fq-curve" d="${path(a)}"/>${b ? `<path class="fq-hf" d="${path(b)}"/>` : ''}<line class="fq-mark" x1="${x(r.Fs)}" x2="${x(r.Fs)}" y1="10" y2="${H-20}"/><text class="fq-mark-text" x="${x(r.Fs)+3}" y="20">Fs</text></svg>
    <div class="ls-legend"><span><i style="background:var(--accent)"></i>Qtc 0.707: ${a.Vb.toFixed(1)} L, f3 ${a.f3.toFixed(0)} Hz</span>${b ? `<span><i style="background:var(--copper)"></i>Qtc 0.5: ${b.Vb.toFixed(1)} L, f3 ${b.f3.toFixed(0)} Hz</span>` : ''}</div></div>`;
}
// gaps the Library can fill from the other values (your own drivers only)
function libGaps(r){ const o = [], q = r.Qes > 0 && r.Qms > 0 ? r.Qes*r.Qms/(r.Qes + r.Qms) : 0;
  if(q && (!(r.Qts > 0) || Math.abs(q - r.Qts)/r.Qts > 0.08)) o.push([`Work out Qts from Qes and Qms (${q.toFixed(2)})`, { Qts:+q.toFixed(3) }]);
  const fd = r.frameD > 0 ? r.frameD : r.sizeIn > 0 ? r.sizeIn*25.4 : 0; if(!(r.Sd > 0) && fd) o.push([`Estimate Sd from the size (${Math.round(Math.PI*Math.pow(fd*0.78/20, 2))} cm²)`, { Sd:Math.round(Math.PI*Math.pow(fd*0.78/20, 2)) }]);
  if(!(r.Vas > 0) && r.Sd > 0 && r.Cms > 0){ const v = 1.204*343*343*Math.pow(r.Sd/1e4, 2)*(r.Cms/1000)*1000; o.push([`Work out Vas from Sd and Cms (${v.toFixed(1)} L)`, { Vas:+v.toFixed(2) }]); }
  if(!(r.Fs > 0) && r.Mms > 0 && r.Cms > 0){ const v = 1/(2*Math.PI*Math.sqrt(r.Mms/1000*r.Cms/1000)); o.push([`Work out Fs from Mms and Cms (${v.toFixed(1)} Hz)`, { Fs:+v.toFixed(1) }]); }
  return o; }
function libKindMismatch(r){ if(r.kind==='pr') return 'A passive radiator has no motor, so it is not a driver: Use puts it on the Ported tab as its passive radiator (Port type → Passive radiator).'; const tab = window.appTab, bass = ['sealed','ported','ob','tl'].includes(tab) || (tab==='print' && GT.print && prtFam(GT.print.s)!=='horn');
  if(r.kind==='cd' && tab!=='meh' && tab!=='xo' && !(tab==='print' && GT.print && prtFam(GT.print.s)==='horn')) return 'A compression driver needs a horn: use it on Multi Entry Horns (or a Free shape horn), or as the tweeter of a 2-way or 3-way design (Speaker type).';
  if(r.kind==='tweeter' && bass) return 'A tweeter can\'t make bass in a box: choose 2-way or 3-way under Speaker type, then Use it and it becomes the tweeter.'; return ''; }
function libSheet(r){
  if(!r) return '<div class="ovl-empty">Pick a driver on the left, or press NEW or LOAD.</div>';
  const row = (f)=> r[f]===undefined ? '' : `<tr><td>${LIB_FIELDS[f][0]}</td><td class="mono">${fmtN(r[f], LIB_FIELDS[f][1])}</td></tr>`;
  const grp = (t, fs, extra)=>{ const b = fs.map(row).join('') + (extra||''); return b ? `<div class="ls-grp"><h5>${t}</h5><table>${b}</table></div>` : ''; };
  const ebp = r.Fs>0 && r.Qes>0 ? r.Fs/r.Qes : null;
  const vd = r.Sd>0 && r.Xmax>0 ? r.Sd*r.Xmax/10 : null;
  const tiles = [['Fs','Hz'],['Qts',''],['Vas','L'],['Sd','cm²'],['Xmax','mm'],['SPL','dB'],['Pe','W'],['Re','Ω']].concat(r.kind==='cd' ? [['exit','mm'],['minXo','Hz']] : [])
    .filter(([f])=> r[f]!==undefined).map(([f,u])=> `<div class="ls-tile"><div class="k">${f==='exit'?'Exit':f==='minXo'?'Min xo':f}</div><div class="v mono">${fmtN(r[f], u)}</div></div>`).join('');
  const src = (r.sources||[]).map(s=> s.url ? `<a href="${escH(s.url)}" target="_blank" rel="noopener">${escH(s.site||s.url)}</a>${s.fetched?' ('+escH(s.fetched)+')':''}` : escH(s.site||'')).join(' &middot; ');
  const canRefresh = !r.builtin && (r.sources||[]).some(s=> s.url);
  return `<div class="ls-head"><div><div class="ls-brand">${escH(r.brand || (r.builtin ? 'Built-in' : 'Your driver'))}</div><h2>${escH(r.model || r.name)}</h2>
      <div class="ls-chips"><span class="chip">${LIB_KINDS[r.kind]||r.kind}</span>${r.sizeIn ? `<span class="chip">${+r.sizeIn}″</span>` : ''}${r.Znom ? `<span class="chip">${r.Znom} Ω</span>` : ''}${libInUse(r) ? '<span class="chip ls-inuse">in use</span>' : ''}${r.starter ? '<span class="chip">built in</span>' : r.builtin ? '<span class="chip">typical values</span>' : ''}</div></div>
      <div class="ls-act"><button class="btn" data-lact="edit">${r.builtin ? 'Duplicate &amp; edit' : 'Edit'}</button>${canRefresh ? '<button class="btn" data-lact="refresh">Refresh from source</button>' : ''}</div></div>
    <div class="ls-tiles">${tiles}</div>
    ${LV.useMsg ? `<div class="note ls-msg">${escH(LV.useMsg)}</div>` : ''}
    ${(r.fixed||[]).length ? `<div class="note ls-msg"><b>Units put right:</b><ul>${r.fixed.map(w=>'<li>'+escH(w)+'</li>').join('')}</ul></div>` : ''}
    ${(r.warn||[]).length ? `<div class="note ls-warn"><b>Check these values:</b><ul>${r.warn.map(w=>'<li>'+escH(w)+'</li>').join('')}</ul></div>` : ''}
    ${!r.builtin && libGaps(r).length ? `<div class="note ls-warn ls-gaps"><b>Fill the gaps:</b> ${libGaps(r).map((g, i)=> `<button class="btn" data-lact="gap" data-gi="${i}">${escH(g[0])}</button>`).join(' ')}</div>` : ''}
    ${(r.conflicts||[]).length ? `<div class="note ls-warn"><b>Sources disagree:</b><ul>${r.conflicts.map(w=>'<li>'+escH(w)+'</li>').join('')}</ul></div>` : ''}
    <div class="ls-cols">
      ${grp('General', ['sizeIn','Znom','Pe','Pmax','SPL'], r.fLo ? `<tr><td>Frequency range</td><td class="mono">${fmtN(r.fLo,'')}&ndash;${fmtN(r.fHi,'Hz')}</td></tr>` : '')}
      ${grp('Thiele / Small', ['Fs','Re','Le','Qms','Qes','Qts','Vas','Sd','Mms','Cms','BL'])}
      ${grp('Excursion', ['Xmax','Xmech'], vd ? `<tr><td>Displacement Vd = Sd &times; Xmax</td><td class="mono">${fmtN(vd,'cm³')}</td></tr>` : '')}
      ${grp('Mounting', ['frameD','cutout','depth','weight'])}
      ${drvConeRows(r) ? `<div class="ls-grp ls-cone"><h5>Cone breakup</h5><table>${drvConeRows(r)}</table></div>` : ''}
      ${grp('Compression driver', ['exit','path','minXo','top','body'])}
      ${ebp ? `<div class="ls-grp"><h5>Enclosure hints</h5><table><tr><td>EBP = Fs &divide; Qes</td><td class="mono">${ebp.toFixed(0)}</td></tr><tr><td colspan="2" class="ls-hint">${ebp < 50 ? 'Below 50: suits sealed boxes and transmission lines.' : (ebp > 100 ? 'Above 100: suits vented (ported) boxes and horns.' : '50–100: works sealed or vented.')}</td></tr></table></div>` : ''}
    </div>
    ${libPlot(r)}
    ${r.notes ? `<p class="ls-notes">${escH(r.notes)}</p>` : ''}
    <p class="ls-src">Source: ${src || 'entered by hand'}${r.added ? ' &middot; added '+escH(r.added) : ''}</p>`;
}
function libForm(r){
  const f = (k)=>{ const [lab,u] = LIB_FIELDS[k]; return `<label class="lf"><span>${lab}${u ? ' <i>'+u+'</i>' : ''}</span><input type="number" step="any" data-lf="${k}" value="${r[k]!==undefined ? +(+r[k]).toPrecision(6) : ''}"></label>`; };
  const g = (t, ks)=> `<div class="ls-grp"><h5>${t}</h5>${ks.map(f).join('')}</div>`;
  return `<div class="ls-form"><div class="lf-top"><label class="lf"><span>Brand</span><input type="text" data-lt="brand" value="${escH(r.brand||'')}"></label><label class="lf"><span>Model</span><input type="text" data-lt="model" value="${escH(r.model||r.name||'')}"></label>
      <label class="lf"><span>Type</span><select data-lt="kind">${Object.keys(LIB_KINDS).map(k=> `<option value="${k}" ${r.kind===k?'selected':''}>${LIB_KINDS[k]}</option>`).join('')}</select></label></div>
    <div class="ls-cols">${g('General',['sizeIn','Znom','Pe','Pmax','SPL','fLo','fHi'])}${g('Thiele / Small',['Fs','Re','Le','Qms','Qes','Qts','Vas','Sd','Mms','Cms','BL'])}${g('Excursion & mounting',['Xmax','Xmech','frameD','cutout','depth','weight'])}${drvConeForm(r)}${g('Compression driver',['exit','path','minXo','top','body'])}</div>
    <label class="lf" style="display:block;margin-top:8px"><span>Notes</span><input type="text" data-lt="notes" value="${escH(r.notes||'')}"></label>
    <div class="btnrow" style="max-width:360px"><button class="btn primary" data-lact="formsave" hidden>Save driver</button><button class="btn" data-lact="cancel">Cancel</button></div>
    <span class="tip" tabindex="0" data-tip="Empty is fine: Qts is worked out">i</span></div>`;
}
// fields always offered in the review, even when the page didn't list them
const LIB_REVIEW_KEY = ['Fs','Qts','Qes','Qms','Vas','Sd','Re','Le','Mms','Cms','BL','Xmax','SPL','Pe','Znom','sizeIn','frameD','cutout','depth'];
function libReviewRows(rec){ return Object.keys(LIB_FIELDS).filter(f=> rec[f]!==undefined || LIB_REVIEW_KEY.includes(f)); }
function libReviewView(rows){
  const one = (x, i)=>{ const r = x.rec, ev = r.ev || {};
    const fieldRow = f=>{ const [lab, u] = LIB_FIELDS[f], has = r[f]!==undefined, e = ev[f];
      const from = e ? `<span class="rv-lab">${escH(e.label)}</span>` : has ? `<span class="rv-calc">${f==='Sd' && r.SdEstimated ? 'estimated from the nominal size' : 'worked out from the other values'}</span>` : '<span class="rv-miss">not on the page</span>';
      return `<tr class="${has ? (e ? '' : 'rv-derived') : 'rv-empty'}"><td>${escH(lab)}</td><td>${from}</td><td><input type="number" step="any" class="mono" data-rv="${i}:${f}" value="${has ? +(+r[f]).toPrecision(5) : ''}" aria-label="${escH(lab)}"></td><td class="rv-u">${escH(u)}</td></tr>`; };
    return `<div class="ls-rev"><div class="rv-head"><label class="checkline" title="Include this driver"><input type="checkbox" data-imp="${i}" ${x.add?'checked':''}></label>
        <label class="rv-f">Brand<input type="text" data-rn="${i}:brand" value="${escH(r.brand||'')}"></label><label class="rv-f">Model<input type="text" data-rn="${i}:model" value="${escH(r.model||'')}"></label>
        <label class="rv-f">Type<select data-rn="${i}:kind">${Object.keys(LIB_KINDS).map(k=> `<option value="${k}" ${r.kind===k?'selected':''}>${LIB_KINDS[k]}</option>`).join('')}</select></label>${x.merge ? ' <span class="chip">merges into your existing entry</span>' : ''}</div>
      <div class="cutwrap"><table class="cutlist rv-t"><thead><tr><th>Value</th><th>Found on the page as</th><th>Number</th><th>Unit</th></tr></thead><tbody>${libReviewRows(r).map(fieldRow).join('')}</tbody></table></div>
      <div class="rv-warn" data-rw="${i}">${libReviewWarn(r)}</div></div>`; };
  return `<h4>Found ${rows.length} driver${rows.length>1?'s':''} &mdash; check every value before saving</h4>
    <span class="tip" tabindex="0" data-tip="Correct what’s wrong, fill the gaps">i</span>
    ${rows.map(one).join('')}
    <div class="rv-ok"><label class="checkline"><input type="checkbox" id="lib-ok" ${LV.reviewOk ? 'checked' : ''}> I've checked these values</label>
      <button class="btn primary" data-lact="commituse" ${LV.reviewOk ? '' : 'disabled'} title="Save the ticked driver and put it into the design on this tab">Use on this tab</button><button class="btn primary" data-lact="commit" hidden ${LV.reviewOk ? '' : 'disabled'} title="Tick the box first">Save to library</button><span class="ls-src">then <b>Save</b> (top left)</span><button class="btn" data-lact="aicheck" title="Ask the AI to flag values that look wrong or inconsistent (it never changes them)">AI check</button><button class="btn" data-lact="cancel">Cancel</button></div>`;
}
function libReviewWarn(r){
  const need = ['Fs','Qts','Vas','Sd'].filter(f=> !(r[f] > 0));
  return (need.length ? `<div class="ls-w">&#9888; Missing ${need.join(', ')}: the box tabs need these to use the driver.</div>` : '') + (r.warn||[]).map(w=> `<div class="ls-w">&#9888; ${escH(w)}</div>`).join('') + (r.aiWarn||[]).map(w=> `<div class="ls-w">&#10022; AI: ${escH(w)}</div>`).join('');
}
// apply an edit from the review screen and re-check the record (derived values are recalculated, page values are kept)
function libReviewEdit(row, f, raw){
  const r = row.rec;
  if(f==='brand' || f==='model'){ r[f] = String(raw).slice(0, 80); r.name = [r.brand, r.model].filter(Boolean).join(' ') || r.name; return; }
  if(f==='kind'){ if(LIB_KINDS[raw]) r.kind = raw; return; }
  if(!LIB_FIELDS[f]) return;
  const v = parseFloat(raw); if(String(raw).trim()==='' || !isFinite(v)) delete r[f]; else r[f] = v;
  if(r.ev && r.ev[f]) r.ev[f].edited = true;
  if(f==='Sd') delete r.SdEstimated;
  const c = libClean(Object.assign({}, r, { warn:[] })); r.warn = c.warn;
}
// ---- loudspeakerdatabase.com: its search opens in the user's own browser (the site refuses the Claude app's browser); pasted pages are read here
const LDB = 'https://loudspeakerdatabase.com/';
function ldbIs(url){ try{ return /(^|\.)loudspeakerdatabase\.com$/i.test(new URL(url).hostname); }catch(e){ return false; } }
function ldbUrl(lo, hi, spl){ const f = v=> (+v).toFixed(1), p = []; lo = +lo || 0; hi = +hi || 0; if(hi && lo > hi){ const t = lo; lo = hi; hi = t; }
  if(lo > 0 || hi > 0) p.push(`${f(lo || 1)}_size_in_${f(hi || lo)}`); if(+spl > 0) p.push(`${f(spl)}_spl1w`); return LDB + (p.length ? 'search/' + p.join('/') : ''); }
function ldbDefault(){ const t = window.appTab, fr = GT[t] && GT[t].s ? GT[t].s.frameD : t==='tl' && typeof state!=='undefined' ? state.dia : 0; if(!(fr > 0)) return [6, 8];
  const inch = Math.round(fr/26*2)/2; return [Math.max(1, inch - 1), inch + 1]; }
function ldbSource(txt){ const t = String(txt||''), u = (t.match(/https?:\/\/(?:www\.)?loudspeakerdatabase\.com\/[^\s)"'<>]+/i)||[''])[0];
  return u || /loudspeakerdatabase|SPL\s*1\s*W|Bl\s*\/\s*√\s*RE/i.test(t) ? { site:'loudspeakerdatabase.com', url:u } : { site:'Pasted', url:'' }; }
function ldbView(){ if(LV.ldbLo===undefined){ const d = ldbDefault(); LV.ldbLo = d[0]; LV.ldbHi = d[1]; LV.ldbSpl = ''; }
  return `<h4>From loudspeakerdatabase.com</h4><div class="ldb"><div class="lf-row ldb-row"><label class="rv-f">Size from (inches)<input type="number" id="ldb-lo" min="1" max="30" step="0.5" value="${LV.ldbLo}"></label><label class="rv-f">to<input type="number" id="ldb-hi" min="1" max="30" step="0.5" value="${LV.ldbHi}"></label><label class="rv-f">Sensitivity at least (dB, optional)<input type="number" id="ldb-spl" min="70" max="110" step="0.5" value="${LV.ldbSpl}"></label></div>
    <div class="lf-row"><a class="btn primary" id="ldb-go" href="${escH(ldbUrl(LV.ldbLo, LV.ldbHi, LV.ldbSpl))}" target="_blank" rel="noopener">Open the search</a><a class="btn" href="${LDB}Woofer" target="_blank" rel="noopener">Woofers</a><a class="btn" href="${LDB}Subwoofer" target="_blank" rel="noopener">Subwoofers</a><a class="btn" href="${LDB}" target="_blank" rel="noopener">Whole site</a></div>
    <ol class="ldb-steps"><li>Find a driver in the search (it opens in your browser; the site doesn't let the Claude app read it).</li><li>Open its page, select all (Ctrl+A or ⌘A) and copy.</li><li>Paste it in the box below and press <b>Read pasted text</b>.</li><li>Check the values, tick the box, then <b>Use on this tab</b>. Nothing is saved until you use or save it.</li></ol></div>`; }
function libImportView(){
  const rows = LV.importRows;
  return `<div class="ls-import">
    ${ldbView()}
    <h4>From a web page</h4><div class="lf-row"><input type="text" id="lib-url" placeholder="https://… driver spec page" value="${escH(LV.url||'')}"><button class="btn primary" data-lact="fetch">Read page</button></div>
    <span class="tip" tabindex="0" data-tip="Shows each value with its source words">i</span>
    <h4>From an impedance measurement (REW, DATS, ARTA…)</h4><span class="tip" tabindex="0" data-tip="Fits Re, Fs, Qms, Qes and Qts">i</span>
    <details class="ls-src"><summary>How the fit works</summary>Re is the lowest impedance on the flat part below the resonance (well under Fs ÷ 4) when the sweep goes that low; otherwise it is fitted too. Around the resonance the driver is Re + Res ÷ (1 + j·Qms·(f/Fs − Fs/f)), with Res = Re·Qms ÷ Qes. Above it the voice coil is tried two ways, a semi-inductance K·(jω)ⁿ (Le = its size at 1 kHz) and Le in series with R2 ∥ L2 (the eddy-current loss, the model DATS and LIMP use), and the closer fit is kept; the fit error is the rms difference of the complex impedance (magnitude only if there is no phase). Test leads: Re − R_leads, and Qes × (Re − R_leads) ÷ Re, since Qes is proportional to Re; Fs and Qms do not change. Added mass m: Mms = m ÷ ((Fs ÷ Fs′)² − 1), Cms = 1 ÷ ((2π·Fs)²·Mms), Vas = ρ·c²·Sd²·Cms.</details>
    <div class="lf-row"><label class="btn" style="flex:none">Free-air sweep<input type="file" id="lib-zma1" accept=".zma,.txt,.csv,.dat,text/*" style="position:absolute;width:1px;height:1px;opacity:0"></label><label class="btn" style="flex:none">With added mass<input type="file" id="lib-zma2" accept=".zma,.txt,.csv,.dat,text/*" style="position:absolute;width:1px;height:1px;opacity:0"></label></div>
    <div class="lf-row zma-row"><label class="rv-f">Added mass (g)<input type="number" id="lib-zmam" min="0" step="0.1" value="${escH(LV.zmaM||'')}"></label><label class="rv-f">Cone area Sd (cm²)<input type="number" id="lib-zmasd" min="0" step="0.1" value="${escH(LV.zmaSd||'')}"></label><label class="rv-f" title="The resistance of the test leads, if the sweep was taken before they were zeroed (DATS: Test Leads Calibration)">Test leads (Ω)<input type="number" id="lib-zmarl" min="0" step="0.01" value="${escH(LV.zmaRl||'')}"></label><button class="btn primary" data-lact="zmafit"${LV.zma1 ? '' : ' disabled'}>Fit</button></div>
    ${LV.zmaMsg ? `<div class="note ls-msg">${escH(LV.zmaMsg)}</div>` : ''}
    <h4>Paste a datasheet, table, CSV or JSON</h4><textarea id="lib-paste" rows="7" placeholder="Fs 38 Hz&#10;Qts 0.29&#10;Vas 132 l&#10;Sd 855 cm²&#10;… or a CSV with a header row, or a Library export"></textarea>
    <div class="lf-row"><button class="btn primary" data-lact="parse">Read pasted text</button><label class="btn" style="flex:none" title="A datasheet PDF, or a text / CSV / JSON file">Open a file or PDF<input type="file" id="lib-file" accept=".pdf,application/pdf,.txt,.csv,.json,.tsv,text/*,application/json" style="position:absolute;width:1px;height:1px;opacity:0"></label><button class="btn" data-lact="cancel" style="flex:none">Cancel</button></div>
    ${LV.importMsg ? `<div class="note ls-msg">${escH(LV.importMsg)}</div>` : ''}
    ${rows ? (rows.length ? libReviewView(rows) : '<div class="note">No driver values found in that text. Paste lines like "Fs 38 Hz" or a table with a header row.</div>') : ''}
  </div>`;
}
// the Library's Save button (top bar, left): live only when the form has a change or the import values are ticked
function libSaveState(body){ const sv = document.getElementById('lib-save'); if(!sv) return; const f = body.querySelector('[data-lact=formsave]'), c = body.querySelector('[data-lact=commit]');
  sv.disabled = !(f ? !!LV.dirty : c ? !c.disabled : false); sv.title = f ? (LV.dirty ? 'Save this driver to your library' : 'Nothing to save yet: change a value first') : c ? (c.disabled ? 'Tick "I\'ve checked these values" first' : 'Save the ticked drivers to your library') : 'Nothing to save: New, Load or Edit a driver first'; }
OVL.library = { title:'Library', get live(){ return LV.mode==='sheet' || LV.mode==='usepick'; }, render(body, tools, first){
  if(LV.lib==='systems') return sysRender(body, tools);   // v3.63
  if(first){
    tools.innerHTML = '';
    const sv = toolBtn(tools, 'Save', ()=>{ const tg = body.querySelector('[data-lact=formsave],[data-lact=commit]'); if(tg && !tg.disabled && !sv.disabled) tg.click(); }, 'primary'); sv.id = 'lib-save'; sv.disabled = true;
    toolBtn(tools, 'New', ()=>{ LV.draft = null; LV.pre = null; LV.mode = 'new'; LV.useMsg = ''; LV.dirty = false; OVL.library.render(body, tools, false); });
    toolBtn(tools, 'Load', ()=>{ LV.draft = null; LV.pre = null; LV.mode = 'import'; LV.importRows = null; LV.importMsg = ''; OVL.library.render(body, tools, false); });
    toolBtn(tools, 'Remove', b=>{
      const r = libAll(true).find(x=> x.id===LV.sel); if(!r) return;
      if(!LV.confirmRm){ LV.confirmRm = true; b.textContent = r.builtin ? 'Hide it?' : 'Really remove?'; setTimeout(()=>{ LV.confirmRm = false; b.textContent = 'Remove'; }, 3000); return; }
      LV.confirmRm = false; b.textContent = 'Remove';
      if(r.builtin){ if(!LIBU.hidden.includes(r.id)) LIBU.hidden.push(r.id); } else { LIBU.drivers = LIBU.drivers.filter(x=> x.id!==r.id); if(libStarter().some(x=> x.id===r.id) && !LIBU.hidden.includes(r.id)) LIBU.hidden.push(r.id); }
      libSave(); LV.sel = null; OVL.library.render(body, tools, false);
    }).title = 'Remove your driver, or hide a built-in one (Show hidden brings it back)';
    const u = toolBtn(tools, 'Use', b=>{
      const r = libAll(true).find(x=> x.id===LV.sel); if(!r) return;
      let msg;
      if(r.kind==='pr'){ LV.useMsg = prUse(r); OVL.library.render(body, tools, false); return; }   // v3.64 a passive radiator goes on the Ported tab
      if(/woofer|midbass/.test(r.kind || '') && typeof xoConeFrom==='function') xoConeFrom(r);   // v3.52: the cone sets the crossover's breakup
      const fr = typeof flowUseRoute==='function' ? flowUseRoute(r) : undefined;
      if(fr!==undefined) msg = fr;
      else if(libKindMismatch(r)) msg = libKindMismatch(r);
      else if(window.appTab==='tl') msg = libUseTL(r);
      else if(window.appTab==='meh') msg = r.kind==='cd' ? libUseMEH(r,'cd') : null;
      else if(GT[window.appTab] && GT[window.appTab].useDriver){ const t = GT[window.appTab]; const e = t.useDriver(r, t.s); if(e) msg = e; else { gChanged(t); msg = 'Applied to the '+t.title+' tab.'; } }
      if(msg===null){ LV.mode = 'usepick'; }
      else if(msg===undefined) msg = 'This tab does not use drivers yet.';
      LV.useMsg = msg || ''; OVL.library.render(body, tools, false);
    }, 'primary'); u.title = 'Put this driver into the design on the current tab';
    toolBtn(tools, 'Use on every tab', b=>{ const r = libAll(true).find(x=> x.id===LV.sel); if(!r) return; LV.useMsg = libUseAll(r).msg; OVL.library.render(body, tools, false); }).title = 'Put this driver into Sealed, Ported, Open Baffle, Free shape and the TL at once';
    toolBtn(tools, 'Which box?', ()=>{ const r = libAll(true).find(x=> x.id===LV.sel); window.recPick = r && r.Fs > 0 && r.Qts > 0 && r.Vas > 0 && r.Sd > 0 ? Object.assign({}, r, { drvName:libLabel(r) }) : null; openOvl('recommend'); }).title = 'Compare boxes for the selected driver (or the one in your design)';
    toolBtn(tools, 'Export', b=> lsdSave('loudspeaker-library.json', JSON.stringify({ app:'Loudspeaker Designer', version:APP_VERSION, drivers:LIBU.drivers }, null, 2), b)).title = 'Download your own drivers as a .json file (Load reads it back)';
  }
  const all = libAll(LV.hidden);
  const q = LV.q.toLowerCase();
  let list = all.filter(r=> (!LV.kind || r.kind===LV.kind) && (!LV.brand || libBrand(r)===LV.brand) && (!q || [r.name,r.brand,r.model,LIB_KINDS[r.kind]].join(' ').toLowerCase().includes(q)));
  list = libSortList(list, LV.sort, LV.desc);
  if(!LV.sel || !all.find(r=> r.id===LV.sel)) LV.sel = list[0] ? list[0].id : null;
  const sel = all.find(r=> r.id===LV.sel);
  const active = document.activeElement && document.activeElement.id==='lib-q';
  let right;
  if(LV.mode==='new') right = libForm(LV.draft || { kind:'woofer' });
  else if(LV.mode==='edit' && sel) right = libForm(LV.pre && LV.pre.id===sel.id ? Object.assign({}, sel, LV.pre.v) : sel);
  else if(LV.mode==='import') right = libImportView();
  else if(LV.mode==='usepick' && sel) right = `<div class="ls-usepick"><h4>Use ${escH(libLabel(sel))} as&hellip;</h4><div class="btnrow" style="max-width:420px">${meh.ways===3 ? '<button class="btn primary" data-lact="usemid">Mids</button>' : ''}<button class="btn primary" data-lact="usewoof">${meh.ways===3 ? 'Woofers' : 'Cones'}</button><button class="btn" data-lact="cancel">Cancel</button></div></div>` + libSheet(sel);
  else right = libSheet(sel);
  body.innerHTML = libSwitch() + `<div class="ls-wrap"><div class="ls-list">
      <input type="text" id="lib-q" placeholder="Search ${all.length} drivers" value="${escH(LV.q)}">
      <div class="lf-row"><select id="lib-kind"><option value="">All types</option>${Object.keys(LIB_KINDS).map(k=>`<option value="${k}" ${LV.kind===k?'selected':''}>${LIB_KINDS[k]}</option>`).join('')}</select>
        <select id="lib-sort" aria-label="Sort by">${LIB_SORTS.map(([k,t])=>`<option value="${k}" ${LV.sort===k?'selected':''}>Sort: ${t}</option>`).join('')}</select><button class="btn" id="lib-dir" title="Reverse the order" aria-label="Reverse the order">${LV.desc ? '&#8595;' : '&#8593;'}</button></div>
      <div class="lf-row"><select id="lib-brand" aria-label="Brand"><option value="">All brands</option>${[...new Set(all.map(libBrand).filter(Boolean))].sort((a,b)=> a.localeCompare(b)).map(b=> `<option value="${escH(b)}" ${LV.brand===b?'selected':''}>${escH(b)}</option>`).join('')}</select></div>
      <div class="ls-items">${list.map((r, i)=> (LV.sort==='brand' && (i===0 || libBrand(list[i-1])!==libBrand(r)) ? `<div class="ls-grph">${escH(libBrand(r)||'No brand')}</div>` : '') + `<button class="ls-item ${r.id===LV.sel?'on':''}" data-lid="${escH(r.id)}"><span class="n">${escH(libLabel(r))}${libInUse(r)?' <span class="ls-dot" title="in use on this tab"></span>':''}</span><span class="s mono">${LIB_KINDS[r.kind]||''}${r.Fs?' · Fs '+(+r.Fs.toFixed(1)):''}${r.Qts?' · Qts '+r.Qts.toFixed(2):''}${r.Sd?' · Sd '+(+r.Sd.toFixed(0)):''}</span>${(r.warn||[]).length?'<span class="ls-w">&#9888; check values</span>':''}</button>`).join('') || `<div class="ovl-empty">${LIBU.drivers.length ? 'No drivers match.' : 'No drivers are loaded on this page yet. Press Load, or load a library file you exported.'}</div>`}</div>
      <label class="checkline" style="margin-top:8px"><input type="checkbox" id="lib-hidden" ${LV.hidden?'checked':''}> Show hidden (${LIBU.hidden.length})</label>
      <p class="ls-src" id="lib-where">${libWhere()}</p>
    </div><div class="ls-sheet">${right}</div></div>`;
  const rer = ()=> OVL.library.render(body, tools, false); libSwitchWire(body, tools);
  const qEl = body.querySelector('#lib-q'); const find = ()=>{ if(!qEl.isConnected) return; const here = document.activeElement===qEl, at = qEl.selectionStart; rer(); const n = body.querySelector('#lib-q'); if(n && here){ n.focus(); n.setSelectionRange(at, at); } };
  qEl.addEventListener('input', ()=>{ LV.q = qEl.value; clearTimeout(LV.qT); if(typeof tRunning!=='undefined' && tRunning) return find(); LV.qT = setTimeout(find, 250); });   // v0.486 the list is rebuilt once the typing pauses
  if(active){ qEl.focus(); qEl.setSelectionRange(qEl.value.length, qEl.value.length); }
  body.querySelector('#lib-kind').addEventListener('change', e=>{ LV.kind = e.target.value; rer(); });
  body.querySelector('#lib-sort').addEventListener('change', e=>{ LV.sort = e.target.value; rer(); });
  body.querySelector('#lib-dir').addEventListener('click', ()=>{ LV.desc = !LV.desc; rer(); });
  body.querySelector('#lib-brand').addEventListener('change', e=>{ LV.brand = e.target.value; rer(); });
  body.querySelectorAll('[data-rv],[data-rn]').forEach(el=> el.addEventListener(el.tagName==='SELECT' ? 'change' : 'input', ()=>{
    const [i, f] = (el.dataset.rv || el.dataset.rn).split(':'), row = LV.importRows && LV.importRows[+i]; if(!row) return;
    libReviewEdit(row, f, el.value); const w = body.querySelector(`[data-rw="${i}"]`); if(w) w.innerHTML = libReviewWarn(row.rec); }));
  const okEl = body.querySelector('#lib-ok'); if(okEl) okEl.addEventListener('change', ()=>{ LV.reviewOk = okEl.checked; body.querySelectorAll('[data-lact=commit],[data-lact=commituse]').forEach(c=> c.disabled = !okEl.checked); libSaveState(body); });
  body.querySelectorAll('[data-lf],[data-lt],[data-lcone]').forEach(el=> el.addEventListener(el.tagName==='SELECT' ? 'change' : 'input', ()=>{ LV.dirty = true; libSaveState(body); })); libSaveState(body);
  body.querySelector('#lib-hidden').addEventListener('change', e=>{ LV.hidden = e.target.checked; if(!e.target.checked) LV.sel = null; rer(); });
  body.querySelectorAll('[data-lid]').forEach(b=> b.addEventListener('click', ()=>{ LV.sel = b.dataset.lid; LV.draft = null; LV.pre = null; LV.mode = 'sheet'; LV.useMsg = ''; rer(); }));
  body.querySelectorAll('[data-imp]').forEach(c=> c.addEventListener('change', ()=>{ LV.importRows[+c.dataset.imp].add = c.checked; }));
  ['lo','hi','spl'].forEach(k=>{ const el = body.querySelector('#ldb-'+k); if(el) el.addEventListener('input', ()=>{ LV['ldb' + k[0].toUpperCase() + k.slice(1)] = el.value; const a = body.querySelector('#ldb-go'); if(a) a.href = ldbUrl(LV.ldbLo, LV.ldbHi, LV.ldbSpl); }); });
  [['#lib-zma1','zma1'],['#lib-zma2','zma2']].forEach(([sel, key])=>{ const el = body.querySelector(sel); if(el) el.addEventListener('change', ()=>{ const f = el.files[0]; if(!f) return; const rd = new FileReader(); rd.onload = ()=>{ const pts = zmaParse(String(rd.result)); LV[key] = pts.length ? pts : null; LV[key + 'Name'] = f.name; LV.zmaMsg = pts.length ? `${key==='zma1' ? 'Free-air' : 'Added-mass'} sweep ${f.name}: ${pts.length} points, ${Math.round(pts[0].f)}–${Math.round(pts[pts.length-1].f)} Hz${pts.every(q=> q.ph!=null) ? ', with phase' : ', magnitude only'}.` : 'No frequency / impedance columns found in that file.'; rer(); }; rd.readAsText(f); }); });
  ['m','sd','rl'].forEach(k=>{ const el = body.querySelector('#lib-zma'+k); if(el) el.addEventListener('input', ()=>{ LV[{ m:'zmaM', sd:'zmaSd', rl:'zmaRl' }[k]] = el.value; }); });
  const fileEl = body.querySelector('#lib-file');
  if(fileEl) fileEl.addEventListener('change', ()=>{ const f = fileEl.files[0]; if(!f) return; const rd = new FileReader();
    if(/\.pdf$/i.test(f.name) || f.type==='application/pdf'){ LV.importMsg = 'Reading the PDF…'; rer(); rd.onload = async ()=>{ try{ const txt = await libPdfText(rd.result); LV.importRows = libImportRows(libParseAny(libTrimPage(txt)), f.name, ''); LV.importMsg = LV.importRows && LV.importRows.length ? '' : 'No driver values found in that PDF. If it is a scanned image, copy the values from it and paste them instead.'; LV.pdfText = txt; }catch(e){ LV.importMsg = 'Could not read that PDF (' + ((e && e.message) || e) + '). Copy the text from it and paste it instead.'; } LV.reviewOk = false; rer(); }; rd.readAsArrayBuffer(f); return; }
    rd.onload = ()=>{ LV.importRows = libImportRows(libParseAny(String(rd.result)), f.name, ''); LV.importMsg = ''; LV.reviewOk = false; rer(); }; rd.readAsText(f); });
  body.querySelectorAll('[data-lact]').forEach(b=> b.addEventListener('click', async ()=>{
    const a = b.dataset.lact;
    if(a==='cancel'){ LV.draft = null; LV.pre = null; LV.mode = 'sheet'; LV.importRows = null; LV.useMsg = ''; }
    else if(a==='edit'){ LV.draft = null; LV.pre = null; LV.mode = 'edit'; LV.dirty = false; }
    else if(a==='gap'){ const x = LIBU.drivers.find(y=> y.id===LV.sel), g = x && libGaps(x)[+b.dataset.gi]; if(g){ Object.assign(x, g[1]); const c = libClean(Object.assign({}, x, { warn:[] })); x.warn = c.warn; libSave(); LV.useMsg = 'Updated: ' + g[0] + '.'; } }
    else if(a==='usemid' || a==='usewoof'){ LV.useMsg = libUseMEH(sel, a==='usemid' ? 'mid' : 'woof'); LV.mode = 'sheet'; }
    else if(a==='zmafit'){ const r0 = zmaFit(LV.zma1); if(!r0){ LV.zmaMsg = 'Could not fit that sweep: it needs the resonance peak and the range up to a few times above it.'; }
      else { const r = zmaLeads(r0, LV.zmaRl), fn = LV.zma1Name || 'the sweep', lab = 'fitted from ' + fn + (r.leads ? ` (less ${r.leads} Ω of test leads)` : ''), rec = { name:zmaName(LV.zma1Name) || 'Fitted driver', Re:+r.Re.toFixed(2), Fs:+r.Fs.toFixed(1), Qms:+r.Qms.toFixed(2), Qes:+r.Qes.toFixed(3), Qts:+r.Qts.toFixed(3), Le:+r.Le.toFixed(3) }, r2 = LV.zma2 ? zmaFit(LV.zma2) : null, v = r2 ? zmaVas(r.Fs, r2.Fs, +LV.zmaM, +LV.zmaSd) : null;
        rec.ev = {}; ['Re','Fs','Qms','Qes','Qts','Le'].forEach(f=> rec.ev[f] = { label:lab });   // v3.79 say where each value came from
        if(v){ rec.Mms = +v.Mms.toFixed(2); rec.Cms = +v.Cms.toFixed(3); if(v.Vas) rec.Vas = +v.Vas.toFixed(2); ['Mms','Cms','Vas'].forEach(f=>{ if(rec[f]!==undefined) rec.ev[f] = { label:`from the added-mass sweep (${+LV.zmaM} g${LV.zma2Name ? ', ' + LV.zma2Name : ''})` }; }); }
        if(+LV.zmaSd > 0){ rec.Sd = +LV.zmaSd; rec.ev.Sd = { label:'typed in above' }; }   // v3.79 kept even without the added-mass sweep
        LV.importRows = libImportRows([rec], 'impedance fit: ' + fn, ''); LV.reviewOk = false;
        LV.zmaMsg = `Fitted: Re ${rec.Re} Ω, Fs ${rec.Fs} Hz, Qms ${rec.Qms}, Qes ${rec.Qes}, Qts ${rec.Qts}, Le ${rec.Le} mH (fit error ${(100*r.rms).toFixed(1)} %${r.hasPh ? '' : ', magnitude only'}${r.ReFlat ? ', Re from the flat part below Fs' : ''}${r.leads ? `, less ${r.leads} Ω of test leads` : ''})` + (v ? `; added mass: Fs → ${r2.Fs.toFixed(1)} Hz, Mms ${rec.Mms} g` + (rec.Vas ? `, Vas ${rec.Vas} L` : ' (give Sd for Vas)') : LV.zma2 ? '; give the added mass for Vas' : '; no Vas yet: load the added-mass sweep with its mass and Sd, or type Vas and Sd in the rows below (from DATS, for example)') + '. Check the values below, tick "I\'ve checked these values", then Save to library (or Use on this tab).'; } }
    else if(a==='parse'){ const txt = body.querySelector('#lib-paste').value, src = ldbSource(txt); LV.importRows = libImportRows(libParseAny(libTrimPage(txt)), src.site, src.url); LV.importMsg = ''; LV.reviewOk = false; }
    else if(a==='commit'){ LV.useMsg = libCommitImport(); }
    else if(a==='commituse'){ LV.useMsg = libCommitImport(); rer(); const u = [...tools.children].find(x=> x.textContent==='Use'); if(u && LV.mode==='sheet') u.click(); return; }
    else if(a==='aicheck' && LV.importRows){ b.textContent = 'Checking…'; b.disabled = true;
      for(const row of LV.importRows){ const r = row.rec, vals = libReviewRows(r).filter(f=> r[f]!==undefined).map(f=> `${f} (${LIB_FIELDS[f][0]}) = ${+(+r[f]).toPrecision(5)} ${LIB_FIELDS[f][1]}${r.ev && r.ev[f] ? ' [page said: "' + r.ev[f].label.slice(0, 90) + '"]' : ' [worked out or typed]'}`).join('\n');
        try{ const res = await aiCall({ task:'library-check', json:true, prompt:`You check loudspeaker driver data read from a datasheet or web page. Flag values that look wrong: a unit mix-up, a typo, a value read from the wrong line, or values that disagree with each other (for example Qts against Qes and Qms, or Vas against Sd and Cms). Do NOT invent or estimate missing values and do not suggest new numbers you cannot see.\nDriver: ${r.name || ''} (${LIB_KINDS[r.kind]||''})\n${vals}\nReply ONLY with JSON: {"issues": [{"field": "Fs", "why": "one sentence"}]} (an empty list if everything looks plausible).` });
          const iss = res.value && Array.isArray(res.value.issues) ? res.value.issues : []; r.aiWarn = iss.filter(x=> x && x.why).slice(0, 8).map(x=> (x.field ? String(x.field).slice(0, 12) + ': ' : '') + String(x.why).slice(0, 200)); if(!r.aiWarn.length) r.aiWarn = ['nothing looks wrong (checked by ' + res.preset + ').']; }
        catch(e){ LV.importMsg = e.message || 'The AI check failed.'; } } }
    else if(a==='fetch' || a==='refresh'){
      const url = a==='fetch' ? body.querySelector('#lib-url').value.trim() : ((sel.sources||[]).find(s=> s.url)||{}).url;
      if(!/^https?:\/\/[^\s]+\.[^\s]+/.test(url||'')){ LV.importMsg = 'Enter a full web address starting with https://'; rer(); return; }
      if(ldbIs(url)){ const m = 'loudspeakerdatabase.com doesn\'t let the Claude app read its pages. Use "From loudspeakerdatabase.com" above: open the driver\'s page in your browser, select all, copy, and paste it below.'; if(a==='refresh') LV.useMsg = m; else { LV.mode = 'import'; LV.url = url; LV.importMsg = m; } rer(); return; }
      LV.url = url; b.textContent = 'Reading…'; b.disabled = true;
      try{
        const txt = await libFetchUrl(url), host = new URL(url).hostname.replace(/^www\./,'');
        const recs = libParseAny(txt);
        if(a==='refresh'){
          const fresh = recs[0]; if(!fresh || !Object.keys(LIB_FIELDS).some(f=> fresh[f]!==undefined)) throw { code:'tool_error', message:'no driver values found on the page any more' };
          fresh.sources = [{ site:host, url, fetched:new Date().toISOString().slice(0,10) }];
          const i = LIBU.drivers.findIndex(x=> x.id===sel.id);
          const keep = { id:sel.id, added:sel.added, brand:sel.brand || fresh.brand, model:sel.model || fresh.model, name:sel.name };
          LIBU.drivers[i] = Object.assign(libMerge(fresh, Object.assign({}, sel, { sources:[] }), 'your earlier copy'), keep, { sources:[fresh.sources[0]] });
          libSave(); LV.useMsg = 'Refreshed from '+host+'.';
        } else {
          LV.mode = 'import'; LV.importRows = libImportRows(recs, host, url); LV.importMsg = ''; LV.reviewOk = false;
          LV.importRows.forEach(x=>{ if(!x.rec.brand && !x.rec.model){ const parts = new URL(url).pathname.split('/').filter(Boolean); if(parts.length>=2){ x.rec.brand = decodeURIComponent(parts[parts.length-2]).replace(/[-_]/g,' '); x.rec.model = decodeURIComponent(parts[parts.length-1]).replace(/[_]/g,' '); x.rec.name = x.rec.brand+' '+x.rec.model; } } });
        }
      }catch(e){ if(a==='refresh') LV.useMsg = libFetchErr(e); else LV.importMsg = libFetchErr(e); }
    }
    else if(a==='formsave'){
      const own = LV.mode==='edit' && sel, r = own ? JSON.parse(JSON.stringify(sel)) : {}, draft = LV.mode==='new' ? LV.draft : null, was = own ? JSON.parse(JSON.stringify(sel)) : draft ? libClean(JSON.parse(JSON.stringify(draft))) : null; ['id','builtin','warn','fixed','conflicts','name'].concat([...body.querySelectorAll('[data-lf]')].map(i=> i.dataset.lf), LIB_CONE, ['brand','model','notes']).forEach(k=> delete r[k]);
      body.querySelectorAll('[data-lf]').forEach(i=>{ const v = parseFloat(String(i.value).replace(',','.')); if(isFinite(v)) r[i.dataset.lf] = own && sel[i.dataset.lf]!==undefined && +(+sel[i.dataset.lf]).toPrecision(6)===v ? sel[i.dataset.lf] : v; }); if(own && r.Sd!==sel.Sd) delete r.SdEstimated;
      body.querySelectorAll('[data-lcone]').forEach(i=>{ const k = i.dataset.lcone, v = k==='cone' ? i.value : parseFloat(String(i.value).replace(',','.')); if(k==='cone' ? v : isFinite(v)) r[k] = v; });
      body.querySelectorAll('[data-lt]').forEach(i=>{ const v = i.value.trim(); if(v) r[i.dataset.lt] = v.slice(0,120); });
      const c = libClean(r);
      if(!Object.keys(LIB_FIELDS).some(f=> c[f]!==undefined)){ LV.useMsg = 'Enter at least one value.'; rer(); return; }
      if(LV.mode==='edit' && sel && !sel.builtin){ const i = LIBU.drivers.findIndex(x=> x.id===sel.id); c.id = sel.id; c.added = sel.added; c.sources = sel.sources; c.conflicts = sel.conflicts; LIBU.drivers[i] = c; }
      else { c.id = 'u'+Date.now().toString(36); c.added = new Date().toISOString().slice(0,10); c.sources = sel && sel.builtin && LV.mode==='edit' ? [{ site:'Copied from built-in', url:'', fetched:'' }] : []; LIBU.drivers.push(c); }
      libSave(); let up = { done:[], err:'' }; if(was){ try{ up = drvApplyEdit(was, c, !!draft); }catch(e){ up.err = 'the design could not take it'; lsdLog('driver edit', e); } }
      LV.sel = c.id; LV.mode = 'sheet'; LV.dirty = false; LV.draft = null; LV.pre = null; LV.useMsg = 'Saved' + (up.done.length ? ', and updated the ' + up.done.join(' and ') + ' in this design.' : '.') + (up.err ? ' The design was left as it is: ' + up.err : '') + (c.warn.length ? ' Some values look unusual; see below.' : '');
    }
    rer();
  }));
}};
// TL's own "Library" button and the MEH driver selects lead to the Library
$('btn-driverlib').replaceWith($('btn-driverlib').cloneNode(true));
$('btn-driverlib').addEventListener('click', ()=> openOvl('library'));
mehTab.querySelectorAll('select[data-lib]').forEach(sel=>{ const o = document.createElement('option'); o.value = '-1'; o.textContent = 'Custom (from the Library)'; o.disabled = true; sel.appendChild(o); });

// Library checks for the Test window
tAdd('Maths','lib.parse','Library reads a pasted spec sheet', ()=>{ const r = libParseText('Brand: Test\nModel: W15\nFs 38 Hz\nQes 0.31\nQms 6.1\nVas 4.66 cu ft\nSd 855 cm²\nXmax 0.33 in\nLe 1200 uH'); const ok = r.Fs===38 && Math.abs(r.Qts-0.295)<0.002 && Math.abs(r.Vas-131.96)<0.1 && Math.abs(r.Xmax-8.38)<0.01 && Math.abs(r.Le-1.2)<1e-9 && r.model==='W15'; return res(ok, ok ? 'values and units cleaned' : JSON.stringify(r).slice(0,160)); });
tAdd('Maths','lib.physics','Library flags inconsistent T/S data', ()=>{ const r = libClean({ Fs:30, Qes:0.4, Qms:4, Qts:0.2 }); return res(r.warn.length===1, r.warn.join('; ') || 'not flagged'); });
tAdd('Maths','lib.repair','Library puts a value in the wrong unit right when the other parameters agree (Cms in µm/N, Le in µH, Sd in mm²) and leaves good data and unprovable cases alone', ()=>{ const bad = [];
  const a = libClean({ Fs:130, Re:6.2, Le:0.108, Qms:2.97, Qes:1.44, Qts:0.97, Vas:0.978, Sd:36.3, Mms:2.67, Cms:520, BL:3.13 }); if(Math.abs(a.Cms - 0.52) > 1e-6 || a.warn.length || !(a.fixed||[]).length) bad.push('Cms 520 µm/N: ' + a.Cms + ' / ' + a.warn.join(', '));
  const b = libClean({ Fs:870, Re:4.4, Le:70, Sd:6.2, Mms:0.33 }); if(Math.abs(b.Le - 0.07) > 1e-9) bad.push('Le 70 µH → ' + b.Le);
  const c = libClean({ Fs:32, Mms:42.4, Cms:0.583, Sd:22000, Vas:40 }); if(Math.abs(c.Sd - 220) > 0.01) bad.push('Sd 22000 mm² → ' + c.Sd);
  const g = libClean({ Fs:32, Qts:0.38, Qes:0.42, Qms:4, Vas:40, Sd:220, Mms:30, Cms:0.82 }); if((g.fixed||[]).length || g.Cms!==0.82) bad.push('good data changed');
  const u = libClean({ Fs:32, Mms:30, Cms:0.4 }); if((u.fixed||[]).length) bad.push('changed a value it could not prove wrong');
  const pr = libClean({ kind:'pr', Fs:18, Mms:95, Vas:60, Sd:220 }); if(libKindMismatch(pr)==='' || !/passive radiator/.test(libKindMismatch(pr))) bad.push('a passive radiator can be used as a driver');
  return res(!bad.length, bad.join('; ') || 'Cms, Le and Sd put right; good data left alone'); });
tAdd('Maths','v501.cone','A driver keeps its cone material, breakup frequency and peak in the Library: through an export, a clean and a merge, bad values are dropped, and Use hands the driver\'s own values to the crossover, or the estimate when it has none', ()=>{ const bad = [], x = GT.xo.s, keep = JSON.stringify(x);
  try{ const r = { brand:'Probe', model:'K12', kind:'woofer', Fs:50, Qts:0.4, Qes:0.45, Vas:60, Sd:480, Re:5.5, cone:'pp', brk:2300, brkDb:6 }, e = libFromExport(JSON.parse(JSON.stringify(r)));
    if(e.cone!=='pp' || e.brk!==2300 || e.brkDb!==6) bad.push('lost in an export: ' + [e.cone, e.brk, e.brkDb]); const m = libMerge({ brand:'Probe', model:'K12', Fs:50 }, e); if(m.brk!==2300) bad.push('lost in a merge'); const q = libClean({ Fs:50, cone:'gold', brk:5, brkDb:90 }); if(q.cone || q.brk || q.brkDb!==undefined) bad.push('bad values kept');
    xoConeFrom(e); if(x.wCone!=='pp' || x.wBrk!==2300 || x.wBrkDb!==6) bad.push('the crossover did not take the driver\'s own breakup: ' + [x.wCone, x.wBrk, x.wBrkDb]);
    xoConeFrom({ kind:'woofer', Sd:118, notes:'paper cone' }); if(x.wCone!=='paper' || x.wBrk!==xoBrkGuess(118, 'paper') || x.wBrkDb!==3) bad.push('no estimate'); if(!/estimate/.test(drvConeRows({ kind:'woofer', Sd:118, notes:'paper cone' })) || /estimate/.test(drvConeRows(e))) bad.push('the estimate is not marked');
  } finally{ Object.keys(x).forEach(k=> delete x[k]); Object.assign(x, JSON.parse(keep)); } return res(!bad.length, bad.join('; ') || 'kept, cleaned and used'); });
