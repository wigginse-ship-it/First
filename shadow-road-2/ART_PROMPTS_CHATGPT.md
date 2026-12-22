# Shadow Road 2: prompts for ChatGPT image generation (Part 3)

What is missing for Corwin, written to get the best out of ChatGPT's image generator:

- **A. Unarmed fighting.** Every move of SR1's *Fists* combo tree: punches, kicks, palms, knees.
- **B. Dodge attacks.** The attacks thrown out of a dodge (not the same as dash attacks, see below).
- **C. Air attacks.** Unarmed and rapier.
- **D. Dash attacks.** The attacks thrown off a run. They are listed so nobody mixes them up with B.
- **E. The combo rules**, so the frames chain the way SR1 chains them.
- **F. A better walk cycle**, from SR1's own frames (reference images in `art/reference/sr1-walk/`).
- **G. More sword combos**, starting with the light-attack chain.

This file replaces nothing: `ART_PROMPTS.md` Parts 1 and 2 still cover foes, boss, effects and backgrounds.
Nothing here is art. These are instructions for you to run in ChatGPT.

---

## 0. How to talk to ChatGPT's image generator (read once)

What it does well: following a long, concrete description of ONE picture; matching a reference image; editing the image it just made.
What it does badly: exact pixel grids, exact frame counts, keeping a character identical across separate chats, long lists of "don't".
So the prompts below are built around that:

1. **One chat per character, one request per action.** Do not ask for 20 actions in one go. Keep the chat going so the model can see its earlier sheets.
2. **Attach references every time you start a sheet:** the Corwin idle sheet (`idle.png`) and one finished action sheet (`light.png`). Say "image 1 is the character, image 2 is the animation style". Attached pictures hold the character far better than words do.
3. **Ask for 12 frames in a 4 x 3 grid on a landscape canvas (1536 x 1024).** That is the delivery format the engine already reads. It will not be pixel-exact; the importer re-cuts it, so the rule is only "equal cells, one figure per cell, nothing crossing a cell edge".
4. **Describe each frame as a pose in plain words** (which foot is forward, where each hand is, where the head looks). "Frame 3: contact" tells it little; "frame 3: rear fist fully extended at shoulder height, arm straight, torso twisted, front foot planted" tells it a lot.
5. **Say what you want, not what you don't.** "Flat plain background, one colour" works better than "no shadows, no gradients, no ground, no text...". The short list of exclusions in the block below is kept to the ones that matter.
6. **Do a pose test first.** Ask for the one key frame (the contact frame) alone, full size. If that frame is right, the sheet usually is. Fixing a pose is cheaper than fixing eight.
7. **Correct by editing, not by re-rolling.** Reply "Same image, but change frame 5: ..." (see the correction prompts at the end). Re-rolling from scratch loses the parts that were right.
8. **If it keeps merging frames, ask for one ROW of 4 instead** and join the three rows yourself. Four figures in a strip is much more reliable than twelve in a grid.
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
A landscape canvas, 1536 x 1024, divided into an invisible grid of 4 columns x 3 rows of equal cells (12 frames, read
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

Every sheet below (12 frames each) starts from, and (except launches and finishers) returns to, the same ready stance, so any move can
follow any other in a combo without a jump:

- **Unarmed ready:** a boxer's guard. Knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind.
- **Rapier ready:** side-on fencer's guard, rapier arm half extended with the point forward and low, off hand raised behind, knees bent.

Put this sentence in every request: *"Frame 1 and frame 12 are both close to the ready stance described, so the moves chain together."*

---

## 3. A. Unarmed moves (sword sheathed)

The names, order and numbers are SR1's Fists tree. `ms` is a suggested per-frame time; the strike frames are marked **HIT**.
Request one sheet per row. Replace `[SHEATHED...]` with SHEATHED. Each request = lock block + the block below.

How to read a row: **Request** is the text to paste after the lock block. **Timing** is for you to keep; do not paste it.

### A1. Jab (Attack) · 12 frames
```
ACTION: a quick straight jab with the lead (left) fist. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready stance.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: shoulders drop a little, lead fist pulled back to the ribs, weight shifts onto the front foot.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the lead arm snaps out, fist at shoulder height, arm almost straight, rear fist guards the chin.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the arm fully straight, fist at the furthest point, torso leaning in, front knee bent.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the fist snaps back to the cheek, weight starting to return.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: back in the ready stance.
```
Timing: 20 · 20 · 20 · 20 · 20 · 20 · 20 · 60 (HIT) · 20 · 20 · 20 · 60 (320 ms in all). Live frame: 8. Used for Attack and the second Attack.

### A2. Cross (second Attack) · 12 frames
```
ACTION: a straight cross with the REAR (right) fist. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready stance.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the rear shoulder and hip rotate back, the rear fist pulled to the ribs.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: hip and shoulder rotate forward, the rear fist drives out, the back heel lifts.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the arm fully straight, the whole body turned toward the target.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: recoil, the fist coming back.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: ready stance.
```
Timing: 20 · 20 · 20 · 20 · 20 · 20 · 20 · 65 (HIT) · 20 · 20 · 20 · 60 (325 ms in all). Live frame: 8.

### A3. Hook (Attack x3) · 12 frames
```
ACTION: Lead-hand hook. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: lead elbow raised to shoulder height, fist cocked beside the ear, knees bend.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: body turns through, elbow leading.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the fist sweeping in a horizontal arc in front of the face, arm bent at the elbow, chest turned square to the camera's right.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: overswing, weight on the front foot.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: recover.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 75 (HIT) · 25 · 25 · 25 · 70 (390 ms in all). Live frame: 8.

### A4. Roundhouse (Attack x4) · 12 frames
```
ACTION: A spinning back kick. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: he turns his back toward the target, head still looking over the shoulder.
3 KEY: the back to the target, kicking leg lifting, knee high.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leg whips round at hip height, torso leaning away.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the leg fully extended at the target, heel first.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: he keeps turning, leg still high.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: the leg comes down, weight settles.
12 KEY: ready.
```
Timing: 70 · 70 · 30 · 30 · 20 · 20 · 70 (HIT) · 20 · 20 · 20 · 70 · 70 (510 ms in all). Live frame: 7.

### A5. Crescent Backfist (Heavy) · 12 frames
```
ACTION: A stepping spin that lands the back of the fist twice. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: coil: weight sinks onto the back leg, lead fist cocked across the chest.
3 KEY: a long step forward, body starting to turn.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: half-turn, back to the target, arm tucked.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: the arm whips out, back of the fist leading, first hit.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the arm sweeps past, still turning, second hit (keep it nearly the same pose as the first hit).
10 in-between: halfway from frame 9 to frame 11.
11 KEY: the turn completes, he faces the target again, feet planted.
12 KEY: ready.
```
Timing: 80 · 60 · 30 · 30 · 25 · 25 · 65 (HIT) · 30 · 30 (HIT) · 40 · 40 · 80 (535 ms in all). Live frames: 7, 9.

### A6. Reeling Palms (Heavy, Heavy) · 12 frames
```
ACTION: Two palm strikes that drag the foe in. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: lead palm pulled to the chest.
3 in-between: halfway from frame 2 to frame 4.
4 KEY: lead palm driven out, fingers up, arm straight.
5 in-between: halfway from frame 4 to frame 6.
6 KEY: contact: the palm at full extension, rear hand drawn back.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: the lead hand hauls back as the rear palm drives out.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: contact: rear palm at full extension, the lead hand at the hip.
11 KEY: both hands draw in toward the chest.
12 KEY: ready.
```
Timing: 55 · 20 · 20 · 30 · 30 · 70 (HIT) · 20 · 20 · 20 · 70 (HIT) · 60 · 60 (475 ms in all). Live frames: 6, 10.

### A7. Dragon's Wake (Heavy x3) · 12 frames
```
ACTION: A storm of palms, then a double burst. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: both palms drawn back at the hips, knees bent.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: left palm thrust out, right drawn back.
6 KEY: right palm thrust out, left drawn back (a mirror of the previous palm).
7 KEY: left palm out again, the body a little higher on his toes.
8 KEY: right palm out again, one heel lifted.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: both palms drawn to the chest, crouched, coiling.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: both palms thrust out together at chest height, arms straight, body fully extended: the burst.
```
Timing: 30 · 30 · 30 · 30 · 50 · 50 · 50 · 25 · 25 · 45 · 45 · 120 (HIT, the burst) (530 ms in all). Live frame: 12. Frames 5 to 9 loop while the storm runs.

### A8. Lifting Knee (after Reeling Palms: Heavy, Heavy, Attack) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready, both hands low in front as if holding someone.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: hands pull down and in.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the rear knee drives up and forward to chest height, torso leaning back a little.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the knee at the top, foot tucked, whole body rising, the heel of the planted foot lifting.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he rises into the air a few pixels, knee still high.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: settles back, foot coming down.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 80 (HIT) · 25 · 25 · 25 · 80 (405 ms in all). Live frame: 8.

### A9. Shoulder Bash (Attack, Heavy) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouch, lead shoulder dropped, both fists clenched at the belt.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: a driving step, the shoulder leading, head down behind it.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the whole body lunging forward, shoulder at the target, back leg straight and pushing.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the lunge carries on a little, torso still low.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: straightening up into the ready stance.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 90 (HIT) · 25 · 25 · 25 · 70 (405 ms in all). Live frame: 8.

### A10. Whirlwind Kick (Attack, Attack, Heavy) · 12 frames
```
ACTION: A spinning kick that goes all the way round and hits on both sides. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: a small hop off the back foot, turning.
3 in-between: halfway from frame 2 to frame 4.
4 KEY: airborne, rotating, the kicking leg starting to rise.
5 in-between: halfway from frame 4 to frame 6.
6 KEY: airborne, facing away from the target, the leg out straight.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: airborne, facing the target again, the leg still out (a second hit).
9 in-between: halfway from frame 8 to frame 10.
10 KEY: airborne, the leg lower.
11 KEY: he lands with knees bent.
12 KEY: ready.
```
Timing: 60 · 30 · 30 · 30 · 30 · 70 (HIT) · 35 · 35 (HIT) · 30 · 30 · 70 · 70 (520 ms in all). Live frames: 6, 8. (Frames 4 to 10 are in the air, so their feet are above the shared line.)

### A11. Sky Hammer (Heavy, Attack) · 12 frames
```
ACTION: A leaping overhead double-fist smash. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: knees bend deeply, both fists clasped behind the head.
3 KEY: he leaps, both fists clasped high.
4 KEY: the top of the jump, fists above the head, back arched.
5 in-between: halfway from frame 4 to frame 6.
6 KEY: the fists swing down.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: contact: both fists clasped, arms straight down in front, body bent forward, still in the air.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he lands crouched, fists low.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: rises to ready.
```
Timing: 80 · 70 · 70 · 35 · 35 · 25 · 25 · 80 (HIT) · 30 · 30 · 30 · 90 (600 ms in all). Live frame: 8.

### A12. Rising Fist (hold Attack) · 12 frames
```
ACTION: A rising uppercut that lifts him off the ground. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: he sinks into a deep crouch, rear fist low by the knee.
3 KEY: coiled as low as he goes, the weight on the back leg.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he drives upward, the fist travelling up the line of his body.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the fist at head height, arm straight up and slightly forward, body leaving the ground.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: at the top of the rise, fist at full extension above his head, feet well off the line.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: falling, arm still up.
12 KEY: lands in a crouch, then the ready stance.
```
Timing: 90 · 90 · 45 · 45 · 30 · 30 · 70 (HIT) · 25 · 25 · 25 · 70 · 90 (635 ms in all). Live frame: 7. (Frames 7 to 11 leave the shared line.)

---

## 4. B. Dodge attacks (an attack pressed during or just after a dodge)

A **dodge attack** starts from the dodge roll (he is low, moving fast, still inside the dodge's invulnerability) and is
SR1's `R` move (Attack) and `RH` move (Heavy). It is NOT the dash attack (section 6): the dodge attack begins from a
crouch low to the ground, the dash attack from a full run upright.

For every sheet in this section, tell ChatGPT: *"Frame 1 is the last moment of a dodge: he is crouched low, leaning forward, one hand brushing the ground, as if he has just slid or rolled into position."*

### B1. Slipping Cross (unarmed, Attack out of a dodge) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: low crouched slide, leaning forward.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he stays low and drives off the back foot.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the rear fist cocks beside the hip.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: a long rear-hand punch, arm fully straight, body stretched forward and low, front knee bent.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the arm stays out, body rising slightly.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: straightens up into the ready stance.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 85 (HIT) · 25 · 25 · 25 · 70 (400 ms in all). Live frame: 8.

### B2. Flying Side Kick (unarmed, Heavy out of a dodge) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: low crouched.
2 KEY: he springs, leaving the ground, the back knee tucking.
3 KEY: airborne, body tilting back, the lead leg drawing up.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: airborne, the lead heel driven out flat at chest height, the body horizontal, the arms out for balance.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the leg at full extension, toes pointed back, flat.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: still flying, leg slowly bending.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: coming down, the leg lowering.
12 KEY: lands in a crouch.
```
Timing: 60 · 55 · 30 · 30 · 30 · 30 · 85 (HIT) · 25 · 25 · 25 · 70 · 90 (555 ms in all). Live frame: 7. (Frames 2 to 11 leave the shared line.)

### B3. Low Lunge (rapier, Attack out of a dodge) · 12 frames
```
ACTION: The rapier is DRAWN. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: low crouched slide, rapier hand trailing.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he stays low and pulls the arm back.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the back leg pushes, the point comes forward.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: a very long, very low lunge, the front knee deeply bent, the back leg straight, the rapier arm fully extended just above the ground, the torso almost parallel to it.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the thrust holds, the cloak billows forward.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: he recovers to the fencer's guard.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 85 (HIT) · 25 · 25 · 25 · 80 (410 ms in all). Live frame: 8. It covers a lot of ground (he runs on past the foe).

---

## 5. C. Air attacks

In the air his feet are off the shared line; show that by drawing the whole body higher in the cell, but keep the figure the same size. Include one sentence in each request: *"He is in mid-air throughout: no ground, nothing beneath his feet."*

### C1. Unarmed Air Jab (Attack in the air) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, tucked, knees up.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: lead fist drawn back.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: jab thrown, arm out.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: arm straight.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: recoil.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: tucked again, falling.
```
Timing: 25 · 25 · 25 · 25 · 20 · 20 · 20 · 60 (HIT) · 20 · 20 · 20 · 60 (340 ms in all). Live frame: 8.

### C2. Unarmed Air Kick (Attack, Attack in the air) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, tucked.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the lead knee rises to the chest.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leg snaps out.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the leg at full extension at chest height, heel leading, torso leaning back.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the leg retracts.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: tucked, falling.
```
Timing: 25 · 25 · 25 · 25 · 20 · 20 · 20 · 65 (HIT) · 20 · 20 · 20 · 60 (345 ms in all). Live frame: 8.

### C3. Air Spike (Attack x3 in the air) · 12 frames
```
ACTION: A downward strike that drives the foe to the ground. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, both fists raised overhead.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: body arching back.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he swings both fists, whole body folding forward.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the clasped fists pointing straight down, head down, legs trailing behind and above.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the follow-through.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: falling, arms loose.
```
Timing: 35 · 35 · 30 · 30 · 20 · 20 · 20 · 80 (HIT) · 25 · 25 · 25 · 70 (415 ms in all). Live frame: 8.

### C4. Tornado Kick (Heavy in the air) · 12 frames
```
ACTION: A spinning hook kick. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, tucked.
2 KEY: starts to rotate, the leg lifting.
3 KEY: back to the target, the leg whipping round, head turned over the shoulder.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leg out flat at head height, heel first.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the leg at full extension, body horizontal.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: still rotating, leg lowering.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: facing the target again, knees tucked.
12 KEY: falling, legs ready for landing.
```
Timing: 55 · 55 · 30 · 30 · 30 · 30 · 85 (HIT) · 20 · 20 · 20 · 60 · 70 (505 ms in all). Live frame: 7.

### C5. Superman Punch (Attack in a running jump) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne from a run, leaning forward.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: a bound, the rear fist cocked.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he stretches out flat, face-down in the air, the rear arm punching forward, the legs straight behind.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the whole body horizontal, one fist at the end of an outstretched arm, the other tucked, the legs together.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the flight carries on, the arm still out.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: landing, the knees bending.
```
Timing: 30 · 30 · 30 · 30 · 20 · 20 · 20 · 90 (HIT) · 25 · 25 · 25 · 80 (425 ms in all). Live frame: 8.

### C6. Rapier Air Slash 2 (Attack, Attack in the air) · 12 frames
```
ACTION: The rapier is DRAWN. This is the second air slash (the first already exists, the sheet called `air_light`). Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, point forward.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the blade drawn back across the body.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: a diagonal slash sweeping from high to low.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the blade at the end of the sweep, the arm straight, the body turned.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: follow-through, the blade low.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: falling in guard.
```
Timing: 30 · 30 · 30 · 30 · 20 · 20 · 20 · 70 (HIT) · 20 · 20 · 20 · 65 (375 ms in all). Live frame: 8.

### C7. Falling Petal (rapier, Heavy in the air) · 12 frames
```
ACTION: A pirouette in mid-air with the point spiralling down. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, rapier raised.
2 KEY: he starts to spin, the blade out at hip height.
3 KEY: the spin, the blade level, the cloak flaring wide.
4 KEY: the blade drawn down, pointing at a diagonal.
5 in-between: halfway from frame 4 to frame 6.
6 KEY: the spin, the blade pointing steeply down.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: contact: the point straight down, the body vertical, cloak spiralling.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the spin slows, the blade lowering.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: falling, ready to land.
```
Timing: 55 · 55 · 60 · 30 · 30 · 30 · 30 · 80 (HIT) · 25 · 25 · 25 · 70 (515 ms in all). Live frame: 8.

---

## 6. D. Dash attacks (attack while RUNNING) · optional, for contrast

Do **not** confuse these with section 4. A dash attack starts from an upright run with the body leaning forward; no
crouch, no dodge. They are SR1's `D` (Attack off the run) and `DX` (Heavy off the run).

### D1. Running Haymaker (unarmed) · N frames
1 mid-run; 2 the fist raised high above the head; 3 held at the top, body leaning back; 4 contact: a short overhand down and forward, body pitching forward behind it; 5 the fist low, still running; 6 slowing to ready.
Timing: 50 · 60 · 70 · 90 (HIT) · 70 · 70.

### D2. Charging Front Kick (unarmed) · N frames
1 mid-run; 2 a long stride; 3 the lead knee rises; 4 contact: the heel driven straight out at belly height, leaning back, still moving; 5 the leg lowers; 6 settles.
Timing: 50 · 50 · 60 · 85 (HIT) · 70 · 70.

### D3. Backspin Flèche (rapier) · N frames
a spin into a long thrust: 1 mid-run, the point forward; 2 the body winds back, the blade swung behind; 3 a full spin, back to the target; 4 the spin completing, the rapier arm swinging round; 5 contact: a flèche, the whole body horizontal and flying, the point at full extension; 6 the point still out, the body descending; 7 landing in a lunge; 8 recovers to guard.
Timing: 55 · 55 · 55 · 55 · 90 (HIT) · 70 · 70 · 80.

### D4. Rushing Cut (rapier) · N frames
a long high-to-low cut on the run: 1 mid-run; 2 the blade lifted high behind the head; 3 the blade at the top, the body leaning back; 4 contact: the blade slashing down and forward, the body pitched forward; 5 low follow-through; 6 recovery.
Timing: 50 · 60 · 70 · 90 (HIT) · 70 · 70.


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

## 7b. F. A better walk cycle, from SR1's reference frames

The reference frames are in `art/reference/sr1-walk/` (captured from the original game, nothing redrawn):

- `sr1_walk_drawn.png`: 4 x 2 sheet, 8 frames, SR1's hero walking with a blade in hand. `sr1_walk_drawn_labeled.png` is the same with the phase named on each frame.
- `sr1_walk_sheathed.png`: the same walk with empty hands (arms swing freely). `..._labeled.png` likewise.
- `sr1_walk_drawn_1.png` ... `_8.png` and `sr1_walk_sheathed_1.png` ... `_8.png`: the single frames, if one-at-a-time works better.

These are for **motion only**. SR1's hero is a different, flatter drawing; copy the poses and the rhythm, never the face, costume or line style (image 1 and 2 decide how he looks).

**What makes SR1's walk good (it comes straight from the original's gait code):**
- One full cycle (two steps) is 0.57 s; 8 frames is about 71 ms a frame. Frames 1 and 5 are the "passing" poses (legs together, body highest), frames 3 and 7 are the "contact" poses (legs furthest apart, body lowest, the hips dip about a pixel-row or two), and frames 2, 4, 6, 8 are the in-betweens.
- The arms swing against the legs: when the right leg is forward the left arm is forward. Sheathed, the swing is wide. With a blade in hand the sword arm barely swings (it carries the blade low and forward) and the free arm does the swinging.
- The body leans forward a hair and rocks very slightly twice per cycle (once per step). The head stays level. No torso bobbing beyond the hip dip.
- The cloak streams further back at the contact frames and settles at the passing frames, trailing a beat behind the body.

