# Bowstaff v2: the full redo (ChatGPT animation prompts)

**Why this exists.** The first Bowstaff set held the staff by its middle and swung it like any other weapon, and the sprites drifted from the base Corwin (size, colours, design). This file replaces `bstaff_*` entirely: **32 sheets (22 attack/move sheets + 10 carry/reaction sheets)**, all redrawn from scratch around four rules.

1. **Use the FULL LENGTH.** In every attack the hands slide to one END of the staff (the butt) so the whole pole is the reach. The staff is never gripped at the middle in an attack. Thrusts reach a full body-length past the lead foot; sweeps are drawn at arm's length by the end.
2. **SPIN IT, and hit more than once.** The staff's signature (as in SR1) is multi-hit spinning: wheels, discs, windmills, helicopter spins. Many moves below have 2 to 5 marked HIT frames; each HIT is a separate hit in the game.
3. **Relaxed carry when not fighting.** Walk, run and idle follow the SR1 look: one hand, staff near its middle, hanging at a downward angle and swinging with the stride. Reference frames are attached (section 0b).
4. **Exactly the base Corwin.** Same size, colours and design as the base sprites (section 0a, with reference images).

Everything else (frame counts, slots, the pose-board workflow, the reskin system) works as in the earlier weapon prompts.


## 0. How to run these (read once)

**Per move, two passes:** (A) a **pose board**: attach reference images (below), paste the LOCK BLOCK, then the POSE BOARD WRAPPER (section 3) and the move's frame list reduced to its KEY / HERO / SURPRISE / HIT frames; approve or ask for bolder poses. (B) the **sheet**: a fresh message with the same references plus the approved pose board as the last image; paste the LOCK BLOCK and the move's block.

If the grid is wrong: *"Regenerate with the same layout: exactly the columns x rows stated, equal 512 x 384 cells."* If anything crosses a cell edge: *"shrink the whole figure to about 70% of the cell, the same size in every cell."* If the poses are timid: *"push every KEY pose about 30% further."* If the staff looks short: *"the staff is 1.1 x his height, longer than his body; draw it that long in every frame."* If Corwin drifts from the references: *"redraw Corwin exactly as in images 1 and 2: same face, hair, armour, cloak and colours."*

### 0a. Matching the base Corwin (size, colour, design) - READ THIS, it is the main fix

**Reference images to attach to EVERY request** (in this order), all in `shadow-road-2/art_refs/bowstaff/`:

| Image | File | What it is for |
|---|---|---|
| 1 | `base_corwin_idle_front.png` | The base model, standing. Copy his exact face, hair, armour, cloak and proportions. |
| 2 | `base_corwin_walk_4frames.png` | The base model in motion (4 walk frames): the art style, the feathered cloak, how the armour shades. |
| 3 | for the carry set (walk, idle, run) ONLY: `sr1_bowstaff_walk_8frames.png` and `sr1_bowstaff_idle.png` | The pose to match: relaxed one-handed carry, staff angled down and swinging. COPY THE POSES, NOT THE ART STYLE (these are the old simple-style game and have a different look). |
| last | the approved pose board (pass B), or a finished sheet to match when redoing a sheet | Fixes poses and layout. |

Also attach the **staff reference** (the Wayfarer staff drawing from the earlier pack, e.g. `bstaff_idle.png` frame 1) as an image of the WEAPON ONLY, with the note "copy the staff, not the figure holding it".

**Size (measure it, do not eyeball).** In a 512 x 384 cell the figure, from the top of his hair to the soles of his boots, is **230 px tall** in every frame where he stands (it was too big, about 240-260, before). Head (crown to chin) = 30 px. Shoulder width (side-on) = 46 px. Soles on the line y = 357. The figure is the same size in every cell: crouches and flips reduce the height only as the pose does, never by scaling him. The staff is 1.1 x his height = **253 px** long and never changes length.

