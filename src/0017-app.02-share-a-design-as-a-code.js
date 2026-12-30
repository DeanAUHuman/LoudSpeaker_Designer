// ---------------- SHARE A DESIGN AS A CODE ----------------
// A design packs into one text code (compressed where the browser can) that anyone can paste into Share to open it.
function shareDesign(tab){ if(tab==='tl') return JSON.parse(tlSnap()); if(tab==='meh') return JSON.parse(mehSnap()); if(GT[tab]) return Object.assign({}, GT[tab].s); return null; }
const b64u = u=>{ let s = ''; for(let i=0;i<u.length;i+=0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = t=>{ const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i] = s.charCodeAt(i); return u; };
async function shareEncode(tab, d){ d = d || shareDesign(tab); if(!d) return ''; const raw = new TextEncoder().encode(JSON.stringify({ t:tab, v:APP_VERSION, d }));
  if(window.CompressionStream){ try{ const cs = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw')); return 'LSD1z.' + b64u(new Uint8Array(await new Response(cs).arrayBuffer())); }catch(e){ lsdLog('share compress', e); } }
  return 'LSD1.' + b64u(raw); }
async function shareDecode(code){ code = String(code||'').trim().replace(/^.*#lsd=/, '').replace(/\s+/g, '');
  let bytes;
  if(code.startsWith('LSD1z.')){ if(!window.DecompressionStream) throw new Error('this browser cannot open compressed codes'); const ds = new Blob([unb64u(code.slice(6))]).stream().pipeThrough(new DecompressionStream('deflate-raw')); bytes = new Uint8Array(await new Response(ds).arrayBuffer()); }
  else if(code.startsWith('LSD1.')) bytes = unb64u(code.slice(5)); else throw new Error('not a Loudspeaker Designer code');
  const o = JSON.parse(new TextDecoder().decode(bytes)); if(!o || typeof o.t!=='string' || !o.d || typeof o.d!=='object') throw new Error('the code is incomplete'); return o; }
// open a decoded design on its tab, keeping undo history (each tab only takes known settings of the right type)
function shareApply(o){ const tab = o.t;
  if(tab==='tl'){ tlFlush(); if(tlLast!=null) tlHist.push(tlLast); tlFut = []; if(tlApply(o.d)) tlKeep(); }
  else if(tab==='meh'){ mehFlush(); mehHist.push(mehLastSnap); mehFut = []; mehApply(o.d); }
  else if(GT[tab]){ const t = GT[tab]; t.hist.push(t.last); t.fut = []; gApply(t, o.d); if(tab==='ported') lsdSlotOpen(); }
  else if(tab==='sys'){ const y = lsdShare.clean(o.d); if(!y) throw new Error('the design is incomplete'); sysApply(y); return y.spk; }   // v0.533 a whole system
  else throw new Error('unknown tab '+tab);
  setAppTab(tab); return tab; }
OVL.share = { title:'Share a design', live:false, render(body, tools, first){
  if(first) tools.innerHTML = '';
  const tab = window.appTab, name = tab==='tl' ? 'Transmission Line' : tab==='meh' ? 'MEH' : (GT[tab]||{}).title || tab;
  body.innerHTML = `<h4>This design (${escH(name)})</h4><p><span class="tip" tabindex="0" data-tip="Paste it here in Share to open the design">i</span></p>
    <textarea id="sh-code" rows="4" readonly class="mono" style="width:100%">Making the code…</textarea><div class="lf-row"><button class="btn primary" id="sh-copy">Copy code</button><span class="ls-src" id="sh-len"></span></div>
    <h4>Open a design from a code</h4><textarea id="sh-in" rows="3" class="mono" style="width:100%" placeholder="LSD1z.…"></textarea><div class="lf-row"><button class="btn primary" id="sh-open">Open design</button></div>
    <div class="note ls-msg" id="sh-msg" hidden></div>`;
  const msg = t=>{ const m = body.querySelector('#sh-msg'); m.hidden = false; m.textContent = t; };
  shareEncode(tab).then(c=>{ const el = body.querySelector('#sh-code'); if(!el) return; el.value = c || 'This tab has no design to share.'; body.querySelector('#sh-len').textContent = c ? c.length+' characters' : ''; }).catch(e=>{ lsdLog('share', e); msg('Could not make a code: '+e.message); });
  body.querySelector('#sh-copy').addEventListener('click', e=> lsdCopy(body.querySelector('#sh-code').value, e.currentTarget));
  body.querySelector('#sh-open').addEventListener('click', async ()=>{ try{ const o = await shareDecode(body.querySelector('#sh-in').value); const t = shareApply(o); closeOvl(); }catch(e){ lsdLog('share open', e); msg('That code could not be opened: '+e.message+'.'); } });
} };

// ---------------- MEH POLAR MAP ----------------
// Off-axis level against frequency, from the horn's coverage model: constant coverage down to the pattern-control frequency, widening below it.
function polarLevel(full, fpc, f, deg){ const bw = Math.min(180, full*Math.max(1, fpc/f)); return Math.max(-30, -6*Math.pow(deg/(bw/2), 2)); }   // dB re on-axis; −6 dB at half the beamwidth
const POLAR_RAMP = [[-30,[20,24,58]],[-24,[45,55,130]],[-18,[30,110,160]],[-12,[40,160,130]],[-6,[150,200,60]],[-3,[235,200,40]],[0,[250,240,190]]];
function polarColor(v){ for(let i=1;i<POLAR_RAMP.length;i++){ const [a, ca] = POLAR_RAMP[i-1], [b, cb] = POLAR_RAMP[i]; if(v <= b){ const t = Math.max(0, (v - a)/(b - a)); return ca.map((c, k)=> Math.round(c + (cb[k] - c)*t)); } } return POLAR_RAMP[POLAR_RAMP.length-1][1]; }
function polarDraw(cv, full, fpc){ const W = cv.width, H = cv.height, g = cv.getContext('2d'), img = g.createImageData(W, H), f0 = 100, f1 = 20000;
  for(let x=0;x<W;x++){ const f = f0*Math.pow(f1/f0, x/(W-1)); for(let y=0;y<H;y++){ const deg = 90*y/(H-1), c = polarColor(polarLevel(full, fpc, f, deg)), i = 4*(y*W + x); img.data[i] = c[0]; img.data[i+1] = c[1]; img.data[i+2] = c[2]; img.data[i+3] = 255; } }
  g.putImageData(img, 0, 0);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.setLineDash([4,3]); g.lineWidth = 1.5; g.beginPath();
  for(let x=0;x<W;x++){ const f = f0*Math.pow(f1/f0, x/(W-1)), half = Math.min(90, Math.min(180, full*Math.max(1, fpc/f))/2), y = half/90*(H-1); if(x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  // labels: dark text with a light halo, readable on every colour of the map
  g.font = '600 12px sans-serif'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.fillStyle = '#111';
  const lab = (t, x, y)=>{ g.strokeText(t, x, y); g.fillText(t, x, y); };
  [200,500,1000,2000,5000,10000].forEach(f=>{ const x = Math.log(f/f0)/Math.log(f1/f0)*(W-1); g.fillRect(x, H-6, 1, 6); lab(f>=1000 ? f/1000+'k' : String(f), x+3, H-8); });
  [0,30,60,90].forEach(d=>{ const y = d/90*(H-1); g.fillRect(0, y, 6, 1); lab(d+'°', 9, Math.max(12, Math.min(H-3, y+4))); }); }
OVL.polar = { title:'MEH polar map', live:true, render(body, tools, first){
  if(first) tools.innerHTML = '<span class="ovl-live">live</span>';
  let d; try{ d = computeMEH(meh); }catch(e){ body.innerHTML = '<div class="ovl-empty">The MEH design could not be computed.</div>'; return; }
  body.innerHTML = `<p>Level off axis compared with on axis, from 0° (top of each map) to 90°, for frequencies from 100 Hz to 20 kHz. The dashed line is the −6 dB edge (half the beamwidth). Above the pattern-control frequency the horn holds its coverage; below it the pattern widens as the mouth gets small against the wavelength.</p>
    <h4>Horizontal: ${Math.round(d.H)}° coverage, held down to ${Math.round(d.fpcH)} Hz</h4><canvas id="pl-h" width="900" height="200" class="pl-cv"></canvas>
    <h4>Vertical: ${Math.round(d.V)}° coverage, held down to ${Math.round(d.fpcV)} Hz</h4><canvas id="pl-v" width="900" height="200" class="pl-cv"></canvas>
    <div class="pl-key">${[-30,-24,-18,-12,-6,-3,0].map(v=>{ const c = polarColor(v); return `<span><i style="background:rgb(${c.join(',')})"></i>${v} dB</span>`; }).join('')}</div>
    <p class="ls-src">Model: Keele's pattern-control rule (the horn holds its angle down to about 25 000 ÷ (angle × mouth size in m) Hz), with the level falling as 6 dB × (angle ÷ half-beamwidth)². Real horns narrow a little just above that frequency ("waistbanding") and lobe off axis; measure the built horn to see those.</p>`;
  polarDraw(body.querySelector('#pl-h'), d.H, d.fpcH); polarDraw(body.querySelector('#pl-v'), d.V, d.fpcV);
} };

// ---------------- AI ----------------
// One guarded call path for every AI feature: provider presets (Claude in the Claude app; local Ollama / LM Studio and
// OpenAI-compatible free tiers when the app runs on its own), timeouts, a call budget, JSON checking, and a log.
// AI never changes a design by itself: suggestions are checked against each setting's range and applied only when you press Apply.
// AI-CORE-START (pure: parsing, validation, prompts, error names, call budget)
// pull one JSON value out of a reply: the whole text, a ``` fence, or the first { … } / [ … ] span
function aiParseJson(text){
  const t = String(text||'').trim(); if(!t) return { ok:false, error:'empty reply' };
  const tryP = s=>{ try{ return { ok:true, value:JSON.parse(s) }; }catch(e){ return null; } };
  let r = tryP(t); if(r) return r;
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i); if(fence && (r = tryP(fence[1].trim()))) return r;
  const i = t.search(/[\[{]/); if(i >= 0){ const open = t[i], close = open==='{' ? '}' : ']', j = t.lastIndexOf(close); if(j > i && (r = tryP(t.slice(i, j + 1)))) return r; }
  return { ok:false, error:'the reply was not JSON' };
}
// check proposed setting changes against the tab's real controls: unknown keys, wrong types and out-of-range values are refused, never clamped
function aiValidateChanges(changes, fields){
  const ok = [], rejected = [], byK = {}; (fields||[]).forEach(f=> byK[f.k] = f);
  (Array.isArray(changes) ? changes : []).slice(0, 12).forEach(c=>{
    if(!c || typeof c!=='object'){ rejected.push({ k:'?', reason:'not a change' }); return; }
    const f = byK[c.key]; if(!f){ rejected.push({ k:String(c.key), reason:'no such setting on this tab' }); return; }
    let v = c.value;
    if(f.type==='num'){ v = typeof v==='string' ? parseFloat(v) : v; if(typeof v!=='number' || !isFinite(v)){ rejected.push({ k:f.k, reason:'not a number' }); return; }
      if(v < f.min - 1e-9 || v > f.max + 1e-9){ rejected.push({ k:f.k, reason:`${v} is outside ${f.min}–${f.max}${f.unit ? ' '+f.unit : ''}` }); return; } }
    else if(f.type==='check'){ if(v==='true') v = true; if(v==='false') v = false; if(typeof v!=='boolean'){ rejected.push({ k:f.k, reason:'needs on or off' }); return; } }
    else { const o = (f.opts||[]).find(x=> String(x)===String(v)); if(o===undefined){ rejected.push({ k:f.k, reason:`must be one of ${(f.opts||[]).join(', ')}` }); return; } v = o; }
    if(ok.some(x=> x.k===f.k)){ rejected.push({ k:f.k, reason:'changed twice' }); return; }
    if(String(v)===String(f.value)){ rejected.push({ k:f.k, reason:'already set to that' }); return; }
    ok.push({ k:f.k, v, sc:f.scale||0, label:f.label, unit:f.unit||'', from:f.value, why:String(c.why||'').slice(0, 240) }); });
  return { ok, rejected };
}
// the prompt: rules, reply format, the design, what this user liked before, and the task (capped so it stays small)
function aiPrompt(o){
  const fl = (o.fields||[]).map(f=> `${f.k} | ${f.label} | ${f.value}${f.unit ? ' '+f.unit : ''} | ${f.type==='num' ? f.min+'–'+f.max : f.type==='check' ? 'true/false' : (f.opts||[]).join('/')}`).join('\n');
  const mem = (o.memory||[]).slice(-14).map(m=> '- ' + m).join('\n');
  const p = `You are an expert loudspeaker design assistant inside the Loudspeaker Designer app${o.tab ? ' (tab: '+o.tab+')' : ''}. Use established loudspeaker engineering (Thiele/Small, Keele, Linkwitz, Olson, Toole). Be specific and say when you are unsure. Never invent driver specifications or measurements.
Reply with ONLY one JSON object, no other text:
{"answer": "plain text, under 180 words", "changes": [{"key": "a key from SETTINGS", "value": number|string|boolean, "why": "one sentence"}], "ideas": [{"t": "short idea for improving the app", "why": "one sentence"}]}
Rules: only keys listed under SETTINGS; values inside their ranges or options; at most 5 changes (an empty list is fine); "ideas" are optional app features, at most 2.
${fl ? 'SETTINGS (key | label | value | range or options):\n' + fl + '\n' : ''}${o.results ? 'RESULTS:\n' + o.results + '\n' : ''}${o.notes ? 'NOTES FROM THE APP:\n' + o.notes + '\n' : ''}${mem ? 'WHAT THIS USER HAS LIKED OR REJECTED BEFORE:\n' + mem + '\n' : ''}TASK: ${o.task}`;
  return p.length > 14000 ? p.slice(0, 13900) + '\n…(trimmed)\nTASK: ' + o.task : p;
}
const AI_ERRORS = {
  not_configured:'AI is off. Choose a provider in AI Settings (Assistants in the header menu).', unavailable:'Claude is only available when this app is open in the Claude app. Elsewhere, pick a local model or an API key in AI Settings.',
  blocked:'Could not reach the AI service. Inside Claude, artifacts can only use Claude; local models and API keys work when the app runs as a file on your computer (and the service allows browser requests).',
  timeout:'The AI took too long and was stopped. Try again, ask for less, or raise the timeout in AI Settings.', bad_json:'The AI\'s reply could not be read (it was not in the agreed format). Try again.',
  empty:'The AI sent an empty reply.', cancelled:'Stopped.', budget:'The hourly AI call limit in AI Settings is used up. Raise it or wait a while.', not_granted:'Permission to ask Claude was not given.',
  rate_limited:'The AI service is busy or rate-limited. Wait a minute and try again.', auth:'The API key was refused. Check it in AI Settings.', http:'The AI service returned an error.', refused:'The AI declined this request.', error:'The AI call failed.' };
function aiErr(code, detail, text){ return { code, message:(AI_ERRORS[code] || AI_ERRORS.error) + (detail ? ' (' + String(detail).slice(0, 160) + ')' : ''), text:text || '' }; }
// call budget: at most perHour calls in the last hour
function aiBudgetOk(log, perHour, now){ const cut = now - 3600e3; return (log||[]).filter(x=> x.at > cut).length < perHour; }
// map a Claude-in-app error code to ours
function aiFromSampleCode(c){ return ({ cancelled:'cancelled', not_granted:'not_granted', rate_limited:'rate_limited', queue_overflow:'rate_limited', refused:'refused', empty_completion:'empty', invalid_json:'bad_json', sampling_disabled:'unavailable', capability_disabled:'unavailable', capability_removed:'unavailable', not_declared:'unavailable', session_expired:'unavailable', prompt_too_large:'error', upstream_error:'rate_limited' })[c] || 'error'; }
// AI-CORE-END

var AI_KEY = 'lsd-ai';
var AI_DEFAULTS = [
  { id:'claude', name:'Claude (in the Claude app)', provider:'claude', tier:'default', timeout:90 },
  { id:'ollama', name:'Ollama on this computer', provider:'ollama', base:'http://localhost:11434', model:'llama3.1', temp:0.3, timeout:120 },
  { id:'lmstudio', name:'LM Studio on this computer', provider:'openai', base:'http://localhost:1234/v1', model:'local-model', key:'', temp:0.3, timeout:120 },
  { id:'groq', name:'Groq (free tier, your key)', provider:'openai', base:'https://api.groq.com/openai/v1', model:'llama-3.1-8b-instant', key:'', temp:0.3, timeout:60 },
  { id:'openrouter', name:'OpenRouter free models (your key)', provider:'openai', base:'https://openrouter.ai/api/v1', model:'meta-llama/llama-3.3-70b-instruct:free', key:'', temp:0.3, timeout:90 },
  { id:'gemini', name:'Google Gemini (free tier, your key)', provider:'openai', base:'https://generativelanguage.googleapis.com/v1beta/openai', model:'gemini-2.0-flash', key:'', temp:0.3, timeout:60 },
  { id:'off', name:'AI off', provider:'off' } ];
var AI = { active:'claude', presets:AI_DEFAULTS.map(p=> Object.assign({}, p)), opts:{ context:true, keepPrompts:false, perHour:30 }, mem:{ notes:[], feedback:[] }, log:[], status:{}, lastSelf:null };
try{ const o = JSON.parse(lsdLS.getItem(AI_KEY)||'null');
  if(o && typeof o==='object'){ if(Array.isArray(o.presets) && o.presets.length) AI.presets = o.presets.filter(p=> p && p.id && p.provider).slice(0, 30); if(typeof o.active==='string') AI.active = o.active;
    if(o.opts && typeof o.opts==='object') Object.keys(AI.opts).forEach(k=>{ if(typeof o.opts[k]===typeof AI.opts[k]) AI.opts[k] = o.opts[k]; });
    if(o.mem && Array.isArray(o.mem.notes)) AI.mem = { notes:o.mem.notes.slice(-40), feedback:Array.isArray(o.mem.feedback) ? o.mem.feedback.slice(-80) : [] };
    if(Array.isArray(o.log)) AI.log = o.log.slice(-60); if(o.status && typeof o.status==='object') AI.status = o.status; if(o.lastSelf) AI.lastSelf = o.lastSelf; } }
catch(e){ if(window.lsdLog) lsdLog('AI settings load', e); }
function aiSave(){ try{ lsdLS.setItem(AI_KEY, JSON.stringify(AI)); }catch(e){ lsdLog('AI settings save', e); } aiMemPush(); }
const aiPreset = ()=> AI.presets.find(p=> p.id===AI.active) || AI.presets[0];
// shared memory (no keys): the page's database when the app runs in Claude, so it carries across devices and build sessions
var aiDb = null, aiMemTimer = null;
setTimeout(async ()=>{ try{ aiDb = window.claude && window.claude.use ? await window.claude.use('db') : null; if(!aiDb) return;
    aiDb.doc('ai/memory').onSnapshot(snap=>{ const d = snap && snap.exists ? snap.data() : null; if(!d) return;
      if(Array.isArray(d.notes)) AI.mem.notes = d.notes.slice(-40).map(String); if(Array.isArray(d.feedback)) AI.mem.feedback = d.feedback.slice(-80).filter(x=> x && typeof x==='object');
      try{ lsdLS.setItem(AI_KEY, JSON.stringify(AI)); }catch(e){} if(ovlCur==='settings') OVL.settings.render($('ovl-body'), $('ovl-tools'), false); }, ()=>{}); }
  catch(e){ lsdLog('AI memory db', e); } }, 2500);
function aiMemPush(){ if(!aiDb) return; clearTimeout(aiMemTimer); aiMemTimer = setTimeout(async ()=>{ const d = { notes:AI.mem.notes.slice(-40), feedback:AI.mem.feedback.slice(-80), updatedAt:new Date().toISOString(), app:'Loudspeaker Designer' };
  try{ await aiDb.doc('ai/memory').update(d); }catch(e){ try{ await aiDb.doc('ai/memory').set(d); }catch(e2){ lsdLog('AI memory save', e2); } } }, 800); }
// memory as short lines for the prompt
function aiMemLines(){ return AI.mem.notes.map(n=> 'note: ' + n).concat(AI.mem.feedback.slice(-12).map(f=> `${f.verdict}: ${f.what}`)); }
function aiFeedback(verdict, what, tab){ AI.mem.feedback.push({ at:Date.now(), verdict, what:String(what).slice(0, 200), tab:tab||window.appTab }); AI.mem.feedback = AI.mem.feedback.slice(-80); aiSave(); }
// mock provider for the self-tests only (never offered in Settings)
var AI_MOCK = null;
async function aiFetchJson(url, body, headers, signal){
  let r;
  try{ r = await fetch(url, { method:'POST', headers:Object.assign({ 'Content-Type':'application/json' }, headers||{}), body:JSON.stringify(body), signal, credentials:'omit' }); }
  catch(e){ if(signal && signal.aborted) throw e; throw aiErr('blocked', e && e.message); }
  const txt = await r.text();
  if(!r.ok) throw aiErr(r.status===401 || r.status===403 ? 'auth' : r.status===429 ? 'rate_limited' : 'http', 'HTTP ' + r.status + ' ' + txt.slice(0, 120));
  try{ return JSON.parse(txt); }catch(e){ throw aiErr('http', 'the service did not send JSON'); }
}
// the one way every feature calls an AI. req: { task, prompt, json, timeout (s, optional), preset (optional) }
async function aiCall(req){
  const P = req.preset || aiPreset(), t0 = Date.now(), entry = { at:t0, t:new Date().toISOString().slice(11, 19), task:req.task || 'ask', preset:P ? P.name : '—', ok:false, ms:0, inChars:(req.prompt||'').length, outChars:0 };
  const done = (e, text)=>{ entry.ms = Date.now() - t0; entry.ok = !e; if(e) entry.err = e.code; entry.outChars = (text||'').length; if(AI.opts.keepPrompts){ entry.prompt = String(req.prompt||'').slice(0, 2000); entry.reply = String(text||'').slice(0, 2000); }
    AI.log.push(entry); AI.log = AI.log.slice(-60); if(P && req.task==='ping') AI.status[P.id] = { ok:!e, at:entry.t, msg:e ? e.code : 'ok', ms:entry.ms }; try{ lsdLS.setItem(AI_KEY, JSON.stringify(AI)); }catch(x){} if(e && e.code!=='cancelled') lsdLog('AI '+entry.task+' ('+entry.preset+')', e); };
  if(!P || P.provider==='off'){ const e = aiErr('not_configured'); done(e); throw e; }
  if(!req.selfTest && !aiBudgetOk(AI.log.filter(x=> x.task!=='selftest'), AI.opts.perHour, t0)){ const e = aiErr('budget'); done(e); throw e; }
  const ctl = new AbortController(), timer = setTimeout(()=> ctl.abort('timeout'), Math.max(1, (req.timeout || P.timeout || 60))*1000);
  if(req.signal) req.signal.addEventListener('abort', ()=> ctl.abort('cancelled'));
  let text = '';
  try{
    if(P.provider==='claude'){ const sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; if(!sample) throw aiErr('unavailable');
      try{ const r = await sample(req.prompt, { signal:ctl.signal, modelTier:P.tier || 'default', cache:false }); text = r && r.text || ''; }
      catch(e){ if(ctl.signal.aborted) throw aiErr(ctl.signal.reason==='timeout' ? 'timeout' : 'cancelled'); throw aiErr(aiFromSampleCode(e && e.code), e && e.code, e && e.text); } }
    else if(P.provider==='ollama'){ const r = await aiFetchJson(String(P.base||'').replace(/\/+$/, '') + '/api/chat', { model:P.model, messages:[{ role:'user', content:req.prompt }], stream:false, format:req.json ? 'json' : undefined, options:{ temperature:P.temp } }, {}, ctl.signal); text = r && r.message && r.message.content || ''; }
    else if(P.provider==='openai'){ const r = await aiFetchJson(String(P.base||'').replace(/\/+$/, '') + '/chat/completions', { model:P.model, messages:[{ role:'user', content:req.prompt }], temperature:P.temp, max_tokens:1200 }, P.key ? { Authorization:'Bearer ' + P.key } : {}, ctl.signal); text = r && r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content || ''; }
    else if(P.provider==='mock' && AI_MOCK){ text = await AI_MOCK(req, ctl.signal); }
    else throw aiErr('not_configured', 'unknown provider');
  }
  catch(e){ const err = e && e.code && AI_ERRORS[e.code] !== undefined ? e : (ctl.signal.aborted ? aiErr(ctl.signal.reason==='timeout' ? 'timeout' : 'cancelled') : aiErr('error', e && (e.message || e))); clearTimeout(timer); done(err, text); throw err; }
  clearTimeout(timer);
  if(!String(text).trim()){ const e = aiErr('empty'); done(e); throw e; }
  const out = { text, ms:Date.now() - t0, preset:P.name };
  if(req.json){ const pj = aiParseJson(text); if(!pj.ok){ const e = aiErr('bad_json', pj.error, text); done(e, text); throw e; } out.value = pj.value; }
  done(null, text); return out;
}
// ---- what the AI sees of each tab: its settings with ranges, results and the app's own notes ----
const aiStrip = h=> String(h==null ? '' : h).replace(/<sub>(.*?)<\/sub>/g, '$1').replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
var AI_TL_FIELDS = [['fs','Driver Fs','Hz'],['dia','Driver size','mm'],['qts','Driver Qts',''],['tunef','Line tuning (when custom)','Hz'],['folds','Folds inside the enclosure',''],['driverHeightPct','Driver height (fraction of enclosure height)',''],['startmult','Line start area (× Sd)',''],['taper','Line taper (end / start area)',''],['mltlRatio','MLTL ratio',''],['stuffingDensity','Stuffing density','%']];
function aiFields(tab){
  tab = tab || window.appTab;
  if(GT[tab]){ const t = GT[tab], out = []; t.sections.forEach(sec=> sec.f.forEach(f=>{ if(f.show && !f.show(t.s)) return; const v = t.s[f.k];
      if(f.t==='num' || f.t==='range') out.push({ k:f.k, label:aiStrip(f.l), type:'num', min:f.min, max:f.max, unit:f.u||'', value:f.scale ? +(v*f.scale).toFixed(4) : v, scale:f.scale||0 });
      else if(f.t==='check') out.push({ k:f.k, label:aiStrip(f.l), type:'check', value:v });
      else if(f.t==='seg' || f.t==='sel') out.push({ k:f.k, label:aiStrip(f.l), type:'opt', opts:f.o.map(o=> typeof t.defaults[f.k]==='number' ? +o[0] : o[0]), value:v }); })); return out; }
  if(tab==='tl'){ const map = { fs:'fs', dia:'dia', qts:'qts', tunef:'tunef', folds:'folds', driverHeightPct:'drivery', startmult:'startmult', taper:'taper', mltlRatio:'mltlratio', stuffingDensity:'stuffingdensity' };
    return AI_TL_FIELDS.map(([k, l, u])=>{ const el = $(map[k]); return el ? { k, label:l, type:'num', min:+el.min, max:+el.max, unit:u, value:state[k] } : null; }).filter(Boolean)
      .concat([['tunemode','tunemode','Tuning from'], ['mouthtype','mouthType','Line end']].map(([id, k, l])=>{ const w = $(id); return w ? { k, label:l, type:'opt', opts:[...w.querySelectorAll('button')].map(b=> b.dataset.v), value:state[k] } : null; }).filter(Boolean)); }
  return [];   // MEH and others: the assistant explains and suggests, but does not change settings
}
function aiContext(tab){
  tab = tab || window.appTab; const pane = $('tab-' + tab); let title = tab, results = '', notes = '';
  try{ if(GT[tab]){ const t = GT[tab]; title = t.title; if(t.d){ results = t.stats(t.d, t.s).map(([k, v, u])=> aiStrip(k) + ': ' + aiStrip(v) + (u ? ' ' + aiStrip(u) : '')).join('; '); notes = (t.notes ? t.notes(t.d, t.s) : []).map(n=> aiStrip(n[1])).join('\n'); } }
    else if(pane){ title = tab==='tl' ? 'Transmission Line' : tab==='meh' ? 'Multi Entry Horn' : tab; results = [...pane.querySelectorAll('.stat')].map(s=> aiStrip(s.textContent.replace(/\s+/g, ' '))).join('; ');
      notes = [...pane.querySelectorAll('.note, .g-note')].filter(n=> n.offsetParent && n.textContent.trim()).map(n=> aiStrip(n.textContent)).slice(0, 8).join('\n'); }
  }catch(e){ lsdLog('AI context', e); }
  return { tab, title, fields:aiFields(tab), results, notes };
}
// apply validated changes the same way the controls do, so undo works
function aiApply(tab, list){
  if(GT[tab]){ const t = GT[tab]; list.forEach(c=>{ t.s[c.k] = c.sc ? c.v/c.sc : c.v; }); gChanged(t); return true; }
  if(tab==='tl'){ tlFlush(); list.forEach(c=>{ state[c.k] = c.v; }); tlSyncUI(); refresh(); return true; }
  return false;
}
// ---- AI assistant window ----
var AIUI = { busy:false, ctl:null, res:null, err:'', q:'', prefill:'', tab:null, applied:{} };
async function aiAsk(kind, question){
  if(AIUI.busy) return; const c = aiContext(); AIUI.tab = c.tab; AIUI.busy = true; AIUI.err = ''; AIUI.res = null; AIUI.applied = {}; AIUI.ctl = new AbortController(); aiRender();
  const task = kind==='explain' ? 'Explain how this design will behave and what limits it, in plain words. Suggest no more than 2 changes.' : kind==='improve' ? 'Suggest the most useful improvements to this design (setting changes with reasons), best first.' : String(question||'').slice(0, 1500);
  try{ const r = await aiCall({ task:'assistant-'+kind, json:true, signal:AIUI.ctl.signal, prompt:aiPrompt({ tab:c.title, fields:AI.opts.context ? c.fields : [], results:AI.opts.context ? c.results : '', notes:AI.opts.context ? c.notes : '', memory:aiMemLines(), task }) });
    const v = r.value && typeof r.value==='object' && !Array.isArray(r.value) ? r.value : { answer:String(r.text) };
    AIUI.res = { answer:aiStrip(v.answer || ''), checked:aiValidateChanges(v.changes, c.fields), ideas:(Array.isArray(v.ideas) ? v.ideas : []).filter(x=> x && x.t).slice(0, 3).map(x=> ({ t:String(x.t).slice(0, 120), why:String(x.why||'').slice(0, 300) })), ms:r.ms, preset:r.preset, task }; }
  catch(e){ AIUI.err = e && e.message || String(e); }
  AIUI.busy = false; AIUI.ctl = null; aiRender();
}
function aiRender(){ if(ovlCur==='ai') OVL.ai.render($('ovl-body'), $('ovl-tools'), false); }
OVL.ai = { title:'AI assistant', live:false, render(body, tools, first){
  if(first){ tools.innerHTML = ''; if(AIUI.prefill){ AIUI.q = AIUI.prefill; AIUI.prefill = ''; } }
  const P = aiPreset(), c = aiContext(), R = AIUI.res, canChange = c.fields.length > 0;
  body.innerHTML = `<div class="ai-top"><span class="chip">${escH(P ? P.name : '—')}</span><button class="btn" data-ovl="settings" style="flex:none">AI Settings</button><span class="ls-src">Tab: ${escH(c.title)}. ${canChange ? 'Suggested changes are checked against each setting\'s range and only applied when you press Apply (Undo works).' : 'On this tab the assistant explains and suggests; it does not change settings.'}</span></div>
    <div class="btnrow" style="max-width:520px"><button class="btn primary" data-ai="explain" ${AIUI.busy?'disabled':''}>Explain this design</button><button class="btn primary" data-ai="improve" ${AIUI.busy?'disabled':''}>Suggest improvements</button></div>
    <div class="lf-row" style="margin-top:8px"><input type="text" id="ai-q" maxlength="1500" placeholder="Ask about this design, e.g. How do I get deeper bass without a bigger box?" value="${escH(AIUI.q)}"><button class="btn" data-ai="ask" ${AIUI.busy?'disabled':''}>Ask</button>${AIUI.busy ? '<button class="btn" data-ai="stop">Stop</button>' : ''}</div>
    ${AIUI.busy ? '<div class="note">Thinking… (this can take up to a minute)</div>' : ''}${AIUI.err ? `<div class="note ls-warn">${escH(AIUI.err)}</div>` : ''}
    ${R ? `<div class="ai-ans">${escH(R.answer).replace(/\n/g, '<br>') || '<i>No answer text.</i>'}</div>
      ${R.checked.ok.length ? `<h4>Suggested changes</h4>${R.checked.ok.map((x, i)=> `<div class="ai-chg"><label class="checkline"><input type="checkbox" data-aichg="${i}" ${AIUI.applied[i] ? 'disabled' : 'checked'}> <b>${escH(x.label)}</b>: ${escH(String(x.from))} → <b>${escH(String(x.v))}</b> ${escH(x.unit)}</label><div class="ls-src">${escH(x.why)}</div></div>`).join('')}
        <div class="btnrow" style="max-width:360px"><button class="btn primary" data-ai="apply">Apply ticked changes</button><button class="btn" data-ai="dismiss">Not useful</button></div>` : ''}
      ${R.checked.rejected.length ? `<p class="ls-src">Left out (failed the checks): ${R.checked.rejected.map(x=> escH(x.k + ': ' + x.reason)).join('; ')}.</p>` : ''}
      ${R.ideas.length ? `<h4>Ideas for the app</h4>${R.ideas.map((x, i)=> `<div class="ai-chg"><b>${escH(x.t)}</b><div class="ls-src">${escH(x.why)}</div><button class="btn" data-aiidea="${i}" style="flex:none;margin-top:4px">Send to Roadmap for approval</button></div>`).join('')}` : ''}
      <p class="ls-src">${escH(R.preset)}, ${(R.ms/1000).toFixed(1)} s. AI can be wrong: check suggestions against the maths and your measurements.</p>` : ''}`;
  const q = body.querySelector('#ai-q'); q.addEventListener('input', ()=> AIUI.q = q.value); q.addEventListener('keydown', e=>{ if(e.key==='Enter') aiAsk('ask', q.value); });
  body.querySelectorAll('[data-ai]').forEach(b=> b.addEventListener('click', ()=>{ const a = b.dataset.ai;
    if(a==='explain' || a==='improve') aiAsk(a); else if(a==='ask'){ if(q.value.trim()) aiAsk('ask', q.value); }
    else if(a==='stop'){ if(AIUI.ctl) AIUI.ctl.abort(); }
    else if(a==='apply' && R){ const pick = R.checked.ok.filter((x, i)=> !AIUI.applied[i] && body.querySelector(`[data-aichg="${i}"]`).checked); if(!pick.length) return;
      if(AIUI.tab!==window.appTab){ AIUI.err = 'You switched tabs; ask again on this tab.'; aiRender(); return; }
      if(aiApply(AIUI.tab, pick)){ R.checked.ok.forEach((x, i)=>{ if(pick.includes(x)) AIUI.applied[i] = true; }); aiFeedback('applied', pick.map(x=> `${x.label} ${x.from}→${x.v} (${x.why})`).join('; '), AIUI.tab); } aiRender(); }
    else if(a==='dismiss' && R){ aiFeedback('dismissed', (R.task.slice(0, 60)) + ': ' + R.checked.ok.map(x=> `${x.label}→${x.v}`).join(', '), AIUI.tab); AIUI.res = null; aiRender(); } }));
  body.querySelectorAll('[data-aiidea]').forEach(b=> b.addEventListener('click', ()=>{ const x = R.ideas[+b.dataset.aiidea]; if(!x) return;
    if(rmAll().some(r=> r.t.toLowerCase()===x.t.toLowerCase())){ b.textContent = 'Already on the Roadmap'; return; }
    RM.extra.push({ id:'ai' + Date.now().toString(36), t:x.t, why:x.why, src:'AI suggestion (' + (R.preset||'AI') + ')' }); rmSave(); aiFeedback('sent to roadmap', x.t); b.textContent = 'On the Roadmap: tick it and press Build now or Build later to approve'; b.disabled = true; }));
} };
// ---- settings window: AI presets, options, memory, log and the AI self-test ----
function aiTestConn(id, btn){ const P = AI.presets.find(p=> p.id===id); if(!P) return; if(btn){ btn.disabled = true; btn.textContent = 'Testing…'; }
  aiCall({ task:'ping', preset:P, json:true, timeout:Math.min(45, P.timeout || 45), prompt:'Reply with only this JSON and nothing else: {"ok": true}' })
    .then(r=>{ AI.status[P.id] = { ok:!!(r.value && r.value.ok), at:new Date().toISOString().slice(11, 19), msg:r.value && r.value.ok ? 'ok' : 'replied, not in format', ms:r.ms }; })
    .catch(e=>{ AI.status[P.id] = { ok:false, at:new Date().toISOString().slice(11, 19), msg:e.code, detail:e.message }; })
    .finally(()=>{ aiSave(); if(ovlCur==='settings') OVL.settings.render($('ovl-body'), $('ovl-tools'), false); }); }
// the AI self-test: the whole call path against a mock provider (format, bad replies, timeouts, errors, budget, key privacy), then a real ping
async function aiSelfTest(){
  const out = [], keep = { log:AI.log.slice(), status:Object.assign({}, AI.status) }, mock = { id:'mock', name:'Test mock', provider:'mock', timeout:1 };
  const T = async (name, fn, env)=>{ const a = Date.now(); try{ const d = await fn(); out.push({ name, ok:true, detail:d || 'ok', ms:Date.now() - a, env:!!env }); }catch(e){ out.push({ name, ok:false, detail:e && (e.message || e.code) || String(e), ms:Date.now() - a, env:!!env }); } };
  const fields = aiFields('sealed');
  await T('Mock reply in the agreed format is read and checked', async ()=>{ AI_MOCK = async ()=> JSON.stringify({ answer:'ok', changes:[{ key:'Qtc', value:0.6, why:'tighter' }, { key:'nope', value:1 }] }); const r = await aiCall({ task:'selftest', selfTest:true, preset:mock, json:true, prompt:'x' }); const v = aiValidateChanges(r.value.changes, fields); if(v.ok.length!==1 || v.rejected.length!==1) throw new Error('validation gave '+v.ok.length+'/'+v.rejected.length); return '1 change kept, 1 refused'; });
  await T('A reply wrapped in prose and a code fence is still read', async ()=>{ AI_MOCK = async ()=> 'Sure!\n```json\n{"answer":"fenced"}\n```'; const r = await aiCall({ task:'selftest', selfTest:true, preset:mock, json:true, prompt:'x' }); if(r.value.answer!=='fenced') throw new Error('not read'); });
  await T('A non-JSON reply is caught as bad_json, not a crash', async ()=>{ AI_MOCK = async ()=> 'I cannot do that'; try{ await aiCall({ task:'selftest', selfTest:true, preset:mock, json:true, prompt:'x' }); }catch(e){ if(e.code==='bad_json') return 'caught'; throw e; } throw new Error('no error'); });
  await T('A provider that never answers is stopped by the timeout', async ()=>{ AI_MOCK = (req, signal)=> new Promise((res, rej)=> signal.addEventListener('abort', ()=> rej(new Error('aborted')))); const a = Date.now(); try{ await aiCall({ task:'selftest', selfTest:true, preset:mock, json:true, prompt:'x', timeout:0.6 }); }catch(e){ if(e.code==='timeout' && Date.now() - a < 3000) return 'stopped after ' + (Date.now() - a) + ' ms'; throw new Error(e.code); } throw new Error('no timeout'); });
  await T('A thrown provider error becomes a readable message', async ()=>{ AI_MOCK = async ()=>{ throw new TypeError('boom'); }; try{ await aiCall({ task:'selftest', selfTest:true, preset:mock, prompt:'x' }); }catch(e){ if(e.code && e.message) return e.code; throw e; } throw new Error('no error'); });
  await T('An empty reply is reported', async ()=>{ AI_MOCK = async ()=> '   '; try{ await aiCall({ task:'selftest', selfTest:true, preset:mock, prompt:'x' }); }catch(e){ if(e.code==='empty') return 'caught'; throw e; } throw new Error('no error'); });
  await T('The hourly call budget blocks extra calls', async ()=>{ const now = Date.now(), log = Array.from({ length:5 }, (_, i)=> ({ at:now - i*1000 })); if(aiBudgetOk(log, 5, now) || !aiBudgetOk(log, 6, now)) throw new Error('budget check wrong'); return 'blocks at the limit'; });
  await T('API keys never go into a prompt or the shared memory', async ()=>{ const p = aiPrompt({ tab:'x', fields, memory:aiMemLines(), task:'t' }), keys = AI.presets.map(x=> x.key).filter(k=> k && k.length > 6); const leak = keys.some(k=> p.includes(k) || JSON.stringify(AI.mem).includes(k)); if(leak) throw new Error('a key appears'); return keys.length ? keys.length + ' key(s) checked' : 'no keys set'; });
  AI_MOCK = null;
  const P = aiPreset();
  if(P && P.provider!=='off') await T('Real call to "' + P.name + '"', async ()=>{ const r = await aiCall({ task:'ping', json:true, timeout:Math.min(45, P.timeout || 45), prompt:'Reply with only this JSON and nothing else: {"ok": true}' }); if(!(r.value && r.value.ok)) throw new Error('replied, but not {"ok": true}'); return (r.ms/1000).toFixed(1) + ' s'; }, true);
  AI.log = keep.log.concat(AI.log.filter(x=> x.task==='ping')).slice(-60);
  AI.lastSelf = { when:new Date().toISOString().slice(0, 16).replace('T', ' '), results:out }; aiSave(); return AI.lastSelf;
}
OVL.settings = { title:'AI Settings', live:false, render(body, tools, first){
  if(first) tools.innerHTML = '';
  const st = id=>{ const s = AI.status[id]; return s ? `<span class="ai-st ${s.ok ? 'ok' : 'bad'}">${s.ok ? 'works' : 'failed: ' + escH(s.msg)} (${s.at}${s.ms ? ', ' + (s.ms/1000).toFixed(1) + ' s' : ''})</span>` : '<span class="ai-st">not tested</span>'; };
  const row = p=> `<div class="ai-pr ${p.id===AI.active ? 'on' : ''}"><div class="ai-ph"><label class="checkline"><input type="radio" name="ai-act" value="${escH(p.id)}" ${p.id===AI.active ? 'checked' : ''}> <b>${escH(p.name)}</b></label>${p.provider!=='off' ? st(p.id) : ''}
      ${p.provider!=='off' ? `<button class="btn" data-aitest="${escH(p.id)}" style="flex:none">Test connection</button>` : ''}${/^(claude|ollama|lmstudio|groq|openrouter|gemini|off)$/.test(p.id) ? '' : `<button class="rm-del" data-aidel="${escH(p.id)}" title="Delete" aria-label="Delete">&times;</button>`}</div>
    ${p.provider==='ollama' || p.provider==='openai' ? `<div class="rv-head"><label class="rv-f">Address<input type="text" data-aif="${escH(p.id)}:base" value="${escH(p.base||'')}"></label><label class="rv-f">Model<input type="text" data-aif="${escH(p.id)}:model" value="${escH(p.model||'')}"></label>
      ${p.provider==='openai' ? `<label class="rv-f">API key (kept on this device only)<input type="password" autocomplete="off" data-aif="${escH(p.id)}:key" value="${escH(p.key||'')}" placeholder="${p.base && /localhost/.test(p.base) ? 'usually not needed' : 'paste your key'}"></label>` : ''}
      <label class="rv-f">Timeout s<input type="number" min="5" max="600" data-aif="${escH(p.id)}:timeout" value="${p.timeout||60}"></label></div>` : ''}
    ${p.provider==='claude' ? `<div class="rv-head"><label class="rv-f">Speed<select data-aif="${escH(p.id)}:tier"><option value="quick" ${p.tier==='quick'?'selected':''}>Quick</option><option value="default" ${p.tier!=='quick' && p.tier!=='complex'?'selected':''}>Balanced</option><option value="complex" ${p.tier==='complex'?'selected':''}>Thorough</option></select></label></div>` : ''}</div>`;
  const S = AI.lastSelf;
  body.innerHTML = `<h4>AI provider</h4><span class="tip" tabindex="0" data-tip="Only Claude works inside Claude">i</span>
    ${AI.presets.map(row).join('')}<div class="lf-row"><button class="btn" id="ai-add" style="flex:none">Add a custom provider (OpenAI-compatible)</button></div>
    <h4>Options</h4><label class="checkline"><input type="checkbox" id="ai-ctx" ${AI.opts.context?'checked':''}> Send the current design (settings, results, notes) with each question</label>
    <label class="checkline"><input type="checkbox" id="ai-keep" ${AI.opts.keepPrompts?'checked':''}> Keep prompts and replies in the log (for debugging)</label>
    <div class="lf-row"><label class="rv-f" style="max-width:220px">AI calls allowed per hour<input type="number" id="ai-ph" min="1" max="500" value="${AI.opts.perHour}"></label></div>
    <h4>What the AI has learned (memory)</h4><span class="tip" tabindex="0" data-tip="Your notes and past choices">i</span>
    <div class="lf-row"><input type="text" id="ai-note" maxlength="200" placeholder="Add a note, e.g. I build with 18 mm birch ply and prefer sealed boxes"><button class="btn" id="ai-note-add" style="flex:none">Add note</button></div>
    ${AI.mem.notes.length ? `<ul class="ai-mem">${AI.mem.notes.map((n, i)=> `<li>${escH(n)} <button class="rm-del" data-ainote="${i}" title="Remove" aria-label="Remove">&times;</button></li>`).join('')}</ul>` : ''}
    <p class="ls-src">${AI.mem.feedback.length} feedback item${AI.mem.feedback.length===1?'':'s'} remembered. ${AI.mem.feedback.slice(-3).map(f=> escH(f.verdict + ': ' + f.what.slice(0, 80))).join(' · ')}</p>
    <div class="lf-row"><button class="btn" id="ai-mem-clear" style="flex:none">Forget all feedback</button></div>
    <h4>AI tests</h4><span class="tip" tabindex="0" data-tip="A stand-in run, no AI used">i</span>
    <div class="lf-row"><button class="btn primary" id="ai-self" style="flex:none">Run AI tests</button>${S ? `<span class="ls-src">Last run ${escH(S.when)}: ${S.results.filter(r=> r.ok).length} of ${S.results.length} passed</span>` : ''}</div>
    ${S ? S.results.map(r=> `<div class="t-row ${r.ok ? 'pass' : r.env ? 'warn' : 'fail'}"><span class="st">${r.ok ? '✓' : r.env ? '!' : '✗'}</span><div>${escH(r.name)}<div class="dt">${escH(r.detail)}</div></div><span class="ms">${r.ms} ms</span></div>`).join('') : ''}
    <h4>Recent AI calls</h4>${AI.log.length ? `<table class="cutlist"><thead><tr><th>Time</th><th>Task</th><th>Provider</th><th>Result</th><th>ms</th></tr></thead><tbody>${AI.log.slice(-12).reverse().map(x=> `<tr><td class="mono">${x.t}</td><td>${escH(x.task)}</td><td>${escH(x.preset)}</td><td>${x.ok ? 'ok' : escH(x.err||'error')}</td><td class="mono">${x.ms}</td></tr>`).join('')}</tbody></table>` : '<p class="ls-src">No calls yet.</p>'}`;
  const rer = ()=> OVL.settings.render(body, tools, false);
  body.querySelectorAll('input[name=ai-act]').forEach(r=> r.addEventListener('change', ()=>{ AI.active = r.value; aiSave(); rer(); }));
  body.querySelectorAll('[data-aitest]').forEach(b=> b.addEventListener('click', ()=> aiTestConn(b.dataset.aitest, b)));
  body.querySelectorAll('[data-aif]').forEach(el=> el.addEventListener('change', ()=>{ const [id, k] = el.dataset.aif.split(':'), p = AI.presets.find(x=> x.id===id); if(!p) return; p[k] = k==='timeout' ? Math.max(5, Math.min(600, parseFloat(el.value)||60)) : el.value.trim(); delete AI.status[id]; aiSave(); }));
  body.querySelectorAll('[data-aidel]').forEach(b=> b.addEventListener('click', ()=>{ AI.presets = AI.presets.filter(p=> p.id!==b.dataset.aidel); if(!AI.presets.some(p=> p.id===AI.active)) AI.active = 'claude'; aiSave(); rer(); }));
  body.querySelector('#ai-add').addEventListener('click', ()=>{ AI.presets.splice(AI.presets.length - 1, 0, { id:'c' + Date.now().toString(36), name:'Custom provider', provider:'openai', base:'https://', model:'', key:'', temp:0.3, timeout:60 }); aiSave(); rer(); });
  body.querySelector('#ai-ctx').addEventListener('change', e=>{ AI.opts.context = e.target.checked; aiSave(); });
  body.querySelector('#ai-keep').addEventListener('change', e=>{ AI.opts.keepPrompts = e.target.checked; aiSave(); });
  body.querySelector('#ai-ph').addEventListener('change', e=>{ const v = parseInt(e.target.value, 10); if(v > 0) AI.opts.perHour = Math.min(500, v); aiSave(); });
  body.querySelector('#ai-note-add').addEventListener('click', ()=>{ const v = body.querySelector('#ai-note').value.trim(); if(!v) return; AI.mem.notes.push(v.slice(0, 200)); AI.mem.notes = AI.mem.notes.slice(-40); aiSave(); rer(); });
  body.querySelectorAll('[data-ainote]').forEach(b=> b.addEventListener('click', ()=>{ AI.mem.notes.splice(+b.dataset.ainote, 1); aiSave(); rer(); }));
  body.querySelector('#ai-mem-clear').addEventListener('click', e=>{ if(e.currentTarget.dataset.sure){ AI.mem.feedback = []; aiSave(); rer(); } else { e.currentTarget.dataset.sure = '1'; e.currentTarget.textContent = 'Really forget?'; } });
  body.querySelector('#ai-self').addEventListener('click', async e=>{ const b = e.currentTarget; b.disabled = true; b.textContent = 'Running…'; try{ await aiSelfTest(); }catch(err){ lsdLog('AI self-test', err); } rer(); });
} };

// ---------------------------------------------------------------
// Materials catalogue: thickness (mm), base colour, finish
// ---------------------------------------------------------------
const MATERIALS = [
  { id:'mdf18',   name:'MDF 18mm',            thickness:18, color:0xd9c9a6, grain:false, rough:0.92 },
  { id:'ply12',   name:'Birch Ply 12mm',      thickness:12, color:0xe0bf87, grain:true,  rough:0.62 },
  { id:'ply15',   name:'Birch Ply 15mm',      thickness:15, color:0xdcb87d, grain:true,  rough:0.62 },
  { id:'mdf25',   name:'MDF 25mm',            thickness:25, color:0xcdbb98, grain:false, rough:0.92 },
  { id:'walnut',  name:'Walnut Veneer MDF',   thickness:18, color:0x5b3a26, grain:true,  rough:0.45 },
  { id:'mel16',   name:'White Melamine 16mm', thickness:16, color:0xf1efe9, grain:false, rough:0.3 },
];
let state = {
  fs:30, dia:165, qts:0.29, driverCount:1, driverWiring:'parallel',
  tunemode:'fs', tunef:30, folds:3, startmult:1.15, taper:0.65,
  driverHeightPct:0.62, driverMargin:10, tilt:0,
  mouthType:'slot', mltlRatio:0.40,
  wint:240, ventloc:'front',
  material: MATERIALS[0].id, extThickness:18, intThickness:12, linkThickness:false,
  panelOpacity:0.22, showLabels:true,
  showInternals:true, showShell:true, showGrid:true, showFlowPath:true, sectionView:false,
  stuffingDensity:0, stuffMouth:100, showStuffing:true, showVol:true, sdCm2:0,
  tlVas:42.6, tlQes:0.31, tlRe:3.1,
  mntOD:171, mntCut:145, mntMount:'flush', mntFlT:6.5, mntBcd:159, mntNH:4, mntHD:4.3, mntClr:1, mntTerm:'posts', mntPost:8, mntTermD:75, mntODest:false, mntChk:false,
  lockW:false, lockD:false, lockH:false,
  lockedWext:null, lockedDext:null, lockedHext:null,
  resonators:'off', // placeholder only -- not modelled yet, see the Resonators section note
  mntPosMode:'auto', mntWPX:-99999, mntWPY:-99999, mntBPX:-99999, mntBPY:-99999, mntMPX:-99999, mntMPY:-99999, mntUPX:-99999, mntUPY:-99999, mntTPX:-99999, mntTPY:-99999, mntWFace:'front', mntBFace:'front', mntMFace:'front', mntUFace:'front', mntTFace:'front',   // v3.63 driver positions
};
state.tlDrv = null;   // the Library driver in the line
Object.defineProperty(window, 'tlLibDriver', { configurable:true, get:()=> state.tlDrv || null, set:v=>{ state.tlDrv = v && typeof v==='object' ? v : null; } });
const TL_STATE0 = JSON.parse(JSON.stringify(state));   // v3.59 the starting driver, for the menu's remove (×)

let C_SOUND = 343000; // mm/s (v3.56: follows the air temperature and altitude)

// A folded transmission line is built as N vertical zigzag lanes side by
// side across the enclosure's depth, each running the full internal height:
// air goes up lane 1, over the top into lane 2, down lane 2, under the
// bottom into lane 3, and so on. So the line's total length is shared
// across `folds` lanes that all stand the SAME height (not stacked on
// top of each other), and the box depth grows with the fold count while
// the height stays close to one lane's worth. That's the geometry below.
//
// The enclosure has exactly two real free variables in this model: internal
// width (wint) and fold count (folds) -- everything else (depth, height,
// lane areas) is derived from them plus the acoustic targets. So the
// Enclosure section's dimension locks solve for wint and/or folds from
// whichever external W/D/H values the user pins, which is also why at
// most two of the three dimensions can be locked at once.
function computeDesign(s){
  const tuneF = s.tunemode==='fs' ? s.fs : s.tunef;
  const cT0 = Math.cos(Math.max(0, Math.min(30, +s.tilt || 0))*Math.PI/180);   // lean back (front, back and dividers)
  const driverCount = Math.max(1, Math.round(s.driverCount||1));
  // s.dia is the driver's nominal / frame size (it sets the baffle footprint). The cone's piston
  // area Sd is entered separately; left at 0 it is estimated from an effective diameter of 0.8 x size.
  const SdSingle = (s.sdCm2 > 0) ? s.sdCm2*100 : Math.PI * Math.pow(0.8*s.dia/2, 2);  // mm^2, one driver
  const Sd = SdSingle * driverCount;                // mm^2 (combined piston area feeds the line sizing below)
  const startArea = Sd * s.startmult;               // mm^2 (throat, at driver)
  const endArea = startArea * s.taper;               // mm^2 (terminus/exit area, before any mouth ratio)
  // Fibre fill slows sound in the line (speed factor sf), so the stuffed line is built shorter to keep
  // its tuning; the open mouth adds an end correction (flanged, 0.85 x equivalent radius).
  // v3.56 fibre-fill physics (fillPhys) at the tuning frequency; 100 % = 16 g/L (1 lb/ft³)
  const sf = (()=>{ try{ return tlSf(s, tuneF); }catch(e){ return 1 - 0.15*Math.max(0, Math.min(1, (s.stuffingDensity||0)/100)); } })();   // v3.77 the fill may change along the line
  const endCorr = 0.85*Math.sqrt((s.mouthType==='mltl' ? endArea*s.mltlRatio : endArea)/Math.PI);
  const lineLength = Math.max(100, C_SOUND*sf/(4*tuneF) - endCorr);   // mm, physical folded path length

  const t = s.extThickness;
  const it = s.linkThickness ? s.extThickness : s.intThickness;

  // sum of the per-lane cross-section areas for a given fold count --
  // used both for the normal build and for solving locks below
  function sumAreasFor(foldsN){
    let sum = 0;
    for(let i=0;i<foldsN;i++){
      const frac = (i+0.5)/foldsN; // fractional position along the folded path
      sum += startArea + (endArea-startArea)*frac;
    }
    return sum;
  }

  let folds = Math.max(1, Math.round(s.folds));

  // The driver safety margin applies on every side of the cutout, not just
  // top/bottom -- computed once up front so both the width floor below and
  // the height floor further down (see minLaneHeightForDriver) use the
  // exact same value as the 3D builder's own driver-hole clamp.
  const driverMargin = Math.max(0, s.driverMargin ?? 10);

  // The enclosure can never be narrower than the driver itself needs: driver
  // diameter (drivers stack above/below each other, so only one driver's
  // width ever has to fit side-to-side) plus both external panels plus the
  // safety margin on each side. wext = wint + 2*t, so the +2*t for the
  // panels is already covered by that relation -- this floor on wint just
  // adds the driver footprint and the margins on top of it.
  const minWint = Math.max(80, s.mntWFace==='left' || s.mntWFace==='right' ? 0 : s.dia + 2*driverMargin);   // v3.68 a woofer on a side panel does not set the width
  let wint = Math.max(minWint, s.wint);
  let widthClamped = wint > s.wint + 0.01;

  if(s.lockH && s.lockedHext){
    // external height is ~ (lineLength/folds) + panel thicknesses, so
    // solve the fold count that lands closest to the requested height
    const manH = s.ventloc==='front' ? Math.max(10, (s.mouthType==='mltl' ? endArea*s.mltlRatio/Math.max(40, wint*0.55) : endArea/wint)) + it : 0;
    const targetLaneH = Math.max(20, s.lockedHext - 2*t - manH);
    folds = Math.min(8, Math.max(1, Math.round(lineLength*cT0/targetLaneH)));
  }
  if(s.lockW && s.lockedWext){
    const reqWint = s.lockedWext - 2*t;
    wint = Math.max(minWint, reqWint);
    widthClamped = wint > reqWint + 0.01;
  }
  if(s.lockD && s.lockedDext){
    if(s.lockW){
      // width AND depth both pinned -> fold count is the only variable
      // left to satisfy depth, so brute-force the small integer range
      let best = null;
      for(let f=1; f<=8; f++){
        const dIntTotal = sumAreasFor(f)/wint + Math.max(0,f-1)*it;
        const err = Math.abs((dIntTotal+2*t) - s.lockedDext);
        if(!best || err<best.err) best = {f, err};
      }
      folds = best.f;
    } else {
      // solve internal width directly from the depth target (closed form,
      // since depth is a simple sumAreas/width + divider-thickness relation)
      const sumA = sumAreasFor(folds);
      const denom = s.lockedDext - 2*t - Math.max(0,folds-1)*it;
      if(denom > 10){
        const reqWint = sumA/denom;
        wint = Math.max(minWint, reqWint);
        widthClamped = wint > reqWint + 0.01;
      }
    }
  }

  // duct depth needed in each lane to hit the area at that point in the path
  const laneDepths = [];
  for(let i=0;i<folds;i++){
    const frac = (i+0.5)/folds;
    const areaMid = startArea + (endArea-startArea)*frac;
    laneDepths.push(Math.max(areaMid/wint/cT0, 45));   // horizontal depth; a leaning lane is cos(lean) narrower square to the flow
  }
  const dIntMax = Math.max(...laneDepths);
  const dIntTotal = laneDepths.reduce((a,b)=>a+b,0) + Math.max(0,folds-1)*it;

  // Terminus/mouth geometry. A slot mouth (default) is cut full-width across
  // whichever panel it's on, sized so its open area exactly equals the
  // line's own exit area (endArea) -- i.e. the exit keeps the correct duct
  // cross-section for the tuning, per Bailey/King taper practice. An MLTL
  // (mass-loaded TL) mouth is instead a narrower rectangular slot -- not
  // full width -- sized to a chosen fraction of that exit area, giving it
  // more restriction/mass-loading than the plain full-width slot.
  const mouthArea = s.mouthType==='mltl' ? endArea*s.mltlRatio : endArea;
  let mouth;
  if(s.mouthType==='mltl'){
    const mw = Math.max(40, wint*0.55);
    mouth = { type:'slot', area:mouthArea, w: mw, h: Math.max(10, mouthArea/mw) };
  } else {
    mouth = { type:'slot', area:mouthArea, w: wint, h: Math.max(10, mouthArea/wint) };
  }

  // Exact distance from the front inner face back to the CENTRE of the
  // last lane -- this is where the line's air actually ends up after all
  // the folding, and every terminus location needs to line its exit hole
  // up with this point (not an arbitrary fixed position) for the line to
  // actually function: a base terminus vents straight down through it, a
  // front terminus routes back to it through a manifold (below), and a
  // rear terminus already sits flush against it since the last lane is
  // adjacent to the back panel.
  let lastLaneCenterFromFront = 0;
  {
    let z = 0;
    for(let i=0;i<folds;i++){
      z += (i===folds-1) ? laneDepths[i]/2 : laneDepths[i]+it;
    }
    lastLaneCenterFromFront = z;
  }

  // A FRONT terminus is a real geometry problem: the folded line's lanes
  // stack away from the front baffle in depth, so the line's actual end
  // (the last lane) sits at the BACK of the enclosure, not the front. To
  // still vent out the front, low, the last lane's air is routed back to
  // the front through a return manifold along the base (see the 3D
  // builder). Its length is measured exactly to the centre of the last
  // lane and is subtracted from the total BEFORE dividing into lane
  // heights, so the reported line-resonance length (and f1) stays exact
  // regardless of the manifold.
  const needsManifold = s.ventloc==='front';
  const manifoldH = mouth.type==='slot' ? mouth.h : mouth.r*2;
  const manifoldLen = needsManifold ? Math.min(lastLaneCenterFromFront, lineLength*0.5) : 0;

  // leaning lanes are longer than they are tall, so the enclosure is made lower by cos(lean) to keep the same line length
  const tiltR = Math.max(0, Math.min(30, +s.tilt || 0))*Math.PI/180, cT = Math.cos(tiltR);
  let laneHeight = (lineLength - manifoldLen) / folds * cT;

  // The lane-stack's own clear height (hHi-hLo in the 3D builder) works out
  // to exactly `laneHeight` -- the region below it is wall thickness plus,
  // when present, the front-terminus manifold+its floor (already reserved
  // above), and the region above it is the top panel. The driver cutout
  // lives inside that same band with the same safety margin used for width
  // above (see driverMargin in the 3D builder), so if the acoustically-driven
  // height is too short to fit a large driver + margin, grow it here --
  // exactly the same idea as the minWint floor above, just for height
  // instead of width -- rather than let the model build a baffle the
  // driver physically can't go into.
  const stackNeed = typeof tlStackNeed==='function' ? tlStackNeed(s) : 0;   // v0.457 the other drivers on the front count too
  const minLaneHeightForDriver = Math.max((s.dia + 2*driverMargin)*cT, stackNeed);
  let heightClamped = false;
  if(laneHeight < minLaneHeightForDriver){
    laneHeight = minLaneHeightForDriver;
    heightClamped = true;
  }

  const lineVolumeMm3 = laneDepths.reduce((sum,dep)=> sum + wint*dep*laneHeight, 0)
    + (needsManifold ? wint*manifoldH*manifoldLen : 0);
  const lineVolumeL = lineVolumeMm3/1e6;

  const matched = MATERIALS.find(m=>m.id===s.material) || MATERIALS[0];

  const wext = wint + 2*t;
  const dext = dIntTotal + 2*t;
  const hext = laneHeight + 2*t + (needsManifold ? manifoldH + it : 0);
  const hint = laneHeight;

  // the path actually built: lanes may be stretched to fit the driver, which lowers the tuning
  const builtLength = folds*laneHeight/cT + manifoldLen;
  const f1 = C_SOUND*sf / (4*(builtLength + endCorr));          // effective first mode (stuffing included)
  const f1Shift = f1/tuneF;
  return { tiltR, dFoot:dIntTotal + 2*t + (laneHeight + 2*t + (needsManifold ? manifoldH + it : 0))*Math.tan(tiltR), tuneF, builtLength, endCorr, sf, f1Shift, lineLength, Sd, SdSingle, driverCount, startArea, endArea, lineVolumeL, wint, minWint, widthClamped, heightClamped, laneDepths, dIntTotal, dIntMax, hint, folds, wext, dext, hext, t, it, f1, matched, mouth, needsManifold, manifoldLen, manifoldH, lastLaneCenterFromFront };
}