### F1. Walk, sword drawn (8 frames), request
Attach: image 1 = Corwin (idle sheet), image 2 = `walk-sword.png` (the current walk, for scale and layout only), image 3 = `sr1_walk_drawn.png` (the motion reference).

Paste the lock block (section 1, with DRAWN), then:
```
ACTION: a walk cycle, 8 frames, looping. Image 3 is a POSE REFERENCE ONLY: copy its rhythm and the leg, arm and body
positions of each frame in order, but draw Corwin exactly as in images 1 and 2. Do not copy the figure in image 3.
He walks to the right at an easy, confident pace; the rapier is in his right hand, point low and forward, close to the
body, and it hardly swings. Frames:
1 passing: legs together, the back foot just leaving the ground, body at its highest, left arm slightly forward.
2 down: the front leg reaching, the body starting to drop, the cloak starting to stream back.
3 contact: the front heel about to land, legs furthest apart, body at its lowest, the free arm swung forward, the cloak
  streaming furthest back.
4 up: weight over the front foot, the back leg swinging forward, the body rising.
5 passing again, the other leg: legs together, the body at its highest.
6 down: as 2 on the other side.
7 contact: as 3 on the other side, the free arm swung back this time.
8 up: as 4 on the other side, leading back into frame 1.
Frame 8 must flow into frame 1 with no jump, because the cycle loops.
```

### F2. Walk, sheathed (8 frames), request
Attach: image 1 = Corwin (`idle-unarmed.png`), image 2 = `walk.png`, image 3 = `sr1_walk_sheathed.png`. Paste the lock block (SHEATHED), then the same ACTION text but replace the third sentence with:
```
His hands are free: both arms swing in opposition to the legs, a relaxed swing from the shoulder, elbows slightly bent,
the sheathed rapier hanging at his left hip and swaying a little with the stride.
```

### F3. The high frame-rate walk: 32 frames per cycle
For a much smoother walk, SR1's cycle is captured again at 32 frames (one frame every 1/32 of the cycle, about 18 ms at SR1's pace), sword drawn and sheathed. Files in `art/reference/sr1-walk/`:

- `sr1_walk_drawn_32.png` / `sr1_walk_sheathed_32.png`: all 32 frames, 8 columns x 4 rows (an overview; too big to ask ChatGPT to draw in one go).
- `..._32_A_frames01-16.png` and `..._32_B_frames17-32.png`: the two halves, 4 x 4 each. These are the ones to attach. The `_labeled` versions name every frame.
- `frames32/sr1_walk_drawn_01.png` ... `_32.png` (and `sheathed`): one file per frame.

Frame 1 and 17 are the passing poses, 9 and 25 the contact poses; 32 flows into 1.

**How to ask for 32 frames.** ChatGPT cannot draw 32 matching figures in one image. Ask for **four requests of 8 frames** (a 4 x 2 sheet each, the same layout as every other sheet): frames 1-8, 9-16, 17-24, 25-32. Keep the four in ONE chat, and attach the first finished sheet to each later request so the figure stays identical.

For each quarter, paste the lock block (DRAWN or SHEATHED), then:
```
ACTION: part [1 of 4] of a 32-frame walk cycle (this sheet is frames [1-8]). Image 3 is a POSE REFERENCE ONLY: it shows
the whole half of the cycle in 16 frames; draw only frames [1] to [8] of it, in order, copying the leg, arm, body and
cloak position of each frame. Draw Corwin exactly as in images 1 and 2, not the figure in image 3.
Consecutive frames differ by only a small step (each is 1/32 of a stride), so the figure barely changes from one frame
to the next: legs move a few pixels, the cloak drifts a little, the arm swings a little. Do not exaggerate; the smooth
motion comes from the many small steps.
[for quarters 2 to 4:] Image 4 is the previous quarter I already approved: frame [first] of this sheet continues
directly from its last frame, in the same size and the same style.
```
Quarter 1 uses `..._A_` frames 1-8, quarter 2 the same sheet frames 9-16, quarter 3 the `_B_` sheet frames 17-24, quarter 4 the `_B_` sheet frames 25-32.

After the four are done, send the combined check:
```
Here are the four sheets of one 32-frame walk cycle, in order. Check that frame 8 flows into frame 9, 16 into 17, 24
into 25 and 32 into 1 with no jump in size, position of the boots, or the cloak. List any frame that jumps.
```

I will set the timing to whatever you like (SR1's pace is about 18 ms a frame, i.e. a 0.57 s cycle; Corwin's current walk is 90 ms for 8 frames, a 0.72 s cycle, which would be 22 ms a frame at 32 frames). The engine already reads any frame count.

### If the walk comes out stiff or off-model
```
Same image. The pose reference (image 3) shows a body that drops at the contact frames (3 and 7) and rises at the
passing frames (1 and 5), with arms swinging against the legs. Redraw frames 2 to 4 and 6 to 8 to show that clearly,
and keep the boots on one baseline.
```

I will use it at 90 ms a frame like the current walk unless you want SR1's faster 71 ms; say which.

---

## 7c. G. More sword combos (starting with the light-attack chain)

Right now the rapier's light chain (Attack, Attack, Attack, Attack) plays the SAME kit swing for its first two hits, and
several other moves borrow another move's frames. To make each step of the chain read differently, here are the sheets
to ask for, in order of how much they will improve the feel. All are DRAWN (sword in the right hand) and use the lock
block. The rapier's tree and timings are from SR1; the frames are suggested so each blow chains from the one before.

