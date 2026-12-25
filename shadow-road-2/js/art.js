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
//   timed  1 = the clip's own per-frame times (kit.js) rule it: a move on it takes its length and live window from the art
//   hold   frame(s) to hold at the end / alternate (dive, charge, victory)
//   standIn true while the clip is borrowed from another action (it is listed as 'needed' on keyframes.html)

// the walk sheets' frame order: as drawn, frame 7 has his arm further forward than frame 0, so the arm swung forward, back a little, then forward again (a stutter).
// Playing 0, 7, 1... gives one smooth swing; the legs' step sizes stay the same.
const WALK_ORDER = [0, 7, 1, 2, 3, 4, 5, 6];
// Whirlwind Kick (UL4): cells 5-12 were drawn out of turn (turning away, then back and forth); this is the order that turns the body through one smooth spin
const WEAPON_KS = { gs: .89, hm: .84, bs: 1.02 };   // per weapon: each stance is sized so his standing height matches the rapier's (87) in the idle pose
const WEAPON_K = .8;   // the weapon pack's figure, to the standing height of the other sets (tune here)
const FIST_ORDER = { UL4: [0, 1, 2, 3, 5, 8, 4, 6, 9, 7, 10, 11, 12, 13, 14, 15] };
const ART = {
  // Corwin, from two supplied kits (art/sheets/nightfall and art/sheets/corwin-kit; tools/import_grid.py and import_corwin_kit.py
  // turn them into the images below, and kit.js carries Corwin.json's numbers: per-frame timings, active frames, rectangles).
  //   scale .5 = world units per image pixel: his standing height is ~89 units in every set (measured, see the importer notes)
  //   k        a set's own scale multiplier, for art drawn at another size (the extra moves are smaller, so k 1.39)
  //   msList   per-frame times in ms (from kit.js); a clip with one is TIMED: a move on it takes its length from the art
  corwin: {
    name: 'Corwin', scale: .5,
    sets: [
      { dir: 'art/grid/corwin/', cell: [320, 256], cols: 4, count: 8, pivot: [160, 233], k: 1, files: ['dash', 'jump', 'hurt', 'ko'] },   // Nightfall: dodge, jump, damage, KO
      { dir: 'art/grid/corwin/', cell: [480, 288], cols: 4, count: 16, pivot: [240, 267], k: 1, files: ['idle_drawn', 'idle_sheathed'] },                // idle, sword drawn / sheathed (16 frames, 180 ms each)
      { dir: 'art/grid/corwin/', cell: [320, 256], cols: 4, count: 8, pivot: [160, 233], k: 1, files: ['walk_drawn', 'walk_sheathed'] },                 // walk, sword drawn / sheathed (halved from 640x512; 90 ms a frame)
      { dir: 'art/grid/corwin/', cell: [320, 256], cols: 4, count: 8, pivot: [160, 233], k: 1, files: ['overhead_smash'] },                              // Nightfall's overhead smash, kept as its own move (effects baked into the frames)
      { dir: 'art/grid/corwin/', cell: [480, 288], cols: 4, count: 8, pivot: [240, 267], k: 1, files: ['sword_light', 'sword_light2', 'sword_heavy'] },                 // the two ground sword attacks
      { dir: 'art/grid/corwin/', cell: [480, 288], cols: 4, count: 8, pivot: [240, 267], k: 1, files: ['run_drawn', 'run_sheathed'] },                 // the two run cycles (double-tap a direction): sword drawn, sheathed; 8 frames, 12 fps
      { dir: 'art/grid/corwin/', cell: [480, 288], cols: 4, count: 16, pivot: [240, 267], k: 1, files: ['sword_light3', 'flourish'] },      // the spin finish and the spin flourish: 16 poses each (4x4 cells)
    ],
    pack: { kit: 'art/grid/corwin/kit.js', image: 'art/grid/corwin/extra.webp', k: 1.39 },                                                                // the twelve extra moves
    clips: {
      idle:           { src: 'idle_drawn',     ms: 180, loop: 1, bound: 'standing, sword drawn (a foe is near, or just fought)' },
      idle_sheathed:  { src: 'idle_sheathed',  ms: 180, loop: 1, bound: 'standing, sword sheathed' },
      walk:           { src: 'walk_drawn',     frames: WALK_ORDER, ms: 90,  loop: 1, bound: 'walking, sword drawn' },
      walk_sheathed:  { src: 'walk_sheathed',  frames: WALK_ORDER, ms: 90,  loop: 1, bound: 'walking, sword sheathed' },
      run:            { src: 'run_drawn',      ms: 1000 / 12, loop: 1, bound: 'running, sword drawn' },
      run_sheathed:   { src: 'run_sheathed',   ms: 1000 / 12, loop: 1, bound: 'running, sword sheathed' },
      dodge:        { src: 'dash',  ms: 49,  bound: 'Dodge (L)' },
      jump:         { src: 'jump',  ms: 100, bound: 'Jump (Space)' },
      hurt:         { src: 'hurt',  ms: 65,  bound: 'taking a hit' },
      ko:           { src: 'ko',    ms: 110, bound: 'defeat' },
      attack_light: { src: 'sword_light', timed: 1 },       // active frames come from kit.js
      attack_light2: { src: 'sword_light2', timed: 1 },      // the light combo's second stage, the return cut
      attack_light3: { src: 'sword_light3', timed: 1 },      // and its third, the spin finish
      attack_heavy: { src: 'sword_heavy', timed: 1 },
      overhead_smash: { src: 'overhead_smash', timed: 1 },       // live frames 6-7 (kit.js); its slash is drawn into the frames, so no sword streak on top
      air_light:    { src: 'air_light',   timed: 1, active: [2, 2] },   // contact on pose 3
      air_finish:   { src: 'air_finish',  timed: 1, active: [2, 3] },   // downward stab, poses 3-4
      dive:         { src: 'dive',        timed: 1, hold: 3, active: [2, 3], bound: 'Falling Star (hold Heavy in the air)' },   // poses 1-2 hang, 3 thrusts down, pose 4 held until landing
      getup:        { src: 'getup',       timed: 1, bound: 'getting up after a knockdown' },
      down:         { src: 'getup', frames: [0], ms: 100, bound: 'lying after a knockdown' },
      guard:        { src: 'guard',       timed: 1 },                   // hold 1, flash 2 on block
      parry:        { src: 'parry',       timed: 1 },                   // deflect on pose 2
      riposte:      { src: 'riposte',     timed: 1, active: [3, 3] },   // contact on pose 4, after a successful parry
      charge:       { src: 'charge',      timed: 1, hold: [1, 2] },     // held by alternating poses 2-3
      lunge:        { src: 'lunge',       timed: 1, active: [2, 2] },   // contact on pose 3
      flourish:     { src: 'flourish',    timed: 1 },                   // 16 poses; live poses 3-11 come from kit.js
      rising_moon:  { src: 'rising_moon', timed: 1, active: [2, 3] },   // launch on pose 3, rising strike 3-4
      victory:      { src: 'victory',     timed: 1, hold: 2, bound: 'level clear' },
    },
    // clips with no binding yet are shown in the development preview (F2) instead
    standIns: [['jump takeoff crouch', 'skipped so the jump answers at once']],
    need: ['idle', 'idle_sheathed', 'walk', 'walk_sheathed', 'run', 'run_sheathed', 'dodge', 'jump', 'hurt', 'ko', 'attack_light', 'attack_light2', 'attack_light3', 'attack_heavy', 'overhead_smash', 'air_light', 'air_finish', 'dive', 'getup', 'down', 'guard', 'parry', 'riposte', 'charge', 'lunge', 'flourish', 'rising_moon', 'victory'],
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

// the new Level 1 art (art/atlas/<foe>.webp + .js, from tools/import_enemies.py): every foe's clips from the supplied sheets, played at 12 fps.
// scale = world units per atlas pixel, one per foe. Idle, walk and hop loop; the rest play once as the game drives them. Flyers and the slime have no walk: they idle.
const NEWFOE_SCALE = {"bandit": 0.3305, "archer": 0.3469, "boar": 0.2784, "slime": 0.1841, "sentinel": 0.4082, "lantern": 0.2218, "wisp": 0.2083, "golem": 0.332, "mossback": 0.8017};
for (const id in NEWFOE_SCALE) {
  const a = ART[id], d = EDEF[id]; if (!a) continue;
  a.atlas = id; a.scale = NEWFOE_SCALE[id];
  const loopOnly = d.move === 'fly' || d.move === 'hop';
  a.clips = { idle: { src: 'idle', ms: 1000 / 12, loop: 1 }, walk: loopOnly ? { src: 'idle', ms: 1000 / 12, loop: 1 } : { src: 'walk', ms: 1000 / 12, loop: 1 } };
  if (d.move === 'hop') a.clips.hop = { src: 'hop', ms: 1000 / 12, loop: 1 };
  for (const c of a.need) if (!a.clips[c]) a.clips[c] = { src: c };
}

// Old Mossback: his own animation package (art/boss/, tools/import_mossback.py): 640 x 512 cells, pivot (320, 481), 18 fps, effects on their own sheets.
// The clip names are the package's (clips.json); the game's attack plans pick the ones they need (see PLANS in data.js).
const BOSS_SCALE = 0.72, BOSS_FPS = 18;
{
  const a = ART.mossback; a.atlas = null; a.bosssets = true; a.scale = BOSS_SCALE; a.fps = BOSS_FPS; a.clips = {};
  const LOOPS = ['idle', 'walk', 'roll', 'tired', 'enrage', 'charge'];
  for (const n of ['idle', 'hurt', 'walk', 'wind', 'down', 'ko', 'roar', 'phase', 'inflate', 'blow', 'bite', 'spit', 'sweep', 'roll', 'erupt', 'submerge', 'emerge', 'tired', 'stagger', 'enrage', 'trip', 'turn', 'stomp', 'charge', 'tailspin', 'leap', 'broken_horn', 'broken_tree', 'broken_shell', 'sac_burst'])
    a.clips[n] = { src: n, ms: 1000 / BOSS_FPS, loop: LOOPS.includes(n) ? 1 : 0 };
}

// ---------- the sprite engine ----------
const Sprites = (() => {
  const loaded = {};     // id -> { img, meta }
  const loadImg = (src) => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const loadJs = (src) => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); });

  async function loadAll() {
    for (const id in ART) {
      const a = ART[id];
      if (a.sets) { await loadSets(id, a); continue; }
      if (a.bosssets) continue;   // the boss's 300 MB of sheets load only when its zone is entered (everything at once was too much for some machines)
      if (!a.atlas) continue;
      const dir = a.dir || 'art/atlas/';
      if (!(await loadJs(`${dir}${a.atlas}.js`)) || !window.ATLAS || !ATLAS[a.atlas]) continue;
      const img = await loadImg(`${dir}${ATLAS[a.atlas].image}`);
      if (img) loaded[id] = { img, meta: ATLAS[a.atlas] };
    }
  }
  // grid sets: one image per action, equal cells in reading order (frame i of an action is cell i), each set with its own cell size,
  // pivot and scale multiplier k; plus a pack of loose rectangles (the extra moves). Every frame knows its image, rectangle, pivot,
  // k and (when the art came with them) its own time in ms.
  async function loadSets(id, a) {
    const clips = {}, K = (await loadJs(a.pack.kit)) ? window.KIT : null;
    for (const S of a.sets) for (const f of S.files) {
      const img = await loadImg(`${S.dir}${f}.webp`); if (!img) return;       // an action missing: the fighter stays a grey box
      clips[f] = Array.from({ length: S.count }, (_, i) => ({ img, x: (i % S.cols) * S.cell[0], y: Math.floor(i / S.cols) * S.cell[1], w: S.cell[0], h: S.cell[1], pivot: S.pivot, k: S.k, ms: K && K.timings[f] ? K.timings[f][i] : undefined }));
      if (K && K.active[f]) for (const c of Object.values(a.clips)) if (c.src === f && !c.active) c.active = K.active[f];
    }
    // the Fists pack (tools/import_fists.py): every move its own sheet, with its own frame times and live poses; clips are named f_<id> (f_ul1 ... f_rf)
    const F = (await loadJs('art/grid/corwin/fists.js')) ? window.FISTS_KIT : null;
    if (F) await Promise.all(Object.keys(F.clips).map(async (id) => {
      const c = F.clips[id], img = await loadImg('art/grid/corwin/' + c.file), n = 'f_' + id.toLowerCase(); if (!img) return;
      const ord = FIST_ORDER[id];   // a sheet whose cells were drawn out of turn plays in the order below (cell numbers, zero-based); the frame times stay with the position
      clips[n] = Array.from({ length: c.count }, (_, k) => { const i = ord ? ord[k] : k; return ({ img, x: (i % F.cols) * F.cell, y: Math.floor(i / F.cols) * F.cell, w: F.cell, h: F.cell, pivot: F.pivot, k: c.k || 1, ms: c.ms[k], lift: c.lifts ? Math.max(0, c.lifts[k]) : c.airShift || 0 }); });
      a.clips[n] = c.active.length ? { src: n, timed: 1, active: [Math.min(...c.active), Math.max(...c.active)] } : { src: n, timed: 1, ...(c.loop ? { loop: 1, fps: 12 } : {}) };   // (a reaction clip, hurt / down / get up / jump / run, has no live poses)
    }));
    // the weapon pack (tools/import_weapons.py): Great Sword (gs_*), Hammer (hm_*), Bowstaff (bs_*): every move, and the idle / walk / run / jump / dodge / hurt / down / get up / KO / victory of each, its own sheet.
    // Cells are 384 x 288 (the pack's 512 x 384 shrunk .75), pivot at his feet; the weapon and the cloak are painted in. WEAPON_K sizes the figure to the same standing height as the rest of Corwin's art.
    const WK = (await loadJs('art/grid/corwin/weapons.js')) ? window.WEAPONS_KIT : null;
    if (WK) await Promise.all(Object.keys(WK.clips).map(async (n) => {
      const c = WK.clips[n], img = await loadImg('art/grid/corwin/' + c.file); if (!img) return;
      clips[n] = Array.from({ length: c.count }, (_, i) => ({ img, x: (i % WK.cols) * WK.cell[0], y: Math.floor(i / WK.cols) * WK.cell[1], w: WK.cell[0], h: WK.cell[1], pivot: WK.pivot, k: WEAPON_KS[n.slice(0, 2)] || WEAPON_K, ms: c.ms[i], lift: c.lifts ? Math.max(0, c.lifts[i]) : c.airShift || 0 }));
      const slot = n.slice(n.indexOf('_') + 1);
      const kk = WEAPON_KS[n.slice(0, 2)] || WEAPON_K;
      if (slot === 'idle' || slot === 'walk' || slot === 'run') a.clips[n] = { src: n, loop: 1, fps: 1000 / c.ms[0], timed: 1 };
      else if (c.active.length) a.clips[n] = { src: n, timed: 1, active: [Math.min(...c.active), Math.max(...c.active)], holdFrame: c.holdFrame, loopFrames: c.loopFrames };
      else a.clips[n] = { src: n, timed: 1 };
      if (c.reach) a.clips[n].reach = Object.assign({ sc: .375 * kk }, c.reach);   // world units per original art px (the sheets are shrunk .75, drawn at .5 * k)
    }));
    if (K) { const img = await loadImg(a.pack.image); if (!img) return; for (const n in K.extra.clips) clips[n] = K.extra.clips[n].map(r => Object.assign({ img, k: a.pack.k }, r)); }
    loaded[id] = { img: null, meta: { clips } };
  }
  // the boss's package: one image per sheet; every clip is a run of cells inside a sheet (start + count, 4 columns). The effect sheets load here too (BossFX reads bossImg).
  const bossImg = {};
  // Which Mossback: 2 is the three-painting V2.5 (art/boss2: a body per phase, Spring / Autumn / Blight), 1 is the original single body (art/boss). ?mossback=1 or 2 picks one and remembers it; the title screen has a switch.
  let MB_VER = 2;
  try { const q = new URLSearchParams(location.search).get('mossback'); if (q === '1' || q === '2') localStorage.setItem('sr2_mossback', q); MB_VER = +(localStorage.getItem('sr2_mossback') || 2) === 1 ? 1 : 2; } catch (err) {}
  const mbVer = () => MB_VER;
  const setMbVer = (v) => { MB_VER = v === 1 ? 1 : 2; try { localStorage.setItem('sr2_mossback', String(MB_VER)); } catch (err) {} };
  const phaseClips = {}, phaseP = {};   // V2: the cut-up clips of each phase's sheets, and the promises still loading them
  async function loadBoss(id, a) {
    if (!(await loadJs('art/boss/meta.js')) || !window.BOSS_META) return;
    const M = BOSS_META;
    if (MB_VER === 2 && (await loadJs('art/boss2/meta.js')) && window.BOSS2_META) {   // the effects from the shared package; the bodies from the three phases (one phase in memory at a time, the next fetched ahead of the change)
      const fx = new Set(Object.values(M.effects).map((e) => e.file));
      await Promise.all([...fx].map(async (f) => { bossImg[f] = await loadImg('art/boss/' + M.sheets[f].image); }));
      await bossPhaseLoad(1); loaded[id] = { img: null, meta: { clips: phaseClips[1] } }; a.mbPhase = 1; return;
    }
    MB_VER = 1;
    await Promise.all(Object.keys(M.sheets).map(async (f) => { bossImg[f] = await loadImg('art/boss/' + M.sheets[f].image); }));
    const clips = {};
    for (const n in M.clips) {
      const c = M.clips[n], im = bossImg[c.file]; if (!im) continue;
      clips[n] = Array.from({ length: c.count }, (_, i) => { const k = c.start + i; return { img: im, x: (k % c.cols) * c.cell[0], y: Math.floor(k / c.cols) * c.cell[1], w: c.cell[0], h: c.cell[1], pivot: M.pivot, k: 1 }; });
    }
    loaded[id] = { img: null, meta: { clips } };
  }
  function bossPhaseLoad(n) {   // fetch and cut up one phase of Mossback 2 (resolves when it is ready to use)
    if (MB_VER !== 2 || !window.BOSS2_META || !BOSS2_META.phases[n]) return Promise.resolve();
    return phaseP[n] || (phaseP[n] = (async () => {
      const M = BOSS2_META, P = M.phases[n], clips = {};
      await Promise.all(Object.keys(P.clips).map(async (name) => {
        const c = P.clips[name], im = await loadImg('art/boss2/' + c.file); if (!im) return;
        clips[name] = Array.from({ length: c.count }, (_, i) => ({ img: im, x: (i % M.cols) * M.cell[0], y: Math.floor(i / M.cols) * M.cell[1], w: M.cell[0], h: M.cell[1], pivot: M.pivot, k: 1 }));
      }));
      for (const to in (P.reuse || {})) if (!clips[to] && P.reuse[to].length === 1 && clips[P.reuse[to][0]]) clips[to] = clips[P.reuse[to][0]];   // Spring has no enrage of its own: it reuses idle
      if (!clips.enrage && clips.idle) clips.enrage = clips.idle;
      phaseClips[n] = clips;
    })());
  }
  const bossPhaseReady = (n) => !!phaseClips[n];
  function bossPhaseUse(id, n) {   // switch the body to phase n's painting (if it has arrived) and let the other phases' sheets go
    if (MB_VER !== 2 || !phaseClips[n] || !loaded[id]) return false;
    loaded[id].meta.clips = phaseClips[n]; ART[id].mbPhase = n;
    for (const k of Object.keys(phaseClips)) if (+k !== n) { delete phaseClips[k]; delete phaseP[k]; }
    return true;
  }
  let bossP = null;
  const ensureBoss = (id = 'mossback') => bossP || (bossP = loadBoss(id, ART[id]));
  const dropBoss = (id = 'mossback') => { delete loaded[id]; for (const k in bossImg) delete bossImg[k]; for (const k of Object.keys(phaseClips)) { delete phaseClips[k]; delete phaseP[k]; } bossP = null; };   // free the memory again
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
  // timed clips: each frame has its own length. msList = the clip's frame times; frameAtMs = the frame showing t ms in (the last one holds)
  const msList = (id, clip) => frames(id, clip).map(f => f.ms || 100);
  const totalMs = (id, clip) => msList(id, clip).reduce((a, b) => a + b, 0);
  function frameAtMs(id, clip, t) { const l = msList(id, clip); let acc = 0; for (let i = 0; i < l.length; i++) { acc += l[i]; if (t < acc) return i; } return Math.max(0, l.length - 1); }
  // the span [from, to] in ms that frames a0..a1 cover (a blow's live window, read straight off the art)
  function spanMs(id, clip, a0, a1) { const l = msList(id, clip); return [l.slice(0, a0).reduce((x, y) => x + y, 0), l.slice(0, a1 + 1).reduce((x, y) => x + y, 0)]; }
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
  const LIGHT = { on: true, warm: '255,214,150', cool: '50,70,130', lit: .2, shade: .26, bounce: .12 };   // tweak here: how strongly the sun warms and the shade cools a figure
  function draw(g, id, clip, i, x, y, o) {
    const fr = frames(id, clip)[i]; if (!fr) return false;
    o = o || {};
    const s = (ART[id].scale || 1) * (fr.k || 1) * (o.scale || 1), img = fr.img || loaded[id].img, dir = (o.flip ? -1 : 1) * (id === 'mossback' && MB_VER === 2 ? -1 : 1);   // (Mossback 2.0's sheets face left; the original's face right)
    if (o.air && fr.lift) y += fr.lift * s * Math.min(1, o.air);   // an airborne clip that already lifts him: seat it on the jump's own height instead of lifting twice
    g.save(); g.translate(x, y); g.scale(dir * s, s * (o.squash || 1)); if (o.rot) g.rotate(o.rot);
    if (o.alpha !== undefined) g.globalAlpha = o.alpha;
    if (o.flash > 0) {
      tmp.width = fr.w; tmp.height = fr.h; tg.clearRect(0, 0, fr.w, fr.h);
      tg.drawImage(img, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
      tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = `rgba(${o.flashCol || '255,255,255'},${Math.min(1, o.flash)})`; tg.fillRect(0, 0, fr.w, fr.h); tg.globalCompositeOperation = 'source-over';
      g.drawImage(tmp, -fr.pivot[0], -fr.pivot[1]);
    } else if (LIGHT.on && !o.noLight) {
      // one light for the whole street: sun from the upper left. Warm on the lit side and head, cool blue in the shade of the lower right, a little green bounced up from the grass at the feet.
      tmp.width = fr.w; tmp.height = fr.h; tg.clearRect(0, 0, fr.w, fr.h);
      tg.drawImage(img, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
      tg.globalCompositeOperation = 'source-atop';
      const lx = dir < 0 ? fr.w : 0, rx = dir < 0 ? 0 : fr.w;   // (kept in screen space when the sprite is mirrored)
      let gr = tg.createLinearGradient(lx, 0, rx, fr.h); gr.addColorStop(0, `rgba(${LIGHT.warm},${LIGHT.lit})`); gr.addColorStop(.45, 'rgba(255,230,190,0)'); gr.addColorStop(.7, `rgba(${LIGHT.cool},0)`); gr.addColorStop(1, `rgba(${LIGHT.cool},${LIGHT.shade})`);
      tg.fillStyle = gr; tg.fillRect(0, 0, fr.w, fr.h);
      gr = tg.createLinearGradient(0, fr.pivot[1] - fr.h * .22, 0, fr.pivot[1]); gr.addColorStop(0, 'rgba(120,170,90,0)'); gr.addColorStop(1, `rgba(120,170,90,${LIGHT.bounce})`);
      tg.fillStyle = gr; tg.fillRect(0, 0, fr.w, fr.h);
      tg.globalCompositeOperation = 'source-over';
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
  return { loadAll, ensureBoss, dropBoss, bossPhaseLoad, bossPhaseUse, bossPhaseReady, mbVer, setMbVer, bossImg, has, frames, count, frameAt, frameAtMs, msList, totalMs, spanMs, strikeFrame, draw, greybox, loaded };
})();
