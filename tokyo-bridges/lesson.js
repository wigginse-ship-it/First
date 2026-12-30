/* What to ask, and when. Pure logic, so it can be tested without a browser.
   Ideas used: retrieval before the answer is heard, a ladder from choosing to producing, mixing phrases,
   bringing misses back soon, and spacing reviews further apart each time (a Leitner box). */
(function (root) {
  const D = typeof module !== 'undefined' ? require('./data.js') : root.DATA;
  const DAYS = [0, 1, 3, 7, 16, 35];
  const all = () => [].concat(...D.CHAPTERS.map(c => c.phrases));
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = (rnd || Math.random)() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const same = (a, b) => a.length === b.length && a.every((w, i) => w === b[i]);
  const swap = (p, [i, w]) => p.words.map((x, k) => k === i ? w : x);
  const middle = i => ['blank', 'fix'][i % 2];

  // The exercises one phrase still needs, given how well it is known (box 0 = never seen).
  function ladder(p, box, i) {
    const single = p.words.length < 2 || !p.bad.length;
    if (!box) return single ? ['meet', 'choice'] : ['meet', 'choice', middle(i), 'build'];
    if (single) return ['choice'];
    return box >= 3 ? ['build'] : [middle(i + box), 'build'];
  }

  const chapterQueue = (ch, boxes) => ch.phrases.map((p, i) => {
    const steps = ladder(p, (boxes[p.id] || {}).box || 0, i);
    return { p, type: steps[0], rest: steps.slice(1) };
  });

  const due = (boxes, today) => all().filter(p => boxes[p.id] && boxes[p.id].due <= today);
  const reviewQueue = (boxes, today) => shuffle(due(boxes, today)).slice(0, 12).map((p, i) => {
    const single = p.words.length < 2 || !p.bad.length;
    return { p, type: single ? 'choice' : boxes[p.id].box >= 2 ? 'build' : middle(i), rest: [] };
  });

  // Takes the finished exercise off the front; the phrase's next step (or a retry) goes a few places back.
  function advance(queue, ok) {
    const q = queue.shift();
    if (!ok) queue.splice(Math.min(3, queue.length), 0, { p: q.p, type: q.type, rest: q.rest });
    else if (q.rest.length) queue.splice(Math.min(2, queue.length), 0, { p: q.p, type: q.rest[0], rest: q.rest.slice(1) });
    return queue;
  }

  function grade(entry, clean, today) {
    const box = clean ? Math.min(5, ((entry && entry.box) || 0) + 1) : 1;
    return { box, due: today + DAYS[box] };
  }

  // Three whole sentences: the right one, a near miss, and a different phrase.
  function choiceOptions(p) {
    // Other phrases, those of a similar length first, so length does not give the answer away.
    const gap = x => Math.abs(x.words.length - p.words.length);
    const others = shuffle(all().filter(x => x.id !== p.id)).sort((x, y) => gap(x) - gap(y));
    const near = shuffle(p.bad.slice()).slice(0, 1).map(b => swap(p, b));
    const out = [p.words].concat(near);
    for (const o of others) { if (out.length >= 3) break; if (!out.some(x => same(x, o.words))) out.push(o.words); }
    return shuffle(out);
  }

  // Words to offer for one gap: the right one and two that are wrong there.
  function choicesFor(p, index, skip) {
    const right = p.words[index], wrong = p.bad.filter(b => b[0] === index).map(b => b[1]);
    let pool;
    if (D.WORDS[right].type === 'link') {
      // Particles that could also be correct in the same spot are never offered.
      const also = { o: ['wa'], wa: ['o'], ni: ['made'], made: ['ni'] }[right] || [];
      pool = ['wa', 'o', 'ni', 'made', 'ka'].filter(w => !also.includes(w));
      wrong.push(...shuffle(pool));
    } else {
      const words = [].concat(...all().map(x => x.words));
      wrong.push(...shuffle(words.filter(w => D.WORDS[w].type === D.WORDS[right].type && !p.words.includes(w))));
    }
    const options = [right];
    for (const w of wrong) { if (options.length >= 3) break; if (w !== skip && w !== right && !options.includes(w)) options.push(w); }
    return shuffle(options);
  }

  // Which word to hide: often the particle, otherwise one with a tempting wrong answer.
  function blank(p) {
    const links = p.words.map((w, i) => D.WORDS[w].type === 'link' && w !== 'ka' ? i : -1).filter(i => i >= 0);
    const index = links.length && Math.random() < 0.6 ? links[0] : shuffle(p.bad.slice())[0][0];
    return { index, options: choicesFor(p, index) };
  }

  // A sentence with one word wrong, and what could replace it.
  function fix(p) {
    const bad = shuffle(p.bad.slice())[0], [index, wrong] = bad;
    return { index, words: swap(p, bad), options: choicesFor(p, index, wrong) };
  }

  // Cards for building from memory: the words plus traps.
  function tray(p, ch) {
    const traps = [...new Set(p.bad.map(b => b[1]).concat(shuffle([].concat(...ch.phrases.map(x => x.words)))))].filter(w => !p.words.includes(w));
    return shuffle([...new Set(p.words)].concat(traps.slice(0, 6)));
  }

  const api = { ladder, chapterQueue, reviewQueue, due, advance, grade, choiceOptions, blank, fix, tray, same, all };
  if (typeof module !== 'undefined') module.exports = api; else root.LESSON = api;
})(this);
