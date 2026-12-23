# Corwin's weapons: Great Sword, Hammer, Bowstaff (ChatGPT animation prompts, reskinnable)

Three full movesets, one per base weapon, built to the **same slots** as the Rapier and the Fists (`L LL LLL LLLL`, `H HH HHH`, `LH HL LLH`, `X`, air `A AA AAA`, `JH`, `AH`, `DA`, `D DX`, `R RH`), using SR1's move names so the game binds them the same way. Frame times, hit windows and lunges come from the art (the same TIMED_ATTACKS system).

Two ideas run through the whole file:

1. **Pose-based, dramatic, a little surprising.** Every move is built from a handful of big KEY poses, one **HERO POSE** (the poster frame: the one that would sell the move on a box cover), and in many moves one **SURPRISE** beat (a flourish, a toss and catch, a grip switch, a reversal nobody expects). The in-betweens only connect those poses. You approve the poses first, on a **pose board**, before any full sheet is drawn.
2. **The weapon and the moves never change; only the skin does.** Each weapon has three separate parts: a **GEOMETRY CONTRACT** (length, grip, balance: fixed forever), a **SKIN** block (materials, colours, ornament: swap it when the weapon is upgraded) and the **MOVES** (poses, timings: fixed forever, and written so they never mention materials or colours). To reskin a weapon you paste a new SKIN block and regenerate; nothing in the game (hit boxes, frame timings, bindings) has to change.

## 0. How to run these (read once)

**Per move, two passes:**

- **Pass A: the pose board.** One request, one image. Attach image 1 (Corwin holding that weapon at rest) and image 2 (a finished sheet of his for style and size). Paste the LOCK BLOCK, then paste the **POSE BOARD WRAPPER** (section 3) followed by the move's frame list, keeping only its KEY / HERO / SURPRISE / CONTACT frames. You get one big image of 5-7 labelled poses. Approve it, or ask for a bolder silhouette on any pose ("pose 4 should be more extreme: lower, wider, more twisted").
- **Pass B: the sheet.** A fresh message. Attach image 1, image 2 and **image 3 = the approved pose board**. Paste the LOCK BLOCK, then the move's block. The sheet must hit those exact poses on those frame numbers and fill the in-betweens.

If the grid is wrong: *"Regenerate with the same layout: exactly 4 columns x N rows, equal 512 x 384 cells."* If the weapon or cloak crosses a cell edge: *"shrink the whole figure to about 70% of the cell, the same size in every cell."* If the poses are timid: *"push every KEY pose about 30% further: bigger twist, deeper crouch, longer line, more extreme angle. Keep the same frame order."*

**Reskin (an upgraded weapon):** keep the old pose boards and the finished sheets. For each move start a fresh message, attach the **finished sheet of the same move** as image 3, paste the lock block with the **new SKIN** block, and add the **RESKIN WRAPPER** (section 4). It redraws the exact same sheet, frame for frame, changing only the weapon.

## 1. The spectacle brief (it is part of the lock block; do not drop it)

This is what turns "a sword swing" into something that looks cool. It is stated once here and repeated, shortened, in the lock block.

- **Silhouette first.** If you filled every frame with solid black, each KEY pose must still read as a clear, different shape. Two neighbouring KEY poses must never have the same silhouette.
- **A line of action in every pose.** Each KEY pose is built along one strong line: an S-curve, a C-curve or a long diagonal from rear foot to weapon tip. No stiff, upright, symmetrical poses except the ready stance.
- **Exaggerate.** Anticipation goes further back than is realistic (deep crouch, weapon wound behind him, spine twisted). Contact goes further out than is realistic (long reach, stretched limbs, the whole body in one line). The follow-through overshoots, then settles.
- **One HERO POSE per move.** One frame is the poster: composed like a splash page, a clear single idea, held a beat longer when it plays.
- **Surprise.** Where a move says SURPRISE, do that unexpected thing: the toss and catch, the one-handed flourish, the flip of the grip, the nonchalant tilt of the head. It should make the player grin.
- **Secondary motion.** The cloak, hair and cravat lag behind the body by a beat and overshoot; they are what shows speed, never speed lines.
- **Weight.** The weapon's own weight decides the motion (see its geometry contract): the Great Sword drags, the Hammer pulls the body round, the Bowstaff whips. Never the same motion for two weapons.
- **Never draw effects.** No trails, slashes, sparks, dust, shock rings, glows or speed lines. Those are drawn separately. Motion is in the poses, the weapon's angle and the cloak.

## 2. The lock block (paste at the top of EVERY request)

Replace `[[GEOMETRY]]` and `[[SKIN]]` with that weapon's section A and section B.

```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin, with his weapon
at rest. Image 2 is a finished sheet of his, showing the exact drawing style, size and layout I want. Match both.

THE CHARACTER (identical in every frame)
Corwin: a lean young fighter seen in strict side profile, facing RIGHT. Wavy dark-brown hair to the nape, short stubble,
white lace cravat. Dark quilted leather jerkin with a scale-like pattern, brown belt, dark trousers, silver segmented plate
guard on the arm and shoulder, silver knee guards, brown boots. A long, ragged, charcoal-grey cloak with feathered torn
edges streams behind him and follows his motion with a little delay. His thin rapier stays SHEATHED at his left hip in
every frame, and never leaves the scabbard (he fights with the weapon below).

HIS WEAPON, GEOMETRY (fixed, identical in every frame)
[[GEOMETRY]]

HIS WEAPON, LOOK (the skin)
[[SKIN]]

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather
palette, soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
proportions and same colours in every frame. Heavy, grounded, athletic.

THE PERFORMANCE
Pose-to-pose animation: dramatic, exaggerated KEY poses with one clear HERO POSE per move, strong silhouettes and a strong
line of action in each pose, exaggerated anticipation and overshoot, and a SURPRISE beat where the frame list asks for it. The
cloak and hair lag and overshoot. The weapon's weight is obvious in every pose. NO effects of any kind (no trails, slashes,
sparks, dust, glows, speed lines): motion is shown only by the body, the weapon's angle and the cloak.

THE SHEET
A landscape canvas divided into an invisible grid of equal cells 512 x 384 px (4 columns x 3 rows = 2048 x 1152 for 12
frames, or 4 columns x 4 rows = 2048 x 1536 for 16), read left to right, top row then bottom row. One figure per cell,
centred horizontally, the soles of his feet on one shared line near the bottom of the cell (about 7% above the cell's
bottom edge, y = 357), the same in every frame that is on the ground. The figure (without the weapon) is about 240 px tall,
the same size in every cell, so a long weapon fits: nothing (weapon, limb or cloak) may cross into a neighbouring cell. Plain,
flat, single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines. When a move
takes him off the ground (jumps, flips, dives) the body leaves the shared line, and the other frames stay on it.
Frames are consecutive moments of one move, played at about 12-24 frames per second; empty cells at the end stay blank.
```

## 3. Pose board wrapper (Pass A)

Paste after the lock block, then the move's frame list reduced to the KEY frames. Replace N with their count.

```
THIS IS A POSE BOARD, NOT A SHEET. Draw ONE image: a board of N large, equal panels (3 across, as many rows as needed) on
the plain background, each panel one of the KEY poses below, in order, each labelled with its frame number in a small corner
tag (tags are allowed on this board only). Same character, size, style and weapon in every panel. Draw each pose as
dramatically as possible: the strongest silhouette, the clearest line of action, exaggerated, no two alike. The panel marked
HERO POSE is the best drawing on the board.
```

## 4. Reskin wrapper (a new weapon look)

Use the lock block with the NEW `[[SKIN]]` block and the SAME `[[GEOMETRY]]`, attach the finished sheet of this move as image 3, then paste:

```
RESKIN. Image 3 is the finished sheet of this exact move with the old weapon look. Redraw it frame for frame: the same
layout, the same frame order, the same poses, the same body, cloak, timing and positions in every cell, the same weapon
length, angle and position in every cell. Change ONLY the weapon's look to the new SKIN above. Do not alter Corwin or the
poses. The weapon's silhouette stays within the geometry contract.
```



---

# GREAT SWORD

## Great Sword: the weapon (FIXED) and its look (SWAPPABLE)

### A. GEOMETRY CONTRACT (never changes between skins)

Paste as `[[GEOMETRY]]` in the lock block. This is what the game's hit boxes, timings and reach are built on, so every skin must keep it.

```
- OVERALL LENGTH: the whole weapon (point to pommel) is about 1.15 x Corwin's height. The blade is about three quarters of that; the hilt (guard + grip + pommel) about one quarter.
- HANDS: always two hands unless a move says otherwise; the grip is long enough for both hands with a fist's width between them. The hands sit about 15% up from the pommel.
- BALANCE: the weight is near the guard, so it swings in a wide, slow, heavy arc; the point trails behind the hands on every swing.
- BLADE: one straight, wide, double-edged blade, flat in section, parallel-sided for most of its length, ending in a clear point. Width about 1/9 of its length. A cross-guard at right angles to the blade at the hilt end.
- SIDE: the flat of the blade shows when he is side-on; the edge shows when it points at us. Draw it consistently.
- NEVER: the weapon never changes length, never splits into two pieces, never sheathes inside a move (the move starts and ends with it in his hands).
```

