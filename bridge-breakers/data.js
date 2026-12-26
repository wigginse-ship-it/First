/* Bridge Breakers: all game content. Audio clips are generated from this file (tools/make_audio.py). */
(function (root) {
  // id: [kana, romaji, english, type]
  const W = {
    oni: ['おに', 'oni', 'ogre', 'noun'], kappa: ['かっぱ', 'kappa', 'river imp', 'noun'],
    kitsune: ['きつね', 'kitsune', 'fox', 'noun'], tanuki: ['たぬき', 'tanuki', 'raccoon dog', 'noun'],
    tengu: ['てんぐ', 'tengu', 'long-nosed goblin', 'noun'],
    iwa: ['いわ', 'iwa', 'rock', 'noun'], taru: ['たる', 'taru', 'barrel', 'noun'],
    kawa: ['かわ', 'kawa', 'river', 'noun'], hashi: ['はし', 'hashi', 'bridge', 'noun'], sora: ['そら', 'sora', 'sky', 'noun'],
    akai: ['あかい', 'akai', 'red', 'adj'], aoi: ['あおい', 'aoi', 'blue', 'adj'],
    ookii: ['おおきい', 'ookii', 'big', 'adj'], chiisai: ['ちいさい', 'chiisai', 'small', 'adj'],
    osu: ['おす', 'osu', 'push', 'verb'], hiku: ['ひく', 'hiku', 'pull', 'verb'],
    otosu: ['おとす', 'otosu', 'drop', 'verb'], nageru: ['なげる', 'nageru', 'throw', 'verb'],
    o: ['を', 'o', 'marks what you act on', 'particle'], ni: ['に', 'ni', 'to / onto: where it lands', 'particle'],
    kara: ['から', 'kara', 'from: where it starts', 'particle'],
    hajime: ['はじめ！', 'hajime', 'begin!', 'call'], iine: ['いいね！', 'iine', 'nice!', 'call'],
    mouichido: ['もういちど', 'mou ichido', 'once more', 'call'], mamotta: ['まもった！', 'mamotta', 'we held it!', 'call']
  };
  const WORDS = {};
  Object.keys(W).forEach(id => { const [kana, romaji, en, type] = W[id]; WORDS[id] = { id, kana, romaji, en, type }; });

  const E = (kind, adj) => ({ kind, adj: adj || null });

  // Each order is a list of word ids, verb last. "X" is filled with the targeted enemy.
  const WAVES = [
    { name: 'The First Shove', new: ['oni', 'o', 'osu', 'kawa', 'ni'],
      lesson: 'を marks what you act on. に marks where it ends up. The verb always goes last.',
      enemies: [E('oni'), E('oni'), E('oni'), E('oni')],
      orders: [['X', 'o', 'osu'], ['X', 'o', 'kawa', 'ni', 'osu']] },
    { name: 'Falling Stone', new: ['kappa', 'iwa', 'otosu', 'sora', 'kara'],
      lesson: 'から marks where something starts. そらから = from the sky.',
      enemies: [E('kappa'), E('oni'), E('kappa'), E('oni'), E('kappa')],
      orders: [['iwa', 'o', 'X', 'ni', 'otosu'], ['sora', 'kara', 'iwa', 'o', 'X', 'ni', 'otosu'], ['X', 'o', 'kawa', 'ni', 'osu']] },
    { name: 'The Long Pull', new: ['kitsune', 'tanuki', 'hiku', 'hashi'],
      lesson: 'はしから = off the bridge. かわに = into the river.',
      enemies: [E('kitsune'), E('tanuki'), E('kitsune'), E('tanuki'), E('kitsune')],
      orders: [['X', 'o', 'kawa', 'ni', 'hiku'], ['X', 'o', 'hashi', 'kara', 'otosu'], ['iwa', 'o', 'X', 'ni', 'otosu']] },
    { name: 'Colors and Sizes', new: ['akai', 'aoi', 'ookii', 'chiisai', 'nageru', 'taru'],
      lesson: 'A describing word goes right before its noun: あかいおに, a red ogre.',
      enemies: [E('oni', 'akai'), E('oni', 'aoi'), E('tanuki', 'ookii'), E('tanuki', 'chiisai'), E('oni', 'akai'), E('oni', 'aoi')],
      orders: [['X', 'o', 'kawa', 'ni', 'nageru'], ['taru', 'o', 'X', 'ni', 'nageru'], ['X', 'o', 'hashi', 'kara', 'otosu']] },
    { name: 'The Great Ogre', new: ['tengu'],
      lesson: 'The great ogre takes three orders. Listen closely.',
      enemies: [E('oni', 'ookii'), E('tengu'), E('tengu'), E('kappa'), E('tengu')],
      orders: [['X', 'o', 'hashi', 'kara', 'kawa', 'ni', 'nageru'], ['sora', 'kara', 'iwa', 'o', 'X', 'ni', 'otosu'], ['X', 'o', 'kawa', 'ni', 'hiku'], ['taru', 'o', 'X', 'ni', 'nageru']], boss: 'oni' }
  ];

  const orderWords = (tpl, e) => tpl.reduce((a, id) => a.concat(id === 'X' ? (e.adj ? [e.adj, e.kind] : [e.kind]) : [id]), []);
  const sentenceKey = words => words.join('-');
  const sentenceKana = words => words.map(w => WORDS[w].kana).join('');
  function allSentences() {
    const out = {};
    WAVES.forEach(w => w.enemies.forEach(e => w.orders.forEach(t => {
      const s = orderWords(t, e); out[sentenceKey(s)] = sentenceKana(s);
    })));
    return out;
  }
  const api = { WORDS, WAVES, orderWords, sentenceKey, sentenceKana, allSentences };
  if (typeof module !== 'undefined') module.exports = api; else root.DATA = api;
})(this);
