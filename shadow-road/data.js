'use strict';
// ---------- weapons ----------
// Each weapon is a combo tree. Keys are the inputs so far: L = Attack, H = Heavy, X = hold Attack (launcher),
// A/AA/AAA = attacks in the air, D = attack while running, R = attack out of a dodge roll.
// Every combo is there from the start. Levels teach each weapon its own new moves (lvl), on new inputs:
// AH = Heavy in the air, M = Attack while walking, HC = hold Heavy, DH = Heavy while running,
// RH = Heavy out of a dodge, J2 = jump again in mid-air, AX = hold Attack in the air. Fists never level up.
// A move: dur (s), h = active window as a fraction of dur, x0..x1 = reach in front, depth = lane tolerance,
// dmg, kb = knockback speed, launch = upward speed given to the enemy, lunge/hop = how the player moves,
// rot = full-body spin over the move, arc = weapon swing angles, around = hits both sides, multi = re-hit interval,
// bounce = ground bounce, shock = shockwave radius on impact, spike = drives an airborne enemy into the floor,
// smash = a downward blow (hammer kills splat), power 0-2 = hit weight.
const P_ = Math.PI;
const WEAPONS = {
  fists: { name: 'Fists', reach: 14, look: 'fists', desc: 'Fast, close, never runs out.',
    tree: {
      L:    { dur: .2,  h: [.3, .6], x0: 0, x1: 34, dmg: 6, kb: 50, arc: [.9, -.15], lunge: 70 },
      LL:   { dur: .22, h: [.3, .6], x0: 0, x1: 34, dmg: 7, kb: 50, arc: [.9, -.15], lunge: 70 },
      LLL:  { name: 'Hook', dur: .3, h: [.3, .65], x0: 0, x1: 38, dmg: 9, kb: 160, arc: [.3, .3], lunge: 60 },
      LLLL: { name: 'Roundhouse', dur: .48, h: [.34, .66], x0: 0, x1: 42, dmg: 12, kb: 300, kick: 1, lunge: 140, spin: 1, power: 1 }, // a spinning back kick: he turns his back, then the heel comes round
      H:    { name: 'Crescent Backfist', dur: .44, h: [.22, .62], x0: 0, x1: 40, depth: 24, dmg: 7, kb: 30, multi: .15, lunge: 150, spin: 1, power: 1, desc: 'A stepping spin that lands the back of the fist twice and leaves them standing in front of you.' }, // the heavy chain keeps them close: it ends in the burst
      HH:   { name: 'Reeling Palms', dur: .46, h: [.18, .58], x0: 0, x1: 44, depth: 24, dmg: 8, kb: -12, launch: 150, multi: .14, lunge: 25, power: 1, desc: 'Two palms that strike and drag them in, lifting them to chest height. Heavy again for the Dragon\'s Wake; Attack for the Lifting Knee.' }, // (kb below nothing: they are pulled in toward him)
      HHH:  { name: 'Dragon\'s Wake', dur: .92, h: [.08, .8], x0: 0, x1: 46, depth: 26, dmg: 2, kb: 8, launch: 55, multi: .075, lunge: 10, power: 1,
              fin: { at: .68, dmg: 22, kb: 480, launch: 220, multi: 0, shock: 110, power: 2, wall: 1, lunge: 0 } }, // a storm of palms that holds them up, then both palms at once: a burst that throws them into the wall
      HHL:  { name: 'Lifting Knee', dur: .42, h: [.2, .56], x0: 0, x1: 36, dmg: 12, kb: 40, launch: 420, kick: 1, lunge: 25, depth: 26, bounce: 1, power: 1 }, // out of the Reeling Palms: a knee that lifts them, and him after them, into the air
      LH:   { name: 'Shoulder Bash', dur: .45, h: [.15, .7], x0: 0, x1: 38, dmg: 15, kb: 420, lunge: 460, arc: [.2, .2], power: 2, wall: 1 },
      LLH:  { name: 'Whirlwind Kick', dur: .62, h: [.15, .85], x0: 0, x1: 42, dmg: 6, kb: 220, kick: 1, around: 1, multi: .11, hop: 260, spin: 2, power: 1 },
      HL:   { name: 'Sky Hammer', dur: .55, h: [.55, .8], x0: 0, x1: 40, dmg: 18, kb: 120, arc: [-2.6, 1.4], hop: 280, lunge: 110, bounce: 1, power: 2 },
      X:    { name: 'Rising Fist', dur: .72, h: [.25, .403], prep: 1, x0: 0, x1: 36, dmg: 10, kb: 30, launch: 580, arc: [1.6, -1.8], launcher: 1, rise: 1, hop: 470, power: 1 }, // a rising uppercut: sunk into the knees, then driven up from the legs, and he goes up with it (same hit window as ever, .18-.29s; the move runs on through the climb and hands him to the air)
      JH:   { name: 'Tornado Kick', dur: .5, h: [.3, .62], x0: 0, x1: 44, dmg: 13, kb: 320, kick: 1, spin: 1, power: 1, wall: 1 }, // Heavy in the air: a spinning hook kick, heel first
      DA:   { name: 'Superman Punch', dur: .46, h: [.24, .6], x0: 0, x1: 48, dmg: 14, kb: 360, arc: [.1, .1], fly: 1, power: 1, wall: 1 }, // Attack in a running jump: laid out flat behind a flying cross
      A:    { dur: .28, h: [.2, .6], x0: 0, x1: 38, dmg: 7, kb: 60, arc: [.9, -.2] },
      AA:   { dur: .3,  h: [.2, .6], x0: 0, x1: 40, dmg: 8, kb: 60, kick: 1 },
      AAA:  { dur: .4,  h: [.2, .65], x0: 0, x1: 42, dmg: 12, kb: 120, arc: [-2.4, 1.4], spike: 1, power: 1 },
      D:    { name: 'Running Haymaker', dur: .5, h: [.4, .62], prep: 1, x0: 0, x1: 44, dmg: 12, kb: 280, lunge: 360, power: 1 }, // Attack off the run: the fist raised high above his head, then a short overhand down and forward, his whole body pitching forward behind it
      DX:   { name: 'Charging Front Kick', dur: .44, h: [.18, .68], x0: 0, x1: 42, dmg: 15, kb: 340, kick: 1, lunge: 440, power: 2, wall: 1 }, // Heavy off the run: a stepping front kick driven in off the run
      R:    { name: 'Slipping Cross', dur: .4, h: [.28, .62], x0: 0, x1: 46, dmg: 14, kb: 280, lunge: 330, power: 1 }, // out of the dodge he stays low and drives in behind a long rear-hand punch
      RH:   { name: 'Flying Side Kick', dur: .55, h: [.26, .66], x0: 0, x1: 50, dmg: 16, kb: 120, launch: 380, kick: 1, flyside: 1, lunge: 330, hop: 260, power: 1 }, // out of the dodge he leaps at them, the back knee tucked, the lead heel driven out flat: it launches
    } },
  hammer: { name: 'Hammer', reach: 46, look: 'hammer', desc: 'Slow and crushing. Every heavy shakes the ground.',
    tree: {
      L:    { dur: .46, h: [.35, .65], x0: 0, x1: 64, dmg: 15, kb: 220, arc: [.35, .35], lunge: 50, depth: 24, power: 1 },
      LL:   { dur: .5,  h: [.35, .65], x0: 0, x1: 64, dmg: 17, kb: 260, arc: [.35, .35], lunge: 60, depth: 24, power: 1 },
      LLL:  { name: 'Hammer Cyclone', dur: .85, h: [.12, .88], x0: 0, x1: 62, dmg: 9, kb: 200, arc: [-P_, 3 * P_], around: 1, multi: .13, lunge: 140, power: 1 },
      H:    { name: 'Pivot Crusher', dur: .62, h: [.42, .62], x0: 0, x1: 70, dmg: 22, kb: 340, arc: [.3, .3], spin: 1, lunge: 130, power: 2, wall: 1, depth: 26 }, // he turns his back and the hammer comes round flat, the whole body behind it
      LH:   { name: 'Golf Swing', dur: .55, h: [.35, .6], x0: 0, x1: 62, dmg: 20, kb: 80, launch: 560, arc: [2.3, -2.6], power: 2 },
      HH:   { name: 'Rising Ruin', dur: .6, h: [.38, .58], prep: 1, x0: 0, x1: 66, dmg: 22, kb: 60, launch: 540, arc: [2.4, -2.5], hop: 120, lunge: 110, drag: .38, power: 2 }, // the spin carries on: the head scrapes the street in a shower of sparks and comes up under them
      HHH:  { name: 'Maelstrom Slam', dur: 1, h: [.06, .86], x0: 0, x1: 72, dmg: 5, kb: 140, multi: .15, around: 1, lunge: 90, power: 1, drag: .55,
              fin: { at: .7, dmg: 22, kb: 260, launch: 380, multi: 0, around: 0, smash: 1, shock: 150, wave: 30, waveKind: 'quake', power: 2 } }, // two full turns with the hammer at arm's length, then up over the head and down: the street splits
      LLH:  { name: 'Comet Drop', smash: 1, dur: .8, h: [.62, .8], x0: 0, x1: 70, dmg: 38, kb: 160, launch: 300, arc: [-2.8, 1.5], hop: 420, rot: TAU, lunge: 220, bounce: 1, shock: 110, power: 2 },
      X:    { name: 'Uplift', dur: .58, h: [.33, .57], prep: 1, x0: 0, x1: 62, dmg: 16, kb: 40, launch: 580, arc: [2.3, -2.4], launcher: 1, power: 1 },
      A:    { dur: .36, h: [.25, .6], x0: 0, x1: 58, dmg: 12, kb: 120, arc: [-1.8, 1.0] },
      AA:   { dur: .4,  h: [.25, .6], x0: 0, x1: 58, dmg: 13, kb: 120, arc: [1.0, -1.6] },
      AAA:  { dur: .5,  h: [.25, .65], x0: 0, x1: 60, dmg: 18, kb: 140, arc: [-2.6, 1.5], spike: 1, smash: 1, power: 2 },
      JH:   { name: 'Somersault Smash', dur: .7, h: [.48, .8], x0: 0, x1: 66, dmg: 24, kb: 120, launch: 300, arc: [-2.8, 1.5], hop: 250, lunge: 210, rot: TAU, slamDrop: .5, smash: 1, bounce: 1, shock: 90, power: 2 }, // Heavy in the air: up and over in a front flip, the hammer coming over with him into the street
      DA:   { name: 'Flying Wheel', dur: .55, h: [.18, .8], x0: 0, x1: 64, dmg: 7, kb: 200, arc: [.3, .3], around: 1, multi: .14, spin: 1, fly: 1, power: 1 }, // Attack in a running jump: he turns once in the air with the hammer held out flat
      D:    { name: 'Battering Run', dur: .56, h: [.1, .6], x0: 0, x1: 60, dmg: 18, kb: 360, arc: [1.4, 1.4], lunge: 440, crouch: 1, power: 1 }, // Attack off the run: the hammer trailing behind him at the waist is swept round flat in front of him, the hips and chest turning through it, and carried on across his body
      DX:   { name: 'Leaping Slam', dur: .66, h: [.5, .74], x0: 0, x1: 70, dmg: 26, kb: 180, launch: 300, arc: [-2.8, 1.5], hop: 300, lunge: 300, airCarry: 1, slamDrop: .5, smash: 1, shock: 90, bounce: 1, power: 2 }, // Heavy off the run (until Rampage is learned): up off the run with the hammer over his head and down on them, the run's speed carried through the whole leap until the hammer hits the street (airCarry, game.js)
      R:    { name: 'Lunging Drive', dur: .48, h: [.3, .62], x0: 0, x1: 64, dmg: 20, kb: 340, arc: [.15, .15], lunge: 290, dodgeLunge: 1, power: 2,
              heavyAlt: { name: 'Overhead Drive', dur: .72, h: [.3, .45], overhead: 1, lunge: 150, x1: 72 } }, // out of the dodge he drives the hammer's head into them. heavyAlt: Heavy out of the dodge (until Tempest Uplift is learned) is the same lunge, but the hammer whips back behind him, up over his head and down into the same forward drive, and is held there (moves.js 'hammer:R'; same lunge and damage, the hit at the same moment)
      AH:   { lvl: 3, name: 'Hammer Plunge', how: 'Hold Heavy in the air', desc: 'Fall from the sky hammer-first; the landing sends a shockwave out both ways.', smash: 1, dur: .55, h: [.15, .97], x0: 0, x1: 54, dmg: 22, kb: 160, arc: [-2, 1.5], dive: 1, shock: 70, power: 2 },
      RH:   { lvl: 4, name: 'Tempest Uplift', how: 'Heavy out of a dodge', desc: 'Corkscrew out of the dodge, the hammer dragged screaming round you along the street, and whip it up in a rising swing that throws everyone around you sky-high.', dur: .92, h: [.08, .86], x0: 0, x1: 72, dmg: 7, kb: 150, multi: .13, around: 1, lunge: 150, drag: .58, power: 1,
              fin: { at: .6, dmg: 24, kb: 110, launch: 660, multi: 0, around: 1, power: 2, vz: 230, hop: 1 } },
      RHH:  { lvl: 4, name: 'Thunderfall', how: 'Heavy again as Tempest Uplift carries you up', desc: 'At the top of the Tempest Uplift, heave the hammer up over your head and bring it down out of the sky: a great slam that sends a shockwave out all round you.', smash: 1, dur: .66, h: [.5, .78], x0: 0, x1: 78, dmg: 34, kb: 220, launch: 340, arc: [-2.8, 1.5], hop: 320, lunge: 260, airCarry: 1, slamDrop: .5, shock: 150, bounce: 1, around: 1, power: 2 }, // out of the Uplift's climb: one more heave upward, then all the way down
      HC:   { lvl: 2, name: 'Titan Slam', how: 'Hold Heavy, then let go', desc: 'Wind up, leap and flip, and bring the hammer down hard enough to launch everyone near you.', smash: 1, dur: .85, h: [.65, .8], x0: 0, x1: 76, dmg: 40, kb: 220, launch: 420, arc: [-2.8, 1.5], hop: 300, rot: -TAU, around: 1, shock: 170, power: 2 },
      DH:   { lvl: 5, name: 'Rampage', how: 'Heavy while running', desc: 'Charge through the crowd spinning the hammer, hitting everything in your path.', dur: .8, h: [.1, .9], x0: 0, x1: 62, dmg: 10, kb: 260, arc: [-P_, 3 * P_], around: 1, multi: .1, lunge: 520, power: 1 },
      LLLL: { lvl: 7, name: 'Worldbreaker', how: 'A fourth Attack', desc: 'Out of the cyclone, wheel the hammer twice over your head and drive it into the street: the ground splits both ways at once and everyone near you is thrown into the air.', dur: 1.05, h: [.6, .74], x0: 0, x1: 78, dmg: 52, kb: 260, launch: 460, arc: [-2.9, 1.5], lunge: 60, smash: 1, shock: 170, wave: 44, wave2: 1, waveKind: 'quake', power: 2 },
      HHHH: { lvl: 6, name: 'Starfall Maul', how: 'A fourth Heavy', desc: 'Leap after the third blow and bring the hammer down like a falling star: the ground splits and the quake runs on down the street.', dur: .9, h: [.6, .78], x0: 0, x1: 76, dmg: 50, kb: 220, launch: 360, arc: [-2.9, 1.5], hop: 340, lunge: 160, smash: 1, shock: 140, wave: 1, waveKind: 'quake', bounce: 1, power: 2 },
    } },
  staff: { name: 'Bowstaff', reach: 54, look: 'staff', desc: 'Long reach, spins that hit all around, and big acrobatics.',
    tree: {
      L:    { dur: .26, h: [.3, .6], x0: 8, x1: 72, dmg: 7, kb: 50, arc: [.25, -.05], lunge: 50 },
      LL:   { name: 'Reverse End', dur: .32, h: [.3, .66], x0: 0, x1: 66, dmg: 6, kb: 80, arc: [.5, .5], twirl: .5, ends: 1, lunge: 40, depth: 26 }, // the staff turns in his hands and the far end comes round: it catches both sides
      LLL:  { name: 'Twin Twirl', dur: .42, h: [.12, .82], x0: 0, x1: 66, dmg: 4, kb: 60, arc: [.2, .2], twirl: 2, ends: 1, multi: .1, lunge: 40 }, // spun like a baton, each end cracking in turn
      LLLL: { name: 'Spinning Finish', dur: .55, h: [.2, .8], x0: 0, x1: 72, dmg: 11, kb: 260, arc: [-P_, P_], around: 1, spin: 1, twirl: 1, power: 1 },
      H:    { name: 'Reaping Wheel', dur: .56, h: [.36, .6], x0: -10, x1: 88, depth: 26, dmg: 13, kb: 110, launch: 240, arc: [2.7, -1.2], ends: 1, lunge: 120, power: 1 }, // loaded back on the rear leg with the staff low behind him, then wheeled up from the street through their ankles; it lifts them, and its own weight carries it on up over his head
      LH:   { name: 'Rising Spiral', dur: .64, h: [.18, .8], prep: 1, x0: 0, x1: 70, dmg: 6, kb: 170, launch: 440, arc: [-P_, 3 * P_], around: 1, ends: 1, multi: .12, hop: 380, lunge: 340, spiralFwd: 1, spin: 2, power: 1 }, // down into the knees, then up and forward in a corkscrew, about 110px down the street, the staff level and both ends whipping round, carrying whoever it catches along with him
      HL:   { name: 'Pole Flip', dur: .62, h: [.52, .75], x0: 0, x1: 76, dmg: 16, kb: 160, arc: [-2.5, 1.4], hop: 300, rot: TAU, lunge: 260, bounce: 1, shock: 70, power: 2 }, // the staff's tip planted in the street ahead, he vaults up it and over in a front flip, and the staff comes over with him and down on them: the landing cracks the street
      LLH:  { name: 'Windmill', dur: .9, h: [.08, .9], x0: 0, x1: 70, dmg: 3, kb: 40, arc: [.15, .15], twirl: 5, ends: 1, multi: .075, lunge: 60, power: 0,
              fin: { at: .78, h: [.8, .9], dmg: 13, kb: 330, multi: 0, ends: 0, x1: 84, power: 2, wall: 1 } }, // a blur of both ends, front and back, walked forward into them, faster and faster, until the last turn is spent in one hard crack
      HH:   { name: 'Turning Tide', dur: .62, h: [.14, .7], x0: 0, x1: 92, depth: 30, dmg: 9, kb: 90, arc: [.25, .25], around: 1, ends: 1, spin: 1, multi: .19, lunge: 90, power: 1 }, // the rising staff is brought down level and its pull turns him: one full turn at arm's length, both ends cracking through everyone round him, and the turn winds it up behind his head
      HHH:  { name: 'Mountain Fall', smash: 1, dur: .62, h: [.4, .58], x0: 0, x1: 92, depth: 26, dmg: 22, kb: 120, launch: 220, arc: [-2.75, 1.35], spike: 1, bounce: 1, shock: 80, lunge: 150, power: 2 }, // up on his toes with it reared behind his head, then the whole body folded behind one two-handed blow into the street: whoever is in the air is driven down and bounces
      X:    { name: 'Rising Pole', dur: .5, h: [.33, .62], prep: 1, x0: 0, x1: 68, dmg: 10, kb: 40, launch: 580, arc: [1.4, -1.8], launcher: 1, power: 1 },
      A:    { name: 'Wheel Cut', dur: .36, h: [.1, .78], x0: 0, x1: 86, dmg: 10, kb: 60, launch: 110, arc: [-2.4, 1.6], around: 1, ends: 1, multi: .1, hover: 1, power: 1 }, // the staff wheeled once end over end in front of him, both ends biting; it holds him up and keeps them up
      AA:   { name: 'Somersault Wheel', dur: .4, h: [.1, .8], x0: 0, x1: 86, dmg: 11, kb: 60, launch: 120, arc: [1.6, -2.4], around: 1, ends: 1, multi: .1, hover: 1, power: 1 }, // he goes over in a front flip with the staff turning with him
      AAA:  { name: 'Falling Star', dur: .5, h: [.08, .97], x0: 0, x1: 84, dmg: 24, kb: 200, arc: [-2.6, 1.3], spike: 1, dive: 1, shock: 85, bounce: 1, power: 2 }, // and down out of the sky point-first, the street bursting round the landing
      JH:   { name: 'Halo Sweep', dur: .56, h: [.12, .82], x0: 0, x1: 98, dmg: 8, kb: 150, launch: 130, arc: [.35, .35], around: 1, ends: 1, multi: .09, spin: 1, hover: 1, power: 1 }, // Heavy in the air: he turns once with the staff level at the waist, a ring of wood all round him
      DA:   { name: 'Flying Lance', dur: .46, h: [.22, .62], x0: 8, x1: 96, dmg: 13, kb: 320, arc: [.25, .25], fly: 1, power: 1, wall: 1 }, // Attack in a running jump: laid out behind the staff like a thrown spear
      DX:   { name: 'Spear Rush', style: 'thrust', dur: .5, h: [.24, .6], x0: 8, x1: 104, dmg: 16, kb: 400, arc: [.15, .15], lunge: 520, power: 2, wall: 1 }, // Heavy off the run (until Vaulting Dragon is learned): both hands on the staff and the run driven down it like a spear
      D:    { name: 'Comet Sweep', dur: .72, h: [.08, .88], x0: 8, x1: 94, dmg: 6, kb: 90, multi: .1, around: 1, lunge: 520, slide: 1, power: 1, depth: 26,
              fin: { at: .56, dmg: 18, kb: 90, launch: 560, vz: 300, multi: 0, power: 2 } }, // drops into a slide off the sprint with the staff whirled flat round him along the street, tripping all round; then plants it, springs up off it and turns once in the air, the staff swept up through them and everyone it catches thrown sky-high
      R:    { name: 'Darting Strike', dur: .42, h: [.28, .62], x0: 8, x1: 84, dmg: 13, kb: 260, arc: [.05, .05], lunge: 300, dodgeLunge: 1, power: 1 }, // low out of the dodge, the staff driven straight in
      M:    { lvl: 2, name: 'Piercing Gale', how: 'Attack while walking', desc: 'Twirl the staff once at your side and throw your whole body behind a two-handed thrust: it skewers the front of the crowd, and a spinning drill of wind tears on down the street through everyone behind them.', dur: .54, h: [.34, .64], x0: 8, x1: 100, dmg: 22, kb: 360, arc: [.08, .08], lunge: 440, power: 2, wall: 1, wave: 16, waveKind: 'drill' },
      RH:   { lvl: 3, name: 'Vaulting Reversal', how: 'Heavy out of a dodge', desc: 'Plant the staff, vault clean over whoever is in front of you, turn as you land and crack them across the back. Blows from behind often land as criticals.', dur: .78, h: [.56, .8], x0: -20, x1: 76, dmg: 20, kb: 240, arc: [-2.2, .55], around: 1, hop: 330, lunge: 290, turnAt: .5, power: 2 },
      AX:   { lvl: 5, name: 'Helicopter', how: 'Hold Attack in the air', desc: 'Spin the staff overhead like a rotor and hover, shredding everything around you before you drop.', hover: 1, dur: 1.0, h: [.05, .9], x0: 0, x1: 76, dmg: 5, kb: 90, arc: [-P_, 5 * P_], around: 1, multi: .09, power: 1 },
      DH:   { lvl: 4, name: 'Vaulting Dragon', how: 'Heavy while running', desc: 'Plant the staff at a sprint, swing up on it and drive both feet into the crowd: whoever takes the kick is sent flying, and the landing knocks the rest off their feet.', dur: .72, h: [.3, .6], x0: 0, x1: 54, dmg: 22, kb: 460, launch: 150, kick: 1, hop: 270, lunge: 400, wall: 1, shock: 70, power: 2 },
      HC:   { lvl: 7, name: 'Eye of the Storm', how: 'Hold Heavy, then let go', desc: 'Spin the staff so fast it tears loose a whirlwind: it rolls down the street dragging everyone into it, beating at them, and throws them all high when it breaks.', dur: .8, h: [.1, .8], x0: 0, x1: 74, dmg: 5, kb: 80, arc: [.2, .2], around: 1, ends: 1, twirl: 5, multi: .09, tornado: 9, power: 2 },
      HHHH: { lvl: 6, name: 'Cyclone', how: 'A fourth Heavy', desc: 'Spring up out of the crouch in a whirlwind, the staff spinning flat round you and dragging everyone near into it; at the top heave it over your head and drive it down out of the sky. The street bursts round the blow.', prep: 1, dur: 1.05, h: [.1, .5], x0: 0, x1: 86, depth: 30, dmg: 3, kb: 20, launch: 200, arc: [.25, .25], around: 1, ends: 1, spin: 2, multi: .07, hop: 400, vortex: .5, power: 1,
              fin: { at: .5, h: [.54, .78], dmg: 24, kb: 260, launch: 320, multi: 0, smash: 1, spike: 1, bounce: 1, shock: 140, vz: -560, power: 2, vortex: 0, spin: 0 } }, // a rising spiral that builds speed as it climbs (vortex: they are drawn in after him, moves.js), then the fall: the fin's hammer-blow lands as he does, and the landing sends the shockwave out (game.js onLand)
    } },
  sword: { name: 'Great Sword', reach: 64, look: 'sword', charge: true, desc: 'Huge damage. Hold Heavy to charge, release to strike.',
    tree: {
      L:    { name: 'Rising Cut', dur: .42, h: [.32, .6], x0: 0, x1: 84, dmg: 15, kb: 180, arc: [1.9, -.75], lunge: 110, depth: 22, power: 1 }, // a quick cut rising from low behind to high in front, the hips turning through it: nothing like the heavy's overhead
      LL:   { name: 'Backhand Cleave', dur: .52, h: [.33, .63], x0: 0, x1: 90, dmg: 21, kb: 300, arc: [.15, .15], lunge: 130, depth: 28, power: 1 }, // and back the other way
      LLL:  { name: 'Piercing Thrust', dur: .5, h: [.35, .6], x0: 0, x1: 112, dmg: 24, kb: 340, arc: [.05, .05], lunge: 120, power: 1, wall: 1 },
      LLLL: { name: 'Wheel Cleave', dur: .62, h: [.25, .7], x0: 0, x1: 86, dmg: 26, kb: 320, arc: [-P_, P_], around: 1, hop: 160, spin: 1, power: 2 },
      LH:   { name: 'Rising Slash', dur: .55, h: [.2, .55], x0: 0, x1: 80, dmg: 22, kb: 80, launch: 500, arc: [1.6, -2.3], hop: 320, lunge: 170, power: 1 },
      HL:   { name: 'Helm Splitter', dur: .75, h: [.55, .75], x0: 0, x1: 86, dmg: 44, kb: 160, arc: [-2.7, 1.5], hop: 340, rot: TAU, lunge: 170, bounce: 1, shock: 90, power: 2 },
      HH:   { name: 'Crescent Rend', dur: .6, h: [.28, .6], x0: 0, x1: 94, depth: 30, dmg: 30, kb: 300, arc: [.3, .3], around: 1, lunge: 120, power: 2 }, // a huge level sweep that cuts down both sides at once
      HHH:  { name: 'Executioner\'s Fall', dur: .82, h: [.5, .66], x0: 0, x1: 98, dmg: 46, kb: 200, launch: 300, arc: [-2.9, 1.4], lunge: 100, shock: 90, wave: 1, power: 2 }, // lift the blade high and bring it down: the ground splits and a wave of shadow runs down the street
      X:    { name: 'Upward Cleave', dur: .58, h: [.33, .57], prep: 1, x0: 0, x1: 84, dmg: 18, kb: 40, launch: 580, arc: [1.6, -2.3], launcher: 1, power: 1 },
      A:    { dur: .38, h: [.25, .6], x0: 0, x1: 80, dmg: 14, kb: 120, arc: [-1.8, 1.0] },
      AA:   { dur: .42, h: [.25, .6], x0: 0, x1: 80, dmg: 15, kb: 120, arc: [1.0, -1.6] },
      AAA:  { dur: .5,  h: [.25, .65], x0: 0, x1: 82, dmg: 22, kb: 160, arc: [-2.6, 1.5], spike: 1, power: 2 },
      JH:   { name: 'Wheel of Steel', dur: .62, h: [.16, .76], x0: 0, x1: 86, dmg: 12, kb: 70, multi: .12, arc: [-.2, -.2], hop: 210, lunge: 120, rot: TAU, zDown: 60, slamDrop: .6, shock: 96, land: { dmg: 56 }, power: 1 }, // Heavy in the air: a front flip with the blade held straight out, a wheel of steel
      // (the wheel's lower arc reaches the street beneath him, zDown; out of the flip he is pulled down hard, slamDrop, and
      // the blade bites into the street: the landing strikes everyone near for land.dmg, game.js onLand)
      DA:   { name: 'Gale Cleave', dur: .5, h: [.24, .62], x0: 0, x1: 94, dmg: 18, kb: 340, arc: [.35, .35], fly: 1, power: 2, depth: 26 }, // Attack in a running jump: one great flat cut thrown from the flying body
      D:    { name: 'Running Thrust', dur: .55, h: [.1, .6], x0: 0, x1: 88, dmg: 22, kb: 420, arc: [.1, .1], lunge: 480, power: 1, wall: 1 }, // Attack off the run: the point driven in
      DX:   { name: 'Charging Cleave', dur: .66, h: [.38, .6], x0: 0, x1: 96, depth: 24, dmg: 30, kb: 300, launch: 220, arc: [-2.6, 1.3], lunge: 430, shock: 70, power: 2 }, // Heavy off the run (until Phantom Rush is learned): the blade swung up over his head on the run and brought down through them
      R:    { name: 'Lunging Thrust', dur: .5, h: [.3, .62], x0: 0, x1: 98, dmg: 26, kb: 320, arc: [.05, .05], lunge: 290, dodgeLunge: 1, power: 2, depth: 22 }, // low out of the dodge behind the point
      RH:   { lvl: 3, name: 'Riposte', how: 'Heavy out of a dodge', desc: 'Dodge past the attack and answer with a precise cut that always lands as a critical hit.', crit: 1, dur: .5, h: [.3, .6], x0: 0, x1: 90, dmg: 30, kb: 300, arc: [1.2, -1.8], lunge: 260, power: 2 },
      AH:   { lvl: 4, name: 'Plunging Blade', how: 'Hold Heavy in the air', desc: 'Point the blade down and drop; whatever is underneath is pinned to the ground.', dur: .55, h: [.15, .97], x0: 0, x1: 70, dmg: 24, kb: 160, arc: [-2, 1.5], dive: 1, shock: 60, bounce: 1, power: 2 },
      DH:   { lvl: 5, name: 'Phantom Rush', how: 'Heavy while running', desc: 'Blur through the crowd in a flurry of afterimage cuts.', dur: .6, h: [.1, .85], x0: 0, x1: 90, dmg: 9, kb: 140, arc: [-1.2, 1.2], multi: .08, lunge: 620, power: 1 },
      HHHH: { lvl: 6, name: 'Eclipse Rend', how: 'A fourth Heavy', desc: 'Turn once on your heel and bring the great blade down with everything you have: a wall of darkness runs down the street.', dur: 1, h: [.58, .74], x0: 0, x1: 104, dmg: 62, kb: 260, launch: 340, arc: [-3, 1.5], spin: 1, spinEnd: .45, lunge: 140, shock: 120, wave: 1, power: 2 },
    },
    charged: [
      { dur: .54, h: [.4, .62], x0: 0, x1: 86, dmg: 19, kb: 220, arc: [-2.3, 1.3], depth: 20, power: 1 }, // a tap: still the full overhead, reared back and dropped into the squat
      { dur: .55, h: [.35, .6], x0: 0, x1: 92, dmg: 34, kb: 300, launch: 220, arc: [-2.2, 1.3], depth: 22, power: 2 },
      { dur: .6,  h: [.35, .6], x0: 0, x1: 100, dmg: 54, kb: 420, launch: 340, arc: [-2.4, 1.4], depth: 28, power: 2, shock: 80 },
      { dur: .65, h: [.35, .6], x0: 0, x1: 100, dmg: 54, kb: 420, launch: 340, arc: [-2.4, 1.4], depth: 28, power: 2, shock: 80, wave: 1 },
      { lvl: 7, name: 'Judgement of Amber', dur: 1, h: [.56, .72], x0: 0, x1: 112, dmg: 78, kb: 460, launch: 440, arc: [-3, 1.5], spin: 1, spinEnd: .38, hop: 190, lunge: 90, depth: 32, power: 2, shock: 170, wave: 1, wave2: 1, bounce: 1 }, // the fourth flash
    ],
    extra: [{ lvl: 2, name: 'Shadow Cleave', how: 'Hold Heavy past the third flash', desc: 'Charge past the third flash and your swing sends a wave of shadow down the street.' },
      { lvl: 7, name: 'Judgement of Amber', key: 'HOLD4', how: 'Hold Heavy past the fourth flash', desc: 'Hold on past a fourth, golden flash: turn once on your heel, leap, and split the street with a blow that sends waves of shadow running both ways.' }] },
  // the prince's own blade: quick, a fencer's weapon. Cuts and long thrusts that cover ground, fancy spins, and a parry
  // in place of the backstep: dodge in place or away and a blow that lands on the guard is answered at once
  rapier: { get name() { return save.wl.rapier >= 8 ? 'Grayswandir' : 'Rapier'; }, // only at its own last level (8, one past the others) does it show itself as Grayswandir
    reach: 44, look: 'grayblade', parry: true, charge2: 1, desc: 'Quick and precise. Dodge in place or away to parry, and answer with a riposte. Hold Heavy to charge twice.',
    tree: {
      L:    { dur: .24, h: [.3, .6], x0: 0, x1: 60, dmg: 6, kb: 45, arc: [-1.3, .9], lunge: 56, depth: 18, noStun: 1 },
      LL:   { dur: .24, h: [.3, .6], x0: 0, x1: 60, dmg: 6, kb: 45, arc: [.9, -1.1], lunge: 56, depth: 18, noStun: 1 },
      LLL:  { name: 'Flèche', dur: .34, h: [.3, .62], x0: 0, x1: 88, dmg: 10, kb: 165, arc: [.02, .02], lunge: 224, power: 1 }, // a running thrust that crosses the gap
      LLLL: { name: 'Flourish', dur: .5, h: [.18, .82], x0: 0, x1: 66, dmg: 5, kb: 128, arc: [-P_, P_], around: 1, multi: .1, spin: 1, lunge: 42, power: 1 }, // a pirouette, the blade a silver ring
      H:    { name: 'Lunge', dur: .42, h: [.36, .62], x0: 0, x1: 100, dmg: 13, kb: 195, arc: [.04, .04], lunge: 301, power: 1, wall: 1 },
      HH:   { name: 'Balestra', dur: .5, h: [.42, .66], x0: 0, x1: 96, dmg: 14, kb: 225, arc: [.02, .02], hop: 170, lunge: 182, power: 2 }, // a little jump forward into the thrust
      // held Heavy (game.js, state 'charge'): a quick tap is the Lunge; held to the first glint it is HC1, to the second HC2.
      // HC2 against a lone foe (exactly one on screen) takes its 'lone' values and strikes twice: the lunge, then a
      // second stab at twinAt for twinDmg of the damage (moves.js)
      HC1:  { dur: .46, h: [.3, .5], x0: 0, x1: 112, dmg: 20, kb: 250, arc: [.04, .04], lunge: 345, power: 1, wall: 1, depth: 22 },
      HC2:  { name: 'Rose Thrust', seq: ['HOLD'], desc: 'Hold Heavy to charge twice: a silver glint runs down the blade, then a second. Let go for a longer, harder lunge; at full charge it runs through everyone in a line, and against a lone foe the blade strikes twice. Once the Hellride is learned, the charge rides through Shadow instead.',
              dur: .56, h: [.28, .46], x0: 0, x1: 128, dmg: 30, kb: 330, arc: [.04, .04], lunge: 400, power: 2, wall: 1, depth: 26,
              lone: { dur: .6, h: [.22, .32], x1: 116, kb: 55, lunge: 250, wall: 0, power: 1, twinAt: .46, twinDmg: .65, twinKb: 320 } },
      HHH:  { name: 'Starfall Flurry', dur: .72, h: [.14, .82], x0: 0, x1: 88, dmg: 4, kb: 60, arc: [.04, .04], multi: .055, lunge: 63, power: 1, flurry: 1 }, // a storm of thrusts, each a point of light
      LH:   { name: 'Crescent Flick', spin: 1, spinEnd: .5, dur: .42, h: [.25, .55], x0: 0, x1: 68, dmg: 10, kb: 45, launch: 430, arc: [1.4, -2.1], hop: 120, power: 1 },
      HL:   { name: 'Moulinet', spin: 1, dur: .56, h: [.14, .86], x0: 0, x1: 68, dmg: 4, kb: 68, arc: [-P_, 3 * P_], around: 1, multi: .07, power: 1 }, // the wrist spins the blade in wheels on both sides
      LLH:  { name: 'Thousand Needles', dur: .6, h: [.12, .82], x0: 0, x1: 80, dmg: 3, kb: 30, arc: [.04, .04], multi: .045, lunge: 49, power: 1, flurry: 1 },
      X:    { name: 'Rising Moon', dur: .5, h: [.34, .58], prep: 1, x0: 0, x1: 66, dmg: 9, kb: 30, launch: 580, arc: [1.6, -2.2], launcher: 1, power: 1 },
      A:    { dur: .26, h: [.2, .6], x0: 0, x1: 62, dmg: 6, kb: 45, arc: [-1.4, .9], noStun: 1 },
      AA:   { dur: .28, h: [.2, .6], x0: 0, x1: 70, dmg: 7, kb: 68, arc: [.35, .35], noStun: 1 },
      AAA:  { dur: .4, h: [.2, .65], x0: 0, x1: 64, dmg: 10, kb: 90, arc: [-2.4, 1.4], spike: 1, power: 1 },
      JH:   { name: 'Falling Petal', dur: .52, h: [.18, .8], x0: 0, x1: 68, dmg: 4, kb: 80, arc: [-2.3, 1.2], around: 1, multi: .07, spin: 1, power: 1 }, // Heavy in the air: a pirouette in the air, the point spiralling down through everyone around him
      DA:   { name: 'Flying Flèche', dur: .44, h: [.22, .62], x0: 0, x1: 98, dmg: 12, kb: 260, arc: [.25, .25], fly: 1, power: 1, wall: 1 }, // Attack in a running jump: a flèche thrown from the air
      DX:   { name: 'Rushing Cut', dur: .5, h: [.32, .6], x0: 0, x1: 90, dmg: 16, kb: 300, arc: [-2.1, 1.1], lunge: 430, power: 2 }, // Heavy off the run (until the Shadow Flèche is learned): a long high-to-low cut thrown on the run
      D:    { name: 'Backspin Flèche', spin: 1, spinEnd: .42, dur: .55, h: [.42, .76], x0: 0, x1: 90, dmg: 11, kb: 285, arc: [.02, .02], lunge: 364, power: 1, wall: 1 },
      R:    { name: 'Low Lunge', dur: .32, h: [.22, .6], x0: 0, x1: 78, dmg: 13, kb: 200, arc: [.04, .04], lunge: 420, power: 1 }, // a fast, long lunge that runs on past whoever it stabs
      RIP:  { name: 'Parry and Riposte', seq: ['DODGE'], dur: .4, h: [.18, .55], x0: -10, x1: 92, dmg: 36, kb: 290, arc: [.02, .02], lunge: 126, crit: 1, power: 2 }, // the answer to a parried blow: always a critical
      M:    { lvl: 2, name: 'Advancing Cuts', how: 'Attack while walking', desc: 'Walk into them cutting left and right, every step another stroke.', dur: .5, h: [.1, .86], x0: 0, x1: 64, dmg: 5, kb: 45, arc: [-1.2, .9], multi: .1, lunge: 105, power: 1, weave: 1 },
      RH:   { lvl: 3, name: 'Blade Dance', how: 'Heavy out of a dodge', desc: 'Pirouette twice through the crowd, the blade a silver ring around you.', dur: .7, h: [.1, .9], x0: 0, x1: 74, dmg: 6, kb: 135, arc: [-P_, 3 * P_], around: 1, multi: .08, spin: 2, lunge: 154, power: 1 },
      AH:   { lvl: 4, name: 'Falling Star', how: 'Hold Heavy in the air', desc: 'Dive point-first like a falling star; where you land, it bursts into light.', dur: .5, h: [.1, .97], x0: 0, x1: 62, dmg: 16, kb: 150, arc: [.95, .95], dive: 1, shock: 72, bounce: 1, power: 2 },
      DH:   { lvl: 5, name: 'Shadow Flèche', how: 'Heavy while running', desc: 'Step through Shadow past everything in your way; a heartbeat later, every one of them is cut.', dur: .5, h: [.1, .55], x0: -40, x1: 64, dmg: 19, kb: 195, arc: [.02, .02], lunge: 602, power: 2, delayed: 1 },
      HC:   { lvl: 7, name: 'Hellride', how: 'Hold Heavy to the first glint (or the second, or the third), then let go', desc: 'Ride through Shadow: vanish, and step out of the air beside each enemy around you in turn, running every one of them through. Every thrust is a critical. Hold on to the second glint and a lone foe is run through twice; hold to the third, dark glint and every one of them is.', dur: 1, h: [.1, .9], x0: -10, x1: 80, dmg: 14, kb: 220, arc: [.03, .03], blink: 6, crit: 1, power: 2 },
      HHHH: { lvl: 6, name: 'The Pattern Walked', how: 'A fourth Heavy', desc: 'Trace the Pattern with the point: a blur of thrusts as you advance, every one leaving its mark, all of them landing at once.', dur: .8, h: [.1, .7], x0: 0, x1: 92, dmg: 9, kb: 120, arc: [.03, .03], multi: .08, flurry: 1, delayed: 1, lunge: 220, power: 2 },
    } },
};
const WEAPON_ORDER = ['fists', 'hammer', 'staff', 'sword', 'rapier'];
// how each swing moves: thrust = a stab straight out, sweep / sweepR = horizontal, around the body; the rest swing on their arcs
const STYLES = {
  fists: { L: 'thrust', LL: 'thrust', LLL: 'sweep', LH: 'thrust', HH: 'thrust', HHH: 'thrust', HHL: 'thrust', A: 'thrust' },
  hammer: { L: 'sweep', LL: 'sweepR', D: 'sweep', A: 'sweep', AA: 'sweepR', DH: 'sweep', R: 'thrust', H: 'sweep', HHH: 'sweep', DA: 'sweep', RH: 'sweep' },
  staff: { L: 'thrust', M: 'thrust', AA: 'sweep', R: 'thrust', D: 'thrust', DA: 'thrust', JH: 'sweep' },
  sword: { LL: 'sweepR', DA: 'sweep', HH: 'sweep', LLL: 'thrust', D: 'thrust', A: 'sweep', AA: 'thrust', RH: 'sweep', DH: 'sweep', R: 'thrust' },
  rapier: { HC: 'thrust', HC1: 'thrust', HC2: 'thrust', DA: 'thrust', HHHH: 'thrust', LLL: 'thrust', H: 'thrust', HH: 'thrust', HHH: 'thrust', LLH: 'thrust', D: 'thrust', R: 'thrust', RIP: 'thrust', AA: 'thrust', DH: 'thrust' },
};
for (const id in STYLES) for (const k in STYLES[id]) if (WEAPONS[id].tree[k]) WEAPONS[id].tree[k].style = STYLES[id][k];
for (const id of WEAPON_ORDER) for (const k in WEAPONS[id].tree) WEAPONS[id].tree[k].key = k;
// the everyday combos hit a little softer and the learned moves a good deal harder, so the moves you earn are worth using
for (const id of WEAPON_ORDER) for (const k in WEAPONS[id].tree) { const m = WEAPONS[id].tree[k]; if (k === 'RIP') continue; const f = m.lvl ? 1.3 : id === 'fists' ? .92 : id === 'staff' ? 1.08 : .85; m.dmg = Math.max(1, Math.round(m.dmg * f)); if (m.fin) m.fin.dmg = Math.max(1, Math.round(m.fin.dmg * f)); }
function unlockList(id) {
  const w = WEAPONS[id], list = [];
  for (const k in w.tree) if (w.tree[k].lvl) list.push(w.tree[k]);
  if (w.extra) list.push(...w.extra);
  return list.sort((a, b) => a.lvl - b.lvl);
}
const WLEARN = 7; // the last level that teaches a move; NG+ tempering goes past it
const wLearn = (id) => WLEARN + (id === 'rapier' ? 1 : 0); // the rapier has one level more than the rest: at 8 it shows itself as Grayswandir (a new blade, no new move)
const DEEP_TEMPER = .3; // each of the reforged Pearl's deep tempers (its levels past the others' six) adds this much again
const WPOW = { staff: .88 }; // (each weapon's own weight in the hand: the bowstaff reaches far and hits all round, so each blow lands a little lighter)
const GRAY = () => !!(save && save.wl && save.wl.rapier >= wLearn('rapier')); // (the rapier shown for what it is: Grayswandir, at its eighth level)
const wMult = (id) => { const L = wLearn(id), v = save.wl[id]; return (WPOW[id] || 1) * (id === 'rapier' && GRAY() ? 1.2 : 1) * (1 + 0.2 * (Math.min(L, v) - 1) + .1 * Math.max(0, Math.min(6, v - L)) + DEEP_TEMPER * Math.max(0, v - L - 6)) * (save.keen && save.keen[id] ? 1.15 : 1); }; // (keen: cleansed of the curse at the forge, corruption.js) // (past six tempers: the Pearl's deep tempers, +15% each) each level to 7 adds 20% and a new move; tempering past 7 (new cycles) adds 10%
const maxHp = () => gearMaxHp(); // 120, plus what his armor adds (gear.js)

