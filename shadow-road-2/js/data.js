'use strict';
// ---------- Shadow Road 2: level 1 data ----------
// Names, numbers and flow are carried over from the original Shadow Road (../shadow-road/data.js, zones.js) so the
// fights feel the same. What changes is the art: nothing here draws anything. Every fighter is a sprite entity (art.js).

const VW = 640, VH = 360, FLOOR_TOP = 238, FLOOR_BOT = 346;
let ZOOM = 1.3, VWZ = VW / ZOOM;   // (the Grove, the boss arena, is pulled back: setZoom)
function setZoom(z) { ZOOM = z; VWZ = VW / z; }   // the world is drawn ZOOM times larger (anchored to the bottom); VWZ is how much of the street then fits on screen
const GRAV = 1000, SPX = 112, SPY = 72, RUN = 240, JUMP = 360, W_SPEED = 1.24; // (the rapier's pace)
const P_ = Math.PI, TAU = Math.PI * 2;
const MAX_HP = 100;

// ---------- the rapier (Corwin's blade) ----------
// Same combo tree and numbers as the original rapier. Keys: L = Attack, H = Heavy, X = hold Attack, A/AA/AAA = in the
// air, D = Attack off the run, DX = Heavy off the run, R = Attack out of a dodge.
// Left out of level 1 for now (they come with the weapon's levels): the held-Heavy charges, parry and riposte,
// Advancing Cuts, Blade Dance, Falling Star, Shadow Flèche, Hellride, The Pattern Walked.
//   h: [from, to] = the active window as a fraction of dur; x1 = reach; dmg; kb = knockback; launch = lift;
//   lunge/hop = the body's own motion; multi = re-hit interval; around = hits both sides; power 0-2 = blow weight.
//   clip: which of Corwin's animations plays (art.js says what each clip is, and which frames are the blow).
const RAPIER = {
  id: 'rapier', name: 'Rapier', reach: 44, parry: 1, airHold: { heavy: 'AH', t: .25 }, holdX: .35,   // parry: dodge in place (no direction held) raises a parry; only this weapon has one for now
  tree: {
    L:    { dur: .24, h: [.3, .6],  x1: 60,  dmg: 8,  kb: 62,  lunge: 56,  depth: 18, noStun: 1, step: 12, clip: 'attack_light' },
    LL:   { dur: .24, h: [.3, .6],  x1: 60,  dmg: 8,  kb: 62,  lunge: 56,  depth: 18, noStun: 1, step: 12, clip: 'attack_light2' },
    LLL:  { name: 'Flèche', dur: .34, h: [.3, .62], x1: 88, dmg: 10, kb: 165, lunge: 224, power: 1, clip: 'attack_light3', twin: [[2, .4, 0], [10, .6, 60]] },   // the spin finish cuts twice: art frames 3 and 11, 40% and 60% of the damage, the second knocks back harder
    LLLL: { name: 'Flourish', dur: .5, h: [.18, .82], x1: 66, dmg: 5, kb: 128, around: 1, multi: .1, lunge: 42, power: 1, finalDownP: .45, clip: 'flourish' },
    H:    { name: 'Lunge', dur: .42, h: [.36, .62], x1: 100, dmg: 13, kb: 195, lunge: 301, power: 1, wall: 1, downP: .15, farP: .2, chainEarly: 1, clip: 'lunge' },
    HH:   { name: 'Balestra', dur: .5, h: [.42, .66], x1: 96, dmg: 14, kb: 225, hop: 85, lunge: 300, power: 2, noDown: 1, downP: .2, farP: .2, rate: 2.1, skipMs: 190, clip: 'attack_heavy' },   // rate: the heavy cut's art played 2.1x faster, so the second Heavy is quick (0.38 s)
    HHH:  { name: 'Starfall Flurry', dur: .72, h: [.14, .82], x1: 88, dmg: 4, kb: 60, multi: .055, lunge: 63, power: 1, flurry: 1, cycle: .17, untimed: 1, clip: 'attack_light', loop: { clip: 'f_rf', a: 2, b: 9, cycles: 2 } },   // the shared RF sheet: two poses of start-up, poses 3-10 looped, two of recovery
    LH:   { name: 'Crescent Flick', dur: .42, h: [.25, .55], x1: 68, dmg: 10, kb: 45, launch: 430, hop: 120, power: 1, clip: 'attack_heavy' },
    HL:   { name: 'Moulinet', dur: .56, h: [.14, .86], x1: 68, dmg: 4, kb: 68, around: 1, multi: .07, power: 1, clip: 'flourish' },
    LLH:  { name: 'Thousand Needles', dur: .6, h: [.12, .82], x1: 80, dmg: 3, kb: 30, multi: .045, lunge: 49, power: 1, flurry: 1, cycle: .13, untimed: 1, clip: 'attack_light', loop: { clip: 'f_rf', a: 2, b: 9, cycles: 1.5 } },
    X:    { name: 'Rising Moon', dur: .5, h: [.34, .58], x1: 66, dmg: 9, kb: 30, launch: 580, hop: 0, launcher: 1, power: 1, launchVz: 265, clip: 'rising_moon' },
    A:    { dur: .26, h: [.2, .6],  x1: 62,  dmg: 8,  kb: 62,  noStun: 1, clip: 'air_light' },
    AA:   { dur: .28, h: [.2, .6],  x1: 70,  dmg: 9,  kb: 85,  noStun: 1, clip: 'air_light' },
    AAA:  { dur: .4,  h: [.2, .65], x1: 64,  dmg: 10, kb: 90,  spike: 1, power: 1, clip: 'air_finish' },
    AH:   { name: 'Falling Star', dur: .5, h: [.1, .97], x1: 62, dmg: 16, kb: 150, dive: 1, shock: 72, power: 2, clip: 'dive' },   // hold Heavy in the air: a point-first dive, the landing bursts round him (SR1's rapier AH, level 4 there)
    JH:   { name: 'Falling Petal', dur: .52, h: [.18, .8], x1: 68, dmg: 4, kb: 80, around: 1, multi: .07, power: 1, clip: 'flourish' },
    DA:   { name: 'Flying Flèche', dur: .44, h: [.22, .62], x1: 98, dmg: 12, kb: 260, fly: 1, power: 1, wall: 1, clip: 'air_light' },
    D:    { name: 'Backspin Flèche', dur: .55, h: [.42, .76], x1: 90, dmg: 11, kb: 285, lunge: 364, power: 1, wall: 1, clip: 'attack_light' },
    DX:   { name: 'Rushing Cut', dur: .5, h: [.32, .6], x1: 90, dmg: 16, kb: 300, lunge: 430, power: 2, clip: 'attack_heavy' },
    RH:   { name: 'Overhead Smash', dur: .8, h: [.625, .875], x1: 96, dmg: 16, kb: 300, lunge: 290, power: 2, wall: 1, rate: 1.3, clip: 'overhead_smash' },   // Heavy out of a dodge: Nightfall's overhead smash, added alongside everything else
    // the counter after a successful parry (never reached from the keys): a thrust that cannot be shrugged off, straight into a whirling Flourish
    RIP:  { name: 'Riposte', dur: .5, h: [.5, .8], x1: 120, dmg: 22, kb: 15, power: 2, noDown: 1, counter: 1, crit: 1, next: 'RIPF', clip: 'riposte' },
    RIPF: { name: 'Parry Flourish', dur: .6, h: [.18, .85], x1: 84, dmg: 7, kb: 40, around: 1, multi: .07, lunge: 0, power: 1, counter: 1, finalDownP: 1, clip: 'flourish' },
    R:    { name: 'Low Lunge', dur: .32, h: [.22, .6], x1: 78, dmg: 13, kb: 200, lunge: 420, power: 1, clip: 'lunge' },
  },
};
for (const k in RAPIER.tree) RAPIER.tree[k].key = k;

