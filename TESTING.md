# Testing: what the battery proves, and what it doesn't

The app carries its own test battery (click the app name → **Test**, or `npm run test:browser`). In v0.388 it has 348 checks in four groups: Maths, Structure, Visual and Function. A full run takes about 70 seconds in headless Chromium.

## Review (v0.388)

**What worked.** The maths checks (published alignments, port lengths, crossover values, room modes) and the structure checks have held steadily. The checks that restore the app's state after each test (`flowTestKeep`, `tKeepAll`) and the run that compares the app's state before and after the battery caught several leaks, including one in v0.388 itself.

**What let big errors through.** Most checks tested one part at a time: that the crossover computes, that the 3D print builds a closed shell, that a Display switch flips a setting. None checked that the parts agree with each other or with what you see. So:

- the 3D print built a closed, valid shell that ignored the midrange and tweeter in the driver list;
- the Ported box's "Show stuffing" switch passed because the setting changed, even though no lining was ever drawn;
- the crossover drawing passed because an SVG existed, with wires running through the parts;
- old capital-letter styling survived because nothing checked the look across the whole app.

**What changed.** New cross-checks test the promise the user sees:

| Test | Checks |
|---|---|
| `v388.parity` | On every speaker type (sealed, ported, open baffle, transmission line, 3D-print box) and 1 to 4 ways, every driver in the list is on the model and in the print, with no overlapping holes |
| `v388.switches` | Every show / hide switch really removes its part from the 3D scene and brings it back |
| `v388.xo` | The crossover drawing, parsed: no wire crosses a part or a value |
| `v388.hud` | Phone readouts are hidden rather than cut off |
| `v388.print`, `v388.carry`, `v388.lining` | The print box, carrying the woofer between sheets and print, Size, the lining in 3D and the cut list |
| `style.case`, `style.ctl`, `style.h2`, `style.icons` | The style rules in `STYLE.md`, on every view |

**Speed.** The battery's time is dominated by a few long function tests (chambers, optimise-everything, 4-way layouts); each runs in 2 to 5 seconds. They are kept as they are: each has caught real regressions, and merging them would lose the precise failure message. No test was deleted or loosened; tests whose spec changed were rewritten to the new spec with the same strictness, and the changelog names them.

## What the tests can't tell you

They prove the app agrees with the published formulas and with itself. They can't prove a speaker built from it will measure as shown: nothing has been built and measured yet. That is why the app is labelled beta.
