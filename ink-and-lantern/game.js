/* Screens and turn flow. */
(function () {
  const { CARDS, LESSONS, ENEMIES, PROMPTS } = DATA;
  const E = ENGINE, BY = E.BY, app = document.getElementById('app');
  document.body.insertAdjacentHTML('afterbegin', ART.DEFS);

  /* ---------- saved data ---------- */
  const KEY = 'ink-and-lantern-v1';
  let save = { srs: {}, run: null, wins: 0, romaji: true };
  function load(snapshot) {
    try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage off */ }
    if (snapshot && snapshot.save) save = snapshot.save;
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage off */ } }
  const card = id => save.srs[id];
  const tierOf = id => E.tier(card(id));
  function mark(ids, right) {
    for (const id of new Set(ids)) save.srs[id] = E.grade(card(id) || E.fresh(), right, Date.now());
    persist();
  }

  /* ---------- helpers ---------- */
  let S = { screen: 'title' };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const run = () => save.run;
  const known = () => LESSONS.slice(0, run().floor + 1).flatMap(l => l.cards);
  const showRomaji = id => save.romaji && tierOf(id) < 2;
  const sentenceKey = ids => 's_' + ids.join('-');
  // A goal has its own recorded sentence; anything else plays word by word.
  function sayBuilt(ids, slow) {
    const recorded = E.GOALS.some(g => E.orders(g.ids).some(o => o.join() === ids.join()));
    SOUND.say(recorded ? sentenceKey(ids) : ids, slow);
  }
  const kanaLine = ids => ids.map(i => BY[i].kana).join(' ');
  const romaLine = ids => ids.map(i => BY[i].romaji).join(' ');

  function cardHTML(id, attrs, extra) {
    const c = BY[id];
    return `<button class="card ${c.type} ${extra || ''}" ${attrs} aria-label="${c.kana} ${c.romaji}">${ART.icon(id)}<span class="kana">${c.kana}</span>${showRomaji(id) ? `<span class="ro">${c.romaji}</span>` : ''}</button>`;
  }
  const listen = (keys, label) => `<button class="small" data-a="say" data-k="${keys}">🔊 ${label || 'Listen'}</button><button class="small" data-a="slow" data-k="${keys}">🐢 Slow</button>`;
  function mic() {
    if (!SOUND.canRecord() || S.noMic) return '<p class="dim">Say it aloud, then listen again and compare.</p>';
    return `<div class="row"><button class="small" data-a="rec">${SOUND.recording() ? '⏹ Stop' : '🎙 Record me'}</button>${SOUND.hasMine() ? '<button class="small" data-a="mine">▶ My voice</button>' : ''}</div>`;
  }

  /* ---------- run flow ---------- */
  function newRun() {
    save.run = { floor: 0, hp: 40, max: 40, ink: 0, reach: 0, calm: 0, guard: 0 };
    persist();
    startFloor();
  }
  function startFloor() {
    const lesson = LESSONS[run().floor];
    SOUND.clear();
    const unseen = lesson.cards.filter(id => !card(id));
    S = { screen: 'learn', lesson, queue: lesson.cards, i: 0, step: unseen.length ? 'meet' : 'tip', noMic: S.noMic };
    render();
    if (S.step === 'meet') SOUND.say(S.queue[0]);
  }
  function startQuiz() {
    S.step = 'quiz';
    S.quiz = shuffle(S.queue);
    S.i = 0;
    askQuiz();
  }
  function askQuiz() {
    const id = S.quiz[S.i];
    const others = shuffle(known().filter(x => x !== id)).slice(0, 2);
    S.options = shuffle([id, ...others]);
    S.wrong = null;
    S.tried = [];
    SOUND.clear();
    render();
    SOUND.say(id);
  }

  /* ---------- combat ---------- */
  function startFight() {
    const foe = ENEMIES[run().floor];
    S = { screen: 'fight', foe, hp: foe.hp, phase: 'attack', built: [], asked: false, noMic: S.noMic, note: foe.name + ' blocks the path!' };
    nextAttack();
  }
  const bossStage = () => (!S.foe.boss ? 0 : S.hp <= S.foe.hp * 0.25 ? 3 : S.hp <= S.foe.hp * 0.6 ? 2 : 1);

  function chooseGoal() {
    const have = new Set(known()), stage = bossStage(), now = Date.now();
    let pool = E.GOALS.filter(g => g.ids.every(i => have.has(i)));
    if (stage === 3) pool = pool.filter(g => g.kind === 'request');
    else {
      pool = pool.filter(g => g.kind !== 'request' || (run().hp < run().max && !S.asked));
      if (stage === 2) pool = pool.filter(g => Object.keys(g.parse.roles).length > 1);
    }
    // Favour this floor's new words and anything due for review; avoid repeating the last goal.
    const fresh = LESSONS[run().floor].cards;
    const weight = g => 1 + 3 * g.ids.filter(i => fresh.includes(i)).length + g.ids.filter(i => card(i) && card(i).due <= now).length * 0.5;
    const choices = pool.length > 1 ? pool.filter(g => !S.goal || g.ids.join() !== S.goal.ids.join()) : pool;
    let r = Math.random() * choices.reduce((n, g) => n + weight(g), 0);
    return choices.find(g => (r -= weight(g)) <= 0) || choices[0];
  }
  function makeHand(goal) {
    const have = known(), ofType = t => have.filter(i => BY[i].type === t);
    const nouns = goal.ids.filter(i => BY[i].type === 'noun');
    for (const n of shuffle(ofType('noun'))) if (nouns.length < 4 && !nouns.includes(n)) nouns.push(n);
    const verbs = goal.ids.filter(i => BY[i].type === 'verb');
    for (const v of ['tataku', ...shuffle(ofType('verb'))]) if (verbs.length < 2 && !verbs.includes(v)) verbs.push(v);
    return [...shuffle(nouns), ...ofType('particle'), ...ofType('please'), ...shuffle(verbs)];
  }
  function nextAttack() {
    S.phase = 'attack';
    S.built = [];
    S.missed = false;
    S.peek = false;
    S.hinted = false;
    S.goal = chooseGoal();
    S.hand = makeHand(S.goal);
    // Help level follows the weakest word in the goal.
    S.help = Math.min(...S.goal.ids.filter(i => BY[i].type !== 'particle').map(tierOf));
    render();
    if (S.help === 3) SOUND.say(sentenceKey(S.goal.ids));
  }

  function damageFor(res, ids, onGoal) {
    let d = res.dmg;
    if (res.roles.de) d += run().ink;
    if (res.roles.ni) d += run().reach;
    const words = ids.filter(i => BY[i].type !== 'particle');
    d *= words.reduce((n, i) => n + E.POWER[tierOf(i)], 0) / words.length;
    if (onGoal) d *= 1.5;
    if (S.foe.weak && (res.roles.de === S.foe.weak || res.roles.o === S.foe.weak)) d *= 1.6;
    return Math.round(d);
  }

  function strike() {
    const ids = S.built.slice(), res = E.parse(ids), stage = bossStage();
    if (!res.ok) {
      S.note = res.why; S.bad = true; S.missed = true; S.hinted = true;
      mark(S.goal.ids, false);
      SOUND.thud('bad');
      return render();
    }
    const onGoal = E.sameMeaning(ids, S.goal.ids);
    if (stage === 3 && !onGoal) {
      S.note = 'The Tengu waits. He wants to be asked: ' + S.goal.text + '.'; S.bad = true;
      return render();
    }
    if (res.kind === 'request' && S.asked && stage !== 3) {
      S.note = 'No one has any more to give this fight.'; S.bad = true;
      return render();
    }
    sayBuilt(ids);
    S.bad = false;
    if (onGoal && !S.missed && !S.hinted) mark(ids, true);
    let dmg = damageFor(res, ids, onGoal);
    if (res.kind === 'request' && stage === 3) dmg = 15;
    if (stage === 2 && Object.keys(res.roles).length < 2) {
      S.note = 'His guard holds! Use a longer sentence, with で or に.'; S.bad = true; dmg = 0;
    } else if (res.kind === 'request' && stage !== 3) {
      S.asked = true;
      run().hp = Math.min(run().max, run().hp + 12);
      S.note = `"${res.en}." A kind spirit shares. +12 health`;
      dmg = 0;
    } else S.note = `${onGoal ? 'Goal! ' : ''}"${res.en}." ${dmg} damage`;

    // The last blow on the boss is spoken aloud.
    if (S.foe.boss && dmg >= S.hp) {
      S.phase = 'finish';
      S.final = ids;
      SOUND.clear();
      return render();
    }
    S.hp = Math.max(0, S.hp - dmg);
    S.phase = 'wait';
    render();
    if (dmg) impact(dmg, res.kind);
    persist();
    later(() => (S.hp <= 0 ? win() : foeSpeaks()), 1900);
  }
  function later(fn, ms) {
    const here = S;
    setTimeout(() => { if (here === S) fn(); }, ms);
  }
  function impact(dmg, kind) {
    const foe = app.querySelector('.foe'), r = foe.getBoundingClientRect(), fx = document.getElementById('fx');
    const splash = kind.startsWith('splash');
    fx.innerHTML = `<div class="slash ${splash ? 'splashfx' : ''}" style="left:${r.left - 20}px;top:${r.top + 55}px"></div><div class="hit" style="left:${r.left + r.width / 2 - 24}px;top:${r.top + 30}px">${dmg}</div>`;
    foe.classList.add('shake');
    if (dmg >= 18) app.classList.add('shake');
    SOUND.thud(splash ? 'splash' : 'hit');
    setTimeout(() => { fx.innerHTML = ''; app.classList.remove('shake'); }, 900);
  }

  function foeSpeaks() {
    const have = new Set(known()), now = Date.now();
    const greet = PROMPTS.filter(p => p.need.every(i => have.has(i)));
    let p;
    const nouns = known().filter(i => BY[i].type === 'noun');
    if (have.has('hai') && Math.random() < (have.has('iie') ? 0.3 : 0.2)) {
      // "Is this X?" with a picture that may or may not match.
      const asked = pick(nouns);
      const shown = have.has('iie') && nouns.length > 1 && Math.random() < 0.5 ? pick(nouns.filter(n => n !== asked)) : asked;
      p = { id: 'q_' + asked, kana: BY[asked].kana + 'ですか', romaji: BY[asked].romaji + ' desu ka', en: 'Is it ' + BY[asked].en + '?', reply: shown === asked ? 'hai' : 'iie', picture: shown, word: asked };
    } else {
      const due = greet.filter(x => !card(x.reply) || card(x.reply).due <= now);
      const fresh = greet.filter(x => LESSONS[run().floor].cards.includes(x.reply));
      p = pick(fresh.length && Math.random() < 0.55 ? fresh : due.length ? due : greet);
    }
    const replies = known().filter(i => BY[i].type === 'reply');
    S.prompt = p;
    S.options = shuffle([p.reply, ...shuffle(replies.filter(i => i !== p.reply)).slice(0, 3)]);
    S.phase = 'reply';
    S.peek = false;
    S.wrong = null;
    S.note = '';
    render();
    SOUND.say(p.id);
  }
  function reply(id) {
    const p = S.prompt, right = id === p.reply;
    const graded = p.word ? [p.word] : [p.reply];
    if (S.wrong) { // second tap after a miss: moving on
      if (right) { SOUND.say(id); S.phase = 'wait'; render(); later(nextAttack, 1100); }
      return;
    }
    mark(graded, right);
    if (right) {
      SOUND.say(id);
      const counter = 2 + run().calm;
      S.hp = Math.max(S.foe.boss ? 1 : 0, S.hp - counter);
      S.note = `Blocked! "${BY[id].en}." Counter ${counter}`; S.bad = false;
      S.phase = 'wait';
      render();
      impact(counter, 'hit');
      later(() => (S.hp <= 0 ? win() : nextAttack()), 1500);
    } else {
      S.wrong = id;
      const hurt = Math.max(2, (S.foe.boss ? 9 : 7) - run().guard);
      run().hp = Math.max(0, run().hp - hurt);
      persist();
      S.note = `Ouch, ${hurt} damage. "${p.en}" is answered with ${BY[p.reply].kana} (${BY[p.reply].romaji}). Tap it.`;
      S.bad = true;
      SOUND.thud('bad');
      render();
      app.classList.add('shake');
      setTimeout(() => app.classList.remove('shake'), 500);
      SOUND.say([p.id, p.reply]);
      if (run().hp <= 0) later(lose, 2600);
    }
  }

  const BLESSINGS = [
    { id: 'life', name: 'Bright lantern', text: '+8 maximum health and full heal', apply: r => { r.max += 8; r.hp = r.max; } },
    { id: 'ink', name: 'Heavy ink', text: 'Sentences with で hit +4 harder', apply: r => { r.ink += 4; } },
    { id: 'reach', name: 'Long reach', text: 'Sentences with に hit +4 harder', apply: r => { r.reach += 4; } },
    { id: 'calm', name: 'Calm mind', text: 'Counters deal +3', apply: r => { r.calm += 3; } },
    { id: 'guard', name: 'Thick paper', text: 'Wrong replies hurt 2 less', apply: r => { r.guard += 2; } }
  ];
  function win() {
    if (S.foe.boss) {
      save.wins++; save.run = null; persist();
      S = { screen: 'end', won: true };
      return render();
    }
    const floor = run().floor;
    const fits = BLESSINGS.filter(b => (b.id !== 'ink' || floor >= 1) && (b.id !== 'reach' || floor >= 3));
    S = { screen: 'reward', options: shuffle(fits).slice(0, 2), foe: S.foe, noMic: S.noMic };
    render();
  }
  function lose() { save.run = null; persist(); S = { screen: 'end', won: false }; render(); }

  /* ---------- screens ---------- */
  const VIEWS = {
    title: () => `${ART.mountain()}${ART.lantern()}<h1>Ink &amp; Lantern</h1><p class="center">Speak Japanese. Climb the mountain.</p>
      ${save.run ? `<button class="big primary" data-a="resume">Continue (floor ${save.run.floor + 1} of 8)</button>` : ''}
      <button class="big ${save.run ? '' : 'primary'}" data-a="new">New climb</button>
      <button class="big" data-a="scrolls">My word scrolls</button><button class="big" data-a="how">How to play</button>
      <p class="center dim">${save.wins ? 'Summit reached ×' + save.wins + '. ' : ''}Turn your sound on.</p>`,
    how: () => `<h2>How to play</h2><div class="goal"><p><b>1. Learn.</b> Hear each new word and say it aloud.</p>
      <p><b>2. Attack.</b> The <b>goal</b> tells you what to say. Tap cards in Japanese order, then Strike. Tap a placed card to take it back.</p>
      <p><b>3. Reply.</b> The spirit speaks. Listen and tap the right answer.</p>
      <p><b>Particles</b> are the gold cards. ◎ を marks what gets acted on, ⚒ で marks your tool, ➜ に marks where it goes.</p>
      <p><b>Mastery.</b> Words you remember over days hit harder, and the on-screen help fades.</p></div><button class="big primary" data-a="home">Back</button>`,
    scrolls: () => {
      const seen = CARDS.filter(c => card(c.id));
      return `<h2>My word scrolls</h2><p class="center dim">${seen.length} of ${CARDS.length} words met. Tap to hear one.</p>
        <div class="list">${seen.map(c => `<button data-a="say" data-k="${c.id}"><b>${c.kana}</b><br><span class="dim">${c.romaji}: ${c.en}<br>${E.TIERS[tierOf(c.id)]}</span></button>`).join('')}</div>
        <div class="row"><button class="small" data-a="romaji">Romaji: ${save.romaji ? 'on until Strong' : 'off'}</button></div><button class="big primary" data-a="home">Back</button>`;
    },
    learn: () => {
      const floor = run().floor + 1;
      if (S.step === 'meet') {
        const c = BY[S.queue[S.i]];
        return `<p class="center dim">Floor ${floor}: ${S.lesson.title} · new word ${S.i + 1} of ${S.queue.length}</p>
          <div class="teach">${ART.icon(c.id)}<div class="kana">${c.kana}</div><div>${c.romaji}</div><p><b>${c.en}</b></p><div class="row">${listen(c.id)}</div>${mic()}</div>
          <button class="big primary" data-a="meet-next">${S.i + 1 < S.queue.length ? 'Next word' : 'Check my ears'}</button>`;
      }
      if (S.step === 'quiz') {
        return `<p class="center dim">Listen and choose · ${S.i + 1} of ${S.quiz.length}</p><h2>What did you hear?</h2><div class="row">${listen(S.quiz[S.i], 'Again')}</div>
          <div class="list">${S.options.map(id => `<button data-a="quiz" data-id="${id}" ${S.tried.includes(id) ? 'disabled' : ''}>${ART.icon(id)}${BY[id].en}</button>`).join('')}</div>
          <p class="note bad">${S.wrong ? 'That one is ' + BY[S.wrong].kana + '. Listen again.' : ''}</p>`;
      }
      return `<p class="center dim">Floor ${floor}</p><h2>${S.lesson.title}</h2><div class="teach"><p>${S.lesson.tip}</p></div><button class="big primary" data-a="fight">Face the spirit</button>`;
    },
    fight: () => {
      const r = run(), f = S.foe;
      const head = `<div class="top"><button class="small" data-a="home">☰</button><span>Floor ${r.floor + 1} of 8 · ${f.name}${f.weak ? ' · weak to ' + BY[f.weak].kana : ''}</span><button class="small" data-a="how-fight">?</button></div>
        <div class="stage"><div class="side">${ART.hero()}<div class="bar"><i style="width:${(100 * r.hp) / r.max}%"></i></div><small>You ${r.hp}/${r.max}</small></div>
        <div class="side foe">${ART.enemy(f.id)}<div class="bar"><i style="width:${(100 * S.hp) / f.hp}%"></i></div><small>${S.hp}/${f.hp}</small></div></div>
        <p class="note ${S.bad ? 'bad' : 'good'}" role="status">${S.note || ''}</p>`;
      if (S.help_open) return head + `<div class="goal"><p>Do what the <b>goal</b> says. Tap cards in order, action last, then Strike.</p><p>◎ を = acted on · ⚒ で = tool · ➜ に = where it goes</p></div><button class="big" data-a="how-fight">Close</button>`;
      if (S.phase === 'finish') return head + `<div class="teach"><h2>Finishing blow</h2><p>Say it out loud:</p><div class="kana">${kanaLine(S.final)}</div><p>${romaLine(S.final)}</p><div class="row">${listen(sentenceKey(S.final))}</div>${mic()}</div><button class="big primary" data-a="finish">I said it. Strike!</button>`;
      if (S.phase === 'reply') {
        const p = S.prompt, help = tierOf(p.word || p.reply);
        const text = help === 0 || S.peek || S.wrong;
        return head + `<div class="goal"><b>The spirit speaks. What do you answer?</b>${p.picture ? ART.icon(p.picture) : ''}
          <p class="center">${text ? `${p.kana}<br><span class="dim">${p.romaji}${help === 0 || S.wrong ? ' · ' + p.en : ''}</span>` : '<span class="dim">Listen…</span>'}</p>
          <div class="row">${listen(p.id, 'Again')}${text ? '' : '<button class="small" data-a="peek">👁 Peek</button>'}</div></div>
          <div class="replies">${S.options.map(id => cardHTML(id, `data-a="reply" data-id="${id}"`, (S.wrong && id === p.reply) || (!card(id) || card(id).box < 1) && id === p.reply && !S.wrong && run().floor === 0 ? 'glow' : '')).join('')}</div>`;
      }
      const busy = S.phase !== 'attack';
      const help = S.hinted ? 0 : S.help;
      const slots = S.goal.ids.map(i => {
        const c = BY[i];
        if (c.type === 'particle') return null;
        const next = S.goal.ids[S.goal.ids.indexOf(i) + 1];
        if (c.type === 'noun') return `<span class="slot">${next === 'de' ? 'tool + で' : next === 'ni' ? 'where + に' : 'thing + を'}</span>`;
        return `<span class="slot">${c.type === 'please' ? 'ください' : 'action'}</span>`;
      }).filter(Boolean).join('');
      const hearing = help === 3 && !S.peek;
      const goal = `<div class="goal">${hearing ? `<b>Build what you hear.</b><div class="row">${listen(sentenceKey(S.goal.ids), 'Again')}<button class="small" data-a="peek">👁 Peek</button></div>` : `<b>Goal: ${S.goal.text}.</b>`}
        ${help < 2 ? `<div class="slots">${slots}</div>` : ''}${S.hinted ? `<p class="center">${kanaLine(S.goal.ids)}<br><span class="dim">${romaLine(S.goal.ids)}</span></p><div class="row">${listen(sentenceKey(S.goal.ids))}</div>` : ''}</div>`;
      const glow = i => (help === 0 && S.goal.ids.includes(i) && !S.built.includes(i) ? 'glow' : '');
      return head + goal + `<div class="build" aria-label="Your sentence">${S.built.length ? S.built.map((i, n) => cardHTML(i, `data-a="take" data-n="${n}"`)).join('') : '<span class="dim">Tap cards below</span>'}</div>
        ${[['noun'], ['particle', 'please'], ['verb']].map(types => `<div class="hand ${types[0]}-row">${S.hand.filter(i => types.includes(BY[i].type)).map(i => cardHTML(i, `data-a="add" data-id="${i}" ${busy || S.built.includes(i) ? 'disabled' : ''}`, glow(i))).join('')}</div>`).join('')}
        <div class="row"><button data-a="hint" ${busy || S.hinted ? 'disabled' : ''}>Hint</button><button data-a="clear" ${busy || !S.built.length ? 'disabled' : ''}>Clear</button><button class="primary" data-a="strike" ${busy || !S.built.length ? 'disabled' : ''}>Strike!</button></div>`;
    },
    reward: () => `<h2>${S.foe.name} fades away</h2><p class="center">Choose a blessing</p>${S.options.map((b, i) => `<button class="big" data-a="bless" data-n="${i}"><b>${b.name}</b><br><span class="dim">${b.text}</span></button>`).join('')}`,
    end: () => `${ART.mountain()}${ART.lantern()}<h2>${S.won ? 'You passed the mountain gate!' : 'Your lantern went out'}</h2>
      <p class="center">${S.won ? 'You asked in Japanese, and the Tengu let you through.' : 'Every word you practiced stays with you, and hits harder next climb.'}</p>
      <button class="big primary" data-a="new">Climb again</button><button class="big" data-a="scrolls">My word scrolls</button><button class="big" data-a="home">Title</button>`
  };
  function render() { app.innerHTML = VIEWS[S.screen](); }

  /* ---------- input ---------- */
  const ACTIONS = {
    new: newRun,
    resume: () => startFloor(),
    home: () => { S = { screen: 'title', noMic: S.noMic }; render(); },
    how: () => { S.screen = 'how'; render(); },
    'how-fight': () => { S.help_open = !S.help_open; render(); },
    scrolls: () => { S = { screen: 'scrolls' }; render(); },
    romaji: () => { save.romaji = !save.romaji; persist(); render(); },
    say: d => SOUND.say(d.k.split(',')),
    slow: d => SOUND.say(d.k.split(','), true),
    'meet-next': () => {
      SOUND.clear();
      if (++S.i < S.queue.length) { render(); SOUND.say(S.queue[S.i]); } else startQuiz();
    },
    quiz: d => {
      const want = S.quiz[S.i];
      if (d.id !== want) {
        mark([want], false);
        S.wrong = d.id; S.tried.push(d.id); render(); SOUND.say(want);
        return;
      }
      if (!S.wrong) mark([want], true);
      if (++S.i < S.quiz.length) askQuiz(); else { S.step = 'tip'; render(); }
    },
    fight: () => startFight(),
    add: d => { if (S.phase === 'attack' && !S.built.includes(d.id)) { S.built.push(d.id); SOUND.say(d.id); render(); } },
    take: d => { if (S.phase === 'attack') { S.built.splice(+d.n, 1); render(); } },
    clear: () => { S.built = []; render(); },
    hint: () => { S.hinted = true; render(); SOUND.say(sentenceKey(S.goal.ids), true); },
    peek: () => { S.peek = true; render(); },
    strike: () => { if (S.phase === 'attack') strike(); },
    reply: d => { if (S.phase === 'reply' && run().hp > 0) reply(d.id); },
    finish: () => { S.hp = 0; S.phase = 'wait'; render(); impact(99, 'hit'); later(win, 1500); },
    bless: d => { S.options[+d.n].apply(run()); run().floor++; persist(); startFloor(); },
    rec: () => {
      if (SOUND.recording()) return SOUND.stop();
      SOUND.record().then(render).catch(() => { S.noMic = true; render(); });
    },
    mine: () => SOUND.playMine()
  };
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled) ACTIONS[b.dataset.a](b.dataset);
  });
  document.addEventListener('recorded', render);

  load(window.claude && window.claude.hot && window.claude.hot.data);
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ save }));
  render();
})();