### B. THE LOOK (swap this block to reskin)

Paste as `[[SKIN]]` in the lock block. **This is the only part that changes when the weapon is upgraded.**

```
SKIN 1 - "Forge-Dark" (the base look)
BLADE: forged dark steel, matte, with a pale honed edge along both sides and a long shallow groove down the centre; small nicks and scuffs along the edge.
GUARD: a plain straight cross-guard in dull aged brass, the ends slightly flared.
GRIP: dark leather wrapped in a tight diagonal spiral; a round brass pommel.
PALETTE: blade #4A4F58 (edge highlight #C9CED6), brass #9A7B3E, leather #2B1E18.
SURFACE: worn, practical, no ornament, no glow.
```

Examples of what later skins might be (for the pattern only; the moves, poses, sizes and timings do not change for any of them):

- "Moonsteel": a pale blue-white blade with fine etched runes that glow faintly, a silver cross-guard shaped like folded wings.
- "Emberbrand": a blackened blade with a glowing orange groove down the centre, a guard like two curled horns.
- "Gilded Regent": a bright polished blade, a gold guard set with a red stone, a white-leather grip.

### C. Reskin template (copy, fill in, replace block B)

```
SKIN N - "<name>"
BLADE / HEAD / SHAFT: <materials, surface, edge or face detail>
GUARD / BANDS / TIPS: <shape and material, keeping the silhouette inside the geometry contract (up to +-10% thickness)>
GRIP: <material, wrap>
PALETTE: <3 to 5 hex colours>
SURFACE / WEAR: <new, worn, ornate, cursed ...>
GLOW (optional): <where it glows and in what colour; painted into the weapon, no light rays, no trails>
```

### D. The whole set at a glance

| Sheet | File | Move | Slot (key press) | Frames | Layout | Contact frames | Total ms |
|---|---|---|---|---|---|---|---|
| GS-L | `gsword_l.png` | Rising Cut | L (first Attack) | 12 | 4 x 3 | 8 | 430 |
| GS-LL | `gsword_ll.png` | Backhand Cleave | LL (second Attack) | 12 | 4 x 3 | 8 | 510 |
| GS-LLL | `gsword_lll.png` | Piercing Thrust | LLL (third Attack) | 12 | 4 x 3 | 8 | 505 |
| GS-LLLL | `gsword_llll.png` | Wheel Cleave | LLLL (fourth Attack) | 16 | 4 x 4 | 7, 13 | 610 |
| GS-H | `gsword_h.png` | Executioner's Draw (charge) | H (hold Heavy to charge, release to strike) | 16 | 4 x 4 | 10, 12 | 695 |
| GS-HH | `gsword_hh.png` | Crescent Rend | HH (second Heavy) | 12 | 4 x 3 | 7, 9 | 590 |
| GS-HHH | `gsword_hhh.png` | Executioner's Fall | HHH (third Heavy) | 16 | 4 x 4 | 10 | 830 |
| GS-LH | `gsword_lh.png` | Rising Slash | LH (Attack then Heavy: the launcher) | 12 | 4 x 3 | 6 | 540 |
| GS-HL | `gsword_hl.png` | Helm Splitter | HL (Heavy then Attack) | 16 | 4 x 4 | 7, 12 | 740 |
| GS-LLH | `gsword_llh.png` | Twin Moon | LLH (light, light, heavy) | 12 | 4 x 3 | 5, 9 | 630 |
| GS-X | `gsword_x.png` | Upward Cleave | X (hold Attack: the launcher) | 12 | 4 x 3 | 7 | 580 |
| GS-A | `gsword_a.png` | Air Cut | Attack in the air (first) | 12 | 4 x 3 | 6 | 380 |
| GS-AA | `gsword_aa.png` | Air Back Cut | Attack in the air (second) | 12 | 4 x 3 | 6 | 430 |
| GS-AAA | `gsword_aaa.png` | Air Spike | Attack in the air (third: the spike) | 12 | 4 x 3 | 6 | 505 |
| GS-JH | `gsword_jh.png` | Wheel of Steel | JH (Heavy in the air) | 12 | 4 x 3 | 7 | 610 |
| GS-AH | `gsword_ah.png` | Plunging Blade | AH (hold Heavy in the air: the dive) | 12 | 4 x 3 | 8 | 540 |
| GS-DA | `gsword_da.png` | Gale Cleave | DA (Attack in a running jump) | 12 | 4 x 3 | 6 | 505 |
| GS-D | `gsword_d.png` | Running Thrust | D (Attack off a run) | 12 | 4 x 3 | 7 | 540 |
| GS-DX | `gsword_dx.png` | Charging Cleave | DX (Heavy off a run) | 12 | 4 x 3 | 7 | 665 |
| GS-R | `gsword_r.png` | Lunging Thrust | R (Attack out of a dodge) | 12 | 4 x 3 | 7 | 505 |
| GS-RH | `gsword_rh.png` | Riposte | RH (Heavy out of a dodge) | 12 | 4 x 3 | 7 | 505 |

**21 sheets, 268 frames** per skin. Files go in `skins/gsword_<skin>/` so a new skin sits beside the old one.

### E. The moves (Great Sword)

#### GS-L. Rising Cut (L (first Attack)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A fast opening cut that rips UP from low behind him to high in front, the hips and shoulders turning through it. It must read as a rising arc, nothing like the heavy overhead.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: sinks and turns: the blade swung down and back, point trailing along the ground behind him, the front shoulder dipped, the cloak flung forward
4 in-between: halfway from frame 3 to frame 5.
5 KEY: deepest coil: crouched on the rear leg, spine twisted, the sword low behind his hip with the flat of the blade almost touching the ground
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the cut at the top of its arc: the blade fully extended up and forward at 45 degrees, both arms straight, the whole body stretched into one long diagonal line from the rear toe to the sword point, the cloak whipped back behind him
9 in-between: halfway from frame 8 to frame 10.
10 KEY (SURPRISE): he lets the swing carry on over his shoulder, the blade passing behind his head, one hand briefly off the grip, the body spinning half a turn on the ball of the foot
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 30 · 30 · 20 · 75 (HIT) · 35 · 30 · 40 · 40 (430 ms). Live frames: 8.

#### GS-LL. Backhand Cleave (LL (second Attack)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The return stroke: the blade swung back the other way, flat and wide, so the second blow is a mirror of the first. A big horizontal slash with a deep lunge.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the blade carried across the chest to the far side, wrists crossed, the torso wound the wrong way, cloak snapping the other direction
4 in-between: halfway from frame 3 to frame 5.
5 KEY: a long lunging step, the front knee deep, the blade drawn back across his body by the far hip
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the cleave at full extension: a huge flat horizontal sweep, the blade level at shoulder height from his hands to far beyond his reach, arms wide, the rear leg stretched out behind him in one straight line
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the momentum drags him through: the blade swinging past, his weight pitched far forward, one hand sliding down toward the guard
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 35 · 25 · 90 (HIT) · 40 · 35 · 50 · 50 (510 ms). Live frames: 8.

#### GS-LLL. Piercing Thrust (LLL (third Attack)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A heavy lunging thrust: the point driven forward through everything in a line, the whole body behind it.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the sword drawn back beside his ear like a spear, the point aimed forward, the front hand pointing along the blade, rear knee bent
4 in-between: halfway from frame 3 to frame 5.
5 KEY: weight rocked back, the whole figure a loaded spring, the cloak wound behind
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the thrust: a huge lunge, the front thigh nearly horizontal, the rear leg locked straight, both arms driving the point forward at chest height, the entire figure a single straight arrow with the cloak streaming straight back
9 in-between: halfway from frame 8 to frame 10.
10 KEY (SURPRISE): at full reach he twists the blade a quarter turn so the flat flashes toward the viewer, the body dropping onto one knee
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 50 · 50 (505 ms). Live frames: 8.