// ---------- Fists: the weapon he starts with, and the one he can always go back to ----------
// Moves are SR1's Fists numbers on the new Fists art (art/grid/corwin/fists, tools/import_fists.py). Every clip is TIMED: its own frame times give
// the move's length and the live poses give its hit window. Slots: L LL LLL LLLL, H HH HHH, LH HL LLH, X (hold Attack), air A AA AAA, JH (Heavy in the air),
// AL (hold Attack in the air: the dive), AH (hold Heavy in the air), DA (Attack in a running jump), D / DX (off a run), R / RH (out of a dodge).
// loop: a flurry that loops its poses a..b (zero-based) for `cycles` turns between its start-up and its recovery. diag: also knocks foes along the lanes.
const FISTS = {
  id: 'fists', move: 1.12, name: 'Fists', reach: 14, parry: 0, desc: 'Fast, close, never runs out.', airHold: { light: 'AL', heavy: 'AH', t: .18 }, holdX: .18,
  tree: {
    L:    { dur: .34, h: [.47, .65], x1: 46, dmg: 8, kb: 78, lunge: 70, depth: 20, clip: 'f_ul1' },
    LL:   { dur: .34, h: [.47, .65], x1: 48, dmg: 9, kb: 80, lunge: 70, depth: 20, clip: 'f_ul2' },
    LLL:  { name: 'Double Kick', dur: .63, h: [.24, .73], x1: 54, dmg: 11, kb: 170, lunge: 90, power: 1, clip: 'f_ul3', twin: [[5, .4, 0], [11, .6, 90]] },
    LLLL: { name: 'Whirlwind Kick', dur: .56, h: [.19, .79], x1: 58, dmg: 4, kb: 100, around: 1, diag: 1, multi: .028, lunge: 60, power: 1, finalDownP: 1, clip: 'f_ul4' },
    H:    { name: 'Push Kick', dur: .47, h: [.4, .6], x1: 58, dmg: 11, kb: 300, lunge: 80, power: 1, wall: 1, depth: 22, clip: 'f_uh1' },
    HH:   { name: 'Flying Knee', dur: .52, h: [.4, .6], x1: 50, dmg: 14, kb: 230, lunge: 220, power: 2, downP: .25, clip: 'f_uh2' },
    HHH:  { name: 'Fist Barrage', dur: .6, h: [.2, .8], x1: 54, dmg: 4, kb: 30, multi: .05, lunge: 20, power: 1, flurry: 1, untimed: 1, clip: 'f_uh3', loop: { clip: 'f_uh3', a: 2, b: 9, cycles: 2 } },
    LH:   { name: 'Crescent Kick', dur: .44, h: [.57, .73], x1: 60, dmg: 11, kb: 50, launch: 430, power: 1, clip: 'f_uh4' },
    HL:   { name: 'Cyclone Sweep', dur: .42, h: [.2, .85], x1: 64, dmg: 5, kb: 90, around: 1, diag: 1, multi: .05, power: 1, finalDownP: .7, depth: 26, clip: 'f_uh5' },
    LLH:  { name: 'Rapid Kicks', dur: .6, h: [.2, .8], x1: 58, dmg: 4, kb: 34, multi: .05, lunge: 20, power: 1, flurry: 1, untimed: 1, clip: 'f_uh6', loop: { clip: 'f_uh6', a: 2, b: 9, cycles: 2 } },
    X:    { name: 'Rising Fist', dur: .58, h: [.3, .5], x1: 54, dmg: 11, kb: 30, launch: 580, launcher: 1, power: 1, launchVz: 150, hold: [2, 3], clip: 'f_ux' },
    A:    { dur: .4, h: [.55, .75], x1: 48, dmg: 8, kb: 68, clip: 'f_ua1' },
    AA:   { dur: .4, h: [.55, .75], x1: 54, dmg: 9, kb: 90, clip: 'f_ua2' },
    AAA:  { name: 'Axe Kick Spike', dur: .48, h: [.55, .75], x1: 52, dmg: 12, kb: 120, spike: 1, power: 1, clip: 'f_ua3' },
    JH:   { name: 'Air Cyclone', dur: .42, h: [.25, .72], x1: 60, dmg: 5, kb: 70, around: 1, diag: 1, multi: .05, power: 1, clip: 'f_ua5' },
    AL:   { name: 'Dive Kick', dur: .59, h: [.2, .72], x1: 54, dmg: 15, kb: 150, dive: 1, diveHold: 7, shock: 78, power: 2, clip: 'f_ua4' },
    AH:   { name: 'Meteor Hammer', dur: .56, h: [.6, .85], x1: 56, dmg: 17, kb: 140, spike: 1, power: 2, clip: 'f_ua7' },
    DA:   { name: 'Flying Side Kick', dur: .49, h: [.55, .8], x1: 68, dmg: 14, kb: 360, fly: 1, power: 1, wall: 1, clip: 'f_ua6' },
    D:    { name: 'Slide Kick', dur: .5, h: [.5, .7], x1: 62, dmg: 12, kb: 280, lunge: 360, power: 1, clip: 'f_ud1' },
    DX:   { name: 'Shoulder Ram', dur: .5, h: [.5, .7], x1: 54, dmg: 15, kb: 560, lunge: 440, power: 2, wall: 1, clip: 'f_ud2' },
    R:    { name: 'Slip Counter', dur: .43, h: [.55, .75], x1: 54, dmg: 14, kb: 280, lunge: 330, power: 1, noDown: 1, stun: .26, clip: 'f_ur1' },
    RH:   { name: 'Hammer Smash', dur: .6, h: [.6, .85], x1: 56, dmg: 18, kb: 130, lunge: 340, bounce: 1, power: 2, clip: 'f_ur2' },
  },
};
for (const k in FISTS.tree) FISTS.tree[k].key = k;

