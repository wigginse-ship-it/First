# Shadow Road 2: art prompts

Paste **Part 1 (style bible)** at the top of every request, then one **Part 2** block. Generate one character or
asset per request so the style and scale stay locked. Keep the Corwin sheet attached as the style reference every time.

---

## Part 1: style bible (paste with every request)

```
You are producing 2D game art for a side-scrolling beat-'em-up called "Shadow Road 2". Match the attached reference
sheet of the hero Corwin exactly in style:

STYLE
- Dark-fantasy storybook look: painterly ink-and-watercolour texture rendered as chunky hand-pixelled sprites. Visible
  dry-brush edges, ragged torn cloth, soft grime. Not clean vector, not flat cartoon, not 3D, not photoreal.
- Muted, desaturated palette built from charcoal/black, steel and pewter greys, parchment white, warm leather browns and
  one deep moss green. Accent colours are rare and small (a red wound spark, a pale blue-white blade glint). Each
  character gets at most one accent colour.
- Lighting: soft, from upper left; dark under-shading; no hard black outlines, forms are separated by value instead.
- Fiction: a ruined fairy-tale world slowly overgrown by a living forest ("Bloomwild Vale"). Thorns, moss, old iron,
  glowing pollen, lanterns, brass clockwork touched by rot.

SPRITE RULES (the engine slices these automatically, so follow them exactly)
- Side view, character FACING RIGHT in every frame of every row, except where a row says otherwise.
- One consistent scale per character across all rows: same body size in every frame. The character's height in this
  sheet should be about [HEIGHT] px per frame.
- Flat, plain, single-colour paper background (#C8B8A0, no texture, no vignette, no ground line, no shadows). The slicer
  turns this colour transparent, so never use that colour inside the character.
- No cast shadows or ground shadows (the game draws its own).
- Frames in a row are evenly spaced with clear empty gaps between them. Nothing (weapon, cloak, slash trail, dust) may
  cross into the neighbouring frame. Draw motion trails and impact effects as SEPARATE effect rows, not baked in.
- Every frame in a row stands on the same invisible baseline, so the feet sit at the same height (except jumps and
  falls, where the body leaves the baseline).
- Each row has a small serif label above its left edge (e.g. "IDLE") and a thin rule under it. Keep labels and rules at
  least 20 px away from any sprite.
- Rows are in the order listed. Use exactly the frame counts given.
- Output one high-resolution image per sheet (at least 2048 px wide). No other text, borders, or decoration.

CONSISTENCY
- Same face, costume, proportions, colours and weapon in every frame. Animation frames should read as one smooth
  motion when played at 8 to 12 frames per second, with anticipation, a clear strike frame and a follow-through.
```

---

## Delivery format that works best

Corwin's current set shows it: one transparent PNG per action, 2560 x 1024, four columns by two rows of 640 x 512 cells,
eight frames in reading order, the same pivot (320, 466) at the feet in every cell, plus an `atlas.json` with `ms` per
frame, `loop` and `active` strike frames per action. Ask for that whenever the generator or pipeline can produce it
(small foes and effects can use smaller cells, but keep one cell size and pivot per character). The loose-sheet rules
above are the fallback.

---

## Part 2: assets (one block per request)

### A. Corwin: the missing animations
Reference: the existing Corwin sheet. Rapier-wielding dark knight in a ragged black cloak and plate over black leather.
HEIGHT 120 px.
```
Make a second sheet for Corwin, same costume and style as the reference, same scale. Rows:
1. AIR ATTACK LIGHT (4 frames): jump-slash, blade sweeping across; frame 3 is the strike.
2. AIR ATTACK COMBO FINISH (4 frames): spinning downward stab, tip pointing down and forward.
3. DIVING THRUST (4 frames): falling point-first, cloak streaming up behind him.
4. GET UP (4 frames): from lying on the ground to a ready stance, pushing off one hand.
5. GUARD (2 frames): blade raised across the body; then a brighter hit-block frame.
6. PARRY (3 frames): wrist-flick turning an incoming blow aside.
7. RIPOSTE (5 frames): counter lunge answering the parry, frame 4 the strike.
8. CHARGE (3 frames): crouched, blade drawn back, then a glint along the blade; two glint variants.
9. LUNGE (5 frames): long forward thrust, back leg extended, frame 3 the strike.
10. SPIN FLOURISH (6 frames): full pirouette with the blade held out, frame 2 to 5 the hitting arc.
11. RISING MOON (5 frames): crouch, then an upward slash that lifts him off the ground.
12. VICTORY / LEVEL-CLEAR POSE (3 frames): sheathe blade, cloak settling.
```

### B. Level 1 foes
For each foe give one sheet. Use the generic rows plus its attack rows. Frame counts are suggestions; a row with more
frames is fine, fewer is fine, but keep wind-up, strike and recovery readable. Each strike row must make its **strike
frames** unmistakable (extended limb or weapon). Write the strike frame numbers on the image margin is not needed: I
will pick them.

**Shared rows for every ground foe:** IDLE (4), WALK (6), WIND-UP (3: the telegraph before the attack), HURT (2),
DOWN (3: knocked down, lying), KO (4: collapse and fade-ready final pose).
**Shared rows for flyers:** IDLE/HOVER (4), WIND-UP (3), HURT (2), KO (4: falls out of the air).