#### GS-LLLL. Wheel Cleave (LLLL (fourth Attack)) · 16 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: The finisher that cuts all around him: he leaps and turns a full circle with the great blade held out, hitting both sides, then crashes down.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouch: knees deeply bent, the blade swung back behind him, the torso wound like a coil
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he springs up, the blade whipping up and round, one foot just leaving the ground
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): airborne at the apex, back to the viewer: the great sword held straight out to the left of the picture in a flat horizontal line, the whole body horizontal, the cloak a full circle around him
8 in-between: halfway from frame 7 to frame 9.
9 KEY: airborne, front three-quarters: the blade pointing straight out to the right, the body level, one leg tucked, the other trailing
10 in-between: halfway from frame 9 to frame 11.
11 KEY (SURPRISE): he flips the sword in his grip mid-air, point down, ready to stab
12 in-between: halfway from frame 11 to frame 13.
13 KEY (CONTACT): he lands on one knee with the blade driven into the ground in front of him, the cloak billowing over
14 in-between: one third of the way from frame 13 to frame 16.
15 in-between: two thirds of the way from frame 13 to frame 16.
16 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 30 · 20 · 80 (HIT) · 35 · 30 · 30 · 30 · 20 · 80 (HIT) · 35 · 45 · 45 (610 ms). Live frames: 7, 13.

#### GS-H. Executioner's Draw (charge) (H (hold Heavy to charge, release to strike)) · 16 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: The Great Sword charge. Frames 6 and 7 are a LOOPING held pose (the charge, while Heavy is held): he winds the blade up and back, trembling with effort; on release he swings it down in a huge overhead arc.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the blade lifted high, the figure rising on his toes
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the blade reared back behind his head, both hands at the pommel, the body bent back in a bow
6 KEY: LOOP START: the charge, the blade held high behind him, the arms shaking, a slight crouch, the cloak snapping
7 KEY: LOOP END: the same pose with the shoulders heaving, the blade tip a little lower, so that 6 and 7 loop smoothly
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 HERO POSE (CONTACT): the release: a monstrous overhead chop caught at the moment the blade is vertical in front of him, his whole weight thrown forward, the cloak streaming up and behind him
11 in-between: halfway from frame 10 to frame 12.
12 KEY (CONTACT): the blade slammed down to the ground in front of him, the figure doubled over it, one hand off the grip
13 in-between: 1/4 of the way from frame 12 to frame 16.
14 in-between: 2/4 of the way from frame 12 to frame 16.
15 in-between: 3/4 of the way from frame 12 to frame 16.
16 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 35 · 35 · 35 · 25 · 90 (HIT) · 25 · 90 (HIT) · 40 · 35 · 50 · 50 (695 ms). Live frames: 10, 12.

#### GS-HH. Crescent Rend (HH (second Heavy)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A huge level sweep that cuts down both sides at once: a great crescent arc drawn all the way around him.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he winds right round, the blade carried behind him at waist height, back almost to the viewer
4 in-between: halfway from frame 3 to frame 5.
5 KEY: a full coil, shoulders turned 180 degrees from the hips
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the sweep mid-arc: the sword a great flat crescent in front of him at chest height, the whole body leaning into it, one foot off the ground
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): completing the circle, the blade pointing straight out behind him, arms stretched wide
10 in-between: halfway from frame 9 to frame 11.
11 KEY (SURPRISE): he spins off the momentum, throwing the sword up and catching it again behind his back in one hand
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 35 · 35 · 35 · 25 · 95 (HIT) · 25 · 95 (HIT) · 45 · 55 · 55 (590 ms). Live frames: 7, 9.

#### GS-HHH. Executioner's Fall (HHH (third Heavy)) · 16 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: The big overhead: he lifts the sword straight up and brings it down, and the street splits.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the blade swung up in a slow arc, the body rising on his toes, arms fully extended overhead
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE: the sword held vertically above him at the very top, the whole body one rising line, the cloak flung up, head thrown back; a frozen pause before the blow
7 in-between: halfway from frame 6 to frame 8.
8 KEY: the drop begins: arms and blade starting down, the knees buckling, the torso folding
9 in-between: halfway from frame 8 to frame 10.
10 KEY (CONTACT): the blade has slammed into the street: the figure doubled forward over it, knee deep, the cloak whipped forward over his head
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the blade is stuck in the ground; he leans on it, head down, breathing
13 in-between: halfway from frame 12 to frame 14.
14 KEY (SURPRISE): he yanks it free with one hand and spins it once, flat across his back
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 50 · 50 · 45 · 45 · 45 · 45 · 45 · 45 · 30 · 115 (HIT) · 50 · 45 · 45 · 45 · 65 · 65 (830 ms). Live frames: 10.

#### GS-LH. Rising Slash (LH (Attack then Heavy: the launcher)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A launching upward slash, the figure rising with the blade.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouched low, the blade dragged along the street behind him in a scatter of pose lines (but no effects drawn)
4 in-between: one third of the way from frame 3 to frame 6.
5 in-between: two thirds of the way from frame 3 to frame 6.
6 HERO POSE (CONTACT): the upward slash: the blade vertical in front of him, the arms raised high above his head, his body rising off the ground in a single arc, one foot trailing
7 in-between: halfway from frame 6 to frame 8.
8 KEY: at the top, the body stretched, the sword high above
9 in-between: halfway from frame 8 to frame 10.
10 KEY (SURPRISE): he brings the blade down across his shoulder and back, kicking his heels up behind him
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 35 · 35 · 25 · 95 (HIT) · 45 · 35 · 35 · 35 · 55 · 55 (540 ms). Live frames: 6.

#### GS-HL. Helm Splitter (HL (Heavy then Attack)) · 16 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: A flip: he leaps up, somersaults over, and brings the blade down hard: the biggest single blow in the set.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: a deep crouch, the sword raised across his body
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he springs, the sword carried up and over behind him
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the flip apex: upside down, legs above his head, the great sword held out at arm length beneath him, cloak streaming toward the ground
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: coming down feet first, the blade swung above his head in both hands
11 in-between: halfway from frame 10 to frame 12.
12 KEY (CONTACT): landing in a deep squat, the blade slamming down in front of him, the cloak billowing
13 in-between: halfway from frame 12 to frame 14.
14 KEY: he stays crouched, head down, over the sword
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 35 · 35 · 35 · 25 · 95 (HIT) · 45 · 35 · 35 · 25 · 95 (HIT) · 45 · 35 · 55 · 55 (740 ms). Live frames: 7, 12.

#### GS-LLH. Twin Moon (LLH (light, light, heavy)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Two cuts forming a giant X: a diagonal slash from high-left, then a rising one from low-left, a flicker of speed after the heavy beats before it.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the sword swung up to the far shoulder
4 in-between: halfway from frame 3 to frame 5.
5 KEY (CONTACT): the first cut: diagonal, down and across, the blade at 45 degrees
6 in-between: halfway from frame 5 to frame 7.
7 KEY: the wrists snapped over, the sword now swinging back up
8 in-between: halfway from frame 7 to frame 9.
9 HERO POSE (CONTACT): the second cut crossing the first: the blade rising at the opposite 45 degrees, the body twisted, a blazing X of poses
10 in-between: halfway from frame 9 to frame 11.
11 KEY (SURPRISE): he spins the sword back to rest across his shoulders like a staff, with a cocky tilt of the head
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 25 · 100 (HIT) · 45 · 40 · 25 · 100 (HIT) · 45 · 60 · 60 (630 ms). Live frames: 5, 9.

#### GS-X. Upward Cleave (X (hold Attack: the launcher)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A crouch and a launching rising cleave.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: sinks into a deep squat, the blade held low behind him
4 in-between: halfway from frame 3 to frame 5.
5 KEY: HOLD POSE: crouched, sword back, ready to fire
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the cleave: the whole body uncoils upward, the blade sweeping up and over in a vertical arc to above his head, his feet almost leaving the floor
8 in-between: halfway from frame 7 to frame 9.
9 KEY: at the top, arms high, the sword straight above
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 40 · 60 · 60 (580 ms). Live frames: 7.

#### GS-A. Air Cut (Attack in the air (first)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A short air cut: a diagonal swing from a hanging body.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, knees up, the blade held back
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the sword swung up and over
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): the cut: the blade diagonal down in front, the body arched, the cloak flaring
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: the follow-through, the blade down at his side
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 30 · 30 · 25 · 25 · 20 · 65 (HIT) · 30 · 25 · 25 · 25 · 40 · 40 (380 ms). Live frames: 6.

#### GS-AA. Air Back Cut (Attack in the air (second)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The air return swing: a flat horizontal cut, the body turning in mid-air.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, the blade down at his side
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the body twisted, the sword swung across
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): the flat cut: the blade level, the body horizontal, a long line from his rear boot to the sword point
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: the swing continues, the cloak spinning
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 20 · 75 (HIT) · 35 · 30 · 30 · 30 · 40 · 40 (430 ms). Live frames: 6.

#### GS-AAA. Air Spike (Attack in the air (third: the spike)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A downward spike: the blade thrust straight down, driving them to the ground.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, ready
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the blade raised in both hands above his head
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): the spike: the sword pointing straight down, the body folded behind it, the cloak streaming straight up
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: the blade driven down, the legs trailing
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 35 · 35 · 50 · 50 (505 ms). Live frames: 6.

