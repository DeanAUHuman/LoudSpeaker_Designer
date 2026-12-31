/* Duet 30e job 11: a port placed by the app (Port height 0) goes to 22% of the box height or under the lowest woofer, and does not look at the tweeter.
   When a driver moves or two drivers change places, that port can land on a big tweeter now lower down (a 120 mm faceplate over the port by 0.7 mm).
   If a driver move would put the app-placed front port over a part where it was clear before, the port stays where it was (its place is written in, as a pulled port's is). */
(() => {
  const A = window.lsdApart, d1 = window.posDragTo;
  const onP = L => L.some(o => o.ra === 'p' || o.rb === 'p');
  window.posDragTo = function (id, r, x, y) {
    const t = id === 'ported' ? GT[id] : null, s = t && t.s, auto = !!(t && r !== 'p' && t.d && t.d.box && !t.d.slot && !t.d.pr && !(s.ptY > 0) && (s.ptFace || 'front') === 'front' && s.pType !== 'slot');
    let p0 = null, was = true; if (auto) { try { p0 = A.centre(id, 'p'); was = onP(A.over(id)); } catch (e) { p0 = null; } }
    const out = d1.apply(this, arguments);
    if (p0 && !was) { try { if (onP(A.over(id, s, t.compute(s)))) { A.write(id, s, 'p', p0[0], p0[1]); gRefresh(t); gDraw(t); } } catch (e) { lsdLog('port after a driver move', e); } }
    return out; };
})();
