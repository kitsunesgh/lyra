import React from 'react';
import { WordSegment } from '../types';

export type SemanticMotifId =
  | 'crown'
  | 'glock'
  | 'horns'
  | 'blade'
  | 'eye'
  | 'clock'
  | 'heart'
  | 'broken-heart'
  | 'flame'
  | 'smoke'
  | 'lightning'
  | 'diamond'
  | 'money'
  | 'skull'
  | 'ghost'
  | 'halo'
  | 'wings'
  | 'moon'
  | 'star'
  | 'sun'
  | 'lock'
  | 'key'
  | 'chain'
  | 'rose'
  | 'rain'
  | 'wave'
  | 'snow'
  | 'music'
  | 'mic'
  | 'headphones'
  | 'speed'
  | 'plane'
  | 'crosshair'
  | 'bomb'
  | 'trophy'
  | 'poison'
  | 'wine'
  | 'blood'
  | 'butterfly'
  | 'snake'
  | 'wolf'
  | 'lion'
  | 'spider'
  | 'mask'
  | 'mirror'
  | 'phone'
  | 'dice'
  | 'chess'
  | 'shield'
  | 'fist'
  | 'city'
  | 'mountain'
  | 'compass'
  | 'hourglass'
  | 'infinity'
  | 'camera';

export interface WordMotifMatch {
  wordIndex: number;
  motif: SemanticMotifId;
  label: string;
}

interface MotifRule {
  motif: SemanticMotifId;
  label: string;
  /** Exact word matches (EN + TR, lowercased with tr-TR locale) */
  exact?: string[];
  /** Prefix stems for agglutinative Turkish suffixes & English inflections (e.g. "kral" -> "kralım", "gözler" -> "gözlerin") */
  stems?: string[];
}

/**
 * 56 bespoke editorial motifs with full English + Turkish (ç, ğ, ı, İ, ö, ş, ü)
 * exact + Turkish-suffix stem matching so words like "kralım", "gözlerinden",
 * "kalbimi", "silahlar", "alevlerin", "yıldızlara", "kanatlarım" match cleanly.
 */
