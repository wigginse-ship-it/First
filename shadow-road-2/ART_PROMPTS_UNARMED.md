# Corwin unarmed: weapon-less attack animations (ChatGPT prompts)

These are new weapon-less moves, **not SR1's Fists tree**: new punches and kicks, but built to the same **slots** as the sword's attack scheme in `RAPIER.tree`, so the game binds them the same way: a *Fists* weapon with the same keys, the same chains, the same hit rules.

That means every move below fills one slot of the sword's tree, and the **frame times, hit windows, lunges and chain rules come from the art** (the same TIMED_ATTACKS system the sword uses). I will bind `kit.js`-style frame times from the tables in this file.

## 0. The whole set at a glance

| Sheet | File | Move | Slot (key press) | Frames | Layout | Live frames | Total ms |
|---|---|---|---|---|---|---|---|
| UL1 | `unarmed_ul1.png` | Step Jab | L (first Attack) | 12 | 4 x 3 | 8 | 340 |
| UL2 | `unarmed_ul2.png` | Cross | LL (second Attack) | 12 | 4 x 3 | 8 | 345 |
| UL3 | `unarmed_ul3.png` | Double Kick | LLL (third Attack: the lunging finisher) | 16 | 4 x 4 | 6, 12 | 630 |
| UL4 | `unarmed_ul4.png` | Whirlwind Kick | LLLL (fourth Attack: the finisher that hits both sides) | 16 | 4 x 4 | 4, 5, 6, 7, 8, 9, 10, 11, 12 | 560 |
| UH1 | `unarmed_uh1.png` | Push Kick | H (first Heavy) | 12 | 4 x 3 | 8 | 470 |
| UH2 | `unarmed_uh2.png` | Flying Knee | HH (second Heavy) | 12 | 4 x 3 | 7, 8 | 520 |
| UH3 | `unarmed_uh3.png` | Fist Barrage | HHH (third Heavy: the flurry) | 12 | 4 x 3 | 3, 4, 5, 6, 7, 8, 9, 10 | 425 |
| UH4 | `unarmed_uh4.png` | Crescent Kick | LH (Attack then Heavy: the launcher) | 12 | 4 x 3 | 7, 8 | 440 |
| UH5 | `unarmed_uh5.png` | Cyclone Sweep | HL (Heavy then Attack: hits both sides) | 12 | 4 x 3 | 5, 6, 7, 8, 9, 10 | 420 |
| UH6 | `unarmed_uh6.png` | Rapid Kicks | LLH (light, light, heavy: the kick flurry) | 12 | 4 x 3 | 3, 4, 5, 6, 7, 8, 9, 10 | 425 |
| UX | `unarmed_ux.png` | Rising Fist | hold Attack (the launcher) | 12 | 4 x 3 | 6, 7 | 585 |
| UA1 | `unarmed_ua1.png` | Air Jab | Attack in the air (first) | 12 | 4 x 3 | 8 | 400 |
| UA2 | `unarmed_ua2.png` | Air Kick | Attack in the air (second) | 12 | 4 x 3 | 8 | 405 |
| UA3 | `unarmed_ua3.png` | Axe Kick Spike | Attack in the air (third: the spike) | 12 | 4 x 3 | 8 | 485 |
| UA4 | `unarmed_ua4.png` | Dive Kick | hold Heavy in the air (the dive) | 12 | 4 x 3 | 4, 5, 6, 7, 8, 9 | 590 |
| UA5 | `unarmed_ua5.png` | Air Cyclone | Heavy in the air (hits both sides) | 12 | 4 x 3 | 4, 5, 6, 7, 8, 9 | 420 |
| UA6 | `unarmed_ua6.png` | Flying Side Kick | Attack during a running jump | 12 | 4 x 3 | 7, 8 | 485 |
| UD1 | `unarmed_ud1.png` | Slide Kick | Attack off a run | 12 | 4 x 3 | 7, 8 | 505 |
| UD2 | `unarmed_ud2.png` | Shoulder Ram | Heavy off a run | 12 | 4 x 3 | 7, 8 | 500 |
| UR1 | `unarmed_ur1.png` | Slip Counter | Attack out of a dodge | 12 | 4 x 3 | 8 | 425 |
| UR2 | `unarmed_ur2.png` | Hammer Smash | Heavy out of a dodge | 12 | 4 x 3 | 8, 9 | 595 |

**21 sheets, 260 frames.** Everything is one sheet per move.

