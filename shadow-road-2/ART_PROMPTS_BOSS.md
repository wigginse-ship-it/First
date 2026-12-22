# Old Mossback (new design): boss animation prompts for ChatGPT

This replaces section 3.9 (MB1 to MB6) of `ART_PROMPTS_ENEMIES.md` with the new Old Mossback: the snapping-turtle-dragon
with the maple tree on its shell and the yellow **air sac** on its throat. It keeps SR1's whole attack set (bite, sweep,
roll, root eruption, submerge and emerge, roar, three phases) and adds two new attacks that use the sac:

- **Gale** (`inflate` then `blow`): he fills the sac, then exhales a huge gust that shoves Corwin back (a little damage, no combo-breaking knockdown).
- **Seed Volley** (`spit`): the sac pulses and he spits a burst of seeds at Corwin (three shots, fired on the head jerks).

Everything is drawn from the approved design, so **attach your two approved Mossback images (the closed-mouth one and the roaring,
sac-inflated one) as image 1 on every request**, and, after the first sheet is approved, attach it as image 2 with the line
*"Image 2 is the approved first sheet of this creature: same design, same colours, same size."*

## 0. The exact asset list: 12 core character sheets (section 8 adds 6 more for the Monster Hunter-style states and wounds) and the effect sheets

Every character sheet is **4 columns wide, cells 640 x 512 px**, read left to right then top to bottom; two rows (8 cells) each, so each is 2560 x 1024.
I cut the clips by frame count. Total **80 frames**.

| Sheet | File | Clips (frames) |
|---|---|---|
| MB1 | `mossback_1.png` | 6 idle, 2 hurt |
| MB2 | `mossback_2.png` | 8 walk |
| MB3 | `mossback_3.png` | 3 wind, 3 down |
| MB4 | `mossback_4.png` | 6 ko |
| MB5 | `mossback_5.png` | 4 roar, 3 phase |
| MB6 | `mossback_6.png` | 4 inflate, 4 blow (Gale) |
| MB7 | `mossback_7.png` | 4 bite, 4 spit (Seed Volley) |
| MB8 | `mossback_8.png` | 6 sweep |
| MB9 | `mossback_9.png` | 6 roll |
| MB10 | `mossback_10.png` | 6 erupt |
| MB11 | `mossback_11.png` | 6 submerge |
| MB12 | `mossback_12.png` | 5 emerge |

The effect sheets (all new, section 4) are on separate small sheets: Gale wind, seed projectile and its burst, the root eruption, the roll trail, leaf shedding,
phase auras, the air-sac glow, the gale and spit telegraphs and the defeat burst.

**The three phases.** SR1's Mossback changed colour per phase (green, autumn, cursed purple). Your design is the **autumn** look. Draw the whole set once, in the
approved colours. Then (section 5) there is one extra request for **phase variants** of a few key frames so I can recolour the rest in the game.

## 1. How to talk to it (read once)
- **One sheet per message**, in a fresh message, with the approved design attached as image 1, then the LOCK BLOCK, then that sheet's request.
- If a sheet comes out wrong, say "regenerate with the same layout" and repeat the exact column and row count.
- If the tree or tail runs outside a cell, tell it: "shrink the whole creature so it is about 75% of the cell width".
- Check that the body does not drift between frames: it must not slide, only the pose should change.

## 2. The lock block (paste at the top of EVERY character request)

