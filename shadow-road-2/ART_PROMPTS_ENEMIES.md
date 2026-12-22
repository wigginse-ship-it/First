# Shadow Road 2: Level 1 enemy and boss art, ChatGPT prompts

This file is only for generating the **level-1 enemy and boss art** with ChatGPT's image generator. (Corwin's moves are in
`ART_PROMPTS_CHATGPT.md`.) You are replacing the "classic" SR1 art, so each foe keeps its design: **attach that foe's classic
art as the design reference** (`art/classic/<foe>.webp` in the repo; the contact sheet of all its poses) as image 1. If my text
description and the reference disagree, the reference wins.

## 0. The exact asset list

Every sheet below is **4 columns wide**, one frame per cell, **384 x 384 px cells** (the boss: **640 x 640**), read left to
right then top to bottom. Frames of different clips on one sheet are laid out in the order listed, with the next clip
starting in the next free cell (unused cells stay empty). I will cut the clips by their frame counts.

| Foe | Sheets | Frames | Clips (frames) |
|---|---|---|---|
| Briar Bandit (`bandit`) | 3 | 31 | 4 idle, 6 walk, 2 hurt, 3 wind, 3 down, 4 ko, 4 swing, 5 pounce |
| Thorn Archer (`archer`) | 3 | 26 | 4 idle, 6 walk, 2 hurt, 3 wind, 3 down, 4 ko, 4 shoot |
| Thornboar (`boar`) | 3 | 31 | 4 idle, 6 walk, 2 hurt, 3 wind, 3 down, 4 ko, 5 charge, 4 bite |
| Jellybloom (`slime`) | 3 | 24 | 3 idle, 5 hop, 2 hurt, 3 wind, 2 down, 4 ko, 5 pounce |
| Moss Sentinel (`sentinel`) | 3 | 26 | 4 idle, 6 walk, 2 hurt, 3 wind, 3 down, 4 ko, 4 swing |
| Lantern Drone (`lantern`) | 2 | 17 | 4 idle, 2 hurt, 3 wind, 4 ko, 4 shoot |
| Pollen Pixie (`wisp`) | 2 | 17 | 4 idle, 2 hurt, 3 wind, 4 ko, 4 shoot |
| Mossling Golem (`golem`) | 3 | 32 | 4 idle, 6 walk, 2 hurt, 3 wind, 3 down, 4 ko, 4 swing, 6 slam |
| **Old Mossback** (`mossback`, boss) | 6 | 62 | 4 idle, 6 walk, 2 hurt, 3 wind, 3 down, 4 ko, 4 bite, 6 sweep, 6 roll, 6 erupt, 6 submerge, 5 emerge, 4 roar, 3 phase |
| **Total** | **28 sheets** | **266 frames** | |

Nothing else is needed for level 1: the backgrounds are separate (not in this file) and effects are drawn by the game.

## 1. How to talk to it (read once)

- **One sheet per message**, in a fresh message, with the foe's classic reference attached as image 1. Paste the LOCK BLOCK, then that sheet's request.
- Say "regenerate with the same layout" rather than editing around a bad sheet. If the grid is wrong, tell it the exact column/row counts again.
- Ask it to **keep the foe identical across all sheets**: after the first sheet is approved, attach it as image 2 on every later sheet of the same foe, with the line *"Image 2 is the approved first sheet of this creature: same design, same colours, same size."*
- Flat background #C8B8A0 so I can cut the figure out cleanly; no ground line and no shadow.

## 2. The lock block (paste at the top of EVERY request)

```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the design reference for the
creature (a sheet of its existing poses): redraw that SAME creature, same design and colours, as a clean new animation
sheet in the style below. Facing RIGHT in every frame, strict side view.

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, a muted moss / bark / pewter / amber
palette, soft light from the upper left, forms separated by value instead of black outlines. The same body size,
proportions and colours in every frame.

THE SHEET
A canvas of [COLUMNS] columns x [ROWS] rows of equal square cells (cell size given in the request), read left to right,
top row then bottom row. One figure per cell, centred horizontally, and the creature's lowest point (feet or base) on
one shared line near the bottom of every cell (about 7% above the bottom edge). The same size in every cell. Nothing may
cross into a neighbouring cell. Plain, flat, single-colour background (#C8B8A0), no ground line, no shadow, no text, no
frame numbers, no grid lines. Unused cells stay empty background.

THE ANIMATION
Frames are consecutive moments of one animation at about 12 frames per second. Motion is drawn in the body, never as speed
lines, trails or projectiles (effects are drawn separately). Looping clips (idle, walk, hop) end one step before the first
frame, so they loop with no jump.
```