The chain tree they build (same as the sword's):

```
L    Step Jab
 L    Cross
  L    Double Kick (hits twice, lunges)
   L    Whirlwind Kick (hits both sides, knocks down)
  H    Rapid Kicks (flurry)
 H    Crescent Kick (launcher)
H    Push Kick (long reach)
 H    Flying Knee
  H    Fist Barrage (flurry)
 L    Cyclone Sweep (hits both sides)
hold L   Rising Fist (launcher)

in the air:       L Air Jab, L Air Kick, L Axe Kick Spike (spike); hold H Dive Kick; H Air Cyclone; running jump + L Flying Side Kick
off a run:        L Slide Kick, H Shoulder Ram
out of a dodge:   L Slip Counter, H Hammer Smash
```

## 1. How to run these (read once)

- **One sheet per message, in a fresh chat message.** Attach **image 1** = Corwin with his sword sheathed (`idle_sheathed`, e.g. the first frame, or the full sheet) and **image 2** = a finished sheet for style and size (use `idle_sheathed.png`, the whole sheet; the sword sheets show a sword, so use them only if you need to say "same weight as these swings"). **After UL1 is approved, attach it as image 3 on every later request** with the line: *"Image 3 is the first approved unarmed sheet: same body, same proportions, same colours, same size."*
- Paste the **LOCK BLOCK**, then that move's block. Each block states its own layout (4 x 3 for 12 frames, 4 x 4 for 16 frames).
- If the grid is wrong: *"Regenerate with the same layout: exactly 4 columns x 3 rows, 12 equal cells."* If a leg or the cloak crosses a cell edge: *"shrink the whole figure to about 75% of the cell width, the same size in every cell."*
- Each sheet starts from and ends near the **ready stance**, so any move can follow any other; the exceptions are noted in the move (air, run and dodge moves start and end in their own poses).
- The key frames are marked **KEY** and **CONTACT**; in-betweens are described so the motion stays smooth.

## 2. The lock block (paste at the top of EVERY request)

```
You are drawing one animation sprite sheet for a 2D dark-fantasy beat-'em-up. Image 1 is the hero, Corwin, with his sword
sheathed. Image 2 is a finished sheet of his, showing the exact drawing style, size and layout I want. Match both.

THE CHARACTER (identical in every frame)
Corwin: a lean young fighter seen in strict side profile, facing RIGHT. Wavy dark-brown hair to the nape, short stubble,
white lace cravat. Dark quilted leather jerkin with a scale-like pattern, brown belt, dark trousers, silver segmented plate
guard on the arm and shoulder, silver knee guards, brown boots. A long, ragged, charcoal-grey cloak with feathered torn
edges streams behind him and follows his motion with a little delay. He is UNARMED: his thin rapier stays SHEATHED at his
left hip in every frame, hilt toward the front, and never leaves the scabbard. Bare fists and bare boots; nothing in his
hands.

THE STYLE
Painterly dark-fantasy pixel-art: chunky hand-pixelled shapes with dry-brush texture, muted pewter / charcoal / leather
palette, soft light from the upper left, forms separated by value instead of black outlines. Same body size, same
proportions and same colours in every frame. Heavy, grounded, athletic: wide stances, real weight in every blow, the
hips and shoulders driving each strike, the cloak whipping a beat behind the body.

THE SHEET
A landscape canvas, 1536 x 1024, divided into an invisible grid of equal cells (the request says 4 columns x 3 rows for
12 frames, or 4 columns x 4 rows for 16), read left to right, top row then bottom row. One figure per cell, centred
horizontally, and the soles of his feet on one shared line near the bottom of every cell (about 7% above the cell's bottom
edge), the same in every frame. The figure is the same size in every cell. Nothing (fist, leg, cloak) may cross into a
neighbouring cell: if a kick or punch is long, keep the whole figure small enough that it fits, the same size in every
cell. Plain, flat, single-colour background (#C8B8A0), no ground line, no shadow, no text, no frame numbers, no grid lines.
When a move takes him off the ground (jumps, flying kicks, dives), the body leaves the shared line but the other frames stay on it.

THE ANIMATION
The frames are consecutive moments of one move, played at about 12 frames per second: a clear wind-up (anticipation),
one or two fast frames of extension, one frame of contact where the blow lands, then follow-through and a return toward
the ready stance. Motion is drawn in the limbs and cloak, never as speed lines, trails, dust or impact flashes (effects
are drawn separately). Consecutive frames differ only a little: never a jump.
```

---

## 3. The moves

### 3.1 Ground chain

#### UL1. Step Jab (L (first Attack)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: the first blow of the combo: a fast step-in jab with the lead (left) fist. A short, snappy, committed blow, a little crouch before it and a snap back after it, so it chains out of and back into the ready stance.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the shoulders dip and turn a little away, the lead fist pulled back to the ribs, weight loading onto the back leg, the cloak starting to wind
4 in-between: halfway from frame 3 to frame 5.
5 KEY: deep coil: knees bent, lead shoulder pulled back, the rear leg driving, the lead foot lifting to step
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): contact: the lead foot has stepped forward and planted, the lead arm fully straight at shoulder height, the fist at the furthest point, the torso leaning in, the rear fist guarding the chin
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the fist snaps back to the cheek, the front knee still bent, the cloak surging forward over the punch
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 25 · 25 · 25 · 25 · 20 · 20 · 20 · 60 (HIT) · 25 · 25 · 30 · 40 (340 ms). Live frames: 8. Live frame 8. Chains into UL2.

#### UL2. Cross (LL (second Attack)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: the second blow: a rear-hand cross. It must clearly be a different motion from the jab (UL1): the REAR (right) fist drives straight out, the hips and shoulders rotating through the blow, the whole body turning to face the target.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (the pose where the jab ended)
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he drops his weight onto the lead leg, the rear fist cocked back by the right ribs, the shoulders turning away
4 in-between: halfway from frame 3 to frame 5.
5 KEY: coil: the hips and shoulders turned furthest from the target, the rear heel lifting, the rear fist low and back, the cloak wound behind
6 in-between: the rear foot pivoting and the hips starting to whip round.
7 in-between: the hips mostly rotated, the rear fist halfway out.
8 KEY (CONTACT): contact: the rear arm fully straight at shoulder height, the rear fist at the furthest point, the hips fully rotated so the chest faces the target, the rear heel up, the front knee bent
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the rear fist snaps back, the hips swinging back, the body settling, the cloak whipping forward over the blow
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 25 · 25 · 25 · 25 · 20 · 20 · 20 · 65 (HIT) · 25 · 25 · 30 · 40 (345 ms). Live frames: 8. Live frame 8. Chains into UL3.