```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up boss. Image 1 is the APPROVED design of the
boss (two views of the same creature): redraw that SAME creature, identical design, anatomy, textures and colours, as an
animation sheet. Facing RIGHT in every frame, strict side view, the same body size in every frame.

THE STYLE
Match image 1 exactly: a richly detailed painted illustration, naturalistic and ornate (fine scales, moss, leaf veins,
warm rim light from the upper left), NOT pixel art and NOT cartoon. Beautiful, painterly, consistent, with the same
colours, leaf colours and lighting in every frame. The animation must read clearly in motion: strong, readable poses.

THE SHEET
A canvas of 4 columns x [ROWS] rows of equal cells of 640 x 512 px, read left to right, top row then bottom row. One figure
per cell, centred horizontally, the creature's lowest point (the feet, or the ground line for submerge/emerge) on one
shared line about 6% above the bottom edge of every cell, the same size in every cell, nothing crossing a cell boundary
(the tree must fit inside the cell: keep the whole creature about 80% of the cell width). Plain flat single-colour background
(#C8B8A0), no ground, no shadow, no text, no numbers, no grid lines, no speed lines, no dust, no projectiles or wind (effects are drawn
separately). Unused cells stay empty background.

THE ANIMATION
Frames are consecutive moments of one animation at about 12 frames per second. Looping clips (idle, walk, roll) end one
step before the first frame so they loop with no jump. Show weight: this is a vast, slow, heavy creature.
```

Replace [ROWS] with 2 (every sheet below is 4 x 2).

---

## 3. The character sheets

### MB1. Life (8 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 8 frames, in order:
IDLE (6 frames, cells 1 to 6): a slow, heavy breathing loop: the shell rises, the tree sways a little, leaves drift, the throat sac pulses faintly; the last frame blends into the first.
HURT (2 frames, cells 7 to 8): flinched by a blow from the left: head jerks back, mouth opens, body squashes and shifts a few pixels back.
```

### MB2. Walk (8 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 8 frames, in order:
WALK (8 frames, cells 1 to 8): a slow, ponderous four-legged stomping walk, one diagonal pair of legs at a time, shell rolling slightly, tail swaying, head low and forward; loops with no jump.
```

### MB3. Windup and fall (6 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 6 frames, in order:
WIND (3 frames, cells 1 to 3): the generic attack wind-up: rears back, shell tilting up, head drawn in and coiling, front legs braced; each frame more coiled than the last.
DOWN (3 frames, cells 4 to 6): knocked down: staggers, the front legs buckle, he tips onto his side/back with legs scrabbling; the last frame is the resting pose on the ground.
Cells 7 to 8 stay empty background.
```

### MB4. Defeat (6 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 6 frames, in order:
KO (6 frames, cells 1 to 6): his defeat: he roars weakly, the legs give way, the shell slumps, the tree sheds its leaves and droops, the head sinks to the ground; the last frame is a still, dignified resting pose with a few leaves on the shell.
Cells 7 to 8 stay empty background.
```

### MB5. Roar and phase (7 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 7 frames, in order:
ROAR (4 frames, cells 1 to 4): an entrance roar: rears the front half up, the throat sac inflates enormously and the mouth opens wide in a thunderous bellow, leaves fly off the tree; the last frame holds the roar.
PHASE (3 frames, cells 5 to 7): a change of power: the same roaring pose three times, each more intense (shell runes glowing, the tree thrashing, the sac taut), as if gathering a new strength.
Cells 8 to 8 stay empty background.
```

### MB6. Sac: inflate and blow (8 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 8 frames, in order:
INFLATE (4 frames, cells 1 to 4): inhales: the head lifts, the yellow throat sac swells from slack to a huge, glowing, tightly veined balloon; the body braces, the legs plant.
BLOW (4 frames, cells 5 to 8): the GALE: the mouth gapes and the sac contracts as he exhales a powerful blast to the right; the head thrusts forward, the tree and moss bend back from the force, loose leaves streaming.
```

### MB7. Bite and seed spit (8 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 8 frames, in order:
BITE (4 frames, cells 1 to 4): a lunging snap: the neck stretches forward and the beak snaps shut on the last frame, the front legs step in.
SPIT (4 frames, cells 5 to 8): the SEED VOLLEY: the swollen sac pulses and he spits seeds forward in quick bursts; the head jerks forward on each spit, the sac visibly shrinks a little each time, mouth open, no projectiles drawn.
```

### MB8. Sweep (6 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 6 frames, in order:
SWEEP (6 frames, cells 1 to 6): a circling sweep that hits both sides: wind-up (frames 1 to 3) he heaves one way, lowering the shoulder; the strike (frames 4 to 6) the tail whips round behind while the horned head sweeps forward in an arc, the whole body turning.
Cells 7 to 8 stay empty background.
```

