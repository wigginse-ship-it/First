# Fragment bank for the contextual narrator (rendered by render_bank.py, assembled at runtime by the engine in index.html).
# Ids: op=openers, cl=closers, k=kills, ks=streaks, cb=combos, th=throws, hh=big hits taken, sv=survived, fl=flawless, dg=dodge, bk=block,
# it=items, lv=level, sp_=spirits, ft=floor arrival (theme t, variant v), see_=first sighting, bi=boss intro, ph=boss phase 2, bd=boss hurt,
# dn=deaths (with number clips n1..n40), m_e/m_m/m_l=mystery by floor tier, id=idle, rn=running, st=style, bh=grab from behind, eat, wb=welcome back.
BANK = {
 # openers
 'op1': "Listen.", 'op2': "Careful.", 'op3': "Hm.", 'op4': "There.", 'op5': "Oh.", 'op6': "Yes.", 'op7': "Steady now.", 'op8': "I see it too.",
 'op9': "Quietly.", 'op10': "Mm.", 'op11': "Look.", 'op12': "Ah.",
 # closers / tails
 'cl1': "Remember that.", 'cl2': "I wonder who taught you.", 'cl3': "Do not ask me how I know.", 'cl4': "Or so I have been told.", 'cl5': "Hold on to that.",
 'cl6': "Keep it. You will need it.", 'cl7': "It suits you.", 'cl8': "You always were quick.", 'cl9': "I never tire of watching.", 'cl10': "Forgive me. I am only thinking aloud.",
 # kills
 'k1': "Clean.", 'k2': "That one remembered you.", 'k3': "He will not rise again. Probably.", 'k4': "Efficient. You always were.", 'k5': "One less voice in the walls.",
 'k6': "They keep coming. So do you.", 'k7': "Do you feel the rhythm?", 'k8': "Good. Again.", 'k9': "Mercy was never your habit.", 'k10': "There is a name carved beneath him. You would not like it.",
 'k11': "He was somebody's son, once. Everyone here was.", 'k12': "Your hands do not hesitate. Interesting.",
 'ks1': "Three in a breath. Do not stop now.", 'ks2': "You are warming up. Good.", 'ks3': "A crowd. You used to love a crowd.", 'ks4': "They fall like they are rehearsed.", 'ks5': "Is that anger, or is that joy? You never could tell.",
 'k1st': "The first one is always the quietest.", 'k1st2': "And so it begins again.", 'k1st3': "Your hands remember, even if you do not.",
 # combos
 'cb1': "Beautiful.", 'cb2': "You fight like someone who has done this ten thousand times.", 'cb3': "Oh, that was cruel. I liked it.", 'cb4': "Faster. You are still holding back.",
 'cb5': "That rhythm. Someone taught you that rhythm.", 'cb6': "Yes. Yes. Do not let them breathe.", 'cb7': "The whole room is afraid of you now.", 'cb8': "That is how a champion moves.",
 'cbh1': "Stop. Look at yourself. Do you see what you are?", 'cbh2': "Magnificent. And terrifying.",
 # throws
 'th1': "Gravity is on your side.", 'th2': "You never did like to hit a thing halfway.", 'th3': "He felt that in the walls.", 'th4': "Into the floor. Into the stone. They remember.",
 'th5': "Such a gentle grip. Such a terrible ending.", 'th6': "Hold them close. Closer. Now let go.", 'th7': "You enjoy that more than you admit.", 'th8': "The ground is always waiting.",
 'thw1': "The wall will remember him.", 'thw2': "Stone against stone. The stone wins.", 'thw3': "You might want to apologise to the masonry.",
 'bh1': "From behind. How dishonourable. How like you.", 'bh2': "He never even heard you. Lovely.", 'bh3': "Quiet. Quiet. There. Hold him.", 'bh4': "You know exactly where to put your arms, don't you.",
 # damage taken, survival, flawless
 'hh1': "That will leave a mark.", 'hh2': "Ow. Even I felt that.", 'hh3': "Breathe. You have been hit harder than that.", 'hh4': "Do not stand there. Move.", 'hh5': "He hits like a door. Do not stand in front of the door.",
 'sv1': "There you are. I thought I had lost you.", 'sv2': "Still standing. I knew it.", 'sv3': "You are stubborn. It is the one thing that never changed.",
 'fl1': "Not a scratch. You have done this before.", 'fl2': "Untouched. Like a ghost. Like me.", 'fl3': "They cannot find you. Remarkable.", 'fl4': "You move as though the room were already in your memory.",
 'dg1': "Gone before it landed.", 'dg2': "You felt it coming. Did you feel it, or remember it?", 'dg3': "Graceful.", 'dg4': "Nothing touches you when you listen.",
 'bk1': "Patience. A guard is a conversation.", 'bk2': "Parried. They always forget you can do that.", 'bk3': "Good. Let them tire themselves out.",
 # items
 'it1': "A weapon of sorts. Everything here is a weapon of sorts.", 'it2': "How very you. Picking up whatever is nearby.", 'it3': "It will break. Everything breaks. Swing anyway.", 'it4': "You carry it like you have carried it before.",
 'it5': "Do not get attached. They never last.", 'ib1': "And it breaks. As promised.", 'ib2': "Gone. Something else will do.", 'ib3': "Splinters. Pity.",
 'eat1': "Food. Down here. Do not ask where it came from.", 'eat2': "Eat. You will think more clearly.", 'eat3': "Better. Your colour is coming back.",
 # level up
 'lv1': "Stronger. Or simply remembering.", 'lv2': "Another piece returns. Can you feel it settle?", 'lv3': "Yes. That is the shape you used to be.", 'lv4': "You grow. Be careful what you grow into.",
 'lv5': "Level five. You always did start slowly.", 'lv10': "Ten. The last time you reached ten, the walls changed.", 'lv15': "Fifteen. I have not seen you this strong in a long time.",
 # spirits (each kind)
 'sp_ember': "Fire. Someone burned very brightly down here.", 'sp_frost': "Frost. A quiet one. He just wanted to rest.", 'sp_storm': "Lightning. She never could stay still.", 'sp_venom': "Poison. Gentle hands, once. Hard to believe.",
 'sp_blood': "Blood. Take what you need. It owes you.", 'sp_titan': "A giant. He carried walls on his back. Now he carries you.", 'sp_gale': "Wind. She wanted to leave. Let her help you instead.",
 'sp_hawk': "Eyes. The sharpest eyes in the keep. Use them.", 'sp_blade': "Blades. A swordsman who never lost a duel. Until he did.", 'sp_wolf': "A wolf. Loyal. Even here. Even now.",
 'sp_quake': "The earth itself. Stamp, and it answers.", 'sp_halo': "A halo. A saint, or someone who wanted to be one.",
 'spe1': "And it fades. They always do.", 'spe2': "Their strength is gone. The memory of it will linger.",
 # floor arrival variants (theme 0..5, three each)
 'ft0a': "Stone Keep. Cold, patient, and older than your name.", 'ft0b': "These walls have heard every one of your footsteps.", 'ft0c': "Torchlight. Someone keeps these burning. I wonder who.",
 'ft1a': "The crypt. Mind the moss. It is not only moss.", 'ft1b': "Something is breathing under the floor. Do not step on it.", 'ft1c': "The dead are lighter here. Easier to wake.",
 'ft2a': "The forge. Everything here was made to be broken, or to break you.", 'ft2b': "Hear the hammers? They never stop. They are not making anything.", 'ft2c': "Heat. It reminds you of something. Do not chase it.",
 'ft3a': "Ice. It preserves things. Names, mostly.", 'ft3b': "So quiet. Listen. That is not wind.", 'ft3c': "Cold clarity. Use it. Think before you swing.",
 'ft4a': "Gold. Everyone wanted it. Look where it left them.", 'ft4b': "The temple is watching. The old gods are very patient.", 'ft4c': "Sand in the corridors. Something has been walking here.",
 'ft5a': "The sanctum. The walls are thin here. Do you feel it?", 'ft5b': "Nothing is solid in this place. Not even me.", 'ft5c': "Close now. So close. Do not look at the dark. It looks back.",
 # boss intro / phase / hurt
 'bi1': "Goro guards this gate. He is not as slow as he looks.", 'bi2': "The Warden. He has never lost a prisoner. Or a fight.", 'bi3': "The Crimson Monk. Watch his feet. His feet tell the truth.",
 'bi4': "Bruno. Remember how this ends. Or do not. It will end anyway.", 'bi5': "Jin. He fights the way you used to. Do you see?", 'bi6': "Mako. The king of this place. Whatever he says, do not believe the smile.",
 'bi7': "Another keeper. They get harder the closer you come to the truth.",
 'ph1': "He is angry now. Good. Angry men make mistakes.", 'ph2': "Something broke in him. Be careful.", 'ph3': "He is holding nothing back. Neither should you.",
 'bd1': "He is faltering. Finish it.", 'bd2': "Almost. Almost.", 'bd3': "There. Do you see his guard open?",
 # deaths with numbers: "You have fallen" + n + "times." + tail
 'dn_a': "You have fallen", 'dn_b': "times.", 'dn_b1': "time.", 'dn_c1': "I have counted every one.", 'dn_c2': "And yet here you are.", 'dn_c3': "It never gets easier to watch.",
 'dn_c4': "Each time, a little more of you stays.", 'dn_c5': "I will not tell you the number I am hoping for.", 'dn_first': "So. It finally happened. The first time is always the worst.",
 'dn_streak': "Again, so soon? Do not rush. The walls are not going anywhere.", 'dn_boss': "He is stronger than you remember. Or you are weaker. Either is fixable.", 'dn_floor1': "The very first floor. Please do not tell anyone.",
 # idle / running / style
 'id1': "Why do you stop? Is something coming back to you?", 'id2': "Take your time. Time is the one thing I have plenty of.", 'id3': "I can wait. I am very good at waiting.", 'id4': "Listen. The walls are humming. Do you hear it?", 'id5': "You are thinking. Do not think too hard. It hurts.",
 'rn1': "In a hurry? The dungeon does not mind.", 'rn2': "Running. That is also very like you.", 'rn3': "Slow down. You are going to miss something.",
 'st_fist1': "You favour your fists. You always did.", 'st_fist2': "Hands first. Feet second. That is a boxer's habit.", 'st_kick1': "So many kicks. Someone taught you to dance, once.", 'st_kick2': "You kick like you are afraid to get close. You are not afraid. You are being careful.",
 'st_throw1': "You like to throw them. Why is that?", 'st_dodge1': "You dodge before you decide to. That is not training. That is instinct.",
 # welcome back
 'wb1': "You came back. They always do.", 'wb2': "Again. Good. I kept the lights on.", 'wb3': "Welcome home. If you can call it that.", 'wb4': "I wondered if you would return. I was not worried. Much.", 'wb5': "Another descent. Another chance to remember.",
 # mystery fillers, early (floors 1-2)
 'm_e1': "You take your coffee black. You always did.", 'm_e2': "There is a scar on your left hand. You will remember it, soon.", 'm_e3': "Do you hear the crowd? No. Not yet.", 'm_e4': "You wore a green robe once. It was a ridiculous colour.",
 'm_e5': "I know your favourite song. I will not hum it. It would break the spell.", 'm_e6': "You were not always alone. That is all I will say.", 'm_e7': "They called you something, in the arena. It was short.", 'm_e8': "Left. Right. Left. You never needed to think about it.",
 'm_e9': "Every door in this place is a door you have opened before.", 'm_e10': "Do not look for a way out. Look for a way down.", 'm_e11': "Your name starts with a hard sound. That is all I will give you.", 'm_e12': "You hum when you fight. Did you know?",
 'm_e13': "It was raining the day you came here. I remember the sound on the roof.", 'm_e14': "There is a photograph. You are in it. So am I. That is all I will say.",
 # mystery, mid (3-4)
 'm_m1': "Someone is waiting for you at the very bottom. I will not say who.", 'm_m2': "I made a promise, once. I am still keeping it.", 'm_m3': "You asked me to hide the truth from you. I am still wondering why.", 'm_m4': "There was a door you wanted closed. It is still closed.",
 'm_m5': "Do you remember the smell of the ring? Sweat, and rain, and old rope.", 'm_m6': "The ones who rise were your opponents. Every one. Did you know that?", 'm_m7': "I wonder what you would do if I told you who I am.",
 'm_m8': "Your hands shake when you are afraid. They are not shaking now. Good.", 'm_m9': "You were very good at forgetting. That was the first thing you ever mastered.", 'm_m10': "A boy used to watch you train. He had your eyes.",
 'm_m11': "The champion never fell. He simply stopped getting up. That was a choice.", 'm_m12': "You said, I will never come back here. And yet.", 'm_m13': "I could tell you everything, but then there would be no reason to descend.", 'm_m14': "There is a name on the last wall. It is almost yours.",
 'm_e15': "Down is the only way out. Do not ask me to explain.", 'm_e16': "Everything you want is at the bottom. Everything you fear is on the way.",
 'm_m15': "You cannot reach the top until you have seen the very bottom.", 'm_m16': "Whatever waits down there already knows your name.",
 # mystery, late (5-6+)
 'm_l15': "The way up begins at the very bottom. That is the cruelty of it.", 'm_l16': "To leave this place, you must first reach its deepest room. I am sorry. I did not design it.",
 'm_l1': "We are very close now. Can you feel how thin it is?", 'm_l2': "I am so tired of being the only one who remembers.", 'm_l3': "When you reach the bottom, you will hate me. I have accepted that.", 'm_l4': "Everything I have told you is true. Everything I have not told you is worse.",
 'm_l5': "You built this place. Not the stone. The reason for it.", 'm_l6': "Forgive me. I have been watching you suffer for such a long time.", 'm_l7': "At the very bottom there is a chair. It has your name on it. Do not sit down.", 'm_l8': "Do you know what a keeper is? Someone who cannot leave.",
 'm_l9': "I wonder if the version of you at the bottom is waiting for the version of you descending.", 'm_l10': "There is a way to end this. You will not like it. I will not stop you.", 'm_l11': "I am not as kind as I sound. You should remember that.", 'm_l12': "Whatever you decide down there, I was always on your side.",
 'm_l13': "Only a little further. I can hear him breathing.", 'm_l14': "I lied about one thing. Only one. You will know it when you see it.",
 # enemy sightings (once ever) by role
 'see_zombie': "The slow ones. They do not know they are dead.", 'see_skeleton': "Bones. They are lighter than they look. They hit harder than they look.", 'see_ghoul': "A ghoul. Faster than the others. Hungrier.",
 'see_spider': "Eight legs. Do not let it climb on you.", 'see_imp': "An imp. They throw fire. Do not stand still.", 'see_brute': "A brute. Do not trade blows. Move around him.",
 'see_cinder': "Embers with teeth. They bite when you stand near the heat.", 'see_wraith': "A wraith. Cold to the touch. Cold to the memory.", 'see_yeti': "Something big. Something furry. Something very angry.",
 'see_mage': "A mage. Kill him first. Always the mage first.", 'see_frostwolf': "A wolf of ice. Loyalty is cheap here.", 'see_mummy': "Wrapped in the old dead. They burn. Remember that.",
 'see_guardian': "Gilded stone. He will not stop. You must.", 'see_scarab': "A scarab. They swarm. Keep moving.", 'see_voidling': "A voidling. It will appear behind you. Turn around.",
 'see_cultist': "Cultists. They worship something you used to know.", 'see_horror': "I will not name that one. Do not look at it too long.", 'see_watcher': "An eye. It sees everything. It remembers more.",
 'see_archer': "An archer. Do not walk in straight lines.", 'see_knight': "A knight. Strike him from behind, or wait for his shield to drop.", 'see_halberd': "A halberd. Long reach. Get inside it.",
 'see_bat': "Bats. Annoying. Unpredictable. Squash them quickly.", 'see_dasher': "He charges. Sidestep him. Then hit him as he turns.", 'see_phantom': "A phantom. Hit it while it is solid.",
 'see_doppel': "Is that you? No. No, it only borrowed your shape.", 'see_shaman': "A shaman. He keeps the others alive. Remove him.", 'see_berserker': "A berserker. Do not stand your ground. Dance.",
 'see_bull': "A bull. A great deal of weight. A great deal of rage. Step aside.", 'see_splitter': "It splits when you strike it. Hit it harder.", 'see_counter': "He counters. Do not be predictable.",
 'see_ironhide': "Ironhide. Punches slide off him. Throw him instead.", 'see_ninja': "Quiet, fast and deadly. Watch the shadows.", 'see_bomber': "He carries explosives. Do not be near him when he falls.",
 'see_porcupine': "Spines. Do not hold on to him for long.", 'see_tombscarab': "Beetles. Armoured. Hit them from above, or from behind.",
 'see_any': "Something new. Be careful. I do not know that one either.",
}
for i, w in enumerate("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four twenty-five twenty-six twenty-seven twenty-eight twenty-nine thirty thirty-five forty fifty".split()):
    pass