#### GS-JH. Wheel of Steel (JH (Heavy in the air)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A front flip with the sword held straight out in front, the whole figure a great wheel.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, tucked
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the sword thrown out in front, the body starting to tip
4 in-between: halfway from frame 3 to frame 5.
5 KEY: upside down, the blade pointing at the ground
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): a full cartwheel: a circle in one pose, the sword a great wheel around his body, the cloak spun out flat
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: the body comes round, feet toward the ground, the blade swinging down
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne, ready to land
```

Timing (keep for me, do not paste): 50 · 50 · 40 · 40 · 40 · 30 · 110 (HIT) · 50 · 40 · 40 · 60 · 60 (610 ms). Live frames: 7.

#### GS-AH. Plunging Blade (AH (hold Heavy in the air: the dive)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The dive: the blade pointed straight down, the body folded behind it, a falling spear.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, the sword drawn up
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the sword flipped point-down in both hands overhead, knees tucked
4 in-between: halfway from frame 3 to frame 5.
5 HERO POSE: HOLD while falling: the sword pointing straight down, the body fully extended behind it, the cloak streaming straight up
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): the point sinking into the ground, the body folded over it, one knee down
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he rises, pulling the sword free
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 35 · 35 · 35 · 35 · 25 · 95 (HIT) · 45 · 35 · 55 · 55 (540 ms). Live frames: 8.

#### GS-DA. Gale Cleave (DA (Attack in a running jump)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: One great flat cut thrown from a flying body: a leaping horizontal slash.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, mid-leap, the sword held back
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the body tilting, the sword whipped across
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): the cut: laid out flat in the air, the blade sweeping horizontally, the cloak streaming behind like a banner
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: the swing carrying through, the body turning
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to land
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 35 · 35 · 50 · 50 (505 ms). Live frames: 6.

#### GS-D. Running Thrust (D (Attack off a run)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A sprint into a thrust: the point driven in.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: a run, the sword held out front, leaning forward
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: he plants the lead foot, the sword drawn back
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the thrust: the whole body horizontal behind the point, lunging, the rear foot off the ground
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: the thrust drives through, one hand off the grip, momentum sliding him forward
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 35 · 35 · 35 · 25 · 95 (HIT) · 45 · 35 · 35 · 55 · 55 (540 ms). Live frames: 7.

#### GS-DX. Charging Cleave (DX (Heavy off a run)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A running overhead: the blade swung up over his head and down through everything.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: a run, the blade carried low
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the blade swung up behind his head, running on
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the cleave: the blade vertical in front of him, the whole body behind it, the front foot stamping down
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: sliding to a halt, the sword at his hip
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 55 · 55 · 45 · 45 · 45 · 30 · 115 (HIT) · 55 · 45 · 45 · 65 · 65 (665 ms). Live frames: 7.

#### GS-R. Lunging Thrust (R (Attack out of a dodge)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A low thrust out of the dodge, the point driven in from below.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: low out of the dodge slide, the sword along the ground
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: he rises, the blade drawn back
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the thrust: a low lunge, the point driving forward at knee height, the body skimming the ground
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: the follow-through, rising
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 35 · 50 · 50 (505 ms). Live frames: 7.

#### GS-RH. Riposte (RH (Heavy out of a dodge)) · 12 frames

Attach: image 1 (Corwin holding the great sword in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Dodge past and answer with a precise cut: elegant for a huge weapon.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: sliding out of the dodge, the sword back
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: he turns, spinning the blade overhead
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the cut: a precise diagonal strike, the blade a clean line from high-right to low-left, the body balanced on one leg
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY (SURPRISE): a flourish: he spins the sword once around his hand and presents it, tip upward
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the great sword, the blade angled up and forward over his lead shoulder, knees bent, weight low and back, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 35 · 50 · 50 (505 ms). Live frames: 7.


---

# HAMMER

## Hammer: the weapon (FIXED) and its look (SWAPPABLE)

### A. GEOMETRY CONTRACT (never changes between skins)

Paste as `[[GEOMETRY]]` in the lock block. This is what the game's hit boxes, timings and reach are built on, so every skin must keep it.

```
- OVERALL LENGTH: the whole weapon (butt of the haft to the far side of the head) is about 0.95 x Corwin's height. The haft is about 80% of that.
- HEAD: one heavy, blocky head at the end of the haft, about 0.3 x Corwin's height long and 0.2 x his height tall, with a FLAT STRIKING FACE on one side (facing the target in the ready stance) and a shorter, different BACK FACE on the other. The head is the heaviest part by far.
- HANDS: always two hands unless a move says otherwise; the hands sit one fist's width apart, the lower hand near the butt.
- BALANCE: nearly all the weight is in the head, so every swing is dragged round by it, the haft trails, and the body is pulled after the head, never the other way round.
- NEVER: the weapon never changes length, the striking face always leads a blow, the head never separates from the haft.
```

### B. THE LOOK (swap this block to reskin)

Paste as `[[SKIN]]` in the lock block. **This is the only part that changes when the weapon is upgraded.**

```
SKIN 1 - "Smith's Maul" (the base look)
HEAD: a squared block of dark iron, the striking face flat and scuffed pale, the back face a short blunt peen; heavy rivets at the corners.
HAFT: ash wood, pale where it is worn, with two iron bands near the head and a leather-wrapped grip zone at the lower end; a short leather lanyard loop at the butt.
PALETTE: iron #3F434A (worn face #9AA0A8), wood #7A5B3A, leather #2B1E18.
SURFACE: scarred, practical, no ornament, no glow.
```

Examples of what later skins might be (for the pattern only; the moves, poses, sizes and timings do not change for any of them):

- "Stonebreaker": a head of grey carved stone banded in bronze, a root-wrapped haft.
- "Stormforged": a dark head with branching lightning etched into it, glowing blue in the grooves.
- "Sunhammer": a gold-faced head with a sunburst on the striking face, a white haft, a red cord.

### C. Reskin template (copy, fill in, replace block B)

```
SKIN N - "<name>"
BLADE / HEAD / SHAFT: <materials, surface, edge or face detail>
GUARD / BANDS / TIPS: <shape and material, keeping the silhouette inside the geometry contract (up to +-10% thickness)>
GRIP: <material, wrap>
PALETTE: <3 to 5 hex colours>
SURFACE / WEAR: <new, worn, ornate, cursed ...>
GLOW (optional): <where it glows and in what colour; painted into the weapon, no light rays, no trails>
```

### D. The whole set at a glance

| Sheet | File | Move | Slot (key press) | Frames | Layout | Contact frames | Total ms |
|---|---|---|---|---|---|---|---|
| HM-L | `hammer_l.png` | Wrecking Swing | L (first Attack) | 12 | 4 x 3 | 8 | 445 |
| HM-LL | `hammer_ll.png` | Backswing | LL (second Attack) | 12 | 4 x 3 | 8 | 505 |
| HM-LLL | `hammer_lll.png` | Hammer Cyclone | LLL (third Attack) | 16 | 4 x 4 | 7 | 845 |
| HM-LLLL | `hammer_llll.png` | Worldbreaker | LLLL (fourth Attack) | 16 | 4 x 4 | 12 | 1045 |
| HM-H | `hammer_h.png` | Pivot Crusher | H (first Heavy) | 12 | 4 x 3 | 8 | 610 |
| HM-HH | `hammer_hh.png` | Rising Ruin | HH (second Heavy) | 12 | 4 x 3 | 8 | 605 |
| HM-HHH | `hammer_hhh.png` | Maelstrom Slam | HHH (third Heavy) | 16 | 4 x 4 | 13 | 1025 |
| HM-LH | `hammer_lh.png` | Golf Swing | LH (Attack then Heavy: the launcher) | 12 | 4 x 3 | 6 | 540 |
| HM-HL | `hammer_hl.png` | Anvil Drop | HL (Heavy then Attack) | 12 | 4 x 3 | 8 | 685 |
| HM-LLH | `hammer_llh.png` | Comet Drop | LLH (light, light, heavy) | 16 | 4 x 4 | 8, 13 | 790 |
| HM-X | `hammer_x.png` | Uplift | X (hold Attack: the launcher) | 12 | 4 x 3 | 7 | 580 |
| HM-A | `hammer_a.png` | Air Swing | Attack in the air (first) | 12 | 4 x 3 | 6 | 365 |
| HM-AA | `hammer_aa.png` | Air Backswing | Attack in the air (second) | 12 | 4 x 3 | 6 | 385 |
| HM-AAA | `hammer_aaa.png` | Air Crusher | Attack in the air (third: the spike) | 12 | 4 x 3 | 6 | 505 |
| HM-JH | `hammer_jh.png` | Somersault Smash | JH (Heavy in the air) | 12 | 4 x 3 | 6, 12 | 690 |
| HM-AH | `hammer_ah.png` | Hammer Plunge | AH (hold Heavy in the air: the dive) | 12 | 4 x 3 | 8 | 540 |
| HM-DA | `hammer_da.png` | Flying Wheel | DA (Attack in a running jump) | 12 | 4 x 3 | 7 | 540 |
| HM-D | `hammer_d.png` | Battering Run | D (Attack off a run) | 12 | 4 x 3 | 7 | 570 |
| HM-DX | `hammer_dx.png` | Leaping Slam | DX (Heavy off a run) | 12 | 4 x 3 | 7, 9 | 660 |
| HM-R | `hammer_r.png` | Lunging Drive | R (Attack out of a dodge) | 12 | 4 x 3 | 7 | 480 |
| HM-RH | `hammer_rh.png` | Tempest Uplift | RH (Heavy out of a dodge) | 16 | 4 x 4 | 10 | 940 |

**21 sheets, 272 frames** per skin. Files go in `skins/hammer_<skin>/` so a new skin sits beside the old one.

### E. The moves (Hammer)

#### HM-L. Wrecking Swing (L (first Attack)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A fast sideways swing of the whole hammer, the head travelling flat in front of him at hip height.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the head swung back behind his hip, the torso twisted away, weight on the rear leg
4 in-between: halfway from frame 3 to frame 5.
5 KEY: full coil: spine twisted, haft across his back, the lead foot lifting
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the swing at contact: the haft level in front of him, the head at the far end of a long flat line, his body low and stretched, the rear leg driving
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the weight of the head dragging him round, the cloak whipping ahead
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 30 · 30 · 20 · 80 (HIT) · 35 · 30 · 45 · 45 (445 ms). Live frames: 8.

#### HM-LL. Backswing (LL (second Attack)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The return swing, the hammer reversing the way it came, heavier and wider.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the head carried across the body to the far side, arms crossed, the torso wound
4 in-between: halfway from frame 3 to frame 5.
5 KEY: a wide stance, the head low behind the far knee
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the backswing: the hammer sweeping round the other way, a long arc of head, haft and arms, his whole body leaning into it
9 in-between: halfway from frame 8 to frame 10.
10 KEY (SURPRISE): he lets go with one hand and lets the head swing him half-round, catching the haft behind his back
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 50 · 50 (505 ms). Live frames: 8.

#### HM-LLL. Hammer Cyclone (LLL (third Attack)) · 16 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: A full spinning cyclone: he turns on the spot with the hammer held out at arm's length, hitting everything around him.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the hammer swung out wide, the arms stretching
4 in-between: halfway from frame 3 to frame 5.
5 KEY: first turn: back to the viewer, the hammer straight out to the left, his body leaning back against the pull
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): mid-spin: the hammer extended to the right in a perfect horizontal line, the cloak a flat disc around him, head thrown back
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: second turn: three-quarter view, arms stretched, feet barely touching the ground
11 in-between: one third of the way from frame 10 to frame 13.
12 in-between: two thirds of the way from frame 10 to frame 13.
13 KEY (SURPRISE): the momentum lifts him off his feet: for one frame he hangs in the air, the hammer a wheel around him
14 in-between: halfway from frame 13 to frame 15.
15 KEY: the spin dies, the hammer settling on his shoulder
16 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 55 · 55 · 45 · 45 · 45 · 30 · 115 (HIT) · 55 · 45 · 45 · 45 · 45 · 45 · 45 · 65 · 65 (845 ms). Live frames: 7.

#### HM-LLLL. Worldbreaker (LLLL (fourth Attack)) · 16 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: The cyclone becomes a double overhead wheel, then a drive into the street: the ground splits.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the hammer wheeled up over his shoulder, his body bent back under it
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the head overhead, the first wheel, his feet planted wide
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: the second wheel: the hammer vertical behind him, arms fully up, the whole body arched backwards like a drawn bow
9 in-between: halfway from frame 8 to frame 10.
10 HERO POSE: the frozen top: standing on his toes with the hammer straight above him at full stretch, silhouette a single vertical line against the sky
11 in-between: halfway from frame 10 to frame 12.
12 KEY (CONTACT): the drive: the head slammed into the ground in front of him, his body folded over the haft, both knees buckled, cloak thrown forward
13 in-between: halfway from frame 12 to frame 14.
14 KEY: he stays bowed, leaning on the haft
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 65 · 65 · 55 · 55 · 55 · 55 · 55 · 55 · 55 · 55 · 40 · 145 (HIT) · 65 · 55 · 85 · 85 (1045 ms). Live frames: 12.

#### HM-H. Pivot Crusher (H (first Heavy)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: He turns his back to the target and the hammer comes round flat, the whole body behind it.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he turns away, the head swinging out behind him
4 in-between: halfway from frame 3 to frame 5.
5 KEY: back fully to the viewer, the hammer held out away from the target, shoulders heaving
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the pivot: his back to us, the hammer a flat line swinging round at chest height, his body spiralling through it
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the swing carries through, one foot lifting
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 50 · 50 · 40 · 40 · 40 · 40 · 30 · 110 (HIT) · 50 · 40 · 60 · 60 (610 ms). Live frames: 8.

#### HM-HH. Rising Ruin (HH (second Heavy)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The spin carries on: the head is dragged low along the street, then swept up under them.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouched very low, the head dragging along the ground behind him
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the head scraping the street (pose only), his body sinking onto one knee
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the rising sweep: the hammer coming up from the ground in a huge arc, the whole body stretching up and back, the chest opening to us
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the hammer high above, the body arched
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 50 · 50 · 40 · 40 · 40 · 40 · 30 · 105 (HIT) · 50 · 40 · 60 · 60 (605 ms). Live frames: 8.

#### HM-HHH. Maelstrom Slam (HHH (third Heavy)) · 16 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: Two full turns at arm's length, then up and down into the street.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: spinning up, the hammer lifting
4 in-between: one third of the way from frame 3 to frame 6.
5 in-between: two thirds of the way from frame 3 to frame 6.
6 KEY: at speed: leaning back against the pull, the hammer a flat blur-shaped disc, feet planted wide
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: second turn: the cloak a full circle
10 in-between: halfway from frame 9 to frame 11.
11 KEY: the hammer lifted to the top, the arms straight up
12 in-between: halfway from frame 11 to frame 13.
13 HERO POSE (CONTACT): the slam: the head crashing straight down, the body doubled over, one knee driven into the ground
14 in-between: halfway from frame 13 to frame 15.
15 KEY (SURPRISE): he pops back up and spins the hammer once over the shoulder in a showy move
16 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 65 · 65 · 55 · 55 · 55 · 55 · 55 · 55 · 55 · 55 · 55 · 35 · 140 (HIT) · 65 · 80 · 80 (1025 ms). Live frames: 13.

#### HM-LH. Golf Swing (LH (Attack then Heavy: the launcher)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A low-to-high scooping swing like a golf shot that sends them flying up.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the hammer swung down and back between his legs, his knees deeply bent
4 in-between: one third of the way from frame 3 to frame 6.
5 in-between: two thirds of the way from frame 3 to frame 6.
6 HERO POSE (CONTACT): the scoop: the hammer coming up in a vertical arc from the ground to over his shoulder, the body unwinding from the heels
7 in-between: halfway from frame 6 to frame 8.
8 KEY: a perfect follow-through: the hammer high over his shoulder, the chest facing the sky
9 in-between: halfway from frame 8 to frame 10.
10 KEY (SURPRISE): he holds the pose like a golfer watching the ball, shading his eyes with one hand
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 35 · 35 · 25 · 95 (HIT) · 45 · 35 · 35 · 35 · 55 · 55 (540 ms). Live frames: 6.

#### HM-HL. Anvil Drop (HL (Heavy then Attack)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A stomping overhead hammer-fist: both hands, straight down, the whole body falling with it.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the hammer lifted overhead in both hands, up on his toes
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE: pause at the top: the body arched back, the hammer vertical above
7 in-between: halfway from frame 6 to frame 8.
8 KEY (CONTACT): the drop: the head into the ground, his boot stamped down beside it, the cloak thrown forward
9 in-between: halfway from frame 8 to frame 10.
10 KEY: a deep crouch over the hammer
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 55 · 55 · 45 · 45 · 45 · 45 · 35 · 120 (HIT) · 55 · 45 · 70 · 70 (685 ms). Live frames: 8.

#### HM-LLH. Comet Drop (LLH (light, light, heavy)) · 16 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: A leap with the hammer, a vertical dive: a comet falling from the sky.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he crouches, the hammer pulled back
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leap: shooting straight up, the hammer under him
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the top of the arc: the hammer overhead, the body inverted, the cloak streaming up
9 in-between: one third of the way from frame 8 to frame 11.
10 in-between: two thirds of the way from frame 8 to frame 11.
11 KEY: falling head-first, the hammer pointing down
12 in-between: halfway from frame 11 to frame 13.
13 KEY (CONTACT): the landing: the head hammered into the street, the body in a deep crouch
14 in-between: halfway from frame 13 to frame 15.
15 KEY: he rises, leaning on the haft
16 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 40 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 40 · 25 · 100 (HIT) · 45 · 60 · 60 (790 ms). Live frames: 8, 13.

#### HM-X. Uplift (X (hold Attack: the launcher)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A crouch and a heave: the hammer swept up under them.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: sinks to a squat, the head on the ground
4 in-between: halfway from frame 3 to frame 5.
5 KEY: HOLD POSE: crouched, hammer dragging, ready to fire
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the uplift: the whole body straightening, the hammer rising in a vertical arc to full stretch, feet nearly leaving the ground
8 in-between: halfway from frame 7 to frame 9.
9 KEY: at the top, arms high
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 40 · 60 · 60 (580 ms). Live frames: 7.

#### HM-A. Air Swing (Attack in the air (first)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A swing from the air: the hammer carried round in a quick arc.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, hammer up
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the hammer swung back
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): the swing: the head sweeping flat in front of him, his body twisted
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: the follow-through
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 30 · 30 · 25 · 25 · 15 · 65 (HIT) · 30 · 25 · 25 · 25 · 35 · 35 (365 ms). Live frames: 6.

#### HM-AA. Air Backswing (Attack in the air (second)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The air return swing.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, hammer low
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the head carried across
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): the backswing: the hammer sweeping the other way, the body turning
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: the cloak spinning
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 30 · 30 · 25 · 25 · 20 · 70 (HIT) · 30 · 25 · 25 · 25 · 40 · 40 (385 ms). Live frames: 6.

#### HM-AAA. Air Crusher (Attack in the air (third: the spike)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A downward crush from the air: the head driving them to the ground.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, ready
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the hammer raised high in both hands
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): the crush: the head driving straight down, the body folded behind it
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: the hammer low, the body falling
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 35 · 35 · 50 · 50 (505 ms). Live frames: 6.

#### HM-JH. Somersault Smash (JH (Heavy in the air)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Up and over in a front flip, the hammer coming over with him into the street.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, hammer held high
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: tipping forward, the hammer over his head
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): upside down at the top of the flip, the hammer extended beneath him, the cloak straight up
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: feet toward the ground, the hammer swinging down
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY (CONTACT): the head smashing into the street, the body curled into a crouch
```