#### UL3. Double Kick (LLL (third Attack: the lunging finisher)) · 16 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: the third blow, a lunging finisher that hits TWICE and covers a lot of ground: a fast lead-leg snap kick, then, without putting the foot down, a spinning rear-leg roundhouse that lands further forward and knocks the target back. 16 frames (4 columns x 4 rows).
16 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 16 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (the pose where the cross ended)
2 in-between: he rocks his weight back, the lead knee starting to lift.
3 KEY: chamber: the lead knee lifted high to his chest, the shin folded, the standing leg bent, the fists up, the cloak winding back.
4 in-between: the hips driving forward, the chamber starting to open.
5 KEY: the lead leg snapping out, the standing foot hopping forward, the torso leaning back for balance.
6 KEY (CONTACT 1): the lead leg fully straight at waist height, the ball of the foot at the furthest point, the torso leaning back, the arms guarding.
7 in-between: the kicking leg folds back in, the body already starting to turn.
8 in-between: he turns his back to us in mid-hop, the kicking foot swinging down and forward, the rear leg cocking.
9 KEY: coil: his back three-quarters toward us, head turned over his shoulder, the rear leg cocked behind him, the cloak flung out to the left.
10 in-between: the hips whipping round, the rear leg rising.
11 in-between: the rear leg swinging out in a flat arc, the body rotating, the cloak whipping out.
12 KEY (CONTACT 2): a roundhouse: the rear leg fully straight at chest height, the heel of the foot at the furthest point, the body flat and turned, the arms spread for balance, the whole figure hurled forward.
13 in-between: the leg swings through, the body still turning.
14 KEY: follow-through: the kicking leg lands far forward, the body low and turned, the cloak whipping over.
15 in-between: he rises, bringing the fists back up.
16 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 30 · 30 · 35 · 30 · 25 · 70 (HIT) · 30 · 30 · 35 · 30 · 25 · 90 (HIT) · 35 · 45 · 40 · 50 (630 ms). Live frames: 6, 12. Twin hits: frames 6 and 12, 40% and 60% of the damage; the second knocks back. Large forward travel in the art is fine, the game also lunges him.

#### UL4. Whirlwind Kick (LLLL (fourth Attack: the finisher that hits both sides)) · 16 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 4 rows = 16 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: the fourth blow, a high spinning kick that hits BOTH sides of him several times: he leaps into a full rotation, one leg extended flat out like a propeller, then drops into a final heavy kick that knocks foes down. 16 frames (4 columns x 4 rows). In strict side view, show the spin through the poses: side, three-quarter back, back, three-quarter front, side.
16 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 16 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (the pose where the Double Kick ended)
2 in-between: he crouches and winds up the arms.
3 KEY: deep crouch, the whole body coiled, the arms swung across to the left, the cloak wound tight.
4 KEY: he springs up and off the ground, turning, the kicking leg lifting.
5 KEY (CONTACT start): airborne, spin begins: the body turned three-quarters away from us, the kicking leg extended flat out behind and to the side at hip height.
6 KEY (CONTACT): airborne: his back fully to us, the leg extended straight out to the left of the picture, the arms tucked in, the cloak flaring out wide.
7 KEY (CONTACT): airborne: three-quarters toward us, the leg extended straight out to the right, the body horizontal-ish, the cloak a full circle.
8 KEY (CONTACT): airborne, side-on again: the leg extended straight forward to the right at chest height, the arms spread, the body level.
9 KEY (CONTACT): airborne: his back to us again, the leg out at chest height, the cloak flaring.
10 KEY (CONTACT): airborne: three-quarters toward us, the leg out, the spin slowing.
11 KEY (CONTACT): airborne, side-on: the leg extended forward in the strongest kick of the spin, the whole body stretched, the arms spread.
12 KEY (CONTACT, FINAL): the last kick: the leg fully straight forward, the heel at the furthest point, the body leaning back, still airborne, the cloak whipping forward.
13 in-between: he starts to come down, the leg folding.
14 KEY: he lands in a low wide crouch, one hand touching the ground, the cloak settling over him.
15 in-between: he rises.
16 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 35 · 30 · 40 · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 60 (HIT) · 40 · 60 · 45 · 50 (560 ms). Live frames: 4, 5, 6, 7, 8, 9, 10, 11, 12. Flourish-style multi-hit: live frames 4 to 11, the last one (frame 12) knocks down.