NUMS = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four twenty-five twenty-six twenty-seven twenty-eight twenty-nine thirty".split()
for i, w in enumerate(NUMS): BANK['n%d' % (i + 1)] = w

# Lore over tips: she tells you who and what things were, not how to beat them
BANK.update({
 'see_zombie': "The slow ones. They were guests here, once.", 'see_skeleton': "Bones. Somebody loved every one of them.", 'see_ghoul': "A ghoul. Hunger is all that is left of him.",
 'see_spider': "The crypt's weavers. They have spun your name into the walls.", 'see_imp': "An imp. Born of the forge's anger, and very proud of it.", 'see_brute': "A brute. Hands like those built the forge.",
 'see_cinder': "Embers that remember being a fire.", 'see_wraith': "A wraith. The cold keeps what the living lose.", 'see_yeti': "Something older than the keep. It was here before the walls.",
 'see_mage': "A mage. He studied the dark, and the dark studied back.", 'see_frostwolf': "The wolves still guard a master who never returned.", 'see_mummy': "Wrapped in the old dead. Someone paid dearly for that silence.",
 'see_guardian': "Gilded stone. Built to keep a promise long after the promiser died.", 'see_scarab': "The temple's tithe collectors. They take more than gold.", 'see_voidling': "A voidling. A piece of someone, left behind in the dark.",
 'see_cultist': "They worship something you used to know.", 'see_horror': "I will not name that one. You named it, once.", 'see_watcher': "An eye. It has been recording you for a very long time.",
 'see_archer': "He has been aiming at the stairs since before you came.", 'see_knight': "A knight of the keep. He swore an oath he can no longer recall.", 'see_halberd': "The keep's old guard. They still walk their rounds.",
 'see_bat': "The keep's bats. They sleep where the bell used to hang.", 'see_dasher': "He runs because stopping means remembering.", 'see_phantom': "A phantom. A memory with nowhere to live.",
 'see_doppel': "Is that you? No. It only borrowed your shape. For now.", 'see_shaman': "A shaman. He keeps the dead company, and the dead keep his.", 'see_berserker': "A berserker. Grief goes this far, sometimes.",
 'see_bull': "A bull. Something drove him mad. I will not say who.", 'see_splitter': "It divides when struck. Memories do the same.", 'see_counter': "He fights the way he was taught. Someone taught him very well.",
 'see_ironhide': "Ironhide. He wanted never to be hurt again. Look what it cost him.", 'see_ninja': "Quiet, quick, and forgotten by the ones who hired him.", 'see_bomber': "He carries fire for someone who never came to collect it.",
 'see_porcupine': "Spines. A creature that learned not to be touched.", 'see_tombscarab': "Beetles of the tomb. They keep the dust in order.", 'see_any': "Something new. Even I do not know that one.",
 'bi1': "Goro guards this gate. He guarded it before you were sentenced to it.", 'bi2': "The Warden. He has never lost a prisoner. You were the first he was proud to keep.", 'bi3': "The Crimson Monk. He taught you that kick. Do you feel the debt?",
 'bi4': "Bruno. You and he fought for a title once. Only one of you left that ring.", 'bi5': "Jin. He is the shadow of someone you were.", 'bi6': "Mako. The king of this place. Whatever he says, he is lying. Or I am.",
 'bi7': "Another keeper. They guard the pieces of you that were taken.",
 'ph1': "He is angry now. It is the only honest thing he has left.", 'ph2': "Something broke in him. Something broke in you, once, in the same place.", 'ph3': "He is holding nothing back. Neither did you, that night.",
 'bd1': "He is fading. Forgive him. He was only following orders.", 'bd2': "Almost. I almost feel sorry for him.", 'bd3': "There. The memory is loosening. Do you feel it?",
 'hh1': "That will leave a mark. You have others.", 'hh2': "Ow. Even I felt that. Strange.", 'hh3': "You have been hit harder than that. Do you remember when?", 'hh4': "Do not stop. You stopped once. It cost you everything.", 'hh5': "Pain is a kind of memory. Keep it.",
 'bk1': "A guard is a conversation. You always listened well.", 'bk2': "Parried. Your hands know things your mind does not.", 'bk3': "Good. You used to let them tire themselves out.",
 'dg1': "Gone before it landed. You always were.", 'dg3': "Graceful. Someone taught you to move like that.",
 'eat2': "Eat. You were always forgetting to eat.", 'cb4': "You are still holding back. You always did, in the beginning.", 'ks1': "Three in a breath. You did this in the ring, too.",
 'ft3c': "Cold clarity. You used to think best in the cold.", 'ft1a': "The crypt. The moss is not only moss.", 'ft1b': "Something is breathing under the floor.",
 'f3': "Something burns here, to melt down old belts and old names.", 'rn3': "Slow down. There is so much here you have forgotten.",
})