// ---------- the three heavy weapons: Great Sword, Hammer, Bowstaff (art: art/grid/corwin/weapons, tools/import_weapons.py) ----------
// SR1's names, slots and numbers on the new art. Every move is TIMED: its own frame times give its length and its authored contact poses give its hit windows.
// twin: separate live windows, one per listed pose (zero-based): [pose, share of the damage, extra knockback, {overrides for that hit}] - a spin or a combo of cuts hits once per pose.
// hold: 'auto' = the art's held pose repeats while the key stays down (Attack for X; Heavy when charge is set).  charge: Heavy held in the loop poses charges the blow (dmg up to chargeMax x).
// kill: how a foe that dies to this move is left: 'halve' (cut in two), 'smush' (flattened into the street) or 'bend' (folded up).   slam: a ground burst of that radius when the blow lands.
const GSWORD = {
  id: 'gsword', kit: 'gs', move: .8, critRate: .55, trim: .66, critMul: 2.1, name: 'Great Sword', reach: 64, parry: 0, desc: 'Huge damage and long reach.', airHold: { heavy: 'AH', t: .25 }, holdX: .35,
  tree: {
    L:    { name: 'Rising Cut', dur: .43, h: [.4, .6], x1: 84, dmg: 15, kb: 180, lunge: 110, depth: 22, power: 1, clip: 'gs_l' },
    LL:   { name: 'Backhand Cleave', dur: .51, h: [.4, .6], x1: 90, dmg: 21, kb: 300, lunge: 130, depth: 28, power: 1, clip: 'gs_ll' },
    LLL:  { name: 'Piercing Thrust', dur: .5, h: [.4, .6], x1: 112, dmg: 24, kb: 340, lunge: 120, power: 1, wall: 1, clip: 'gs_lll' },
    LLLL: { name: 'Wheel Cleave', dur: .61, h: [.3, .8], x1: 86, dmg: 26, kb: 320, around: 1, power: 2, twin: [[6, .45, 0], [12, .55, 80]], clip: 'gs_llll' },
    H:    { name: 'Crescent Rend', dur: .59, h: [.3, .8], x1: 94, dmg: 30, kb: 300, around: 1, depth: 30, power: 1, twin: [[6, .5, 0], [8, .5, 100]], kill: 'halve', clip: 'gs_hh' },   // the first Heavy: the great horizontal sweep
    HH:   { name: "Executioner's Fall", dur: .83, h: [.5, .7], x1: 98, minX: 70, dmg: 46, kb: 200, launch: 300, power: 2, slam: 90, kill: 'halve', clip: 'gs_hhh' },   // into the ground: the blade comes down and the street splits
    HHH:  { name: "Executioner's Draw", dur: .7, h: [.4, .8], x1: 140, dmg: 40, kb: 300, power: 2, depth: 26, slam: 100, twin: [[9, .5, 0], [11, .5, 100]], kill: 'halve', clip: 'gs_h' },
    LH:   { name: 'Rising Slash', dur: .54, h: [.3, .6], x1: 80, dmg: 22, kb: 80, launch: 500, lunge: 170, power: 1, clip: 'gs_lh' },
    HL:   { name: 'Helm Splitter', dur: .74, h: [.3, .8], x1: 86, dmg: 44, kb: 160, power: 2, bounce: 1, slam: 90, twin: [[6, .25, 0], [11, .75, 60]], kill: 'halve', clip: 'gs_hl' },
    LLH:  { name: 'Twin Moon', dur: .63, h: [.3, .8], x1: 88, dmg: 26, kb: 200, power: 1, downP: .35, twin: [[4, .5, 0], [8, .5, 120]], clip: 'gs_llh' },
    X:    { name: 'Upward Cleave', dur: .58, h: [.33, .57], x1: 84, dmg: 18, kb: 40, launch: 580, launcher: 1, power: 1, launchVz: 200, hold: 'auto', clip: 'gs_x' },
    A:    { dur: .38, h: [.4, .6], x1: 80, dmg: 14, kb: 120, clip: 'gs_a' },
    AA:   { dur: .43, h: [.4, .6], x1: 80, dmg: 15, kb: 120, clip: 'gs_aa' },
    AAA:  { dur: .5, h: [.4, .6], x1: 82, dmg: 22, kb: 160, spike: 1, power: 2, clip: 'gs_aaa' },
    JH:   { name: 'Wheel of Steel', dur: .61, h: [.4, .7], x1: 86, dmg: 34, kb: 100, around: 1, power: 2, kill: 'halve', clip: 'gs_jh' },
    AH:   { name: 'Plunging Blade', dur: .54, h: [.4, .6], x1: 70, dmg: 24, kb: 160, dive: 1, diveHold: 4, shock: 60, power: 2, clip: 'gs_ah' },
    DA:   { name: 'Gale Cleave', dur: .5, h: [.4, .6], x1: 94, dmg: 18, kb: 340, fly: 1, power: 2, wall: 1, depth: 26, clip: 'gs_da' },
    D:    { name: 'Running Thrust', dur: .54, h: [.4, .6], x1: 88, dmg: 22, kb: 420, lunge: 480, power: 1, wall: 1, clip: 'gs_d' },
    DX:   { name: 'Charging Cleave', dur: .66, h: [.4, .6], x1: 96, dmg: 30, kb: 300, launch: 220, lunge: 430, power: 2, depth: 24, kill: 'halve', clip: 'gs_dx' },
    R:    { name: 'Lunging Thrust', dur: .5, h: [.4, .6], x1: 98, dmg: 26, kb: 320, lunge: 290, power: 2, depth: 22, clip: 'gs_r' },
    RH:   { name: 'Riposte', dur: .5, h: [.4, .6], x1: 90, dmg: 30, kb: 300, lunge: 260, power: 2, crit: 1, kill: 'halve', clip: 'gs_rh' },
  },
};
const HAMMER = {
  id: 'hammer', kit: 'hm', move: .78, critRate: .5, trim: .68, name: 'Hammer', reach: 46, parry: 0, desc: 'Slow and crushing. Every heavy shakes the ground.', airHold: { heavy: 'AH', t: .25 }, holdX: .35,
  tree: {
    L:    { name: 'Wrecking Swing', dur: .44, h: [.4, .6], x1: 64, dmg: 15, kb: 220, lunge: 50, depth: 24, power: 1, clip: 'hm_l' },
    LL:   { name: 'Backswing', dur: .5, h: [.4, .6], x1: 64, dmg: 17, kb: 260, lunge: 60, depth: 24, power: 1, clip: 'hm_ll' },
    LLL:  { name: 'Hammer Cyclone', dur: .84, h: [.3, .8], x1: 62, dmg: 42, kb: 90, around: 1, lunge: 140, power: 1, twin: [[4, .14, 0], [6, .16, 0], [8, .17, 0], [10, .17, 0], [12, .17, 0], [14, .19, 160]], clip: 'hm_lll' },
    LLLL: { name: 'Worldbreaker', dur: 1.04, h: [.5, .8], x1: 78, dmg: 52, kb: 260, launch: 460, lunge: 60, power: 2, slam: 170, kill: 'smush', clip: 'hm_llll' },
    H:    { name: 'Pivot Crusher', dur: .61, h: [.4, .6], x1: 70, dmg: 22, kb: 340, lunge: 130, power: 2, wall: 1, depth: 26, clip: 'hm_h' },
    HH:   { name: 'Rising Ruin', dur: .6, h: [.4, .6], x1: 66, dmg: 22, kb: 60, launch: 540, lunge: 110, power: 2, clip: 'hm_hh' },
    HHH:  { name: 'Maelstrom Slam', dur: 1.02, h: [.3, .9], x1: 72, dmg: 62, kb: 140, around: 1, lunge: 90, power: 1, kill: 'smush',
            twin: [[5, .06, 0], [7, .06, 0], [9, .06, 0], [11, .06, 40], [12, .76, 130, { launch: 380, power: 2, slam: 150, around: 0 }]], clip: 'hm_hhh' },
    LH:   { name: 'Golf Swing', dur: .54, h: [.4, .6], x1: 62, dmg: 20, kb: 80, launch: 560, power: 2, clip: 'hm_lh' },
    HL:   { name: 'Anvil Drop', dur: .68, h: [.4, .6], x1: 66, dmg: 30, kb: 100, power: 2, bounce: 1, slam: 80, kill: 'smush', clip: 'hm_hl' },
    LLH:  { name: 'Comet Drop', dur: .79, h: [.3, .9], x1: 70, dmg: 38, kb: 160, power: 2, bounce: 1, twin: [[7, .35, 0], [12, .65, 60, { slam: 110 }]], kill: 'smush', clip: 'hm_llh' },
    X:    { name: 'Uplift', dur: .58, h: [.33, .57], x1: 62, dmg: 16, kb: 40, launch: 580, launcher: 1, power: 1, launchVz: 200, hold: 'auto', clip: 'hm_x' },
    A:    { dur: .36, h: [.4, .6], x1: 58, dmg: 12, kb: 120, clip: 'hm_a' },
    AA:   { dur: .38, h: [.4, .6], x1: 58, dmg: 13, kb: 120, clip: 'hm_aa' },
    AAA:  { name: 'Air Crusher', dur: .5, h: [.4, .6], x1: 60, dmg: 18, kb: 140, spike: 1, power: 2, kill: 'smush', clip: 'hm_aaa' },
    JH:   { name: 'Somersault Smash', dur: .69, h: [.3, .9], x1: 66, dmg: 24, kb: 120, power: 2, bounce: 1, twin: [[5, .4, 0], [11, .6, 80, { slam: 90 }]], kill: 'smush', clip: 'hm_jh' },
    AH:   { name: 'Hammer Plunge', dur: .54, h: [.4, .6], x1: 54, dmg: 22, kb: 160, dive: 1, diveHold: 4, shock: 70, power: 2, kill: 'smush', clip: 'hm_ah' },
    DA:   { name: 'Flying Wheel', dur: .54, h: [.4, .6], x1: 64, dmg: 14, kb: 200, around: 1, fly: 1, power: 1, clip: 'hm_da' },
    D:    { name: 'Battering Run', dur: .57, h: [.4, .6], x1: 60, dmg: 18, kb: 360, lunge: 440, power: 1, clip: 'hm_d' },
    DX:   { name: 'Leaping Slam', dur: .66, h: [.4, .7], x1: 70, dmg: 26, kb: 180, lunge: 300, power: 2, twin: [[6, .4, 0], [8, .6, 60, { launch: 300, slam: 90 }]], kill: 'smush', clip: 'hm_dx' },
    R:    { name: 'Lunging Drive', dur: .48, h: [.4, .6], x1: 64, dmg: 20, kb: 340, lunge: 290, power: 2, clip: 'hm_r' },
    RH:   { name: 'Tempest Uplift', dur: .94, h: [.4, .6], x1: 72, dmg: 30, kb: 110, launch: 660, around: 1, lunge: 150, power: 2, clip: 'hm_rh' },
  },
};
const BSTAFF = {
  id: 'bstaff', kit: 'bs', critRate: 1.4, name: 'Bowstaff', reach: 54, parry: 0, desc: 'Long reach, spins that hit all around, and big acrobatics.', airHold: { light: 'AL', heavy: 'AH', t: .22 }, holdX: .3, autoTwin: 1, travelK: .5,
  tree: {
    L:    { name: 'Reaping Wheel', rate: 1.6, dur: .4, h: [.4, .6], x1: 88, dmg: 10, kb: 60, lunge: 60, noStun: 1, clip: 'bs_h' },   // the wheel, quick, with a flourish of the staff at the top
    LL:   { name: 'Reverse End', dur: .3, h: [.4, .6], x1: 66, dmg: 9, kb: 80, lunge: 40, depth: 26, noStun: 1, clip: 'bs_ll' },
    LLL:  { name: 'Twin Twirl', dur: .43, h: [.4, .8], x1: 66, dmg: 14, kb: 60, lunge: 40,clip: 'bs_lll' },
    LLLL: { name: 'Spinning Finish', dur: .53, h: [.3, .8], x1: 72, dmg: 22, kb: 260, around: 1, power: 1,finKb: 160, clip: 'bs_llll' },
    H:    { name: 'Sliding Spear', travelK: 1, dur: .4, h: [.4, .6], x1: 90, dmg: 16, kb: 170, lunge: 80, power: 1, clip: 'bs_l' },   // slow and deliberate: the staff driven forward along the ground behind a long slide
    HH:   { name: 'Turning Tide', dur: .61, h: [.3, .8], x1: 92, dmg: 24, kb: 90, around: 1, depth: 30, lunge: 90, power: 1,kill: 'bend', finKb: 60, clip: 'bs_hh' },
    HHH:  { name: 'Mountain Fall', dur: .64, h: [.4, .6], x1: 92, dmg: 22, kb: 120, launch: 220, lunge: 150, depth: 26, spike: 1, bounce: 1, slam: 80, power: 2, kill: 'bend', clip: 'bs_hhh' },
    LH:   { name: 'Rising Spiral', dur: .64, h: [.3, .9], x1: 70, dmg: 24, kb: 170, launch: 440, around: 1, lunge: 340, power: 1,clip: 'bs_lh' },
    HL:   { name: 'Vaulting Reversal', dur: .77, h: [.3, .9], x1: 90, dmg: 30, kb: 300, power: 2,kill: 'bend', finKb: 150, clip: 'bs_rh' },
    LLH:  { name: 'Windmill', dur: .91, h: [.2, .95], x1: 70, dmg: 40, kb: 40, around: 1, lunge: 60, power: 0,finW: 2, finKb: 290, finOver: { power: 2, wall: 1, around: 0 }, clip: 'bs_llh' },
    X:    { name: 'Rising Pole', dur: .5, h: [.33, .62], x1: 68, dmg: 10, kb: 40, launch: 580, launcher: 1, power: 1, launchVz: 200, hold: 'auto', clip: 'bs_x' },
    A:    { name: 'Wheel Cut', dur: .36, h: [.4, .6], x1: 86, dmg: 10, kb: 60, launch: 110, around: 1, hover: 1, power: 1, clip: 'bs_a' },
    AA:   { name: 'Somersault Wheel', dur: .38, h: [.4, .6], x1: 86, dmg: 11, kb: 60, launch: 120, around: 1, hover: 1, power: 1, clip: 'bs_aa' },
    AAA:  { name: 'Falling Star', dur: .49, h: [.3, .9], x1: 84, dmg: 24, kb: 200, spike: 1, bounce: 1, power: 2,finKb: 60, clip: 'bs_aaa' },
    JH:   { name: 'Halo Sweep', dur: .57, h: [.3, .8], x1: 98, dmg: 14, kb: 150, launch: 130, around: 1, hover: 1, power: 1,clip: 'bs_jh' },
    AL:   { name: 'Helicopter', dur: .99, h: [.5, .8], x1: 90, dmg: 18, kb: 100, launch: 120, around: 1, hover: 1, power: 1, hold: 'auto', holdKey: 'light',clip: 'bs_al' },
    AH:   { name: 'Javelin Fall', dur: .5, h: [.4, .6], x1: 82, dmg: 24, kb: 200, dive: 1, diveHold: 4, shock: 85, bounce: 1, power: 2, clip: 'bs_ah' },
    DA:   { name: 'Flying Lance', dur: .45, h: [.4, .6], x1: 96, dmg: 13, kb: 320, fly: 1, power: 1, wall: 1, clip: 'bs_da' },
    D:    { name: 'Comet Sweep', dur: .73, h: [.4, .6], x1: 80, dmg: 16, kb: 280, lunge: 360, power: 1, clip: 'bs_d' },
    DX:   { name: 'Spear Rush', dur: .5, h: [.4, .6], x1: 104, dmg: 16, kb: 400, lunge: 520, power: 2, wall: 1, kill: 'bend', clip: 'bs_dx' },
    R:    { name: 'Darting Strike', travelK: .7, dur: .43, h: [.4, .6], x1: 84, dmg: 13, kb: 260, lunge: 300, power: 1, clip: 'bs_r' },
    RH:   { name: 'Vaulting Dropkick', dur: .61, h: [.3, .9], x1: 76, dmg: 26, kb: 160, lunge: 260, power: 2, bounce: 1,kill: 'bend', finKb: 60, finOver: { slam: 70 }, clip: 'bs_hl' },
  },
};
for (const W of [GSWORD, HAMMER, BSTAFF]) for (const k in W.tree) W.tree[k].key = k;
const WEAPONS = { fists: FISTS, rapier: RAPIER, gsword: GSWORD, hammer: HAMMER, bstaff: BSTAFF }, WEAPON_ORDER = ['fists', 'rapier', 'gsword', 'hammer', 'bstaff'];
const WEAPON_HOLD = .5;   // seconds he must stand over a dropped weapon to take it
const PLAYER_DMG = .6, ENEMY_HP = .6;   // a gentler first playthrough: smaller numbers all round (his blows and the foes' health are both scaled down)
const ENEMY_DMG = 1.6;   // every blow from a foe hits this much harder (dodging matters more)
const WEAPON_DROP = .30;   // the chance that a foe drops a weapon you do not have yet (one weapon on the ground at a time, and at least 9 seconds between drops, so they never all fall together)
// TIMED_ATTACKS: a move whose animation comes with its own per-frame times (the art decides how long it takes and when it can hit)
// takes its length (dur) and live window (h) from that art; the numbers above are what it had before, kept in dur0/h0.
// false = the original durations and windows, the frames stretched across them. Flurries (untimed) always keep their own.
const TIMED_ATTACKS = true;
function bindTimings() {
  for (const W of Object.values(WEAPONS)) for (const m of Object.values(W.tree)) {
    m.dur0 = m.dur0 || m.dur; m.h0 = m.h0 || m.h;
    if (m.loop && Sprites.count('corwin', m.loop.clip)) {   // a looping flurry: start-up, the loop (some turns), recovery, all read off the art's own frame times
      const L = Sprites.msList('corwin', m.loop.clip), sum = (a, b) => L.slice(a, b).reduce((x, y) => x + y, 0);
      const st = sum(0, m.loop.a), cyc = sum(m.loop.a, m.loop.b + 1), tail = sum(m.loop.b + 1, L.length), tot = st + cyc * m.loop.cycles + tail;
      m.dur = tot / 1000; m.h = [st / tot, (st + cyc * m.loop.cycles) / tot]; m.loopT = { st, cyc, tail }; m.timedBy = m.loop.clip; m.chainAt = 0; continue;
    }
    const c = ART.corwin.clips[m.clip];
    if (!(TIMED_ATTACKS && c && c.timed && !m.untimed && c.active && Sprites.count('corwin', m.clip))) { m.dur = m.dur0; m.h = m.h0; m.timedBy = null; m.chainAt = 0; continue; }
    const tot = Sprites.totalMs('corwin', m.clip), [t0, t1] = Sprites.spanMs('corwin', m.clip, c.active[0], c.active[1]);
    m.dur = tot / 1000 / (m.rate || 1); m.h = [t0 / tot, t1 / tot]; m.timedBy = m.clip;
    m.chainAt = (window.KIT && KIT.chain && KIT.chain[c.src]) ? KIT.chain[c.src] / 1000 / (m.rate || 1) : 0;   // the art's own branch point: a queued press leaves the recovery frames out from here
    if (m.chainEarly) m.chainAt = t1 / 1000 / (m.rate || 1) + .04;   // a queued press leaves the Lunge's recovery out: the next blow starts just after the thrust has landed
    if (W.autoTwin && c.reach && c.reach.strikes.length > 1) {   // the Bowstaff pack: every strike of a spin is its own hit; the move's damage is shared out across them (the finisher may weigh more)
      const S = c.reach.strikes, wt = S.map((_, i) => (i === S.length - 1 ? m.finW || 1 : 1)), tw = wt.reduce((a, b) => a + b, 0);
      m.twin = S.map((st, i) => [st[0] - 1, wt[i] / tw, i === S.length - 1 ? (m.finKb || 0) : 0].concat(i === S.length - 1 && m.finOver ? [m.finOver] : []));
    } else if (W.autoTwin) m.twin = null;
    if (m.twin) m.winK = m.twin.map(([f, frac, kb, over]) => { const SB = (c.reach && c.reach.sub) || 1, [a, b] = Sprites.spanMs('corwin', m.clip, f * SB, f * SB + SB - 1); return [a / tot, b / tot, frac, kb, over]; }); else m.winK = null;   // separate live windows, each its own hit
    if ((m.travelK || W.travelK) && c.reach && !c.reach._tk) { c.reach._tk = 1; c.reach.rootX = c.reach.rootX.map((v) => v * (m.travelK || W.travelK)); }   // (a weapon whose art slides him further than feels right: less of the pack's travel)
    if (c.reach) {   // the weapon pack's advancing attacks: the body travels with the swing, the hit lands at the weapon tip, and the damage carries the weapon's multiplier
      const R = c.reach, sc = R.sc, xr = (st) => Math.round((st[1] + st[3]) * sc);
      if (m.dmg0 === undefined) m.dmg0 = m.dmg; m.dmg = Math.round(m.dmg0 * R.mult * (W.trim || 1)); m.lunge = 0;
      const by = {}; for (const st of R.strikes) by[st[0] - 1] = st;
      if (m.twin) m.winK = m.winK.map((w, i) => { const f = m.twin[i][0], st = by[f] || by[f - 1] || by[f + 1] || R.strikes[R.strikes.length - 1]; return [w[0], w[1], w[2], w[3], Object.assign({ x1: xr(st) }, w[4] || {})]; });
      else if (R.strikes.length) m.x1 = xr(R.strikes[R.strikes.length - 1]);
      if (R.strikes.length) m.x1 = Math.max(...R.strikes.map(xr));
      if (m.minX) m.x1 = Math.max(m.x1, m.minX);   // a blow straight down in front of him still has to reach the foe
      m.reach = R;
    }
    if (m.step) m.stepV = m.step / ((t1 - t0) / 1000 / (m.rate || 1));     // the small forward step across the extension, as a speed
    if (m.hold === 'auto') m.holdF = c.loopFrames || (c.holdFrame !== undefined ? [c.holdFrame, c.holdFrame] : null); else if (m.hold) m.holdF = m.hold;
    if (m.holdF) { const [a, b] = Sprites.spanMs('corwin', m.clip, m.holdF[0], m.holdF[1]); m.holdSpan = [a / 1000, b / 1000]; }
    if (m.dive && m.diveHold !== undefined && !m.clip.startsWith('f_')) { m.diveAt = Sprites.spanMs('corwin', m.clip, m.diveHold, m.diveHold)[0] / 1000; m.h = [m.diveAt / (m.dur * (m.rate || 1)), .98]; }   // the weapon pack's dives: thrown down as the held pose is reached   // poses held (looping) while the button stays down
  }
}