**Colour (the base model's real palette; do not warm it, do not brighten it).**
- Cloak: very dark cool charcoal-brown, **#2A221F** to **#4C413E**, with long feathered tattered edges and slightly lighter feather tips **#5D504B**. Never black, never brown.
- Quilted scale-pattern jerkin and trousers: the same dark charcoal-brown, **#342B28 / #3F3532**, with a faint lighter scale texture.
- Silver armour (segmented shoulder and arm guard, knee guards): **mid #7D6A60, light #A59084, highlight #D3C5BC**, a cool desaturated silver. Never bright white, never blue.
- Boots and belt: dark leather brown **#4E3A2E**, belt with a small dull-brass buckle.
- Hair: dark brown, wavy, **#3A2A22**, to the nape. Skin: warm tan, **#B98C6E**, shaded **#8D664E**; short dark stubble.
- Lace cravat: off-white **#CFC7B5**, small.
- Overall values: muted, dark, low contrast, soft top-left light, no saturated colours anywhere except the staff.

**Design checklist (every frame).** Lean young man, strict side profile facing right. Wavy dark-brown hair to the nape, short stubble, a straight nose, a calm serious face. White lace cravat. Dark quilted scale-patterned leather jerkin, brown belt, dark trousers. Silver segmented plate on the lead arm and shoulder, silver knee guards, tall brown boots. Long, ragged, feathered charcoal cloak streaming behind him and lagging a beat. His thin rapier STAYS SHEATHED at his hip (scabbard visible, never drawn). No new gear, no gloves, no helmet, no changes of clothing.

**Style.** Painterly pixel-art matching images 1 and 2 exactly: dry-brush texture, value-separated forms, no black outlines, soft shading. Not cartoon, not flat vector, not glossy, no new outlines.

### 0b. The staff and its holds

- **Attacks:** the staff is gripped at an END (the butt, TIP B), the other hand a loose ring or on the shaft. The whole 253 px length is the weapon. The hit moves are the long extension, the end-gripped spin, the wheel, the disc.
- **Walk / idle / run / carry:** gripped near the MIDDLE in ONE hand, hanging, angled down (SR1). This is the ONLY time the middle grip is allowed.
- **Ends:** TIP A (dark iron cap, short blunt point) and TIP B (iron ferrule with a pale tassel) are different and must be distinguishable in every frame, because the spins must read.


## 1. The spectacle brief (it is part of the lock block; do not drop it)

This is what turns "a sword swing" into something that looks cool. It is stated once here and repeated, shortened, in the lock block.

- **Silhouette first.** If you filled every frame with solid black, each KEY pose must still read as a clear, different shape. Two neighbouring KEY poses must never have the same silhouette.
- **A line of action in every pose.** Each KEY pose is built along one strong line: an S-curve, a C-curve or a long diagonal from rear foot to weapon tip. No stiff, upright, symmetrical poses except the ready stance.
- **Exaggerate.** Anticipation goes further back than is realistic (deep crouch, weapon wound behind him, spine twisted). Contact goes further out than is realistic (long reach, stretched limbs, the whole body in one line). The follow-through overshoots, then settles.
- **One HERO POSE per move.** One frame is the poster: composed like a splash page, a clear single idea, held a beat longer when it plays.
- **Surprise.** Where a move says SURPRISE, do that unexpected thing: the toss and catch, the one-handed flourish, the flip of the grip, the nonchalant tilt of the head. It should make the player grin.
- **Secondary motion.** The cloak, hair and cravat lag behind the body by a beat and overshoot; they are what shows speed, never speed lines.
- **Weight.** The weapon's own weight decides the motion (see its geometry contract): the Bowstaff is a long light pole that is SPUN: it whips, wheels and reaches. Never the same motion for two weapons.
- **Never draw effects.** No trails, slashes, sparks, dust, shock rings, glows or speed lines. Those are drawn separately. Motion is in the poses, the weapon's angle and the cloak.


## 2. The lock block (paste at the top of EVERY request)

Replace `[[GEOMETRY]]` and `[[SKIN]]` with that weapon's section A and section B.

```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Images 1 and 2 are the hero, Corwin: match him EXACTLY
(face, hair, armour, cloak, proportions, colours, painterly style). The staff is drawn as described below; if a staff reference image
is attached, copy only the staff from it.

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
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted cool charcoal / pewter / leather
palette (cloak #2A221F-#4C413E, silver armour #7D6A60 / #A59084 / #D3C5BC, boots #4E3A2E, skin #B98C6E), soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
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
bottom edge, y = 357), the same in every frame that is on the ground. The figure is EXACTLY 230 px tall from the top of the hair to the soles of the boots, head 30 px (crown to chin),
the same size in every cell, so a long weapon fits: nothing (weapon, limb or cloak) may cross into a neighbouring cell. Plain,
flat, single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines. When a move
takes him off the ground (jumps, flips, dives) the body leaves the shared line, and the other frames stay on it.
Frames are consecutive moments of one move, played at about 12-24 frames per second; empty cells at the end stay blank.
```


---

## The weapon: GEOMETRY (fixed) and SKIN (swappable)

### A. GEOMETRY CONTRACT, paste as `[[GEOMETRY]]`

```
- OVERALL LENGTH: 1.1 x Corwin's height = 253 px at the standard size: a long, slim, perfectly straight pole of constant thickness (about 1/45 of its length), with a very slight curve at each tip, like the tips of a bow.
- ENDS: TIP A and TIP B MUST be told apart on every frame (so the spins read). TIP A: dark iron cap with a short blunt point. TIP B: plain iron ferrule with a pale leather tassel two fingers long.
- HANDS IN ATTACKS: the grip slides to one END of the staff (the butt, TIP B side). The other hand is a loose ring or rests on the shaft. The middle of the staff is NEVER held in an attack. The whole length is used as reach.
- HANDS WHEN CARRYING (walk, idle, run, victory poses): ONE hand, near the middle, hanging relaxed, the staff angled down, as in the SR1 reference images.
- BALANCE: light and fast; it whips and spins around the hands. The ends are never dragged behind the body like a hammer's head.
- NEVER: the staff never changes length, never splits, never bends more than the tip curve (it stays straight even in a vault), never leaves his hands except where a frame list says so.
```

### B. SKIN 1 - "Wayfarer", paste as `[[SKIN]]` (the only block that changes when the weapon is upgraded)

```
SHAFT: smooth, straight hardwood in a warm mid-brown #8A6240, a slight sheen, a few darker grain streaks.
TIP A: a small cap of dark iron with a short blunt point. TIP B: plain iron ferrule with a pale leather tassel two fingers long #CFC7B5.
GRIP: a leather wrap about two hands wide at the exact centre, dark brown #2B1E18, wound in a tight spiral; small carved nocks just inside each tip.
IRON #3F434A. SURFACE: worn, practical, no ornament, no glow. (The staff is the only warm-brown saturated object in the picture; Corwin himself stays in the cool dark palette above.)
```


---

## E. Attack moves (22 sheets)

| Sheet | File | Move | Slot (key press) | Frames | Layout | HIT frames | Total ms |
|---|---|---|---|---|---|---|---|
| BS-L | `bstaff_l.png` | Sliding Spear | L (first Attack) | 12 | 4 x 3 | 7 | 245 |
| BS-LL | `bstaff_ll.png` | Reverse End | LL (second Attack) | 12 | 4 x 3 | 5, 9 | 340 |
| BS-LLL | `bstaff_lll.png` | Twin Twirl | LLL (third Attack) | 12 | 4 x 3 | 5, 7, 9 | 465 |
| BS-LLLL | `bstaff_llll.png` | Spinning Finish | LLLL (fourth Attack) | 16 | 4 x 4 | 7, 9, 11, 13 | 620 |
| BS-H | `bstaff_h.png` | Reaping Wheel | H (first Heavy) | 12 | 4 x 3 | 7, 9 | 590 |
| BS-HH | `bstaff_hh.png` | Turning Tide | HH (second Heavy) | 16 | 4 x 4 | 7, 9, 11, 13 | 665 |
| BS-HHH | `bstaff_hhh.png` | Mountain Fall | HHH (third Heavy) | 16 | 4 x 4 | 10, 13 | 660 |
| BS-LH | `bstaff_lh.png` | Rising Spiral | LH (Attack then Heavy: the launcher) | 16 | 4 x 4 | 5, 7, 9, 11 | 685 |
| BS-HL | `bstaff_hl.png` | Pole Flip | HL (Heavy then Attack) | 16 | 4 x 4 | 8, 13 | 630 |
| BS-LLH | `bstaff_llh.png` | Windmill | LLH (light, light, heavy) | 16 | 4 x 4 | 5, 7, 9, 11, 14 | 955 |
| BS-X | `bstaff_x.png` | Rising Pole | X (hold Attack: the launcher) | 12 | 4 x 3 | 7 | 510 |
| BS-A | `bstaff_a.png` | Wheel Cut | Attack in the air (first) | 12 | 4 x 3 | 5, 7, 9 | 375 |
| BS-AA | `bstaff_aa.png` | Somersault Wheel | Attack in the air (second) | 12 | 4 x 3 | 5, 7, 9 | 395 |
| BS-AAA | `bstaff_aaa.png` | Falling Star | Attack in the air (third: the spike) | 12 | 4 x 3 | 6, 9 | 490 |
| BS-JH | `bstaff_jh.png` | Halo Sweep | JH (Heavy in the air) | 12 | 4 x 3 | 4, 6, 8, 10 | 550 |
| BS-AL | `bstaff_al.png` | Helicopter | AL (hold Attack in the air) | 12 | 4 x 3 | 9 | 985 |
| BS-AH | `bstaff_ah.png` | Javelin Fall | AH (hold Heavy in the air: the dive) | 12 | 4 x 3 | 8 | 510 |
| BS-DA | `bstaff_da.png` | Flying Lance | DA (Attack in a running jump) | 12 | 4 x 3 | 7 | 445 |
| BS-D | `bstaff_d.png` | Comet Sweep | D (Attack off a run) | 16 | 4 x 4 | 5, 7, 9, 11 | 750 |
| BS-DX | `bstaff_dx.png` | Spear Rush | DX (Heavy off a run) | 12 | 4 x 3 | 6, 8 | 520 |
| BS-R | `bstaff_r.png` | Darting Strike | R (Attack out of a dodge) | 12 | 4 x 3 | 7 | 440 |
| BS-RH | `bstaff_rh.png` | Vaulting Reversal | RH (Heavy out of a dodge) | 16 | 4 x 4 | 9, 14 | 770 |

**22 sheets, 296 frames.** Save to `skins/bstaff_wayfarer/`.

#### BS-L. Sliding Spear (L (first Attack)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: The lead hand opens into a ring and the whole staff is shot forward through it like a pool cue, the rear hand ending at the very butt: the point arrives a full body-length beyond his lead foot.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length.

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff drawn back along his side until the butt is behind his hip, the rear hand gripping the very end, the lead hand a loose ring
4 in-between: halfway from frame 3 to frame 5.
5 KEY: coiled: knees bent, the lead foot sliding forward, the staff a level line starting to slide
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the thrust at FULL EXTENSION: the staff a single long horizontal line through the open lead hand, the rear hand pushed out to the butt end, his body lunged low and stretched, the point more than a body-length ahead of the lead foot
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the staff pulled back through the ring of the lead hand, the body recovering
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 20 · 20 · 15 · 15 · 15 · 15 · 45 (HIT) · 20 · 15 · 15 · 25 · 25 (245 ms).

#### BS-LL. Reverse End (LL (second Attack)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A two-hit flick: the staff runs through his hands so he holds it near the tail, the far end whips round and rakes forward, then the other end rakes back.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 2 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff slides through his hands until the rear hand is at the extreme tail; the free end swings out wide to the side, the shaft almost level
4 in-between: halfway from frame 3 to frame 5.
5 KEY (CONTACT): HIT 1: the far end whips across in a long flat arc at chest height, the staff at full length, his arm stretched, shoulders turning
6 in-between: halfway from frame 5 to frame 7.
7 KEY: the staff flicks over his wrist, the ends trading places, the hand sliding to the other end
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 2: the other end rakes back the way it came, again at full length, his torso reversing
10 KEY (SURPRISE): he lets the staff spin one extra half-turn in his fingers, a casual flourish
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 25 · 25 · 20 · 15 · 55 (HIT) · 25 · 20 · 15 · 55 (HIT) · 25 · 30 · 30 (340 ms).

#### BS-LLL. Twin Twirl (LLL (third Attack)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: The staff is twirled at arm's length like a baton, gripped at one end by one hand, a big vertical wheel in front of him; each end cracks forward in turn (three hits).

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 3 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff popped up so it rises vertical in the rear hand, the grip at the very end, the other hand thrown wide for balance
4 in-between: halfway from frame 3 to frame 5.
5 KEY (CONTACT): HIT 1: the staff a vertical wheel in front of him at arm's length, the top end swinging down and forward
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 2: the wheel has turned half way, the other end now sweeping up and forward, the hand still at the end, the shaft a clear diagonal
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 3: the wheel turns again, the first end cracking down at full reach, his body leaning into it
10 in-between: halfway from frame 9 to frame 11.
11 KEY: the staff caught level at the end in both hands
12 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 30 · 30 · 25 · 20 · 70 (HIT) · 20 · 70 (HIT) · 20 · 70 (HIT) · 30 · 40 · 40 (465 ms).

#### BS-LLLL. Spinning Finish (LLLL (fourth Attack)) · 16 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A leaping full-body spin with the staff held out at arm's length by one end, a huge flat disc around him: it strikes four times as it goes round.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 4 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

16 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouch, the staff wound behind him, the grip at the butt end
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leap: off the ground, the staff swung out level at arm's length
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 1: airborne, the staff a straight line out to the front, the disc beginning
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 2: a quarter turn on, the staff pointing back over his shoulder, the cloak a ring
10 in-between: halfway from frame 9 to frame 11.
11 KEY (CONTACT): HIT 3: three quarters, the staff out the other side, at its full length, his head turned over his shoulder
12 in-between: halfway from frame 11 to frame 13.
13 KEY (CONTACT): HIT 4: the turn completes, the staff sweeping down and forward in a final slashing arc
14 in-between: halfway from frame 13 to frame 15.
15 KEY: landing in a low crouch, the staff over his rear shoulder
16 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 35 · 35 · 25 · 25 · 25 · 20 · 70 (HIT) · 20 · 70 (HIT) · 20 · 70 (HIT) · 20 · 70 (HIT) · 35 · 40 · 40 (620 ms).

#### BS-H. Reaping Wheel (H (first Heavy)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: The staff is dragged low behind him by the butt, then wheeled up in an enormous scooping arc using its whole length: it strikes on the way up and again over the top.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 2 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he drops onto the rear leg, the staff low behind him with the far end scraping the ground, his arm fully stretched back
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the body a coil, the staff at its lowest and furthest behind him
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 1: the scoop: the far end sweeping up from the street in front of him, the staff at a steep upward diagonal, full length
8 in-between: halfway from frame 7 to frame 9.
9 HERO POSE (CONTACT): HIT 2, the poster frame: the staff passing vertical over his head, both arms straight up, up on his toes, the far end an enormous arc above him, the cloak thrown forward
10 in-between: halfway from frame 9 to frame 11.
11 KEY: the staff carried down behind his back by its own momentum, the body turning
12 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 45 · 45 · 35 · 35 · 35 · 25 · 95 (HIT) · 25 · 95 (HIT) · 45 · 55 · 55 (590 ms).

#### BS-HH. Turning Tide (HH (second Heavy)) · 16 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Two full turns at arm's length, the staff gripped at one end and held out flat like the arm of a fan: four strikes all round him.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 4 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

16 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff brought down level at his side, the grip slid to the very end, his free arm wide
4 in-between: halfway from frame 3 to frame 5.
5 KEY: back to the viewer, the staff pointing straight out left, full length
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 1, mid-turn: the staff a flat horizontal line to the right at full length, the body leaning against the pull
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 2: a half turn on, the staff out to the left, the cloak a ring around him
10 in-between: halfway from frame 9 to frame 11.
11 KEY (CONTACT): HIT 3: second turn, the staff out to the right again, faster, the body low
12 in-between: halfway from frame 11 to frame 13.
13 KEY (CONTACT): HIT 4: the staff out to the left, the body nearly horizontal with the pull
14 in-between: halfway from frame 13 to frame 15.
15 KEY (SURPRISE): he stops the spin dead with the staff planted tip-down beside him, one hand on top, a casual lean
16 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 35 · 35 · 30 · 30 · 30 · 20 · 75 (HIT) · 20 · 75 (HIT) · 20 · 75 (HIT) · 20 · 75 (HIT) · 35 · 45 · 45 (665 ms).

#### BS-HHH. Mountain Fall (HHH (third Heavy)) · 16 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Up on his toes with the staff reared overhead by one end, then the whole length driven down and planted in the street; the shaft then levers round along the ground like a bar.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 2 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

16 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: up on his toes, the staff straight up over his head in both hands, gripped at the butt end
5 in-between: halfway from frame 4 to frame 6.
6 HERO POSE: the staff tilted back behind his head at the top, the body a rising line, the far end towering above him
7 in-between: 1/4 of the way from frame 6 to frame 10.
8 in-between: 2/4 of the way from frame 6 to frame 10.
9 in-between: 3/4 of the way from frame 6 to frame 10.
10 KEY (CONTACT): HIT 1: the blow: the staff slammed down and planted in the street at full length ahead of him, the body folded over it, the cloak thrown forward
11 in-between: one third of the way from frame 10 to frame 13.
12 in-between: two thirds of the way from frame 10 to frame 13.
13 KEY (CONTACT): HIT 2: using the planted tip as a pivot he levers the staff round at ankle height in a flat sweep, the shaft a low line sweeping all round
14 in-between: halfway from frame 13 to frame 15.
15 KEY: the staff lifted back to an upright, the body rising
16 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 40 · 40 · 30 · 30 · 30 · 30 · 30 · 30 · 25 · 85 (HIT) · 40 · 25 · 85 (HIT) · 40 · 50 · 50 (660 ms).

#### BS-LH. Rising Spiral (LH (Attack then Heavy: the launcher)) · 16 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Down into the knees, then up and forward in a corkscrew with the staff spun flat above his head by one end: a four-hit drill that lifts them off the ground.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 4 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

16 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouched low, the staff held back along the ground at its end
4 in-between: halfway from frame 3 to frame 5.
5 KEY (CONTACT): HIT 1: the corkscrew starts: the body rising and turning, the staff flat at hip height, whipping round at full length
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 2: higher, the staff now at chest height, a flat disc
8 in-between: halfway from frame 7 to frame 9.
9 HERO POSE (CONTACT): HIT 3, the poster frame: at the top of the spiral, the staff a flat disc above his head at arm's length, one foot off the ground, the cloak spiralling around him
10 in-between: halfway from frame 9 to frame 11.
11 KEY (CONTACT): HIT 4: the last turn, the staff chopping forward and down
12 in-between: halfway from frame 11 to frame 13.
13 KEY: he lands from the spiral, the staff over his shoulder
14 in-between: one third of the way from frame 13 to frame 16.
15 in-between: two thirds of the way from frame 13 to frame 16.
16 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 35 · 35 · 30 · 20 · 80 (HIT) · 20 · 80 (HIT) · 20 · 80 (HIT) · 20 · 80 (HIT) · 35 · 30 · 30 · 45 · 45 (685 ms).

#### BS-HL. Pole Flip (HL (Heavy then Attack)) · 16 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: The staff's tip is planted far ahead of him (the whole length used as a pole), he vaults up it and over in a front flip, a kick as he passes, and the staff comes down with him full length.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 2 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

16 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff reached out to its full extent and planted in the street far ahead, his body leaning forward on it, both hands near the top end
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he swings up on it, feet leaving the ground
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): HIT 1: upside down above the planted staff, legs straight forward in a flying kick, cloak straight down
9 in-between: one third of the way from frame 8 to frame 11.
10 in-between: two thirds of the way from frame 8 to frame 11.
11 KEY: coming over, the staff swinging after him through the air by its end
12 in-between: halfway from frame 11 to frame 13.
13 KEY (CONTACT): HIT 2: the staff comes down hard in front of him at full length, the body arching behind it
14 in-between: halfway from frame 13 to frame 15.
15 KEY: landing, the staff beside him
16 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 40 · 40 · 30 · 30 · 30 · 30 · 20 · 80 (HIT) · 40 · 30 · 30 · 20 · 80 (HIT) · 40 · 45 · 45 (630 ms).

