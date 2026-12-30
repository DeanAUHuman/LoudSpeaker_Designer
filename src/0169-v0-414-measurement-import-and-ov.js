
/* v0.414: measurement import and overlay, reference systems (House Party Speaker, MJK open baffle), port leakage in the curves */
(function () {
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(lsdLS.getItem(k)); lsdLS.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // ---- read a measurement text file: REW (Freq SPL Phase), Dayton DATS (Freq Impedance Phase), FRD, ZMA, CSV ----
  function parseMeas(text, fname) {
    const head = [], rows = [];
    String(text).split(/\r?\n/).forEach(l => {
      const t = l.trim(); if (!t) return;
      if (/^[*#;]/.test(t)) { head.push(t); return; }
      const c = t.split(/[\s,;]+/).map(Number);
      if (c.length >= 2 && c.every((x, i) => i > 1 || Number.isFinite(x)) && c[0] > 0) rows.push(c); else head.push(t);
    });
    if (rows.length < 5) return { err: 'No frequency, level rows found (need at least 5).' };
    const h = head.join(' ') + ' ' + (fname || ''), z = /impedance|\bohm|dayton audio test|\.zma\b/i.test(h);
    let pts = rows.map(r => [r[0], r[1]]).filter(p => p[1] === p[1]).sort((a, b) => a[0] - b[0]);
    // many rows: average on a 1/24 octave grid so the page stays light (power average for dB, plain for ohms)
    if (pts.length > 600) { const out = [], n = 24; let k = 0;
      for (let c = pts[0][0]; c <= pts[pts.length - 1][0]; c *= Math.pow(2, 1 / n)) { let s = 0, m = 0; while (k < pts.length && pts[k][0] < c * Math.pow(2, 0.5 / n)) { if (pts[k][0] >= c * Math.pow(2, -0.5 / n)) { s += z ? pts[k][1] : Math.pow(10, pts[k][1] / 10); m++; } k++; } if (m) out.push([+c.toFixed(2), +(z ? s / m : 10 * Math.log10(s / m)).toFixed(2)]); }
      pts = out; }
    const nm = (head.map(x => (x.match(/Note:\s*(.+)$/i) || [])[1]).find(x => x && x.trim()) || (fname || 'Measurement').replace(/\.[a-z0-9]+$/i, '')).trim();
    return { name: nm.slice(0, 60), kind: z ? 'z' : 'spl', pts };
  }
  const peaks = (pts, lo, hi) => { const o = []; for (let i = 1; i < pts.length - 1; i++) if (pts[i][1] > pts[i - 1][1] && pts[i][1] >= pts[i + 1][1] && pts[i][0] >= lo && pts[i][0] <= hi && pts[i][1] > 8) o.push(pts[i]); return o; };
  const at = (pts, f) => { if (!pts.length || f < pts[0][0] || f > pts[pts.length - 1][0]) return NaN; for (let i = 1; i < pts.length; i++) if (pts[i][0] >= f) { const [a, x] = pts[i - 1], [b, y] = pts[i], t = Math.log(f / a) / Math.log(b / a || 1); return x + (y - x) * (isFinite(t) ? t : 0); } return NaN; };
  // level-matched RMS difference on a 1/6 octave grid, both curves smoothed 1/6 octave first
  function compare(model, m) {
    const sm = window.lsdSmooth, a = sm(model, 6), b = sm(m.pts, 6), lo = Math.max(m.lo || 0, a[0][0], b[0][0]), hi = Math.min(m.hi || 1e9, a[a.length - 1][0], b[b.length - 1][0]);
    if (!(hi > lo * 1.2)) return null;
    const g = []; for (let f = lo; f <= hi; f *= Math.pow(2, 1 / 6)) g.push(f);
    const d = g.map(f => at(a, f) - at(b, f)), mf = m.match || [lo, hi], idx = g.map((f, i) => i).filter(i => g[i] >= mf[0] && g[i] <= mf[1]);
    const off = (idx.length ? idx : g.map((f, i) => i)).reduce((s, i) => s + d[i], 0) / (idx.length || g.length), e = d.map(v => v - off);
    return { off, rms: Math.sqrt(e.reduce((s, v) => s + v * v, 0) / e.length), lo, hi, n: g.length };
  }
  // ---- the store: your imports (kept in this browser) and the reference measurements that come with a system ----
  const USER = store('lsd-meas') || [];
  const BUILT = [];                                      // set by the system that is open
  const HPS = {"woof":[[25.0,55.9],[25.7,56.3],[26.5,53.3],[27.3,53.1],[28.1,56.7],[28.9,55.8],[29.7,53.4],[30.6,56.0],[31.5,58.6],[32.4,58.3],[33.4,57.2],[34.3,54.8],[35.4,53.1],[36.4,54.9],[37.5,53.3],[38.6,58.0],[39.7,59.6],[40.8,60.9],[42.0,65.6],[43.3,68.1],[44.5,67.6],[45.9,67.1],[47.2,64.4],[48.6,64.2],[50.0,61.7],[51.5,64.1],[53.0,65.6],[54.5,66.6],[56.1,67.9],[57.8,69.5],[59.5,70.9],[61.2,72.7],[63.0,74.2],[64.8,75.1],[66.7,76.3],[68.7,76.9],[70.7,76.0],[72.8,74.0],[74.9,72.3],[77.1,71.3],[79.4,71.0],[81.7,70.6],[84.1,69.5],[86.6,68.2],[89.1,68.1],[91.7,69.4],[94.4,70.6],[97.2,71.2],[100.0,71.7],[102.9,71.9],[105.9,71.5],[109.1,70.7],[112.2,69.0],[115.5,68.5],[118.9,69.4],[122.4,68.5],[126.0,67.9],[129.7,70.1],[133.5,73.9],[137.4,75.0],[141.4,75.9],[145.6,77.7],[149.8,79.4],[154.2,79.1],[158.7,68.1],[163.4,71.7],[168.2,68.7],[173.1,70.7],[178.2,72.9],[183.4,70.0],[188.8,66.1],[194.3,72.3],[200.0,73.9],[205.9,73.9],[211.9,77.2],[218.1,76.4],[224.5,72.1],[231.1,73.6],[237.8,78.6],[244.8,80.2],[252.0,73.0],[259.4,77.6],[267.0,79.9],[274.8,77.7],[282.8,75.2],[291.1,77.1],[299.7,79.0],[308.4,76.1],[317.5,75.8],[326.8,79.1],[336.4,73.5],[346.2,76.6],[356.4,76.8],[366.8,73.1],[377.5,76.2],[388.6,77.7],[400.0,79.4],[430.0,75.5],[442.6,75.4],[455.6,75.4],[468.9,75.5],[482.7,75.7],[496.8,76.0],[511.4,76.3],[526.3,76.7],[541.8,77.1],[557.6,77.5],[574.0,77.9],[590.8,78.3],[608.1,78.5],[625.9,78.8],[644.3,78.9],[663.2,79.0],[682.6,79.0],[702.6,79.0],[723.2,78.9],[744.4,78.8],[766.2,78.6],[788.6,78.4],[811.7,78.1],[835.5,77.6],[860.0,76.9],[885.2,76.1],[911.1,75.6],[937.8,75.7],[965.3,76.5],[993.6,77.6],[1022.7,78.7],[1052.7,79.4],[1083.5,79.6],[1115.3,79.2],[1148.0,78.4],[1181.6,77.1],[1216.2,76.1],[1251.9,75.9],[1288.5,76.3],[1326.3,76.6],[1365.2,76.2],[1405.2,75.1],[1446.3,73.7],[1488.7,73.2]],"woofZ":[[15.0,7.26],[15.4,7.39],[15.9,7.58],[16.4,7.78],[16.8,8.01],[17.3,8.27],[17.8,8.55],[18.4,8.86],[18.9,9.21],[19.5,9.74],[20.0,10.19],[20.6,10.71],[21.2,11.47],[21.8,12.4],[22.5,13.51],[23.1,14.91],[23.8,16.71],[24.5,19.04],[25.2,22.09],[26.0,26.34],[26.7,34.74],[27.5,45.73],[28.3,51.09],[29.1,43.43],[30.0,28.75],[30.9,20.81],[31.8,16.15],[32.7,12.93],[33.7,10.66],[34.7,9.1],[35.7,8.0],[36.7,7.23],[37.8,6.71],[38.9,6.32],[40.0,6.07],[41.2,5.95],[42.4,5.93],[43.7,6.0],[44.9,6.14],[46.3,6.34],[47.6,6.6],[49.0,6.92],[50.5,7.4],[51.9,7.97],[53.5,8.67],[55.0,9.53],[56.6,10.39],[58.3,11.37],[60.0,12.76],[61.8,14.46],[63.6,16.48],[65.4,19.18],[67.3,22.82],[69.3,27.65],[71.4,35.51],[73.4,49.49],[75.6,76.35],[77.8,95.45],[80.1,75.43],[82.4,50.92],[84.9,36.45],[87.3,28.01],[89.9,22.84],[92.5,19.54],[95.2,16.86],[98.0,14.95],[100.9,13.47],[103.9,12.22],[106.9,11.22],[110.0,10.37],[113.3,9.67],[116.6,9.11],[120.0,8.61],[123.5,8.24],[127.1,7.93],[130.9,7.64],[134.7,7.46],[138.6,7.3],[142.7,7.06],[146.9,6.8],[151.2,6.7],[155.6,7.29],[160.2,6.79],[164.9,6.39],[169.7,6.28],[174.7,6.26],[179.8,6.16],[185.1,6.1],[190.5,6.1],[196.1,6.03],[201.8,6.0],[207.7,6.02],[213.8,6.04],[220.1,6.17],[226.5,7.36],[233.2,10.74],[240.0,7.13],[247.0,6.35],[254.3,6.2],[261.7,6.19],[269.4,6.2],[277.3,6.21],[285.4,6.25],[293.8,6.3],[302.4,6.35],[311.2,6.43],[320.4,6.62],[329.7,6.86],[339.4,7.23],[349.4,6.98],[359.6,6.74],[370.1,6.77],[381.0,6.83],[392.1,6.91],[403.6,6.99],[415.5,7.05],[427.6,7.11],[440.2,7.21],[453.1,7.29],[466.3,7.37],[480.0,7.48],[494.1,7.61],[508.5,7.74],[523.4,7.89],[538.8,8.15],[554.6,8.84],[570.8,10.58],[587.5,8.59],[604.8,8.29],[622.5,8.88],[640.7,8.52],[659.5,8.65],[678.8,8.69],[698.7,8.75],[719.2,8.88],[740.3,9.04],[762.0,9.2],[784.3,9.36],[807.3,9.58],[830.9,9.86],[855.3,10.19],[880.3,10.54],[906.1,10.42],[932.7,11.01],[960.0,10.96],[988.1,10.77],[1017.1,11.15],[1046.9,11.04],[1077.6,11.12],[1109.1,11.38],[1141.6,11.54],[1175.1,11.52],[1209.5,11.52],[1245.0,11.58],[1281.4,11.74],[1319.0,11.97],[1357.6,12.17],[1397.4,12.39],[1438.4,12.65],[1480.5,12.89],[1523.9,13.14],[1568.6,13.34],[1614.5,13.58],[1661.8,13.87],[1710.5,14.18],[1760.6,14.45],[1812.2,14.54],[1865.3,14.93],[1920.0,15.12],[1976.3,15.38]]};
  const BUILTIN = {
    'hps-woof': { name: 'House Party woofer, 1 m (REW, room, original port)', kind: 'spl', tab: 'ported', pts: HPS.woof, lo: 40, hi: 500, match: [150, 500], src: 'REW sweep, UMIK-1, 1 m, 10 Dec 2026: ungated below 400 Hz (so the room is in it), gated above' },
    'hps-woofz': { name: 'House Party woofer in box, DATS (original port)', kind: 'z', tab: 'ported', pts: HPS.woofZ, lo: 15, hi: 400, src: 'Dayton DATS impedance of the woofer in its box, original port' } };
  const list = () => USER.map(m => Object.assign({ user: true }, m)).concat(BUILT);
  function setBuilt(ids) { BUILT.length = 0; (ids || []).forEach(id => { const b = BUILTIN[id]; if (b) BUILT.push(Object.assign({ id, off: 0, builtin: true }, b)); }); }
  const saveUser = () => { try { store('lsd-meas', USER.map(m => ({ id: m.id, name: m.name, kind: m.kind, pts: m.pts, off: m.off, tab: m.tab, lo: m.lo, hi: m.hi }))); } catch (e) {} };
  function add(text, fname) { const p = parseMeas(text, fname); if (p.err) return p; const m = Object.assign({ id: 'u' + Date.now().toString(36), off: 0, tab: window.appTab || '*' }, p); USER.push(m); saveUser(); return m; }
  const COL = ['#e0457b', '#b36bd9', '#d9a520', '#2fb5a0'];
  window.lsdMeas = { parse: parseMeas, compare, add, list, setBuilt, BUILTIN, USER, peaks, clear() { USER.length = 0; saveUser(); } };

  // ---- put the measurements on the graphs in the full screen window ----
  const refOf = ch => { const s = ch.series.filter(x => !x.meas && !x.z && !x.beam); return s.find(x => /edges|total|system|sum/i.test(x.name)) || s[1] || s[0]; };
  function matchLevel(ch, m) { const r = refOf(ch); if (!r) return; const c = compare(r.raw || r.pts, m); if (c) m.off = c.off; }
  function overlay(body) {
    const tab = window.appTab, ms = list(); let touched = false;
    (GV.charts || []).forEach(ch => {
      ch.series = ch.series.filter(s => !s.meas); const kind = ch.id === 'resp' ? 'spl' : ch.id === 'Z' ? 'z' : null; if (!kind) return;
      const mine = ms.filter(m => m.kind === kind && (m.tab === tab || m.tab === '*')); if (!mine.length) return;
      const blk = body.querySelector(`.gv-block[data-id="${ch.id}"]`); if (!blk) return; let note = '';
      mine.forEach((m, i) => {
        if (kind === 'spl' && m.off === undefined) matchLevel(ch, m);
        if (kind === 'spl' && !m.matched) { matchLevel(ch, m); m.matched = true; }
        const o = kind === 'spl' ? (m.off || 0) : 0;
        ch.series.push({ cls: 'gv-s', name: 'Measured: ' + m.name, color: COL[i % COL.length], pts: m.pts.map(p => [p[0], p[1] + o]), meas: true, dash: '2 3' });
        const r = refOf(ch);
        if (kind === 'spl' && r) { const c = compare(r.raw || r.pts, Object.assign({}, m, { off: 0 })); if (c) note += `<div class="gv-cmp-r"><b>${esc(m.name)}</b>: level matched at ${Math.round((m.match || [c.lo, c.hi])[0])}–${Math.round((m.match || [c.lo, c.hi])[1])} Hz (${c.off.toFixed(1)} dB shift), the model differs from the measurement by ${c.rms.toFixed(1)} dB RMS over ${Math.round(c.lo)}–${Math.round(c.hi)} Hz. One measurement, one room.${m.src ? ' ' + esc(m.src) + '.' : ''}</div>`; }
        if (kind === 'z') { const mp = peaks(m.pts, m.lo || 10, m.hi || 400), rp = ch.series.find(x => !x.meas && x.z) || ch.series.find(x => !x.meas), pp = rp ? peaks(rp.pts, m.lo || 10, m.hi || 400) : [];
          note += `<div class="gv-cmp-r"><b>${esc(m.name)}</b>: impedance peaks measured ${mp.map(p => Math.round(p[0] * 10) / 10 + ' Hz (' + Math.round(p[1]) + ' Ω)').join(', ') || 'none found'}; model ${pp.map(p => Math.round(p[0] * 10) / 10 + ' Hz (' + Math.round(p[1]) + ' Ω)').join(', ') || 'none found'}.${m.src ? ' ' + esc(m.src) + '.' : ''}</div>`; }
      });
      const lg = blk.querySelector('.gv-legend');
      if (lg) { lg.innerHTML = ch.series.map(s => { const k = ch.id + '|' + s.name; return `<label class="gv-chip ${GV.hide[k] ? 'off' : ''}"><input type="checkbox" data-gvs="${esc(k)}" ${GV.hide[k] ? '' : 'checked'}><i style="background:${s.color}"></i>${esc(s.name)}</label>`; }).join('');
        lg.querySelectorAll('[data-gvs]').forEach(c => c.addEventListener('change', () => { GV.hide[c.dataset.gvs] = !c.checked; c.closest('.gv-chip').classList.toggle('off', !c.checked); gvDraw(); })); }
      let cm = blk.querySelector('.gv-cmp'); if (!cm) { cm = document.createElement('div'); cm.className = 'gv-cmp'; blk.insertBefore(cm, blk.querySelector('svg.gv-svg')); } cm.innerHTML = note; touched = true;
      if (kind === 'z' && GV.cv && GV.cv[ch.id]) { const mx = Math.max(...mine.flatMap(m => m.pts.filter(p => p[0] >= (m.lo || 10) && p[0] <= (m.hi || 1e9)).map(p => p[1]))); if (mx > GV.cv[ch.id].y1) { ch.ymax = GV.cv[ch.id].y1 = mx * 1.1; } }
    });
    if (touched) { try { gvClamp(); } catch (e) {} gvDraw(); }
    const has = !!(GV.charts || []).some(c => c.series.some(s => s.meas)), b = document.querySelector('#ovl-tools .gv-matchbtn'); if (b) b.hidden = !has;
  }
  const render0 = OVL.graph.render;
  OVL.graph.render = function (body, tools, first) {
    render0.call(this, body, tools, first);
    try {
      if (first && tools && !tools.querySelector('.gv-importbtn')) {
        const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,.frd,.zma,.csv,.dat,text/plain'; inp.hidden = true; inp.className = 'gv-importin';
        inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { const m = add(String(rd.result), f.name); const msg = m.err ? m.err : 'Added ' + m.name + ' (' + (m.kind === 'z' ? 'impedance' : 'response') + ', ' + m.pts.length + ' points)'; (GV.charts || []).forEach(c => { c.note = msg; }); OVL.graph.render(body, tools, false); const h = body.querySelector('.gv-block h4 em'); if (h) h.textContent = msg; }; rd.readAsText(f); inp.value = ''; });
        tools.appendChild(inp);
        const bi = toolBtn(tools, 'Import', () => inp.click()); bi.classList.add('gv-importbtn'); bi.title = 'Put a measurement on the graph: a REW text export, a DATS impedance file, or an FRD / ZMA file. Level is matched to the model.';
        const bm = toolBtn(tools, 'Match level', () => { (GV.charts || []).forEach(ch => { if (ch.id === 'resp') list().forEach(m => { if (m.kind === 'spl') matchLevel(ch, m); }); }); OVL.graph.render(body, tools, false); }); bm.classList.add('gv-matchbtn'); bm.hidden = true; bm.title = 'Shift the measured response so it sits on the model over the band both cover';
        const bc = toolBtn(tools, 'Clear measured', () => { window.lsdMeas.clear(); OVL.graph.render(body, tools, false); }); bc.classList.add('gv-clearbtn'); bc.title = 'Remove the measurements you imported (the ones that come with a system stay)';
      }
      overlay(body);
    } catch (e) { if (window.lsdLog) lsdLog('measurements', e); }
  };
  // a system carries its own reference measurements
  const sysApply0 = sysApply;
  sysApply = function (sys, boot) { const r = sysApply0.apply(this, arguments); try { setBuilt(sys && sys.meas); } catch (e) {} return r; };

  // ---- tests ----
  const REW = '* Measurement data measured by REW V5.31\n* Note: test woofer\n* Freq(Hz) SPL(dB) Phase(degrees)\n' + [20, 40, 80, 160, 320, 640, 1280].map((f, i) => f + ' ' + (70 + i) + ' -' + i).join('\n');
  const DATS = '* This data was exported from the Dayton Audio Test System: DATS\n*\nFreq            Impedance       Phase\n' + [10, 20, 40, 80, 160, 320].map(f => f + '\t6.5\t1').join('\n');
  tAdd('Function', 'v414.parse', 'Measurement files are read: REW text as a response, DATS and ZMA as impedance, FRD as a response, a file with no data is refused', () => {
    const bad = [], a = parseMeas(REW, 'x.txt'), b = parseMeas(DATS, 'y.txt'), c = parseMeas('100 90 0\n200 91 0\n400 92 0\n800 93 0\n1600 94 0', 'z.frd'), d = parseMeas('100 8 0\n200 9 0\n400 10 0\n800 9 0\n1600 8 0', 'z.zma'), e = parseMeas('hello\nworld', 'q.txt');
    if (a.kind !== 'spl' || a.pts.length !== 7 || a.name !== 'test woofer') bad.push('REW ' + JSON.stringify([a.kind, a.pts && a.pts.length, a.name]));
    if (b.kind !== 'z' || b.pts.length !== 6) bad.push('DATS'); if (c.kind !== 'spl' || c.pts.length !== 5) bad.push('FRD'); if (d.kind !== 'z') bad.push('ZMA'); if (!e.err) bad.push('junk not refused');
    return res(!bad.length, bad.join('; ') || 'REW, DATS, FRD and ZMA read; junk refused');
  });
  tAdd('Maths', 'v414.compare', 'The comparison shifts a measurement to the model and reports the rest: the same curve with a 6 dB offset gives 0 dB RMS, an octave-wide 3 dB ripple gives about 2.5 dB RMS', () => {
    const f = []; for (let i = 0; i <= 120; i++) f.push(40 * Math.pow(2, i / 12)); const mod = f.map(x => [x, 80]), same = f.map(x => [x, 86]), rip = f.map((x, i) => [x, 80 + (Math.floor(i / 12) % 2 ? 3 : -3)]);
    const a = compare(mod, { pts: same, lo: 100, hi: 1000, match: [100, 1000] }), b = compare(mod, { pts: rip, lo: 100, hi: 1000, match: [100, 1000] }), bad = [];
    if (Math.abs(a.rms) > 0.05 || Math.abs(a.off + 6) > 0.05) bad.push('offset ' + a.off.toFixed(2) + ' rms ' + a.rms.toFixed(2)); if (!(b.rms > 1.5 && b.rms < 3.1)) bad.push('ripple rms ' + b.rms.toFixed(2));
    return res(!bad.length, bad.join('; ') || 'offset recovered, RMS ' + b.rms.toFixed(2) + ' dB for a smoothed ripple');
  });
  tAdd('Function', 'v414.overlay', 'A measurement you import shows on the full screen response graph as a dotted curve with its own legend chip and a comparison line, and Clear measured removes it', () => {
    const keep = window.appTab, bad = [], n0 = USER.length; let was = null;
    try { window.setAppTab('ported'); was = Object.assign({}, window.lsdCurves.on); ['resp', 'gd', 'ph', 'Z', 'xc', 'pv'].forEach(k => { if (!!window.lsdCurves.on[k] !== (k === 'resp')) window.lsdCurves.toggle(k); });
      const m = add(REW, 'x.txt'); if (m.err) bad.push(m.err);
      GV.panel = document.querySelector('#ported-main .g-fp'); openOvl('graph');
      const blk = document.querySelector('#ovl-body .gv-block[data-id="resp"]'); if (!blk) bad.push('no response block');
      else { const chip = [...blk.querySelectorAll('.gv-chip')].find(c => /Measured: test woofer/.test(c.textContent)); if (!chip) bad.push('no legend chip'); if (!blk.querySelector('.gv-cmp-r')) bad.push('no comparison line'); if (!/stroke-dasharray="2 3"|stroke-dasharray:\s*2 3/.test(blk.querySelector('svg.gv-svg').innerHTML)) bad.push('measured curve not drawn dotted'); }
      const cl = document.querySelector('#ovl-tools .gv-clearbtn'); if (!cl) bad.push('no Clear measured'); else { cl.click(); if (USER.length !== 0 && n0 === 0) bad.push('clear left ' + USER.length); if (document.querySelector('#ovl-body .gv-block[data-id="resp"] .gv-chip') && [...document.querySelectorAll('#ovl-body .gv-chip')].some(c => /Measured:/.test(c.textContent))) bad.push('measured chip still there'); }
      closeOvl(); }
    finally { while (USER.length > n0) USER.pop(); saveUser(); if (was) Object.keys(was).forEach(k => { if (!!window.lsdCurves.on[k] !== !!was[k]) window.lsdCurves.toggle(k); }); if (ovlCur) closeOvl(); window.setAppTab(keep); }
    return res(!bad.length, bad.join(', ') || 'imported curve, legend chip, comparison line and Clear work', '#ovl-body');
  });
  tAdd('Maths', 'v414.ql', 'The port leakage Ql you set reaches the impedance curve: a tighter box (higher Ql) gives taller impedance peaks', () => {
    const t = GT.ported, keep = JSON.parse(JSON.stringify(t.s)), was = window.appTab, pk = q => { t.s.Ql = q; gRefresh(t); clearTimeout(t.timer); gDraw(t); const d = window.lsdCurves.data(), z = d.Z; return Math.max(...z.filter((v, i) => d.f[i] > 15 && d.f[i] < 120)); };
    let a, b; try { window.setAppTab('ported'); a = pk(7); b = pk(40); } finally { Object.assign(t.s, keep); gRefresh(t); clearTimeout(t.timer); gDraw(t); window.setAppTab(was); }
    return res(b > a * 1.1, 'peak ' + a.toFixed(1) + ' Ω at Ql 7, ' + b.toFixed(1) + ' Ω at Ql 40');
  });
  tAdd('Function', 'v414.systems', 'The reference systems open: the House Party Speaker (original port) rebuilds the real port length within 10% and its resonances within 3 Hz of the DATS file, and carries its measurements', () => {
    const bad = []; let det = ''; const keepS = JSON.parse(JSON.stringify(GT.ported.s)), keepX = JSON.parse(JSON.stringify(GT.xo.s)), was = window.appTab;
    try {
      const sy = sysAll().find(y => y.id === 'sys-hps-orig'); if (!sy) { bad.push('House Party system missing'); }
      else { sysApply(sy, true); const t = GT.ported; gRefresh(t); clearTimeout(t.timer); gDraw(t);
        const L = t.d.Lp * 10; if (Math.abs(L - 65) > 6.5) bad.push('port length ' + L.toFixed(0) + ' mm, built 65 mm');
        const d = window.lsdCurves.data(), pk = peaks(d.f.map((f, i) => [f, d.Z[i]]), 15, 400), mp = peaks(HPS.woofZ, 15, 400);
        if (pk.length < 2 || mp.length < 2) bad.push('peaks ' + pk.length + '/' + mp.length); else { [0, 1].forEach(i => { if (Math.abs(pk[i][0] - mp[i][0]) > 3) bad.push('impedance peak ' + (i + 1) + ' at ' + pk[i][0].toFixed(1) + ' Hz, measured ' + mp[i][0].toFixed(1)); }); det = 'port ' + L.toFixed(0) + ' mm; peaks ' + pk.map(p => p[0].toFixed(1)).join(' / ') + ' Hz vs measured ' + mp.map(p => p[0].toFixed(1)).join(' / '); }
        if (!BUILT.length) bad.push('no measurements attached'); }
      const mj = sysAll().find(y => y.id === 'sys-mjk-ob'); if (!mj) bad.push('MJK open baffle system missing'); else { sysApply(mj, true); if (window.appTab !== 'ob') bad.push('MJK system did not open the open baffle tab'); }
    } finally { GT.ported.s = keepS; GT.xo.s = keepX; setBuilt([]); try { gChanged(GT.ported); gChanged(GT.xo); } catch (e) {} window.setAppTab(was); }
    return res(!bad.length, bad.join('; ') || det);
  });
  tAdd('Maths', 'v414.hpsmatch', 'The ported model of the House Party woofer follows the real sweep: RMS difference at most 4 dB over 40-500 Hz once the level is matched (a room measurement, so not tighter)', () => {
    const bad = []; let det = ''; const keepS = JSON.parse(JSON.stringify(GT.ported.s)), was = window.appTab;
    try { const sy = sysAll().find(y => y.id === 'sys-hps-orig'); sysApply(sy, true); setBuilt(sy.meas); const t = GT.ported; gRefresh(t); clearTimeout(t.timer); gDraw(t);
      const p = gvParse(document.querySelector('#ported-main .g-fp')), s = p && (p.series.find(x => /edges/.test(x.name)) || p.series[1]); if (!s) bad.push('no model curve'); else { const m = BUILTIN['hps-woof'], c = compare(s.pts, m); if (!c) bad.push('no overlap'); else { det = 'RMS ' + c.rms.toFixed(1) + ' dB over ' + Math.round(c.lo) + '-' + Math.round(c.hi) + ' Hz'; if (c.rms > 4) bad.push(det); } } }
    finally { GT.ported.s = keepS; setBuilt([]); try { gChanged(GT.ported); } catch (e) {} window.setAppTab(was); }
    return res(!bad.length, bad.join('; ') || det);
  });

  ['sealed', 'ported', 'ob', 'print', 'xo'].forEach(id => { const t = GT[id]; if (!t) return;
    if (typeof t.guide === 'string') t.guide += '<h3>Measurements on the graph</h3><p>In the full screen graph window, <b>Import</b> puts a measurement on the graph: a REW text export, a Dayton DATS impedance file, or an FRD / ZMA file. It is drawn dotted, with its own legend chip, and shifted to sit on the model over the band both cover (<b>Match level</b> does it again). A line under the legend says how far the model is from the measurement (RMS dB, level matched) or, for impedance, where the peaks are. That is one measurement in one room: it does not turn the label into a verdict. <b>Clear measured</b> removes your imports. The reference systems in the Library (House Party Speaker, MJK open baffle) come with their own.</p>';
  });
  if (typeof GT.ported.maths === 'function') { const m0 = GT.ported.maths; GT.ported.maths = (d, s) => m0(d, s) + '<div class="mth"><h4>Port leakage in the curves</h4><div class="formula">R<sub>leak</sub> = Q<sub>l</sub> / (ω<sub>b</sub> C<sub>ab</sub>), in parallel with the box and the port</div><p>The Delay, Phase, Impedance, Cone travel and Port speed curves now use the Ql you set (they used a fixed 7 before). A tighter box (Ql 20–40) gives taller impedance peaks; the House Party Speaker DATS file fits Ql about 30.</p></div>'; }

  tAdd('Function', 'v414.xolink', 'On the Type step each driver shows its crossover as one link (LP_LR4, HP_LR4) with no drop-down or values; tapping it opens the Crossover step, where the parts stay', () => {
    const keepStep = WS.step, keepTab = window.appTab, bad = []; let det = '';
    try { window.setAppTab('ported'); flowSetWays(2); wsGo('type'); xoConPaint();
      const sp = flowPane('ported'), rows = [...sp.querySelectorAll('.xo-con')]; if (rows.length < 2) bad.push(rows.length + ' crossover rows');
      rows.forEach(r => { if (r.querySelector('select, input, .xo-body')) bad.push('a crossover value or drop-down is still on the Type step'); });
      const vals = rows.map(r => (r.querySelector('.xo-val') || {}).textContent); if (!vals.some(v => /^LP_/.test(v)) || !vals.some(v => /^HP_/.test(v))) bad.push('tags ' + vals.join(','));
      det = vals.join(' / '); const lk = sp.querySelector('.xo-con .xo-link'); if (!lk) bad.push('no link'); else { lk.click(); if (window.appTab !== 'xo') bad.push('the link did not open the Crossover step (' + window.appTab + ')'); }
      xoConPaint(); const xr = [...flowPane(window.appTab).querySelectorAll('.xo-con')]; if (xr.length && !xr.some(r => r.querySelector('.xo-body'))) bad.push('the Crossover step lost its parts');
    } finally { wsGo(keepStep); window.setAppTab(keepTab); }
    return res(!bad.length, bad.join('; ') || det);
  });
  tAdd('Visual', 'v414.stat', 'The readouts over the 3D view keep their text inside their boxes even when the space is squeezed', () => {
    const bad = []; const host = document.querySelector('#hud'); if (!host) return res(true, 'no readout bar on this tab');
    const had = host.style.cssText; try { host.classList.add('hud-col'); host.style.width = '90px'; host.style.maxWidth = '90px';
      host.querySelectorAll(':scope > .stat').forEach(s => { s.style.display = ''; if (!s.offsetParent) return; if (s.scrollWidth > s.clientWidth + 1) bad.push(s.textContent.trim().slice(0, 20) + ' is wider than its box'); const k = s.querySelector('.v'); if (k && getComputedStyle(k).whiteSpace !== 'nowrap') bad.push('value can wrap'); });
    } finally { host.style.cssText = had; try { hudFilter(host, window.appTab); } catch (e) {} }
    return res(!bad.length, bad.join('; ') || 'readouts stay inside their boxes', '#hud .stat');
  });
})();