#### UH1. Push Kick (H (first Heavy)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a long-reach, heavy straight kick, the equivalent of the rapier's Lunge: he slides forward on the standing leg and drives the lead heel into the target's middle like a battering ram. It reaches further than any punch.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he sinks back onto the rear leg, the lead knee lifting, the fists pulled in, the cloak winding back
4 in-between: halfway from frame 3 to frame 5.
5 KEY: chamber: the lead knee lifted high to his chest, the shin folded, the standing leg deeply bent, the torso leaning back
6 in-between: the leg unfolding fast, the hips driving forward.
7 in-between: the leg almost straight.
8 KEY (CONTACT): contact: the lead leg fully straight, the heel at the furthest point, the foot flexed, the body leaning back at an angle, the standing leg extended and sliding, the fists guarding, a very long line from the standing foot to the heel
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the leg stays out a beat, the body just starting to rock forward, the cloak surging forward
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 30 · 30 · 30 · 35 · 30 · 25 · 25 · 90 (HIT) · 40 · 40 · 45 · 50 (470 ms). Live frames: 8. Live frame 8. Chains into UH2 (Heavy) and UH4 (Attack).

#### UH2. Flying Knee (HH (second Heavy)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a heavy leap: he springs forward and off the ground and drives the rear knee up into the target with both fists pulling down. Twice the weight of the Push Kick, and it covers ground (the game moves him forward and up; draw him leaving the ground).
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance, the lead foot just planted (the pose where the Push Kick ended)
2 in-between: halfway from frame 1 to frame 3.
3 KEY: a deep crouch, the arms swung back, the knees bent, the cloak wound back
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he springs: the legs straightening, the feet leaving the ground, the arms swinging forward and up
6 in-between: the legs fully extended, the body rising off the ground.
7 in-between: he peaks, the knee beginning to rise.
8 KEY (CONTACT): contact: airborne, the rear knee driven up and forward to chest height, the shin folded, the lead leg trailing, both fists pulled down and in front, the torso leaning forward over the knee
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he starts to come down, the knee still raised, the body uncoiling
11 in-between: halfway from frame 10 to frame 12.
12 KEY: he lands in a deep crouch, the fists near the ground, the cloak whipping over
```

Timing (keep for me, do not paste): 40 · 40 · 35 · 35 · 30 · 30 · 30 (HIT) · 80 (HIT) · 45 · 45 · 50 · 60 (520 ms). Live frames: 7, 8. Live frames 7 to 8. The only frames on the ground are 1 to 3 and 11 to 12.

#### UH3. Fist Barrage (HHH (third Heavy: the flurry)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a rapid barrage: he plants his feet wide and throws six or more punches in a rapid alternation, left, right, left, right, with each fist driving straight out at chest height and his shoulders snapping each time. The barrage frames (3 to 10) must loop cleanly: they are repeated for as long as the flurry lasts.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (the pose where the Flying Knee ended)
2 KEY: he drops into a wide, low stance, both fists pulled back to his ribs, the cloak wound.
3 KEY (BARRAGE): the LEAD (left) fist fully extended at chest height, the shoulders squared, the rear fist at the cheek.
4 KEY (BARRAGE): the REAR (right) fist fully extended, the lead fist pulled back, the hips turning in.
5 KEY (BARRAGE): the lead fist fully extended again, a slightly different torso lean from frame 3.
6 KEY (BARRAGE): the rear fist fully extended again.
7 KEY (BARRAGE): the lead fist fully extended, the torso leaning in.
8 KEY (BARRAGE): the rear fist fully extended.
9 KEY (BARRAGE): the lead fist fully extended.
10 KEY (BARRAGE, FINAL): the rear fist fully extended, the heaviest of the set, the whole body behind it, the cloak whipping forward.
11 KEY: the arms drop, the shoulders heave, the stance still wide.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 40 · 40 · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 60 (HIT) · 50 · 60 (425 ms). Live frames: 3, 4, 5, 6, 7, 8, 9, 10. Flurry: live frames 3 to 10, repeated punches. Frames 3 to 9 must read as an alternating loop.

#### UH4. Crescent Kick (LH (Attack then Heavy: the launcher)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a rising arc kick that lifts the target into the air: the rear leg sweeps up in a big curve from low outside to high in front, the foot ending near head height as the blow lands from below.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (the pose where the jab ended)
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he sinks onto the lead leg, the rear foot lifted off the ground, the arms drawn across to the left, the body turning slightly away
4 in-between: halfway from frame 3 to frame 5.
5 KEY: coil: the rear leg swung low and back behind him, the toes pointing at the ground, the torso leaning forward, the cloak wound behind
6 in-between: the leg swinging forward and up through waist height.
7 in-between: the leg passing chest height.
8 KEY (CONTACT): contact: the rear leg whipped up in a high arc, fully straight, the instep rising to the highest point, the torso leaning back to balance, the arms spread, the lead foot on tiptoe or hopping
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the leg continues over the top of the arc, the body rotating, the cloak flying
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 30 · 30 · 30 · 30 · 25 · 25 · 25 (HIT) · 70 (HIT) · 40 · 40 · 45 · 50 (440 ms). Live frames: 7, 8. Launcher. Live frames 7 to 8.

#### UH5. Cyclone Sweep (HL (Heavy then Attack: hits both sides)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a low spinning sweep that hits BOTH sides of him, several times: he drops into a deep crouch with one hand near the ground and whips one leg round in a full circle along the floor, once, fast, like a scythe. It is the low counterpart of the Whirlwind Kick.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (the pose where the Push Kick ended)
2 in-between: he sinks, the weight dropping.
3 KEY: a very deep crouch, one hand reaching down toward the ground, the sweeping leg (the rear leg) drawn back, the cloak low behind.
4 KEY: the body starts to turn, the crouch kept low, the leg beginning to extend.
5 KEY (CONTACT start): his back three-quarters to us, still crouched, the leg out flat behind him toward the left, near the floor.
6 KEY (CONTACT): his back fully to us, the leg swept out straight to the left at ankle height.
7 KEY (CONTACT): three-quarters toward us, the leg swept straight to the right in front of the picture at ankle height, the body very low, the cloak a full circle.
8 KEY (CONTACT): side-on again, the leg extended straight forward at ankle height, the heel at the furthest point, the body low.
9 KEY (CONTACT): his back to us again, the leg out at ankle height behind him, the spin slowing.
10 KEY (CONTACT): three-quarters toward us, the spin slowing, the leg beginning to come in.
11 in-between: the leg folds in, the crouch held.
12 KEY: he rises up out of the crouch into the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip
```

