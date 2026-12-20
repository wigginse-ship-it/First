'use strict';
// ---------- the art manifest and the sprite engine ----------
// Everything on screen is a frame from an atlas (tools/slice_sheet.py cuts sheets into art/atlas/<id>.png + .js).
// Nothing in the game paints a character, enemy or boss. A fighter whose art has not been supplied yet shows a plain
// labelled grey box (its hitbox and the name of the animation it WOULD be playing) so the level stays playable.
//
// To give a fighter art: slice its sheet, then fill in its entry below. Every logical clip is:
//   src    which clip in the atlas to play         fps / loop   free-running clips (idle, walk...)
//   frames optional: only these frames of src      active       [first, last] frame of the blow (attack clips)
//   ms     milliseconds per frame (alternative to fps; the supplied atlas.json's own timing)
//   standIn true while the clip is borrowed from another action (it is listed as 'needed' on keyframes.html)

const ART = {
  // Corwin: the "Nightfall" action set: eight actions of 8 frames, 640x512 cells (shown here as the half-size copies the game
  // loads, so cell 320x256, pivot at his feet), timing and strike frames from the set's own atlas.json.
  corwin: {
    name: 'Corwin', scale: .5,
    grid: { dir: 'art/grid/corwin/', cell: [320, 256], cols: 4, count: 8, pivot: [160, 233] },
    clips: {
      idle:         { src: 'idle',  ms: 170, loop: 1 },
      walk:         { src: 'walk',  ms: 90,  loop: 1 },
      run:          { src: 'walk',  ms: 62,  loop: 1, standIn: 1 },   // no run set yet: the walk, quicker
      dodge:        { src: 'dash',  ms: 49 },
      jump:         { src: 'jump',  ms: 100 },
      attack_light: { src: 'light', ms: 55,  active: [5, 6] },
      attack_heavy: { src: 'heavy', ms: 100, active: [5, 6] },
      hurt:         { src: 'hurt',  ms: 65 },
      down:         { src: 'ko',    ms: 110, standIn: 1 },            // lying on the ground: the KO's last frames
      getup:        { src: 'ko',    ms: 110, standIn: 1 },            // getting up: the KO's fall, played backwards
      ko:           { src: 'ko',    ms: 110 },
    },
    // actions that borrow another action's frames until they have their own: [what, which frames]
    standIns: [['run', 'the walk, quicker'], ['A AA AAA DA JH (attacks in the air)', 'the light and heavy attack'], ['knocked down · getting up', 'the KO set (lying frames; the fall backwards)'], ['jump takeoff crouch', 'skipped so the jump answers at once'], ['guard · parry · charge · riposte', '(none yet)']],
    need: ['idle', 'walk', 'run', 'dodge', 'jump', 'attack_light', 'attack_heavy', 'hurt', 'down', 'getup', 'ko'],
  },
};

// level 1's foes: art to come. 'need' is the animation list each one will want (frame counts are only a suggestion).
// Each attack plan a foe has gets its own clip, named for the plan (swing, bite, pounce, charge, slam, shoot...);
// a single clip called 'attack' is accepted for all of a foe's plans until they have their own.
const NEED = { base: { idle: 4, walk: 6, wind: 3, hurt: 2, down: 3, ko: 4 }, fly: { idle: 4, wind: 3, hurt: 2, ko: 4 }, hop: { idle: 3, hop: 5, wind: 3, hurt: 2, down: 2, ko: 4 } };
const PLAN_FRAMES = { swing: 4, bite: 4, pounce: 5, charge: 5, slam: 6, shoot: 4, sweep: 6, roll: 6, erupt: 6, submerge: 6 };
for (const id in EDEF) {
  const d = EDEF[id], need = Object.assign({}, d.move === 'fly' ? NEED.fly : d.move === 'hop' ? NEED.hop : NEED.base);
  for (const p of (d.boss ? d.p3 : d.plans)) need[p] = PLAN_FRAMES[p];
  if (d.boss) Object.assign(need, { roar: 4, emerge: 5, phase: 3 });
  ART[id] = { name: d.name, atlas: null, scale: 1, clips: {}, need: Object.keys(need), needFrames: need, boss: !!d.boss };
}

