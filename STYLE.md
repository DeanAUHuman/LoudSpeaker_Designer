# Style rules

The app keeps one look everywhere. These rules are checked by the in-app battery (the `style.*` tests), so a change that breaks them fails the build.

1. **Sentence case.** Titles, headings, tabs, menu items, window titles and buttons are in sentence case ("Ported box maths", not "PORTED BOX MATHS"). Capitals are only for the small labels on readouts (MODEL ACCURACY), table column heads and status chips. *Test: `style.case`.*
2. **Controls in a settings row** are the same width (`--sp-ctl`), have 8 px corners and the field colour, and their text is centred: numbers, readouts and drop-downs alike. On phones a number box opens the number pad. *Tests: `style.ctl`, `v388.numpad`, `v380.cards`.*
3. **Section headings stay on one line:** the title on the left, the summary centred and clipped with "…", then ↺ (reset that section, shown only when it was changed) and the arrow. × only closes a window or removes something. *Test: `style.h2`.*
4. **Show / hide switches** sit beside the heading whose part is drawn on the 3D model, and say Show or Hide when you point at them; Display doesn't repeat them. *Tests: `v388.switches`, `b1.display`.*
5. **Cards:** 12 px corners on the card colour, no borders. **Buttons:** the blue pill for the main action (Optimise), `.btn` for the rest. **Arrows** are one size everywhere (`--caret`).
6. **Icon-only buttons** always carry a title, so the words appear when you point at them (↻ Reset view, ↺, ×). *Test: `style.icons`.*
7. **Colours** come from the theme tokens (`--text`, `--accent`, `--sp-card`, …) so light and dark both work. New overlays on the 3D view are counted by the `cover` check.
