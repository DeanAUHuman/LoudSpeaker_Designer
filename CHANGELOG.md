# Changelog

Newest first. Generated from the CHANGELOG list in index.html. *Requested* is who asked for the change; *built* is who wrote it.

## v0.537.1 — 2026-12-31

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. 2D edit: every driver, passive radiator and port shows in all six views, on sheet boxes and Free shapes. A part on the far side is dashed.
- 2D edit: zoom with the wheel or two fingers and scroll by dragging in every view, not only the Right view. The fit button puts it back.
- A port length you pull or type now stays when the box changes, and the tuning follows it. Setting the tuning works the length out again, as before.
- A port pulled in 2D edit on a reshaped box now changes the design, not only the drawing.
- The warning that a port does not fit measures the box where the port stands, so it also works behind a sloped back.
- Binding posts and the terminal cup stand square on a sloped back.
- A saved tapped horn or folded horn, or a box left with its panel flex colours on, opens without an error when the page loads slowly.

## v0.537 — 2026-12-31

Requested by Dean Hawes · built by Claude (Anthropic)

- 2D edit now works from all six sides (Front, Back, Left, Right, Top, Bottom) on sheet boxes and Free shapes. Pull a handle, or press a size and type it. Auto size is gone.
- Library: your starter drivers are built in, and there are new Maths, Guide and Hornresp Outputs pages. The Guide opens with a user guide.
- Library, Systems: each of your systems has a Public or Private switch.
- A Drivers button beside Graphs shows each driver on the Response graph.
- Panel flex has a slider from 20 to 500 Hz, and boards are now held where other boards meet them.
- Section view shows solid, hatched cut faces.
- No woofer high-pass filter is set unless you set it. High-pass settings saved before this version are cleared once, so some saved designs now play a little deeper.
- An arrow marks the end of the air path. The Graphs label stands upright. Type & drivers is now called Type & Elements.
- Settings: Maths, Guide and Hornresp Outputs are at the bottom. Turning data bubbles off keeps the i icons and warnings. Amp opens filled in.
- Rectangular waveguide: the driver row names the planar the sums use, or says none is picked.
- Still in beta. Closed port tubes in 3D, and fixes to graphs for Free shape ports, held crossovers, Undo after Optimise and the phone graph window.

## v0.536 — 2026-12-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: ports have their own rows in the Type menu, under the drivers and in the same style: add a port, copy it, remove it, change its type and position, and open it for every setting. They are the same ports as in the Enclosure menu. The rows are hidden when the speaker has no port.
- Speaker type is now the first row of the Type menu, with Build from under it.
- The Enclosure menu has a new standard order: driver positions, driver chambers and bracing come before the port and the lining. An order you have set yourself stays.
- When the graph is minimised at the right, the Graphs button is the label of the bar and its text runs down it.
- Cut list: the panels of a rounded box have their true lengths, and the front board of a box with a full-width slot port is listed at its finished height, above the slot. The 3D model and the sheets show the same boards.
- The graph on the right no longer collapses to a thin strip that cannot be dragged. It happened when the graph was minimised in another window or on another device; minimising now belongs to the window it was done in.
- 2D edit has room to draw in a small window: the panel steps aside, and its button opens it again.
- Room: the Size row follows the length and the width.
- Drop-down lists inside open menu rows show one arrow, not two.

## v0.535 — 2026-12-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The Type menu is one row for each choice: Build from, Speaker type, Bands, Shape and Speaker location, then the drivers. A row with one choice drops down where it is; a + opens a row with more settings.
- Sealed box and Ported box are two speaker types, and the switch between them is gone. Speaker type is in charge on Free shape too: a Free shape says which type it is, and types that can only be built from sheets are faded there.
- Speaker location was Where it stands. In room is the starting place of every design, saved ones too: speakers out from the walls, in an equal-sided triangle with the listener. New: Outdoors, open ground with no walls, ceiling or room gain. A speaker moved by hand in the Room step makes it Custom.
- Enclosure is about the box and how it works; Material, Printing and Cut-outs sit below it under Making it. One box or a box for each woofer is under Driver chambers.
- New shapes. Sheets: Tapered tower, Cut corners, Stepped front and Hexagon, with boards, cut list, DXF and the solves. Free shape: Hourglass. Sphere, Egg, Teardrop and Capsule now carry every driver on the front, and get bigger for it; one that is too small says so and offers a size that works. A curved Free shape saved with two or more drivers opens with all of them.
- The order you give the menus is one order for every speaker type, and it stays when the app opens again.
- One Graphs button holds the graphs on every screen. Settings, Graph, Expanded graph buttons brings the row back, not on a phone. On a PC one View button holds the views.
- Room: the speakers and the seat stay inside the room, and the sliders stop at its walls.
- See print splits is in Settings, 3D print, and starts off. The height of a single driver on a flat Free shape is under Driver positions.

## v0.534 — 2026-12-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta, on a phone: one Graph button opens a tick list of the graphs, the middle of the bar is the drag handle, and one View button holds the views. Held sideways, the graph is always beside the model.
- Home, first in the views: the speaker from the front right, without perspective. It replaces Reset view.
- 3D edit and 2D edit are always written out. Undo and Redo are smaller.
- The readouts on the model are much smaller. Tap one for the rest.
- When the box volume is far off for the woofer, a readout shows the best volume. Tap it to set the box.
- After Optimise, Reset shape puts proportions you changed by hand back.
- The crossover now counts the woofer at its true 2.83 V level, 1 dB louder than before, the same as Compare and the sealed box.
- Designs with automatic fitting on are fitted again once as they open, so tweeter cuts can drop by up to 1.5 dB. With it off, a saved design keeps its own cuts and parts.

## v0.533 — 2026-12-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: every closed section shows how it is set. Sliders fit on one line. Explanations are a few words, behind the i.
- The LSD menu holds New, Save, Load and Library. In the Library, share a system with a code and open one with a double tap.
- A tool strip stands beside the model, with Undo and Redo on top and the six views above the model.
- 3D edit: press a driver or port and only its arrows show. Ports move on every wall. Parts on one wall no longer overlap, and a red X shows what is in the way.
- The model shows width, height and depth. Press a part for its own sizes, or turn on Show all sizes.
- Level replaces Sens: how loud the finished speaker plays at 2.83 V and 1 m, with box, baffle and crossover counted. Tap it for the figure at 1 W.
- Settings, Colours: nine colours, with a set for dark and one for light. Settings, Data bubbles: choose what shows on the model and the graph.
- Graphs: the response graph scrolls with the others. Settings, Graph can keep it at the top. On a phone, the curve buttons are lower, no graph is squashed, and the full screen graph fills the screen.
- Panel flex: the tone, the scale and the level stand in a small bubble on the model.
- Touch: tap a readout to see what it is, or hold a button to see its name.

## v0.532 — 2026-12-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the settings slide out of the main menu. Menu, panel, model and graph stand next to each other, and the model makes room. Press the lit step to close its panel.
- The graph starts on the right, except on a phone held upright. If you had put it at the bottom, it stays there. A new button on the bar of the graph moves it.
- Settings, Graph: Keep graph on the right. On, the graph never moves by itself. Off, it goes below while a panel is open if the model has too little room. The old Swap Graph / Settings switch is gone.
- The graph has one slim bar: grid, place, expand and fold. The curve buttons are in rows above the plot, and the key lies inside it at the lower right.
- Graphs are drawn at their real size, so the axis numbers are larger, and numbers and names no longer run into each other.
- Phones: upright, the panel comes up from the menu and the curve buttons take two rows. On its side, the graph stands beside the model.

## v0.531 — 2026-12-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The main menu is slimmer and stands on the left on every screen except a phone held upright, where it stays along the bottom.
- Solve and Optimise are at the right of the top bar, on the same line as the name, with the kind of box written beside it. Only an upright phone or a very narrow window has a second line.
- New button for the light or dark theme at the far right of the top bar. The Library button is now a book.
- Room uses the Solve button in the top bar too, with 1D and 3D, a percentage, Cancel and the reason if it fails. The Bass solver setting in the Room menu is gone.
- Easier to read in both themes: stronger dim text, outlines and graph lines, and no outline around the sections of the menu.
- The word on the button is Solve, no longer in capitals.
- Fixed: with the Off-axis graph open, a solve in 3D and then a tap on Crossover could leave the front solve at Front… for good.
- Cancel and Esc now always free the screen, also when a solve has stalled. A front solve that breaks says why.

## v0.530 — 2026-12-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. When a graph you open needs 2D or 3D, the Solve button says so, such as Solve 3D. One press goes to that mode and solves. Opening a graph never changes the mode.
- The whole app is in one mode: the box, the Crossover and the graphs always show the same 1D, 2D or 3D, and you can set it on the Crossover too.
- Solve only works out what is missing or has changed. Pressed on the Crossover it solves the box and then the front, and you stay on the Crossover.
- Solved results are kept when you go to 1D or to the other solver and back, and after an Undo.
- After a change, the solved curves and maps that depend on it stay, faded and marked Out of date. Settings that only change what is shown, such as the kind of graph, no longer throw a solve away.
- Fixed: a solved sealed, ported or open baffle design still counted as solved after a change to the size, number or place of the tweeter that changed the box.
- Fixed on phones: after a pull on a box size arrow or a driver in 3D edit, the model stayed grabbed and the next swipe changed the design. A pull now also follows the finger all the way.
- Fixed on small phones held sideways: curve keys hidden beside the 2D edit board.

## v0.529 — 2026-12-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Turning and zooming the 3D view is smoother, most of all on phones and with the sizes shown. Long sums that start by themselves wait until you stop.
- New in Settings, General: 3D graphics, with Low, Medium, High and Auto. Auto is sharp at rest and a little softer while you turn, and goes lower on a slow device. It changes the picture only, never the results.
- Pulling a handle redraws the model faster, most of all with a horn or waveguide.
- A size label over the model no longer stops your finger when you turn it, unless you can type in it.
- Fixed: on a low or small box the terminal cup could hang over the edge of the back panel.
- Fixed: a lining thicker than the box is deep gave a cut list row with a negative size.
- Fixed: Cancel while Optimise was solving kept the new sizes and said Optimised. The design now goes back to what it was.
- Fixed: on a phone on its side, the buttons of the graph did not answer while 2D edit was open.

## v0.528 — 2026-12-29

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The app opens faster and always in 1D. The loading screen stays until the menus answer, so the first press on Type works at once.
- Going between steps is faster: a step where nothing has changed is not worked out again. Optimise is faster too, with the same results.
- While a solve or an Optimise you started runs, the page is covered, with a circle that shows how far it is, and Cancel. Where the share done is not known the circle just turns.
- 2D edit no longer hides the graph, on a phone as well, so you see the curves change while you pull. On a phone on its side they sit next to each other. The Full size button is gone: fold the graph away for more room.
- 2D edit moves things by 1 mm.
- Fixed: the 3D view was not framed again when a box grew a lot while its port did not fit yet.

## v0.527 — 2026-12-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: when the app opened on the Crossover, its curve was drawn without the box until something was changed. It was off by several dB in the bass, and more on a transmission line. The parts and the saved design were right. The box is now in it from the start.
- Fixed: an open baffle with automatic fitting off said its crossover was not solved after a restart.
- Fixed: with no driver picked, a restart put a woofer into a folded horn, a tapped horn or a bandpass box, and its size changed.
- Fixed: the 3D view of a bandpass box stayed grey after a box that could not be built was put right.
- 3D edit: the readouts keep off the arrows more strictly. Small text repairs on narrow phones.

## v0.526 — 2026-12-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Bandpass is on. Its level and impedance were checked against Hornresp on three boxes, from 20 to 200 Hz. It is a 1D sum so far.
- The 3D solve of the front also takes separate boxes as one stack (new in v0.525).
- Open baffle: the 1D sum read too low above its bass peak, by more than 10 dB around 300 Hz on a large baffle, because the way round the edge was counted twice. It now agrees with five exactly solved discs within 0.6 dB and with the 3D solve of flat boards within about 1.5 dB. Crossover parts the app fitted on that sum change; parts you typed do not.
- A crossover typed in as built is saved at once and has its own Undo step. Before, it was lost on a restart if nothing else was changed after it.
- With a box for each woofer, the Undo button lights up again after a change of box type.
- View buttons that are on are filled, all of them. The graph buttons fit their column at every text size. The words under the panel flex colours stay on the screen, and the size labels step aside for the readouts.
- Fixed: a round port narrower than 20 mm came back as 100 mm after a restart or an Undo. Every number field is now checked over its whole range.
- A crossover you wired yourself still counts as solved after a restart, so its parts follow a new driver again.
- Headings in the menu keep all their words on small screens and at large text sizes, and the switches keep their full words.
- Fixed: opening a design had become slower since v0.520.
- 3D edit: an arrow says so when the driver has no more room that way. Optimise says which box it worked on when the woofers have boxes of their own.
- Fixed: changing one separate box between sealed and ported could drop a woofer. The number of woofers in the box and their wiring now stay.

## v0.525 — 2026-12-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The 3D solve of the front now takes the boxes on top of the speaker with it, as one shape. Each driver gets the level, phase and off-axis sound it has there. It also works on top of folded and tapped horns.
- Fixed: Where it stands no longer says that the folded horn plays at a place you took back with Undo.
- A readout no longer disappears when you zoom in on a phone.
- 3D edit: when two drivers lie on each other, both can still be picked.
- The names in the phone bar have a stricter check.

## v0.524 — 2026-12-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The woofer of an open baffle can have a waveguide or a horn in front, flush in the panel or standing before it. The back stays open. The bass sum is an estimate, checked against 2D solves of round baffles.
- Ported boxes with a horn before them: the mouth is nearer to you than the port, and the sum now counts that distance.

## v0.523 — 2026-12-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Folded horns, tapped horns and bandpass boxes can now be 2-way, 3-way or 4-way. The midrange and tweeter stand on top in their own small boxes, with a horn or waveguide if you add one, and are in the crossover, 3D model, cut list and sheets.
- Designs saved before this stay as they were, with one driver.

## v0.522 — 2026-12-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. New speaker type: Bandpass. The driver stands on a shelf inside the box and only the ports are heard. 4th order, 6th order with both ports outside, and 6th order in series, with round ports or slots.
- Size the box for this driver tries the air spaces and tunings for the lowest note you want, then picks a cabinet and ports that fit.
- Response, Max SPL, Excursion, Impedance, port air speed, 3D model, cut list, sheets and DXF. 1D only so far.

## v0.521 — 2026-12-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. New: Boxes, under Type, on sealed and ported designs with two or more woofers. Choose All in one box or A box for each. Each box is sealed or ported, with its own size and tuning, and they stand on top of each other.
- Boxes with the same woofer can be linked, so a change to one changes the others. If they differ, you choose which one to copy.
- Every driver has a Box row that moves it to another box. Edit opens a box, Hide takes one out of the picture without changing the sound.
- The crossover adds up the currents and the sound of all boxes. The cut list, the sheets, the DXF, the driver list and the outside size hold every box.

## v0.520 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. In 3D edit the blue arrows that move a driver now stand outside it, each with room for a finger. Hold left or right to slide it both ways across, or up or down to slide it both ways up and down. A tap moves it 1 mm, and the ring in the middle moves it freely.
- The readouts over the 3D view (design, Model accuracy, F3, Sensitivity and size) keep off the model. When the model is behind them they move to the side that is free, once it stops moving. If no side is free they go where they cover the least.
- Electrostatic and Planar are grey in the list of speaker types: they are not ready yet. A design saved with one of them still opens.
- Fixed: Solve and Optimise fit inside a small phone screen, whatever they say, also with larger text.
- The start screen has rings that keep spreading while the app loads.
- Fixed: Where it stands now goes along when you change to another speaker type. A folded horn kept its own place before.
- Fixed: on an open baffle, the crossover could be fitted again the next time the app was opened.
- Fixed: on a slow phone, opening the app on a transmission line could fit the crossover again before the line was worked out. The saved parts now stay.

## v0.519 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The quick sum of a waveguide or horn is new: it follows the wave shapes across the horn instead of one flat wave. The old one read up to 8 dB low at 3 kHz for a tweeter waveguide. It is now within about 1 dB of the 3D solve up to 4 kHz for round and oval mouths and 4 dB for rectangular ones. Crossovers with a waveguide or horn are fitted again.
- Fixed: with a horn on a woofer, the box graph and the crossover showed different levels above 200 Hz.
- Fixed: the 3D solve of the front could end with "the solve did not settle" for a horn on a transmission line. It now takes more steps, and keeps everything below the first note that it misses.
- Fixed: after Optimise, opening a system with a crossover as built, such as the House Party Speaker, lost its tweeter pad when the app was opened again.
- The External size counts a horn before the box and a box on top, and Sensitivity says that it is the driver without its horn.
- Fixed: a slot port from wall to wall stopped short of the side panel when the box grew, for example the House Party Speaker after Auto-optimise. It now follows the box and its length is worked out again for the tuning. A slot you made narrower stays as you set it, with a note and a button.
- The Solve button fills in green. The message in the middle of the screen is gone for every kind of solve, and for placing the drivers of a multiple entry horn.
- Model accuracy goes down while a horn or waveguide has only the quick sum. Opening a ready design clears the mark of an earlier Optimise.

## v0.518 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. New: Where it stands, under Type and in the Room step. Choose Open floor, Against a wall, In a corner or Custom. The speakers move there in the Room step, a horn sized by its lowest note gets the mouth for that place, and the crossover and its graphs count the bass that the walls and the floor add.
- Parts you typed in, parts fitted with automatic fitting off and sizes you set by hand stay as they are; a line says what changed. One Undo takes it all back. Designs stay as they were until you choose a place.

## v0.517 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The Solve button is now the progress bar: it fills up and says what is being solved and how far it is, such as Box 12% or Front 63%. The × on it stops the solve. The separate progress card is gone.
- A stopped solve keeps its fill in orange, and a solve that fails says why under the button.
- Fixed: on the Crossover the button said Solved after the front was solved, also when the box had changed since its own solve. It now says Solve box.

## v0.516 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. New: a Front row on each driver under Type. Choose Open, Waveguide, Horn or your own shape, with nine flares, for tweeters, midranges and woofers, up to a bass horn of 6 m with the box behind it. Woofers take one in sealed and ported boxes; the others also on transmission lines and open baffles.
- Set the lowest note, the mouth, the depth or the angles; the app works out the rest. The response, impedance, cone travel, crossover, 3D view, holes, cut list and DXF all follow.
- New: Where it sits, for every driver: flush, on the baffle, or on top of the speaker in a small closed box of its own (tweeters and midranges). The box on top is in the 3D view, the cut list and the DXF, and its own edges are in the response.
- Fixed: on a transmission line, Undo or Redo of a step that changed the line and its crossover together was lost when the app was opened again.
- Fixed: a transmission line opened from a file, a share code or the Library was gone after a restart unless you had changed it.
- Fixed: a tweeter saved without a size came back as 20 mm after Undo or a restart, which moved the drivers of the House Party Speaker in the crossover.
- Fixed: after a 2D or 3D solve of a sealed box, the crossover counted the box’s effect on the woofer twice, so its bass came out too low.

## v0.515 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: with Auto-optimise on, a transmission line that Undo, Redo, a file or a share code brought back was optimised again a few seconds later. It now stays as it is until you change something, like every other type.
- Fixed: one Undo after Optimise now takes back the enclosure and the crossover parts together. On a transmission line, Undo also takes back a step that changed both.
- Fixed: on the Crossover the button in the top bar said Solved while the front was still being solved in 3D. It now shows the percentage, on a phone too, and offers Solve front if you cancelled it.
- Fixed: two percentages were drawn over each other on the loading screen, and the Enclosure and Crossover names touched in the bottom bar on some phones.
- Fixed: switching AUTO on did nothing until the next change. It now runs Optimise on the open design straight away.
- The Crossover now says when the front was solved in 3D for an earlier shape. A front that the processor solved to a lower frequency is solved again to 20 kHz when the graphics card is ready.
- Library: Our 2-way is now called Ported 2-way. Open at start is now Open on start, coloured and ticked when it is on.

