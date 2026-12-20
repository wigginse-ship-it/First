Integrate the supplied Corwin art into Shadow Road 2. Inspect the existing controller and animation definitions first. Keep existing controls and game balance unless required for compatibility. Preserve the six original locomotion, damage and KO clips. Replace both ground sword attacks. The new light and heavy PNGs use 4 columns, 2 rows, 480 × 288 cells and a (240,267) pivot, distinct from the earlier Nightfall atlas. Scale them by 120/174 for Corwin's 120-unit standing height. For these two files use the replacement timings in Corwin.json, light first. Damage once per swing on zero-based frames 4–5 for light and 5–6 for heavy. Add a small forward step during light extension, never teleport the player to match the sword.

Read Corwin.json directly for the 12 additional moves. Rectangles are source x,y,width,height in pixels on Corwin-alpha.png. Pivot is local to each rectangle. Corwin.png is the labeled paper alternative for the sheet slicer. Never include labels or rules. Mirror around the pivot. Respect per-frame timing. Drive jump and dive displacement from physics and account for the small visual lift already in Rising Moon. Keep FX separate. Preserve the distinction between deliberate anticipation, rapid extension, brief contact hold and recovery.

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
10. Spin flourish (6) — active 2–5
11. Rising Moon (5) — launch on 3, rising strike 3–4
12. Victory / level-clear pose (3) — hold final pose

Use the game's existing move bindings and unlocks. Add a development preview for any unbound moves. Test both directions, interruption on damage, grounded and airborne transitions, foot alignment, input buffering and single-hit logic. Report which moves are bound and how to trigger each.
