# Contributing

Thanks for helping. The most useful contributions are:

- **Measurements against the models.** Build something, measure it, and post the measurement next to the app's prediction (attach the design file from Save). This is how the models get better.
- **Bug reports** with the app version, the tab and the design file. Use the issue templates.
- **Model improvements** with a source (paper, book, published measurement) so the maths can be checked.
- **Driver data** for the Library, with a link to the maker's datasheet.

## Making a change to the code

The app is still released as one self-contained `index.html` with no runtime dependencies. You don't edit that file by hand any more: the code lives as small source files in `src/`, and `scripts/build.py` joins them into `index.html`.

1. Fork, branch, and find the part you need in `src/INDEX.md` (or run `python3 scripts/index.py src/ --find NAME`). Edit that part in `src/`. Don't re-run the split: it renames most parts.
2. A new part goes in `src/` and gets its name added to `src/manifest.json` in the right place. `build.py` refuses to build if a listed part is missing, a part isn't listed, or a part is listed twice.
3. Run `python3 scripts/build.py src/ index.html`, then `python3 scripts/index.py src/` so the index matches your edit. Commit the parts, the manifest, the index and the built `index.html` together.
4. Add or extend a check with `tAdd(...)` in the test battery for every feature or fix. Never delete a check or loosen a limit to make a run pass. If a check is wrong, say why in the pull request.
5. Update the tab's **Maths** and **Guide** text in the same change.
6. Add a `CHANGELOG` entry, bump `APP_VERSION` and the header version together, and run `npm run changelog`.
7. Keep to the style rules in `STYLE.md` (the battery checks them). Run `npm test` and `npm run test:browser` on the built `index.html`. Both must pass. Also look at the app at phone width (375 px) and on a wide screen.
8. Open a pull request describing what changed and how you checked it.

## Style

- Plain words in the interface: say what a control does and what to do next.
- Graphs use the shared `fq-*` classes. 3D models use the shared materials (`gMat`, `gEdges`).
- Anything drawn over the 3D view must stay out of the way of the model and the graph (the `cover` check enforces this).

## Licence of contributions

The project is licensed under the GNU General Public License, version 3 or later (`GPL-3.0-or-later`, see `LICENSE`). By opening a pull request you confirm you wrote the change (or have the right to submit it) and agree that it is licensed under the same terms. Keep the copyright and licence notices in place.
