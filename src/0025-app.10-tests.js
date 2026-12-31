    'Renamed LOUDSPEAKER DESIGNER; the Transmission Line designer became its own tab.',
    'New MULTI ENTRY HORNS tab built from Danley patent US8284976B2, the SynTripP build thread and Danley SH designs, simulated with representative drivers.' ]},
  { v:'1.22', date:'before 2026-09-28', req:WHO_REQ, by:WHO_BUILT, items:[
    'Transmission Line Builder: folded-lane TL sizing, stuffing model, dimension locks, cut list, maths panel and 3D view cube. (Earlier version history was not recorded in the app.)' ]},
];
OVL.changelog = { title:'Changelog', live:false, render(body, tools, first){
  if(first) toolBtn(tools, 'Copy as text', b=> lsdCopy(CHANGELOG.map(c=>`v${c.v} (${c.date}) -- requested by ${c.req}, built by ${c.by}\n`+c.items.map(i=>'  - '+i).join('\n')).join('\n\n'), b));
  body.innerHTML = '' +
    CHANGELOG.map(c=>`<div class="cl-ver"><h4>v${escH(c.v)} <span class="meta">${escH(c.date)} &middot; requested by ${escH(c.req)} &middot; built by ${escH(c.by)}</span></h4><ul>${c.items.map(i=>'<li>'+escH(i)+'</li>').join('')}</ul></div>`).join('');
}};

// ---------------- LICENSE ----------------
OVL.license = { title:'License & notices', live:false, render(body){
  body.innerHTML = `<div class="lic">
  <h4>Loudspeaker Designer</h4>
  <p>Copyright &copy; 2026 Dean Hawes. Written with the help of Claude (Anthropic).</p>
  <p>Loudspeaker Designer is <b>free software</b>: you can redistribute it and/or modify it under the terms of the <b>GNU General Public License</b> as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.</p>
  <p>It is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.</p>
  <p><a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener">GNU GPL version 3</a> &middot; <a href="https://github.com/DeanAUHuman/LoudSpeaker_Designer" target="_blank" rel="noopener">Source code on GitHub</a> (ideas, bug reports and pull requests welcome)</p>
  <h4>Open-source components used</h4>
  <ul>
    <li><b>three.js r128</b> and its <b>OrbitControls</b> example (3D view), loaded from the jsDelivr CDN &mdash; MIT License, Copyright &copy; 2010&ndash;2021 three.js authors. <a href="https://github.com/mrdoob/three.js/blob/r128/LICENSE" target="_blank" rel="noopener">three.js licence</a></li>
    <li><b>IBM Plex Sans</b> and <b>IBM Plex Mono</b> fonts, loaded from Google Fonts &mdash; SIL Open Font License 1.1, Copyright &copy; IBM Corp. <a href="https://github.com/IBM/plex/blob/master/LICENSE.txt" target="_blank" rel="noopener">IBM Plex licence</a></li>
  </ul>
  <pre>The MIT License

Copyright © 2010-2021 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</pre>
  <h4>Design methods and references</h4>
  <ul>
    <li>Transmission-line sizing after Bailey / King transmission-line design practice.</li>
    <li>Multi-entry horn rules after Danley, <a href="https://patents.google.com/patent/US8284976B2/en" target="_blank" rel="noopener">US8284976B2</a>; pattern control after Keele. Building a design that uses a patented method may need a licence from the patent holder while the patent is in force.</li>
    <li>Driver data imported into the Library stays the property of its publisher and manufacturer. Check each site's terms before importing, and use it for your own design work.</li>
    <li>Danley, Synergy, Unity, SynTripP and every driver brand or model name mentioned are trademarks of their owners and are used only to identify the design or product. No endorsement is implied.</li>
  </ul>
  <h4>Disclaimers</h4>
  <ul>
    <li><b>Not engineering advice.</b> Every figure is a simplified model for comparing ideas. It leaves out enclosure diffraction, driver inductance, room effects and real driver data. Measure what you build, and verify dimensions before you cut.</li>
    <li><b>No warranty.</b> The app is provided "as is". The author accepts no liability for losses, damaged drivers or materials, or injury arising from its use.</li>
    <li><b>Hearing.</b> Horn and pro-audio systems can easily exceed safe sound levels. Long exposure above about 85 dB(A) can damage hearing permanently. Test at low level and use hearing protection.</li>
    <li><b>Electrical.</b> Amplifier outputs can deliver dangerous voltages. Electrostatic speakers use bias supplies of several kilovolts plus step-up transformers, which can injure or kill; build them only with the right training, insulation and interlocks. Follow your local electrical rules.</li>
    <li><b>Workshop.</b> Use saws, routers and CNC machines with their guards and eye, ear and dust protection. MDF dust is a health hazard.</li>
    <li><b>Structure.</b> Large enclosures are heavy. Lift with help, and never fly or wall-mount a speaker without rated hardware and a competent installer.</li>
  </ul></div>`;
}};

