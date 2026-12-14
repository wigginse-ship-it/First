# The Descent (formerly Dungeon Brawler)

Browser game (Three.js r150 from jsDelivr), single file `index.html` + `mocap.json` (this folder). Plays on phones (touch pad + G/P/K buttons) and desktop (keyboard: WASD, J guard, K punch, L kick, Space jump, tap a direction to dodge).

Rules from the owner:
- Browser game only.
- All humanoid animation comes from free mocap (CMU Graphics Lab database). Never hand-key animation.
- Main character is male (body and moveset).
- Docs/UI text: minimal bold.

Mocap pipeline (`mocap-pipeline/`): `bvh.py` parses BVH, `canon.py` maps joints, `export.py` cuts clips and writes mocap.json (canonical bone directions per frame at 30 fps, root motion, impact frames). BVH source: GitHub mirror sfd158/cmu-mocap (sparse checkout into /tmp/cmu/data/<subject>/<file>.bvh).

Tests (`tests/`): Playwright + headless Chrome; the page exposes `window.__game` hooks. Serve three.js locally in tests (route the CDN URL to a local three.min.js).

Published as a Claude artifact: https://claude.ai/artifact/PQ6MJSNiDYmko39W8zSCPA

Hero model (currently OFF: HERO_ON = false in index.html, the player uses the original primitive body; flip the flag to try it): the player is a skinned Quaternius Universal Base Characters male (CC0, free Standard pack) in `models/superhero_male/`, loaded with `three-addons.js` (GLTFLoader + SkeletonUtils.clone from three r150, converted to classic scripts). `Fighter.attachHero/poseHero` aim each model bone along the mocap bone directions. Clothing (top, trousers, boots, wraps, belt, headband) is cut from the body mesh by bone weight and recoloured from `colors`, so gear colours still apply. Enemies still use the primitive body. The model has no facial expressions yet. Character previews for choosing models are in `reference/`.

Props (items): crates, barrels, chairs, planks, pipes, vases and bottles are rare finds (about one room in six). Double-tap and hold a direction to run; otherwise the keyboard moves at a jog. P+G near one picks it up; P swings it (each enemy hit wears it down, it breaks at 0); P+G again throws it (it breaks on impact). Defs are in `ITEMS` in index.html.