#### BS-LLH. Windmill (LLH (light, light, heavy)) · 16 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: The staff is walked through his fingers in figure-eights, both ends in turn, the arms crossing and flipping: five hits and a final crack.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 5 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

16 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff wheeling up on the right side, gripped by the end
4 in-between: halfway from frame 3 to frame 5.
5 KEY (CONTACT): HIT 1: the right end swinging down across the front at full reach
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 2: the staff rolls through his fingers, the other end cracking up from low on the left, the hands switched
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 3: a figure-eight in front of him, the staff a clear diagonal, one end high and one low, at full length
10 in-between: halfway from frame 9 to frame 11.
11 KEY (CONTACT): HIT 4: the arms crossed, the staff flipping to the other side faster
12 in-between: halfway from frame 11 to frame 13.
13 KEY (SURPRISE): he flips the staff across his back, hand to hand, the staff a full-length horizontal behind his shoulders
14 KEY (CONTACT, SURPRISE): HIT 5, the crack: the staff snapped forward from behind his back, the end striking at full length
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 45 · 45 · 40 · 30 · 105 (HIT) · 30 · 105 (HIT) · 30 · 105 (HIT) · 30 · 105 (HIT) · 45 · 30 · 105 (HIT) · 45 · 60 (955 ms).

#### BS-X. Rising Pole (X (hold Attack: the launcher)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A deep crouch with the staff drawn low behind him, held; then the whole length swept up from the street in a rising arc that lifts them clear.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length.

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: a deep crouch, the staff low behind him, gripped at the end
4 in-between: halfway from frame 3 to frame 5.
5 KEY: HOLD POSE: coiled low, the staff dragging back along the ground, the body a tight spring
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE (CONTACT): the strike: the staff swept up and forward from the street at full length, the far end high in front of him, his body rising on one leg
8 in-between: halfway from frame 7 to frame 9.
9 KEY: at the top, the staff high over him
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 40 · 40 · 35 · 35 · 35 · 25 · 90 (HIT) · 40 · 35 · 35 · 50 · 50 (510 ms).