// ---------- level 1: Bloomwild Vale · THE FIRST SHADOW ----------
// Three places, as in the original: the road in, the Thornwood Hollow (the spores shrink whatever they touch), and the
// Sunken Grove where Old Mossback waits. Waves are indexes into LEVEL1.waves.
const LEVEL1 = {
  name: 'Bloomwild Vale', sub: 'THE FIRST SHADOW',
  waves: [['bandit', 'boar', 'lantern'],
          ['archer', 'slime', 'sentinel', 'bandit', 'wisp', 'lantern'],
          ['golem', 'bandit', 'sentinel', 'archer', 'slime', 'lantern'],
          ['boar', 'archer', 'bandit', 'wisp', 'sentinel', 'slime', 'lantern'],
          ['bandit', 'boar', 'archer', 'slime', 'bandit', 'lantern']],
  zones: [
    { id: 'bloom',     len: 2200, waves: [0, 4, 1], pods: [880, 1650] },
    { id: 'bloom2',    len: 1700, waves: [2, 3], pods: [1180], mech: 'spores', title: 'The Thornwood Hollow', sub: 'THE SPORES SHRINK WHATEVER THEY TOUCH' },
    { id: 'bloomBoss', len: 1000, waves: [], boss: 'mossback', title: 'The Sunken Grove', sub: 'SOMETHING VAST STIRS IN THE WATER' },
  ],
  shrooms: [540, 745, 950, 1155, 1360, 1565], // the Hollow's toadstools: close enough that their clouds nearly touch, and they alternate between the top and bottom of the street, so there is one narrow weaving path through (and it is hard to walk)
};
// the next wave starts once he has walked far enough on (the original's waveAt)
const waveAt = (zone, i) => 520 + i * ((zone.len - 1300) / Math.max(1, zone.waves.length));

