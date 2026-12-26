(function () {
  const { WORDS, WAVES, orderWords, sentenceKey, sentenceKana } = DATA, P = PHYS, L = LOGIC;
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const STEP = 34, SHRINE_X = 62;

  /* ---------- saved progress (this browser only) ---------- */
  const SAVE = 'bridge-breakers-v1';
  let save = { unlocked: 0, mastery: {}, used: {}, best: 0, mute: false };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE)) || {}); } catch (e) { /* storage unavailable */ }
  const persist = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (e) { /* ignore */ } };

  /* ---------- sound: voice clips and synthesised hits ---------- */
  let ac = null; const clips = {};
  function audio() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function load(key) {
    if (!clips[key]) clips[key] = fetch('audio/' + key + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b => new Promise((res, rej) => audio().decodeAudioData(b, res, rej))).catch(() => { delete clips[key]; return null; });
    return clips[key];
  }
  let voice = null, voiceTurn = 0;
  async function say(keys) {
    if (save.mute || !audio()) return;
    const mine = ++voiceTurn;
    const bufs = await Promise.all([].concat(keys).map(load));
    if (mine !== voiceTurn) return;
    if (voice) voice.forEach(s => { try { s.stop(); } catch (e) { /* already stopped */ } });
    let at = ac.currentTime + 0.02;
    voice = bufs.filter(Boolean).map(b => { const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(at); at += Math.max(0.3, b.duration - 0.15); return s; });
  }
  function noise(dur, freq, vol, type) {
    if (save.mute || !ac) return;
    const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = type || 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
  }
  function thump(vol, freq) {
    if (save.mute || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.frequency.setValueAtTime(freq || 150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.23);
  }

  /* ---------- state ---------- */
  let world = P.makeWorld(), S = null, shake = 0, freeze = 0, parts = [], time = 0, toastTimer = 0;
  const enemies = () => world.bodies.filter(b => b.enemy && !b.gone);
  const props = () => world.bodies.filter(b => b.prop && !b.gone);

  function toast(msg, ms) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms || 2200);
  }

  function spawn(x) {
    const def = S.queue.shift(); if (!def) return;
    const boss = !!S.wave.boss && def.adj === 'ookii' && def.kind === S.wave.boss;
    const r = boss ? 27 : def.adj === 'ookii' ? 22 : def.adj === 'chiisai' ? 13 : 17;
    world.bodies.push(P.body({ enemy: true, kind: def.kind, adj: def.adj, x, y: P.surface(world, x) - r - 40, r, m: boss ? 3 : r / 17, hp: boss ? 3 : 1, maxHp: boss ? 3 : 1, boss, seed: Math.random() * 6 }));
  }

  function startWave(i) {
    world = P.makeWorld(); parts = [];
    S = { i, wave: WAVES[i], queue: WAVES[i].enemies.slice(), turn: 0, lanterns: 3, score: 0, combo: 0, built: [], phase: 'aim', t: 0, pending: [], order: null, hint: false };
    spawn(290); spawn(345);
    $('waveName').textContent = (i + 1) + '. ' + S.wave.name;
    nextOrder(); say('hajime');
    setTimeout(() => S.i === i && S.turn === 0 && !S.built.length && speakOrder(), 900);
  }

  /* ---------- orders ---------- */
  function nextOrder() {
    const alive = enemies().filter(e => !e.over).sort((a, b) => a.x - b.x);
    if (!alive.length) return;
    const n = S.wave.orders.length, ti = S.turn % n;
    const boss = alive.find(e => e.boss);
    const target = boss && S.turn % 2 === 0 ? boss : alive[0];
    const tpl = S.wave.orders[ti], words = orderWords(tpl, target);
    const key = S.i + ':' + ti, level = Math.min(2, save.mastery[key] || 0);
    S.order = { words, key, level, cmd: L.parse(words).cmd, target };
    S.hint = false;
    renderPanel();
  }
  const speakOrder = () => S && S.order && say(sentenceKey(S.order.words));
  const helpLevel = () => S.hint ? 0 : S.order.level;

  function english(cmd) {
    const np = n => (n.adj ? WORDS[n.adj].en + ' ' : '') + WORDS[n.kind].en;
    const v = WORDS[cmd.verb].en;
    let s = v[0].toUpperCase() + v.slice(1) + ' the ' + np(cmd.obj);
    if (cmd.from) s += cmd.from.kind === 'sora' ? ' from the sky' : ' off the ' + np(cmd.from);
    if (cmd.to) s += cmd.to.kind === 'kawa' ? ' into the river' : ' onto the ' + np(cmd.to);
    return s + '.';
  }

  /* ---------- panel ---------- */
  function card(id, extra) {
    const w = WORDS[id], b = document.createElement('button');
    b.className = 'card ' + w.type + (extra || '');
    b.dataset.id = id;
    const faded = (save.used[id] || 0) >= 5;
    b.innerHTML = '<b>' + w.kana + '</b><small>' + (faded ? '&nbsp;' : w.romaji) + '</small>';
    b.title = w.en;
    return b;
  }

  // Every verb and particle learned so far, but only the nouns and describing words this wave can use.
  function trayWords(i) {
    const w = WAVES[i], here = new Set([].concat(...w.orders, ...w.enemies.map(e => [e.kind, e.adj])));
    return WAVES.slice(0, i + 1).reduce((a, x) => a.concat(x.new), []).filter(id => ['verb', 'particle'].includes(WORDS[id].type) || here.has(id) || id === 'kawa');
  }

  function renderPanel() {
    const o = S.order, lv = helpLevel(), box = $('order');
    box.innerHTML = '';
    const btn = document.createElement('button'); btn.className = 'say'; btn.textContent = '▶'; btn.setAttribute('aria-label', 'Hear the order'); btn.onclick = speakOrder;
    const txt = document.createElement('div'); txt.className = 'txt';
    if (lv === 0) txt.innerHTML = '<div class="jp">' + sentenceKana(o.words) + '</div><div class="ro">' + o.words.map(w => WORDS[w].romaji).join(' ') + '</div><div class="en">' + english(o.cmd) + '</div>';
    else if (lv === 1) txt.innerHTML = '<div class="en">' + english(o.cmd) + '</div><div class="ro">Now say it in Japanese. ▶ plays it.</div>';
    else txt.innerHTML = '<div class="jp">？？？</div><div class="ro">Listen with ▶ and build what you hear.</div>';
    box.append(btn, txt);

    const slots = $('slots'); slots.innerHTML = '';
    if (!S.built.length) slots.innerHTML = '<span class="empty">Tap cards to build the command. The verb goes last.</span>';
    S.built.forEach((id, k) => { const c = card(id); c.onclick = () => { if (S.phase !== 'aim') return; S.built.splice(k, 1); renderPanel(); }; slots.append(c); });

    // With full help, the next card to tap glows.
    let next = null;
    if (lv === 0 && S.built.every((w, k) => o.words[k] === w)) next = o.words[S.built.length] || null;
    const tray = $('tray'); tray.innerHTML = '';
    const rank = { noun: 0, adj: 1, particle: 2, verb: 3 };
    trayWords(S.i).sort((a, b) => rank[WORDS[a].type] - rank[WORDS[b].type]).forEach(id => {
      const c = card(id, id === next ? ' glow' : '');
      c.onclick = () => { if (S.phase !== 'aim' || S.built.length >= 10) return; S.built.push(id); say(id); renderPanel(); };
      tray.append(c);
    });
    $('goBtn').classList.toggle('glow', lv === 0 && S.built.join() === o.words.join());
    ['goBtn', 'clearBtn', 'hintBtn'].forEach(id => $(id).disabled = S.phase !== 'aim');
    $('lanterns').textContent = '●'.repeat(S.lanterns) + '○'.repeat(3 - S.lanterns);
    $('score').textContent = S.score;
  }

  /* ---------- carrying out a command ---------- */
  // A hand animation is a list of keyframes; `at` actions fire at a given moment.
  function act(dur, frames, at, fn) { S.pending.push({ t: 0, dur, frames, at, fn, done: false }); }

  function knockOut(e, vx, vy, bonus) {
    if (e.maxHp > 1 && e.hp > 1) {
      e.hp--; e.vx = Math.abs(vx) * 0.45; e.vy = -300; e.down = 1;
      toast('The great ogre staggers! ' + e.hp + ' to go.');
    } else {
      e.hp = 0; e.over = true; e.down = 1; e.vx = vx; e.vy = vy;
    }
    e.va = (vx < 0 ? -1 : 1) * 9;
    impact(e.x, e.y, 1);
    enemies().forEach(o => {
      if (o !== e && !o.over && Math.abs(o.x - e.x) < 62 && bonus) { o.down = 1; o.vy = -150; o.vx = (o.x < e.x ? -1 : 1) * 90; o.va = o.vx / 8; }
    });
  }
  function shove(e, vx, vy) { e.down = 1; e.vx = vx; e.vy = vy; e.va = vx / e.r; impact(e.x, e.y, 0.5); }

  function impact(x, y, power) {
    freeze = 0.09 * power; shake = 9 * power; thump(0.5 * power, 170); noise(0.18, 1400, 0.5 * power);
    for (let i = 0; i < 16 * power; i++) { const a = Math.random() * 7, v = 60 + Math.random() * 180; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.45, r: 2 + Math.random() * 3, col: ART.INK }); }
  }

  function execute(cmd, good) {
    const find = n => n && L.find(enemies().filter(e => !e.over), n);
    const isProp = n => n && (n.kind === 'iwa' || n.kind === 'taru');
    const name = n => (n.adj ? WORDS[n.adj].kana : '') + WORDS[n.kind].kana;
    for (const n of [cmd.obj, cmd.to]) {
      if (n && !['kawa', 'hashi', 'sora', 'iwa', 'taru'].includes(n.kind) && !find(n)) { toast('There is no ' + name(n) + ' on the bridge.'); return false; }
    }
    if (cmd.from && !['sora', 'hashi'].includes(cmd.from.kind)) { toast('から works here with そら (sky) or はし (bridge).'); return false; }
    const obj = isProp(cmd.obj) ? null : find(cmd.obj), to = cmd.to, foe = to && !isProp(to) ? find(to) : null;
    const river = !!to && to.kind === 'kawa', offBridge = !!cmd.from && cmd.from.kind === 'hashi';
    const ko = good && (river || offBridge);
    const verb = cmd.verb;

    if (!obj) { // a rock or a barrel
      const p = P.body({ prop: true, kind: cmd.obj.kind, x: 40, y: 60, r: 16, m: 2.2, held: true, life: 3 });
      world.bodies.push(p);
      const tx = () => foe ? foe.x : river ? 210 : 200;
      const strike = () => { p.homing = foe; p.good = good; };
      if (verb === 'otosu') {
        const x = tx();
        p.x = x; p.y = cmd.from && cmd.from.kind === 'sora' ? -24 : 70;
        if (river) p.over = true;
        act(0.75, [[x - 70, -40, 0.8], [p.x, p.y - 18, 1.3], [p.x, p.y - 18, 1.3]], 0.42, () => { p.held = false; p.vy = 320; strike(); noise(0.3, 700, 0.3, 'bandpass'); });
      } else if (verb === 'nageru') {
        act(0.6, [[-10, 90, 0], [56, 74, 0.2], [70, 80, 0.4]], 0.3, () => { p.held = false; const v = P.aim(p.x, p.y, tx(), foe ? foe.y : P.WATER, 0.55); p.vx = v.vx; p.vy = v.vy; p.va = 12; if (river) p.over = true; strike(); noise(0.25, 900, 0.3, 'bandpass'); });
      } else { // push or pull the object along the bridge
        const dir = verb === 'osu' ? 1 : -1, x = dir > 0 ? 80 : 320;
        p.x = x; p.y = P.surface(world, x) - p.r - 2;
        act(0.6, [[x - 70 * dir, p.y, dir > 0 ? 0 : Math.PI], [x - 30 * dir, p.y, dir > 0 ? 0 : Math.PI], [x, p.y, dir > 0 ? 0 : Math.PI]], 0.3, () => { p.held = false; p.vx = dir * 420; if (river) { p.over = true; p.vy = -250; } strike(); });
      }
      if (to && !river && !foe) toast('It lands on the bridge.');
      return true;
    }

    const e = obj, ex = () => e.x, ey = () => e.y;
    if (verb === 'osu') {
      const dir = foe && foe !== e ? Math.sign(foe.x - e.x) || 1 : 1, face = dir > 0 ? 0 : Math.PI;
      act(0.55, [[ex() - 90 * dir, ey(), face], [ex() - 60 * dir, ey(), face], [ex() + 16 * dir, ey(), face]], 0.34, () => {
        if (ko) knockOut(e, 190, -380, true);
        else if (good) shove(e, 330 * dir, -240);
        else if (river) shove(e, 110, -200);
        else shove(e, 150 * dir, -130);
      });
    } else if (verb === 'hiku') {
      act(0.7, [[ex() - 40, 40, 1.2], [ex(), ey() - e.r - 12, 1.57], [ex() - 70, ey() - 90, 1.2]], 0.36, () => {
        if (ko) knockOut(e, -130, -430, true);
        else shove(e, good ? -200 : -110, -180);
      });
    } else if (verb === 'otosu') {
      const x = foe && foe !== e ? foe.x : to && (to.kind === 'iwa' || to.kind === 'taru') ? Math.min(340, e.x + 50) : e.x;
      e.held = true; e.grounded = false; e.lift = { x, y: 90, t: 0, x0: e.x, y0: e.y };
      act(0.85, [[ex(), ey() - 30, 1.57], [x, 62, 1.57], [x, 62, 1.57]], 0.6, () => {
        e.held = false; e.lift = null; e.x = x; e.y = 90; e.vx = 0; e.vy = 450;
        if (ko) { e.hp > 1 ? knockOut(e, 120, 200, true) : (e.hp = 0, e.over = true, e.down = 1, P.jolt(world, x, 260), impact(x, P.DECK, 1)); }
        else { e.down = 1; if (river) e.vx = 40; }
        if (foe && foe !== e && good) knockOut(foe, 160, -340, false);
      });
    } else { // throw
      act(0.65, [[ex() - 80, ey() - 10, 0], [ex() - e.r - 8, ey(), -0.3], [ex() + 20, ey() - 70, -1.1]], 0.36, () => {
        if (ko) knockOut(e, offBridge || e.x > 200 ? 170 : -130, -490, true);
        else if (to && to.kind === 'sora') { shove(e, 0, -640); }
        else if (foe && foe !== e) { const v = P.aim(e.x, e.y, foe.x, foe.y, 0.45); shove(e, v.vx, v.vy); }
        else shove(e, river ? 90 : 150, -260);
      });
    }
    return true;
  }

  function strike() {
    if (S.phase !== 'aim') return;
    audio();
    const r = L.parse(S.built);
    if (!r.ok) { toast(r.msg, 3000); return; }
    const cmd = r.cmd, o = S.order;
    // "From the sky" is where rocks and barrels come from anyway, so adding it is never wrong.
    const cmp = Object.assign({}, cmd);
    if (cmp.from && cmp.from.kind === 'sora' && !o.cmd.from) delete cmp.from;
    const good = L.follows(cmp, o.cmd, enemies().filter(e => !e.over));
    if (!execute(cmd, good)) return;
    S.good = good; S.phase = 'act'; S.t = 0;
    say(S.built.join() === o.words.join() ? sentenceKey(o.words) : S.built);
    S.built.forEach(id => save.used[id] = (save.used[id] || 0) + 1);
    if (good) {
      S.combo++; S.score += 100 * S.combo;
      if (!S.hint) save.mastery[o.key] = (save.mastery[o.key] || 0) + 1;
      toast('いいね！ ' + (S.combo > 1 ? '×' + S.combo : 'Just as ordered.'));
    } else {
      S.combo = 0;
      if (save.mastery[o.key]) save.mastery[o.key]--;
      toast('That happened, but the order was: ' + sentenceKana(o.words), 3200);
    }
    persist();
    renderPanel();
  }

  /* ---------- turn flow ---------- */
  function endResolve() {
    world.bodies = world.bodies.filter(b => !b.gone && !b.prop);
    S.phase = 'walk'; S.t = 0;
    enemies().forEach(e => { e.walking = !e.down && !e.over; e.wasDown = e.down; });
  }
  function endWalk() {
    for (const e of enemies()) {
      e.walking = false;
      if (e.wasDown) e.down = 0;
      if (!e.over && e.x - e.r < SHRINE_X - 6) {
        e.gone = true; S.lanterns--; S.combo = 0; shake = 10; thump(0.6, 90);
        toast('A spirit reached the shrine!');
      }
    }
    world.bodies = world.bodies.filter(b => !b.gone);
    S.turn++; S.built = [];
    if (S.lanterns <= 0) return lose();
    spawn(372);
    if (!enemies().length && !S.queue.length) return win();
    S.phase = 'aim';
    nextOrder();
    setTimeout(speakOrder, 500);
  }

  function sheet(html) { const o = $('overlay'); o.innerHTML = '<div class="sheet">' + html + '</div>'; o.classList.add('show'); return o; }
  const closeSheet = () => $('overlay').classList.remove('show');

  function intro(i) {
    const w = WAVES[i];
    const o = sheet('<span class="seal">Wave ' + (i + 1) + ' of ' + WAVES.length + '</span><h2>' + w.name + '</h2><p>New words. Tap each one to hear it.</p><div class="words"></div><p>' + w.lesson + '</p><button class="wide primary" id="begin">はじめ！ Begin</button>');
    w.new.forEach(id => { const c = card(id); c.innerHTML = '<b>' + WORDS[id].kana + '</b><small>' + WORDS[id].romaji + '</small><small>' + WORDS[id].en + '</small>'; c.onclick = () => say(id); o.querySelector('.words').append(c); });
    $('begin').onclick = () => { audio(); closeSheet(); startWave(i); };
  }
  function menu() {
    const o = sheet('<h1>Bridge Breakers</h1><p><span class="seal">はし の ばんにん</span></p><p>Spirits are crossing to the shrine. Command the guardian in Japanese and send them into the river.</p><p><b>Read or hear the order</b>, tap the word cards to build it, then <b>Strike!</b></p><div id="waves"></div>' + (save.best ? '<p>Best score in a wave: ' + save.best + '</p>' : ''));
    WAVES.forEach((w, i) => {
      const b = document.createElement('button'); b.className = 'wide' + (i === Math.min(save.unlocked, WAVES.length - 1) ? ' primary' : '');
      b.textContent = (i + 1) + '. ' + w.name; b.disabled = i > save.unlocked;
      b.onclick = () => { audio(); intro(i); };
      o.querySelector('#waves').append(b);
    });
  }
  function win() {
    S.phase = 'over';
    save.unlocked = Math.max(save.unlocked, S.i + 1); save.best = Math.max(save.best, S.score); persist(); say('mamotta');
    const last = S.i === WAVES.length - 1;
    sheet('<span class="seal">まもった！</span><h2>' + (last ? 'The bridge stands. You beat the great ogre!' : 'The bridge held.') + '</h2><p>Score ' + S.score + ' · lanterns left ' + S.lanterns + '</p><button class="wide primary" id="nx">' + (last ? 'Waves' : 'Next wave') + '</button><button class="wide" id="again">Play this wave again</button>');
    $('nx').onclick = () => last ? menu() : intro(S.i + 1);
    $('again').onclick = () => { closeSheet(); startWave(S.i); };
  }
  function lose() {
    S.phase = 'over'; say('mouichido'); renderPanel();
    sheet('<span class="seal">もういちど</span><h2>The lanterns went out.</h2><p>The words you learned are still yours. Once more?</p><button class="wide primary" id="again">Try again</button><button class="wide" id="back">Waves</button>');
    $('again').onclick = () => { closeSheet(); startWave(S.i); };
    $('back').onclick = menu;
  }

  /* ---------- loop ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  function handAt(a) {
    const k = Math.min(0.999, a.t / a.dur) * (a.frames.length - 1), i = Math.floor(k), t = k - i, p = a.frames[i], q = a.frames[i + 1];
    return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
  }

  function update(dt) {
    time += dt;
    shake = Math.max(0, shake - dt * 30);
    parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; });
    parts = parts.filter(p => p.life > 0);
    if (freeze > 0) { freeze -= dt; return; }
    if (S) {
      S.t += dt;
      for (const a of S.pending) {
        a.t += dt;
        if (!a.done && a.t >= a.at) { a.done = true; a.fn(); }
      }
      S.pending = S.pending.filter(a => a.t < a.dur);
      for (const e of world.bodies) if (e.lift) {
        const k = e.lift; k.t = Math.min(1, k.t + dt / 0.45);
        e.x = lerp(k.x0, k.x, k.t); e.y = lerp(k.y0, k.y, k.t); e.a = Math.sin(time * 14) * 0.4; e.vx = e.vy = 0;
      }
      // A rock or barrel aimed at a spirit always connects.
      for (const p of props()) {
        const f = p.homing;
        if (f && !f.gone) {
          p.homeT = (p.homeT || 0) + dt;
          if (Math.hypot(f.x - p.x, f.y - p.y) < f.r + p.r + 8 || p.homeT > 0.9) {
            p.homing = null;
            if (p.good) knockOut(f, f.x > 200 ? 200 : -160, -420, true); else shove(f, 90, -160);
            p.vy = -220; p.vx *= -0.3;
          }
        }
      }
      if (S.phase === 'walk') for (const e of enemies()) if (e.walking && e.grounded) e.vx = -STEP / 0.8 * Math.pow(0.04, -dt / 3);
    }
    for (let i = 0; i < 3; i++) P.step(world, dt / 3);
    for (const ev of world.events) {
      if (ev.type === 'splash') {
        noise(0.55, 900, 0.7); thump(0.25, 110); shake = Math.max(shake, 4);
        for (let i = 0; i < 22; i++) parts.push({ x: ev.x + (Math.random() - 0.5) * 26, y: ev.y, vx: (Math.random() - 0.5) * 150, vy: -100 - Math.random() * 260, life: 0.7, r: 2 + Math.random() * 3, col: ART.BLUE });
      } else if (ev.type === 'thud') { thump(Math.min(0.4, ev.power / 1500), 100); }
      else impact(ev.x, ev.y, 0.4);
    }
    world.events.length = 0;
    if (!S) return;
    if (S.phase === 'act') {
      const settled = !S.pending.length && !world.bodies.some(b => !b.gone && (b.held || b.over || b.homing)) && (P.calm(world) || S.t > 2.8);
      if ((S.t > 1 && settled) || S.t > 4.5) endResolve();
    } else if (S.phase === 'walk' && S.t > 0.8) endWalk();
  }

  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const s = Math.min(w / 400, h / 330) * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#f3ead7'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(s, 0, 0, s, (cv.width - 400 * s) / 2 + (Math.random() - 0.5) * shake * s, (cv.height - 330 * s) / 2 - 30 * s + (Math.random() - 0.5) * shake * s);
    ctx.lineJoin = 'round';
    ART.background(ctx, time, P);
    ART.shrine(ctx, S ? S.lanterns : 3);
    ART.bridge(ctx, world, P);
    for (const b of world.bodies) if (!b.gone) b.enemy ? ART.spirit(ctx, b, time) : ART.prop(ctx, b);
    // Mark the spirit the order is about while full help is showing.
    if (S && S.phase === 'aim' && S.order && helpLevel() === 0 && !S.order.target.gone) {
      const e = S.order.target; ctx.fillStyle = ART.RED; ctx.beginPath(); const y = e.y - e.r - 30 + Math.sin(time * 5) * 3;
      ctx.moveTo(e.x - 7, y - 8); ctx.lineTo(e.x + 7, y - 8); ctx.lineTo(e.x, y + 3); ctx.fill();
    }
    if (S) for (const a of S.pending) { const [x, y, ang] = handAt(a); ART.hand(ctx, x, y, ang, a.done); }
    for (const p of parts) { ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  let last = 0;
  function frame(ts) {
    const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts;
    update(dt); draw();
    requestAnimationFrame(frame);
  }

  $('goBtn').onclick = strike;
  $('clearBtn').onclick = () => { if (S && S.phase === 'aim') { S.built = []; renderPanel(); } };
  $('hintBtn').onclick = () => { if (S && S.phase === 'aim') { S.hint = true; renderPanel(); speakOrder(); } };
  $('menuBtn').onclick = menu;
  $('soundBtn').textContent = save.mute ? '🔇' : '🔊';
  $('soundBtn').onclick = () => { save.mute = !save.mute; persist(); $('soundBtn').textContent = save.mute ? '🔇' : '🔊'; };
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && !$('overlay').classList.contains('show')) { e.preventDefault(); strike(); } });

  // Handy for automated play-testing.
  window.__bb = { state: () => S, enemies, startWave: i => { closeSheet(); startWave(i); } };

  menu();
  requestAnimationFrame(frame);
})();