### MB9. Roll (6 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 6 frames, in order:
ROLL (6 frames, cells 1 to 6): he draws in his head and legs and curls into a tight ball inside the shell, the tree tilted; then rolls: show the shell spinning at 6 successive turns (the tree rotating around the shell), spiny tail tucked in; loops.
Cells 7 to 8 stay empty background.
```

### MB10. Erupt (6 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 6 frames, in order:
ERUPT (6 frames, cells 1 to 6): the ROOT ERUPTION: wind-up (frames 1 to 3) he rears up on his hind legs and raises his front legs high with a deep bellow, the tree glowing; the slam (frames 4 to 6) he crashes both front legs onto the ground, the whole body shuddering, leaves bursting from the tree, no roots or ground drawn.
Cells 7 to 8 stay empty background.
```

### MB11. Submerge (6 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 6 frames, in order:
SUBMERGE (6 frames, cells 1 to 6): he sinks downward into the ground (as if into water/earth): each frame lower than the last, the legs vanishing, then the shell, until only the tree and the top of the shell are left; show the body cut off at a straight horizontal line near the bottom of the cell, as if sinking behind the ground.
Cells 7 to 8 stay empty background.
```

### MB12. Emerge (5 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**, canvas 2560 x 1024.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail; the head is shown closed-mouthed in the first view and roaring with the sac inflated in the second.
This sheet holds 5 frames, in order:
EMERGE (5 frames, cells 1 to 5): the reverse: he rises up out of the ground under the player, tree first, then shell, then head and legs, shaking soil and leaves off, the last frame a standing, ready pose; the body is cut off at a straight horizontal line at the ground until it has fully risen.
Cells 6 to 8 stay empty background.
```

---

## 4. Effects the boss needs (draw these separately)

Same rules as the character sheets, except: **transparent or plain #C8B8A0 background, 256 x 256 px cells unless noted, 4 columns, left to right**. Painted, luminous, matching the autumn
palette (amber, red-orange, gold, moss green). No characters in them.

| ID | File | What | Frames / cell | Game use |
|---|---|---|---|---|
| E1 | `boss_gale.png` | **Gale wind**: a wide curved band of wind streaks carrying leaves, petals and dust, moving to the right, tapering at the front | 6 frames, 512 x 256 cells (looping travel) | drawn in front of the head during `blow`, and slid along the ground as the damaging wave |
| E2 | `boss_gale_tell.png` | **Gale telegraph**: faint curved ground lines and an arrow-shaped wave pointing right, pulsing | 4 frames, 512 x 128 cells | shown on the ground while he inflates |
| E3 | `boss_seed.png` | **Seed shot**: a glowing amber-green seed with a short leafy tail, flying right, spinning | 4 frames, 128 x 128 cells (loop) | the Seed Volley projectile |
| E4 | `boss_seed_burst.png` | **Seed burst**: a splash of sparks, leaf bits and a small bloom when a seed hits | 5 frames | seed impact |
| E5 | `boss_roots.png` | **Root eruption**: thick gnarled roots and thorned tendrils bursting up from the ground in a fan, then withering back; clear ground line at the bottom of the cell | 6 frames, 384 x 384 cells | the Erupt attack under and around Corwin |
| E6 | `boss_root_tell.png` | **Root telegraph**: a ring of cracks and tiny roots stirring on the ground, glowing amber | 5 frames, 384 x 192 cells | warning ring before the eruption (replaces the generic one for him) |
| E7 | `boss_roll_trail.png` | **Roll dust and leaf trail**: a rolling cloud of dust, torn grass and leaves along the ground to the left | 6 frames, 512 x 256 cells | behind him while he rolls |
| E8 | `boss_leaves.png` | **Shed leaves**: 4 separate falling autumn maple leaves (different poses), each as a 3-frame tumble | 4 rows x 3 columns, 128 x 128 cells | dropping off the tree on hits, roars and phase changes |
| E9 | `boss_sac_glow.png` | **Air-sac glow**: a soft warm yellow radial glow with faint veins pulsing, drawn to sit over the throat | 4 frames, 256 x 256 cells | overlay that grows as the sac inflates |
| E10 | `boss_aura.png` | **Phase aura**: swirling energy rising around the whole creature, in three versions (amber, ember red, cursed violet) | 3 rows x 4 columns, 512 x 512 cells | phase changes and the enraged phase |
| E11 | `boss_death.png` | **Defeat burst**: a slow bloom of golden light, drifting leaves and seed fluff rising | 6 frames, 512 x 512 cells | when he falls |
| E12 | `boss_ground_crack.png` | **Slam cracks**: radiating cracks and kicked-up soil as the front legs hit the ground | 5 frames, 384 x 192 cells | Erupt wind-up slam, and big landings |