// ---------- the foes of level 1 (stats as in the original) ----------
// move: ground | hop | fly. plans: what it does when it attacks. wind = wind-up (s), cd = rest between attacks (s).
// hw/hh = half-width and height of its body in world units (hitboxes only: its look comes from its sprites).
const EDEF = {
  bandit:   { name: 'Briar Bandit',   move: 'ground', hp: 40,  spd: 76, hw: 16, hh: 72, dmg: 9,  plans: ['swing', 'pounce'], wind: .45, cd: [1.0, 1.9], reach: 42, weight: 1,    shards: [4, 7] },
  archer:   { name: 'Thorn Archer',   move: 'ground', hp: 30,  spd: 62, hw: 14, hh: 78, dmg: 9,  plans: ['shoot'],           wind: .7,  cd: [1.5, 2.5], ranged: 1, weight: 1, shards: [4, 7] },
  boar:     { name: 'Thornboar',      move: 'ground', hp: 46,  spd: 70, hw: 24, hh: 38, dmg: 10, plans: ['charge', 'bite'],  wind: .6,  cd: [1.4, 2.4], reach: 34, weight: 1,    shards: [4, 7] },
  slime:    { name: 'Jellybloom',     move: 'hop',    hp: 34,  spd: 60, hw: 15, hh: 30, dmg: 8,  plans: ['pounce'],          wind: .45, cd: [1.2, 2.2], reach: 70, weight: 1.15, shards: [3, 6] },
  sentinel: { name: 'Moss Sentinel',  move: 'ground', hp: 60,  spd: 54, hw: 20, hh: 90, dmg: 11, plans: ['swing'],           wind: .5,  cd: [1.1, 2.0], reach: 46, weight: .9,   shards: [5, 8] },
  lantern:  { name: 'Lantern Drone',  move: 'fly',    hp: 24,  spd: 70, hw: 14, hh: 18, dmg: 8,  plans: ['shoot'],           wind: .65, cd: [1.5, 2.5], ranged: 1, hover: 50, weight: 1.2, shards: [4, 7] },
  wisp:     { name: 'Thornjaw',   move: 'fly',    hp: 24,  spd: 64, hw: 12, hh: 22, dmg: 8,  plans: ['shoot'],           wind: .7,  cd: [1.6, 2.6], ranged: 1, hover: 46, weight: 1.2, shards: [4, 7] },
  golem:    { name: 'Mossling Golem', move: 'ground', hp: 130, spd: 36, hw: 30, hh: 76, dmg: 17, plans: ['swing', 'slam'],   wind: .75, cd: [1.6, 2.6], reach: 50, weight: .55, poise: 3, shards: [10, 14], sigil: .45 },
  mossback: { name: 'Old Mossback',   title: 'THE WALKING GROVE', boss: 1, stand: 173, move: 'ground', hp: 520, spd: 46, hw: 122, hh: 201, dmg: 24, reach: 80, wind: .7, cd: [.6, 1.2],
              ease: { wind: 1.15, hurt: .8 }, weight: .3, poise: 18,
              p1: ['bite', 'sweep', 'roll', 'stomp', 'spit', 'spit'], p2: ['bite', 'sweep', 'roll', 'stomp', 'erupt', 'gale', 'gale', 'spit', 'spit', 'spit', 'bellow', 'mcharge'], p3: ['bite', 'sweep', 'roll', 'stomp', 'erupt', 'gale', 'gale', 'spit', 'spit', 'spit', 'bellow', 'bellow', 'mcharge', 'tailspin', 'submerge'] },   // phase 2 adds the air-sac attacks (Gale, Seed Volley); phase 3 chains Volley into Gale
};