#### BS-A. Wheel Cut (Attack in the air (first)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: In the air the staff is whirled like a propeller in front of him by one end: three strikes.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 3 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: airborne, tucked, the staff gripped at its end
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff swung overhead, the arm stretched
4 in-between: halfway from frame 3 to frame 5.
5 KEY (CONTACT): HIT 1: the staff a vertical wheel before him at arm's length, the far end swinging down
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 2: half a turn on, the other end whipping forward and up
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 3: the wheel again, the far end chopping down
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me): 25 · 25 · 20 · 15 · 55 (HIT) · 15 · 55 (HIT) · 15 · 55 (HIT) · 25 · 35 · 35 (375 ms).

#### BS-AA. Somersault Wheel (Attack in the air (second)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A front flip while the staff is held out at arm's length by one end, a huge wheel around him: three strikes as he goes over.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 3 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: airborne, staff gripped at the end
2 in-between: halfway from frame 1 to frame 3.
3 KEY: tipping forward, the staff out in front of him
4 in-between: halfway from frame 3 to frame 5.
5 KEY (CONTACT): HIT 1: nearly upside down, the staff sweeping forward and down in front
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 2: upside down, the staff straight down at its full length, the cloak straight up
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 3: coming round, the staff sweeping up behind and over
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me): 25 · 25 · 25 · 15 · 60 (HIT) · 15 · 60 (HIT) · 15 · 60 (HIT) · 25 · 35 · 35 (395 ms).