Prompt for any effect sheet (fill in the table row):

```
Draw a sprite sheet of a single visual effect for a 2D fantasy game, in the same rich painterly style as image 1 (an ornate painted
autumn-tree turtle boss), palette of amber, red-orange, gold and moss green. The sheet is [COLUMNS] columns x [ROWS] rows of
equal cells of [WIDTH] x [HEIGHT] px, read left to right then top to bottom, each cell one consecutive frame of the effect at about
12 frames per second (it starts small and bright, grows, then fades). The effect is centred in its cell; nothing crosses a cell edge.
No character, no ground, no text, no grid lines. Background: [flat #C8B8A0, nothing else]. THE EFFECT: [paste the "What" cell].
```

## 5. Phase variants (optional, do last)

If the in-game recolour is not enough, ask for **three-frame stills** of the same pose in each phase look. Attach the approved idle frame, then:

```
Image 1 is the approved Old Mossback in his autumn look. Draw the same creature in the same pose three times in three cells (3 columns x 1 row, cells 640 x 512),
changing only colours and a little decoration:
1. PHASE 1: a lush green summer look: the maple canopy deep green with white and pink blossoms, the shell mossier and greener, the sac pale gold.
2. PHASE 2: the approved autumn look.
3. PHASE 3: the cursed look: the canopy dark violet and glowing, the shell cracked with violet light, the hide greyer, thorns along the back, the sac sickly purple-gold, tiny violet motes around him.
Same pose, anatomy, size and lighting in all three. Flat #C8B8A0 background.
```

## 6. Delivery
Name them `mossback_1.png` ... `mossback_12.png` and the effects `boss_*.png`, and give them to me in a zip. I cut the clips by the frame counts above. If a clip needs more or fewer
frames to look right, keep its position and tell me the new count.

## 7. What I will build in the game (so you know what each clip is for)
- **Bite, sweep, roll, erupt, submerge/emerge, roar and the three phases** behave as in SR1 (same damage windows by contact frame).
- **Gale** (new): wind-up (`inflate` 4 frames, with the sac glow growing and the telegraph on the ground), then `blow` shoves Corwin back and deals a little damage in a long wave in front of him. Corwin can jump or dodge through it.
- **Seed Volley** (new): `spit` fires three seeds on frames 2 to 4; each is a travelling projectile with its own burst.
- From phase 2 he mixes Gale and Seed Volley into his sequences; in phase 3 he chains Seed Volley into Gale.

---

## 8. Monster Hunter fight design: more states, wounds and breaks