## v0.514 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The front of the speaker is solved in 3D only when something open uses it: the Crossover and its parts on every type, and the off-axis graphs and the balloon on transmission lines and open baffles. SOLVE is finished sooner, and the front starts by itself when you open one of those.
- Fixed: on a graphics card the 3D solve of a large front could stop, and the processor took over at a lower top frequency.
- Fixed: the Processor setting listed the graphics card. Each setting now shows its own device. A browser does not give the name of the processor, only its number of threads.
- Notes about a saved box list its size as width, depth, height, like the size badge.
- The line about systems in the Library is much shorter.
- Fixed: with Auto-optimise on, opening a design changed it straight away. The House Party Speaker went from LR2 to LR4 and its box grew, and the planar waveguide became a round one. A design now opens as it was saved and stays so until you change something. Undo is no longer optimised away.
- Optimise never changes the crossover type, its wiring, or the shape of a printed part. The checks still offer it as a button.

## v0.513 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Opening a saved design never changes its outside size. When the sizes found for its driver would move a board, a note gives the old and the new size and nothing moves until you press the button.
- An estimated woofer cut-out is never smaller than the cone, and always says ESTIMATE. The SS15 tapped horn no longer shows the hole of another 15 inch driver.
- Fixed: several low-ohm drivers in parallel were counted as 1 ohm at the least in the crossover.

## v0.512 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Library: Drivers and Systems are two large buttons. In the LSD menu it now reads All Drivers & Systems, and the two AI items are one, Assistants.
- Measure has its own place on the left strip, with Sound sweep, Impedance and My measurements.
- Build pack is a heading at the bottom of Lists.
- Air path switch beside Balloon and in Settings.
- Panel flex shows on the model as a still colour map, with a tone picker. Sealed and ported boxes use fixed colours against the woofer. On other types, red means the part that moves most.
- The Walls switch beside the graphs is gone. Its graph stays in the Wall vibration window.
- Fixed: a transmission line with two drivers counted as one in the crossover. Opening such a design fits its crossover again, so check the parts. Built parts and parts you set stay as saved, and a note says what changed.
- Fixed: with Fit the parts again after every change switched off, a change of woofer or wiring still moved the parts.
- Fixed: loading a Library system could give its woofer the cut-out of the starting 6.5 inch woofer (145 mm for a 12 inch one). Systems now carry the sizes from the datasheet, designs saved with the wrong hole are put right on opening, and a cut-out smaller than the cone gets a red note.
- Older saves with a wrong woofer cut-out are put right on opening, and a note says what changed. An estimated hole says ESTIMATE beside its size in the cut list and the DXF.
- A cut-out you type goes along to the other box types with the same driver.
- On a phone all steps of the main menu fit without a swipe.

## v0.511 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: a transmission line saved without its Library driver, or with its sliders set by hand, lost the woofer's coil value (Le) when you changed it to another type.
- A known Le now goes only when you pick another driver that has none, and a note offers it back.

## v0.509 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: the crossover lost the woofer's coil value (Le) on the transmission line after the app was opened again, and the loss followed you to other types.
- Fixed: woofers sharing one filter had their Le scaled twice for the wiring: four in parallel counted a quarter of what they should, two in series double.
- Fixed: an Le set by hand did not follow a change of wiring.
- The transmission line remembers its Library driver.
- Fixed: a woofer placed above the tweeter went back to the bottom when the app opened again.
- Fixed: with the woofer above the tweeter, a tweeter on a horn on top of the box still left a hole in the front.

## v0.508 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. A box you saved earlier keeps its size. When making room for the woofer would change it, a note gives both sizes and lets you choose.
- The front of a new sealed or ported box is always big enough for its woofer.
- Open baffle: series, parallel and series-parallel wiring is remembered when the app opens again.
- A saved crossover no longer fits itself again just because the app was opened, and a saved multi-entry horn stays as it was.
- The app no longer stutters just after it opens.
- A passive radiator box you reshaped in 2D edit says that the plain box is solved.
- Fixed: SOLVE could stop with a red error bar while the Walls graph was waiting for its own solve. The Walls graph also asked for a 3D solve on some starts.
- Fixed: the first change to a new multi-entry horn could not be undone.

## v0.507 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Voice-coil inductance (Le) goes with the woofer everywhere, so the crossover uses the right value. A design saved earlier keeps its own and is offered the driver’s.
- Changing the speaker type keeps the whole driver, with its hole, screw and depth figures.
- A box is never shallower than its woofer when the woofer’s depth is known, and it grows by the room the woofer takes up, so the air inside stays as set.
- 2D, 3D and Wall vibration solve the box you drew.
- The multi-entry horn follows the air temperature and altitude.
- The app starts faster.

## v0.506 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: a slot could be told that no height works when one does. Fit the slot is offered whenever a height works, and pressing it clears the note.
- A brace keeps at least 12 mm of wood between its slot and the cut-out over a port in the bottom.

## v0.505 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: the outline of a front-to-back brace could fold back on itself in the panel drawings and the DXF, beside a floor-level slot or a round port in the bottom.
- Fit the slot no longer leaves a warning it cannot clear.
- Free shape: a capsule too narrow for its driver offers a size that works.

## v0.504 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: the graph switches in Settings follow the buttons beside the graph on a computer too.
- Open baffle: drivers placed on top of each other are named, with a button that spaces them apart. Nothing moves until you press it.
- Free shape: a shape too small for its driver says so in the 3D view and offers a size that works.
- Fixed: a saved 2-way could list a midrange and an upper midrange it does not have.

## v0.503 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: braces no longer run through ports and slots, in the 3D model and the cut list. A brace is moved, cut out over the port, or left out with a note.
- Fixed: slots that cannot be built as worked out, because they are too short, folded too tight or have a gap too narrow for a side board, now say so and offer a slot that fits.
- Printed sheets give a slot’s mouth its size and position.

## v0.502 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: the wall loudness of a tapped horn could show a false spike. Horns, transmission lines and open baffles now show their ringing tones only.

## v0.501 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The woofer’s specs and cone breakup are now in the driver Library, with the rest of that driver. The crossover keeps its mounting and position, and has a button that opens the driver.
- Saving an edited driver updates the design that uses it. Only the values you changed move, and Undo brings them back.
- The breakup notch is now under Crossover.
- Fixed: editing a driver in the Library dropped its flange and screw sizes.

## v0.500 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The buttons beside the graph scroll with the mouse wheel.
- One line graph on its own keeps the normal graph height and takes its name.
- The message about solving off to the side is one line, with a progress bar while it solves.

## v0.499 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Port position: slot and round ports can go on the front, back, both, either side, both sides or the bottom.
- A slot port now runs from side wall to side wall and folds up the far wall when it is long. One button makes any slot edge to edge.
- Box stands sits under Port position.
- Fixed: braces that had no room upright were left out of the model. They are now flat shelf braces.

## v0.498 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Crossover: the woofer has the same buttons as the tweeter, and copies of a driver get their own rows.
- Parallel or series is now set in each driver’s own menu.
- Impedance correction and Baffle step are two sections, each with your design’s own figures and buttons for 3.5 dB, 6 dB or none.
- Separate amp works on every design with a crossover.

## v0.497 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Wall vibration has its own section on every design, and a Walls switch beside the graphs.
- Open baffles, tapped and folded horns, transmission lines and shaped boxes are worked out board by board, as a rough guide: shaped boxes show loudness up to 70 Hz at most with ringing tones above that, and horns, lines and open baffles show ringing tones only.
- Electrostatic, planar and multi-entry horn designs show ringing tones only. 3D printed shells are not solved.

## v0.496 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The Box section is now called Box size. 3D Print is now called Free shape, and Build from sits at the top of the Type step.
- Each driver in its own chamber is one switch, and See print splits has a switch under Shape.
- Every settings menu can be put in your own order: open the padlock, then drag a section by its handle.
- The graph switches are also in the Settings step. Graphics and Processor list the devices found and show which one is in use.
- A small SOLVE button sits beside the message that off to the side needs a 3D solve.
- Fixed: Graphics card and Solver status no longer turn up in the Crossover menu. An empty driver Library now says so.

## v0.495 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Warnings about a reshaped box (a cut-out not listed, a port short of its wall) are now written on the DXF files, printed sheets and build pack. Panels that meet at a shallow bend are sized correctly.

## v0.494 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed for reshaped boxes: side panels could lose a corner, a side port hole was cut too small, and moving the back panel could move a back port to the front. Passive radiator boxes now say when the 3D view and cut list do not follow your drawing.

## v0.493 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed the cut list from a reshaped box: panels were one wall short, corner mitres ran the wrong way, side outlines were a little off, and some driver, port and terminal holes were missing or misplaced.

## v0.492 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. After you reshape a box in 2D edit, the cut list, DXF, cut sheets and build pack are made from your drawing, the same one the 3D model shows. Before, they still listed the plain box.

## v0.491 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed one of the app’s own checks, which failed or passed depending on which check ran before it. Nothing changes in your designs.

## v0.490 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. 2D edit and the 3D model now read the same numbers. A saved drawing keeps only what you drew differently; wall thickness, port and driver sizes always come from the design.

## v0.489 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Fixed: 2D edit drew a port longer than the box cut off at the back wall, and the next change there retuned the box to that short length. The port is now drawn at its real length, as in 3D.
- Fixed: opening 2D edit and changing nothing no longer changes the design (box shape, size, tuning or driver positions).
- A port that cannot fit in the box is now a red problem, and the top bar says Can’t fit instead of Solved.

## v0.488 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Much less work is done while a screen is just sitting there.
- Where a full update is slow, holding a slider moves only the 3D model; the figures follow when you let go.
- The curve fit used by 2D and 3D solves runs in the background.

## v0.487 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. A screen you have already opened shows at once when you tap its tab; its figures catch up a moment later.
- The 3D views are drawn only when something moves or changes, to save battery.
- Solver status runs its checks one at a time, so the app answers while they run.

## v0.486 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Faster typing in the Library search: the list updates when you pause.
- Faster crossover fitting after a change to the box: an edge estimate it asked for again and again is now remembered.

## v0.485 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Pulling a 3D handle: the model follows your finger and the numbers and graph update when you let go.
- Open baffle: the slow sums for a new size now run in the background, so sliders, handles and typing no longer hold the app. The numbers dim until they are ready.

## v0.484 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Loading screen: it now stays until the app is ready, keeps moving while the app starts, and shows a progress bar with a percentage.
- Faster start: the solver self-check runs in the background, and the units pass no longer re-reads every label.

## v0.483 — 2026-12-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Sealed and ported boxes of 45 L and more still showed false peaks when solved in 3D. The solved frequencies are now placed by how many resonances the box has room for, all on one mesh, and every peak that is drawn is solved itself. An 80 L box follows a direct solve within 0.1 dB. The solve takes longer: up to a minute for a very large box.
- In a very large box the air inside is solved up to the pitch where its resonances run into each other, and the note under the graph says where that is.
- Ported boxes of 200 L and more were refused in 3D since v0.482, because a few extra points had not settled. They are drawn again.

## v0.482 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Sealed and ported boxes solved in 2D and 3D: above 250 Hz the curve showed false peaks and dips, up to 25 dB, because the sharp resonances inside the box were joined up with straight lines between the solved frequencies. They now follow a dense solve within 1 dB. The solve takes a few seconds longer.
- Multi-entry horn: a rear port that tapers in width and height at once came out too long, 632 mm where 584 is right. Compare your list if you used one.
- Multi-entry horn: the wall of the printed throat adapter was thinner than asked where the horn opens fast, 3 mm instead of 6. It is now that thick everywhere, square to the surface.
- Multi-entry horn with a second flare: its boards asked for bevels up to 67°, which no saw can cut. All eight horn boards are now mitred, with no tilt over 45° in a normal horn, and Checks says when one is steeper.
- Multi-entry horn: the boards of a wide second flare end flush with the sides of the box, so the box is no bigger than the mouth and its panels. It was up to 90 mm wider before.
- Multi-entry horn: the compression driver can sit behind the start of the horn on a longer printed adapter, to make room for the woofers. The longer path is counted in the curves.
- Multi-entry horn: a 36 dB per octave slope, LR6. With a coaxial driver, LR2 between the two diaphragms left a hole in the curve; one of them is now turned over, as that slope needs.
- Multi-entry horn: holes in the 3D model go square through the board, and the cut list names the throat adapter instead of the plate when there is one.
- Multi-entry horn: a driver that only just reaches into the boards of the second flare is now caught too.

## v0.481 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Multi-entry horn: a second, wider flare at the mouth, with its boards in the cut list, DXF, sheets and 3D model, handles in 2D edit, and in the 2D and 3D solves. Checks says when a driver runs into it.
- Multi-entry horn: a coaxial compression driver, two diaphragms behind one exit with their own crossover, and the delay between them worked out.
- Multi-entry horn: a vented rear box now has real ports, straight or tapered. The app gives their length and boards. Its bass comes from the driver's own data instead of a fixed curve, so a vented design changes a little.
- Multi-entry horn: a printed throat adapter from the round exit to the horn, with bolt holes, saved as an STL. The boards then start where it ends.
- Multi-entry horn: a design opened or changed while the drivers were still being placed was overwritten by the old one when the search finished. It now stays as you set it.
- Multi-entry horn: number boxes and buttons in the Horn, Mids, Woofers and Crossover sections ran off the right side of the menu. They now fit.

## v0.480 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Checked against real Hornresp runs, five things were put right. A long slot port now rings like the pipe it is: the graph and the 1D solver show the bump and dip near its pipe note, and the tuning stays exactly where you set it.
- Transmission line, back loaded horn and printed line: the free air behind the cone was counted as well as the air of the line itself. It is taken off once for each cone, and the 1D curve now follows Hornresp closely.
- Sealed and ported boxes solved in 2D and 3D had the same fault inside the box, which put the resonance about 3% low.
- Ported Maths and Guide say that the box leak is in the passive radiator curve too, and how to compare it with a program that has none.
- Optimise can be pressed again straight after Stop. Before, a press just after stopping was lost.
- New checks: the pointer reading on the off-axis map, the polar and the balloon must show a beam where it points.

## v0.479 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Open baffle: the extra air a flat board makes the cone move was up to 40% too high, which put the resonance slightly too low. It now agrees with the exact answer for a cone in a round board of the same area to within a few percent, and a wider board always adds more.
- The Solver status section was also listed, hidden, a second time in the Crossover and Room menus. It is listed once.
- New checks: the off-axis map must draw a beam at the angle it points, and every section may appear only once in a menu.

## v0.478 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. The off-axis map is no longer a window of its own. In room, Directivity, Off-axis, Polar and Balloon are now switches beside every graph, next to Response and Delay, in the small graph and in the full-screen one.
- In the full-screen graph In room and Directivity zoom, read out and export like any other curve, the maps read the level under the pointer, and the frequency slider, contour lines, compare and measured or solved tools sit with them. If nothing is solved yet, one button there solves it.
- Full-screen graph: the mouse wheel scrolls through the graphs from anywhere on the screen that is not on a graph itself. On a graph it still zooms.
- The Solvers window moved from under the settings to Settings, Solver status. It shows this design's 1D, 2D and 3D solvers, and a button opens the full list and its checks.
- OPTIMISE feedback moved into the blue button. The arrow at its left end lists what was changed, with Undo, what is still to look at, with its fix buttons, and what this driver cannot do better. A dot on the arrow means a check needs a look. The Optimise step is off the left strip; All checks in the list opens it.
- Fixed: at the very top frequency of the front solve (20 kHz) the curves jumped back to the estimate for one point.

## v0.477 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Crossover: Short no longer throws the part away. The part stays on the drawing, greyed out with a wire around it. Tap it and press Enable to bring it back exactly as it was.
- A part that runs across the driver to ground, such as a parallel capacitor, a Zobel or a pad resistor, has Switch off instead, because shorting it would short the amp. It is greyed out and Enable brings it back the same way.
- Shorted and switched-off parts are left out of the graphs, the solvers, the parts list and the build pack, a note says which ones they are, and they are kept when the design is saved. They work in a crossover typed in as built too.
- The baffle-step note said its coil and resistor were not in the graph. They are, and it says so now.

## v0.476 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Open baffle: the air that a baffle, its wings and its plate make the cone move is now counted. It lowers the resonance and raises Qts a little. The Goldwood example lands on the 28 Hz that Martin King measured in his frame, where it said 30 Hz before.
- A slot port that would need no length at all is marked in the list as one that cannot be built, as Checks already said.
- The check for a multi-entry horn drawn without drivers now looks at the compression driver, the mids and the woofers one by one.

## v0.475 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Slot ports are worked out from their real shape. A slot along the floor of the box was treated as a round port of the same area, which read the tuning too high: 44.6 Hz for the first House Party port, where the DATS sweep says 42.7 Hz. The new sum gives 43.0 Hz. It uses the box around the inner end and the floor under the outer end, with a new setting for a box on a stand. A slot for a given tuning comes out shorter than before, so check your list before you cut.
- Open baffle: when a driver has no Vas or Re entered, Checks now says so and names the estimate it uses. Before, those values were quietly borrowed from another driver. The Goldwood example has the maker's values.
- New checks for faults that used to slip through: a multi-entry horn drawn without its drivers, a restart that opens the example instead of your design, and a model that opens facing the wrong way.

## v0.474 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Release gates: five new checks run on every speaker type with every version. They open damaged and old saves, prove that no setting changes your driver and that looking changes nothing, build random designs and refuse the impossible ones, and compare every list and STL with the 3D model.
- Found by those gates and fixed: binding posts could sit under a woofer on the back, so they now move clear. A side driver too wide for the box, cut-outs that overlap and a slot port longer than the box are now faults with a button, not hints. A front-to-back brace is left out when the box is too shallow for it. The sealed chamber of a planar panel was missing from the list and the model.
- Multi-entry horn: a woofer could reach through the front of a short horn without a word. Auto now avoids it, and Checks says so when you place it there yourself.
- 2D edit: a printed shape too small for its driver shows its outline and handles instead of an empty board, a folded or tapped horn that does not fold has a Make it fit button, and two handles no longer sit on top of each other.
- Start here no longer brings a driver of its own: the bookshelf and subwoofer choices used to swap yours for a typical one. Your driver now goes along to every choice.
- Saves with wild numbers, such as a horn with a billion lanes, are held to sensible limits, so they cannot hang the page.

## v0.473 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. 2D edit now works on every speaker type. Folded and tapped horns, multi-entry horns, 3D printed shapes, electrostatic and planar panels open as a real section with handles: pull the mouth, throat, length, chamber or driver and the horn, cut list, graph and 3D model follow. A pull stops where the shape could no longer be built and says why. Sizes can also be typed, and the arrow keys move a handle.
- Match the subs: straight after a match the window could say that the subs and mains work against each other. In some rooms the other polarity is louder round the crossover but the bass as a whole is less even; it now says that, with the numbers.
- 2D edit on a box: the note about an open drawing no longer squeezes into a narrow column on a phone.

