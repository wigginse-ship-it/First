# Old Mossback v2 — animation prompt (for ChatGPT image generation)

Reference: the three-design sheet you attached (spring / autumn / blight). This document says how that design maps onto the boss the game already has, then gives the prompts for every frame the game needs. **Send the reference image with every prompt.** Generate the Phase 1 set first; it becomes the master for Phases 2 and 3.

## 1. How the new design maps onto the game

| Design | Game phase | Boss HP | What changes in the game |
|---|---|---|---|
| Left: green canopy, pink blossoms, mossy shell, green gem, calm eye | **Phase 1** (100–67%) | calm, patient | base set |
| Middle: orange maple canopy, falling leaves, amber gem, glowing shell spikes, open mouth | **Phase 2** (67–34%) | angrier, faster, spits more | the Phase-2 aura (amber) is now painted into the body |
| Right: violet wisteria canopy, huge purple spikes, violet gem, mouth open and snarling | **Phase 3** (34–0%) | desperate, fastest | the Phase-3 aura (violet) is now painted into the body |

- Today the game uses ONE body and tints it per phase. With this design every phase is a different painting, so we need **three full sets of the same animations**, drawn on identical poses and identical frame counts. Phases 2 and 3 are re-paints of the Phase 1 poses, not new choreography.
- **The glowing diamond on the shell is his "sac".** The throat sac of the old art is gone. When he breathes in (inflate), the diamond brightens and pulses from dim to blazing and his chest swells; on the breath out (blow / spit / roar) it flares then drops back. This is the tell the player reads. The diamond is also the weak point: it cracks and goes dark on the "broken shell" frames.
- **The obelisk with the rune** stays on his back beside the trunk. The rune glows in the phase colour.
- **Broken parts** (the game already swaps these in as he takes damage): the **horn** (snapped), the **tree canopy** (thinned, half the leaves gone, bare branches) and the **shell/gem** (cracked, gem dark). Each is 2 frames per phase.
- **Facing:** the game's existing Mossback sheets face **LEFT**; your reference faces right. Draw every frame facing **left** (or tell me and I will mirror them on import).
- **Size:** keep the same overall silhouette footprint as the old art so the arena, hit boxes and camera need no changes: about 560 px wide, body from the feet up to the top of the canopy about 480 px, inside the cell. The canopy can lean and bob but must not leave the cell.

## 2. Technical spec (same as the existing boss sheets)

- Cell **640 × 512**, 4 columns, row-major, transparent background, PNG.
- **Pivot (320, 481)**: the ground contact point under the middle of his body. His feet sit on y = 481 and stay there in every frame except airborne ones (leap, roll).
- 18 fps. Pixel-art-leaning painterly style exactly like the reference: crisp 1-px dark-warm outlines, 3–4 value shading, light from the upper left, soft rim light, no blur, no gradient washes, no drop shadow (the game draws the shadow).
- **No background, no ground, no text, no extra characters.** Effects that the game already draws in code or from its effect sheets (gale wind, seeds, water waves, roots, dust, sparks) are NOT painted into his frames.
- One sheet per clip per phase, named `moss_p1_<clip>.png`, `moss_p2_<clip>.png`, `moss_p3_<clip>.png`.
- **Consistency rules for every frame:** same character proportions, same tree trunk twist, same obelisk position, same gem size and position (shell, centre), same leg/claw design as the reference. The canopy shape follows the phase (round blossom / layered maple / drooping wisteria). Only the pose changes between frames. Animate secondary motion: the canopy sways one beat behind the body, leaves fall in Phase 2, wisteria clusters swing in Phase 3, spikes and crystals stay rigid.

## 3. Master prompt (paste first, with the reference attached)

> Use the attached reference sheet as the exact character design. This is **Old Mossback**, an ancient walking-grove tortoise boss for a side-view 2D beat-'em-up. Draw **Phase 1 (the left design: green canopy with pink blossoms, mossy shell, green gem)**. Side view, facing LEFT, flat orthographic, no perspective. Painterly pixel-art look matching the reference: crisp dark outlines, 3–4 value shading, light from upper left. Transparent background, no ground, no shadow, no text. Produce an animation **sprite sheet of N frames, 4 columns, each cell exactly 640 × 512, row-major**, the figure's ground contact point at the bottom centre (320, 481) of every cell, the figure the same size in every cell, never cropped. Animation: **<CLIP DESCRIPTION>**. Keep the character identical across frames; only the pose changes.

For Phases 2 and 3, attach the reference and the finished Phase 1 sheet for that clip and use:

> Re-paint the attached Phase 1 animation sheet as **Phase 2 (the middle design)** / **Phase 3 (the right design)** from the reference. **Keep every pose, frame count, cell layout and pivot identical to the Phase 1 sheet.** Change only the design: canopy, shell, spikes, gem colour, head and eye as in the reference, and (Phase 2) a few falling leaves / (Phase 3) swinging wisteria clusters and a violet glow in the gem. Phase 2 and 3 keep the mouth slightly open and snarling in every pose, including idle.

## 4. Clip list (all three phases; frame counts must match across phases)

Loops are marked **(loop)**: the last frame flows into the first.