Timing (keep for me, do not paste): 55 · 55 · 45 · 45 · 30 · 120 (HIT) · 55 · 45 · 45 · 45 · 30 · 120 (HIT) (690 ms). Live frames: 6, 12.

#### HM-AH. Hammer Plunge (AH (hold Heavy in the air: the dive)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: He falls from the sky hammer-first; the landing sends out a shockwave.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, the hammer lifted
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the hammer flipped head-down, held in both hands
4 in-between: halfway from frame 3 to frame 5.
5 HERO POSE: HOLD while falling: head down, body stretched straight above it
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): the impact: the head buried in the street, the body crouched over it
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he stands slowly
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 35 · 35 · 35 · 35 · 25 · 95 (HIT) · 45 · 35 · 55 · 55 (540 ms). Live frames: 8.

#### HM-DA. Flying Wheel (DA (Attack in a running jump)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: He turns once in the air with the hammer held out flat: a flying wheel.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, the hammer back
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the body twisting
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): mid-spin: the hammer extended flat, his body horizontal, cloak spiralling
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: the turn finishing, the hammer coming down
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne, ready to land
```

Timing (keep for me, do not paste): 45 · 45 · 35 · 35 · 35 · 25 · 95 (HIT) · 45 · 35 · 35 · 55 · 55 (540 ms). Live frames: 7.

#### HM-D. Battering Run (D (Attack off a run)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The hammer trailing behind him at the waist is swept round in front: a battering charge.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: a run, the hammer trailing behind
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the hips and chest turning
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the swing: the hammer flat across the front of his body, his torso low and driving
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: carried on across his body, sliding
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 40 · 55 · 55 (570 ms). Live frames: 7.

#### HM-DX. Leaping Slam (DX (Heavy off a run)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Up off the run with the hammer over his head, and down on them.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: a run
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: he leaps, the hammer lifted overhead in both hands
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the slam: the hammer at the end of a huge downward arc, his body horizontal in the air behind it
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): the head into the street, the figure crouched
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 50 · 50 · 40 · 40 · 40 · 30 · 105 (HIT) · 30 · 105 (HIT) · 50 · 60 · 60 (660 ms). Live frames: 7, 9.

#### HM-R. Lunging Drive (R (Attack out of a dodge)) · 12 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A driving thrust of the hammer head, straight in out of the dodge.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: low out of the dodge
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the haft drawn back
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the drive: the head punching straight forward, both arms extended, his body in a long low lunge
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: recovering
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 30 · 30 · 30 · 25 · 85 (HIT) · 40 · 30 · 30 · 50 · 50 (480 ms). Live frames: 7.

#### HM-RH. Tempest Uplift (RH (Heavy out of a dodge)) · 16 frames

Attach: image 1 (Corwin holding the war hammer in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: A corkscrew out of the dodge, the hammer dragged round along the street, then whipped up in a rising swing.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: low out of the dodge
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: crouched low, the head dragging along the ground behind him
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 KEY: spinning, the hammer scraping the street round in a circle
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 HERO POSE (CONTACT): the rising swing: the hammer whipped up from the ground in a huge arc, the body unwinding from low to high
11 in-between: one third of the way from frame 10 to frame 13.
12 in-between: two thirds of the way from frame 10 to frame 13.
13 KEY (SURPRISE): he lets go and catches the hammer overhead one-handed
14 in-between: one third of the way from frame 13 to frame 16.
15 in-between: two thirds of the way from frame 13 to frame 16.
16 KEY: the ready stance: both hands on the haft, the hammer head resting on his lead shoulder, knees bent, weight low and wide, cloak hanging
```