#### BS-AAA. Falling Star (Attack in the air (third: the spike)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Down out of the sky point-first, the staff held at the top end like a javelin, the street bursting round the landing.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 2 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: airborne
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff flipped point-down, both hands at the top end
5 in-between: halfway from frame 4 to frame 6.
6 KEY (CONTACT): HIT 1: a falling spear: the staff pointing straight down, the whole length below him, the body stretched above it
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 KEY (CONTACT): HIT 2: the point driven into the street, the body folded over the top, the shaft vertical
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me): 35 · 35 · 30 · 30 · 20 · 80 (HIT) · 35 · 20 · 80 (HIT) · 35 · 45 · 45 (490 ms).

#### BS-JH. Halo Sweep (JH (Heavy in the air)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A single spin in the air with the staff held out flat at arm's length by one end: a huge ring all round him that strikes four times.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 4 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: airborne
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff brought out level at arm's length
4 KEY (CONTACT): HIT 1: the staff straight out to the front
5 in-between: halfway from frame 4 to frame 6.
6 KEY (CONTACT): HIT 2: out behind, the body turned away
7 in-between: halfway from frame 6 to frame 8.
8 KEY (CONTACT): HIT 3: out to the front again, the ring complete
9 in-between: halfway from frame 8 to frame 10.
10 KEY (CONTACT): HIT 4: a final lashing chop down and forward
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me): 35 · 35 · 20 · 80 (HIT) · 20 · 80 (HIT) · 20 · 80 (HIT) · 20 · 80 (HIT) · 35 · 45 (550 ms).

