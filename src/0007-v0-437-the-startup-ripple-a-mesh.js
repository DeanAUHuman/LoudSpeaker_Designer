document.documentElement.setAttribute('data-theme', 'dark');   /* v3.84 dark from the first frame (a saved light choice applies as the app loads) */

/* v0.437 the startup ripple: a mesh of water with rings spreading from the middle. It stops as soon as the startup screen is gone, and is slow and low with reduced motion.
   v0.484 it is drawn in a background worker, so it keeps moving while the app is busy starting, with a progress bar under it. lsdPond holds everything it needs, because it is copied into the worker */
function lsdPond(c, b, o, live, report){ var x = c.getContext('2d'), y = b.getContext('2d'), W = c.width, H = c.height, NR = 24, NA = 40, still = o.still, n = 0, ord = null, dep = [], P0 = { at:2, to:12, s:6, t0:null, shown:0 };
  function wave(r, t){ var T = t%6, env = 1/(1 + Math.exp((r - T*0.34)*22)), fade = T > 5 ? 6 - T : 1, soft = 1 - 0.55*Math.exp(-r*r*14); return (0.11*Math.sin(12*r - 6*T)*Math.exp(-1.3*r)*env*soft + 0.045*Math.exp(-r*r*30)*Math.cos(6*T))*fade; }
  function pt(i, j, t){ var r = i/NR*1.15, a = j/NA*2*Math.PI, gx = r*Math.cos(a), gy = r*Math.sin(a), h = wave(r, t)*(still ? 0.6 : 1), s = 1 + 0.18*gy; return [W/2 + gx*s*W*0.42, H/2 + (gy*0.52 - h*1.25)*s*W*0.42, h]; }
  function bar(ms){ if(P0.t0 === null) P0.t0 = ms; var want = P0.at >= 100 ? 100 : P0.at + (P0.to - P0.at)*(1 - Math.exp(-(ms - P0.t0)/1000/P0.s)); if(want > P0.shown) P0.shown = P0.at >= 100 ? Math.min(100, P0.shown + 9) : want;   // it never goes back, and it only reads 100 when the app is ready
    var w = b.width - 40, v = P0.shown/100; y.clearRect(0, 0, b.width, b.height); y.globalAlpha = 1; y.fillStyle = o.bg; y.fillRect(0, 0, b.width, b.height); y.globalAlpha = 0.22; y.fillStyle = o.col; y.fillRect(20, 4, w, 10); y.globalAlpha = 1; y.fillRect(20, 4, w*v, 10); y.fillStyle = o.text; y.font = '500 24px ui-monospace, monospace'; y.textAlign = 'center'; y.fillText(Math.floor(P0.shown) + '%', b.width/2, 46); }
  function frame(ms){ if(!live()) return; var t = ms/1000*(still ? 0.4 : 1) + 0.6, P = [], Q = [], i, j; x.clearRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = o.bg; x.fillRect(0, 0, W, H); for(i = 0; i <= NR; i++){ P.push([]); for(j = 0; j < NA; j++) P[i].push(pt(i, j, t)); }
    for(i = 0; i < NR; i++) for(j = 0; j < NA; j++){ var k = (j + 1)%NA, q = [P[i][j], P[i+1][j], P[i+1][k], P[i][k]]; Q.push({ q:q, i:i, h:(q[0][2] + q[1][2])/2 }); if(!ord) dep.push(Math.sin((j + 0.5)/NA*2*Math.PI)*(i + 0.5)); }
    if(!ord) ord = dep.map(function(v, k){ return k; }).sort(function(a, b){ return dep[a] - dep[b]; }); x.fillStyle = x.strokeStyle = o.col; x.lineWidth = 1;
    ord.forEach(function(k0){ var q0 = Q[k0], q = q0.q, e = q0.i/NR < 0.7 ? 1 : Math.max(0.1, (1 - q0.i/NR)/0.3), lift = Math.max(0, q0.h)*4; x.beginPath(); x.moveTo(q[0][0], q[0][1]); for(var m = 1; m < 4; m++) x.lineTo(q[m][0], q[m][1]); x.closePath(); x.globalAlpha = Math.min(0.55, 0.12 + lift)*e; x.fill(); x.globalAlpha = Math.min(1, 0.45 + lift)*e; x.stroke(); });
    x.globalAlpha = 1; bar(ms); n++; if(report && (n === 1 || n % 10 === 0)) report(n, n === 1 ? x.getImageData(0, 0, W, H).data.some(function(v, k, a){ return Math.abs(v - a[k%4]) > 8; }) : true);
    requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  return function(m){ P0.at = m.at; P0.to = m.to; P0.s = m.s; P0.t0 = null; }; }
(function(){ var c = document.getElementById('spl-pond'), b = document.getElementById('spl-bar'), box = document.getElementById('lsd-splash'); if(!c || !b || !box) return;
  var css = getComputedStyle(c), o = { bg:getComputedStyle(box).backgroundColor, col:css.color, text:getComputedStyle(box).color, still:!!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) }, send = null, pct = 0, worker = null;
  var live = function(){ return !box.hidden && box.isConnected; }, seen = function(n, lit){ if(n >= 20) requestAnimationFrame(function(){ box.classList.add('live'); }); c.dataset.n = n; if(lit) c.dataset.lit = '1'; };
  try{ if(c.transferControlToOffscreen && window.Worker && window.requestAnimationFrame){
      var src = 'var put=null;onmessage=function(e){var d=e.data;if(d.c){put=(' + lsdPond + ')(d.c,d.b,d.o,function(){return true;},function(n,lit){postMessage({n:n,lit:lit});});}else if(put)put(d);};';
      var url = URL.createObjectURL(new Blob([src], { type:'text/javascript' })); worker = new Worker(url);
      worker.onmessage = function(e){ seen(e.data.n, e.data.lit); }; var oc = c.transferControlToOffscreen(), ob = b.transferControlToOffscreen(); worker.postMessage({ c:oc, b:ob, o:o }, [oc, ob]); c.dataset.mode = 'worker'; send = function(m){ worker.postMessage(m); }; } }
  catch(e){ worker = null; }
  if(!send){ try{ var put = lsdPond(c, b, o, live, seen); c.dataset.mode = 'page'; send = put; }catch(e){ send = function(){}; } }
  // at: where the bar is now. to: where it creeps while the next step runs. s: about how many seconds that step takes on a phone
  window.lsdSplash = { at:function(at, to, s){ if(at < pct) return; pct = at; box.dataset.pct = at; try{ send({ at:at, to:to, s:s }); }catch(e){} },
    done:function(){ if(box.dataset.done) return; this.at(100, 100, 1); box.dataset.done = '1'; setTimeout(function(){ box.classList.add('out'); setTimeout(function(){ box.hidden = true; if(worker){ worker.terminate(); worker = null; } }, 450); }, 350); } };
})();
/* v0.484 the startup screen stays until the app has settled: the page has loaded, the saved design has been read, and the app answers promptly again. It used to give up after 12 seconds, long before a phone had finished */
(function(){ var S = function(){ return window.lsdSplash; }, loaded = 0, start = Date.now(), warm = 0;
  window.addEventListener('load', function(){ loaded = Date.now(); if(S()) S().at(84, 98, 4); var calm = 0, last = Date.now();
    (function watch(){ setTimeout(function(){ var now = Date.now(), late = now - last - 200; last = now; calm = late < 200 ? calm + 1 : 0;
      var ready = window.lsdBooted && (typeof lsdLS === 'undefined' || lsdLS.ready);
      if(ready && !warm && calm >= 1){ warm = 1; calm = 0; var end = function(){ warm = 2; calm = 0; last = Date.now(); }; try{ window.lsdWarm ? window.lsdWarm().then(end, end) : end(); }catch(e){ end(); } }
      if((ready && warm === 2 && calm >= 4) || now - loaded > 45000){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ if(S()) S().done(); }); }); return; } watch(); }, 200); })(); });
  setTimeout(function(){ if(!loaded && S()) S().done(); }, 120000);   /* v3.84 never left up if the app stalls */
})();