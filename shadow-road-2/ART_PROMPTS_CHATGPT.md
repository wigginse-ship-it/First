# Shadow Road 2: prompts for ChatGPT image generation (Part 3)

What is missing for Corwin, written to get the best out of ChatGPT's image generator:

- **A. Unarmed fighting.** Every move of SR1's *Fists* combo tree: punches, kicks, palms, knees.
- **B. Dodge attacks.** The attacks thrown out of a dodge (not the same as dash attacks, see below).
- **C. Air attacks.** Unarmed and rapier.
- **D. Dash attacks.** The attacks thrown off a run. They are listed so nobody mixes them up with B.
- **E. The combo rules**, so the frames chain the way SR1 chains them.

This file replaces nothing: `ART_PROMPTS.md` Parts 1 and 2 still cover foes, boss, effects and backgrounds.
Nothing here is art. These are instructions for you to run in ChatGPT.

---

## 0. How to talk to ChatGPT's image generator (read once)

What it does well: following a long, concrete description of ONE picture; matching a reference image; editing the image it just made.
What it does badly: exact pixel grids, exact frame counts, keeping a character identical across separate chats, long lists of "don't".
So the prompts below are built around that:

1. **One chat per character, one request per action.** Do not ask for 20 actions in one go. Keep the chat going so the model can see its earlier sheets.
2. **Attach references every time you start a sheet:** the Corwin idle sheet (`idle.png`) and one finished action sheet (`light.png`). Say "image 1 is the character, image 2 is the animation style". Attached pictures hold the character far better than words do.
3. **Ask for 8 frames in a 4 x 2 grid on a landscape canvas (1536 x 1024).** That is the delivery format the engine already reads. It will not be pixel-exact; the importer re-cuts it, so the rule is only "equal cells, one figure per cell, nothing crossing a cell edge".
4. **Describe each frame as a pose in plain words** (which foot is forward, where each hand is, where the head looks). "Frame 3: contact" tells it little; "frame 3: rear fist fully extended at shoulder height, arm straight, torso twisted, front foot planted" tells it a lot.
5. **Say what you want, not what you don't.** "Flat plain background, one colour" works better than "no shadows, no gradients, no ground, no text...". The short list of exclusions in the block below is kept to the ones that matter.
6. **Do a pose test first.** Ask for the one key frame (the contact frame) alone, full size. If that frame is right, the sheet usually is. Fixing a pose is cheaper than fixing eight.
7. **Correct by editing, not by re-rolling.** Reply "Same image, but change frame 5: ..." (see the correction prompts at the end). Re-rolling from scratch loses the parts that were right.
8. **If it keeps merging frames, ask for one ROW of 4 instead** and join two rows yourself. Four figures in a strip is much more reliable than eight in a grid.
9. **Background:** ask for a flat single colour (`#C8B8A0`, the colour the slicer already knows). If ChatGPT offers a transparent PNG, take it; either works with the tools.
10. **Hand back** the PNG plus, if you have it, the per-frame timings; otherwise the engine uses the suggested times below.

---

## 1. The lock block (paste at the top of EVERY request)

```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin. Image 2 is a
finished sheet of his, showing the exact drawing style, size and layout I want. Match both.

THE CHARACTER (identical in every frame)
Corwin: a lean young swordsman seen in strict side profile, facing RIGHT. Wavy dark-brown hair to the nape, short
stubble, white lace cravat. Dark quilted leather jerkin with a scale-like pattern, brown belt, dark trousers, silver
segmented plate guard on the arm and shoulder, silver knee guards, brown boots. A long, ragged, charcoal-grey cloak with
feathered torn edges streams behind him and follows his motion with a little delay. His thin rapier is [SHEATHED at his
left hip, hilt toward the front | DRAWN in his right hand].

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather
palette, soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
proportions and same colours in every frame.

THE SHEET
A landscape canvas, 1536 x 1024, divided into an invisible grid of 4 columns x 2 rows of equal cells (8 frames, read
left to right, top row then bottom row). One figure per cell, centred horizontally, and the soles of his feet on one
shared line near the bottom of every cell (about 7% above the cell's bottom edge), the same in every frame. The figure
is the same size in every cell. Nothing (blade, cloak, fist, kick) may cross into a neighbouring cell. Plain, flat,
single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
When a move launches him off the ground, the body leaves the shared line but the other frames stay on it.

THE ANIMATION
The frames are consecutive moments of one move, played at about 12 frames per second: a clear wind-up (anticipation),
one or two fast frames of extension, one frame of contact where the blow lands, then follow-through and a return toward
the ready stance. Motion is drawn in the limbs and cloak, never as speed lines or trails (effects are drawn separately).
```