// ---------------- ROADMAP ----------------
// kind 'flag' = built behind a switch (Apply turns it on or off);
// kind 'idea' = not built yet (Apply queues it and makes a build request for Claude).
const ROADMAP = [
  { id:'testWatch', kind:'flag', t:'Re-run quick checks after every change', why:'Runs the maths and layout checks each time a design changes and shows a red count on the header menu when something breaks.', src:'Test-battery request (v3.12)' },
  { id:'calm', kind:'flag', t:'Still woofer (no breathing animation)', why:'Stops the gentle woofer motion in the TL view, for reduced motion and lower power use.', src:'Accessibility practice (reduced motion)' },
  { id:'tlHistory', kind:'idea', size:'M', t:'Undo / Redo / Save / Load on the Transmission Line tab', why:'The same history and file tools the MEH tab has, so both tabs work alike.', src:'Consistency across tabs' },
  { id:'frd', kind:'idea', size:'M', t:'Import measured FRD / ZMA files', why:'Overlay real measurements (for example from REW) on the modelled curves.', src:'REW / VituixCAD workflow', url:'https://www.roomeqwizard.com/' },
  { id:'hornresp', kind:'idea', size:'M', t:'Export to Hornresp', why:'Hand a TL or horn design to Hornresp for a full acoustic simulation.', src:'Hornresp', url:'https://www.hornresp.net/' },
  { id:'nest', kind:'idea', size:'L', t:'Sheet nesting for the cut list', why:'Lay the panels out on 2440 × 1220 sheets with saw kerf, and count the sheets to buy.', src:'Workshop practice' },
  { id:'share', kind:'idea', size:'S', t:'Share a design as a link', why:'Encode the design in the page address so one link opens it.', src:'Usability' },
  { id:'polar', kind:'idea', size:'L', t:'Polar / directivity map for MEH', why:'Show off-axis response as a colour map, not just the beamwidth lines.', src:'Keele directivity model' },
  { id:'xmax', kind:'idea', size:'M', t:'Excursion and max-SPL limits', why:'Check each driver against its Xmax and power handling at a target level.', src:'Standard box-design checks (WinISD)', url:'https://www.linearteam.org/' },
  { id:'stl', kind:'idea', size:'L', t:'STL export of port inserts', why:'3D-print tapered or trapezoid port inserts that match the design exactly.', src:'Builder reports (tapered taps)' },
  { id:'cost', kind:'idea', size:'S', t:'Weight and material cost estimate', why:'Board area, weight and cost from the cut list and the chosen material.', src:'Workshop practice' },
  { id:'print', kind:'idea', size:'M', t:'Printable build sheets', why:'One printable page per panel with dimensions, bevels and hole positions.', src:'Workshop practice' },
  { id:'ebuMask', kind:'idea', size:'M', t:'EBU target mask over measured room curves', why:'Import a REW measurement and show it against the EBU ±3 dB (200 Hz–4 kHz) tolerance mask.', src:'EBU Tech 3276', url:'https://tech.ebu.ch/docs/tech/tech3276.pdf' },
  { id:'cardas', kind:'idea', size:'S', t:'Cardas / alternative placement presets', why:'Offer published placement recipes (Cardas 0.276·W from side walls, 0.447·W from the front) as starting points to compare in the scan.', src:'Cardas system setup', url:'https://cardas.com/system-setup' },
  { id:'msv', kind:'idea', size:'L', t:'Multi-seat bass optimiser', why:'Score several seats at once (mean-spatial-variance) and optimise subwoofer positions and delays, as in Welti.', src:'Welti, AES paper 8748', url:'https://www.audioholics.com/room-acoustics/optimum-locations-for-subwoofers-in-rectangular-rooms' },
  { id:'hover', kind:'idea', size:'S', t:'Graph cursor readout', why:'Hover the frequency graph to read exact Hz and dB.', src:'Usability' },
  { id:'au-fix-sealed', kind:'idea', size:'S', t:'Sealed: fixes for every check', why:'An impossible Qtc target gets a "Set a reachable target" button; a high-Qts or high-EBP driver gets "Try it in Ported / Open Baffle", which opens that tab with the same driver.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-fix-ported', kind:'idea', size:'S', t:'Ported: fixes for every check', why:'Fast port air: "Set the port to Ø X" (and "Make a flared insert", which opens Free shape with this port). Port longer than the box: "Switch to a slot port". Port too short: "Use a smaller port". Low EBP or high Qts: "Try it in Sealed".', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-fix-ob', kind:'idea', size:'M', t:'Open Baffle: fixes, plus an excursion and power check', why:'Too much EQ boost: "Add a driver", "Widen to X mm", "Add X mm wings". Drivers past a shaped edge: "Widen to fit" or "Move them down". Grown baffle: "Set Height to X". The dipole EQ is what overloads open-baffle woofers, so check excursion at the boosted level, with drive power and a high-pass like the box tabs.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-fix-esl', kind:'idea', size:'S', t:'Electrostatic: fixes for every check', why:'Field near breakdown: "Lower the bias to X kV" or "Widen the gap to X mm". Slack film: "Raise the tension to X N/m". Hard amplifier load: "Use a 1:X transformer" or "Add an X Ω series resistor".', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-fix-planar', kind:'idea', size:'S', t:'Planar: fixes for every check', why:'"Set N runs for about 6 Ω", "Fit the traces" (fewer or narrower runs so the magnet gaps fit), and a lighter-diaphragm suggestion when the traces outweigh the film.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-fix-xo', kind:'idea', size:'S', t:'Crossover: fixes and driver-range checks', why:'"Invert / un-invert the tweeter" when the filter needs it, "Widen the 3-way gap to 3 : 1", "Open Measurements" when measured mode has no files, and a check that the crossover is not below the tweeter\'s safe minimum (from the Library), with a "Raise the crossover" button.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-fix-room', kind:'idea', size:'M', t:'Room: one-click treatments and moves', why:'"Add X m² of panels" to reach the RT60 target, "Treat every failing reflection point", "Move the speakers to X m from the front wall" to stagger the boundary dips, "Set the widest spacing that fits", and "Run the bass scan" right from the check.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-fix-print', kind:'idea', size:'M', t:'Free shape: fixes for every check', why:'Shape folds into itself: "Go to the nearest size that works". Part not closed: "Nudge the clearance". Too big for the plate: "Split into parts" or "Choose a bigger bed". Short port: "Size the box for the port". Small or fast channel: "Resize to 15% of Sd". Thin walls: "Use 4 mm". Qtc too high: "Size for Qtc 0.8".', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-tl-checks', kind:'idea', size:'L', t:'Transmission Line: a Checks section with fixes, and full driver data', why:'Bring the TL warnings (driver too big for the lanes, width snapped to the driver, a third lock) into the same Checks list with buttons ("Use fewer folds", "Unlock height and lock this instead"), add excursion and mouth air-speed checks with drive power and a high-pass, and take Vas, Qes, Xmax and Re so Hornresp and the checks have real data.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-meh-checks', kind:'idea', size:'M', t:'Multi Entry Horns: Checks with fixes in Manual mode', why:'Turn the ✓ / ! / ✗ marks into the Checks list, each ✗ with a fix: "Raise the HF high-pass to the CD minimum", "Move the woofer entries within λ/4", "Re-run the automatic alignment".', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-print-power', kind:'idea', size:'S', t:'Free shape: drive power and high-pass like the box tabs', why:'Port and channel air speed are checked at the rated power only; use the same Drive power and High-pass settings and fixes as Sealed and Ported.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-display-relevant', kind:'idea', size:'S', t:'Show only the switches that apply', why:'Stuffing and box-size colour switches appear on Open Baffle, ESL, Planar and Room, where they do nothing; the Crossover tab has an empty Display section; Library shows on tabs without drivers. Hide them there, or (Crossover) let the Library fill in the driver impedances.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-units', kind:'idea', size:'S', t:'One set of units', why:'Ported gives the port in cm while the cut list is in mm; show mm everywhere for parts (m for the room), and tidy "-0.00" style readouts.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-safe-defaults', kind:'idea', size:'S', t:'Starting designs that pass every check', why:'The default Sealed and Ported designs open with red checks (the typical 8″ at 100 W passes Xmax). Start every tab on a design with no red, and add "Reset to a working design".', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-hud-status', kind:'idea', size:'S', t:'Readouts coloured by status, tap to fix', why:'Colour HUD readouts (excursion, port speed, Qtc, RT60) green / yellow / red like the checks, and tap one to open its check and fix.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-accuracy-help', kind:'idea', size:'S', t:'Explain and raise the accuracy %', why:'Tap the accuracy readout for what lowers it, with buttons such as "Pick a real driver from the Library".', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-beginner', kind:'idea', size:'L', t:'Beginner and Expert modes', why:'Beginner shows plain words for every term (Fs, Qts, Vas, Xmax, EBP, Qtc, F3), an explanation on every field and only the settings that matter; Expert shows everything as now.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-recommend', kind:'idea', size:'M', t:'"Which box suits my driver?"', why:'For the current driver, compare Sealed, Ported, TL and Open Baffle side by side (F3, size, EQ needed, excursion) with a button to open each with the driver loaded.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-shared-driver', kind:'idea', size:'M', t:'One driver across all tabs', why:'"Use on every tab", and carry the driver across when a fix button opens another tab, so it never has to be typed twice.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-bsc-to-xo', kind:'idea', size:'S', t:'Send baffle-step compensation to the Crossover tab', why:'The box tabs give the baffle-step coil and resistor values; a button puts them, and the driver\'s Re and Le, into the Crossover tab.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-lib-gaps', kind:'idea', size:'S', t:'Library: fill gaps and catch mismatches', why:'Missing Fs / Qts / Vas / Sd: "Estimate from the size" or "Read the datasheet page". Values that disagree: "Recalculate Qts from Qes and Qms". Warn when a driver type does not suit the tab (a compression driver in a sealed box) and suggest the tab that does.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-placement', kind:'idea', size:'M', t:'Keep ports and drivers from overlapping', why:'Several drivers plus up to three ports or a slot can overlap on the front panel; check every hole against the others and the edges, and arrange them automatically or say what to change.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-ported-lining', kind:'idea', size:'S', t:'Ported: stuffing and lining', why:'The pipe-resonance check says "line the box", but Ported has no stuffing setting (Sealed does). Add it, with its effect on the model.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-tl-placeholder', kind:'idea', size:'S', t:'No controls that do nothing', why:'The TL Helmholtz / passive resonator switch is a placeholder that changes nothing: hide it until it is built, or build it.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-dup-library', kind:'idea', size:'S', t:'One Library button per tab', why:'TL has a second "Library" button in its Driver section, now that Library sits in the top row.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-input-guard', kind:'idea', size:'S', t:'Never change a typed value silently', why:'When a typed number is out of range or overridden (width snapped to the driver, baffle grown for the drivers), say what was used instead and offer to put it back.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-storage-banner', kind:'idea', size:'S', t:'Visible save problems', why:'If saving to the app database fails, show a banner with Retry and Download a backup, instead of a line inside the Library window.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-health', kind:'idea', size:'S', t:'A health check against the real database', why:'The save bug hid because the test copy of the database was more forgiving than the real one. Add a Test-window check that creates, reads and updates a scratch record in the real database and reports the result.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-firstrun', kind:'idea', size:'M', t:'"Start here" for first-time users', why:'Ask what they want to build (bookshelf, floor-stander, subwoofer, 3D print, open baffle) and open the right tab with a working design and the next step highlighted.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-fix-undo', kind:'idea', size:'S', t:'Every fix says what it changed', why:'After a fix button, show "Set power to 31 W (was 100 W) · Undo" in the check, so a fix is never a mystery.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-conflicts', kind:'idea', size:'S', t:'Show which setting wins', why:'Where two settings fight (TL locks, Sealed Qtc target vs volume, Free shape "as small as possible" vs diameter, Open Baffle height vs drivers), say which one is in charge and give a one-tap switch.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-mobile-inputs', kind:'idea', size:'S', t:'Easier controls on phones', why:'Larger slider thumbs and + / − steppers on number fields for touch screens.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'au-tab-badges', kind:'idea', size:'S', t:'Problem counts on the tabs', why:'A small red count on a header tab whose design has problems, so nothing is missed with the Checks folded away.', src:'Usability audit, Oct 2026 (Dean + Claude)' },
  { id:'ui-fluid-scale', kind:'idea', size:'S', t:'Smooth scaling on large screens', why:'Replace the two size jumps (×1.3 at 2400 px, ×1.6 at 3200 px) with one fluid scale, e.g. --ui: clamp(1, calc(0.6 + 100vw / 4000px), 1.6) applied with zoom, so the panels, text and buttons grow together with no jump. Needs a fallback (a few more steps, or a resize script) where calc() cannot divide lengths. Optional: move text to rem so the browser\'s text-size setting is respected.', src:'Dean, Nov 2026 · CSS clamp(): https://developer.mozilla.org/en-US/docs/Web/CSS/clamp' },
];
// ---- v3.67 one fluid scale for the controls on large screens: ×1 up to 1920 px wide, ×1.6 from 3200 px, a straight line between ----
function uiScale(w){ return Math.round(Math.min(1.6, Math.max(1, 1 + (w - 1920)*0.6/1280))*1000)/1000; }
function uiScaleApply(){ try{ const v = uiScale(window.innerWidth), el = document.documentElement; if(el.style.getPropertyValue('--ui')!==String(v)){ el.style.setProperty('--ui', String(v)); window.dispatchEvent(new Event('lsd-ui-scale')); } }catch(e){} }
uiScaleApply(); window.addEventListener('resize', uiScaleApply);
const RM_KEY = 'lsd-roadmap';
let RM = { on:{}, queued:{}, extra:[] };
try{ const o = JSON.parse(lsdLS.getItem(RM_KEY)||'{}'); if(o && typeof o==='object'){ RM.on = lsdObj(o.on); RM.queued = lsdObj(o.queued); RM.extra = Array.isArray(o.extra) ? o.extra.filter(x=> x && typeof x.t==='string').slice(0,200) : []; } }catch(e){}
ROADMAP.forEach(r=>{ if(r.kind==='flag' && !(r.id in RM.on)) RM.on[r.id] = !!APP.flags[r.id]; });
try{ const o = JSON.parse(lsdLS.getItem(RM_KEY)||'{}'); ['rollout','plan','built','task'].forEach(k=>{ if(o[k] && typeof o[k]==='object') RM[k] = k==='task' ? o[k] : lsdObj(o[k]); }); }catch(e){}
if(!RM.rollout) RM.rollout = {}; if(!RM.plan) RM.plan = { schedule:'weekly', cap:3 }; if(!RM.built) RM.built = {}; if(!RM.task) RM.task = null;
if(!RM.built.hover) RM.built.hover = { ver:'3.16', date:'2026-10-03' };
if(!RM.built['ui-fluid-scale']) RM.built['ui-fluid-scale'] = { ver:'3.67', date:'2026-11-21' };   // v3.67   // the graph window's cursor readout
// ideas built into this version of the app (also written to the shared queue by the build session)
const RM_BUILT_IN = { umuo4mxiaag5:{ ver:'3.42', date:'2026-11-08' }, umuo4v6uahev:{ ver:'3.41', date:'2026-11-08' }, umuo45epe21y:{ ver:'3.41', date:'2026-11-08' }, umuo4kbmhep6:{ ver:'3.41', date:'2026-11-08' }, umuo50erkzgi:{ ver:'3.41', date:'2026-11-08' }, umuo4cquyy3l:{ ver:'3.40', date:'2026-11-08' }, umvozha6iy7e:{ ver:'3.40', date:'2026-11-08' }, umuo4bl3a6dp:{ ver:'3.40', date:'2026-11-08' }, umuo51kwn8l1:{ ver:'3.40', date:'2026-11-08' }, umuo4zf1ej57:{ ver:'3.40', date:'2026-11-08' }, umuo4f1fefow:{ ver:'3.39', date:'2026-11-08' }, hover:{ ver:'3.38', date:'2026-10-30' }, 'au-beginner':{ ver:'3.38', date:'2026-10-30' }, 'au-recommend':{ ver:'3.38', date:'2026-10-30' }, 'au-firstrun':{ ver:'3.38', date:'2026-10-30' }, 'au-fix-sealed':{ ver:'3.37', date:'2026-10-30' }, 'au-fix-ported':{ ver:'3.37', date:'2026-10-30' }, 'au-fix-ob':{ ver:'3.37', date:'2026-10-30' }, 'au-fix-esl':{ ver:'3.37', date:'2026-10-30' }, 'au-fix-planar':{ ver:'3.37', date:'2026-10-30' }, 'au-fix-xo':{ ver:'3.37', date:'2026-10-30' }, 'au-fix-room':{ ver:'3.37', date:'2026-10-30' }, 'au-fix-print':{ ver:'3.37', date:'2026-10-30' }, 'au-print-power':{ ver:'3.37', date:'2026-10-30' }, 'au-bsc-to-xo':{ ver:'3.37', date:'2026-10-30' }, 'au-lib-gaps':{ ver:'3.37', date:'2026-10-30' }, 'au-placement':{ ver:'3.37', date:'2026-10-30' }, 'au-ported-lining':{ ver:'3.37', date:'2026-10-30' }, 'au-shared-driver':{ ver:'3.37', date:'2026-10-30' }, 'au-tl-checks':{ ver:'3.36', date:'2026-10-30' }, 'au-meh-checks':{ ver:'3.36', date:'2026-10-30' }, 'au-fix-undo':{ ver:'3.35', date:'2026-10-30' }, 'au-hud-status':{ ver:'3.35', date:'2026-10-30' }, 'au-accuracy-help':{ ver:'3.35', date:'2026-10-30' }, 'au-tab-badges':{ ver:'3.35', date:'2026-10-30' }, 'au-safe-defaults':{ ver:'3.35', date:'2026-10-30' }, 'au-display-relevant':{ ver:'3.35', date:'2026-10-30' }, 'au-units':{ ver:'3.35', date:'2026-10-30' }, 'au-dup-library':{ ver:'3.35', date:'2026-10-30' }, 'au-tl-placeholder':{ ver:'3.35', date:'2026-10-30' }, 'au-conflicts':{ ver:'3.35', date:'2026-10-30' }, 'au-input-guard':{ ver:'3.35', date:'2026-10-30' }, 'au-storage-banner':{ ver:'3.35', date:'2026-10-30' }, 'au-health':{ ver:'3.35', date:'2026-10-30' }, 'au-mobile-inputs':{ ver:'3.35', date:'2026-10-30' }, nest:{ ver:'3.23', date:'2026-10-24' }, cost:{ ver:'3.23', date:'2026-10-24' }, print:{ ver:'3.23', date:'2026-10-24' }, share:{ ver:'3.23', date:'2026-10-24' }, cardas:{ ver:'3.23', date:'2026-10-24' }, msv:{ ver:'3.23', date:'2026-10-24' }, polar:{ ver:'3.23', date:'2026-10-24' }, tlHistory:{ ver:'3.22', date:'2026-10-24' }, frd:{ ver:'3.22', date:'2026-10-24' }, hornresp:{ ver:'3.22', date:'2026-10-24' }, xmax:{ ver:'3.22', date:'2026-10-24' }, ebuMask:{ ver:'3.22', date:'2026-10-24' },
  xmvljy1is1:{ ver:'3.22', date:'2026-10-24' }, xmvljy1is2:{ ver:'3.22', date:'2026-10-24' }, xmvljy1is3:{ ver:'3.22', date:'2026-10-24' }, stl:{ ver:'3.21', date:'2026-10-24' }, umvljs1f3tf5:{ ver:'3.21', date:'2026-10-24' }, xmvljy1is0:{ ver:'3.21', date:'2026-10-24' },
  umvljwzh1glw:{ ver:'3.21', date:'2026-10-24' }, xmvljy1is4:{ ver:'3.21', date:'2026-10-24' } };
const rmBuiltIn = ()=> Object.keys(RM_BUILT_IN).forEach(k=>{ if(!RM.built[k]) RM.built[k] = RM_BUILT_IN[k]; delete RM.queued[k]; });
rmBuiltIn();
function rmSave(){ try{ lsdLS.setItem(RM_KEY, JSON.stringify(RM)); }catch(e){} }
// ---- rollout: when queued ideas get built ----
// now   = built the next time you send the build request to Claude (one chat turn)
// batch = built together with other queued ideas by the scheduled build task (one session per batch)
// later = parked: kept on the list, not built
const RM_SIZE = { S:'small', M:'medium', L:'large' };
const RM_DOC = 'roadmap/queue';
let rmDb = null, rmDbState = 'connecting';
function rmNextRun(){
  if(RM.task && RM.task.next) return new Date(RM.task.next);
  const d = new Date(); d.setHours(20, 47, 0, 0); const add = (7 - d.getDay()) % 7; d.setDate(d.getDate() + add); if(d <= new Date()) d.setDate(d.getDate() + 7);
  if(RM.plan.schedule==='fortnightly' && RM.task && RM.task.lastBatch){ const last = new Date(RM.task.lastBatch); while((d - last) < 13*864e5) d.setDate(d.getDate() + 7); }
  return d;
}
const rmFmtDate = d=> d.toLocaleDateString(undefined, { weekday:'short', day:'numeric', month:'short' }) + ', ' + d.toLocaleTimeString(undefined, { hour:'numeric', minute:'2-digit' });
function rmBatchList(){ return rmAll().filter(r=> r.kind!=='flag' && RM.queued[r.id] && (RM.rollout[r.id]||'batch')==='batch' && !RM.built[r.id]).sort((a,b)=> (RM.queued[a.id]===true?0:RM.queued[a.id]) - (RM.queued[b.id]===true?0:RM.queued[b.id])); }
function rmNowList(){ return rmAll().filter(r=> r.kind!=='flag' && RM.queued[r.id] && RM.rollout[r.id]==='now' && !RM.built[r.id]); }
function rmWhen(r){
  if(RM.built[r.id]) return ['built', `Built in v${RM.built[r.id].ver||'?'} on ${RM.built[r.id].date||'?'}.`];
  const ro = RM.rollout[r.id] || 'batch';
  if(!RM.queued[r.id]) return RM.on[r.id] ? ['', `Press Apply to queue it (${ro==='now' ? 'now' : ro==='later' ? 'later' : 'next batch'}).`] : null;
  if(ro==='later') return ['later', 'Parked: kept on the list but not built. Change it to Now or Next batch when you want it.'];
  if(ro==='now') return ['', 'Built the next time you send the build request: press Copy build request and paste it into your chat with Claude.'];
  if(RM.plan.schedule==='manual') return ['', 'In the batch. Builds run only when you ask: press Copy build request and paste it into your chat with Claude.'];
  const pos = rmBatchList().findIndex(x=> x.id===r.id), cap = RM.plan.cap, k = Math.floor(Math.max(0,pos)/cap);
  if(!(RM.task && RM.task.active)) return ['', `In batch ${k+1}. The scheduled build task isn't set up yet, so nothing runs on its own. Ask Claude to set it up, or switch this to Now.`];
  const d = rmNextRun(); d.setDate(d.getDate() + k*(RM.plan.schedule==='fortnightly' ? 14 : 7));
  return ['', `In batch ${k+1}: built about ${rmFmtDate(d)} (scheduled build task, ${cap} per batch).`];
}
function rmDoc(){
  const q = rmAll().filter(r=> r.kind!=='flag' && RM.queued[r.id] && !RM.built[r.id]).map(r=> ({ id:r.id, t:r.t, why:r.why||'', size:r.size||'?', rollout:RM.rollout[r.id]||'batch', queuedAt:typeof RM.queued[r.id]==='number' ? new Date(RM.queued[r.id]).toISOString() : '' }));
  return { app:'Loudspeaker Designer', version:APP_VERSION, plan:RM.plan, items:q, updatedAt:new Date().toISOString() };
}
async function rmPush(){ rmSave(); if(!rmDb) return; try{ await rmDb.doc(RM_DOC).update(rmDoc()); }catch(e){ try{ await rmDb.doc(RM_DOC).set(Object.assign({ built:RM.built, task:RM.task }, rmDoc())); }catch(e2){ rmDbState = 'error'; } } }
(async ()=>{
  try{ rmDb = window.claude && window.claude.use ? await window.claude.use('db') : null; }catch(e){ rmDb = null; }
  if(!rmDb){ rmDbState = 'off'; return; }
  rmDbState = 'on';
  try{
    rmDb.doc(RM_DOC).onSnapshot(snap=>{
      const d = snap && snap.exists ? snap.data() : null; if(!d) { rmPush(); return; }
      if(d.built && typeof d.built==='object') RM.built = d.built; rmBuiltIn();
      RM.task = d.task && typeof d.task==='object' ? d.task : null;
      if(d.plan && typeof d.plan==='object'){ if(['manual','weekly','fortnightly'].includes(d.plan.schedule)) RM.plan.schedule = d.plan.schedule; if([1,3,5].includes(+d.plan.cap)) RM.plan.cap = +d.plan.cap; }
      Object.keys(RM.built).forEach(id=>{ delete RM.queued[id]; });
      rmSave(); if(ovlCur==='roadmap') OVL.roadmap.render($('ovl-body'), $('ovl-tools'), false);
    }, ()=>{ rmDbState = 'error'; });
  }catch(e){ rmDbState = 'error'; }
})();
function rmAll(){ return ROADMAP.concat(RM.extra.map(x=> Object.assign({ kind:'idea' }, x))); }
// your own ideas are listed first among the ideas

function rmRequestText(ids){
  const L = rmAll().filter(r=> ids.includes(r.id));
  return `Loudspeaker Designer v${APP_VERSION}: build these Roadmap items (${new Date().toISOString().slice(0,10)}).\nUse the loudspeaker-designer-dev skill. Build them together in one pass (read the app once, test once, publish once), then mark them built in the Roadmap queue.\n` + L.map((r,i)=>`${i+1}. [${r.id}${r.size ? ', '+r.size : ''}] ${r.t}${r.why ? ' -- '+r.why : ''}`).join('\n');
}
OVL.roadmap = { title:'Roadmap', live:false, render(body, tools, first){
  if(first){
    const queueSel = (ro, b, label)=>{
      const ids = rmAll().filter(r=> r.kind!=='flag' && RM.on[r.id] && !RM.built[r.id]).map(r=> r.id);
      if(!ids.length){ b.textContent = 'Tick ideas first'; setTimeout(()=> b.textContent = label, 1800); return; }
      ids.forEach(id=>{ RM.rollout[id] = ro; if(!RM.queued[id] || RM.queued[id]===true) RM.queued[id] = Date.now(); });
      rmPush();
      if(ro==='now'){ lsdCopy(rmRequestText(ids), null); b.textContent = `${ids.length} queued now · request copied, paste it to Claude`; }
      else b.textContent = `${ids.length} queued for the next batch`;
      setTimeout(()=> b.textContent = label, 2800); OVL.roadmap.render(body, tools, false);
    };
    toolBtn(tools, 'Build now', b=> queueSel('now', b, 'Build now'), 'primary').title = 'Queue every ticked idea to be built now, and copy the build request to paste into your chat with Claude';
    toolBtn(tools, 'Build later', b=> queueSel('batch', b, 'Build later')).title = 'Queue every ticked idea for the next scheduled batch';
    toolBtn(tools, 'Apply', b=>{
      const all = rmAll(); let flags = 0; const req = [];
      all.forEach(r=>{
        if(r.kind==='flag'){ if(!!APP.flags[r.id] !== !!RM.on[r.id]){ APP.flags[r.id] = !!RM.on[r.id]; flags++; } }
        else if(RM.on[r.id] && !RM.built[r.id]){ if(!RM.queued[r.id] || RM.queued[r.id]===true) RM.queued[r.id] = Date.now(); if((RM.rollout[r.id]||'batch')==='now') req.push(r.id); }
        else if(!RM.on[r.id]) delete RM.queued[r.id];
      });
      appApply(); rmPush();
      if(req.length){ lsdCopy(rmRequestText(req), null); }
      const nb = rmBatchList().length;
      b.textContent = req.length ? `Queued; ${req.length} to build now (request copied, paste it to Claude)` : (nb ? `Queued; ${nb} in the batch` : `Applied ${flags}`);
      setTimeout(()=>{ b.textContent = 'Apply'; }, 2600);
      OVL.roadmap.render(body, tools, false);
      if(APP.flags.testWatch) testWatchKick();
    }, 'primary');
    toolBtn(tools, 'Copy build request', b=>{
      let ids = rmNowList().map(r=> r.id);
      if(!ids.length && RM.plan.schedule==='manual') ids = rmBatchList().slice(0, RM.plan.cap).map(r=> r.id);
      lsdCopy(ids.length ? rmRequestText(ids) : 'Nothing set to build now.', b);
    }).title = 'Copies the items set to Now (or, with builds only when you ask, the next batch) as a short request to paste into your chat with Claude';
    const ask = toolBtn(tools, 'Find new ideas', async b=>{
      b.textContent = 'Asking the AI…'; b.disabled = true;
      try{
        const have = rmAll().map(r=> r.t).join('; '), turnedDown = AI.mem.feedback.filter(f=> f.verdict==='dismissed').slice(-10).map(f=> f.what).join('; ');
        const r = await aiCall({ task:'roadmap-ideas', json:true, prompt:`You help improve a browser app called Loudspeaker Designer (tabs: transmission line enclosures and multi-entry / Unity horns; 3D model, frequency-response model, cut lists, DXF export, Library). Suggest up to 5 NEW practical improvements a DIY loudspeaker builder would value, drawn from established loudspeaker design practice or well-known tools. Do not repeat any of these existing ideas: ${have}.${turnedDown ? ' The user turned down suggestions like these, so avoid similar ones: ' + turnedDown + '.' : ''} Reply ONLY with a JSON array of objects {"t": short title, "why": one sentence, "src": the practice, publication or tool it comes from}.` });
        const res = r.value, arr = Array.isArray(res) ? res : (res && Array.isArray(res.ideas) ? res.ideas : []);
        let n = 0;
        arr.slice(0,5).forEach(x=>{ if(x && typeof x.t==='string' && x.t.length<120){ RM.extra.push({ id:'x'+Date.now().toString(36)+n, t:x.t.slice(0,120), why:String(x.why||'').slice(0,300), src:'AI research ('+(r.preset||'AI')+'): '+String(x.src||'').slice(0,120) }); n++; } });
        rmSave(); b.textContent = n ? `Added ${n}` : 'No new ideas';
        OVL.roadmap.render(body, tools, false);
      }catch(e){ b.textContent = e && e.code==='not_configured' ? 'AI is off (Settings)' : e && e.code==='not_granted' ? 'Not allowed' : e && e.code==='unavailable' ? 'Needs a provider (Settings)' : 'Could not ask'; b.title = e && e.message || ''; }
      b.disabled = false; setTimeout(()=> b.textContent = 'Find new ideas', 2200);
    });
    ask.title = 'Ask the AI (the provider chosen in AI Settings) for new ideas from loudspeaker design practice. They arrive as ideas for you to approve.';
  }
  const row = r=>{
    const st = r.kind==='flag' ? '<span class="rm-st built">built</span>' : RM.built[r.id] ? '<span class="rm-st built">built</span>' : (RM.queued[r.id] ? `<span class="rm-st queued">${({now:'queued: now',batch:'queued: batch',later:'parked'})[RM.rollout[r.id]||'batch']}</span>` : '<span class="rm-st">idea</span>');
    const src = r.url ? `<a href="${escH(r.url)}" target="_blank" rel="noopener">${escH(r.src)}</a>` : escH(r.src||'');
    const w = r.kind==='flag' ? null : rmWhen(r);
    const ro = RM.rollout[r.id] || 'batch';
    const sel = r.kind!=='flag' && (RM.on[r.id] || RM.queued[r.id]) && !RM.built[r.id] ? `<select class="rm-out" data-rmout="${escH(r.id)}" title="When to build it" aria-label="When to build ${escH(r.t)}"><option value="now" ${ro==='now'?'selected':''}>Now</option><option value="batch" ${ro==='batch'?'selected':''}>Next batch</option><option value="later" ${ro==='later'?'selected':''}>Later</option></select>` : '';
    return `<div class="rm-row"><div><div class="ttl">${escH(r.t)} ${st}${r.size ? `<span class="rm-size" title="Estimated build size: ${RM_SIZE[r.size]||'unknown'}">${r.size}</span>` : ''}</div><div class="why">${escH(r.why)}</div><div class="src">Source: ${src}</div>${w ? `<div class="rm-when ${w[0]}">${escH(w[1])}</div>` : ''}</div>
      <div class="rm-ctl">${r.mine && !RM.built[r.id] ? `<button class="rm-del rm-edit" data-rmedit="${escH(r.id)}" title="Edit this idea" aria-label="Edit this idea">&#9998;</button>` : ''}${r.mine && !RM.built[r.id] ? `<button class="rm-del" data-rmdel="${escH(r.id)}" title="Delete this idea" aria-label="Delete this idea">&times;</button>` : ''}${sel}${r.kind!=='flag' && RM.built[r.id] ? '' : `<label class="checkline" title="${r.kind==='flag'?'Turn this feature on or off (press Apply)':'Tick to build, then press Build now or Build later'}"><input type="checkbox" data-rm="${escH(r.id)}" ${RM.on[r.id]?'checked':''}></label>`}</div></div>`;
  };
  const all = rmAll();
  // open ideas first (your own on top), built ideas last and greyed out
  const ideas = all.filter(r=> r.kind!=='flag'), open = ideas.filter(r=> !RM.built[r.id] && r.mine).concat(ideas.filter(r=> !RM.built[r.id] && !r.mine)), done = ideas.filter(r=> RM.built[r.id]);
  const nb = rmBatchList(), nn = rmNowList();
  const runTxt = RM.plan.schedule==='manual' ? 'Builds run only when you ask: press <b>Copy build request</b> and paste it into your chat with Claude.'
    : (RM.task && RM.task.active ? `Next scheduled build: <b>${rmFmtDate(rmNextRun())}</b>, up to ${RM.plan.cap} item${RM.plan.cap>1?'s':''}. If the batch is empty the run just checks and stops.` : '<b>The scheduled build task isn\'t set up yet</b>, so batches don\'t run on their own. Ask Claude to set it up, or use Now.');
  const plan = `<div class="rm-plan"><h4>Rollout plan</h4>
    <div class="rm-plan-row"><label>Build schedule<select id="rm-sched"><option value="weekly" ${RM.plan.schedule==='weekly'?'selected':''}>Weekly batch</option><option value="fortnightly" ${RM.plan.schedule==='fortnightly'?'selected':''}>Fortnightly batch</option><option value="manual" ${RM.plan.schedule==='manual'?'selected':''}>Only when I ask</option></select></label>
      <label>Items per batch<select id="rm-cap">${[1,3,5].map(n=> `<option value="${n}" ${RM.plan.cap===n?'selected':''}>${n}</option>`).join('')}</select></label>
      <span>Queued: <b>${nn.length}</b> now · <b>${nb.length}</b> in batches · <b>${rmAll().filter(r=> RM.queued[r.id] && RM.rollout[r.id]==='later').length}</b> parked</span></div>
    <div class="rm-plan-when">${runTxt}</div>
    <div class="rm-plan-tip"><span class="tip" tabindex="0" data-tip="Now, next batch or later. S, M, L: size of the job">i</span></div></div>`;
  body.innerHTML = plan + `<div class="rm-new"><h4>New idea</h4><div class="rm-form"><input type="text" id="rm-new-t" maxlength="120" placeholder="Idea, e.g. Export the cut list as a PDF" aria-label="New idea"><input type="text" id="rm-new-w" maxlength="300" placeholder="Why or details (optional)" aria-label="Why or details"><button class="btn primary" id="rm-new-add">Add idea</button></div><div class="rm-new-msg" id="rm-new-msg"></div></div>
    <p><span class="tip" tabindex="0" data-tip="Tick ideas, then Build now or Build later">i</span></p>
    <h4>Ideas &mdash; not built yet</h4>${open.length ? `<label class="checkline rm-all"><input type="checkbox" id="rm-all" ${open.every(r=> RM.on[r.id]) ? 'checked' : ''}> Select all ${open.length} ideas</label>` : '<p>Everything on the list is built.</p>'}${open.map(row).join('')}
    <h4>Built &mdash; switch on or off</h4>${all.filter(r=>r.kind==='flag').map(row).join('')}
    ${done.length ? `<h4>Built ideas (${done.length})</h4><div class="rm-done">${done.map(row).join('')}</div>` : ''}`;
  const sa = body.querySelector('#rm-all'); if(sa) sa.addEventListener('change', ()=>{ open.forEach(r=>{ RM.on[r.id] = sa.checked; if(!sa.checked) delete RM.queued[r.id]; }); rmPush(); OVL.roadmap.render(body, tools, false); });
  body.querySelectorAll('[data-rm]').forEach(el=> el.addEventListener('change', ()=>{ RM.on[el.dataset.rm] = el.checked; if(!el.checked) delete RM.queued[el.dataset.rm]; rmPush(); OVL.roadmap.render(body, tools, false); }));
  body.querySelectorAll('[data-rmout]').forEach(el=> el.addEventListener('change', ()=>{ RM.rollout[el.dataset.rmout] = el.value; rmPush(); OVL.roadmap.render(body, tools, false); }));
  body.querySelector('#rm-sched').addEventListener('change', e=>{ RM.plan.schedule = e.target.value; rmPush(); OVL.roadmap.render(body, tools, false); });
  body.querySelector('#rm-cap').addEventListener('change', e=>{ RM.plan.cap = +e.target.value; rmPush(); OVL.roadmap.render(body, tools, false); });
  const addIdea = ()=>{
    const t = body.querySelector('#rm-new-t').value.trim(), w = body.querySelector('#rm-new-w').value.trim();
    if(!t){ body.querySelector('#rm-new-msg').textContent = 'Type the idea first.'; body.querySelector('#rm-new-t').focus(); return; }
    if(rmAll().some(r=> r.t.toLowerCase()===t.toLowerCase())){ body.querySelector('#rm-new-msg').textContent = 'That idea is already on the list.'; return; }
    rmAddIdea(t, w); OVL.roadmap.render(body, tools, false);
    body.querySelector('#rm-new-msg').textContent = 'Added to Ideas below. Switch it on, choose Now, Next batch or Later, and press Apply.';
    body.querySelector('#rm-new-t').focus();
  };
  body.querySelector('#rm-new-add').addEventListener('click', addIdea);
  body.querySelectorAll('#rm-new-t, #rm-new-w').forEach(i=> i.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); addIdea(); } }));
  body.querySelectorAll('[data-rmedit]').forEach(b=> b.addEventListener('click', ()=>{ const x = RM.extra.find(y=> y.id===b.dataset.rmedit), row = b.closest('.rm-row'); if(!x || !row) return;
    row.firstElementChild.innerHTML = `<div class="rm-editf"><input type="text" class="rm-et" maxlength="120" aria-label="Idea title" value="${escH(x.t)}"><textarea class="rm-ew" rows="2" maxlength="300" aria-label="Idea note">${escH(x.why || '')}</textarea><div class="rm-ctl"><button class="btn primary" data-rmsave="1">Save</button><button class="btn" data-rmcancel="1">Cancel</button></div></div>`;
    const et = row.querySelector('.rm-et'); et.focus(); et.select();
    row.querySelector('[data-rmsave]').addEventListener('click', ()=>{ const t = et.value.trim(); if(!t){ et.focus(); return; } x.t = t.slice(0, 120); x.why = row.querySelector('.rm-ew').value.trim().slice(0, 300); x.edited = new Date().toISOString().slice(0, 10); rmPush(); OVL.roadmap.render(body, tools, false); });
    row.querySelector('[data-rmcancel]').addEventListener('click', ()=> OVL.roadmap.render(body, tools, false)); }));
  body.querySelectorAll('[data-rmdel]').forEach(b=> b.addEventListener('click', ()=>{ const id = b.dataset.rmdel; RM.extra = RM.extra.filter(x=> x.id!==id); delete RM.on[id]; delete RM.queued[id]; rmSave(); OVL.roadmap.render(body, tools, false); }));
}};
function rmAddIdea(t, w){
  const x = { id:'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,5), t:String(t).slice(0,120), why:String(w||'').slice(0,300), src:'Your idea (added '+new Date().toISOString().slice(0,10)+')', mine:true };
  RM.extra.push(x); rmPush(); return x;
}

// ---------------- TEST battery ----------------
// Each test returns { s:'pass'|'fail'|'warn', d:detail, sel:CSS selector to outline on failure }.
// Add a test for every new feature and every bug found (the dev skill requires it).
const TESTS = [];
const tAdd = (g, id, name, fn, full)=> TESTS.push({ g, id, name, fn, full:!!full });
const P_ = i=> Object.assign({}, MEH_BASE, MEH_PRESETS[i].v);
const rpl = r=> r.ripple.max - r.ripple.min;
const near = (a, b, tol)=> Math.abs(a-b) <= tol;
const res = (ok, d, sel)=> ({ s: ok ? 'pass' : 'fail', d, sel });
// --- maths ---
tAdd('Maths','tl.finite','TL design is finite and positive', ()=>{ const d = computeDesign(state); const k = ['lineLength','lineVolumeL','wext','dext','hext','f1']; const bad = k.filter(x=> !(Number.isFinite(d[x]) && d[x]>0)); return res(!bad.length, bad.length ? 'bad: '+bad.join(', ') : `L ${d.lineLength.toFixed(0)} mm, ${d.lineVolumeL.toFixed(1)} L`); });
tAdd('Maths','tl.quarter','TL first mode = c·sf / 4(built path + end correction)', ()=>{ const d = computeDesign(state); const f = C_SOUND*d.sf/(4*(d.builtLength + d.endCorr)); return res(near(d.f1, f, 0.01) && (d.heightClamped || near(d.f1, d.tuneF, 0.05)), `f1 ${d.f1.toFixed(2)} Hz (target ${d.tuneF} Hz)`, '#s-f1'); });
tAdd('Maths','tl.clamp','TL tuning follows the stretched lanes when the driver forces a taller box', ()=>{ const d = computeDesign(Object.assign({}, state, { folds:8, fs:60, tunemode:'fs', dia:250, lockH:false, lockW:false, lockD:false })); return res(d.heightClamped && d.f1 < 0.7*d.tuneF && Math.abs(d.f1 - C_SOUND*d.sf/(4*(d.builtLength+d.endCorr))) < 0.01, `${d.f1.toFixed(1)} Hz from a ${d.builtLength.toFixed(0)} mm built path (target ${d.tuneF} Hz)`); });
tAdd('Maths','tl.stuff','Stuffed TL is built shorter and still tunes to the target', ()=>{ const a = computeDesign(Object.assign({}, state, { stuffingDensity:0 })), b = computeDesign(Object.assign({}, state, { stuffingDensity:100 })); return res(b.lineLength < a.lineLength*0.9 && (b.heightClamped || Math.abs(b.f1 - b.tuneF) < 0.05), `${a.lineLength.toFixed(0)} → ${b.lineLength.toFixed(0)} mm, f1 ${b.f1.toFixed(1)} Hz`); });
tAdd('Maths','tl.sd','TL cone area: datasheet Sd overrides the size estimate', ()=>{ const a = computeDesign(Object.assign({}, state, { dia:165, sdCm2:0 })), b = computeDesign(Object.assign({}, state, { dia:165, sdCm2:133 })); return res(Math.abs(a.SdSingle/100 - 136.8) < 0.5 && Math.abs(b.SdSingle - 13300) < 1, `estimate ${(a.SdSingle/100).toFixed(0)} cm², datasheet ${(b.SdSingle/100).toFixed(0)} cm²`); });
tAdd('Maths','tl.minwidth','TL width fits the driver + walls', ()=>{ const d = computeDesign(state); return res(d.wext >= state.dia + 2*d.t - 0.5, `outer width ${d.wext.toFixed(0)} mm, driver ${state.dia} mm, walls ${d.t} mm`, '#s-ext'); });
tAdd('Maths','tl.sweep','TL stays finite across the Fs range', ()=>{ const bad = []; [16,25,40,60,80].forEach(fs=>{ const d = computeDesign(Object.assign({}, state, { fs, tunef:fs })); if(!(d.lineLength>0 && Number.isFinite(d.hext))) bad.push(fs); }); return res(!bad.length, bad.length ? 'fails at Fs '+bad.join(', ') : 'Fs 16-80 Hz ok'); });
tAdd('Maths','meh.presets','Every MEH preset solves without NaN', ()=>{ const bad = []; MEH_PRESETS.forEach((p,i)=>{ const r = mehSolve(P_(i)); if(!r.rows.every(x=> Number.isFinite(x.sum))) bad.push(p.name); }); return res(!bad.length, bad.length ? bad.join('; ') : MEH_PRESETS.length+' presets'); });
tAdd('Maths','meh.keele','Pattern control matches Keele (SynTripP ≈ 437 Hz)', ()=>{ const d = computeMEH(P_(1)); return res(Math.abs(d.fpcH-437) < 35, `H ${d.fpcH.toFixed(0)} Hz`, '#meh-s-pc'); });
tAdd('Maths','meh.null','Reflection null = c / (4 × path)', ()=>{ const s = P_(0); s.cdPath = 60; s.midZ = 40; const f = computeMEH(s).mid.fNull; return res(Math.abs(f-857.5) < 1, `${f.toFixed(1)} Hz for a 100 mm path (expect 857.5)`); });
tAdd('Maths','meh.dihedral','Horn wall angle geometry (90×90 → 120°)', ()=>{ const r = computeMEH(Object.assign(P_(0), { hAngle:90, vAngle:90 })); return res(Math.abs(r.dihedral-120) < 0.01, `${r.dihedral.toFixed(2)}°`); });
tAdd('Maths','meh.butt','Butt-joint bevel = asin(sin(H/2)·sin(V/2))', ()=>{ const d = computeMEH(meh); const e = Math.asin(Math.sin(d.aH)*Math.sin(d.aV))*180/Math.PI; return res(Math.abs(d.buttTilt-e) < 0.05, `${d.buttTilt.toFixed(2)}° vs ${e.toFixed(2)}°`); });
tAdd('Maths','meh.tune','Port tuning helper round-trips', ()=>{ const s = P_(0); s.midPortDia = mehTunePortDia(s.midPorts, s.midPortLen, s.midVfc, 1700); const f = computeMEH(s).mid.fh; return res(Math.abs(f-1700) < 25, `${f.toFixed(0)} Hz (target 1700)`); });
tAdd('Maths','meh.align','Auto delay beats no delay', ()=>{ const s = P_(0); const a = rpl(mehSolve(s)), m = rpl(mehSolve(Object.assign({}, s, { align:'manual', dlyHf:0, dlyMid:0, dlyWoof:0 }))); return res(a <= m+1e-9, `${a.toFixed(2)} dB vs ${m.toFixed(2)} dB`); });
tAdd('Maths','meh.area','Area rule trips on a far-out, high tap', ()=> res(!computeMEH(Object.assign(P_(0), { midZ:150, loLp:1500 })).mid.areaOK, 'rule flagged'));
tAdd('Maths','meh.garbage','Garbage input never gives NaN', ()=>{ const bad = []; [{hAngle:5,vAngle:500,length:-4},{cdExit:'abc',midZ:1e9},{woofVb:0,woofVas:0,woofQts:0},{midPorts:0,midPortDia:0,midVfc:0}].forEach(o=>{ const r = mehSolve(Object.assign(P_(0), o)); if(!r.rows.every(x=> Number.isFinite(x.sum))) bad.push(JSON.stringify(o)); }); return res(!bad.length, bad.join(' ') || '4 hostile inputs'); });
tAdd('Maths','meh.current','Current MEH design: no clashes, ports fit', ()=>{ const d = computeMEH(meh); const bands = ['mid','woof'].filter(b=> d[b]); const clash = bands.filter(b=> mehConflict(d, b)); const nofit = bands.filter(b=> d[b].fit===false); return { s: clash.length ? 'fail' : (nofit.length ? 'warn' : 'pass'), d: clash.length ? 'clash: '+clash.join(', ') : (nofit.length ? 'ports do not fit: '+nofit.join(', ') : 'clear'), sel:'#meh-viewport' }; });
tAdd('Maths','meh.ripple','Current MEH ripple under 6 dB', ()=>{ const r = mehSolve(meh); const v = rpl(r); return { s: v < 3 ? 'pass' : (v < 6 ? 'warn' : 'fail'), d: v.toFixed(2)+' dB p-p', sel:'#meh-s-rip' }; });
tAdd('Maths','meh.speed','MEH solve is fast (< 120 ms)', ()=>{ const t = performance.now(); for(let i=0;i<5;i++) mehSolve(P_(0)); const ms = (performance.now()-t)/5; return { s: ms < 120 ? 'pass' : 'warn', d: ms.toFixed(1)+' ms per solve' }; });
// --- structure ---
tAdd('Structure','ids','No duplicate element ids', ()=>{ const seen = {}, dup = []; document.querySelectorAll('[id]').forEach(e=>{ if(seen[e.id]) dup.push(e.id); seen[e.id] = 1; }); return res(!dup.length, dup.length ? dup.join(', ') : Object.keys(seen).length+' ids', dup.length ? dup.map(i=>'[id="'+i+'"]').join(',') : null); });
tAdd('Structure','ovl','Every menu button opens a window', ()=>{ const miss = [...document.querySelectorAll('[data-ovl]')].map(b=> b.dataset.ovl).filter(n=> !OVL[n]); return res(!miss.length, miss.length ? 'missing: '+[...new Set(miss)].join(', ') : 'all wired', '#hm-menu'); });
tAdd('Structure','collapse','Every left-pane section collapses', ()=>{ const bad = [...document.querySelectorAll('.sidepane section.grp > h2')].filter(h=> !h.querySelector('.chev') && !h.parentElement.classList.contains('flow-add'));   /* v0.420: the + Add driver card is a button that opens the Library, not a fold-away section (v420.addtop checks it) */ return res(!bad.length, bad.length ? bad.length+' without arrow' : 'all sections', bad.length ? '.sidepane section.grp > h2:not(:has(.chev))' : null); });
tAdd('Structure','switch','Every tick box is a switch', ()=>{ const bad = [...document.querySelectorAll('.sidepane input[type=checkbox]')].filter(i=> getComputedStyle(i).appearance!=='none'); return res(!bad.length, bad.length ? bad.length+' plain checkboxes' : 'all switches'); });
tAdd('Structure','version','Version is consistent', ()=>{ const t = document.querySelector('.bn-full').textContent; return res(t.includes('v'+APP_VERSION) && CHANGELOG[0].v===APP_VERSION, `header "${t}", changelog v${CHANGELOG[0].v}, app ${APP_VERSION}`, '#hm-btn'); });
tAdd('Structure','tips','Every hover bubble has text', ()=>{ const bad = [...document.querySelectorAll('.tip')].filter(t=> !(t.dataset.tip||'').trim()); return res(!bad.length, bad.length ? bad.length+' empty' : document.querySelectorAll('.tip').length+' bubbles'); });
tAdd('Structure','labels','Every button has a name', ()=>{ const bad = [...document.querySelectorAll('button')].filter(b=> !(b.textContent.trim() || b.title || b.getAttribute('aria-label'))); return res(!bad.length, bad.length ? bad.map(b=> b.id||b.className).join(', ') : 'all named'); });
tAdd('Structure','sections','Cut list sits above Display in every tab', ()=>{ const bad = [...document.querySelectorAll('.sidepane')].filter(p=>{ const hs = [...p.querySelectorAll('section.grp > h2')].map(h=> h.textContent.trim().toLowerCase()); const c = hs.findIndex(x=> x.startsWith('cut list')), d = hs.findIndex(x=> x.startsWith('display')); return c>=0 && d>=0 && c > d; }); return res(!bad.length, bad.length ? bad.map(p=>p.id).join(', ') : 'order ok'); });
// --- visual ---
const visPane = ()=> document.querySelector('.tabpane:not([hidden])');
const rectHit = (a, b)=> a.width && b.width && a.left < b.right-1 && b.left < a.right-1 && a.top < b.bottom-1 && b.top < a.bottom-1;
tAdd('Visual','overflow','No sideways page scrolling', ()=> res(document.documentElement.scrollWidth <= innerWidth+1, `page ${document.documentElement.scrollWidth} px, window ${innerWidth} px`));
tAdd('Visual','header','Header items do not overlap', ()=>{ const els = [...document.querySelectorAll('header > *')].filter(e=> e.offsetParent && getComputedStyle(e).position!=='absolute'); const hit = []; for(let i=0;i<els.length;i++) for(let j=i+1;j<els.length;j++) if(rectHit(els[i].getBoundingClientRect(), els[j].getBoundingClientRect())) hit.push((els[i].id||els[i].className)+' / '+(els[j].id||els[j].className)); return res(!hit.length, hit.join('; ') || els.length+' items clear', 'header'); });
tAdd('Visual','hud','Readouts clear of the view buttons', ()=>{ const p = visPane(); if(!p) return res(true,'n/a'); const st = [...p.querySelectorAll('.stat')], bt = [...p.querySelectorAll('.iconbtn')]; const hit = []; st.forEach(s=> bt.forEach(b=>{ if(rectHit(s.getBoundingClientRect(), b.getBoundingClientRect())) hit.push(s.querySelector('.k').textContent+' / '+b.textContent.trim()); })); return res(!hit.length, hit.join('; ') || 'clear', hit.length ? '#'+p.id+' .stat' : null); });
tAdd('Visual','btntext','Button labels fit', ()=>{ const bad = [...document.querySelectorAll('.btn, .iconbtn, .seg button')].filter(b=> b.offsetParent && b.scrollWidth > b.clientWidth+2); return { s: bad.length ? 'warn' : 'pass', d: bad.length ? bad.slice(0,6).map(b=> b.textContent.trim()).join(', ') : 'all fit', sel: bad.length ? bad.map(b=> b.id ? '#'+b.id : null).filter(Boolean).join(',') || null : null }; });
tAdd('Visual','contrast','Text contrast ≥ 4.5 : 1', ()=>{ const lum = c=>{ const m = c.match(/\d+(\.\d+)?/g).map(Number).slice(0,3).map(v=>{ v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); }); return 0.2126*m[0]+0.7152*m[1]+0.0722*m[2]; };
  const sp = document.querySelector('.sidepane'); const a = lum(getComputedStyle(sp).color), b = lum(getComputedStyle(sp).backgroundColor); const r = (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05); return res(r >= 4.5, r.toFixed(1)+' : 1'); });