Chain: **L** rising cut (the kit's `light.png`, already supplied) -> **LL** reverse cut -> **LLL** Flèche -> **LLLL** Flourish (kit) ; **LLH** Thousand Needles.

Start every request with this line: *"Image 2 is his existing light attack, a pivoting rising cut. This new blow follows it in a combo: frame 1 starts from where that blow ends."*

### G1. LL, Reverse Cut (the second light attack) · 12 frames
```
ACTION: A descending cut from the opposite side that answers the first rising cut. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: the rapier raised high on his right after the first cut, body turned, weight on the back foot.
2 KEY: a quick small step forward, the blade starting to drop.
3 KEY: the blade sweeping down across his body, hips turning in, the cloak whipping round.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the sweep passes through the middle, the arm extending.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: a downward diagonal cut from high right to low left, arm almost straight, front knee bent, the point low.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the blade follows through low, at his left hip, the body turned.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: he steps the back foot up, the blade lifting back to guard.
12 KEY: the fencer's guard, ready for the next blow.
```
Timing: 40 · 50 · 30 · 30 · 20 · 20 · 75 (HIT) · 20 · 20 · 20 · 65 · 65 (455 ms in all). Live frame: 7.

### G2. LLL, Flèche (the third light attack) · 12 frames
```
ACTION: A running thrust that crosses the gap (SR1: a flèche, 88 reach, big lunge). Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard, weight shifting back.
2 KEY: crouch low behind the front leg, the rapier arm drawn back at the hip, point forward.
3 KEY: he launches off the back foot, the body leaning far forward.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: mid-run, almost horizontal, the point leading, the back leg trailing.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the body fully extended and horizontal-ish, the rapier arm and blade in one straight line, both feet nearly off the ground, the cloak flying out behind.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the point still out, the body sinking, the front foot landing.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: a long recovery step, the blade lifting.
12 KEY: the guard stance.
```
Timing: 60 · 70 · 25 · 25 · 20 · 20 · 80 (HIT) · 20 · 20 · 20 · 70 · 70 (500 ms in all). Live frame: 7.

### G3. LLH, Thousand Needles (light, light, heavy) · 12 frames
```
ACTION: A flurry of thrusts. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the arm drawn back.
4 KEY: first thrust straight ahead at chest height, hips and shoulders turned a little.
5 KEY: second thrust, the arm a little higher, the back foot in a different position.
6 KEY: third thrust, at chest height again, the weight on the other foot.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: fourth thrust, a little lower, the shoulders turned the other way.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the last thrust, the biggest: the arm fully extended.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: recover to guard.
```
Timing: 30 · 30 · 55 · 45 · 45 · 20 · 20 · 20 · 20 · 80 (HIT) · 35 · 35 (435 ms in all). Live frame: 10. Frames 4 to 9 repeat while the flurry runs (live frames 4 to 11).

### G4. HHH, Starfall Flurry (heavy x3) · 12 frames
```
ACTION: A storm of fast thrusts that go up as well as forward, in a wider stance than the Thousand Needles. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouch, the blade drawn back.
4 KEY: a thrust at head height.
5 KEY: a thrust at chest height.
6 KEY: a thrust at head height, a different footing.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: a thrust at chest height, a different footing.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: a leap with a final upward thrust, feet off the ground.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: lands in guard.
```
Timing: 30 · 30 · 60 · 45 · 45 · 20 · 20 · 20 · 20 · 85 (HIT) · 40 · 40 (455 ms in all). Live frame: 10.

### G5. HL, Moulinet (heavy, light) · 12 frames
```
ACTION: A whirling cut that hits on both sides. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 KEY: the blade lifts above the head.
3 KEY: a first circle, the blade at shoulder height going round.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the blade at his back.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: the blade at his left, the body turning.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the blade at the front, a full circle.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: a second half-circle and a stop, the point low.
12 KEY: guard.
```
Timing: 60 · 55 · 30 · 30 · 30 · 30 · 30 · 30 · 30 · 30 · 70 · 70 (495 ms in all). Frames 3 to 10 are live.

### G6. HH, Balestra (heavy, heavy) · 12 frames
```
ACTION: A little forward jump into the thrust. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 KEY: the knees bend, the blade drawn back.
3 KEY: he hops forward, both feet off the ground, the arm cocking.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: airborne, the front foot reaching.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: both feet landing, the rapier arm fully extended in a lunge, the body low.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the lunge held, the back leg straight.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: recovery, the blade lifting.
12 KEY: guard.
```
Timing: 70 · 60 · 25 · 25 · 20 · 20 · 80 (HIT) · 25 · 25 · 25 · 70 · 70 (515 ms in all). Live frame: 7.

### G7. LH, Crescent Flick (light, heavy) · 12 frames
```
ACTION: A flick that launches the foe. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 KEY: the blade swung low behind him.
3 KEY: a step forward, the blade sweeping up from low.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the blade passing his hip.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the point flicking upward, the arm bent, a small hop off the ground.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the point at its highest, the body rising.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: he lands, the blade coming down.
12 KEY: guard.
```
Timing: 60 · 55 · 25 · 25 · 20 · 20 · 80 (HIT) · 25 · 25 · 25 · 70 · 70 (500 ms in all). Live frame: 7.

### Make them chain
The first one or two frames of every move should be close to frame 12 of the move before it, so the rapier's guard stance is the one common pose. When you ask for a whole row of them, keep the guard stance identical in all of them. If a chain still reads as "the same swing twice", send this correction with the two sheets attached:
```
These two blows read as the same motion. The second must clearly be a different cut: reversed direction (high right to
low left), a different step, the body turning the other way. Redraw it, keeping everything else.
```

---

## 7d. H. The light combo, paste-ready (matching the swing you like)

You like the current light attack (`light.png`), so these three request sheets continue it: **LL** a reverse cut, **LLL**
the Flèche, **LLLL** the Flourish finisher. The first light attack stays exactly as it is. Each request below is complete:
copy the whole block into a new ChatGPT message, and **attach the two images named here** first.

- **Image 1:** `idle.png` (who Corwin is).
- **Image 2:** `light.png` (the swing to match).
- For blows 2 and 3, also attach the sheet you approved for the blow before as **image 3**, and add the line:
  *"Image 3 is the previous blow, already approved. Frame 1 of this sheet continues directly from its last frame."*

These replace sections G1 (LL) and G2 (LLL) above. Timings (keep them for me, do not paste): LL 40 · 40 · 35 · 35 · 30 · 30 · 30 · 70 (HIT) · 40 · 40 · 40 · 60; LLL 45 · 45 · 40 · 40 · 35 · 35 · 30 · 80 (HIT) · 45 · 45 · 40 · 60; Flourish 45 · 45 · 40 · 40 · 40 · 40 · 40 · 40 · 40 · 40 · 40 · 60, live frames 7 to 11.

### H1. LL, the reverse cut (12 frames), paste this
```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin. Image 2 is a
finished sheet of his, showing the exact drawing style, size and layout I want. Match both.

THE CHARACTER (identical in every frame)
Corwin: a lean young swordsman seen in strict side profile, facing RIGHT. Wavy dark-brown hair to the nape, short
stubble, white lace cravat. Dark quilted leather jerkin with a scale-like pattern, brown belt, dark trousers, silver
segmented plate guard on the arm and shoulder, silver knee guards, brown boots. A long, ragged, charcoal-grey cloak with
feathered torn edges streams behind him and follows his motion with a little delay. His thin rapier is DRAWN in his right hand.

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather
palette, soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
proportions and same colours in every frame.

THE SHEET
A landscape canvas, 1536 x 1024, divided into an invisible grid of 4 columns x 3 rows of equal cells (12 frames, read
left to right, top row then bottom row). One figure per cell, centred horizontally, and the soles of his feet on one
shared line near the bottom of every cell (about 7% above the cell's bottom edge), the same in every frame. The figure
is the same size in every cell. Nothing (blade, cloak, fist, kick) may cross into a neighbouring cell. Plain, flat,
single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
When a move launches him off the ground, the body leaves the shared line but the other frames stay on it.

THE ANIMATION
The frames are consecutive moments of one move, played at about 12 frames per second: a clear wind-up (anticipation),
one or two fast frames of extension, one frame of contact where the blow lands, then follow-through and a return toward
the ready stance. Motion is drawn in the limbs and cloak, never as speed lines or trails (effects are drawn separately).

THE SWING TO MATCH (image 2, `light.png`): his current light attack, 8 frames, left to right then the second row:
1 a standing guard, the blade low at his right hip; 2 a deep crouch, the blade hand pulled to the belt; 3 a hard pivot, his
back turned three-quarters to us, the blade trailing far behind him, the cloak whipping out; 4 a low step forward, the
blade sweeping low in front; 5 the blade rising in a big diagonal cut, the body stretched up and forward; 6 the blade
arcing overhead behind his head, the cloak flaring; 7 the blade coming down across the body in a slash, the front knee
bent; 8 he settles into a standing guard, the blade low on his right. It is a full-body, wide-stance, cloak-whipping
swing with a clear crouch before it and a recovery after. Every new blow must have the same weight, the same wide
stance, the same blade and the same cloak motion, and must start from its last pose (frame 8: standing, blade
low on his right) so it chains straight out of it.

ACTION: the SECOND blow of the combo, a reverse horizontal cut. It must clearly be a different motion from image 2: where
image 2 rises and falls on a diagonal, this one sweeps flat from his left to his right, the opposite way round.
Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so
consecutive frames differ only a little. Frame 1 is the same pose as the last frame of the previous blow and frame 12
returns to it (standing guard, blade low on his right), so the blows join with no jump.
1 KEY: the standing guard, the blade low on his right (the pose where image 2 ends).
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he turns away, the blade swung back across his body to his left hip, point trailing behind, weight on the back foot, the cloak starting to wind.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: coil: knees bent, shoulders turned furthest from the target, the blade pulled back and low at his left side.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8, the front foot stepping forward and the hips whipping round, the blade starting to sweep.
8 KEY: contact: the blade flat at chest height, arm straight, a clean horizontal cut across the whole front of him, front knee bent, chest square to the target, the cloak flaring behind.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: follow-through: the blade past his right side, the body turned, the cloak whipping forward over the stroke.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: back to the standing guard, the blade low on his right (same as frame 1).
```

### H2. LLL, the Flèche (12 frames), paste this
```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin. Image 2 is a
finished sheet of his, showing the exact drawing style, size and layout I want. Match both.

THE CHARACTER (identical in every frame)
Corwin: a lean young swordsman seen in strict side profile, facing RIGHT. Wavy dark-brown hair to the nape, short
stubble, white lace cravat. Dark quilted leather jerkin with a scale-like pattern, brown belt, dark trousers, silver
segmented plate guard on the arm and shoulder, silver knee guards, brown boots. A long, ragged, charcoal-grey cloak with
feathered torn edges streams behind him and follows his motion with a little delay. His thin rapier is DRAWN in his right hand.

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather
palette, soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
proportions and same colours in every frame.

THE SHEET
A landscape canvas, 1536 x 1024, divided into an invisible grid of 4 columns x 3 rows of equal cells (12 frames, read
left to right, top row then bottom row). One figure per cell, centred horizontally, and the soles of his feet on one
shared line near the bottom of every cell (about 7% above the cell's bottom edge), the same in every frame. The figure
is the same size in every cell. Nothing (blade, cloak, fist, kick) may cross into a neighbouring cell. Plain, flat,
single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
When a move launches him off the ground, the body leaves the shared line but the other frames stay on it.

THE ANIMATION
The frames are consecutive moments of one move, played at about 12 frames per second: a clear wind-up (anticipation),
one or two fast frames of extension, one frame of contact where the blow lands, then follow-through and a return toward
the ready stance. Motion is drawn in the limbs and cloak, never as speed lines or trails (effects are drawn separately).

THE SWING TO MATCH (image 2, `light.png`): his current light attack, 8 frames, left to right then the second row:
1 a standing guard, the blade low at his right hip; 2 a deep crouch, the blade hand pulled to the belt; 3 a hard pivot, his
back turned three-quarters to us, the blade trailing far behind him, the cloak whipping out; 4 a low step forward, the
blade sweeping low in front; 5 the blade rising in a big diagonal cut, the body stretched up and forward; 6 the blade
arcing overhead behind his head, the cloak flaring; 7 the blade coming down across the body in a slash, the front knee
bent; 8 he settles into a standing guard, the blade low on his right. It is a full-body, wide-stance, cloak-whipping
swing with a clear crouch before it and a recovery after. Every new blow must have the same weight, the same wide
stance, the same blade and the same cloak motion, and must start from its last pose (frame 8: standing, blade
low on his right) so it chains straight out of it.

ACTION: the THIRD blow of the combo, the Flèche: a running thrust that crosses the gap. It is the biggest, longest blow of
the chain, so it travels further across the cell than the others, but his feet must still sit on the shared baseline
(except in the flying frames).
Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so
consecutive frames differ only a little. Frame 1 is the same pose as the last frame of the previous blow and frame 12
returns to it (standing guard, blade low on his right), so the blows join with no jump.
1 KEY: the standing guard, the blade low on his right.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he sinks low behind his front leg, the blade arm drawn back at the hip, the point forward, weight on the back leg.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he launches off the back foot, the body leaning far forward, the blade still drawn back.
6 in-between: halfway from frame 5 to frame 8, the body almost horizontal, the point leading.
7 in-between: further, both feet nearly off the ground.
8 KEY: contact: the flèche. Body, arm and blade in one straight line, almost horizontal, the cloak streaming out straight behind, only the toes of the front foot near the ground.
9 in-between: halfway from frame 8 to frame 10, the point still out, the body sinking.
10 KEY: the front foot lands in a long lunge, the blade still extended.
11 in-between: halfway from frame 10 to frame 12, the back foot coming up, the blade lifting.
12 KEY: back to the standing guard, the blade low on his right.
```

### H3. LLLL, the Flourish finisher (12 frames), paste this
```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin. Image 2 is a
finished sheet of his, showing the exact drawing style, size and layout I want. Match both.

THE CHARACTER (identical in every frame)
Corwin: a lean young swordsman seen in strict side profile, facing RIGHT. Wavy dark-brown hair to the nape, short
stubble, white lace cravat. Dark quilted leather jerkin with a scale-like pattern, brown belt, dark trousers, silver
segmented plate guard on the arm and shoulder, silver knee guards, brown boots. A long, ragged, charcoal-grey cloak with
feathered torn edges streams behind him and follows his motion with a little delay. His thin rapier is DRAWN in his right hand.

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather
palette, soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
proportions and same colours in every frame.

THE SHEET
A landscape canvas, 1536 x 1024, divided into an invisible grid of 4 columns x 3 rows of equal cells (12 frames, read
left to right, top row then bottom row). One figure per cell, centred horizontally, and the soles of his feet on one
shared line near the bottom of every cell (about 7% above the cell's bottom edge), the same in every frame. The figure
is the same size in every cell. Nothing (blade, cloak, fist, kick) may cross into a neighbouring cell. Plain, flat,
single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
When a move launches him off the ground, the body leaves the shared line but the other frames stay on it.

THE ANIMATION
The frames are consecutive moments of one move, played at about 12 frames per second: a clear wind-up (anticipation),
one or two fast frames of extension, one frame of contact where the blow lands, then follow-through and a return toward
the ready stance. Motion is drawn in the limbs and cloak, never as speed lines or trails (effects are drawn separately).

THE SWING TO MATCH (image 2, `light.png`): his current light attack, 8 frames, left to right then the second row:
1 a standing guard, the blade low at his right hip; 2 a deep crouch, the blade hand pulled to the belt; 3 a hard pivot, his
back turned three-quarters to us, the blade trailing far behind him, the cloak whipping out; 4 a low step forward, the
blade sweeping low in front; 5 the blade rising in a big diagonal cut, the body stretched up and forward; 6 the blade
arcing overhead behind his head, the cloak flaring; 7 the blade coming down across the body in a slash, the front knee
bent; 8 he settles into a standing guard, the blade low on his right. It is a full-body, wide-stance, cloak-whipping
swing with a clear crouch before it and a recovery after. Every new blow must have the same weight, the same wide
stance, the same blade and the same cloak motion, and must start from its last pose (frame 8: standing, blade
low on his right) so it chains straight out of it.

ACTION: the FINISHER of the light combo, the Flourish: a pirouette, the blade a silver ring. It hits all round him.
Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so
consecutive frames differ only a little. Frame 1 is the same pose as the last frame of the previous blow and frame 12
returns to it (standing guard, blade low on his right), so the blows join with no jump.
1 KEY: the standing guard, the blade low on his right.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he drops into a coil, the blade drawn behind him, the cloak gathering.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he springs up and begins to spin, the blade raised to shoulder height, a little hop.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: a quarter turn: the back to the target, the blade at his back, arm straight, the cloak flaring wide.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: half turn: the blade out at chest height pointing away from us, the body low.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: the three-quarter turn, the blade at his front, the cloak a wide circle round him.
12 KEY: he lands facing the target, the blade low on his right in the standing guard (same as frame 1).
```

If a blow comes out looking like the first swing again, send:
```
This blow reads as the same motion as image 2. It must be clearly different: [LL: a flat horizontal cut from his left
to his right | LLL: a running thrust, body horizontal | Flourish: a full pirouette]. Redraw it, keeping his costume,
size, weight and the wide stance, and keep frames 1 and 12 as the standing guard.
```

---

### H4. HH, the Balestra (12 frames), paste this
Heavy, Heavy currently plays the Lunge sheet again with a hop, which reads as the same move twice. This is a dedicated
second blow: **airborne and coming down**, where the first Heavy (the Lunge) is a grounded, chest-high thrust.

- **Image 1:** `idle.png`. **Image 2:** `heavy.png` (the weight and style to match).
- **Image 3:** the **Lunge** row cropped out of `Corwin-alpha.png` (the first Heavy, already approved). Add the line:
  *"Image 3 is the previous blow, already approved. Frame 1 of this sheet continues directly from its last frame."*

```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin. Image 2 is a
finished sheet of his heavy attack, showing the exact drawing style, size and weight I want. Image 3 is the blow that
comes just before this one. Match all three.

THE CHARACTER (identical in every frame)
Corwin: a lean young swordsman seen in strict side profile, facing RIGHT. Wavy dark-brown hair to the nape, short
stubble, white lace cravat. Dark quilted leather jerkin with a scale-like pattern, brown belt, dark trousers, silver
segmented plate guard on the arm and shoulder, silver knee guards, brown boots. A long, ragged, charcoal-grey cloak with
feathered torn edges streams behind him and follows his motion with a little delay. His thin rapier is DRAWN in his right hand.

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather
palette, soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
proportions and same colours in every frame.

THE SHEET
A landscape canvas, 1536 x 1024, divided into an invisible grid of 4 columns x 3 rows of equal cells (12 frames, read
left to right, top row then bottom row). One figure per cell, centred horizontally, and the soles of his feet on one
shared line near the bottom of every cell (about 7% above the cell's bottom edge) in every frame where he is standing.
The figure is the same size in every cell. Nothing (blade, cloak) may cross into a neighbouring cell. Plain, flat,
single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
In the frames where he is in the air the body rises above the shared line (frames 4 to 7), but he must still fit inside
his own cell. The other frames sit on the line.

THE ANIMATION
The frames are consecutive moments of one move, played at about 12 frames per second: a clear wind-up (anticipation),
fast frames of extension, one frame of contact where the blow lands, then follow-through and a return toward the ready
stance. Motion is drawn in the limbs and cloak, never as speed lines or trails (effects are drawn separately).

ACTION: the SECOND heavy blow, the Balestra: a leaping, DESCENDING strike. It must look clearly different from image 3
(the Lunge, a flat thrust from a low crouch with the blade at chest height). Here he springs forward off both feet,
rises with the blade cocked HIGH behind his head, and drives it DOWN and forward as he comes down, landing in a deep
lunge on the strike. The off-hand and the cloak trail up behind him while he is airborne.
Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so
consecutive frames differ only a little. Frame 1 is the same pose as the last frame of image 3 and frame 12 returns to
the standing guard with the blade low on his right, so the blows join with no jump.
1 KEY: the pose image 3 ends in.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouch: knees deeply bent, weight on the back leg, the blade hand drawing back and UP beside his head.
4 KEY: the spring: both feet leaving the ground, the body stretching forward and up, the blade cocked behind his head, the cloak snapping back.
5 in-between: halfway from frame 4 to frame 6, at the top of the jump, knees tucked, the blade high.
6 in-between: three quarters of the way from frame 5 to frame 7, descending, the front foot reaching down, the blade beginning to fall.
7 KEY: the dive: still in the air, body tilted forward and down, the arm swinging the blade down and forward in a fast arc, the cloak streaming up behind him.
8 KEY: contact: both feet landing, front knee deeply bent, back leg straight, the arm fully extended with the blade driven DOWN and forward at about waist height, the body low and long, the cloak whipping forward over his shoulder.
9 in-between: halfway from frame 8 to frame 10, the lunge held, the weight settling.
10 KEY: the blade pulled free, rising back toward the guard, the body beginning to straighten.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: back to the standing guard, the blade low on his right.
```
Timing (keep it for me, do not paste): 80 · 70 · 90 · 40 · 35 · 35 · 40 · 110 (HIT) · 45 · 60 · 60 · 80 (about 745 ms in all). Live frame: 8 (zero-based 7).

**Where to put it:** name the finished sheet **`balestra.png`** and put it at the top level of your next kit zip, next to
`light.png` and `heavy.png`. It should be 4 columns x 3 rows of 480 x 288 cells (1920 x 864), pivot (240,267), the same as
the other sword sheets. If you want your own timings used, add an entry to `Corwin.json` under `actions`, like this, and I
will read it instead of the numbers above:

    "balestra": { "file": "balestra.png", "pivot": [240, 267], "durationsMs": [ ...12 numbers... ], "activeZeroBased": [7, 7] }

(If you keep the repo, you can also drop it straight into `shadow-road-2/art/sheets/corwin-kit/balestra.png`.) Any frame
count from 8 to 16 works, as long as the grid is 4 columns and the cells are 480 x 288. Tell me when it is in and I will wire
it into Heavy, Heavy (the Balestra keeps its hop and forward travel) and send the spin and light-combo checks again.

## 8. Correction prompts (paste the one that matches the problem, with the image attached)

**Drifting size or feet:**
```
Same image, same poses. But Corwin's size and foot position drift between cells. Redraw so he is exactly the same height
in all 12 cells and the soles of his boots touch one horizontal line in every cell (except the airborne frames, which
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
between all 12 cells, shrinking the figures a little if that is the only way. Same poses, same order.
```
**Wrong pose in one frame:**
```
Same image. Redraw only frame [N]. It should show: [one sentence of the pose]. Keep the other 11 frames untouched.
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


---

## 7e. I. Starfall Flurry and Thousand Needles: a real flurry loop (optional)

The game now plays the light cuts back to back during these two flurries, so they no longer freeze. A dedicated sheet would look better still: a rapid loop of **different** cuts and thrusts, so the blade is always visibly in motion. One sheet serves both flurries (Starfall Flurry plays it slow and wide, Thousand Needles fast).
Attach image 1 `idle.png`, image 2 `light.png` (the swing weight to match). Timing for me: 45 · 45 · then 8 loop frames of 30 each (LIVE, frames 3 to 10) · 50 · 60.

### I1. Flurry loop (12 frames), paste this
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
A landscape canvas, 1536 x 1024, divided into an invisible grid of 4 columns x 3 rows of equal cells (12 frames, read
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

Every sheet below (12 frames each) starts from, and (except launches and finishers) returns to, the same ready stance, so any move can
follow any other in a combo without a jump:

- **Unarmed ready:** a boxer's guard. Knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind.
- **Rapier ready:** side-on fencer's guard, rapier arm half extended with the point forward and low, off hand raised behind, knees bent.

Put this sentence in every request: *"Frame 1 and frame 12 are both close to the ready stance described, so the moves chain together."*

---

## 3. A. Unarmed moves (sword sheathed)

The names, order and numbers are SR1's Fists tree. `ms` is a suggested per-frame time; the strike frames are marked **HIT**.
Request one sheet per row. Replace `[SHEATHED...]` with SHEATHED. Each request = lock block + the block below.

How to read a row: **Request** is the text to paste after the lock block. **Timing** is for you to keep; do not paste it.

### A1. Jab (Attack) · 12 frames
```
ACTION: a quick straight jab with the lead (left) fist. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready stance.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: shoulders drop a little, lead fist pulled back to the ribs, weight shifts onto the front foot.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the lead arm snaps out, fist at shoulder height, arm almost straight, rear fist guards the chin.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the arm fully straight, fist at the furthest point, torso leaning in, front knee bent.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the fist snaps back to the cheek, weight starting to return.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: back in the ready stance.
```
Timing: 20 · 20 · 20 · 20 · 20 · 20 · 20 · 60 (HIT) · 20 · 20 · 20 · 60 (320 ms in all). Live frame: 8. Used for Attack and the second Attack.

### A2. Cross (second Attack) · 12 frames
```
ACTION: a straight cross with the REAR (right) fist. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready stance.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the rear shoulder and hip rotate back, the rear fist pulled to the ribs.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: hip and shoulder rotate forward, the rear fist drives out, the back heel lifts.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the arm fully straight, the whole body turned toward the target.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: recoil, the fist coming back.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: ready stance.
```
Timing: 20 · 20 · 20 · 20 · 20 · 20 · 20 · 65 (HIT) · 20 · 20 · 20 · 60 (325 ms in all). Live frame: 8.

### A3. Hook (Attack x3) · 12 frames
```
ACTION: Lead-hand hook. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: lead elbow raised to shoulder height, fist cocked beside the ear, knees bend.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: body turns through, elbow leading.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the fist sweeping in a horizontal arc in front of the face, arm bent at the elbow, chest turned square to the camera's right.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: overswing, weight on the front foot.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: recover.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 75 (HIT) · 25 · 25 · 25 · 70 (390 ms in all). Live frame: 8.

### A4. Roundhouse (Attack x4) · 12 frames
```
ACTION: A spinning back kick. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: he turns his back toward the target, head still looking over the shoulder.
3 KEY: the back to the target, kicking leg lifting, knee high.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leg whips round at hip height, torso leaning away.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the leg fully extended at the target, heel first.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: he keeps turning, leg still high.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: the leg comes down, weight settles.
12 KEY: ready.
```
Timing: 70 · 70 · 30 · 30 · 20 · 20 · 70 (HIT) · 20 · 20 · 20 · 70 · 70 (510 ms in all). Live frame: 7.

### A5. Crescent Backfist (Heavy) · 12 frames
```
ACTION: A stepping spin that lands the back of the fist twice. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: coil: weight sinks onto the back leg, lead fist cocked across the chest.
3 KEY: a long step forward, body starting to turn.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: half-turn, back to the target, arm tucked.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: the arm whips out, back of the fist leading, first hit.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the arm sweeps past, still turning, second hit (keep it nearly the same pose as the first hit).
10 in-between: halfway from frame 9 to frame 11.
11 KEY: the turn completes, he faces the target again, feet planted.
12 KEY: ready.
```
Timing: 80 · 60 · 30 · 30 · 25 · 25 · 65 (HIT) · 30 · 30 (HIT) · 40 · 40 · 80 (535 ms in all). Live frames: 7, 9.

### A6. Reeling Palms (Heavy, Heavy) · 12 frames
```
ACTION: Two palm strikes that drag the foe in. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: lead palm pulled to the chest.
3 in-between: halfway from frame 2 to frame 4.
4 KEY: lead palm driven out, fingers up, arm straight.
5 in-between: halfway from frame 4 to frame 6.
6 KEY: contact: the palm at full extension, rear hand drawn back.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: the lead hand hauls back as the rear palm drives out.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: contact: rear palm at full extension, the lead hand at the hip.
11 KEY: both hands draw in toward the chest.
12 KEY: ready.
```
Timing: 55 · 20 · 20 · 30 · 30 · 70 (HIT) · 20 · 20 · 20 · 70 (HIT) · 60 · 60 (475 ms in all). Live frames: 6, 10.

### A7. Dragon's Wake (Heavy x3) · 12 frames
```
ACTION: A storm of palms, then a double burst. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: both palms drawn back at the hips, knees bent.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: left palm thrust out, right drawn back.
6 KEY: right palm thrust out, left drawn back (a mirror of the previous palm).
7 KEY: left palm out again, the body a little higher on his toes.
8 KEY: right palm out again, one heel lifted.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: both palms drawn to the chest, crouched, coiling.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: both palms thrust out together at chest height, arms straight, body fully extended: the burst.
```
Timing: 30 · 30 · 30 · 30 · 50 · 50 · 50 · 25 · 25 · 45 · 45 · 120 (HIT, the burst) (530 ms in all). Live frame: 12. Frames 5 to 9 loop while the storm runs.

### A8. Lifting Knee (after Reeling Palms: Heavy, Heavy, Attack) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready, both hands low in front as if holding someone.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: hands pull down and in.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the rear knee drives up and forward to chest height, torso leaning back a little.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the knee at the top, foot tucked, whole body rising, the heel of the planted foot lifting.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he rises into the air a few pixels, knee still high.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: settles back, foot coming down.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 80 (HIT) · 25 · 25 · 25 · 80 (405 ms in all). Live frame: 8.

### A9. Shoulder Bash (Attack, Heavy) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouch, lead shoulder dropped, both fists clenched at the belt.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: a driving step, the shoulder leading, head down behind it.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the whole body lunging forward, shoulder at the target, back leg straight and pushing.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the lunge carries on a little, torso still low.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: straightening up into the ready stance.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 90 (HIT) · 25 · 25 · 25 · 70 (405 ms in all). Live frame: 8.

### A10. Whirlwind Kick (Attack, Attack, Heavy) · 12 frames
```
ACTION: A spinning kick that goes all the way round and hits on both sides. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: a small hop off the back foot, turning.
3 in-between: halfway from frame 2 to frame 4.
4 KEY: airborne, rotating, the kicking leg starting to rise.
5 in-between: halfway from frame 4 to frame 6.
6 KEY: airborne, facing away from the target, the leg out straight.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: airborne, facing the target again, the leg still out (a second hit).
9 in-between: halfway from frame 8 to frame 10.
10 KEY: airborne, the leg lower.
11 KEY: he lands with knees bent.
12 KEY: ready.
```
Timing: 60 · 30 · 30 · 30 · 30 · 70 (HIT) · 35 · 35 (HIT) · 30 · 30 · 70 · 70 (520 ms in all). Live frames: 6, 8. (Frames 4 to 10 are in the air, so their feet are above the shared line.)

### A11. Sky Hammer (Heavy, Attack) · 12 frames
```
ACTION: A leaping overhead double-fist smash. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: knees bend deeply, both fists clasped behind the head.
3 KEY: he leaps, both fists clasped high.
4 KEY: the top of the jump, fists above the head, back arched.
5 in-between: halfway from frame 4 to frame 6.
6 KEY: the fists swing down.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: contact: both fists clasped, arms straight down in front, body bent forward, still in the air.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he lands crouched, fists low.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: rises to ready.
```
Timing: 80 · 70 · 70 · 35 · 35 · 25 · 25 · 80 (HIT) · 30 · 30 · 30 · 90 (600 ms in all). Live frame: 8.

### A12. Rising Fist (hold Attack) · 12 frames
```
ACTION: A rising uppercut that lifts him off the ground. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: ready.
2 KEY: he sinks into a deep crouch, rear fist low by the knee.
3 KEY: coiled as low as he goes, the weight on the back leg.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he drives upward, the fist travelling up the line of his body.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the fist at head height, arm straight up and slightly forward, body leaving the ground.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: at the top of the rise, fist at full extension above his head, feet well off the line.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: falling, arm still up.
12 KEY: lands in a crouch, then the ready stance.
```
Timing: 90 · 90 · 45 · 45 · 30 · 30 · 70 (HIT) · 25 · 25 · 25 · 70 · 90 (635 ms in all). Live frame: 7. (Frames 7 to 11 leave the shared line.)

---

## 4. B. Dodge attacks (an attack pressed during or just after a dodge)

A **dodge attack** starts from the dodge roll (he is low, moving fast, still inside the dodge's invulnerability) and is
SR1's `R` move (Attack) and `RH` move (Heavy). It is NOT the dash attack (section 6): the dodge attack begins from a
crouch low to the ground, the dash attack from a full run upright.

For every sheet in this section, tell ChatGPT: *"Frame 1 is the last moment of a dodge: he is crouched low, leaning forward, one hand brushing the ground, as if he has just slid or rolled into position."*

### B1. Slipping Cross (unarmed, Attack out of a dodge) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: low crouched slide, leaning forward.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he stays low and drives off the back foot.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the rear fist cocks beside the hip.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: a long rear-hand punch, arm fully straight, body stretched forward and low, front knee bent.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the arm stays out, body rising slightly.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: straightens up into the ready stance.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 85 (HIT) · 25 · 25 · 25 · 70 (400 ms in all). Live frame: 8.

### B2. Flying Side Kick (unarmed, Heavy out of a dodge) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: low crouched.
2 KEY: he springs, leaving the ground, the back knee tucking.
3 KEY: airborne, body tilting back, the lead leg drawing up.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: airborne, the lead heel driven out flat at chest height, the body horizontal, the arms out for balance.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the leg at full extension, toes pointed back, flat.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: still flying, leg slowly bending.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: coming down, the leg lowering.
12 KEY: lands in a crouch.
```
Timing: 60 · 55 · 30 · 30 · 30 · 30 · 85 (HIT) · 25 · 25 · 25 · 70 · 90 (555 ms in all). Live frame: 7. (Frames 2 to 11 leave the shared line.)

### B3. Low Lunge (rapier, Attack out of a dodge) · 12 frames
```
ACTION: The rapier is DRAWN. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: low crouched slide, rapier hand trailing.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he stays low and pulls the arm back.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the back leg pushes, the point comes forward.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: a very long, very low lunge, the front knee deeply bent, the back leg straight, the rapier arm fully extended just above the ground, the torso almost parallel to it.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the thrust holds, the cloak billows forward.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: he recovers to the fencer's guard.
```
Timing: 30 · 30 · 25 · 25 · 20 · 20 · 20 · 85 (HIT) · 25 · 25 · 25 · 80 (410 ms in all). Live frame: 8. It covers a lot of ground (he runs on past the foe).

---

## 5. C. Air attacks

In the air his feet are off the shared line; show that by drawing the whole body higher in the cell, but keep the figure the same size. Include one sentence in each request: *"He is in mid-air throughout: no ground, nothing beneath his feet."*

### C1. Unarmed Air Jab (Attack in the air) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, tucked, knees up.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: lead fist drawn back.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: jab thrown, arm out.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: arm straight.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: recoil.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: tucked again, falling.
```
Timing: 25 · 25 · 25 · 25 · 20 · 20 · 20 · 60 (HIT) · 20 · 20 · 20 · 60 (340 ms in all). Live frame: 8.

### C2. Unarmed Air Kick (Attack, Attack in the air) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, tucked.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the lead knee rises to the chest.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leg snaps out.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the leg at full extension at chest height, heel leading, torso leaning back.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the leg retracts.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: tucked, falling.
```
Timing: 25 · 25 · 25 · 25 · 20 · 20 · 20 · 65 (HIT) · 20 · 20 · 20 · 60 (345 ms in all). Live frame: 8.

### C3. Air Spike (Attack x3 in the air) · 12 frames
```
ACTION: A downward strike that drives the foe to the ground. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, both fists raised overhead.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: body arching back.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he swings both fists, whole body folding forward.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the clasped fists pointing straight down, head down, legs trailing behind and above.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the follow-through.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: falling, arms loose.
```
Timing: 35 · 35 · 30 · 30 · 20 · 20 · 20 · 80 (HIT) · 25 · 25 · 25 · 70 (415 ms in all). Live frame: 8.

### C4. Tornado Kick (Heavy in the air) · 12 frames
```
ACTION: A spinning hook kick. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, tucked.
2 KEY: starts to rotate, the leg lifting.
3 KEY: back to the target, the leg whipping round, head turned over the shoulder.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the leg out flat at head height, heel first.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the leg at full extension, body horizontal.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: still rotating, leg lowering.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: facing the target again, knees tucked.
12 KEY: falling, legs ready for landing.
```
Timing: 55 · 55 · 30 · 30 · 30 · 30 · 85 (HIT) · 20 · 20 · 20 · 60 · 70 (505 ms in all). Live frame: 7.

### C5. Superman Punch (Attack in a running jump) · 12 frames
```
ACTION: Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne from a run, leaning forward.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: a bound, the rear fist cocked.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he stretches out flat, face-down in the air, the rear arm punching forward, the legs straight behind.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the whole body horizontal, one fist at the end of an outstretched arm, the other tucked, the legs together.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the flight carries on, the arm still out.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: landing, the knees bending.
```
Timing: 30 · 30 · 30 · 30 · 20 · 20 · 20 · 90 (HIT) · 25 · 25 · 25 · 80 (425 ms in all). Live frame: 8.

### C6. Rapier Air Slash 2 (Attack, Attack in the air) · 12 frames
```
ACTION: The rapier is DRAWN. This is the second air slash (the first already exists, the sheet called `air_light`). Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, point forward.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the blade drawn back across the body.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: a diagonal slash sweeping from high to low.
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY: contact: the blade at the end of the sweep, the arm straight, the body turned.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: follow-through, the blade low.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: falling in guard.
```
Timing: 30 · 30 · 30 · 30 · 20 · 20 · 20 · 70 (HIT) · 20 · 20 · 20 · 65 (375 ms in all). Live frame: 8.

### C7. Falling Petal (rapier, Heavy in the air) · 12 frames
```
ACTION: A pirouette in mid-air with the point spiralling down. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: airborne, rapier raised.
2 KEY: he starts to spin, the blade out at hip height.
3 KEY: the spin, the blade level, the cloak flaring wide.
4 KEY: the blade drawn down, pointing at a diagonal.
5 in-between: halfway from frame 4 to frame 6.
6 KEY: the spin, the blade pointing steeply down.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: contact: the point straight down, the body vertical, cloak spiralling.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the spin slows, the blade lowering.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: falling, ready to land.
```
Timing: 55 · 55 · 60 · 30 · 30 · 30 · 30 · 80 (HIT) · 25 · 25 · 25 · 70 (515 ms in all). Live frame: 8.

---

## 6. D. Dash attacks (attack while RUNNING) · optional, for contrast

Do **not** confuse these with section 4. A dash attack starts from an upright run with the body leaning forward; no
crouch, no dodge. They are SR1's `D` (Attack off the run) and `DX` (Heavy off the run).

### D1. Running Haymaker (unarmed) · N frames
1 mid-run; 2 the fist raised high above the head; 3 held at the top, body leaning back; 4 contact: a short overhand down and forward, body pitching forward behind it; 5 the fist low, still running; 6 slowing to ready.
Timing: 50 · 60 · 70 · 90 (HIT) · 70 · 70.

### D2. Charging Front Kick (unarmed) · N frames
1 mid-run; 2 a long stride; 3 the lead knee rises; 4 contact: the heel driven straight out at belly height, leaning back, still moving; 5 the leg lowers; 6 settles.
Timing: 50 · 50 · 60 · 85 (HIT) · 70 · 70.

### D3. Backspin Flèche (rapier) · N frames
a spin into a long thrust: 1 mid-run, the point forward; 2 the body winds back, the blade swung behind; 3 a full spin, back to the target; 4 the spin completing, the rapier arm swinging round; 5 contact: a flèche, the whole body horizontal and flying, the point at full extension; 6 the point still out, the body descending; 7 landing in a lunge; 8 recovers to guard.
Timing: 55 · 55 · 55 · 55 · 90 (HIT) · 70 · 70 · 80.

### D4. Rushing Cut (rapier) · N frames
a long high-to-low cut on the run: 1 mid-run; 2 the blade lifted high behind the head; 3 the blade at the top, the body leaning back; 4 contact: the blade slashing down and forward, the body pitched forward; 5 low follow-through; 6 recovery.
Timing: 50 · 60 · 70 · 90 (HIT) · 70 · 70.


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

## 7b. F. A better walk cycle, from SR1's reference frames

The reference frames are in `art/reference/sr1-walk/` (captured from the original game, nothing redrawn):

- `sr1_walk_drawn.png`: 4 x 2 sheet, 8 frames, SR1's hero walking with a blade in hand. `sr1_walk_drawn_labeled.png` is the same with the phase named on each frame.
- `sr1_walk_sheathed.png`: the same walk with empty hands (arms swing freely). `..._labeled.png` likewise.
- `sr1_walk_drawn_1.png` ... `_8.png` and `sr1_walk_sheathed_1.png` ... `_8.png`: the single frames, if one-at-a-time works better.

These are for **motion only**. SR1's hero is a different, flatter drawing; copy the poses and the rhythm, never the face, costume or line style (image 1 and 2 decide how he looks).

**What makes SR1's walk good (it comes straight from the original's gait code):**
- One full cycle (two steps) is 0.57 s; 8 frames is about 71 ms a frame. Frames 1 and 5 are the "passing" poses (legs together, body highest), frames 3 and 7 are the "contact" poses (legs furthest apart, body lowest, the hips dip about a pixel-row or two), and frames 2, 4, 6, 8 are the in-betweens.
- The arms swing against the legs: when the right leg is forward the left arm is forward. Sheathed, the swing is wide. With a blade in hand the sword arm barely swings (it carries the blade low and forward) and the free arm does the swinging.
- The body leans forward a hair and rocks very slightly twice per cycle (once per step). The head stays level. No torso bobbing beyond the hip dip.
- The cloak streams further back at the contact frames and settles at the passing frames, trailing a beat behind the body.

### F1. Walk, sword drawn (8 frames), request
Attach: image 1 = Corwin (idle sheet), image 2 = `walk-sword.png` (the current walk, for scale and layout only), image 3 = `sr1_walk_drawn.png` (the motion reference).

Paste the lock block (section 1, with DRAWN), then:
```
ACTION: a walk cycle, 8 frames, looping. Image 3 is a POSE REFERENCE ONLY: copy its rhythm and the leg, arm and body
positions of each frame in order, but draw Corwin exactly as in images 1 and 2. Do not copy the figure in image 3.
He walks to the right at an easy, confident pace; the rapier is in his right hand, point low and forward, close to the
body, and it hardly swings. Frames:
1 passing: legs together, the back foot just leaving the ground, body at its highest, left arm slightly forward.
2 down: the front leg reaching, the body starting to drop, the cloak starting to stream back.
3 contact: the front heel about to land, legs furthest apart, body at its lowest, the free arm swung forward, the cloak
  streaming furthest back.
4 up: weight over the front foot, the back leg swinging forward, the body rising.
5 passing again, the other leg: legs together, the body at its highest.
6 down: as 2 on the other side.
7 contact: as 3 on the other side, the free arm swung back this time.
8 up: as 4 on the other side, leading back into frame 1.
Frame 8 must flow into frame 1 with no jump, because the cycle loops.
```

### F2. Walk, sheathed (8 frames), request
Attach: image 1 = Corwin (`idle-unarmed.png`), image 2 = `walk.png`, image 3 = `sr1_walk_sheathed.png`. Paste the lock block (SHEATHED), then the same ACTION text but replace the third sentence with:
```
His hands are free: both arms swing in opposition to the legs, a relaxed swing from the shoulder, elbows slightly bent,
the sheathed rapier hanging at his left hip and swaying a little with the stride.
```

### F3. The high frame-rate walk: 32 frames per cycle
For a much smoother walk, SR1's cycle is captured again at 32 frames (one frame every 1/32 of the cycle, about 18 ms at SR1's pace), sword drawn and sheathed. Files in `art/reference/sr1-walk/`:

- `sr1_walk_drawn_32.png` / `sr1_walk_sheathed_32.png`: all 32 frames, 8 columns x 4 rows (an overview; too big to ask ChatGPT to draw in one go).
- `..._32_A_frames01-16.png` and `..._32_B_frames17-32.png`: the two halves, 4 x 4 each. These are the ones to attach. The `_labeled` versions name every frame.
- `frames32/sr1_walk_drawn_01.png` ... `_32.png` (and `sheathed`): one file per frame.

Frame 1 and 17 are the passing poses, 9 and 25 the contact poses; 32 flows into 1.

**How to ask for 32 frames.** ChatGPT cannot draw 32 matching figures in one image. Ask for **four requests of 8 frames** (a 4 x 2 sheet each, the same layout as every other sheet): frames 1-8, 9-16, 17-24, 25-32. Keep the four in ONE chat, and attach the first finished sheet to each later request so the figure stays identical.

For each quarter, paste the lock block (DRAWN or SHEATHED), then:
```
ACTION: part [1 of 4] of a 32-frame walk cycle (this sheet is frames [1-8]). Image 3 is a POSE REFERENCE ONLY: it shows
the whole half of the cycle in 16 frames; draw only frames [1] to [8] of it, in order, copying the leg, arm, body and
cloak position of each frame. Draw Corwin exactly as in images 1 and 2, not the figure in image 3.
Consecutive frames differ by only a small step (each is 1/32 of a stride), so the figure barely changes from one frame
to the next: legs move a few pixels, the cloak drifts a little, the arm swings a little. Do not exaggerate; the smooth
motion comes from the many small steps.
[for quarters 2 to 4:] Image 4 is the previous quarter I already approved: frame [first] of this sheet continues
directly from its last frame, in the same size and the same style.
```
Quarter 1 uses `..._A_` frames 1-8, quarter 2 the same sheet frames 9-16, quarter 3 the `_B_` sheet frames 17-24, quarter 4 the `_B_` sheet frames 25-32.

After the four are done, send the combined check:
```
Here are the four sheets of one 32-frame walk cycle, in order. Check that frame 8 flows into frame 9, 16 into 17, 24
into 25 and 32 into 1 with no jump in size, position of the boots, or the cloak. List any frame that jumps.
```

I will set the timing to whatever you like (SR1's pace is about 18 ms a frame, i.e. a 0.57 s cycle; Corwin's current walk is 90 ms for 8 frames, a 0.72 s cycle, which would be 22 ms a frame at 32 frames). The engine already reads any frame count.

### If the walk comes out stiff or off-model
```
Same image. The pose reference (image 3) shows a body that drops at the contact frames (3 and 7) and rises at the
passing frames (1 and 5), with arms swinging against the legs. Redraw frames 2 to 4 and 6 to 8 to show that clearly,
and keep the boots on one baseline.
```

I will use it at 90 ms a frame like the current walk unless you want SR1's faster 71 ms; say which.

---

## 7c. G. More sword combos (starting with the light-attack chain)

Right now the rapier's light chain (Attack, Attack, Attack, Attack) plays the SAME kit swing for its first two hits, and
several other moves borrow another move's frames. To make each step of the chain read differently, here are the sheets
to ask for, in order of how much they will improve the feel. All are DRAWN (sword in the right hand) and use the lock
block. The rapier's tree and timings are from SR1; the frames are suggested so each blow chains from the one before.

Chain: **L** rising cut (the kit's `light.png`, already supplied) -> **LL** reverse cut -> **LLL** Flèche -> **LLLL** Flourish (kit) ; **LLH** Thousand Needles.

Start every request with this line: *"Image 2 is his existing light attack, a pivoting rising cut. This new blow follows it in a combo: frame 1 starts from where that blow ends."*

### G1. LL, Reverse Cut (the second light attack) · 12 frames
```
ACTION: A descending cut from the opposite side that answers the first rising cut. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: the rapier raised high on his right after the first cut, body turned, weight on the back foot.
2 KEY: a quick small step forward, the blade starting to drop.
3 KEY: the blade sweeping down across his body, hips turning in, the cloak whipping round.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the sweep passes through the middle, the arm extending.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: a downward diagonal cut from high right to low left, arm almost straight, front knee bent, the point low.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the blade follows through low, at his left hip, the body turned.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: he steps the back foot up, the blade lifting back to guard.
12 KEY: the fencer's guard, ready for the next blow.
```
Timing: 40 · 50 · 30 · 30 · 20 · 20 · 75 (HIT) · 20 · 20 · 20 · 65 · 65 (455 ms in all). Live frame: 7.

### G2. LLL, Flèche (the third light attack) · 12 frames
```
ACTION: A running thrust that crosses the gap (SR1: a flèche, 88 reach, big lunge). Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard, weight shifting back.
2 KEY: crouch low behind the front leg, the rapier arm drawn back at the hip, point forward.
3 KEY: he launches off the back foot, the body leaning far forward.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: mid-run, almost horizontal, the point leading, the back leg trailing.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the body fully extended and horizontal-ish, the rapier arm and blade in one straight line, both feet nearly off the ground, the cloak flying out behind.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the point still out, the body sinking, the front foot landing.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: a long recovery step, the blade lifting.
12 KEY: the guard stance.
```
Timing: 60 · 70 · 25 · 25 · 20 · 20 · 80 (HIT) · 20 · 20 · 20 · 70 · 70 (500 ms in all). Live frame: 7.

### G3. LLH, Thousand Needles (light, light, heavy) · 12 frames
```
ACTION: A flurry of thrusts. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the arm drawn back.
4 KEY: first thrust straight ahead at chest height, hips and shoulders turned a little.
5 KEY: second thrust, the arm a little higher, the back foot in a different position.
6 KEY: third thrust, at chest height again, the weight on the other foot.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: fourth thrust, a little lower, the shoulders turned the other way.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the last thrust, the biggest: the arm fully extended.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: recover to guard.
```
Timing: 30 · 30 · 55 · 45 · 45 · 20 · 20 · 20 · 20 · 80 (HIT) · 35 · 35 (435 ms in all). Live frame: 10. Frames 4 to 9 repeat while the flurry runs (live frames 4 to 11).

### G4. HHH, Starfall Flurry (heavy x3) · 12 frames
```
ACTION: A storm of fast thrusts that go up as well as forward, in a wider stance than the Thousand Needles. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 in-between: halfway from frame 1 to frame 3.
3 KEY: crouch, the blade drawn back.
4 KEY: a thrust at head height.
5 KEY: a thrust at chest height.
6 KEY: a thrust at head height, a different footing.
7 in-between: halfway from frame 6 to frame 8.
8 KEY: a thrust at chest height, a different footing.
9 in-between: halfway from frame 8 to frame 10.
10 KEY: a leap with a final upward thrust, feet off the ground.
11 in-between: halfway from frame 10 to frame 12.
12 KEY: lands in guard.
```
Timing: 30 · 30 · 60 · 45 · 45 · 20 · 20 · 20 · 20 · 85 (HIT) · 40 · 40 (455 ms in all). Live frame: 10.

### G5. HL, Moulinet (heavy, light) · 12 frames
```
ACTION: A whirling cut that hits on both sides. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 KEY: the blade lifts above the head.
3 KEY: a first circle, the blade at shoulder height going round.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the blade at his back.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: the blade at his left, the body turning.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the blade at the front, a full circle.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: a second half-circle and a stop, the point low.
12 KEY: guard.
```
Timing: 60 · 55 · 30 · 30 · 30 · 30 · 30 · 30 · 30 · 30 · 70 · 70 (495 ms in all). Frames 3 to 10 are live.

### G6. HH, Balestra (heavy, heavy) · 12 frames
```
ACTION: A little forward jump into the thrust. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 KEY: the knees bend, the blade drawn back.
3 KEY: he hops forward, both feet off the ground, the arm cocking.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: airborne, the front foot reaching.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: both feet landing, the rapier arm fully extended in a lunge, the body low.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the lunge held, the back leg straight.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: recovery, the blade lifting.
12 KEY: guard.
```
Timing: 70 · 60 · 25 · 25 · 20 · 20 · 80 (HIT) · 25 · 25 · 25 · 70 · 70 (515 ms in all). Live frame: 7.

### G7. LH, Crescent Flick (light, heavy) · 12 frames
```
ACTION: A flick that launches the foe. Twelve frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little.
1 KEY: guard.
2 KEY: the blade swung low behind him.
3 KEY: a step forward, the blade sweeping up from low.
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the blade passing his hip.
6 in-between: halfway from frame 5 to frame 7.
7 KEY: contact: the point flicking upward, the arm bent, a small hop off the ground.
8 in-between: halfway from frame 7 to frame 9.
9 KEY: the point at its highest, the body rising.
10 in-between: halfway from frame 9 to frame 11.
11 KEY: he lands, the blade coming down.
12 KEY: guard.
```
Timing: 60 · 55 · 25 · 25 · 20 · 20 · 80 (HIT) · 25 · 25 · 25 · 70 · 70 (500 ms in all). Live frame: 7.

### Make them chain
The first one or two frames of every move should be close to frame 12 of the move before it, so the rapier's guard stance is the one common pose. When you ask for a whole row of them, keep the guard stance identical in all of them. If a chain still reads as "the same swing twice", send this correction with the two sheets attached:
```
These two blows read as the same motion. The second must clearly be a different cut: reversed direction (high right to
low left), a different step, the body turning the other way. Redraw it, keeping everything else.
```

---

## 7d. H. The light combo, paste-ready (matching the swing you like)

You like the current light attack (`light.png`), so these three request sheets continue it: **LL** a reverse cut, **LLL**
the Flèche, **LLLL** the Flourish finisher. The first light attack stays exactly as it is. Each request below is complete:
copy the whole block into a new ChatGPT message, and **attach the two images named here** first.

- **Image 1:** `idle.png` (who Corwin is).
- **Image 2:** `light.png` (the swing to match).
- For blows 2 and 3, also attach the sheet you approved for the blow before as **image 3**, and add the line:
  *"Image 3 is the previous blow, already approved. Frame 1 of this sheet continues directly from its last frame."*

These replace sections G1 (LL) and G2 (LLL) above. Timings (keep them for me, do not paste): LL 40 · 40 · 35 · 35 · 30 · 30 · 30 · 70 (HIT) · 40 · 40 · 40 · 60; LLL 45 · 45 · 40 · 40 · 35 · 35 · 30 · 80 (HIT) · 45 · 45 · 40 · 60; Flourish 45 · 45 · 40 · 40 · 40 · 40 · 40 · 40 · 40 · 40 · 40 · 60, live frames 7 to 11.

### H1. LL, the reverse cut (12 frames), paste this
```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin. Image 2 is a
finished sheet of his, showing the exact drawing style, size and layout I want. Match both.

THE CHARACTER (identical in every frame)
Corwin: a lean young swordsman seen in strict side profile, facing RIGHT. Wavy dark-brown hair to the nape, short
stubble, white lace cravat. Dark quilted leather jerkin with a scale-like pattern, brown belt, dark trousers, silver
segmented plate guard on the arm and shoulder, silver knee guards, brown boots. A long, ragged, charcoal-grey cloak with
feathered torn edges streams behind him and follows his motion with a little delay. His thin rapier is DRAWN in his right hand.

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather
palette, soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
proportions and same colours in every frame.

THE SHEET
A landscape canvas, 1536 x 1024, divided into an invisible grid of 4 columns x 3 rows of equal cells (12 frames, read
left to right, top row then bottom row). One figure per cell, centred horizontally, and the soles of his feet on one
shared line near the bottom of every cell (about 7% above the cell's bottom edge), the same in every frame. The figure
is the same size in every cell. Nothing (blade, cloak, fist, kick) may cross into a neighbouring cell. Plain, flat,
single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
When a move launches him off the ground, the body leaves the shared line but the other frames stay on it.

THE ANIMATION
The frames are consecutive moments of one move, played at about 12 frames per second: a clear wind-up (anticipation),
one or two fast frames of extension, one frame of contact where the blow lands, then follow-through and a return toward
the ready stance. Motion is drawn in the limbs and cloak, never as speed lines or trails (effects are drawn separately).

THE SWING TO MATCH (image 2, `light.png`): his current light attack, a full-body, wide-stance, cloak-whipping cut. Keep that weight and that stance.

ACTION: a FLURRY: a rapid, relentless burst of cuts and thrusts, the blade never still. Twelve frames. Frames 3 to 10 are a LOOP of eight frames that
must repeat cleanly (frame 10 leads back into frame 3), because the game plays them for as long as the flurry lasts.
1 KEY: the standing guard, the blade low on his right.
2 KEY: he drops into a wide low stance, the blade pulled back, the cloak winding.
3 LOOP: a fast thrust straight forward, the arm fully extended at shoulder height, the point at the furthest reach, the body lunging in.
4 LOOP: the blade whipped back and across, a horizontal cut from his right to his left at chest height, the shoulders turning.
5 LOOP: a rising diagonal cut from low left to high right, the blade over his head at the top, the body stretched up.
6 LOOP: a downward diagonal chop from high right to low left, the blade ending low on his left, the front knee bent.
7 LOOP: a fast thrust straight forward again, the point low this time, at belt height.
8 LOOP: a reverse horizontal cut from his left to his right, the cloak whipping round.
9 LOOP: a rising cut again, steeper, the blade crossing in front of his face.
10 LOOP: a chop down to his right, the blade ending low on his right, the body set to thrust again (this leads straight back into frame 3).
11 KEY: the blade swings up and the body straightens, the cloak settling.
12 KEY: back to the standing guard, the blade low on his right (same as frame 1).
Every loop frame shows a DIFFERENT blade angle, so the cuts read as a flurry. Keep the body steady in the loop: only the arm, blade and shoulders change.
```
