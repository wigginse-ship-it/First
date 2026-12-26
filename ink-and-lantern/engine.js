/* Rules with no screen: sentence grammar, goals and spaced repetition. */
(function (root) {
  const D = typeof module !== 'undefined' ? require('./data.js') : root.DATA;
  const BY = Object.fromEntries(D.CARDS.map(c => [c.id, c]));

  /* ---------- sentences ---------- */
  const name = id => (id === 'teki' ? 'the enemy' : 'the ' + BY[id].en);
  const fail = why => ({ ok: false, why });

  // Returns { ok, kind, dmg, roles, en } or { ok:false, why } with a plain-English reason.
  function parse(ids) {
    if (!ids.length) return fail('Tap cards to build a sentence.');
    const cards = ids.map(i => BY[i]);
    if (cards.length === 1 && cards[0].type === 'noun')
      return { ok: true, kind: 'jab', dmg: 3, roles: {}, en: cards[0].en + '!' };
    const last = cards[cards.length - 1];
    if (last.type !== 'verb' && last.type !== 'please')
      return fail('The action (or ください) goes at the END of a Japanese sentence.');
    const roles = {};
    for (let i = 0; i < cards.length - 1; i += 2) {
      const n = cards[i], p = cards[i + 1];
      if (n.type !== 'noun' || !p || p.type !== 'particle')
        return fail('Each noun needs its particle right after it: noun + を / で / に.');
      if (roles[p.id]) return fail('Use ' + p.kana + ' only once in this sentence.');
      roles[p.id] = n.id;
    }
    const { o, de, ni } = roles;
    if (!o) return fail('Something is missing: mark it with を (o).');

    if (last.type === 'please') {
      if (de || ni) return fail('A request is just: thing + を + ください.');
      if (!BY[o].food) return fail('That says "please give me ' + name(o) + '". Ask for food or drink.');
      return { ok: true, kind: 'request', dmg: 0, roles, en: BY[o].en + ', please' };
    }
    const verb = last.id;
    let en = BY[verb].en.split(',')[0] + ' ' + name(o);
    if (ni) en += (verb === 'tataku' ? ' toward ' : ' at ') + name(ni);
    if (de) en += ' with ' + name(de);
    const says = 'You said: "' + en + '". ';

    if (ni && ni !== 'teki') return fail(says + 'The enemy is your target.');
    if (de && !BY[de].tool) return fail(says + 'You cannot use ' + name(de) + ' as a tool.');
    if (de && de === o) return fail(says + 'One thing cannot do both jobs.');

    if (verb === 'tataku') {
      if (o !== 'teki') return fail(says + 'The thing marked を gets hit. Put the enemy before を.');
      if (ni) return fail(says + 'To hit something, mark it with を, not に.');
      return { ok: true, kind: de ? 'hitWith' : 'hit', dmg: de ? BY[de].tool + 2 : 8, roles, en };
    }
    if (verb === 'nageru') {
      if (!BY[o].throwable) return fail(says + 'That is not something you can throw.');
      if (de && de !== 'te') return fail(says + 'You throw with your hand (て).');
      return { ok: true, kind: ni ? 'throwAt' : 'throw', dmg: BY[o].throwable + (ni ? 6 : 0) + (de ? 2 : 0), roles, en };
    }
    // kakeru
    if (!BY[o].liquid) return fail(says + 'You can only splash a liquid.');
    if (de && de !== 'te') return fail(says + 'You splash with your hand (て).');
    return { ok: true, kind: ni ? 'splashAt' : 'splash', dmg: 9 + (ni ? 5 : 0) + (de ? 2 : 0), roles, en };
  }

  /* ---------- goals: what the game asks you to say ---------- */
  function g(ids) {
    const r = parse(ids);
    const { o, de } = r.roles;
    const the = id => (id === 'teki' ? 'the enemy' : 'the ' + BY[id].en);
    const your = id => 'your ' + BY[id].en;
    const text = {
      hit: 'Hit the enemy',
      hitWith: de && 'Hit the enemy with ' + your(de),
      throw: o && 'Throw ' + the(o),
      throwAt: o && 'Throw ' + the(o) + ' at the enemy',
      splash: o && 'Splash some ' + BY[o].en,
      splashAt: o && 'Splash ' + the(o) + ' on the enemy',
      request: o && 'Ask politely for ' + BY[o].en
    }[r.kind];
    return { ids, text, kind: r.kind, parse: r };
  }
  const GOALS = [
    ['teki', 'o', 'tataku'],
    ...['te', 'fude', 'hanmaa', 'iwa'].map(t => [t, 'de', 'teki', 'o', 'tataku']),
    ...['iwa', 'hanmaa', 'onigiri'].map(t => [t, 'o', 'nageru']),
    ...['iwa', 'hanmaa', 'onigiri'].map(t => [t, 'o', 'teki', 'ni', 'nageru']),
    ...['mizu', 'ocha'].map(t => [t, 'o', 'kakeru']),
    ...['mizu', 'ocha'].map(t => [t, 'o', 'teki', 'ni', 'kakeru']),
    ...['mizu', 'ocha', 'onigiri'].map(t => [t, 'o', 'kudasai'])
  ].map(g);

  // Every accepted word order of a goal, so each has its own audio clip.
  function orders(ids) {
    if (ids.length !== 5) return [ids];
    return [ids, [ids[2], ids[3], ids[0], ids[1], ids[4]]];
  }
  const sameMeaning = (a, b) => {
    const x = parse(a), y = parse(b);
    return x.ok && y.ok && x.kind === y.kind && a[a.length - 1] === b[b.length - 1] &&
      ['o', 'de', 'ni'].every(k => x.roles[k] === y.roles[k]);
  };

  /* ---------- spaced repetition ---------- */
  const MIN = 60e3, DAY = 864e5;
  const WAIT = [0, MIN, 5 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
  const fresh = () => ({ box: 0, due: 0 });
  // A right answer only counts upward when the card is due, so cramming cannot skip the waiting.
  function grade(s, right, now) {
    if (!right) return { box: Math.max(0, s.box - 2), due: now };
    if (now < s.due) return s;
    const box = Math.min(WAIT.length - 1, s.box + 1);
    return { box, due: now + WAIT[box] };
  }
  const tier = s => (!s || s.box < 2 ? 0 : s.box < 3 ? 1 : s.box < 5 ? 2 : 3);
  const TIERS = ['New', 'Practiced', 'Strong', 'Mastered'];
  const POWER = [1, 1.15, 1.3, 1.5];

  const api = { BY, parse, GOALS, orders, sameMeaning, grade, fresh, tier, TIERS, POWER };
  if (typeof module !== 'undefined') module.exports = api; else root.ENGINE = api;
})(this);