function glCheck(ren, sc, cam, host){
  if(!ren) return res(true, 'not started yet');
  const gl = ren.getContext(); if(gl.isContextLost()) return res(false, 'WebGL context lost', host);
  const hs = document.querySelector(host); if(!hs.clientWidth) return res(true, 'tab hidden');
  const c = ren.domElement; if(Math.abs(c.clientWidth - hs.clientWidth) > 2 || Math.abs(c.clientHeight - hs.clientHeight) > 2) return res(false, `canvas ${c.clientWidth}×${c.clientHeight} vs box ${hs.clientWidth}×${hs.clientHeight}`, host);
  ren.render(sc, cam); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(4), v = new Set();
  [.3,.4,.45,.5,.55,.6,.7].forEach(fx=> [.35,.5,.65].forEach(fy=>{ gl.readPixels(Math.floor(w*fx), Math.floor(h*fy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); v.add(px.join(',')); }));
  return res(v.size > 1, v.size > 1 ? `renders (${v.size} colours sampled)` : 'blank frame', host);
}
tAdd('Visual','gl.tl','TL 3D view renders', ()=> glCheck(typeof renderer!=='undefined' ? renderer : null, scene, camera, '#viewport'));
tAdd('Visual','gl.meh','MEH 3D view renders', ()=> glCheck(mRen, mScene, mCam, '#meh-viewport'));
// --- function ---
tAdd('Structure','boot','Start-up runs to the end', ()=> res(window.lsdBooted===true, window.lsdBooted ? 'every start-up step ran' : 'start-up stopped early (see the red bar)', '#hm-btn'));
tAdd('Function','watchon','Quick-check switch can be on at start-up', ()=>{ const o = APP.flags.testWatch, b = window.lsdBooted; let err = ''; try{ APP.flags.testWatch = true; window.lsdBooted = false; ovlLive(); window.lsdBooted = b; ovlLive(); }catch(e){ err = e.message; } APP.flags.testWatch = o; window.lsdBooted = b; clearTimeout(testWatchTimer); return res(!err, err || 'no error before or after start-up', '#hm-btn'); });