BANK.update({'lv5': "You always did start slowly. And then you did not stop.", 'lv10': "The last time you were this strong, the walls changed.", 'lv15': "I have not seen you like this in a very long time."})

BANK.update({'m_m15': "You cannot leave until you have seen the very bottom.", 'm_l15': "The way out begins at the very bottom. That is the cruelty of it."})

BANK.update({
 'kb1': "Sir Aldric. He swore an oath to guard this door, and then forgot whom he swore it to. You know the feeling.",
 'kd1': "He remembered, at the end. Did you hear? He said a name. It was not his own.",
 'kb2': "The Gravewarden. He counts the bones in the crypt, and he is always one short. Do not let him count you.",
 'kd2': "Now the count is right. That is all he ever wanted.",
 'kb3': "The Furnace Tyrant. Something old, fed to the forge so that the forge would not starve. It does not know the forge is cold.",
 'kd3': "The fires are going out. Down here, that is not always good news.",
 'kb4': "The Pale Mare. The last thing the rider saw. She still waits for someone to ride her.",
 'kd4': "Ride on, then. You were always going to.",
 'kb5': "Sekhet. The temple was built around her, not the other way. She has been coiled here since before the gold.",
 'kd5': "The gods are quieter now. I did not think they could be.",
 'kb6': "The Archivist. It has recorded every fight you have ever had. It would like to show you the ones you lost.",
 'kd6': "It kept a file on you. Thicker than you would like. I took the last page. Do not ask.",
})