Timing (keep for me, do not paste): 60 · 60 · 50 · 50 · 50 · 50 · 50 · 50 · 35 · 125 (HIT) · 60 · 50 · 50 · 50 · 75 · 75 (940 ms). Live frames: 10.


---

# BOWSTAFF

## Bowstaff: the weapon (FIXED) and its look (SWAPPABLE)

### A. GEOMETRY CONTRACT (never changes between skins)

Paste as `[[GEOMETRY]]` in the lock block. This is what the game's hit boxes, timings and reach are built on, so every skin must keep it.

```
- OVERALL LENGTH: about 1.1 x Corwin's height, a long, slim, perfectly straight pole of constant thickness (about 1/45 of its length), with a very slight curve at each tip, like the tips of a bow.
- ENDS: the two ends are the same size but MUST be told apart on every frame (so the spins read): the end held "forward" in the ready stance is the TIP A end, the other is the TIP B end; the skin must give each end a distinct mark.
- HANDS: usually two, spaced about shoulder-width apart, sliding along the shaft; the centre of the staff is the balance point and often passes through one hand.
- BALANCE: light and fast; it whips and spins around the hands, the ends are never dragged behind the body like a hammer's head.
- NEVER: the staff never changes length, never splits, never bends more than the tip curve (even in a vault it stays straight).
```

### B. THE LOOK (swap this block to reskin)

Paste as `[[SKIN]]` in the lock block. **This is the only part that changes when the weapon is upgraded.**

```
SKIN 1 - "Wayfarer" (the base look)
SHAFT: smooth, straight hardwood in a warm mid-brown, a slight sheen, a few darker grain streaks.
TIP A: a small cap of dark iron with a short blunt point. TIP B: a plain iron ferrule with a pale leather tassel two fingers long (this is how the ends are told apart).
GRIP: a leather wrap about two hands wide at the exact centre, dark brown, wound in a tight spiral; small carved nocks (a nod to a bow's string notches) just inside each tip.
PALETTE: wood #8A6240, iron #3F434A, leather #2B1E18, tassel #CFC7B5.
SURFACE: worn, practical, no ornament, no glow.
```

Examples of what later skins might be (for the pattern only; the moves, poses, sizes and timings do not change for any of them):

- "Ashen Pilgrim": pale grey bleached wood wrapped in white cord, bronze caps with a green patina.
- "Skyspear": a staff of lacquered red wood, gold caps, a white tassel on one end and a blue one on the other.
- "Dragonbone": a staff of pale carved bone with a faint inner glow, the tips shaped like talons.

### C. Reskin template (copy, fill in, replace block B)

```
SKIN N - "<name>"
BLADE / HEAD / SHAFT: <materials, surface, edge or face detail>
GUARD / BANDS / TIPS: <shape and material, keeping the silhouette inside the geometry contract (up to +-10% thickness)>
GRIP: <material, wrap>
PALETTE: <3 to 5 hex colours>
SURFACE / WEAR: <new, worn, ornate, cursed ...>
GLOW (optional): <where it glows and in what colour; painted into the weapon, no light rays, no trails>
```