const MOTIF_RULES: MotifRule[] = [
  {
    motif: 'crown',
    label: 'ROYAL',
    exact: ['king', 'kings', 'queen', 'queens', 'crown', 'crowned', 'throne', 'royal', 'royalty', 'emperor', 'prince', 'princess', 'boss', 'lord', 'reign', 'taç', 'taht', 'kral', 'kraliçe', 'sultan', 'padişah', 'hükümdar', 'efendi'],
    stems: ['kral', 'kraliç', 'taçl', 'tacı', 'tahtı', 'padişah', 'hükümdar', 'sultan'],
  },
  {
    motif: 'glock',
    label: 'ARMED',
    exact: ['glock', 'glocks', 'gun', 'guns', 'pistol', 'trigger', 'bullet', 'bullets', 'shoot', 'shooting', 'shot', 'shots', 'choppa', 'draco', 'uzi', 'rifle', 'ammo', 'revolver', 'bang', 'silah', 'tabanca', 'kurşun', 'tetik', 'mermi', 'tüfek', 'namlu'],
    stems: ['glock', 'silah', 'tabanca', 'kurşun', 'tetiğ', 'tetik', 'mermi', 'namlu', 'tüfeğ', 'tüfek'],
  },
  {
    motif: 'horns',
    label: 'REBEL',
    exact: ['bitch', 'bitches', 'b*tch', 'devil', 'demon', 'demons', 'satan', 'hell', 'savage', 'wicked', 'evil', 'sin', 'sins', 'sinner', 'villain', 'monster', 'beast', 'psycho', 'toxic', 'rebel', 'şeytan', 'iblis', 'cehennem', 'günah', 'lanet', 'vahşi', 'asi', 'canavar', 'kaltak', 'orospu'],
    stems: ['şeytan', 'iblis', 'cehennem', 'günah', 'lanet', 'canavar', 'vahşi'],
  },
  {
    motif: 'blade',
    label: 'BLADE',
    exact: ['knife', 'knives', 'blade', 'blades', 'dagger', 'sword', 'cut', 'cuts', 'slash', 'scar', 'scars', 'bıçak', 'kılıç', 'hançer', 'yara', 'kesik', 'jilet'],
    stems: ['bıçağ', 'bıçak', 'kılıc', 'kılıç', 'hançer', 'yaral', 'jilet'],
  },
  {
    motif: 'blood',
    label: 'CRIMSON',
    exact: ['blood', 'bloody', 'bleed', 'bleeding', 'crimson', 'vein', 'veins', 'kan', 'kanlı', 'kanar', 'damar', 'kızıl'],
    stems: ['kanlı', 'kanıy', 'kanar', 'damar', 'kızıl'],
  },
  {
    motif: 'eye',
    label: 'VISION',
    exact: ['eye', 'eyes', 'watch', 'watching', 'look', 'looking', 'see', 'seen', 'saw', 'stare', 'vision', 'blind', 'sight', 'gaze', 'göz', 'gözü', 'gözüm', 'gözün', 'bakış', 'bak', 'gör', 'seyret', 'kör'],
    stems: ['gözl', 'gözü', 'bakış', 'görü', 'seyret'],
  },
  {
    motif: 'clock',
    label: 'CHRONO',
    exact: ['time', 'clock', 'clocks', 'hour', 'hours', 'minute', 'minutes', 'second', 'seconds', 'midnight', 'pendulum', 'tick', 'tock', 'zaman', 'saat', 'dakika', 'saniye', 'vakit', 'ömür', 'asır'],
    stems: ['zaman', 'saat', 'dakika', 'saniye', 'vakit', 'ömrü', 'ömür'],
  },
  {
    motif: 'hourglass',
    label: 'PASSING',
    exact: ['wait', 'waiting', 'patience', 'sand', 'hourglass', 'fading', 'fade', 'bekle', 'sabır', 'eriyor', 'geçiyor', 'tüken'],
    stems: ['bekli', 'bekle', 'sabır', 'sabrı', 'tüken'],
  },
  {
    motif: 'infinity',
    label: 'ETERNAL',
    exact: ['forever', 'infinite', 'infinity', 'endless', 'eternal', 'eternity', 'always', 'loop', 'sonsuz', 'sonsuzluk', 'ebedi', 'daima', 'döngü'],
    stems: ['sonsuz', 'ebedi', 'döngü'],
  },
  {
    motif: 'broken-heart',
    label: 'SHATTER',
    exact: ['heartbreak', 'heartbroken', 'broken', 'shatter', 'shattered', 'tear', 'tears', 'cry', 'crying', 'wept', 'pain', 'ache', 'hurt', 'alone', 'lonely', 'kırık', 'kırıldı', 'gözyaşı', 'ağla', 'acı', 'yalnız', 'ayrılık', 'hüzün', 'dert', 'hasret', 'özlem', 'veda'],
    stems: ['gözyaş', 'ağlıy', 'ağlar', 'ağlad', 'yalnız', 'ayrıl', 'hüzün', 'hüznü', 'kırıl', 'hasret', 'özlem', 'vedal', 'dertl'],
  },
  {
    motif: 'heart',
    label: 'HEART',
    exact: ['love', 'lover', 'loved', 'loving', 'heart', 'hearts', 'kiss', 'kisses', 'baby', 'darling', 'desire', 'soul', 'feel', 'feeling', 'aşk', 'aşkım', 'kalp', 'kalbim', 'sevgi', 'sevda', 'seviyorum', 'öp', 'öpücük', 'canım', 'yürek', 'gönül'],
    stems: ['aşkı', 'aşkl', 'kalbi', 'kalpl', 'sevgi', 'sevda', 'seviy', 'sever', 'yüreğ', 'yürek', 'gönlü', 'gönül', 'öpüc'],
  },
  {
    motif: 'flame',
    label: 'IGNITE',
    exact: ['fire', 'flame', 'flames', 'burn', 'burning', 'burnt', 'blaze', 'inferno', 'hot', 'heat', 'ignite', 'spark', 'ateş', 'alev', 'yan', 'yanar', 'yangın', 'kor', 'sıcak', 'kıvılcım'],
    stems: ['ateş', 'alev', 'yanıy', 'yanar', 'yandı', 'yangın', 'kıvılcım'],
  },
  {
    motif: 'smoke',
    label: 'HAZE',
    exact: ['smoke', 'smoking', 'smoky', 'ash', 'ashes', 'cigar', 'cigarette', 'haze', 'fog', 'mist', 'duman', 'kül', 'sigara', 'sis', 'buhar', 'pus'],
    stems: ['duman', 'küller', 'sigara', 'sisli', 'buhar'],
  },
  {
    motif: 'lightning',
    label: 'SURGE',
    exact: ['lightning', 'thunder', 'electric', 'electricity', 'shock', 'voltage', 'static', 'surge', 'energy', 'storm', 'şimşek', 'yıldırım', 'elektrik', 'enerji', 'fırtına', 'şok', 'voltaj'],
    stems: ['şimşek', 'şimşeğ', 'yıldırım', 'elektrik', 'fırtına', 'enerji'],
  },
  {
    motif: 'diamond',
    label: 'ICE',
    exact: ['diamond', 'diamonds', 'ice', 'icy', 'iced', 'crystal', 'jewel', 'gem', 'vvs', 'bling', 'shine', 'shining', 'elmas', 'pırlanta', 'mücevher', 'kristal', 'yakut', 'zümrüt'],
    stems: ['elmas', 'pırlanta', 'mücevher', 'kristal', 'parlıy', 'parlar'],
  },
  {
    motif: 'money',
    label: 'GOLD',
    exact: ['money', 'cash', 'rich', 'wealth', 'dollar', 'dollars', 'band', 'bands', 'rack', 'racks', 'million', 'billion', 'gold', 'golden', 'paid', 'bank', 'para', 'altın', 'zengin', 'milyon', 'servet', 'nakit', 'dolar', 'banka'],
    stems: ['paral', 'altın', 'zengin', 'milyon', 'milyar', 'servet', 'dolar'],
  },
  {
    motif: 'skull',
    label: 'MORTAL',
    exact: ['die', 'dead', 'death', 'dying', 'kill', 'killer', 'killed', 'skull', 'grave', 'funeral', 'drown', 'drowning', 'öl', 'ölüm', 'ölmek', 'ölü', 'mezar', 'kafatası', 'boğul', 'ceset', 'katil'],
    stems: ['ölüm', 'ölüy', 'ölmek', 'öldü', 'mezar', 'kafatas', 'boğul', 'katil'],
  },
  {
    motif: 'ghost',
    label: 'PHANTOM',
    exact: ['ghost', 'ghosts', 'spirit', 'phantom', 'haunt', 'haunted', 'void', 'shadow', 'shadows', 'hayalet', 'ruh', 'gölge', 'siluet', 'boşluk', 'hiçlik'],
    stems: ['hayalet', 'ruhu', 'ruhl', 'gölge', 'siluet', 'boşlu', 'hiçli'],
  },
  {
    motif: 'halo',
    label: 'DIVINE',
    exact: ['angel', 'angels', 'halo', 'heaven', 'heavenly', 'god', 'holy', 'saint', 'pray', 'prayer', 'bless', 'blessed', 'peace', 'melek', 'cennet', 'dua', 'huzur', 'kutsal', 'tanrı', 'allah', 'ilahi'],
    stems: ['meleğ', 'melek', 'cennet', 'duala', 'duam', 'huzur', 'kutsal', 'tanrı'],
  },
  {
    motif: 'wings',
    label: 'FLIGHT',
    exact: ['wing', 'wings', 'fly', 'flying', 'flight', 'soar', 'sky', 'clouds', 'escape', 'free', 'freedom', 'bird', 'eagle', 'kanat', 'uç', 'uçmak', 'gökyüzü', 'bulut', 'özgür', 'kuş', 'kartal', 'kuzgun'],
    stems: ['kanat', 'kanad', 'uçuy', 'uçar', 'uçma', 'gökyüz', 'bulut', 'özgür', 'kuşla', 'kartal'],
  },
  {
    motif: 'moon',
    label: 'NOCTURNE',
    exact: ['moon', 'moonlight', 'lunar', 'night', 'nights', 'dark', 'darkness', 'eclipse', 'dream', 'dreams', 'sleep', 'ay', 'ayışığı', 'mehtap', 'gece', 'geceler', 'rüya', 'düş', 'uyku', 'karanlık', 'dolunay'],
    stems: ['gecel', 'gece', 'mehtap', 'rüyal', 'rüyam', 'uyku', 'karanl', 'dolunay', 'ayışığ'],
  },
  {
    motif: 'star',
    label: 'STELLAR',
    exact: ['star', 'stars', 'galaxy', 'cosmic', 'cosmos', 'universe', 'constellation', 'glow', 'glowing', 'afterglow', 'yıldız', 'evren', 'galaksi', 'kainat', 'parıltı'],
    stems: ['yıldız', 'evren', 'galaksi', 'parılt'],
  },
  {
    motif: 'sun',
    label: 'SOLAR',
    exact: ['sun', 'sunlight', 'sunrise', 'sunset', 'morning', 'dawn', 'light', 'lights', 'bright', 'horizon', 'day', 'güneş', 'sabah', 'şafak', 'ışık', 'ufuk', 'gündüz', 'aydınlık'],
    stems: ['güneş', 'sabah', 'şafak', 'ışığ', 'ışık', 'ufuk', 'aydınl'],
  },
  {
    motif: 'lock',
    label: 'LOCKED',
    exact: ['lock', 'locked', 'headlock', 'trap', 'trapped', 'cage', 'caged', 'prison', 'maze', 'secret', 'secrets', 'kilit', 'kilitli', 'tuzak', 'kafes', 'hapis', 'zindan', 'labirent', 'sır'],
    stems: ['kilit', 'tuzağ', 'tuzak', 'kafes', 'hapis', 'zindan', 'labirent', 'sırrı'],
  },
  {
    motif: 'key',
    label: 'UNLOCK',
    exact: ['key', 'keys', 'unlock', 'door', 'doors', 'gate', 'open', 'anahtar', 'kapı', 'kapılar', 'geçit'],
    stems: ['anahtar', 'kapıl', 'kapıy', 'kapım', 'geçit'],
  },
  {
    motif: 'chain',
    label: 'BOUND',
    exact: ['chain', 'chains', 'bound', 'tied', 'cuffs', 'handcuffs', 'link', 'zincir', 'kelepçe', 'pranga', 'düğüm'],
    stems: ['zincir', 'kelepç', 'pranga', 'düğüm'],
  },
  {
    motif: 'rose',
    label: 'BLOOM',
    exact: ['rose', 'roses', 'flower', 'flowers', 'petal', 'petals', 'bloom', 'thorn', 'thorns', 'garden', 'gül', 'çiçek', 'diken', 'papatya', 'lale', 'bahçe', 'yasemin'],
    stems: ['güller', 'gülüm', 'çiçeğ', 'çiçek', 'diken', 'papatya', 'bahçe'],
  },
  {
    motif: 'rain',
    label: 'RAIN',
    exact: ['rain', 'raining', 'rainy', 'drop', 'drops', 'pour', 'pouring', 'drizzle', 'wet', 'yağmur', 'damla', 'ıslak', 'sağanak'],
    stems: ['yağmur', 'damlal', 'damla', 'ıslak', 'sağanak'],
  },
  {
    motif: 'wave',
    label: 'TIDE',
    exact: ['wave', 'waves', 'ocean', 'sea', 'water', 'tide', 'river', 'flow', 'flowing', 'drift', 'drifting', 'sink', 'swim', 'dalga', 'okyanus', 'deniz', 'su', 'nehir', 'akıntı', 'sahil', 'kıyı'],
    stems: ['dalgal', 'dalga', 'okyanus', 'deniz', 'nehir', 'akıntı', 'sahil'],
  },
  {
    motif: 'snow',
    label: 'FROST',
    exact: ['snow', 'snowing', 'frost', 'winter', 'freeze', 'frozen', 'cold', 'chill', 'kar', 'buz', 'kış', 'soğuk', 'don', 'ayaz'],
    stems: ['buzlu', 'soğuk', 'soğuğ', 'donuy', 'kışın', 'ayaz'],
  },
  {
    motif: 'music',
    label: 'SONIC',
    exact: ['music', 'song', 'songs', 'sound', 'sounds', 'noise', 'bass', 'bassline', 'beat', 'beats', 'rhythm', 'tempo', 'melody', 'echo', 'echoes', 'frequency', 'pulse', 'record', 'disc', 'müzik', 'şarkı', 'ses', 'ritim', 'melodi', 'nota', 'beste', 'yankı', 'plak'],
    stems: ['müziğ', 'müzik', 'şarkı', 'ritmi', 'ritim', 'melodi', 'notal', 'beste', 'yankı'],
  },
  {
    motif: 'mic',
    label: 'VOCAL',
    exact: ['mic', 'microphone', 'rap', 'verse', 'voice', 'sing', 'singing', 'stage', 'scream', 'shout', 'mikrofon', 'sahne', 'söyle', 'haykır', 'vokal'],
    stems: ['mikrofon', 'sahne', 'haykır', 'söylü'],
  },
  {
    motif: 'headphones',
    label: 'LISTEN',
    exact: ['headphones', 'listen', 'listening', 'hear', 'hearing', 'stereo', 'radio', 'kulaklık', 'dinle', 'duy', 'radyo', 'frekans'],
    stems: ['kulakl', 'dinli', 'dinle', 'duyuy', 'radyo', 'frekans'],
  },
  {
    motif: 'speed',
    label: 'DRIVE',
    exact: ['car', 'cars', 'drive', 'driving', 'fast', 'speed', 'overdrive', 'race', 'racing', 'ride', 'riding', 'highway', 'road', 'wheel', 'engine', 'turbo', 'drift', 'benz', 'ferrari', 'porsche', 'lambo', 'bmw', 'araba', 'hız', 'yol', 'sür', 'yarış', 'motor', 'gaz', 'otoban', 'asfalt'],
    stems: ['araba', 'hızlı', 'hızla', 'yolla', 'yarış', 'motor', 'otoban', 'asfalt'],
  },
  {
    motif: 'plane',
    label: 'ALTITUDE',
    exact: ['plane', 'jet', 'rocket', 'space', 'astronaut', 'orbit', 'mars', 'uçak', 'roket', 'uzay', 'yörünge'],
    stems: ['uçağ', 'uçak', 'roket', 'uzay', 'yörünge'],
  },
  {
    motif: 'crosshair',
    label: 'TARGET',
    exact: ['target', 'aim', 'aiming', 'focus', 'hunter', 'hunt', 'strike', 'hit', 'kick', 'war', 'battle', 'sniper', 'hedef', 'nişan', 'savaş', 'vuruş', 'avcı', 'çatışma'],
    stems: ['hedef', 'nişan', 'savaş', 'avcı', 'çatış'],
  },
  {
    motif: 'bomb',
    label: 'DETONATE',
    exact: ['bomb', 'bombs', 'explode', 'explosion', 'boom', 'blast', 'dynamite', 'grenade', 'bomba', 'patla', 'yıkım', 'dinamit'],
    stems: ['bomba', 'patlı', 'patla', 'yıkım', 'dinamit'],
  },
  {
    motif: 'trophy',
    label: 'VICTORY',
    exact: ['win', 'winning', 'winner', 'won', 'victory', 'champion', 'champ', 'goat', 'legend', 'trophy', 'medal', 'kazan', 'zafer', 'şampiyon', 'efsane', 'kupa', 'madalya', 'birinci'],
    stems: ['kazan', 'zafer', 'şampiyon', 'efsane', 'kupa', 'madalya'],
  },
  {
    motif: 'poison',
    label: 'VENOM',
    exact: ['poison', 'venom', 'drug', 'drugs', 'pill', 'pills', 'potion', 'acid', 'uranium', 'radioactive', 'zehir', 'ilaç', 'asit', 'iksir', 'hap'],
    stems: ['zehir', 'zehr', 'ilaç', 'ilac', 'iksir'],
  },
  {
    motif: 'wine',
    label: 'INTOXICATE',
    exact: ['wine', 'drink', 'drinking', 'drunk', 'bottle', 'glass', 'cup', 'whiskey', 'vodka', 'hennessy', 'champagne', 'cheers', 'şarap', 'içki', 'kadeh', 'şişe', 'sarhoş', 'viski', 'rakı', 'şampanya', 'bira', 'meyhane'],
    stems: ['şarab', 'şarap', 'kadeh', 'şişe', 'sarhoş', 'viski', 'şampanya', 'meyhane', 'içki'],
  },
  {
    motif: 'butterfly',
    label: 'MORPH',
    exact: ['butterfly', 'butterflies', 'cocoon', 'kelebek', 'koza'],
    stems: ['kelebeğ', 'kelebek'],
  },
  {
    motif: 'snake',
    label: 'SERPENT',
    exact: ['snake', 'snakes', 'viper', 'cobra', 'serpent', 'fang', 'betray', 'betrayal', 'yılan', 'kobra', 'engerek', 'ihanet', 'hain'],
    stems: ['yılan', 'kobra', 'ihanet', 'hain'],
  },
  {
    motif: 'wolf',
    label: 'APEX',
    exact: ['wolf', 'wolves', 'howl', 'pack', 'lone', 'predator', 'kurt', 'sürü', 'uluma', 'çakal'],
    stems: ['kurtl', 'kurdu', 'çakal'],
  },
  {
    motif: 'lion',
    label: 'PRIDE',
    exact: ['lion', 'lions', 'roar', 'tiger', 'panther', 'aslan', 'kaplan', 'panter', 'kükre'],
    stems: ['aslan', 'kaplan', 'panter', 'kükr'],
  },
  {
    motif: 'spider',
    label: 'WEB',
    exact: ['spider', 'web', 'webs', 'örümcek'],
    stems: ['örümce'],
  },
  {
    motif: 'mask',
    label: 'PERSONA',
    exact: ['mask', 'masks', 'fake', 'hide', 'hiding', 'face', 'faces', 'clown', 'lie', 'lies', 'liar', 'maske', 'sahte', 'yalan', 'yalancı', 'ikiyüzlü', 'rol'],
    stems: ['maske', 'sahte', 'yalan'],
  },
  {
    motif: 'mirror',
    label: 'REFLECT',
    exact: ['mirror', 'mirrors', 'reflect', 'reflection', 'glass', 'ayna', 'yansıma', 'cam'],
    stems: ['aynal', 'ayna', 'yansım'],
  },
  {
    motif: 'phone',
    label: 'SIGNAL',
    exact: ['phone', 'call', 'calling', 'ring', 'ringing', 'text', 'message', 'screen', 'telefon', 'mesaj', 'ekran', 'çaldı', 'arama'],
    stems: ['telefon', 'mesaj', 'ekran'],
  },
  {
    motif: 'dice',
    label: 'CHANCE',
    exact: ['dice', 'gamble', 'luck', 'lucky', 'bet', 'chance', 'casino', 'cards', 'poker', 'game', 'zar', 'kumar', 'şans', 'bahis', 'oyun', 'iskambil', 'rulet'],
    stems: ['kumar', 'şansl', 'şansı', 'bahis', 'oyun', 'rulet'],
  },
  {
    motif: 'chess',
    label: 'CHECKMATE',
    exact: ['chess', 'checkmate', 'pawn', 'knight', 'move', 'satranç', 'şah', 'mat', 'piyon', 'hamle'],
    stems: ['satranç', 'piyon', 'hamle'],
  },
  {
    motif: 'shield',
    label: 'ARMOR',
    exact: ['shield', 'armor', 'protect', 'guard', 'save', 'safe', 'kalkan', 'zırh', 'koru', 'siper'],
    stems: ['kalkan', 'zırh', 'koruy', 'siper'],
  },
  {
    motif: 'fist',
    label: 'FORCE',
    exact: ['fist', 'punch', 'fight', 'fighting', 'power', 'strong', 'strength', 'rise', 'yumruk', 'dövüş', 'kavga', 'güç', 'güçlü', 'kuvvet', 'direniş'],
    stems: ['yumruğ', 'yumruk', 'dövüş', 'kavga', 'güçlü', 'gücüm', 'direniş'],
  },
  {
    motif: 'city',
    label: 'METRO',
    exact: ['city', 'street', 'streets', 'hood', 'block', 'town', 'tower', 'neon', 'downtown', 'şehir', 'sokak', 'mahalle', 'cadde', 'kule', 'istanbul', 'ankara', 'izmir', 'bina', 'köprü'],
    stems: ['şehri', 'şehir', 'sokağ', 'sokak', 'mahalle', 'cadde', 'kule', 'köprü'],
  },
  {
    motif: 'mountain',
    label: 'SUMMIT',
    exact: ['mountain', 'mountains', 'peak', 'summit', 'climb', 'top', 'high', 'dağ', 'zirve', 'tepe', 'tırman', 'yüksek', 'doruk'],
    stems: ['dağl', 'zirve', 'tepel', 'tırman', 'yüksek', 'doruk'],
  },
  {
    motif: 'compass',
    label: 'DRIFT',
    exact: ['lost', 'way', 'path', 'compass', 'north', 'south', 'map', 'direction', 'kayıp', 'pusula', 'harita', 'rota', 'yön'],
    stems: ['kayıp', 'kaybol', 'pusula', 'harita', 'rota'],
  },
  {
    motif: 'camera',
    label: 'FRAME',
    exact: ['camera', 'flash', 'frame', 'scene', 'movie', 'film', 'cinema', 'picture', 'photo', 'kamera', 'flaş', 'sahne', 'sinema', 'fotoğraf', 'kare'],
    stems: ['kamera', 'sinema', 'fotoğraf', 'filml'],
  },
];