## v0.472 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Multi-entry horn: the entry holes of one driver could overlap, in all three presets. Holes now keep 3 mm between them, and Auto picks a layout that does.
- Multi-entry horn: the enclosure is wide and deep enough for the drivers. When that is wider than the mouth there is a front frame round it, in the model, the list, the DXF and the sheets.
- Multi-entry horn: the horn panels are listed and drawn with the length their bevelled ends need. The DXF always has the enclosure, also when it is hidden in the view.
- 3D print: a horn's throat flange has the driver's screw holes and is large enough for them. Set the number, the circle and the hole under Cut-outs.
- 3D print: STL files no longer have repeated corners or flat triangles where a shape was cut into parts. The planar waveguide counts all its parts.
- The app opens where you left off, with your own drivers. Before, every reload put the example design back over yours. You can still choose a design to open on under Library, Systems.
- Something you remove stays removed after a reload, and the driver order follows you to another device. Damaged saved values are left out instead of stopping the page.
- Choosing another number of bands is one undo step.
- 2D edit: deleting a driver, or undoing one, takes it out of the design too, and redo brings it back. Tapping a driver picks the driver, not the wall under it. Drivers that overlap and a box that is not closed are shown in amber.

## v0.471 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. Folded horn: the graph after a solve in 2D, or in 3D at a wall or in a corner, was 30 to 55 dB too loud. The count of mirror images was overwritten by the count of cells. OPTIMISE and Match the subs used that level too.
- Combination horn: in the 2D and 3D solve, air leaked from the chamber into the front horn when the cells fell badly. Choosing Both on a horn it cannot fit now sizes the horn.
- Transmission line with 2 or 4 folds: the last turn sat beside the mouth, so the last lane was a dead end. The turns are now the other way round.
- Transmission line: a base mouth is in the cut list, DXF and sheets, the return floor no longer covers half the last lane, and the sides of a leaning line are cut as they are built.
- Ported box: the box grows by the room the port takes. Slot ports: the shelf is the right length, the side can be glued, and splayed and rounded boxes get a slot that fits.
- Sloped, splayed and rounded boxes: every hole in the front is where the model shows it. Ports, radiators and pockets that do not fit are named in the notes.
- 2.5 and 3.5-way ported boxes: the port no longer runs into the bass woofer.
- Open baffle: two or more woofers get a crossover for all of them, the bottom plate fits between angled wings, and the wings of a leaning baffle have a sloping foot.
- Electrostatic and planar: the frames are cut with their windows.
- Folded horn: steep panels are long enough for their cut ends, and a throat under 25 mm is refused for back loading too.
- Build pack, Copy and CSV: right headings, one column each, and the notes with every hole's size and centre.

## v0.470 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta. 2D edit no longer opens an old drawing on a design it does not belong to. The board used to open whatever was last saved in the browser, even with two sets of drivers and a side missing.
- 2D edit: an earlier drawing that no longer matches is set aside, and Old drawing brings it back.
- Horns and waveguides: the throat is never smaller than the cone, dome or exit behind it. Pick a bigger driver and the whole horn grows with it.
- Horns: a tweeter or compression driver can be picked for a 1-way horn, and the woofer of your boxes stays as it was.

## v0.469 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Your driver stays yours, Beta. The folded and tapped horns now take the driver you are using instead of showing the SS15 one, and a horn nobody has sized yet is sized for it. A planar waveguide no longer names a tweeter you did not pick, and says so when your tweeter is not a planar.
- Every 3D view opens at an angle on the front, or on the mouth of a horn, and the horns and waveguides now show the driver at the throat. Reset and built-in designs keep your driver. Leaving a horn for a box goes back to sheet material.
- Flat-panel horn (Horn / waveguide, Geometry): a rectangular horn from sloped boards, with bevels, cut sheets and DXF, solved in 1D, 2D and 3D.
- Combination horn, Beta: on the Folded horn, Driver plays has a third choice, Both. A short horn in front of the cone carries the mids and the folded horn behind it fills in the bass. You set the front horn's length, throat and mouth. The 3D view, cut list, cut sheets, Hornresp values, sizing and Optimise all know it, and it solves in 1D, 2D and 3D. No such box has been built and measured against it yet.
- Build pack and Compare: a 2.5 or 3.5-way buys every woofer, panels too big for the sheet are named, a design that does not work says not to build from it, and the transmission line bass figure is right.
- Folded horn: the values for Hornresp are one piece per lane with the closed end in it, so Hornresp follows the app's curve within 1 to 2 dB on average.

## v0.468 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Fixes for the new parts, Beta. Match the subs: a tapped or front-loaded folded horn as the sub now has its true timing, so the advice on delay and polarity is right.
- Folded horn: the chamber of a back-loaded horn counts as the duct it is, which moves the bass closer to the 2D solve. Size the horn searches further, and says how large the box must be when nothing fits. The note about the shape counts the lanes only.
- Measured files that stop short, start late or hold no phase no longer upset a crossover fit, passive or active. Decimal commas are read.
- Cut sheets: labels no longer print on top of each other, and the Build pack warns when two openings run into each other.

## v0.467 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Compare with REW, Beta (in Measure): open a text export or an impulse response from REW and see both curves, the difference between them, whether they agree, and what usually causes a difference. Your own sweep can be saved for REW to work out as well. Impedance files too.
- Fixed: large REW text files lost everything above about 1.5 kHz when they were added.

## v0.466 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Active crossover (DSP). Filters, levels, delays and PEQs fitted to your drivers for miniDSP or Equalizer APO, with a FIR correction file for the Flex Eight. Switch it on in the Crossover step.

## v0.465 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Match the subs, Beta (Room, Seats and subwoofers): finds the crossover, delay, level and polarity that join your subs to the main speakers best at the seats, from the Room tab in 1D or 3D or from your own sweeps.
- How much do real parts vary, Beta: builds the design 200 times with real driver, box and crossover tolerances, shows where nine in ten land, how far left and right may differ, and which part is worth buying closer.

## v0.464 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Build pack, one printable file with the shopping list, the wiring picture and the cut sheets. Compare designs, two or three saved designs side by side with volume, bass depth, loudest level and cost. Both are in the LSD menu.
- Fixed: the transmission line cut list, sheets and DXF gave the lane dividers the full inside height. Each divider now has its own row and its real height. If you cut dividers from an earlier version, check them.
- Fixed: driver values fitted to an impedance sweep that starts at 5 to 10 Hz had Re and Qes too high for drivers with Fs above about 40 Hz.
- Fixed: Optimise on a 2D or 3D solve of a printed box with a port changed nothing. It now moves the port tuning, or the line length.
- The 1D model of the one-fold tapped horn uses the new corner formula and follows its 2D solve more closely.

## v0.463 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Folded horn, a new speaker type. Type in a horn or let the app size one for your driver, lowest note, box size and place in the room, and it is folded into a box of 1 to 5 lanes. Front loaded or back loaded.
- It draws the box with the air path and gives a cut list with every panel angle, Sheets, DXF and values for Hornresp.
- Solved in 1D, 2D and 3D on the solver core. The 1D solver has an exact formula for sharp corners, so it stays close to the 2D solve of the folds as drawn.

## v0.462 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Measure, Beta: Step by step guides you from the microphone to a fitted crossover, then compares the finished speaker with its design.

## v0.461 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Measure impedance, Beta: a driver's Re, Fs, Q and Le from your sound card and one resistor, and Vas, moving mass and motor strength with added mass or a small box. The values go to the Library or the crossover.
- Measure impedance also reads the tuning of a finished box and the true value of coils, capacitors and resistors.

## v0.460 — 2026-12-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Off-axis files, Beta: angles are now read from ARTA and VituixCAD names such as woofer_hor_deg+30.frd and from CLIO names, "on axis" counts as 0 degrees, and a version number such as v2 is no longer taken for vertical.

## v0.459 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Correction, Beta: the loudest clean level of a box with a passive radiator now also stops where the radiator reaches its own travel limit. It read about 1.5 dB too loud near the tuning.

## v0.458 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- 3D front solve, Beta: deep boxes and long transmission lines no longer end with "the solve did not settle". The solver takes more steps where the sound is hard to work out, and if only the very highest frequencies miss, it keeps the rest.

## v0.457 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Transmission line, Beta: a line made short is now kept tall enough for every driver on its front, so the tweeter no longer lands on the woofer. Checks also warns when positions set by hand overlap, with a button that spaces the drivers apart.
- OPTIMISE on a multi-entry horn no longer stops with an error when the solver is on 2D or 3D.

## v0.456 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Polar views, Beta: the off-axis window shows maps to the full half turn each way with contour lines, a polar chart at any frequency, and a balloon of the sound in every direction that you can turn. Keep a design to compare it with the next one.
- The balloon also shows on the 3D model, and as a polar curve in the 2D drawing. Its switch is beside the view buttons and in Settings, Display, with a transparency slider.
- 3D solves now work out the sound between the two planes too, not only side to side and up and down.
- Off-axis sweeps, Beta: Measure can take a set of angles, and files from REW, ARTA or VituixCAD are sorted by their names. The maps, balloon and report then show the real speaker.
- Crossover, Beta: Fit for the room too. The parts are chosen for the listening window and the sound in the room as well as straight ahead, from the 3D solve or your sweeps.

## v0.455 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Optimise on solved results, Beta: with the solver on 2D or 3D, OPTIMISE solves up to 16 versions of a ported box, transmission line, tapped horn, open baffle or printed box and keeps the best curve. On 3D the winner is checked again in 3D. The button turns to Stop, and Undo brings the first design back.
- Room: with the 3D bass solver, Optimise places the seat and speakers from the solved room, and Optimise subs picks positions and delays from it.
- Max SPL at high signal shows the loudest clean level at each note and what stops it: cone travel, distortion, port air speed or power.

## v0.454 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- New for Sealed and Ported, Beta: Cabinet walls, under Bracing. It solves how all six walls bend and how loud they are next to the woofer, and colours the walls by how far they move.
- The same window compares a brace, a pair, thicker boards, plywood and lining for your box, and one press uses any of them.

## v0.453 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Room, Beta: Bass solver has a 3D switch. It solves the bass in the real room, with your solved speaker playing in it, and the graph and the bass map read the result. Move the seat and it stays solved.
- Rooms can be L-shaped or have a sloping ceiling.
- New in Settings: Processor. See how many cores the browser reports, test which count is quickest, and pick how many the solves may use. More than 8 now work.

## v0.452 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- New in the menu, Beta: Measure. It plays a sweep, records your microphone, and draws the real response over the solved one, with phase, distortion and impulse graphs.
- One press hands a measured driver to the crossover, which refits to it. With the timing chirps on the other side, the real timing between the drivers is used too.
- Reflections are cut off by time, worked out from two distances, and a bass measurement at the cone can be joined underneath.
- Microphone calibration files, 1 to 4 sweeps, and a correction for a microphone whose clock runs fast or slow.
- Where a window cannot use the microphone, save the sweep, play and record it with any program, and open the recording.

## v0.451 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Tap the AMP on the crossover drawing to switch between Small signal and High signal, and to set power, what is playing, the high-pass, the amplifier's output resistance and the cable. The same settings are in Settings, under Amp.
- High signal shows how hot each coil gets, how far each cone moves, what heat and travel cost in level, and which driver gives up first, with a button that sets a power they can all take.
- Beta: loud playback is solved, not estimated. The motor and suspension weaken as the cone travels, the coil warms, and the filter feels both, on the crossover and on sealed and ported boxes. Sealed and Ported also get a Distortion graph.
- Cable and amplifier output resistance now shape the box and the crossover fit.
- 3D solver: small ports get finer panels at the opening and tune right, air inside a box is solved more exactly (the horn check about ten times closer), and hard walls, lining and fill lose the same sound as in 1D.
- A closed back behind a planar or electrostatic film is now an air column that rings, not a plain spring.
- Tapped horn: the top of the box now faces the right way in the outside solve.
- Transmission line: the arrow on the Woofer row is back at the right edge.

## v0.450 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Crossover: a slope such as LR4 now always means what comes out of the driver, filter and driver together. The parts are fitted to your measured drivers when you have picked files, else to the modelled ones, and follow every change. Unfitted table values and resistor drivers are gone from the app.
- Crossover graph: a dashed line shows each driver's target, Off target says how far the worst one is from it, and the checks say plainly when these drivers cannot reach it, with a fix.
- Beta: a new fit solves each driver first and then the whole crossover together. It is two to three times faster, holds 4-way designs much closer to their targets, and always gives the same parts for the same drivers.
- Measured drivers: picking a file in Measurements switches them on. The timing comes from the shapes, or from the files when every driver was measured from one microphone position.
- The acoustic offset is worked out from the cone and the horn, and can be typed from −400 to 200 mm. When a driver should be wired the other way round, the checks say so.
- Crossover board: tap a part or its value to edit it in place. Tap a driver for its own tools: change, duplicate, remove, slope, flip polarity, short the filter, own amp, L-pad, Zobel and notch.
- The tool bars of the crossover board and of 2D edit are one row or column, sit on the right, and snap to any of the four edges when you drag their dots.
- One Undo takes back a driver you removed, duplicated or rewired, on the speaker and in the crossover together.
- Show drivers and the transmission line's Show path line are in Settings, Display. SOLVE and OPTIMISE are more compact.
- The coil and capacitor losses of a Zobel and a notch are now counted.

## v0.449 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Lists step: the cut list is at the bottom, after the drivers and the crossover parts, and all three start closed.
- Beta: Off-axis map now starts with a report of how the speaker sounds in a room: straight ahead, listening window, early reflections, sound power, the curve at your seat, and directivity, by the ANSI/CTA-2034-A standard. It uses the solved sound at every angle, with every driver through its crossover.
- With the crossover included it also gives the ripple straight ahead, the slope in the room, the bass limit and a preference estimate, and says when the directivity steps at a crossover.
- Save the curves writes them to a CSV file.
- The 2D and 3D solves now also work out the sound behind the speaker, above and below it.
- Correction: the Crossover menu could list General and Graphics card twice.

## v0.448 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the transmission line graph runs to 1 kHz instead of 400 Hz, like the sealed and ported graphs, so the 1D line sits beside the 2D and 3D solve all the way.
- It has the baffle step curve that sealed and ported graphs already had, for a woofer on the front.
- The curve turns dashed where sound starts to travel across the line as well as along it. Above that, use the 2D or 3D solve.
- A solved line or open baffle no longer shows the colour key of the 1D graph above it, and Speaker type reads Flared port when one is open instead of being blank.

## v0.447 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the flared port in 3D Print now solves in 2D and 3D, the last design that had 1D only. The port is solved as it will be printed, with its walls, flares and inner end, in a box of your volume. It shows the tuning the port really gives, offers the setting that puts it on the frequency you asked for, and marks the note the port makes as a pipe.
- Flared ports are cut to a better length: the air each flare carries now comes from the solver. The old formula made them tune about 2 to 5 % low. If you have printed one already, expect that.
- The wall of a flared port is as thick at its inner lip as everywhere else. It used to thin out to nothing there.
- The 1D graph of a flared port includes the loss as the sound wraps round the box, like every other design. It read 3 to 6 dB high in the bass.
- Every 2D and 3D solve is more exact: the air that moves with a cone or a port outside the box read up to 10 % low, and very deep bass could show a load with the wrong sign.

## v0.446 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: a tweeter no longer gets a chamber of its own unless you ask for one. Duplicating a woofer used to leave the box too short for all the drivers, and the app then put the tweeter in a small sealed space on top. The box now grows taller and narrower or shallower instead, at the same net volume, so every driver sits on the front of one chamber. If the volume is really too small for the drivers, a note says so and offers the smallest volume that fits. The view also zooms out sooner when the model grows.
- Settings step: a new General section holds Units and Theme, which were buttons in the header. The two switches that only change what the graph draws (Show baffle step and edge diffraction, Show tolerance band) moved to Display, and the transmission line's cell size and extra lining resistance moved to a Solver section.
- The LSD menu: Settings, under AI assistant, is now AI Settings, so it is not mistaken for the Settings step.

## v0.445 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: bug sweep of the solvers, with random settings on every design tab.
- Correction: SOLVE on the tapped horn stopped with "The solve did not settle" in v0.442 to v0.444. It works again, and a check now covers it.
- The transmission line is solved to 1 kHz and an open baffle in 3D as far as its panels allow, up to 2 kHz; both stopped at 400 Hz. Their graphs follow, and say what each curve is.
- The solver bar no longer says "Design changed" when only the front to 20 kHz is still to do, and shows how high electrostatic and planar panels are really solved.

## v0.444 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the transmission line in 2D and 3D reads your Stuffing settings, including less fill towards the mouth. Before, the solver left the fibre out and asked for a lining resistance by hand.
- It is solved on the folded-air grid of the tapped horn, joined both ways to the driver and to the air round the real cabinet, and takes a few seconds instead of up to a few minutes. An MLTL mouth and the width of a round or narrow mouth count too.
- With or without fibre it agrees with the 1D line within about 1 dB below the first dip, and with the older slice solver. Every design tab now has its 2D and 3D solve on the solver core.
- The solver notes in Maths and Guide are rewritten to match, and an outdated line about open baffles on the solver bar is gone.
- On a graphics card a box in 3D goes to 20 kHz where the panels allow it, and nothing is shown past the frequency where they are too coarse.

## v0.443 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: sealed and ported boxes in 2D and 3D use the new boundary solver: every woofer and port, round or slot, is in its real place and on its real panel (the old one put them at fixed heights on the front), the inside is solved to 2.2 kHz instead of 400 Hz, and the outside as far as the panels allow, about 7 kHz without a graphics card.
- The graph shows all the bass together, the sound straight ahead with the box edges in it, and the 1D curve behind. Delay, phase, impedance, cone travel and port speed come from the same solve.
- 3D still solves the front of every driver to 20 kHz after the box, and the off-axis map shows that when it is there. This had stopped working for passive radiators in v0.442.

## v0.442 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: a ported box with a passive radiator solves in 2D and 3D, inside and outside, with the woofer and the radiators on the panels where they sit. The graph shows all the bass together, the sound straight ahead with the box edges in it, and the 1D curve behind. The crossover now sees the radiator as it is, with its notch below the tuning.
- Correction: the 1D baffle step and edge estimate, used by boxes, printed boxes and the crossover, read 1 to 2 dB high from 100 to 400 Hz and rippled too much in the treble. It now follows the 3D solve within about 1 dB.
- Correction: the air shut inside a box, solved in 2D or 3D, came out about 4 % too stiff at 30 Hz and more below. It now matches the exact formula to about 1 %.
- The automatic crossover fit also works on the worst peak to dip of the sum: in the starting box a 4-way goes from 6.0 to under 5 dB, a 3-way from 3.6 to 2.7 dB.

## v0.441 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: open baffles, electrostatics and open-back planars now have a 2D solve as well as 3D: a round baffle or panel with the same bass path, solved in about a second. It stays within about 2 dB of 3D up to 400 Hz.
- Beta: closed-back planars solve in 2D and 3D.
- Correction: a closed-back planar now has a chamber depth, and the air shut in behind the film is in the resonance and the curve. Before, the chamber was left out, so the bass shown was much too deep.
- Correction: the 1D level of electrostatic and planar panels now follows the air load at every frequency and allows for the size of the panel at 1 m. It stays within about 3 dB of the solved curves; the treble was up to 10 dB off.

## v0.440 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the multi-entry horn solves in 2D and 3D. 3D uses the real pyramid in its cabinet, with the throat and every port in its place on the walls; 2D is a round horn with the same areas. The bands, delays, level match and ripple are then worked out from the solve, with the 1D sum behind them as a dashed line.
- Beta: after a solve you can change crossovers, delays, chambers and drivers and see the result at once. Only a change to the horn, the cabinet or the ports needs a new solve.
- Beta: the solved beamwidth replaces the simple one on the graph, and the off-axis map shows all bands together.

## v0.439 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the tapped horn solves in 2D and 3D. The folded air is solved as drawn, with every sloped panel and the driver in its place, on all four graph views (response, max SPL, excursion, impedance). The SS15 stays with its Hornresp curve from 25 to 130 Hz.
- Beta: 3D adds the waves across the width and the cabinet standing on the floor, and gives the off-axis map. The solved horn feeds the crossover.