Timing (keep for me, do not paste): 35 · 30 · 40 · 30 · 30 (HIT) · 30 (HIT) · 30 (HIT) · 30 (HIT) · 30 (HIT) · 30 (HIT) · 45 · 60 (420 ms). Live frames: 5, 6, 7, 8, 9, 10. Multi-hit around him: live frames 5 to 10.

#### UH6. Rapid Kicks (LLH (light, light, heavy: the kick flurry)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a rapid flurry of snap kicks: he shifts weight and fires the lead leg and the rear leg alternately, six or more kicks, each driven straight out at waist height with the hips pushing, the arms balancing. The kick frames must loop cleanly.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (the pose where the Cross ended)
2 KEY: he bounces onto his back foot, the lead knee lifting into a chamber, the fists up.
3 KEY (BARRAGE): the LEAD leg fully straight, the foot at waist height, the body leaning back slightly.
4 KEY (BARRAGE): the lead leg pulls back down, the REAR leg fully straight in a kick at waist height, the body leaning on the other leg.
5 KEY (BARRAGE): the lead leg fully straight again, the body leaning back a little more.
6 KEY (BARRAGE): the rear leg fully straight again.
7 KEY (BARRAGE): the lead leg fully straight.
8 KEY (BARRAGE): the rear leg fully straight.
9 KEY (BARRAGE): the lead leg fully straight.
10 KEY (BARRAGE, FINAL): a stronger rear-leg kick: the leg fully straight and a little higher, the whole body behind it.
11 KEY: the leg drops, the body rocks forward, the arms swing.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 40 · 40 · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 25 (HIT) · 60 (HIT) · 50 · 60 (425 ms). Live frames: 3, 4, 5, 6, 7, 8, 9, 10. Flurry: live frames 3 to 10, alternating kicks.

#### UX. Rising Fist (hold Attack (the launcher)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: the charged launcher: the held-Attack uppercut: he crouches and coils (frames 2 to 4 are the held charge), then explodes upward in a leaping uppercut that carries him off the ground. The body rises with the fist.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip
2 KEY: he sinks into a crouch, the rear fist drawn back and low at his hip, the weight loading.
3 KEY (HOLD): a deeper crouch, the whole body compressed, the rear fist low behind him, the cloak wound.
4 KEY (HOLD): the same coil, slightly tighter, the knees bent to the limit.
5 KEY: he explodes upward: the legs driving, the body unfolding, the rear fist swinging up from low.
6 KEY (CONTACT): airborne, the uppercut landing: the rear arm fully straight upward at a steep angle, the fist at the highest point, the body stretched in a long line, the feet leaving the ground, the lead arm guarding.
7 KEY (CONTACT): the highest point of the leap: the body fully stretched, the fist above his head, the cloak streaming down.
8 in-between: he starts to descend, the arm still raised.
9 KEY: he drops, the knees tucking for the landing.
10 KEY: he lands in a crouch, the cloak flaring up.
11 in-between: he rises.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (same as frame 1)
```

Timing (keep for me, do not paste): 30 · 40 · 60 · 60 · 30 · 70 (HIT) · 70 (HIT) · 40 · 40 · 50 · 45 · 50 (585 ms). Live frames: 6, 7. Frames 3 and 4 are the held charge: I will hold them while the key is held. Live frames 6 to 7.

### 3.2 Air moves (draw him airborne at the same height in every cell)

#### UA1. Air Jab (Attack in the air (first)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a quick straight punch thrown in mid-air with the lead fist, the body turning slightly into it. Draw him at the same height in every cell (airborne, feet about a quarter of the cell above the ground line).
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the shoulders dip and turn, the lead fist pulled back, the knees tucked higher
4 in-between: halfway from frame 3 to frame 5.
5 KEY: coil: the lead shoulder pulled back, the rear leg tucked, the body leaning a little back
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): contact: the lead arm fully straight at shoulder height, the fist at the furthest point, the torso leaning forward, the legs trailing a little
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the fist snaps back to the cheek, the legs coming together
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him (same as frame 1)
```

Timing (keep for me, do not paste): 30 · 30 · 30 · 30 · 25 · 25 · 25 · 60 (HIT) · 30 · 30 · 35 · 50 (400 ms). Live frames: 8. Live frame 8.