// ---------- enemies ----------
// move: ground | hop | fly. plans: attack patterns the AI picks from. mat: what flies out when hit.
const EDEF = {
  slime:     { name: 'Jellybloom', draw: 'slime', mat: 'goo', move: 'hop', hp: 34, spd: 60, hw: 14, hh: 22, dmg: 8, plans: ['pounce'], wind: .45, cd: [1.2, 2.2], reach: 70, weight: 1.15, shards: [3, 6] },
  boar:      { name: 'Thornboar', draw: 'boar', mat: 'fur', move: 'ground', hp: 46, spd: 70, hw: 20, hh: 26, dmg: 10, plans: ['charge', 'bite'], wind: .6, cd: [1.4, 2.4], reach: 34, weight: 1, shards: [4, 7] },
  wisp:      { name: 'Pollen Pixie', draw: 'wisp', mat: 'spark', move: 'fly', hover: 46, hp: 24, spd: 64, hw: 12, hh: 22, dmg: 8, plans: ['shoot'], wind: .7, cd: [1.6, 2.6], ranged: 1, weight: 1.2, shards: [4, 7] },
  golem:     { name: 'Mossling Golem', draw: 'golem', mat: 'rock', move: 'ground', hp: 130, spd: 36, hw: 24, hh: 58, dmg: 17, plans: ['swing', 'slam'], wind: .75, cd: [1.6, 2.6], reach: 50, weight: .55, poise: 3, shards: [10, 14], sigil: .45 },
  drone:     { name: 'Sky Drone', draw: 'drone', mat: 'metal', move: 'fly', hover: 52, hp: 26, spd: 70, hw: 14, hh: 18, dmg: 9, plans: ['shoot'], wind: .65, cd: [1.4, 2.4], ranged: 1, weight: 1.2, shards: [4, 7] },
  spider:    { name: 'Cog Spider', draw: 'spider', mat: 'metal', move: 'ground', hp: 32, spd: 92, hw: 18, hh: 18, dmg: 9, plans: ['pounce', 'bite'], wind: .4, cd: [1.0, 1.9], reach: 70, weight: 1.1, shards: [3, 6] },
  knight:    { name: 'Brass Automaton', draw: 'knight', mat: 'metal', move: 'ground', hp: 56, spd: 58, hw: 14, hh: 54, dmg: 11, plans: ['swing'], wind: .5, cd: [1.1, 2.0], reach: 46, weight: .9, shards: [5, 8] },
  tank:      { name: 'Kettle Tank', draw: 'tank', mat: 'metal', move: 'ground', hp: 140, spd: 34, hw: 28, hh: 40, dmg: 15, plans: ['volley', 'charge'], wind: .8, cd: [1.8, 2.8], ranged: 1, weight: .5, poise: 3, shards: [10, 14], sigil: .45 },
  imp:       { name: 'Prism Imp', draw: 'imp', mat: 'crystal', move: 'hop', hp: 34, spd: 96, hw: 12, hh: 30, dmg: 10, plans: ['pounce', 'bite'], wind: .35, cd: [.9, 1.7], reach: 70, weight: 1.2, shards: [4, 7] },
  jelly:     { name: 'Aurora Jelly', draw: 'jelly', mat: 'goo', move: 'fly', hover: 56, hp: 32, spd: 54, hw: 16, hh: 26, dmg: 10, plans: ['shoot', 'shoot', 'volley'], wind: .7, cd: [1.6, 2.6], ranged: 1, weight: 1.1, shards: [5, 8] },
  shardling: { name: 'Shard Crab', draw: 'crab', mat: 'crystal', move: 'ground', hp: 70, spd: 60, hw: 22, hh: 26, dmg: 13, plans: ['bite', 'charge'], wind: .5, cd: [1.2, 2.2], reach: 44, weight: .8, poise: 2, shards: [6, 10], sigil: .2 },
  // humans
  bandit:    { name: 'Briar Bandit', draw: 'human', look: 'bandit', mat: 'flesh', move: 'ground', hp: 40, spd: 76, hw: 12, hh: 62, dmg: 9, plans: ['swing', 'pounce'], wind: .45, cd: [1.0, 1.9], reach: 42, weight: 1, shards: [4, 7], kind: 'human' },
  archer:    { name: 'Thorn Archer', draw: 'human', look: 'archer', mat: 'flesh', move: 'ground', hp: 30, spd: 62, hw: 12, hh: 62, dmg: 9, plans: ['shoot'], wind: .7, cd: [1.5, 2.5], ranged: 1, weight: 1, shards: [4, 7], kind: 'human' },
  corsair:   { name: 'Sky Corsair', draw: 'human', look: 'corsair', mat: 'flesh', move: 'ground', hp: 54, spd: 72, hw: 12, hh: 62, dmg: 11, plans: ['swing', 'charge'], wind: .45, cd: [1.0, 1.9], reach: 46, weight: 1, shards: [5, 8], kind: 'human' },
  gunner:    { name: 'Aether Gunner', draw: 'human', look: 'gunner', mat: 'flesh', move: 'ground', hp: 42, spd: 60, hw: 12, hh: 62, dmg: 10, plans: ['shoot', 'volley'], wind: .7, cd: [1.4, 2.4], ranged: 1, weight: 1, shards: [5, 8], kind: 'human' },
  cultist:   { name: 'Prism Cultist', draw: 'human', look: 'cultist', mat: 'flesh', move: 'ground', hp: 58, spd: 74, hw: 12, hh: 62, dmg: 12, plans: ['swing', 'pounce'], wind: .4, cd: [.9, 1.7], reach: 48, weight: 1, shards: [6, 9], kind: 'human' },
  witch:     { name: 'Rift Witch', draw: 'human', look: 'witch', mat: 'flesh', move: 'ground', hp: 46, spd: 58, hw: 12, hh: 62, dmg: 11, plans: ['volley', 'shoot'], wind: .7, cd: [1.4, 2.4], ranged: 1, weight: 1, shards: [6, 9], sigil: .15, kind: 'human' },
  // more robots and creatures
  sentinel:  { name: 'Moss Sentinel', draw: 'knight', look: 'moss', mat: 'metal', move: 'ground', hp: 60, spd: 54, hw: 14, hh: 60, dmg: 11, plans: ['swing'], wind: .5, cd: [1.1, 2.0], reach: 46, weight: .9, shards: [5, 8], kind: 'robot' },
  lantern:   { name: 'Lantern Drone', draw: 'drone', pal: 'lantern', mat: 'metal', move: 'fly', hover: 50, hp: 24, spd: 70, hw: 14, hh: 18, dmg: 8, plans: ['shoot'], wind: .65, cd: [1.5, 2.5], ranged: 1, weight: 1.2, shards: [4, 7], kind: 'robot' },
  sdrone:    { name: 'Shard Drone', draw: 'drone', pal: 'prism', mat: 'crystal', move: 'fly', hover: 54, hp: 32, spd: 76, hw: 14, hh: 18, dmg: 10, plans: ['shoot', 'volley'], wind: .6, cd: [1.3, 2.2], ranged: 1, weight: 1.2, shards: [5, 8], kind: 'robot' },
  skyray:    { name: 'Sky Ray', draw: 'skyray', mat: 'fur', move: 'fly', hover: 58, hp: 34, spd: 84, hw: 22, hh: 16, dmg: 10, plans: ['charge', 'shoot'], wind: .6, cd: [1.3, 2.3], ranged: 1, weight: 1.1, shards: [5, 8], kind: 'creature' },
  cloudram:  { name: 'Cloud Ram', draw: 'boar', pal: 'ram', mat: 'fur', move: 'ground', hp: 58, spd: 72, hw: 20, hh: 28, dmg: 12, plans: ['charge', 'bite'], wind: .6, cd: [1.3, 2.3], reach: 36, weight: .9, shards: [5, 8], kind: 'creature' },
  cgolem:    { name: 'Prism Construct', draw: 'golem', mat: 'crystal', move: 'ground', hp: 150, spd: 40, hw: 24, hh: 58, dmg: 19, plans: ['swing', 'slam'], wind: .7, cd: [1.5, 2.5], reach: 50, weight: .55, poise: 3, shards: [12, 16], sigil: .5, crystal: 1 },
};
const BOSSES = {
  // bosses fight in three phases (at 2/3 and 1/3 health they roar, drop health for you and get faster); each phase adds an attack.
// No two bosses share an attack type: each fight is its own puzzle.
  mossback: { close: 'bramble', name: 'Old Mossback', title: 'THE WALKING GROVE', draw: 'mossback', ownCurse: true, mat: 'rock', move: 'ground', hp: 680, spd: 46, hw: 60, hh: 96, dmg: 16, reach: 84, wind: .7, cd: [.9, 1.7], ease: { wind: 1.15, hurt: .8 }, weight: .3, poise: 9,
    p1: ['bite', 'sweep', 'roll'], p2: ['bite', 'sweep', 'roll', 'erupt'], p3: ['bite', 'sweep', 'roll', 'erupt', 'submerge'] },
  colossus: { close: 'vent', ownCurse: 1, name: 'The Brass Colossus', title: 'WARDEN OF THE SKYPORT', draw: 'colossus', mat: 'metal', move: 'ground', hp: 790, spd: 52, hw: 34, hh: 118, dmg: 17, reach: 80, wind: .6, cd: [.9, 1.6], ease: { wind: 1.15, hurt: .8 }, weight: .3, poise: 9, ranged: 1,
    p1: ['swing', 'volley', 'groundwave'], p2: ['swing', 'volley', 'groundwave', 'beam', 'mines'], p3: ['swing', 'volley', 'groundwave', 'beam', 'mines', 'magnet'] },
  wyrm:     { close: 'coil', name: 'The Kaleidoscope Wyrm', title: 'EATER OF COLORS', draw: 'wyrm', ownCurse: true, mat: 'crystal', move: 'fly', hover: 64, tail: 150, reachDown: 50, hp: 1080, spd: 64, hw: 44, hh: 56, dmg: 19, reach: 80, wind: .6, cd: [.6, 1.2], ease: { wind: 1.15, hurt: .8, taken: 1.15, cd: 1.25, c0: 1 }, weight: .3, poise: 10, ranged: 1,
    p1: ['dive', 'breath', 'rain'], p2: ['dive', 'breath', 'rain', 'orbit'], p3: ['dive', 'breath', 'rain', 'orbit', 'prismwall'] },
};

