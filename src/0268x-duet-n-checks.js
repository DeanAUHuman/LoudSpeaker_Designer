/* checks written by Claude Duet, 30 Dec 2026, for list n (solid hatched cut faces in the section view, boards as tinted glass). WAITING FOR DEAN'S PICK. */
(() => {
  const on = fn => { const back = flowTestKeep(), all = tKeepAll(), tab = window.appTab, look = Object.assign({}, lsdCut.S), sect = {}, bad = []; let say = '';
    Object.keys(GT).forEach(k => { sect[k] = GT[k].section; });
    try { say = fn(bad) || ''; } catch (e) { bad.push('stopped: ' + e.message); }
    finally { Object.assign(lsdCut.S, look); Object.keys(sect).forEach(k => { GT[k].section = sect[k]; }); back(); all(); setAppTab(tab); }
    return res(!bad.length, bad.join('; ') || say); };
  const open = (sys, tab) => { if (sys) sysApply(sysAll().find(q => q.id === sys), true); const id = tab || FLOW.spk; setAppTab(id); const t = GT[id]; gRefresh(t); clearTimeout(t.timer); return t; };
  const cut = (t, v) => { t.section = v; gDraw(t); return t.scene.getObjectByName('lsdCutFaces'); };
  const faces = G => G ? G.children.filter(m => m.isMesh) : [];
  // the boards the plane goes through, straight from the drawn meshes (not from lsdCut's own list)
  const crossing = t => { const L = []; t.group.updateMatrixWorld(true); t.group.traverse(o => { if (lsdCut.kindOf(o, t.id) !== 'wood') return; const b = new THREE.Box3().setFromObject(o); if (b.min.x < -0.5 && b.max.x > 0.5) L.push(o); }); return L; };

  tAdd('Visual', 'duet.cutfaces', 'Section view: every board, the magnet and the driver plates the cut goes through get a filled cut face (SS15 with the Delta 15LFA, a ported box, a Free shape)', () => on(bad => {
    const say = [];
    [['sys-ss15-delta', 'th'], ['sys-hps-now', 'ported'], [null, 'print']].forEach(([sys, id]) => { const t = open(sys, id), G = cut(t, true), F = faces(G), st = lsdCut.S.stat;
      if (!G) { bad.push(id + ': no cut faces'); return; }
      const want = id === 'print' ? 0 : crossing(t).length, wood = F.filter(m => m.material.userData.lsdKind === 'wood').length; if (wood < want) bad.push(`${id}: ${wood} board faces for ${want} boards the cut goes through`);
      ['magnet', 'steel'].forEach(k => { if (!F.some(m => m.material.userData.lsdKind === k)) bad.push(id + ': no ' + k + ' cut face'); });
      if (id === 'print' && !F.some(m => m.material.userData.lsdKind === 'plastic')) bad.push('print: the printed wall has no cut face');
      F.forEach(m => { const p = m.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) + 0.01) > 1e-6) { bad.push(id + ': a cut face is off the cut'); break; } });
      (st.notClosed || []).forEach(n => { if (!/surround|cone|cap|former|spider|ring|horn on top/.test(n)) bad.push(id + ': ' + n + ' is not closed'); });
      if (cut(t, false)) bad.push(id + ': cut faces stay with the section off');
      say.push(`${id} ${F.length} faces`); });
    return say.join(', '); }));

  tAdd('Visual', 'duet.cutsides', 'Section view: two boards that touch never get the same hatch slant (SS15, ported, sealed)', () => on(bad => {
    let pairs = 0;
    [['sys-ss15-delta', 'th'], ['sys-hps-now', 'ported'], [null, 'sealed']].forEach(([sys, id]) => { const t = open(sys, id), G = cut(t, true), K = G ? G.children : [], F = [];
      K.forEach((m, i) => { const l = K[i + 1]; if (m.isMesh && m.material.userData.lsdKind === 'wood' && l && l.isLineSegments) F.push([m, l]); });
      const segs = l => { const p = l.geometry.getAttribute('position'), a = []; for (let i = 0; i + 1 < p.count; i += 2) a.push([p.getY(i), p.getZ(i), p.getY(i + 1), p.getZ(i + 1)]); return a; };
      const d = (x, y, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], L = dx * dx + dy * dy, u = L ? Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / L)) : 0; return Math.hypot(x - s[0] - u * dx, y - s[1] - u * dy); };
      const S = F.map(([, l]) => segs(l)), touch = (A, B) => A.some(a => B.some(b => d(a[0], a[1], b) < 0.05 || d(a[2], a[3], b) < 0.05)) || B.some(b => A.some(a => d(b[0], b[1], a) < 0.05));
      for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { if (F[i][0].userData.lsdBoard === F[j][0].userData.lsdBoard || !touch(S[i], S[j])) continue; const u = F[i][0].material.uniforms.uAng.value, v = F[j][0].material.uniforms.uAng.value;
        pairs++; if (u === v) bad.push(`${id}: two touching boards both at ${u}°`); } });
    if (!pairs) bad.push('no touching boards found, so the check proves nothing');
    return pairs + ' touching pairs, all slanted apart'; }));

  tAdd('Function', 'duet.cutsums', 'The cut faces and the board look change no cut list, sum or print file: the same with the section and look on and off', () => on(bad => {
    const snap = t => JSON.stringify([t.cut(t.d, t.s), t.d && [t.d.Vb, t.d.Vnet, t.d.f3, t.d.fb, t.d.L, t.d.ok]]);
    [['sys-ss15-delta', 'th'], ['sys-hps-now', 'ported'], [null, 'print']].forEach(([sys, id]) => { const t = open(sys, id); lsdCut.S.look = 'today'; cut(t, false); const a = snap(t);
      lsdCut.S.look = 'glass'; cut(t, true); gRefresh(t); clearTimeout(t.timer); const b = snap(t); if (a !== b) bad.push(id + ': the cut list or sums moved'); });
    const t = open(null, 'print'); let n = 0; t.group.traverse(o => { if (o.isMesh) n += o.geometry.getAttribute('position').count; }); cut(t, true); let m = 0; t.group.traverse(o => { if (o.isMesh) m += o.geometry.getAttribute('position').count; }); if (n !== m) bad.push('the cut faces were put into the model itself');
    return 'cut lists and sums unchanged'; }));

  tAdd('Visual', 'duet.glass', 'Glass look: each closed board draws only its faces turned to you, and its own lines on its far side are left out; today\'s look draws both sides as before', () => on(bad => {
    const t = open('sys-ss15-delta', 'th'); lsdCut.S.look = 'glass'; cut(t, true); let n = 0, l = 0;
    t.group.traverse(o => { if (lsdCut.kindOf(o, 'th') !== 'wood' || !o.material.transparent) return; n++; if (o.material.side === THREE.DoubleSide) bad.push('a board still draws both sides'); });
    t.group.traverse(o => { if (o.isLineSegments && o.geometry.getAttribute('lsdN1')) l++; });
    if (!n) bad.push('no boards'); if (l < n) bad.push(`${l} line sets know their faces, of ${n} boards`);
    lsdCut.S.look = 'today'; gDraw(t); t.group.traverse(o => { if (lsdCut.kindOf(o, 'th') === 'wood' && o.material.transparent && o.material.side !== THREE.DoubleSide) bad.push('today\'s look changed'); });
    return `${n} boards, ${l} line sets`; }));

  tAdd('Visual', 'duet.cutmeh', 'Multi-entry horn: the section view has filled cut faces on the horn walls and the drivers', () => on(bad => {
    const was = mehSection; setAppTab('meh'); try { if (!mehSection) $('meh-btn-section').click(); const G = mScene.getObjectByName('lsdCutFaces'), F = faces(G);
      if (!F.some(m => m.material.userData.lsdKind === 'wood')) bad.push('no wall cut faces'); if (!F.some(m => /steel|magnet/.test(m.material.userData.lsdKind))) bad.push('no driver cut faces');
      return F.length + ' faces'; } finally { if (mehSection !== was) $('meh-btn-section').click(); } }));

  tAdd('Visual', 'duet.cuttheme', 'Cut faces follow the theme: light and dark give different fills, and switching back restores them', () => on(bad => {
    const t = open('sys-ss15-delta', 'th'), F = faces(cut(t, true)), m = F.find(x => x.material.userData.lsdKind === 'wood'); if (!m) return bad.push('no face');
    const o = lsdDark, a = m.material.uniforms.uFill.value.getHex(); applyTheme(!o); const b = m.material.uniforms.uFill.value.getHex(); applyTheme(o); const c = m.material.uniforms.uFill.value.getHex();
    if (a === b) bad.push('the theme did not change the fill'); if (a !== c) bad.push('switching back did not restore it'); return a.toString(16) + ' / ' + b.toString(16); }));
})();
