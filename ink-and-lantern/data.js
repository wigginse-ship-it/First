/* Travel phrases, met on a haunted mountain. Voice clips are generated from this file (tools/make_audio.py). */
(function (root) {
  const W = (kana, romaji, en, icon, say) => ({ kana, romaji, en, icon: icon || '', say: say || kana });
  const WORDS = {
    konnichiwa: W('こんにちは', 'konnichiwa', 'Hello', '👋'),
    sumimasen: W('すみません', 'sumimasen', 'Excuse me / sorry', '🙇'),
    arigatou: W('ありがとうございます', 'arigatō gozaimasu', 'Thank you', '💐'),
    hai: W('はい', 'hai', 'Yes', '⭕'),
    iie: W('いいえ', 'iie', 'No', '❌'),
    daijoubu: W('だいじょうぶです', 'daijōbu desu', "I'm OK / no thank you", '👌'),
    onegai: W('おねがいします', 'onegaishimasu', 'please', '🙏'),

    migi: W('みぎ', 'migi', 'Right', '➡️'),
    hidari: W('ひだり', 'hidari', 'Left', '⬅️'),
    massugu: W('まっすぐ', 'massugu', 'Straight ahead', '⬆️'),

    toire: W('トイレ', 'toire', 'Toilet', '🚻'),
    eki: W('えき', 'eki', 'Station', '🚉'),
    hoomu: W('ホーム', 'hōmu', 'Platform', '🛤️'),
    kippu: W('きっぷ', 'kippu', 'Ticket', '🎫'),
    hoteru: W('ホテル', 'hoteru', 'Hotel', '🏨'),

    mizu: W('みず', 'mizu', 'Water', '💧'),
    ocha: W('おちゃ', 'ocha', 'Tea', '🍵'),
    onigiri: W('おにぎり', 'onigiri', 'Rice ball', '🍙'),
    raamen: W('ラーメン', 'rāmen', 'Ramen', '🍜'),
    kore: W('これ', 'kore', 'This one', '👉'),
    osusume: W('おすすめ', 'osusume', 'Recommendation', '⭐'),
    okaikei: W('おかいけい', 'okaikei', 'The bill', '🧾'),

    wa: W('は', 'wa', '(topic)', '', 'わ'),
    wo: W('を', 'o', '(object)'),
    doko: W('どこですか', 'doko desu ka', 'where is it?', '❓'),
    kudasai: W('ください', 'kudasai', 'please give me', '🤲'),
    ikura: W('いくらですか', 'ikura desu ka', 'how much is it?', '💴'),
    nandesuka: W('なんですか', 'nan desu ka', 'what is it?', '🤔'),

    hyaku: W('ひゃくえん', 'hyaku en', '100 yen', '', '百円'),
    nihyaku: W('にひゃくえん', 'nihyaku en', '200 yen', '', '二百円'),
    sanbyaku: W('さんびゃくえん', 'sanbyaku en', '300 yen', '', '三百円'),
    gohyaku: W('ごひゃくえん', 'gohyaku en', '500 yen', '', '五百円'),

    hitori: W('ひとりです', 'hitori desu', 'Just one person', '☝️'),
    oishii: W('おいしいです', 'oishii desu', "It's delicious", '😋'),
    gochisou: W('ごちそうさまでした', 'gochisōsama deshita', 'Thanks for the meal', '🙏'),

    shashin: W('しゃしん', 'shashin', 'Photo', '📷'),
    iidesuka: W('とってもいいですか', 'tottemo ii desu ka', 'may I take (it)?', '🙂'),
    wakarimasen: W('わかりません', 'wakarimasen', "I don't understand", '😵'),
    mouichido: W('もういちど', 'mō ichido', 'Once more', '🔁'),
    eigo: W('えいご', 'eigo', 'English', '🔤'),
    hanasemasu: W('はなせますか', 'hanasemasu ka', 'can you speak (it)?', '💬'),
    yoyaku: W('よやく', 'yoyaku', 'Reservation', '📅'),
    shiteimasu: W('しています', 'shite imasu', 'I have made (one)', '✅')
  };

  const P = (parts, en) => ({ parts, en });
  const PHRASES = {
    ask_toire: P(['toire', 'wa', 'doko'], 'Where is the toilet?'),
    ask_eki: P(['eki', 'wa', 'doko'], 'Where is the station?'),
    ask_hoomu: P(['hoomu', 'wa', 'doko'], 'Where is the platform?'),
    ask_hoteru: P(['hoteru', 'wa', 'doko'], 'Where is the hotel?'),
    buy_kippu: P(['kippu', 'wo', 'kudasai'], 'A ticket, please.'),
    get_mizu: P(['mizu', 'wo', 'kudasai'], 'Water, please.'),
    get_kore: P(['kore', 'wo', 'kudasai'], 'This one, please.'),
    ask_price: P(['kore', 'wa', 'ikura'], 'How much is this?'),
    ask_osusume: P(['osusume', 'wa', 'nandesuka'], 'What do you recommend?'),
    get_raamen: P(['raamen', 'wo', 'kudasai'], 'Ramen, please.'),
    get_bill: P(['okaikei', 'onegai'], 'The bill, please.'),
    ask_photo: P(['shashin', 'wo', 'iidesuka'], 'May I take a photo?'),
    say_again: P(['mouichido', 'onegai'], 'Once more, please.'),
    ask_english: P(['eigo', 'wo', 'hanasemasu'], 'Do you speak English?'),
    have_res: P(['yoyaku', 'shiteimasu'], 'I have a reservation.')
  };

  // Lines only other people say.
  const LINES = {
    youkoso: W('おやまへようこそ', 'oyama e yōkoso', 'Welcome to the mountain!'),
    irasshai: W('いらっしゃいませ', 'irasshaimase', 'Welcome, come in!'),
    fukuro: W('ふくろはいりますか', 'fukuro wa irimasu ka', 'Do you need a bag?'),
    douzo: W('どうぞ', 'dōzo', 'Here you are / go ahead'),
    nanmei: W('なんめいさまですか', 'nanmei-sama desu ka', 'How many people?'),
    iiyo: W('いいですよ', 'ii desu yo', 'Sure, go ahead'),
    onamae: W('おなまえは', 'onamae wa', 'Your name?'),
    ki: W('きをつけて', 'ki o tsukete', 'Take care!')
  };

  const data = { WORDS, PHRASES, LINES };
  if (typeof module !== 'undefined') module.exports = data; else root.DATA = data;
})(this);