// ---------- stages ----------
const STAGES = [
  { name: 'Bloomwild Vale', sub: 'THE FIRST SHADOW', theme: 'bloom', len: 2600,
    pods: [880, 1650],
    waves: [['bandit', 'boar', 'lantern'], ['archer', 'slime', 'sentinel', 'bandit', 'wisp', 'lantern'], ['golem', 'bandit', 'sentinel', 'archer', 'slime', 'lantern']],
    drop: [.5, .1], boss: 'mossback' }, // odds of a first and a second weapon in this world; any weapon you lack can be the one
  { name: 'The Clockwork Skyport', sub: 'THE SECOND SHADOW', theme: 'sky', len: 2700,
    pods: [700, 1900],
    waves: [['corsair', 'skyray', 'spider'], ['knight*', 'gunner', 'knight', 'gunner', 'cloudram', 'skyray'], ['tank', 'corsair*', 'gunner', 'cloudram', 'skyray', 'cloudram', 'drone']], // later waves pair guards with gunners behind them, and fliers with chargers
    drop: [.65, .25], boss: 'colossus' },
  { name: 'The Prism Rim', sub: 'THE THIRD SHADOW', theme: 'prism', len: 2800,
    pods: [650, 1500, 2100], drop: [.8, .4],
    waves: [['cultist', 'imp', 'sdrone'], ['shardling*', 'witch', 'shardling', 'witch', 'imp', 'sdrone'], ['imp', 'cultist', 'shardling', 'sdrone', 'witch*', 'imp', 'jelly'], ['cgolem*', 'cultist', 'witch', 'cultist*', 'jelly', 'imp', 'sdrone', 'imp', 'shardling'],
      ['imp', 'imp', 'cultist*', 'witch', 'jelly', 'sdrone', 'shardling*', 'imp', 'cultist', 'witch', 'cgolem', 'imp', 'sdrone']], // the Gallery's second wave: pure chaos
    boss: 'wyrm' },
];

