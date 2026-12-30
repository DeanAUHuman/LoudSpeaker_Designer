
(() => { const add = (id, m, g) => docWrap(id, m && (() => '<h4>Boards of the sealed chamber (v0.474)</h4>' + m()), g && `<h4>Checks that stop a design (v0.474)</h4>${g}`);
  const box = `<p>A red line in Checks means the design cannot be built as it stands: a driver, port or terminal that runs off its panel, two cut-outs that overlap, or a part that runs into another. Its button makes the change for you. Your driver is never swapped.</p><p>Terminals on the back move to the nearest free place when a driver or port is in the way.</p>`;
  add('sealed', null, box + `<p>The front-to-back brace is left out, with a note, when the box is so shallow that its notches would leave less than one rib of wood.</p>`);
  add('ported', null, box + `<p>A slot port longer than the box is deep is a red line, and the list says it does not fit: use a round port, a shorter slot or a deeper box.</p>`);
  add('ob', null, box);
  ['th', 'fh'].forEach(id => add(id, null, `<p>If the horn does not fold inside the box, 2D edit shows <b>Make it fit</b>, which finds a box and a fold that work for the same driver.</p>`));
  add('planar', () => `<p>With a sealed back the chamber is part of the list and the 3D model: two sides, a top and bottom, and a back, at the inside depth you set.</p>`, null);
  const g = document.querySelector('#meh-guide .db'); if (g) { const d = document.createElement('div'); d.className = 'mth'; d.innerHTML = `<h4>Drivers near the mouth (v0.474)</h4><p>On a short horn a large woofer can reach through the front of the enclosure. Auto avoids that. If you place it there yourself, Checks says by how many millimetres: move its holes towards the throat, or make the horn longer.</p>`; g.insertBefore(d, g.lastElementChild); } })();
