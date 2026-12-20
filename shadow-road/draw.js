'use strict';
const TRAIL = { fists: 'rgba(255,255,255,.9)', hammer: 'rgba(216,170,85,.95)', staff: 'rgba(126,194,176,.95)', sword: 'rgba(143,184,216,.95)', rapier: 'rgba(225,230,255,.95)' };
const ease = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
// Attacks are posed with the whole body: a wind-up that loads the back foot, a strike that drives into a planted
// lunge with the free arm thrown back for balance, and a held finish that settles back into stance.
// Each style has its own finish: overhead smashes drop into a deep wide squat, thrusts a long fencing lunge,
// level sweeps a wide twisting base.
// Each stance also says where his weight is (shift: the hips carried toward the front foot, or back over the rear one),
// how far the rear heel comes up off the street as the back leg drives (heel), and how far the chest is coiled away
// from the target or turned through it (twist, a turn added to his yaw; the hips lead it, see playerPose).
const STANCES = {
  load:   { f: 4, b: -13, fk: 1, bk: 10, sink: 5, lean: -.34, back: .1, shift: -2.6, heel: 0, twist: -.2 },  // weight back, coiled, the chest turned away
  rear:   { f: 2, b: -9, fk: 0, bk: 3, sink: -1, lean: -.5, back: -.4, shift: -1.5, heel: 0, twist: -.12 },  // up tall and arched back before an overhead smash
  smash:  { f: 13, b: -12, fk: 9, bk: 1, sink: 9, lean: .75, back: 2.6, shift: 2.4, heel: .35, twist: .1 },  // folded over at the waist into a deep wide squat at impact
  thrust: { f: 15, b: -14, fk: 8, bk: 0, sink: 5, lean: .5, back: 2.9, shift: 3.6, heel: .75, twist: .16 },  // a long lunge, the chest driven over the knee, the back leg straight and pushing
  sweep:  { f: 11, b: -11, fk: 6, bk: 4, sink: 6, lean: .26, back: 2.2, shift: 1.8, heel: .45, twist: .14 }, // a wide, braced base
  swing:  { f: 11, b: -10, fk: 7, bk: 2, sink: 5, lean: .45, back: 2.4, shift: 2.8, heel: .6, twist: .14 },  // any other committed swing, the body following through
};
function attackStance(pose, m, k) {
  const h0 = m.h[0], h1 = m.h[1];
  const kind = m.smash || (m.arc && m.arc[0] < -2) ? 'smash' : m.style === 'thrust' ? 'thrust' : m.style ? 'sweep' : 'swing';
  const end = STANCES[kind], load = STANCES.load, light = !m.power && kind !== 'smash' ? .6 : 1; // light jabs move the body less
  let from, to, q;
  if (k < h0) { from = null; to = kind === 'smash' ? STANCES.rear : load; q = ease(k / Math.max(.05, h0) * 1.4); } // winding up
  else if (k < h1 + .08) { from = kind === 'smash' ? STANCES.rear : load; to = end; q = ease((k - h0) / Math.max(.05, h1 + .08 - h0) * 1.6); } // the strike, snapping into the finish
  else { from = end; to = null; q = clamp((k - h1 - .08) / .35, 0, 1) * .8; } // holding the finish, then easing out
  const base = { f: 7, b: -7, fk: 3, bk: 2, sink: 0, lean: 0, back: 1.2, shift: 0, heel: 0, twist: 0 };
  const A = from || base, B = to || base, mix = (key) => lerp(A[key], B[key], clamp(q, 0, 1));
  // the front foot steps: it comes up off the street as it travels and plants again before the blow lands
  const stepK = k >= h0 && k < h1 + .08 ? clamp(q, 0, 1) : -1, step = Math.abs(B.f - A.f) * light;
  const fl = stepK >= 0 && step > 4 ? Math.sin(Math.PI * Math.min(1, stepK * 1.25)) * Math.min(3.2, step * .3) : 0;
  pose.legs = { f: mix('f') * light + base.f * (1 - light), b: mix('b') * light + base.b * (1 - light), fk: mix('fk'), bk: mix('bk'), fl, bh: mix('heel') * light };
  // the knees take the blow: a small extra dip just after it lands, then he rises back out of it
  const absorb = k > h1 ? Math.sin(Math.PI * clamp((k - h1) / .28, 0, 1)) * 1.6 * light : 0;
  pose.sink = mix('sink') * light + absorb; pose.lean = (pose.lean || 0) * .4 + mix('lean') * light; pose.backArm = mix('back');
  pose.shift = mix('shift') * light; if (pose.yaw === undefined) pose.yaw = mix('twist') * light;
  pose.walk = 0;
}
// The fencer's free hand (rapier), after the fencing references. Three carriages, blended from frame to frame by blendPose:
//  guard: the classic counterbalance: the upper arm out level behind him at the shoulder, the elbow bent so the forearm
//    points up, the hand above his head with the wrist relaxed and curled over (reached in the wind-up and the
//    strike of each stroke; between blows, walking and standing, the arm hangs easy instead: rapierRelax);
//  lunge: at full extension of a lunge or thrust it swings down and straight back along the rear leg, the palm open, and
//    comes back up as he recovers (x: 0 guard .. 1 lunge);
//  tuck: tucked into the small of his back (the parry and riposte, the second cut of the light chain, the advancing cuts,
//    and Thousand Needles, the duelist's insolent one-handed flurry: so it shows now and then and always on the same strokes).
const RAPIER_TUCK = { LL: 1, M: 1, RIP: 1, LLH: 1 };
function rapierOffHand(pose, mode, x = 0, wind = 0) {
  pose.backOver = 1; // (drawn over the cloak, so it reads)
  if (mode === 'tuck') { pose.backArm = 2.7; pose.backElbow = 2.3; pose.backWrist = .35; pose.openHand = 0; pose.backHold = 1; return; } // the elbow out behind, the forearm folded down and in across the small of his back
  const down = 2.42 - (pose.lean || 0) * .2; // (the arm is drawn in the leaning chest's frame: down the line of the rear leg on the street)
  pose.backArm = lerp(3.32 + .1 * wind, down, x); pose.backElbow = lerp(-1.22 - .08 * wind, .06, x); pose.backWrist = lerp(.95, -.2, x); pose.openHand = 1; pose.backHold = 1;
}
function rapierRelax(pose, r, arm = 1.75) { // the free arm let down to hang easy (r 0..1): between blows, walking, standing
  if (r <= 0) return;
  pose.backArm = lerp(pose.backArm, arm, r); pose.backElbow = lerp(pose.backElbow, .35, r); pose.backWrist = lerp(pose.backWrist || 0, 0, r);
  if (r > .5) { pose.openHand = 1; pose.backHold = 0; }
}
const relaxK = (m, k) => k < m.h[0] ? 1 - ease(clamp(k / (m.h[0] * .8), 0, 1)) : k > m.h[1] ? ease(clamp((k - m.h[1]) / Math.max(.1, (1 - m.h[1]) * .9), 0, 1)) : 0; // it rises through the wind-up, and settles in the recovery
function lungeK(m, k) { // how far into the lunge's full extension the free arm is: 0 in the guard, 1 at full extension
  if (k < m.h[0]) return 0;
  const strike = k <= m.h[1] ? sstep((k - m.h[0]) / Math.max(.05, (m.h[1] - m.h[0]) * .45)) : 1;
  return strike * (k > m.h[1] ? 1 - sstep((k - m.h[1]) / Math.max(.08, (1 - m.h[1]) * .8)) : 1);
}
const BOXING = { L: 'jab', LL: 'cross', LLL: 'hook', A: 'jab', R: 'slip' };
function atkPose(pose, w, m, k) { // a move's pose at progress k (0..1)
    const arc = m.arc || [1, 1];
    const kk = k < m.h[0] ? 0 : k > m.h[1] ? 1 : (k - m.h[0]) / (m.h[1] - m.h[0]);
    pose.arm = lerp(arc[0], arc[1], kk); pose.walk = 0;
    if (CHAIN.on && !m.style && !m.multi && !m.around && Math.abs(arc[1] - arc[0]) > .3) { // a plain swing: a small draw back against the blow first,
      // then slow out of it and fast through the strike, and the weapon carries on past the end of its arc before it settles
      const d = arc[1] - arc[0], A = Math.sign(d) * Math.min(.38, Math.abs(d) * .1), F = Math.sign(d) * Math.min(.3, Math.abs(d) * .08);
      if (k < m.h[0]) pose.arm = arc[0] - A * ease(k / m.h[0]);
      else if (k <= m.h[1]) pose.arm = lerp(arc[0] - A, arc[1], .55 * sstep(kk) + .45 * kk);
      else pose.arm = arc[1] + F * Math.sin(Math.PI * Math.min(1, (k - m.h[1]) / .3));
    }
    const tcol = brandT > 0 ? `rgba(${ELEMENTS[brandEl].rgb},.95)` : m.power === 2 ? 'rgba(216,170,85,.95)' : TRAIL[P.w];
    if (m.style === 'thrust') { // pull back, then drive straight out
      pose.arm = arc[0]; pose.ext = k < m.h[0] ? -.35 : Math.min(1, kk * 1.6);
      if (k >= m.h[0] && k <= m.h[1] + .1) pose.streak = { len: P.w === 'fists' ? 9 : w.reach + 26, a: .8 * (1 - Math.max(0, kk - .6)), col: tcol };
      pose.lean = .22 * Math.max(0, pose.ext);
    } else if (m.style === 'sweep' || m.style === 'sweepR') { // come around the body, side to side
      const rev = m.style === 'sweepR';
      pose.arm = arc[0]; pose.sweep = rev ? lerp(1, -1, kk) : lerp(-1, 1, kk); pose.ext = .4;
      if (k >= m.h[0] && k <= m.h[1] + .12) pose.flat = { r: w.reach + 22, k: kk, rev, col: tcol, w: P.w === 'sword' || P.w === 'hammer' ? 8 : 5 };
      pose.lean = .1;
    }
    if (m.kick && P.w === 'fists' && (m.key === 'LLLL' || m.key === 'LLH' || m.key === 'JH')) { // spinning kicks: the whole body turns, through his back
      const spinK = m.key === 'LLH';
      pose.kickK = k; pose.kickStyle = 'round'; pose.flow = 12; pose.kickAir = P.z > 2;
      pose.kickH = spinK ? [.08, .92] : m.h; const out = kickOut(k, pose.kickH[0], pose.kickH[1]);
      pose.spin = spinK ? -TAU * 2 * clamp((k - .06) / .8, 0, 1) : -TAU * ease(clamp((k - .02) / .72, 0, 1));
      if (spinK) { pose.arm = -.25; pose.elbow = .2; pose.backArm = 3.5; pose.lean = -.15; } // arms flung wide like rotor blades
      else { pose.lean = lerp(.1, -.3, out); pose.arm = .9; pose.elbow = 1.6; pose.backArm = lerp(1, 2.6, out); } // guard kept, leaning away from the kick
    } else if (m.kick && P.w === 'fists') { // the driving thrust kick and the flying dropkick
      const fly = (P.z > 4 && !m.flyside) || m.key === 'AA', out = kickOut(k, m.h[0], m.h[1]);
      pose.kickK = k; pose.kickH = m.h; pose.kickStyle = fly ? 'drop' : 'lunge'; pose.flow = 12;
      if (fly) { // tucked, then laid out flat with both feet driven forward, the body twisting open toward us
        // like a wrestler's: he turns onto his side in the air, chest toward us, so at impact the two straight legs are stacked one above the other
        pose.rot = -1.5 * out; pose.lean = lerp(.35, 0, out); pose.yaw = lerp(0, -.92, out); // his back to us
        pose.arm = lerp(1, 3.9, out); pose.elbow = lerp(1.2, .2, out); pose.backArm = lerp(-.4, 2.2, out); pose.backElbow = lerp(2, .3, out);
      } else { // coiled forward over the chambered knee, then the hips turn over and the torso arches back behind the heel
        pose.sink = 4 * out; pose.lean = lerp(.3, -.5, out); pose.yaw = lerp(0, -.5, out);
        pose.arm = lerp(.9, 1.1, out); pose.elbow = lerp(1.7, 1.9, out); pose.backArm = lerp(.9, 2.4, out); // fists kept up in front of the chest
      }
      if (m.flyside) { pose.kickTuck = 1; pose.sink = 0; pose.lean = lerp(.1, -.38, out); pose.yaw = lerp(-.1, -.35, out); pose.arm = lerp(1, .8, out); pose.elbow = 1.8; pose.backArm = lerp(1.2, 2.9, out); pose.backElbow = -.3; pose.flow = 14; } // a Bruce Lee flying side kick: guard up, the rear arm thrown back
    } else if (m.kick) { pose.kick = 1; pose.arm = -.5; }
    if (m.flurry && pose.ext !== undefined) pose.ext = Math.abs(Math.sin(kk * Math.PI * 7)); // a storm of thrusts, in and out
    if (m.spin && !m.kick) pose.spin = -TAU * m.spin * ease(clamp(k / (m.spinEnd || .85), 0, 1)); // a pirouette, turning through his back first
    if (m.twirl) { pose.grip = (pose.grip || 0) + TAU * m.twirl * ease(clamp(kk, 0, 1)); pose.trail = 0; } // the staff spun in the hand like a baton, both ends sweeping
    if (m.dodgeLunge && P.z <= 2) { // out of the dodge: still low, a long lunge behind the strike, the back leg straight
      const e2 = k < m.h[0] ? ease(k / m.h[0]) * .3 : k < m.h[1] ? .3 + .7 * Math.min(1, (k - m.h[0]) / ((m.h[1] - m.h[0]) * .4)) : Math.max(0, 1 - (k - m.h[1]) / (1 - m.h[1]));
      pose.lean = .3 + .3 * e2; pose.sink = 6 - 2 * e2; pose.legs = { f: 12 + 5 * e2, b: -14 - 5 * e2, fk: 8, bk: 0, bh: P.w === 'rapier' ? 0 : .6 * e2 }; pose.shift = 2.6 * e2; pose.yaw = .2 * e2; pose.backArm = lerp(1.4, 2.6, e2); pose.flow = 14 * e2;
      pose.arm = (m.arc ? m.arc[0] : 0) - pose.lean * .9; pose.ext = e2;
    }
    if (m.weave) { pose.arm = lerp(-1.2, .9, Math.abs(Math.sin(kk * Math.PI * 2.5))); }
    if (P.specialT > 0 && !pose.glow) pose.glow = `rgba(238,212,138,${(.45 * P.specialT / .4).toFixed(2)})`; // the glint of a learned move
    if (m.crouch || m.dive) pose.crouch = 1;
    if (m.rot) pose.rot = m.rot * ease(k / .75);
    if (!m.style && k >= m.h[0] && k <= m.h[1] + .12 && !m.kick && Math.abs(arc[1] - arc[0]) > .1) {
      pose.trail = w.reach + 18; pose.trailFrom = arc[0];
      pose.trailCol = brandT > 0 ? `rgba(${ELEMENTS[brandEl].rgb},.95)` : m.power === 2 ? 'rgba(216,170,85,.95)' : TRAIL[P.w]; pose.trailW = P.w === 'sword' || P.w === 'hammer' ? 9 : P.w === 'rapier' ? 3.5 : 6; if (P.w === 'rapier') pose.trail = w.reach + 10;
    }
    if (!m.style && pose.kickK === undefined) pose.lean = m.power ? .2 : .1;
    pose.flow = Math.abs(P.vx) * .02;
    if (P.z <= 2 && !m.kick && !m.rot && !m.around && !m.dodgeLunge) attackStance(pose, m, k); // the body moves with the weapon
    if (m.style === 'thrust' && !(P.w === 'fists' && BOXING[m.key])) pose.arm = arc[0] - (pose.lean || 0) * .9; // a thrust stays level with the target, however far he leans in
    if (P.w === 'rapier' && !m.kick && !m.around && (!m.spin || k >= (m.spinEnd || 1))) { // the fencer's free hand (see rapierOffHand)
      if (RAPIER_TUCK[m.key]) rapierOffHand(pose, 'tuck');
      else { rapierOffHand(pose, 'guard', lungeK(m, k), k < m.h[0] ? ease(k / m.h[0]) : 0); rapierRelax(pose, relaxK(m, k)); }
      if (m.key === 'LLH' && P.z <= 2) { // Thousand Needles: upright and side-on, chin up, the free hand at his back, the feet in a narrow fencer's line, only the sword arm moving
        const q = ease(Math.min(1, k / .15)) * (k > .85 ? 1 - ease((k - .85) / .15) : 1);
        pose.lean = lerp(pose.lean || 0, -.07, q); pose.yaw = lerp(pose.yaw || 0, -.15, q); pose.arm = lerp(pose.arm, -.06, q);
        pose.legs = { f: 11, b: -13, fk: 2.5, bk: 3.5, bh: 0 }; pose.sink = lerp(pose.sink || 0, 2.5, q);
      }
      if (pose.legs) pose.legs.bh = 0; // a fencer's lunge: the rear leg straight, the rear foot kept flat on the street
    }
    if (m.slide && P.z <= 2) { // the sliding kick: laid back low and streamlined like the forward dodge, both feet driven out ahead
      const q = ease(Math.min(1, k / .2)), out = k > .78 ? 1 - ease((k - .78) / .22) : 1;
      delete pose.kickK; pose.kickStyle = undefined; pose.kick = 0; pose.yaw = 0; pose.spin = 0; pose.sink = 6 * q * out; pose.oy = 16 * q * out; pose.rot = -.55 * q * out; pose.lean = .25 * q; pose.legs = { f: lerp(6, 30, q * out), b: lerp(-6, 22, q * out), fk: lerp(6, 0, q), bk: lerp(6, 12, q), bku: 16 * q * out }; // the lead leg out straight, the other knee up and bent // both legs out ahead together, like a Mega Man slide
      pose.arm = lerp(1.1, .9, q * out); pose.elbow = .9; pose.backArm = lerp(1.5, 2.3, q * out); pose.backElbow = .5; pose.openHand = 1; pose.flow = 18; pose.stretch = 1.12;
    }
    if (P.w === 'fists' && BOXING[m.key]) { // boxing: punches go straight out at the enemy, hand to hand, the body turning behind each one
      const kind = BOXING[m.key], h0 = m.h[0], h1 = m.h[1];
      const e = k < h0 ? 0 : k < h1 ? Math.min(1, (k - h0) / ((h1 - h0) * .4)) : Math.max(0, 1 - (k - h1) / (1 - h1) * 1.3); // snap out, hold, pull back
      const load = k < h0 ? ease(k / h0) : 0; // a small draw back before it goes
      pose.trail = 0; pose.ext = 0; pose.streak = null; delete pose.sweep; pose.lean = .06 + .16 * e - .05 * load;
      pose.arm = 1; pose.elbow = 1.9; pose.backArm = 1.3; pose.backElbow = 2; // both fists up by the chin
      if (kind === 'jab') { // the lead hand snaps out; a short step in on the front foot
        pose.arm = lerp(1, -.06 - pose.lean, e); pose.elbow = lerp(1.9, .05, e); pose.yaw = -.12 * e;
        pose.legs = { f: 8 + 4 * e, b: -8, fk: 2 + 3 * e, bk: 3, bh: .25 * e, fl: 1.6 * Math.sin(Math.PI * Math.min(1, e)) * (k < h1 ? 1 : 0) }; pose.sink = 2; pose.shift = 1.4 * e - .8 * load;
        if (e > .5) pose.streak = { len: 14, a: .55 * (k < h1 ? 1 : e), col: 'rgba(255,255,255,.8)' };
      } else if (kind === 'cross') { // the rear hand, thrown with the hips: the back heel turns and the chest comes round to us
        pose.backArm = lerp(1.3 + .2 * load, -.06 - pose.lean, e); pose.backElbow = lerp(2, .05, e); pose.backReach = .35 * e; pose.yaw = .55 * e - .1 * load;
        pose.legs = { f: 9, b: -9 - 2 * e, fk: 2 + 4 * e, bk: 1, bh: .85 * e }; pose.sink = 2 + e; pose.lean += .06 * e; pose.shift = 2.6 * e - 1.2 * load; // the rear heel turns up and out as the hip drives through
      } else if (kind === 'slip') { // out of the dodge: still low from it, he springs in behind a long rear-hand punch, the back leg straight
        const g = k < h0 ? load : 1; pose.lean = lerp(.35, .55, e) * g + .2 * (1 - g); pose.sink = 6 - 2 * e;
        pose.backArm = lerp(1.5, -.1 - pose.lean, e); pose.backElbow = lerp(2.1, .05, e); pose.backReach = .45 * e; pose.yaw = .2 + .4 * e;
        pose.arm = .95; pose.elbow = 2; // the lead hand tucked up by the chin
        pose.legs = { f: 12 + 5 * e, b: -14 - 5 * e, fk: 8, bk: 0, bh: .7 * e }; pose.shift = 2.4 * e;
        if (e > .5) pose.flow = 14;
      } else { // the hook: elbow up and bent, the whole body turning through it from the back foot
        const sw = k < h0 ? 0 : clamp((k - h0) / (h1 - h0), 0, 1);
        pose.arm = lerp(.9, .15 - pose.lean, Math.min(1, e * 1.4)); pose.elbow = lerp(1.9, .15, e); pose.yaw = lerp(-.35, .2, ease(sw)) * (k < h0 ? load : 1);
        pose.legs = { f: 9, b: -9, fk: 4 + 2 * e, bk: 3, bh: .45 * e }; pose.sink = 3; pose.lean = .1 + .12 * e; pose.shift = 1.6 * e - .6 * load; // pivoting on the balls of the feet
      }
    }
    if (m.prep && (P.z <= 6 || k < m.h[0])) { // an uppercut is loaded from the legs: sink into the knees, then drive up through them
      const h0 = m.h[0];
      if (k < h0) { const q = ease(Math.min(1, k / (h0 * .85))); pose.sink = 9 * q; pose.legs = { f: 8, b: -9, fk: 3 + 6 * q, bk: 2 + 7 * q }; pose.lean = .32 * q; pose.backArm = lerp(1.2, .5, q); pose.yaw = -.15 * q; }
      else { const q = ease(Math.min(1, (k - h0) / ((m.h[1] - h0) * .6))); pose.sink = lerp(9, -2, q); pose.legs = { f: lerp(8, 3, q), b: lerp(-9, -6, q), fk: lerp(9, 0, q), bk: lerp(9, 1, q) }; pose.lean = lerp(.32, -.2, q); pose.backArm = lerp(.5, 2.3, q); pose.yaw = lerp(-.15, .2, q); }
    }
  const cp = MOVE_POSE[movePoseKey(m)]; if (cp) cp(pose, m, k, k < m.h[0] ? 0 : k > m.h[1] ? 1 : (k - m.h[0]) / (m.h[1] - m.h[0]));
}
const IDLE_Y = { fists: .86, sword: .84, hammer: .82, staff: .82 }; // chest turned well round to us, like a fighting-game idle
function playerPose() {
  const clk = () => (BL.clock ? BL.clock() : performance.now()); // (a test harness can drive the clock)
  { const now = clk() / 1000, d = Math.min(.05, Math.max(0, now - (P.poseT || now))); P.poseT = now; // how long he has stood still (for weapons that relax at rest)
    P.restT = P.state === 'idle' ? (P.restT || 0) + d : 0; P.restK = clamp((P.restK || 0) + (P.restT > .35 ? d * 2.2 : -d * 7), 0, 1); }
  const w = WEAPONS[P.w], pose = { walk: P.walk, weapon: w.look, tier: P.w === 'fists' ? 1 : Math.min(P.w === 'rapier' ? 8 : 7, save.wl[P.w]) };
  if (P.state === 'atk' || P.state === 'air') {
    const m = P.move, k = P.t / m.dur;
    atkPose(pose, w, m, k);
    // the kinetic chain: legs, hips and torso lead the arm by a few hundredths of a second, so the body starts each
    // blow and the weapon arrives last (left out for flips and spins, which turn the whole body as one)
    if (CHAIN.on && P.z <= 2 && !m.rot && !m.spin && !m.kick && !m.around && !m.blink && !m.dodgeLunge) {
      const q = { walk: 0, weapon: w.look, tier: pose.tier }; atkPose(q, w, m, Math.min(1, k + Math.min(.1, CHAIN.lead / m.dur)));
      for (const f of m.style === 'thrust' ? ['legs', 'sink', 'shift'] : ['legs', 'sink', 'lean', 'yaw', 'shift']) if (q[f] !== undefined) pose[f] = q[f];
      // and the hips lead the chest further still: they turn and tip into the blow first, the shoulders come after
      const q2 = { walk: 0, weapon: w.look, tier: pose.tier }; atkPose(q2, w, m, Math.min(1, k + Math.min(.2, CHAIN.lead * 2.6 / m.dur)));
      pose.hipLead = clamp((q2.yaw ?? 0) - (pose.yaw ?? 0), -.45, .45); pose.leanLead = clamp((q2.lean ?? 0) - (pose.lean ?? 0), -.5, .5);
    }
    goldify(pose);
  } else if (P.state === 'charge') {
    pose.arm = -2.2; pose.crouch = 1; pose.walk = 0;
    pose.glow = ['', '#D8AA55', '#FFE9A0', '#C8607A', '#FFD27A'][P.clvl] || '';
    if (P.clvl && Math.sin(performance.now() / 45) > 0) pose.glow = '#FFFFFF';
    { const pg = perfectGlow(); if (pg) pose.glow = pg; } // the perfect window: a steady white-gold flare; held past it, the glow dims and wavers (moves.js)
  } else if (P.state === 'run') { pose.run = 1; pose.lean = .36; pose.flow = 8; if (P.w === 'fists') { pose.arm = 1.35; pose.elbow = 1.45; pose.backArm = 1.5; } else { pose.arm = 1.9; pose.backArm = 1.75; pose.backElbow = -1.2; } } // bare-handed he pumps his arms; armed, the weapon trails and the free arm drives, bent, close at his side
  else if (P.state === 'jump') { // as in the strip: going up, the lead knee driven high and the other leg trailing long beneath
    // him, fists tucked at the chest; at the top both knees fold up; coming down the legs open and reach for the street
    const up = clamp((P.vz || 0) / 380, -1, 1), r = Math.max(0, up), f = Math.max(0, -up), mid = 1 - Math.abs(up);
    pose.legs = { f: 7 * r + 6 * mid + 6 * f, b: -10 * r - 3 * mid - 6 * f, fk: 11 * r + 12 * mid + 4 * f, bk: 10 * mid + 3 * f, fl: 17 * r + 12 * mid + 1.5 * f, bl: 7 * mid }; // (the lead knee tucked up high, the other leg trailing long)
    pose.sink = 0; pose.lean = .1 + .12 * r - .04 * f; pose.flow = 4;
    if (P.w === 'fists') { pose.arm = .95 - .15 * r; pose.elbow = 1.75; pose.backArm = 1.1 + .4 * r; pose.backElbow = 1.95; }
    else if (P.w === 'sword' || P.w === 'hammer') { pose.arm = 1.05; pose.elbow = 1.15; pose.grip = P.w === 'sword' ? -.85 : -1.1; pose.twoHand = 1; } // both hands on it, carried up across him
    else { pose.arm = .7; pose.elbow = .9; pose.grip = -.35; pose.backArm = 1.2 + .4 * r; pose.backElbow = 1.7; pose.openHand = P.w === 'rapier' ? 1 : 0; }
  }
  else if (P.state === 'dodge') {
    const k = 1 - P.t / (P.dodgeDur || .34);
    if (P.dk === 'fwd') { pose.crouch = 1; pose.run = 1; pose.walk = 1.5; pose.lean = .85; pose.arm = 2.7; pose.backArm = 3; pose.flow = 16; pose.stretch = 1.18; } // flat out, body almost level, arms flung back
    else if (P.dk === 'back') { pose.crouch = 1; pose.kick = k < .55 ? 1 : 0; pose.kickBend = 1; pose.walk = -1.4; pose.lean = -.6 + k * .4; pose.arm = -.6; pose.backArm = -.2; pose.flow = -8; } // pushing off, one leg kicked out, guard up
    else { pose.crouch = 1; pose.walk = 1.4; pose.lean = .2; pose.arm = .3; pose.backArm = 2; } // the stride into Shadow
  }
  else if (P.state === 'shoot') { // a short bow, drawn to the cheek and loosed, standing side-on
    const dr = P.drawing ? .25 + .75 * ease(P.charge) : 0, aim = P.aim || 0;
    pose.weapon = 'shortbow'; pose.draw = dr; pose.arm = -.04 - aim; pose.elbow = .05; pose.backArm = Math.PI - .05 - aim; pose.backElbow = Math.PI - .2 - .5 * dr; pose.backReach = -.1 * dr; pose.yaw = -.25; pose.lean = -.05;
    if (P.z <= 2) { pose.legs = { f: 9, b: -10, fk: 2, bk: 3 }; pose.sink = 2; }
  }
  else if (P.state === 'parry') { // the blade comes up across the body, the weight back, ready to answer
    const q = ease(Math.min(1, P.t / .08));
    pose.arm = lerp(.35, .15, q); pose.elbow = lerp(.5, 1.25, q); pose.grip = lerp(-.1, -.95, q); pose.backArm = 3.6; pose.backElbow = -.88; pose.lean = -.18 * q; pose.yaw = -.2 * q;
    if (P.w === 'rapier') rapierOffHand(pose, 'tuck'); // the fencer parries with his free hand in the small of his back
    pose.legs = { f: 9, b: -11, fk: 2, bk: 6 }; pose.sink = 3;
    if (P.t < .28) pose.glow = 'rgba(232,236,255,.6)';
  }
  else if (P.state === 'hurt') { // as in the strip: struck, he braces wide and low, chest thrown open toward us, the arms
    // flung out from his sides and the head snapped back, then he gathers himself
    const hk = clamp(1 - P.t / (P.knocked ? .45 : .3), 0, 1), j = 1 - ease(hk);
    pose.yaw = .72; pose.legs = { f: -12, b: 13, fk: 7 + 2 * j, bk: 7 + 2 * j, w: 1.8 }; pose.sink = 5 + 3 * Math.sin(Math.PI * hk); // (turned to us, the far foot ahead and the near one back read as a wide, square base, as in the idle)
    pose.lean = -.3 * j - .06; pose.openHand = 0; pose.flow = -6 * j;
    // the arms flung wide by the blow, as in the sheet: turned less far to us, so one arm is thrown out ahead and up, the other out behind
    pose.yaw = .42; pose.arm = lerp(.05, .55, hk); pose.elbow = lerp(.25, .6, hk); pose.backArm = lerp(3.55, 3.1, hk); pose.backElbow = lerp(-.35, -.15, hk);
    if (P.w === 'sword' || P.w === 'hammer') pose.grip = lerp(.5, .3, hk); // (a heavy weapon swung out with the arm, not dropped)
  }
  else if (P.state === 'down' || (P.state === 'dead' && P.z <= 0)) { pose.down = 1; pose.arm = 1.62; pose.elbow = .1; pose.grip = -.04; pose.backArm = 1.7; pose.backElbow = .2; pose.openHand = P.w === 'fists' ? 1 : 0; } // flat on his back, arms down at his sides, the blade lying on the street by his hand
  // at rest each weapon sits the way its wielder would carry it
  else if (P.w === 'rapier') { // en garde while he moves: point toward the enemy, the free hand raised behind. Standing still he
    // eases out of it: the point drops low and forward, and the free hand comes down to hang a little behind him for balance
    // At rest his chest turns to us (see IDLE_Y below), the blade held low across his body, its point up toward the foe
    const r = ease(P.restK || 0);
    pose.arm = lerp(.35, .95, r); pose.elbow = lerp(.5, .35, r); pose.grip = lerp(-.1, .1, r); pose.lean = lerp(.04, 0, r);
    if (P.state === 'walk') { pose.arm = 1.32; pose.elbow = .28; pose.grip = -.36; pose.lean = .02; pose.armSwing = .7; } // walking, a sword master's easy carry: the blade low in a loose hand, point toward the street ahead, swinging with his stride (the guard comes only when he strikes)
    rapierOffHand(pose, 'guard'); rapierRelax(pose, 1, lerp(1.78, 1.62, r)); // walking or standing the free hand hangs easy, a little behind him, and swings as he walks: it goes up only to fight
    if (P.state === 'idle') { pose.legs = { f: lerp(8, -11, r), b: lerp(-9, 13, r), fk: lerp(3, 1.6, r), bk: lerp(4, 1.2, r), w: lerp(1, 1.5, r) }; pose.sink = lerp(2, .6, r); }
  }
  else if (P.w === 'sword') { // walking or standing, the great sword hangs low in his hand
    // as in the sheet: the blade carried low in one hand at his side, its point lowered toward the street ahead
    if (P.state === 'walk') { pose.arm = .8; pose.grip = -.08; } // walking, his old carry: a low guard, the point lowered toward the ground ahead
    else { pose.arm = 1.32; pose.elbow = .5; pose.grip = -.48; pose.backArm = 1.5; pose.backElbow = .25; }
  }
  else if (P.w === 'hammer') { pose.arm = 1.95; pose.grip = .28; pose.backArm = .9; } // dragged behind him, its head resting on the ground
  else if (P.w === 'staff') { // a fighting guard: the staff held low and level across the body, point toward the enemy,
    // swaying with his breath, and every few seconds he twirls it once through his fingers
    const now = performance.now() / 1000, c = now % 4.2, twirl = P.state === 'idle' && c < .55 ? ease(c / .55) * TAU : 0;
    pose.arm = .5 + Math.sin(now * 1.6) * .05; pose.grip = -.02 + Math.sin(now * 1.6 + 1) * .07 + twirl; pose.backArm = 1.4; pose.backElbow = .35; pose.openHand = 1; pose.lean = .08; // the free hand hangs easy at his side
    if (P.state === 'walk') { // walking, the bo's one-handed carry: held at its middle in the hanging hand, angled down
      // at his side with the front end dipped toward the road, and swung fore and aft with the arm as he goes
      pose.arm = 1.3; pose.elbow = .3; pose.grip = -.32; pose.armSwing = .95; pose.lean = .04;
    }
  }
  else { // hands low at his sides but loaded: elbows bent, fists forward at the waist, swaying with his breath
    const b = Math.sin(performance.now() / 420) * .03;
    pose.arm = 1.42 + b; pose.elbow = .22; pose.backArm = 1.5 - b; pose.lean = .03; pose.openHand = P.state === 'walk' ? 1 : 0; // (open and easy as he walks) // arms hanging loose at his sides, just off the body
  }
  if (['idle', 'walk'].includes(P.state)) { pose.breath = Math.sin(performance.now() / 420); pose.stance = 1; }
  if (P.state === 'idle' && !pose.legs) { pose.legs = { f: -11, b: 13, fk: 1.6, bk: 1.2, w: 1.5 }; pose.sink = .6; } // standing tall in a wide A: legs nearly straight, the far foot ahead, the near one planted behind
  // every great-sword heavy, its charge and its charged blows are cut with both hands on the hilt; the chest squares
  // into the blow as it lands
  // the great sword is a two-handed blade: every blow with it, light or heavy, is cut with both hands on the hilt, as in the
  // reference strips (the free arm no longer flung out behind like a marionette's)
  if (P.w === 'sword' && (P.state === 'atk' || P.state === 'air') && P.move && !P.move.dive) pose.twoHand = 1;
  if (P.w === 'sword' && (P.state === 'charge' || ((P.state === 'atk' || P.state === 'air') && P.move && /H/.test(P.move.key || '')))) {
    pose.twoHand = 1;
    const m = P.move; if (P.state !== 'charge' && !m.spin && !m.rot) { const kk = clamp((P.t / m.dur - m.h[0]) / (m.h[1] - m.h[0]), 0, 1); pose.yaw = (pose.yaw ?? 0) + .28 * Math.sin(Math.PI * kk); }
  }
  if (P.w === 'hammer' && ['atk', 'air', 'charge'].includes(P.state)) pose.twoHand = 1; // every hammer blow is swung with both hands on the haft
  // a bowstaff is driven with both hands, the rear one well back down the staff like a spear's: its thrusts, cuts and
  // lunges (twirled in the fingers, spun round him or flipped over, it is held in one hand)
  if (P.w === 'staff' && (P.state === 'atk' || P.state === 'air') && P.move) { const m = P.move;
    if (!m.twirl && !m.around && !m.spin && !m.rot && !m.slide && !m.hover && !m.dive && !m.kick && P.move.key !== 'DH' && P.move.key !== 'HC') { pose.twoHand = 1; pose.gripGap = 13; pose.openHand = 0; } }
  // proportions per pose, as in the reference frames: a long, stretched stride in the run and the dash, a longer reach
  // in a thrust or a lunge (drawn only: hitboxes are untouched)
  if (P.state === 'run') pose.legX = 1.1;
  else if (P.state === 'dodge' && P.dk === 'fwd') pose.legX = 1.2;
  else if ((P.state === 'atk' || P.state === 'air') && P.move) { const m = P.move; if (m.style === 'thrust' || m.dodgeLunge) { pose.armS = 1 + .1 * clamp(pose.ext || 0, 0, 1); pose.legX = 1 + .1 * clamp(pose.ext || 0, 0, 1); } }
  if (P.shrink < 1) pose.shrink = P.shrink;
  // turning: walking toward or away from us he shows his chest or his back, and a change of direction is a quick
  // turn through the front (through the back when heading away) instead of a flip
  const now = clk(), loco = ['idle', 'walk', 'run'].includes(P.state);
  if (P.lastF === undefined) P.lastF = P.facing;
  if (P.facing !== P.lastF) { P.lastF = P.facing; P.turnAt = loco ? now : 0; P.turnDir = input.my < -.25 ? -1 : 1; }
  let tY = 0;
  if (P.state === 'walk' || P.state === 'run') { const ax = Math.abs(input.mx), ay = Math.abs(input.my); if (ay > .2) tY = Math.sign(input.my) * ay / (ax + ay) * .95; }
  // standing, he stands as a fighter does in a fighting game: chest turned three-quarters to us to show the costume,
  // eyes and head still on what is in front of him (the en garde rapier stays side-on until he relaxes)
  else if (P.state === 'idle') tY = P.w === 'rapier' ? lerp(.12, .3, ease(P.restK || 0)) : IDLE_Y[P.w] ?? .55;
  const dtv = Math.min(.05, (now - (P.yawAt || now)) / 1000); P.yawAt = now;
  P.yawV = (P.yawV || 0) + (tY - (P.yawV || 0)) * Math.min(1, dtv * (loco ? 9 : 20)); // out of the stance into a blow, he squares up fast
  P.lookV = (P.lookV || 0) + ((P.state === 'idle' ? 1 : 0) - (P.lookV || 0)) * Math.min(1, dtv * 9);
  // the rapier fights chest-to-us: on a thrust or cut the blade is in the hand that leads (left when he faces right, right
  // when he faces left), the free arm trailing, nothing struck across his body. Walking, running and standing he carries it
  // in the near hand; the hands swap in an instant as a blow begins (and back once he has turned side-on again). Spins,
  // flourishes and kicks keep the near hand
  if (P.w === 'rapier' && !pose.down) {
    const m = P.move, k = m ? P.t / m.dur : 0, live = (P.state === 'atk' || P.state === 'air') && m;
    const struck = P.state === 'charge' || (live && !m.kick && !m.around && !m.rot && !(m.spin && k < (m.spinEnd || 1)));
    if (struck) { pose.lead = 1; pose.yaw = .6 + .25 * clamp(pose.yaw ?? 0, -.4, .4); P.leadHold = true; }
    else if (P.leadHold && !live && ['idle', 'walk', 'run', 'parry'].includes(P.state) && BL.prev && BL.prev.yaw > .34) pose.lead = 1;
    else P.leadHold = false;
  }
  if (pose.yaw === undefined) pose.yaw = P.yawV;
  const tt = (now - (P.turnAt || 0)) / 170;
  if (loco && tt < 1 && !pose.spin) pose.spin = P.turnDir * Math.PI * (1 - ease(tt));
  pose.look = P.lookV; // how far his eyes stay on what is ahead while his chest is turned to us
  pose.cloakS = CORWIN.cloak.snapshot(); // afterimages keep the cloak as it was
  return pose;
}
function humanEnemyPose(e) {
  const pose = { walk: e.walk };
  if (e.state === 'wind') { pose.arm = e.plan === 'volley' || e.plan === 'shoot' ? 0 : -2.2; if (!e.def.ranged) { const S = STANCES.load; pose.legs = { f: S.f, b: S.b, fk: S.fk, bk: S.bk }; pose.sink = S.sink; pose.lean = S.lean; pose.backArm = S.back; } }
  else if (e.state === 'strike') { pose.arm = 1.1; pose.trail = 60; pose.trailFrom = -2.2; pose.trailCol = 'rgba(208,74,98,.9)'; const S = STANCES.swing; pose.legs = { f: S.f, b: S.b, fk: S.fk, bk: S.bk }; pose.sink = S.sink; pose.lean = S.lean; pose.backArm = S.back; }
  else if (e.state === 'dash') { pose.arm = .1; pose.lean = .4; pose.run = 1; }
  else if (e.state === 'leap') { pose.arm = -2.6; pose.crouch = 1; }
  else if (e.state === 'hurt') { pose.arm = -1; pose.lean = -.35; }
  else if (e.state === 'block') { pose.arm = -.85; pose.backArm = -.7; pose.lean = -.12; pose.crouch = 1; } // guard up, braced
  else if (e.state === 'evade') { pose.arm = -.4; pose.lean = -.4; pose.crouch = 1; }
  else if (e.def.ranged) pose.arm = .1;
  return pose;
}
let headTurned = false;
function drawPlayerAt(x, y, z, facing, pose, alpha) {
  // his turn (yaw) plus any spin in progress: past a quarter turn he is seen facing the other way
  const yaw = Math.asin(clamp(pose.yaw || 0, -1, 1)), ang = yaw + (pose.spin || 0), c = Math.cos(ang);
  pose.Y = Math.sin(ang); if (c < 0) facing = -facing;
  if (pose.hipLead) { const aL = Math.asin(clamp((pose.yaw || 0) + pose.hipLead, -1, 1)) + (pose.spin || 0); pose.YL = Math.cos(aL) * c < 0 ? pose.Y : Math.sin(aL); } else pose.YL = undefined; // the hips' own turn, a beat ahead of the chest
  // his head can keep looking where he faces while his chest turns to us (pose.look: 0 turns with the chest, 1 straight ahead)
  const hAng = yaw * (1 - (pose.look || 0)) + (pose.spin || 0); pose.HY = Math.cos(hAng) * c < 0 ? pose.Y : Math.sin(hAng);
  // the head swaps between its profile drawing and its turned drawing with a deadband, so it never flickers
  // back and forth while he walks at a slant
  if (pose.live) { const a = Math.abs(pose.HY); headTurned = headTurned ? a > .3 : a > .55; pose.headTurn = headTurned; }
  heroInk(x, y - z, () => { // (painted on his own layer within the figure layer: paint.js)
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(x, y - z);
  CLOAK_DRAW = { Binv: ctx.getTransform().inverse(), facing, z, wx: x, wy: y - z, live: !!pose.live }; // the frame his cloak moves in (art_corwin.js)
  ctx.scale(facing, 1);
  if (pose.stretch) ctx.scale(pose.stretch, 1 / pose.stretch); // smeared out by speed
  if (pose.shrink && pose.shrink < 1) ctx.scale(pose.shrink, pose.shrink); // shrunk by the spores
  drawHumanoid(heroLook(), pose);
  CLOAK_DRAW = null;
  ctx.restore();
  });
}
function drawEnemy(e, t) {
  if (e.state === 'dying' && e.death && e.death !== 'pop') { drawDeath(e, t); return; }
  const scale = (e.boss ? e.size : e.champ ? 1.3 : 1) * (e.shrink || 1);
  const a = { walk: e.dead ? 0 : e.walk, t: e.dead ? e.deadAt : t, wind: e.state === 'wind' ? 1 - e.t / e.windMax : 0, atk: ['strike', 'dash', 'pounce'].includes(e.state), hurt: ['hurt', 'down', 'dying'].includes(e.state) };
  if (e.def.draw === 'knight' || e.def.draw === 'colossus' || e.def.draw === 'human') { a.pose = humanEnemyPose(e); if ((e.state === 'down' && !(e.boss && !e.dead)) || (e.state === 'dying' && !e.air)) a.pose.down = 1; }
  shadow(e.x, e.y, e.hw * 1.1 * (e.shrink || 1) * Math.max(.4, 1 - e.z / 200));
  if (e.boss && e.enraged && !e.dead) { // an enraged boss smoulders
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const cy = e.y - e.z - e.hh * .55, gg = ctx.createRadialGradient(e.x, cy, 10, e.x, cy, e.hh * 1.3);
    gg.addColorStop(0, `rgba(255,120,90,${.22 + .1 * Math.sin(t * 6)})`); gg.addColorStop(1, 'rgba(255,90,60,0)');
    ctx.fillStyle = gg; circle(e.x, cy, e.hh * 1.3); ctx.fill(); ctx.restore();
    if (Math.random() < .5) parts.push({ x: e.x + rand(-e.hw, e.hw), y: e.y, z: e.z + rand(0, e.hh), vx: rand(-20, 20), vy: 0, vz: rand(60, 120), life: .8, max: .8, col: pick(['#FF9A5A', '#FFD27A', '#E86A80']), size: rand(2, 3.5), shape: 'star', rot: 0, vr: 6 });
  }
  if (e.elite && !e.dead) onMain(() => { // an armored elite: a gold guard shimmering around it, and pips showing how much guard is left
    const cy = e.y - e.z - e.hh * .5;
    if (e.guard > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(e.x, cy, e.hh * .2, e.x, cy, e.hh * .85); g.addColorStop(0, 'rgba(255,210,120,0)'); g.addColorStop(.75, `rgba(255,200,100,${.16 + .06 * Math.sin(t * 5)})`); g.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = g; ell(e.x, cy, e.hw + 14, e.hh * .7); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < e.guardMax; i++) { const px = e.x + (i - (e.guardMax - 1) / 2) * 8, py = e.y - e.z - e.hh - 18;
      ctx.fillStyle = i < e.guard ? '#EED48A' : 'rgba(40,30,30,.6)'; ctx.beginPath(); ctx.moveTo(px, py - 3.5); ctx.lineTo(px + 3, py); ctx.lineTo(px, py + 3.5); ctx.lineTo(px - 3, py); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2A1B2C'; ctx.lineWidth = 1; ctx.stroke(); }
  });
  const jx = e.jit > 0 ? rand(-3, 3) : 0;
  ctx.save();
  ctx.translate(e.x + jx, e.y - e.z);
  let rot = e.rotA || 0;
  const stun = e.boss && e.state === 'down' && !e.dead; // a staggered boss reels, dazed, instead of keeling over
  if ((e.state === 'down' || (e.state === 'dying' && !e.air)) && !a.pose && !stun) rot = e.def.move === 'hop' ? 0 : -1.35;
  if (stun) { // into the stun: a hard recoil back, a sag as the legs go, then the dazed sway
    if (!e.stunAt) e.stunAt = t; const u = t - e.stunAt;
    const recoil = u < .18 ? ease(u / .18) : u < .55 ? 1 - ease((u - .18) / .37) : 0, sag = ease(clamp((u - .1) / .45, 0, 1));
    rot = -.22 * recoil + Math.sin(t * 3.2) * .09 * sag;
    e.sqy = lerp(1, .9 + .03 * Math.sin(t * 6.4), sag) - .06 * recoil; e.sqx = lerp(1, 1.06, sag) + .05 * recoil;
  } else if (e.boss) e.stunAt = 0;
  ctx.scale(e.facing, 1);
  if (rot) { ctx.translate(0, -e.hh * .5); ctx.rotate(rot * e.facing); ctx.translate(0, e.hh * .5); }
  if (e.boss && e.state === 'wind') { const w = 1 - e.t / e.windMax; ctx.translate(-e.hw * .6, 0); ctx.rotate(-.1 * w); ctx.translate(e.hw * .6, 0); } // rears back before striking
  // a living foe shrunk by the spores keeps its proportions exactly, whatever it is doing: its squash and stretch (hit,
  // landing, hopping back) becomes an even pulse in size instead; only the fallen are flattened
  const keepShape = e.shrink < 1 && !e.dead, sq = keepShape ? Math.sqrt(e.sqx * e.sqy) : 1;
  ctx.scale((keepShape ? sq : e.sqx) * scale, (keepShape ? sq : e.sqy) * scale);
  if (e.state === 'down' && e.def.move === 'hop' && !keepShape) ctx.scale(1.3, .55);
  FLASH = e.flash > 0 || (e.state === 'wind' && e.t < .25 && Math.floor(t * 20) % 2 === 0);
  CREATURES[e.def.draw](e, a);
  if (e.elite && e.guard > 0 && !e.bare && ARMOR[e.type]) ARMOR[e.type].draw(e, a); // its breakable armor
  FLASH = false;
  ctx.restore();
  if (!e.dead) hatchActor(e.x, e.y - e.z, e.hw * scale, e.hh * scale);
  FXEL.status(e, t, scale); // burning, chilled, frozen in ice, shocked (elemfx.js)
  if (stillT > 0 && !e.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(111,211,255,.3)'; ell(e.x, e.y - e.z - e.hh / 2, e.hw + 6, e.hh / 2 + 6); ctx.fill(); ctx.restore(); }
  // (no badge over a foe winding up: its own wind-up, and the flash just before the blow, say it is coming)
  if (!e.boss && !e.dead && e.hp < e.maxHp) {
    const sk = e.shrink || 1, w = (30 + e.hw) * Math.max(.6, sk), x = e.x - w / 2, y = e.y - e.z - e.hh * sk - 10; // (sized and set to the foe as it is drawn: small while the spores shrink it)
    ctx.fillStyle = 'rgba(28,18,64,.75)'; rrect(x - 2, y - 2, w + 4, 7, 3); ctx.fill();
    ctx.fillStyle = '#D0566A'; rrect(x, y, Math.max(0, w * e.hp / e.maxHp), 3, 1.5); ctx.fill();
  }
}
// ---------- weapon-specific deaths ----------
// A body at rest does not change: once it has lain still a few seconds it is painted once into a picture of its own and that
// picture is laid down each frame (painting a dozen bodies afresh every frame cost as much as all the rest of the scene).
// The picture is redone if the view's scale changes (zoom, the glide view, a resize); it goes when the body does.
const CORPSE_SETTLE = 3.5;
let CSIL = null;
function corpseSil(W, H) { if (!CSIL || CSIL.cv.width < W || CSIL.cv.height < H) { const cv = document.createElement('canvas'); cv.width = Math.max(W, CSIL ? CSIL.cv.width : 0); cv.height = Math.max(H, CSIL ? CSIL.cv.height : 0); CSIL = { cv, g: cv.getContext('2d') }; } CSIL.g.setTransform(1, 0, 0, 1, 0, 0); CSIL.g.clearRect(0, 0, CSIL.cv.width, CSIL.cv.height); return CSIL; }
const corpseSettled = (c) => c.cAt !== undefined && performance.now() / 1000 - c.cAt >= CORPSE_SETTLE && !TINT; // (a settled body is baked, ink line and all, and laid straight onto the page)
function drawCorpse(c, t, lite) {
  const now = performance.now() / 1000; if (c.cAt === undefined) c.cAt = now;
  const m = ctx.getTransform(), sc = Math.hypot(m.a, m.b);
  if (now - c.cAt < CORPSE_SETTLE || FLASH || TINT || !(sc > 0)) { LITE = lite; try { drawDeath(c, t); } finally { LITE = false; } return; }
  const R = Math.max(110, (Math.max(c.hw || 0, c.hh || 0) * 1.7 + 80 + (c.def.tail || 0)) * (c.champ ? 1.3 : 1)), x0 = c.x - R, y0 = c.y - R * 1.15, w = R * 2, h = R * 1.15 + R * .5 + 14;
  let K2 = c.bake;
  if (!K2 || Math.abs(K2.sc - sc) > sc * .04 || K2.lite !== lite || K2.q !== PAINT_Q) {
    if (!K2) K2 = c.bake = { cv: document.createElement('canvas') };
    const W = Math.max(1, Math.ceil(w * sc)), H = Math.max(1, Math.ceil(h * sc)); if (K2.cv.width !== W || K2.cv.height !== H) { K2.cv.width = W; K2.cv.height = H; }
    const g = K2.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc);
    const c0 = ctx, mc = typeof mainCtx !== 'undefined' ? mainCtx : null, fade = c.fade; ctx = g; if (mc) mainCtx = g; c.fade = 1;
    LITE = lite; try { drawDeath(c, c.deadAt || t); } catch (e) { console.error(e); } finally { LITE = false; ctx = c0; if (mc) mainCtx = mc; c.fade = fade; }
    // its ink line baked in with it (the contour the ink pass gives every figure: paint.js inkBox), so a settled body is
    // laid straight onto the page and costs the ink pass nothing (draw.js: drawScene)
    if (PAINT_Q !== 0) { const sil = corpseSil(W, H); sil.g.globalCompositeOperation = 'copy'; sil.g.drawImage(K2.cv, 0, 0); sil.g.globalCompositeOperation = 'source-in'; sil.g.fillStyle = '#1A100C'; sil.g.fillRect(0, 0, W, H);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = .95; const o = 1.15 * sc; for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o]]) g.drawImage(sil.cv, 0, 0, W, H, dx, dy, W, H); g.restore(); }
    K2.sc = sc; K2.lite = lite; K2.q = PAINT_Q;
  }
  ctx.save(); if (c.fade < 1) ctx.globalAlpha *= c.fade; ctx.drawImage(K2.cv, x0, y0, w, h); ctx.restore();
}
// THE BOWSTAFF'S DENT: the body, as it died, is painted once onto its own canvas; each frame it is laid down again in thin
// rows, the rows about the blow squeezed in toward the far side, so the side the staff struck is stove in deep. Then the
// hollow is shaded, its lips caught by the light, and creases run out from it.
let DENT_T = null;
const dentH = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function dentCache(e, draw) {
  if (e.dentC) return e.dentC;
  const m = ctx.getTransform(), S = clamp(Math.hypot(m.a, m.b), 1, 4), X0 = e.hw + 90, top = e.hh + 90, bot = 34;
  const W = Math.ceil(2 * X0 * S), H = Math.ceil((top + bot) * S), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.setTransform(S, 0, 0, S, X0 * S, top * S);
  const prev = ctx, fl = FLASH; ctx = g; FLASH = false;
  try { draw(); } catch (err) { console.error(err); } finally { ctx = prev; FLASH = fl; }
  return (e.dentC = { c, S, X0, top, W, H });
}
function drawDented(e, C, K, s, grow) {
  const { c, S, X0, top, W, H } = C;
  if (C.done) { ctx.drawImage(C.done, 0, 0, W, H, -X0, -top, W / S, H / S); return; } // (once the dent is made it stays as it is)
  if (!DENT_T || DENT_T.width < W || DENT_T.height < H) { const n = document.createElement('canvas'); n.width = Math.max(W, DENT_T ? DENT_T.width : 0); n.height = Math.max(H, DENT_T ? DENT_T.height : 0); DENT_T = n; }
  const g = DENT_T.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  const hw = Math.max(8, e.hw), yc = -e.hh * K.y, wy = Math.max(6, e.hh * K.w), D = hw * K.d * grow, xaPx = (-s * hw + X0) * S, step = Math.max(1, Math.round(S));
  for (let py = 0; py < H; py += step) { // (each row squeezed toward the far side: deepest at the blow, easing off above and below)
    const y = (py + step / 2) / S - top, u = (y - yc) / wy, sh = K.sh || 1.4, u2 = K.two ? (y - yc - K.two.y * e.hh) / (wy * .8) : 9;
    const d = Math.max(D * Math.exp(-Math.pow(Math.abs(u), sh > 1.8 ? 1.3 : 2) * sh), K.two ? D * K.two.d * Math.exp(-u2 * u2 * 1.6) : 0), f = Math.max(.28, 1 - d / (2 * hw)); // (each its own: a broad cave-in or a sharp notch, and now and then a second blow beside the first)
    if (d < .04) g.drawImage(c, 0, py, W, step, 0, py, W, step); else g.drawImage(c, 0, py, W, step, xaPx * (1 - f) - s * d * .55 * S, py, W * f, step); // (squeezed, and pushed over: the struck side caves in, the far side bulges)
  }
  if (grow > .02) {
    g.save(); g.globalCompositeOperation = 'source-atop'; g.setTransform(S, 0, 0, S, X0 * S, top * S);
    const cx = s * (hw - D * 1.25), R = Math.max(wy, D) * 1.3;
    const rg = g.createRadialGradient(cx, yc, 0, cx, yc, R); rg.addColorStop(0, `rgba(12,5,14,${(.85 * grow).toFixed(3)})`); rg.addColorStop(.45, `rgba(12,5,14,${(.5 * grow).toFixed(3)})`); rg.addColorStop(1, 'rgba(12,5,14,0)');
    g.fillStyle = rg; g.fillRect(-X0, -top, X0 * 2, top + 40);
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { // creases running out of the hollow
      const r1 = .5 + dentH(K.seed + i) * .4, a = (i / 6) * Math.PI * 1.4 - Math.PI * .7 + (dentH(K.seed + i * 3) - .5) * .4, L = R * (.7 + dentH(K.seed + i * 7) * .6);
      const x0 = cx + s * Math.cos(a) * -R * .25, y0 = yc + Math.sin(a) * R * .25, x1 = cx - s * Math.cos(a) * L, y1 = yc + Math.sin(a) * L * .8;
      g.strokeStyle = `rgba(10,4,12,${(.55 * grow).toFixed(3)})`; g.lineWidth = .9 + r1; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (dentH(K.seed + i * 5) - .5) * 6, (y0 + y1) / 2, x1, y1); g.stroke();
      g.strokeStyle = `rgba(255,246,230,${(.22 * grow).toFixed(3)})`; g.lineWidth = .6; g.beginPath(); g.moveTo(x0 + .8, y0 - .8); g.quadraticCurveTo((x0 + x1) / 2 + .8, (y0 + y1) / 2 - .8, x1 + .8, y1 - .8); g.stroke();
    }
    for (const sd of [-1, 1]) { // the lips of the dent, above and below, caught by the light
      g.strokeStyle = `rgba(255,248,236,${(.45 * grow).toFixed(3)})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(cx + s * D * .35, yc + sd * wy * .55, D * .55 + 3, wy * .35, 0, sd > 0 ? Math.PI * 1.05 : .1, sd > 0 ? Math.PI * 1.9 : Math.PI * .95); g.stroke(); }
    g.restore();
  }
  if (grow >= 1) { const d = document.createElement('canvas'); d.width = W; d.height = H; d.getContext('2d').drawImage(DENT_T, 0, 0, W, H, 0, 0, W, H); C.done = d; C.c = null; }
  ctx.drawImage(DENT_T, 0, 0, W, H, -X0, -top, W / S, H / S);
}
function drawDeath(e, t) {
  const el = e.corpse ? (e.dmax || 1) : e.dmax - e.t, dl = (e.dir || 1) * e.facing; // dl: knock direction in the enemy's own facing space
  const a = { walk: 0, t: e.deadAt || t, wind: 0, atk: false, hurt: true }; // the clock stops: no whirring rotors or flapping wings
  if (e.def.draw === 'knight' || e.def.draw === 'colossus' || e.def.draw === 'human') a.pose = { arm: -1, lean: -.3 };
  if (e.death === 'splat') { a.hurt = false; if (a.pose) a.pose = { arm: 1.3, lean: 0 }; } // (squashed straight down: drawn upright, or the squash shears a leaning body into a slant)
  const draw = () => { CREATURES[e.def.draw](e, a); if (e.arrows) for (const s of e.arrows) { // an arrow that killed it, still in the body: its head buried, the shaft and fletching standing out behind
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(s.d, 1); ctx.rotate(s.a); ctx.translate(7, 0); drawArrowShape(s.lvl, 26); ctx.restore(); } if (e.pform) pearlDeathMarks(e, a, el, t); };
  shadow(e.x, e.y, e.hw * 1.1 * (e.shrink || 1));
  ctx.save(); ctx.globalAlpha = e.fade !== undefined ? e.fade : 1;
  ctx.translate(e.x, e.y - e.z); ctx.scale(e.facing, 1); if (e.boss) ctx.scale(e.size, e.size); else if (e.champ) ctx.scale(1.3, 1.3);
  if (e.shrink && e.shrink < 1) ctx.scale(e.shrink, e.shrink); // (one that fell while the spores had it shrunk stays small)
  if (e.pform) pearlDeathUnder(e, el, dl);
  FLASH = el < .08;
  if (e.death === 'lie') { // knocked flat and left where it landed
    FLASH = false;
    if (e.def.move === 'hop') ctx.scale(1.4, .5);
    else if (a.pose) { a.pose.down = 1; }
    else { ctx.rotate(-1.4 * Math.sign(dl || 1)); ctx.translate(e.hh * .45 * Math.sign(dl || 1), -e.hw * .2); }
    draw();
  } else if (e.death === 'slice') {
    const cutY = -e.hh * .5, ang = e.cut * dl;
    const piece = (upper) => {
      ctx.save();
      if (Math.abs(e.cut) > .9) { // split down its length: the two halves part and fall away from each other, one to each side
        const k = Math.min(1, el / .55), sd = Math.sign(ang) * (upper ? 1 : -1);
        ctx.translate(sd * 10 * k, 0); ctx.rotate(sd * 1.25 * k * k);
      } else if (upper) { // the top half is thrown clear, spinning, and lands beside the legs
        const k = Math.min(el, .9);
        ctx.translate(-dl * 70 * k, Math.min(e.hh * .42, -170 * el + 460 * el * el));
        ctx.translate(0, cutY); ctx.rotate(-dl * 2.4 * k); ctx.translate(0, -cutY);
      } else ctx.rotate(dl * Math.min(1, Math.max(0, el - .15) / .5) * 1.35); // the legs stagger and topple
      ctx.save(); ctx.translate(0, cutY); ctx.rotate(ang); ctx.beginPath(); ctx.rect(-400, upper ? -400 : 0, 800, 400); ctx.restore(); ctx.clip();
      draw();
      if (e.pform) pearlCut(e, el, cutY, ang);
      else if (el < .7) { // the fresh cut glows
        ctx.save(); ctx.translate(0, cutY); ctx.rotate(ang); ctx.globalAlpha *= 1 - el / .7;
        ctx.fillStyle = MAT_COL[e.def.mat][0]; ctx.fillRect(-e.hw * 1.6, -2, e.hw * 3.2, 4);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-e.hw * 1.6, -.8, e.hw * 3.2, 1.6); ctx.restore();
      }
      ctx.restore();
    };
    piece(false); piece(true);
  } else if (e.death === 'crumple') {
    // the bowstaff: it is thrown and tumbles, and where the staff caught it the body is stove in, one great dent, shaded
    // and creased (a wide beast or a boss slumps where it stands)
    const q = Math.min(1, el / .45), c = 1 - (1 - q) * (1 - q), wide = e.boss || e.hw > e.hh * .7;
    const K = e.crk || { y: .5, r: 1.2, w: .22, d: .7, seed: 1 };
    if (wide) ctx.rotate(dl * c * .1 * K.r);
    else { // thrown: it pops up off the blow and tumbles over about its middle (now and then a whole turn more), comes down, rocks, and settles flat
      const T = K.T || .8, turns = K.n || 0, rest = K.rest || 1.55, hop = K.hop || 22, u = Math.min(1, el / T), spinK = 1 - Math.pow(1 - u, 2.6);
      const after = el - T, wob = after > 0 && after < .7 ? .2 * Math.exp(-6 * after) * Math.sin(after * 15) : 0;
      const ang = dl * ((turns * TAU + rest) * spinK + wob);
      const up = u < .7 ? hop * Math.sin(Math.PI * u / .7) : hop * .28 * Math.sin(Math.PI * (u - .7) / .3);
      const lie = 1 - Math.pow(1 - Math.min(1, el / (T * .9)), 2), ph = lerp(e.hh * .5, Math.max(6, e.hw * .55), lie);
      ctx.translate(0, -ph - up); ctx.rotate(ang); ctx.translate(0, e.hh * .5);
    }
    if (el < .06) draw(); // (the instant of the blow, in its flash)
    else { FLASH = false; const g = Math.min(1, (el - .06) / .1); drawDented(e, dentCache(e, draw), K, -Math.sign(dl || 1), 1 - Math.pow(1 - g, 3)); }
    FLASH = false;
  } else if (e.death === 'pierce') { // run through by Grayswandir
    FLASH = false;
    const fold = el < .5 ? 0 : Math.min(1, (el - .5) / .55), tremble = el < .45 ? Math.sin(el * 70) * .03 : 0;
    const fall = -dl * 1.42 * ease(fold); // they pitch forward, onto their faces
    ctx.rotate(fall + tremble);
    ctx.translate(0, -e.hh * .08 * fold); ctx.scale(1, 1 - .12 * Math.sin(fold * Math.PI)); // the knees go first
    FLASH = el < .05; draw(); FLASH = false;
    if (el < .9) { // points of light where the blade went in, then a silver cross cut flares over them
      const a = el < .2 ? el / .2 : Math.max(0, 1 - (el - .2) / .7);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#F4F0FF';
      for (const w of e.wounds || []) { circle(w.x * e.hw, -w.y * e.hh, 1.5 + a * 1.5); ctx.globalAlpha = a * .8; ctx.fill(); ctx.globalAlpha = 1; } // a pinprick of light as the point goes in
      if (el > .3 && el < .6) { const q = (el - .3) / .3; ctx.strokeStyle = `rgba(232,236,255,${1 - q})`; ctx.lineWidth = 2.4; ctx.beginPath(); const r = e.hw * 1.2; ctx.moveTo(-r, -e.hh * .75); ctx.lineTo(r, -e.hh * .25); ctx.moveTo(r, -e.hh * .75); ctx.lineTo(-r, -e.hh * .25); ctx.stroke(); }
      ctx.restore();
    }
    if (el > .25) { // the wounds stay: punctures through the chest, and sometimes a round bite out of the side with the street showing through
      const mat = e.def.mat, base = (MAT_COL[mat] || MAT_COL.fur)[0], g = ease(Math.min(1, (el - .25) / .14)); // (each opens in a quick punch)
      const kind = { fur: 'blood', flesh: 'blood', metal: 'oil', goo: 'ooze', rock: 'sunk', crystal: 'sunk', china: 'sunk', spark: 'ooze', ghost: 'ooze', dream: 'ooze', w7brine: 'ooze', w7glass: 'sunk', w7bronze: 'sunk', w7nacre: 'sunk', ash: 'sunk', wood: 'sunk' }[mat] || 'blood';
      const geo = (w) => [w.x * e.hw, -w.y * e.hh, (w.bite ? clamp(e.hw * .5, 6.5, 14) : clamp(e.hw * .2, 2.6, 5.5)) * (w.r || 1) * g]; // (a bite is a big round chunk)
      // a bite out of the side: the chunk is cut clean away, so the body's own outline is notched; the raw edge is drawn below
      if ((e.wounds || []).some(w => w.bite)) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; for (const w of e.wounds) if (w.bite) { const [x, y, R] = geo(w); if (R > .5) { circle(x, y, R); ctx.fill(); } } ctx.restore(); }
      // the puncture: a dark cavity in the body's own colour (not a see-through hole, which showed the paper behind as a white disc)
      if (!FLASH && !TINT) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; for (const w of e.wounds || []) { const [x, y, R] = geo(w); if (R < .5 || w.bite) continue; // (a bite is open: no cavity in it)
        const cg = ctx.createRadialGradient(x - R * .25, y - R * .3, 0, x, y, R); const deep = kind === 'blood' ? '#2A0408' : kind === 'oil' ? '#060508' : shade(base, -.78);
        cg.addColorStop(0, deep); cg.addColorStop(.7, kind === 'blood' ? '#4A060C' : kind === 'oil' ? '#0C0A10' : shade(base, -.6)); cg.addColorStop(1, kind === 'blood' ? '#6A0A12' : kind === 'oil' ? '#141018' : shade(base, -.45));
        ctx.fillStyle = cg; circle(x, y, R); ctx.fill(); } ctx.restore(); }
      if (!FLASH && !TINT) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; // (the rim only where the body is left: nothing hangs in the air)
        for (const w of e.wounds || []) { const [x, y, R] = geo(w); if (R < 1) continue; const h = (k) => { const v = Math.sin((w.s || 1) * 91.3 + k * 12.9898) * 43758.5; return v - Math.floor(v); }; // (its own rough edge, the same every frame)
          const rough = (col, n, d0, d1, s0, s1) => { ctx.fillStyle = col; n = Math.ceil(n * .5); d1 = d0 + (d1 - d0) * .45; s0 *= .6; s1 *= .55; for (let i = 0; i < n; i++) { const a = h(i) * TAU, d = R + d0 + h(i + 40) * (d1 - d0), r = s0 + h(i + 80) * (s1 - s0); circle(x + Math.cos(a) * d, y + Math.sin(a) * d, r); ctx.fill(); } };
          const drip = (col, n, len) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = .9 + h(i + 120) * 1.3, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R, l = len * (.5 + h(i + 130)) * g; ell(px, py + l / 2, .9 + h(i + 140) * .6, l / 2 + .6); ctx.fill(); circle(px, py + l, 1.2); ctx.fill(); } };
          ctx.lineWidth = 2;
          if (kind === 'blood') { ctx.strokeStyle = '#4A060C'; circle(x, y, R + .8); ctx.stroke(); rough('#7A0E16', 16, -.2, 3.6, 1, 2.4); rough('#B01E28', 9, .4, 2.8, .5, 1.3); drip('#7A0E16', 1, 6); }
          else if (kind === 'oil') { ctx.strokeStyle = '#0C0A10'; ctx.lineWidth = 2.6; circle(x, y, R + .9); ctx.stroke(); rough('#141018', 15, 0, 3.6, 1, 2.4); ctx.strokeStyle = 'rgba(150,120,230,.55)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y, R + 1.6, 3.6, 4.6); ctx.stroke(); ctx.strokeStyle = 'rgba(110,200,190,.45)'; ctx.beginPath(); ctx.arc(x, y, R + 1.6, 4.6, 5.4); ctx.stroke(); drip('#141018', 2, 9); } // black oil with a rainbow sheen
          else if (kind === 'ooze') { ctx.strokeStyle = shade(base, -.4); circle(x, y, R + .7); ctx.stroke(); rough(shade(base, -.15), 14, -.3, 3.4, 1, 2.5); rough(shade(base, .45), 7, 0, 1.6, .4, .9); drip(shade(base, -.2), 3, 8); } // glossy, gloopy
          else if (kind === 'glow') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,240,200,${.7 * g})`; circle(x, y, R + .6); ctx.stroke(); rough('rgba(255,220,160,.35)', 8, 0, 3, .6, 1.4); ctx.restore(); } // the hole rimmed in its own light
          else { ctx.strokeStyle = shade(base, -.65); ctx.lineWidth = 3.6; circle(x, y, R + 1.4); ctx.stroke(); ctx.strokeStyle = shade(base, .35); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, R + 3.4, .3, 2.6); ctx.stroke(); // sunken: a shadowed bore and a lit lip
            ctx.strokeStyle = shade(base, -.6); ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = h(i + 200) * TAU, l = R * (.7 + h(i + 210) * .8); ctx.moveTo(x + Math.cos(a) * (R + 1), y + Math.sin(a) * (R + 1)); ctx.lineTo(x + Math.cos(a + .15) * (R + l * .5), y + Math.sin(a + .15) * (R + l * .5)); ctx.lineTo(x + Math.cos(a - .05) * (R + l), y + Math.sin(a - .05) * (R + l)); } ctx.stroke(); rough(shade(base, -.45), 9, .5, 3.5, .6, 1.5); } // and cracks running out from it
        }
        ctx.restore(); }
    }
  } else if (e.death === 'plcrush' || e.death === 'plshatter' || e.death === 'plpin' || e.death === 'plspeck') { drawPearlDeath(e, el, dl, a, draw);
  } else { // splat
    const c = Math.min(1, el / .07), settle = Math.sin(el * 32) * .05 * Math.exp(-el * 6);
    FLASH = false;
    ctx.translate(0, .6 * c); // (flattened like a pancake on the floor, only a sliver of its underside pressed into the dent the blow left: drawCrater paints that under it)
    FLASH = el < .06;
    ctx.scale(lerp(1, 1.75, c) - settle * 1.3, Math.max(.1, lerp(1, .19, c) + settle)); // (squashed flat it spreads out wide: the mass has to go somewhere)
    draw();
  }
  FLASH = false;
  ctx.restore();
}
// ---------- the Pearl's own deaths (set in pearl_ng.js, only when a Pearl hit is the killing blow) ----------
// the Edge's cut is lined with nacre, a glint running along it while it is fresh (its corpse keeps a faint pearly seam)
function pearlCut(e, el, cutY, ang) {
  ctx.save(); ctx.translate(0, cutY); ctx.rotate(ang);
  const w = e.hw * 1.5, fresh = Math.max(0, 1 - el / .7), ga = ctx.globalAlpha;
  if (LITE || FLASH || TINT) ctx.fillStyle = '#F6E6FF';
  else { const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#F6C2D4'); g.addColorStop(.35, '#FFFFFF'); g.addColorStop(.62, '#BFF0E4'); g.addColorStop(1, '#F2D68A'); ctx.fillStyle = g; }
  ctx.globalAlpha = ga * (.6 + .4 * fresh); ctx.fillRect(-w, -1.3 - fresh * 1.2, w * 2, 2.6 + fresh * 2.4);
  if (el < 1.3 && !FLASH) { const gx = lerp(-w, w, el / 1.3); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ga * (1 - el / 1.3); ctx.fillStyle = '#FFFFFF'; ell(gx, 0, 5, 1.6); ctx.fill(); ell(gx, 0, 1.4, 4.5); ctx.fill(); }
  ctx.restore();
}
// under the body, on the floor: the Tide's puddle, the Abyss's vortex (which then draws the body down into itself)
function pearlDeathUnder(e, el, dl) {
  const s0 = (e.champ ? 1.3 : 1) * (e.shrink || 1), gy = (e.z || 0) / s0;
  if (e.pcur === 'tide') { const g = Math.min(1, el / .5), rx = (e.hw * 1.5 + 10) * g;
    if (rx > 1) { ctx.fillStyle = 'rgba(80,170,205,.38)'; ell(dl * 6, gy + 1, rx, rx * .28); ctx.fill();
      ctx.strokeStyle = 'rgba(220,250,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(dl * 6, gy + 1, rx * .8, rx * .2, 0, Math.PI + .4, TAU - .4); ctx.stroke(); } }
  if (e.pcur === 'abyss') { const q = clamp((el - (e.dmax - .8)) / .8, 0, 1); if (q <= 0) return;
    const rx = (e.hw * 1.3 + 12) * Math.sin(Math.PI * Math.min(1, q * 1.15));
    if (rx > .5) { ctx.fillStyle = 'rgba(16,10,34,.92)'; ell(0, gy, rx, rx * .3); ctx.fill();
      ctx.strokeStyle = 'rgba(110,224,192,.75)'; ctx.lineWidth = 1.4; const sp = el * 9;
      for (let i = 0; i < 2; i++) { const r = rx * (.85 - i * .3); ctx.beginPath(); ctx.ellipse(0, gy, r, r * .3, 0, sp + i * 2, sp + i * 2 + 2.2); ctx.stroke(); } }
    const s = 1 - ease(Math.min(1, q * 1.1)); ctx.translate(0, gy); ctx.scale(s * (.7 + .3 * Math.cos(q * 9)), s); ctx.translate(0, -gy);
  }
}
// on the body itself (drawn with it, so a cut half keeps its share): the Storm's char and embers, the Nacre's shards
function pearlDeathMarks(e, a, el, t) {
  if (FLASH) return;
  if (e.pcur === 'storm' && !TINT) {
    const ga = ctx.globalAlpha; TINT = '#1E1418'; ctx.globalAlpha = ga * .62 * Math.min(1, el / .25);
    try { CREATURES[e.def.draw](e, a); } finally { TINT = null; ctx.globalAlpha = ga; }
    if (!LITE) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const fl = .5 + .5 * Math.sin(t * (5 + i) + i * 2); ctx.fillStyle = `rgba(255,${150 + i * 30},80,${(.35 + .4 * fl) * (e.corpse ? .6 : 1)})`; circle((i - 1) * e.hw * .45, -e.hh * (.35 + .18 * (i % 2)), 1.6); ctx.fill(); }
      ctx.restore(); }
  }
  if (e.pspk) for (const s of e.pspk) { // splinters of nacre standing out of it
    const x = s.x * e.hw, y = -s.y * e.hh, ca = Math.cos(s.a), sa = Math.sin(s.a), l = s.l, w = 2.2;
    ctx.fillStyle = C('#F6E2EC'); ctx.beginPath(); ctx.moveTo(x - sa * w, y + ca * w); ctx.lineTo(x + ca * l, y + sa * l); ctx.lineTo(x + sa * w, y - ca * w); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C('#8A5A6A'); ctx.lineWidth = .8; ctx.stroke();
    if (!TINT) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ca * l * .8, y + sa * l * .8); ctx.stroke(); }
  }
}
const pdHash = (s, k) => { const v = Math.sin(s * 91.3 + k * 12.9898) * 43758.5; return v - Math.floor(v); };
// the Spire's lance: a spiralled nacre horn, its point buried in the body, its butt standing out toward the thrower
function pearlLance(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w0 = 2.2, w1 = 4.2;
  ctx.beginPath(); ctx.moveTo(x0 + nx * w0, y0 + ny * w0); ctx.lineTo(x1 + nx * w1, y1 + ny * w1); ctx.lineTo(x1 - nx * w1, y1 - ny * w1); ctx.lineTo(x0 - nx * w0, y0 - ny * w0); ctx.closePath();
  if (LITE || FLASH || TINT) ctx.fillStyle = C('#F2EAF0'); else { const g = ctx.createLinearGradient(x0 + nx * 4, y0 + ny * 4, x0 - nx * 4, y0 - ny * 4); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#EADCEA'); g.addColorStop(1, '#B8A8C8'); ctx.fillStyle = g; }
  ctx.fill(); ctx.strokeStyle = C('#4A3A50'); ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = C('rgba(120,96,130,.7)'); ctx.lineWidth = .8; ctx.beginPath();
  for (let i = 1; i < 7; i++) { const f = i / 7, w = lerp(w0, w1, f), cx = x0 + dx * f, cy = y0 + dy * f; ctx.moveTo(cx + nx * w, cy + ny * w); ctx.lineTo(cx - nx * w + dx / L * 3, cy - ny * w + dy / L * 3); } ctx.stroke(); // the spiral
  ctx.fillStyle = C('#E8B848'); ctx.beginPath(); const cx = x0 + dx * .88, cy = y0 + dy * .88; ell(cx, cy, 3.4, 3.4); ctx.fill(); ctx.strokeStyle = C('#6A4A18'); ctx.lineWidth = .8; ctx.stroke(); // a gold collar near the butt
}
function drawPearlDeath(e, el, dl, a, draw) {
  const hop = e.def.move === 'hop', d = Math.sign(dl || 1);
  if (e.death === 'plcrush') { // punted by the moon: caved in where it struck, tumbling away down the street, and left flattened
    const sq = Math.min(1, el / .06), k = ease(Math.min(1, el / .9)), b = Math.min(1, el / .55), bounce = Math.abs(Math.sin(Math.PI * b * 2)) * 16 * (1 - b);
    ctx.translate(0, -bounce);
    if (hop) ctx.scale(lerp(1, 1.5, sq), lerp(1, .45, sq));
    else { ctx.scale(1 + .16 * sq, 1 - .3 * sq); const cy = -e.hh * .5; ctx.translate(0, (e.hh * .5 - e.hw * .8) * k); ctx.translate(0, cy); ctx.rotate(d * (TAU + 1.5) * k); ctx.translate(0, -cy); }
    FLASH = el < .05; draw(); FLASH = false;
    if (!TINT) { // the dent the moon left: a round hollow, its lower rim catching the light, cracks running out of it
      const x = -d * e.hw * .5, y = -e.hh * .55, R = clamp(Math.min(e.hw, e.hh * .6) * .5, 4, 15);
      ctx.save(); ctx.globalCompositeOperation = 'source-atop';
      if (LITE) ctx.fillStyle = 'rgba(20,12,24,.4)'; else { const g = ctx.createRadialGradient(x + d * R * .3, y - R * .3, R * .1, x, y, R); g.addColorStop(0, 'rgba(20,12,24,.6)'); g.addColorStop(.75, 'rgba(20,12,24,.32)'); g.addColorStop(1, 'rgba(20,12,24,0)'); ctx.fillStyle = g; }
      circle(x, y, R); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, R * .8, .4, Math.PI - .4); ctx.stroke();
      ctx.strokeStyle = 'rgba(30,20,35,.7)'; ctx.beginPath(); for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + .4; ctx.moveTo(x + Math.cos(an) * R * .9, y + Math.sin(an) * R * .9); ctx.lineTo(x + Math.cos(an + .2) * R * 1.5, y + Math.sin(an + .2) * R * 1.5); } ctx.stroke();
      ctx.restore();
    }
  } else if (e.death === 'plshatter') { // sealed in a pearl shell that cracks, then bursts into nacre-coated pieces that stay where they fall
    const T0 = .62;
    if (el < T0) {
      const c = Math.min(1, el / .4);
      if (el > .42) ctx.translate(Math.sin(el * 90) * 1.2, 0);
      FLASH = el < .05; draw(); FLASH = false;
      if (!TINT) { const ga = ctx.globalAlpha; TINT = '#F4ECF6'; ctx.globalAlpha = ga * .72 * c; try { CREATURES[e.def.draw](e, a); } finally { TINT = null; ctx.globalAlpha = ga; } }
      const rx = e.hw * 1.25 + 6, ry = e.hh * .62 + 6, cy = -e.hh * .5;
      ctx.save(); ctx.globalAlpha *= c;
      if (!LITE) { const g = ctx.createLinearGradient(-rx, cy - ry, rx, cy + ry); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.5, 'rgba(246,194,212,.18)'); g.addColorStop(1, 'rgba(191,240,228,.28)'); ctx.fillStyle = g; ell(0, cy, rx, ry); ctx.fill(); }
      ctx.strokeStyle = 'rgba(255,248,240,.9)'; ctx.lineWidth = 1.6; ell(0, cy, rx, ry); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, cy, rx * .8, ry * .85, 0, 3.6, 4.6); ctx.stroke(); // its shine
      if (el > .42) { const q = Math.min(1, (el - .42) / .18); ctx.strokeStyle = 'rgba(70,50,80,.85)'; ctx.lineWidth = 1.1; ctx.beginPath(); // the cracks run in across it
        for (let i = 0; i < 5; i++) { const an = pdHash(e.deadAt || 1, i) * TAU; let px = Math.cos(an) * rx, py = cy + Math.sin(an) * ry; ctx.moveTo(px, py);
          for (let j = 1; j <= 3; j++) { const f = j / 3 * q * .8; px = Math.cos(an) * rx * (1 - f) + (pdHash(i, j) - .5) * 8; py = cy + Math.sin(an) * ry * (1 - f) + (pdHash(j, i) - .5) * 6; ctx.lineTo(px, py); } }
        ctx.stroke(); }
      ctx.restore();
    } else {
      const u = el - T0, G = 900, body = C((MAT_COL[e.def.mat] || MAT_COL.fur)[0]);
      for (const s of e.pshards || []) {
        const z0 = s.y * e.hh, tl = (s.vz + Math.sqrt(s.vz * s.vz + 2 * G * z0)) / G, tt = Math.min(u, tl), down = u >= tl;
        const r = s.r * (e.hw + e.hh) * .5, x = s.x * e.hw + s.vx * tt, y = -(z0 + s.vz * tt - .5 * G * tt * tt);
        ctx.save(); ctx.translate(x, Math.min(0, y) - (down ? r * .3 : 0)); ctx.rotate(s.a + s.w * tt); if (down) ctx.scale(1, .55);
        ctx.beginPath(); for (let i = 0; i < s.n; i++) { const an = i * TAU / s.n + pdHash(s.s, i) * .9, rr = r * (.7 + .5 * pdHash(s.s, i + 9)); ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath();
        ctx.fillStyle = s.body ? body : C('#F2E8F2'); ctx.fill(); ctx.strokeStyle = C('#4A3A50'); ctx.lineWidth = .9; ctx.stroke();
        if (!TINT && !FLASH) { ctx.strokeStyle = s.body ? 'rgba(246,230,255,.85)' : 'rgba(191,240,228,.9)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-r * .5, -r * .3); ctx.lineTo(r * .4, -r * .5); ctx.stroke(); } // its nacre coat
        ctx.restore();
      }
    }
  } else if (e.death === 'plpin') { // run through by the spire: thrown back, pinned to the floor, light pouring out of the wound
    const u = Math.min(1, el / .4), k = ease(u), lift = Math.sin(Math.PI * u) * 22, ang = hop ? 0 : d * 1.45 * k;
    ctx.translate(0, -lift); ctx.rotate(ang);
    FLASH = el < .05; draw(); FLASH = false;
    ctx.save(); ctx.translate(0, -e.hh * (hop ? .45 : .55)); ctx.rotate(-ang); // (the wound, in the floor's own frame)
    if (el > .3 && el < 1.5 && !TINT) { const q = el < .5 ? (el - .3) / .2 : Math.max(0, 1 - (el - .5) / 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,244,210,${.4 * q})`;
      for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * .45 + Math.sin(el * 3 + i) * .06, l = (16 + 9 * (i % 2)) * (.6 + .4 * q); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an - .09) * l, Math.sin(an - .09) * l); ctx.lineTo(Math.cos(an + .09) * l, Math.sin(an + .09) * l); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = `rgba(255,250,235,${.8 * q})`; circle(0, 0, 3); ctx.fill(); ctx.restore(); }
    const la = .95, L = 40 + e.hw * .3; pearlLance(d * Math.cos(la) * 5, Math.sin(la) * 5, -d * Math.cos(la) * L, -Math.sin(la) * L);
    ctx.restore();
  } else { // plspeck: the bare speck dissolves it into motes of nacre, and a burn is left on the ground where it stood
    const u = Math.min(1, el / 1.1);
    if (u < 1) { const ga = ctx.globalAlpha, fade = Math.pow(1 - u, 2); ctx.save(); ctx.globalAlpha = ga * fade; ctx.translate(0, -u * 6); ctx.scale(1 - .25 * u, 1 + .12 * u);
      FLASH = el < .05; draw(); FLASH = false;
      if (!TINT) { TINT = '#F6EEF8'; ctx.globalAlpha = ga * Math.sqrt(1 - u) * Math.min(1, u * 2.5) * .9; try { CREATURES[e.def.draw](e, a); } finally { TINT = null; } }
      ctx.restore(); }
    if (el > .5 && !FLASH && !TINT) { // where it stood, a burn on the ground that stays: charred black at the heart, scorched brown at the rim, a ragged edge
      const g0 = Math.min(1, (el - .5) / .5), rx = (e.hw * 1.15 + 8) * (.6 + .4 * g0), ry = rx * .3, sd = e.deadAt || 1;
      ctx.save(); ctx.globalAlpha *= g0;
      ctx.fillStyle = 'rgba(70,44,28,.35)'; ctx.beginPath(); for (let i = 0; i < 14; i++) { const an = i * TAU / 14, rr = 1.05 + .22 * (pdHash(sd, i) - .5); ctx.lineTo(Math.cos(an) * rx * rr, Math.sin(an) * ry * rr); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(22,14,12,.75)'; ctx.beginPath(); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + .2, rr = .72 + .26 * (pdHash(i, sd) - .5); ctx.lineTo(Math.cos(an) * rx * rr, Math.sin(an) * ry * rr); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(8,4,6,.55)'; ell(rx * .06, 0, rx * .38, ry * .4); ctx.fill();
      for (let i = 0; i < 5; i++) { const an = pdHash(sd, i + 20) * TAU, rr = .8 + .35 * pdHash(i + 3, sd); ctx.fillStyle = 'rgba(22,14,12,.45)'; ell(Math.cos(an) * rx * rr, Math.sin(an) * ry * rr, 2 + 2.5 * pdHash(sd, i + 40), 1 + pdHash(i, 7)); ctx.fill(); } // the spatters thrown out of it
      const hot = Math.max(0, 1 - (el - .9) / 2.2); // still hot for a breath: embers glowing in the char, cooling out
      if (hot > 0 && !LITE) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const an = pdHash(sd, i + 60) * TAU, rr = .55 * pdHash(i + 9, sd); ctx.fillStyle = `rgba(255,${130 + 60 * (i % 2)},70,${.55 * hot * (.6 + .4 * Math.sin(el * 9 + i))})`; ell(Math.cos(an) * rx * rr, Math.sin(an) * ry * rr, 1.6, .9); ctx.fill(); } }
      ctx.restore(); }
  }
}
function drawLoot(k, t) {
  if (k.kind === 'weapon') { drawWeaponPickup(k, t); return; }
  if (k.kind === 'power') { drawPowerLoot(k, t); return; }
  if (k.kind === 'arrow') { drawArrowLoot(k, t); return; }
  if (k.kind === 'gear') { drawGearLoot(k, t); return; }
  if (k.kind === 'bigheal') { // the great heart: a deep crimson heart in a gilded frame, bigger and slower in its bob, a glint running over it
    const x = k.x, y = k.y - k.z - 14 - Math.sin(t * 3.4 + k.x) * 4, s = 1 + .06 * Math.sin(t * 5 + k.x), hp = (r) => { ctx.beginPath(); ctx.moveTo(0, r); ctx.bezierCurveTo(-r * 1.7, -r * .3, -r * .8, -r * 1.55, 0, -r * .6); ctx.bezierCurveTo(r * .8, -r * 1.55, r * 1.7, -r * .3, 0, r); ctx.closePath(); };
    shadow(k.x, k.y, 9);
    onMain(() => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; softDab(x, y - 1, 16, '255,200,110', .16 + .06 * Math.sin(t * 4 + k.x)); ctx.restore(); });
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    hp(11.5); ctx.fillStyle = C('#8A5A1C'); ctx.fill(); outline(1.6); // the gilded frame: dark gold under, bright foil over
    hp(10.4); ctx.fillStyle = C('#E8B848'); ctx.fill();
    hp(8.2); ctx.fillStyle = C('#B01830'); ctx.fill(); ctx.strokeStyle = C('#5A3010'); ctx.lineWidth = .8; ctx.stroke(); // the heart itself, deep crimson
    if (!FLASH && !TINT) {
      ctx.save(); hp(8.2); ctx.clip();
      ctx.fillStyle = '#6E0A1C'; ctx.beginPath(); ctx.ellipse(-4, 3, 7, 6, .4, 0, TAU); ctx.fill(); // its shaded side
      ctx.fillStyle = '#E8485A'; ctx.beginPath(); ctx.ellipse(3.4, -4.4, 2.8, 1.8, -.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFE0E4'; ctx.beginPath(); ctx.ellipse(3.8, -4.8, 1.1, .7, -.5, 0, TAU); ctx.fill(); // its gloss
      const g = (t * .7 + k.x * .01) % 1.6 - .3; ctx.fillStyle = 'rgba(255,246,220,.45)'; ctx.beginPath(); ctx.moveTo(-12 + g * 24, -12); ctx.lineTo(-8 + g * 24, -12); ctx.lineTo(-14 + g * 24, 12); ctx.lineTo(-18 + g * 24, 12); ctx.fill(); // a glint sweeping over it
      ctx.restore();
      ctx.fillStyle = '#FFF2C0'; for (const [px, py] of [[-6.4, -6.6], [6.4, -6.6], [0, 8.2]]) { ctx.beginPath(); ctx.arc(px, py, .9, 0, TAU); ctx.fill(); } // studs on the frame
    }
    ctx.restore();
    return;
  }
  const x = k.x, y = k.y - k.z - 6 - Math.sin(t * 6 + k.x) * 2;
  shadow(k.x, k.y, 5);
  if (k.kind === 'shard') {
    ctx.fillStyle = '#7EC2B0'; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fill(); outline(1.5);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - 1, y - 3, 1.5, 3);
  } else if (k.kind === 'sigil') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3) * .2);
    rrect(-6, -8, 12, 16, 2); ctx.fillStyle = '#C8607A'; ctx.fill(); outline(1.5);
    ctx.fillStyle = '#EED48A'; ctx.beginPath(); for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * TAU / 5; ctx.lineTo(Math.cos(an) * 4, Math.sin(an) * 4); ctx.lineTo(Math.cos(an + TAU / 10) * 1.8, Math.sin(an + TAU / 10) * 1.8); } ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#7EC2B0'; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.bezierCurveTo(x - 10, y - 2, x - 5, y - 9, x, y - 4); ctx.bezierCurveTo(x + 5, y - 9, x + 10, y - 2, x, y + 6); ctx.fill(); outline(1.5);
  }
}
function drawStag(s, t) {
  ctx.save(); ctx.translate(s.x, s.y); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, -40, 4, 0, -40, 70); g.addColorStop(0, 'rgba(191,245,255,.8)'); g.addColorStop(1, 'rgba(111,211,255,0)');
  ctx.fillStyle = g; circle(0, -40, 70); ctx.fill();
  ctx.strokeStyle = '#E6FBFF'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const ph = t * 24;
  [[-22, 0], [-14, 2], [14, 0], [22, 2]].forEach(([x, p]) => { ctx.beginPath(); ctx.moveTo(x, -34); ctx.lineTo(x + Math.sin(ph + p) * 12, 0); ctx.stroke(); });
  ctx.fillStyle = '#BFF5FF'; ell(0, -42, 30, 14); ctx.fill(); ell(30, -60, 9, 12, .5); ctx.fill();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(28, -70); ctx.lineTo(20, -96); ctx.lineTo(10, -104); ctx.moveTo(22, -88); ctx.lineTo(34, -100); ctx.moveTo(32, -70); ctx.lineTo(44, -92); ctx.lineTo(56, -96); ctx.stroke();
  ctx.restore();
}
let CROWD = false; // (set each frame in drawScene: enough foes on screen to draw them lighter)
function drawScene(t) {
  ctx.save();
  if (shakeMag > 0) ctx.translate(rand(-1, 1) * shakeMag + shakeDir * shakeMag * .4, rand(-1, 1) * shakeMag * .6);
  if (zoom > 0) { const px = P.x - camX, py = P.y - 40; ctx.translate(px, py); ctx.scale(1 + zoom, 1 + zoom); ctx.translate(-px, -py); }
  zoneViewTurn();
  drawWorld(stage.theme, camX, t);
  drawBossRoom(t);
  ctx.translate(-camX, 0);
  // resting debris lies flat on the floor under everything
  for (const c of craters) drawCrater(c);
  for (const p of parts) if (p.rest) drawPart(p);
  for (const h of hazards) if (h.kind !== 'beam') drawHazard(h, t);
  for (const e of enemies) if (e.boss && e.state === 'wind' && e.plan !== 'roar') drawTell(e, t);
  // every figure is painted into the ink layer; this box (generous, so swings and debris fit) is where the ink work happens
  const boxes = [], box = (x, y, z, hw, hh, low = 12) => boxes.push([x - hw, y - z - hh, x + hw, y + low]);
  box(P.x, P.y, P.z, 160, 170, 64); // (deep enough below his feet for a great sword's point carried low)
  // the fallen (and the falling) get a box sized to the body: a boss lying on its side, or cut in two and thrown, reaches far
  // past a fixed box, and was cut off at its edge wherever the prince's own box did not happen to reach
  const fallen = (c) => { const R = Math.max(110, (Math.max(c.hw || 0, c.hh || 0) * 1.7 + 80 + (c.def.tail || 0)) * (c.champ ? 1.3 : 1)); box(c.x, c.y - (c.z || 0) + R * .5, 0, R, R * 1.5); }; // (a boss's hw and hh already carry its size)
  for (const e of enemies) { const s = e.boss ? e.size : 1; box(e.x, e.y, e.z, (e.hw + 110 + (e.def.tail || 0)) * s, (e.hh + (e.boss ? 140 : 90)) * s); if (e.dead) fallen(e); } // (a boss gets headroom: Old Mossback's grove stood above the box and had its crown cut flat)
  const onView = (c) => { const R = Math.max(110, Math.max(c.hw || 0, c.hh || 0) * 1.7 + 80 + (c.def.tail || 0)); return c.x + R > camX && c.x - R < camX + VW; }; // (the fallen left behind off the edge of the view are neither boxed nor painted)
  for (const c of corpses) if (onView(c) && !corpseSettled(c)) fallen(c); // (settled bodies are not inked again: they carry their own line)
  for (const p of props) box(p.x, p.y, 0, 60, 100);
  for (const k of loot) box(k.x, k.y, k.z || 0, 40, 50);
  for (const p of projs) box(p.x, p.y, p.z || 0, 50, 50);
  for (const s of stags) box(s.x, s.y, 0, 90, 130);
  mechBoxes(box); secretBoxes(box);
  corpses.forEach((c, i) => { if (!onView(c) || !corpseSettled(c)) return; c.fade = corpses.length >= 30 && i < 3 ? .5 : 1; drawCorpse(c, t, CROWD && !c.boss); }); // (straight onto the page, under the ink layer)
  inkBegin(boxes);
  corpses.forEach((c, i) => { if (!onView(c) || corpseSettled(c)) return; c.fade = corpses.length >= 30 && i < 3 ? .5 : 1; drawCorpse(c, t, CROWD && !c.boss); });
  const list = [];
  for (const p of props) list.push([p.y, () => { FLASH = p.flash > 0; drawPod(p, t); FLASH = false; }]);
  for (const k of loot) list.push([k.y, () => drawLoot(k, t)]);
  // a crowd: with many foes on screen they leave out their finest shading (LITE), which keeps a big fight smooth on a phone
  { let n = 0; for (const e of enemies) if (!e.dead && e.x > camX - 40 && e.x < camX + VW + 40) n++; CROWD = PAINT_LITE || n >= (CROWD ? 5 : 7); } // (in the lighter paint, always)
  for (const e of enemies) list.push([e.type === 'w5reflect' && !e.dead && Math.abs(e.x - P.x) < 46 && Math.abs(e.y - P.y) < 26 ? Math.min(e.y, P.y - .2) : e.y, () => { LITE = CROWD && !e.boss; try { drawEnemy(e, t); } finally { LITE = false; } }]); // (the Reflection, close by him, is always drawn behind him: it wears his shape and would hide him)
  // afterimages are light, not ink, so they are painted straight onto the page
  for (const g of ghosts) list.push([g.y - .1, () => onMain(() => { // light afterimages glow; shadow ones are dark doubles of him
    g.pose.noCloak = 1; // (afterimages leave the cloak out: its dark mass, many times over, would only smear the trail)
    if (g.dark) { TINT = '#2A1840'; drawPlayerAt(g.x, g.y, g.z, g.facing, g.pose, g.a * .75); TINT = null; }
    else if (g.gold) { ctx.globalCompositeOperation = 'lighter'; TINT = '#E8B850'; drawPlayerAt(g.x, g.y, g.z, g.facing, g.pose, g.a * .55); TINT = null; } // a learned move's gold afterimages
    else { ctx.globalCompositeOperation = 'lighter'; drawPlayerAt(g.x, g.y, g.z, g.facing, g.pose, g.a * .6); }
  })]);
  if (mirrorT > 0 && TL('mirror') >= 3) list.push([P.y - .06, () => onMain(() => { ctx.globalCompositeOperation = 'lighter'; drawPlayerAt(P.x + P.facing * 34, P.y - 6, P.z, -P.facing, playerPose(), .45); })]);
  if (mirrorT > 0) list.push([P.y - .05, () => onMain(() => { ctx.globalCompositeOperation = 'lighter'; drawPlayerAt(P.x - P.facing * 34, P.y - 6, P.z, P.facing, playerPose(), .55); })]);
  list.push([P.y + .1, () => {
    shadow(P.x, P.y, 13 * Math.max(.5, 1 - P.z / 220));
    const off = P.inv > 0 && !['dodge', 'down', 'dead'].includes(P.state) && Math.floor(t * 18) % 2; // (hit, he flickers: dimmed, never gone, so he is never lost among foes who wear his face)
    const blink = (P.state === 'dodge' && P.dk === 'side' ? Math.max(.1, Math.abs(1 - P.t / (P.dodgeDur || .34) - .5) * 2) : 1) * (off ? .4 : 1); // stepping through Shadow, he is barely there mid-step
    const pose = blendPose(Object.assign(playerPose(), { live: 1 })); // eased from last frame's pose (moves.js)
    if (P.specialT > 0) drawLearnedRim(pose);
    drawPlayerAt(P.x, P.y, P.z, P.facing, pose, blink);
    hatchActor(P.x, P.y - P.z, 13, 50);
  }]);
  list.push([P.y + .15, () => onMain(() => { drawGearAura(t); drawPowerAura(t); drawAimLine(); })]);
  for (const p of projs) list.push([p.y, () => drawProj(p, t)]);
  for (const s of stags) list.push([s.y + .2, () => { ctx.save(); if (s.dir < 0) { ctx.translate(s.x * 2, 0); ctx.scale(-1, 1); } drawStag(s, t); ctx.restore(); }]);
  mechList(list, t); secretList(list, t);
  list.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
  inkEnd(t);
  drawGearAura(t, true); // an enchanted piece's motes circle in front of him as well as behind
  for (const c of craters) if (c.t < 1.8) drawCraterDust(c);
  for (const p of parts) if (!p.rest) drawPart(p);
  for (const h of hazards) if (h.kind === 'beam') drawHazard(h, t);
  for (const f of fx) drawFx(f);
  ctx.textAlign = 'center';
  for (const n of nums) {
    const k = n.t / n.max, pop = 1 + Math.max(0, (k - .82) / .18) * .45;
    ctx.globalAlpha = Math.min(1, n.t * 3);
    ctx.font = `700 ${Math.round(n.size * pop)}px Cinzel, Georgia, serif`;
    ctx.lineWidth = n.size < 13 ? 3 : 4; ctx.strokeStyle = OUT; ctx.strokeText(n.txt, n.x, n.y - n.z);
    ctx.fillStyle = n.col; ctx.fillText(n.txt, n.x, n.y - n.z);
    if (n.icon === 'guard') { // the guard's remaining diamonds beside the number
      const sz = Math.round(n.size * pop), d = sz * .3; let gx = n.x + ctx.measureText(n.txt).width / 2 + sz * .4 + d; const gy = n.y - n.z - sz * .35;
      for (let i = 0; i < (n.pips || 1); i++, gx += d * 2.3) { ctx.beginPath(); ctx.moveTo(gx, gy - d * 1.3); ctx.lineTo(gx + d, gy); ctx.lineTo(gx, gy + d * 1.3); ctx.lineTo(gx - d, gy); ctx.closePath(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = '#EED48A'; ctx.fill(); }
    }
    if (n.icon === 'shield') { // a small grey heater shield beside the number: the blow was turned aside (alone, when nothing got through)
      const sz = Math.round(n.size * pop), sx = n.txt ? n.x + ctx.measureText(n.txt).width / 2 + sz * .45 : n.x - sz * .31, sy = n.y - n.z - sz * .72, w = sz * .62, h = sz * .78;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + w, sy); ctx.lineTo(sx + w, sy + h * .45); ctx.quadraticCurveTo(sx + w, sy + h * .85, sx + w / 2, sy + h); ctx.quadraticCurveTo(sx, sy + h * .85, sx, sy + h * .45); ctx.closePath();
      ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = '#B8B2A6'; ctx.fill();
      ctx.strokeStyle = '#E8E2D6'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx + w / 2, sy + h * .12); ctx.lineTo(sx + w / 2, sy + h * .82); ctx.moveTo(sx + w * .18, sy + h * .32); ctx.lineTo(sx + w * .82, sy + h * .32); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  gradeFrame(stage.theme);
  if (save.cycle > 0) { // a new cycle of the road: the same worlds, but under night, moonlit and colder, darker with each cycle
    const k = Math.min(1, .75 + .12 * save.cycle);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(78,84,150,${.55 * k})`; ctx.fillRect(0, Y_OFF, VW, VIEW_H);
    ctx.globalCompositeOperation = 'screen'; const mg = ctx.createRadialGradient(VW * .78, Y_OFF + 30, 4, VW * .78, Y_OFF + 30, VW * .6);
    mg.addColorStop(0, `rgba(170,190,255,${.22 * k})`); mg.addColorStop(1, 'rgba(170,190,255,0)'); ctx.fillStyle = mg; ctx.fillRect(0, Y_OFF, VW, VIEW_H); ctx.restore();
  }
  if (boss && !boss.dead) { // the boss arena is lit in the boss's own color
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = ({ mossback: 'rgba(120,170,80,.35)', colossus: 'rgba(230,120,60,.35)', wyrm: 'rgba(150,90,220,.4)', tyiga: 'rgba(150,60,150,.32)' }[boss.def.draw] || 'rgba(0,0,0,0)'); ctx.fillRect(0, Y_OFF, VW, VIEW_H); ctx.restore();
  }
  if (stillT > 0) { ctx.fillStyle = 'rgba(111,180,255,.14)'; ctx.fillRect(0, Y_OFF, VW, VIEW_H); }
  if (flashT > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(.7, flashT * 4)})`; ctx.fillRect(0, Y_OFF, VW, VIEW_H); }
  if (hurtFlash > 0) {
    const g = ctx.createRadialGradient(VW / 2, Y_OFF + VIEW_H / 2, VIEW_H * .35, VW / 2, Y_OFF + VIEW_H / 2, VW * .7);
    g.addColorStop(0, 'rgba(255,60,90,0)'); g.addColorStop(1, `rgba(255,60,90,${hurtFlash * 1.6})`);
    ctx.fillStyle = g; ctx.fillRect(0, Y_OFF, VW, VIEW_H);
  }
  if (slowmo > 0) { ctx.fillStyle = `rgba(255,220,140,${Math.min(.12, slowmo * .1)})`; ctx.fillRect(0, Y_OFF, VW, VIEW_H); }
  if (zoneTrans) drawZoneTrans(t);
  paperFrame();
}
// ---------- the hammer's mark on the floor (craters: world.js makeCrater) ----------
// painted straight onto the floor under every figure: a shallow dent (its far inner wall in shadow, its near inner wall
// and far rim catching the light), and by the floor: cracks with pale edges and chips of rubble; a ring of thrown-up dirt;
// rings rippling out over the dream's floor. It stays, as the fallen do, with whatever pooled in it from the body.
function drawCrater(c) {
  if (c.x < camX - 140 || c.x > camX + VW + 140) return;
  const t = c.t, A = Math.min(1, (c.max - t) / 1.6) * (c.kind === 'ripple' ? .55 : 1), s = .55 + .45 * ease(t / .09), x = c.x, y = c.y, rx = c.r * s, ry = rx * .36, lite = !CROWD;
  if (A <= 0) return;
  ctx.save();
  const rim = (k, dy = 0) => { ctx.beginPath(); c.rim.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](x + px * rx * k, y + py * rx * k + dy)); ctx.closePath(); };
  const arc = (top, k, dy) => { ctx.beginPath(); let on = false; for (let i = 0; i <= 16; i++) { const [px, py] = c.rim[i % 16], up = py < 0 || (top ? i % 16 === 0 || i % 16 === 8 : false); // (the far half of the rim, or the near half)
    if (up === top) { ctx[on ? 'lineTo' : 'moveTo'](x + px * rx * k, y + py * rx * k + dy); on = true; } else on = false; } };
  // the floor pressed down round it, then the dent: its floor, the shadow under its far wall, the light on its near wall
  ctx.globalAlpha = A * .16; ctx.fillStyle = c.dark; rim(1.18, .5); ctx.fill();
  ctx.globalAlpha = A * (c.wet ? .6 : .4); rim(1); ctx.fill();
  ctx.save(); rim(1); ctx.clip();
  ctx.globalAlpha = A * .62; ctx.fillStyle = c.deep; ell(x, y - ry * .85, rx * 1.15, ry); ctx.fill();
  ctx.globalAlpha = A * .32; ctx.fillStyle = c.lite; ell(x + rx * .12, y + ry * 1.05, rx * .8, ry * .55); ctx.fill();
  if (c.stain) { // what pooled in it from the body smashed in: settling in as the body flattens
    const g = ease(Math.min(1, t / .6)), h = (n) => { const v = Math.sin(c.sd + n * 7.31) * 43758.5; return v - Math.floor(v); };
    if (c.stain === 'grit') { ctx.globalAlpha = A * .9; ctx.fillStyle = c.scol; ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = h(i) * TAU, d = h(i + 9) * .75, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, r = (1 + h(i + 18) * 1.8) * g; ctx.moveTo(px - r, py + r * .4); ctx.lineTo(px, py - r * .7); ctx.lineTo(px + r, py + r * .3); ctx.closePath(); } ctx.fill(); } // chips of what it was made of
    else { const col = c.stain === 'blood' ? '#5A0A12' : c.stain === 'oil' ? '#0C0A10' : shade(c.scol, -.25), pr = rx * .62 * g;
      ctx.globalAlpha = A * (c.stain === 'ooze' ? .72 : .8); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + rx * .04, y + ry * .25, pr, pr * .36, 0, 0, TAU); ctx.fill(); // pooled in the bottom of the dent
      for (let i = 0; i < 5; i++) { const a = h(i + 30) * TAU, d = .35 + h(i + 31) * .4, r = pr * (.18 + h(i + 32) * .16); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * pr * d * 1.1, y + ry * .25 + Math.sin(a) * pr * d * .4, r, r * .4, 0, 0, TAU); ctx.fill(); } // lobes, so it is no clean oval
      if (c.stain === 'oil') { ctx.globalAlpha = A * .5; ctx.lineWidth = .8; ctx.strokeStyle = 'rgba(150,120,230,1)'; ctx.beginPath(); ctx.ellipse(x, y + ry * .2, pr * .6, pr * .2, 0, 3.4, 4.5); ctx.stroke(); ctx.strokeStyle = 'rgba(110,200,190,1)'; ctx.beginPath(); ctx.ellipse(x, y + ry * .2, pr * .6, pr * .2, 0, 4.5, 5.6); ctx.stroke(); } // a rainbow sheen
      else if (c.stain === 'ooze' || c.stain === 'blood') { ctx.globalAlpha = A * (c.stain === 'ooze' ? .5 : .3); ctx.fillStyle = c.stain === 'ooze' ? shade(c.scol, .5) : '#C03040'; ctx.beginPath(); ctx.ellipse(x - pr * .25, y + ry * .12, pr * .28, pr * .07, 0, 0, TAU); ctx.fill(); } } // a wet glint
  }
  if (c.wet) { ctx.globalAlpha = A * .45; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x + rx * .1, y + ry * .1, rx * .55, ry * .45, 0, .4, 1.5); ctx.stroke(); } // a wet sheen on mud
  ctx.restore();
  if (c.kind === 'crack' || c.kind === 'ripple') { // the rim: lit along its far edge, a dark line along its near one
    ctx.lineJoin = 'round'; ctx.globalAlpha = A * .75; ctx.strokeStyle = c.lite; ctx.lineWidth = 1.5; arc(true, 1.02, -.7); ctx.stroke();
    ctx.globalAlpha = A * .55; ctx.strokeStyle = c.deep; ctx.lineWidth = 1.1; arc(false, 1, 0); ctx.stroke();
  }
  if (c.kind === 'crack') { // the cracks run out as the floor gives
    const g = ease(t / .14), path = (dx, dy, upto) => { ctx.beginPath(); for (const pts of c.cracks) { const n = upto ? Math.min(upto, pts.length) : pts.length; ctx.moveTo(x + pts[0][0] * s + dx, y + pts[0][1] * s + dy); for (let k = 1; k < n; k++) ctx.lineTo(x + (pts[0][0] + (pts[k][0] - pts[0][0]) * g) * s + dx, y + (pts[0][1] + (pts[k][1] - pts[0][1]) * g) * s + dy); } };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (lite) { ctx.globalAlpha = A * .55; ctx.strokeStyle = c.lite; ctx.lineWidth = 1; path(.4, 1.1); ctx.stroke(); } // the pale lip on each crack's lit side
    ctx.globalAlpha = A * .85; ctx.strokeStyle = c.deep; ctx.lineWidth = 1.2; path(0, 0); ctx.stroke();
    if (c.stain === 'blood' || c.stain === 'oil') { ctx.globalAlpha = A * .7 * ease(Math.min(1, t / 1.2)); ctx.strokeStyle = c.stain === 'blood' ? '#6A0C14' : '#0C0A10'; ctx.lineWidth = 1.6; path(0, 0, 2); ctx.stroke(); } // seeping a little way into the cracks
    ctx.lineWidth = 2.2; path(0, 0, 2); ctx.stroke(); // (wider where it leaves the dent)
    if (lite && c.chips.length) { ctx.globalAlpha = A; ctx.fillStyle = c.dark; ctx.beginPath(); for (const [cx, cy, r, an] of c.chips) { ctx.moveTo(x + cx - r, y + cy + .6); ctx.lineTo(x + cx + Math.cos(an) * r * .4, y + cy - r * .7 + .6); ctx.lineTo(x + cx + r, y + cy + .6); ctx.lineTo(x + cx, y + cy + r * .5 + .6); } ctx.fill();
      ctx.fillStyle = c.lite; ctx.beginPath(); for (const [cx, cy, r, an] of c.chips) { ctx.moveTo(x + cx - r * .8, y + cy); ctx.lineTo(x + cx + Math.cos(an) * r * .4, y + cy - r * .7); ctx.lineTo(x + cx + r * .7, y + cy - .2); ctx.lineTo(x + cx, y + cy + r * .1); } ctx.fill(); }
  } else if (c.kind === 'soft' || c.kind === 'silt') { // the dirt (or silt) it pushed out, heaped round the rim: shadowed clods, lit on top
    const g = .5 + .5 * ease(t / .2);
    ctx.globalAlpha = A * .8; ctx.fillStyle = c.kind === 'silt' ? c.lite : c.clod; ctx.beginPath(); for (const [cx, cy, r] of c.clods) { ctx.moveTo(x + cx * s + r * g, y + cy * s + 1); ctx.ellipse(x + cx * s, y + cy * s + 1, r * g, r * g * .5, 0, 0, TAU); } ctx.fill();
    if (lite) { ctx.globalAlpha = A * .6; ctx.fillStyle = c.lite; ctx.beginPath(); for (const [cx, cy, r] of c.clods) { ctx.moveTo(x + cx * s + r * g * .6 + .6, y + cy * s - .4); ctx.ellipse(x + cx * s + .6, y + cy * s - .4, r * g * .6, r * g * .26, 0, 0, TAU); } ctx.fill(); }
  }
  if (c.kind === 'ripple') for (let i = 0; i < 4; i++) { // the dream floor is not solid: rings go out over it as over water
    const k = (t - i * .3) / 1.6; if (k <= 0 || k >= 1) continue;
    const R = c.r * (.9 + ease(k) * 2.6), q = (1 - k) * (1 - k);
    ctx.globalAlpha = q * .7; ctx.strokeStyle = c.lite; ctx.lineWidth = .8 + 2.2 * q; ctx.beginPath(); ctx.ellipse(x, y - .8, R, R * .36, 0, 0, TAU); ctx.stroke();
    ctx.globalAlpha = q * .45; ctx.strokeStyle = c.deep; ctx.lineWidth = .8 + q; ctx.beginPath(); ctx.ellipse(x, y + 1.2, R * .98, R * .35, 0, .15, Math.PI - .15); ctx.stroke();
  }
  ctx.restore();
}
// the dust thrown out along the ground as it lands (over the figures, as the debris is): a ring of puffs bursting outward;
// under the sea, a slower, bigger cloud of silt that rises and hangs
function drawCraterDust(c) {
  if (c.kind === 'ripple' || c.x < camX - 140 || c.x > camX + VW + 140) return;
  const silt = c.kind === 'silt', D = silt ? 1.8 : .75, k = c.t / D; if (k >= 1) return;
  const n = CROWD ? 6 : 10, e = ease(k), sc = c.r / 40;
  ctx.save(); ctx.fillStyle = c.dust;
  for (let pass = 0; pass < 2; pass++) {
    ctx.globalAlpha = (1 - k) * (silt ? .45 : .55) * (pass ? .7 : 1); ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = i / n * TAU + c.sd + pass * .3, d = c.r * (pass ? .55 : .8) + c.r * (silt ? .9 : 1.4) * e * (pass ? .7 : 1), r = (3 + (silt ? 14 : 9) * e) * sc * (pass ? 1.2 : 1);
      const px = c.x + Math.cos(a) * d, py = c.y + Math.sin(a) * d * .36 - (silt ? 22 : 7) * e - (pass ? r * .5 : 0); ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); }
    ctx.fill();
  }
  ctx.restore();
}
function drawPart(p) {
  const a = p.rest ? Math.min(1, p.life / .6) : Math.min(1, p.life / Math.min(.3, p.max));
  ctx.globalAlpha = a; ctx.fillStyle = p.col;
  const x = p.x, y = p.y - p.z, s = p.size;
  switch (p.shape) {
    case 'blob': if (p.flat) { ell(x, p.y, s * 1.4, s * .45); } else circle(x, y, s); ctx.fill(); break;
    case 'streak': ctx.strokeStyle = p.col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - p.vx * .03, y + p.vz * .03); ctx.stroke(); break;
    case 'bolt': ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.fillRect(-s / 2, -s / 2, s, s); ctx.fillStyle = '#5A4A3A'; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); break;
    case 'shard': ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.beginPath(); ctx.moveTo(0, -s * 1.3); ctx.lineTo(s * .6, 0); ctx.lineTo(0, s * 1.3); ctx.lineTo(-s * .6, 0); ctx.closePath(); ctx.fill(); ctx.restore(); break;
    case 'chunk': ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); rrect(-s / 2, -s / 2, s, s * .8, 1.5); ctx.fill(); ctx.restore(); break;
    case 'tuft': ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ell(0, 0, s, s * .4); ctx.fill(); ctx.restore(); break;
    case 'gear': { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.scale(1, .45 + .55 * Math.abs(Math.cos(p.rot * .6))); // a little cog, tumbling
      ctx.fillRect(-s, -s * .26, s * 2, s * .52); ctx.fillRect(-s * .26, -s, s * .52, s * 2); ctx.rotate(.785); ctx.fillRect(-s, -s * .26, s * 2, s * .52); ctx.fillRect(-s * .26, -s, s * .52, s * 2);
      circle(0, 0, s * .74); ctx.fill(); ctx.fillStyle = '#2A2630'; circle(0, 0, s * .28); ctx.fill(); ctx.restore(); break; }
    case 'plate': { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.scale(1, .3 + .7 * Math.abs(Math.cos(p.rot * .8))); // a bent shard of plate, flashing as it turns
      ctx.beginPath(); ctx.moveTo(-s, -s * .45); ctx.lineTo(s * .7, -s * .7); ctx.lineTo(s, s * .35); ctx.lineTo(-s * .5, s * .6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(30,20,30,.6)'; ctx.lineWidth = .7; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-s * .8, -s * .42); ctx.lineTo(s * .6, -s * .62); ctx.stroke(); ctx.restore(); break; }
    case 'glass': { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.scale(1, .35 + .65 * Math.abs(Math.cos(p.rot * .9))); // a sliver of glass with a glint along it
      ctx.globalAlpha = a * .85; ctx.beginPath(); ctx.moveTo(-s * .5, -s * 1.3); ctx.lineTo(s * .7, s * .2); ctx.lineTo(-s * .2, s * 1.1); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(-s * .5, -s * 1.3); ctx.lineTo(s * .7, s * .2); ctx.stroke(); ctx.restore(); break; }
    case 'chip': { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); // a stone chip or pebble: its shadowed underside, then its lit top
      ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * .4, -s * .7); ctx.lineTo(s * .6, -s * .6); ctx.lineTo(s, s * .2); ctx.lineTo(s * .1, s * .7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(20,12,20,.32)'; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, s * .2); ctx.lineTo(s * .1, s * .7); ctx.closePath(); ctx.fill(); ctx.restore(); break; }
    case 'puff': circle(x, y, s * (1.6 - p.life / p.max)); ctx.fill(); break;
    default: ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.fillRect(-s / 2, -s * .15, s, s * .3); ctx.fillRect(-s * .15, -s / 2, s * .3, s); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function drawFx(f) {
  const k = f.t / f.max;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, k * 1.5);
  if (f.kind === 'slash') {
    ctx.translate(f.x, f.y - f.z); ctx.rotate(f.ang);
    const len = f.size * (1.6 - k * .6);
    ctx.fillStyle = f.col; ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, -3 * k - 1); ctx.lineTo(len, 0); ctx.lineTo(0, 3 * k + 1); ctx.closePath(); ctx.fill();
    ctx.rotate(1.2); ctx.beginPath(); ctx.moveTo(-len * .6, 0); ctx.lineTo(0, -2 * k - .5); ctx.lineTo(len * .6, 0); ctx.lineTo(0, 2 * k + .5); ctx.closePath(); ctx.fill();
  } else if (f.kind === 'crit') { // a starburst of light on a critical hit
    ctx.translate(f.x, f.y - f.z); const r = f.r * (1.3 - k * .5);
    ctx.fillStyle = 'rgba(255,200,120,.95)';
    for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(r * (i % 2 ? .6 : 1), 0); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.95)'; circle(0, 0, 6 * k + 2); ctx.fill();
  } else if (f.kind === 'bolt') { // forked lightning between two enemies
    const r = mulberry(Math.floor(f.seed * 1000 + f.t * 60));
    ctx.strokeStyle = f.col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(f.x, f.y - f.z);
    for (let i = 1; i < 8; i++) { const q = i / 8; ctx.lineTo(lerp(f.x, f.x2, q) + (r() - .5) * 18, lerp(f.y - f.z, f.y2 - f.z2, q) + (r() - .5) * 18); }
    ctx.lineTo(f.x2, f.y2 - f.z2); ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1; ctx.stroke();
  } else if (f.kind === 'speed') { // speed lines streaming off a dash
    ctx.strokeStyle = 'rgba(220,210,255,.9)'; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const y = f.y - f.z + (i - 1.5) * 9, l = 30 + i % 2 * 18, x0 = f.x - f.dir * (14 + i * 7 + (1 - k) * 30); ctx.lineWidth = 1.5 + (i % 2); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - f.dir * l * k, y); ctx.stroke(); }
  } else if (f.kind === 'nova') { // a boss's close-range burst, in its own style
    const r = f.r * (1.25 - k * .5);
    ctx.strokeStyle = f.col; ctx.lineWidth = 3 + k * 6; ell(f.x, f.y, r, r / 2.2); ctx.stroke();
    ctx.fillStyle = f.col;
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU + f.seed, px = f.x + Math.cos(a) * r * .9, py = f.y + Math.sin(a) * r * .9 / 2.2, h = (f.style === 'bramble' ? 34 : f.style === 'coil' ? 26 : 20) * k;
      if (f.style === 'bramble') { ctx.beginPath(); ctx.moveTo(px - 5, py); ctx.lineTo(px + Math.cos(a) * 6, py - h); ctx.lineTo(px + 5, py); ctx.closePath(); ctx.fill(); } // thorns erupting
      else if (f.style === 'vent') { circle(px, py - h * .6, 6 + (1 - k) * 12); ctx.fill(); } // gouts of steam
      else { ctx.beginPath(); ctx.moveTo(px, py - h); ctx.lineTo(px + 5, py - h * .5); ctx.lineTo(px, py); ctx.lineTo(px - 5, py - h * .5); ctx.closePath(); ctx.fill(); } // crystal shards
    }
  } else if (f.kind === 'gild') { drawGild(f);
  } else if (f.kind === 'ring') {
    const r = f.r * (1.2 - k);
    ctx.strokeStyle = f.col; ctx.lineWidth = 2 + k * 5;
    if (f.flat) ell(f.x, f.y, r, r * .32); else circle(f.x, f.y - f.z, r);
    ctx.stroke();
  }
  ctx.restore();
}
function drawProj(p, t) {
  if (p.arrow) { drawArrowProj(p); return; }
  if (p.tornado) { drawTornado(p, t); return; }
  const x = p.x, y = p.y - p.z;
  if (p.wv && window.drawWaveVar) { drawWaveVar(p, t); return; } // (cursed and purified waves: wavevar.js)
  if (p.quake) { // the hammer's fault line: shards of rock bursting up in a running crack
    ctx.strokeStyle = '#2A1B2C'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - Math.sign(p.vx) * 60, p.y); for (let i = 0; i <= 6; i++) ctx.lineTo(x - Math.sign(p.vx) * (60 - i * 10), p.y + (i % 2 ? 3 : -2)); ctx.stroke();
    for (let i = 0; i < 4; i++) { const sx = x - Math.sign(p.vx) * i * 12, h = (22 - i * 5) * (1 + .2 * Math.sin(t * 30 + i)); ctx.fillStyle = i % 2 ? '#8A7458' : '#B89A6E'; ctx.beginPath(); ctx.moveTo(sx - 7, p.y); ctx.lineTo(sx - 1, p.y - h); ctx.lineTo(sx + 2, p.y - h * .7); ctx.lineTo(sx + 7, p.y); ctx.closePath(); ctx.fill(); outline(1.2); }
    return;
  }
  if (p.drill && window.drawDrill) { drawDrill(p, t); return; } // (in its three forms: staffproj.js)
  if (p.drill) { // the Piercing Gale: a spinning cone of wind driven on down the street at chest height, its point leading
    const d = Math.sign(p.vx) || 1, a = Math.min(1, p.life / ((p.max || .5) * .4)), tt = performance.now() / 1000;
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(10, 0, 2, 0, 0, 44); g.addColorStop(0, `rgba(240,246,255,${.55 * a})`); g.addColorStop(1, 'rgba(200,220,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-6, 0, 46, 18, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) { const ph = tt * 26 + i * Math.PI / 3; ctx.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '190,215,255'},${(.75 * a).toFixed(3)})`; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let j = 0; j <= 12; j++) { const q = j / 12, X = 22 - q * 70, R = 2 + q * 15, Y = Math.sin(ph + q * 7) * R; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); }
    ctx.strokeStyle = `rgba(255,255,255,${(.9 * a).toFixed(3)})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-30, 0); ctx.stroke();
    for (let i = 0; i < 3; i++) { const k = (tt * 3 + i / 3) % 1; ctx.strokeStyle = `rgba(220,232,255,${(a * (1 - k) * .8).toFixed(3)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(10 - k * 60, 0, 3 + k * 4, 6 + k * 14, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore(); return;
  }
  if (p.ground) { // a shockwave tearing along the floor: jump it
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const g = ctx.createRadialGradient(x - Math.sign(p.vx) * i * 10, p.y, 2, x - Math.sign(p.vx) * i * 10, p.y, 26 - i * 5); g.addColorStop(0, 'rgba(255,230,170,.8)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ell(x - Math.sign(p.vx) * i * 10, p.y - 8, 26 - i * 5, 16 - i * 3); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#8A7458'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 10 + i * 6, p.y); ctx.lineTo(x - 7 + i * 6, p.y - 10 - (i % 2) * 6); ctx.lineTo(x - 4 + i * 6, p.y); ctx.fill(); }
    return;
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (p.wave) { // a crescent of shadow running down the street: dark at its heart, violet light along its edge, echoes trailing behind
    const d = Math.sign(p.vx) || 1, a = Math.min(1, p.life * 2), tt = performance.now() / 1000;
    const cres = (ox, s) => { ctx.beginPath(); ctx.moveTo(x + ox - d * 10 * s, y); ctx.quadraticCurveTo(x + ox + d * 26 * s, y - 40 * s, x + ox + d * 6 * s, y - 82 * s); ctx.quadraticCurveTo(x + ox + d * 8 * s, y - 38 * s, x + ox - d * 22 * s, y); ctx.closePath(); };
    ctx.save(); ctx.globalAlpha = a;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fg = ctx.createRadialGradient(x, y, 2, x, y, 46); fg.addColorStop(0, 'rgba(184,156,255,.45)'); fg.addColorStop(1, 'rgba(184,156,255,0)'); ctx.fillStyle = fg; ell(x, y, 46, 12); ctx.fill(); ctx.restore(); // light on the floor
    for (let i = 3; i >= 1; i--) { ctx.globalAlpha = a * (.18 * (4 - i)); cres(-d * 16 * i, 1 - i * .12); ctx.fillStyle = '#4A2E7A'; ctx.fill(); } // echoes
    ctx.globalAlpha = a; cres(0, 1);
    const g = ctx.createLinearGradient(x - d * 20, 0, x + d * 20, 0); g.addColorStop(0, 'rgba(20,10,40,.95)'); g.addColorStop(.7, '#3A2266'); g.addColorStop(1, '#B89CFF');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#1A0E2A'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(230,220,255,.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - d * 8, y - 2); ctx.quadraticCurveTo(x + d * 24, y - 40, x + d * 6, y - 80); ctx.stroke(); ctx.restore(); // the bright cutting edge
    for (let i = 0; i < 4; i++) { const k = (tt * 1.6 + i / 4) % 1; ctx.globalAlpha = a * (1 - k) * .7; ctx.fillStyle = '#7A5AB8'; ell(x - d * (6 + i * 5), y - 20 - k * 60, 3 + k * 4, 2 + k * 3); ctx.fill(); } // wisps of shadow rising off it
    ctx.restore();
  } else if (p.fire) { // a ball of the wyrm's fire: a white-hot heart in a roiling orange flame, its tail licking back along its flight
    shadow(p.x, p.y, 8); const d = Math.atan2(p.vy || 0, p.vx || 1), fl = Math.sin(t * 30 + p.x * .1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(d);
    for (let i = 3; i >= 0; i--) { const r = 15 - i * 3, g = ctx.createRadialGradient(-i * 6, 0, 1, -i * 6, 0, r); g.addColorStop(0, i ? 'rgba(255,170,70,.55)' : 'rgba(255,250,220,1)'); g.addColorStop(.5, 'rgba(255,110,40,.5)'); g.addColorStop(1, 'rgba(160,30,10,0)'); ctx.fillStyle = g; ell(-i * 7, fl * i * .8, r * (1 + i * .25), r * .7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,200,110,.5)'; for (let i = 0; i < 3; i++) { const a = t * 18 + i * 2.1; ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(-10, Math.sin(a) * 8, -24 - i * 4, Math.sin(a + 1) * 6); ctx.quadraticCurveTo(-10, Math.sin(a) * 3, 4, 0); ctx.fill(); } // flame tongues
    ctx.restore();
  } else {
    shadow(p.x, p.y, 6);
    const g = ctx.createRadialGradient(x, y, 1, x, y, 12); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.4, p.col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; circle(x, y, 12); ctx.fill();
  }
  ctx.restore();
}
function drawIcon(canvas, id, scale) { // weapon card portraits
  // (drawn first onto a scratch canvas twice the card's size, so nothing that reaches past the card's edge, like a long
  // cursed blade, is cut off; then fitted (shrunk only if it must be) and centred on the card)
  const W = canvas.width, Hh = canvas.height, tmp = document.createElement('canvas'); tmp.width = W * 2; tmp.height = Hh * 2;
  const g = tmp.getContext('2d'), old = ctx; ctx = g;
  const s = W / 64 * (scale || 1);
  g.setTransform(s, 0, 0, s, W / 2, Hh / 2);
  // the weapon on its own, laid diagonally across the card
  const tier = id === 'fists' ? 1 : Math.min(id === 'rapier' ? 8 : 7, save.wl[id]);
  if (id === 'arrow') { ctx.translate(34, 30); ctx.rotate(-.75); ctx.scale(1.5, 1.5); drawArrowShape(arrowLv(), 24); }
  else if (id === 'fists') { // a gauntleted fist, knuckles forward
    ctx.translate(32, 33); ctx.rotate(-.25);
    ctx.fillStyle = C('#3A3A46'); rrect(-15, 2, 14, 15, 3); ctx.fill(); outline(1.2); // the cuff
    ctx.fillStyle = C('#B8BECC'); ctx.fillRect(-15, 6, 14, 2);
    ctx.fillStyle = C('#2A2830'); rrect(-6, -12, 22, 20, 6); ctx.fill(); outline(1.4); // the fist
    ctx.strokeStyle = C('#14101A'); ctx.lineWidth = 1.2; ctx.beginPath(); for (const y of [-6.5, -1.5, 3.5]) { ctx.moveTo(8, y); ctx.lineTo(15, y); } ctx.stroke(); // fingers
    ctx.fillStyle = C('#8E96A8'); for (const y of [-9.5, -4.5, .5, 5]) { rrect(13, y, 4, 3.6, 1.2); ctx.fill(); } // steel knuckles
    ctx.fillStyle = C('#2A2830'); rrect(-4, -15, 11, 7, 3); ctx.fill(); outline(1.2); // the thumb
  }
  else { const mid = { hammer: 30, staff: 15, sword: 40, rapier: 38 }[id] || 30, sc = { hammer: .95, staff: .62, sword: .72, rapier: .78 }[id] || .8; ctx.translate(32, 32); ctx.rotate(-.8); ctx.scale(sc, sc); ctx.translate(-mid, 0); drawWeapon(id, { tier, noHand: 1 }); }
  ctx = old;
  fitArt(tmp, canvas);
  paintCard(canvas, s * .7);
}
// lay what was drawn on the scratch canvas onto the card: shrunk only if it would not fit (with a small margin), and centred
function fitArt(src, canvas) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height, sw = src.width, sh = src.height;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  let d; try { d = src.getContext('2d').getImageData(0, 0, sw, sh).data; } catch (e) { g.drawImage(src, -w / 2, -h / 2); return; }
  let x0 = sw, y0 = sh, x1 = -1, y1 = -1;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (d[(y * sw + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.min(1, w * .94 / bw, h * .94 / bh);
  g.drawImage(src, x0, y0, bw, bh, (w - bw * k) / 2, (h - bh * k) / 2, bw * k, bh * k);
}
// slide what was drawn on a card so the middle of its drawn shape sits in the middle of the card (each weapon is a
// different shape, and grows with its level, so no fixed offset centres them all)
function centerArt(canvas) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height; if (!w || !h) return;
  let d; try { d = g.getImageData(0, 0, w, h).data; } catch (e) { return; }
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return;
  const dx = Math.round((w - (x0 + x1 + 1)) / 2), dy = Math.round((h - (y0 + y1 + 1)) / 2); if (!dx && !dy) return;
  const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; tmp.getContext('2d').drawImage(canvas, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.drawImage(tmp, dx, dy); g.restore();
}

function drawHazard(h, t) {
  if (HAZARD_FX[h.kind]) { HAZARD_FX[h.kind].draw(h, t); return; }
  const k = 1 - Math.max(0, h.t) / h.max;
  if (h.kind === 'ring') { // a shockwave ring rolling across the floor
    if (h.delay > 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,220,160,.85)'; ctx.lineWidth = 7; ell(h.x, h.y, h.r, h.r * .3); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ell(h.x, h.y, h.r, h.r * .3); ctx.stroke(); ctx.restore(); return;
  }
  if (h.kind === 'mine') { // a brass mine with a blinking light; it lands, arms, then waits for you
    if (h.done) return;
    const z = Math.max(0, h.drop) / .45 * 120;
    shadow(h.x, h.y, 9);
    rrect(h.x - 9, h.y - z - 8, 18, 8, 4); ctx.fillStyle = '#8A6A3A'; ctx.fill(); outline(1.4);
    const on = h.arm > 0 ? Math.sin(t * 10) > 0 : Math.sin(t * 26) > 0;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = h.arm > 0 ? 'rgba(255,210,120,.9)' : on ? 'rgba(255,80,60,1)' : 'rgba(255,80,60,.3)'; circle(h.x, h.y - z - 9, 3); ctx.fill();
    if (h.arm <= 0) { ctx.strokeStyle = 'rgba(255,90,70,.35)'; ctx.lineWidth = 1.5; ell(h.x, h.y, 36, 12); ctx.stroke(); }
    ctx.restore(); return;
  }
  if (h.kind === 'wall') { // a sweeping wall of crystal with one way through
    ctx.save();
    for (let y = FLOOR_TOP + 6; y <= FLOOR_BOT; y += 9) {
      if (Math.abs(y - h.gapY) < 20) continue;
      const hgt = 70 + Math.sin(y * .7) * 12;
      ctx.beginPath(); ctx.moveTo(h.x - 7, y); ctx.lineTo(h.x + 2, y - hgt); ctx.lineTo(h.x + 8, y); ctx.closePath();
      ctx.fillStyle = h.wait > 0 ? 'rgba(216,160,232,.35)' : 'rgba(216,160,232,.85)'; ctx.fill(); if (h.wait <= 0) outline(1.2);
    }
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${.25 + .2 * Math.sin(t * 12)})`; ell(h.x, h.gapY, 18, 8); ctx.fill();
    ctx.restore(); return;
  }
  if (h.kind === 'beam') {
    const y = h.y - 22, x0 = camX - 20, w = VW + 40;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (!h.fired) { // warning: a flickering line along your lane
      ctx.globalAlpha = .35 + .35 * Math.sin(t * 40); ctx.fillStyle = `rgba(${h.col},.9)`; ctx.fillRect(x0, y - 1, w, 2);
      ctx.globalAlpha = .25 * k; ctx.fillStyle = `rgba(${h.col},.6)`; ctx.fillRect(x0, y - 10, w, 20);
    } else {
      const f = Math.max(0, h.t) / .35;
      const g = ctx.createLinearGradient(0, y - 18, 0, y + 18); g.addColorStop(0, `rgba(${h.col},0)`); g.addColorStop(.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, `rgba(${h.col},0)`);
      ctx.globalAlpha = f; ctx.fillStyle = g; ctx.fillRect(x0, y - 18, w, 36);
    }
    ctx.restore(); return;
  }
  if (h.t > 0) { // the glowing mark on the floor fills up before it strikes
    ctx.strokeStyle = `rgba(${h.col},.9)`; ctx.lineWidth = 2; ell(h.x, h.y, h.r, h.r * .32); ctx.stroke();
    ctx.fillStyle = `rgba(${h.col},${.15 + .25 * k})`; ell(h.x, h.y, h.r * k, h.r * .32 * k); ctx.fill();
    if (h.kind === 'fall' && h.t < .4) { // something plummets onto the mark
      const z = h.t / .4 * 300;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, h.y - z - 60, 0, h.y - z); g.addColorStop(0, `rgba(${h.col},0)`); g.addColorStop(1, 'rgba(255,255,255,.95)');
      ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(h.x, h.y - z - 60); ctx.lineTo(h.x, h.y - z); ctx.stroke(); ctx.restore();
      if (h.fire) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const g = ctx.createRadialGradient(h.x, h.y - z - i * 12, 1, h.x, h.y - z - i * 12, 16 - i * 3); g.addColorStop(0, i ? 'rgba(255,150,60,.5)' : 'rgba(255,245,210,1)'); g.addColorStop(1, 'rgba(200,40,10,0)'); ctx.fillStyle = g; circle(h.x, h.y - z - i * 12, 16 - i * 3); ctx.fill(); } ctx.restore(); } // a falling meteor of fire
      else { ctx.fillStyle = `rgb(${h.col})`; circle(h.x, h.y - z, 7); ctx.fill(); outline(1.5); }
    }
  } else if (h.kind === 'spike') { // spikes burst out of the ground
    const up = Math.min(1, -h.t / .07), fade = 1 + h.t / .4;
    ctx.save(); ctx.globalAlpha = Math.max(0, fade);
    for (let i = -2; i <= 2; i++) {
      const sx = h.x + i * h.r * .38, sh = (46 - Math.abs(i) * 10) * up;
      ctx.beginPath(); ctx.moveTo(sx - 7, h.y + Math.abs(i) * 2); ctx.lineTo(sx + i * 2, h.y - sh); ctx.lineTo(sx + 7, h.y + Math.abs(i) * 2); ctx.closePath();
      ctx.fillStyle = `rgb(${h.col})`; ctx.fill(); outline(1.4);
    }
    ctx.restore();
  }
}

// a boss shows where its attack will land: a red zone that fills as the wind-up runs out
function drawTell(e, t) {
  const k = 1 - e.t / e.windMax, a = .12 + .3 * k + .1 * Math.sin(t * 20), p = e.plan, f = e.facing;
  ctx.save();
  ctx.fillStyle = `rgba(230,70,70,${a})`; ctx.strokeStyle = `rgba(255,120,110,${.5 + .4 * k})`; ctx.lineWidth = 2;
  if (TELL_FX[p]) { TELL_FX[p](e, t, k); ctx.restore(); return; }
  if (p === 'bite' || p === 'swing') {
    const len = e.def.reach + e.hw, x0 = f > 0 ? e.x : e.x - len;
    rrect(x0, e.y - 20, len, 40, 18); ctx.fill(); ctx.stroke();
  } else if (p === 'sweep') {
    ell(e.x, e.y, e.def.reach + e.hw, (e.def.reach + e.hw) * .3); ctx.fill(); ctx.stroke();
  } else if (p === 'roll' || p === 'charge') {
    const x1 = f > 0 ? camX + VW : camX, x0 = e.x;
    ctx.fillRect(Math.min(x0, x1), e.y - 16, Math.abs(x1 - x0), 32);
    for (let i = 1; i < 6; i++) { const ax = x0 + f * (i * 70 + (t * 160) % 70); ctx.beginPath(); ctx.moveTo(ax, e.y - 10); ctx.lineTo(ax + f * 14, e.y); ctx.lineTo(ax, e.y + 10); ctx.stroke(); }
  } else if (p === 'slam' && e.tx !== undefined) {
    ell(e.tx, e.ty, 95, 30); ctx.fill(); ctx.stroke();
  } else if (p === 'quake') {
    for (let i = 1; i <= 3; i++) { ell(e.x, e.y, 60 * i * k, 18 * i * k); ctx.stroke(); }
  } else if (p === 'dive' && e.tx !== undefined) {
    ell(e.tx, e.ty, 70, 22); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(e.tx - 14, e.ty); ctx.lineTo(e.tx + 14, e.ty); ctx.moveTo(e.tx, e.ty - 6); ctx.lineTo(e.tx, e.ty + 6); ctx.stroke();
  } else if (p === 'magnet') {
    ctx.strokeStyle = `rgba(159,216,232,${.4 + .5 * k})`; for (let i = 0; i < 3; i++) { ell(e.x, e.y - e.hh * .5, 50 + i * 30 - (t * 60 % 30), (50 + i * 30 - (t * 60 % 30)) * .6); ctx.stroke(); }
  } else if (p === e.def.close) { // the close-range burst: get out of the ring or dodge through it
    const R = e.hw + 70; ell(e.x, e.y, R * (.4 + .6 * k), R * (.4 + .6 * k) / 2.2); ctx.fill(); ell(e.x, e.y, R, R / 2.2); ctx.stroke();
  } else if (p === 'groundwave') {
    const x1 = f > 0 ? camX + VW : camX; ctx.fillRect(Math.min(e.x, x1), e.y - 10, Math.abs(x1 - e.x), 20);
  }
  ctx.restore();
  // the boss itself glows with warning
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cy = e.y - e.z - e.hh * .55, g = ctx.createRadialGradient(e.x, cy, 10, e.x, cy, e.hh);
  g.addColorStop(0, `rgba(255,80,60,${.15 + .3 * k})`); g.addColorStop(1, 'rgba(255,80,60,0)');
  ctx.fillStyle = g; circle(e.x, cy, e.hh); ctx.fill(); ctx.restore();
}