// what each attack plan does: wind-up multiplier, how long the blow is live, its motion, and its reach/damage
// Attack timing from the new art (frames are zero-based; the clip plays at 12 fps over the attack). hit: the frames the blow is live;
// rel: the frame a projectile leaves / a shockwave lands.
const CONTACT = {
  bandit:   { swing: { hit: [1, 2] }, pounce: { hit: [2, 3] } },
  archer:   { shoot: { rel: 2 } },
  boar:     { charge: { hit: [1, 4] }, bite: { hit: [1, 2] } },
  slime:    { pounce: { hit: [2, 3] } },
  sentinel: { swing: { hit: [1, 2] } },
  lantern:  { shoot: { rel: 2 } },
  wisp:     { shoot: { rel: 3 } },
  golem:    { swing: { hit: [2, 3] }, slam: { rel: 4 } },
  // Old Mossback, from his package's cues (frames are zero-based here, one-based in Claude.md): bite closes on 5, sweep strikes 5-9, erupt slams 6-9, stomp strikes 4-6, gale leaves at the start of blow, a seed on spit frames 2, 4 and 6
  mossback: { bite: { hit: [3, 5] }, sweep: { hit: [4, 8] }, roll: { hit: [0, 7] }, erupt: { rel: 5 }, submerge: { rel: 0 }, stomp: { hit: [3, 5] }, gale: { rel: 0 }, spit: { rels: [1, 3, 5] }, mcharge: { hit: [0, 7] }, bramble: { rel: 5 }, tailspin: { hit: [1, 5] } },
};
const PLANS = {
  swing:    { wind: 1,   live: .18, lunge: 60,  reachMul: 1,   dmgMul: 1 },
  bite:     { wind: .9,  live: .16, lunge: 90,  reachMul: 1,   dmgMul: 1 },
  pounce:   { wind: 1,   live: .45, lunge: 240, hop: 260, reachMul: 1, dmgMul: 1 },
  charge:   { wind: 1.2, live: .7,  lunge: 330, reachMul: .8,  dmgMul: 1.1, run: 1 },
  slam:     { wind: 1.4, live: .2,  lunge: 0,   reachMul: 1.1, dmgMul: 1.4, shock: 84 },
  shoot:    { wind: 1,   live: 0,   lunge: 0,   proj: 1 },
  sweep:    { wind: 1.1, live: .3,  lunge: 40,  reachMul: 1.3, dmgMul: 1, around: 1 },
  roll:     { wind: 1.0, live: .9,  lunge: 300, reachMul: .9,  dmgMul: 1.2, run: 1, far: 1 },   // far: the boss's roll runs the whole width of the screen (and bounces off the walls in later phases)
  erupt:    { wind: 1.6, live: .25, lunge: 0,   dmgMul: 1.3, burstAtPlayer: 70 },
  submerge: { wind: .5,  live: .3,  lunge: 0,   dmgMul: 1.6, burstAtPlayer: 115, hide: 1 },   // sinks, his canopy hunts across the water, then he surges up with a splash
  // Old Mossback's new moves (clip: which of his animations plays for the blow, windClip: the one that plays through the wind-up)
  stomp:    { wind: .8,  live: .25, lunge: 60,  reachMul: 1.15, dmgMul: .8, repeat: 3, clip: 'stomp', shock: 0, crack: 1 },     // three stomps in a row, each a step forward
  gale:     { wind: 1,   live: .2,  lunge: 0,   dmgMul: .45, gale: 1, windClip: 'inflate', clip: 'blow' },                      // fills the sac, then one long gust along the ground: light damage, a shove, no knockdown
  spit:     { wind: .9,  live: .2,  lunge: 0,   dmgMul: .5, spit: 1, repeat: 2, windClip: 'inflate', clip: 'spit', then: 'gale' },                              // three seeds; in phase 3 the Volley runs straight into a Gale
  mcharge:  { wind: 1.1, live: .9,  lunge: 380, reachMul: .9, dmgMul: 1.3, run: 1, clip: 'charge' },
  bellow:   { wind: 1.1, live: .5, lunge: 0, dmgMul: .8, roar: 1, windClip: 'inflate', clip: 'roar' },   // breathes in and fills the sac, then roars: a shockwave that shoves you away
  tailspin: { wind: 1,   live: .3,  lunge: 0,   reachMul: 1.35, dmgMul: 1.1, around: 1, clip: 'tailspin' },
  // his close-range burst (SR1's brambles): not on his list, it fires when the player stays up against him. Three rings of thorns spread out, one narrow gap runs through them all; jumping them also works
  // his other close-range burst: he rears up, leaps over the player's head and comes down on the spot marked on the street (a ground burst all round the landing)
  leap:     { wind: 1.0, live: .9, lunge: 0, dmgMul: 1.5, burstAtPlayer: 128, leap: 1, windClip: 'stomp', clip: 'stomp' },
  bramble:  { wind: 1.15, live: .3, lunge: 0,   dmgMul: .9, bramble: 1, clip: 'erupt' },
};