## v0.438 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: horns and waveguides on 3D Print now solve in 2D and 3D, to 20 kHz: throat loading, response with a compression driver, beam width and the off-axis map. Round horns are solved as they are; the planar waveguide is solved on its real rectangular shape in 3D.
- Beta: printed boxes, spheres, eggs, capsules and the spiral line now solve in 2D and 3D, inside and outside at once, with the driver between them. The result feeds the crossover.
- Solver core: checks that take a while run on other processor cores, so the page does not wait for them.

## v0.437 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: a solver core. Every design is written down once, in one form, and the solvers read that copy; none can change your design. Every answer comes back in one form and is checked before it is used.
- Beta: the crossover now sees the woofer in its real box. Before, only a sealed box counted: a woofer in a ported box, a line, an open baffle or a printed box was treated as if it had no box at all, so its impedance peaks and bass were wrong in the crossover. A fresh 2D or 3D solve feeds the crossover too.
- Beta: the 2D and 3D solve of a ported box is corrected. The new checks showed it up to 2.4 dB low around the tuning, with the tuning about 2 Hz low: the port was given far too much loss and the air at its inner end was counted twice. It now follows the exact answer within about half a dB, and it reads the leakage Ql.
- Beta: a new startup screen, a ripple spreading over a pond.
- Beta: Build from (Sheets or 3D Print) has a cell of its own above Material, as a full-width switch.
- Beta: Solvers, on the solver bar, lists 1D, 2D and 3D for every design as verified, estimate or not modelled, with the known-answer checks behind it.
- Beta: the Room graph shows the bass of a transmission line too, and uses a fresh 2D or 3D solve when there is one.

## v0.436 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: running the checks in the Test window leaves your open design exactly as it was: the bands, the box, the horn, the view and what is saved. Before, a 2-way could come back drawn as a 1-way and a horn could lose its port sizes.

## v0.435 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: 2D edit draws the dividers of a box whose drivers have chambers of their own, and only the woofer's chamber sets the box volume and tuning. Before, the first change made in 2D edit counted every chamber, so a 3-way grew and its tuning dropped.
- Beta: in a 4-way, 2D edit keeps the midrange and the upper midrange apart; it used to move the midrange halfway to the upper one.
- Beta: opening the app with a saved design that has several drivers in one band no longer draws a second arrow over the driver name on the copied rows.
- The reason shown when you tap a faded driver button lines up with the rest of the row.

## v0.434 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: a round port can sit on the front, a side or the back (Port, Port panel), at a height and sideways place you can type. The 3D model, box size, checks, cut list and DXF all put the hole on that panel. A port on the back keeps clear of the terminals by itself.
- Beta: a port drawn in 2D edit that leaves through a side or the back now sets the design too, so its hole is cut in the right panel. Before, the cut list and DXF still showed it on the front.

## v0.433 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the size tags on the 3D model no longer sit on top of each other. They step aside as you turn the model, box sizes keep their place first, and a short line joins a moved tag to its spot.

## v0.432 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: 3D solve for electrostatic and open-back planar panels: the film moves against the real air load on both sides, frame included, and the result is drawn over the 1D estimate.
- Their 1D bass was 10 to 20 dB too loud and the resonance too low. Both now use the published air load of a flat plate.
- Fixed: a port flange above 0 on Ported stopped the 3D model; 2D edit with no drivers logged an error.

## v0.431 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the 3D open baffle solve now sees the real baffle: its shape, wings, base and a driver set off centre. Before, it solved a plain 40 mm slab in coarse panels and read high.
- The 1D and 3D curves now agree within half a dB in the deep bass.
- The bass level of open baffles was 0.5 to 1 dB high; moving flat plates now match the published values within 1 %.

## v0.430 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: a new open baffle starts from a real layout: tweeter at seated ear height, the top 90 mm above it, width 0.618 of the height, side wings and a base.
- Start from a real layout (Baffle section) does the same for your own drivers and puts the woofers low in a 3 or 4-way.
- Open baffle: a woofer placed by hand now changes the response, and Optimise deepens the wings before it widens the baffle.
- Crossover: filter and frequency are set only on each driver's Xover row; the Crossover section no longer repeats them.

## v0.429 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Tapped horn, a new speaker type: response, max SPL, excursion and impedance, a 3D box with the air path, cut list, Sheets and DXF.
- It has the SS15 box and a one-fold box of your own, which it can size for a driver.
- Checked against two published SS15 Hornresp results: within 0.1 dB up to 130 Hz with the same inputs. Both SS15 versions are in the Library.

## v0.428 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: nested DXF for CNC (Sheets on any cut list): panels in their real shapes, a layer per operation in cutting order, dogbones, holding tabs, labels, grain and offcuts.
- Sheets shows the holes, the cut length, the cutting time and the piece left over; each sheet has its own DXF button.
- The panel DXF draws sloped sides, trapezoids, round corners, braces and horn walls as they are, not as rectangles.

## v0.427 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: enter a crossover as built (Crossover step): type the real coils, capacitors and resistors of each band, used exactly as typed.
- Beta: compare it with a REW or DATS sweep of the finished speaker: the graph shows both and says where they differ most.
- Library: the House Party Speaker now carries the crossover that was built.

## v0.426 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the link button joins drivers: tap the numbered boxes, press Link, then pick parallel, series, series-parallel or baffle step (.5). A coloured dot beside the name marks each set; tap it to change or unlink.
- Beta: the .5 driver is now a low-pass and nothing else, 1st or 2nd order, at the baffle step worked out from the front. It has its own row and follows the box width.
- Beta: series-parallel wiring for four drivers.
- Beta: separate amp channel for a band: its own amp and branch in the drawing, and left out of the main amp load.

## v0.425 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the last step on the left strip is now called Settings. It holds Display and a new Graphics card section.
- Beta: Graphics card finds your card, shows its name, tests its speed and accuracy, and has a switch to use it, a Fastest or Low power choice and a Look again button.
- Beta: a 3D solve now goes on to 20 kHz. Each driver on the front is solved with the real baffle, edges and roundover, on the graphics card when there is one and on the processor (to a lower top frequency) when there is not.
- The crossover and the box response use that result instead of the quick edge estimate while the front stays as it was solved.
- New Off-axis map: the level at every angle, side to side and up and down, with all the drivers through their crossover.

## v0.424 — 2026-12-23

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Duplicate works on every driver row (Sealed, Ported and Open Baffle). It adds a copy in its own row below, up to 4 per band: on the baffle, in the box size, in the cut list and in the crossover.
- Each copy gets its own copy of the filter, wired in parallel at the amplifier, so the drawing board shows one branch per driver and the parts list counts them all.
- Series and Parallel now work on every band with two or more drivers: they put the drivers on one shared filter. Press the lit button again for separate filters.
- Copies share the settings of the first driver in the band: change one and they all change.
- Fixed: with several woofers on one filter, the crossover used one woofer's inductance; it now scales with the wiring.

## v0.423 — 2026-12-22

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: every driver row has one row of buttons under Xover: remove, duplicate, link, series, parallel, series-parallel, separate amp channel and the move handle. Remove, series, parallel and move work now; the faded ones are not built yet and say so when tapped.
- Driver name and Xover value are centred.
- The early duplicate button in the title line is gone.

## v0.422 — 2026-12-22

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: slot ports in 2D edit. A Ported design with a slot port now opens on the drawing board with its slot, any drawn port can be switched between Round and Slot, and the slot height, width and length set the design and its tuning live. The 3D model shows the drawn box with the slot, its shelf and, when it is narrower than the box, its side wall.
- Beta: a drawn round port can leave through the left or right side panel (Exit, in the port settings). The 3D model shows it there.
- The mouth of every drawn port shows on the outside of the 3D model. The drawing board cut list has the slot shelf.
- Roadmap: the idea to browse loudspeakerdatabase.com inside the Library is dropped. Opening its search in your browser and pasting a driver page back still works.

## v0.421 — 2026-12-19

Requested by Dean Hawes · built by Claude (Anthropic)

- Driver rows: a small duplicate button in the title line of a woofer row adds one more identical driver (up to 4); the × on a woofer row of several drivers takes one away first.
- Beta: Box corners drawn in 2D edit are cut to their joints in 3D (a mitre where two walls meet, a butt where a shelf meets a wall), so the corners no longer double up.
- Open baffle: the bottom plate is as deep as the wings, so the wings always stand on it, with angled wings too.
- Open baffle: the tweeter sits at seated ear height (1050 mm) by default, with the baffle 1300 mm tall; it stays there when the bands change until you set the height yourself.
- Open baffle: the Tweeter waveguide row is gone unless the design already uses one.
- Several identical woofers show on the woofer row as 4 × name, so the menu agrees with the model.
- The app always opens with the Type settings open and the graphs open.
- Sealed and Ported: a compression driver can sit at the back of a horn on top of the box (Tweeter, Compression driver on a horn), flush with the front. The House Party systems use it, with the window braces and a 400 x 300 x 800 mm box shape.

## v0.420 — 2026-12-19

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the move handle (the six dots) sits in the bottom-left corner of each driver row, under the × and level with the Xover line, and the whole driver row is a move handle: press anywhere on it that is not a control and drag (a short press first on a touch screen, so the panel still scrolls). The + Add driver row is always at the top of the driver list; a Library driver picked after it goes to the slot its kind belongs to (a tweeter or midrange adds its band).
- Beta: every driver row has a ×, the woofer and a single driver too. Removing the woofer of a 2, 3 or 4-way makes the lowest driver left the box woofer: its own Fs, Qts, Qes and Re are used, Vas comes from its sensitivity, and the size and Xmax are estimates (a note says so; pick the real driver in the Library). Removing the last driver empties the design: no model, graph or readouts, and a + Add driver card that opens the Library.
- Beta (phones and small windows): the readouts over the 3D view step aside whenever a tall graph would cover them. The graph height handle shows as a line across the whole width of the graph. The full screen graph window is much more compact (a small title, the buttons and curve switches each in one scrolling row, smaller legend chips) and has a bar along the bottom that shows the values where you tap or click a graph, on one line that never runs over.

## v0.419 — 2026-12-19

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: removed the line "Inside the optimised window. A change that takes it out turns this blue again." from the bottom of the menu; the Optimise button already shows that state.
- Beta: the new × that removes a driver now marks each step it takes (kept on this device). If the app ever stops during a removal, the next start shows a note with the step it reached, so the cause can be found. The × also no longer refreshes the speaker and crossover twice.

## v0.418 — 2026-12-19

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: a small × sits to the left of each driver's move handle (the six dots) on the Speaker type step. It removes that driver and its band: the drivers left keep their own settings and fall into the standard slots (a 3-way without its tweeter becomes a 2-way whose tweeter is the old midrange).
- Beta: the floating readouts, view buttons and size boxes in the model space are more compact and scale smoothly with the window width.
- Beta: Show dimensions now shows the sizes on the model whether or not Edit is on (you can only type into them while Edit is on). A compact Dims button sits left of Reset view in the model space and drives the same switch.

## v0.417 — 2026-12-19

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Crossover Wiring: Series (2-way, 1st order): the woofer has a capacitor across it, the tweeter a coil across it, and the two are chained so they share one current. It is solved as that one network (the drivers load each other), with its own wiring line and parts list. Zobel, notch and baffle-step parts are not modelled in series, so they are left out of its list.
- Beta: New in the app menu, above Library, starts a blank design: it goes to the 2D drawing board with an empty sheet (on the Sealed, Ported or Open baffle tab you are on, otherwise Ported). The model stays as it was until you close a box, then it follows the drawing live.

## v0.416 — 2026-12-18

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the 3D edit handles and the 2D drawing are now one thing. When the model shows a drawn profile, the yellow handles sit on the drawn box (its real width, height and depth) and pulling one scales the drawing, so the design, the response and the drawing all follow, and the shape survives. Typing a size into the 3D dimension tags does the same, and the depth tag reads the drawn depth. Moving a driver in 3D (or in its position settings) moves it in the drawing too.
- A Dims switch sits left of Undo on the drawing board (it replaces Sizes at the far end) and drives the same Show dimensions setting as the 3D edit view.
- The AUTO word beside the Solve, Optimise and 2D solver switches is gone on every screen size; the switches keep their tool tips and screen reader names.

## v0.415 — 2026-12-18

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: 2D edit now updates the design live as you draw. Use in design is gone: the volume, the port tuning, the width and height of the front and the driver heights go into the Sealed or Ported design after every change, and the editor Undo and Redo take them back. The tile at the bottom reads Live when the design holds what you drew.
- The normal 3D model shows the drawn profile (a stepped or L-shaped box, sloped panels, curves) while the design still holds what the drawing wrote; change the volume or proportions in the settings and the model goes back to its own box, so a drawing never shows something the numbers no longer match. The response, baffle step and driver layout follow the drawn front and the drawn volume; the depth used by the maths is the volume divided by the front area.
- The 3D preview side panels are cut to the drawn outline instead of its bounding rectangle, and the toolbar wraps so no button is cut off.
- Not done yet: stuffing and the number labels still use the plain box, and a drawing with the port on a side or a slot port is not shown in the model.

