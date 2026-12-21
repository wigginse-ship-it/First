Integrate the supplied Corwin art into Shadow Road 2. Inspect the existing controller and animation definitions first. Keep existing controls and game balance unless required for compatibility. Use Nightfall.html as the standalone playable reference for the duel and its animation viewer. Implement these changes in the target game and test them. Preserve unrelated systems.

### Core animations
Use the included jump.png, dash.png, hurt.png and ko.png with baseActions in Corwin.json. Each uses 4 columns of 640 × 512 cells, a (320,466) foot pivot and eight frames. Scale to 120/354 for a 120-unit hero. Play once, holding KO on its last frame. The reference controls are A/D or arrows to walk, E to draw or sheathe, Space to jump, Shift to dash, J for light and K for heavy. Attacks draw the sword automatically.

 Use idle.png when armed and idle-unarmed.png when sheathed. Each idle sheet has 16 frames in 4 columns and 4 rows with 480 × 288 cells and pivot (240,267). Scale both by 120/174. Loop each idle frame for 180 ms. Do not add torso bobbing. Replace both ground sword attacks. The new light and heavy PNGs use 4 columns, 2 rows, 480 × 288 cells and a (240,267) pivot, distinct from the earlier Nightfall atlas. Scale them by 120/174 for Corwin's 120-unit standing height. For these two files use the replacement timings in Corwin.json, light first. Damage once per swing on zero-based frames 4–5 for light and 5–6 for heavy. Light is a pivoting rising cut. Step forward on zero-based frames 3 and 4 at 520 pixels per second in 1080 × 540 space, stopping 92 pixels away. Reach is 164 pixels. Heavy sweeps downward. Draw swordFX(ctx,action,elapsedMs) from fx.js after drawing the sprite in local foot coordinates with facing and sprite scale applied. Freeze effects during hit stop.

Read Corwin.json directly for the 12 additional moves. Rectangles are source x,y,width,height in pixels. Resolve each action’s file and pivot overrides first, falling back to the root sheet and pivot. Corwin-alpha.png uses 120-unit standing height. Pivot is local to each rectangle. Corwin.png is the labeled paper alternative for the sheet slicer. Never include labels or rules. Mirror around the pivot. Respect per-frame timing. Drive jump and dive displacement from physics and account for the small visual lift already in Rising Moon. Keep FX separate. Preserve the distinction between deliberate anticipation, rapid extension, brief contact hold and recovery.

Rows in order with one-based pose numbers below
1. Air attack light (4) — contact 3
2. Air attack combo finish (4) — downward stab 3–4
3. Diving thrust (4) — hold 4 until landing
4. Get up (4) — transition from down to ready
5. Guard (2) — hold 1, flash 2 on block
6. Parry (3) — deflect 2
7. Riposte (5) — contact 4 after successful parry
8. Charge (3) — hold by alternating 2–3
9. Lunge (5) — contact 3
10. Spin flourish (16) — skip the old atlas row and load Spin-flourish.png at 120/174 scale. Hits on 3 and 11.
11. Rising Moon (5) — launch on 3, rising strike 3–4
12. Victory / level-clear pose (3) — hold final pose

Use the game's existing move bindings and unlocks. Add a development preview for any unbound moves. Test both directions, interruption on damage, grounded and airborne transitions, foot alignment, input buffering and single-hit logic. Report which moves are bound and how to trigger each.

Choose walk-sword.png when the sword is drawn and walk.png when sheathed. Both use 8 frames in reading order, 4 columns, 640 × 512 cells, (320,466) foot pivot and 90 ms per frame. At 120-unit standing height scale by 120/350. Mirror around the pivot. Preserve elapsed stride time and movement speed when toggling. The sword is part of the art, so suppress any additional weapon overlay. Walking has no active attack hitbox.

Both walks follow the SR1 phase order. Frames 1 and 5 are high passing poses, 2 and 6 descend, 3 and 7 are low heel contacts, and 4 and 8 rise. The head drops about five display pixels at contact. Preserve this motion and keep the same foot pivot throughout. The recorded hand positions are in full-resolution cell pixels. Sword angles are clockwise from horizontal. Use these values only for replacement equipment, since walk-sword.png already includes the blade.

### Ground light combo
Keep the original single tap. Use Corwin.json lightCombo in order with the same 480 × 288 cells and (240,267) pivot as light.png. J or touch Light queues one stage per distinct press, up to three total. Ignore key repeats. For a buffered follow-up branch after frame 6 (315 ms on the opener, 273 ms on the return cut). Accept late presses until recovery ends. With no follow-up, play the current stage to completion and return to idle. Clear queued hits on interruption, KO or reset. Keep facing locked. Allow one hit per cut, including each of the two finisher cuts. Step toward the opponent on follow-ups, stopping at 89 units separation in the 1080 × 540 game. Use 164, 162 and 181 reach, 47, 47, 36 and 40 ms hit stop, and extra 36 units of knockback on the finisher. Use the exact stage names for fx.js. Verify 14, 26 and 46 total damage on one, two and three successful hits.

Spin update
Use Spin-flourish.png for row 10 in place of the original six-pose row. Use the file and pivot override in Corwin.json, with sixteen poses in a 4 × 4 grid. The revised light-3.png uses the same layout. After pose 5, play the backward pivot on poses 6–9 before starting the forward cut. Maintain the original attack direction throughout. Hit once on frame 3 for 8 damage and once on frame 11 for 12 damage. Apply extra knockback only on frame 11. Play frames 12–16 through the quick sweep and settle into a forward lean with the blade rising behind the shoulder without additional hits. Read its timing and active indices from lightCombo. Keep the existing walk in the game. Use only the supplied eight-frame walks.