// Precompute fast lookup Set per rule using tr-TR lowercase so İ/I/Ş/Ğ/Ü/Ö/Ç work flawlessly
const COMPILED_RULES = MOTIF_RULES.map((rule) => ({
  motif: rule.motif,
  label: rule.label,
  exactSet: new Set((rule.exact ?? []).map((w) => w.toLocaleLowerCase('tr-TR'))),
  stems: (rule.stems ?? []).map((s) => s.toLocaleLowerCase('tr-TR')),
}));

function cleanToken(word: string): string {
  // Preserve Turkish letters (ç, ğ, ı, i, ö, ş, ü), apostrophe split (e.g. "kral'ın" -> "kral")
  const lower = word.toLocaleLowerCase('tr-TR');
  const beforeApostrophe = lower.includes("'") ? lower.split("'")[0] : lower;
  return beforeApostrophe.replace(/^[^a-z0-9çğıöşü*]+|[^a-z0-9çğıöşü*]+$/g, '');
}

/**
 * Matches up to 2 crisp distinct semantic icons per lyric line across both
 * English and Turkish lyrics (including Turkish characters & suffixes).
 */
export function findLineMotifs(words: WordSegment[]): WordMotifMatch[] {
  const matches: WordMotifMatch[] = [];
  const usedMotifs = new Set<SemanticMotifId>();

  words.forEach((word, wordIndex) => {
    if (matches.length >= 2) return;
    const cleaned = cleanToken(word.text);
    if (!cleaned || cleaned.length < 2) return;

    for (const rule of COMPILED_RULES) {
      if (usedMotifs.has(rule.motif)) continue;

      const isExact = rule.exactSet.has(cleaned);
      const isStem =
        !isExact &&
        cleaned.length >= 4 &&
        rule.stems.some((stem) => stem.length >= 3 && cleaned.startsWith(stem));

      if (isExact || isStem) {
        usedMotifs.add(rule.motif);
        matches.push({ wordIndex, motif: rule.motif, label: rule.label });
        break;
      }
    }
  });

  return matches;
}