### D. The whole set at a glance

| Sheet | File | Move | Slot (key press) | Frames | Layout | Contact frames | Total ms |
|---|---|---|---|---|---|---|---|
| BS-L | `bstaff_l.png` | Jab Strike | L (first Attack) | 12 | 4 x 3 | 7 | 245 |
| BS-LL | `bstaff_ll.png` | Reverse End | LL (second Attack) | 12 | 4 x 3 | 7 | 305 |
| BS-LLL | `bstaff_lll.png` | Twin Twirl | LLL (third Attack) | 12 | 4 x 3 | 7 | 430 |
| BS-LLLL | `bstaff_llll.png` | Spinning Finish | LLLL (fourth Attack) | 16 | 4 x 4 | 7, 13 | 530 |
| BS-H | `bstaff_h.png` | Reaping Wheel | H (first Heavy) | 12 | 4 x 3 | 8 | 570 |
| BS-HH | `bstaff_hh.png` | Turning Tide | HH (second Heavy) | 12 | 4 x 3 | 7 | 610 |
| BS-HHH | `bstaff_hhh.png` | Mountain Fall | HHH (third Heavy) | 16 | 4 x 4 | 9 | 645 |
| BS-LH | `bstaff_lh.png` | Rising Spiral | LH (Attack then Heavy: the launcher) | 12 | 4 x 3 | 6 | 645 |
| BS-HL | `bstaff_hl.png` | Pole Flip | HL (Heavy then Attack) | 16 | 4 x 4 | 8, 13 | 610 |
| BS-LLH | `bstaff_llh.png` | Windmill | LLH (light, light, heavy) | 16 | 4 x 4 | 7 | 915 |
| BS-X | `bstaff_x.png` | Rising Pole | X (hold Attack: the launcher) | 12 | 4 x 3 | 7 | 505 |
| BS-A | `bstaff_a.png` | Wheel Cut | Attack in the air (first) | 12 | 4 x 3 | 6 | 365 |
| BS-AA | `bstaff_aa.png` | Somersault Wheel | Attack in the air (second) | 12 | 4 x 3 | 6 | 385 |
| BS-AAA | `bstaff_aaa.png` | Falling Star | Attack in the air (third: the spike) | 12 | 4 x 3 | 6, 9 | 490 |
| BS-JH | `bstaff_jh.png` | Halo Sweep | JH (Heavy in the air) | 12 | 4 x 3 | 6 | 570 |
| BS-AL | `bstaff_al.png` | Helicopter | AL (hold Attack in the air) | 12 | 4 x 3 | 9 | 985 |
| BS-AH | `bstaff_ah.png` | Javelin Fall | AH (hold Heavy in the air: the dive) | 12 | 4 x 3 | 8 | 505 |
| BS-DA | `bstaff_da.png` | Flying Lance | DA (Attack in a running jump) | 12 | 4 x 3 | 7 | 445 |
| BS-D | `bstaff_d.png` | Comet Sweep | D (Attack off a run) | 16 | 4 x 4 | 7 | 730 |
| BS-DX | `bstaff_dx.png` | Spear Rush | DX (Heavy off a run) | 12 | 4 x 3 | 7 | 505 |
| BS-R | `bstaff_r.png` | Darting Strike | R (Attack out of a dodge) | 12 | 4 x 3 | 7 | 430 |
| BS-RH | `bstaff_rh.png` | Vaulting Reversal | RH (Heavy out of a dodge) | 16 | 4 x 4 | 9, 14 | 770 |

**22 sheets, 288 frames** per skin. Files go in `skins/bstaff_<skin>/` so a new skin sits beside the old one.

### E. The moves (Bowstaff)

#### BS-L. Jab Strike (L (first Attack)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A fast thrust of the staff's end, the shortest, sharpest blow in the set.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the rear hand slides back along the staff, the staff pulled to his hip
4 in-between: halfway from frame 3 to frame 5.
5 KEY: coiled, the staff pointing forward like a spear
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the jab: the staff driven straight forward at chest height, both arms extended, the staff a perfect horizontal line
8 in-between: halfway from frame 7 to frame 9.
9 KEY: snapped back, the staff spinning once in his hand
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 20 · 20 · 15 · 15 · 15 · 15 · 45 (HIT) · 20 · 15 · 15 · 25 · 25 (245 ms). Live frames: 7.

#### BS-LL. Reverse End (LL (second Attack)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The staff turns in his hands and the far end comes round: it catches both sides.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff rotating in the hands, the rear end swinging up
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the far end whipping round behind him
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the staff at full spin: the far end sweeping across in a flat arc at chest height, his torso twisting
8 in-between: halfway from frame 7 to frame 9.
9 KEY (SURPRISE): he spins the staff behind his back and catches it with the other hand
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 25 · 25 · 20 · 20 · 20 · 15 · 55 (HIT) · 25 · 20 · 20 · 30 · 30 (305 ms). Live frames: 7.

#### BS-LLL. Twin Twirl (LLL (third Attack)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The staff spun like a baton, each end cracking in turn.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff swinging up in a vertical wheel, his hand at the middle
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the lower end cracking forward
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the staff a vertical wheel in front of him, a perfect circle, his arm extended, the upper end striking
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the wheel reversing, the other end striking
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 30 · 20 · 75 (HIT) · 35 · 30 · 30 · 40 · 40 (430 ms). Live frames: 7.

#### BS-LLLL. Spinning Finish (LLLL (fourth Attack)) · 16 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: A leaping spin: both ends of the staff striking all around.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouch, the staff wound behind him
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leap: off the ground, spinning
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): airborne spin: the staff horizontal in a perfect disc around him, the cloak a ring, his head turned over his shoulder
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: a second half-turn, the staff reversing
11 in-between: one third of the way from frame 10 to frame 13.
12 in-between: two thirds of the way from frame 10 to frame 13.
13 KEY (CONTACT): he lands on one knee, the staff driven into the ground beside him
14 in-between: one third of the way from frame 13 to frame 16.
15 in-between: two thirds of the way from frame 13 to frame 16.
16 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 30 · 30 · 25 · 25 · 25 · 20 · 70 (HIT) · 30 · 25 · 25 · 25 · 20 · 70 (HIT) · 30 · 40 · 40 (530 ms). Live frames: 7, 13.

#### BS-H. Reaping Wheel (H (first Heavy)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Loaded back, the staff low behind him, then wheeled up through their ankles in a huge scooping arc.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he drops to the rear leg, the staff low behind him
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the staff scraping behind (pose only), his body a coil
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): the wheel: the staff sweeping up from the street in a vertical arc to over his head, the body lifted onto his toes
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the staff carried up and over his shoulders
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 40 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 55 · 55 (570 ms). Live frames: 8.

#### BS-HH. Turning Tide (HH (second Heavy)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: One full turn at arm's length, both ends cracking through everyone round him.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff brought down level, his hands wide
4 in-between: halfway from frame 3 to frame 5.
5 KEY: back to the viewer, the staff pointing straight out left
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): mid-turn: the staff a flat horizontal line to the right, the body leaning against the pull
8 in-between: halfway from frame 7 to frame 9.
9 KEY: finishing the turn
10 in-between: halfway from frame 9 to frame 11.
11 KEY (SURPRISE): he tosses the staff overhead and catches it behind the head
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 50 · 50 · 40 · 40 · 40 · 30 · 110 (HIT) · 50 · 40 · 40 · 60 · 60 (610 ms). Live frames: 7.

#### BS-HHH. Mountain Fall (HHH (third Heavy)) · 16 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: Up on his toes with the staff reared behind his head, then the whole body folded behind one two-handed blow into the street.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: up on his toes, the staff vertical over his head
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE: the staff reared behind his head at the top, the body a rising line
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY (CONTACT): the blow: the staff slammed into the street, the body folded over it, the cloak thrown forward
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the staff vibrating (pose only), he holds the pose
13 in-between: halfway from frame 12 to frame 14.
14 KEY (SURPRISE): he vaults off the planted staff onto it, standing balanced on its top for a beat
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 35 · 35 · 35 · 50 · 50 (645 ms). Live frames: 9.

#### BS-LH. Rising Spiral (LH (Attack then Heavy: the launcher)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Down into the knees, then up and forward in a corkscrew, the staff level and both ends whipping round.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouched, the staff low in front of him
4 in-between: one third of the way from frame 3 to frame 6.
5 in-between: two thirds of the way from frame 3 to frame 6.
6 HERO POSE (CONTACT): the corkscrew: the whole body rising and spinning forward, the staff horizontal and whipping round, the cloak spiralling
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: he lands from the spiral, the staff over his shoulder
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 50 · 50 · 45 · 45 · 30 · 110 (HIT) · 50 · 45 · 45 · 45 · 65 · 65 (645 ms). Live frames: 6.