#### BS-AL. Helicopter (AL (hold Attack in the air)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: The staff is held by one end at arm's length above his head and spun flat like a rotor while he hangs and hovers. Frames 5 and 6 are a LOOPING held pose.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length.

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: airborne
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff raised overhead, spinning up, gripped at the end
4 in-between: halfway from frame 3 to frame 5.
5 KEY: LOOP START: the staff a flat disc above his head at arm's length, a long bar pointing right, his body hanging
6 KEY: LOOP END: the same with the bar a half-turn on, pointing left, so that 5 and 6 loop smoothly
7 in-between: one third of the way from frame 6 to frame 9.
8 in-between: two thirds of the way from frame 6 to frame 9.
9 HERO POSE (CONTACT): the release: the rotor stops with the staff slashing down and forward at full length, the body stretched under it
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: airborne, ready to fall
```

Timing (keep for me): 80 · 80 · 65 · 65 · 65 · 65 · 65 · 45 · 175 (HIT) · 80 · 100 · 100 (985 ms).

#### BS-AH. Javelin Fall (AH (hold Heavy in the air: the dive)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: The staff driven point-down at the very end of both arms as he plunges, riding it to the ground; the whole length hits.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length.

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: airborne
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff thrust downward, both hands at the top end
4 in-between: halfway from frame 3 to frame 5.
5 HERO POSE: HOLD while falling: the staff a long vertical spear below him, the body stretched above it
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): the point strikes, the shaft vertical, the body folded around the top
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he vaults off the planted staff
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 40 · 40 · 35 · 35 · 35 · 35 · 25 · 90 (HIT) · 40 · 35 · 50 · 50 (510 ms).

#### BS-DA. Flying Lance (DA (Attack in a running jump)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Laid out behind the staff like a thrown spear, the staff held at the butt end at the very limit of his arm.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length.

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: airborne, mid-leap
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff drawn back, the grip at the butt end
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): laid flat in the air behind the staff, a straight horizontal line from his heels to the point, the point far ahead of him
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: landing
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne, ready to land
```

Timing (keep for me): 35 · 35 · 30 · 30 · 30 · 20 · 80 (HIT) · 35 · 30 · 30 · 45 · 45 (445 ms).

#### BS-D. Comet Sweep (D (Attack off a run)) · 16 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A sliding spinning sweep: he drops into a slide with the staff whirled flat along the street at arm's length by one end, tripping all round him, then springs up.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 4 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

16 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: a run, the staff trailing behind him by the end
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he drops into a slide
4 in-between: halfway from frame 3 to frame 5.
5 KEY (CONTACT): HIT 1: low, the staff out to the front at ankle height, full length
6 in-between: halfway from frame 5 to frame 7.
7 KEY (CONTACT): HIT 2: the staff swung round behind him at ankle height
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 3: round to the front again, the body leaning back
10 in-between: halfway from frame 9 to frame 11.
11 KEY (CONTACT): HIT 4: a fourth sweep as he starts to rise
12 in-between: one third of the way from frame 11 to frame 14.
13 in-between: two thirds of the way from frame 11 to frame 14.
14 KEY (SURPRISE): he springs from the slide onto his feet, the staff twirled once in one hand
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 40 · 40 · 30 · 25 · 85 (HIT) · 25 · 85 (HIT) · 25 · 85 (HIT) · 25 · 85 (HIT) · 40 · 30 · 30 · 50 · 50 (750 ms).

#### BS-DX. Spear Rush (DX (Heavy off a run)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Both hands on the staff and the run driven down it like a lance: two quick stabs along its full length.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 2 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: a run
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff levelled like a lance, the rear hand at the butt
5 in-between: halfway from frame 4 to frame 6.
6 KEY (CONTACT): HIT 1: the first stab, the staff at full extension
7 in-between: halfway from frame 6 to frame 8.
8 HERO POSE (CONTACT): HIT 2: the second stab, the body a single line behind the staff, the point far ahead
9 in-between: halfway from frame 8 to frame 10.
10 KEY: sliding to a stop
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 40 · 40 · 30 · 30 · 20 · 85 (HIT) · 20 · 85 (HIT) · 40 · 30 · 50 · 50 (520 ms).

#### BS-R. Darting Strike (R (Attack out of a dodge)) · 12 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 2048 x 1152, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Low out of the dodge, the staff shot forward through the lead hand to its full length.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length.

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

12 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: low out of the dodge
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff drawn back, the rear hand at the butt
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 HERO POSE (CONTACT): the dart: a low lunge, the staff shot out at full length, his body skimming the ground
8 in-between: one third of the way from frame 7 to frame 10.
9 in-between: two thirds of the way from frame 7 to frame 10.
10 KEY: recovering
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 35 · 35 · 30 · 30 · 30 · 20 · 75 (HIT) · 35 · 30 · 30 · 45 · 45 (440 ms).