BANK.update({
 'sp_quake': "The earth itself. It has been waiting a long time to be asked.",
 'sp_hawk': "Eyes. The sharpest eyes in the keep. They saw everything, and told no one.",
 'dn_boss': "He remembers you better than you remember him.",
 'dn_floor1': "So soon. The walls were hoping for longer.",
 'cb6': "Yes. Yes. The whole place is holding its breath.",
 'it3': "It will break. Everything here breaks. That is the only promise the walls ever made.",
 'it5': "Do not get attached. Nothing here stays.",
 'ks2': "You are remembering something. I can see it in your shoulders.",
 'k8': "Again. As though it were the first time.",
 'k7': "There is a rhythm to this. You wrote it, long ago.",
})

BANK.update({'m_e17': 'There was a bell, once, above the arena. It rang for you.', 'm_e18': 'Your wrists remember the tape. The tape remembers you.', 'm_e19': 'A woman used to wait at the end of every fight. She never once looked away.', 'm_e20': 'The first thing you ever won was a belt too big for you. You wore it anyway.', 'm_e21': 'You are humming again. It is the song from the corridor behind the ring.', 'm_e22': 'There was a dog outside the gym. You fed him every morning. His name will come to you.', 'm_e23': 'You used to count your breaths between rounds. Four in. Four out.', 'm_e24': 'I remember the smell of liniment, and the sound of a door closing softly.', 'm_e25': 'The scar over your eyebrow is not from the ring. It is from a kitchen table.', 'm_e26': 'You laughed a lot, before. It was not a kind laugh, but it was real.', 'm_e27': 'There is a coat hanging on a hook somewhere, with your name stitched inside.', 'm_e28': 'Someone kept your gloves. I wonder who.', 'm_e29': 'In the old days you slept with the window open. Even in winter.', 'm_e30': 'The crowd chanted a word for you. It is on the tip of my tongue, too.', 'm_e31': 'You were afraid of exactly one thing. It is down here.', 'm_e32': 'Do not worry about the name. Names are the first thing to go, and the last to return.', 'm_m17': 'The keepers were not born here. Someone chose each of them, the way you were chosen.', 'm_m18': 'There are six gates, because there were six people you let down.', 'm_m19': 'The Dungeon King was a man once. He kept a ledger of your fights.', 'm_m20': 'Every wall in this place was built with a stone you once refused to move.', 'm_m21': 'I have been here since before the first stair. I do not know who dug it.', 'm_m22': 'The dead remember you better than the living did.', 'm_m23': 'Somebody carved a tally into the wall of your cell. It reached the ceiling.', 'm_m24': 'You did not fall into this place. You walked in, and you shut the door yourself.', 'm_m25': 'There is a window somewhere in this keep. I have never found it.', 'm_m26': "They tell me the champion's last fight lasted eleven seconds. I do not believe it.", 'm_m27': 'Whoever built this place wanted you to remember slowly. It is kinder than all at once.', 'm_m28': 'The robed ones are here to remember you wrong. Do not let them.', 'm_m29': 'There is a letter, sealed, at the end of the sixth gate. It is addressed to you.', 'm_m30': 'Everything here was taken from you at one time or another. Slowly, it is being returned.', 'm_m31': 'The first keeper did not know he was dead. The second did, and kept the post anyway.', 'm_m32': 'Even the torches were lit by someone who was afraid of the dark.', 'm_l17': 'Nearly there. I can hear the ring. I can hear the rope creaking.', 'm_l18': 'The last room has your name on the door. In your own handwriting.', 'm_l19': 'I have been the voice in your head for a very long time. I would like to be more.', 'm_l20': 'The Dungeon King was not your enemy. He was your trainer.', 'm_l21': 'When you reach the bottom, you will remember what you did. Do not look away.', 'm_l22': 'I was not always a voice. I had hands once. They held yours.', 'm_l23': 'The thing at the bottom does not want to hurt you. It wants to be forgiven.', 'm_l24': 'Every keeper you have beaten was a piece of you, set down in the dark.', 'm_l25': 'The chair at the bottom is empty. It has been warm for years.', 'm_l26': 'I will tell you my name when we reach the end. It is a short name.', 'm_l27': 'You came down here to be punished. You stayed because you wanted to understand.', 'm_l28': 'Everything ends in the dark, and then it is only light, and then it is only you.', 'm_l29': 'There is a boy at the bottom. He is not afraid of you. That is the worst of it.', 'm_l30': 'I did not take your memories. You gave them to me, and asked me to keep them safe.', 'm_l31': 'The last wall is bare. It is waiting for you to write something on it.', 'm_l32': 'When the last gate opens, there will be nothing to fight. Only something to say.', 'a11': 'The torches here burn without fuel. Someone loves you very much, or hates you.', 'a12': 'These stones have heard your footsteps before. They remember the rhythm.', 'a13': 'Dust. A lot of it. No one has walked these halls in a long time, except you.', 'a14': 'Somewhere above us, rain is falling. I can almost hear it.', 'a15': 'I used to sing in these halls. No one ever answered.', 'a16': 'The walls are older than the dungeon. The dungeon was built to hide them.', 'a17': 'Do you ever feel as though you are being watched kindly?', 'a18': 'I made a promise at the first gate. I intend to keep it.', 'a19': 'Every door here opens inward, toward you. Have you noticed?', 'a20': 'Careful. Memory is a slow poison. It is also the only medicine.', 'k13': 'That one had a family. They do not remember him either.', 'k14': 'Another name for the wall.', 'k15': 'He dreamed of the ring, too. Everyone here does.', 'k16': 'Ah. He is at peace now. Do not look at his face.', 'k17': 'The stone drinks them up. It is never full.', 'k18': 'He kept this door for a hundred years. You kept it for one second.', 'k19': 'Forgive him. He was only afraid.', 'k20': 'Another keeper of nothing. Another gate that will not close.', 'k21': 'Somewhere a bell has stopped ringing.', 'k22': 'He looked at you as though he knew you. Perhaps he did.', 'th9': 'You carry them like something you were taught to carry. Gently, and without mercy.', 'th10': 'Thrown, like a name you wanted to forget.', 'th11': 'The old arena used to cheer for that.', 'th12': 'Down he goes, the way you once went.', 'th13': 'That is how a champion ends an argument.', 'th14': 'The walls shake. They are remembering the old crowd.', 'th15': 'Fall. The stone has been waiting for you to fall.', 'th16': 'He did not even know your name. That is a mercy.', 'hh6': 'I have seen you bleed before. It was in a better light.', 'hh7': 'Hurt, and still standing. You were always stubborn.', 'hh8': 'The dungeon is only an old fight, still going.', 'hh9': 'Something old in you is waking up. It does not like being struck.', 'hh10': 'That scar will fit well beside the others.', 'cl11': 'You were something, once.', 'cl12': 'I am sorry. I should not have said that.', 'cl13': 'The walls are listening.', 'cl14': 'I miss the sound of your voice.', 'cl15': 'It is a long way down, and you have only just begun.', 'cl16': 'Some things are better remembered slowly.', 'cb9': 'A name is rising in the crowd. It is almost yours.', 'cb10': 'They used to chant for this.', 'cb11': 'The floor remembers every blow.', 'cb12': 'Old hands. Old rhythm. Old ghosts.', 'dg5': 'A ghost cannot be struck.', 'dg6': 'You were born between two blows.', 'dg7': 'The air bends around you, as it used to.', 'id6': 'Do you hear the water? There is a river beneath us.', 'id7': 'I am thinking of a kitchen. Yellow light. A kettle.', 'id8': 'Every silence in this place is a held breath.'})
