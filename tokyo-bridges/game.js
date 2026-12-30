(function () {
  const { WORDS, CHAPTERS } = DATA, P = PHYS, L = LESSON;
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');

  /* ---------- saved progress (this browser only) ---------- */
  const SAVE = 'tokyo-bridges-v1';
  let save = { boxes: {}, stamps: {}, mute: false };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE)) || {}); } catch (e) { /* storage unavailable */ }
  save.boxes = save.boxes || {};
  // Days since 1970 in the player's own time zone, for spacing reviews.
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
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
  const chapterOf = p => CHAPTERS.find(c => c.phrases.includes(p));
  const sentence = ids => ids.map(w => WORDS[w].kana).join('');
  const reading = ids => ids.map(w => WORDS[w].romaji).join(' ');

  function start(queue, ci) {
    S = { ci, queue, missed: {}, seen: new Set(), done: 0 };
    next();
  }

  function next() {
    world = P.makeWorld(); parts = [];
    if (!S.queue.length) return finish();
    const q = S.queue[0], p = q.p, type = q.type;
    S.ch = chapterOf(p); S.phrase = p; S.seen.add(p);
    Object.assign(S, { type, phase: 'answer', built: [], me: HOME, mood: 'idle', t: 0, tries: 0, removed: [], picked: null, ok: false });
    $('title').textContent = S.ci === null ? 'Review' : S.ch.name;
    $('progress').textContent = S.queue.reduce((n, x) => n + 1 + x.rest.length, 0) + ' left';
    if (type === 'meet') { layPlanks(p.words); setTimeout(() => S.phrase === p && S.type === 'meet' && say('p-' + p.id), 400); }
    if (type === 'choice') S.options = L.choiceOptions(p);
    if (type === 'blank') { S.quiz = L.blank(p); layPlanks(p.words.map((w, i) => i === S.quiz.index ? null : w)); }
    if (type === 'fix') { S.quiz = L.fix(p); layPlanks(S.quiz.words); }
    if (type === 'build') S.tray = L.tray(p, S.ch);
    render();
  }

  /* ---------- planks ---------- */
  const widthFor = n => (P.R - P.L) / Math.max(n, 1);
  function plankFor(id, k, n, wait) {
    const w = widthFor(n);
    return P.plank({ id, k, x: P.L + w * (k + 0.5), y: -20, w, wait: wait || 0, a: (Math.random() - 0.5) * 0.7 });
  }
  function layPlanks(ids) { world.planks = ids.map((id, k) => id ? plankFor(id, k, ids.length, k * 0.08) : null).filter(Boolean); }
  function dropAll(ids) { world.planks = ids.map((id, k) => plankFor(id, k, Math.max(ids.length, S.phrase.words.length), k * 0.16)); }

  /* ---------- answering ---------- */
  function submit(ids) {
    S.said = ids;
    S.ok = L.same(ids, S.phrase.words);
    let k = 0; while (k < ids.length && ids[k] === S.phrase.words[k]) k++;
    S.firstBad = k;
    S.phase = 'drop'; S.t = 0;
    render();
  }

  function pick(word) {
    if (S.phase !== 'answer') return;
    const p = S.phrase, i = S.quiz.index, ids = (S.type === 'fix' ? S.quiz.words : p.words).map((w, k) => k === i ? word : w);
    world.planks = world.planks.filter(pl => pl.k !== i).concat(plankFor(word, i, ids.length));
    submit(ids);
  }

  // In "fix the error", first find the wrong plank.
  function accuse(k) {
    if (S.phase !== 'answer') return;
    if (k !== S.quiz.index) { S.missed[S.phrase.id] = true; S.removed.push(k); tone(220, 150, 0.2, 0.15, 'square'); toast('That one is fine. Look again.'); return render(); }
    S.picked = k; S.removed = [];
    world.planks.forEach(pl => { if (pl.k === k) P.sink(pl); });
    render();
  }

  function speak() {
    if (!S) return;
    audio();
    if (S.phase === 'told') return S.queue.length && (L.advance(S.queue, false), next());
    if (S.type === 'meet' && S.phase === 'answer') { L.advance(S.queue, true); return next(); }
    if (S.type !== 'build' || S.phase !== 'answer') return;
    if (!S.built.length) return toast('Tap some words first.');
    dropAll(S.built);
    submit(S.built.slice());
  }

  function judged() {
    const p = S.phrase;
    if (S.ok) {
      S.phase = 'cheer'; S.t = 0; S.mood = 'happy';
      say('p-' + p.id);
      tone(520, 1040, 0.25, 0.18, 'triangle');
      toast('つうじた！ Now say it out loud yourself.');
      if (p.item) world.bodies.push(P.body({ kind: p.item, x: 300, y: 20, vx: -90, va: 4 }));
    } else {
      S.phase = 'fail'; S.t = 0; S.mood = 'puzzled'; S.missed[p.id] = true; S.tries++;
      world.planks.forEach(pl => { if (pl.k >= S.firstBad) P.sink(pl); });
      if (S.firstBad === S.said.length) world.planks.forEach(P.sink);
      tone(220, 130, 0.3, 0.2, 'square');
    }
  }

  // After a miss: build gets one more try, everything else is shown the answer and comes back later.
  function afterFail() {
    S.mood = 'idle';
    if (S.type === 'build' && S.tries < 2) {
      S.phase = 'answer'; world.planks = []; S.built = S.built.slice(0, S.firstBad);
      toast(S.firstBad ? 'The first ' + S.firstBad + ' held. Fix the rest.' : 'The first word is off.', 3000);
    } else {
      S.phase = 'told'; dropAll(S.phrase.words); say('p-' + S.phrase.id);
    }
    render();
  }

  function hint() {
    if (!S || S.phase !== 'answer' || S.type === 'meet') return;
    S.missed[S.phrase.id] = true;
    if (S.type === 'build') {
      let k = 0; while (k < S.built.length && S.built[k] === S.phrase.words[k]) k++;
      S.built = S.phrase.words.slice(0, k + 1); say('w-' + S.built[k]);
    } else if (S.type === 'fix' && S.picked === null) return accuse(S.quiz.index);
    else {
      const wrong = S.type === 'choice' ? S.options.map((o, i) => L.same(o, S.phrase.words) ? -1 : i).filter(i => i >= 0) : S.quiz.options.filter(w => w !== S.phrase.words[S.quiz.index]);
      const out = wrong.find(x => !S.removed.includes(x));
      if (out !== undefined) S.removed.push(out);
    }
    render();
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
    if (en !== p.reply.en) { S.wrong.push(en); S.missed[p.id] = true; tone(220, 150, 0.2, 0.15, 'square'); say('r-' + p.id, 0.85); return render(); }
    tone(660, 1320, 0.3, 0.18, 'triangle');
    walk();
  }
  function walk() { S.phase = 'walk'; S.t = 0; S.mood = 'happy'; render(); }

  /* ---------- panel ---------- */
  function card(id) {
    const w = WORDS[id], b = document.createElement('button');
    b.className = 'card ' + w.type; b.dataset.id = id;
    b.innerHTML = '<b>' + w.kana + '</b><small>' + w.romaji + '</small>';
    return b;
  }
  function playButton(key) {
    const b = document.createElement('button'); b.className = 'say'; b.textContent = '▶'; b.setAttribute('aria-label', 'Play');
    b.onclick = () => say(key); return b;
  }
  function info(html) { const d = document.createElement('div'); d.className = 'txt'; d.innerHTML = html; return d; }
  function button(label, cls, fn) { const b = document.createElement('button'); b.className = cls; b.innerHTML = label; b.onclick = fn; return b; }
  const full = p => '<div class="jp">' + sentence(p.words) + '</div><div class="ro">' + reading(p.words) + '</div><div class="en">' + p.en + '</div>';

  function render() {
    const p = S.phrase, type = S.type, ph = S.phase, ask = $('ask'), tray = $('tray'), slots = $('slots');
    ask.innerHTML = ''; tray.innerHTML = ''; slots.innerHTML = ''; slots.hidden = true;
    const answering = ph === 'answer';
    const main = $('goBtn');
    main.textContent = ph === 'told' || type === 'meet' ? 'Continue' : 'Say it!';
    main.disabled = !(ph === 'told' || (answering && (type === 'meet' || type === 'build')));
    main.classList.remove('glow');
    $('hintBtn').disabled = !answering || type === 'meet';
    $('clearBtn').disabled = !answering || type !== 'build';
    $('panel').classList.toggle('reply', ph === 'reply' || ph === 'walk');

    if (ph === 'reply' || ph === 'walk') {
      const r = p.reply, shown = S.showReply || ph === 'walk';
      ask.append(playButton('r-' + p.id), info('<div class="jp">' + (shown ? r.kana : '🗨️ ？？？') + '</div><div class="ro">' + (shown ? r.romaji : 'Listen. What did they say?') + '</div>' + (ph === 'walk' ? '<div class="en">' + r.en + '</div>' : '')),
        button('🐢', '', () => say('r-' + p.id, 0.8)));
      if (ph === 'reply') {
        S.choices.forEach(en => { const b = button(en, 'choice', () => answer(en)); b.disabled = S.wrong.includes(en); tray.append(b); });
        if (!shown) tray.append(button('Show the words', '', () => { S.showReply = true; S.missed[p.id] = true; render(); }));
      }
      return;
    }
    if (type === 'meet') {
      ask.append(playButton('p-' + p.id), info('<div class="ro">New phrase · ' + p.situation + '</div>' + full(p)));
      p.words.forEach(id => { const c = card(id); c.querySelector('small').textContent = WORDS[id].romaji + ' · ' + WORDS[id].en; c.onclick = () => say('w-' + id); tray.append(c); });
      return;
    }
    if (ph === 'told') { ask.append(playButton('p-' + p.id), info('<div class="ro">The answer. It will come back in a moment.</div>' + full(p))); return; }
    if (ph === 'cheer') { ask.append(playButton('p-' + p.id), info(full(p))); return; }

    const task = { choice: 'Which do you say?', blank: 'Fill the gap.', fix: S.picked === null ? 'One word is wrong. Tap it.' : 'What belongs there?', build: 'Say it from memory.' }[type];
    ask.append(info('<div class="en"><b>' + p.situation + '</b></div><div class="ro">' + task + '</div>'));
    if (!answering) return;
    if (type === 'choice') {
      S.options.forEach((ids, i) => {
        // Romaji is only offered while a phrase is new.
        const b = button('<b>' + sentence(ids) + '</b>' + (save.boxes[p.id] ? '' : '<small>' + reading(ids) + '</small>'), 'choice', () => { if (S.phase !== 'answer') return; dropAll(ids); submit(ids); });
        b.dataset.ok = L.same(ids, p.words) ? '1' : ''; b.disabled = S.removed.includes(i); tray.append(b);
      });
    } else if (type === 'blank') {
      S.quiz.options.forEach(id => { const c = card(id); c.disabled = S.removed.includes(id); c.onclick = () => pick(id); tray.append(c); });
    } else if (type === 'fix') {
      if (S.picked === null) S.quiz.words.forEach((id, k) => { const c = card(id); c.disabled = S.removed.includes(k); c.onclick = () => accuse(k); tray.append(c); });
      else S.quiz.options.forEach(id => { const c = card(id); c.disabled = S.removed.includes(id); c.onclick = () => pick(id); tray.append(c); });
    } else {
      slots.hidden = false;
      if (!S.built.length) slots.innerHTML = '<span class="empty">Tap words in order.</span>';
      S.built.forEach((id, k) => { const c = card(id); c.onclick = () => { if (S.phase !== 'answer') return; S.built.splice(k, 1); render(); }; slots.append(c); });
      S.tray.forEach(id => { const c = card(id); c.onclick = () => { if (S.phase !== 'answer' || S.built.length >= 8) return; S.built.push(id); say('w-' + id); render(); }; tray.append(c); });
    }
  }

  /* ---------- sheets ---------- */
  function sheet(html) { const o = $('overlay'); o.innerHTML = '<div class="sheet">' + html + '</div>'; o.classList.add('show'); return o; }
  const closeSheet = () => $('overlay').classList.remove('show');

  function menu() {
    S = null; world = P.makeWorld();
    const due = L.due(save.boxes, today()).length;
    const o = sheet('<h1>Tokyo Bridges</h1><p><span class="seal">とうきょう の たび</span></p><p>Learn the Japanese you need on a visit. <b>Your words become the bridge</b>: choose them, repair them, then say them from memory.</p><div id="places"></div><button class="wide" id="openBook">📖 Phrasebook</button>');
    const places = o.querySelector('#places');
    if (due) places.append(button('🔁 Daily review<small>' + due + (due === 1 ? ' phrase is due' : ' phrases are due') + '</small>', 'wide primary', () => { audio(); closeSheet(); start(L.reviewQueue(save.boxes, today()), null); }));
    CHAPTERS.forEach((c, i) => {
      const known = c.phrases.filter(p => save.boxes[p.id]).length;
      places.append(button((save.stamps[c.id] ? '💮 ' : '') + (i + 1) + '. ' + c.name + '<small>' + known + ' of ' + c.phrases.length + ' phrases learned</small>', 'wide', () => { audio(); intro(i); }));
    });
    $('openBook').onclick = () => book();
  }
  function intro(i) {
    const c = CHAPTERS[i];
    const o = sheet('<span class="seal">' + c.jp + '</span><h2>' + c.name + '</h2><p>' + c.tip + '</p><p>Answer before you hear it. A miss is fine: it comes back.</p><button class="wide primary" id="begin">いきましょう！ Let’s go</button><button class="wide" id="back">Back</button>');
    $('begin').onclick = () => { audio(); closeSheet(); start(L.chapterQueue(c, save.boxes), i); };
    $('back').onclick = menu;
  }
  function list(into, c) {
    c.phrases.forEach(p => {
      const row = document.createElement('div'); row.className = 'row';
      row.append(playButton('p-' + p.id), info('<b>' + sentence(p.words) + '</b><small>' + reading(p.words) + '</small>' + p.en));
      into.append(row);
    });
  }
  function book() {
    // Looking a phrase up mid-exercise counts as help.
    if (S && S.phase === 'answer' && S.type !== 'meet') S.missed[S.phrase.id] = true;
    const o = sheet('<h2>Phrasebook</h2><div id="list"></div><button class="wide primary" id="close">Close</button>');
    const into = o.querySelector('#list');
    CHAPTERS.forEach(c => { const h = document.createElement('p'); h.innerHTML = '<span class="seal">' + c.name + '</span>'; into.append(h); list(into, c); });
    $('close').onclick = () => S && S.phase !== 'done' ? closeSheet() : menu();
  }
  function finish() {
    S.phase = 'done';
    const missed = [];
    S.seen.forEach(p => {
      const clean = !S.missed[p.id], old = save.boxes[p.id];
      // Practising again before a phrase is due does not push it further out.
      if (!(clean && old && old.due > today())) save.boxes[p.id] = L.grade(old, clean, today());
      if (!clean) missed.push(p);
    });
    if (S.ci !== null) save.stamps[CHAPTERS[S.ci].id] = true;
    persist(); tone(520, 1560, 0.5, 0.2, 'triangle');
    const c = S.ci === null ? null : CHAPTERS[S.ci], last = !c || S.ci === CHAPTERS.length - 1;
    const o = sheet('<div class="stamp">' + (c ? c.jp : 'ふくしゅう') + '</div><h2>' + (c ? 'Stamp collected!' : 'Review done!') + '</h2><p>' + (S.seen.size - missed.length) + ' of ' + S.seen.size + ' with no help. ' + (missed.length ? 'These come back first:' : 'Come back tomorrow to keep them.') + '</p><div id="list"></div><button class="wide primary" id="nx">' + (last ? 'All places' : 'Next: ' + CHAPTERS[S.ci + 1].name) + '</button><button class="wide" id="back">All places</button>');
    list(o.querySelector('#list'), { phrases: missed });
    $('nx').onclick = () => last ? menu() : intro(S.ci + 1);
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
    else if (S.phase === 'cheer' && S.t > 2) (S.type === 'choice' || S.type === 'blank' ? walk() : hear());
    else if (S.phase === 'fail' && S.t > 1.8) afterFail();
    else if (S.phase === 'walk') {
      S.me = Math.min(FAR - 34, HOME + Math.max(0, S.t - 0.3) * 150);
      if (S.me > P.L && S.me < P.R) P.jolt(world, S.me, 90 * dt);
      if (S.t > 2.4) { L.advance(S.queue, true); next(); }
    }
  }

  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const s = Math.min(w / 400, h / 300) * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#f3ead7'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(s, 0, 0, s, (cv.width - 400 * s) / 2, (cv.height - 300 * s) / 2 - 10 * s);
    ctx.lineJoin = 'round';
    ART.scene(ctx, S && S.ch ? S.ch.id : 'arrive', time);
    ART.rails(ctx, world);
    for (const p of world.planks) if (!p.gone && p.wait <= 0) ART.plank(ctx, p, WORDS[p.id]);
    // The empty space in a fill-the-gap bridge.
    if (S && S.type === 'blank' && S.phase === 'answer') { const w = widthFor(S.phrase.words.length), x = P.L + w * (S.quiz.index + 0.5); ART.plank(ctx, { x, y: P.surface(world, x), a: 0, w }, null); }
    const me = S ? S.me : HOME, mood = S ? S.mood : 'idle';
    ART.person(ctx, 'me', me, P.surface(world, me), time, S && S.phase === 'walk' && me < FAR - 34, mood);
    ART.person(ctx, S && S.ch ? S.ch.who : 'staff', FAR, P.DECK, time, false, mood === 'puzzled' ? 'puzzled' : S && S.phase === 'walk' ? 'happy' : 'idle');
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
  $('clearBtn').onclick = () => { if (S && S.phase === 'answer') { S.built = []; render(); } };
  $('hintBtn').onclick = hint;
  $('menuBtn').onclick = menu;
  $('bookBtn').onclick = book;
  $('soundBtn').textContent = save.mute ? '🔇' : '🔊';
  $('soundBtn').onclick = () => { save.mute = !save.mute; persist(); $('soundBtn').textContent = save.mute ? '🔇' : '🔊'; };

  // Handy for automated play-testing.
  window.__tb = { state: () => S };

  getPack();
  menu();
  requestAnimationFrame(frame);
})();
