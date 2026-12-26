/* Tokyo Bridges: all game content. Audio clips are generated from this file (tools/make_audio.py). */
(function (root) {
  // id: [kana, romaji, meaning, type]   type: thing | link (particle) | act (verb/request) | chat (polite words and questions)
  const W = {
    sumimasen: ['すみません', 'sumimasen', 'excuse me', 'chat'], konnichiwa: ['こんにちは', 'konnichiwa', 'hello', 'chat'],
    arigatou: ['ありがとう', 'arigatou', 'thank you', 'chat'], gozaimasu: ['ございます', 'gozaimasu', '(makes it polite)', 'chat'],
    toire: ['トイレ', 'toire', 'toilet', 'thing'], deguchi: ['でぐち', 'deguchi', 'exit', 'thing'],
    eigo: ['えいご', 'eigo', 'English', 'thing'], hanasemasu: ['はなせます', 'hanasemasu', 'can speak', 'act'],
    wa: ['は', 'wa', 'marks the topic', 'link'], o: ['を', 'o', 'marks what you want or act on', 'link'],
    ni: ['に', 'ni', 'to', 'link'], made: ['まで', 'made', 'as far as, to', 'link'], ka: ['か', 'ka', 'makes a question', 'link'],
    doko: ['どこ', 'doko', 'where', 'chat'], desu: ['です', 'desu', 'is (polite)', 'act'], desuka: ['ですか', 'desu ka', 'is it…?', 'chat'],
    eki: ['えき', 'eki', 'station', 'thing'], shinjuku: ['しんじゅく', 'Shinjuku', 'Shinjuku', 'thing'], shibuya: ['しぶや', 'Shibuya', 'Shibuya', 'thing'],
    ikura: ['いくら', 'ikura', 'how much', 'chat'], kippu: ['きっぷ', 'kippu', 'ticket', 'thing'], ichimai: ['いちまい', 'ichimai', 'one (flat thing)', 'chat'],
    kudasai: ['ください', 'kudasai', 'please give me', 'act'], kono: ['この', 'kono', 'this …', 'chat'], densha: ['でんしゃ', 'densha', 'train', 'thing'],
    ikimasu: ['いきます', 'ikimasu', 'goes', 'act'], nanbansen: ['なんばんせん', 'nanbansen', 'which platform', 'chat'],
    hitori: ['ひとり', 'hitori', 'one person', 'thing'], menyuu: ['メニュー', 'menyuu', 'menu', 'thing'], kore: ['これ', 'kore', 'this', 'thing'],
    raamen: ['ラーメン', 'raamen', 'ramen', 'thing'], hitotsu: ['ひとつ', 'hitotsu', 'one (item)', 'chat'],
    onegai: ['おねがいします', 'onegai shimasu', 'please', 'act'], omizu: ['おみず', 'omizu', 'water', 'thing'],
    oishii: ['おいしい', 'oishii', 'delicious', 'chat'], okaikei: ['おかいけい', 'okaikei', 'the bill', 'thing'],
    nan: ['なん', 'nan', 'what', 'chat'], shichaku: ['しちゃく', 'shichaku', 'trying on', 'thing'], shitemo: ['しても', 'shite mo', 'if I do', 'act'],
    iidesuka: ['いいですか', 'ii desu ka', 'is it OK?', 'chat'], kaado: ['カード', 'kaado', 'card', 'thing'], tsukaemasu: ['つかえます', 'tsukaemasu', 'can use', 'act'],
    fukuro: ['ふくろ', 'fukuro', 'bag', 'thing'], irimasen: ['いりません', 'irimasen', "don't need", 'act'],
    shashin: ['しゃしん', 'shashin', 'photo', 'thing'], tottemo: ['とっても', 'tottemo', 'if I take', 'act'], hoteru: ['ホテル', 'hoteru', 'hotel', 'thing'],
    mouichido: ['もういちど', 'mou ichido', 'once more', 'chat'], yukkuri: ['ゆっくり', 'yukkuri', 'slowly', 'chat'],
    wakarimasen: ['わかりません', 'wakarimasen', "I don't understand", 'act'], tasukete: ['たすけて', 'tasukete', 'help', 'act']
  };
  const WORDS = {};
  Object.keys(W).forEach(id => { const [kana, romaji, en, type] = W[id]; WORDS[id] = { id, kana, romaji, en, type }; });

  // words to build, meaning, speech text, the reply [speech text, kana, romaji, meaning], and what gets handed to you
  const P = (id, words, en, tts, reply, item) => ({ id, words: words.split(' '), en, tts,
    reply: { tts: reply[0], kana: reply[1], romaji: reply[2], en: reply[3] }, item: item || null });

  const CHAPTERS = [
    { id: 'arrive', name: 'Arriving at Haneda', jp: 'くうこう', who: 'staff', tip: 'は (said “wa”) marks what you are asking about. か turns a sentence into a question.', phrases: [
      P('sumimasen', 'sumimasen', 'Excuse me.', 'すみません。', ['はい、何ですか。', 'はい、なんですか', 'hai, nan desu ka', 'Yes, what is it?']),
      P('konnichiwa', 'konnichiwa', 'Hello.', 'こんにちは。', ['こんにちは。ようこそ。', 'こんにちは。ようこそ', 'konnichiwa. youkoso', 'Hello. Welcome.']),
      P('arigatou', 'arigatou gozaimasu', 'Thank you very much.', 'ありがとうございます。', ['どういたしまして。', 'どういたしまして', 'dou itashimashite', "You're welcome."]),
      P('toire', 'toire wa doko desuka', 'Where is the toilet?', 'トイレはどこですか。', ['あちらです。', 'あちらです', 'achira desu', "It's over there."]),
      P('deguchi', 'deguchi wa doko desuka', 'Where is the exit?', '出口はどこですか。', ['まっすぐです。', 'まっすぐです', 'massugu desu', "It's straight ahead."]),
      P('eigo', 'eigo o hanasemasu ka', 'Do you speak English?', '英語を話せますか。', ['少しだけ。', 'すこしだけ', 'sukoshi dake', 'Only a little.'])
    ] },
    { id: 'train', name: 'Catching the Train', jp: 'えき', who: 'attendant', tip: 'まで means “as far as”. に marks where you are headed.', phrases: [
      P('eki', 'eki wa doko desuka', 'Where is the station?', '駅はどこですか。', ['右です。', 'みぎです', 'migi desu', "It's on the right."]),
      P('shinjuku', 'shinjuku made ikura desuka', 'How much is it to Shinjuku?', '新宿までいくらですか。', ['二百円です。', 'にひゃくえんです', 'nihyaku en desu', "It's 200 yen."]),
      P('kippu', 'kippu o ichimai kudasai', 'One ticket, please.', '切符を一枚ください。', ['はい、どうぞ。', 'はい、どうぞ', 'hai, douzo', 'Here you are.'], 'ticket'),
      P('shibuya', 'kono densha wa shibuya ni ikimasu ka', 'Does this train go to Shibuya?', 'この電車は渋谷に行きますか。', ['はい、行きます。', 'はい、いきます', 'hai, ikimasu', 'Yes, it does.']),
      P('nanban', 'nanbansen desuka', 'Which platform is it?', '何番線ですか。', ['三番線です。', 'さんばんせんです', 'sanbansen desu', "It's platform 3."])
    ] },
    { id: 'eat', name: 'Ramen for Dinner', jp: 'ラーメンや', who: 'chef', tip: 'Name the thing, add を, then ください or おねがいします.', phrases: [
      P('hitori', 'hitori desu', 'Just one person.', '一人です。', ['こちらへどうぞ。', 'こちらへどうぞ', 'kochira e douzo', 'This way, please.']),
      P('menu', 'menyuu o kudasai', 'The menu, please.', 'メニューをください。', ['少々お待ちください。', 'しょうしょうおまちください', 'shoushou omachi kudasai', 'One moment, please.'], 'menu'),
      P('kore', 'kore o kudasai', "I'll have this, please.", 'これをください。', ['かしこまりました。', 'かしこまりました', 'kashikomarimashita', 'Certainly.']),
      P('ramen', 'raamen o hitotsu onegai', 'One ramen, please.', 'ラーメンを一つお願いします。', ['はい、お待たせしました。', 'はい、おまたせしました', 'hai, omatase shimashita', 'Here you go, sorry for the wait.'], 'ramen'),
      P('mizu', 'omizu o kudasai', 'Water, please.', 'お水をください。', ['お水はあちらです。', 'おみずはあちらです', 'omizu wa achira desu', 'The water is over there.'], 'water'),
      P('oishii', 'oishii desu', "It's delicious!", 'おいしいです。', ['よかったです。', 'よかったです', 'yokatta desu', "I'm so glad."]),
      P('kaikei', 'okaikei o onegai', 'The bill, please.', 'お会計をお願いします。', ['九百円です。', 'きゅうひゃくえんです', 'kyuuhyaku en desu', "That's 900 yen."])
    ] },
    { id: 'shop', name: 'Shopping in Shibuya', jp: 'おみせ', who: 'clerk', tip: 'これ is “this”. いくら asks the price and なん asks what it is.', phrases: [
      P('ikura', 'kore wa ikura desuka', 'How much is this?', 'これはいくらですか。', ['五百円です。', 'ごひゃくえんです', 'gohyaku en desu', "It's 500 yen."]),
      P('nandesu', 'kore wa nan desuka', 'What is this?', 'これは何ですか。', ['抹茶のお菓子です。', 'まっちゃのおかしです', 'matcha no okashi desu', "It's a matcha sweet."], 'sweet'),
      P('shichaku', 'shichaku shitemo iidesuka', 'May I try it on?', '試着してもいいですか。', ['はい、こちらです。', 'はい、こちらです', 'hai, kochira desu', "Yes, it's this way."]),
      P('card', 'kaado wa tsukaemasu ka', 'Can I use a card?', 'カードは使えますか。', ['すみません、現金だけです。', 'すみません、げんきんだけです', 'sumimasen, genkin dake desu', 'Sorry, cash only.']),
      P('fukuro', 'fukuro wa irimasen', "I don't need a bag.", '袋は要りません。', ['わかりました。', 'わかりました', 'wakarimashita', 'Understood.'])
    ] },
    { id: 'night', name: 'Finding the Way Back', jp: 'よるのまち', who: 'local', tip: 'When you are lost, these get you a slower, second try.', phrases: [
      P('shashin', 'shashin o tottemo iidesuka', 'May I take a photo?', '写真を撮ってもいいですか。', ['いいですよ。', 'いいですよ', 'ii desu yo', 'Sure, go ahead.']),
      P('hoteru', 'hoteru wa doko desuka', 'Where is the hotel?', 'ホテルはどこですか。', ['左です。', 'ひだりです', 'hidari desu', "It's on the left."]),
      P('wakaran', 'sumimasen wakarimasen', "Sorry, I don't understand.", 'すみません、わかりません。', ['大丈夫ですよ。', 'だいじょうぶですよ', 'daijoubu desu yo', "That's all right."]),
      P('mouichido', 'mouichido onegai', 'Once more, please.', 'もう一度お願いします。', ['ホテルは左です。', 'ホテルはひだりです', 'hoteru wa hidari desu', 'The hotel is on the left.']),
      P('yukkuri', 'yukkuri onegai', 'Slowly, please.', 'ゆっくりお願いします。', ['はい、ゆっくり話します。', 'はい、ゆっくりはなします', 'hai, yukkuri hanashimasu', "OK, I'll speak slowly."]),
      P('tasukete', 'tasukete kudasai', 'Please help me.', '助けてください。', ['どうしましたか。', 'どうしましたか', 'dou shimashita ka', "What's the matter?"])
    ] }
  ];

  // The text each clip is spoken from. A card on its own is spoken as it sounds (は is “wa”, を is “o”).
  function clips() {
    const out = {};
    Object.values(WORDS).forEach(w => out['w-' + w.id] = { text: w.id === 'wa' ? 'わ' : w.id === 'o' ? 'お' : w.kana, voice: 'jf_alpha' });
    CHAPTERS.forEach(c => c.phrases.forEach(p => {
      out['p-' + p.id] = { text: p.tts, voice: 'jf_alpha' };
      out['r-' + p.id] = { text: p.reply.tts, voice: 'jm_kumo' };
    }));
    return out;
  }
  const api = { WORDS, CHAPTERS, clips };
  if (typeof module !== 'undefined') module.exports = api; else root.DATA = api;
})(this);