// ---------- the sprite engine ----------
const Sprites = (() => {
  const loaded = {};     // id -> { img, meta }
  const loadImg = (src) => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const loadJs = (src) => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); });

  async function loadAll() {
    for (const id in ART) {
      const a = ART[id];
      if (a.grid) { await loadGrid(id, a); continue; }
      if (!a.atlas) continue;
      if (!(await loadJs(`art/atlas/${a.atlas}.js`)) || !window.ATLAS || !ATLAS[a.atlas]) continue;
      const img = await loadImg(`art/atlas/${ATLAS[a.atlas].image}`);
      if (img) loaded[id] = { img, meta: ATLAS[a.atlas] };
    }
  }
  // a grid set: one image per action, equal cells in reading order (see tools/import_grid.py). Frame i of a clip is cell i.
  async function loadGrid(id, a) {
    const G = a.grid, clips = {}, srcs = [...new Set(Object.values(a.clips).map(c => c.src))];
    for (const src of srcs) {
      const img = await loadImg(`${G.dir}${src}.webp`); if (!img) return;      // an action missing: the fighter stays a grey box
      clips[src] = Array.from({ length: G.count }, (_, i) => ({ img, x: (i % G.cols) * G.cell[0], y: Math.floor(i / G.cols) * G.cell[1], w: G.cell[0], h: G.cell[1], pivot: G.pivot }));
    }
    loaded[id] = { img: null, meta: { clips } };
  }
  const has = (id) => !!loaded[id];
  // the frames of one logical clip, as atlas rectangles (empty when the art is not supplied)
  function frames(id, clip) {
    const L = loaded[id], c = ART[id] && ART[id].clips[clip]; if (!L || !c) return [];
    const all = L.meta.clips[c.src] || [];
    return c.frames ? c.frames.map(i => all[i]).filter(Boolean) : all;
  }
  const count = (id, clip) => frames(id, clip).length;
  // which frame of a free-running clip is showing at time t
  const fpsOf = (c) => c.fps || (c.ms ? 1000 / c.ms : 8);
  const frameAt = (id, clip, t) => { const n = count(id, clip), c = ART[id].clips[clip]; if (!n) return 0; const i = Math.floor(t * fpsOf(c)); return c.loop ? i % n : Math.min(i, n - 1); };
  // which frame of a blow is showing at progress k (0..1) of a move whose live window is h = [h0, h1]:
  // the clip's own 'active' frames play across the live window, the frames before it across the wind-up, the rest after
  function strikeFrame(id, clip, k, h) {
    const n = count(id, clip), c = ART[id].clips[clip]; if (!n) return 0;
    const [a0, a1] = c.active || [Math.floor(n / 2), Math.floor(n / 2)];
    if (k < h[0]) return a0 ? Math.min(a0 - 1, Math.floor(k / h[0] * a0)) : 0;
    if (k <= h[1]) return Math.min(a1, a0 + Math.floor((k - h[0]) / Math.max(.001, h[1] - h[0]) * (a1 - a0 + 1)));
    const rest = n - a1 - 1; return rest > 0 ? Math.min(n - 1, a1 + 1 + Math.floor((k - h[1]) / Math.max(.001, 1 - h[1]) * rest)) : a1;
  }

  const tmp = document.createElement('canvas'), tg = tmp.getContext('2d');
  // draw frame i of a clip standing on (x, y), feet at its pivot; flip mirrors it; flash (0..1) whitens it.
  // Returns false when there is no art for it (the caller then shows the grey box).
  function draw(g, id, clip, i, x, y, o) {
    const fr = frames(id, clip)[i]; if (!fr) return false;
    o = o || {};
    const s = (ART[id].scale || 1) * (o.scale || 1), img = fr.img || loaded[id].img, dir = o.flip ? -1 : 1;
    g.save(); g.translate(x, y); g.scale(dir * s, s * (o.squash || 1)); if (o.rot) g.rotate(o.rot);
    if (o.alpha !== undefined) g.globalAlpha = o.alpha;
    if (o.flash > 0) {
      tmp.width = fr.w; tmp.height = fr.h; tg.clearRect(0, 0, fr.w, fr.h);
      tg.drawImage(img, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
      tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = `rgba(255,255,255,${Math.min(1, o.flash)})`; tg.fillRect(0, 0, fr.w, fr.h); tg.globalCompositeOperation = 'source-over';
      g.drawImage(tmp, -fr.pivot[0], -fr.pivot[1]);
    } else g.drawImage(img, fr.x, fr.y, fr.w, fr.h, -fr.pivot[0], -fr.pivot[1], fr.w, fr.h);
    g.restore();
    return true;
  }
  // the grey box: a labelled outline of the hitbox, so a fighter with no art yet can still be seen and fought
  function greybox(g, x, y, hw, hh, label, sub, col) {
    g.save(); g.strokeStyle = col || '#9aa'; g.fillStyle = 'rgba(160,170,180,.10)'; g.lineWidth = 1; g.setLineDash([4, 3]);
    g.fillRect(x - hw, y - hh, hw * 2, hh); g.strokeRect(x - hw + .5, y - hh + .5, hw * 2 - 1, hh - 1); g.setLineDash([]);
    g.fillStyle = col || '#cde'; g.font = '700 9px sans-serif'; g.textAlign = 'center'; g.fillText(label, x, y - hh - 11); g.fillStyle = '#9ab'; g.font = '8px sans-serif'; g.fillText(sub, x, y - hh - 2);
    g.restore();
  }
  return { loadAll, has, frames, count, frameAt, strikeFrame, draw, greybox, loaded };
})();