Boss fights in SR2 should be **involved, multi-system encounters that feel like a level of their own, like Monster Hunter**: long, readable, learn-the-patterns fights where you
attack the *parts* of the monster, wear it down, and see it change. That needs more than a bigger attack list. What I will build, and the art each part needs:

| Idea | How it plays | Art it needs |
|---|---|---|
| **Breakable parts** | hits are counted per part (**head/horns, shell, tree canopy, air sac, tail**). Break a part and he loses an attack or takes extra damage there, and drops a reward | `BROKEN_HORN`, `BROKEN_SHELL`, `BROKEN_TREE`, `SAC_BURST` (MB17, MB18): damaged versions of his idle, which I overlay or swap in |
| **Stagger** | enough hits to one area, or a hit on a charging boss, makes him flinch/stumble and leaves a big opening | `STAGGER`, `TRIP` (MB13, MB14) |
| **Tired** | after long attack chains or heavy missed attacks he pants and slows for a few seconds, a safe window | `TIRED` (MB13) |
| **Enraged** | below about 35% health, or after a part break, he gets faster, chains attacks and glows | `ENRAGE` loop (MB14), phase auras (E10), steam/embers (E13) |
| **Visible wear** | a limp, a bleeding wound, a drooping tree, as the fight goes on | the damaged states above, plus `limp` walk (MB19 optional) |
| **Positioning** | he turns slowly, so you can get behind him; he moves around the arena, and claims the arena (Gale blows leaves and spores across it, roots leave hazards) | `TURN` (MB15), ground hazards (E14, E15) |
| **Combos and long attacks** | chained attacks with obvious tells: stomp, stomp, stomp; charge, turn, tail spin; Gale into Seed Volley | `STOMP`, `CHARGE`, `TAILSPIN` (MB15, MB16) |
| **Arena as a level** | the Grove arena has water, roots and stones; some attacks use them (a wave from a submerge, roots lingering) | E14, E15 below, plus the Grove's own decals already supplied |

Each fight should run about **4 to 6 minutes**: a long opening pattern, parts to break, a mid-fight transformation, an enraged finale, and a slow-motion kill.

### New character sheets
Same lock block as section 2 with **4 columns x 2 rows**, cells **640 x 512 px**. Each of these shows the creature in an everyday pose changed only by the damage or state described. 

### MB13. Monster-hunter states: tired, stagger, enraged (8 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail.
This sheet holds 8 frames, in order:
TIRED (4 frames, cells 1 to 4): exhausted after a long fight or a missed big attack: panting heavily, head hanging low, tongue and drool, the air sac slack and wrinkled, the legs trembling and the shell sagging; a loop that ends one step before the first frame.
STAGGER (4 frames, cells 5 to 8): a huge stagger from a big hit: the whole body rocks back, one front leg lifts, the head flung up with the mouth open, then he catches himself and sways; no ground contact slide.
```


### MB14. Enraged and trip (8 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail.
This sheet holds 8 frames, in order:
ENRAGE (4 frames, cells 1 to 4): the enraged idle, a looping heavy stance: head low, nostrils flaring, steam rising from the hide (do not draw steam, show only the posture), the sac pulsing hard, tree thrashing, claws gouging the ground; loop.
TRIP (4 frames, cells 5 to 8): he stumbles and crashes onto his chest after a big swing missed or a trap: front legs fold, the chin hits the ground, the shell tips forward, the tree shakes; last frame is the lying pose, the head low and exposed.
```


### MB15. Turning and long combo (8 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail.
This sheet holds 8 frames, in order:
TURN (4 frames, cells 1 to 4): turning around in place to face LEFT (the reverse of right-facing), a slow heavy pivot: head swings round first, then the shell and tail; the last frame is facing the opposite direction, ready to use mirrored later, so draw this one clip facing LEFT at the end.
STOMP (4 frames, cells 5 to 8): a heavy stomp: one front leg lifts high with a roar, then slams down; used three times in a row as a combo.
```


### MB16. Charge and tail spin (10 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail.
This sheet holds 10 frames, in order:
CHARGE (6 frames, cells 1 to 6): a lowered-head thundering run forward: head down, the horns forward, legs in a heavy gallop, the shell bouncing, the tree swaying wildly; loops.
TAILSPIN (4 frames, cells 7 to 10): the tail spin: planted on the front legs, he whips his spined tail in a full circle behind and around him; frames show the tail at 4 positions of the arc.
```