Fill the brackets from each request below (they give the columns and rows).

---

## 3. The foes

## 3.1 Briar Bandit (`bandit`)

### BA1. Briar Bandit, sheet 1: Life (12 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Briar Bandit: a lean human thief in a ragged hooded jerkin wrapped in thorny briar vines, a curved knife in one fist, wary crouched stance.
This sheet holds 12 frames, in order:
IDLE (4 frames, cells 1 to 4): a slow calm breathing loop; the last frame blends into the first.
WALK (6 frames, cells 5 to 10): a full walk cycle, left foot then right foot, the last frame blends into the first (for a flyer: not used).
HURT (2 frames, cells 11 to 12): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### BA2. Briar Bandit, sheet 2: Fall (10 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Briar Bandit: a lean human thief in a ragged hooded jerkin wrapped in thorny briar vines, a curved knife in one fist, wary crouched stance.
This sheet holds 10 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
DOWN (3 frames, cells 4 to 6): knocked off its feet: frame 1 airborne tipping backwards, then landing, then lying flat on the ground.
KO (4 frames, cells 7 to 10): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### BA3. Briar Bandit, sheet 3: Attacks (9 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Briar Bandit: a lean human thief in a ragged hooded jerkin wrapped in thorny briar vines, a curved knife in one fist, wary crouched stance.
This sheet holds 9 frames, in order:
SWING (4 frames, cells 1 to 4): a quick knife slash across the front.
POUNCE (5 frames, cells 5 to 9): a crouch, then a long leap forward knife-first, landing low.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 3.2 Thorn Archer (`archer`)

### AR1. Thorn Archer, sheet 1: Life (12 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Thorn Archer: a slim hooded bowman wrapped in thorn vines, a short bow of twisted branch, a quiver of thorn-tipped arrows.
This sheet holds 12 frames, in order:
IDLE (4 frames, cells 1 to 4): a slow calm breathing loop; the last frame blends into the first.
WALK (6 frames, cells 5 to 10): a full walk cycle, left foot then right foot, the last frame blends into the first (for a flyer: not used).
HURT (2 frames, cells 11 to 12): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### AR2. Thorn Archer, sheet 2: Fall (10 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Thorn Archer: a slim hooded bowman wrapped in thorn vines, a short bow of twisted branch, a quiver of thorn-tipped arrows.
This sheet holds 10 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
DOWN (3 frames, cells 4 to 6): knocked off its feet: frame 1 airborne tipping backwards, then landing, then lying flat on the ground.
KO (4 frames, cells 7 to 10): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### AR3. Thorn Archer, sheet 3: Attack (4 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 1 row**, cells **384 x 384 px**, canvas 1536 x 384.

