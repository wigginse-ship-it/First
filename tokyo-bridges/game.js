(function () {
  const { WORDS, CHAPTERS } = DATA, P = PHYS;
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');

  /* ---------- saved progress (this browser only) ---------- */
  const SAVE = 'tokyo-bridges-v1';
  let save = { mastery: {}, stamps: {}, seen: {}, mute: false };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE)) || {}); } catch (e) { /* storage unavailable */ }
  const persist = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (e) { /* ignore */ } };

  /* ---------- sound ---------- */
  let ac = null, playing = [], turn = 0; const cache = {};
  // All clips travel in one file, as base64 MP3s keyed by name.
  let pack = null;
  const getPack = () => pack || (pack = fetch('audio.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { pack = null; return {}; }));
  function audio() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function load(key) {
    if (!cache[key]) cache[key] = getPack().then(p => Uint8Array.from(atob(p[key]), ch => ch.charCodeAt(0)).buffer)
      .then(b => new Promise((res, rej) => audio().decodeAudioData(b, res, rej))).catch(() => { delete cache[key]; return null; });
    return cache[key];
  }
  async function say(key, rate) {
    if (save.mute || !audio()) return;
    const mine = ++turn, buf = await load(key);
    if (mine !== turn || !buf) return;
    playing.forEach(s => { try { s.stop(); } catch (e) { /* already stopped */ } });
    const s = ac.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate || 1; s.connect(ac.destination); s.start(); playing = [s];
  }
  function tone(freq, to, dur, vol, type) {
    if (save.mute || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function splashSound() {
    if (save.mute || !ac) return;
    const n = Math.floor(ac.sampleRate * 0.45), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.5; s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
  }

  /* ---------- state ---------- */
  let world = P.makeWorld(), S = null, parts = [], time = 0, toastTimer = 0;
  const HOME = 34, FAR = 366;

  function toast(msg, ms) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms || 2400);
  }
  const kana = p => p.words.map(w => WORDS[w].kana).join('');
  const romaji = p => p.words.map(w => WORDS[w].romaji).join(' ');
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Full help for a new phrase, then meaning plus audio, then meaning only.
  const level = () => S.hint ? 0 : Math.min(2, save.mastery[S.phrase.id] || 0);

  function start(ci) {
    S = { ci, ch: CHAPTERS[ci], i: -1, me: HOME, mood: 'idle' };
    $('title').textContent = S.ch.name;
    next();
  }

  function next() {
    S.i++;
    if (S.i >= S.ch.phrases.length) return finish();
    world = P.makeWorld(); parts = [];
    const p = S.phrase = S.ch.phrases[S.i];
    Object.assign(S, { phase: 'build', built: [], hint: false, clean: true, me: HOME, mood: 'idle', t: 0, wrong: [] });
    // The words needed, plus a few others from this place to choose between.
    const others = shuffle([...new Set([].concat(...S.ch.phrases.map(x => x.words)))].filter(w => !p.words.includes(w)));
    S.tray = shuffle([...new Set(p.words)].concat(others.slice(0, 4)));
    $('progress').textContent = (S.i + 1) + ' / ' + S.ch.phrases.length;
    render();
    if (level() < 2) setTimeout(() => S.phrase === p && S.phase === 'build' && say('p-' + p.id), 500);
  }

  function card(id) {
    const w = WORDS[id], b = document.createElement('button');
    b.className = 'card ' + w.type; b.dataset.id = id; b.title = w.en;
    b.innerHTML = '<b>' + w.kana + '</b><small>' + w.romaji + '</small>';
    return b;
  }
  function playButton(key, label) {
    const b = document.createElement('button'); b.className = 'say'; b.textContent = label || '▶'; b.setAttribute('aria-label', 'Play');
    b.onclick = () => say(key); return b;
  }

  function render() {
    const p = S.phrase, lv = level(), ask = $('ask'), tray = $('tray'), slots = $('slots');
    ask.innerHTML = ''; tray.innerHTML = ''; slots.innerHTML = '';
    $('panel').classList.toggle('reply', S.phase === 'reply' || S.phase === 'walk');
    const txt = document.createElement('div'); txt.className = 'txt';

    if (S.phase === 'reply' || S.phase === 'walk') {
      const r = p.reply, fresh = !save.seen[p.id] || S.showReply || S.phase === 'walk';
      txt.innerHTML = '<div class="jp">' + (fresh ? r.kana : '🗨️ ？？？') + '</div><div class="ro">' + (S.phase === 'walk' ? r.romaji : fresh ? r.romaji + ' — what did they say?' : 'Listen: what did they say?') + '</div>' + (S.phase === 'walk' ? '<div class="en">' + r.en + '</div>' : '');
      ask.append(playButton('r-' + p.id), txt);
      const slow = document.createElement('button'); slow.textContent = '🐢'; slow.setAttribute('aria-label', 'Play slowly'); slow.onclick = () => say('r-' + p.id, 0.8); ask.append(slow);
      if (S.phase === 'reply') {
        S.choices.forEach(en => {
          const b = document.createElement('button'); b.className = 'choice'; b.textContent = en; b.disabled = S.wrong.includes(en);
          b.onclick = () => answer(en); tray.append(b);
        });
        if (!fresh) { const b = document.createElement('button'); b.textContent = 'Show the words'; b.onclick = () => { S.showReply = true; render(); }; tray.append(b); }
      }
      return;
    }

    if (lv === 0) txt.innerHTML = '<div class="en">' + p.en + '</div><div class="jp">' + kana(p) + '</div><div class="ro">' + romaji(p) + '</div>';
    else txt.innerHTML = '<div class="en">' + p.en + '</div><div class="ro">' + (lv === 1 ? 'Say it in Japanese. ▶ plays it.' : 'From memory now. Hint if you need it.') + '</div>';
    ask.append(txt);
    if (lv < 2) ask.prepend(playButton('p-' + p.id));

    if (!S.built.length) slots.innerHTML = '<span class="empty">Tap words in order. Each one becomes a plank.</span>';
    S.built.forEach((id, k) => { const c = card(id); c.onclick = () => { if (S.phase !== 'build') return; S.built.splice(k, 1); render(); }; slots.append(c); });
    const onTrack = S.built.every((w, k) => p.words[k] === w), want = lv === 0 && onTrack ? p.words[S.built.length] : null;
    S.tray.forEach(id => {
      const c = card(id); if (id === want) c.classList.add('glow');
      c.onclick = () => { if (S.phase !== 'build' || S.built.length >= 8) return; S.built.push(id); say('w-' + id); render(); };
      tray.append(c);
    });
    $('goBtn').classList.toggle('glow', lv === 0 && S.built.join() === p.words.join());
    ['goBtn', 'clearBtn', 'hintBtn'].forEach(id => $(id).disabled = S.phase !== 'build');
  }

  /* ---------- saying a phrase ---------- */
  function speak() {
    if (!S || S.phase !== 'build') return;
    if (!S.built.length) return toast('Tap some words first.');
    audio();
    const p = S.phrase, n = S.built.length, width = (P.R - P.L) / Math.max(n, p.words.length);
    let bad = 0; while (bad < n && S.built[bad] === p.words[bad]) bad++;
    S.ok = bad === p.words.length && n === p.words.length;
    S.firstBad = bad;
    world.planks = S.built.map((id, k) => P.plank({ id, x: P.L + width * (k + 0.5), y: -20, w: width, wait: k * 0.16, a: (Math.random() - 0.5) * 0.7 }));
    S.phase = 'drop'; S.t = 0;
    render();
    ['goBtn', 'clearBtn', 'hintBtn'].forEach(id => $(id).disabled = true);
  }

  function judged() {
    const p = S.phrase;
    if (S.ok) {
      S.phase = 'cheer'; S.t = 0; S.mood = 'happy';
      say('p-' + p.id);
      tone(520, 1040, 0.25, 0.18, 'triangle');
      toast('つうじた！ They understood you.');
      if (p.item) world.bodies.push(P.body({ kind: p.item, x: 300, y: 20, vx: -90, va: 4 }));
    } else {
      S.phase = 'fail'; S.t = 0; S.mood = 'puzzled'; S.clean = false;
      world.planks.forEach((pl, k) => { if (k >= S.firstBad) { P.sink(pl); } });
      if (S.firstBad === S.built.length) world.planks.forEach(P.sink);
      tone(220, 130, 0.3, 0.2, 'square');
      const short = S.firstBad === S.built.length;
      toast(short ? 'Good so far, but the bridge stops short. More words.' : S.firstBad ? 'The first ' + S.firstBad + ' held. Word ' + (S.firstBad + 1) + ' is off.' : 'The first word is off. Try Hint.', 3200);
    }
  }

  function hear() {
    const p = S.phrase;
    S.phase = 'reply'; S.mood = 'idle'; S.wrong = []; S.showReply = false;
    const others = shuffle([...new Set(S.ch.phrases.map(x => x.reply.en))].filter(en => en !== p.reply.en));
    S.choices = shuffle([p.reply.en].concat(others.slice(0, 2)));
    render(); say('r-' + p.id);
  }

  function answer(en) {
    if (S.phase !== 'reply') return;
    const p = S.phrase;
    if (en !== p.reply.en) { S.wrong.push(en); S.clean = false; tone(220, 150, 0.2, 0.15, 'square'); say('r-' + p.id, 0.85); return render(); }
    save.seen[p.id] = true;
    const m = save.mastery[p.id] || 0;
    save.mastery[p.id] = S.clean && !S.hint ? m + 1 : Math.max(0, m - (S.hint ? 1 : 0));
    persist();
    tone(660, 1320, 0.3, 0.18, 'triangle');
    S.phase = 'walk'; S.t = 0; S.mood = 'happy';
    render();
  }

  /* ---------- sheets ---------- */
  function sheet(html) { const o = $('overlay'); o.innerHTML = '<div class="sheet">' + html + '</div>'; o.classList.add('show'); return o; }
  const closeSheet = () => $('overlay').classList.remove('show');

  function menu() {
    const o = sheet('<h1>Tokyo Bridges</h1><p><span class="seal">とうきょう の たび</span></p><p>Learn the Japanese you need on a visit. <b>Your words become the bridge</b>: say a phrase correctly and you cross, then understand what comes back.</p><div id="places"></div><button class="wide" id="openBook">📖 Phrasebook</button>');
    CHAPTERS.forEach((c, i) => {
      const b = document.createElement('button'); b.className = 'wide';
      b.innerHTML = (save.stamps[c.id] ? '💮 ' : '') + (i + 1) + '. ' + c.name + '<small>' + c.phrases.length + ' phrases</small>';
      b.onclick = () => { audio(); intro(i); };
      o.querySelector('#places').append(b);
    });
    $('openBook').onclick = () => book();
  }
  function intro(i) {
    const c = CHAPTERS[i];
    const o = sheet('<span class="seal">' + c.jp + '</span><h2>' + c.name + '</h2><p>' + c.tip + '</p><p>Tap ▶ to hear each phrase first, if you like.</p><div id="list"></div><button class="wide primary" id="begin">いきましょう！ Let’s go</button><button class="wide" id="back">Back</button>');
    list(o.querySelector('#list'), c);
    $('begin').onclick = () => { audio(); closeSheet(); start(i); };
    $('back').onclick = menu;
  }
  function list(into, c) {
    c.phrases.forEach(p => {
      const row = document.createElement('div'); row.className = 'row';
      const txt = document.createElement('div'); txt.innerHTML = '<b>' + kana(p) + '</b><small>' + romaji(p) + '</small>' + p.en;
      row.append(playButton('p-' + p.id), txt); into.append(row);
    });
  }
  function book() {
    const o = sheet('<h2>Phrasebook</h2><div id="list"></div><button class="wide primary" id="close">Close</button>');
    const into = o.querySelector('#list');
    CHAPTERS.forEach(c => { const h = document.createElement('p'); h.innerHTML = '<span class="seal">' + c.name + '</span>'; into.append(h); list(into, c); });
    $('close').onclick = () => S && S.phase !== 'done' ? closeSheet() : menu();
  }
  function finish() {
    S.phase = 'done'; save.stamps[S.ch.id] = true; persist(); tone(520, 1560, 0.5, 0.2, 'triangle');
    const last = S.ci === CHAPTERS.length - 1;
    sheet('<div class="stamp">' + S.ch.jp + '</div><h2>Stamp collected!</h2><p>You got through “' + S.ch.name + '” in Japanese.</p><button class="wide primary" id="nx">' + (last ? 'All places' : 'Next: ' + CHAPTERS[S.ci + 1].name) + '</button><button class="wide" id="again">Practise this place again</button><button class="wide" id="back">All places</button>');
    $('nx').onclick = () => last ? menu() : intro(S.ci + 1);
    $('again').onclick = () => { closeSheet(); start(S.ci); };
    $('back').onclick = menu;
  }

  /* ---------- loop ---------- */
  function update(dt) {
    time += dt;
    parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; });
    parts = parts.filter(p => p.life > 0);
    for (let i = 0; i < 3; i++) P.step(world, dt / 3);
    for (const ev of world.events) {
      if (ev.type === 'splash') {
        splashSound();
        for (let i = 0; i < 18; i++) parts.push({ x: ev.x + (Math.random() - 0.5) * 30, y: ev.y, vx: (Math.random() - 0.5) * 140, vy: -90 - Math.random() * 220, life: 0.7, r: 2 + Math.random() * 3 });
      } else tone(190, 80, 0.12, Math.min(0.3, ev.power / 1600), 'triangle');
    }
    world.events.length = 0;
    if (!S) return;
    S.t += dt;
    if (S.phase === 'drop' && ((world.planks.every(p => p.state === 'set') && S.t > 0.5) || S.t > 4)) judged();
    else if (S.phase === 'cheer' && S.t > 2) hear();
    else if (S.phase === 'fail' && S.t > 2) { S.phase = 'build'; S.mood = 'idle'; world.planks = []; S.built = S.built.slice(0, S.firstBad); render(); }
    else if (S.phase === 'walk') {
      S.me = Math.min(FAR - 34, HOME + Math.max(0, S.t - 0.3) * 150);
      if (S.me > P.L && S.me < P.R) P.jolt(world, S.me, 90 * dt);
      if (S.t > 3) next();
    }
  }

  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const s = Math.min(w / 400, h / 300) * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#f3ead7'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(s, 0, 0, s, (cv.width - 400 * s) / 2, (cv.height - 300 * s) / 2 - 10 * s);
    ctx.lineJoin = 'round';
    ART.scene(ctx, S ? S.ch.id : 'arrive', time);
    ART.rails(ctx, world);
    for (const p of world.planks) if (!p.gone && p.wait <= 0) ART.plank(ctx, p, WORDS[p.id]);
    const me = S ? S.me : HOME, mood = S ? S.mood : 'idle';
    ART.person(ctx, 'me', me, P.surface(world, me), time, S && S.phase === 'walk' && me < FAR - 34, mood);
    ART.person(ctx, S ? S.ch.who : 'staff', FAR, P.DECK, time, false, mood === 'puzzled' ? 'puzzled' : S && S.phase === 'walk' ? 'happy' : 'idle');
    for (const b of world.bodies) if (!b.gone) ART.item(ctx, b);
    ctx.fillStyle = ART.BLUE; for (const p of parts) { ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  let last = 0;
  function frame(ts) {
    const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts;
    update(dt); draw();
    requestAnimationFrame(frame);
  }

  $('goBtn').onclick = speak;
  $('clearBtn').onclick = () => { if (S && S.phase === 'build') { S.built = []; render(); } };
  $('hintBtn').onclick = () => { if (S && S.phase === 'build') { S.hint = true; render(); say('p-' + S.phrase.id); } };
  $('menuBtn').onclick = menu;
  $('bookBtn').onclick = book;
  $('soundBtn').textContent = save.mute ? '🔇' : '🔊';
  $('soundBtn').onclick = () => { save.mute = !save.mute; persist(); $('soundBtn').textContent = save.mute ? '🔇' : '🔊'; };

  // Handy for automated play-testing.
  window.__tb = { state: () => S, start: i => { closeSheet(); start(i); } };

  getPack();
  menu();
  requestAnimationFrame(frame);
})();