#### UA2. Air Kick (Attack in the air (second)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a forward snap kick thrown in mid-air with the lead leg: the knee lifts to a chamber, the leg snaps out straight, the body leaning back. A little more reach than the Air Jab.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him (the pose where the Air Jab ended)
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the knees tuck higher, the lead knee lifting, the fists up
4 in-between: halfway from frame 3 to frame 5.
5 KEY: chamber: the lead knee at his chest, the shin folded, the body leaning back slightly
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): contact: the lead leg fully straight forward at waist height, the foot flexed, the heel at the furthest point, the torso leaning back, the arms spread for balance
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the leg folds back in, the body rocking forward
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him (same as frame 1)
```

Timing (keep for me, do not paste): 30 · 30 · 30 · 30 · 25 · 25 · 25 · 65 (HIT) · 30 · 30 · 35 · 50 (405 ms). Live frames: 8. Live frame 8.

#### UA3. Axe Kick Spike (Attack in the air (third: the spike)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: the air finisher, a downward spike: he flips forward over his own head with one leg raised high and drives the heel down in an axe kick, driving the target into the ground. In the strike frames he is leaning head-up/feet-down at a steep angle, the heel pointing at the ground.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him (the pose where the Air Kick ended)
2 in-between: halfway from frame 1 to frame 3.
3 KEY: he tucks into a ball, the lead leg lifting high, the body starting to roll forward
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the body rolling forward over its centre, head toward the ground, the raised leg straight up above him
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): contact: the body rotated to feet-first, the lead leg fully straight and plunging steeply downward, the heel at the lowest point, the torso leaning back over it, the arms spread, the cloak streaming straight up
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he continues to drop, the leg still extended, the body straightening
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him, falling (same as frame 1)
```

Timing (keep for me, do not paste): 35 · 35 · 35 · 35 · 30 · 30 · 30 · 75 (HIT) · 40 · 40 · 45 · 55 (485 ms). Live frames: 8. Spike: live frame 8. The heel points down.

#### UA4. Dive Kick (hold Heavy in the air (the dive)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: the dive: he tucks, then plunges at a steep diagonal angle, both boots leading, the body one straight line from his head to his feet, and slams into the ground in a crouch (a shockwave is added by the game). Frames 4 to 9 are the dive and are held while he falls; draw them as one fast diving pose with tiny differences in the cloak.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him
2 KEY: he tucks, the knees to the chest, the fists tight, the cloak streaming up.
3 KEY: he rolls onto his back-diagonal, the legs thrusting forward and down.
4 KEY (DIVE): the body in a straight steep diagonal, both boots forward and down, the torso behind them, the arms back, the cloak streaming up and behind.
5 KEY (DIVE): the same diagonal, the cloak flaring.
6 KEY (DIVE): the same diagonal, the boots lower.
7 KEY (DIVE): the same diagonal, the cloak whipping.
8 KEY (DIVE): the same diagonal, the boots about to touch.
9 KEY (CONTACT): the boots slam down, the knees bending, the body collapsing into a crouch, the arms flung wide, the cloak billowing up.
10 KEY: a deep crouch, the fist on the ground, the cloak settling.
11 in-between: he rises.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip
```

Timing (keep for me, do not paste): 40 · 40 · 40 · 40 (HIT) · 40 (HIT) · 40 (HIT) · 40 (HIT) · 40 (HIT) · 100 (HIT) · 70 · 50 · 50 (590 ms). Live frames: 4, 5, 6, 7, 8, 9. Held-dive: live frames 4 to 9, the landing at 9 is the burst.

#### UA5. Air Cyclone (Heavy in the air (hits both sides)) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a spinning aerial kick that hits both sides several times: he stays airborne at one height and rotates fully, one leg extended flat out like a propeller, the arms tucked. Show the rotation through the poses: side, three-quarters back, back, three-quarters front, side.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him
2 KEY: he tucks and winds up, the arms swung across to the left, the rear leg lifting.
3 KEY: he starts to spin, the body turned three-quarters away, the leg extending.
4 KEY (CONTACT): airborne, his back to us, the leg extended straight out to the left of the picture at hip height, the cloak flaring.
5 KEY (CONTACT): three-quarters toward us, the leg extended straight to the right, the cloak a full circle.
6 KEY (CONTACT): side-on, the leg extended straight forward, the arms tucked.
7 KEY (CONTACT): back to us again, the leg out behind.
8 KEY (CONTACT): three-quarters toward us, the spin slowing.
9 KEY (CONTACT): side-on, the leg forward, the heel at the furthest point.
10 in-between: the leg folds, the spin ends.
11 KEY: the legs come down, the body straightening.
12 KEY: airborne at about the same height in every frame, the legs tucked, the lead fist up, the rear fist near the cheek, the cloak streaming up behind him (same as frame 1)
```

Timing (keep for me, do not paste): 40 · 35 · 30 · 30 (HIT) · 30 (HIT) · 30 (HIT) · 30 (HIT) · 30 (HIT) · 30 (HIT) · 40 · 45 · 50 (420 ms). Live frames: 4, 5, 6, 7, 8, 9. Multi-hit around him: live frames 4 to 9.