```
THE CREATURE: Thorn Archer: a slim hooded bowman wrapped in thorn vines, a short bow of twisted branch, a quiver of thorn-tipped arrows.
This sheet holds 4 frames, in order:
SHOOT (4 frames, cells 1 to 4): drawing the bow to full draw, aiming, releasing the arrow, the bow springing back (the arrow itself is NOT drawn: effects are separate).
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 3.3 Thornboar (`boar`)

### BO1. Thornboar, sheet 1: Life (12 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Thornboar: a stocky wild boar with a ridge of long thorns along its back, small tusks, mossy hide, four legs, low and heavy.
This sheet holds 12 frames, in order:
IDLE (4 frames, cells 1 to 4): a slow calm breathing loop; the last frame blends into the first.
WALK (6 frames, cells 5 to 10): a full walk cycle, left foot then right foot, the last frame blends into the first (for a flyer: not used).
HURT (2 frames, cells 11 to 12): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### BO2. Thornboar, sheet 2: Fall (10 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Thornboar: a stocky wild boar with a ridge of long thorns along its back, small tusks, mossy hide, four legs, low and heavy.
This sheet holds 10 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
DOWN (3 frames, cells 4 to 6): knocked off its feet: frame 1 airborne tipping backwards, then landing, then lying flat on the ground.
KO (4 frames, cells 7 to 10): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### BO3. Thornboar, sheet 3: Attacks (9 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Thornboar: a stocky wild boar with a ridge of long thorns along its back, small tusks, mossy hide, four legs, low and heavy.
This sheet holds 9 frames, in order:
CHARGE (5 frames, cells 1 to 5): head lowered, a dig-in, then a full-speed gallop with the thorns bristling.
BITE (4 frames, cells 6 to 9): a snap of the head and tusks to the front, then back.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 3.4 Jellybloom (`slime`)

### SL1. Jellybloom, sheet 1: Life (10 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Jellybloom: a translucent green jelly blob, wobbly dome shape, a flower bloom growing out of its top, two simple dark eyes inside, no limbs.
This sheet holds 10 frames, in order:
IDLE (3 frames, cells 1 to 3): a slow calm breathing loop; the last frame blends into the first.
HOP (5 frames, cells 4 to 8): one full hop cycle: squash, spring, airborne stretch, descent, landing squash.
HURT (2 frames, cells 9 to 10): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### SL2. Jellybloom, sheet 2: Fall (9 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Jellybloom: a translucent green jelly blob, wobbly dome shape, a flower bloom growing out of its top, two simple dark eyes inside, no limbs.
This sheet holds 9 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
DOWN (2 frames, cells 4 to 5): knocked off its feet: frame 1 airborne tipping backwards, then landing, then lying flat on the ground.
KO (4 frames, cells 6 to 9): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### SL3. Jellybloom, sheet 3: Attack (5 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 2 rows**, cells **384 x 384 px**, canvas 1536 x 768.

```
THE CREATURE: Jellybloom: a translucent green jelly blob, wobbly dome shape, a flower bloom growing out of its top, two simple dark eyes inside, no limbs.
This sheet holds 5 frames, in order:
POUNCE (5 frames, cells 1 to 5): squashing flat, springing high, stretching tall in the air, then slamming down and splatting wide.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 3.5 Moss Sentinel (`sentinel`)

### SE1. Moss Sentinel, sheet 1: Life (12 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Moss Sentinel: a tall stone knight statue covered in moss and ivy, a heavy stone greatsword, a slit helm with a faint glowing eye, slow and rigid.
This sheet holds 12 frames, in order:
IDLE (4 frames, cells 1 to 4): a slow calm breathing loop; the last frame blends into the first.
WALK (6 frames, cells 5 to 10): a full walk cycle, left foot then right foot, the last frame blends into the first (for a flyer: not used).
HURT (2 frames, cells 11 to 12): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### SE2. Moss Sentinel, sheet 2: Fall (10 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Moss Sentinel: a tall stone knight statue covered in moss and ivy, a heavy stone greatsword, a slit helm with a faint glowing eye, slow and rigid.
This sheet holds 10 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
DOWN (3 frames, cells 4 to 6): knocked off its feet: frame 1 airborne tipping backwards, then landing, then lying flat on the ground.
KO (4 frames, cells 7 to 10): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### SE3. Moss Sentinel, sheet 3: Attack (4 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 1 row**, cells **384 x 384 px**, canvas 1536 x 384.