### Movement and reactions
1. **idle** — 10 frames (loop). Slow breathing: chest rises, canopy sways gently, gem pulses softly, head bobs a little, one claw shifts.
2. **walk** — 12 frames (loop). Heavy, deliberate four-legged plod, shell rocking slightly, head low and forward, tail swaying, canopy lagging a beat behind.
3. **turn** — 6 frames. Plants his legs, swings head and body around 180° (half-turn through three-quarter view) and ends facing the opposite way. Draw start facing left, end facing right.
4. **hurt** — 2 frames. Flinch: head snaps back, body squashes, canopy shakes, gem flickers white.
5. **stagger** — 6 frames. Big hit: rears back on his hind legs, nearly tips, slams down, shakes his head.
6. **down** — 5 frames. Knocked off balance, legs flailing, ends flat on his belly, head down, legs splayed.
7. **tired** — 6 frames (loop). Exhausted after an attack: belly low, head hanging, heavy breathing, gem dim, canopy drooping.
8. **trip** — 6 frames. Stumbles forward, front legs buckle, chin hits the ground, rights himself.
9. **ko** — 9 frames. Death: bellows, collapses, shell cracks, gem goes dark, canopy droops and the last leaves fall; final frame is the held corpse pose (canopy bare in Phase 2/3, flowers wilted in Phase 1).

### Boss moments
10. **roar** — 6 frames. Intro and Bellow: rears up, chest swells, head back, full roar, shell shakes, canopy shudders, snaps back down.
11. **phase** — 5 frames. Phase-change convulsion: hunched, gem flares blinding white-gold then settles into the NEW phase colour, canopy shakes and transforms. (Phase 1's `phase` ends as the Phase 2 look, Phase 2's as the Phase 3 look; Phase 3 = a final furious shudder.)
12. **enrage** — 6 frames (loop). Pawing the ground, head lowered, snorting, gem pulsing fast, spikes flaring. Phase 2 and 3 only (Phase 1 reuses idle).

### Attacks
13. **wind** — 4 frames. Generic wind-up for his physical attacks: weight shifts back, head draws back, claws lift.
14. **bite** — 6 frames. Lunging snap: head thrusts out, jaws wide, snaps shut, head recoils.
15. **sweep** — 9 frames. Heavy claw swipe: rears slightly, sweeps one front leg in a low wide arc across the ground in front of him, follows through, plants it.
16. **stomp** — 6 frames. Lifts a front leg high, slams it down hard, shell bounces, canopy whips.
17. **tailspin** — 6 frames. Spins his body so the spiked tail whips round in a wide arc at ground level, ends facing the same way.
18. **charge** — 8 frames (loop). Head down, driving forward at speed, legs a blur, canopy streaming back.
19. **roll** — 8 frames (loop). Pulls into the shell and rolls (viewed side-on); only the spiked shell, a flash of leg and the tree spinning with it. The tree should stay readable, rotating with the shell.
20. **leap** — **NEW**, 8 frames. Crushing Leap: crouches low, coils, launches straight up (legs tucked), apex frame with legs spread, then falls, lands hard with legs splayed and shell slamming down. Frames 1–2 crouch, 3–4 rising, 5 apex, 6 falling, 7 impact, 8 recover.
21. **erupt** — 9 frames. Slams both front claws down, ground bursts; he pushes his body up on his arms, roars skyward, settles.
22. **submerge** — 8 frames. Sinks into the water: lowers his body, water closes over his shell until only the canopy shows. (Draw him sinking straight down; the game draws the water line.)
23. **emerge** — 8 frames. The reverse: canopy rises, shell breaks the surface, he heaves up and shakes himself.

### Breath attacks (the gem is the "sac")
24. **inflate** — 6 frames. Breathe in: chest and throat swell, head lifts, the gem brightens from dim to blinding, canopy pulled slightly back by the draw of air. Last frame: fully swollen, gem at full glow, held ready.
25. **blow** — 6 frames. Gale: exhales a long breath, head forward and low, mouth open, chest deflating, gem flaring then dimming, canopy blown forward.
26. **spit** — 6 frames. Seed volley: from the inflated pose he lurches forward and spits out repeatedly, head jerking with each spit, mouth open wide.
27. **bellow** — reuses **roar** after **inflate** (no new art). Make sure `roar` frame 1 starts from the inflate pose or a neutral stance so the cut is clean.

### Breaking parts (2 frames each, replaces the matching region when damaged)
28. **broken_horn** — 2 frames of **idle** pose: one horn snapped to a jagged stub, splinters; second frame same with a small blink.
29. **broken_tree** — canopy thinned to half, bare branches, a few leaves left, a snapped limb.
30. **broken_shell** — gem cracked with a spiderweb of fractures and dull light, shell plates chipped.
(If it is easier, draw these as full-body idle frames with the damage; I will composite or swap.)

### Effects sheets I do NOT need redrawn
gale, gale_tell, seed, seed_burst, roots, root_tell, roll_trail, leaves, sac_glow, auras, ground_crack, steam, water_wave, root_hazard, break, icons, hit_sparks, death. I will recolour the sac glow and auras in code to the gem colours: green `#6FE8A8`, amber `#FFB030`, violet `#D070FF`.

## 5. Delivery order (so I can wire it up in stages)
1. Phase 1: idle, walk, hurt, roar, phase, inflate, blow, spit, bite, sweep, stomp, ko (playable base).
2. Phase 1: the rest.
3. Phases 2 and 3: same order.
Send each phase as a separate zip; I will import the whole phase at once and swap the set when he passes 67% and 34% HP.

## 6. Checklist before you send a sheet
- Same cell size, pivot and facing in every frame; feet on the same line.
- Frame count matches the table; phases 2 and 3 match phase 1 exactly.
- Nothing painted outside the 640 × 512 cell; transparent background.
- Gem in the same spot, same size, in all frames (it glows, it doesn't move) except broken_shell.
- Tree trunk joins the shell at the same point in all frames; canopy and obelisk do not float away from the body.
