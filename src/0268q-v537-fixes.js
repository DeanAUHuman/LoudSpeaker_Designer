/* v0.537: Maths, Guide and Hornresp Outputs sit at the very bottom of Settings, outside any section (Dean, 30 Dec) */
(() => {
  const css = document.createElement('style'); css.textContent = 'label.sys-pub.checkline input:checked{background-color:#2f7bf6!important;border-color:#2f7bf6!important;accent-color:#2f7bf6;}label.sys-pub{margin:0 0 8px;font-weight:600;color:#4c8dff;}.set-docs{display:grid;gap:8px;padding:10px 12px;}.set-docs .field{margin:0;}body:not([data-ws-step="display"]) .set-docs{display:none;}'; document.head.appendChild(css);
  const place = () => { const p = typeof flowPane === 'function' && flowPane(window.appTab); if (!p) return; let box = p.querySelector(':scope > .set-docs');
    const found = [...p.querySelectorAll('#btn-maths, #meh-btn-maths, #meh-btn-guide, button.mathsbtn[data-ovl="gmaths"], button.mathsbtn[data-ovl="gguide"], button.mathsbtn[data-ovl="hornresp"]')].filter(b => !b.closest('.set-docs'));
    if (!box) { if (!found.length) return; box = document.createElement('div'); box.className = 'set-docs'; }
    found.forEach(b => { const f = b.parentElement; box.appendChild(f.classList.contains('field') && f.children.length === 1 ? f : b); });
    if (p.lastElementChild !== box) p.appendChild(box); };
  const wa = window.wsApply; window.wsApply = function () { const r = wa.apply(this, arguments); try { place(); } catch (e) { lsdLog('settings docs', e); } return r; };
  window.lsdDocsPlace = place;
})();

/* v0.537 an arrow where the air leaves (Dean, 30 Dec): a cone on the end of each air path tube */
function lsdArrow(curve, colour){ const a = curve.getPointAt(0.97), b = curve.getPointAt(1), u = b.clone().sub(a).normalize(), h = 34, m = new THREE.Mesh(new THREE.ConeGeometry(13, h, 20), new THREE.MeshBasicMaterial({ color:colour, transparent:true, opacity:0.95 }));
  m.position.copy(b).addScaledVector(u, -h / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u); m.userData.path = true; m.userData.arrow = true; m.visible = APP.showPath !== false; return m; }

/* v0.537 rectangular waveguide: the driver row names the planar the model and sums use, or says none is picked; no Front row (Dean, 30 Dec) */
(() => {
  const css = document.createElement('style'); css.textContent = 'body.lsd-pwg #print-sidebar .fr-con{display:none!important;}'; document.head.appendChild(css);
  const on = () => FLOW.spk === 'print' && GT.print.s.shape === 'pwg', one = () => !(FLOW.ways > 1);
  // a planar picked while the shape is on is taken up; typed sizes are kept until another one is picked
  const take = s => { const n = one() ? s.drvName : GT.xo && GT.xo.s.tName; if (n && wgPlanar(n) && n !== s.wgName) { s.wgName = n; if (/pt2522/i.test(n)) Object.assign(s, { wgTW:18, wgTH:50, wgFW:89.3, wgFH:67.5, wgFT:9.4, wgHole:79 }); } };
  const co = GT.print.compute; GT.print.compute = function (s) { if (s && s.shape === 'pwg' && FLOW.spk === 'print') try { take(s); } catch (e) {} return co.apply(this, arguments); };
  const fs = window.flowSum; window.flowSum = function (tab, title) { if (on() && title === (one() ? 'Woofer' : 'Tweeter')) return { txt: GT.print.s.wgName || 'No planar: default size', full: GT.print.s.wgName || '', lib: true }; return fs.apply(this, arguments); };
  const wa = window.wsApply; window.wsApply = function () { document.body.classList.toggle('lsd-pwg', on()); return wa.apply(this, arguments); };
  const ft = window.flowTags; window.flowTags = function () { document.body.classList.toggle('lsd-pwg', on()); return ft.apply(this, arguments); };
})();