### MB17. Wounds and breaks (the same creature, damaged) (4 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail.
This sheet holds 4 frames, in order:
BROKEN_HORN (2 frames, cells 1 to 2): the same standing idle pose twice, but the horn nearest the camera is snapped to a stump with a pale splintered end; frame 2 breathes slightly.
BROKEN_TREE (2 frames, cells 3 to 4): the same standing idle pose twice, but the maple canopy is half stripped and burnt, bare branches and scattered blackened leaves, the trunk splintered at one side; frame 2 sways.
Cells 5 to 8 stay empty background.
```


### MB18. More wounds (4 frames)
Attach: the approved design (image 1). Lock block with **4 columns x 2 rows**, cells **640 x 512 px**.

```
THE CREATURE: Old Mossback: THE WALKING GROVE. A colossal ancient snapping-turtle-dragon the size of a house. Mossy, flower-dappled, scale-plated shell with a whole bonsai-like maple tree growing from its back (autumn red and orange canopy, a bare forked branch on the right), a small rune stone, wisteria and white blossoms, hanging moss. Tan wrinkled reptile hide, heavy clawed legs, a spined tail, a raptor-like horned head with a hooked golden beak and amber eye, and a big yellow, red-veined AIR SAC on its throat that swells when it breathes in. Use image 1 (the approved design) for every detail.
This sheet holds 4 frames, in order:
BROKEN_SHELL (2 frames, cells 1 to 2): the same standing idle pose twice, but the shell has a large cracked, shattered gap with pale flesh and glowing amber roots showing underneath, plates missing; frame 2 breathes.
SAC_BURST (2 frames, cells 3 to 4): the same standing idle pose twice, but the throat air sac is torn and deflated, with yellow fluid and torn veins, sagging under the chin; frame 2 sags a little more.
Cells 5 to 8 stay empty background.
```


### Extra effects (continue section 4's table and prompt)

| ID | File | What | Frames / cell | Game use |
|---|---|---|---|---|
| E13 | `boss_steam.png` | **Enrage steam and embers**: hot steam puffs and glowing orange embers rising, looping | 6 frames, 256 x 256 | drawn over the hide while enraged or tired |
| E14 | `boss_water_wave.png` | **Wave**: a rolling ripple/wave sweeping along shallow water to the right, with foam | 6 frames, 512 x 192 | the Grove's submerge/emerge and slam shockwaves |
| E15 | `boss_root_hazard.png` | **Lingering roots**: gnarled roots left standing after an eruption, swaying and slowly withering, in 3 stages (fresh, wilting, gone) | 3 frames, 256 x 256 | damaging ground hazard that fades |
| E16 | `boss_break.png` | **Part break burst**: shards of horn, shell, bark or leaves bursting off with a bright flash | 5 frames, 384 x 384 | when a part breaks |
| E17 | `boss_part_icons.png` | **Part icons**: 5 small round emblems (horn, shell, tree, sac, tail), each in an intact and a broken version | 5 columns x 2 rows, 96 x 96 | the boss's part-health display |
| E18 | `boss_hit_sparks.png` | **Weak-spot flash**: a bright amber ring flash for hits on a vulnerable part | 4 frames, 192 x 192 | feedback that a hit was on a weak spot |

Optional: `limp` walk (8 frames, same sheet format), the walk with one front leg dragging, for when he is badly wounded (MB19).

Updated totals: **18 character sheets (about 104 frames) and 18 effect sheets.**