```
FOE 1: BRIAR BANDIT. Human thief wrapped in thorny briars, ragged hood, rusted short sword. 62 px tall. Rows: shared
ground rows + SWING (4) + POUNCE (5: leaps at the hero, airborne frames).

FOE 2: THORN ARCHER. Gaunt human archer in a bark-and-leather cowl, a bow of bent briar. 62 px tall. Rows: shared ground
rows + SHOOT (4: draw, aim, release, lower).

FOE 3: THORNBOAR. Low, heavy boar covered in woody thorns and moss, glowing eyes. 52 px wide, 26 px tall at the
shoulder. Rows: shared ground rows + CHARGE (5: lowering head, dig-in, rush, rush, skid) + BITE (4).

FOE 4: JELLYBLOOM. A translucent pink-white jelly with a flower bud on top, wobbling. 28 px wide, 22 px tall. Rows:
IDLE (3), HOP (5: squash, launch, rise, fall, land), WIND-UP (3: squash and tremble), POUNCE (5), HURT (2), DOWN (2),
KO (4: bursts into petals).

FOE 5: MOSS SENTINEL. A stiff knight in mossy dented armour, pole-arm or heavy mace, slow, regimental. 60 px tall. Rows:
shared ground rows + SWING (4).

FOE 6: LANTERN DRONE. A brass clockwork drone with a glowing lantern body, tiny rotors, flying. 28 px wide. Shared flyer
rows + SHOOT (4: charges a lantern bolt, fires).

FOE 7: POLLEN PIXIE. A tiny winged sprite shedding glowing pollen. 24 px wide, 22 px tall. Shared flyer rows + SHOOT (4).

FOE 8: MOSSLING GOLEM. A hulking golem of stone slabs with moss and small flowers, one oversized fist. 48 px wide, 58 px
tall. Rows: shared ground rows + SWING (4) + SLAM (6: arms raised high, hold, slam into the ground).
```

### C. Boss: Old Mossback
```
BOSS: OLD MOSSBACK, "THE WALKING GROVE". A colossal ancient beast made of a mossy boulder-shell and an overgrown tree
on its back; roots for legs, a mouth full of splintered root-teeth; faint violet-green spores glow in the cracks. 192 px
wide, 96 px tall, so use a much bigger canvas for it. Rows: IDLE (4), WALK (6), ROAR (4), PHASE CHANGE (3: shudders as
the grove stirs), WIND-UP (3), HURT (2), DOWN/STAGGERED (3), BITE (4), SWEEP (6: a huge root arm sweeps across both
sides), ROLL (6: curls into a ball and rolls forward), ERUPT (6: slams roots into the ground, ground bursts), SUBMERGE
(6: sinks into the ground), EMERGE (5: bursts back up), KO (6: collapses, tree toppling).
```

### D. Effects (transparent-looking, drawn on the same flat paper colour)
Treat each effect as its own animation row, facing right, centred in its cell, with the same painterly style.
```
EFFECTS SHEET, rows (each about 96 px, brighter than the characters):
1. HIT SPARK (4) · 2. CRITICAL HIT SPARK (5, gold and white, bigger)
3. BLADE SLASH ARC (4) · 4. THRUST STREAK (4) · 5. SPIN RING OF SILVER (5)
6. DUST PUFF, running (4) · 7. LANDING DUST (5) · 8. DASH SPEED LINES (3)
9. BLOOD SPLATTER, small red (3) · 10. GROUND SHOCKWAVE RING, side-on (5) · 11. GROUND CRACK BURST (6)
12. SPORE PUFF from a toadstool (5) · 13. SPORE CLOUD loop, soft purple-pink, 160 px wide (6)
14. SHRINK FLASH, a shimmer when spores take hold (4)
15. PROJECTILES, looping 2-3 frames each: arrow · lantern bolt · pollen mote
16. LOOT, looping: shard (teal crystal, 4) · sigil (rose star, 4) · heart (3)
17. BREAKABLE POD: whole (1), cracking (1), bursting (4)
18. TOADSTOOL: idle (3), puffing (4), spent (1)
```

### E. Backgrounds (parallax layers)
The game's view is 640x360 units; draw at 2x (1280x720). The floor starts 238 units (476 px) from the top, so the
street's far edge sits at y=476 of 720. Layers must tile seamlessly left-to-right and must NOT include any characters.
```
BLOOMWILD VALE: THE ROAD IN. Four separate transparent-background PNG layers, each 2560x720 and horizontally tileable:
sky (dusk violet, drifting cloud wisps), far (silhouetted giant tree trunks and hills in haze), mid (ruined archway,
leaning lamp posts, hanging vines), near (foreground leaves and thorn tendrils at the very top and bottom edges only).
Plus a STREET strip: the cobbled road and verge, 2560x244, tileable, from y=476 to the bottom of the view, with
slightly lighter lane texture so depth reads.

BLOOMWILD VALE: THE THORNWOOD HOLLOW. Same four layers plus street, darker and denser, glowing toadstool clusters in
the mid layer, violet spore light, thick roots overhead.

BLOOMWILD VALE: THE SUNKEN GROVE (boss arena). Same layers, a flooded clearing: still dark water mirroring a huge
gnarled root-tree, drifting spores, a single shaft of cold light. Keep the street strip as shallow water and
stepping-stones so the arena reads clearly.
```

### F. Optional UI
```
UI SET in the same dark gilded style: HP bar frame, boss bar frame with two notches at 34% and 67%, shard and sigil
icons, a weapon card frame, a "GO" arrow (right-pointing, gold), and a title logo "SHADOW ROAD 2" in a decorative
serif with a thorn motif.
```

---

## How to hand it back

Send each finished sheet as an image and tell me its name and what each row is. I will cut it with
`tools/slice_sheet.py`, wire it into `js/art.js`, and mark the strike frames for each attack. If the generator drifts in
style or scale between sheets, regenerate that sheet with the Corwin sheet attached again.
