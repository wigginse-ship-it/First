/* Sentence reading: particles give each noun its job; word order is free except that the verb comes last. */
(function (root) {
  const D = typeof module !== 'undefined' ? require('./data.js') : root.DATA;
  const ROLE = { o: 'obj', ni: 'to', kara: 'from' };
  const PLACES = ['kawa', 'hashi', 'sora'];

  function parse(ids) {
    const bad = msg => ({ ok: false, msg });
    if (!ids.length) return bad('Tap word cards to build a command.');
    const verb = ids[ids.length - 1];
    if (D.WORDS[verb].type !== 'verb') return bad('A Japanese command ends with its verb.');
    const cmd = { verb };
    let adj = null, noun = null;
    for (const id of ids.slice(0, -1)) {
      const w = D.WORDS[id];
      if (w.type === 'verb') return bad('Use one verb, at the end.');
      if (w.type === 'adj') {
        if (noun || adj) return bad(w.kana + ' goes right before the noun it describes.');
        adj = id;
      } else if (w.type === 'noun') {
        if (noun) return bad(D.WORDS[noun.kind].kana + ' needs a particle before the next word.');
        noun = { kind: id, adj }; adj = null;
      } else {
        if (!noun) return bad(w.kana + ' goes after a noun.');
        const role = ROLE[id];
        if (cmd[role]) return bad('Only one ' + w.kana + ' in a command.');
        cmd[role] = noun; noun = null;
      }
    }
    if (noun || adj) return bad('Every noun needs a particle: を, に or から.');
    if (!cmd.obj) return bad('What should it happen to? Mark it with を.');
    if (PLACES.includes(cmd.obj.kind)) return bad("The guardian can't move the " + D.WORDS[cmd.obj.kind].en + '. Put something else before を.');
    return { ok: true, cmd };
  }

  const matches = (e, n) => !!n && e.kind === n.kind && (!n.adj || e.adj === n.adj);
  // The matching enemy closest to the shrine (smallest x).
  const find = (enemies, n) => enemies.filter(e => matches(e, n)).sort((a, b) => a.x - b.x)[0] || null;

  // Does the command carry out the order? Same verb, and every role points at the same thing.
  function follows(cmd, order, enemies) {
    if (!cmd || !order || cmd.verb !== order.verb) return false;
    return ['obj', 'to', 'from'].every(r => {
      const a = cmd[r], b = order[r];
      if (!a || !b) return !a && !b;
      if (a.kind !== b.kind) return false;
      const t = find(enemies, b);
      if (t) return find(enemies, a) === t || (a.adj === b.adj);
      return true;
    });
  }

  const api = { parse, matches, find, follows };
  if (typeof module !== 'undefined') module.exports = api; else root.LOGIC = api;
})(this);