Fill the one bracket: use SHEATHED for the unarmed sheets in A, DRAWN for the rapier sheets in B, C and D.

---

## 2. The ready stance every frame starts and ends in

Every sheet below starts from, and (except launches and finishers) returns to, the same ready stance, so any move can
follow any other in a combo without a jump:

- **Unarmed ready:** a boxer's guard. Knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind.
- **Rapier ready:** side-on fencer's guard, rapier arm half extended with the point forward and low, off hand raised behind, knees bent.

Put this sentence in every request: *"Frame 1 and frame 8 are both close to the ready stance described, so the moves chain together."*

---

## 3. A. Unarmed moves (sword sheathed)

The names, order and numbers are SR1's Fists tree. `ms` is a suggested per-frame time; the strike frames are marked **HIT**.
Request one sheet per row. Replace `[SHEATHED...]` with SHEATHED. Each request = lock block + the block below.

How to read a row: **Request** is the text to paste after the lock block. **Timing** is for you to keep; do not paste it.

### A1. Jab (Attack) · 6 frames
```
ACTION: a quick straight jab with the lead (left) fist. Eight cells, but only the first six hold a frame; leave cells 7
and 8 empty. Frames:
1 ready stance.
2 shoulders drop a little, lead fist pulled back to the ribs, weight shifts onto the front foot.
3 the lead arm snaps out, fist at shoulder height, arm almost straight, rear fist guards the chin.
4 contact: the arm fully straight, fist at the furthest point, torso leaning in, front knee bent.
5 the fist snaps back to the cheek, weight starting to return.
6 back in the ready stance.
```
Timing: 40 · 45 · 40 · 60 (HIT) · 55 · 60. Used for Attack and the second Attack.

### A2. Cross (second Attack) · 6 frames
Same as A1 but with the REAR fist: frame 2 rear shoulder and hip rotate back, 3 hip and shoulder rotate forward, the rear fist drives out, the back heel lifts; 4 contact (arm straight, whole body turned toward the target); 5 recoil; 6 ready.
Timing: 45 · 45 · 40 · 65 (HIT) · 55 · 60.

### A3. Hook (Attack x3) · 6 frames
Lead-hand hook: 1 ready; 2 lead elbow raised to shoulder height, fist cocked beside the ear, knees bend; 3 body turns through, elbow leading; 4 contact: the fist sweeping in a horizontal arc in front of the face, arm bent at the elbow, chest turned square to the camera's right; 5 overswing, weight on the front foot; 6 recover.
Timing: 55 · 50 · 45 · 75 (HIT) · 70 · 70.

### A4. Roundhouse (Attack x4) · 8 frames
A spinning back kick: 1 ready; 2 he turns his back toward the target, head still looking over the shoulder; 3 the back to the target, kicking leg lifting, knee high; 4 the leg whips round at hip height, torso leaning away; 5 contact: the leg fully extended at the target, heel first; 6 he keeps turning, leg still high; 7 the leg comes down, weight settles; 8 ready.
Timing: 70 · 70 · 60 · 45 · 70 (HIT) · 60 · 70 · 70.

