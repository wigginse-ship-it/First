# Dungeon Brawler

Browser game (Three.js r150 from jsDelivr), single file `index.html` + `mocap.json` (this folder). Plays on phones (touch pad + G/P/K buttons) and desktop (keyboard: WASD, J guard, K punch, L kick, Space jump, tap a direction to dodge).

Rules from the owner:
- Browser game only.
- All humanoid animation comes from free mocap (CMU Graphics Lab database). Never hand-key animation.
- Main character is male (body and moveset).
- Docs/UI text: minimal bold.

Mocap pipeline (`mocap-pipeline/`): `bvh.py` parses BVH, `canon.py` maps joints, `export.py` cuts clips and writes mocap.json (canonical bone directions per frame at 30 fps, root motion, impact frames). BVH source: GitHub mirror sfd158/cmu-mocap (sparse checkout into /tmp/cmu/data/<subject>/<file>.bvh).

Tests (`tests/`): Playwright + headless Chrome; the page exposes `window.__game` hooks. Serve three.js locally in tests (route the CDN URL to a local three.min.js).

Published as a Claude artifact: https://claude.ai/artifact/PQ6MJSNiDYmko39W8zSCPA
