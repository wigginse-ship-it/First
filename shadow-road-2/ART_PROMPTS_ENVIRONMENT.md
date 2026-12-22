# Shadow Road 2: Level 1 environment art and Corwin's run cycles, ChatGPT prompts

This file is only for generating the **environment art** for Level 1 (Bloomwild Vale) and Corwin's **two run cycles**, with ChatGPT's image generator. (Enemies are in `ART_PROMPTS_ENEMIES.md`, Corwin's moves in `ART_PROMPTS_CHATGPT.md`.)

> **The one rule for everything here: it must look like a painting, and it must be stunningly beautiful.** Painted like a real painting: rich oil-and-gouache brushwork, visible bristle strokes and soft blended edges, a warm storybook-illustration feel with cinematic, atmospheric light (glow, haze, rim light, depth). It must look STUNNINGLY BEAUTIFUL: a lush, harmonious colour palette, gorgeous lighting and tiny rewarding details when you look closely. No photo-realism, no 3D render, no pixel art, no cartoon outline. Every request below repeats this; if a result looks flat, digital or plasticky, send the correction in section 9.

## 0. The exact asset list

Three places, each with its own look: **(1) Bloomwild Vale, the opening street**, **(2) The Thornwood Hollow** and **(3) The Sunken Grove**, the boss arena. "Reference" below means attach the old art for that place (`art/classic/bg/<place>_*.webp` in the repo) as image 1, so the new painting keeps the same composition and mood. Where the old art and my description disagree, the old art wins.

| # | What | Count | Per place | Size | Background |
|---|---|---|---|---|---|
| A | Sky | 3 | 1 | 1536 x 1024 | none: a full painting |
| B | Far layer (distant hills / silhouettes, slow parallax) | 3 | 1 | 1536 x 1024, **loops left-right** | flat #C8B8A0 above the scenery |
| C | Mid layer (trees, ruins, stones, the scenery behind the fight) | 3 | 1 | 1536 x 1024, **loops left-right** | flat #C8B8A0 above the scenery |
| D | **Floor** (the ground the fight is on) | 3 | 1 | 1536 x 1024, **loops left-right** | none: a full painting |
| E | Foreground framing (leaves, grass, vines drawn in front of everything) | 3 | 1 | 1536 x 1024, loops | flat #C8B8A0 |
| F | **Hide-behind scenery** (trees, pillars, stones, bushes that foes step out from behind): 4 objects per sheet | 3 sheets = 12 objects | 4 | 1536 x 1024, 2 x 2 grid | flat #C8B8A0 |
| G | Breakable pod, toadstool and pickups | 3 sheets | | 6 columns of 256 cells | flat #C8B8A0 |
| H | Ground decals (flowers, leaves, puddles, pebbles, tufts): 8 per sheet | 3 sheets = 24 | 8 | 1536 x 768, 4 x 2 grid | flat #C8B8A0 |
| I | Effects (hits, dust, shockwave, eruption, spores, projectiles) | 5 sheets | | 256 cells | flat #C8B8A0 |
| J | Drifting air details (pollen, fireflies, falling petals, dust motes) | 1 sheet | | 256 cells | flat #C8B8A0 |
| K | **Corwin run cycles**: no weapon, and sword drawn | 2 sheets | | 8 frames, 480 x 288 cells | flat #C8B8A0 |
| | **Total** | **35 sheets** | | | |

Sizes are what to ask ChatGPT for; I will crop and scale to fit the game. Things to know:
- **Loops left-right** means the left edge and right edge continue into each other exactly, so the picture repeats with no visible seam.
- The game is a side-on street. The **floor** is the strip of ground that the fighters walk across, back to front; the **mid** and **far** layers stand behind it and move slower to give depth.
- Everything with a flat #C8B8A0 background: I cut that colour out to make it transparent, so keep it a flat single colour, never a gradient, and keep it out of the painting itself (no tan or sand-coloured elements touching the edges).

## 1. How to talk to it (read once)

- One image per message. Attach the old art of that place as image 1, paste the **lock block** (section 2), then the request.
- After you approve a place's **sky** (A), attach it as image 2 on that place's other requests with the line *"Image 2 is the approved sky of this place: match its palette, light direction and mood."* Do this so the three layers of a place look like one world.
- Ask for the same light in every image of a place: the light direction is given in each place's request below.
- If it makes four images of one thing, say *"One image only."*

## 2. The lock block (paste at the top of EVERY request)

```
You are painting one piece of environment art for a 2D dark-fantasy beat-'em-up set in a magical overgrown valley. Image 1 is
the reference for this place: keep its composition and mood but repaint it as a new, richer, far more beautiful painting.

THE STYLE
Painted like a real painting: rich oil-and-gouache brushwork, visible bristle strokes and soft blended edges, a warm storybook-illustration feel with cinematic, atmospheric light (glow, haze, rim light, depth). It must look STUNNINGLY BEAUTIFUL: a lush, harmonious colour palette, gorgeous lighting and tiny rewarding details when you look closely. No photo-realism, no 3D render, no pixel art, no cartoon outline.
Side view, as if seen from the street: a flat, horizontal stage with depth behind it, like a theatre set painted by a master. No
characters, no creatures, no text, no signature, no border, no frame.

THE PALETTE AND LIGHT
Warm and cool light playing against each other, glowing highlights, soft atmospheric haze that makes distant things paler and
bluer, deep colourful shadows (never flat black). Colour and mood are given in the request.
```

---

## 3. The three places

### Place: Bloomwild Vale: the opening street (`bloom`)
*a sunlit cobbled lane running through a flowering valley at golden hour: ivy-wrapped ruined stone arches and pillars, broad flowering trees and pines, wildflower meadows, rolling green hills, a lilac-and-peach sky with a hazy low sun, a far-off tower on a cliff with a thin waterfall.*

### Place: The Thornwood Hollow (`bloom2`)
*a darker, denser stretch of the valley where thorny, twisted trees close in overhead: great violet toadstools glow softly, spores drift in the air, green-blue dusk light breaks through the canopy in shafts, bramble thickets and mossy roots crowd the path.*

### Place: The Sunken Grove (boss arena) (`bloomBoss`)
*a flooded clearing: a ring of tall mossy standing stones, a vast ancient tree whose roots and low branches fill the sky, shallow still water with lily pads and reeds across the whole ground, grey-green mist, cool silvery light with a few warm glints, an ominous, sacred stillness.*

## 3.1 Bloomwild Vale: the opening street

### A1. Sky, Bloomwild Vale: the opening street
Attach: Image 1: the old art of this place.

```
THE PIECE: the SKY and far horizon of Bloomwild Vale: the opening street: a sunlit cobbled lane running through a flowering valley at golden hour: ivy-wrapped ruined stone arches and pillars, broad flowering trees and pines, wildflower meadows, rolling green hills, a lilac-and-peach sky with a hazy low sun, a far-off tower on a cliff with a thin waterfall.
A full, opaque painting, 1536 x 1024, landscape. Only the sky and the very farthest horizon (distant haze, cloud banks, the light source, a hint of far hills or treetops along the bottom 15%). No ground, no foreground. It must be calm and spacious in the middle so characters read clearly in front of it, and breathtaking in its colour and cloud work.
Light: low golden sun from the upper left, warm gold light, lilac shadows.
```

### B1. Far layer, Bloomwild Vale: the opening street
Attach: Image 1: the old art of this place.

```
THE PIECE: the FAR layer of Bloomwild Vale: the opening street: a sunlit cobbled lane running through a flowering valley at golden hour: ivy-wrapped ruined stone arches and pillars, broad flowering trees and pines, wildflower meadows, rolling green hills, a lilac-and-peach sky with a hazy low sun, a far-off tower on a cliff with a thin waterfall.
Only the distant scenery: layered hills, far tree lines, distant ruins or towers, all pale and blue with haze. Painted on a flat #C8B8A0 background: sky area is the flat colour. All scenery rests on the bottom edge of the canvas, which is the horizon line. 1536 x 1024.
It must LOOP: the left edge and right edge must continue into each other exactly (seamless horizontal tile). Nothing may touch the top.
Light: low golden sun from the upper left, warm gold light, lilac shadows.
```

### C1. Mid layer, Bloomwild Vale: the opening street
Attach: Image 1: the old art of this place.

```
THE PIECE: the MID layer of Bloomwild Vale: the opening street: a sunlit cobbled lane running through a flowering valley at golden hour: ivy-wrapped ruined stone arches and pillars, broad flowering trees and pines, wildflower meadows, rolling green hills, a lilac-and-peach sky with a hazy low sun, a far-off tower on a cliff with a thin waterfall.
The scenery just behind the fighting area: the big shapes of the place (trees and trunks, ruined arches and walls, standing stones, thickets). Richer, bigger, warmer and more detailed than the far layer, with soft haze at the bottom blending into the ground. Painted on a flat #C8B8A0 background (the sky is the flat colour); scenery rests on the bottom edge. Leave plenty of open gaps so the far layer shows through. 1536 x 1024.
It must LOOP: left and right edges continue into each other exactly (seamless horizontal tile).
Light: low golden sun from the upper left, warm gold light, lilac shadows.
```

### D1. Floor, Bloomwild Vale: the opening street
Attach: Image 1: the old art of this place.

```
THE PIECE: the FLOOR of Bloomwild Vale: the opening street: the ground the fight happens on, seen from the side at a shallow angle, so the far edge of the ground is at the TOP of the canvas and the near edge at the bottom: an old, mossy cobbled lane with a packed-earth edge, flowers and grass pushing through the stones, a hedge and wildflower verge along the far edge.
A full, opaque painting, 1536 x 1024. The top 12% is the far verge where the ground meets the scenery; the rest is the walkable surface: wide, open and calm enough that characters stand out against it, but lush with painted texture (stones, earth, puddles, petals, light and shadow patches). Near the bottom edge it is darker and richer.
It must LOOP: left and right edges continue into each other exactly (seamless horizontal tile).
Light: low golden sun from the upper left, warm gold light, lilac shadows.
```

### E1. Foreground framing, Bloomwild Vale: the opening street
Attach: Image 1: the old art of this place.

```
THE PIECE: FOREGROUND framing for Bloomwild Vale: the opening street: out-of-focus flowering branches and long grass blades with golden backlight, in front of the camera, soft and slightly out of focus, painted with the same light as the place. Painted on a flat #C8B8A0 background. The foliage only grows from the BOTTOM edge (a ragged low fringe, no more than the bottom third of the canvas) and from the TOP edge (hanging pieces, no more than the top fifth); the middle half of the canvas is empty flat colour. 1536 x 1024.
It must LOOP: left and right edges continue into each other exactly. Light: low golden sun from the upper left, warm gold light, lilac shadows.
```

## 3.2 The Thornwood Hollow

### A2. Sky, The Thornwood Hollow
Attach: Image 1: the old art of this place.

```
THE PIECE: the SKY and far horizon of The Thornwood Hollow: a darker, denser stretch of the valley where thorny, twisted trees close in overhead: great violet toadstools glow softly, spores drift in the air, green-blue dusk light breaks through the canopy in shafts, bramble thickets and mossy roots crowd the path.
A full, opaque painting, 1536 x 1024, landscape. Only the sky and the very farthest horizon (distant haze, cloud banks, the light source, a hint of far hills or treetops along the bottom 15%). No ground, no foreground. It must be calm and spacious in the middle so characters read clearly in front of it, and breathtaking in its colour and cloud work.
Light: cool green-blue light from above breaking into shafts, violet glow from the toadstools.
```

### B2. Far layer, The Thornwood Hollow
Attach: Image 1: the old art of this place.

```
THE PIECE: the FAR layer of The Thornwood Hollow: a darker, denser stretch of the valley where thorny, twisted trees close in overhead: great violet toadstools glow softly, spores drift in the air, green-blue dusk light breaks through the canopy in shafts, bramble thickets and mossy roots crowd the path.
Only the distant scenery: layered hills, far tree lines, distant ruins or towers, all pale and blue with haze. Painted on a flat #C8B8A0 background: sky area is the flat colour. All scenery rests on the bottom edge of the canvas, which is the horizon line. 1536 x 1024.
It must LOOP: the left edge and right edge must continue into each other exactly (seamless horizontal tile). Nothing may touch the top.
Light: cool green-blue light from above breaking into shafts, violet glow from the toadstools.
```

### C2. Mid layer, The Thornwood Hollow
Attach: Image 1: the old art of this place.

```
THE PIECE: the MID layer of The Thornwood Hollow: a darker, denser stretch of the valley where thorny, twisted trees close in overhead: great violet toadstools glow softly, spores drift in the air, green-blue dusk light breaks through the canopy in shafts, bramble thickets and mossy roots crowd the path.
The scenery just behind the fighting area: the big shapes of the place (trees and trunks, ruined arches and walls, standing stones, thickets). Richer, bigger, warmer and more detailed than the far layer, with soft haze at the bottom blending into the ground. Painted on a flat #C8B8A0 background (the sky is the flat colour); scenery rests on the bottom edge. Leave plenty of open gaps so the far layer shows through. 1536 x 1024.
It must LOOP: left and right edges continue into each other exactly (seamless horizontal tile).
Light: cool green-blue light from above breaking into shafts, violet glow from the toadstools.
```

### D2. Floor, The Thornwood Hollow
Attach: Image 1: the old art of this place.

```
THE PIECE: the FLOOR of The Thornwood Hollow: the ground the fight happens on, seen from the side at a shallow angle, so the far edge of the ground is at the TOP of the canvas and the near edge at the bottom: a dark, damp forest path of packed earth and thick moss, tangled roots and thorny bramble along the far edge, glowing violet toadstool clusters, scattered fallen leaves.
A full, opaque painting, 1536 x 1024. The top 12% is the far verge where the ground meets the scenery; the rest is the walkable surface: wide, open and calm enough that characters stand out against it, but lush with painted texture (stones, earth, puddles, petals, light and shadow patches). Near the bottom edge it is darker and richer.
It must LOOP: left and right edges continue into each other exactly (seamless horizontal tile).
Light: cool green-blue light from above breaking into shafts, violet glow from the toadstools.
```

### E2. Foreground framing, The Thornwood Hollow
Attach: Image 1: the old art of this place.

```
THE PIECE: FOREGROUND framing for The Thornwood Hollow: dark thorny vines, hanging moss and giant out-of-focus leaves, a few glowing spores, in front of the camera, soft and slightly out of focus, painted with the same light as the place. Painted on a flat #C8B8A0 background. The foliage only grows from the BOTTOM edge (a ragged low fringe, no more than the bottom third of the canvas) and from the TOP edge (hanging pieces, no more than the top fifth); the middle half of the canvas is empty flat colour. 1536 x 1024.
It must LOOP: left and right edges continue into each other exactly. Light: cool green-blue light from above breaking into shafts, violet glow from the toadstools.
```

## 3.3 The Sunken Grove (boss arena)

### A3. Sky, The Sunken Grove (boss arena)
Attach: Image 1: the old art of this place.

```
THE PIECE: the SKY and far horizon of The Sunken Grove (boss arena): a flooded clearing: a ring of tall mossy standing stones, a vast ancient tree whose roots and low branches fill the sky, shallow still water with lily pads and reeds across the whole ground, grey-green mist, cool silvery light with a few warm glints, an ominous, sacred stillness.
A full, opaque painting, 1536 x 1024, landscape. Only the sky and the very farthest horizon (distant haze, cloud banks, the light source, a hint of far hills or treetops along the bottom 15%). No ground, no foreground. It must be calm and spacious in the middle so characters read clearly in front of it, and breathtaking in its colour and cloud work.
Light: cool silver light from above, mist, a few warm glints on wet stone.
```

### B3. Far layer, The Sunken Grove (boss arena)
Attach: Image 1: the old art of this place.

```
THE PIECE: the FAR layer of The Sunken Grove (boss arena): a flooded clearing: a ring of tall mossy standing stones, a vast ancient tree whose roots and low branches fill the sky, shallow still water with lily pads and reeds across the whole ground, grey-green mist, cool silvery light with a few warm glints, an ominous, sacred stillness.
Only the distant scenery: layered hills, far tree lines, distant ruins or towers, all pale and blue with haze. Painted on a flat #C8B8A0 background: sky area is the flat colour. All scenery rests on the bottom edge of the canvas, which is the horizon line. 1536 x 1024.
It must LOOP: the left edge and right edge must continue into each other exactly (seamless horizontal tile). Nothing may touch the top.
Light: cool silver light from above, mist, a few warm glints on wet stone.
```

### C3. Mid layer, The Sunken Grove (boss arena)
Attach: Image 1: the old art of this place.

```
THE PIECE: the MID layer of The Sunken Grove (boss arena): a flooded clearing: a ring of tall mossy standing stones, a vast ancient tree whose roots and low branches fill the sky, shallow still water with lily pads and reeds across the whole ground, grey-green mist, cool silvery light with a few warm glints, an ominous, sacred stillness.
The scenery just behind the fighting area: the big shapes of the place (trees and trunks, ruined arches and walls, standing stones, thickets). Richer, bigger, warmer and more detailed than the far layer, with soft haze at the bottom blending into the ground. Painted on a flat #C8B8A0 background (the sky is the flat colour); scenery rests on the bottom edge. Leave plenty of open gaps so the far layer shows through. 1536 x 1024.
It must LOOP: left and right edges continue into each other exactly (seamless horizontal tile).
Light: cool silver light from above, mist, a few warm glints on wet stone.
```

### D3. Floor, The Sunken Grove (boss arena)
Attach: Image 1: the old art of this place.

```
THE PIECE: the FLOOR of The Sunken Grove (boss arena): the ground the fight happens on, seen from the side at a shallow angle, so the far edge of the ground is at the TOP of the canvas and the near edge at the bottom: a shallow flooded floor: still dark water over flat stones, lily pads, ripples, reeds along the far edge, a faint reflection of the stones and tree above.
A full, opaque painting, 1536 x 1024. The top 12% is the far verge where the ground meets the scenery; the rest is the walkable surface: wide, open and calm enough that characters stand out against it, but lush with painted texture (stones, earth, puddles, petals, light and shadow patches). Near the bottom edge it is darker and richer.
It must LOOP: left and right edges continue into each other exactly (seamless horizontal tile).
Light: cool silver light from above, mist, a few warm glints on wet stone.
```

### E3. Foreground framing, The Sunken Grove (boss arena)
Attach: Image 1: the old art of this place.

```
THE PIECE: FOREGROUND framing for The Sunken Grove (boss arena): tall reeds, cattails, hanging roots and drifting mist wisps, in front of the camera, soft and slightly out of focus, painted with the same light as the place. Painted on a flat #C8B8A0 background. The foliage only grows from the BOTTOM edge (a ragged low fringe, no more than the bottom third of the canvas) and from the TOP edge (hanging pieces, no more than the top fifth); the middle half of the canvas is empty flat colour. 1536 x 1024.
It must LOOP: left and right edges continue into each other exactly. Light: cool silver light from above, mist, a few warm glints on wet stone.
```

## 4. Hide-behind scenery (F)

Big objects in the middle ground that foes step out from behind. Four objects per sheet, in a 2 x 2 grid, each fully visible and separate, not touching, on flat #C8B8A0, each resting on its own ground line near the bottom of its cell. Same painted style and light as the place. I will place them at different distances.

### F1. Hide-behind scenery, Bloomwild Vale: the opening street
Attach: Image 1: the old art of this place.

```
THE PIECE: four separate large scenery objects for Bloomwild Vale: the opening street, in a 2 x 2 grid on a 1536 x 1024 canvas (4 equal cells of 768 x 512), flat #C8B8A0 background, nothing crossing between cells, each object fully inside its cell and resting on a ground line about 8% above the cell's bottom edge, painted in a rich, beautiful painterly style.
Top left: a huge old oak trunk with roots and ivy. Top right: a tall ivy-covered ruined stone pillar, broken at the top. Bottom left: a round flowering bush full of blossoms. Bottom right: a big mossy boulder with wildflowers on top.
Each should be about 400-450 px tall in its cell, bold and tall enough to hide a person behind it. Side view.
```

### F2. Hide-behind scenery, The Thornwood Hollow
Attach: Image 1: the old art of this place.

```
THE PIECE: four separate large scenery objects for The Thornwood Hollow, in a 2 x 2 grid on a 1536 x 1024 canvas (4 equal cells of 768 x 512), flat #C8B8A0 background, nothing crossing between cells, each object fully inside its cell and resting on a ground line about 8% above the cell's bottom edge, painted in a rich, beautiful painterly style.
Top left: a giant twisted thorny tree trunk with glowing violet fungus. Top right: a thick bramble thicket of thorny briars. Bottom left: a hollow fallen log overgrown with moss. Bottom right: a cluster of tall violet toadstools.
Each should be about 400-450 px tall in its cell, bold and tall enough to hide a person behind it. Side view.
```

### F3. Hide-behind scenery, The Sunken Grove (boss arena)
Attach: Image 1: the old art of this place.

```
THE PIECE: four separate large scenery objects for The Sunken Grove (boss arena), in a 2 x 2 grid on a 1536 x 1024 canvas (4 equal cells of 768 x 512), flat #C8B8A0 background, nothing crossing between cells, each object fully inside its cell and resting on a ground line about 8% above the cell's bottom edge, painted in a rich, beautiful painterly style.
Top left: a tall mossy standing stone with spiral carvings. Top right: a leaning standing stone, cracked, with ferns. Bottom left: a thick clump of reeds and cattails. Bottom right: a mossy boulder half in the water.
Each should be about 400-450 px tall in its cell, bold and tall enough to hide a person behind it. Side view.
```

## 5. Props and pickups (G)

Three sheets. Each cell is **256 x 256**, 6 columns across, frames read left to right then top to bottom, everything on a flat #C8B8A0 background, the object's base on one shared line about 8% above the cell's bottom edge, the same size in every cell. Painterly, glowing and gorgeous.

### G1. The breakable pod (6 frames, 1536 x 256)
Attach: Image 1: the old art of this place.

```
THE PIECE: a breakable seed pod, a big plump, glowing, flower-bud-like pod on a short stem, about 90 px tall in its cell. Six frames: 1 whole and intact, 2 whole with a faint glow pulse, 3 first crack with light leaking out, 4 bursting open with petals and glowing shards flying, 5 mostly burst, pieces falling, 6 an empty broken husk on the ground.
```

### G2. The toadstool (6 frames, 1536 x 256)
Attach: Image 1: the old art of this place.

```
THE PIECE: a big glowing violet toadstool, about 110 px tall in its cell, that puffs a cloud of spores when struck. Six frames: 1 idle, 2 idle (a gentle pulse), 3 struck: squashed and flashing bright, 4 releasing a puff of violet spores, 5 the puff widening and fading, 6 dull and spent (used up).
```

### G3. Pickups (12 frames: 1536 x 512)
Attach: Image 1: the old art of this place.

```
THE PIECE: three pickup items, 4 frames each, in a 6 x 2 grid of 256 cells, about 56 px big in each cell. Row 1: left 4 cells = a teal crystal SHARD (small gem) glinting and slowly turning, right 2 cells + row 2's first 2 cells = a red-pink SIGIL (a sharp ornate rune-gem) pulsing with light, then row 2 cells 3-6 = a HEAL: a warm glowing green-white flower bud blooming, a soft gleam.
```

## 6. Ground decals (H)

Small details I scatter across the floor to break up repetition: 8 per sheet, in a 4 x 2 grid on a 1536 x 768 canvas (cells of 384 x 384), flat #C8B8A0 background, each decal flat on the ground as seen at a shallow angle, painted, soft-edged, about 150-250 px wide.

### H1. Ground decals, Bloomwild Vale: the opening street
Attach: Image 1: the old art of this place.

```
THE PIECE: eight separate ground decals for Bloomwild Vale: the opening street in a 4 x 2 grid (cells of 384 x 384, canvas 1536 x 768), flat #C8B8A0 background, one decal per cell, nothing crossing cells: a cluster of wildflowers, a scatter of petals, a few fallen leaves, a patch of long grass, a small puddle reflecting the sky, a clump of pebbles, a worn cracked cobble patch, a tuft of clover with daisies. Match the place's light and palette, beautiful and painterly.
```

### H2. Ground decals, The Thornwood Hollow
Attach: Image 1: the old art of this place.

```
THE PIECE: eight separate ground decals for The Thornwood Hollow in a 4 x 2 grid (cells of 384 x 384, canvas 1536 x 768), flat #C8B8A0 background, one decal per cell, nothing crossing cells: a patch of glowing moss, a scatter of dark leaves, a small glowing toadstool ring, a tangle of exposed roots, a puddle with violet reflections, a few thorny twigs, a scatter of spores, a patch of ferns. Match the place's light and palette, beautiful and painterly.
```

### H3. Ground decals, The Sunken Grove (boss arena)
Attach: Image 1: the old art of this place.

```
THE PIECE: eight separate ground decals for The Sunken Grove (boss arena) in a 4 x 2 grid (cells of 384 x 384, canvas 1536 x 768), flat #C8B8A0 background, one decal per cell, nothing crossing cells: a lily pad cluster with a pink flower, ripples on water, a few floating leaves, a patch of reeds at the water line, a half-sunk mossy stone, scattered stepping stones, a scatter of petals on water, a drifting mist wisp. Match the place's light and palette, beautiful and painterly.
```

## 7. Effects (I)

Effects are drawn in the same painted style but brighter and cleaner. Cells are **256 x 256** unless stated, frames read left to right then top to bottom, flat #C8B8A0 background, **each effect is centred in its cell**, loops are marked. I place them wherever the hit or the blast happens.

### I1. Hit sparks (10 frames, 5 columns x 2 rows, 1280 x 512)
Attach: Image 1: the old art of this place.

```
Two 5-frame effects. Row 1: a normal HIT: a quick burst of pale-gold sparks and a bright flash that opens and fades in 5 frames. Row 2: a CRITICAL hit: the same but bigger, hotter orange-gold with a star-shaped flash and a ring, 5 frames. Painterly, glowing, beautiful.
```

### I2. Dust and ring (10 frames, 5 columns x 2 rows, 1280 x 512)
Attach: Image 1: the old art of this place.

```
Row 1: a DUST PUFF kicked up from the ground (soft, earthy, brown-grey, billowing and fading), 5 frames. Row 2: a landing/impact RING: a flat ellipse of light and dust expanding outward on the ground and fading, 5 frames. Painterly, glowing, beautiful.
```

### I3. Slam shockwave and eruption (12 frames, 6 columns x 2 rows, 1536 x 512)
Attach: Image 1: the old art of this place.

```
Row 1: a SHOCKWAVE from a giant fist slamming the ground: a wide flat ring of dust, stones and cracks bursting outward along the ground then fading, 6 frames (wider than the cell: fill the width, about 240 px wide). Row 2: a ROOT ERUPTION: thick roots, earth and rocks bursting up out of the ground in a spray of red leaves, 6 frames: rising, peaking, falling. Painterly, glowing, beautiful.
```

### I4. Spores and warning ring (10 frames, 5 columns x 2 rows, 1280 x 512)
Attach: Image 1: the old art of this place.

```
Row 1: a SPORE CLOUD: a slow billowing cloud of glowing violet spores, 5 frames that loop seamlessly (cell 256, the cloud about 220 px wide). Row 2: a WARNING circle on the ground, a glowing amber ring of runes pulsing and tightening to a point, 5 frames. Painterly, glowing, beautiful.
```

### I5. Projectiles (10 frames, 5 columns x 2 rows, 1280 x 512)
Attach: Image 1: the old art of this place.

```
Row 1, cells 1-2: an ARROW flying right, 2 frames (a slight tremble), about 120 px long. Row 1, cells 3-5 + row 2, cell 1: a LANTERN BOLT, a glowing amber energy bolt with a short tail flying right, 4 frames looping. Row 2, cells 2-5: a POLLEN ORB, a small bright pink-gold orb with a sparkle and a trailing dust of pollen flying right, 4 frames looping. Painterly, glowing, beautiful.
```

## 8. Drifting air details (J)


### J1. Drifting air details (12 frames, 6 columns x 2 rows, 1536 x 512)
Attach: Image 1: the old art of this place.

```
THE PIECE: tiny floating things I scatter through the air in front of and behind the fight, in a 6 x 2 grid of 256 cells, flat #C8B8A0 background, each small and centred, painted and softly glowing: Row 1: 3 POLLEN motes (different sizes, golden, soft glow) + 3 FIREFLIES (a warm glow with a bright core). Row 2: 3 falling PETALS (pink, cream, lilac, each turned a different way) + 3 DUST MOTES / spores (pale, tiny, a faint halo).
```

## 8b. Corwin's run cycles (K): double-tap to run

Corwin runs when you double-tap a direction. I need **two run cycles**: one with the sword **sheathed** (no weapon in hand, the walk he does when no foe is near) and one with the sword **drawn** (used in a fight). Same character, same cell size, same layout as the walk and light-attack sheets: **8 frames, 4 columns x 2 rows, cells of 480 x 288 (canvas 1920 x 576)**, the feet at one shared line 7% above the bottom of every cell (pivot 240, 267 inside the cell), facing RIGHT.

**Attach three images:** image 1 `idle.png` (who Corwin is), image 2 `walk.png` for the sheathed run / `walk-sword.png` for the drawn run (the same pose family, the style and size to match), image 3 optional: the walk cycle reference frames I sent earlier.

Paste the character and style blocks from `ART_PROMPTS_CHATGPT.md` section 1 (the lock block), then this request. For the sheathed run the rapier is SHEATHED at his left hip; for the drawn run it is DRAWN in his right hand, held low and back.

### K1. Run, no weapon (sword sheathed), 8 frames
Attach: Image 1: idle.png (sheathed), image 2: walk.png.

```
You are drawing one RUN CYCLE sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin. Image 2 is his walk cycle, showing the exact drawing style, size and layout. Match both.
THE SHEET: a canvas of 1920 x 576, an invisible grid of 4 columns x 2 rows of equal cells of 480 x 288 (8 frames, read left to right, top row then bottom row). One figure per cell, centred horizontally, the soles of his feet on one shared line near the bottom of every cell (about 7% above the cell's bottom edge) whenever a foot is planted. The figure is the same size in every cell. Nothing may cross into a neighbouring cell. Plain, flat, single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
THE ANIMATION: a full RUN CYCLE of 8 frames, at 12 frames per second, that loops: frame 8 flows straight back into frame 1. A fast, athletic sprint, clearly different from the walk: the body leans far forward, long strides, a flight phase with BOTH feet off the ground in two frames (they rise slightly above the shared line), the arms pumping hard, the cloak streaming out straight behind him. The frames are: 1 CONTACT (front foot just landing, the other leg trailing), 2 DOWN (weight sinks onto the front leg), 3 PASSING (the back leg swings through), 4 UP-PUSH (pushing off, rising), 5 FLIGHT (both feet off the ground, body stretched), 6 CONTACT on the other foot, 7 DOWN, 8 PASSING and push-off back into frame 1. Weight, bounce and a living cloak.
His thin rapier is SHEATHED at his left hip, hilt toward the front, and stays there; both hands are free and pump as he runs.
STYLE: painterly dark-fantasy pixel-art, chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather palette, soft light from the upper left, forms separated by value instead of black outlines, same proportions and colours as image 1 in every frame.
No speed lines or trails (effects are drawn separately).
```

### K2. Run, weapon drawn, 8 frames
Attach: Image 1: idle.png (the drawn stance), image 2: walk-sword.png.

```
You are drawing one RUN CYCLE sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin. Image 2 is his walk cycle, showing the exact drawing style, size and layout. Match both.
THE SHEET: a canvas of 1920 x 576, an invisible grid of 4 columns x 2 rows of equal cells of 480 x 288 (8 frames, read left to right, top row then bottom row). One figure per cell, centred horizontally, the soles of his feet on one shared line near the bottom of every cell (about 7% above the cell's bottom edge) whenever a foot is planted. The figure is the same size in every cell. Nothing may cross into a neighbouring cell. Plain, flat, single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
THE ANIMATION: a full RUN CYCLE of 8 frames, at 12 frames per second, that loops: frame 8 flows straight back into frame 1. A fast, athletic sprint, clearly different from the walk: the body leans far forward, long strides, a flight phase with BOTH feet off the ground in two frames (they rise slightly above the shared line), the arms pumping hard, the cloak streaming out straight behind him. The frames are: 1 CONTACT (front foot just landing, the other leg trailing), 2 DOWN (weight sinks onto the front leg), 3 PASSING (the back leg swings through), 4 UP-PUSH (pushing off, rising), 5 FLIGHT (both feet off the ground, body stretched), 6 CONTACT on the other foot, 7 DOWN, 8 PASSING and push-off back into frame 1. Weight, bounce and a living cloak.
His thin rapier is DRAWN in his right hand, held low and back along his body, the point trailing, the blade kept steady as the arm swings a little; his left hand is free and pumping.
STYLE: painterly dark-fantasy pixel-art, chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather palette, soft light from the upper left, forms separated by value instead of black outlines, same proportions and colours as image 1 in every frame.
No speed lines or trails (effects are drawn separately).
```

## 9. Correction prompts

- Looks flat or digital: *"Repaint this as an actual oil-and-gouache painting: visible brushwork, soft blended edges, rich colour, glowing light and atmospheric haze. It should be stunningly beautiful, like a masterwork of storybook fantasy art."*
- Seam visible on a looping layer: *"The left and right edges must match exactly: continue the scenery across the edge so that the image tiles seamlessly left-to-right."*
- Background not flat: *"The background must be one flat colour, #C8B8A0, with no gradient, no texture and no shadows on it."*
- Too busy where the fighters stand: *"Calm the middle of the image: lower the contrast and the detail in the walkable area, keep the richness at the edges."*
- Different light between layers: *"The light comes from the upper left in this place: match the first image."*
- Several variants or a collage: *"One image only, one single painting, no collage."*
- Run cycle stiff: *"More lean, bigger strides, and two frames with both feet in the air. The cloak streams straight behind him."*

## 10. What I do when the images arrive

Name them as listed (`bloom_sky.png`, `bloom_far.png`, `bloom_mid.png`, `bloom_floor.png`, `bloom_front.png`, `bloom_hide.png`, `bloom_decals.png`, and the same for `bloom2` and `bloomBoss`; `props_pod.png`, `props_toadstool.png`, `props_pickups.png`; `fx_1.png` to `fx_5.png`; `air.png`; `run.png` for the sheathed run and `run-sword.png` for the drawn run). Send them in a zip. I cut them out, tile and scale the layers, and add them to the **No assets** build only, so the Classic art stays as it is. Anything you have not sent yet keeps its flat placeholder, so you can send them a place at a time.