// ---------- trump cards (what sigils are for) ----------
const TRUMPS = {
  stag:      { name: 'The Storm Stag', cost: 2, desc: 'A stag of lightning gallops down the street, launching everything in its path.' },
  brand:     { name: 'The Elemental Brand', cost: 3, desc: 'For 15 seconds your weapon carries an element, a new one each time you play it. Fire: enemies keep burning. Frost: hits slow them, and the fourth hit freezes them solid. Storm: lightning leaps from each hit to two more enemies.' },
  mirror:    { name: 'The Mirror Twin', cost: 3, desc: 'For 10 seconds a reflection fights beside you and repeats every hit you land.' },
  phoenix:   { name: 'The Phoenix', cost: 3, desc: 'Heal half your health and burst into flame, blasting nearby enemies away.' },
  stillness: { name: 'The Still Hour', cost: 4, desc: 'Freeze every enemy for 5 seconds. Frozen enemies take double damage.' },
};
const TRUMP_ORDER = ['stag', 'brand', 'mirror', 'phoenix', 'stillness'];
// each card can be inscribed twice more, at great cost, for a stronger effect
const TRUMP_UP = {
  stag:      ['A second stag charges down the next lane.', 'A herd of three, and the last wheels round and runs back.'],
  brand:     ['20 seconds; fire burns hotter, frost freezes on the third hit, lightning leaps to three.', 'All three elements at once.'],
  mirror:    ['14 seconds, and the reflection hits harder.', 'Two reflections, one on either side of you.'],
  phoenix:   ['Heal 70%; a wider, fiercer blast.', 'Heal fully, and burn with a flame that scorches everything near you for 6 seconds.'],
  stillness: ['7 seconds.', '9 seconds, and frozen enemies take triple damage.'],
};
const TL = (id) => save.tlv[id] || 1; // a card's inscribed level, 1-3
const ELEMENTS = { fire: { name: 'Fire Brand', col: '#FF8A4A', rgb: '255,138,74' }, frost: { name: 'Frost Brand', col: '#9FE0FF', rgb: '159,224,255' }, storm: { name: 'Storm Brand', col: '#E8E0FF', rgb: '200,190,255' } };
const TRUMP_CHARGE = 240; // damage you must deal to charge a card