```
THE CREATURE: Moss Sentinel: a tall stone knight statue covered in moss and ivy, a heavy stone greatsword, a slit helm with a faint glowing eye, slow and rigid.
This sheet holds 4 frames, in order:
SWING (4 frames, cells 1 to 4): the greatsword raised overhead, a heavy chopping swing down and forward, the follow-through, a slow recover.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 3.6 Lantern Drone (`lantern`)

### LA1. Lantern Drone, sheet 1: Life (6 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 2 rows**, cells **384 x 384 px**, canvas 1536 x 768.

```
THE CREATURE: Lantern Drone: a floating brass-and-glass hanging lantern with a glowing amber core, little iron fins, a loop on top, no body or limbs.
It is airborne and floats in every frame (no ground contact): keep it at the same height in the cell throughout, bobbing slightly.
This sheet holds 6 frames, in order:
IDLE (4 frames, cells 1 to 4): a slow calm breathing loop; the last frame blends into the first.
HURT (2 frames, cells 5 to 6): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### LA2. Lantern Drone, sheet 2: Fall (11 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Lantern Drone: a floating brass-and-glass hanging lantern with a glowing amber core, little iron fins, a loop on top, no body or limbs.
It is airborne and floats in every frame (no ground contact): keep it at the same height in the cell throughout, bobbing slightly.
This sheet holds 11 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
KO (4 frames, cells 4 to 7): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
SHOOT (4 frames, cells 8 to 11): the core flaring and shuddering, a recoil kick back as a bolt leaves it (the bolt itself is NOT drawn).
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 3.7 Pollen Pixie (`wisp`)

### WI1. Pollen Pixie, sheet 1: Life (6 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 2 rows**, cells **384 x 384 px**, canvas 1536 x 768.

```
THE CREATURE: Pollen Pixie: a tiny glowing flower sprite, a petal-skirted body, large translucent petal wings, a trail of floating pollen, a small face.
It is airborne and floats in every frame (no ground contact): keep it at the same height in the cell throughout, bobbing slightly.
This sheet holds 6 frames, in order:
IDLE (4 frames, cells 1 to 4): a slow calm breathing loop; the last frame blends into the first.
HURT (2 frames, cells 5 to 6): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### WI2. Pollen Pixie, sheet 2: Fall (11 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Pollen Pixie: a tiny glowing flower sprite, a petal-skirted body, large translucent petal wings, a trail of floating pollen, a small face.
It is airborne and floats in every frame (no ground contact): keep it at the same height in the cell throughout, bobbing slightly.
This sheet holds 11 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
KO (4 frames, cells 4 to 7): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
SHOOT (4 frames, cells 8 to 11): drawing both hands together, gathering light, then flinging it forward with a pollen puff (the projectile itself is NOT drawn).
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 3.8 Mossling Golem (`golem`)

### GO1. Mossling Golem, sheet 1: Life (12 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Mossling Golem: a hulking boulder-bodied golem of grey stone thickly furred with moss, tiny head, huge long arms and fists, squat legs.
This sheet holds 12 frames, in order:
IDLE (4 frames, cells 1 to 4): a slow calm breathing loop; the last frame blends into the first.
WALK (6 frames, cells 5 to 10): a full walk cycle, left foot then right foot, the last frame blends into the first (for a flyer: not used).
HURT (2 frames, cells 11 to 12): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### GO2. Mossling Golem, sheet 2: Fall (10 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Mossling Golem: a hulking boulder-bodied golem of grey stone thickly furred with moss, tiny head, huge long arms and fists, squat legs.
This sheet holds 10 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
DOWN (3 frames, cells 4 to 6): knocked off its feet: frame 1 airborne tipping backwards, then landing, then lying flat on the ground.
KO (4 frames, cells 7 to 10): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### GO3. Mossling Golem, sheet 3: Attacks (10 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **384 x 384 px**, canvas 1536 x 1152.

```
THE CREATURE: Mossling Golem: a hulking boulder-bodied golem of grey stone thickly furred with moss, tiny head, huge long arms and fists, squat legs.
This sheet holds 10 frames, in order:
SWING (4 frames, cells 1 to 4): a wide backhand haymaker from the side, long follow-through.
SLAM (6 frames, cells 5 to 10): both fists raised overhead, a long hold, then a double-fist slam into the ground, a heavy recover.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 3.9 Old Mossback: THE WALKING GROVE (`mossback`)

The boss is huge, so its cells are **640 x 640 px**. It also needs to look dramatically bigger than anything else: keep the full body inside the cell.

### MB1. Old Mossback, sheet 1: Life (12 frames)
Attach: the foe's classic reference (image 1). Fill the lock block: **4 columns x 3 rows**, cells **640 x 640 px**, canvas 2560 x 1920.

