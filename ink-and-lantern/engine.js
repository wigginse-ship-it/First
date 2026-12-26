/* Spaced repetition and choice picking. No screen code. */
(function (root) {
  const D = typeof module !== 'undefined' ? require('./data.js') : root.DATA;
  const MIN = 60e3, DAY = 864e5;
  const WAIT = [0, MIN, 5 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
  const fresh = () => ({ box: 0, due: 0 });
  // A right answer only counts upward when the word is due, so cramming cannot skip the waiting.
  function grade(s, right, now) {
    if (!right) return { box: Math.max(0, s.box - 2), due: now };
    if (now < s.due) return s;
    const box = Math.min(WAIT.length - 1, s.box + 1);
    return { box, due: now + WAIT[box] };
  }
  const tier = s => (!s || s.box < 2 ? 0 : s.box < 3 ? 1 : s.box < 5 ? 2 : 3);
  const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Words to review: due ones first, weakest first.
  function review(srs, ids, n, now, rnd = Math.random) {
    const score = id => { const s = srs[id]; return !s ? 0 : (s.due <= now ? 0 : 10) + s.box; };
    return shuffle(ids, rnd).sort((a, b) => score(a) - score(b)).slice(0, n);
  }
  const options = (answer, pool, n, rnd = Math.random) =>
    shuffle([answer, ...shuffle(pool.filter(i => i !== answer), rnd).slice(0, n - 1)], rnd);
  const api = { fresh, grade, tier, shuffle, review, options };
  if (typeof module !== 'undefined') module.exports = api; else root.ENGINE = api;
})(this);