#### BS-RH. Vaulting Reversal (RH (Heavy out of a dodge)) · 16 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 2048 x 1536, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: He plants the staff far ahead, vaults clean over the foe on its full length, turns as he lands and cracks them across the back with the far end.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]]. In this move he holds it by an END, never the middle, and uses all 253 px of its length. The frames marked HIT are the live hit frames of the move: each must show the staff at its full length and fully committed. This move has 2 separate hit(s).

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

16 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: sliding out of the dodge
2 in-between: one third of the way from frame 1 to frame 4.
3 in-between: two thirds of the way from frame 1 to frame 4.
4 KEY: the staff reached out and planted far ahead, both hands at the top
5 in-between: one third of the way from frame 4 to frame 7.
6 in-between: two thirds of the way from frame 4 to frame 7.
7 KEY: vaulting, legs lifted high, the shaft vertical
8 in-between: halfway from frame 7 to frame 9.
9 KEY (CONTACT): HIT 1: upside down at the apex above the planted staff, a kick down
10 in-between: one third of the way from frame 9 to frame 12.
11 in-between: two thirds of the way from frame 9 to frame 12.
12 KEY: landing, turning, the staff released and spinning in his hand
13 in-between: halfway from frame 12 to frame 14.
14 KEY (CONTACT): HIT 2: the crack: the staff swung in a flat arc by its end, at full length
15 in-between: halfway from frame 14 to frame 16.
16 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 45 · 45 · 40 · 40 · 40 · 40 · 40 · 25 · 100 (HIT) · 45 · 40 · 40 · 25 · 100 (HIT) · 45 · 60 (770 ms).


---

## F. Carry and reaction clips (10 sheets)

| Sheet | File | Move | Slot (key press) | Frames | Layout | HIT frames | Total ms |
|---|---|---|---|---|---|---|---|
| BS-IDLE | `bstaff_idle.png` | Idle | idle (loops) | 8 | 4 x 2 | - | 1130 |
| BS-VICTORY | `bstaff_victory.png` | Victory | victory (hold the last frame) | 8 | 4 x 2 | - | 840 |
| BS-WALK | `bstaff_walk.png` | Walk | walk (loops) | 8 | 4 x 2 | - | 710 |
| BS-RUN | `bstaff_run.png` | Run | run (loops) | 8 | 4 x 2 | - | 660 |
| BS-DOWN | `bstaff_down.png` | Knockdown | down (the last frame holds) | 6 | 4 x 2 | - | 420 |
| BS-GETUP | `bstaff_getup.png` | Get up | get up | 8 | 4 x 2 | - | 640 |
| BS-HURT | `bstaff_hurt.png` | Hurt | hurt | 4 | 4 x 1 | - | 220 |
| BS-KO | `bstaff_ko.png` | KO | ko (the last frame holds) | 6 | 4 x 2 | - | 550 |
| BS-JUMP | `bstaff_jump.png` | Jump | jump | 8 | 4 x 2 | - | 560 |
| BS-DODGE | `bstaff_dodge.png` | Dodge | dodge | 6 | 4 x 2 | - | 270 |

**10 sheets, 70 frames.** Save to `skins/bstaff_wayfarer/`.

#### BS-IDLE. Idle (idle - loops) · 8 frames

Attach: images 1-2 (base Corwin), the staff reference, the SR1 walk and idle references (images 3-4: copy the POSE, not the style), and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 8 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: The SR1 guard: the staff held one-handed near its middle, low and level across the body, the front end pointing toward the enemy, swaying gently with his breath; the free hand hangs open and easy. Once in the loop he rolls the staff one full turn through his fingers. Frame 8 leads seamlessly into frame 1. (See reference image: the SR1 idle.)

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

8 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the SR1 guard: the staff held low and level across the body in his lead hand near its middle, the front end pointing ahead, the free hand open and easy at his side, knees soft
2 in-between: halfway from frame 1 to frame 3.
3 KEY: breath in: shoulders rise, the front end of the staff lifts a hand's width
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the staff rolling a half-turn through the fingers, the tassel end swinging, the free hand still open
6 in-between: halfway from frame 5 to frame 7.
7 KEY: breath out: shoulders drop, the front end dips
8 KEY: almost frame 1
```

Timing (keep for me): 145 · 145 · 120 · 120 · 120 · 120 · 180 · 180 (1130 ms).

#### BS-VICTORY. Victory (victory - hold the last frame) · 8 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 8 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A showy finish: he twirls the staff in a fast wheel and plants it upright, leaning on it.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

8 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the staff thrown into a spin at arm's length, a flat blur of a bar
4 in-between: halfway from frame 3 to frame 5.
5 KEY: caught behind the back, the far end poking out over his shoulder
6 in-between: halfway from frame 5 to frame 7.
7 HERO POSE: the staff planted upright beside him, the top end above his head, one hand on top, his weight on one leg, a grin
8 KEY: the same, relaxed: this is the held frame
```

Timing (keep for me): 105 · 105 · 90 · 90 · 90 · 90 · 135 · 135 (840 ms).

#### BS-WALK. Walk (walk - loops) · 8 frames

Attach: images 1-2 (base Corwin), the staff reference, the SR1 walk and idle references (images 3-4: copy the POSE, not the style), and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 8 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: THE SR1 WALK (see the 8 reference frames): a relaxed, easy one-handed carry. The staff hangs from his lead-side hand, gripped near its MIDDLE, angled DOWNWARD with the front end dipped toward the road and the rear end up behind his back, and it swings fore and aft with his arm as he strides: forward swing = the front end rises toward level, back swing = the front end drops almost to the ground. The free hand hangs loose and open and swings opposite. His shoulders are relaxed and his posture upright, with no guard. Frame 8 leads into frame 1.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