```
THE CREATURE: Old Mossback: a colossal walking tree-beast: an ancient boar-like mass of bark and moss, a whole small grove growing on its back (trees, ferns, glowing flowers), a huge root-fringed jaw, glowing amber eyes, four stump legs.
This sheet holds 12 frames, in order:
IDLE (4 frames, cells 1 to 4): a slow calm breathing loop; the last frame blends into the first.
WALK (6 frames, cells 5 to 10): a full walk cycle, left foot then right foot, the last frame blends into the first (for a flyer: not used).
HURT (2 frames, cells 11 to 12): frame 1 the instant of impact, recoiling away from the blow; frame 2 the deepest recoil, flashing wide-eyed.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### MB2. Old Mossback, sheet 2: Fall (10 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **640 x 640 px**, canvas 2560 x 1920.

```
THE CREATURE: Old Mossback: a colossal walking tree-beast: an ancient boar-like mass of bark and moss, a whole small grove growing on its back (trees, ferns, glowing flowers), a huge root-fringed jaw, glowing amber eyes, four stump legs.
This sheet holds 10 frames, in order:
WIND (3 frames, cells 1 to 3): the telegraph before an attack: a clear, readable gathering of the body, each frame more coiled and tense than the last, the last frame the most extreme.
DOWN (3 frames, cells 4 to 6): knocked off its feet: frame 1 airborne tipping backwards, then landing, then lying flat on the ground.
KO (4 frames, cells 7 to 10): defeated: staggering, collapsing, and finally lying (or settling) still and darkened.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### MB3. Old Mossback, sheet 3: Bite and sweep (10 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **640 x 640 px**, canvas 2560 x 1920.

```
THE CREATURE: Old Mossback: a colossal walking tree-beast: an ancient boar-like mass of bark and moss, a whole small grove growing on its back (trees, ferns, glowing flowers), a huge root-fringed jaw, glowing amber eyes, four stump legs.
This sheet holds 10 frames, in order:
BITE (4 frames, cells 1 to 4): the huge jaw rearing back, snapping forward, a hold, then back.
SWEEP (6 frames, cells 5 to 10): a wide scything sweep of a thick root-limb along the ground, long follow-through.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### MB4. Old Mossback, sheet 4: Roll and erupt (12 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **640 x 640 px**, canvas 2560 x 1920.

```
THE CREATURE: Old Mossback: a colossal walking tree-beast: an ancient boar-like mass of bark and moss, a whole small grove growing on its back (trees, ferns, glowing flowers), a huge root-fringed jaw, glowing amber eyes, four stump legs.
This sheet holds 12 frames, in order:
ROLL (6 frames, cells 1 to 6): curling up into a ball (rear up, tuck, the grove rolling), six frames of a rolling curl advancing forward.
ERUPT (6 frames, cells 7 to 12): slamming a limb down; roots and rock burst up from the ground in front of it, then settle.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### MB5. Old Mossback, sheet 5: Ground (11 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 3 rows**, cells **640 x 640 px**, canvas 2560 x 1920.

