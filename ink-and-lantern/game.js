/* Ink & Lantern: climb the haunted mountain and relight its spirits with travel Japanese. */
(function () {
  const { WORDS, PHRASES, LINES } = DATA, E = ENGINE;
  const cv = document.getElementById('cv'), c = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const TAU = Math.PI * 2, W = 480, WALLS = [0, W];
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const info = id => WORDS[id] || LINES[id];

  /* ---------- the map: six places, walked from south to north ---------- */
  const ZONE = 900, WORLD_H = ZONE * 6 + 100;
  const base = i => WORLD_H - i * ZONE;          // southern edge of place i
  const gateY = i => base(i + 1) + 40;           // barrier at the northern end of place i
  const PLACES = ['Foothill Village', 'Ropeway Station', 'Spirit Market', 'Teahouse', 'Mountain Shrine', 'Summit Inn'];
  const PEOPLE = [
    { id: 'aoi', name: 'Lantern ghost', kind: 'obake', zone: 0, x: 150, up: 320 },
    { id: 'eki', name: 'Umbrella spirit', kind: 'karakasa', zone: 1, x: 340, up: 400 },
    { id: 'ken', name: 'Kappa merchant', kind: 'kappa', zone: 2, x: 150, up: 380 },
    { id: 'taro', name: 'Daruma cook', kind: 'daruma', zone: 3, x: 330, up: 390 },
    { id: 'hana', name: 'Shrine fox', kind: 'kitsune', zone: 4, x: 160, up: 380 },
    { id: 'yui', name: 'Tengu innkeeper', kind: 'tengu', zone: 5, x: 240, up: 420 }
  ].map(p => Object.assign(p, { y: base(p.zone) - p.up }));
  // [drawing, zone, x, distance north of the zone's southern edge]
  const SCENERY = [
    ['torii', 0, 240, 60], ['village', 0, 130, 560], ['tree', 0, 420, 420], ['tree', 0, 40, 650], ['tree', 0, 440, 750], ['stone', 0, 60, 300],
    ['ropeway', 1, 240, 640], ['stone', 1, 50, 200], ['stone', 1, 430, 200], ['pine', 1, 440, 520], ['pine', 1, 40, 420],
    ['stall', 2, 140, 450], ['stall', 2, 400, 560], ['bamboo', 2, 40, 650], ['bamboo', 2, 445, 300], ['stone', 2, 430, 760],
    ['teahouse', 3, 330, 460], ['bamboo', 3, 40, 300], ['bamboo', 3, 445, 700], ['stone', 3, 60, 620], ['tree', 3, 60, 450],
    ['torii', 4, 240, 640], ['shrine', 4, 410, 420], ['pine', 4, 40, 300], ['pine', 4, 440, 180], ['stone', 4, 60, 540],
    ['inn', 5, 240, 520], ['stone', 5, 80, 380], ['stone', 5, 400, 380], ['pine', 5, 60, 620], ['pine', 5, 420, 620]
  ].map(([k, z, x, up]) => ({ k, x, y: base(z) - up }));
  const BULK = { village: [[-55, 36, -30], [0, 36, -30], [55, 36, -30]], ropeway: [[-65, 36, -30], [0, 36, -30], [65, 36, -30]], stall: [[-50, 32, -22], [0, 32, -22], [50, 32, -22]], teahouse: [[-55, 36, -30], [0, 36, -30], [55, 36, -30]], inn: [[-60, 46, -50], [60, 46, -50]], shrine: [[0, 34, -18]], torii: [[-135, 12, -4], [135, 12, -4]], stone: [[0, 10, -4]], pine: [[0, 11, 0]], tree: [[0, 11, 0]], bamboo: [[0, 14, 0]] };
  const SOLIDS = SCENERY.flatMap(s => BULK[s.k].map(([dx, r, dy]) => ({ x: s.x + dx, y: s.y + dy, r, m: Infinity, vx: 0, vy: 0 })));
  const KIND = { can: { r: 10, m: 0.3, drag: 1.6 }, crate: { r: 17, m: 1.2, drag: 3 }, cone: { r: 13, m: 0.6, drag: 2.6 }, stool: { r: 14, m: 0.9, drag: 3 } };
  const LOOSE = [['cone', 0, 330, 210], ['cone', 0, 370, 230], ['crate', 0, 90, 480], ['cone', 1, 130, 220], ['can', 1, 300, 150], ['crate', 1, 420, 330],
    ['can', 2, 350, 340], ['can', 2, 385, 325], ['can', 2, 300, 300], ['crate', 2, 60, 250], ['crate', 2, 60, 290], ['stool', 3, 220, 380], ['stool', 3, 270, 360], ['stool', 3, 420, 360],
    ['can', 3, 90, 200], ['cone', 4, 320, 250], ['can', 4, 100, 450], ['crate', 4, 400, 100], ['cone', 5, 140, 260], ['cone', 5, 340, 260]];

  /* ---------- saved progress ---------- */
  const KEY = 'ink-and-lantern-mountain-v1';
  let save = { srs: {}, chapter: 0, xp: 0 };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage off */ }
  if (window.claude?.hot?.data?.save) save = window.claude.hot.data.save;
  window.claude?.hot?.snapshot?.(() => ({ save }));
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage off */ } };
  const tier = id => E.tier(save.srs[id]);
  const mark = (id, right) => { save.srs[id] = E.grade(save.srs[id] || E.fresh(), right, Date.now()); persist(); };
  const level = () => 1 + Math.floor(save.xp / 80);

  /* ---------- state ---------- */
  let G, view = { h: 800, scale: 1 };
  const input = { x: 0, y: 0, act: false, hop: false, bow: false };
  const keys = {};
  function reset() {
    G = {
      t: 0, shake: 0, running: false, paused: false, chapter: save.chapter, gate: 0,
      p: PHYS.body({ x: 240, y: base(0) - 130, r: 14, m: 3, face: 1, walk: 0, moving: false, hopCd: 0, actCd: 0, bowCd: 0, bow: 0 }),
      bag: PHYS.body({ x: 240, y: base(0) - 90, r: 13, m: 1.4, drag: 6 }),
      objs: LOOSE.map(([kind, z, x, up]) => PHYS.body(Object.assign({ kind, x, y: base(z) - up }, KIND[kind]))),
      crowd: [], coins: [], falling: [], balloons: [], calm: new Set(), stuck: [], tray: null, lanes: null, waits: [], fx: [], goal: null, canBow: false, camY: base(0) - 200
    };
  }
  const until = fn => new Promise(res => G.waits.push({ fn, res }));
  const wait = s => { const end = G.t + s; return until(() => G.t >= end); };
  const north = () => (G.gate < 5 ? gateY(G.gate) + 20 : base(6) + 300);

  /* ---------- screen text ---------- */
  function banner(html, clip) {
    $('banner').hidden = !html;
    $('goal').innerHTML = html || '';
    $('again').hidden = !clip;
    $('again').dataset.k = clip || '';
  }
  function bubble(title, kana, romaji, en) {
    $('talk').hidden = false;
    $('talk').innerHTML = `<b>${title}</b><span class="jp">${kana}</span>${romaji ? `<span>${romaji}</span>` : ''}${en ? `<em>${en}</em>` : ''}`;
  }
  async function say(who, id, opts = {}) {
    const w = info(id), person = PEOPLE.find(p => p.id === who);
    G.speaker = who;
    if (opts.hide) bubble(person.name, '♪ Listen…'); else bubble(person.name, w.kana, w.romaji, opts.en === false ? '' : w.en);
    SOUND.say(id);
    await wait(opts.secs || Math.max(2.3, w.kana.length * 0.2 + 1.2));
    $('talk').hidden = true;
    G.speaker = null;
  }
  async function tell(html, secs = 2.8) { banner(html); await wait(secs); banner(); }
  async function walkTo(x, y, label) {
    G.goal = { x, y };
    banner(label);
    await until(() => dist(G.p, G.goal) < 75);
    G.goal = null;
    banner();
  }
  const meet = (who, label) => { const p = PEOPLE.find(q => q.id === who); return walkTo(p.x, p.y + 55, label); };

  /* ---------- effects and rewards ---------- */
  function floatText(x, y, s, col, size = 22) { G.fx.push({ type: 'text', x, y, s, col, size, t: 0, life: 1.1 }); }
  function scraps(x, y, cols, n, force = 200) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = force * (0.3 + Math.random());
      G.fx.push({ type: 'scrap', t: 0, life: 1.4, col: cols[i % cols.length], b: PHYS.body({ x, y: y + 34, z: 34, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 120 + Math.random() * 280, spin: (Math.random() - 0.5) * 20, r: 3, drag: 4 }) });
    }
  }
  function xp(n) {
    const before = level();
    save.xp += n; persist();
    if (level() > before) { floatText(G.p.x, G.p.y - 90, 'LEVEL ' + level() + '!', ART.RED, 30); scraps(G.p.x, G.p.y - 40, [ART.GOLD, ART.RED, ART.CARD], 34, 260); }
  }
  function cheer(x, y, n = 8) { xp(n); scraps(x, y, [ART.CARD, ART.RED, ART.GOLD], 20); floatText(x, y - 30, 'せいかい!', ART.RED, 26); SOUND.thud('hit'); }
  function oops(x, y) { G.shake = 7; scraps(x, y, ['#b9ae9a', ART.INK], 10, 120); floatText(x, y - 30, 'もういちど', ART.BLUE, 20); SOUND.thud('bad'); }

  /* ---------- activities ---------- */
  function ring(n) {
    const p = G.p, cols = n === 4 ? 2 : Math.min(n, 3), rows = Math.ceil(n / cols);
    const cx = clamp(p.x, 190, 290);
    const lay = top => Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), col = i % cols;
      return { x: cx + (col - (inRow - 1) / 2) * 135, y: top + row * 95 + (col % 2) * 16, dx: 0, dy: 0, svx: 0, svy: 0 };
    });
    // cards must lie over open ground: you can walk to each one without a building in the way
    const open = q => q.y >= north() - 40 && !SOLIDS.some(o => [0, 48].some(d => Math.hypot(o.x - q.x, o.y - q.y - d) < o.r + 22));
    const ideal = Math.max(north() - 40, clamp(p.y - 135 - (rows - 1) * 95, G.camY - view.h / 2 + 190, G.camY + view.h / 2 - 270));
    for (let off = 0; off <= 360; off += 30) for (const top of [ideal + off, ideal - off]) {
      const spots = lay(top);
      if (spots.every(open)) return spots;
    }
    return lay(ideal);
  }
  // Lantern rims show the part of speech: gold particles, red endings, blue things, green expressions.
  const PARTICLES = ['wa', 'wo'], ENDINGS = ['doko', 'kudasai', 'ikura', 'nandesuka', 'iidesuka', 'hanasemasu', 'shiteimasu', 'onegai'];
  const THINGS = ['toire', 'eki', 'hoomu', 'kippu', 'hoteru', 'mizu', 'ocha', 'onigiri', 'raamen', 'kore', 'osusume', 'okaikei', 'shashin', 'eigo', 'yoyaku', 'mouichido'];
  const colorOf = id => (PARTICLES.includes(id) ? ART.GOLD : ENDINGS.includes(id) ? ART.RED : THINGS.includes(id) ? ART.BLUE : ART.GREEN);
  const jp = id => ({ ring: colorOf(id), label: WORDS[id].kana, sub: tier(id) < 2 ? WORDS[id].romaji : '' });
  const meaning = id => ({ label: (WORDS[id].icon ? WORDS[id].icon + ' ' : '') + WORDS[id].en, sub: '' });

  async function choose(items, answer, ask, clip) {
    const spots = ring(items.length);
    let solved = false, missed = false;
    G.balloons = items.map((it, i) => Object.assign({}, it, spots[i], { right: it.id === answer }));
    banner(ask, clip);
    if (clip) SOUND.say(clip);
    G.onHit = l => {
      if (l.right) { solved = true; if (!missed) mark(answer, true); cheer(l.x + l.dx, l.y + l.dy); G.balloons = G.balloons.filter(x => x !== l); }
      else {
        missed = true; mark(answer, false); oops(l.x, l.y);
        G.balloons = G.balloons.filter(x => x !== l);
        G.balloons.forEach(x => { if (x.right) x.glow = true; });
        if (clip) SOUND.say(clip);
      }
    };
    await until(() => solved);
    G.balloons = []; G.onHit = null; banner();
    await wait(0.6);
  }
  const hear = (id, pool, ask) => choose(E.options(id, pool, 3).map(i => Object.assign({ id: i }, meaning(i))), id, ask || '👂 What did you hear?', id);
  async function speak(id, pool, ask) {
    await choose(E.options(id, pool, 3).map(i => Object.assign({ id: i }, jp(i))), id, ask);
    SOUND.say(id);
    bubble('You', WORDS[id].kana, WORDS[id].romaji);
    await wait(1.9);
    $('talk').hidden = true;
  }

  async function learn(ids) {
    const fresh = ids.filter(i => !save.srs[i]);
    if (!fresh.length) return;
    const spots = ring(fresh.length);
    let got = 0;
    G.balloons = fresh.map((id, i) => Object.assign({ id, orb: true, ring: colorOf(id), label: WORDS[id].kana, sub: WORDS[id].romaji }, spots[i]));
    banner('✨ New word cards! Tap each one to hear it and keep it');
    G.onHit = l => {
      SOUND.say(l.id);
      bubble('New word', WORDS[l.id].kana, WORDS[l.id].romaji, WORDS[l.id].en);
      if (!l.dim) { got++; l.dim = true; mark(l.id, true); xp(3); scraps(l.x, l.y, [ART.GOLD], 12); }
    };
    await until(() => got === fresh.length);
    await wait(2);
    G.balloons = []; G.onHit = null; $('talk').hidden = true; banner();
  }

  async function build(id, extra = []) {
    const ph = PHRASES[id], pieces = E.shuffle([...ph.parts, ...extra.filter(x => !ph.parts.includes(x))]);
    const spots = ring(pieces.length);
    let at = 0, missed = false;
    const guide = !save.srs[id] || tier(id) === 0;
    G.balloons = pieces.map((w, i) => Object.assign({ id: w }, jp(w), spots[i]));
    const show = () => {
      banner(`💬 Say: <b>${ph.en}</b><span class="slots">${ph.parts.map((w, i) => `<i>${i < at ? WORDS[w].kana : '？'}</i>`).join('')}</span>`, guide ? id : '');
      G.balloons.forEach(l => { l.glow = (guide || missed) && l.id === ph.parts[at] && !l.dim; });
    };
    show();
    if (guide) SOUND.say(id);
    G.onHit = l => {
      if (l.dim) return;
      if (l.id === ph.parts[at]) { at++; l.dim = true; G.stuck.push({ id: l.id }); G.balloons = G.balloons.filter(x => x !== l); SOUND.say(l.id); scraps(l.x + l.dx, l.y + l.dy, [ART.GOLD, ART.CARD], 10); show(); }
      else { missed = true; oops(l.x, l.y); show(); }
    };
    await until(() => at === ph.parts.length);
    mark(id, !missed); xp(missed ? 6 : 15);
    G.balloons = []; G.onHit = null; G.stuck = [];
    banner();
    await wait(0.4);
    SOUND.say(id);
    G.fx.push({ type: 'brush', text: ph.parts.map(w => WORDS[w].kana).join(''), t: 0, life: 2.6 });
    bubble('You', ph.parts.map(w => WORDS[w].kana).join(' '), ph.parts.map(w => WORDS[w].romaji).join(' '), ph.en);
    await wait(2.8);
    $('talk').hidden = true;
  }

  // Three ticket gates: only the one you hear will open.
  const LANE = { hidari: 100, massugu: 240, migi: 380 };
  async function gates(rounds, ask) {
    let last = '';
    for (let i = 0; i < rounds; i++) {
      const id = E.shuffle(Object.keys(LANE).filter(d => d !== last))[0];
      last = id;
      // the gates, and the ground in front of them, stay clear of buildings
      const low = north() + 40, ideal = Math.max(G.p.y - 190, low);
      const clear = y => y >= low && !SOLIDS.some(o => o.x > 50 && o.x < 430 && o.y + o.r > y - 80 && o.y - o.r < y + 140);
      let y = ideal;
      for (let off = 30; off <= 600 && !clear(y); off += 30) y = clear(ideal + off) ? ideal + off : clear(ideal - off) ? ideal - off : ideal;
      G.lanes = { id, y, t: 0, time: Math.max(2.6, 4 - i * 0.35), open: false, help: i < 1 && tier(id) < 2 };
      banner(ask || '👂 Line up with the gate you hear!', id);
      SOUND.say(id);
      await until(() => G.lanes.t >= G.lanes.time);
      const right = Math.abs(G.p.x - LANE[id]) < 70;
      mark(id, right);
      if (right) { G.lanes.open = true; cheer(LANE[id], G.lanes.y - 20, 5); }
      else { oops(G.p.x, G.p.y - 40); PHYS.impulse(G.p, 0, 1, 900, 0); SOUND.say(id); i--; }
      await wait(1.1);
      G.lanes = null;
    }
    banner();
  }

  // Things tumble off the shelf. Be under the one that is named.
  async function catchItems(ids, rounds, ask) {
    let last = '';
    for (let i = 0; i < rounds; i++) {
      const want = E.shuffle(ids.filter(x => x !== last))[0];
      last = want;
      const xs = E.shuffle([100, 240, 380]), y = Math.max(G.p.y, north() + 30);
      G.falling = E.options(want, ids, 3).map((id, k) => ({ id, x: xs[k], y, z: 430 + k * 14, vz: 0, spin: 0, ang: 0 }));
      banner(ask || '👂 Catch what you hear!', want);
      SOUND.say(want);
      await until(() => G.falling.every(f => f.z <= 34));
      const got = G.falling.find(f => Math.abs(G.p.x - f.x) < 55 && Math.abs(G.p.y - f.y) < 70);
      if (got && got.id === want) { mark(want, true); cheer(got.x, got.y - 40, 6); }
      else { mark(want, false); oops(G.p.x, G.p.y - 40); SOUND.say(want); i--; }
      G.falling.forEach(f => scraps(f.x, f.y - 40, [ART.CARD, '#c9a15f'], 5, 90));
      G.falling = [];
      await wait(1.1);
    }
    banner();
  }

  // Push coins into the tray until it holds exactly the price you heard.
  const YEN = { hyaku: 100, nihyaku: 200, sanbyaku: 300, gohyaku: 500 };
  function dealCoins(y) {
    G.coins = [500, 100, 100, 100, 100, 100].map((value, i) => PHYS.body({ value, x: 80 + i * 64, y: y + 40 + (i % 2) * 34, z: 80 + i * 25, r: value === 500 ? 21 : 18, m: 0.5, drag: 3.2 }));
  }
  async function pay(id) {
    // lay the tray and coins on open ground, clear of buildings
    const clear = y => [...Array(6).keys()].map(i => ({ x: 80 + i * 64, y: y + 57 })).concat({ x: 240, y: y - 60 }, { x: 240, y: y + 120 })
      .every(q => !SOLIDS.some(o => Math.hypot(o.x - q.x, o.y - q.y) < o.r + 45));
    const ideal = Math.max(G.p.y - 120, north() + 70);
    let y = ideal;
    for (let off = 0; off <= 420 && !clear(y); off += 30) y = clear(ideal + off) ? ideal + off : Math.max(north() + 70, ideal - off);
    G.tray = { x: 240, y: y - 60, r: 58, total: 0, need: YEN[id], clip: id };
    dealCoins(y);
    banner('💴 Listen to the price. Push coins into the tray', id);
    SOUND.say(id);
    let slips = 0;
    await until(() => {
      const T = G.tray;
      for (const k of G.coins.slice()) if (k.z < 6 && Math.hypot(k.x - T.x, (k.y - T.y) * 1.4) < T.r - 8) {
        G.coins.splice(G.coins.indexOf(k), 1); T.total += k.value; SOUND.thud('hit'); floatText(T.x, T.y - 40, '¥' + T.total, ART.BLUE, 26);
      }
      if (T.total > T.need || (T.total < T.need && G.coins.reduce((n, k) => n + k.value, T.total) < T.need)) {
        slips++; mark(id, false); oops(T.x, T.y - 20); T.total = 0; dealCoins(y); SOUND.say(id);
      }
      return T.total === T.need;
    });
    if (!slips) mark(id, true);
    cheer(G.tray.x, G.tray.y - 20, 10);
    bubble('Price', WORDS[id].kana, WORDS[id].romaji, WORDS[id].en);
    await wait(2);
    $('talk').hidden = true; G.coins = []; G.tray = null; banner();
  }

  // Weave through people. A bow and すみません clears the way.
  async function crowd(n, x, y, label) {
    const from = G.p.y, span = from - y;
    G.crowd = Array.from({ length: n }, (_, i) => {
      const dir = i % 2 ? 1 : -1;
      return PHYS.body({ x: 40 + Math.random() * 400, y: y + 90 + (span - 150) * (i / n), r: 15, m: 2.2, drag: 0.4, dir, pace: 45 + Math.random() * 45, walk: Math.random() * 6, robe: ['#4a4440', '#2f5d8a', '#8a8272', '#7a4f8a', '#5f8a52'][i % 5], bumped: 0 });
    });
    await walkTo(x, y, label);
    xp(10); G.crowd = [];
  }

  /* ---------- the day ---------- */
  const CHAPTERS = [
    async () => { // Foothill Village
      await meet('aoi', '🏮 The mountain’s lanterns have gone dark. Walk to the troubled spirit <small>(drag on the left, or arrow keys)</small>');
      await say('aoi', 'youkoso');
      await learn(['konnichiwa', 'sumimasen', 'arigatou']);
      await say('aoi', 'konnichiwa', { en: false });
      await speak('konnichiwa', ['konnichiwa', 'sumimasen', 'arigatou'], '💬 Say hello back');
      await learn(['toire', 'wa', 'doko']);
      await speak('sumimasen', ['konnichiwa', 'sumimasen', 'arigatou'], '💬 You need something. Get attention politely');
      await build('ask_toire');
      await learn(['migi', 'hidari', 'massugu']);
      await say('aoi', 'migi', { en: false });
      await hear('migi', ['migi', 'hidari', 'massugu'], '👂 Which way is the toilet?');
      await walkTo(405, base(0) - 480, '🚻 Go to the toilet on the <b>right</b>');
      await meet('aoi', 'Much better. Go back to the lantern ghost');
      await learn(['eki']);
      await build('ask_eki', ['toire']);
      await gates(4, '👂 Three torii paths. Take the one you hear');
      await speak('arigatou', ['konnichiwa', 'sumimasen', 'arigatou'], '💬 Thank you for the help');
    },
    async () => { // Ropeway Station
      G.canBow = true;
      await tell('🙇 New skill: <b>すみません</b>. Bow to ask people to make way');
      await crowd(9, 340, base(1) - 345, '🚶 Cross the parade of wisps to the ropeway');
      await say('eki', 'konnichiwa', { en: false });
      await learn(['kippu', 'wo', 'kudasai', 'hoomu']);
      await build('buy_kippu', ['hoomu']);
      await learn(['hyaku', 'nihyaku', 'sanbyaku', 'gohyaku']);
      await say('eki', 'nihyaku', { hide: true, secs: 1.8 });
      await pay('nihyaku');
      await say('eki', 'douzo');
      await build('ask_hoomu', ['kippu']);
      await gates(5, '👂 Through the torii paths to the ropeway!');
      await speak('arigatou', ['arigatou', 'sumimasen', 'kippu'], '💬 Thank the spirit');
    },
    async () => { // Spirit Market
      await crowd(6, 150, base(2) - 325, '🏮 Find the spirit market');
      await say('ken', 'irasshai');
      await learn(['mizu', 'ocha', 'onigiri', 'kore']);
      await catchItems(['mizu', 'ocha', 'onigiri'], 4, '👂 The shelf is tipping! Catch what the kappa names');
      await build('get_mizu', ['ocha']);
      await learn(['ikura']);
      await build('ask_price', ['kudasai']);
      for (const price of ['sanbyaku', E.shuffle(['hyaku', 'gohyaku'])[0]]) { await say('ken', price, { hide: true, secs: 1.8 }); await pay(price); }
      await build('get_kore', ['mizu', 'ikura']);
      await learn(['hai', 'iie', 'daijoubu']);
      await say('ken', 'fukuro');
      await speak('daijoubu', ['daijoubu', 'kudasai', 'konnichiwa'], '💬 No bag needed: “I’m fine, thanks”');
      await speak('arigatou', ['arigatou', 'sumimasen', 'iie'], '💬 Thank the merchant');
    },
    async () => { // Teahouse
      await meet('taro', '🍜 Something smells good. Walk to the teahouse');
      await say('taro', 'irasshai');
      await learn(['hitori']);
      await say('taro', 'nanmei');
      await speak('hitori', ['hitori', 'daijoubu', 'kore'], '💬 Say it is just you');
      await learn(['osusume', 'nandesuka', 'raamen']);
      await build('ask_osusume', ['raamen']);
      await say('taro', 'raamen', { en: false });
      await build('get_raamen', ['mizu']);
      await catchItems(['raamen', 'mizu', 'ocha', 'onigiri'], 3, '👂 Busy kitchen! Catch each order');
      await learn(['oishii', 'okaikei', 'onegai', 'gochisou']);
      await speak('oishii', ['oishii', 'daijoubu', 'ikura'], '💬 Say it is delicious');
      await build('get_bill', ['kudasai']);
      await say('taro', 'gohyaku', { hide: true, secs: 1.8 });
      await pay('gohyaku');
      await speak('gochisou', ['gochisou', 'konnichiwa', 'daijoubu'], '💬 Leaving: give thanks for the meal');
      await say('taro', 'ki');
    },
    async () => { // Mountain Shrine
      await crowd(12, 160, base(4) - 325, '⛩ Make your way up to the shrine');
      await learn(['shashin', 'iidesuka']);
      await say('hana', 'konnichiwa', { en: false });
      await build('ask_photo', ['kudasai']);
      await say('hana', 'iiyo');
      await learn(['wakarimasen', 'mouichido', 'eigo', 'hanasemasu']);
      await say('hana', 'fukuro', { hide: true, secs: 2.2 });
      await speak('wakarimasen', ['wakarimasen', 'daijoubu', 'oishii'], '💬 Too fast! Say you don’t understand');
      await build('say_again', ['kudasai']);
      await build('ask_english', ['shashin']);
      await learn(['hoteru']);
      await build('ask_hoteru', ['eki']);
      await gates(4, '👂 Follow the fox’s directions');
    },
    async () => { // Summit Inn
      await crowd(6, 240, base(5) - 365, '🏔 Evening. Reach the inn at the summit');
      await say('yui', 'irasshai');
      await learn(['yoyaku', 'shiteimasu']);
      await build('have_res', ['kore']);
      await say('yui', 'onamae');
      await hear('mouichido', ['mouichido', 'yoyaku', 'arigatou'], '👂 A voice behind you asks something. Which did you hear?');
      await speak('konnichiwa', ['konnichiwa', 'gochisou', 'ikura'], '💬 Greet the newcomer');
      await catchItems(['mizu', 'ocha', 'onigiri', 'raamen'], 3, '👂 Supper time! Catch what the tengu calls');
      await speak('arigatou', ['arigatou', 'wakarimasen', 'kudasai'], '💬 Say thank you and head to bed');
    }
  ];

  async function play(from) {
    reset();
    const game = G;
    G.running = true; G.chapter = from; G.gate = from; G.canBow = from >= 1;
    PEOPLE.slice(0, from).forEach(q => G.calm.add(q.id));
    if (from) { G.p.y = G.camY = base(from) - 70; G.bag.x = 270; G.bag.y = G.p.y + 20; }
    $('menu').hidden = true; $('hud').hidden = false; $('talk').hidden = true; banner();
    for (let i = from; i < CHAPTERS.length; i++) {
      G.chapter = i; save.chapter = i; persist();
      await CHAPTERS[i]();
      if (game !== G) return;
      const spirit = PEOPLE[i];
      G.calm.add(spirit.id);
      scraps(spirit.x, spirit.y - 60, [ART.GOLD, ART.CARD, ART.RED], 40, 300);
      await tell(`🏮 The ${spirit.name.toLowerCase()}'s lantern is lit again`, 2.4);
      if (i < CHAPTERS.length - 1) {
        G.gate = i + 1; G.shake = 6;
        floatText(G.p.x, G.p.y - 90, '🏮 ' + (i + 1) + ' of 6 lanterns lit', ART.RED, 22);
        await walkTo(240, gateY(i) - 110, `⬆ Next stop: <b>${PLACES[i + 1]}</b>`);
      }
    }
    save.chapter = 0; persist();
    G.running = false;
    showMenu('end');
  }

  /* ---------- actions ---------- */
  // The spirit you are talking to, if one is close enough to throw at.
  const listener = () => PEOPLE.find(q => Math.abs(q.y - G.p.y) < 420);
  function throwCard(l) {
    const to = listener() || { x: G.p.x, y: Math.max(G.p.y - 220, north() + 20) };
    SOUND.thud('hit');
    l.flying = { t: 0, x: l.x, y: l.y, tx: to.x, ty: to.y - 40, ground: to.y, spin: 0, dir: to.x < l.x ? -1 : 1 };
  }
  function land(l) {
    const f = l.flying;
    l.flying = null;
    l.x = f.x; l.y = f.y;
    l.dx = f.tx - f.x; l.dy = f.ty - f.y; l.svx = 0; l.svy = 0; // it springs home if it does not stick
    G.onHit?.(l);
  }
  function act(target) {
    const p = G.p;
    if (p.actCd > 0) return;
    p.actCd = 0.25;
    const busy = G.balloons.some(l => l.flying);
    const chest = { x: p.x, y: p.y - 30 };
    const pick = list => list.filter(l => dist(chest, l) < 120).sort((a, b) => dist(chest, a) - dist(chest, b))[0];
    const l = target || pick(G.balloons.filter(q => !q.dim)) || pick(G.balloons);
    if (l) {
      if (busy) return;
      if (l.orb) { l.svy -= 260; G.onHit?.(l); } else if (!l.dim) throwCard(l);
      return;
    }
    // otherwise: a shove in the facing direction
    const fx = p.moving ? p.ix : p.face, fy = p.moving ? p.iy : 0;
    G.fx.push({ type: 'puff', x: p.x + fx * 30, y: p.y - 14 + fy * 30, t: 0, life: 0.3 });
    for (const o of [...G.objs, ...G.coins]) if (Math.hypot(o.x - p.x - fx * 24, o.y - p.y - fy * 24) < 46) { const d = dist(p, o) || 1; PHYS.impulse(o, (o.x - p.x) / d, (o.y - p.y) / d, o.value ? 150 : 420, o.value ? 40 : 130); SOUND.thud('hit'); }
  }
  function bow() {
    const p = G.p;
    if (!G.canBow || p.bowCd > 0 || G.balloons.length) return;
    p.bowCd = 3; p.bow = 0.8; SOUND.say('sumimasen');
    floatText(p.x, p.y - 95, 'すみません!', ART.BLUE, 28);
    for (const q of G.crowd) if (dist(p, q) < 170) { const d = dist(p, q) || 1; PHYS.impulse(q, (q.x - p.x) / d, (q.y - p.y) / d * 0.6, 640, 0); q.bumped = 1.6; }
  }

  /* ---------- update ---------- */
  function update(dt) {
    const p = G.p;
    G.t += dt;
    for (const w of G.waits.slice()) if (w.fn()) { G.waits.splice(G.waits.indexOf(w), 1); w.res(); }
    G.shake = Math.max(0, G.shake - dt * 30);

    let ix = input.x + (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
    let iy = input.y + (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
    const len = Math.hypot(ix, iy);
    if (len > 1) { ix /= len; iy /= len; }
    p.moving = len > 0.12; p.ix = ix; p.iy = iy;
    if (p.moving && Math.abs(ix) > 0.15) p.face = Math.sign(ix);
    if (input.hop && p.hopCd <= 0 && p.z === 0) { p.hopCd = 0.6; p.vz = 340; const m = len || 1; p.vx += (p.moving ? ix / m : p.face) * 200; p.vy += (p.moving ? iy / m : 0) * 200; }
    if (input.act) act();
    if (input.bow) bow();
    input.act = input.hop = input.bow = false;
    if (p.z > 4) G.fx.push({ type: 'trail', x: p.x, y: p.y - p.z * 0.4 - 6, r: 3 + Math.random() * 5, t: 0, life: 0.7 });
    for (const k of ['hopCd', 'actCd', 'bowCd', 'bow']) p[k] = Math.max(0, p[k] - dt);

    // momentum: speed up and slow down, never snap
    const speed = 180 + (level() - 1) * 5, grip = Math.min(1, dt * (p.z > 0 ? 3 : 11));
    p.vx += (ix * speed - p.vx) * grip; p.vy += (iy * speed - p.vy) * grip;
    p.drag = 0; PHYS.step(p, dt, WALLS);
    p.walk += dt * (p.moving ? 12 : 3);
    physics(dt);

    const want = clamp(p.y - view.h * 0.12, view.h / 2, WORLD_H - view.h / 2);
    G.camY += (want - G.camY) * Math.min(1, dt * 6);
    if (G.lanes) G.lanes.t += dt;
    for (const f of G.fx) { f.t += dt; if (f.b) PHYS.step(f.b, dt, WALLS); }
    G.fx = G.fx.filter(f => f.t < f.life);
  }

  function physics(dt) {
    const p = G.p, bag = G.bag, near = o => Math.abs(o.y - p.y) < 900;
    // the satchel hangs on a soft strap behind you
    const dx = p.x - bag.x, dy = p.y - bag.y, d = Math.hypot(dx, dy) || 1;
    if (d > 34) { const pull = Math.min(2400, (d - 34) * 60); bag.vx += (dx / d) * pull * dt; bag.vy += (dy / d) * pull * dt; }
    if (d > 130) { bag.x = p.x - (dx / d) * 40; bag.y = p.y - (dy / d) * 40; }
    PHYS.step(bag, dt, WALLS);

    const objs = G.objs.filter(near), people = G.crowd;
    for (const o of objs) PHYS.step(o, dt, WALLS);
    for (const k of G.coins) PHYS.step(k, dt, WALLS);
    for (const q of people) {
      q.bumped = Math.max(0, q.bumped - dt);
      if (q.bumped <= 0) { const k = Math.min(1, dt * 3); q.vx += (q.dir * q.pace - q.vx) * k; q.vy *= 1 - k; }
      PHYS.step(q, dt);
      q.walk += dt * 9;
      if (q.x < -30) q.x = W + 30; if (q.x > W + 30) q.x = -30;
    }
    const solids = SOLIDS.filter(s => Math.abs(s.y - p.y) < 900);
    for (const s of solids) for (const o of [p, bag, ...objs, ...G.coins]) if (Math.abs(s.y - o.y) < 90) PHYS.collide(s, o, o === p ? 0 : 0.6);
    for (const o of [...objs, ...G.coins]) { PHYS.collide(p, o, 0.3); PHYS.collide(bag, o, 0.5); }
    const loose = [...objs, ...G.coins];
    for (let i = 0; i < loose.length; i++) for (let j = i + 1; j < loose.length; j++) PHYS.collide(loose[i], loose[j], 0.7);
    for (let i = 0; i < people.length; i++) {
      const q = people[i];
      if (PHYS.collide(p, q, 0.6) > 90) { q.bumped = 0.9; G.shake = 4; SOUND.thud('bad'); floatText(q.x, q.y - 80, 'おっと!', ART.INK, 18); }
      if (PHYS.collide(bag, q, 0.6) > 90) q.bumped = 0.6;
      for (let j = i + 1; j < people.length; j++) PHYS.collide(q, people[j], 0.4);
    }
    for (const f of G.falling) { if (f.z > 34) { f.vz = Math.max(-150, f.vz - 260 * dt); f.z += f.vz * dt; f.ang = Math.sin(G.t * 4 + f.x) * 0.25; } else f.z = 34; }
    for (const l of G.balloons) {
      const f = l.flying;
      if (f) { // an arc through the air to the spirit
        f.t += dt / 0.4; f.spin += dt * 14 * f.dir;
        const k = Math.min(1, f.t);
        l.x = f.x + (f.tx - f.x) * k; l.y = f.y + (f.ty - f.y) * k - Math.sin(k * Math.PI) * 90; l.dx = l.dy = 0;
        if (f.t >= 1) land(l);
        continue;
      }
      l.svx += (-130 * l.dx - 6 * l.svx) * dt; l.svy += (-130 * l.dy - 6 * l.svy) * dt;
      l.dx += l.svx * dt; l.dy += l.svy * dt;
    }
    // shut barriers
    const limit = north();
    if (p.y < limit) { p.y = limit; if (p.vy < 0) p.vy *= -0.4; }
    p.y = Math.min(p.y, WORLD_H - 20); p.x = clamp(p.x, 20, W - 20);
  }

  /* ---------- draw ---------- */
  const GROUND = ['#e6e2cc', '#dfe3d2', '#e9ddc4', '#e4d6c2', '#dbd6dc', '#e8ebf0'];
  function draw() {
    const p = G.p, t = G.t;
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    c.fillStyle = '#2a241c'; c.fillRect(0, 0, view.cw, view.ch);
    c.translate(view.ox, 0); c.scale(view.scale, view.scale);
    c.beginPath(); c.rect(0, 0, W, view.h); c.clip();
    const sx = (Math.random() - 0.5) * G.shake, sy = (Math.random() - 0.5) * G.shake, top = G.camY - view.h / 2;
    c.translate(sx, sy - top);
    for (let i = 0; i < 6; i++) { c.fillStyle = GROUND[i]; c.fillRect(-10, base(i + 1) - (i === 5 ? 200 : 0), W + 20, ZONE + (i === 5 ? 200 : 0) + 1); }
    for (let y = Math.floor(top / 70) * 70; y < top + view.h + 70; y += 70) {
      const off = ((y / 70) % 2) * 45;
      for (let x = off - 20; x < W; x += 92) { c.strokeStyle = '#00000014'; c.lineWidth = 2; c.strokeRect(x, y, 78, 56); }
    }
    for (let i = 0; i < 6; i++) { const y = base(i) - 150; if (y > top - 40 && y < top + view.h + 40) { c.globalAlpha = 0.5; ART.text(c, PLACES[i], 240, y, 26, ART.INK, true); c.globalAlpha = 1; } }

    const L = G.lanes;
    if (L) {
      const k = clamp(L.t / L.time, 0, 1);
      c.fillStyle = ART.INK; c.fillRect(70, L.y + 24, 340 * (1 - k), 7);
      for (const [id, x] of Object.entries(LANE)) {
        const open = L.open && id === L.id;
        if (L.help && id === L.id) { c.fillStyle = 'rgba(47,93,138,.22)'; c.fillRect(x - 66, L.y, 132, 240); }
        ART.box(c, x - 66, L.y - 46, 14, 56, '#8a8272'); ART.box(c, x + 52, L.y - 46, 14, 56, '#8a8272');
        const w = open ? 8 : 50;
        ART.box(c, x - 52, L.y - 24, w, 16, ART.RED, 2); ART.box(c, x + 52 - w, L.y - 24, w, 16, ART.RED, 2);
        ART.text(c, WORDS[id].icon, x, L.y - 60, 28);
      }
    }
    if (G.tray) {
      const T = G.tray;
      ART.oval(c, T.x, T.y, T.r, T.r * 0.7, '#7a4a2b', 4); ART.oval(c, T.x, T.y, T.r - 12, T.r * 0.7 - 9, '#a8713f', 2);
      ART.text(c, '¥' + T.total, T.x, T.y, 24, ART.CARD, true);
    }
    // barriers
    for (let i = G.gate; i < 5; i++) { const y = gateY(i); if (y > top - 80 && y < top + view.h + 80) { for (let x = 20; x <= 460; x += 55) ART.line(c, [x, y, x, y - 34], 6, ART.INK); ART.line(c, [10, y - 28, 470, y - 28], 5, ART.RED); } }

    const list = [], seen = y => y > top - 80 && y < top + view.h + 220;
    for (const s of SCENERY) if (seen(s.y)) list.push([s.y, () => ART.PROPS[s.k](c, s.x, s.y, t)]);
    for (const n of PEOPLE) if (seen(n.y)) list.push([n.y, () => ART.spirit(c, n.x, n.y, t, { kind: n.kind, calm: G.calm.has(n.id), talking: G.speaker === n.id })]);
    for (const q of G.crowd) list.push([q.y, () => ART.wisp(c, q.x, q.y, t, { walk: q.walk, robe: q.robe, face: q.dir, tilt: q.bumped > 0 ? Math.sin(q.bumped * 14) * 0.5 : 0 })]);
    for (const o of G.objs) if (seen(o.y)) list.push([o.y, () => ART.object(c, o)]);
    for (const k of G.coins) list.push([k.y, () => ART.coin(c, k)]);
    list.push([G.bag.y, () => ART.satchel(c, G.bag)]);
    list.push([p.y, () => ART.calligrapher(c, p.x, p.y, { walk: p.walk, moving: p.moving, face: p.face, z: p.z, lantern: level() + G.calm.size * 2, tilt: p.bow > 0 ? p.face * Math.sin((p.bow / 0.8) * Math.PI) * 0.5 : p.vx / 1400 })]);
    list.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());

    for (const f of G.falling) {
      ART.shadow(c, f.x, f.y, 26);
      c.save(); c.translate(f.x, f.y - f.z); c.rotate(f.ang); ART.oval(c, 0, 0, 30, 30, ART.CARD, 3); ART.text(c, WORDS[f.id].icon, 0, 2, 34); c.restore();
    }
    for (const f of G.fx) {
      const k = f.t / f.life;
      if (f.type === 'scrap') { c.save(); c.globalAlpha = 1 - k ** 3; c.translate(f.b.x, f.b.y - f.b.z); c.rotate(f.b.ang); c.fillStyle = f.col; c.fillRect(-5, -3, 10, 6); c.restore(); }
      if (f.type === 'trail') { c.globalAlpha = 0.45 * (1 - k); ART.oval(c, f.x, f.y, f.r, f.r * 0.8, ART.INK, 0); c.globalAlpha = 1; }
      if (f.type === 'puff') { c.globalAlpha = 1 - k; c.lineWidth = 4; c.strokeStyle = ART.INK; c.beginPath(); c.arc(f.x, f.y, 8 + k * 26, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    }
    for (const l of G.balloons) {
      c.save(); c.translate(l.x + l.dx, l.y + l.dy); c.rotate(l.dx * 0.004); ART.card(c, 0, 0, t, Object.assign({}, l, { flying: l.flying && { ground: l.flying.ground - l.y, spin: l.flying.spin } })); c.restore();
    }
    const who = listener();
    if (who) G.stuck.forEach((w, i) => { // words already brushed, hanging over the spirit
      const x = clamp(who.x + (i - (G.stuck.length - 1) / 2) * 82, 50, 430), y = who.y - 112;
      ART.box(c, x - 39, y - 17, 78, 34, ART.CARD, 2); ART.box(c, x - 39, y + 13, 78, 5, colorOf(w.id), 0); ART.text(c, WORDS[w.id].kana, x, y, WORDS[w.id].kana.length > 4 ? 13 : 18, ART.INK, true);
    });
    for (const f of G.fx) if (f.type === 'text') { c.globalAlpha = 1 - (f.t / f.life) ** 3; c.lineWidth = 4; c.strokeStyle = ART.PAPER; c.font = `800 ${f.size}px ${ART.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(f.s, f.x, f.y - f.t * 36); ART.text(c, f.s, f.x, f.y - f.t * 36, f.size, f.col, true); c.globalAlpha = 1; }
    if (G.goal) {
      const bob = Math.sin(t * 5) * 6, gy = G.goal.y - 110;
      if (gy > top + 130) ART.shape(c, ART.RED, () => { c.moveTo(G.goal.x - 13, gy + bob); c.lineTo(G.goal.x + 13, gy + bob); c.lineTo(G.goal.x, gy + 18 + bob); c.closePath(); });
      else { const a = Math.atan2(G.goal.y - p.y, G.goal.x - p.x); c.save(); c.translate(p.x + Math.cos(a) * 64, p.y - 26 + Math.sin(a) * 64); c.rotate(a); ART.shape(c, ART.RED, () => { c.moveTo(14, 0); c.lineTo(-8, -10); c.lineTo(-8, 10); c.closePath(); }); c.restore(); }
    }
    // evening falls near the summit, and petals drift all day
    c.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.ox * view.dpr, 0);
    const dusk = clamp((base(4) - G.camY) / 900, 0, 1);
    if (dusk > 0) { c.fillStyle = `rgba(40,30,80,${0.28 * dusk})`; c.fillRect(0, 0, W, view.h); }
    for (const f of G.fx) if (f.type === 'brush') { // the finished phrase, painted across the screen
      const k = f.t / f.life, w = Math.min(1, f.t / 0.45) * 440, y = view.h * 0.46;
      c.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1;
      c.fillStyle = ART.INK; c.beginPath(); c.moveTo(20, y - 30); c.quadraticCurveTo(20 + w / 2, y - 48, 20 + w, y - 24); c.lineTo(20 + w - 14, y + 30); c.quadraticCurveTo(20 + w / 2, y + 44, 30, y + 26); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.rect(20, y - 50, w, 100); c.clip(); ART.text(c, f.text, 240, y, Math.min(40, 400 / f.text.length), ART.CARD, true); c.restore();
      c.globalAlpha = 1;
    }
    c.fillStyle = '#e59a94';
    for (let i = 0; i < 16; i++) { const x = (i * 97 + t * 22 + Math.sin(t + i) * 30) % W, y = (i * 211 + t * (30 + (i % 5) * 9)) % view.h; c.beginPath(); c.ellipse(x, y, 5, 3, t * 2 + i, 0, TAU); c.fill(); }
  }

  /* ---------- head-up display and menus ---------- */
  function hud() {
    $('xp').style.width = ((save.xp % 80) / 80) * 100 + '%';
    $('lv').textContent = 'Lv ' + level();
    $('place').textContent = `${PLACES[G.chapter]} · ${G.chapter + 1}/6`;
    $('bBow').hidden = !G.canBow;
    $('bBow').style.setProperty('--cd', (G.p.bowCd / 3) * 100 + '%');
  }
  function showMenu(kind) {
    const m = $('menu');
    m.hidden = false; $('hud').hidden = true;
    const met = Object.keys(WORDS).filter(i => save.srs[i]), phrases = Object.keys(PHRASES).filter(i => save.srs[i]);
    m.innerHTML = {
      title: `<h1>Ink &amp; Lantern</h1><p>Climb the haunted mountain. Relight its spirits with words.</p>${save.chapter ? `<button class="go" data-do="continue">Continue: ${PLACES[save.chapter]}</button>` : ''}<button class="${save.chapter ? '' : 'go'}" data-do="new">Start the climb</button>${met.length ? '<button data-do="book">Phrasebook</button>' : ''}<p><small>Turn your sound on.</small></p>`,
      pause: `<h2>Paused</h2><button class="go" data-do="resume">Keep going</button><button data-do="book">Phrasebook</button><button data-do="quit">Title screen</button><p><small>Move: drag the left side, or arrows / WASD<br>Tap a card, or ✋ / J · Hop: ⤴ / K · Bow: 🙇 / L</small></p>`,
      book: `<h2>Phrasebook</h2><p>Tap to hear.</p>${phrases.length ? `<div class="book one">${phrases.map(i => `<button data-say="${i}"><b>${PHRASES[i].parts.map(w => WORDS[w].kana).join(' ')}</b><br>${PHRASES[i].parts.map(w => WORDS[w].romaji).join(' ')}<br><small>${PHRASES[i].en}</small></button>`).join('')}</div><h2>Words</h2>` : ''}<div class="book">${met.map(i => `<button data-say="${i}"><b>${WORDS[i].kana}</b><br>${WORDS[i].romaji}<br><small>${WORDS[i].en}</small></button>`).join('')}</div><button class="go" data-do="back">Back</button>`,
      end: `<h1>おやすみなさい</h1><p>Every lantern on the mountain is lit. Level ${level()}.</p><p>Play again in a day or two. Phrases come back, and the help fades as you remember them.</p><button class="go" data-do="new">Climb again</button><button data-do="book">Phrasebook</button>`
    }[kind];
    m.dataset.kind = kind;
    m.scrollTop = 0;
  }
  let backTo = 'title';
  $('menu').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.say) return SOUND.say(b.dataset.say);
    const d = b.dataset.do;
    if (d === 'new') { save.chapter = 0; play(0); }
    if (d === 'continue') play(save.chapter);
    if (d === 'book') { backTo = $('menu').dataset.kind; showMenu('book'); }
    if (d === 'back') showMenu(backTo);
    if (d === 'resume') { G.paused = false; $('menu').hidden = true; $('hud').hidden = false; }
    if (d === 'quit') { reset(); showMenu('title'); }
  });
  $('pause').addEventListener('click', () => { G.paused = true; showMenu('pause'); });
  $('again').addEventListener('click', () => SOUND.say($('again').dataset.k));

  function resize() {
    const cw = innerWidth, ch = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = cw * dpr; cv.height = ch * dpr; cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    const scale = Math.min(cw / W, ch / 700);
    view = { cw, ch, dpr, scale, h: ch / scale, ox: (cw - W * scale) / 2 };
  }
  addEventListener('resize', resize);
  const KEYMAP = { j: 'act', ' ': 'act', k: 'hop', Shift: 'hop', l: 'bow' };
  addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = true; if (KEYMAP[k] && !e.repeat) input[KEYMAP[k]] = true; if (k === ' ' || k.startsWith('Arrow')) e.preventDefault(); });
  addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
  for (const b of document.querySelectorAll('[data-act]')) b.addEventListener('pointerdown', e => { e.preventDefault(); input[b.dataset.act] = true; });

  let stick = null;
  const knob = $('stick');
  cv.addEventListener('pointerdown', e => {
    if (!G.running || G.paused) return;
    const wx = (e.clientX - view.ox) / view.scale, wy = e.clientY / view.scale + G.camY - view.h / 2;
    const l = G.balloons.find(q => Math.hypot(q.x - wx, q.y - wy) < 56);
    if (l) { G.p.actCd = 0; act(l); return; }
    if (e.clientX < view.cw * 0.65) {
      stick = { id: e.pointerId, x: e.clientX, y: e.clientY };
      knob.hidden = false; knob.style.left = e.clientX + 'px'; knob.style.top = e.clientY + 'px';
      cv.setPointerCapture(e.pointerId);
    } else input.act = true;
  });
  cv.addEventListener('pointermove', e => {
    if (!stick || e.pointerId !== stick.id) return;
    let dx = e.clientX - stick.x, dy = e.clientY - stick.y;
    const d = Math.hypot(dx, dy), max = 46;
    if (d > max) { dx *= max / d; dy *= max / d; }
    input.x = dx / max; input.y = dy / max;
    knob.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  const drop = e => { if (stick && e.pointerId === stick.id) { stick = null; input.x = input.y = 0; knob.hidden = true; knob.firstElementChild.style.transform = ''; } };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.running && !G.paused) { G.paused = true; showMenu('pause'); } });

  let last = 0;
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    if (G.running && !G.paused) for (let i = 0; i < (window.SPEED || 1); i++) update(dt);
    else if (!G.running) G.t += dt;
    draw(); hud();
    requestAnimationFrame(frame);
  }
  reset(); resize(); showMenu('title');
  window.GAME = { get state() { return G; }, input, LANE, PHRASES };
  requestAnimationFrame(frame);
})();