### A5. Crescent Backfist (Heavy) · 8 frames
A stepping spin that lands the back of the fist twice: 1 ready; 2 coil: weight sinks onto the back leg, lead fist cocked across the chest; 3 a long step forward, body starting to turn; 4 half-turn, back to the target, arm tucked; 5 the arm whips out, back of the fist leading, first hit; 6 the arm sweeps past, still turning, second hit (keep it nearly the same pose as 5); 7 the turn completes, he faces the target again, feet planted; 8 ready.
Timing: 80 · 60 · 55 · 50 · 65 (HIT) · 65 (HIT) · 75 · 80.

### A6. Reeling Palms (Heavy, Heavy) · 8 frames
Two palm strikes that drag the foe in: 1 ready; 2 lead palm pulled to the chest; 3 lead palm driven out, fingers up, arm straight; 4 contact: the palm at full extension, rear hand drawn back; 5 the lead hand hauls back as the rear palm drives out; 6 contact: rear palm at full extension, the lead hand at the hip; 7 both hands draw in toward the chest; 8 ready.
Timing: 55 · 45 · 55 · 70 (HIT) · 55 · 70 (HIT) · 60 · 60.

### A7. Dragon's Wake (Heavy x3) · 8 frames
A storm of palms, then a double burst: 1 ready; 2 both palms drawn back at the hips, knees bent; 3 left palm thrust out, right drawn back; 4 right palm thrust out, left drawn back (a mirror of 3); 5 left palm out again, the body a little higher on his toes; 6 right palm out again, one heel lifted; 7 both palms drawn to the chest, crouched, coiling; 8 both palms thrust out together at chest height, arms straight, body fully extended: the burst.
Timing: 60 · 60 · 50 · 50 · 50 · 50 · 90 · 120 (HIT, the burst). Frames 3 to 6 loop while the storm runs.

### A8. Lifting Knee (after Reeling Palms: Heavy, Heavy, Attack) · 6 frames
1 ready, both hands low in front as if holding someone; 2 hands pull down and in; 3 the rear knee drives up and forward to chest height, torso leaning back a little; 4 contact: the knee at the top, foot tucked, whole body rising, the heel of the planted foot lifting; 5 he rises into the air a few pixels, knee still high; 6 settles back, foot coming down.
Timing: 60 · 50 · 60 · 80 (HIT) · 70 · 80.

### A9. Shoulder Bash (Attack, Heavy) · 6 frames
1 ready; 2 crouch, lead shoulder dropped, both fists clenched at the belt; 3 a driving step, the shoulder leading, head down behind it; 4 contact: the whole body lunging forward, shoulder at the target, back leg straight and pushing; 5 the lunge carries on a little, torso still low; 6 straightening up into the ready stance.
Timing: 60 · 50 · 55 · 90 (HIT) · 80 · 70.

### A10. Whirlwind Kick (Attack, Attack, Heavy) · 8 frames
A spinning kick that goes all the way round and hits on both sides: 1 ready; 2 a small hop off the back foot, turning; 3 airborne, rotating, the kicking leg starting to rise; 4 airborne, facing away from the target, the leg out straight; 5 airborne, facing the target again, the leg still out (a second hit); 6 airborne, the leg lower; 7 he lands with knees bent; 8 ready.
Timing: 60 · 60 · 55 · 70 (HIT) · 70 (HIT) · 60 · 70 · 70. (Frames 3 to 6 are in the air, so their feet are above the shared line.)

### A11. Sky Hammer (Heavy, Attack) · 8 frames
A leaping overhead double-fist smash: 1 ready; 2 knees bend deeply, both fists clasped behind the head; 3 he leaps, both fists clasped high; 4 the top of the jump, fists above the head, back arched; 5 the fists swing down; 6 contact: both fists clasped, arms straight down in front, body bent forward, still in the air; 7 he lands crouched, fists low; 8 rises to ready.
Timing: 80 · 70 · 70 · 70 · 50 · 80 (HIT) · 90 · 90.

