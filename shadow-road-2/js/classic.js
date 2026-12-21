'use strict';
// ---------- the Classic art set ----------
// Shadow Road's own art for level 1 (Bloomwild Vale), baked frame by frame from the original game by tools/bake_classic (art/classic/):
// the eight foes and Old Mossback as sprite atlases, and the three places as parallax layers. It stands in until the new art
// is supplied. Switch with ?art=classic / ?art=new or the toggle on the title screen (remembered). 'new' is the plain build:
// grey boxes and flat bands wherever art has not been supplied. Corwin is the same in both.
const CLASSIC = (() => {
  let want = (/[?&]art=(classic|new)/.exec(location.search) || [])[1];
  try { if (want) localStorage.setItem('sr2art', want); else want = localStorage.getItem('sr2art'); } catch (e) {}
  const active = want === 'classic';
  // world units per baked pixel (the foes were baked at 3 px a unit, the boss at 1.5), the idle loop's length in ms, and which clips are free-running loops
  const FOES = { slime: [1 / 3, 1050], boar: [1 / 3, 2090], wisp: [1 / 3, 1250], lantern: [1 / 3, 3140], bandit: [1 / 3, 2500], archer: [1 / 3, 2500], sentinel: [1 / 3, 2500], golem: [1 / 3, 3140], mossback: [1 / 1.5, 3930] };
  function apply() {
    for (const id in FOES) {
      const a = ART[id]; if (!a) continue;
      const [scale, idleMs] = FOES[id], hasWalk = !(EDEF[id].move === 'fly' || EDEF[id].move === 'hop');
      a.atlas = 'classic_' + id; a.dir = 'art/classic/'; a.scale = scale; a.classic = true;
      a.clips = { idle: { src: 'idle', ms: idleMs / 4, loop: 1 }, walk: hasWalk ? { src: 'walk', ms: 100, loop: 1 } : { src: 'idle', ms: idleMs / 4, loop: 1 } };
      if (EDEF[id].move === 'hop') a.clips.hop = { src: 'hop', ms: 90, loop: 1 };
      for (const c of a.need) if (!a.clips[c]) a.clips[c] = { src: c };
    }
  }
  // places: baked at 2 px a unit. layer speeds follow the original (far .15, mid .45, the street 1; the sky holds still)
  const bg = {};
  function load(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
  async function setZone(id) {
    if (!active) { BG.layers = []; return; }
    if (!bg[id]) bg[id] = Promise.all(['sky', 'far', 'mid', 'floor'].map((k) => load(`art/classic/bg/${id}_${k}.webp`)));
    const [sky, far, mid, floor] = await bg[id]; if (!zone || zone.id !== id) return;
    BG.layers = [[sky, 0], [far, .15], [mid, .45]].filter((l) => l[0]).map(([img, speed]) => ({ img, s: .5, y: 0, speed }));
    if (floor) BG.layers.push({ img: floor, s: .5, y: FLOOR_TOP, speed: 1, once: 1 });
  }
  if (active) apply();
  return { active, setZone, set(m) { try { localStorage.setItem('sr2art', m); } catch (e) {} const u = new URL(location.href); u.searchParams.set('art', m); location.href = u.toString(); } };
})();