interface SemanticIconProps {
  motif: SemanticMotifId;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

/**
 * 56 handcrafted crisp editorial SVG silhouettes designed for high-contrast
 * dark/light kinetic lyric typography.
 */
export const SemanticIcon: React.FC<SemanticIconProps> = ({
  motif,
  size = 28,
  className = '',
  strokeWidth = 1.65,
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: `lyra-motif-svg ${className}`,
    'aria-hidden': true,
  };

  switch (motif) {
    case 'crown':
      return (
        <svg {...common}>
          <path d="M4 23L6.5 10L12.5 16L16 7L19.5 16L25.5 10L28 23H4Z" fill="currentColor" fillOpacity="0.16" />
          <line x1="5" y1="26.5" x2="27" y2="26.5" />
          <circle cx="16" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="6.2" cy="8.6" r="1" fill="currentColor" stroke="none" />
          <circle cx="25.8" cy="8.6" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'glock':
      return (
        <svg {...common}>
          <path
            d="M4 11H27.5V15.5H20.5L19 18.5H13.5L11.5 25.5H6.5L8.5 17.5L6 16.5V13.5H4V11Z"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <path d="M13.5 15.5V18.5H16.8L17.6 15.5" />
          <line x1="25" y1="9.5" x2="27" y2="9.5" />
          <line x1="8" y1="13.2" x2="22" y2="13.2" strokeOpacity="0.55" />
        </svg>
      );

    case 'horns':
      return (
        <svg {...common}>
          <path d="M7 22C4 16 4.5 9 9.5 6C8.5 10.5 10 13.5 12.5 15.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M25 22C28 16 27.5 9 22.5 6C23.5 10.5 22 13.5 19.5 15.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M8.5 21C11 24.5 21 24.5 23.5 21" />
          <path d="M12.5 16L16 18.5L19.5 16" />
          <line x1="16" y1="24" x2="16" y2="28" />
        </svg>
      );

    case 'blade':
      return (
        <svg {...common}>
          <path d="M26 5L14 17L11.5 14.5L22.5 5H26Z" fill="currentColor" fillOpacity="0.18" />
          <line x1="9" y1="13" x2="17" y2="21" />
          <path d="M12 18L6.5 23.5L8.5 25.5L14 20" />
        </svg>
      );

    case 'blood':
      return (
        <svg {...common}>
          <path d="M16 5C16 5 9 14.5 9 19.5C9 23.4 12.1 26.5 16 26.5C19.9 26.5 23 23.4 23 19.5C23 14.5 16 5 16 5Z" fill="currentColor" fillOpacity="0.24" />
          <path d="M13 19.5C13 21.2 14.3 22.5 16 22.5" />
        </svg>
      );

    case 'eye':
      return (
        <svg {...common}>
          <path d="M3 16C7 9.5 25 9.5 29 16C25 22.5 7 22.5 3 16Z" fill="currentColor" fillOpacity="0.1" />
          <circle cx="16" cy="16" r="4.5" />
          <circle cx="16" cy="16" r="1.6" fill="currentColor" stroke="none" />
          <line x1="16" y1="5" x2="16" y2="8" />
          <line x1="16" y1="24" x2="16" y2="27" />
        </svg>
      );

    case 'clock':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" fill="currentColor" fillOpacity="0.08" />
          <polyline points="16,9.5 16,16 20.5,18.5" />
          <line x1="16" y1="6.8" x2="16" y2="8" />
          <line x1="16" y1="24" x2="16" y2="25.2" />
          <line x1="6.8" y1="16" x2="8" y2="16" />
          <line x1="24" y1="16" x2="25.2" y2="16" />
        </svg>
      );

    case 'hourglass':
      return (
        <svg {...common}>
          <line x1="8" y1="5.5" x2="24" y2="5.5" />
          <line x1="8" y1="26.5" x2="24" y2="26.5" />
          <path d="M10 5.5V9.5C10 13 16 15.5 16 16C16 15.5 22 13 22 9.5V5.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M10 26.5V22.5C10 19 16 16.5 16 16C16 16.5 22 19 22 22.5V26.5" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );

    case 'infinity':
      return (
        <svg {...common}>
          <path d="M10.5 11.5C7.8 11.5 5.5 13.5 5.5 16C5.5 18.5 7.8 20.5 10.5 20.5C13.8 20.5 18.2 11.5 21.5 11.5C24.2 11.5 26.5 13.5 26.5 16C26.5 18.5 24.2 20.5 21.5 20.5C18.2 20.5 13.8 11.5 10.5 11.5Z" />
        </svg>
      );

    case 'heart':
      return (
        <svg {...common}>
          <path
            d="M16 26.5C16 26.5 5.5 19.8 5.5 12.2C5.5 8.6 8.3 6 11.6 6C13.7 6 15.2 7.2 16 8.8C16.8 7.2 18.3 6 20.4 6C23.7 6 26.5 8.6 26.5 12.2C26.5 19.8 16 26.5 16 26.5Z"
            fill="currentColor"
            fillOpacity="0.18"
          />
        </svg>
      );

    case 'broken-heart':
      return (
        <svg {...common}>
          <path
            d="M16 26.5C16 26.5 5.5 19.8 5.5 12.2C5.5 8.6 8.3 6 11.6 6C13.7 6 15.2 7.2 16 8.8C16.8 7.2 18.3 6 20.4 6C23.7 6 26.5 8.6 26.5 12.2C26.5 19.8 16 26.5 16 26.5Z"
            fill="currentColor"
            fillOpacity="0.1"
          />
          <polyline points="16,8.8 13.8,14 18,16.8 15.2,22.5" />
        </svg>
      );

    case 'flame':
      return (
        <svg {...common}>
          <path
            d="M16.5 4.5C18.5 9.5 24 12.2 24 18.2C24 23 20.5 27 16 27C11.5 27 8 23.2 8 18.5C8 14.5 10.6 12 11.5 9.5C12.2 11.8 13.8 12.8 14.2 12.8C13.6 9.6 14.8 6.5 16.5 4.5Z"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <path d="M16 24.5C14 24.5 12.5 22.8 12.5 20.8C12.5 19.2 14 18 16 16C18 18 19.5 19.2 19.5 20.8C19.5 22.8 18 24.5 16 24.5Z" />
        </svg>
      );

    case 'smoke':
      return (
        <svg {...common}>
          <path d="M10 25C10 21 14 20 14 16C14 13 10.5 12 11 8.5C11.3 6.5 13 5.5 14.5 5" />
          <path d="M17.5 26C17.5 22 21.5 21 21.5 17C21.5 13.5 18 12.5 18.5 9C18.8 7 20.5 6 22 5.5" strokeOpacity="0.7" />
          <path d="M6.5 26H25.5" strokeOpacity="0.4" />
        </svg>
      );

    case 'lightning':
      return (
        <svg {...common}>
          <polygon points="18.5,4 8.5,17.5 15.5,17.5 13.5,28 23.5,14.5 16.5,14.5" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );

    case 'diamond':
      return (
        <svg {...common}>
          <polygon points="9,7 23,7 28,13.5 16,26.5 4,13.5" fill="currentColor" fillOpacity="0.14" />
          <line x1="4" y1="13.5" x2="28" y2="13.5" />
          <polyline points="9,7 12.5,13.5 16,26.5 19.5,13.5 23,7" />
        </svg>
      );

    case 'money':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" fill="currentColor" fillOpacity="0.08" />
          <path d="M19.5 12C19.5 10.3 17.9 9.2 16 9.2C14.1 9.2 12.6 10.2 12.6 11.8C12.6 13.6 14.5 14.4 16.2 14.9C18.1 15.5 19.7 16.3 19.7 18.2C19.7 20 18.1 21.2 16 21.2C13.9 21.2 12.3 20 12.3 18.4" />
          <line x1="16" y1="7" x2="16" y2="23.5" />
        </svg>
      );

    case 'skull':
      return (
        <svg {...common}>
          <path d="M8 16C8 10.8 11.5 7 16 7C20.5 7 24 10.8 24 16C24 18.8 22.6 20.8 20.8 22V25.5H11.2V22C9.4 20.8 8 18.8 8 16Z" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12.8" cy="16" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="19.2" cy="16" r="1.8" fill="currentColor" stroke="none" />
          <line x1="14" y1="22.5" x2="14" y2="25.5" />
          <line x1="18" y1="22.5" x2="18" y2="25.5" />
        </svg>
      );

    case 'ghost':
      return (
        <svg {...common}>
          <path d="M8 25V14.5C8 9.8 11.6 6 16 6C20.4 6 24 9.8 24 14.5V25L21 22.5L18.5 25L16 22.5L13.5 25L11 22.5L8 25Z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="13" cy="14.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="19" cy="14.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'halo':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="11" rx="10" ry="3.6" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 17L17.6 21.5L22 23L17.6 24.5L16 29L14.4 24.5L10 23L14.4 21.5L16 17Z" />
        </svg>
      );

    case 'wings':
      return (
        <svg {...common}>
          <path d="M15 21C11 19 6 14 4 8C8 10 11 12 14.5 16" fill="currentColor" fillOpacity="0.14" />
          <path d="M14.5 22.5C10 22 6.5 19.5 5 15.5" />
          <path d="M17 21C21 19 26 14 28 8C24 10 21 12 17.5 16" fill="currentColor" fillOpacity="0.14" />
          <path d="M17.5 22.5C22 22 25.5 19.5 27 15.5" />
        </svg>
      );

    case 'moon':
      return (
        <svg {...common}>
          <path d="M21.5 22.5C15.8 22.5 11.2 17.9 11.2 12.2C11.2 9.4 12.3 6.9 14.1 5C9.4 5.9 5.8 10 5.8 15C5.8 20.6 10.4 25.2 16 25.2C19.8 25.2 23.1 23.1 24.8 20C23.8 21.6 22.7 22.5 21.5 22.5Z" fill="currentColor" fillOpacity="0.18" />
          <circle cx="22.5" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'star':
      return (
        <svg {...common}>
          <path d="M16 4L18.8 13.2L28 16L18.8 18.8L16 28L13.2 18.8L4 16L13.2 13.2L16 4Z" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );

    case 'sun':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="5.5" fill="currentColor" fillOpacity="0.16" />
          <line x1="16" y1="4.5" x2="16" y2="7.5" />
          <line x1="16" y1="24.5" x2="16" y2="27.5" />
          <line x1="4.5" y1="16" x2="7.5" y2="16" />
          <line x1="24.5" y1="16" x2="27.5" y2="16" />
          <line x1="8" y1="8" x2="10.2" y2="10.2" />
          <line x1="21.8" y1="21.8" x2="24" y2="24" />
          <line x1="24" y1="8" x2="21.8" y2="10.2" />
          <line x1="10.2" y1="21.8" x2="8" y2="24" />
        </svg>
      );

    case 'lock':
      return (
        <svg {...common}>
          <rect x="7.5" y="14" width="17" height="12.5" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M11 14V10.5C11 7.7 13.2 5.5 16 5.5C18.8 5.5 21 7.7 21 10.5V14" />
          <circle cx="16" cy="19.5" r="1.4" fill="currentColor" stroke="none" />
          <line x1="16" y1="20.8" x2="16" y2="23.2" />
        </svg>
      );

    case 'key':
      return (
        <svg {...common}>
          <circle cx="11" cy="13" r="5" fill="currentColor" fillOpacity="0.14" />
          <line x1="14.6" y1="16.6" x2="26" y2="26" />
          <line x1="21.5" y1="22.3" x2="24" y2="19.8" />
          <line x1="24.5" y1="24.8" x2="26.8" y2="22.5" />
        </svg>
      );

    case 'chain':
      return (
        <svg {...common}>
          <rect x="5" y="12.5" width="11.5" height="7" rx="3.5" transform="rotate(-35 10.7 16)" />
          <rect x="15.5" y="12.5" width="11.5" height="7" rx="3.5" transform="rotate(-35 21.3 16)" />
        </svg>
      );

    case 'rose':
      return (
        <svg {...common}>
          <circle cx="16" cy="12" r="5.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M13.5 12C13.5 10.2 15.5 9.2 17 10.4C18.4 11.6 17.5 14 15.5 14.2" />
          <line x1="16" y1="17.5" x2="16" y2="27.5" />
          <path d="M16 22C13 21.5 11.5 19.8 11.5 19.8" />
          <path d="M16 24C19 23.5 20.5 21.8 20.5 21.8" />
        </svg>
      );

    case 'rain':
      return (
        <svg {...common}>
          <path d="M16 6C16 6 9.5 14.2 9.5 19C9.5 22.6 12.4 25.5 16 25.5C19.6 25.5 22.5 22.6 22.5 19C22.5 14.2 16 6 16 6Z" fill="currentColor" fillOpacity="0.16" />
          <line x1="7" y1="9" x2="5.5" y2="12.5" />
          <line x1="25" y1="9" x2="23.5" y2="12.5" />
        </svg>
      );

    case 'wave':
      return (
        <svg {...common}>
          <path d="M4 15C7 11.5 10 11.5 13 15C16 18.5 19 18.5 22 15C24.5 12.2 26.5 12.2 28 14" />
          <path d="M4 21C7 17.5 10 17.5 13 21C16 24.5 19 24.5 22 21C24.5 18.2 26.5 18.2 28 20" strokeOpacity="0.65" />
        </svg>
      );

    case 'snow':
      return (
        <svg {...common}>
          <line x1="16" y1="5" x2="16" y2="27" />
          <line x1="5" y1="16" x2="27" y2="16" />
          <line x1="8.2" y1="8.2" x2="23.8" y2="23.8" />
          <line x1="23.8" y1="8.2" x2="8.2" y2="23.8" />
          <circle cx="16" cy="16" r="2.5" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );

    case 'music':
      return (
        <svg {...common}>
          <line x1="6" y1="14" x2="6" y2="18" />
          <line x1="10" y1="10" x2="10" y2="22" />
          <line x1="14" y1="6.5" x2="14" y2="25.5" />
          <line x1="18" y1="11" x2="18" y2="21" />
          <line x1="22" y1="8.5" x2="22" y2="23.5" />
          <line x1="26" y1="13" x2="26" y2="19" />
        </svg>
      );

    case 'mic':
      return (
        <svg {...common}>
          <rect x="12" y="5.5" width="8" height="12.5" rx="4" fill="currentColor" fillOpacity="0.16" />
          <path d="M8.5 15.5C8.5 19.6 11.8 22.5 16 22.5C20.2 22.5 23.5 19.6 23.5 15.5" />
          <line x1="16" y1="22.5" x2="16" y2="27" />
          <line x1="12" y1="27" x2="20" y2="27" />
        </svg>
      );

    case 'headphones':
      return (
        <svg {...common}>
          <path d="M6.5 18V15.5C6.5 10.2 10.8 6 16 6C21.2 6 25.5 10.2 25.5 15.5V18" />
          <rect x="5" y="17.5" width="4.5" height="8" rx="2" fill="currentColor" fillOpacity="0.18" />
          <rect x="22.5" y="17.5" width="4.5" height="8" rx="2" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );

    case 'speed':
      return (
        <svg {...common}>
          <path d="M6 22A11 11 0 1 1 26 22" />
          <line x1="16" y1="19" x2="22.5" y2="11.5" />
          <circle cx="16" cy="19" r="2" fill="currentColor" stroke="none" />
          <line x1="4" y1="25.5" x2="28" y2="25.5" strokeDasharray="3 3" />
        </svg>
      );

    case 'plane':
      return (
        <svg {...common}>
          <path d="M27 6L18 26L14.5 17.5L6 14L27 6Z" fill="currentColor" fillOpacity="0.16" />
          <line x1="14.5" y1="17.5" x2="27" y2="6" />
        </svg>
      );

    case 'crosshair':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="9.5" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" stroke="none" />
          <line x1="16" y1="3.5" x2="16" y2="9" />
          <line x1="16" y1="23" x2="16" y2="28.5" />
          <line x1="3.5" y1="16" x2="9" y2="16" />
          <line x1="23" y1="16" x2="28.5" y2="16" />
        </svg>
      );