#### BS-HL. Pole Flip (HL (Heavy then Attack)) · 16 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: The staff's tip planted in the street ahead, he vaults up it and over in a front flip, and the staff comes down with him.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff planted in the street ahead, his body leaning forward
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he swings up on it, feet leaving the ground
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 HERO POSE (CONTACT): upside down above the planted staff, legs straight up, cloak straight down
9 in-between: one third of the way from frame 8 to frame 11.
10 in-between: two thirds of the way from frame 8 to frame 11.
11 KEY: coming over, the staff swinging after him
12 in-between: halfway from frame 11 to frame 13.
13 KEY (CONTACT): he lands, the staff swinging down hard in front of him
14 in-between: one third of the way from frame 13 to frame 16.
15 in-between: two thirds of the way from frame 13 to frame 16.
16 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 30 · 30 · 20 · 80 (HIT) · 35 · 30 · 30 · 20 · 80 (HIT) · 35 · 45 · 45 (610 ms). Live frames: 8, 13.

#### BS-LLH. Windmill (LLH (light, light, heavy)) · 16 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: Rapid spinning wheels of the staff, a windmill of strikes.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff wheeling up on the right side
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the left side
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the staff in a perfect figure-eight in front of him, both hands working, one end high and one low
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: the wheel faster, the arms crossing
11 in-between: one third of the way from frame 10 to frame 13.
12 in-between: two thirds of the way from frame 10 to frame 13.
13 KEY (SURPRISE): he flips the staff across his back, one end up behind his head, a nonchalant stance
14 in-between: one third of the way from frame 13 to frame 16.
15 in-between: two thirds of the way from frame 13 to frame 16.
16 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 55 · 55 · 50 · 50 · 50 · 35 · 125 (HIT) · 55 · 50 · 50 · 50 · 50 · 50 · 50 · 70 · 70 (915 ms). Live frames: 7.

#### BS-X. Rising Pole (X (hold Attack: the launcher)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A crouch and a launching rising strike.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: a deep crouch, the staff low
4 in-between: halfway from frame 3 to frame 5.
5 KEY: HOLD POSE: coiled, staff back, ready to fire
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the strike: the staff driven up and forward, his body rising with it, one foot off the ground
8 in-between: halfway from frame 7 to frame 9.
9 KEY: at the top
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 35 · 50 · 50 (505 ms). Live frames: 7.

#### BS-A. Wheel Cut (Attack in the air (first)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The staff wheeled once end over end in front of him, both ends biting.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, tucked
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff swung overhead
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): the staff a vertical wheel before him, perfectly round
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: the wheel finishing
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 30 · 30 · 25 · 25 · 15 · 65 (HIT) · 30 · 25 · 25 · 25 · 35 · 35 (365 ms). Live frames: 6.

#### BS-AA. Somersault Wheel (Attack in the air (second)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: A front flip with the staff turning with him.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: tipping forward
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): upside down, the staff a wheel around him
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: coming round
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 30 · 30 · 25 · 25 · 20 · 70 (HIT) · 30 · 25 · 25 · 25 · 40 · 40 (385 ms). Live frames: 6.

#### BS-AAA. Falling Star (Attack in the air (third: the spike)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Down out of the sky point-first, the street bursting round the landing.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff flipped point-down
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): a falling spear: the staff pointing straight down, the body stretched above it
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY (CONTACT): the point driven into the street, the body folded over it
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 20 · 80 (HIT) · 35 · 20 · 80 (HIT) · 35 · 45 · 45 (490 ms). Live frames: 6, 9.

#### BS-JH. Halo Sweep (JH (Heavy in the air)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: He turns once with the staff level at the waist, a ring all round him.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff brought out level
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE (CONTACT): mid-spin: the staff a flat ring around his waist, his cloak spinning, one foot tucked
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY: finishing the turn
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 40 · 40 · 55 · 55 (570 ms). Live frames: 6.

#### BS-AL. Helicopter (AL (hold Attack in the air)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The staff spun overhead like a rotor while he hovers. Frames 5 and 6 are a LOOPING held pose.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff raised overhead, spinning up
4 in-between: halfway from frame 3 to frame 5.
5 KEY: LOOP START: the staff horizontal above his head, a disc, his body hanging
6 KEY: LOOP END: the same with the staff a half-turn on, so that 5 and 6 loop smoothly
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 HERO POSE (CONTACT): the hover at its height: arms straight up, the body suspended below the spinning staff, cloak flying out in a ring
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me, do not paste): 80 · 80 · 65 · 65 · 65 · 65 · 65 · 45 · 175 (HIT) · 80 · 100 · 100 (985 ms). Live frames: 9.

#### BS-AH. Javelin Fall (AH (hold Heavy in the air: the dive)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: The staff driven point-down as he plunges from the sky, riding it to the ground.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff thrust downward
4 in-between: halfway from frame 3 to frame 5.
5 HERO POSE: HOLD while falling: both hands on the staff, the point down, the body stretched
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): the point strikes, the body folded around the staff
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he vaults off the planted staff
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 50 · 50 (505 ms). Live frames: 8.

#### BS-DA. Flying Lance (DA (Attack in a running jump)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Laid out behind the staff like a thrown spear.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: airborne, mid-leap
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff drawn back
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): laid flat in the air behind the staff, a straight horizontal line from the heel to the tip
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: landing
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne, ready to land
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 30 · 20 · 80 (HIT) · 35 · 30 · 30 · 45 · 45 (445 ms). Live frames: 7.

#### BS-D. Comet Sweep (D (Attack off a run)) · 16 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: A sliding spinning sweep with the staff, a comet along the street.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: a run
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: he drops into a slide
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the slide: a low spinning sweep, the staff flat along the ground in front of him, the body leaning back
8 in-between: 1/4 of the way from frame 7 to frame 11.
9 in-between: 2/4 of the way from frame 7 to frame 11.
10 in-between: 3/4 of the way from frame 7 to frame 11.
11 KEY: spinning back up
12 in-between: one third of the way from frame 11 to frame 14.
13 in-between: two thirds of the way from frame 11 to frame 14.
14 KEY (SURPRISE): he springs from the slide into a flourish
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 40 · 40 · 40 · 40 · 40 · 55 · 55 (730 ms). Live frames: 7.

#### BS-DX. Spear Rush (DX (Heavy off a run)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Both hands on the staff and the run driven down it like a spear.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: a run
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff levelled like a lance
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the charge: the staff straight out in front, his body a single line behind it
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: sliding to a stop
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 35 · 25 · 85 (HIT) · 40 · 35 · 35 · 50 · 50 (505 ms). Live frames: 7.

#### BS-R. Darting Strike (R (Attack out of a dodge)) · 12 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout.

ACTION: Low out of the dodge, the staff driven straight in.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

12 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: low out of the dodge
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff drawn back
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the dart: a low lunge, the staff straight, his body skimming the ground
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: recovering
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 35 · 35 · 30 · 30 · 30 · 20 · 75 (HIT) · 35 · 30 · 30 · 40 · 40 (430 ms). Live frames: 7.

#### BS-RH. Vaulting Reversal (RH (Heavy out of a dodge)) · 16 frames

Attach: image 1 (Corwin holding the bowstaff in its ready stance), image 2 (the style reference), and, once approved, image 3 (the approved POSE BOARD for this move; later, for a reskin, the finished sheet of the previous skin).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout.

ACTION: He plants the staff, vaults clean over the foe, turns as he lands and cracks them across the back.

THE WEAPON in this move is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]; do not describe or change its materials, colours or ornament here.

16 frames. The frames marked KEY / HERO POSE / SURPRISE are the poses that matter; draw them first, as the biggest, most dramatic drawings you can, then fill the in-betweens (each lies between its two neighbouring poses, with the weapon and cloak dragging a beat behind the body and a touch of overshoot) so consecutive frames differ only a little. Frame 1 and the last frame are close to the start and end pose given, so any move can chain into any other.
1 KEY: sliding out of the dodge
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff planted
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 KEY: vaulting, legs lifted high
8 in-between: halfway from frame 7 to frame 9.
9 HERO POSE (CONTACT): upside down at the apex above the planted staff
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: landing, turning
13 in-between: halfway from frame 12 to frame 14.
14 KEY (CONTACT): the crack: the staff swung in a flat arc
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the ready stance: the staff held diagonally across his body in both hands, one end high behind his lead shoulder, the other low forward, knees loose, weight light, cloak hanging
```

Timing (keep for me, do not paste): 45 · 45 · 40 · 40 · 40 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 40 · 25 · 100 (HIT) · 45 · 60 (770 ms). Live frames: 9, 14.
