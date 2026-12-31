/* check written by Claude Duet, 30 Dec 2026 (AUDIO queue 30f): v534.home must not depend on the checks run before it */
(() => {
const HOME = TESTS.find(t => t.id === 'v534.home');   // kept here, so the check also runs when the list is narrowed to it
tAdd('Visual', 'duet.homeorder', 'Home passes its own check also when an earlier check left the views on Home (as v475.camera does by pressing Home on the horn)', () => {
  const T = HOME, tab = window.appTab, ids = ['ported', 'tl', 'meh'], bad = [];
  if (!T) return res(false, 'no v534.home');
  try { ids.forEach(id => { flowType(id); setAppTab(id); if (lsdLens.ctx(id)) lsdStrip.look(id, 'home'); }); if (!ids.some(id => lsdLens.flat(id))) bad.push('no view was left on Home, so this proves nothing');
    const r = T.fn(); if (!r || r.s !== 'pass') bad.push('v534.home: ' + (r && r.d));
  } catch (e) { bad.push(e.message); }
  finally { ids.forEach(id => { if (lsdLens.ctx(id)) { setAppTab(id); lsdStrip.look(id, 'front'); } }); try { setAppTab(tab); } catch (e) {} }
  return res(!bad.length, bad.join('; ') || 'passes from Home on ' + ids.join(', '));
});
})();