#### UA6. Flying Side Kick (Attack during a running jump) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a long flying kick thrown at full speed: he is in a stretched horizontal pose in the air, one leg straight out in front of him in a side kick, the other leg tucked, the arms back, the body leaning forward like a javelin.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: airborne, a running leap: the body leaning forward, the knees bent, the fists up, the cloak streaming straight back
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the knees tuck, the lead leg chambering, the torso leaning forward
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the body turns side-on to the target and tilts toward horizontal, the kicking leg shooting forward
6 in-between: one third of the way from frame 5 to frame 8.
7 in-between: two thirds of the way from frame 5 to frame 8.
8 KEY (CONTACT): contact: the body nearly horizontal, the kicking leg fully straight out forward, the heel at the furthest point, the other leg tucked, the arms back and out, the cloak streaming behind in a long line
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the leg stays out as he glides, the body tilting back toward upright
11 in-between: halfway from frame 10 to frame 12.
12 KEY: airborne, the legs coming down to land, the torso upright, the cloak settling
```

Timing (keep for me, do not paste): 30 · 30 · 30 · 30 · 25 · 25 · 25 (HIT) · 90 (HIT) · 45 · 45 · 50 · 60 (485 ms). Live frames: 7, 8. Live frames 7 to 8.

### 3.3 Run attacks (start in a run stride)

#### UD1. Slide Kick (Attack off a run) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a sliding kick out of a full run: he drops onto his hip and slides forward along the ground with the lead leg stretched out straight, the heel leading, the rear leg bent, one hand trailing. It covers a lot of ground, and ends with him springing back up into the ready stance.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: a running stride: the body leaning hard forward, one leg driving, the opposite arm forward, the cloak streaming straight back
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the last stride: the body dropping low, the lead leg stretching out, the arms swinging back
4 in-between: halfway from frame 3 to frame 5.
5 KEY: he drops onto his hip: the lead leg fully extended along the ground, the rear leg bent under him, one hand brushing the ground
6 in-between: the body sinking, the lead leg thrusting out.
7 in-between: the slide beginning, the body low.
8 KEY (CONTACT): contact: the slide at full length: the lead leg straight forward at shin height, the heel at the furthest point, the torso leaning back almost flat, the arms out, the cloak spread
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the slide continues, slowing, the body beginning to roll up onto the rear foot
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip, rising out of the slide (frame 12 is the ready stance)
```

Timing (keep for me, do not paste): 30 · 30 · 30 · 35 · 30 · 30 · 30 (HIT) · 90 (HIT) · 45 · 45 · 50 · 60 (505 ms). Live frames: 7, 8. Live frames 7 to 8. A long lunge.

#### UD2. Shoulder Ram (Heavy off a run) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a heavy charge: out of a run he lowers his lead shoulder and hits the target with a full-body shoulder barge, the arms crossed in front of him, the legs driving. The most powerful blow of the set.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: a running stride: the body leaning hard forward, one leg driving, the opposite arm forward, the cloak streaming straight back
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the last stride: he drops his lead shoulder, the arms crossing in front of the chest
4 in-between: halfway from frame 3 to frame 5.
5 KEY: the body hunching: the head tucked behind the shoulder, the knees bent, the rear leg driving off the ground
6 in-between: the body surging forward, the shoulder dropping.
7 in-between: the head tucked, the shoulder level with the target.
8 KEY (CONTACT): contact: the shoulder driven forward, the whole body a hard diagonal behind it, the lead knee up, the rear leg extended, the arms crossed, the cloak thrown forward over him
9 in-between: halfway from frame 8 to frame 10.
10 KEY: the shoulder stays forward a beat, the body starting to rise, the cloak settling
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip, eased up from the ram (frame 12 is the ready stance)
```

Timing (keep for me, do not paste): 30 · 30 · 30 · 35 · 30 · 30 · 30 (HIT) · 85 (HIT) · 45 · 45 · 50 · 60 (500 ms). Live frames: 7, 8. Live frames 7 to 8.

### 3.4 Dodge attacks (start in a low dodge crouch)

#### UR1. Slip Counter (Attack out of a dodge) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a counterpunch thrown out of a dodge: he slips under, ducked low, then drives forward in a low lunge and throws a low straight punch at the target's body, covering a lot of ground. A fast, low blow. Frame 1 is a low dodge crouch.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: a low dodge crouch, the body ducked and turned, the weight on the rear leg, the fists up (the pose where a dodge ends)
2 in-between: halfway from frame 1 to frame 3.
3 KEY: the weight shifts to the lead leg, the rear fist drawn back, the head still low
4 in-between: halfway from frame 3 to frame 5.
5 KEY: coil: the body very low, the rear fist at the hip, the legs loaded
6 in-between: he surges forward out of the coil.
7 in-between: the lunge nearly full length.
8 KEY (CONTACT): contact: a long low lunge: the lead knee bent deep, the rear leg straight behind, the rear arm fully straight and low (at belt height), the fist at the furthest point, the head down behind the shoulder
9 in-between: halfway from frame 8 to frame 10.
10 KEY: he stays low, the fist pulls back, the body beginning to rise
11 in-between: halfway from frame 10 to frame 12.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (frame 12 is the ready stance)
```

Timing (keep for me, do not paste): 30 · 30 · 30 · 30 · 25 · 25 · 25 · 70 (HIT) · 35 · 35 · 40 · 50 (425 ms). Live frames: 8. Live frame 8.

#### UR2. Hammer Smash (Heavy out of a dodge) · 12 frames

Attach: image 1 (Corwin, sheathed), image 2 (style), and, once UL1 is approved, image 3 (the approved UL1).

