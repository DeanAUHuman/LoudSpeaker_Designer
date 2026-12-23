# Loudspeaker Designer

A single-page browser app for designing loudspeakers, from the first idea to the cut list. One HTML file, no build step, no install.

**Live app:** https://deanauhuman.github.io/LoudSpeaker_Designer/

> **Beta: not yet proven in a real build.** Version numbers start at 0.3xx for that reason (0.388 followed the old 3.87). The models follow published methods (Thiele / Small, Leach, Olson, Geddes and others) and makers' data, and an automated battery checks the maths and that what the app shows matches what it builds. But **no design from this app has yet been built and measured**, so nothing here is verified against a real speaker. Treat every number as a careful starting point, check sizes against your drivers before cutting, and measure what you build. Reports of real builds, good or bad, are the most useful thing you can send (see `CONTRIBUTING.md`).

## What it designs

| Type | What you get |
|---|---|
| Sealed and ported boxes | 1D, 2D and 3D solves, cabinet wall vibration and bracing, high-signal behaviour (heat, travel, distortion); Thiele / Small response with box losses, alignments (QB3 and others), port length with end correction, port air speed and pipe-resonance checks, baffle step, passive radiators |
| Transmission lines | Quarter-wave line model with taper, stuffing and driver offset, folded layouts |
| Open baffle | Dipole cancellation from every edge path, wings, the EQ it needs, and a 3D-printable front + back tweeter waveguide |
| Horns and waveguides | Oblate-spheroid and other profiles, a rectangular planar waveguide (single or double-sided), split to fit your printer, STL export |
| Tapped horns | Folded layouts solved in 1D, 2D and 3D |
| Multi-entry horns | Unity / Synergy style horns after Danley and Keele, tap positions, delays and ripple |
| Electrostatic and planar-magnetic panels | Drive, capacitance and amplifier load, membrane resonance, trace layout, safety warnings |
| Crossover | Butterworth / Linkwitz-Riley 2nd–4th order, 2 to 4 ways (and 2.5 / 3.5), fitted to an acoustic target (modelled or measured, never textbook values), L-pads, Zobel, baffle step, E24 parts |
| Room | Modes, Schroeder frequency, boundary dips, a 3D bass solve for rectangular, L-shaped and sloped-ceiling rooms, seat and subwoofer placement |
| Measure | Sweep measurement with a microphone: response, distortion, impedance, straight into the crossover |

Every design has a live 3D model (or schematic) you can edit by dragging, a modelled response graph, readouts, Checks with one-click fixes, a cut or parts list, and Maths and Guide windows that show the formulas and their sources. The **Library** holds drivers (paste a datasheet to add one) and **Systems** (whole designs you can open, save and start on).

## Run it

- **Online:** open the GitHub Pages link above.
- **On your computer:** download `index.html` and open it in a current browser (Chrome, Edge, Firefox, Safari), or run `npm run serve` and go to http://localhost:8000.

It loads three.js (jsDelivr) and the IBM Plex fonts (Google Fonts) from the internet. Designs are saved in your browser. Save, STL, DXF and CSV downloads go through the browser. A few features need the Claude app runtime and are hidden or inactive outside it: syncing designs between devices, reading a web page into the Library, and "Find new ideas" in the Roadmap.

## Deploy on GitHub Pages

1. Push these files to the `main` branch (this repository: `LoudSpeaker_Designer`, so the site is `https://deanauhuman.github.io/LoudSpeaker_Designer/`).
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/pages.yml`, which publishes `index.html`. The address is shown in **Actions** and under **Settings → Pages**.

## Solvers

Every design runs on one shared solver core. The bar at the top picks 1D (instant), 2D or 3D: boundary elements for the sound outside, finite elements for the air inside, in background workers and on the graphics card through WebGPU where there is one. The app checks its solvers against exact answers and published results; the **Solvers** window lists them.

## Tests

```
npm test                              # maths cores in Node (multi-entry horn solver, driver-sheet parser)
pip install playwright && python -m playwright install chromium
npm run test:browser                  # the app's own battery (about 580 checks) in headless Chromium
```

The in-app battery covers maths against published results, page structure, layout and rendering, the controls, cross-checks that what the menu says is what the model, the print and the drawings show, and the style rules. It is the same one you can run inside the app: click the app name → **Test**. GitHub runs both on every push and pull request (`.github/workflows/test.yml`). What the tests can and can't tell you is in `TESTING.md`; the look the app keeps to is in `STYLE.md`.

## How the code is laid out

Everything is in `index.html`: the CSS, the three.js scenes and the models.

- **Design tabs** share one framework: `GT.<tab>` holds `defaults`, `sections` (the left menu), `compute`, `stats`, `chart`, `draw`, `cut`, `notes`, `maths` and `guide`.
- **Tests** are registered with `tAdd(group, id, description, fn)` and grouped as Maths, Structure, Visual and Function.
- **Changelog** lives in the `CHANGELOG` list. Bump `APP_VERSION` and the header with it, then `npm run changelog` writes `CHANGELOG.md`.
- **Roadmap** ideas live in the `ROADMAP` list. They are shown in the app under the app name → Roadmap.
- The pure maths cores between the `MEH-CORE-START` / `MEH-CORE-END` and `LIB-CORE-START` / `LIB-CORE-END` markers are extracted for the Node tests (`scripts/extract.js`).

See `CONTRIBUTING.md` for how to propose a change.

## Status and limits

**Beta.** The models are estimates for comparing design choices and catching mistakes. Passing tests means the app agrees with the published formulas and with itself; it does not mean a speaker built from it will sound or measure as shown. Nothing has been checked against a real build yet. Known gaps include cone breakup and real-world damping, which are only estimated or not modelled; Measure, the 3D room and the cabinet walls have not been compared with real measurements; see each tab's Maths window for what is and isn't included. The License window in the app has the safety notes (hearing, high voltage on electrostatics, workshop and structural).

## Credits and licence

Copyright © 2026 Dean Hawes. Designed by Dean Hawes, built with Claude (Anthropic).

Loudspeaker Designer is free software: you can redistribute it and/or modify it under the terms of the [GNU General Public License](LICENSE) as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. It is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

Third-party components keep their own licences; they are listed in `NOTICE.md`.
