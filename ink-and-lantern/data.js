/* Ink & Lantern: all game content. Audio clips are generated from this file (tools/make_audio.py). */
(function (root) {
  // type: noun | verb | particle | please | reply
  const C = (id, kana, romaji, en, type, extra) => Object.assign({ id, kana, romaji, en, type }, extra);
  const CARDS = [
    C('teki', 'てき', 'teki', 'enemy', 'noun'),
    C('o', 'を', 'o', 'marks what gets acted on', 'particle'),
    C('tataku', 'たたく', 'tataku', 'hit', 'verb'),
    C('konnichiwa', 'こんにちは', 'konnichiwa', 'hello', 'reply'),
    C('hai', 'はい', 'hai', 'yes', 'reply'),

    C('ohayou', 'おはようございます', 'ohayō gozaimasu', 'good morning', 'reply'),
    C('konbanwa', 'こんばんは', 'konbanwa', 'good evening', 'reply'),
    C('te', 'て', 'te', 'hand', 'noun', { tool: 12 }),
    C('fude', 'ふで', 'fude', 'brush', 'noun', { tool: 13 }),
    C('de', 'で', 'de', 'marks what you use', 'particle'),

    C('arigatou', 'ありがとう', 'arigatō', 'thank you', 'reply'),
    C('douitashi', 'どういたしまして', 'dō itashimashite', "you're welcome", 'reply'),
    C('hanmaa', 'ハンマー', 'hanmā', 'hammer', 'noun', { tool: 16, throwable: 12 }),

    C('iwa', 'いわ', 'iwa', 'rock', 'noun', { tool: 12, throwable: 10 }),
    C('nageru', 'なげる', 'nageru', 'throw', 'verb'),
    C('ni', 'に', 'ni', 'marks where it goes', 'particle'),

    C('mizu', 'みず', 'mizu', 'water', 'noun', { liquid: true, food: true }),
    C('kakeru', 'かける', 'kakeru', 'splash, pour on', 'verb'),
    C('iie', 'いいえ', 'iie', 'no', 'reply'),

    C('genki', 'げんきです', 'genki desu', "I'm well", 'reply'),
    C('sayounara', 'さようなら', 'sayōnara', 'goodbye', 'reply'),
    C('sumimasen', 'すみません', 'sumimasen', 'excuse me', 'reply'),

    C('ocha', 'おちゃ', 'ocha', 'tea', 'noun', { liquid: true, food: true }),
    C('onigiri', 'おにぎり', 'onigiri', 'rice ball', 'noun', { food: true, throwable: 6 }),
    C('kudasai', 'ください', 'kudasai', 'please give me', 'please')
  ];

  // One lesson before each fight: new cards plus one idea.
  const LESSONS = [
    { title: 'Your first strike', cards: ['teki', 'o', 'tataku', 'konnichiwa', 'hai'],
      tip: 'Japanese puts the action LAST. <b>を (o)</b> goes right after the thing you act on:<br><b>てき を たたく</b> · teki o tataku · "hit the enemy".' },
    { title: 'Choose your tool', cards: ['ohayou', 'konbanwa', 'te', 'fude', 'de'],
      tip: '<b>で (de)</b> marks what you use:<br><b>ふで で てき を たたく</b> · "hit the enemy with the brush".<br>Swap the nouns and you would be hitting the brush with the enemy. The particle decides, not the order.' },
    { title: 'Heavy ink', cards: ['arigatou', 'douitashi', 'hanmaa'],
      tip: 'A hammer is a <b>tool</b>, so it takes <b>で</b>. When someone thanks you, answer <b>どういたしまして</b>.' },
    { title: 'Flying stones', cards: ['iwa', 'nageru', 'ni'],
      tip: 'The thing that flies takes <b>を</b>. Where it lands takes <b>に (ni)</b>:<br><b>いわ を てき に なげる</b> · "throw the rock at the enemy".<br><b>てき に いわ を なげる</b> means the same, because each particle stays with its word.' },
    { title: 'Water against fire', cards: ['mizu', 'kakeru', 'iie'],
      tip: '<b>かける</b> splashes a liquid: <b>みず を かける</b>. Add <b>てき に</b> to aim it.<br>Answer <b>いいえ</b> when a spirit guesses wrong.' },
    { title: 'Meeting and parting', cards: ['genki', 'sayounara', 'sumimasen'],
      tip: '<b>おげんきですか</b> means "how are you?". Answer <b>げんきです</b>. When someone says <b>すみません</b> to get your attention, answer <b>はい</b>.' },
    { title: 'Ask politely', cards: ['ocha', 'onigiri', 'kudasai'],
      tip: 'To ask for something: <b>thing + を + ください</b>.<br><b>おちゃ を ください</b> · "tea, please". This one sentence works in shops all over Japan.' },
    { title: 'The mountain gate', cards: [],
      tip: 'The Gate Tengu guards the pass. Hit hard, wear down his guard with longer sentences, then ask him politely.' }
  ];

  const ENEMIES = [
    { id: 'obake', name: 'Lantern Ghost', hp: 22 },
    { id: 'kasa', name: 'Umbrella Imp', hp: 34 },
    { id: 'daruma', name: 'Stubborn Daruma', hp: 42, weak: 'hanmaa' },
    { id: 'kitsune', name: 'Trick Fox', hp: 46 },
    { id: 'hinotama', name: 'Fire Wisp', hp: 48, weak: 'mizu' },
    { id: 'kappa', name: 'River Kappa', hp: 52 },
    { id: 'oni', name: 'Red Oni', hp: 60, weak: 'iwa' },
    { id: 'tengu', name: 'Gate Tengu', hp: 100, boss: true }
  ];

  // What spirits say, and the card that answers it.
  const P = (id, kana, romaji, en, reply, need) => ({ id, kana, romaji, en, reply, need: need || [reply] });
  const PROMPTS = [
    P('p_konnichiwa', 'こんにちは', 'konnichiwa', 'Hello', 'konnichiwa'),
    P('p_ohayou', 'おはようございます', 'ohayō gozaimasu', 'Good morning', 'ohayou'),
    P('p_konbanwa', 'こんばんは', 'konbanwa', 'Good evening', 'konbanwa'),
    P('p_arigatou', 'ありがとう', 'arigatō', 'Thank you', 'douitashi', ['arigatou', 'douitashi']),
    P('p_douzo', 'どうぞ', 'dōzo', 'Here you are', 'arigatou'),
    P('p_genki', 'おげんきですか', 'o-genki desu ka', 'How are you?', 'genki'),
    P('p_sayounara', 'さようなら', 'sayōnara', 'Goodbye', 'sayounara'),
    P('p_sumimasen', 'すみません', 'sumimasen', 'Excuse me', 'hai', ['sumimasen', 'hai'])
  ];

  const data = { CARDS, LESSONS, ENEMIES, PROMPTS };
  if (typeof module !== 'undefined') module.exports = data; else root.DATA = data;
})(this);