8 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: contact: front foot down, the staff angled steeply down in front, the arm swung back
2 in-between: halfway from frame 1 to frame 3.
3 KEY: passing: the staff swinging forward, nearly level with the road ahead, the front end rising
4 in-between: halfway from frame 3 to frame 5.
5 KEY: contact: the other foot down, the arm swung forward, the staff at its shallowest down angle and its highest
6 in-between: halfway from frame 5 to frame 7.
7 KEY: passing: the staff swinging back and the front end dropping toward the road
8 KEY: almost frame 1
```

Timing (keep for me): 90 · 90 · 75 · 75 · 75 · 75 · 115 · 115 (710 ms).

#### BS-RUN. Run (run - loops) · 8 frames

Attach: images 1-2 (base Corwin), the staff reference, the SR1 walk and idle references (images 3-4: copy the POSE, not the style), and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 8 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A run with the staff carried in one hand near its middle, angled down and swinging with the arm, the free arm pumping. Frame 8 leads into frame 1.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

8 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: contact: leaning forward, the staff trailing back at a shallow angle
2 in-between: halfway from frame 1 to frame 3.
3 KEY: airborne between strides
4 in-between: halfway from frame 3 to frame 5.
5 KEY: contact with the other foot
6 in-between: halfway from frame 5 to frame 7.
7 KEY: airborne again
8 KEY: almost frame 1
```

Timing (keep for me): 85 · 85 · 70 · 70 · 70 · 70 · 105 · 105 (660 ms).

#### BS-DOWN. Knockdown (down - the last frame holds) · 6 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 6 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Knocked off his feet, the staff flying out of his grip at the end of one arm, landing flat on his back. The last frame is the same drawing as the first get-up frame.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

6 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: struck: knocked back, the staff still in his hand, far end swinging
2 in-between: halfway from frame 1 to frame 3.
3 KEY: in the air, the staff flung out
4 in-between: one third of the way from frame 3 to frame 6.
5 in-between: two thirds of the way from frame 3 to frame 6.
6 KEY: lying on his back, the staff on the ground beside him, a hand still on it
```

Timing (keep for me): 70 · 70 · 55 · 55 · 85 · 85 (420 ms).

#### BS-GETUP. Get up (get up) · 8 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 8 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: He plants the staff upright and uses its full length to haul himself up, then flips it back into the ready stance.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

8 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: lying on his back, the staff on the ground beside him (the same drawing as the last down frame)
2 in-between: halfway from frame 1 to frame 3.
3 KEY: rolling onto one knee, the staff planted upright, a hand high on it
4 in-between: halfway from frame 3 to frame 5.
5 KEY: hauling himself up the staff, one foot under him
6 in-between: halfway from frame 5 to frame 7.
7 KEY: standing, the staff flipped up into his hands
8 KEY: the staff held at its REAR END (the butt, TIP B side) in the rear hand, the shaft running forward and slightly up, the lead hand loose around the shaft about a third of the way up as a guide, the long free end well out in front of him
```

Timing (keep for me): 80 · 80 · 70 · 70 · 70 · 70 · 100 · 100 (640 ms).

#### BS-HURT. Hurt (hurt) · 4 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 1 rows = 4 frames (canvas 2048 x 384, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A recoil: head back, the staff held at the end with the far end flung up.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

4 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: impact: the body jerking back, the far end of the staff flung up
2 KEY: the deepest recoil
3 in-between: halfway from frame 2 to frame 4.
4 KEY: recovering to the ready stance
```

Timing (keep for me): 50 · 50 · 60 · 60 (220 ms).

#### BS-KO. KO (ko - the last frame holds) · 6 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 6 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: Beaten, he falls on his face with the staff clattering away at arm's length. The last frame is the final pose and is held.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

6 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: staggering, the staff dropping
2 in-between: halfway from frame 1 to frame 3.
3 KEY: falling forward, the staff clattering to the ground
4 in-between: one third of the way from frame 3 to frame 6.
5 in-between: two thirds of the way from frame 3 to frame 6.
6 KEY: flat on the ground, the staff lying beside him
```

Timing (keep for me): 90 · 90 · 75 · 75 · 110 · 110 (550 ms).

#### BS-JUMP. Jump (jump) · 8 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 8 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A leap with the lift built into the drawings: crouch, spring (the staff swung back for balance), rise, apex with the staff held out level at arm's length, fall, land.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

8 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: a crouch before the spring, the staff behind him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: rising, the staff swung back for balance
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the apex: the staff out level, the body tucked
6 in-between: halfway from frame 5 to frame 7.
7 KEY: falling, legs reaching down
8 KEY: the landing crouch
```

Timing (keep for me): 70 · 70 · 60 · 60 · 60 · 60 · 90 · 90 (560 ms).

#### BS-DODGE. Dodge (dodge) · 6 frames

Attach: images 1-2 (base Corwin), the staff reference, and, in pass B, the approved pose board.

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 2 rows = 6 frames (canvas 2048 x 768, cells 512 x 384). Fill the lock block with this layout; leave any extra cells blank.

ACTION: A low sliding roll with the staff tucked tight along his arm so its length does not drag.

THE STAFF is the weapon described in [[GEOMETRY]] and drawn as in [[SKIN]].

SIZE CHECK: Corwin is 230 px tall in every standing frame (same as image 1), the colours are those of images 1 and 2.

6 frames. Draw the KEY / HERO POSE / SURPRISE / HIT frames first, as the biggest, most dramatic drawings you can, then fill the in-betweens so consecutive frames differ only a little (the cloak and staff lag a beat behind the body, with a touch of overshoot). Frame 1 and the last frame are close to the ready/guard pose so any move chains into any other.
1 KEY: dropping into the dodge
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the low roll, the staff tucked in
4 in-between: one third of the way from frame 3 to frame 6.
5 in-between: two thirds of the way from frame 3 to frame 6.
6 KEY: up out of the dodge, the staff back in his hands
```

Timing (keep for me): 45 · 45 · 35 · 35 · 55 · 55 (270 ms).


---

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