```
SHEET LAYOUT FOR THIS MOVE: 4 columns x 3 rows = 12 frames (canvas 1536 x 1024). Fill the lock block with this layout.

ACTION: a huge overhead smash with both fists clasped together, a heavy, committed blow that wins by weight and by momentum: a short, snappy wind-up (it is quick, he is already surging forward as he raises the fists), a brief pause at the top, then a crashing hammer-blow straight down while his whole body travels forward. The wind-up must still be readable, but the move is fast.
12 frames. The frames marked KEY are the main poses; the others are in-betweens that smooth the motion, so consecutive frames differ only a little. Frame 1 and frame 12 are both close to the start and end pose described, so the moves chain together.
1 KEY: a low dodge crouch, the body ducked, the weight on the rear leg (the pose where a dodge ends)
2 KEY: he rises, the arms starting to swing up in front of him, the fists clasping.
3 in-between: the arms rising higher over his head.
4 KEY: the clasped fists above his head, the knees bending, the torso arching back.
5 in-between: the body stretching up on tiptoe and already travelling forward, the fists at the very top.
6 KEY: the top of the wind-up: on the toes, the clasped fists high above the head, the back arched, the cloak hanging straight, the held pose.
7 in-between: the held pose, tiny tremor in the arms, the cloak lifting.
8 KEY (CONTACT): the strike: the whole body whipped forward and down, the clasped fists driven down in a hammer-blow to waist height in front of him, the knees bent hard, the torso folded over the fists.
9 KEY (CONTACT): the fists at the bottom of the swing, the body fully committed forward, the cloak thrown over his head.
10 in-between: he stays low a beat, the fists on the ground-line level.
11 in-between: he straightens, the arms unclasping.
12 KEY: the ready stance: a boxer's guard, knees slightly bent, weight on the back foot, lead (left) fist at chin height, rear fist near the cheek, elbows in, chin tucked, cloak hanging behind, rapier sheathed at his left hip (frame 12 is the ready stance)
```

Timing (keep for me, do not paste): 45 · 40 · 40 · 45 · 40 · 55 · 40 · 50 (HIT) · 80 (HIT) · 60 · 50 · 50 (595 ms). Live frames: 8, 9. Quicker: total about 600 ms, with a strong forward surge. Live frames 8 to 9; the wind-up (frames 2 to 7) is short.

---

## 4. Optional effects for the unarmed moves (separate sheets, drawn without Corwin)

The sword has its own supplied streak. Punches and kicks need their own so each blow lands with weight. Painted, same palette (pewter, ember, bone-white, a touch of amber), **flat #C8B8A0 background**, a frame count per sheet, 12 fps.

| ID | File | What | Cells | Game use |
|---|---|---|---|---|
| UE1 | `ufx_fist.png` | **Fist streak**: a short, fat, tapering comet of white-amber air-smear along a straight punch line, drawn pointing right | 5 frames, 256 x 128 | every punch |
| UE2 | `ufx_kick_arc.png` | **Kick arc**: a thick crescent sweep of air-smear (a quarter-circle), pointing right, in a high and a low version | 2 rows x 5 columns, 256 x 256 | kicks (rows: high, low) |
| UE3 | `ufx_spin.png` | **Spin ring**: a wide flat ring of air-smear and leaves spinning around a centre, seen edge-on | 5 frames, 384 x 128 | the Whirlwind Kick, Cyclone Sweep, Air Cyclone |
| UE4 | `ufx_impact.png` | **Punch / kick impact**: a bright burst with a few bone-white sparks, one small, one big version | 2 rows x 5 columns, 192 x 192 | on contact, light and heavy |
| UE5 | `ufx_slide.png` | **Slide dust**: a low sheet of kicked-up dust and grit streaming backward along the ground | 6 frames, 384 x 128 | Slide Kick, Shoulder Ram, Slip Counter |
| UE6 | `ufx_smash.png` | **Ground slam**: a ring of cracked earth with a puff of dust and stones, centred | 6 frames, 384 x 192 | Hammer Smash, Dive Kick landing |

```
Draw a sprite sheet of a single visual effect for a 2D dark-fantasy game, in a painterly dark-fantasy pixel-art style (chunky hand-pixelled shapes,
dry-brush texture), a palette of pewter, bone-white, ember and a touch of amber. The sheet is [COLUMNS] columns x [ROWS] rows of equal cells of
[WIDTH] x [HEIGHT] px, read left to right then top to bottom, each cell one consecutive frame at 12 frames per second (it starts small and
bright, grows, then fades). The effect is centred in its cell; nothing crosses a cell edge. No character, no ground line, no text, no grid
lines. Background: flat #C8B8A0. THE EFFECT: [paste the "What" cell].
```

## 5. What I will build when the sheets arrive

- A **Fists weapon** bound exactly like the rapier, with the same keys and chains (the table in section 0), reading each move's frame times and live frames from `kit.js`-style data, so the art decides the timing.
- The same **hit rules**: the strikes use `lunge`, `launch`, `twin`, `around` and `flurry` exactly as the sword's slots do; I will tune the numbers (reach, damage, knockback) to your art so no move feels weaker than its sword counterpart.
- Fists are **faster and shorter-reach** than the rapier, with a **ground-pound feel**: more hit-stop and screen punch on the kicks (the Whirlwind, Hammer Smash and the Ram are the heaviest).
- A **weapon swap** (I will propose a key when the art is in) between the rapier and the fists.
- Your idle, walk and run for the **sheathed** state are already installed.

If a move comes back wrong (or you would rather have a different move in a slot), tell me the slot (for example "LH") and what you want; any slot can be redrawn without touching the others.