### A12. Rising Fist (hold Attack) · 8 frames
A rising uppercut that lifts him off the ground: 1 ready; 2 he sinks into a deep crouch, rear fist low by the knee; 3 coiled as low as he goes, the weight on the back leg; 4 he drives upward, the fist travelling up the line of his body; 5 contact: the fist at head height, arm straight up and slightly forward, body leaving the ground; 6 at the top of the rise, fist at full extension above his head, feet well off the line; 7 falling, arm still up; 8 lands in a crouch, then the ready stance.
Timing: 90 · 90 · 90 · 55 · 70 (HIT) · 80 · 70 · 90. (Frames 5 to 7 leave the shared line.)

---

## 4. B. Dodge attacks (an attack pressed during or just after a dodge)

A **dodge attack** starts from the dodge roll (he is low, moving fast, still inside the dodge's invulnerability) and is
SR1's `R` move (Attack) and `RH` move (Heavy). It is NOT the dash attack (section 6): the dodge attack begins from a
crouch low to the ground, the dash attack from a full run upright.

For every sheet in this section, tell ChatGPT: *"Frame 1 is the last moment of a dodge: he is crouched low, leaning forward, one hand brushing the ground, as if he has just slid or rolled into position."*

### B1. Slipping Cross (unarmed, Attack out of a dodge) · 6 frames
1 low crouched slide, leaning forward; 2 he stays low and drives off the back foot; 3 the rear fist cocks beside the hip; 4 contact: a long rear-hand punch, arm fully straight, body stretched forward and low, front knee bent; 5 the arm stays out, body rising slightly; 6 straightens up into the ready stance.
Timing: 55 · 50 · 55 · 85 (HIT) · 75 · 70.

### B2. Flying Side Kick (unarmed, Heavy out of a dodge) · 8 frames
1 low crouched; 2 he springs, leaving the ground, the back knee tucking; 3 airborne, body tilting back, the lead leg drawing up; 4 airborne, the lead heel driven out flat at chest height, the body horizontal, the arms out for balance; 5 contact: the leg at full extension, toes pointed back, flat; 6 still flying, leg slowly bending; 7 coming down, the leg lowering; 8 lands in a crouch.
Timing: 60 · 55 · 60 · 60 · 85 (HIT) · 70 · 70 · 90. (Frames 2 to 7 leave the shared line.)

### B3. Low Lunge (rapier, Attack out of a dodge) · 6 frames
The rapier is DRAWN. 1 low crouched slide, rapier hand trailing; 2 he stays low and pulls the arm back; 3 the back leg pushes, the point comes forward; 4 contact: a very long, very low lunge, the front knee deeply bent, the back leg straight, the rapier arm fully extended just above the ground, the torso almost parallel to it; 5 the thrust holds, the cloak billows forward; 6 he recovers to the fencer's guard.
Timing: 55 · 50 · 55 · 85 (HIT) · 70 · 80. It covers a lot of ground (he runs on past the foe).

---

## 5. C. Air attacks

In the air his feet are off the shared line; show that by drawing the whole body higher in the cell, but keep the figure the same size. Include one sentence in each request: *"He is in mid-air throughout: no ground, nothing beneath his feet."*

### C1. Unarmed Air Jab (Attack in the air) · 6 frames
1 airborne, tucked, knees up; 2 lead fist drawn back; 3 jab thrown, arm out; 4 contact: arm straight; 5 recoil; 6 tucked again, falling.
Timing: 50 · 50 · 40 · 60 (HIT) · 60 · 60.

### C2. Unarmed Air Kick (Attack, Attack in the air) · 6 frames
1 airborne, tucked; 2 the lead knee rises to the chest; 3 the leg snaps out; 4 contact: the leg at full extension at chest height, heel leading, torso leaning back; 5 the leg retracts; 6 tucked, falling.
Timing: 50 · 50 · 40 · 65 (HIT) · 60 · 60.

### C3. Air Spike (Attack x3 in the air) · 6 frames
A downward strike that drives the foe to the ground: 1 airborne, both fists raised overhead; 2 body arching back; 3 he swings both fists, whole body folding forward; 4 contact: the clasped fists pointing straight down, head down, legs trailing behind and above; 5 the follow-through; 6 falling, arms loose.
Timing: 70 · 60 · 50 · 80 (HIT) · 70 · 70.

### C4. Tornado Kick (Heavy in the air) · 8 frames
A spinning hook kick: 1 airborne, tucked; 2 starts to rotate, the leg lifting; 3 back to the target, the leg whipping round, head turned over the shoulder; 4 the leg out flat at head height, heel first; 5 contact: the leg at full extension, body horizontal; 6 still rotating, leg lowering; 7 facing the target again, knees tucked; 8 falling, legs ready for landing.
Timing: 55 · 55 · 55 · 55 · 85 (HIT) · 60 · 60 · 70.

### C5. Superman Punch (Attack in a running jump) · 6 frames
1 airborne from a run, leaning forward; 2 a bound, the rear fist cocked; 3 he stretches out flat, face-down in the air, the rear arm punching forward, the legs straight behind; 4 contact: the whole body horizontal, one fist at the end of an outstretched arm, the other tucked, the legs together; 5 the flight carries on, the arm still out; 6 landing, the knees bending.
Timing: 55 · 55 · 55 · 90 (HIT) · 70 · 80.

### C6. Rapier Air Slash 2 (Attack, Attack in the air) · 6 frames
The rapier is DRAWN. This is the second air slash (the first already exists, the sheet called `air_light`). 1 airborne, point forward; 2 the blade drawn back across the body; 3 a diagonal slash sweeping from high to low; 4 contact: the blade at the end of the sweep, the arm straight, the body turned; 5 follow-through, the blade low; 6 falling in guard.
Timing: 55 · 55 · 45 · 70 (HIT) · 65 · 65.

### C7. Falling Petal (rapier, Heavy in the air) · 8 frames
A pirouette in mid-air with the point spiralling down: 1 airborne, rapier raised; 2 he starts to spin, the blade out at hip height; 3 the spin, the blade level, the cloak flaring wide; 4 the blade drawn down, pointing at a diagonal; 5 the spin, the blade pointing steeply down; 6 contact: the point straight down, the body vertical, cloak spiralling; 7 the spin slows, the blade lowering; 8 falling, ready to land.
Timing: 55 · 55 · 60 · 60 · 60 · 80 (HIT) · 70 · 70.

---

## 6. D. Dash attacks (attack while RUNNING) · optional, for contrast

Do **not** confuse these with section 4. A dash attack starts from an upright run with the body leaning forward; no
crouch, no dodge. They are SR1's `D` (Attack off the run) and `DX` (Heavy off the run).

- **D1 Running Haymaker** (unarmed, 6 frames): 1 mid-run; 2 the fist raised high above the head; 3 held at the top, body leaning back; 4 contact: a short overhand down and forward, body pitching forward behind it; 5 the fist low, still running; 6 slowing to ready. Timing 50 · 60 · 70 · 90 (HIT) · 70 · 70.
- **D2 Charging Front Kick** (unarmed, 6 frames): 1 mid-run; 2 a long stride; 3 the lead knee rises; 4 contact: the heel driven straight out at belly height, leaning back, still moving; 5 the leg lowers; 6 settles. Timing 50 · 50 · 60 · 85 (HIT) · 70 · 70.
- **D3 Backspin Flèche** (rapier, 8 frames): a spin into a long thrust: 1 mid-run, the point forward; 2 the body winds back, the blade swung behind; 3 a full spin, back to the target; 4 the spin completing, the rapier arm swinging round; 5 contact: a flèche, the whole body horizontal and flying, the point at full extension; 6 the point still out, the body descending; 7 landing in a lunge; 8 recovers to guard. Timing 55 · 55 · 55 · 55 · 90 (HIT) · 70 · 70 · 80.
- **D4 Rushing Cut** (rapier, 6 frames): a long high-to-low cut on the run: 1 mid-run; 2 the blade lifted high behind the head; 3 the blade at the top, the body leaning back; 4 contact: the blade slashing down and forward, the body pitched forward; 5 low follow-through; 6 recovery. Timing 50 · 60 · 70 · 90 (HIT) · 70 · 70.

---

## 7. E. How SR1 chains the moves (so the frames can be drawn to chain)

The engine runs these rules (taken from SR1's `game.js`, now also in SR2):

- Each move is a row above. A move can be followed by one more press. **From 30% of a move onward, the next Attack or Heavy press is remembered and fires the moment the move ends.** A press before 30% is ignored.
- **A dodge pressed after 40% of a move cancels its recovery** (so the last frames can be skipped; only the first four frames of a move need to look clean).
- A press made after the move ends but within about 0.4 s continues the chain; later than that, the chain starts over.
- **Hold Attack** (about 0.2 s) turns the first jab into the launcher (Rising Fist / Rising Moon).
- Off a run: Attack = D (haymaker / backspin flèche), Heavy = DX. Out of a dodge: Attack = R, Heavy = RH (unarmed only). In the air: Attack three times = A, AA, AAA; Heavy = JH; Attack in a running jump = DA.

The chain tree, unarmed (keys: L Attack, H Heavy; each step = the next press):

```
L   Jab
 L   Cross
  L   Hook
   L   Roundhouse
  H   Whirlwind Kick (LLH)
 H   Shoulder Bash (LH)
H   Crescent Backfist
 H   Reeling Palms
  H   Dragon's Wake
  L   Lifting Knee
 L   Sky Hammer (HL)
hold L   Rising Fist
```

The rapier tree is the one already in the game (`L LL LLL Flèche, LLLL Flourish, LLH Thousand Needles, H Lunge, HH Balestra, HHH Starfall Flurry, LH Crescent Flick, HL Moulinet, hold-Attack Rising Moon`).

Every sheet must therefore start from and end near the ready stance (section 2); the finishers (Roundhouse, Dragon's Wake, Rising Fist, Sky Hammer) may end in a different pose that eases back to the ready stance by the last frame.

---

## 8. Correction prompts (paste the one that matches the problem, with the image attached)

**Drifting size or feet:**
```
Same image, same poses. But Corwin's size and foot position drift between cells. Redraw so he is exactly the same height
in all 8 cells and the soles of his boots touch one horizontal line in every cell (except the airborne frames, which
stay higher). Change nothing else.
```
**Costume or face changed:**
```
Same image, but frames [N] don't look like image 1. Redraw only those frames so the hair, cravat, jerkin, silver
shoulder and arm guards, knee guards, boots and cloak match image 1 exactly. Keep every pose as it is.
```
**Frames overlap or touch:**
```
Same image, but the figures in cells [N] and [N+1] cross into each other. Redraw the sheet with clear empty space
between all 8 cells, shrinking the figures a little if that is the only way. Same poses, same order.
```
**Wrong pose in one frame:**
```
Same image. Redraw only frame [N]. It should show: [one sentence of the pose]. Keep the other 7 frames untouched.
```
**Background is not flat:**
```
Same image, but fill everything that is not Corwin with one flat colour, #C8B8A0. Remove the ground, the shadows and
the gradient. Nothing else changes.
```
**Looks smoothed or "painted" instead of pixel art:**
```
Same image, but render it as chunky hand-pixelled sprites with dry-brush texture, like image 2. No smooth gradients,
no airbrushing, no outlines. Keep every pose.
```
**The motion doesn't read (poses too alike):**
```
Same image, but exaggerate the difference between frames. Frame 1 and 2 are the wind-up and should be clearly smaller
and coiled; the contact frame should be the furthest, most extended pose; the last frames should relax. Same style.
```

---

## 9. What I will do when the sheets arrive

- Cut each PNG with the importer (`tools/import_corwin_kit.py`, extended for the new files), check every frame's feet row, and print a report of any frame that is off the shared line.
- Bind them: unarmed sheets to the Fists tree above, B1/B2 to dodge attacks, C1 to C7 to the air attacks, D1 to D4 to the run attacks, and show anything not yet bound in the F2 preview.
- Use the ms in each Timing line unless a `Corwin.json` with real timings comes with them.