```
THE CREATURE: Old Mossback: a colossal walking tree-beast: an ancient boar-like mass of bark and moss, a whole small grove growing on its back (trees, ferns, glowing flowers), a huge root-fringed jaw, glowing amber eyes, four stump legs.
This sheet holds 11 frames, in order:
SUBMERGE (6 frames, cells 1 to 6): sinking into the ground frame by frame until only the mossy back-line shows; the body is cut off cleanly along the ground line as it goes under.
EMERGE (5 frames, cells 7 to 11): rising out of the ground frame by frame, the body clipped at the ground line until it stands free.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

### MB6. Old Mossback, sheet 6: Roar and phase (7 frames)
Attach: the foe's classic reference (image 1) and the approved sheet 1 (image 2). Fill the lock block: **4 columns x 2 rows**, cells **640 x 640 px**, canvas 2560 x 1280.

```
THE CREATURE: Old Mossback: a colossal walking tree-beast: an ancient boar-like mass of bark and moss, a whole small grove growing on its back (trees, ferns, glowing flowers), a huge root-fringed jaw, glowing amber eyes, four stump legs.
This sheet holds 7 frames, in order:
ROAR (4 frames, cells 1 to 4): rearing up, the jaw wide open, bellowing, the grove shaking.
PHASE (3 frames, cells 5 to 7): a change-of-phase pose: glowing eyes flaring, the body flexing, bark cracking open with light.
Leave any remaining cells empty. Every frame is the same creature at exactly the same size.
```

## 4. Correction prompts

- Grid wrong: *"Same sheet again, but exactly N columns x M rows of equal cells, one figure per cell, nothing crossing a cell edge."*
- Design drifted: *"The creature must look exactly like image 1 (and image 2). Same silhouette, colours and proportions in every frame."*
- Feet floating or different heights: *"Put the lowest point of the creature on one shared horizontal line, the same in every cell."*
- Motion too samey: *"Exaggerate the poses: the wind-up frames must be clearly more extreme than the idle."*
- Effects drawn in: *"Remove all speed lines, trails, arrows, projectiles and impact marks; draw only the creature."*

## 5. What I do when the sheets arrive

Name each one `<foe>_<sheet>.png` (for example `bandit_1.png`, `mossback_4.png`) and give them to me in a zip. I cut the clips by
the frame counts above, pack them into the game's foe atlas, and switch each foe over from the classic art. Foes you have not
sent yet keep the classic art, so you can replace them one at a time.

## 9. Optional: knockdown fall poses (only if the current `down` clip does not read well when a foe is thrown)

The game now uses each ground foe's `down` clip as the whole fall: **frame 1 while flying up, frame 2 on the way down and at touchdown, the last frame lying still.** If that looks off, replace or add these. One extra sheet per ground foe (bandit, archer, boar, slime, sentinel, golem, mossback), **4 columns, 384 x 384 cells (boss 640 x 640)**, same design reference as before (attach the foe's existing sheet as image 1 so the design matches exactly), same painted style, same lighting, transparent background, character facing right, feet/body baseline on the same line as the idle frames, nothing cropped.

Paste this, once per foe:

> Image 1 is the design reference for **[FOE NAME]**. Draw a 4 x 2 sprite sheet, 8 frames, each in its own 384 x 384 cell (transparent background, no text, no grid lines, character facing right). The frames are one continuous **knockdown** sequence of the same character, with identical proportions, colours and painted style as image 1:
> 1. **Launch**: struck from the left, body just leaving the ground, torso arching back, arms and weapon flung out and forward, face grimacing. Feet still low in the cell.
> 2. **Rising**: body leaning back about 20 degrees, legs kicked up behind, limbs loose.
> 3. **Apex**: body horizontal-ish at the top of the arc, limbs splayed, the most dramatic pose. Floats in the upper half of the cell.
> 4. **Falling**: tipping so the back faces the ground, about 45 degrees below horizontal, limbs trailing upward.
> 5. **Touchdown**: back and shoulders hitting the ground, legs still up in the air, a little bounce of cloth, dust implied by posture only (no dust drawn).
> 6. **Bounce**: torso rebounding a few pixels off the ground, legs coming down, head lifting slightly.
> 7. **Settle**: lying flat on its back, legs just landing, arms thrown out.
> 8. **Lying still**: the final resting pose, flat on its back, **this frame's silhouette must match the last frame of the existing `down` clip as closely as possible** so there is no jump. Body low and wide, resting on the baseline.
>
> Keep the character's feet/body anchored consistently: frames 1 and 5 to 8 sit on the baseline; frames 2 to 4 float above it by roughly the same amount the character is tall at the apex. Rich, painterly, beautiful, same as the rest of the set. Do not redraw the design, only the pose.

For the **slime**, ask instead for a squash-and-stretch fall: stretched tall and thin as launched, a round ball at the apex, flattened and splatted on touchdown, a slow reform into a low puddle-blob at rest. For the **flyers** (lantern, wisp) nothing is needed; the game just tumbles them.

Tell me the sheet names and I will wire them in as a new `fall` clip with the frame timing above.
