# Shadow Road 2

A second Shadow Road where **every fighter is drawn from sprite frames** instead of code. One level for now
(Bloomwild Vale: the road in, the Thornwood Hollow, and Old Mossback's grove). Combat, names, numbers and the flow of
a level are carried over from `../shadow-road`; only the art pipeline is new.

**Nothing in this folder paints a character, enemy, boss or world.** Art comes from you. A fighter whose art has not
arrived is a labelled grey box (its hitbox plus the name of the animation it would be playing), so the whole level
stays playable while art fills in.

Open `index.html` from any static host. `keyframes.html` is the art checklist. `?debug=1` (or **F1**) shows hitboxes
and the clip/frame playing; `?zone=1` / `?zone=2` starts in the Hollow / the boss's grove.

## Adding art

**Preferred delivery (what Corwin's current set uses):** one transparent PNG per action, 4 columns x 2 rows of equal
cells (8 frames, reading order), every cell sharing one pivot at the fighter's feet, plus an `atlas.json` with each
action's `ms` per frame, `loop`, and `active` strike frames. Then:

1. `python3 -I tools/import_grid.py art/sheets/<set> <id>` keeps your PNGs untouched, writes half-size WebP copies to
   `art/grid/<id>/`, and prints where each frame's feet land so jitter shows up before it is played.
2. Give the fighter a `grid` entry and `clips` in `js/art.js` (see `corwin`): `src` is the action file, `ms`/`loop`/`active`
   come from its `atlas.json`.

**Corwin's second kit** (`art/sheets/corwin-kit`: replacement light/heavy sword attacks plus twelve extra moves) is imported with
`python3 -I tools/import_corwin_kit.py`. It writes `art/grid/corwin/sword_light|sword_heavy.webp`, packs the extra moves into
`extra.webp`, and writes `kit.js` carrying every number from `Corwin.json` (per-frame times, rectangles, pivots, active frames).

**Loose sheets** (frames drawn on a paper background in rows, like Corwin's first sheet, kept in `art/sheets/`) can still
be cut with `tools/slice_sheet.py`:

1. Put the sheet in `art/sheets/`.
2. Add its row rectangles to `ROWS` in `tools/slice_sheet.py` (clip name, rectangle, frame count; optional x cuts for
   rows where swooshes or dust bridge two frames) and run
   `python3 -I tools/slice_sheet.py art/sheets/<sheet> <id>`. It writes `art/atlas/<id>.png/.json/.js` and
   `art/debug/<id>_cuts.png` (every cut drawn on the sheet, to check). It only cuts: the paper colour becomes
   transparent, nothing is drawn or repainted.
3. Fill in that entry's `clips` in `js/art.js`: `src` (the atlas clip), `fps`/`loop` for free-running clips,
   `active: [first, last]` for the frames of an attack that actually hit.

Single frames can be dropped in the same way: a one-row sheet per clip works fine.

## How animation drives the game

- **Timed clips** (the kit's): a move on one takes its length and its live window straight from the art's per-frame times
  and active frames (`bindTimings` in `js/data.js`). Flip `TIMED_ATTACKS` to `false` to go back to the original durations
  and windows with the frames stretched across them. Flurries (Starfall Flurry, Thousand Needles) always keep their own.
- **F2** opens the animation preview: every Corwin clip with its real timings, mirrored if you like, with what each is bound
  to. Clips nothing uses yet show in red as unbound.
- One action (Attack, Heavy, Jump, Dodge) is buffered for 150 ms.

- Free-running clips (idle, walk, run) play at their `fps`.
- A blow's frames are stretched over its wind-up, its live window and its recovery: the clip's `active` frames play
  exactly while the move can hit (`h` in `js/data.js`). Change the frames and the feel follows; change `h` and the
  frames follow. Any number of frames works.
- Jump picks frames by phase (takeoff, rising, falling, landing); hurt flickers its frames, `down` holds one, `ko`
  plays across the fall.
- Feet sit on each frame's pivot (bottom centre of the lowest pixels, editable per frame in the atlas JSON).

## Not built yet

Effects (slashes, dust, blood: hooks exist, `fxs` in `js/game.js`), backgrounds (`BG.layers`), music, the Rapier's
held-Heavy charges, parry and learned moves, the zone passages and the Pearl's glide view. Say the word and I'll take
them in whatever order the art arrives.


## Update: idle/walk kit, sword streak, SR1 chain rule, ChatGPT prompts
- `idle.png`/`idle-unarmed.png` (16 frames, 180 ms) and `walk-sword.png`/`walk.png` (8 frames, 90 ms) are imported by `tools/import_corwin_kit.py`. The sword is drawn while a foe is about and for 3.5 s after a fight; otherwise he idles and walks sheathed (same stride clock, so toggling never restarts the walk).
- `js/fx.js` (supplied) draws the sword streak over `attack_light` / `attack_heavy`, in the sprite's own pixel space, keyed to the move's elapsed time (it stands still in hit stop). Shown in F2 too.
- Combo chaining follows SR1: from 30% of a move the next Attack/Heavy press is remembered and fires when the move ends; earlier presses are ignored; a dodge after 40% cancels the recovery.
- `ART_PROMPTS_CHATGPT.md`: prompts for the missing unarmed, dodge-attack, air-attack and dash-attack sheets, written for ChatGPT's image generator.
- Nightfall's overhead smash is back as its own clip (`overhead_smash`, 8 frames x 100 ms, live 6-7, slash drawn into the frames) on Rushing Cut (Heavy off the run); the kit's heavy stays on Crescent Flick.
- `art/reference/sr1-walk/`: SR1's walk cycle captured frame by frame (drawn and sheathed) as a motion reference; prompts F and G in `ART_PROMPTS_CHATGPT.md`.
- `art/reference/sr1-walk/` also holds a 32-frames-per-cycle capture (drawn and sheathed): `..._32.png` overview, `..._32_A/B` halves, and `frames32/` single frames. Prompt F3 explains how to ask for it in four 8-frame requests.
- Kit update: `walk.png`/`walk-sword.png` were redrawn to follow SR1's phase order (re-imported; feet now on one row). `Corwin.json` also carries per-frame hand and sword-angle numbers for the walk (not needed while the sword is part of the art).
- ART_PROMPTS_CHATGPT.md: every attack sheet is now 12 frames (key poses plus in-betweens), and section H has paste-ready requests for the light combo's second, third and finishing blows, matched to `light.png`.
- Light combo (kit 2): `light.png` / `light-2.png` / `light-3.png` are Attack, Attack, Attack (the return cut and the spin finish), each with its own per-frame times and live frames, and the art's branch point (`chainAtMs`: 315 ms on the opener, 273 on the return cut): a queued press goes straight on from there, leaving the recovery frames out. The SR2 damage, reach and knockback numbers are kept (the kit's own 14/12/20 belong to its duel game). `fx.js` now draws 'return cut' and 'spin finish' too.
- Attacks no longer carry him through a foe straight ahead: forward motion stops a body's width short (the art-timed swings land later than the old ones).
- The overhead smash is back as an added move: Heavy out of a dodge (`L` then `K`); Rushing Cut (Heavy off the run) is the kit's heavy again.
- Air attacks keep the jump's momentum and steering (they used to stop dead; a forward jump travelled 188 units, 132 with an air attack, now 186 / 184).
- The jumping dive is bound: hold Heavy in the air (through the Falling Petal's first moments) and it becomes SR1's Falling Star, using the kit's `dive` sheet: he hangs through poses 1-2, the thrust frame throws him down (physics-driven fall), pose 4 is held until landing, and the landing bursts round him.

## Art

One art set only: the painted Level 1 (foes, boss, places, props, pickups, effects) plus Corwin's kits. The old "Classic" skin
(Shadow Road 1's baked art) and its toggle were removed; nothing in the build depends on it. Foes come from `tools/import_enemies.py`,
the places, scenery, props, pickups, effects and air from `tools/import_environment.py` (`art/env/`).

## Update: kit 3 (spin finish, spin flourish, fx.js)

- `light-3.png` is now the 16-pose spin finish (4x4 cells of 480x288) and `Spin-flourish.png` is the 16-pose spin flourish. Both are grid sets (`sword_light3`, `flourish`), timed from `kit.js` (live poses 3 and 11).
- **The spin finish (L, L, L) cuts twice:** art poses 3 and 11, each its own hit (40% and 60% of the move's damage, the second with extra knockback), as Nightfall.html does. SR1's damage numbers are kept, not the kit's (14/12/20).
- **Spin flourish** replaces the old six-pose row everywhere it was used (L,L,L,L Flourish; Heavy then Light Moulinet; Heavy in the air Falling Petal). `js/fx.js` is the updated streak file and draws a 'spin flourish' streak on it.
- Chain branch points, step-in on follow-ups and the sword streaks follow the reference; dash/hurt/jump/KO, idle, walks and the other extra moves were unchanged in this kit.
- Prompt for a dedicated Balestra (the second Heavy, which is currently the heavy cut): `ART_PROMPTS_CHATGPT.md` section H4. Put the sheet at the top of your next kit zip as `balestra.png`.

## Old Mossback (art/boss)

His animation package (18 sheets of 640 x 512 cells at 18 fps, plus the effect sheets) is imported by `tools/import_mossback.py` into `art/boss/` and read by the sprite engine (`bosssets` in `js/art.js`); `js/boss.js` draws his effects. Moves: bite, sweep, roll, erupt, submerge/emerge, stomp (x3), charge, tail spin, and the air-sac pair Gale (inflate, blow) and Seed Volley (spit). Phase 2 adds the sac moves; phase 3 chains Volley into Gale. Not built yet from the package: tired, stagger, enrage, trip, turn, the part-break swaps and the part icons.


## Parry (Rapier only)
Dodge with **no direction held** raises a parry instead (the `parry` clip; deflect on pose 2, window about 0.05-0.27 s). A blow that lands inside it is turned aside: freeze-frame, flash, the attacker is thrown open (a boss loses its armor and is staggered), Corwin flash-steps to it and answers with the **Riposte** (guaranteed crit, ignores boss armor) straight into the **Parry Flourish** (whirling multi-hit, ends in a knockdown). He is untouchable throughout. A miss costs about 0.4 s plus a 0.25 s lockout. Hold a direction and the dodge works as before. `RAPIER.parry` switches it on, so other weapons get none until it is set for them.


## Old Mossback's entrance
He spawns as just the crown of a tree standing in the water, hung with offerings (bells, paper charms, glass orbs, a lantern, ribbons: `OFFER` and `drawOffering()` in `js/game.js`, drawn in code until there is art for them). When the player comes within ~240 px (or after 7 s) the tree trembles and the bells rattle for about a second; then he surges up (the `emerge` clip, splash, the offerings fly off and tumble to the ground), roars, and the name banner and boss bar come in. He cannot be hit until the roar.
