/* Duet o1 checks: Maths, Guide and Hornresp Outputs in the Library */
(() => {
  const txt = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent.replace(/\s+/g, ' ').trim(); };
  const keepOvl = () => { const c = typeof ovlCur !== 'undefined' ? ovlCur : null, L = LV.lib, sel = JSON.stringify(lsdDocs.state.sel), q = JSON.stringify(lsdDocs.state.q), o = lsdLS.getItem('lsd-docs-open');
    return () => { try { closeOvl(); } catch (e) {} LV.lib = L; lsdDocs.state.sel = JSON.parse(sel); lsdDocs.state.q = JSON.parse(q); lsdDocs.state.open = null; lsdDocs.state.paged = false; if (o === null) lsdLS.removeItem('lsd-docs-open'); else lsdLS.setItem('lsd-docs-open', o); if (c && c !== 'library' && c !== 'test') try { openOvl(c); } catch (e) {} }; };
  const tools = () => [...document.querySelectorAll('#ovl-tools button')].map(b => b.textContent.trim());
  tAdd('Structure', 'duet.o1lib', 'Library: Drivers, Systems, Maths, Guide and Hornresp Outputs are its main items, in that order, each with an icon', () => {
    const d = document.createElement('div'); d.innerHTML = typeof libSwitch === 'function' ? libSwitch() : ''; const b = [...d.querySelectorAll('[data-libsw]')], want = ['Drivers', 'Systems', 'Maths', 'Guide', 'Hornresp Outputs'];
    const got = b.map(x => x.textContent.trim()), bad = [];
    if (got.join('|') !== want.join('|')) bad.push('items: ' + (got.join(', ') || 'none')); if (b.some(x => !x.querySelector('svg'))) bad.push('an item has no icon');
    return res(!bad.length, bad.join('; ') || want.join(', ')); });
  tAdd('Function', 'duet.o1tree', 'Maths and Guide: every page of the maths and guide windows, the TL and MEH drawers and the common text is in the tree, cut at its own headings with nothing left out; a section found word for word in several places is kept once and linked from each', () => {
    const bad = []; let n = 0, sh = 0; if (typeof lsdDocs === 'undefined') return res(false, 'no Maths or Guide in the Library');
    ['maths', 'guide'].forEach(kind => { const L = lsdDocs.build(kind);
      L.books.forEach(b => { if (!b.raw) return; const mine = b.items.filter(s => !s.from && !s.shared), joined = mine.map(s => s.link ? L.byId[s.link] && L.byId[s.link].text : s.text).join(' ').replace(/\s+/g, ' ').trim();
        if (joined.replace(/\s/g, '') !== txt(b.raw).replace(/\s/g, '')) bad.push(`${kind} ${b.id}: the pages do not add up to the window's text`); n += mine.length; });
      Object.values(L.byId).forEach(s => { if (s.shared) { sh++; const from = Object.values(L.byId).filter(x => x.link === s.id && !x.from); if (from.length !== s.shared.length) bad.push(`${kind} "${s.title}": linked from ${from.length}, found in ${s.shared.length}`); }
        if (s.link && !L.byId[s.link]) bad.push(`${kind} "${s.title}": a link to nothing`); });
      const t = L.books.filter(b => b.group === 'types').map(b => b.id); ['sealed', 'ported', 'tl', 'ob', 'print', 'meh', 'fh', 'th', 'bp'].forEach(id => { if (!t.includes(id)) bad.push(kind + ': no ' + id); });
      ['xo', 'room', 'walls', 'amp', 'meas', 'common'].forEach(id => { const b = L.books.find(q => q.id === id); if (!b || !b.items.length) bad.push(kind + ': ' + id + ' is empty'); }); });
    return res(!bad.length, bad.slice(0, 6).join('; ') || `${n} pages, ${sh} kept once and linked`); });
  tAdd('Function', 'duet.o1open', 'Maths and Guide open at the speaker type in use, the search finds words in the pages, the arrow keys move and open the tree, and open branches are remembered', () => {
    const back = flowTestKeep(), all = tKeepAll(), tab = window.appTab, put = keepOvl(), bad = [];
    try { if (FLOW.spk === 'print') encMaterial('sheets');
      ['ob', 'sealed'].forEach(ty => { flowType(ty); LV.lib = 'maths'; lsdDocs.state.sel = {}; openOvl('library'); const s = lsdDocs.lib('maths').byId[lsdDocs.state.sel.maths]; if (!s || s.book !== ty) bad.push(`opened at ${s ? s.book : 'nothing'} on ${ty}`); closeOvl(); });
      LV.lib = 'maths'; openOvl('library'); const body = $('ovl-body');
 const q2 = body.querySelector('#dc-q'); q2.value = 'QB3 Keele'; q2.dispatchEvent(new Event('input')); OVL.library.render(body, $('ovl-tools'), false);
      const L = lsdDocs.lib('maths'), found = [...body.querySelectorAll('.dc-tree li:not(.dc-br)')].map(li => L.byId[li.dataset.dc]);
      if (!found.length) bad.push('the search found nothing'); if (found.some(s => { const t = s.link ? L.byId[s.link] : s; return !/qb3/i.test(t.text + s.title) || !/keele/i.test(t.text + s.title); })) bad.push('the search kept a page without the words');
      const row = body.querySelector('.dc-tree li:not(.dc-br) > .dc-row'); row.click(); if (!body.querySelector('.dc-body mark')) bad.push('the words are not marked in the page');
      const q3 = body.querySelector('#dc-q'); q3.value = 'zqxjv'; q3.dispatchEvent(new Event('input')); OVL.library.render(body, $('ovl-tools'), false); if (!/No pages match/.test(body.querySelector('.dc-tree').textContent)) bad.push('no word for an empty search');
      lsdDocs.state.q.maths = ''; lsdDocs.state.paged = false; OVL.library.render(body, $('ovl-tools'), true);   // a phone shows the list or the page: the keys work on the list
      const on = body.querySelector('.dc-tree li.on > .dc-row'), key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      if (!on) bad.push('no page picked'); else { on.focus(); key(on, 'ArrowLeft'); const book = on.parentElement.parentElement.closest('li.dc-br'); if (document.activeElement !== book.firstElementChild) bad.push('Left does not go to the branch');
        const room = () => $('ovl-body').querySelector('li[data-dc="b:room"]'), again = () => { closeOvl(); openOvl('library'); };
        let r = room(); if (r.getAttribute('aria-expanded') === 'true') { key(r.firstElementChild, 'ArrowLeft'); again(); r = room(); }
        if (r.getAttribute('aria-expanded') !== 'false') bad.push('a closed branch is not remembered');
        key(r.firstElementChild, 'ArrowRight'); if (r.getAttribute('aria-expanded') !== 'true') bad.push('Right does not open the branch');
        const nx = r.querySelector(':scope > ul .dc-row'); key(r.firstElementChild, 'ArrowDown'); if (document.activeElement !== nx) bad.push('Down does not move to the next row');
        again(); r = room(); if (r.getAttribute('aria-expanded') !== 'true') bad.push('an open branch is not remembered');
        key(r.querySelector(':scope > ul .dc-row'), 'Enter'); const s = lsdDocs.lib('maths').byId[lsdDocs.state.sel.maths]; if (!s || s.book !== 'room' || !$('ovl-body').querySelector('.dc-body').textContent.trim()) bad.push('Enter does not open the page'); }
    } catch (e) { bad.push('stopped: ' + e.message); } finally { put(); all(); back(); if (window.appTab !== tab) setAppTab(tab); }
    return res(!bad.length, bad.join('; ') || 'opens at the type, finds, marks, keys and remembers'); });
  tAdd('Function', 'duet.o1buttons', 'The maths, guide and Hornresp Outputs buttons of each tab open the same pages in the Library, from one text; the driver-only buttons of the top row show only on Drivers', () => {
    const tab = window.appTab, put = keepOvl(), bad = [], drv = ['Use', 'Use on every tab', 'Which box?', 'Export', 'New', 'Load'];
    try { ['sealed', 'ported', 'xo', 'tl', 'meh'].forEach(id => { const p = $('tab-' + id); if (!p) { bad.push('no ' + id); return; }
        [['maths', id === 'tl' ? '#btn-maths' : id === 'meh' ? '#meh-btn-maths' : '.mathsbtn[data-ovl="gmaths"]'], ['guide', id === 'meh' ? '#meh-btn-guide' : '.mathsbtn[data-ovl="gguide"]'], ['hornresp', '.mathsbtn[data-ovl="hornresp"]']].forEach(([k, sel]) => { const b = p.querySelector(sel); if (!b) { if (k !== 'hornresp' || GT[id] && GT[id].hornresp) bad.push(id + ': no ' + k + ' button'); return; }
          closeOvl(); b.click(); if (ovlCur !== 'library' || LV.lib !== k) { bad.push(`${id} ${k}: opened ${ovlCur} ${LV.lib}`); return; }
          if (k !== 'hornresp') { const s = lsdDocs.lib(k).byId[lsdDocs.state.sel[k]]; if (!s || s.book !== id) bad.push(`${id} ${k}: opened at ${s ? s.book : 'nothing'}`); }
          else { const a = document.createElement('div'); OVL.hornresp.render(a, document.createElement('div'), true); if (txt(a.innerHTML) !== txt($('ovl-body').querySelector('.dc-hr').innerHTML)) bad.push(id + ': Hornresp Outputs differ'); }
          if (tools().some(t => drv.includes(t))) bad.push(`${id} ${k}: driver buttons in the top row`); }); });
      ['systems', 'maths', 'guide', 'hornresp'].forEach(k => { closeOvl(); LV.lib = k; openOvl('library'); const t = tools().filter(x => drv.includes(x)); if (t.length) bad.push(k + ' shows ' + t.join(', ')); });
      closeOvl(); LV.lib = 'drivers'; openOvl('library'); if (!tools().includes('Use')) bad.push('Drivers lost Use');
    } catch (e) { bad.push('stopped: ' + e.message); } finally { put(); if (window.appTab !== tab) setAppTab(tab); }
    return res(!bad.length, bad.join('; ') || 'five tabs, three buttons each'); });
})();
