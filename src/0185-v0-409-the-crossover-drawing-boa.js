
/* v0.409: the crossover drawing board and the per-driver Xover cards on the Crossover step. */
(function(){
  const X = GT.xo, U = 14, ROW = 13, H = XO_H, ORDER = ['t','u','m','w','w2'], NAME = { t:'Tweeter', u:'Upper mid', m:'Midrange', w:'Woofer', w2:'Bass woofer' };
  const INV = { t:'invT', m:'invM', u:'invU' }, KN = { W:'Woofer', T:'Tweeter', M:'Midrange', U:'Upper midrange' };
  const B = { tool:'select', sel:null, start:null, hover:null, drag:null, view:null, snaps:{ Grid:true, Ends:true, Middle:true, Crossing:true, 'On line':true, Square:true } };
  const eq = (a,b)=> Math.abs(a[0]-b[0]) < 1e-6 && Math.abs(a[1]-b[1]) < 1e-6;
  const clone = o=> JSON.parse(JSON.stringify(o));
  const store = s=> xoCircStore(s);
  const save = (s, st)=>{ s.circ = Object.keys(st).length ? JSON.stringify(st) : ''; };
  const rows = ()=> X.d && X.d.net ? xoBranches(ORDER.map(k=> X.d.net.find(n=> n.key===k)).filter(Boolean).sort((a, b)=> xoAmpSep(X.s, a.key) - xoAmpSep(X.s, b.key))) : [];   // v0.424 one branch per driver; the copies follow the first; v0.426 the bands on their own amp come last
  const netRow = k=> X.d.net.find(n=> n.key===k);
  const wName = ()=>{ try{ return drvShort((GT[FLOW.spk] && GT[FLOW.spk].s.drvName) || (window.tlLibDriver && window.tlLibDriver.name) || ''); }catch(e){ return ''; } };
  const circOf = n=> n.raw ? n.raw : n.circ ? n.circ : xoCircGen(n, X.s, X.d.model ? X.d.zob : null, X.d.model ? X.d.notch : null);
  window.xoWiredK = (s, K)=> Object.keys(store(s)).some(k=> xoRowK(k)===K && xoWired(s, k));
  window.xoUnwire = (s, K)=>{ const st = store(s); Object.keys(st).forEach(k=>{ if(xoRowK(k)===K) delete st[k]; }); save(s, st); };
  // turn a driver to Custom, starting from exactly what it has now; the other drivers' fitted values stay put
  function wire(key){
    const s = X.s, st = store(s), K = xoRowK(key); if(xoWired(s, key)) return st;
    const had = s.adj && s.adj.key===xoAdjKey(s), sig = s.fitSig && s.fitSig===xoSig(s);
    X.d.net.filter(n=> xoRowK(n.key)===K).forEach(n=>{ st[n.key] = clone(circOf(n)); st[n.key].p.forEach(q=>{ q.v0 = q.v; }); });   // v0: the value SOLVE stays near
    if(xoConOf(s, K)!=='custom'){ s['con'+K+'T'] = s.type; const fw = xoFw(s), fh = xoFmHi(s); s['con'+K+'F'] = K==='W' || K==='M' ? fw : K==='T' ? s.f1 : s.f2; if(K==='M') s.conMF2 = fh; if(K==='U') s.conUF2 = s.f1; s['con'+K] = 'custom'; }
    save(s, st); if(had) s.adj = Object.assign({}, s.adj, { key:xoAdjKey(s) }); if(sig) s.fitSig = xoSig(s); return st;
  }
  function change(key, fn){ const st = wire(key), c = st[key]; if(!c) return; fn(c); tidy(c); save(X.s, st); X.lastFix = null; gChanged(X); }
  // v0.477 short, switch off or bring back a part; a crossover typed in as built stays as built
  function setOff(key, i, off){ const s = X.s, b = xoBuiltOn(s) ? JSON.parse(s.built) : null, st = wire(key), q = st[key] && st[key].p[i]; if(!q) return; if(off) q.off = off; else delete q.off; save(s, st);
    if(b && b.g && b.g[key]){ let k = 0; b.g[key].forEach(g=> g[1].forEach(e=>{ if(k++!==i) return; if(off){ if(e.length < 3) e[2] = null; e[3] = off; } else e.length = e[2]===null || e[2]===undefined ? 2 : 3; })); b.c = s.circ; s.built = JSON.stringify(b); }
    X.lastFix = null; gChanged(X); }
  window.xoSetOff = setOff;
  const offWord = q=> q.off==='short' ? 'Shorted' : 'Off';
  function tidy(c){ c.w = c.w.filter(w=> !(w[0]===w[2] && w[1]===w[3])); }
  function backToStandard(K){ const s = X.s; window.xoUnwire(s, K); s['con'+K] = 'xo'; s.adj = null; X.lastFix = null; B.sel = null; gChanged(X); }
  // ---- geometry ----
  const segDist = (p, a, b)=>{ const dx = b[0]-a[0], dy = b[1]-a[1], L2 = dx*dx+dy*dy, t = L2 ? Math.max(0, Math.min(1, ((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2)) : 0, q = [a[0]+t*dx, a[1]+t*dy]; return { d:Math.hypot(p[0]-q[0], p[1]-q[1]), q, t }; };
  const terms = c=> [[0,0],[0,H],[c.X,0],[c.X,H]].concat(...c.p.map(q=> [q.a, q.b]), ...c.w.map(w=> [[w[0],w[1]],[w[2],w[3]]]));
  function crossings(c){ const out = []; c.w.forEach(h=>{ if(h[1]!==h[3]) return; c.w.forEach(v=>{ if(v[0]!==v[2]) return; const x = v[0], y = h[1]; if(x > Math.min(h[0],h[2]) && x < Math.max(h[0],h[2]) && y > Math.min(v[1],v[3]) && y < Math.max(v[1],v[3])) out.push([x,y]); }); }); return out; }
  function snap(c, p){
    const near = (list, r, kind)=>{ let best = null, bd = r; list.forEach(q=>{ const d = Math.hypot(p[0]-q[0], p[1]-q[1]); if(d < bd){ bd = d; best = q; } }); return best ? { p:best.slice(), kind } : null; };
    let r = B.snaps.Ends && near(terms(c), 0.9, 'end'); if(r) return r;
    r = B.snaps.Crossing && near(crossings(c), 0.8, 'crossing'); if(r) return r;
    r = B.snaps.Middle && near(c.w.map(w=> [(w[0]+w[2])/2, (w[1]+w[3])/2]), 0.6, 'middle'); if(r) return r;
    const g = B.snaps.Grid ? 1 : 0.25, round = q=> [Math.round(q[0]/g)*g, Math.round(q[1]/g)*g];
    if(B.snaps['On line']){ let best = null; c.w.forEach(w=>{ const h = segDist(p, [w[0],w[1]], [w[2],w[3]]); if(h.d < 0.6 && (!best || h.d < best.d)) best = h; }); if(best){ const q = round(best.q); return { p:[best.q[0]===p[0] ? q[0] : (Math.abs(best.q[0]-q[0]) < 0.5 ? q[0] : best.q[0]), best.q[1]], kind:'on line' }; } }
    return { p:round(p), kind:'grid' };
  }
  function hit(c, p){
    if(Math.abs(p[0]-c.X) < 1.4 && p[1] > 1.6 && p[1] < 6.4) return { type:'driver' };
    let best = null; c.p.forEach((q,i)=>{ const h = segDist(p, q.a, q.b); if(h.d < 0.9 && (!best || h.d < best.d)) best = { type:'part', i, d:h.d }; }); if(best) return best;
    c.w.forEach((w,i)=>{ const h = segDist(p, [w[0],w[1]], [w[2],w[3]]); if(h.d < 0.6 && (!best || h.d < best.d)) best = { type:'wire', i, d:h.d, q:h.q }; }); return best;
  }
  // ---- editing ----
  const shift = (c, x0, dx)=>{ c.p.forEach(q=>{ if(q.a[0] > x0) q.a[0] += dx; if(q.b[0] > x0) q.b[0] += dx; }); c.w.forEach(w=>{ if(w[0] > x0) w[0] += dx; if(w[2] > x0) w[2] += dx; }); if(c.X > x0) c.X += dx; };
  const DEF = { L:0.5e-3, C:6.8e-6, R:8 };
  function addPart(c, t, p){
    const h = hit(c, p);
    if(h && h.type==='wire'){ const w = c.w[h.i];
      if(w[1]===w[3]){ const y = w[1]; let x0 = Math.round(h.q[0]), lo = Math.min(w[0],w[2]), hi = Math.max(w[0],w[2]); x0 = Math.max(lo, Math.min(hi-1, x0));
        const busy = terms(c).some(q=> q[1]===y && q[0] > x0 && q[0] < x0+4); if(x0+6 > hi || busy){ shift(c, x0, 6); hi += 6; }
        const i = c.w.indexOf(w); c.w.splice(i, 1, [lo,y,x0+1,y], [x0+5,y,hi,y]); c.p.push({ t, v:DEF[t], a:[x0+1,y], b:[x0+5,y] }); }
      else if(w[0]===w[2]){ const x = w[0], lo = Math.min(w[1],w[3]), hi = Math.max(w[1],w[3]), len = Math.min(2, hi-lo), y0 = Math.max(lo, Math.min(hi-len, Math.round(h.q[1] - len/2)));
        c.w.splice(h.i, 1, [x,lo,x,y0], [x,y0+len,x,hi]); c.p.push({ t, v:DEF[t], a:[x,y0], b:[x,y0+len] }); }
      else return false;
    } else { const q = snap(c, p).p; c.p.push({ t, v:DEF[t], a:[q[0]-2, q[1]], b:[q[0]+2, q[1]] }); }
    B.sel = { key:B.sel && B.sel.key, type:'part', i:c.p.length-1 }; return true;
  }
  function addNet(c, kind, key){
    const x = c.X, s = X.s, D = X.d.D || {}, d = D[key==='w2' ? 'w' : key], Re = d ? d.Re : (key==='t' ? s.Rt : s.Rw), Le = +s[(key==='w2' ? 'w' : key) + 'Le'] || 0.3;
    const out = n=>{ c.w.push([x,0,x+n,0], [x,H,x+n,H]); c.X = x+n; };
    if(kind==='lpad'){ const k = Math.pow(10, -3/20); c.w = c.w.filter(w=> w); c.p.push({ t:'R', v:xoStockV('R', Re*(1-k)), a:[x,0], b:[x+4,0], nm:'Rs' }); c.p.push({ t:'R', v:xoStockV('R', Re*k/(1-k)), a:[x+5,2], b:[x+5,6], nm:'Rp' }); c.w.push([x+4,0,x+5,0], [x+5,0,x+5,2], [x+5,6,x+5,H], [x+5,0,x+8,0], [x,H,x+8,H]); c.X = x+8; }
    else { const list = kind==='zobel' ? [['R', xoStockV('R', Re)], ['C', xoStockV('C', Le/1000/(Re*Re))]] : (()=>{ const n = X.d.notch || xoNotchEl(Object.assign({}, s, { notch:true })) || { R:s.nR, L:s.nL/1000, C:s.nC/1e6 }; return [['R', xoStockV('R', n.R)], ['L', xoStockV('L', n.L)], ['C', xoStockV('C', n.C)]]; })();
      const h = list.length===2 ? [[1,4],[4,7]] : [[1,3],[3,5],[5,7]]; c.w.push([x,0,x,h[0][0]]); list.forEach((e,i)=> c.p.push({ t:e[0], v:e[1], a:[x,h[i][0]], b:[x,h[i][1]], nm:e[0] + (kind==='zobel' ? 'z' : 'n') })); c.w.push([x,h[h.length-1][1],x,H]); out(5); }
  }
  function trim(c, h, p){
    if(h.type==='part'){ c.p.splice(h.i, 1); return; }
    if(h.type!=='wire') return; const w = c.w[h.i], a = [w[0],w[1]], b = [w[2],w[3]], tp = segDist(p, a, b).t;
    const ts = [0,1]; terms(c).concat(crossings(c).filter(()=> false)).forEach(q=>{ const g = segDist(q, a, b); if(g.d < 1e-6 && g.t > 1e-6 && g.t < 1-1e-6) ts.push(g.t); }); ts.sort((m,n)=> m-n);
    let i = 0; while(i < ts.length-2 && tp > ts[i+1]) i++; const at = t=> [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
    c.w.splice(h.i, 1); if(ts[i] > 0) c.w.push([...a, ...at(ts[i])]); if(ts[i+1] < 1) c.w.push([...at(ts[i+1]), ...b]);
  }
  function movePart(c, i, dx, dy){
    const q = c.p[i], oa = q.a.slice(), ob = q.b.slice(), na = [oa[0]+dx, oa[1]+dy], nb = [ob[0]+dx, ob[1]+dy]; q.a = na; q.b = nb; const add = [];
    c.w.forEach(w=>{ [[0,1,2,3],[2,3,0,1]].forEach(([x,y,ox,oy])=>{ const e = [w[x],w[y]], n = eq(e, oa) ? na : eq(e, ob) ? nb : null; if(!n) return; w[x] = n[0]; w[y] = n[1];
      if(B.snaps.Square && w[x]!==w[ox] && w[y]!==w[oy]){ add.push([n[0], n[1], n[0], w[oy]]); w[x] = n[0]; w[y] = w[oy]; } }); });
    c.w.push(...add);
    [[oa,na],[ob,nb]].forEach(([o,n])=>{ if(c.w.some(w=> xoOnSeg(o, w)) && !c.w.some(w=> xoOnSeg(n, w))) c.w.push([o[0],o[1],n[0],o[1]], [n[0],o[1],n[0],n[1]]); });   // stayed on a rail: keep it wired to it
  }
  // ---- warnings ----
  function rowWarn(n, c){ c = xoCircLive(c);
    const T = xoCircTopo(c); if(T.src===T.gnd) return 'shorts the amplifier'; if(!xoCircLinked(c)) return 'not connected to the amp';
    if(n.key==='t' && X.d.D){ const h = xoCircSolve(c, c.p.map(q=> ({ k:q.t, v:q.v })), X.d.D.t.Z(200), 200).H; if(Math.hypot(h[0], h[1]) > 0.5) return 'bass reaches the tweeter'; }
    return '';
  }
  // ---- drawing ----
  const P = (x, y)=> (x*U).toFixed(1) + ' ' + (y*U).toFixed(1);
  const tidyV = t=> t.replace(/\.(\d*?)0+(?=\D|$)/g, (m,d)=> d ? '.'+d : '');
  const valRaw = p=>{ const f = p.t==='L' ? fmtL : p.t==='C' ? fmtC : fmtR, sp = xoSplit(p.t, p.v); if(sp.length < 2 || xoBuiltOn(X.s)) return f(p.v); const u = f(sp[0]).replace(/^[\d.]+\s*/, ''), same = f(sp[1]).endsWith(' ' + u), num = x=> f(x).slice(0, -u.length).trim(), j = p.t==='C' ? ' ∥ ' : ' + '; return same ? num(sp[0]) + j + num(sp[1]) + ' ' + u : f(sp[0]) + j + f(sp[1]); };
  const val = p=> tidyV(valRaw(p));
  const coilOpts = q=> Object.keys(XO_COILS).map(k=> `<option value="${k}"${(q.g || X.s.coil)===k ? ' selected' : ''}>${XO_COILS[k].l}</option>`).join('');
  const dcrOf = q=> +xoCoilDcr({ v:q.v, g:q.g, r:q.r }, X.s).toFixed(3);
  // a typed value becomes the nearest one that can be bought (one part, or two combined)
  const setVal = (c, i, v)=>{ const q = c.p[i]; q.v = xoStockV(q.t, v); if(q.t==='L') delete q.r; };
  const setGauge = (c, i, g)=>{ c.p[i].g = g; delete c.p[i].r; };
  const setDcr = (c, i, r)=>{ if(r >= 0 && isFinite(r)) c.p[i].r = Math.min(50, r); else delete c.p[i].r; };
  function partSvg(p, oy, sel, name, key, i){
    const ax = p.a[0]*U, ay = (p.a[1]+oy)*U, bx = p.b[0]*U, by = (p.b[1]+oy)*U, L = Math.hypot(bx-ax, by-ay), ang = Math.atan2(by-ay, bx-ax)*180/Math.PI, m = L/2, half = p.off ? Math.max(4, Math.min(14, L/2 - 7)) : Math.min(14, L/2);
    let body;
    if(p.t==='C') body = `<path class="pt" d="M0 0H${m-3}M${m+3} 0H${L}M${m-3} -8V8M${m+3} -8V8"/>`;
    else if(p.t==='L'){ const r = half/4; body = `<path class="pt" d="M0 0H${m-half}${' a'+r+' '+r+' 0 0 1 '+2*r+' 0'}${' a'+r+' '+r+' 0 0 1 '+2*r+' 0'}${' a'+r+' '+r+' 0 0 1 '+2*r+' 0'}${' a'+r+' '+r+' 0 0 1 '+2*r+' 0'}H${L}"/>`; }
    else { const s = half/6; body = `<path class="pt r" d="M0 0H${m-half}l${s} -6l${2*s} 12l${2*s} -12l${2*s} 12l${2*s} -12l${2*s} 12l${s} -6H${L}"/>`; }
    const vert = Math.abs(by-ay) > Math.abs(bx-ax), mx = (ax+bx)/2, my = (ay+by)/2;
    if(p.off==='short') body = `<g class="gone">${body}</g><path class="w byp" d="M1 0L5 -11H${L-5}L${L-1} 0"/>`; else if(p.off) body = `<g class="gone">${body}</g><path class="gap" d="M1 0H7"/><path class="w byp" d="M0 0L7 -6"/>`;
    const v = p.off ? [offWord(p)] : val(p).split(/ (?=[∥+] )/), lines = (x, y, anchor)=> v.map((s,i)=> `<text class="val" x="${x}" y="${y + i*11}"${anchor}>${s}</text>`).join('');
    const lab = vert ? `<text x="${mx+11}" y="${my-3}">${name}</text>${lines(mx+11, my+8, '')}` : `<text x="${mx}" y="${my-(p.off==='short' ? 15 : 12)}" text-anchor="middle">${name}</text>${lines(mx, my+(p.off==='short' ? 15 : 19), ' text-anchor="middle"')}`;
    return `<g class="${sel ? 'sel' + (B.tool==='select' && !p.off ? ' ed' : '') : ''}${vert ? ' ver' : ''}${p.off ? ' offp' : ''}" data-pk="${key}" data-pi="${i}"><g transform="translate(${ax} ${ay}) rotate(${ang})">${body}</g>${lab}</g>`;
  }
  function wiresSvg(segs){   // segs in board units; a horizontal wire hops over a vertical one it only crosses
    let out = ''; const vs = segs.filter(w=> w[0]===w[2]);
    segs.forEach(w=>{ if(w[1]===w[3]){ const y = w[1], lo = Math.min(w[0],w[2]), hi = Math.max(w[0],w[2]); const hops = [...new Set(vs.filter(v=> v[0] > lo+0.01 && v[0] < hi-0.01 && y > Math.min(v[1],v[3])+0.01 && y < Math.max(v[1],v[3])-0.01).map(v=> v[0]))].sort((a,b)=> a-b);
          let d = 'M' + P(lo, y); hops.forEach(x=>{ d += 'L' + P(x-0.35, y) + 'A5 5 0 0 1 ' + P(x+0.35, y); }); out += `<path class="w" d="${d}L${P(hi, y)}"/>`; }
        else out += `<path class="w" d="M${P(w[0],w[1])}L${P(w[2],w[3])}"/>`; }); return out;
  }
  function dots(c, oy){
    const all = []; c.w.forEach(w=> all.push([w[0],w[1]], [w[2],w[3]])); c.p.forEach(q=> all.push(q.a, q.b));
    const seen = new Set(); let out = '';
    all.forEach(p=>{ const k = p[0]+','+p[1]; if(seen.has(k)) return; seen.add(k); let n = 0;
      c.w.forEach(w=>{ if(!xoOnSeg(p, w)) return; n += eq(p,[w[0],w[1]]) || eq(p,[w[2],w[3]]) ? 1 : 2; }); c.p.forEach(q=>{ if(eq(p,q.a) || eq(p,q.b)) n++; });
      if((eq(p,[0,0]) || eq(p,[0,H])) || eq(p,[c.X,0]) || eq(p,[c.X,H])) n++;
      if(n >= 3) out += `<circle class="dot" cx="${p[0]*U}" cy="${(p[1]+oy)*U}" r="2.8"/>`; });
    return out;
  }
  function boardSvg(){
    const R = rows(); if(!R.length) return ''; let body = '', maxX = 8; const segs = [], SER = xoSeries(X.s) && R.length===2;   // v0.417 series: the rows are one chain
    R.forEach((n, r)=>{ const c = circOf(n), oy = r*ROW, key = n.key, sel = B.sel && B.sel.key===key ? B.sel : null, inv = INV[key] && X.s[INV[key]]; maxX = Math.max(maxX, c.X + 9, c.X + 2.4 + 0.52*(drvShort(X.s[(key==='w2' ? 'w' : key) + 'Name'] || '') || (/^w/.test(key) ? wName() : '')).length, ...c.p.map(q=> Math.max(q.a[0], q.b[0]) + 2));
      c.w.forEach((w,i)=>{ segs.push([w[0], w[1]+oy, w[2], w[3]+oy]); if(sel && sel.type==='wire' && sel.i===i) body += `<path class="rub" d="M${P(w[0],w[1]+oy)}L${P(w[2],w[3]+oy)}"/>`; });
      if(SER) segs.push(r===0 ? [-3,oy,0,oy] : [-3,oy,0,oy], r===0 ? [-2,oy+H,0,oy+H] : [-4,oy+H,0,oy+H]); else segs.push([-3,oy,0,oy], [-2,oy+H,0,oy+H]);
      const pn = xoPartNames(c.p); c.p.forEach((q,i)=>{ body += partSvg(q, oy, sel && sel.type==='part' && sel.i===i, pn[i], key, i); });
      const x = c.X*U, y = (oy+4)*U, nm = drvShort(X.s[(key==='w2' ? 'w' : key) + 'Name'] || '') || (/^w/.test(key) ? wName() : '');
      body += `<g class="xb-drv${sel && sel.type==='driver' ? ' sel' : ''}"><title>Change this driver</title><path class="w" d="M${x} ${oy*U}V${y-16}M${x} ${y+16}V${(oy+H)*U}"/><rect class="drv" x="${x-7}" y="${y-12}" width="10" height="24"/><path class="drv" d="M${x+3} ${y-12}L${x+16} ${y-24}V${y+24}L${x+3} ${y+12}Z"/><path class="w" d="M${x} ${y-16}V${y-12}M${x} ${y+12}V${y+16}"/></g>`;
      body += `<text class="${inv ? 'minus' : 'plus'}" x="${x-9}" y="${y-19}" text-anchor="end">${inv ? '−' : '+'}</text><text class="${inv ? 'plus' : 'minus'}" x="${x-9}" y="${y+25}" text-anchor="end">${inv ? '+' : '−'}</text>`;
      body += `<g class="xb-dn" data-pd="${key}"><title>Change this driver</title><text class="hd" x="${x+22}" y="${y-2}">${n.drv}</text><text class="val" x="${x+22}" y="${y+12}">${escH(nm)}</text></g>`;
      const warn = SER ? '' : rowWarn(n, c); body += `<text class="${warn ? 'bad' : 'val'}" x="0" y="${(oy-1.9)*U}">${n.drv}${SER ? ' in the series chain' : ' branch'}${n.half ? ' · baffle step (.5) at ' + X.s.f5 + ' Hz' : ''}${n.copy ? ' · copy' : ''}${n.circ ? ' · Custom' : ''}${xoShareSay(X.s, key) ? ' · ' + xoShareSay(X.s, key) : ''}${warn ? ' · ' + warn : ''}</text>`;
      body += dots(c, oy); });
    const last = (R.length-1)*ROW, dot = (x,y)=> `<circle class="dot" cx="${x*U}" cy="${y*U}" r="2.8"/>`; let bus = '', amp = '';
    const ampAt = (o, l, i)=>{ const y = v=> (v + o)*U, hi = lsdAmp.hi; return `<g class="xb-ampg${hi ? ' hi' : ''}${B.sel && B.sel.type==='amp' && B.sel.i===(i || 0) ? ' sel' : ''}" data-pa="${i || 0}"><title>Amplifier: small or high signal, power, output resistance</title><path class="w" d="M${-6.1*U} ${y(2.6)}V${y(0)}H${-4*U}M${-6.1*U} ${y(5.4)}V${y(H)}H${-4*U}"/><rect class="drv xb-amp" x="${-7.4*U}" y="${y(2.6)}" width="${2.6*U}" height="${2.8*U}" rx="5"/><text class="hd" x="${-6.1*U}" y="${y(3.85)}" text-anchor="middle">${l}</text><text class="val" x="${-6.1*U}" y="${y(4.75)}" text-anchor="middle">${lsdAmp.tag()}</text></g><circle class="pt plus" cx="${-4*U}" cy="${y(0)}" r="4"/><circle class="pt minus" cx="${-4*U}" cy="${y(H)}" r="4"/><text class="hd plus" x="${-4*U}" y="${y(0)-8}" text-anchor="middle">+</text><text class="hd minus" x="${-4*U}" y="${y(H)+17}" text-anchor="middle">−</text>`; };
    if(SER){ const mid = (H + ROW)/2; segs.push([-4,0,-3,0], [-4,H,-4,last+H], [-2,H,-2,mid], [-2,mid,-3,mid], [-3,mid,-3,ROW]); amp = ampAt(0, 'AMP'); }
    else { const G = []; R.forEach((n, r)=>{ const id = xoAmpSep(X.s, n.key) ? n.key : '', g = G[G.length - 1]; if(g && g.id===id) g.b = r; else G.push({ id, a:r, b:r }); });   // v0.426 one amp, bus and set of branches per channel
      G.forEach((g, i)=>{ const o = g.a*ROW, e = g.b*ROW; segs.push([-4,o,-3,o], [-4,o+H,-2,o+H]); if(e > o) segs.push([-3,o,-3,e], [-2,o+H,-2,e+H]); amp += ampAt(o, G.length > 1 ? 'AMP' + (i + 1) : 'AMP', i); for(let r = g.a; r < g.b; r++) bus += dot(-3, r*ROW) + dot(-2, r*ROW + H); }); }
    let over = '';
    if(B.hover){ const oy = B.hover.r*ROW, q = B.hover.p; over += `<rect class="snap" x="${q[0]*U-4}" y="${(q[1]+oy)*U-4}" width="8" height="8"/><text class="val" x="${q[0]*U+8}" y="${(q[1]+oy)*U-7}">${B.hover.kind}</text>`;
      if(B.start && B.start.r===B.hover.r) over += `<path class="rub" d="M${path(B.start.p, q).map(a=> P(a[0], a[1]+oy)).join('L')}"/>`; }
    let start = ''; if(B.start && SNAPPING.includes(B.tool)){ const q = B.start.p, oy = B.start.r*ROW; start = `<rect class="snap xb-start" x="${q[0]*U-4}" y="${(q[1]+oy)*U-4}" width="8" height="8"/>`; }
    const full = { x:-8.2*U, y:-3.2*U, w:(maxX+8.2)*U, h:(last+H+5)*U }; B.full = full; const v = B.view || full;
    return `<svg class="xb-svg" viewBox="${v.x} ${v.y} ${v.w} ${v.h}" preserveAspectRatio="xMidYMid meet">${SNAPPING.includes(B.tool) && B.snaps.Grid ? `<defs><pattern id="xb-dots" x="${-U/2}" y="${-U/2}" width="${U}" height="${U}" patternUnits="userSpaceOnUse"><circle class="xb-gd" cx="${U/2}" cy="${U/2}" r="1.1"/></pattern></defs><rect class="xb-grid" x="${v.x-v.w}" y="${v.y-v.h}" width="${v.w*3}" height="${v.h*3}" fill="url(#xb-dots)"/>` : ''}${wiresSvg(segs)}${amp}${bus}${body}${over}${start}</svg>`;
  }
  const path = (a, b)=>{ if(!B.snaps.Square || a[0]===b[0] || a[1]===b[1]) return [a, b]; const vfirst = a[1]===0 || a[1]===H; return [a, vfirst ? [a[0], b[1]] : [b[0], a[1]], b]; };
  const ICON = { select:'<path d="M5 2l9 9-4 .4 2.4 4.6-2.2 1.1L8 12.4 5 15z"/>', trim:'<circle cx="4" cy="5" r="2"/><circle cx="4" cy="13" r="2"/><path d="M6 6l10 8M6 12l10-8"/>', split:'<path d="M1 9h5M12 9h5M9 3v12"/>', del:'<path d="M3 5h12M7 5V3h4v2M5 5l1 11h6l1-11"/>', wire:'<path d="M3 14V5h12"/><circle cx="3" cy="14" r="1.5"/><circle cx="15" cy="5" r="1.5"/>', rotate:'<path d="M14 9a5 5 0 1 1-2-4M12 1v4h4"/>', flip:'<path d="M6 3v12M6 3L3 6M6 3l3 3M12 15V3M12 15l-3-3M12 15l3-3"/>', C:'<path d="M1 9h6M11 9h6M7 3v12M11 3v12"/>', L:'<path d="M1 11h2a2 2 0 0 1 4 0a2 2 0 0 1 4 0a2 2 0 0 1 4 0h2"/>', R:'<path d="M1 9h3l1.5-4 3 8 3-8 1.5 4h4"/>', driver:'<path d="M3 6h4l6-4v14l-6-4H3z"/>' };
  const TOOLS = [['select','Select and move'],['trim','Trim a wire section'],['split','Split a wire'],['del','Delete',1],['wire','Wire'],['rotate','Rotate the selected part (R)'],['flip','Flip a driver’s polarity',1],['C','Capacitor'],['L','Inductor'],['R','Resistor'],['driver','Choose a driver',1],['lpad','Add an L-pad to a driver','Lp'],['zobel','Add a Zobel to a driver','Z'],['notch','Add a notch to a driver','N']];
  const HINT = { select:'Tap a part or its value to edit, short or switch it off, a grey part to enable it, a driver or the AMP to change it, drag to move.', trim:'Tap a wire section to cut it out.', split:'Tap a wire to split it there.', del:'Tap a part or wire to delete it.', wire:'Tap a point, then the next. Esc to finish.', rotate:'Tap a part to turn it.', flip:'Tap a driver to swap its polarity.', C:'Tap a wire to insert a capacitor.', L:'Tap a wire to insert a coil.', R:'Tap a wire to insert a resistor.', driver:'Tap a driver to pick another from the Library.', lpad:'Tap a driver branch to add an L-pad.', zobel:'Tap a driver branch to add a Zobel.', notch:'Tap a driver branch to add a notch.' };
  const SNAPPING = ['wire','split'];
  const ACT = { fit:['Fit','Fit the drawing to the board'], tidy:['Tidy','Join and clean up the wires'], reset:['Reset','Reset wiring to the standard circuit'], list:['List','Open the crossover parts in Lists'], svg:['SVG','Download the drawing as SVG'] };
  // v0.450 the tools share one row; the drawing takes the rest
  function fitTools(el){ const t = el.querySelector('.xb-tools'); if(!t.offsetParent || el.clientWidth < 60){ return; } const I = lsdDock.fit('xo', t, el.clientWidth, el.clientHeight, { left:2, right:4, top:2, bottom:28 }); B.ins = I; [['--xl', 'left', 0], ['--xr', 'right', 0], ['--xt', 'top', 2], ['--xb', 'bottom', 0]].forEach(([v, k, m])=> el.style.setProperty(v, Math.max(m, I[k] - (k==='left' ? 2 : 0)) + 'px')); }
  document.addEventListener('lsd-dock', e=>{ if(e.detail==='xo') paint(); });
  const SNAPTIP = { Grid:'Points land on the grid dots', Ends:'Jump to the end of a wire or part', Middle:'Jump to the middle of a wire', Crossing:'Jump to where two wires cross', 'On line':'Stay on a wire you are near', Square:'Wires run only across and up, never at a slant' };
  function paint(){
    const host = X.pane.querySelector('.g-schem'); if(!host || !X.d || !X.d.net) return;
    let el = host.querySelector(':scope > .xb');
    if(!el){ host.innerHTML = '<div class="xb"><div class="xb-tools"></div><div class="xb-art"></div><div class="xb-snaps"></div></div>'; el = host.firstChild; bind(el); }
    host.classList.add('xb-on'); host.classList.toggle('xb-ro', !!xoSeries(X.s));
    el.querySelector('.xb-art').innerHTML = boardSvg();
    const tb = ([k,tip,g])=> `<button type="button" class="xb-t" data-xt="${k}" title="${tip}" aria-label="${tip}" aria-pressed="${B.tool===k}">${ICON[k] ? `<svg viewBox="0 0 18 18">${ICON[k]}</svg>` : g}</button>`;
    el.querySelector('.xb-tools').innerHTML = [['Edit',['select','del','rotate','flip']],['Wire',['wire','split','trim']],['Parts',['C','L','R','driver']],['Add',['lpad','zobel','notch']],['View',['fit','tidy','reset']],['Output',['list','svg']]].map(([h,g])=> '<div class="xb-grp" role="group" aria-label="' + h + '"><h6>' + h + '</h6>' + g.map(k=> ACT[k] ? `<button type="button" class="xb-t xb-a" data-xa="${k}" title="${ACT[k][1]}" aria-label="${ACT[k][1]}"${k==='reset' && !X.s.circ ? ' disabled' : ''}>${ACT[k][0]}</button>` : tb(TOOLS.find(t=> t[0]===k))).join('') + '</div>').join('').replace('<div class="xb-grp" role="group" aria-label="Add">', '<i></i>$&').replace(/class="xb-grp"/g, 'class="xb-grp tb-g"').replace(/class="xb-t( xb-a)?"/g, (m, a)=> 'class="xb-t tb-b' + (a ? ' xb-a tb-x' : '') + '"');
    el.querySelector('.xb-tools').insertAdjacentHTML('afterbegin', lsdDock.grip('xo')); fitTools(el);
    place(host); fitTools(el);
        el.querySelector('.xb-snaps').innerHTML = (B.tool==='select' ? '' : `<span class="xb-hint">${HINT[B.tool]}</span>`) + (SNAPPING.includes(B.tool) ? '<span>Snap to</span>' + Object.keys(B.snaps).map(k=> `<button class="btn" type="button" data-xs="${k}" title="${SNAPTIP[k]}" aria-pressed="${B.snaps[k]}">${k}</button>`).join('') : '');
    card(el);
  }
  function place(host){
    const pane = host.offsetParent; if(!pane || !host.offsetWidth) return;
    const z = pane.getBoundingClientRect().width/(pane.offsetWidth || 1) || 1, P0 = pane.getBoundingClientRect(), hud = X.pane.querySelector('.g-hud'), h = hud && hud.offsetHeight ? hud.getBoundingClientRect() : null, fp = X.pane.querySelector('.g-fp'), f = fp && fp.offsetHeight ? fp.getBoundingClientRect() : null;
    let top = null, left = 0;
    if(h && pane.clientWidth < 300) top = 2; else if(h && h.top < P0.top + 220*z){ if(h.height > 170*z && h.width < P0.width*0.35){ left = (h.right - P0.left)/z + 4; top = 8; } else top = (h.bottom - P0.top)/z + 4; }
    const set = (k, v)=> v===null ? host.style.removeProperty(k) : host.style.setProperty(k, v + 'px', 'important');
    set('top', top===null ? null : Math.round(top)); set('left', left ? Math.round(left) : null); set('bottom', f && f.top > P0.top + P0.height*0.4 && f.width > P0.width*0.6 ? Math.round((P0.bottom - f.top)/z + 2) : null);
  }
  window.addEventListener('resize', ()=>{ if(window.appTab==='xo') setTimeout(paint, 120); });
  const shut = ()=>{ if(document.activeElement && document.activeElement.blur) document.activeElement.blur(); B.sel = null; paint(); };
  const CIRC = '<button type="button" class="xb-circ" data-xu hidden aria-label="Undo" title="Undo"><svg viewBox="0 0 18 18"><path d="M6 4L3 7l3 3"/><path d="M3 7h7a4 4 0 0 1 0 8H7"/></svg></button><button type="button" class="xb-circ" data-xr hidden aria-label="Redo" title="Redo"><svg viewBox="0 0 18 18"><path d="M12 4l3 3-3 3"/><path d="M15 7H8a4 4 0 0 0 0 8h3"/></svg></button>';
  function circ(el){ const c = el.querySelector('.xb-card'); if(!c) return; const u = c.querySelector('[data-xu]'), rr = c.querySelector('[data-xr]'); if(u) u.hidden = !(X.hist.length + (X.timer ? 1 : 0) > B.hAt); if(rr) rr.hidden = !X.fut.length; }
  // v0.450 the editor sits where the part's value is written: beside an upright part, under (or over) a level one, and always inside the board
  function cardAt(el, c){ const g = el.querySelector('.xb-svg g.sel[data-pi], .xb-svg g.xb-drv.sel, .xb-svg g.xb-ampg.sel'); if(!g || !c) return; const E = el.getBoundingClientRect(), z = E.width/(el.offsetWidth || 1) || 1, sym = (g.querySelector(':scope > g') || g).getBoundingClientRect(), T = [...g.querySelectorAll('text')].map(t=> t.getBoundingClientRect()), ver = g.classList.contains('ver');
    const w = c.offsetWidth, h = c.offsetHeight, IN = B.ins || { left:4, right:4, top:4, bottom:6 }, W = el.clientWidth - (IN.right > 40 ? IN.right : 4), top = IN.top + 2, lft = IN.left + 2, Hh = el.clientHeight - (IN.bottom > 40 ? IN.bottom : 6), X0 = r=> (r - E.left)/z, Y0 = r=> (r - E.top)/z; let x, y;
    if(ver){ const lx = X0(Math.min(...T.map(t=> t.left))), my = Y0((sym.top + sym.bottom)/2); x = lx - 4; y = my - h/2; if(x + w > W){ x = X0(sym.left) - w - 8; if(x < 4){ x = X0(sym.left) - w/2; y = Y0(sym.bottom) + 5; if(y + h > Hh) y = Y0(sym.top) - h - 5; } } }
    else { x = X0((sym.left + sym.right)/2) - w/2; y = Y0(sym.bottom) + 5; if(y + h > Hh) y = Y0(Math.min(sym.top, ...T.map(t=> t.top))) - h - 5; }
    if(c.classList.contains('am')){ const a = X0(sym.right) + 12; c.style.maxHeight = Math.round(Hh - top) + 'px'; if(a + w < W){ x = a; y = Y0(sym.top) - 6; } }
    c.style.left = Math.round(Math.max(lft, Math.min(W - w, x))) + 'px'; c.style.top = Math.round(Math.max(top, Math.min(Hh - h, y))) + 'px'; }
  // v0.450 the driver's own panel: change it, copy it, wire it, set its crossover, or take its filter away
  const dRole = key=> key==='w2' ? 'b' : key;
  function dFreq(key){ const s = X.s, w4 = s.ways==4; return key==='t' ? [['f1', '']] : key==='w2' ? [['f5', '']] : key==='w' ? [[w4 ? 'f3' : s.ways==3 ? 'f2' : 'f1', '']] : key==='m' ? [[w4 ? 'f3' : 'f2', 'from'], [w4 ? 'f2' : 'f1', 'to']] : [['f2', 'from'], ['f1', 'to']]; }
  function dCard(el, c, key){
    const s = X.s, K = xoRowK(key), R = dRole(key), n = netRow(key), lk = flowLinked() && drvXok(), N = lk ? R==='w' ? lsdBoxes.all1() : bandN(R) : 1, con = xoConOf(s, K), nm = drvShort(s[(key==='w2' ? 'w' : key) + 'Name'] || '') || (/^w/.test(key) ? wName() : ''), built = xoBuiltOn(s), wired = !!n.circ;
    const b = (k, l, t, why, on)=> `<button type="button" class="btn${on ? ' on' : ''}${why ? ' off' : ''}" data-xd="${k}"${on===undefined ? '' : ` aria-pressed="${!!on}"`}${why ? ' aria-disabled="true"' : ''} title="${escH(why || t)}">${l}</button>`;
    const noLk = lk ? '' : 'This works when the crossover belongs to a Sealed, Ported or Open baffle design.';
    const W = N > 1 && R!=='b' ? `<div class="xb-l xb-seg" role="group" aria-label="Wiring">${[['own', 'Own filters'], ['parallel', 'Parallel'], ['series', 'Series']].concat(N===4 ? [['sp', 'Ser-par']] : []).map(([w, l])=> b('w:' + w, l, w==='own' ? 'Each one has its own copy of the filter' : 'They share one filter, wired in ' + l.toLowerCase(), '', bandWire(R)===w)).join('')}</div>` : '';
    const F = con==='xo' && !xoSeries(s) && !built && !wired ? `<div class="xb-l"><select data-xdt aria-label="Crossover slope">${key==='w2' ? [[1, '1st order'], [2, '2nd order']].map(([v, l])=> `<option value="${v}"${xoHOrd(s)===v ? ' selected' : ''}>${l}</option>`).join('') : ['BW2', 'LR2', 'BW3', 'LR4'].map(v=> `<option${s.type===v ? ' selected' : ''}>${v}</option>`).join('')}</select>${dFreq(key).map(([f, l])=> `${l ? l + ' ' : ''}<input type="text" inputmode="numeric" data-xdf="${f}" value="${Math.round(s[f])}" aria-label="Crossover ${l || 'frequency'}"${key==='w2' && flowLinked() ? ' disabled title="Set by the baffle step of the front"' : ''}>`).join('')}Hz</div>` : con==='none' ? '<div class="xb-l"><small>No filter: straight to the amp.</small></div>' : '';
    c.setAttribute('role', 'group'); c.setAttribute('aria-label', n.drv + ' tools'); c.classList.add('dr');
    c.innerHTML = `<div class="xb-l"><b>${n.drv}${N > 1 ? ' × ' + N : ''}</b><small>${escH(nm)}</small>${CIRC}</div><div class="xb-l">${b('lib', 'Change', 'Pick another from the Library')}${b('dup', 'Duplicate', 'Add one more of the same driver', noLk || drvDupWhy(R==='b' ? 'w' : R))}${b('x', 'Remove', N > 1 ? 'Take one away' : 'Take this driver out of the design', noLk)}</div>${W}${F}<div class="xb-l">${b('flip', 'Flip + −', 'Swap its polarity', INV[key] ? '' : 'The woofer sets the reference: flip the other drivers.', INV[key] ? !!s[INV[key]] : undefined)}${b('short', 'Short filter', con==='none' ? 'Put its filter back' : 'Take the filter away: the driver goes straight to the amp', built ? 'This crossover is typed in as built.' : key==='w2' ? 'The bass woofer needs its low-pass: remove the driver instead.' : xoSeries(s) ? 'In a series crossover the drivers share one current.' : '', con==='none')}${lk ? b('amp', 'Own amp', 'Give this driver its own amp channel', drvAmpWhy(R), xoAmpSep(s, key)) : ''}</div>${con!=='none' && !built && !xoSeries(s) ? `<div class="xb-l">${b('n:lpad', '+ L-pad', 'Add two resistors that turn this driver down')}${b('n:zobel', '+ Zobel', 'Add a resistor and capacitor that level its impedance')}${b('n:notch', '+ Notch', 'Add a trap for one frequency')}</div>` : ''}<div class="xb-l xb-why" role="status" hidden></div>`;
    cardAt(el, c); circ(el); }
  function dPress(el, d, btn){ const key = B.sel && B.sel.key; if(!key || !netRow(key)) return; const R = dRole(key), K = xoRowK(key), s = X.s, w = el.querySelector('.xb-why');
    if(btn.classList.contains('off')){ if(w){ w.hidden = false; w.textContent = btn.title; cardAt(el, el.querySelector('.xb-card')); } return; } btn.blur();
    if(d==='lib'){ B.sel = null; paint(); return drvSlotOpen(key==='w2' ? 'w' : key); }
    if(d==='dup') drvDuplicate(R); else if(d==='x'){ B.sel = null; drvRemoveBand(R); }
    else if(d==='amp') drvAmpSet(R); else if(d.slice(0, 2)==='w:'){ const v = d.slice(2); if(bandWire(R)!==v) lsdBundle(()=>{ if(R==='w') GT[FLOW.spk].s.wire = v; else s['wire' + R.toUpperCase()] = v; drvBandGo(); }); }
    else if(d==='flip'){ s[INV[key]] = !s[INV[key]]; gChanged(X); }
    else if(d==='short'){ const on = xoConOf(s, K)==='none'; if(on){ s['con' + K] = xoCircStore(s)[key] ? 'custom' : 'xo'; } else s['con' + K] = 'none'; s.adj = null; X.lastFix = null; gChanged(X); }
    else if(d.slice(0, 2)==='n:'){ B.sel = null; return change(key, c=> addNet(c, d.slice(2), key)); }
    if(window.appTab==='xo' && !X.pane.querySelector('.xb-card') && B.sel) gRefresh(X); paint(); }
  function card(el){
    let c = el.querySelector('.xb-card'); const s = B.sel; if(s && s.type==='driver' && netRow(s.key)){ const k = s.key + ':drv'; if(B.hSel !== k){ B.hSel = k; B.hAt = X.hist.length + (X.timer ? 1 : 0); if(c) c.remove(); c = null; } if(c && c.contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName)){ circ(el); return; } if(!c){ c = document.createElement('div'); c.className = 'xb-card'; el.appendChild(c); } return dCard(el, c, s.key); } if(c && c.classList.contains('dr')){ c.remove(); c = null; } const n = s && s.type==='part' && netRow(s.key), q = n && circOf(n).p[s.i];
    if(s && s.type==='amp'){ if(!c || !c.classList.contains('am')){ if(c) c.remove(); c = document.createElement('div'); c.className = 'xb-card am'; c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Amplifier'); el.appendChild(c); const u = document.createElement('div'); c.appendChild(u); lsdAmp.mount(u); } else lsdAmp.paint(); cardAt(el, c); return; }
    if(!q){ if(c) c.remove(); return; }
    if(c && c.classList.contains('am')){ c.remove(); c = null; }
    const sk = s.key + ':' + s.i; if(B.hSel !== sk){ B.hSel = sk; B.hAt = X.hist.length + (X.timer ? 1 : 0); }
    if(c && c.contains(document.activeElement)){ circ(el); return; } if(!c){ c = document.createElement('div'); c.className = 'xb-card'; el.appendChild(c); }
    const unit = q.t==='L' ? ['mH', 1e3] : q.t==='C' ? ['µF', 1e6] : ['Ω', 1], buy = xoSplit(q.t, q.v).length > 1, nm = xoPartNames(circOf(n).p)[s.i];
    c.setAttribute('role', 'group'); c.setAttribute('aria-label', nm + (q.t==='L' ? ' coil' : q.t==='C' ? ' capacitor' : ' resistor'));
    c.classList.toggle('of', !!q.off); const ok = q.off ? null : xoOffKind(circOf(n), s.i);
    if(q.off){ c.innerHTML = `<div class="xb-l"><b>${nm}</b><small>${val(q)}, ${q.off==='short' ? 'shorted: the signal goes around it' : 'switched off: nothing goes through it'}</small></div><div class="xb-l"><button class="btn on" data-xc="on" title="Put the part back as it was">Enable</button><button class="btn" data-xc="del">Delete</button></div>`; cardAt(el, c); return; }
    c.innerHTML = `<div class="xb-l"><b>${nm}</b><input type="text" inputmode="decimal" value="${+(q.v*unit[1]).toFixed(3)}" data-xv="${unit[1]}" aria-label="Part value">${unit[0]}${CIRC}</div>${buy ? `<div class="xb-l"><small>${xoBuiltOn(X.s) ? '' : 'Buy '}${val(q)}</small></div>` : ''}${q.t==='L' ? `<div class="xb-l"><select data-xcg aria-label="Wire gauge">${coilOpts(q)}</select><input type="text" inputmode="decimal" value="${dcrOf(q)}" data-xcr aria-label="Coil DCR">Ω DCR</div>` : ''}<div class="xb-l"><button class="btn" data-xc="rot" title="Turn the part a quarter turn (R)">Rotate</button>${ok.short ? '<button class="btn" data-xc="short" title="Put a wire around the part. It stays on the drawing; tap it to enable it again">Short</button>' : ''}${ok.open ? `<button class="btn" data-xc="open" title="Lift the part out of the circuit. It stays on the drawing; tap it to enable it again${ok.short ? '' : '. Shorting this one would short the driver or the amp'}">Switch off</button>` : ''}<button class="btn" data-xc="del">Delete</button></div>`;
    cardAt(el, c);
    circ(el);
  }
  // ---- input ----
  function at(el, e){ const svg = el.querySelector('svg.xb-svg'), m = svg.getScreenCTM(); const x = (e.clientX - m.e)/m.a/U, y = (e.clientY - m.f)/m.d/U; const R = rows(), r = Math.max(0, Math.min(R.length-1, Math.floor((y+2.5)/ROW))); return { r, n:R[r], p:[x, y - r*ROW], cx:e.clientX, cy:e.clientY }; }
  function act(g){
    const { n, p, r } = g, key = n.key, c = circOf(n), h = g.h || hit(c, p), t = B.tool;
        if(t==='select'){ B.sel = h ? { key, type:h.type, i:h.i } : null; paint(); if(h && h.type==='part' && g.type){ const f = X.pane.querySelector('.xb-card input[data-xv]'); if(f){ f.focus({ preventScroll:true }); f.select(); } } return; }   // type straight away
   
    if(h && h.type==='amp'){ B.tool = 'select'; B.start = null; B.sel = { key, type:'amp', i:h.i }; return paint(); }
    if(t==='wire'){ const q = snap(c, p).p;
      if(!B.start || B.start.r!==r){ B.start = { r, p:q }; return paint(); }
      if(eq(B.start.p, q)){ B.start = null; return paint(); }
      const pts = path(B.start.p, q); B.start = { r, p:q }; return change(key, c=>{ for(let i=1;i<pts.length;i++) c.w.push([...pts[i-1], ...pts[i]]); }); }
    if(t==='C' || t==='L' || t==='R'){ B.sel = { key, type:'part' }; change(key, c=>{ addPart(c, t, p); }); B.tool = 'select'; return paint(); }
    if(t==='lpad' || t==='zobel' || t==='notch'){ change(key, c=> addNet(c, t, key)); B.tool = 'select'; return paint(); }
    if(t==='driver'){ drvSlotOpen(key==='w2' ? 'w' : key); return; }
    if(t==='flip'){ if(!INV[key]){ B.msg = 'The woofer sets the reference: flip the other drivers.'; } else { X.s[INV[key]] = !X.s[INV[key]]; X.s.adj = X.s.adj; gChanged(X); } return paint(); }
    if(!h) return;
    if(t==='del' && h.type!=='driver'){ B.sel = null; return change(key, c=>{ (h.type==='part' ? c.p : c.w).splice(h.i, 1); }); }
    if(t==='trim' && h.type!=='driver'){ B.sel = null; return change(key, c=> trim(c, h, p)); }
    if(t==='split' && h.type==='wire'){ const q = snap(c, p).p; return change(key, c=>{ const w = c.w[h.i]; if(!xoOnSeg(q, w)) return; c.w.splice(h.i, 1, [w[0],w[1],...q], [...q,w[2],w[3]]); }); }
    if(t==='rotate' && h.type==='part'){ B.sel = { key, type:'part', i:h.i }; return change(key, c=> rotate(c, h.i)); }
  }
  function rotate(c, i){ const q = c.p[i], mx = Math.round((q.a[0]+q.b[0])/2), my = Math.round((q.a[1]+q.b[1])/2), half = Math.hypot(q.b[0]-q.a[0], q.b[1]-q.a[1])/2; if(q.a[1]===q.b[1]){ q.a = [mx, my-half]; q.b = [mx, my+half]; } else { q.a = [mx-half, my]; q.b = [mx+half, my]; } }
  function bind(el){
    const pts = new Map(); let pinch = null;
    const up = e=>{ pts.delete(e.pointerId); if(pts.size < 2) pinch = null; };
    el.addEventListener('pointerdown', e=>{ if(!e.target.closest('svg.xb-svg')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if(pts.size===2){ const [p, q] = [...pts.values()], m = el.querySelector('svg.xb-svg').getScreenCTM(); B.drag = null; pinch = { d:Math.hypot(p[0]-q[0], p[1]-q[1]) || 1, v:Object.assign({}, B.view || B.full), cx:((p[0]+q[0])/2 - m.e)/m.a, cy:((p[1]+q[1])/2 - m.f)/m.d }; } });
    el.addEventListener('pointermove', e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if(!pinch || pts.size!==2) return; const [p, q] = [...pts.values()], k = Math.max(pinch.v.w/(B.full.w*3), Math.min(pinch.v.w/150, (Math.hypot(p[0]-q[0], p[1]-q[1]) || 1)/pinch.d)), v = pinch.v; B.view = { x:pinch.cx - (pinch.cx - v.x)/k, y:pinch.cy - (pinch.cy - v.y)/k, w:v.w/k, h:v.h/k }; paint(); });
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e=>{ up(e); B.drag = null; });
    el.addEventListener('pointerdown', e=>{ const svg = e.target.closest && e.target.closest('svg.xb-svg'); if(!svg) return; e.preventDefault(); if(document.activeElement && el.contains(document.activeElement)) document.activeElement.blur();
      const g = at(el, e), lb = e.target.closest('g[data-pi]'), dn = e.target.closest('g[data-pd]'), am = e.target.closest('g[data-pa]'), h = am ? { type:'amp', i:+am.dataset.pa } : dn && dn.dataset.pd===g.n.key ? { type:'driver' } : lb && lb.dataset.pk===g.n.key && e.target.tagName==='text' ? { type:'part', i:+lb.dataset.pi } : hit(circOf(g.n), g.p); g.h = h; g.type = e.pointerType==='mouse' || !!(lb && e.target.tagName==='text'); B.drag = { g, h, moved:false, view:Object.assign({}, B.view || B.full), m:svg.getScreenCTM().a }; try{ el.setPointerCapture(e.pointerId); }catch(x){} });
    el.addEventListener('pointermove', e=>{ const d = B.drag;
      if(d){ if(!d.moved && Math.hypot(e.clientX-d.g.cx, e.clientY-d.g.cy) < 6) return; d.moved = true;
        if(!d.h){ B.view = Object.assign({}, d.view, { x:d.view.x - (e.clientX-d.g.cx)/d.m, y:d.view.y - (e.clientY-d.g.cy)/d.m }); paint(); }
        return; }
      if(SNAPPING.includes(B.tool) && e.target.closest && e.target.closest('svg.xb-svg')){ const g = at(el, e), q = snap(circOf(g.n), g.p); B.hover = { r:g.r, p:q.p, kind:q.kind }; paint(); } });
    el.addEventListener('pointerup', e=>{ const d = B.drag; B.drag = null; if(!d) return; if(!d.moved) return act(d.g);
      if(B.tool!=='select' || !d.h) return; const g = at(el, e), dx = Math.round((g.p[0] + (g.r-d.g.r)*ROW) - d.g.p[0]), dy = Math.round(g.p[1] + (g.r-d.g.r)*ROW - (g.r-d.g.r)*ROW - d.g.p[1]); if(!dx && !dy) return;
      if(d.h.type==='part'){ B.sel = { key:d.g.n.key, type:'part', i:d.h.i }; change(d.g.n.key, c=> movePart(c, d.h.i, dx, dy)); }
      else if(d.h.type==='driver' && dx) change(d.g.n.key, c=>{ const nx = Math.max(4, c.X+dx), o = c.X; c.w.forEach(w=>{ [0,2].forEach(k=>{ if(w[k]===o && (w[k+1]===0 || w[k+1]===H)) w[k] = nx; }); }); c.X = nx; }); });
    el.addEventListener('wheel', e=>{ if(!e.target.closest('svg.xb-svg')) return; e.preventDefault(); const svg = el.querySelector('svg.xb-svg'), m = svg.getScreenCTM(), v = Object.assign({}, B.view || B.full), f = e.deltaY > 0 ? 1.15 : 1/1.15, x = (e.clientX-m.e)/m.a, y = (e.clientY-m.f)/m.d; if(v.w*f > B.full.w*3 || v.w*f < 150) return; B.view = { x:x-(x-v.x)*f, y:y-(y-v.y)*f, w:v.w*f, h:v.h*f }; paint(); }, { passive:false });
    el.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b) return; const d = b.dataset;
      if(d.xt){ if(d.xt==='rotate' && B.sel && B.sel.type==='part'){ const s = B.sel; return change(s.key, c=> rotate(c, s.i)); } B.tool = d.xt; B.start = null; B.hover = null; return paint(); }
      if(d.xd) return dPress(el, d.xd, b);
      if(d.xs){ B.snaps[d.xs] = !B.snaps[d.xs]; return paint(); }
      if(d.xc){ const s = B.sel; if(!s) return; B.sel = null; if(d.xc==='short' || d.xc==='open' || d.xc==='on') return setOff(s.key, s.i, d.xc==='on' ? '' : d.xc); return change(s.key, c=>{ if(d.xc==='rot'){ rotate(c, s.i); B.sel = s; return; } c.p.splice(s.i, 1); }); }
      if(d.xa==='fit'){ B.view = null; return paint(); }
      if(d.xa==='tidy'){ B.view = null; const st = store(X.s); Object.keys(st).forEach(k=> mergeWires(st[k])); save(X.s, st); gChanged(X); return; }
      if(d.xa==='reset'){ const s = X.s; Object.keys(store(s)).forEach(k=>{ s['con'+xoRowK(k)] = 'xo'; }); s.circ = ''; s.adj = null; B.sel = null; B.view = null; return gChanged(X); }
      if(d.xa==='list') return window.lsdOpenParts();
      if(d.xa==='svg') return exportSvg(el, b); });
    el.addEventListener('keydown', e=>{ if(!e.target.closest('.xb-card') || !/^(INPUT|SELECT)$/.test(e.target.tagName)) return; if(e.key==='Enter' && e.target.tagName==='INPUT'){ e.preventDefault(); e.stopPropagation(); shut(); } else if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); clearTimeout(e.target._t); e.target.value = e.target.defaultValue; const n = X.hist.length + (X.timer ? 1 : 0); if(e.target.dataset.xv && n > B.hAt) gHist(X, 'undo'); shut(); } });
    el.addEventListener('input', e=>{ const i = e.target.closest('input[data-xv]'); if(!i) return; const go = ()=>{ const v = parseFloat(i.value)/+i.dataset.xv, s = B.sel; if(s && v > 0 && isFinite(v)){ const ca = i.selectionStart, tx = i.value; B.live = true; try{ change(s.key, c=> setVal(c, s.i, v)); } finally { B.live = false; } const n = X.pane.querySelector('.xb-card input[data-xv]'); if(n && n!==i){ n.value = tx; n.focus(); try{ n.setSelectionRange(ca, ca); }catch(x){} n._live = i._live; } circ(X.pane.querySelector('.xb') || el); } }; i._live = go; clearTimeout(i._t); i._t = setTimeout(go, 160); });
    el.addEventListener('click', e=>{ const u = e.target.closest('[data-xu]'), rd = e.target.closest('[data-xr]'); if(!u && !rd) return; e.preventDefault(); gHist(X, u ? 'undo' : 'redo'); B.hAt = Math.min(B.hAt, X.hist.length); if(document.activeElement && document.activeElement.blur) document.activeElement.blur(); paint(); circ(el); });
    el.addEventListener('change', e=>{ if(B.live || !e.target.isConnected) return; { const ty = e.target.closest('select[data-xdt]'), fq = e.target.closest('input[data-xdf]'); if(ty || fq){ const s = X.s, v = (ty || fq).value; (ty || fq).blur(); if(ty){ if(/^[12]$/.test(v)) s.hOrd = +v; else { s.type = v; s.invT = v==='LR2' || v==='BW2'; } } else if(parseFloat(v) > 0) s[fq.dataset.xdf] = gClampK(X, fq.dataset.xdf, parseFloat(v)); X.lastFix = null; gChanged(X); return paint(); } }
      const g = e.target.closest('select[data-xcg]'), rr = e.target.closest('input[data-xcr]'); if(g || rr){ const s = B.sel, v = (g || rr).value; (g || rr).blur(); if(s) change(s.key, c=> g ? setGauge(c, s.i, v) : setDcr(c, s.i, v.trim()==='' ? NaN : parseFloat(v))); return; }
      const i = e.target.closest('input[data-xv]'); if(!i) return; const v = parseFloat(i.value)/+i.dataset.xv, s = B.sel; i.blur(); if(s && v > 0 && isFinite(v)) change(s.key, c=> setVal(c, s.i, v)); else paint(); });
  }
  function mergeWires(c){
    tidy(c); let again = true;
    const pinned = p=> [[0,0],[0,H],[c.X,0],[c.X,H]].some(q=> eq(p,q)) || c.p.some(q=> eq(p,q.a) || eq(p,q.b));
    while(again){ again = false;
      for(let i=0;i<c.w.length && !again;i++) for(let j=i+1;j<c.w.length && !again;j++){ const a = c.w[i], b = c.w[j], hz = a[1]===a[3] && b[1]===b[3] && a[1]===b[1], vt = a[0]===a[2] && b[0]===b[2] && a[0]===b[0]; if(!hz && !vt) continue;
        const k = hz ? 0 : 1, a0 = Math.min(a[k], a[k+2]), a1 = Math.max(a[k], a[k+2]), b0 = Math.min(b[k], b[k+2]), b1 = Math.max(b[k], b[k+2]); if(b0 > a1 || a0 > b1) continue;
        const lo = Math.min(a0,b0), hi = Math.max(a1,b1); c.w[i] = hz ? [lo,a[1],hi,a[1]] : [a[0],lo,a[0],hi]; c.w.splice(j,1); again = true; } }
    // dead stubs: a wire end that touches nothing else
    again = true; while(again){ again = false; for(let i=0;i<c.w.length;i++){ const w = c.w[i], loose = p=> !pinned(p) && !c.w.some((o,j)=> j!==i && xoOnSeg(p,o)); if((loose([w[0],w[1]]) || loose([w[2],w[3]])) && !c.w.some((o,j)=> j!==i && (xoOnSeg([o[0],o[1]],w) || xoOnSeg([o[2],o[3]],w)) && !eq([o[0],o[1]],[w[0],w[1]]))){ c.w.splice(i,1); again = true; break; } } }
  }
  X.defaults.wsig = ''; if(X.s.wsig===undefined) X.s.wsig = '';
  const tuneSig = s=> JSON.stringify([xoSig(s), s.circ]);
  // v0.526 parts that were solved before a restart still count as solved after it. The start itself (the load of a box still being worked out, a 3D result that is gone) must not solve them again, so the mark is set anew for the design as it stands once the start has settled
  X.keepTuned = o=>{ let n = 0, was = ''; X.tuneWait = null; let w = null; try{ w = o && o.wsig ? JSON.parse(o.wsig) : null; }catch(e){}
    if(w && w[1]===X.s.circ && X.s.circ && !X.s.wsig && o.auto===X.s.auto){ const put = v=>{ X.s.wsig = v; const l = X.last===gSnap(Object.assign({}, X, { s:Object.assign({}, X.s, { wsig:'' }) })); if(l || !X.timer){ X.last = gSnap(X); try{ lsdLS.setItem(G_KEY + 'xo', X.last); }catch(e){} } if(window.xoConPaint) try{ xoConPaint(); }catch(e){} if(window.lsdRun) try{ lsdRun.sync(); }catch(e){} };
      if(!X.s.auto) put(o.wsig); else if(w[0]===o.fitSig){ const t0 = Date.now(), idle = ()=> window.lsdBooted && !(window.lsdBg && (lsdBg.busy || lsdBg.queue.size)), end = ()=>{ clearInterval(h); ['pointerdown', 'keydown'].forEach(k=> window.removeEventListener(k, now, true)); }, now = ()=>{ if(X.s.circ===w[1] && !X.s.wsig && idle() && X.d && X.d.fitted) put(tuneSig(X.s)); end(); }, h = setInterval(()=>{ if(typeof tRunning!=='undefined' && tRunning) return; if(X.s.circ!==w[1] || X.s.wsig || Date.now() - t0 > 120000) return end(); let g = ''; try{ g = xoSig(X.s); }catch(e){} n = idle() && g && g===was ? n + 1 : 0; was = g; if(n >= 4) now(); }, 500);
        window.addEventListener('pointerdown', now, true); window.addEventListener('keydown', now, true); X.tuneWait = now; } } };
  { let o = null; try{ o = JSON.parse(lsdLS.getItem(G_KEY + 'xo') || 'null'); }catch(e){} X.keepTuned(o); }
  const handWired = s=> Object.keys(store(s)).some(k=> k!=='w2' && xoWired(s, k) && netRow(k));
  const solved = s=> !xoTS(s) || xoBuiltOn(s) || (!!(X.d && X.d.fitted) && (s.auto || s.fitSig===xoSig(s)) && (!handWired(s) || s.wsig===tuneSig(s)));
  // AUTO on: hand-wired parts that were solved are solved again when the drivers or filter change (never straight after a value you typed)
  let retune = 0;
  function autoRetune(){ const s = X.s; if(retune || xoBuiltOn(s) || !s.auto || !xoTS(s) || !s.wsig || !handWired(s)) return; let w; try{ w = JSON.parse(s.wsig); }catch(e){ return; } if(w[1]!==s.circ || w[0]===xoSig(s)) return; retune = setTimeout(()=>{ retune = 0; if(X.s.auto && handWired(X.s)) autoValues(); }, 60); }
  // Auto values: the standard drivers are fitted as before; each hand-wired driver has its coils and capacitors tuned toward its own filter, wiring unchanged
  function autoValues(){
    const s = X.s; if(!xoTS(s)){ paint(); return; }
    const st = store(s); Object.keys(st).forEach(key=>{ if(!xoWired(s, key) || key==='w2' || !netRow(key)) return; const K = xoRowK(key), c = st[key], ty = s['con'+K+'T'], f1 = +s['con'+K+'F'], f2 = +s['con'+K+'F2'], fs = gLog(Math.max(60, f1/4), Math.min(20000, (K==='M' || K==='U' ? f2 : f1)*4), 36), band = { W:'W', T:'T', M:'M', U:'U' }[K];
      const vi = c.p.map((q,i)=> q.t!=='R' && !q.q && !q.off ? i : -1).filter(i=> i >= 0), v0 = c.p.map(q=>{ if(!(q.v0 > 0)) q.v0 = q.v; return q.v0; });   // limits are set by the standard part, so solving again never creeps
      vi.forEach(i=>{ c.p[i].v = Math.min(v0[i]*4, Math.max(v0[i]/4, c.p[i].v)); });
      const err = ()=>{ save(s, st); const M = xoModelNet(s, s.adj), R = xoModelResp(s, M, fs), d = M.D[key]; const diff = []; R.forEach(r=>{ const T = xoTarget(s, M.D, key, r); if(T > 0.05) diff.push(gDb(cAbs(r[band]) + 1e-3) - gDb(T + 1e-3)); });
        const mean = diff.reduce((a,b)=> a+b, 0)/(diff.length || 1); return diff.reduce((a,b)=> a + (b-mean)*(b-mean), 0) + 0.02*mean*mean*diff.length + vi.reduce((a,i)=> a + 0.3*Math.pow(Math.log(c.p[i].v/v0[i]), 2), 0); };
      let best = err(); [1.3,1.12,1.04,1.012].forEach(step=>{ for(let pass=0; pass<4; pass++){ let moved = false; vi.forEach(i=>{ for(const m of [step, 1/step]){ const o = c.p[i].v; c.p[i].v = Math.min(v0[i]*4, Math.max(v0[i]/4, o*m)); const e = err(); if(e < best - 1e-9){ best = e; moved = true; break; } c.p[i].v = o; } }); if(!moved) break; } }); vi.forEach(i=>{ setVal(c, i, c.p[i].v); }); best = err(); for(let pass=0; pass<3; pass++){ let moved = false; vi.forEach(i=>{ [0.88,0.93,0.965,1.035,1.07,1.13].forEach(m=>{ const o = c.p[i].v; c.p[i].v = xoStockV(c.p[i].t, o*m); const e = c.p[i].v > v0[i]*4 || c.p[i].v < v0[i]/4 ? Infinity : err(); if(e < best - 1e-9){ best = e; moved = true; } else c.p[i].v = o; }); }); if(!moved) break; } });
    save(s, st); try{ xoFit(s); s.fitSig = xoSig(s); }catch(e){} s.wsig = tuneSig(s); X.lastFix = null; gChanged(X);
  }
  function exportSvg(el, b){
    const src = el.querySelector('svg.xb-svg'), copy = src.cloneNode(true), f = B.full; copy.setAttribute('viewBox', `${f.x} ${f.y} ${f.w} ${f.h}`); copy.setAttribute('width', f.w); copy.setAttribute('height', f.h); copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const a = [...src.querySelectorAll('*')], z = [...copy.querySelectorAll('*')]; a.forEach((n,i)=>{ const cs = getComputedStyle(n); z[i].setAttribute('style', ['fill','stroke','stroke-width','stroke-dasharray','font','paint-order'].map(k=> k + ':' + cs.getPropertyValue(k)).join(';')); });
    const bg = getComputedStyle(document.body).backgroundColor; copy.insertAdjacentHTML('afterbegin', `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" fill="${bg}"/>`);
    lsdSave('crossover.svg', new XMLSerializer().serializeToString(copy), b);
  }
  document.addEventListener('keydown', e=>{ if(window.appTab!=='xo' || /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) return;
    if(e.key==='Escape' && (B.start || B.sel || B.tool!=='select')){ B.start = null; B.sel = null; B.hover = null; B.tool = 'select'; paint(); }
    else if((e.key==='Delete' || e.key==='Backspace') && B.sel && B.sel.type!=='driver' && B.sel.type!=='amp'){ e.preventDefault(); const s = B.sel; B.sel = null; change(s.key, c=>{ (s.type==='part' ? c.p : c.w).splice(s.i, 1); }); }
    else if((e.key==='r' || e.key==='R') && B.sel && B.sel.type==='part' && !e.ctrlKey && !e.metaKey){ const s = B.sel; change(s.key, c=> rotate(c, s.i)); } });
  // ---- the parts under each driver's own Xover row (the same driver sections the Type step uses) ----
  window.xoConExtra = (s, K)=>{
    if(!X.d || !X.d.net || s!==X.s) return '';
    const row = (l, ctl, cls)=> `<div class="field${cls ? ' ' + cls : ''}"><div class="field-row"><label>${l}</label>${ctl}</div></div>`;
    const list = X.d.net.filter(n=> xoRowK(n.key)===K).map(n=>{ const c = circOf(n), pn = xoPartNames(c.p); return `<div class="xo-plist">` + (c.p.length ? c.p.map((q,i)=>{ const u = q.t==='L' ? ['mH',1e3] : q.t==='C' ? ['µF',1e6] : ['Ω',1], nm = `${n.drv} ${pn[i]}`; if(q.off) return row(`<span class="xo-off">${pn[i]} ${offWord(q).toLowerCase()}</span>`, `<button type="button" class="btn" data-xen="${n.key}:${i}" aria-label="Enable ${nm}">Enable</button>`);
      let h = row(`${pn[i]} (${u[0]})`, `<input type="text" inputmode="decimal" data-xop="${n.key}:${i}" data-u="${u[1]}" value="${+(q.v*u[1]).toFixed(3)}" aria-label="${nm}">`);
      if(xoSplit(q.t, q.v).length > 1) h += row(`${pn[i]} buy as`, `<span class="xo-buy">${val(q)}</span>`, 'xo-sub');
      if(q.t==='L') h += row(`${pn[i]} wire`, `<select data-xg="${n.key}:${i}" aria-label="${nm} wire gauge">${coilOpts(q)}</select>`) + row(`${pn[i]} DCR (Ω)`, `<input type="text" inputmode="decimal" data-xr="${n.key}:${i}" value="${dcrOf(q)}" aria-label="${nm} DCR">`);
      return h; }).join('') : '<div class="xo-warn">No parts: wired straight through.</div>') + '</div>'; }).join('');
    return list + (window.xoWiredK(s, K) ? `<button type="button" class="btn" data-xback="${K}" style="width:100%;margin:2px 0 8px">↺ Back to the fitted parts</button>` : '');
  };
  document.addEventListener('change', e=>{ if(!e.target.closest || !e.target.closest('.xo-con')) return; const g = e.target.closest('select[data-xg]'), rr = e.target.closest('input[data-xr]');
    if(g || rr){ const [key, n] = (g ? g.dataset.xg : rr.dataset.xr).split(':'), v = (g || rr).value; (g || rr).blur(); return change(key, c=> g ? setGauge(c, +n, v) : setDcr(c, +n, v.trim()==='' ? NaN : parseFloat(v))); }
    const i = e.target.closest('input[data-xop]'); if(!i) return; const [key, n] = i.dataset.xop.split(':'), v = parseFloat(i.value)/+i.dataset.u; i.blur(); if(v > 0 && isFinite(v)) change(key, c=> setVal(c, +n, v)); else window.xoConPaint(); });
  document.addEventListener('click', e=>{ const r = e.target.closest && e.target.closest('.xo-con [data-xen]'); if(!r) return; const [key, i] = r.dataset.xen.split(':'); setOff(key, +i, ''); });
  document.addEventListener('click', e=>{ const r = e.target.closest && e.target.closest('.xo-con [data-xback]'); if(r) backToStandard(r.dataset.xback); });
  const gr = gRefresh; gRefresh = function(t){ const r = gr.apply(this, arguments); if(t===X){ try{ paint(); window.xoConPaint(); autoRetune(); }catch(e){ console.error('xo board', e); } } return r; };
  const st0 = X.stats; X.stats = function(){ return st0.apply(this, arguments).filter(r=> r[0]!=='Filter' && r[0]!=='Crossover'); };
  window.xoSolve = ()=>{ if(!solved(X.s)) autoValues(); };
  window.xoSolved = ()=> solved(X.s);
  // ---- notes ----
  const n0 = X.notes; X.notes = function(d, s){ const out = n0.apply(this, arguments), offs = [];
    d.net.forEach(n=>{ if(!n.raw) return; const pn = xoPartNames(n.raw.p); n.raw.p.forEach((q, i)=>{ if(q.off) offs.push([n.key, i, `${n.drv.toLowerCase()} ${pn[i]} is ${q.off==='short' ? 'shorted' : 'switched off'}`]); }); });
    if(offs.length) out.unshift(['warn', `${offs.map(o=> o[2]).join(', ').replace(/^./, m=> m.toUpperCase())}. ${offs.length > 1 ? 'They are' : 'It is'} left out of the graphs, the parts list and the build pack. Tap ${offs.length > 1 ? 'one' : 'it'} on the drawing to enable it.`]);
    d.net.forEach(n=>{ if(!n.circ) return; const K = xoRowK(n.key), w = rowWarn(n, n.circ), back = ['Back to the fitted parts', o=>{ window.xoUnwire(o, K); o['con'+K] = 'xo'; o.adj = null; }];
      if(w) out.unshift(['bad', w==='shorts the amplifier' ? `The ${n.drv.toLowerCase()} branch shorts the amplifier: + and − are joined with nothing between. Do not build it like this.` : w==='not connected to the amp' ? `The ${n.drv.toLowerCase()} is not connected to the amp, so it makes no sound.` : 'Bass reaches the tweeter (it needs a capacitor in series): it can burn out.', back]);
      else if(n.key!=='w2') out.push(['', `${n.drv} is wired by hand: the filter, frequency, pad, Zobel, notch and baffle-step settings no longer change it. Edit its parts on the board.`, back]); });
    return out; };
  const G = '<h4>Drawing board</h4><p>The Crossover step draws each driver\'s branch, tweeter at the top. Pick a tool: wire, capacitor, coil, resistor, trim, split, delete, rotate, or add a ready-made L-pad, Zobel or notch. The tools sit on the right; drag their six dots to snap them to any edge, or press the dots to move them round. Tap a part or its value to edit it in place: <b>Enter</b> keeps it, <b>Esc</b> puts it back. <b>Short</b> puts a wire around a part that is in line with the driver; <b>Switch off</b> lifts out a part that runs across the driver to ground, since shorting that one would short the amp. A part with another beside it, such as the baffle-step coil and its resistor, has both. The part stays on the drawing in grey, with its value kept: tap it and press <b>Enable</b> to put it back. Tap a driver for its own tools: change it from the Library, duplicate or remove it, set how several are wired, its slope and frequency, flip its polarity, short its filter, give it its own amp, or add an L-pad, Zobel or notch. Or open <b>Xover</b> under the driver on the right: the same rows as the Type step, with every part\'s value, wire gauge and DCR. A coil, capacitor or resistor tapped onto a wire is inserted into it. Every value is one you can buy: a typed or fitted value becomes the nearest common capacitor, coil or resistor, or two combined (capacitors in parallel, coils and resistors in series) when one is not within 3 %. Each coil has its own wire gauge and DCR: pick the gauge, or type the DCR from the maker\'s data sheet (empty it to go back to the estimate). Any change turns that driver to <b>Custom</b>; the graphs, readouts and parts list follow it, and Undo takes it back. <b>Solve</b> in the top bar fits the parts to the drivers without rewiring The button reads <b>Solve</b> when the parts are not the solved ones (after you type or move a value, say) and <b>Solved ✓</b> when they are. Switching <b>AUTO</b> on solves straight away and solves again when drivers or filters change, but never over a value you have just typed; <b>Reset wiring</b> or <b>Back to values</b> returns to the standard circuit. With the <b>Wire</b> or <b>Split</b> tool a <b>Snap to</b> row appears under the drawing: Grid (the dots), Ends of wires and parts, Middle of a wire, Crossing points, On line (stay on a wire) and Square (wires run only across and up). Wires join where they end on each other; a little hop means they cross without joining. Each driver has its own branch across the amplifier: parts shared between two drivers cannot be drawn.</p>';
  X.guide = (X.guide || '') + G;
  const m0 = X.maths; X.maths = function(){ return (m0 ? m0.apply(this, arguments) : '') + '<h4>Hand-wired branches</h4><p>A Custom branch is solved by nodal analysis. Each part is a complex admittance (coil 1/(DCR + jωL), capacitor 1/(ESR − j/ωC), resistor 1/R) and the driver is 1/Z(f) from its model. With 1 V on the amplifier, the node voltages satisfy Y·V = I; the driver voltage is V+ − V−, and the branch impedance is 1 V divided by the current leaving the amplifier. Branches sit in parallel across the amplifier. A shorted part joins its two ends into one node, and a part that is switched off has no admittance at all. The coils and capacitors of a Zobel or a notch lose the same as any other.</p><h4>Buyable values</h4><p>Each fitted value x is replaced by the closest single common value if |error| ≤ 3 %, otherwise by the closest pair (C₁ + C₂ in parallel, L₁ + L₂ or R₁ + R₂ in series). The graphs use those real values. A pair of coils has both DCRs; two capacitors in parallel halve the ESR.</p>'; };
  // ---- tests ----
  const snapshot = ()=> JSON.stringify(X.s), restore = k=>{ clearTimeout(X.timer); Object.keys(X.s).forEach(x=> delete X.s[x]); Object.assign(X.s, JSON.parse(k)); gRefresh(X); clearTimeout(X.timer); };
  const diff = (a, b)=> Math.max(...a.map((p,i)=> Math.abs(p[1]-b[i][1])));
  tAdd('Maths','v409.same','Hand wiring: copying the standard circuit onto the board changes nothing, 2 to 4-way, with Zobel, pads, notch and baffle step', ()=>{ const keep = snapshot(), ways = FLOW.ways, bad = []; let worst = 0;
    try{ [[2,false],[2,true],[3,false],[3,true],[4,false]].forEach(([w, half])=>{ Object.assign(X.s, { ways:w, half, zob:true, notch:true, padT:3, padM:2, bscL:0.8, bscR:5, circ:'', conW:'xo', conT:'xo', conM:'xo', conU:'xo', mode:'ts', meas:false, adj:null }); FLOW.ways = w;
        const a = X.compute(X.s); const st = {}; a.net.forEach(n=>{ st[n.key] = xoCircGen(n, X.s, a.zob, a.notch); }); a.net.forEach(n=>{ const K = xoRowK(n.key); X.s['con'+K] = 'custom'; }); X.s.circ = JSON.stringify(st);
        const b = X.compute(X.s); worst = Math.max(worst, diff(a.sum, b.sum), diff(a.t, b.t), diff(a.w, b.w), diff(a.z, b.z)); if(a.parts!==b.parts) bad.push(`${w}${half ? '.5' : ''}-way parts ${a.parts} then ${b.parts}`); }); }
    finally{ FLOW.ways = ways; restore(keep); }
    if(!(worst < 0.01)) bad.push('differs by ' + worst.toFixed(3)); return res(!bad.length, bad.join('; ') || 'identical to within ' + worst.toExponential(1) + ' dB / Ω'); });
  tAdd('Function','v414.circ','Typing a part value changes the graph while you type (the box keeps the focus); a round undo button with no text appears after a change and puts it back, and a round redo button brings it forward', ()=>{ const keep = snapshot(), bad = [];
    try{ setAppTab('ported'); FLOW.spk = 'ported'; setAppTab('xo'); Object.assign(X.s, X.defaults, { circ:'' }); FLOW.ways = 2; gRefresh(X); clearTimeout(X.timer); X.timer = null; X.last = gSnap(X); X.hist = []; X.fut = [];
      const i0 = netRow('t').p ? 0 : 0; B.sel = { key:'t', type:'part', i:0 }; B.hSel = null; paint(); const el = X.pane.querySelector('.xb'), card = el && el.querySelector('.xb-card'); if(!card) return res(false, 'no card');
      if(!card.querySelector('[data-xu]').hidden) bad.push('undo shown before any change');
      const inp = card.querySelector('input[data-xv]'), before = X.d.t, v0 = parseFloat(inp.value); inp.focus(); inp.value = String(+(v0 * 3).toFixed(3)); inp.dispatchEvent(new Event('input', { bubbles:true })); if(!inp._live) return res(false, 'no live handler'); inp._live();
      if(diff(before, X.d.t) < 0.5) bad.push('graph did not move while typing'); const card2 = X.pane.querySelector('.xb .xb-card'); if(!card2 || !card2.contains(document.activeElement)) bad.push('the box lost the focus');
      const u = card2.querySelector('[data-xu]'), rd = card2.querySelector('[data-xr]'); if(u.hidden) bad.push('undo not shown after a change'); if(u.textContent.trim() !== '' || rd.textContent.trim() !== '') bad.push('circle buttons carry text');
      const rr = u.getBoundingClientRect(); if(!u.hidden && Math.abs(rr.width - rr.height) > 1.5) bad.push('undo is not round');
      u.click(); clearTimeout(X.timer); if(diff(before, X.d.t) > 0.01) bad.push('undo did not put it back'); if(!X.fut.length) bad.push('nothing to redo'); const c2 = X.pane.querySelector('.xb .xb-card'); if(c2 && c2.querySelector('[data-xr]').hidden) bad.push('redo not shown after undo');
      if(c2 && !c2.querySelector('[data-xr]').hidden){ c2.querySelector('[data-xr]').click(); clearTimeout(X.timer); if(diff(before, X.d.t) < 0.5) bad.push('redo did not bring it back'); } }
    finally{ B.sel = null; restore(keep); } return res(!bad.length, bad.join(', ') || 'live while typing; round undo and redo work'); });
  tAdd('Function','v409.live','Hand wiring: a part change moves the graph, parts list, Xover row and saved design; undo brings it back; cutting a lead silences the driver with a warning', ()=>{ const keep = snapshot(), tab = window.appTab, ways = FLOW.ways, spk = FLOW.spk, bad = [];
    try{ setAppTab('ported'); FLOW.spk = 'ported'; setAppTab('xo'); Object.assign(X.s, X.defaults, { circ:'' }); FLOW.ways = 2; gRefresh(X); clearTimeout(X.timer); X.timer = null; X.last = gSnap(X);
      const before = X.d.t, cut0 = X.pane.querySelector('.g-cut tbody').textContent;
      change('t', c=>{ c.p.find(q=> q.t==='C').v *= 2; }); clearTimeout(X.timer); gCommit(X);
      if(diff(before, X.d.t) < 1) bad.push('graph did not move'); if(X.pane.querySelector('.g-cut tbody').textContent===cut0) bad.push('parts list did not move'); if(X.s.conT!=='custom') bad.push('menu not Custom');
      const card = X.pane.querySelector('.xo-con [data-xok="T"] .xo-val'); if(!card || card.textContent!=='Custom') bad.push('card says ' + (card && card.textContent)); if(!X.pane.querySelector('.xb-svg')) bad.push('no board');
      const saved = gSnap(X); if(!JSON.parse(saved).circ) bad.push('not in the saved design');
      gHist(X, 'undo'); clearTimeout(X.timer); if(diff(before, X.d.t) > 0.01 || X.s.circ) bad.push('undo did not restore');
      gApply(X, JSON.parse(saved)); clearTimeout(X.timer); if(diff(before, X.d.t) < 1) bad.push('load did not restore the change');
      change('t', c=>{ c.p = []; c.w = c.w.filter(w=> !(w[1]===0 && w[3]===0)); }); clearTimeout(X.timer);
      if(Math.max(...X.d.t.map(p=> p[1])) > -100) bad.push('cut tweeter still plays'); if(!X.noteList.some(n=> n[0]==='bad' && /not connected/.test(n[1]))) bad.push('no warning'); if(!X.d.z.every(p=> isFinite(p[1]))) bad.push('impedance not a number'); }
    finally{ restore(keep); FLOW.ways = ways; FLOW.spk = spk; setAppTab(tab); }
    return res(!bad.length, bad.join(', ') || 'graph, parts list, menu, undo, save and load all follow; open circuit is silent and flagged'); });
  tAdd('Function','v409.stock','Every crossover part is a value you can buy (one, or two combined), 2 to 4-way; a coil\'s gauge or DCR changes the graph and the parts list', ()=>{ const keep = snapshot(), tab = window.appTab, ways = FLOW.ways, bad = []; let n = 0;
    const ok = (k, v)=>{ n++; const sp = xoSplit(k, v); return sp.every(x=> XO_STOCK[k].some(y=> Math.abs(x-y) <= 1e-9*y)) && Math.abs(sp.reduce((a,b)=> a+b, 0) - v) <= 1e-6*v; };
    try{ [[2,false],[2,true],[3,false],[4,false]].forEach(([w, half])=>{ Object.assign(X.s, X.defaults, { circ:'', ways:w, half, zob:true, notch:true, padT:3, padM:2, bscL:0.83, bscR:5.1 }); FLOW.ways = w; const d = X.compute(X.s);
        d.net.forEach(r=>{ r.parts.forEach(p=>{ if(!ok(p.k, p.v)) bad.push(`${w}-way ${r.drv} ${p.k} ${p.v}`); }); if(r.pad && !(ok('R', r.pad.Rs) && ok('R', r.pad.Rp))) bad.push('pad'); }); if(d.zob && !(ok('R', d.zob.R) && ok('C', d.zob.C))) bad.push('zobel'); if(d.notch && !(ok('L', d.notch.L) && ok('C', d.notch.C) && ok('R', d.notch.R))) bad.push('notch'); });
      setAppTab('xo'); Object.assign(X.s, X.defaults, { circ:'' }); FLOW.ways = 2; gRefresh(X); clearTimeout(X.timer);
      const before = X.d.w, cut = X.pane.querySelector('.g-cut tbody').textContent, i = circOf(netRow('w')).p.findIndex(q=> q.t==='L');
      change('w', c=> setDcr(c, i, 3)); clearTimeout(X.timer); if(!(diff(before, X.d.w) > 1)) bad.push('DCR did not move the graph'); if(!/3\.00 Ω DCR \(set by you/.test(X.pane.querySelector('.g-cut tbody').textContent)) bad.push('DCR not in the parts list');
      const at3 = X.d.w; change('w', c=> setGauge(c, i, 'air18')); clearTimeout(X.timer); if(!(diff(at3, X.d.w) > 0.5)) bad.push('gauge did not move the graph'); if(X.pane.querySelector('.g-cut tbody').textContent===cut) bad.push('gauge not in the parts list');
      change('w', c=> setVal(c, i, 0.000611)); clearTimeout(X.timer); if(!ok('L', circOf(netRow('w')).p[i].v)) bad.push('typed value not snapped'); }
    finally{ restore(keep); FLOW.ways = ways; setAppTab(tab); }
    return res(!bad.length, bad.slice(0,6).join(', ') || n + ' values all buyable; gauge and DCR follow through'); });
  tAdd('Visual','v409.board','Drawing board: no value or name sits on another or on a driver, 2 to 4-way with pads, Zobel and notch', ()=>{ const keep = snapshot(), tab = window.appTab, ways = FLOW.ways, bad = []; let n = 0;
    try{ setAppTab('xo'); [[2,false],[2,true],[3,false],[4,false]].forEach(([w, half])=>{ Object.assign(X.s, X.defaults, { circ:'', ways:w, half, zob:true, notch:true, padT:3, padM:2, bscL:0.8, bscR:5 }); FLOW.ways = w; B.view = null; gRefresh(X); clearTimeout(X.timer);
        const boxes = [...X.pane.querySelectorAll('.xb-svg text, .xb-svg path.drv')].map(e=>{ const b = e.getBBox(); return { t:e.textContent || 'a driver', drv:e.tagName==='path', x0:b.x+1, x1:b.x+b.width-1, y0:b.y+2, y1:b.y+b.height-2 }; }); n += boxes.length;
        for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){ const a = boxes[i], b = boxes[j]; if(!(a.drv && b.drv) && a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) bad.push(`${w}${half ? '.5' : ''}-way: ${a.t} on ${b.t}`); } }); }
    finally{ restore(keep); FLOW.ways = ways; setAppTab(tab); }
    return res(!bad.length, bad.slice(0,6).join('; ') || n + ' labels clear of each other'); });
  tAdd('Visual','v409.style','Crossover step: the drivers are the same menu rows as the Type step, nothing is repeated over the model, and Solve is in the top bar', ()=>{ const tab = window.appTab, step = WS.step, ways = FLOW.ways, bad = [];
    const keep = flowTestKeep(); try{ setAppTab('ported'); FLOW.spk = 'ported'; flowSetWays(2); flowBuild(); WS.step = 'type'; wsApply(true); wsGo('xo'); gRefresh(X); clearTimeout(X.timer); window.xoConPaint(); window.lsdRun.sync();
      const rows = [...X.pane.querySelectorAll('.sidepane > section.grp')].filter(x=> x.offsetHeight && x.querySelector(':scope > h2 > .h2-drv') && x.querySelector(':scope > .xo-con'));
      if(rows.length < 2) bad.push('driver rows showing: ' + rows.length + ' tab ' + window.appTab + ' step ' + WS.step + ' ' + JSON.stringify([...X.pane.querySelectorAll('.sidepane > section.grp')].filter(x=> x.querySelector(':scope > h2 > .h2-drv')).map(x=>[x.className, x.offsetHeight, !!x.querySelector(':scope > .xo-con')])) + ' pane ' + X.pane.className + ' ' + X.pane.offsetWidth + ' body ' + document.body.className); if(X.pane.querySelector('.xo-cards')) bad.push('a second set of driver cards');
      const hud = X.pane.querySelector('.g-hud').textContent; if(/Filter/.test(hud)) bad.push('Filter readout still over the model');
      if(X.pane.querySelector('.xb [data-xa="undo"], .xb [data-xa="redo"], .xb-info')) bad.push('Undo, Redo or load repeated on the board');
      rows.forEach(x=>{ const c = x.querySelector(':scope > .xo-con .xo-chev'), a = c && c.getBoundingClientRect(), b = x.getBoundingClientRect(); if(!c || a.left < b.left || a.right > b.right + 1) bad.push('Xover arrow outside its row'); });
      const go = document.querySelector('#run-bar .rb-solve'); if(!go || !go.offsetHeight) bad.push('no Solve in the top bar'); }
    finally{ keep(); setAppTab(tab); WS.step = step; wsApply(false); }
    return res(!bad.length, bad.join(', ') || 'same rows as Type, no repeats, Solve in the top bar'); });
  tAdd('Visual','v410.tidy','Crossover board: compact amp, tools in named groups, snap choices only with Wire or Split, no view name in the header', ()=>{ const back = flowTestKeep(), tab = window.appTab, step = WS.step, bad = [], tool = B.tool;
    try{ setAppTab('ported'); FLOW.spk = 'ported'; flowSetWays(2); flowBuild(); WS.step = 'type'; wsApply(true); wsGo('xo'); gRefresh(X); clearTimeout(X.timer);
      const amp = X.pane.querySelector('.xb-amp'); if(!amp || +amp.getAttribute('height') > 45) bad.push('amp block is big');
      const g = [...X.pane.querySelectorAll('.xb-grp')].map(x=> x.getAttribute('aria-label')).join(); if(g!=='Edit,Wire,Parts,Add,View,Output') bad.push('tool groups ' + g);
      B.tool = 'select'; paint(); if(X.pane.querySelector('[data-xs]')) bad.push('snaps show with Select'); B.tool = 'wire'; paint(); if(X.pane.querySelectorAll('[data-xs]').length!==6 || !X.pane.querySelector('.xb-grid')) bad.push('no snaps or grid dots with Wire');
      const tr = X.pane.querySelector('.xb-tools').getBoundingClientRect(), cut = [...X.pane.querySelectorAll('.xb-t')].filter(b=> b.getBoundingClientRect().bottom > tr.bottom + 1).length; if(tr.height > 240 && cut) bad.push(cut + ' tools out of view');
      if(/view/i.test($('hsum').textContent)) bad.push('header still names the view'); }
    finally{ B.tool = tool; back(); setAppTab(tab); WS.step = step; wsApply(false); paint(); }
    return res(!bad.length, bad.join(', ') || 'compact, grouped, snaps only where they work'); });
  tAdd('Function','v410.snap','Crossover board: every snap choice changes where a point lands', ()=>{ const was = Object.assign({}, B.snaps), c = { X:12, p:[], w:[[1,1,6,1],[3,0,3,4],[8,2,11,5]] }, bad = [];
    const at = (p, on)=>{ Object.keys(B.snaps).forEach(k=> B.snaps[k] = k===on); return JSON.stringify(snap(c, p).p); }, none = p=> at(p, '');
    [['Grid',[5.4,6.3]], ['Ends',[5.8,1.3]], ['Middle',[9.7,3.6]], ['Crossing',[3.3,1.3]], ['On line',[9.1,3.4]]].forEach(([k,p])=>{ if(at(p,k)===none(p)) bad.push(k); });
    Object.keys(B.snaps).forEach(k=> B.snaps[k] = true); const sq = path([1,2],[4,5]).length; B.snaps.Square = false; if(sq!==3 || path([1,2],[4,5]).length!==2) bad.push('Square');
    Object.assign(B.snaps, was); return res(!bad.length, bad.length ? 'no effect: ' + bad.join(', ') : 'all six change the result'); });
  tAdd('Function','v410.solve','Crossover Solve: asks to solve after a typed value, solves it, and AUTO switched on solves too', ()=>{ const back = flowTestKeep(), tab = window.appTab, bad = [];
    try{ setAppTab('xo'); Object.assign(X.s, X.defaults, { circ:'' }); FLOW.ways = 2; gRefresh(X); clearTimeout(X.timer);
      window.xoSolve(); clearTimeout(X.timer); if(!solved(X.s)) bad.push('standard circuit does not solve');
      change('t', c=>{ setVal(c, c.p.findIndex(q=> q.t==='C'), 3.3e-6); }); if(solved(X.s)) bad.push('still says Solved after a typed value'); const r0 = X.d.ripple;
      window.xoSolve(); if(!solved(X.s)) bad.push('Solve did not finish'); for(let i=0;i<3;i++){ X.s.wsig = ''; window.xoSolve(); } const far = xoCircStore(X.s).t.p.filter(q=> q.v > q.v0*4.3 || q.v < q.v0/4.3); if(far.length) bad.push('repeat solves drifted: ' + far.map(q=> q.v0 + ' to ' + q.v).join()); if(!(X.d.ripple < r0)) bad.push('Solve did not improve ' + r0.toFixed(1) + ' → ' + X.d.ripple.toFixed(1)); }
    finally{ back(); setAppTab(tab); paint(); }
    return res(!bad.length, bad.join(', ') || 'SOLVE, then Solved, response better'); });
  ['drvRemoveBand', 'drvRemoveWay', 'drvRemove', 'drvDuplicate', 'drvWireSet', 'drvAmpSet', 'drvLinkSet', 'drvUnlink'].forEach(k=>{ const f = window[k]; if(typeof f==='function') window[k] = function(){ const a = arguments; return lsdBundle(()=> f.apply(this, a)); }; });
  window.lsdBoard = { B, paint, change, wire };
  if(X.d) { paint(); window.xoConPaint(); }
})();