    case 'bomb':
      return (
        <svg {...common}>
          <circle cx="14.5" cy="18.5" r="8" fill="currentColor" fillOpacity="0.18" />
          <path d="M19.5 12.5L22 10C23.5 8.5 25.5 8.5 27 10" />
          <circle cx="26.5" cy="6.5" r="1.3" fill="currentColor" stroke="none" />
          <line x1="23.5" y1="5" x2="24.5" y2="6.5" />
        </svg>
      );

    case 'trophy':
      return (
        <svg {...common}>
          <path d="M10 7H22V14C22 17.5 19.3 20 16 20C12.7 20 10 17.5 10 14V7Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 9H6.5C6.5 13 8 15 10 15" />
          <path d="M22 9H25.5C25.5 13 24 15 22 15" />
          <line x1="16" y1="20" x2="16" y2="25" />
          <line x1="11" y1="25.5" x2="21" y2="25.5" />
        </svg>
      );

    case 'poison':
      return (
        <svg {...common}>
          <path d="M13 6H19V11L24.5 22C25.2 23.4 24.2 25.5 22.5 25.5H9.5C7.8 25.5 6.8 23.4 7.5 22L13 11V6Z" fill="currentColor" fillOpacity="0.14" />
          <line x1="11.5" y1="6" x2="20.5" y2="6" />
          <circle cx="14.5" cy="20" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="18.2" cy="17.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'wine':
      return (
        <svg {...common}>
          <path d="M10.5 6H21.5L20.5 14C20.2 16.8 18.2 18.5 16 18.5C13.8 18.5 11.8 16.8 11.5 14L10.5 6Z" fill="currentColor" fillOpacity="0.16" />
          <line x1="11.2" y1="12" x2="20.8" y2="12" strokeOpacity="0.6" />
          <line x1="16" y1="18.5" x2="16" y2="26" />
          <line x1="11.5" y1="26" x2="20.5" y2="26" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg {...common}>
          <path d="M16 15C13 9 6 7 5.5 12C5 16 10 17.5 14 17.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 15C19 9 26 7 26.5 12C27 16 22 17.5 18 17.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M14.5 18.5C10.5 19.5 8 23.5 11 25C13.5 26 15 22.5 16 20" fill="currentColor" fillOpacity="0.12" />
          <path d="M17.5 18.5C21.5 19.5 24 23.5 21 25C18.5 26 17 22.5 16 20" fill="currentColor" fillOpacity="0.12" />
          <line x1="16" y1="11" x2="16" y2="23" />
        </svg>
      );

    case 'snake':
      return (
        <svg {...common}>
          <path d="M22 7C17 6 12 8.5 12 12C12 15.5 21 15.5 21 19.5C21 23 16 25.5 9.5 25" />
          <circle cx="22.5" cy="7.5" r="2.2" fill="currentColor" fillOpacity="0.2" />
          <polyline points="25,6.5 27.5,5.5 26,8" />
        </svg>
      );

    case 'wolf':
      return (
        <svg {...common}>
          <polygon points="7,8 12,13 20,13 25,8 24,20 16,26.5 8,20" fill="currentColor" fillOpacity="0.14" />
          <line x1="11.5" y1="17" x2="13.8" y2="18.2" />
          <line x1="20.5" y1="17" x2="18.2" y2="18.2" />
          <polygon points="14.8,21.5 17.2,21.5 16,23.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'lion':
      return (
        <svg {...common}>
          <polygon points="16,5 22,8 26,14 24,21 16,27 8,21 6,14 10,8" fill="currentColor" fillOpacity="0.12" />
          <polygon points="11,13 21,13 19.5,21 16,23.5 12.5,21" fill="currentColor" fillOpacity="0.16" />
          <circle cx="13.5" cy="16.2" r="1" fill="currentColor" stroke="none" />
          <circle cx="18.5" cy="16.2" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'spider':
      return (
        <svg {...common}>
          <circle cx="16" cy="13" r="3" fill="currentColor" fillOpacity="0.2" />
          <circle cx="16" cy="20" r="4.5" fill="currentColor" fillOpacity="0.2" />
          <path d="M12.5 13L6 9M12 16L5 16M12.5 19L6 23" />
          <path d="M19.5 13L26 9M20 16L27 16M19.5 19L26 23" />
        </svg>
      );

    case 'mask':
      return (
        <svg {...common}>
          <path d="M6.5 9C6.5 9 11 7 16 7C21 7 25.5 9 25.5 9V16.5C25.5 22 21 26 16 27C11 26 6.5 22 6.5 16.5V9Z" fill="currentColor" fillOpacity="0.14" />
          <path d="M10.5 14.5L14 15.5L10.5 16.5Z" fill="currentColor" stroke="none" />
          <path d="M21.5 14.5L18 15.5L21.5 16.5Z" fill="currentColor" stroke="none" />
          <path d="M13 21.5C14.5 22.8 17.5 22.8 19 21.5" />
        </svg>
      );

    case 'mirror':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="8.5" ry="11.5" fill="currentColor" fillOpacity="0.1" />
          <line x1="11.5" y1="13" x2="17" y2="7.5" strokeOpacity="0.7" />
          <line x1="12.5" y1="18.5" x2="20" y2="11" strokeOpacity="0.5" />
        </svg>
      );

    case 'phone':
      return (
        <svg {...common}>
          <rect x="9.5" y="5" width="13" height="22" rx="2.5" fill="currentColor" fillOpacity="0.12" />
          <line x1="14" y1="8.2" x2="18" y2="8.2" />
          <circle cx="16" cy="23.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'dice':
      return (
        <svg {...common}>
          <rect x="6.5" y="6.5" width="19" height="19" rx="3.5" fill="currentColor" fillOpacity="0.14" />
          <circle cx="11.5" cy="11.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="20.5" cy="11.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="16" cy="16" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="11.5" cy="20.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="20.5" cy="20.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'chess':
      return (
        <svg {...common}>
          <path d="M10 26H22L20.5 22H11.5L10 26Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M12.5 22L14 14L10.5 11.5L13 7H19L21.5 11.5L18 14L19.5 22" fill="currentColor" fillOpacity="0.14" />
          <line x1="16" y1="4" x2="16" y2="7" />
          <line x1="14.2" y1="5.5" x2="17.8" y2="5.5" />
        </svg>
      );

    case 'shield':
      return (
        <svg {...common}>
          <path d="M16 5L25 8.5V15.5C25 21.5 21 25.5 16 27.5C11 25.5 7 21.5 7 15.5V8.5L16 5Z" fill="currentColor" fillOpacity="0.14" />
          <line x1="16" y1="9.5" x2="16" y2="23" strokeOpacity="0.6" />
          <line x1="11" y1="15" x2="21" y2="15" strokeOpacity="0.6" />
        </svg>
      );

    case 'fist':
      return (
        <svg {...common}>
          <path d="M9 12.5V19C9 22.8 12 25.5 16 25.5C20 25.5 23 22.8 23 19V11.5C23 9.8 21.8 8.5 20 8.5H12C10.2 8.5 9 9.8 9 11.5V12.5Z" fill="currentColor" fillOpacity="0.16" />
          <line x1="12.5" y1="8.5" x2="12.5" y2="14.5" />
          <line x1="16" y1="8.5" x2="16" y2="14.5" />
          <line x1="19.5" y1="8.5" x2="19.5" y2="14.5" />
          <path d="M9 16.5H17.5C18.8 16.5 19.5 17.5 19.5 18.8" />
        </svg>
      );

    case 'city':
      return (
        <svg {...common}>
          <rect x="5.5" y="14" width="6.5" height="12.5" fill="currentColor" fillOpacity="0.12" />
          <rect x="12" y="7" width="8" height="19.5" fill="currentColor" fillOpacity="0.18" />
          <rect x="20" y="12" width="6.5" height="14.5" fill="currentColor" fillOpacity="0.12" />
          <line x1="16" y1="4.5" x2="16" y2="7" />
        </svg>
      );

    case 'mountain':
      return (
        <svg {...common}>
          <polygon points="4,25 13.5,8 23,25" fill="currentColor" fillOpacity="0.16" />
          <polygon points="15.5,25 22,13.5 28.5,25" fill="currentColor" fillOpacity="0.1" />
          <polyline points="10.5,13.5 13.5,15.5 16.5,13.5" />
        </svg>
      );

    case 'compass':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="10.5" fill="currentColor" fillOpacity="0.08" />
          <polygon points="20.5,11.5 17.5,17.5 11.5,20.5 14.5,14.5" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'camera':
      return (
        <svg {...common}>
          <path d="M5.5 11.5H10L12 8.5H20L22 11.5H26.5V24H5.5V11.5Z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="16" cy="17.5" r="4" />
          <circle cx="16" cy="17.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
  }
};
