/* Claude Duet, list n, 30 Dec 2026. WAITING FOR DEAN'S PICK: a look to choose from the pictures, not for release as it stands.
   Section view: every solid the cut plane goes through gets a filled, hatched cut face, worked out on the CPU from its own closed mesh,
   once each time the model is drawn (never per frame). Hatch by material: wood slanted lines (the board touching it slants the other way),
   steel close lines, magnet cross-hatched, printed parts and port tubes another slant, lining dots; thin open parts (cone, surround, film)
   are a plain band. The cut edge is outlined darker. Cut faces keep their neutral colours when Panel flex paints the boards.
   Boards: lsdCut.look 'glass' (each board one piece of tinted glass: only the faces turned to you are drawn, and its own lines on its far
   side are hidden; boards and drivers behind it still show), 'today' (as v0.536: both sides drawn, every line shows through) or 'solid'.
   lsdCut.hatch 'screen' (constant spacing on screen) or 'mm' (spacing on the board). Nothing here changes a cut list, STL, DXF or any sum. */
const lsdCut = (function () {
  const C = -0.01;   // the cut lies 0.01 mm inside the kept side (x <= 0), so no vertex sits exactly on it
  const S = { look: 'glass', hatch: 'screen', caps: true, stat: null };
  const CAPS = new WeakMap(), MATS = new Set();
  let boardN = 0;
  const dark = () => document.documentElement.getAttribute('data-theme') !== 'light';
  // fill, hatch line and outline for each material, dark and light theme; angles in degrees, spacing and width in px (or mm)
  const LOOK = {
    wood:    { pat: 0, ang: 45, sp: 7, w: 1.3, d: ['#4a4438', '#c9b48c', '#050607'], l: ['#efe6d4', '#8a6a42', '#120d08'] },
    steel:   { pat: 0, ang: 45, sp: 3.2, w: 1, d: ['#3b3f46', '#b8c0cc', '#050607'], l: ['#dde1e6', '#58606b', '#0b0c0e'] },
    magnet:  { pat: 1, ang: 45, sp: 4.5, w: 1, d: ['#34373d', '#a7afba', '#050607'], l: ['#d2d6db', '#4b525b', '#0b0c0e'] },
    plastic: { pat: 0, ang: 20, sp: 5, w: 1.6, d: ['#2f4544', '#8ccfc6', '#050607'], l: ['#e3f1ee', '#3d8c82', '#0a1a18'] },
    lining:  { pat: 2, ang: 0, sp: 6, w: 2.2, d: ['#3c3642', '#bba9cc', '#050607'], l: ['#f3eef6', '#8a77a1', '#2b2433'] },
    thin:    { pat: 4, ang: 0, sp: 1, w: 1, d: ['#c9ced6', '#c9ced6', '#c9ced6'], l: ['#2a2e34', '#2a2e34', '#2a2e34'] } };
  const WOOD_ANG = [45, 135, 75, 165, 15, 105];
  // what a mesh is made of; null for what is not a solid (handles, labels, air, the flow path, the volume tint)
  const SKIP = ['boxHandles', 'boxHandle', 'edm', 'edmDim', 'ball', 'volume', 'path', 'label', 'hdlPart', 'modePlane', 'drvGizmo', 'isSectionCapMesh', 'lsdCut', 'wallmap', 'flexmap'];
  function kindOf(o, tab) {
    if (!o.isMesh || !o.geometry || !o.geometry.getAttribute('position')) return null;
    for (let p = o; p; p = p.parent) { if (p.visible === false) return null; const u = p.userData || {}; if (p.name === 'wallmap' || SKIP.some(k => u[k])) return null; }
    const u = o.userData || {}, m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (u.lining || u.stuffing) return 'lining';
    if (u.part) return u.part === 'magnet' ? 'magnet' : ['flange', 'spoke', 'plate', 'back'].includes(u.part) ? 'steel' : 'thin';
    if (u.mehDrv) return /magnet$|^cd$/.test(u.mehDrv) ? 'magnet' : 'steel';
    if (u.drvModel) return 'steel';
    if (u.hornDriver) return 'steel';
    let up = o.parent; while (up && !(up.userData && (up.userData.hornTop || up.userData.mouth))) up = up.parent;
    if (up) return up.userData.hornTop && o.geometry.type === 'CylinderGeometry' ? 'magnet' : 'plastic';   // the horn on top or in front: printed walls, the driver at its throat
    if (u.portTube || u.prtPart || u.wgHalf) return 'plastic';
    if (m && m.isMeshBasicMaterial && m.transparent && m.opacity < 0.6) return null;   // tints and air
    if (tab === 'print') { const t = window.GT && GT.print; return t && t.s && t.s.shape === 'flat' ? 'wood' : 'plastic'; }
    return 'wood';
  }
  // ---------- the cut of one mesh: closed loops and open runs in (y, z), world space ----------
  function cutOf(mesh) {
    const g = mesh.geometry, P = g.getAttribute('position'), I = g.getIndex(), n = P.count, e = mesh.matrixWorld.elements;
    const X = new Float64Array(n), Y = new Float64Array(n), Z = new Float64Array(n);
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      X[i] = e[0] * x + e[4] * y + e[8] * z + e[12] - C; Y[i] = e[1] * x + e[5] * y + e[9] * z + e[13]; Z[i] = e[2] * x + e[6] * y + e[10] * z + e[14];
      if (X[i] < lo) lo = X[i]; if (X[i] > hi) hi = X[i]; }
    if (!(lo < 0 && hi > 0)) return null;
    const seg = [], nt = I ? I.count : n;
    const pt = (a, b) => { if (X[a] > 0) { const q = a; a = b; b = q; } const t = X[a] / (X[a] - X[b]); return [Y[a] + (Y[b] - Y[a]) * t, Z[a] + (Z[b] - Z[a]) * t]; };   // always from the kept vertex, so a seam gives the same point twice
    for (let f = 0; f + 2 < nt; f += 3) { const a = I ? I.getX(f) : f, b = I ? I.getX(f + 1) : f + 1, c = I ? I.getX(f + 2) : f + 2, sa = X[a] > 0, sb = X[b] > 0, sc = X[c] > 0;
      if (sa === sb && sb === sc) continue; const q = []; if (sa !== sb) q.push(pt(a, b)); if (sb !== sc) q.push(pt(b, c)); if (sc !== sa) q.push(pt(c, a)); if (q.length === 2) seg.push(q); }
    return seg.length ? chain(seg) : null;
  }
  const KEY = p => (Math.round(p[0] * 500) + 4e6) * 8e6 + (Math.round(p[1] * 500) + 4e6);   // 0.002 mm
  function chain(seg) {
    const at = new Map(), used = new Uint8Array(seg.length), K = seg.map(s => [KEY(s[0]), KEY(s[1])]);
    K.forEach((k, i) => { if (k[0] === k[1]) { used[i] = 1; return; } k.forEach(x => { let l = at.get(x); if (!l) at.set(x, l = []); l.push(i); }); });
    const next = (key, from) => { const l = at.get(key) || []; for (const j of l) if (!used[j] && j !== from) return j; return -1; };
    const loops = [], open = [];
    for (let i = 0; i < seg.length; i++) { if (used[i]) continue; used[i] = 1;
      const L = [seg[i][0], seg[i][1]], k0 = K[i][0]; let kEnd = K[i][1], closed = false;
      for (let guard = 0; guard < 1e6; guard++) { if (kEnd === k0) { closed = true; L.pop(); break; } const j = next(kEnd, -1); if (j < 0) break; used[j] = 1; const fw = K[j][0] === kEnd; L.push(seg[j][fw ? 1 : 0]); kEnd = K[j][fw ? 1 : 0]; }
      if (!closed) { let kS = k0; for (let guard = 0; guard < 1e6; guard++) { const j = next(kS, -1); if (j < 0) break; used[j] = 1; const fw = K[j][1] === kS; L.unshift(seg[j][fw ? 0 : 1]); kS = K[j][fw ? 0 : 1]; } }
      if (closed && L.length >= 3) loops.push(L); else if (L.length >= 2) open.push(L); }
    return { loops, open };
  }
  const area = L => { let s = 0; for (let i = 0, j = L.length - 1; i < L.length; j = i++) s += (L[j][0] + L[i][0]) * (L[j][1] - L[i][1]); return s / 2; };
  const inside = (x, y, L) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[i], b = L[j]; if (((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; };
  // fill the loops (nested loops are holes); positions on the cut plane
  function fill(loops) {
    const pos = [], depth = loops.map((L, i) => loops.reduce((k, M, j) => k + (j !== i && inside(L[0][0], L[0][1], M) ? 1 : 0), 0));
    loops.forEach((L, i) => { if (depth[i] % 2 || Math.abs(area(L)) < 1e-4) return;
      const holes = loops.filter((M, j) => depth[j] === depth[i] + 1 && inside(M[0][0], M[0][1], L));
      const V = q => q.map(p => new THREE.Vector2(p[0], p[1])), all = L.concat(...holes);
      let tri = []; try { tri = THREE.ShapeUtils.triangulateShape(V(L), holes.map(V)); } catch (e) { tri = []; }
      tri.forEach(t => t.forEach(k => pos.push(C, all[k][0], all[k][1]))); });
    return pos;
  }
  // a thin open part: a band 2 mm wide along its cut
  function band(open, w) {
    const pos = [];
    open.forEach(L => { for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], dy = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dy, dz); if (l < 1e-6) continue; const ny = -dz / l * w / 2, nz = dy / l * w / 2;
      pos.push(C, a[0] - ny, a[1] - nz, C, b[0] - ny, b[1] - nz, C, b[0] + ny, b[1] + nz, C, a[0] - ny, a[1] - nz, C, b[0] + ny, b[1] + nz, C, a[0] + ny, a[1] + nz); } });
    return pos;
  }
  // ---------- the hatch ----------
  const VS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }';
  const FS = `uniform vec3 uFill; uniform vec3 uInk; uniform float uAng; uniform float uSp; uniform float uW; uniform float uPat; uniform float uMM; uniform float uDpr; varying vec3 vW;
float ln(vec2 p, float a, float sp, float w){ float u = dot(p, vec2(cos(a), sin(a))); float aa = max(fwidth(u), 1e-4); float f = abs(fract(u/sp + 0.5) - 0.5)*sp; return 1.0 - smoothstep(0.5*w - 0.5*aa, 0.5*w + 0.5*aa, f); }
void main(){ vec2 p = uMM > 0.5 ? vec2(-vW.z, vW.y) : gl_FragCoord.xy/uDpr; float a = radians(uAng), k = 0.0;
  if(uPat < 0.5) k = ln(p, a, uSp, uW);
  else if(uPat < 1.5) k = max(ln(p, a, uSp, uW), ln(p, a + 1.5707963, uSp, uW));
  else if(uPat < 2.5){ vec2 q = p/uSp; q.x += 0.5*floor(mod(q.y, 2.0)); vec2 c = (fract(q) - 0.5)*uSp; float aa = max(fwidth(p.x), 1e-4); k = 1.0 - smoothstep(0.5*uW - aa, 0.5*uW + aa, length(c)); }
  else if(uPat < 3.5){ float v = dot(p, vec2(-sin(a), cos(a))); k = ln(p + vec2(cos(a), sin(a))*sin(v/uSp*2.0)*uSp*0.25, a, uSp, uW); }
  else k = 1.0;
  gl_FragColor = vec4(mix(uFill, uInk, k), 1.0); }`;
  const hex = h => new THREE.Color(h);
  function hatchMat(kind, ang) {
    const L = LOOK[kind], c = dark() ? L.d : L.l, mm = S.hatch === 'mm';
    const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      uniforms: { uFill: { value: hex(c[0]) }, uInk: { value: hex(c[1]) }, uAng: { value: ang == null ? L.ang : ang }, uSp: { value: mm ? L.sp * 0.9 : L.sp }, uW: { value: mm ? L.w * 0.7 : L.w }, uPat: { value: L.pat }, uMM: { value: mm ? 1 : 0 }, uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) } } });
    m.extensions.derivatives = true; m.userData.lsdKind = kind; MATS.add(m); return m;
  }
  function inkMat(kind) { const L = LOOK[kind], m = new THREE.LineBasicMaterial({ color: hex((dark() ? L.d : L.l)[2]) }); m.userData.lsdKind = kind; m.userData.lsdInk = true; MATS.add(m); return m; }
  function retheme() { MATS.forEach(m => { const k = m.userData.lsdKind, L = LOOK[k]; if (!L) return; const c = dark() ? L.d : L.l; if (m.userData.lsdInk) m.color.set(c[2]); else { m.uniforms.uFill.value.set(c[0]); m.uniforms.uInk.value.set(c[1]); } });
    try { if (window.lsdNeedDraw && lsdNeedDraw.touch) lsdNeedDraw.touch(); } catch (e) {} }
  // ---------- which boards touch, so neighbours slant opposite ways ----------
  function segDist(a, b, c, d) { const f = (p, q, r) => { const dx = r[0] - q[0], dy = r[1] - q[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / l)) : 0; return Math.hypot(p[0] - q[0] - t * dx, p[1] - q[1] - t * dy); }; return Math.min(f(a, c, d), f(b, c, d), f(c, a, b), f(d, a, b)); }
  function touch(A, B, tol) {
    if (A.box[0] > B.box[2] + tol || B.box[0] > A.box[2] + tol || A.box[1] > B.box[3] + tol || B.box[1] > A.box[3] + tol) return false;
    for (const L of A.loops) for (const M of B.loops) for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length];
      for (let j = 0; j < M.length; j++) if (segDist(a, b, M[j], M[(j + 1) % M.length]) <= tol) return true; }
    return false;
  }
  function colourWood(W) {
    const N = W.length, adj = W.map(() => []);
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (W[i].board !== W[j].board && touch(W[i], W[j], 0.6)) { adj[i].push(j); adj[j].push(i); }
    const col = new Array(N).fill(-1), byBoard = new Map();
    W.map((w, i) => i).sort((a, b) => adj[b].length - adj[a].length || W[b].area - W[a].area).forEach(i => {
      const same = byBoard.get(W[i].board); if (same != null) { col[i] = same; return; }
      const taken = new Set(adj[i].map(j => col[j])); let c = 0; while (taken.has(c) && c < WOOD_ANG.length - 1) c++; col[i] = c; byBoard.set(W[i].board, c); });
    return col.map(c => WOOD_ANG[c]);
  }
  // ---------- boards as one piece of tinted glass ----------
  function volumeOf(g) { const P = g.getAttribute('position'), I = g.getIndex(), n = I ? I.count : P.count; let v = 0;
    for (let f = 0; f + 2 < n; f += 3) { const a = I ? I.getX(f) : f, b = I ? I.getX(f + 1) : f + 1, c = I ? I.getX(f + 2) : f + 2;
      v += P.getX(a) * (P.getY(b) * P.getZ(c) - P.getZ(b) * P.getY(c)) - P.getY(a) * (P.getX(b) * P.getZ(c) - P.getZ(b) * P.getX(c)) + P.getZ(a) * (P.getX(b) * P.getY(c) - P.getY(b) * P.getX(c)); }
    return v / 6; }
  // one number per corner (0.02 mm), so seams of a non-indexed mesh meet; corners of the drawn lines get the same numbers
  function corners(P, box) { const n = P.count, id = new Int32Array(n), M = new Map(), lx = box.min.x, ly = box.min.y, lz = box.min.z, q = v => Math.round(v * 50);
    for (let i = 0; i < n; i++) { const k = (q(P.getX(i) - lx) * 131072 + q(P.getY(i) - ly)) * 131072 + q(P.getZ(i) - lz); let j = M.get(k); if (j === undefined) M.set(k, j = M.size); id[i] = j; }
    return { id, M, key: (x, y, z) => M.get((q(x - lx) * 131072 + q(y - ly)) * 131072 + q(z - lz)) }; }
  // the two faces each drawn line runs between, so a line whose faces are both turned away can be left out
  function edgeFaces(line, mesh, sign) {
    const g = mesh.geometry, P = g.getAttribute('position'), I = g.getIndex(), n = I ? I.count : P.count; if (!g.boundingBox) g.computeBoundingBox();
    const box = g.boundingBox.clone().expandByScalar(1), Q = corners(P, box), N = Q.M.size + 1, E = new Map();
    for (let f = 0; f + 2 < n; f += 3) { const a = I ? I.getX(f) : f, b = I ? I.getX(f + 1) : f + 1, c = I ? I.getX(f + 2) : f + 2;
      const ux = P.getX(b) - P.getX(a), uy = P.getY(b) - P.getY(a), uz = P.getZ(b) - P.getZ(a), wx = P.getX(c) - P.getX(a), wy = P.getY(c) - P.getY(a), wz = P.getZ(c) - P.getZ(a);
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) continue; nx *= sign / l; ny *= sign / l; nz *= sign / l;
      const v = [Q.id[a], Q.id[b], Q.id[c]];
      for (let k = 0; k < 3; k++) { const p = v[k], r = v[(k + 1) % 3], kk = p < r ? p * N + r : r * N + p; let L = E.get(kk); if (!L) E.set(kk, L = []); if (L.length < 2 && !L.some(m => Math.abs(m[0] - nx) + Math.abs(m[1] - ny) + Math.abs(m[2] - nz) < 1e-3)) L.push([nx, ny, nz]); } }
    const lg = line.geometry, LP = lg.getAttribute('position'), c = LP.count, A = new Float32Array(3 * c), B = new Float32Array(3 * c);
    let hid = 0;
    for (let i = 0; i + 1 < c; i += 2) { const p = Q.key(LP.getX(i), LP.getY(i), LP.getZ(i)), r = Q.key(LP.getX(i + 1), LP.getY(i + 1), LP.getZ(i + 1)); if (p === undefined || r === undefined) continue;
      const L = E.get(p < r ? p * N + r : r * N + p);
      if (!L || L.length < 2) continue;   // a line of one face, or one that is not a mesh edge: always drawn
      hid++; for (const j of [i, i + 1]) { A.set(L[0], 3 * j); B.set(L[1], 3 * j); } }
    lg.setAttribute('lsdN1', new THREE.BufferAttribute(A, 3)); lg.setAttribute('lsdN2', new THREE.BufferAttribute(B, 3));
    return hid;
  }
  function backLinesOff(mat) {
    if (mat.userData.lsdBack) return; mat.userData.lsdBack = true;
    mat.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute vec3 lsdN1;\nattribute vec3 lsdN2;\nvarying float lsdHide;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  { vec3 e = -mvPosition.xyz; float h1 = dot(lsdN1, lsdN1) > 0.5 ? dot(normalMatrix*lsdN1, e) : 1.0; float h2 = dot(lsdN2, lsdN2) > 0.5 ? dot(normalMatrix*lsdN2, e) : 1.0; lsdHide = (h1 < 0.0 && h2 < 0.0) ? 1.0 : 0.0; }`);
      sh.fragmentShader = 'varying float lsdHide;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if(lsdHide > 0.5) discard;'); };
    mat.customProgramCacheKey = () => 'lsdBackLinesOff'; mat.needsUpdate = true;
  }
  function boardLook(root, tab) {
    if (S.look === 'today') return { boards: 0, lines: 0 };
    const boards = [], st = { boards: 0, lines: 0, open: 0 };
    root.traverse(o => { if (kindOf(o, tab) !== 'wood' && !(tab === 'print' && kindOf(o, tab) === 'plastic')) return; const m = o.material; if (!m || Array.isArray(m) || !m.transparent || !(m.opacity < 1)) return; boards.push(o); });
    const bySide = new Map();
    boards.forEach(o => { const v = volumeOf(o.geometry); if (Math.abs(v) < 1) { st.open++; return; } o.userData.lsdSign = v > 0 ? 1 : -1; const k = o.material.uuid; let l = bySide.get(k); if (!l) bySide.set(k, l = []); l.push(o); });
    bySide.forEach(l => { const m = l[0].material, pos = l.filter(o => o.userData.lsdSign > 0).length, main = pos >= l.length - pos ? 1 : -1;
      const set = (mt, sg) => { mt.side = sg > 0 ? THREE.FrontSide : THREE.BackSide; if (S.look === 'solid') { mt.opacity = 1; mt.transparent = false; mt.depthWrite = true; } mt.needsUpdate = true; };
      set(m, main); let other = null; l.forEach(o => { st.boards++; if (o.userData.lsdSign !== main) { if (!other) { other = m.clone(); set(other, -main); } o.material = other; } }); });
    // the lines of each board: a sibling drawn at the same place (gEdges) or a child (addEdgeLines)
    const owner = new Map(); boards.forEach(o => { if (o.userData.lsdSign) owner.set(o, o); });
    root.traverse(L => { if (!L.isLineSegments || !L.material || !L.material.isLineBasicMaterial) return; let m = null;
      if (L.parent && owner.has(L.parent)) m = L.parent;
      else if (L.parent) { const k = L.parent.children.indexOf(L); for (let j = k - 1; j >= 0 && j >= k - 2; j--) { const c = L.parent.children[j]; if (owner.has(c) && c.position.distanceTo(L.position) < 1e-6 && c.quaternion.angleTo(L.quaternion) < 1e-6) { m = c; break; } } }
      if (!m) return; const sg = L.parent === m ? 1 : 1; if (edgeFaces(L, m, m.userData.lsdSign * sg)) { if (S.look === 'solid') { L.material.opacity = 1; } backLinesOff(L.material); st.lines++; } });
    return st;
  }
  // ---------- build the cut faces of a model ----------
  function clear(scene) { const g = CAPS.get(scene); if (!g) return; scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { MATS.delete(o.material); o.material.dispose(); } }); CAPS.delete(scene); }
  function apply(scene, root, on, tab) {
    if (!scene || !root) return; const t0 = performance.now(); clear(scene); root.updateMatrixWorld(true);
    const st = boardLook(root, tab); st.tab = tab; st.caps = 0; st.notClosed = [];
    if (on && S.caps) {
      const G = new THREE.Group(); G.userData.lsdCut = true; G.name = 'lsdCutFaces'; const W = [], other = [];
      root.traverse(o => { const k = kindOf(o, tab); if (!k) return; const r = cutOf(o); if (!r) return;
        if (r.open.length) st.notClosed.push((o.userData.part || o.userData.mehDrv || (o.userData.hornBody ? 'horn on top' : '') || k) + (o.geometry.type ? ' (' + o.geometry.type.replace('Geometry', '') + ')' : ''));
        const it = { o, kind: k, loops: r.loops, open: r.open, board: o.userData.lsdBoard || o.uuid };
        if (r.loops.length) { let a = [Infinity, Infinity, -Infinity, -Infinity]; r.loops.forEach(L => L.forEach(p => { a = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])]; })); it.box = a; it.area = r.loops.reduce((s, L) => s + Math.abs(area(L)), 0); }
        (k === 'wood' && r.loops.length ? W : other).push(it); });
      const ang = colourWood(W), mk = (pos, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = new THREE.Mesh(g, mat); m.raycast = () => {}; m.userData.lsdCut = true; G.add(m); return m; };
      const line = (loops, kind) => { const p = []; loops.forEach(L => L.forEach((a, i) => { const b = L[(i + 1) % L.length]; p.push(C, a[0], a[1], C, b[0], b[1]); })); if (!p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const l = new THREE.LineSegments(g, inkMat(kind)); l.raycast = () => {}; l.userData.lsdCut = true; G.add(l); };
      W.concat(other).forEach(it => { const k = it.kind, a = k === 'wood' ? ang[W.indexOf(it)] : null;
        if (it.loops.length) { const pos = fill(it.loops); if (pos.length) { mk(pos, hatchMat(k, a)).userData.lsdBoard = it.board; st.caps++; } line(it.loops, k); }
        if (it.open.length) { const pos = band(it.open, k === 'thin' ? 2 : 2.5); if (pos.length) { mk(pos, hatchMat('thin')); st.caps++; } } });
      scene.add(G); CAPS.set(scene, G);
    }
    st.ms = performance.now() - t0; S.stat = st; return st;
  }
  return { S, apply, clear, retheme, kindOf, cutOf, LOOK, set(k, v) { S[k] = v; try { const t = GT[window.appTab]; if (t && t.group && !t.schematic) gDraw(t); else if (window.appTab === 'meh') mehRefresh(); } catch (e) {} },
    board: () => ++boardN };
})();
// the hooks: after the app sets its clipping plane, the cut faces and the board look follow
(function () {
  const ga = gApplySection; gApplySection = function (t) { const r = ga.apply(this, arguments); try { if (t && t.group && t.scene) lsdCut.apply(t.scene, t.group, !!t.section, t.id); } catch (e) { try { lsdLog('cut faces', e); } catch (er) {} } return r; };
  if (typeof mehApplySection === 'function') { const ma = mehApplySection; mehApplySection = function () { const r = ma.apply(this, arguments); try { if (mScene && mGroup) lsdCut.apply(mScene, mGroup, !!mehSection, 'meh'); } catch (e) { try { lsdLog('cut faces', e); } catch (er) {} } return r; }; }
  // layers of one board (a recess is drawn as a thin layer) are one board: the same hatch
  const gh = gHoled; gHoled = function () { const ms = gh.apply(this, arguments), id = 'b' + lsdCut.board(); (ms || []).forEach(m => { m.userData.lsdBoard = id; }); return ms; };
  const at = applyTheme; applyTheme = function () { const r = at.apply(this, arguments); try { lsdCut.retheme(); } catch (e) {} return r; };
})();