## v0.414 — 2026-12-18

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: measurements on the graph. In the full screen graph window, Import puts a REW text export, a DATS impedance file or an FRD / ZMA file on the graph as a dotted curve, level matched to the model, with a line saying how far the model is from it (RMS dB) or where the impedance peaks are. Match level and Clear measured sit beside it. Nothing changes the Modelled only label: one measurement in one room is not a verdict.
- Two reference systems in the Library: the House Party Speaker as measured (Bianco 12MW200, original 17 mm slot port) with its real REW sweep and DATS impedance, and as now built (new 30 mm port); and the MJK open baffle (Goldwood GW-1858 in an H frame, from Martin King's paper). Against the real DATS file the model puts the two box resonances within 1 Hz and the port length within 2% of what was built.
- Fixed: the Delay, Phase, Impedance, Cone travel and Port speed curves used a fixed port leakage of 7; they now use your Ql. The House Party DATS file fits Ql about 30, and the modelled impedance peaks (51 and 97 ohm) then match the measured ones (51 and 96 ohm).
- Crossover drawing board: type a part value and the graphs and the parts on the right follow as you type; after a change a round undo button (and, after an undo, a round redo button) appears on the part card.
- Type step: each driver now shows its crossover as one link, such as LP_LR4 or HP_LR4. The drop-down and the values are gone from there; tap the link to go to the Crossover step.
- Fixed: the readouts over the 3D view (Summed ripple, Lowest impedance and the others) no longer wrap or spill out of their boxes when the space is narrow.
- Not done yet: the SS15 tapped horn (the app has no tapped horn model, so it is on the roadmap rather than shown with a made-up curve), and the horn driver measurements (the crossover tab fits standard filters; it cannot take the as-built component values yet).

## v0.413 — 2026-12-18

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: every graph in the full screen window now carries a "Modelled only" label. Tap it to see what that graph uses, what it ignores, what it assumes and what it has been checked against. Nothing has been checked against an outside source yet, so no graph claims more.
- New wiring tests change each setting and confirm the graph moves when it should, and that a graph which ignores a setting says so. They found that the Impedance, Cone travel and Port speed graphs ignore the Ql setting (a fixed value is used) and that these curves ignore baffle size, driver position and edge roundover; the register now says so.
- Smoothing selector (Off, 1/24, 1/12, 1/6, 1/3 octave) at the bottom of the curve buttons in the full screen graph. Curve buttons are more compact on a computer; phones keep the taller buttons.
- An AUTO switch on the Optimise button runs Optimise again about a second after you stop changing the design.

## v0.412 — 2026-12-18

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: smoother scrolling through several graphs on a phone. The whole graph window now scrolls as one page with the curve buttons staying at the top, and an up or down swipe on a graph only scrolls (it no longer drags the graph). Swipe sideways to move along the frequencies and pinch to zoom.

## v0.411 — 2026-12-18

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Cut list is now Lists, with a driver list and the crossover parts. The crossover board keeps all its buttons on the right, and List goes to the parts. The graph hide arrow stays at the right end. Start here and Beginner mode are gone from the app menu; Which box is in the Library.

## v0.410 — 2026-12-18

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Crossover Solve now reads SOLVE after you change a part and solves it; AUTO switched on solves too. Smaller amp block, tools grouped as Edit, Wire, Parts and Add, snap choices shown only with Wire or Split, smaller graph curve buttons, and no view name in the header.

## v0.409 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Crossover step: the drivers are the same menu rows as on the Type step, with their parts under Xover. SOLVE is in the top bar. Repeated readouts and buttons over the drawing are gone. Fixed the Xover fold arrow landing off its row.
- Beta: the Crossover step is now a drawing board. Add, move, wire, trim and delete parts and the response, impedance, parts list and Xover menu follow live
- Each driver has its own Xover row on the Crossover step, with every part value editable; editing turns that driver to Custom
- Warnings for a driver that is not connected, a shorted amplifier, or bass reaching a tweeter
- Every part is a value you can buy: common capacitor, coil and resistor values, two combined when one is not close enough
- Each coil has its own wire gauge and DCR
- Fix: 2.5 and 3.5-way with a baffle-step coil now list one for each woofer

## v0.408 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: fixed the Xover row under a driver not opening when clicked.

## v0.407 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: with the graph swapped to the right, the settings along the bottom can be dragged taller or shorter.
- Smaller Solve and Optimise buttons in the top bar.

## v0.406 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Solve and Optimise moved to the top bar (a slim row under it on phones).
- The model now stays centred and scaled into the space the graph does not cover.

## v0.405 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Swap Graph / Settings is now a switch at the top of Display.
- When swapped, the Solve and Optimise buttons stay pinned below the settings.

## v0.404 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: Display has a button that swaps the graph and the settings on a wide screen, with the graph on the right and the settings along the bottom.

## v0.403 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: a second click on the current step hides the right menu so the model and graph fill the space, and a handle on the top edge of the graph sets its height.

## v0.402 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: graph divisions can be set from a grid button beside the graph title (dB per line, fine frequency lines, fine lines on other graphs). The full screen icon now sits left of the fold arrow.

## v0.401 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the full screen graph window has the same curve buttons as the small graph panel. Each curve that is on gets its own graph, with zoom, readout, data copy and downloads, and the 2D or 3D response once solved.

## v0.400 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: description lines are gone from the menus, Xover opens like a driver row, the graph header is one short line, the full screen button is a crossed-arrows icon at the top right, and the curve buttons are narrower.

## v0.399 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: the driver Connector is now called Xover, sits close under each driver, lines up with the driver name and model, and has its drop-down arrow.

## v0.398 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: 1D, 2D, 3D, Solve and the Auto switch are now one bar; Solve and Optimise are in capitals; each driver shows its Connector without opening it.

## v0.397 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Beta: each driver under Type has a Connector choice: none (direct to amp), the crossover, or a custom filter.
- 2D edit opens on the Enclosure step, groups its tools, names each driver (double-click for the Library) and adds new drivers to the driver list. A midrange tool is new.
- Solver sits above Optimise with Auto-solve on; the Optimise explanation now shows on hover.

## v0.396 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- New, beta: 2D edit, a side-profile drawing board with panels, curves, drivers, ports, open ends, braces, damping, dimensions, snapping, trim, extend, split, undo and redo, 3D preview, cut list and SVG export.
- The Edit button on the model is now called 3D edit.

## v0.395 — 2026-12-17

Requested by Dean Hawes · built by Claude (Anthropic)

- Open baffle: the bass level is now worked out from the real outline, wings and plate. It was about 9 dB too high, so the boost and cone travel shown are much larger than before. The dipole peak and ripple are unchanged.
- Beta: not yet checked against a built open baffle.
- The default power on the ported box and the built-in 2-way is now 2 W: without the high-pass, more than that drives the cone past Xmax below tuning. The default open baffle is wider, at 1000 mm, and aims for 93 dB.
- The 30 Hz high-pass preset is gone from the ported box, the built-in 2-way and older saved designs. The high-pass filter setting itself remains.

## v0.394 — 2026-12-16

Requested by Dean Hawes · built by Claude (Anthropic)

- New, beta: a Solver switch (1D / 2D / 3D), SOLVE button and Auto-solve under Optimise for Transmission Line, Sealed and Ported; curve switches on every graph; one woofer across designs; the starting TL woofer now shows its name.
- New: boundary elements work out the sound outside the box, including box diffraction, with a polar plot.
- New: pressure field maps, and FRD and ZMA export. Not yet checked against measurement; stuffing, lean, tweeter and Le are not modelled.

## v0.393 — 2026-12-12

Requested by Dean Hawes · built by Claude (Anthropic)

- Still a beta. Typing a number updates the graph and the model as you type (a moment after each key), not only when you press Enter; a half-typed or out-of-range number waits for Enter, which keeps it within limits and says so.
- Click a name under the graph (in the box, driver alone, band…) to hide or show that line in the small graph too, not only in the expanded window. Your choice is remembered.

## v0.392 — 2026-12-12

Requested by Dean Hawes · built by Claude (Anthropic)

- Still a beta. Edit mode: the box handles are yellow arrows (faces and corners; the edge handles are gone), and a drag now follows the mouse along the arrow at half speed in 5 mm steps (hold Ctrl for quarter speed in 1 mm steps), so a small move is a small change.
- Edit mode: each driver has a blue move handle at its centre. Hold Shift to move it only across or only up and down; it clicks onto the centre line when within 5 mm.
- Compact readouts (v0.418): the floating readouts, view buttons and size boxes in the model space scale smoothly with the window width, so they take less of the view on small and mid-size screens.
- Sizes on the model (v0.418): with Show dimensions on, or the Dims button beside Reset view, the sizes are drawn on the Sealed and Ported models whether or not Edit is on. They can only be typed into while Edit is on.
- Removing a driver (v0.418): the × to the left of a driver's move handle removes that driver and its band. The drivers left keep their own settings and fall into the standard slots, so a 3-way without its tweeter becomes a 2-way whose tweeter is the old midrange.
- Edit mode: the sizes are drawn on the model and follow every drag: the box width, height and depth, each driver and port centre height, the distance across from the left edge, the port Ø and cut-out Ø, the gaps between holes and to the top edge (red when tight). Click a size, type a new one and press Enter; Esc cancels. Show dimensions (under Show drivers in Speaker type) turns them off, and is remembered.

## v0.391 — 2026-12-12

Requested by Dean Hawes · built by Claude (Anthropic)

- Speaker type: Ways is now called Bands, and the switch that shows or hides the drivers sits just under it (it was on the Woofer row).
- Still a beta. The driver model is rebuilt as one joined profile: the surround rolls from the cone edge onto the frame with no gap, the cone runs down to a voice-coil former that reaches back to the magnet, the dust cap sits on the cone, and a spider sits behind the cone. Every part is solid from both sides.

## v0.390 — 2026-12-09

Requested by Dean Hawes · built by Claude (Anthropic)

- Still a beta. Bracing is rebuilt the way braces are really made: a window brace across the inside from side to side, and (Pair) a second one from front to back that interlocks with it on the centre with half-lap slots. Ribs run round the edges and between windows with rounded corners; rib width, corner radius, rows (Auto keeps the windows about square) and columns are yours to set. The side-to-side brace stands behind the deepest driver or port, and the front-to-back one is cut back where a driver or port on the centre line reaches into the box. Both go in the cut list with their windows, slots and notches. Older 1–4 shelf-brace settings become the interlocked pair.
- Drivers are drawn from their sizes: flange with its screw holes, surround, cone, a dark dust cap, basket, magnet and back plate, as deep as the datasheet says. The SB Acoustics SB23NRXS45-8 is the reference it was checked against (frame Ø234, 8 × Ø4.3 on Ø219, 8.5 mm flange, 80.7 mm deep, Ø120 magnet); a Library copy of it gets those sizes filled in. Mounting depth and magnet size now come over from the Library.
- Phones: the step bar along the bottom fades out at the edge and shows an arrow when there are more steps to scroll to.

## v0.389 — 2026-12-09

Requested by Dean Hawes · built by Claude (Anthropic)

- Still a beta. Material now comes first on every enclosure, with its thickness: the board thickness on sheet boxes, the wall and front plate on the 3D print. The print reads like a sheet box: Material, Box, Shape, Port, Lining, Printing, Cut-outs. The group labels are gone.
- 3D print: the old Stuffing (None / Some / Full) is now Lining, as on a sheet box: pick the material, thickness and walls; it is drawn as light blue panels (a thin layer inside a curved shape), it sizes the box, and it is in the parts list. Older designs move over by themselves.
- 3D print: a show / hide switch on the Printing heading shows the printed parts in their colours or the shape as one piece. The print starts as one piece (Split into printable parts is off), so you can split it your own way; switch it on to have the app cut it to fit your printer.
- The floor grid starts off, and the app remembers whether you turned it on.
- Click Display a second time to go back to the step you were on.

## v0.388 — 2026-12-09

Requested by Dean Hawes · built by Claude (Anthropic)

- Version numbers now start at 0.3xx, and the app says beta: every model here is built from published maths and makers' data, but no design from it has yet been built and measured. 0.388 follows 3.87.
- 3D print: a new Square-edge box (now the default) takes the woofer, midrange and tweeter on its flat front, in the order set under Type & drivers, with every hole in the print and every driver in the model; the rounded and tapered boxes do the same. Curved shapes hold one driver and say so, with a one-tap switch to the box.
- 3D print: switching between sheets and the print keeps your woofer, and the print is sized for it. Size (Compact, Balanced, Max bass or Custom) replaces the Compact section. Flared port is no longer in the shape list.
- Show / hide switches sit on the headings whose part is drawn (Box air colour, Stuffing or Lining, the woofer row for the drivers) and say Show or Hide when you point at them; they left Display. Ported lining is now drawn as light blue panels on the walls it covers, and listed in the cut list.
- Crossover drawing: each value sits inside its part, wires stop at every part, and 3-way and up get one row per driver.
- One look everywhere: sentence case (no capitals) for titles, headings, tabs, menus and windows; numbers and drop-downs centred; heading summaries centred and clipped on one line; section reset is a ↺ inside the card; arrows 25 % bigger; a smaller Optimise (Optimised ✓); Reset view is the ↻ icon; Edit in green; Type & drivers tidied (no × on driver rows, the auto-pick note in an i, Box in the type list).
- Phones: number boxes open the number pad; readouts that do not fit across the 3D view are hidden instead of running off the edge. Passive radiator: the face it sits on is right under Port type.
- Tests: new cross-checks that what the menu says is what the model, the print and the drawing show (every driver on every speaker type, every show / hide switch, crossover wires, phone readouts, lining, the print box), and style-rule checks on every view. Rewritten to the new spec: b1.display, b11.drvswitch, print.ui, b5.layout, v380.cards and v384.splash.

## v3.87 — 2026-12-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Type & drivers: the separate Drivers, top to bottom list is gone. Each driver row now has a six-dot handle on its left: drag it up or down (or focus it and use the arrow keys) to change the order on the front.
- Any driver can go anywhere, the woofer included: woofer on top, tweeter at the bottom, or anything between. Boxes move the woofer chamber (with its port, slot, braces and stuffing) up or down and stack the other chambers above and below it; the line and the open baffle make room for drivers above and below the woofer.
- Transmission line and open baffle 3 and 4-way: the drivers no longer overlap. The line lowers or raises the woofer just enough to fit the others, and the open baffle grows if it must; a note says if the front is simply too short.
- Choosing 3-way or 4-way now fills an empty midrange (and upper mid) with a driver that suits the woofer: sensitivity close to it and a size that fits the band, from a small built-in set (SB Acoustics SB12NRX25-4, SB12MNRX25-4, SB15NRXC30-8 and SB65WBAC25-4; Dayton RS100-4, from the makers' data sheets) plus your Library mids. A driver you already chose is kept. A note under Speaker type says what was picked.

## v3.86 — 2026-12-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Type and Drivers are one step now. The Type step (titled Type & drivers) holds the speaker type, the ways, the Drivers, top to bottom list and every driver's settings under it, in the order they sit on the front (tweeter at the top, woofer at the bottom). The separate Drivers step is gone from the step bar, and folding Speaker type no longer folds the drivers.

## v3.85 — 2026-12-08

Requested by Dean Hawes · built by Claude (Anthropic)

- The app no longer opens the Start here window by itself. It is still in the header menu.
- Box chambers: a dome tweeter no longer gets a chamber of its own (its back is already sealed). It sits on the front of the chamber below it: the woofer's in a 2-way, the midrange's or upper mid's in a 3 or 4-way. If the box is too short for both, the tweeter gets a small space of its own on top, and a note says so. Tick "Tweeter in its own chamber" (now "Each driver in its own chamber") under Driver chambers for an open-back tweeter or ribbon.

## v3.84 — 2026-12-08

Requested by Dean Hawes · built by Claude (Anthropic)

- The app now starts in dark mode. The sun / moon button in the header still switches to light, and your choice is remembered.
- A load animation: while the app starts, a speaker cone gently breathes in and out with sound rings rippling from it, over the app name and version. It fades away as soon as the app is ready, follows light and dark mode, and stays still if your device is set to reduce motion.

## v3.83 — 2026-12-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Drivers step (now part of Type): the midrange, upper midrange and tweeter settings now open right there. Opening the tweeter no longer jumps to the crossover (they are the crossover's settings, lent to the speaker, and go back when the Crossover tab opens).
- Multi-entry horn: Ways shows whole numbers only (1 to 5); 2.5 and 3.5-way are gone. 2-way and 3-way are modelled; 1, 4 and 5-way are shown greyed out for now.
- Sealed and ported 2, 3 and 4-way: the box now grows so every driver fits on the front (a 4-way ran off the bottom). The woofer keeps its chamber and net volume at the bottom; the midrange, upper midrange and tweeter each get their own sealed chamber above it, with dividers in the model and the cut list. Their sizes are under Driver chambers (0 = auto).
- Transmission line: choosing 2, 3 or 4-way now rebuilds the model with the tweeter and mids on the front (it only showed the woofer). They stack down from the top, and a note says how far to lower the woofer if they do not fit.
- Speaker type: a new Drivers, top to bottom list. Drag a driver by its handle (or use its arrows) to change the order on the front; the model, cut-outs and crossover baffle maths follow. Tap a driver to open its settings; the woofer stays at the bottom.

## v3.82 — 2026-12-07

Requested by Dean Hawes · built by Claude (Anthropic)

- Fixed: after opening Room (or Crossover) from the step bar, tapping Type or Drivers stayed on the room view (Drivers even said "none on this design") and Cut list was greyed out. Type, Drivers, Cut list and Enclosure now take you back to the speaker; Display and Checks still show that tab's own.
- Phones and small tablets: the separate show / hide controls button in the header is gone. The step bar along the bottom already opens a step's panel, tapping the lit step again closes it, and tapping the model behind closes it too.

## v3.81 — 2026-12-07

Requested by Dean Hawes · built by Claude (Anthropic)

- Loudspeaker Designer is now free software under the GNU General Public License, version 3 or (at your option) any later version. The License window says so, with the no-warranty notice, a link to the licence and a link to the source code on GitHub (github.com/DeanAUHuman/LoudSpeaker_Designer). Anyone may use, study, change and share it; a changed version that is shared must keep the same licence and offer its source.

## v3.80 — 2026-12-07

Requested by Dean Hawes · built by Claude (Anthropic)

- A new settings panel on every tab, like Chrome's menu: each section is a tinted card, an open one holds white cards for each group of settings (named above them), and every control sits inline in one column on the right, numbers starting where the drop-down text starts. Headings are plain 14 px text with the summary and the arrow on the right. Nothing is stepped in any more, and the Simple / All settings switch is gone: every setting always shows.
- The settings are regrouped in a logical order. Sealed and Ported: The box (Box, Port, Lining or Stuffing), then Building it (Material with the Board thickness, Shape, Bracing, Cut-outs, Driver positions), then Graph (Limits & graph). Open Baffle: Baffle, Wings & base, Cut-outs, Driver positions. The TL: The line (Line tuning, Stuffing), then Material and Enclosure. Free shape gets its own Cut-outs. The Crossover splits into Crossover, Woofer model, Impedance & baffle step and Parts. Long two-way choices in the control column are drop-downs; Material says Build from: Sheets / Free shape on one line.
- Ported lining: pick the material (bare, felt, foam, Dacron, denim or wool), its thickness and the walls it covers (all, back and sides, back only). It sets how much bigger the box acts and how much it soaks up (25 mm of felt on the back and sides is the old Lined), with a Checks note and the Maths. Bracing shows what is picked next to its heading.
- Seven panel helpers: a red or amber dot on the heading of any section a check is about, with the warning at its top; pointing at a setting lights up its part on the Sealed or Ported model (port, air, lining, braces, drivers, boards); drag a setting's name left or right to change its number; a ↺ beside any setting you changed puts just that one back; Find a setting at the top of the panel; the sections you leave open on each step are open again when you come back; and typical presets inside a section (Port: the widest port that fits the box, or Fit the slot; Lining: Dacron 25 mm; Bracing: Auto, 400 Hz, MDF), each with an Undo.

## v3.79 — 2026-12-07

Requested by Dean Hawes · built by Claude (Anthropic)

- Library → Load → From an impedance measurement, tested with a DATS V3 sweep of a Vifa TC9FD: the fit was off (Re 7.38 Ω where the sweep reads 6.68 Ω, Qts 1.47 where it is about 1.1, 8 % fit error) because it guessed Re from above the resonance and forced one shape of voice-coil inductance. Re is now read from the flat part below the resonance when the sweep reaches it, and the coil is fitted both as a semi-inductance (with its own slope) and as Le plus a lossy R2 ∥ L2 (as DATS and LIMP do), keeping the closer one: the same sweep now fits to 2.5 % and agrees with DATS.
- New "Test leads (Ω)" box: for a sweep taken before the leads were zeroed, their resistance comes off Re and Qes.
- The fitted driver is named from the file (VIFA_TC9FD_18-08.zma → brand VIFA, model TC9FD 18-08) instead of "Fitted driver"; every fitted value says "fitted from " instead of "worked out from the other values"; a typed cone area is kept even without the added-mass sweep; and the message says how to save it (tick, then Save to library or Use on this tab) and how to get Vas, instead of "press Add", which was not a button.

## v3.78 — 2026-12-06

Requested by Dean Hawes · built by Claude (Anthropic)

- Phones: the design you are working on (for example "Ported box · 2-way") no longer squeezes into the header. It sits in its own cell floating above Model accuracy, with the readouts strip just below it.
- Ported: switching the port to a slot now sizes the slot to fit the box: as tall as it can be across the full inside width while still leaving room behind it inside the box (never thinner than 12 mm; narrower instead). Before, the default 2-way became a 242 × 50 mm slot 1.28 m long. A slot that is still longer than the box gets a "Fit the slot to the box" fix, and "Switch to a slot port" fits it too.

## v3.77 — 2026-12-03

Requested by Dean Hawes · built by Claude (Anthropic)

- Transmission Line: Stuffing → Fill at the mouth end. The fill can now fall off along the line, heavier at the driver and lighter toward the mouth (100 % = even, 0 % = none left at the mouth). The line is solved in eight sections, each slowed and damped by its own fill; the build length keeps the tuning from the travel time through them; the fill in the model thins out toward the mouth; the note, the checks and the Maths say how it is spread.
- Driver data and what it suits: Transmission Line, Sealed and Ported check that Fs, Vas and Sd agree (the moving mass they imply) and that Qts is not above Qes, which catches a Vas typed in ft³ or mL. The Transmission Line also flags a low-Qts driver (lean bass in a line) with its EBP and the box types it suits, and "See which box suits it" opens "Which box suits my driver?" for the line's own driver.

## v3.76 — 2026-12-03

Requested by Dean Hawes · built by Claude (Anthropic)

- Sealed and Ported: two new graphs (Limits & graph → Graph). Group delay: how late each frequency arrives, from the same complex model as the response (the high-pass filter's phase included), with one period (1/f) as a guide. Step: the box's answer to a sudden step, as a % of the mid-band level, so ringing and overshoot show. The graph window and the cursor read the time axis in ms.
- Sealed and Ported: Inside modes. The standing waves between the walls (n·c/2L along the height, width and depth) are marked on the graph, the ones in the woofer's band in red; the model shows the planes where the air moves most, which is where the fill works best; the notes and Maths list them.
- Sealed and Ported: Bracing (under the Enclosure). None, Auto or 1–4 window braces across the height. Auto adds braces until the largest free panel rings above the target (400 Hz by default) for MDF or birch ply, keeps them clear of the drivers and ports, grows the box by the volume they take, and puts them in the cut list (with the window size and heights) and in the model. A box whose panels ring below 300 Hz gets a "Brace it" fix.

## v3.75 — 2026-12-03

Requested by Dean Hawes · built by Claude (Anthropic)

- The Checks step is now Optimise: on that step the blue Optimise button sits at the top of the panel, bigger, above the list of checks. On the other steps it stays pinned at the bottom.
- Sealed and Ported are one entry in the Speaker type list, "Box (sealed or ported)", with a Sealed | Ported switch right under it. Picking Box again from another type opens the kind you used last.
- Box shape comes first: under the Enclosure the Shape section now sits above Material, and on Open Baffle the baffle shape is the first setting of the Baffle.
- Lean back for Sealed and Ported boxes (Shape → Lean back, 0–20°): the model tilts back onto its back bottom edge with the front raised, and the notes and Maths give how much higher the drivers aim 3 m away, how far the top driver sets back (and the delay), and the floor depth the box needs.
- The × that closes a window (Roadmap, Library, Test …) now stays on the title line at the far right, however the buttons beside the title wrap.

## v3.74 — 2026-12-02

Requested by Dean Hawes · built by Claude (Anthropic)

- Library → Systems: Open now takes you straight to the design: the Library closes and you land on its tab and on the design step it was saved on (Enclosure for the built-in systems). Saving a design remembers the step you are on.
- Opened on its own (a copy on GitHub Pages or a file on your computer), Save, STL, DXF, CSV and report downloads now save through the browser instead of saying "Unavailable here". Designs are kept in the browser there.
- New built-in system: Planar waveguide: GRS PT2522-4, double-sided (3D print). Our symmetrical front + back waveguide for the open-back PT2522-4 in the open baffle, opening on Horn / waveguide → Planar waveguide with its coverage, depth, rim and frame pocket set.

## v3.73 — 2026-11-28

Requested by Dean Hawes · built by Claude (Anthropic)

- Horn / waveguide → Geometry → Planar waveguide (rectangular): the rectangular oblate-spheroid waveguide for planar tweeters and AMTs as a print shape of its own, with Double-sided for open-back (dipole) planars: two identical halves clamp the driver between them, so the back wave is shaped too and the dipole keeps its side null. Single-sided puts one waveguide in front of a closed-back planar. It gets the print tab's build-plate check, parts, weight and STL / STEP export; defaults are the GRS PT2522-4.

## v3.72 — 2026-11-28

Requested by Dean Hawes · built by Claude (Anthropic)

- The Open Baffle tweeter waveguide is now in the Drivers step, next to the Woofer and Tweeter, where you would look for it (it was in the Baffle step). With a one-way design it says it needs a tweeter and how to add one, instead of showing nothing.

## v3.71 — 2026-11-28

Requested by Dean Hawes · built by Claude (Anthropic)

- Open Baffle: a symmetrical front + back waveguide for an open-back (dipole) tweeter, made to be 3D printed (Enclosure → Tweeter waveguide). Two identical halves clamp the tweeter between them, so the dipole keeps its side null while the treble is controlled. Oblate-spheroid profile from the radiating window (horizontal and vertical coverage set separately), a round-over rim, a frame pocket so the diaphragm sits on the joint. Defaults are the GRS PT2522-4. The app gives the mouth and pod size, the pattern-control frequency, the on-axis gain, the front-to-back path and its notch, checks each half fits your printer bed, cuts the pod opening in the baffle, draws the pod on the model, feeds the tweeter response to the Crossover tab, and exports one half as STL (print two).

## v3.70 — 2026-11-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Workspace on phones and small tablets: the steps are a bar along the bottom (scroll it sideways), below the model. Tap a step and its settings slide in, showing only that step; tap it again (or the dimmed model) to close them. The menu button in the header still opens the panel on the step you are on. The − / + buttons and up / down arrows stay on touch screens.

## v3.69 — 2026-11-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Workspace layout (screens wider than 900 px): a strip of steps down the left (Type, Drivers, Enclosure, Crossover, Room, Cut list, Checks, Display), the 3D model and graph in the middle, and one settings panel on the right showing only the step you are on, with Simple / All settings at its top. Every section and setting is still there: opening any section (from a link, a Check or the Library) moves the strip to its step. Phones and small tablets keep the slide-over menu for now.
- Calmer menu: headings in sentence case, the − / + buttons gone and the up / down arrows only on the row you point at or edit (the arrow keys and typing still work), a slimmer Optimise button, and the numbered panel badges off by default (Display → Panel numbers turns them on).

## v3.68 — 2026-11-21

Requested by Dean Hawes · built by Claude (Anthropic)

- Side and back mounting on shaped boxes (Sealed and Ported: sloped top, splayed sides, rounded edges): Which panel now works on every box shape. Each driver and passive radiator goes on the front, a side or the back; the holes are cut in that panel in the 3D model (the sloped back and the sloped box's side panels too), the cut list gives each centre measured on that panel, and the DXF draws them. A driver that does not fit its panel is flagged in the Checks.
- Side and back mounting on the transmission line: Which panel (under Driver positions in Cut-outs) puts each driver on the front or a side; the tweeter and midranges can also go on the back. A woofer on a side sits over the first lane, behind the front panel. If that lane is shallower than the woofer's hole, the Checks offer to narrow the line until the lane is deep enough, or to put the woofer back on the front. With the woofer on a side, its size no longer sets the line's minimum width.
- Open Baffle: each driver can be mounted from the front or from behind. A woofer or midrange mounted from behind plays inverted (the open baffle radiates both ways), a tweeter mounted from behind faces away; the Crossover tab includes both. A flush pocket for a driver mounted from behind is cut in the back face (DXF layer POCKET-…-BACK).
- Resize handles on every enclosure: shaped Sealed and Ported boxes (the app finds the volume and proportions that give the outside size you pull to), the Open Baffle (width, height, and the wing depth from a handle on each wing) and the TL (a pull locks that dimension, never more than two at once). Sizes snap to 5 mm.

## v3.67 — 2026-11-21

Requested by Dean Hawes · built by Claude (Anthropic)

- Smooth scaling on large screens (roadmap): the menu, header, readouts, view buttons, graph heading and windows now grow in one smooth step from 1920 px wide (×1) to 3200 px (×1.6), instead of jumping at 2400 px and 3200 px. The 3D view stays sharp because only the controls are scaled. If the script cannot run, the old two steps are kept as a fallback.

## v3.66 — 2026-11-16

Requested by Dean Hawes · built by Claude (Anthropic)

- Resize handles on the 3D box (Sealed and Ported, rectangular): with Edit on, every corner, edge centre and face centre has a handle. Pull or push a face handle to move that face, an edge handle for two faces, a corner for the two facing you. Sizes snap to 5 mm and a see-through plane shows where each face lands. The new outside size sets the net volume and the proportions (Custom), so the tuning, port, cut list and response follow; Sealed switches to Set by: Volume.
- The readouts on the 3D view are one column down its left side, showing only Model accuracy, F3, Sensitivity and the outside size (the TL: accuracy and size; the Multi-entry horn: accuracy). Everything else is still in Checks, the graph and the Maths. Phones and small tablets keep the scrolling strip along the top.

## v3.65 — 2026-11-16

Requested by Dean Hawes · built by Claude (Anthropic)

- The menu nests: the Woofer, Midrange and Tweeter sit under Speaker type, below the ways; Material, Shape and Stuffing sit under the Enclosure (the Baffle on Open Baffle, the Shape on Free shape). Nested sections are indented and fold away with their parent.
- Edit button on the 3D view (Sealed, Ported, Open Baffle, TL): drivers drag only while Edit is on, and it lights up in the accent colour so you can see it is on. Turning the model never moves a driver by accident.

## v3.64 — 2026-11-16

Requested by Dean Hawes · built by Claude (Anthropic)

- Side and back mounting (Sealed and Ported, rectangular boxes): Which panel, under Driver positions, puts each driver on the front, the left or right side or the back. The holes move to that panel in the 3D model, the cut list and the DXF; Set / drag works on the side panels too. The Crossover tab hears a side driver 90° off axis (a piston's 2·J₁(ka)/ka) and a back one also through the box's shadow, and the notes give the frequency each one starts to fall away.
- Passive radiators (Ported: Port type → Passive radiator): the PR's mass, compliance and losses replace the port in the box circuit. The app works out the mass to add to each PR for the tuning you set (or the highest tuning it can reach), the PR's own resonance and the notch it makes, how far each PR moves against its Xmax, and checks the PRs displace enough air for the woofer. Several PRs, on any panel, drawn on the model and in the cut list. Library → Use on a passive radiator (such as the SB Acoustics SB16PFCR-00) puts it on the Ported tab.

## v3.63 — 2026-11-16

Requested by Dean Hawes · built by Claude (Anthropic)

- Transmission line: the drivers are drawn over the blue sound-path line.
- Move any driver on the baffle (Sealed, Ported, Open Baffle, TL): Driver positions (at the end of the Enclosure / Baffle section) has Auto (stacked) or Set / drag. Type where each driver goes, or drag it on the 3D model; the menu and the model follow each other, and each driver stays inside the baffle, 5 mm clear of the panels around it (a group of woofers moves together). The cut list, DXF and per-driver diffraction follow.
- The app opens on our 2-way (SB17NBAC35-4 + SB26ADC, ported, LR4 at 2.1 kHz) every time. Change it in Library → Systems (Open at start), or press it again to open where you left off.
- "Driver library" is now just "Library".
- Library: a Drivers / Systems switch at the top. Systems are whole designs (speaker type, ways, enclosure and crossover): Open one, Save this design to add yours, pick the one the app opens on. Our 2-way is the first system.

## v3.62 — 2026-11-16

Requested by Dean Hawes · built by Claude (Anthropic)

- Ways now go up to 4: 3.5-way (a 3-way plus a bass woofer that only fills in below the baffle step) and 4-way (woofer, midrange, upper midrange and tweeter, with three crossovers).
- Crossover: a fourth band. The 4-way solves woofer low-pass (f3), midrange band-pass (f3 to f2), upper-mid band-pass (f2 to f1) and tweeter high-pass (f1) into each driver's modelled impedance, and the fit flattens the sum across all three crossovers. New Upper midrange section (its driver data, level cut, polarity and cut-out), its own curve on the graph, its parts in the list and schematic, and its measured files in Measurements.
- Menu and layout: 4-way shows Midrange then Upper midrange then Tweeter; the baffle (Sealed, Ported, Open Baffle, TL) stacks the tweeter, upper mid, mid and woofers, and the per-driver diffraction follows them. The × on the Upper midrange makes it a 3-way; on a 3.5-way the midrange × makes it 2.5-way.
- A small midrange (4″ or under, or Fs 150 Hz or more) used from the Library goes to the Upper midrange in a 4-way; a larger one to the Midrange.

## v3.61 — 2026-11-16

Requested by Dean Hawes · built by Claude (Anthropic)

- "Cabinet" is now "Enclosure" everywhere you read it: section names, labels, cut-list parts, notes and help.
- The compact view is gone (its switch and its smaller layout).
- Display: Show floor grid, Grid transparency and Panel transparency are now at the bottom of the list on every tab.
- The enclosure's volume colour and stuffing no longer show through the driver cones and tweeter faces: the drivers are drawn after them.
- Crossover tab: the Woofer heading shows the woofer's name (it was blank there, so it looked lost after opening the Tweeter).
- Every driver heading (Woofer / Driver, Tweeter, Midrange) has an ×. With a chosen driver it removes it (back to the starting one). On the starting tweeter or midrange it removes that way (Tweeter: 2-way → 1-way; Midrange: 3-way → 2-way). It is faint when there is nothing to remove.
- Cut-outs are part of the Enclosure section now (Baffle on Open Baffle, Shape on Free shape), under their own sub-heading, instead of a section of their own.

## v3.60 — 2026-11-15

Requested by Dean Hawes · built by Claude (Anthropic)

- Menu headings are 25 % smaller (22 → 16.5 px; compact view 15 → 11.25 px).
- Option rows with three or more choices are drop-downs (Speaker type, 1-way…3-way, End of line, Line damping, Material and the rest); two-choice rows stay as quick buttons. A type with checks to fix shows the count in its entry.
- An × on every menu heading, like the driver ×: it puts that section back to the tab's starting settings, and Undo brings them back. It is faint while the section is already at its starting settings. A link heading (Crossover, Room, …) resets the section it opens; Driver/Woofer, Tweeter and Midrange keep their remove-driver ×.

## v3.59 — 2026-11-15

Requested by Dean Hawes · built by Claude (Anthropic)

- Line length and tuning are linked: every line-length setting (Free shape spiral line and line in the wall) has a Hz box beside it. Change the length and the Hz follows; type a Hz and the length is solved to land on it. The Transmission Line tab gets a Line length box beside its tuning that works the same way the other round.
- Free shape, tight Nautilus shell: Size by "Shell" lets you set the whole shell's outer Ø and its centre hole Ø. The app works out the tube taper (start and tip) and the turns for your line length; if the hole cannot be reached it says the range and offers the nearest.
- Menu: an × beside each chosen driver (Driver / Woofer, Tweeter, Midrange, and the TL driver) removes it, putting that slot back to the tab's starting driver. The starting driver itself has no ×.

## v3.58 — 2026-11-15

Requested by Dean Hawes · built by Claude (Anthropic)

- Free shape, Nautilus shell: new Shell fit "Tight" (the default). The tube now narrows in proportion to its distance from the centre of the spiral, and the spiral closes in just fast enough that every turn rests on the one inside it, with only the Gap between them all the way round. The number of turns is worked out from the line length, start area and tip area (the old behaviour is still there as "Set turns"). If the line is too short to curl tightly the check says how long it must be and offers it.
- Free shape, Nautilus shell: Fillet between turns. A rounded web fills the sharp V where neighbouring turns meet, on both faces of the shell, so there is no abrupt overlap angle. Set its radius (0 = none); it is at least half the gap so it always bridges. It prints as part of the same piece (split parts keep their web), and the STEP file carries it as its own body to combine in CAD.

## v3.57 — 2026-11-14

Requested by Dean Hawes · built by Claude (Anthropic)

- Roadmap: added the idea of smooth (fluid) screen scaling, to replace the two size jumps on large monitors and TVs.

## v3.56 — 2026-11-14

Requested by Dean Hawes · built by Claude (Anthropic)

- Transmission Line: the response is now solved as a real tapered line (the Webster transfer-matrix solver the Free shape lines use), driven by the driver's Thiele/Small model. Enter Vas, Qes and Re (or Use a Library driver). It shows the line's real peaks and nulls, the mouth's output and how fill tames them. Accuracy 78 → 84 %.
- Fibre fill from physics (after Bradbury and Leach): the fibres soak up the heat of compression, so the air works closer to isothermal. It sets how much bigger a sealed box acts (×1.17 for Some, ×1.35 for Full) and how much the fill slows sound in a line, and it fades above a frequency set by the fibre spacing. Polyester, wool or glass fibre.
- Crossover: coils carry their wire resistance (DCR, from the wire gauge and core) and capacitors their ESR (film or electrolytic), so levels, damping and the impedance are what a real build gives. The Parts list shows each part's loss.
- Crossover: each driver gets its own baffle diffraction from where it sits on the speaker's front (and the edge roundover), instead of one shelf for all; the fit follows it.
- Box edge diffraction from the woofer's real position, with a new front-edge roundover setting.
- Ported: port compression. Air through the port loses energy at its ends (more at sharp ends, a third as much with flares); the app solves it at the drive power and says how many dB are lost at Fb, with a "Flare the port ends" fix. Lining adds box absorption (QA) to the leakage QL. The port's pipe resonance is marked on the graph.
- Sealed: box absorption (QA) from the fill joins the total Q, and the volume for a target Qtc is found by search.
- Large signal: at the drive power the voice coil heats (about 180 °C rise at rated power), so Re rises and the level drops (power compression), and Bl falls with excursion (82 % at Xmax). Max SPL shows the compressed level; a check says how many dB are lost.
- Several woofers on one box radiate with their real spacing (mutual radiation impedance) instead of as one big piston.
- Tolerance bands: Sealed and Ported shade where the response lands for real samples of the driver (Fs and Qts ±10 %, Vas ±15 %); the crossover shades the spread from ±5 % parts.
- Library: fit a driver from an impedance sweep (REW / DATS / ARTA .zma): Re, Fs, Qms, Qes and Le; with a second sweep and a known added mass, Mms, Cms and Vas.
- Air: temperature and altitude (Room tab) set the speed of sound and the air density for every design: ports, lines, horns, rooms and efficiency.
- Accuracy: the models are checked against textbook cases at start-up (Small's closed box, Thiele's B4 alignment, the quarter-wave pipe, the room's first mode); a miss lowers the accuracy %.

## v3.55 — 2026-11-11

Requested by Dean Hawes · built by Claude (Anthropic)

- Horn / waveguide is now its own Speaker type, next to the boxes, panels and the multi-entry horn. It opens the OS waveguide, tractrix and exponential horns (built on the Free shape tab), and the Free shape enclosure shapes no longer list them.
- Cut-outs on the transmission line too: a Cut-outs section with the same settings as the boxes; the front baffle has the through holes and flange pockets in 3D (also when it leans back), the line's mouth, a 2-way's tweeter above the woofer, terminals on the back, and every hole with its centre in the cut list and the DXF.
- Free shape: a Cut-outs section and Parts-list rows for the driver's opening, its flange seat, the screw circle (heat-set inserts suit printed parts), a 2-way's tweeter and the terminals.
- Library: SB Acoustics mounting dimensions (frame Ø, cut-out, flange thickness, screw circle, screw count, depth) read from SB's datasheet drawings. Those drawings have no labels, so the roles were inferred and the cut list says CHECK beside them until you have measured the driver.

## v3.54 — 2026-11-11

Requested by Dean Hawes · built by Claude (Anthropic)

- Real cut-outs for a CNC: every hole in a box panel has its through-cut, a flange pocket (outside Ø × depth) and the screw holes on their circle. Woofers, tweeter, midrange, ports (the tube's outside, plus a flange pocket for flared ports), the slot port's mouth and the terminals on the back panel.
- New Cut-outs section on Sealed, Ported and Open Baffle: frame Ø, cut-out Ø, flush or surface mounting, flange thickness (= pocket depth), screw circle, screw count and hole size, the pocket allowance, and the terminals (two binding posts 19 mm apart, or a cup). The Tweeter and Midrange sections have the same, plus the dome size.
- The SB defaults come from SB Acoustics' drawings: SB17NBAC35-4 frame Ø171, cut-out Ø145, 6.5 mm flange, 4 screws on Ø159; SB26ADC faceplate Ø100, cut-out Ø71, 3 mm faceplate, 4 × Ø4 on Ø88.5. Anything the app has to guess is marked ESTIMATED in the cut list.
- The cut list gives each hole's centre from the panel's left and bottom edges, and the DXF puts through-cuts on HOLES, each pocket on a POCKET-MM layer and the screw holes on DRILL-MM, so CAM can give each its own depth.
- The 3D panels have the holes and pockets cut in them, so the baffle no longer draws through the drivers. A 2-way (or 3-way) design now shows its dome tweeter (and midrange) on the baffle, drawn from its faceplate and dome sizes, and the terminals on the back.
- Checks warn when two cut-outs overlap or a flange runs off the baffle. The Library takes a driver's flange thickness, screw circle, screw count and hole size as well as its overall diameter and cut-out.

## v3.53 — 2026-11-11

Requested by Dean Hawes · built by Claude (Anthropic)

- Every heading in the left menu now shows what is set inside it, like the Woofer heading: the tweeter and midrange model, the material and its thickness, the shape, the box volume and tuning, the drive power and high-pass, the crossover type and frequency, the room size, and how many checks need fixing.
- Driver names are shortened to the model (SB17NBAC35-4 rather than SB Acoustics SB17NBAC35-4); the full name is in the tooltip. Tap a driver name (Woofer, Tweeter, Midrange) to open the Library; tap any other heading to open it as before.
- The crossover remembers the name of the tweeter and midrange you Use from the Library.

## v3.52 — 2026-11-11

Requested by Dean Hawes · built by Claude (Anthropic)

- Library: every SB Acoustics driver (217 from sbacoustics.com: midwoofers, woofers, subwoofers, midranges, full-range, tweeters, coaxials, SATORI and passive radiators), each with its source page. Passive radiators are a kind of their own: they stay in the Library for reference and are not sent to a driver slot.
- Library data repair: compliance entered in µm/N or mm/N, Le in µH and Sd in m² are put right on import and listed under "Units put right".
- Default speaker: the SB Acoustics SB17NBAC35-4 6.5″ aluminium midwoofer with the SB26ADC-C000-4 1″ dome, the pair in Troels Gravesen's SBA61-NAC and SB's own Bromo. Ported starts at the QB3 box, 18.3 L tuned to 38 Hz (the forum builds use 16 L and about 38 Hz); the crossover starts at LR4, 2100 Hz as Troels used.
- Crossover, cone breakup: a real cone stops moving as one piece and rings at its breakup. Pick the woofer cone (metal / ceramic, paper / fibre, polypropylene or an ideal piston); the breakup frequency is estimated from the cone size and can be set from a measurement. A Library woofer sets the cone by itself.
- New readout "Breakup down": how far the breakup sits below the music after the low-pass (Zaph's measure). Metal cones want 20 dB or more, soft cones 10 dB. Below that a check offers 4th-order slopes, a lower crossover or a breakup trap.
- Breakup trap: an L–C–R in series across the woofer, tuned to the breakup and fitted with the crossover so the sum stays flat. It helps most behind 2nd-order slopes; behind LR4 at 2.1 kHz the SB17NBAC already reaches about 21 dB without one, which is why the forum designs skip it.
- Tweeter check: the crossover should sit at least 2 × (LR4) to 2.5 × (2nd order) the tweeter's resonance; the check offers the lowest crossover that keeps that margin.
- The crossover fit's impedance floor follows the drivers (0.85 × Re), so 4 Ω drivers fit as well as 8 Ω ones.

## v3.51 — 2026-11-11

Requested by Dean Hawes · built by Claude (Anthropic)

- Free shape, tapered spiral line: a Nautilus coil (after the Bowers & Wilkins Nautilus). The tube follows a logarithmic spiral and shrinks in step with it, so each turn nests inside the last like a shell and the line tapers almost to a point at the centre. Settings: Turns, Start area, Tip area (down to 2% of the start) and the gap between turns. The even coil is still there under Coil.
- End of the line: Closed (an absorber, as B&W build it), Open, or Port. The port has its own diameter and length and leaves either out of the side at the centre of the spiral or straight on from the end. It is modelled as part of the line (its length and area set the tuning with the line) and printed as one watertight tube.
- Checks: when the turns of the shell do not fit inside each other the check says how many do and offers that; a closed tapered line with little damping is pointed at heavy fill; a port that runs into the coil says so and offers the side exit.

## v3.50 — 2026-11-11

Requested by Dean Hawes · built by Claude (Anthropic)

- The Optimise button stays pinned to the bottom of the left menu while the menu scrolls above it, on every design and view, phones included. What it changed and what the driver cannot reach scroll inside a short panel under the button.

## v3.49 — 2026-11-11

Requested by Dean Hawes · built by Claude (Anthropic)

- Optimise now optimises each design, not only its warnings. Sealed: the box is sized for Qtc 0.707, or as close as the driver's Qts allows. Ported: the QB3 box and tuning. Free shape: the shape is sized the same way. Transmission line: the start area and the tuning. Open baffle: the baffle width for the bass EQ and the driver offset that smooths the dipole ripple. Electrostatic: bias, transformer, gap and tension for the most output with every reading green. Planar: the trace pattern for the most output at an amplifier-friendly Re.
- Optimise never changes your driver, the number of drivers or the room size, and only lowers the power or loudness you asked for when nothing else fixes a check.
- When a driver cannot reach green (a 3″ full-range with Qts 0.97 in a sealed box, say) Optimise sets the best that box can do and says why under "As good as this driver allows".
- The Optimised (green) state now also watches the readouts and the box-volume colour, and goes blue again if one of them moves out of its window.

## v3.48 — 2026-11-11

Requested by Dean Hawes · built by Claude (Anthropic)

- Room is one heading in the menu, with its settings under sub-headings: Size, Surfaces & decay, Treatment, Placement, Seats & subwoofers and Early reflections. Each sub-heading folds on its own; Size starts open.

## v3.47 — 2026-11-10

Requested by Dean Hawes · built by Claude (Anthropic)

- One menu, in the order a speaker is built. The header tabs are gone: the left menu now reads Speaker type, Woofer (Driver on a 1-way), Midrange and Tweeter when the design has them, Material, Shape, the cabinet sections, Crossover, Room, Cut list, Display, Checks. Every title is a main heading; the small Material / Enclosure type / Panel type sub-headings are gone.
- Speaker type holds every design that used to be a header tab: Sealed, Ported, Transmission line, Open baffle, Electrostatic, Planar, Multi-entry horn. Material (Sheets / Free shape) is its own section.
- Ways: 1-way (single driver), 2-way, 2.5-way and 3-way, chosen under Speaker type. The menu follows it: a 1-way has no Crossover, a 2-way adds Tweeter and Crossover, a 3-way adds Midrange. Multi-entry horns offer 2-way and 3-way; panels are 1-way.
- Crossover and Room live in the menu. Opening Crossover, Tweeter or Midrange shows the schematic; opening Room shows the room; opening a speaker section shows the speaker again. The menu keeps its place when the view changes.
- The crossover takes its woofer from the speaker design (Fs, Q, Re, sensitivity, the sealed box and the baffle width) and, with "Keep the parts fitted to the drivers" on, re-fits itself whenever a driver, the box or a crossover setting changes.
- 2.5-way crossover: a second woofer with one extra coil that only helps the bass, modelled in the response, impedance, schematic and parts list.
- Room: the bass graph adds a curve with your speaker's own bass roll-off (sealed, ported, open baffle, 3D print and panels).
- Optimise button under Checks: applies every fix the checks offer for the speaker and its crossover (in the Room view: the bass scan and the room fixes), lists what changed with Undo, and turns green and reads Optimised. It goes back to blue when a change brings a new warning.
- Free shape: Exploded view is off whenever the app opens.

## v3.46 — 2026-11-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Library PDF import (checked against a Peerless TC9FD18-08 sheet): sensitivity is read from the dB figure, not the 2.83 V test voltage; power is read after a bracketed standard such as (IEC 268-5), not from it; "Power rating" is a power label.
- Library: the brand is found when a datasheet only names it in the small print (Peerless, SB Acoustics, Scan-Speak, SEAS, Dayton Audio and other common makers), and the driver is named brand + model.
- Library: a cone area in "cm" whose ² was lost in the PDF is read as cm².

## v3.45 — 2026-11-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Metric / imperial: a mm / in button next to the driver library (top right). The app always opens in metric. Imperial shows every length in inches (feet for metres), volumes in ft³, areas in in² and air speeds in ft/s: slider values, number boxes (typed in inches too), readouts, checks, cut lists and the Library. The maths pages, Hornresp values, CSV and DXF stay metric (DXF is millimetres for CAD).
- Driver sizes show in millimetres in metric (8″ is shown as 200 mm, 6.5″ as 165 mm: the usual metric nominal sizes), and in inches in imperial.
- Display: "Show the driver" switch on Sealed, Ported, Open Baffle, Free shape and the TL (Multi Entry Horns already has Show drivers), to hide the driver model in the 3D view.
- "Colour the box by its size" is now "Highlight optimal enclosure volume"; the Hornresp buttons now read "Hornresp Outputs".
- Library: Open a file now reads PDF datasheets too: the PDF's text is rebuilt line by line and read like pasted text, then shown for review with every value and the label it was found next to (scanned image PDFs have no text: paste the values instead). The built-in typical drivers are gone; the Library lists only the drivers you load. The tabs' starting designs still use typical values until you pick one of yours.

## v3.44 — 2026-11-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Section view and Exploded view moved into each tab's Display section as switches (Section view on every tab with a 3D view; Exploded view on Free shape, where the parts can be split). The buttons over the 3D view now hold only the camera views.

## v3.43 — 2026-11-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Maths and guide pages brought up to date with everything added since v3.31. Maths: box shape sizing, wall lining, port placement, the Open Baffle excursion check, the ESL and Planar field maps, the planar trace pattern, the crossover driver model and fit (impedance, lossy inductance, cone output, baffle step, offset, the fit's error terms), the room's moving chair and bass map, Free shape drive power and high-pass, and the TL checks (tuning, Qts, stretched lanes, mouth air speed).
- Guides: how each tab now reads (Material, Shape, type, then the rest; Checks last), the fix buttons with Undo, "Which box suits my driver?", the driver name on the Driver heading, "Use on every tab" in the Library, DXF, typing values and the ▲▼ arrows, and the new switches in Display.

## v3.42 — 2026-11-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Crossover, modelled from the real drivers (your roadmap idea): with "From driver data" (the new default), each driver is simulated from its Thiele/Small data instead of being treated as a resistor: the voice-coil resistance, a lossy (semi-) inductance instead of a plain Le, the motional impedance peak at resonance, the cone's acoustic output from the current it actually draws, its sensitivity, the baffle step of the cabinet front and the acoustic offset between the drivers. The network is solved into those impedances, so the woofer's rising impedance, the tweeter's resonance peak, the Zobel and the baffle-step network all change the response as they do on a real speaker.
- "Fit the crossover to these drivers" adjusts every part (and the L-pads) so the acoustic slopes follow the chosen alignment and the sum stays flat through the crossover: the way VituixCAD / XSim users design, not textbook values. The parts list gives the fitted values and the nearest E24. Readouts add the lowest impedance the amplifier sees.
- The Library fills the crossover's driver models (Fs, Qms, Qes, Re, Le, sensitivity) when you Use a woofer, mid or tweeter on the Crossover tab; the woofer can sit in the Sealed tab's box. "Use measured drivers" still overrides the model with your impedance and response files, which remains the most accurate route.

## v3.41 — 2026-11-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Your roadmap ideas, batch 2. DXF on every cut list (Sealed, Ported, Open Baffle, Electrostatic, Planar, the TL, and the horns as before): each panel 1:1 in mm on its own layer, with the driver and port holes where the app knows them, labelled with name, quantity and thickness. Also in the larger cut-list windows.
- Planar trace designer (Planar, Trace pattern): margin, square or round end turns and terminal pad length, alongside runs, trace width and thickness. The designer window shows the pattern at full size with its length and resistance, and saves it as a 1:1 SVG (prints at true size) or DXF (centre line with the trace width, plus the film outline and pads).
- Field maps (Display, "Show the field map"): Electrostatic and Planar draw a cross-section standing above the panel (depth stretched to be readable), coloured blue (weak) to red (strong) like FEMM: the magnet array's field across the traces (scaled to your field setting), or the bias field between the diaphragm and the perforated stators (scaled to the peak field).
- Room colour map (Display, "Show the bass map"): the bass level across the room at ear height for a chosen frequency, blue (quiet) to red (loud) relative to the listening seat, so the standing waves are visible; the reflection rays stay coloured green / red by the early-reflection check.

## v3.40 — 2026-11-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Your roadmap ideas, batch 1. Every number in the left pane can be clicked and typed, and has ▲ ▼ arrows beside it: the number boxes and every slider's value, on every tab. A typed value outside the range is used at the nearest limit, and the field says so.
- Electrostatic and Planar: bigger size ranges (ESL up to 1500 × 2800 mm, Planar up to 1200 × 2800 mm with up to 120 runs).
- Roadmap: your own ideas can be edited (✎): change the title or the note, then Save.
- Room: the listening chair moves sideways as well as forwards and back (Listener across, 0 = centre); the modes, reflections and seats all follow it, and the 3D view shows the chair.

## v3.39 — 2026-11-08

Requested by Dean Hawes · built by Claude (Anthropic)

- Cabinet is now Enclosure, and every Enclosure design reads in the same order: Material (Sheets or Free shape) under the Undo row, then Shape and its settings, then the type (Sealed, Ported or TL), then everything else. On Sealed and Ported the box shape and proportions have their own Shape section; on the TL its Cabinet section (sizes, locks, lean) comes first. With Free shape, the type sets the print: Sealed closes it, Ported adds a port, TL makes a line (in the wall, or the spiral shape).
- Undo, Redo, Save, Load and Library sit directly under the app name on every tab, above the Enclosure and Panel selectors; the selector buttons and their text are 50% bigger.
- The driver in use is shown at the right of the Driver heading; click it to open the Library. "Use on every tab" moved into the Library, beside Use.
- Checks is always the last section in the left pane.
- Every dropdown arrow (section headings, the app menu, the tabs menu, the graph toggle and drop-down lists) is the same size and scales together.

## v3.38 — 2026-10-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Roadmap batch 4: Beginner mode (header menu). Every driver and box term (Fs, Qts, Vas, Xmax, Qtc, Vb, Fb…) gets a line in plain words under its setting, field tips show as text, and the expert-only settings (box losses, port ends, wiring, panel thickness, Zobel values…) are hidden until you switch back to Expert.
- "Which box suits my driver?" (header menu, and a button in the Sealed and Ported checks): the current driver in a sealed box, a QB3 ported box, a transmission line tuned to its Fs and an open baffle, side by side (size, how low it goes, cone travel or EQ needed), with "Open with this driver" for each.
- Graph cursor: point at any frequency graph to read the frequency and the level of each curve there.
- "Start here" for first-time users: choose what to build (bookshelf, floor-stander, subwoofer, 3D-printed or open baffle) and Beginner or Expert; the app opens the right tab with a working design, opens its Checks and points at the next step. It opens by itself the first time, and from the header menu any time.

## v3.37 — 2026-10-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Roadmap batch 3: a fix button on the checks of every tab. Sealed: "Set a reachable target", "Try it in Ported / Open Baffle" (opens that tab with the same driver). Ported: "Set the port to Ø X mm", "Make the slot X mm high", "Make a flared insert in Free shape", "Switch to a slot port", "Use a smaller port", "Line the box", "Try it in Sealed".
- Open Baffle: drivers past a shaped edge ("Widen to fit", "Move them down"), a grown baffle ("Set Height to X"), too much EQ ("Add a driver", "Widen", "Add wings"), and a new excursion check: Xmax and the loudness you want at 40 Hz give the cone travel the dipole EQ asks for, with "Aim for X dB".
- Electrostatic: "Lower the bias to X kV", "Widen the gap to X mm", "Raise the tension", "Use a 1 : X transformer". Planar: "Use N runs" for about 6 Ω, "Use N runs" to fit the magnet gaps, "Use X µm traces" for a lighter diaphragm.
- Crossover: "Invert / Un-invert the tweeter", "Widen the gap to 3 : 1", "Open Measurements". Library drivers can now be used on the Crossover tab (woofer: impedance, Re and Le; tweeter: impedance and its lowest safe crossover), with "Raise the crossover to X Hz" when it is too low. The box tabs' baffle-step values go to the Crossover tab with "Send to the Crossover tab" and appear in its parts list.
- Room: "Add panels to reach the target", "Treat this point" / "Treat every failing reflection point", "Set the widest spacing that fits", "Move the speakers to stagger the distances", "Run the bass scan".
- Free shape: "Find the nearest size that works", "Nudge the clearance", "Choose a bigger bed", "Split into parts", "Turn on Auto size", "Resize to 15% of Sd", "Use 4 mm walls", "Size for Qtc 0.8", "Make it sealed"; Drive power and High-pass now work as on the box tabs, and the port speed follows them.
- Ported: a Wall lining setting (bare / lined), which damps the port's pipe resonance and makes the air act about 5% bigger; ports are checked against the driver cut-out, the floor and the panel width, with "Use fewer, larger ports" or "Switch to a slot port".
- Driver everywhere: "Use on every tab" beside the driver name sends it to Sealed, Ported, Open Baffle, Free shape and the TL; fixes that open another tab take the driver with them. The Library fills gaps ("Work out Qts from Qes and Qms", "Estimate Sd from the size", "Work out Vas", "Work out Fs") and won't put a compression driver or tweeter in a bass box: it says which tab suits it.

## v3.36 — 2026-10-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Roadmap batch 2: Transmission Line now has a Checks section like the box tabs: tuning against the driver's Fs, driver Qts, stretched lanes ("Use fewer folds"), a width held at the driver's size ("Unlock width"), stuffing ("Stuff the line at 40%"), and, for Library drivers with Xmax, the worst-case air speed in the mouth ("Widen the line end"). Each fix says what it changed and has Undo.
- Multi Entry Horns: every ✓ / ! / ✗ check is gathered into one Checks section at the top, in Auto and Manual. Problems come with fixes: "Raise the HF high-pass to the compression driver's minimum", "Snap to optimum" for a band that is out of place or clashing, "Auto-align the delays", and "Let Auto place everything".
- TL and Multi Entry Horns problems are counted on the header tab like the other tabs.
- Fix: "Unlock X and lock this instead" on the TL now updates the lock buttons and size boxes too.

## v3.35 — 2026-10-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Roadmap batch 1 (usability audit): every fix button now says what it changed, with an Undo right there; readouts are coloured green / yellow / red by status and a tap opens the matching check; the accuracy readout opens its explanation, with "Pick a real driver" when the driver data is generic; header tabs (and the Cabinet / Panel selectors) show a red count when a design has problems.
- Starting designs pass their checks: Sealed starts at 30 W, Ported at 20 W with a 22 Hz high-pass, the Electrostatic film is tensioned so it can't stick; the electrostatic high-voltage warning is shown as a caution rather than a design fault. Each Checks list has "Reset to the starting design".
- Tidier panels: display switches only where they do something (stuffing and box colour on the box tabs, panel numbers where there are panels), Library only on tabs that use a driver, the TL tab's second Library button and its not-yet-built resonator switch are hidden, and the Ported port is given in mm like the cut list. Room points no longer show "-0.00".
- Settings that fight now say who wins: a sealed box set by its target Qtc says so and offers "Set the volume myself"; locking a third TL dimension offers "Unlock X and lock this instead" instead of just refusing; a typed number outside its range says what was used instead.
- Saving: a banner appears if your changes stop being saved, with Retry and Download a backup; the Test window checks the real app database (create, read, update, delete a scratch record).
- Phones: bigger slider handles, and + / − buttons beside number boxes.

## v3.34 — 2026-10-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Streamlined header: five tabs instead of ten. Cabinet holds Sealed, Ported, Transmission Line and Free shape; Panel holds Open Baffle, Electrostatic and Planar; Multi Entry Horns, Crossover and Room stay as they were. A selector at the top of the left pane picks the design inside Cabinet or Panel, and each one remembers which you used last. Your designs and settings are unchanged.

## v3.33 — 2026-10-26

Requested by Dean Hawes · built by Claude (Anthropic)

- Library, Load: find drivers on loudspeakerdatabase.com. Set a size range (and a minimum sensitivity if you like) and Open the search: it opens in your browser, filled in from the driver size on the tab you are on. Copy the driver's page, paste it back, check the values, and Use on this tab. Nothing is saved until you use or save it. (The site doesn't let the Claude app read its pages, so it opens in your own browser.)
- Pasted pages from that site are read properly: fS, SD, QTS, xmax, SPL1W, Pmax, the size and type line ("8″ Woofer 8Ω"), with Bl/√RE no longer mistaken for Bl or Re. The driver keeps a link back to its page.
- Library review screen: a Use on this tab button saves the checked driver and puts it straight into the current design.
- Typing a loudspeakerdatabase.com address into "From a web page" now explains what to do instead of failing.

## v3.32 — 2026-10-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Roadmap: 33 new ideas from a full usability audit of every tab, written from a first-time builder's point of view, on one rule: every problem the app reports gets a fix, and every clash between two settings gets a way to resolve it. They cover fix buttons for every remaining check (Sealed, Ported, Open Baffle, ESL, Planar, Crossover, Room, Free shape), Checks with fixes on the TL and MEH tabs, safe starting designs, a beginner mode, a "which box suits my driver" helper, sharing one driver across tabs, and tidy-ups (display switches only where they apply, one set of units, visible save problems). Queue the ones you want from the Roadmap window.

## v3.31 — 2026-10-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Checks can fix themselves: a check with a fix has a button. Too much excursion offers "Set power to N W" (the most this box takes without passing Xmax) and "Add a high-pass at N Hz" (the lowest filter that keeps the cone inside Xmax at your power), and says where the drive power setting is.
- Sealed and Ported: a high-pass (subsonic) filter setting under Limits & graph: a 2nd-order, 12 dB/octave filter ahead of the amplifier, included in the response, excursion, maximum SPL and port air speed.
- The box-size check is written plainly: "Box size" instead of "Air volume colour". Sealed gives the driver's Qts, what this box makes of it (Qtc and fc), what that means, and a button to resize the box for Qtc 0.707. Ported gives the box against the QB3 box for the driver, with a button to use it. The display switch is now "Colour the box by its size".

## v3.30 — 2026-10-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Checks is now its own section in the left pane (folded away by default, like the others), with the count of each colour in its heading. Each check is written in red (a problem), yellow (worth a look) or green (fine / for information).
- Header menu on phones: it now spans the screen width and scrolls, instead of squeezing into a narrow column with its descriptions spilling over the 3D view and the Test button cut off.
- Sealed and Ported: the box shape settings are part of the box section, renamed Cabinet (Cabinet & port on the Ported tab), matching the TL tab; the Free shape tab's Enclosure choice and the Multi Entry Horns enclosure panels and transparency are called Cabinet too.

## v3.29 — 2026-10-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Transmission Line lean back: the driver holes and the mouth on the leaning front and back panels are now recut for each angle, so they stay truly round (and the mouth slot its real height) on the panel, bored square to the leaning face, instead of being stretched with the lean. The cut list says to measure hole heights along the panel.
- The view cube now matches the model: it was turned the wrong way (looking down showed BOTTOM, turning left turned it right).
- Every tab has big Maths and Guide buttons, plus Hornresp wherever Hornresp can model the design (TL, Sealed, Ported, Multi Entry Horns, 3D Print), all the same size as the Maths button. New: a TL guide, Hornresp values for the MEH horn (the compression-driver horn; the cone entries are noted), the Ported slot port's real area, and the number of drivers.

## v3.28 — 2026-10-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Saving now really reaches the app database: the first save creates the database record (before, every save was silently refused because the record did not exist yet, so designs, the library and the tab order only lived in that window).
- Header: tabs default to Sealed, Ported, Transmission Line, Open Baffle, Planar, Electrostatic, Multi Entry Horns, Free shape, Crossover, Room, and Sealed opens first (your own dragged order still wins).
- Library window: Save sits at the left of the top bar with New, Load and the rest, and stays greyed out until there is something to save (a changed value, or ticked import values).
- Every design tab: the Library button is in the Undo / Redo / Save / Load row. The notes under it are now a tidy Checks strip with a count of problems (red), things to check (amber) and notes (grey); tap it to fold it away, drag its corner to resize it. Both are remembered.
- Sealed and Ported: box shapes (Rect, Sloped back, Splayed, Rounded corners) with their own settings, and proportions (Golden, Tall, Wide, Cube or your own height and depth ratios). The net volume is kept; the model, cut list (with mitre angles), panel numbers, stuffing and air volume follow the shape.
- Open Baffle: baffle shapes (Rect, Tapered, Rounded top, Arched), wing shapes (Straight, Tapered, Angled), a bottom plate that sits between the wings with its own depth, and a lean-back angle (the wings are cut to stand flat). Several drivers now always fit: the baffle grows to take them and the notes say by how much; drivers that run past a shaped edge are flagged. The edge paths are measured to the real outline.
- Transmission Line: Lean back tilts the front, back and every lane divider by the same angle (the sides become parallelograms). The lanes keep their area and the cabinet is made a little lower so the line keeps its length and tuning; the cut list gives the longer panels and their bevels.

## v3.27 — 2026-10-25

Requested by Dean Hawes · built by Claude (Anthropic)

- Header: drag a tab to move it; the order is saved and follows you to your other devices. The Library button is now a single driver (no box).
- Model accuracy readout (big, top left of every model window): an estimate of how closely that kind of model usually agrees with a measurement, lowered for each assumption the design leans on (generic driver data, estimated Qes, port compression, stuffing and so on). The reasons are listed in the notes. Green 80% and up, amber 65–80%, red below.
- Every box tab now has the TL tab's display switches: panel numbers (matching numbered parts in the cut list), stuffing shown in light blue when the design has stuffing, and a see-through air-volume fill: green when the volume suits the driver, yellow when close, red when too small or too large (sealed boxes by Qtc, vented boxes against the QB3 volume, TL by the line's start area). The TL tab's stuffing is now light blue too.
- Ported: Slot port option (along the floor, like the TL tab's slot mouth), with the length worked out from the same-area round port, plus a shelf (and side if not full width) in the cut list and the 3D model.
- Sealed, Ported and Open Baffle: 1–4 drivers, stacked on the baffle. The box grows for the extra Vas, the output rises 10·log N per watt, and parallel or series wiring sets the impedance.
- Fixed: the sealed and ported 3D boxes were built differently from the cut list (sides over the top and bottom); they now match it.

## v3.26 — 2026-10-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Free shape: build plates are now Small (180 × 180 × 180), Medium (220 × 220 × 250), Large (300 × 300 × 300) or Custom. Earlier printer choices move to a bed that still fits (Ender-3 S1 → Medium; sizes that match no standard become Custom with their exact size).
- Free shape: new Port choices: Sealed, Round port, Slot port, Port in the wall or Transmission line in the wall, with a Front, Back or Bottom exit. Round and slot tubes are printed in one with the front, back or bottom panel (on round shapes they exit through a widened flat front). Wall channels open through the wall near the front, near the back or underneath. Lengths are worked out for the tuning; the graph models the port as a duct with the box.
- Free shape: Auto size (on by default when a port or line is chosen) makes the shape the smallest that holds the vented (QB3) volume the driver wants and fits the whole port or line, keeping the shape's proportions.
- Library: brand + model is now the driver's name everywhere (list, Use, and the bold driver line on each tab).
- Fixed: drivers added to the Library (and designs) were lost on reload where the browser blocks storage, as it can inside Claude. They are now also saved to the app's own database, which follows you to your other devices; the Library window says where your drivers are kept. API keys never leave the device.

## v3.25 — 2026-10-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Free shape: new "Keep the driver mount in one piece" switch (on by default) when splitting. No cut passes through the front plate around the driver; the other cuts move to make room, every piece still fits the plate, and a note says if the mount is bigger than the plate.
- Free shape: ported enclosures. A channel is printed inside a thickened wall and coiled round the shape like a thread: "Port in wall" works out its length from your tuning, "Line in wall" winds a transmission line of the length you set. Works on the sphere, egg, teardrop, capsule, rounded and tapered boxes; it opens into the box at the back and out through the side near the front. The graph models the channel as a duct (exact matrix) with the box, and notes give the area, length, turns and air speed.
- Free shape: "Make as small as possible" button. Shrinks an enclosure to the smallest size that holds the air the driver needs (your target Qtc when sealed, the QB3 volume when vented, with QB3 tuning), keeps the proportions of a box, winds a spiral line's coil as tight as it prints, and can be undone.
- Header: Driver library button next to the theme button.
- Faster mesh checks and cut faces on big models (the closed-solid test and the straight-run filter), so splitting the new wall-port models stays quick.

## v3.24 — 2026-10-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Fixed: opening the Test window before any check had run could freeze the app (the window's own checks reopened it and started a second run). New check test.reenter.
- New AI assistant (header menu): explain the current design, suggest improvements or answer a question. Suggested setting changes are checked against each control's range and only applied when you tick them and press Apply (Undo works). Ideas for the app go to the Roadmap for your approval.
- New Settings window: AI provider presets — Claude in the Claude app (default), Ollama or LM Studio on your computer, and OpenAI-compatible free tiers (Groq, OpenRouter, Google Gemini) with your own key, kept on this device only — each with a connection test.
- The AI learns from use: your notes, and which suggestions you applied, rejected or sent to the Roadmap, go with every question. Inside Claude this memory is kept with the app's shared data (never API keys).
- AI is used in the Library (an AI check that flags suspicious imported values without changing them), the Roadmap (Find new ideas, avoiding ideas you turned down) and the Test window (Ask AI about failing checks).
- Every AI call goes through one guarded path: timeouts, a stop button, an hourly call budget, reply-format checking and a call log in Settings. "Run AI tests" checks that path end to end with a test stand-in, then makes one real call.

## v3.23 — 2026-10-24

Requested by Dean Hawes · built by Claude (Anthropic)

- New Sheets window (cut list on TL, MEH, Sealed, Ported, Open Baffle): lays the panels out on sheets with saw kerf and edge trim (MaxRects), per thickness, with the number of sheets, the panel weight for the material, and the cost at your sheet price.
- Printable build sheets: one page per panel drawn to scale with its sizes, thickness and notes (and the driver and port holes on Sealed and Ported baffles), saved as a page to print from any browser.
- Share design (header menu): the current design as one text code; paste a code to open that design on its tab (with undo).
- MEH: a polar map shows off-axis level against frequency for both planes, from the coverage and pattern-control model.
- Room: Cardas, rule-of-thirds and 38% placement presets, each reporting the bass spread against the scan.
- Room: several seats (a row of three or two rows) and "Optimise subs for all seats", which searches one to four subs in the corners and wall middles with delays for the most even bass across the seats (Welti).

## v3.22 — 2026-10-24

Requested by Dean Hawes · built by Claude (Anthropic)

- Sealed and Ported: a Graph switch shows the response, the maximum SPL (the lower of the thermal and excursion limits at each frequency) or the cone excursion at a drive power you choose, from a lumped driver model.
- Ported: port air speed now comes from the vented-box circuit at the drive power (the old rule of thumb, which under-reads near tuning, stays in the maths for comparison), with the port diameter that keeps it under 17 m/s.
- Sealed and Ported: the baffle step and front-edge diffraction are drawn on the response, with values for a compensation network (full 6 dB and in-room 3.5 dB).
- New Measurements window (header menu): import FRD / ZMA text files from REW, ARTA or VituixCAD, show them on any graph (lined up with the curve or at their own level), and check a listening-position curve against the EBU Tech 3276 ±3 dB band (200 Hz – 4 kHz).
- Crossover: "Use measured drivers" solves the filters into each driver's measured impedance and multiplies by its measured response.
- Hornresp values window (TL, Sealed, Ported, Free shape): the design in Hornresp's units, to copy into Hornresp for a full simulation.
- Transmission Line: Undo, Redo, Save and Load like the other tabs, and the last design reopens next time.

## v3.21 — 2026-10-24

Requested by Dean Hawes · built by Claude (Anthropic)

- New 3D Print tab: eleven acoustically motivated shapes (sphere, egg, teardrop, capsule, rounded-edge and tapered boxes, a coiled tapered transmission line, an OS waveguide, tractrix and exponential horns, and a flared port insert), each sized round the driver.
- Each shape shows its internal volume, the estimated response against a sharp-edged box of the same volume (edge-diffraction model), horn throat loading (Webster equation) or port tuning and air speed.
- Choose your printer: the shape is cut into the fewest pieces that fit the build plate, each a closed solid. Export STL or STEP (faceted solid for CAD), whole or as a zip of parts.
- Library: import from a web address now tries the page directly first, then the Claude app's browser. A review screen shows every value with the words it was read from on the page; correct anything and tick "I've checked these values" before it is saved.
- Library: values written as "label, SYMBOL: value" (for example SPL1W: 85.1 dB) are read correctly, "similar drivers" lists on a page are ignored, and full-range drivers are recognised.
- Library: sort by brand, size, Fs, Qts, Vas, Sd, sensitivity, Xmax, Re or recently added, reverse the order, and filter by brand.
- Roadmap: Build now and Build later buttons at the top, a Select all box, and built ideas moved to the bottom in grey.
- Problems the app catches and handles quietly are now kept in a short log that the Test window includes when you copy results for Claude.

## v3.20 — 2026-10-07

Requested by Dean Hawes · built by Claude (Anthropic)

- Fixed a start-up error when the Roadmap switch "Re-run quick checks after every change" was on: the app stopped part-way through loading, so the header menu, the light / dark button and other controls did nothing (seen on Android).
- New Test checks: start-up runs to the end, and the quick-check switch can be on from the first moment without an error.

## v3.19 — 2026-10-07

Requested by Dean Hawes · built by Claude (Anthropic)

- Every frequency graph has an up / down arrow at its top right that hides it to a thin bottom bar and brings it back (remembered between visits).
- Fixed a pattern in the Library unit reader that older Safari / iPad browsers cannot read, which stopped the whole app script there (menus, theme button and more did nothing).
- If anything in the app fails to start, a red bar now says what failed instead of buttons silently doing nothing.
- Left panes no longer scroll sideways: hover bubbles near the edge open inwards.
- Each design tab now keeps its own 3D view; switching tabs could leave a model out of view.
- New Test checks: header menu and theme button respond to a real click and are not covered; panes never scroll sideways; the graph panel hides and returns.

## v3.18 — 2026-10-07

Requested by Dean Hawes · built by Claude (Anthropic)

- Fixes from the independent maths review.
- Transmission Line: the cone area (Sd) is now separate from the driver size, so the line is no longer oversized; the tuning follows the path actually built when large drivers stretch the lanes (with a note saying how far it moved); stuffing shortens the line so it still tunes to the target; the mouth end correction is included; the height lock allows for the front-terminus manifold.
- Library: units such as ft3, m3, in2 and cm³ convert correctly; size-to-cone-area estimates and the Vas consistency check were corrected.
- Crossover: every band is now the real ladder into its load (the mid filters and L-pads load each other), with a warning when the mid peaks; the Zobel uses the woofer Re instead of the nominal impedance.
- Electrostatic and Planar: the resonance now includes the air the film moves (much lower bass corner); the level is labelled as a ±5 dB estimate.
- Multi Entry Horns: slot and trapezoid ports use the same end correction as round ports; the horn mass roll-off and the BW2 summing notes are worded correctly.
- Room Acoustics: corrected absorption data (parquet, thin carpet, glass), mode decay per frequency, the Bonello check counted to 200 Hz, the decay-time warning at the EBU ±0.05 s tolerance, and labelled approximations.
- Design tabs: F3 is interpolated instead of rounded to the graph grid.

## v3.17 — 2026-10-07

Requested by Dean Hawes · built by Claude (Anthropic)

- Roadmap rollout control: each switched-on idea has a Now / Next batch / Later choice, and every queued idea says exactly when it will be built (now on request, the date of its scheduled batch, or parked).
- Rollout plan box: weekly or fortnightly batches or only when you ask, 1, 3 or 5 items per batch, a count of what is queued, and the size (S / M / L) of each idea so batches stay small and efficient.
- The queue is shared with Claude through the page, so a scheduled build session can read it directly and mark items built; the build request now carries short one-pass build instructions.

## v3.16 — 2026-10-03

Requested by Dean Hawes · built by Claude (Anthropic)

- Phones and tablets: the readouts and the view buttons each sit in one thin scrolling strip at the top, so they no longer cover the 3D view.
- New Test check "3D view stays clear of overlays": fails when readouts, buttons and the view cube cover more than 15% of the 3D view (the old phone layout covered 17–23%) or sit over the graph.
- Click any frequency-response graph to open it full screen: scroll or pinch to zoom, drag to pan, double-click to reset, a cursor readout of every curve, curves you can switch off, and Copy data / CSV / SVG.
- Every design tab now draws its model in the same grey, dark-edged style as the Transmission Line tab.

## v3.15 — 2026-10-02

Requested by Dean Hawes · built by Claude (Anthropic)

- Room tab renamed Room Acoustics and rebuilt from research (Acoustics Insider blog, checked against EBU Tech 3276, ITU-R BS.1116-3, Kuttruff, Bonello, Allison, Welti and Cox).
- Decay time per octave from the room surfaces (Sabine and Eyring with published absorption data), compared with the EBU target for the room volume; or enter a measured RT60.
- EBU / ITU room-ratio check (including ratios close to whole numbers), the full Bonello criterion, mode bandwidth and critical distance.
- Early reflections from all six surfaces by the image-source method: delay, level, first comb dip and the exact reflection point, checked against the ITU / EBU (−10 dB in 15 ms) or LEDE (−20 dB) target and drawn in 3D.
- Treatment: panel types with their working-depth limit, panels at the side-wall and ceiling reflection points, a rug at the floor point; speaker-boundary dips for the front wall, side wall and floor.
- Bass from the speakers or 1, 2 or 4 subwoofers (Welti layouts), with the response at the seat and 0.6 m away; a scan button finds the smoothest seat and speaker positions instead of the fixed 38% rule.

## v3.14 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Roadmap: a New idea box at the top of the window adds your own ideas (with optional details) to the Ideas list; press Enter or Add idea. Your ideas are listed first and can be deleted with the × button.

## v3.13 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Seven new design tabs on one shared layout (undo / redo / save / load, collapsible sections, readouts, response graph, 3D model or schematic, cut or parts list, maths and guide windows, tests): Sealed Box, Ported Box, Open Baffle, Electrostatic, Planar Magnetic, Crossover and Room & Placement.
- Sealed: Qtc / volume alignment, stuffing, F3, efficiency. Ported: Thiele / Small vented response with box losses, QB3 suggestion (Keele), port length with end correction, port air speed and pipe-resonance checks.
- Open Baffle: dipole cancellation from all four edge paths, wings and driver offset, EQ needed. Electrostatic: drive pressure, capacitance and amplifier load, breakdown margin, membrane resonance, safety warnings. Planar: Re, BL, moving mass and sensitivity from the trace layout.
- Crossover: Butterworth / Linkwitz-Riley 2nd-4th order values for 2 or 3 ways, L-pads, Zobel, polarity, summed response, a drawing board and buyable parts. Room: modes, Schroeder frequency, Bonello check, front-wall dip and a modal response at the seat, with a placement suggestion.
- Library USE works on the box and open-baffle tabs; tabs shorten and fold into a menu as the window narrows.

## v3.12 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- App name is now the header menu: Library, Changelog, Roadmap, License and a blue Test button, each opening a window whose data follows your changes live.
- Library: every built-in and saved driver in one searchable list with a spec-sheet view (T/S tables, derived EBP and Vd, sealed-box plot). NEW, LOAD (paste a datasheet, table, CSV or JSON, open a file, or read a web page through the Claude desktop app browser), REMOVE and USE (puts the driver into the current tab). Imported values are unit-converted, cross-checked and merged per driver across sources.
- Test window: a battery of maths, structure, visual and function checks; failures are outlined on screen, history spots new and flaky failures, and a full JSON report can be downloaded or copied for Claude.
- Layout scales from phones to 4K TVs: tabs shorten, then fold into a menu; the left pane slides over the 3D view on phones; big screens scale the controls up.
- Undo / Redo / Save / Load and the Auto prompts pinned to the top of the MEH left pane; every left-pane section starts collapsed.
- Cut lists moved into a Cut list section above Display (Copy, CSV, DXF, and Expand into a live window).
- Grid on/off and a new grid transparency slider moved into Display on every tab; every tick box is now a switch; the theme switch is a sun / moon button.
- Section view added to the MEH 3D view (cuts the model down its centre line; the floor grid stays whole).
- Header divider lines up with the left pane; the tabs start after it.

## v3.11 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Follow-up fixes to the 3.08 work (auto-design worker fallback, narrow-window layout, port placement checks).

## v3.10 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Follow-up fixes to the 3.08 work.

## v3.09 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Follow-up fixes to the 3.08 work.

## v3.08 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Ports can no longer cross the inner edges of the horn faces (whole outline checked, in the maths and in 3D).
- Undo / redo (100 steps), design kept in the browser, Save / Load as .json.
- DXF export of every flat panel with port holes and driver marks, for CAD / CNC.
- Auto design runs in a background worker so the page stays responsive (falls back safely if workers are blocked).
- Coverage (H / V beamwidth) overlay on the MEH graph.

## v3.07 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Fixed the MEH left pane showing only the Display section.

## v3.06 — 2026-09-30

Requested by Dean Hawes · built by Claude (Anthropic)

- Collapsible left-pane sections with an arrow.
- Tangential isosceles trapezoid ports; any port type can sit in the horn corners.
- Separate horn and enclosure material thickness with a lock.
- Enclosure / horn transparency sliders.
- Explanations moved into hover pop-ups.
- 2 WAY / 3 WAY labels.

## v3.05 — 2026-09-29

Requested by Dean Hawes · built by Claude (Anthropic)

- Fewer, non-overlapping horn ports.
- Drivers can no longer clash with the compression driver or each other.
- Ports can be offset from the driver centre.
- Slot and tapered (frustum) ports, researched from the Danley patent and builder reports.

## v3.04 — 2026-09-29

Requested by Dean Hawes · built by Claude (Anthropic)

- Butt-jointed horn corners (top/bottom inside the sides) with the cut angles to suit; panels sit flush on the CD plate.
- Large AUTO / MANUAL switch beside Presets; Auto hides every manual control.
- Manual position sliders (mm from throat) with the driver fronts going green at the optimum through yellow to red.
- 2 / 3 way switching re-places everything at its optimum.

## v3.03 — 2026-09-28

Requested by Dean Hawes · built by Claude (Anthropic)

- Dark-grey 50% transparent floor grid.
- Light-theme text fixed.
- Woofer reflection null explained.
- MEH guide added.

## v3.02 — 2026-09-28

Requested by Dean Hawes · built by Claude (Anthropic)

- Tab descriptors removed.
- Grid and light / dark switches in the header.
- Frequency windows 10% shorter.

## v3.01 — 2026-09-28

Requested by Dean Hawes · built by Claude (Anthropic)

- Renamed LOUDSPEAKER DESIGNER; the Transmission Line designer became its own tab.
- New MULTI ENTRY HORNS tab built from Danley patent US8284976B2, the SynTripP build thread and Danley SH designs, simulated with representative drivers.

## v1.22 — before 2026-09-28

Requested by Dean Hawes · built by Claude (Anthropic)

- Transmission Line Builder: folded-lane TL sizing, stuffing model, dimension locks, cut list, maths panel and 3D view cube. (Earlier version history was not recorded in the app.)
