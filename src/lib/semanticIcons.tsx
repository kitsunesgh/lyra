import React from 'react';
import { WordSegment } from '../types';
import { BRAND_RULES, BrandLogoId, BrandLogoSvg, isBrandMotif } from './brandLogos';

export type SemanticMotifId =
  | BrandLogoId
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
  | 'camera'
  | 'dragon'
  | 'phoenix'
  | 'vampire'
  | 'castle'
  | 'planet'
  | 'comet'
  | 'atom'
  | 'cyber'
  | 'guitar'
  | 'piano'
  | 'vinyl'
  | 'spade'
  | 'coffee'
  | 'book'
  | 'feather'
  | 'umbrella'
  | 'tornado'
  | 'volcano'
  | 'ring'
  | 'anchor'
  | 'drum'
  | 'lantern'
  | 'candle'
  | 'train'
  | 'blackhole'
  | 'crystal-ball'
  | 'bow'
  | 'axe'
  | 'syringe'
  | 'cigarette'
  | 'radio'
  | 'tv'
  | 'paw'
  | 'raven'
  | 'owl'
  | 'shark'
  | 'scorpion'
  | 'hand'
  | 'brain'
  | 'heart-fire'
  | 'thorn-crown'
  | 'scroll'
  | 'bridge'
  | 'lighthouse'
  | 'rocket-boost'
  | 'flag'
  | 'scythe'
  | 'trident'
  | 'katana'
  | 'shuriken'
  | 'prism'
  | 'keyhole'
  | 'fingerprint'
  | 'dna'
  | 'satellite'
  | 'telescope'
  | 'maze'
  | 'bell'
  | 'ticket'
  | 'cassette'
  | 'polaroid'
  | 'stormcloud'
  | 'desert'
  | 'chalice'
  | 'aura'
  | 'helm'
  | 'lotus'
  | 'comet-ring'
  | 'claw'
  | 'portal'
  | 'nebula'
  | 'cathedral'
  | 'monolith'
  | 'eclipse-corona'
  | 'stained-glass'
  | 'angel-sword'
  | 'skull-rose'
  | 'wolf-moon'
  | 'lantern-sky'
  | 'flame-ring'
  | 'key-heart'
  | 'clock-melt'
  | 'prism-star'
  | 'ocean-deep'
  | 'crystal-shard'
  | 'aurora-crest'
  | 'eye-tear'
  | 'crown-glow'
  | 'chess-queen'
  | 'feather-fall'
  | 'vinyl-wave'
  | 'heartbeat-ecg'
  | 'hourglass-wing'
  | 'horizon-sun';

export interface WordMotifMatch {
  wordIndex: number;
  motif: SemanticMotifId;
  label: string;
}

interface ContextualWord {
  word: string;
  /** Must appear somewhere else in the line for this ambiguous homonym to match */
  requireContext?: string[];
  /** Reject if immediately preceded by any of these tokens (e.g. "iki ay", "bu ay") */
  blockPrev?: string[];
  /** Reject if immediately followed by any of these tokens (e.g. "gül geç", "ay aman") */
  blockNext?: string[];
  /** Reject if raw token carries exclamation/interjection punctuation like "ay!" or "ay," */
  blockExclamation?: boolean;
}

interface MotifRule {
  motif: SemanticMotifId;
  label: string;
  /** Unambiguous exact matches (EN + TR) */
  exact?: string[];
  /** Unambiguous prefix stems for Turkish suffixes & English inflections */
  stems?: string[];
  /** Homonyms requiring Turkish/English contextual disambiguation (e.g. "ay", "gül", "kar") */
  contextual?: ContextualWord[];
}

const MONTH_QUANTIFIERS = [
  'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'onbir', 'oniki',
  'bu', 'şu', 'o', 'geçen', 'her', 'kaç', 'son', 'ilk', 'gelecek', 'diğer', 'öbür', 'birkaç',
];

const NIGHT_SKY_CONTEXT = [
  'gece', 'geceler', 'yıldız', 'yıldızlar', 'gök', 'gökyüzü', 'ışık', 'ışığı', 'parla', 'parlar',
  'karanlık', 'bulut', 'güneş', 'mehtap', 'dolunay', 'hilal', 'şavk', 'semada', 'gökte', 'uzay', 'evren',
];

const FLOWER_CONTEXT = [
  'kırmızı', 'siyah', 'beyaz', 'solgun', 'diken', 'dikenli', 'çiçek', 'bahçe', 'demet', 'koku', 'kokusu', 'yaprak', 'dal', 'dalında', 'tomurcuk',
];

const WINTER_CONTEXT = [
  'kış', 'soğuk', 'buz', 'yağar', 'yağıyor', 'beyaz', 'ayaz', 'don', 'tipi', 'fırtına', 'dağ', 'üşü', 'karlar',
];

/**
 * 76 bespoke handcrafted editorial motifs with full EN + TR (ç, ğ, ı, İ, ö, ş, ü)
 * support AND Turkish homonym disambiguation ("ay" moon vs "ay!"/"iki ay",
 * "gül" rose vs "gül geç", "kar" snow vs "kâr", etc.).
 */
const MOTIF_RULES: MotifRule[] = [
  {
    motif: 'crown',
    label: 'ROYAL',
    exact: ['king', 'kings', 'queen', 'queens', 'crown', 'crowned', 'throne', 'royal', 'royalty', 'emperor', 'prince', 'princess', 'boss', 'lord', 'reign', 'taç', 'taht', 'kral', 'kraliçe', 'sultan', 'padişah', 'hükümdar', 'efendi', 'majeste'],
    stems: ['kral', 'kraliç', 'taçl', 'tacı', 'tahtı', 'padişah', 'hükümdar', 'sultan'],
  },
  {
    motif: 'glock',
    label: 'ARMED',
    exact: ['glock', 'glocks', 'gun', 'guns', 'pistol', 'trigger', 'bullet', 'bullets', 'shoot', 'shooting', 'shot', 'shots', 'choppa', 'draco', 'uzi', 'rifle', 'ammo', 'revolver', 'bang', 'silah', 'tabanca', 'kurşun', 'tetik', 'mermi', 'tüfek', 'namlu', 'şarjör'],
    stems: ['glock', 'silah', 'tabanca', 'kurşun', 'tetiğ', 'tetik', 'mermi', 'namlu', 'tüfeğ', 'tüfek', 'şarjör'],
  },
  {
    motif: 'horns',
    label: 'REBEL',
    exact: ['bitch', 'bitches', 'b*tch', 'devil', 'demon', 'demons', 'satan', 'hell', 'savage', 'wicked', 'evil', 'sin', 'sins', 'sinner', 'villain', 'monster', 'beast', 'psycho', 'toxic', 'rebel', 'şeytan', 'iblis', 'cehennem', 'günah', 'lanet', 'vahşi', 'asi', 'canavar', 'kaltak'],
    stems: ['şeytan', 'iblis', 'cehennem', 'günah', 'lanet', 'canavar', 'vahşi'],
  },
  {
    motif: 'blade',
    label: 'BLADE',
    exact: ['knife', 'knives', 'blade', 'blades', 'dagger', 'sword', 'slash', 'scar', 'scars', 'bıçak', 'kılıç', 'hançer', 'kesik', 'jilet', 'pala'],
    stems: ['bıçağ', 'bıçak', 'kılıc', 'kılıç', 'hançer', 'yaral', 'jilet'],
  },
  {
    motif: 'blood',
    label: 'CRIMSON',
    exact: ['blood', 'bloody', 'bleed', 'bleeding', 'crimson', 'vein', 'veins', 'kanlı', 'kanar', 'damar', 'kızıl'],
    stems: ['kanlı', 'kanıy', 'kanar', 'damar', 'kızıl'],
    contextual: [
      { word: 'kan', requireContext: ['yara', 'bıçak', 'kırmızı', 'damla', 'damar', 'kalp', 'el', 'savaş', 'ölüm', 'göz', 'akar', 'aktı', 'dök'] },
    ],
  },
  {
    motif: 'eye',
    label: 'VISION',
    exact: ['eye', 'eyes', 'watch', 'watching', 'look', 'looking', 'stare', 'vision', 'blind', 'sight', 'gaze', 'göz', 'gözü', 'gözüm', 'gözün', 'bakış', 'seyret', 'kör'],
    stems: ['gözl', 'gözü', 'bakış', 'seyret'],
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
    exact: ['wait', 'waiting', 'patience', 'sand', 'hourglass', 'fading', 'fade', 'sabır', 'eriyor', 'tüken'],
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
    exact: ['love', 'lover', 'loved', 'loving', 'heart', 'hearts', 'kiss', 'kisses', 'baby', 'darling', 'desire', 'soul', 'feel', 'feeling', 'aşk', 'aşkım', 'kalp', 'kalbim', 'sevgi', 'sevda', 'seviyorum', 'öpücük', 'canım', 'yürek', 'gönül', 'sevgili'],
    stems: ['aşkı', 'aşkl', 'kalbi', 'kalpl', 'sevgi', 'sevda', 'seviy', 'yüreğ', 'yürek', 'gönlü', 'gönül', 'öpüc'],
  },
  {
    motif: 'flame',
    label: 'IGNITE',
    exact: ['fire', 'flame', 'flames', 'burn', 'burning', 'burnt', 'blaze', 'inferno', 'hot', 'heat', 'ignite', 'spark', 'ateş', 'alev', 'yangın', 'kıvılcım', 'köz'],
    stems: ['ateş', 'alev', 'yanıy', 'yanar', 'yandı', 'yangın', 'kıvılcım'],
  },
  {
    motif: 'smoke',
    label: 'HAZE',
    exact: ['smoke', 'smoking', 'smoky', 'ash', 'ashes', 'cigar', 'cigarette', 'haze', 'fog', 'mist', 'duman', 'küller', 'sigara', 'sisli', 'buhar', 'tütün'],
    stems: ['duman', 'küller', 'sigara', 'sisli', 'buhar', 'tütün'],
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
    exact: ['money', 'cash', 'rich', 'wealth', 'dollar', 'dollars', 'band', 'bands', 'rack', 'racks', 'million', 'billion', 'gold', 'golden', 'paid', 'bank', 'para', 'altın', 'zengin', 'milyon', 'servet', 'nakit', 'dolar', 'banka', 'hazine'],
    stems: ['paral', 'altın', 'zengin', 'milyon', 'milyar', 'servet', 'dolar', 'hazine'],
  },
  {
    motif: 'skull',
    label: 'MORTAL',
    exact: ['die', 'dead', 'death', 'dying', 'kill', 'killer', 'killed', 'skull', 'grave', 'funeral', 'drown', 'drowning', 'ölüm', 'ölmek', 'ölü', 'mezar', 'kafatası', 'boğul', 'ceset', 'katil', 'tabut'],
    stems: ['ölüm', 'ölüy', 'ölmek', 'öldü', 'mezar', 'kafatas', 'boğul', 'katil', 'tabut'],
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
    exact: ['angel', 'angels', 'halo', 'heaven', 'heavenly', 'god', 'holy', 'saint', 'pray', 'prayer', 'bless', 'blessed', 'peace', 'melek', 'cennet', 'dua', 'huzur', 'kutsal', 'tanrı', 'ilahi'],
    stems: ['meleğ', 'melek', 'cennet', 'duala', 'duam', 'huzur', 'kutsal', 'tanrı'],
  },
  {
    motif: 'wings',
    label: 'FLIGHT',
    exact: ['wing', 'wings', 'fly', 'flying', 'flight', 'soar', 'sky', 'clouds', 'escape', 'free', 'freedom', 'bird', 'eagle', 'kanat', 'uçmak', 'gökyüzü', 'bulut', 'özgür', 'kuş', 'kartal', 'kuzgun'],
    stems: ['kanat', 'kanad', 'uçuy', 'uçar', 'uçma', 'gökyüz', 'bulut', 'özgür', 'kuşla', 'kartal'],
  },
  {
    motif: 'moon',
    label: 'NOCTURNE',
    exact: ['moon', 'moonlight', 'lunar', 'night', 'nights', 'dark', 'darkness', 'eclipse', 'dream', 'dreams', 'sleep', 'ayışığı', 'mehtap', 'gece', 'geceler', 'rüya', 'uyku', 'karanlık', 'dolunay', 'hilal'],
    stems: ['gecel', 'gece', 'mehtap', 'rüyal', 'rüyam', 'uyku', 'karanl', 'dolunay', 'ayışığ', 'hilal'],
    // Disambiguated "ay": ignores "ay!" exclamation & "iki ay / geçen ay" months, matches only in sky/night context!
    contextual: [
      {
        word: 'ay',
        blockExclamation: true,
        blockPrev: MONTH_QUANTIFIERS,
        blockNext: ['aman', 'hayır', 'yapma', 'dur', 'ben', 'of', 'be', 'ya', 'sonra', 'önce', 'boyunca', 'içinde', 'kadar'],
        requireContext: NIGHT_SKY_CONTEXT,
      },
    ],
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
    exact: ['sun', 'sunlight', 'sunrise', 'sunset', 'morning', 'dawn', 'light', 'lights', 'bright', 'horizon', 'güneş', 'sabah', 'şafak', 'ışık', 'ufuk', 'gündüz', 'aydınlık'],
    stems: ['güneş', 'sabah', 'şafak', 'ışığ', 'ışık', 'ufuk', 'aydınl'],
  },
  {
    motif: 'lock',
    label: 'LOCKED',
    exact: ['lock', 'locked', 'headlock', 'trap', 'trapped', 'cage', 'caged', 'prison', 'maze', 'secret', 'secrets', 'kilit', 'kilitli', 'tuzak', 'kafes', 'hapis', 'zindan', 'labirent'],
    stems: ['kilit', 'tuzağ', 'tuzak', 'kafes', 'hapis', 'zindan', 'labirent', 'sırrı'],
  },
  {
    motif: 'key',
    label: 'UNLOCK',
    exact: ['key', 'keys', 'unlock', 'door', 'doors', 'gate', 'anahtar', 'kapı', 'kapılar', 'geçit'],
    stems: ['anahtar', 'kapıl', 'kapıy', 'kapım', 'geçit'],
  },
  {
    motif: 'chain',
    label: 'BOUND',
    exact: ['chain', 'chains', 'bound', 'tied', 'cuffs', 'handcuffs', 'zincir', 'kelepçe', 'pranga', 'düğüm'],
    stems: ['zincir', 'kelepç', 'pranga', 'düğüm'],
  },
  {
    motif: 'rose',
    label: 'BLOOM',
    exact: ['rose', 'roses', 'flower', 'flowers', 'petal', 'petals', 'bloom', 'thorn', 'thorns', 'garden', 'güller', 'çiçek', 'diken', 'papatya', 'lale', 'bahçe', 'yasemin'],
    stems: ['güller', 'gülüm', 'çiçeğ', 'çiçek', 'diken', 'papatya', 'bahçe'],
    // Disambiguated "gül": avoids imperative verb "gül geç / gül bana"
    contextual: [
      {
        word: 'gül',
        blockExclamation: true,
        blockNext: ['geç', 'bana', 'biraz', 'artık', 'yine', 'hep', 'diye'],
        requireContext: FLOWER_CONTEXT,
      },
    ],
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
    exact: ['wave', 'waves', 'ocean', 'sea', 'water', 'tide', 'river', 'flow', 'flowing', 'drift', 'drifting', 'sink', 'swim', 'dalga', 'okyanus', 'deniz', 'nehir', 'akıntı', 'sahil', 'kıyı'],
    stems: ['dalgal', 'dalga', 'okyanus', 'deniz', 'nehir', 'akıntı', 'sahil'],
  },
  {
    motif: 'snow',
    label: 'FROST',
    exact: ['snow', 'snowing', 'frost', 'winter', 'freeze', 'frozen', 'cold', 'chill', 'buz', 'kış', 'soğuk', 'ayaz', 'tipi'],
    stems: ['buzlu', 'soğuk', 'soğuğ', 'donuy', 'kışın', 'ayaz', 'karlar'],
    contextual: [
      {
        word: 'kar',
        blockNext: ['zarar', 'et', 'etti', 'payı', 'marjı'],
        requireContext: WINTER_CONTEXT,
      },
    ],
  },
  {
    motif: 'music',
    label: 'SONIC',
    exact: ['music', 'song', 'songs', 'sound', 'sounds', 'noise', 'bass', 'bassline', 'beat', 'beats', 'rhythm', 'tempo', 'melody', 'echo', 'echoes', 'frequency', 'pulse', 'müzik', 'şarkı', 'ses', 'ritim', 'melodi', 'nota', 'beste', 'yankı'],
    stems: ['müziğ', 'müzik', 'şarkı', 'ritmi', 'ritim', 'melodi', 'notal', 'beste', 'yankı'],
  },
  {
    motif: 'mic',
    label: 'VOCAL',
    exact: ['mic', 'microphone', 'rap', 'verse', 'voice', 'sing', 'singing', 'stage', 'scream', 'shout', 'mikrofon', 'sahne', 'haykır', 'vokal'],
    stems: ['mikrofon', 'sahne', 'haykır'],
  },
  {
    motif: 'headphones',
    label: 'LISTEN',
    exact: ['headphones', 'listen', 'listening', 'hear', 'hearing', 'stereo', 'radio', 'kulaklık', 'dinle', 'radyo', 'frekans'],
    stems: ['kulakl', 'dinli', 'dinle', 'radyo', 'frekans'],
  },
  {
    motif: 'vinyl',
    label: 'ANALOG',
    exact: ['vinyl', 'record', 'disc', 'cassette', 'tape', 'turntable', 'plak', 'kaset', 'pikap'],
    stems: ['plakl', 'kaset', 'pikap'],
  },
  {
    motif: 'guitar',
    label: 'STRINGS',
    exact: ['guitar', 'chord', 'chords', 'riff', 'acoustic', 'gitar', 'akor', 'telli'],
    stems: ['gitar', 'akor'],
  },
  {
    motif: 'piano',
    label: 'KEYS',
    exact: ['piano', 'symphony', 'sonata', 'piyano', 'senfoni'],
    stems: ['piyano', 'senfoni'],
  },
  {
    motif: 'speed',
    label: 'DRIVE',
    exact: ['car', 'cars', 'drive', 'driving', 'fast', 'speed', 'overdrive', 'race', 'racing', 'ride', 'riding', 'highway', 'road', 'wheel', 'engine', 'turbo', 'drift', 'benz', 'ferrari', 'porsche', 'lambo', 'bmw', 'araba', 'hız', 'yarış', 'motor', 'otoban', 'asfalt'],
    stems: ['araba', 'hızlı', 'hızla', 'yarış', 'motor', 'otoban', 'asfalt'],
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
    exact: ['wine', 'drink', 'drinking', 'drunk', 'bottle', 'glass', 'whiskey', 'vodka', 'hennessy', 'champagne', 'cheers', 'şarap', 'içki', 'kadeh', 'şişe', 'sarhoş', 'viski', 'rakı', 'şampanya', 'bira', 'meyhane'],
    stems: ['şarab', 'şarap', 'kadeh', 'şişe', 'sarhoş', 'viski', 'şampanya', 'meyhane', 'içki'],
  },
  {
    motif: 'coffee',
    label: 'CAFFEINE',
    exact: ['coffee', 'espresso', 'caffeine', 'latte', 'kahve', 'fincan'],
    stems: ['kahve', 'fincan'],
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
    exact: ['wolf', 'wolves', 'howl', 'pack', 'predator', 'kurt', 'sürü', 'uluma', 'çakal'],
    stems: ['kurtl', 'kurdu', 'çakal'],
  },
  {
    motif: 'lion',
    label: 'PRIDE',
    exact: ['lion', 'lions', 'roar', 'tiger', 'panther', 'aslan', 'kaplan', 'panter', 'kükre'],
    stems: ['aslan', 'kaplan', 'panter', 'kükr'],
  },
  {
    motif: 'dragon',
    label: 'MYTHIC',
    exact: ['dragon', 'dragons', 'drake', 'wyvern', 'ejder', 'ejderha'],
    stems: ['ejder'],
  },
  {
    motif: 'phoenix',
    label: 'REBIRTH',
    exact: ['phoenix', 'rebirth', 'rise', 'reborn', 'anka', 'küllerinden'],
    stems: ['küllerinden'],
  },
  {
    motif: 'vampire',
    label: 'FANG',
    exact: ['vampire', 'vamp', 'fangs', 'bite', 'dracula', 'vampir'],
    stems: ['vampir'],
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
    exact: ['mask', 'masks', 'fake', 'hide', 'hiding', 'clown', 'lie', 'lies', 'liar', 'maske', 'sahte', 'yalan', 'yalancı', 'ikiyüzlü'],
    stems: ['maske', 'sahte', 'yalan'],
  },
  {
    motif: 'mirror',
    label: 'REFLECT',
    exact: ['mirror', 'mirrors', 'reflect', 'reflection', 'ayna', 'yansıma'],
    stems: ['aynal', 'ayna', 'yansım'],
  },
  {
    motif: 'phone',
    label: 'SIGNAL',
    exact: ['phone', 'call', 'calling', 'ring', 'ringing', 'text', 'message', 'screen', 'telefon', 'mesaj', 'ekran', 'çaldı'],
    stems: ['telefon', 'mesaj', 'ekran'],
  },
  {
    motif: 'dice',
    label: 'CHANCE',
    exact: ['dice', 'gamble', 'luck', 'lucky', 'bet', 'chance', 'casino', 'poker', 'kumar', 'şans', 'bahis', 'iskambil', 'rulet'],
    stems: ['kumar', 'şansl', 'şansı', 'bahis', 'rulet'],
  },
  {
    motif: 'spade',
    label: 'ACE',
    exact: ['ace', 'spade', 'spades', 'joker', 'maça', 'koz'],
    stems: ['maça', 'joker'],
  },
  {
    motif: 'chess',
    label: 'CHECKMATE',
    exact: ['chess', 'checkmate', 'pawn', 'knight', 'satranç', 'piyon', 'hamle'],
    stems: ['satranç', 'piyon', 'hamle'],
    contextual: [{ word: 'mat', requireContext: ['şah', 'satranç', 'oyun', 'hamle'] }],
  },
  {
    motif: 'shield',
    label: 'ARMOR',
    exact: ['shield', 'armor', 'protect', 'guard', 'kalkan', 'zırh', 'siper'],
    stems: ['kalkan', 'zırh', 'koruy', 'siper'],
  },
  {
    motif: 'fist',
    label: 'FORCE',
    exact: ['fist', 'punch', 'fight', 'fighting', 'power', 'strong', 'strength', 'yumruk', 'dövüş', 'kavga', 'güçlü', 'kuvvet', 'direniş'],
    stems: ['yumruğ', 'yumruk', 'dövüş', 'kavga', 'güçlü', 'gücüm', 'direniş'],
  },
  {
    motif: 'city',
    label: 'METRO',
    exact: ['city', 'street', 'streets', 'hood', 'block', 'town', 'tower', 'neon', 'downtown', 'şehir', 'sokak', 'mahalle', 'cadde', 'kule', 'istanbul', 'ankara', 'izmir', 'köprü'],
    stems: ['şehri', 'şehir', 'sokağ', 'sokak', 'mahalle', 'cadde', 'kule', 'köprü'],
  },
  {
    motif: 'castle',
    label: 'FORTRESS',
    exact: ['castle', 'palace', 'kingdom', 'fortress', 'kale', 'saray', 'krallık', 'hisar'],
    stems: ['kalel', 'saray', 'krallığ', 'krallık'],
  },
  {
    motif: 'mountain',
    label: 'SUMMIT',
    exact: ['mountain', 'mountains', 'peak', 'summit', 'climb', 'dağ', 'zirve', 'tepe', 'tırman', 'doruk'],
    stems: ['dağl', 'zirve', 'tepel', 'tırman', 'doruk'],
  },
  {
    motif: 'volcano',
    label: 'ERUPT',
    exact: ['volcano', 'lava', 'magma', 'erupt', 'volkan', 'yanardağ'],
    stems: ['volkan', 'yanardağ'],
  },
  {
    motif: 'tornado',
    label: 'VORTEX',
    exact: ['tornado', 'hurricane', 'cyclone', 'vortex', 'chaos', 'kasırga', 'hortum', 'kaos'],
    stems: ['kasırga', 'hortum', 'kaos'],
  },
  {
    motif: 'umbrella',
    label: 'SHELTER',
    exact: ['umbrella', 'shelter', 'şemsiye'],
    stems: ['şemsiye'],
  },
  {
    motif: 'anchor',
    label: 'HARBOR',
    exact: ['anchor', 'harbor', 'port', 'ship', 'sail', 'çapa', 'liman', 'gemi', 'yelken'],
    stems: ['liman', 'gemi', 'yelken'],
  },
  {
    motif: 'planet',
    label: 'COSMOS',
    exact: ['planet', 'saturn', 'earth', 'world', 'globe', 'gezegen', 'dünya', 'satürn', 'yeryüzü'],
    stems: ['gezegen', 'dünya', 'yeryüz'],
  },
  {
    motif: 'comet',
    label: 'METEOR',
    exact: ['comet', 'meteor', 'asteroid', 'shooting', 'meteorit'],
    stems: ['meteor'],
  },
  {
    motif: 'atom',
    label: 'NUCLEAR',
    exact: ['atom', 'atomic', 'nuclear', 'core', 'nükleer', 'çekirdek'],
    stems: ['nükleer', 'çekirde'],
  },
  {
    motif: 'cyber',
    label: 'MATRIX',
    exact: ['matrix', 'cyber', 'glitch', 'hack', 'hacker', 'code', 'system', 'robot', 'digital', 'siber', 'sistem', 'dijital'],
    stems: ['siber', 'sistem', 'dijital'],
  },
  {
    motif: 'book',
    label: 'STORY',
    exact: ['book', 'story', 'page', 'chapter', 'novel', 'tale', 'kitap', 'hikaye', 'masal', 'roman', 'sayfa'],
    stems: ['kitab', 'kitap', 'hikaye', 'masal', 'roman', 'sayfa'],
  },
  {
    motif: 'feather',
    label: 'POETRY',
    exact: ['feather', 'poem', 'poetry', 'letter', 'write', 'writing', 'ink', 'şiir', 'mektup', 'kalem', 'mürekkep', 'satır', 'mısra'],
    stems: ['şiir', 'mektup', 'kalem', 'mürekkep', 'mısra'],
  },
  {
    motif: 'ring',
    label: 'VOW',
    exact: ['ring', 'rings', 'wedding', 'marry', 'promise', 'yüzük', 'nikah', 'yemin'],
    stems: ['yüzüğ', 'yüzük', 'yemin'],
  },
  {
    motif: 'compass',
    label: 'DRIFT',
    exact: ['lost', 'compass', 'north', 'south', 'map', 'direction', 'kayıp', 'pusula', 'harita', 'rota'],
    stems: ['kayıp', 'kaybol', 'pusula', 'harita', 'rota'],
  },
  {
    motif: 'camera',
    label: 'FRAME',
    exact: ['camera', 'flash', 'frame', 'scene', 'movie', 'film', 'cinema', 'picture', 'photo', 'kamera', 'flaş', 'sinema', 'fotoğraf'],
    stems: ['kamera', 'sinema', 'fotoğraf', 'filml'],
  },
  {
    motif: 'drum',
    label: 'PERCUSS',
    exact: ['drum', 'drums', 'drummer', 'snare', 'kickdrum', 'davul', 'bateri', 'trampet'],
    stems: ['davul', 'bateri'],
  },
  {
    motif: 'lantern',
    label: 'LANTERN',
    exact: ['lantern', 'lamp', 'torch', 'fener', 'meşale', 'lamba'],
    stems: ['fener', 'meşale', 'lamba'],
  },
  {
    motif: 'candle',
    label: 'VIGIL',
    exact: ['candle', 'candles', 'wax', 'wick', 'mum', 'mumlar'],
    stems: ['muml', 'mumu'],
  },
  {
    motif: 'train',
    label: 'TRANSIT',
    exact: ['train', 'trains', 'subway', 'metro', 'rail', 'tracks', 'station', 'tren', 'istasyon', 'ray', 'vagon'],
    stems: ['trenl', 'istasyon', 'vagon'],
  },
  {
    motif: 'blackhole',
    label: 'ABYSS',
    exact: ['blackhole', 'abyss', 'singularity', 'gravity', 'karadelik', 'uçurum', 'yerçekimi'],
    stems: ['karadelik', 'uçurum'],
  },
  {
    motif: 'crystal-ball',
    label: 'ORACLE',
    exact: ['oracle', 'fortune', 'destiny', 'fate', 'magic', 'witch', 'spell', 'kader', 'büyü', 'sihir', 'kehanet', 'fal'],
    stems: ['kader', 'büyül', 'sihir', 'kehanet'],
  },
  {
    motif: 'bow',
    label: 'ARROW',
    exact: ['arrow', 'arrows', 'archer', 'cupid', 'ok', 'yay', 'okçu'],
    stems: ['oklar', 'okçu'],
  },
  {
    motif: 'axe',
    label: 'CLEAVE',
    exact: ['axe', 'ax', 'hatchet', 'balta'],
    stems: ['balta'],
  },
  {
    motif: 'syringe',
    label: 'DOSE',
    exact: ['syringe', 'needle', 'veins', 'dose', 'overdose', 'addict', 'addiction', 'iğne', 'doz', 'bağımlı'],
    stems: ['iğne', 'bağımlı'],
  },
  {
    motif: 'cigarette',
    label: 'NICOTINE',
    exact: ['nicotine', 'lighter', 'ashtray', 'marlboro', 'nikotin', 'çakmak', 'küllük', 'izmarit'],
    stems: ['nikotin', 'çakmağ', 'çakmak', 'izmarit'],
  },
  {
    motif: 'radio',
    label: 'BROADCAST',
    exact: ['broadcast', 'antenna', 'channel', 'fm', 'yayın', 'anten', 'kanal'],
    stems: ['yayın', 'anten'],
  },
  {
    motif: 'tv',
    label: 'STATIC',
    exact: ['tv', 'television', 'monitor', 'retro', 'vhs', 'televizyon'],
    stems: ['televizyon'],
  },
  {
    motif: 'paw',
    label: 'WILD',
    exact: ['dog', 'dogs', 'hound', 'dawg', 'paw', 'köpek', 'pati', 'pençe'],
    stems: ['köpeğ', 'köpek', 'pençe'],
  },
  {
    motif: 'raven',
    label: 'OMEN',
    exact: ['raven', 'crow', 'crows', 'karga', 'kuzgun'],
    stems: ['karga', 'kuzgun'],
  },
  {
    motif: 'owl',
    label: 'NOCTURNAL',
    exact: ['owl', 'owls', 'baykuş'],
    stems: ['baykuş'],
  },
  {
    motif: 'shark',
    label: 'APEX SEA',
    exact: ['shark', 'sharks', 'jaws', 'köpekbalığı'],
    stems: ['köpekbalığ'],
  },
  {
    motif: 'scorpion',
    label: 'STING',
    exact: ['scorpion', 'sting', 'akrep'],
    stems: ['akreb', 'akrep'],
  },
  {
    motif: 'hand',
    label: 'TOUCH',
    exact: ['hand', 'hands', 'touch', 'reach', 'hold', 'holding', 'grip', 'palm', 'eller', 'ellerim', 'ellerin', 'dokun', 'tut'],
    stems: ['eller', 'dokun', 'avuç', 'avuc'],
  },
  {
    motif: 'brain',
    label: 'MIND',
    exact: ['mind', 'brain', 'thought', 'thoughts', 'memory', 'memories', 'insane', 'crazy', 'mad', 'madness', 'akıl', 'zihin', 'beyin', 'düşünce', 'hatıra', 'anı', 'deli', 'çılgın'],
    stems: ['aklım', 'aklı', 'zihni', 'zihin', 'beyni', 'beyin', 'düşün', 'hatıra', 'delir', 'çılgın'],
  },
  {
    motif: 'heart-fire',
    label: 'PASSION',
    exact: ['passion', 'burninglove', 'tutku', 'ihtiras', 'hararet'],
    stems: ['tutku', 'ihtiras'],
  },
  {
    motif: 'thorn-crown',
    label: 'MARTYR',
    exact: ['martyr', 'sacrifice', 'suffering', 'torment', 'azap', 'ıstırap', 'fedakarlık'],
    stems: ['ıstırap', 'azab'],
  },
  {
    motif: 'scroll',
    label: 'SCRIPT',
    exact: ['scroll', 'script', 'prophecy', 'contract', 'vows', 'ferman', 'yazıt', 'sözleşme'],
    stems: ['ferman', 'yazıt'],
  },
  {
    motif: 'bridge',
    label: 'CROSSING',
    exact: ['bridge', 'bridges', 'crossing', 'boğaz', 'köprüler'],
    stems: ['köprül', 'boğaz'],
  },
  {
    motif: 'lighthouse',
    label: 'BEACON',
    exact: ['lighthouse', 'beacon', 'guide', 'denizfeneri', 'rehber'],
    stems: ['rehber'],
  },
  {
    motif: 'rocket-boost',
    label: 'LAUNCH',
    exact: ['launch', 'liftoff', 'blastoff', 'supernova', 'fırlat', 'kalkış'],
    stems: ['fırlat', 'kalkış'],
  },
  {
    motif: 'flag',
    label: 'BANNER',
    exact: ['flag', 'banner', 'surrender', 'revolution', 'bayrak', 'sancak', 'devrim', 'isyan'],
    stems: ['bayrağ', 'bayrak', 'sancak', 'devrim', 'isyan'],
  },
  {
    motif: 'scythe',
    label: 'REAPER',
    exact: ['reaper', 'scythe', 'grim', 'harvest', 'azrail', 'orak', 'ecel'],
    stems: ['azrail', 'ecel'],
  },
  {
    motif: 'trident',
    label: 'TRIDENT',
    exact: ['trident', 'poseidon', 'neptune', 'üçdiş', 'mızrak'],
    stems: ['mızra'],
  },
  {
    motif: 'katana',
    label: 'RONIN',
    exact: ['katana', 'samurai', 'ronin', 'shogun', 'samuray', 'şogun'],
    stems: ['samuray', 'katana'],
  },
  {
    motif: 'shuriken',
    label: 'NINJA',
    exact: ['ninja', 'shuriken', 'shinobi', 'assassin', 'suikast', 'ninjalar'],
    stems: ['suikast', 'ninja'],
  },
  {
    motif: 'prism',
    label: 'PRISM',
    exact: ['prism', 'rainbow', 'spectrum', 'colors', 'colour', 'prizma', 'gökkuşağı', 'renkler'],
    stems: ['prizma', 'gökkuşağ', 'renkl'],
  },
  {
    motif: 'keyhole',
    label: 'MYSTERY',
    exact: ['keyhole', 'mystery', 'mysterious', 'hidden', 'enigma', 'gizem', 'gizli', 'esrar'],
    stems: ['gizem', 'gizli', 'esrar'],
  },
  {
    motif: 'fingerprint',
    label: 'IDENTITY',
    exact: ['fingerprint', 'identity', 'trace', 'unique', 'kimlik', 'izim', 'benlik'],
    stems: ['kimliğ', 'kimlik', 'benliğ'],
  },
  {
    motif: 'dna',
    label: 'HELIX',
    exact: ['dna', 'gene', 'genes', 'genetic', 'helix', 'genetik', 'kromozom'],
    stems: ['genetik'],
  },
  {
    motif: 'satellite',
    label: 'ORBITAL',
    exact: ['satellite', 'radar', 'signal', 'transmission', 'uydu', 'sinyal'],
    stems: ['uydu', 'sinyal'],
  },
  {
    motif: 'telescope',
    label: 'DISTANT',
    exact: ['telescope', 'distant', 'faraway', 'horizon', 'teleskop', 'uzaklar', 'mesafe'],
    stems: ['teleskop', 'uzakl', 'mesafe'],
  },
  {
    motif: 'maze',
    label: 'LABYRINTH',
    exact: ['labyrinth', 'deadend', 'tangled', 'çıkmaz', 'karmaşa', 'dolaşık'],
    stems: ['çıkmaz', 'karmaşa'],
  },
  {
    motif: 'bell',
    label: 'TOLL',
    exact: ['bell', 'bells', 'alarm', 'warning', 'siren', 'çan', 'uyarı'],
    stems: ['çanl', 'siren', 'alarm', 'uyarı'],
  },
  {
    motif: 'ticket',
    label: 'PASS',
    exact: ['ticket', 'tickets', 'concert', 'show', 'vip', 'bilet', 'konser', 'gösteri'],
    stems: ['bilet', 'konser'],
  },
  {
    motif: 'cassette',
    label: 'REWIND',
    exact: ['rewind', 'mixtape', 'walkman', 'nostalgia', 'nostalji', 'kasetler', 'geri'],
    stems: ['nostalji', 'mixtape'],
  },
  {
    motif: 'polaroid',
    label: 'SNAPSHOT',
    exact: ['polaroid', 'snapshot', 'portrait', 'album', 'portre', 'albüm', 'resim'],
    stems: ['portre', 'albüm', 'resmi', 'resim'],
  },
  {
    motif: 'stormcloud',
    label: 'TEMPEST',
    exact: ['tempest', 'monsoon', 'cloudburst', 'overcast', 'gökgürültüsü', 'kara bulut', 'sağanak'],
    stems: ['bulutl'],
  },
  {
    motif: 'desert',
    label: 'MIRAGE',
    exact: ['desert', 'dune', 'dunes', 'mirage', 'oasis', 'sahara', 'çöl', 'serap', 'vaha', 'kum'],
    stems: ['çöll', 'çölde', 'serap', 'vaha'],
  },
  {
    motif: 'chalice',
    label: 'GRAIL',
    exact: ['chalice', 'grail', 'goblet', 'elixir', 'toast', 'şerefe'],
    stems: ['şerefe'],
  },
  {
    motif: 'aura',
    label: 'AURA',
    exact: ['aura', 'vibe', 'vibes', 'chakra', 'ethereal', 'plasma', 'plazma', 'huzme'],
    stems: ['plazma'],
  },
  {
    motif: 'helm',
    label: 'VOYAGE',
    exact: ['captain', 'helm', 'voyage', 'pirate', 'crew', 'kaptan', 'dümen', 'korsan', 'tayfa'],
    stems: ['kaptan', 'dümen', 'korsan', 'tayfa'],
  },
  {
    motif: 'lotus',
    label: 'SERENE',
    exact: ['lotus', 'zen', 'bloom', 'calm', 'serene', 'nilüfer', 'sakin', 'dingin'],
    stems: ['nilüfer', 'dingin', 'sakin'],
  },
  {
    motif: 'comet-ring',
    label: 'ECLIPSE',
    exact: ['solstice', 'equinox', 'corona', 'tutulma', 'yörünge'],
    stems: ['tutulma'],
  },
  {
    motif: 'claw',
    label: 'FERAL',
    exact: ['claw', 'claws', 'scratch', 'feral', 'tırnak', 'pençeler', 'yırtıcı'],
    stems: ['yırtıcı'],
  },
  {
    motif: 'portal',
    label: 'DIMENSION',
    exact: ['portal', 'dimension', 'parallel', 'wormhole', 'boyut', 'paralel', 'geçit'],
    stems: ['boyut', 'paralel'],
  },
  {
    motif: 'nebula',
    label: 'NEBULA',
    exact: ['nebula', 'stardust', 'supergiant', 'bulutsu', 'yıldıztozu'],
    stems: ['bulutsu'],
  },
  {
    motif: 'cathedral',
    label: 'SANCTUARY',
    exact: ['cathedral', 'church', 'temple', 'chapel', 'sanctuary', 'altar', 'katedral', 'tapınak', 'mabed', 'kilise'],
    stems: ['katedral', 'tapına', 'mabed'],
  },
  {
    motif: 'monolith',
    label: 'MONOLITH',
    exact: ['monolith', 'obelisk', 'statue', 'pillar', 'monument', 'anıt', 'sütun', 'heykel'],
    stems: ['anıt', 'sütun', 'heykel'],
  },
  {
    motif: 'eclipse-corona',
    label: 'CORONA',
    exact: ['umbra', 'penumbra', 'blackout', 'karartma', 'güneştutulması'],
    stems: ['karartma'],
  },
  {
    motif: 'stained-glass',
    label: 'VITRAIL',
    exact: ['stained', 'mosaic', 'vitrail', 'mozaik', 'vitray'],
    stems: ['mozaik', 'vitray'],
  },
  {
    motif: 'angel-sword',
    label: 'VALKYRIE',
    exact: ['valkyrie', 'archangel', 'crusade', 'paladin', 'şövalye', 'melekkılıcı'],
    stems: ['şövalye'],
  },
  {
    motif: 'skull-rose',
    label: 'MEMENTO',
    exact: ['memento', 'gothic', 'requiem', 'ağıt', 'gotik'],
    stems: ['gotik', 'ağıt'],
  },
  {
    motif: 'wolf-moon',
    label: 'LYCAN',
    exact: ['werewolf', 'lycan', 'fullmoon', 'kurtadam'],
    stems: ['kurtadam'],
  },
  {
    motif: 'lantern-sky',
    label: 'ASCEND',
    exact: ['ascend', 'ascension', 'levitate', 'hover', 'yüksel', 'yükseliş'],
    stems: ['yüksel'],
  },
  {
    motif: 'flame-ring',
    label: 'HALO FIRE',
    exact: ['hellfire', 'wildfire', 'ember', 'embers', 'cehennemateşi', 'korlar'],
    stems: ['korlar'],
  },
  {
    motif: 'key-heart',
    label: 'DEVOTION',
    exact: ['devotion', 'beloved', 'cherish', 'sadakat', 'bağlılık', 'sevdalı'],
    stems: ['sadakat', 'sevdalı'],
  },
  {
    motif: 'clock-melt',
    label: 'TIMELESS',
    exact: ['timeless', 'surreal', 'dejavu', 'zamansız', 'sürreal'],
    stems: ['zamansız'],
  },
  {
    motif: 'prism-star',
    label: 'RADIANCE',
    exact: ['radiance', 'radiant', 'luminous', 'shimmer', 'parlaklık', 'ışıltı'],
    stems: ['ışıltı', 'parlakl'],
  },
  {
    motif: 'ocean-deep',
    label: 'ABYSSAL',
    exact: ['abyssal', 'deep', 'depths', 'underwater', 'derin', 'derinlik', 'dipte'],
    stems: ['derin'],
  },
  {
    motif: 'crystal-shard',
    label: 'SHARD',
    exact: ['shard', 'shards', 'splinter', 'quartz', 'kuvars', 'parçalar'],
    stems: ['kuvars'],
  },
  {
    motif: 'aurora-crest',
    label: 'AURORA',
    exact: ['aurora', 'borealis', 'northern', 'kuzeyışığı'],
    stems: ['aurora'],
  },
  {
    motif: 'eye-tear',
    label: 'SORROW',
    exact: ['sorrow', 'weeping', 'mourning', 'melancholy', 'keder', 'matem', 'melankoli'],
    stems: ['keder', 'melankoli', 'matem'],
  },
  {
    motif: 'crown-glow',
    label: 'SOVEREIGN',
    exact: ['sovereign', 'dynasty', 'empire', 'imparator', 'hanedan', 'saltanat'],
    stems: ['imparator', 'hanedan', 'saltanat'],
  },
  {
    motif: 'chess-queen',
    label: 'MATRIARCH',
    exact: ['gambit', 'sovereign', 'vezir'],
    stems: ['vezir'],
  },
  {
    motif: 'feather-fall',
    label: 'WEIGHTLESS',
    exact: ['weightless', 'gravityless', 'float', 'floating', 'süzül', 'hafiflik'],
    stems: ['süzül'],
  },
  {
    motif: 'vinyl-wave',
    label: 'ANALOGUE',
    exact: ['lo-fi', 'lofi', 'analog', 'reverb', 'slowed', 'yavaşlatılmış'],
    stems: ['analog'],
  },
  {
    motif: 'heartbeat-ecg',
    label: 'VITAL',
    exact: ['heartbeat', 'alive', 'breathing', 'breathe', 'nefes', 'nabız', 'yaşıyorum'],
    stems: ['nefes', 'nabz', 'nabız', 'yaşıy'],
  },
  {
    motif: 'hourglass-wing',
    label: 'FLEETING',
    exact: ['fleeting', 'ephemeral', 'moment', 'moments', 'anlar', 'geçici'],
    stems: ['geçici'],
  },
  {
    motif: 'horizon-sun',
    label: 'DAYBREAK',
    exact: ['daybreak', 'twilight', 'dusk', 'alacakaranlık', 'günbatımı', 'gündoğumu'],
    stems: ['alacakaranl', 'günbatım', 'gündoğum'],
  },
];

const COMPILED_BRAND_RULES = BRAND_RULES.map((b) => ({
  motif: b.id as SemanticMotifId,
  label: b.label,
  exactSet: new Set(b.exact.map((w) => w.toLocaleLowerCase('tr-TR'))),
  stems: (b.stems ?? []).map((s) => s.toLocaleLowerCase('tr-TR')),
}));

const COMPILED_RULES = MOTIF_RULES.map((rule) => ({
  motif: rule.motif,
  label: rule.label,
  exactSet: new Set((rule.exact ?? []).map((w) => w.toLocaleLowerCase('tr-TR'))),
  stems: (rule.stems ?? []).map((s) => s.toLocaleLowerCase('tr-TR')),
  contextual: (rule.contextual ?? []).map((c) => ({
    word: c.word.toLocaleLowerCase('tr-TR'),
    requireContext: c.requireContext?.map((x) => x.toLocaleLowerCase('tr-TR')),
    blockPrev: c.blockPrev ? new Set(c.blockPrev.map((x) => x.toLocaleLowerCase('tr-TR'))) : null,
    blockNext: c.blockNext ? new Set(c.blockNext.map((x) => x.toLocaleLowerCase('tr-TR'))) : null,
    blockExclamation: Boolean(c.blockExclamation),
  })),
}));

function cleanToken(word: string): string {
  const lower = word.toLocaleLowerCase('tr-TR');
  const beforeApostrophe = lower.includes("'") ? lower.split("'")[0] : lower;
  return beforeApostrophe.replace(/^[^a-z0-9çğıöşü*]+|[^a-z0-9çğıöşü*]+$/g, '');
}

/**
 * Matches up to 2 crisp distinct semantic icons per lyric line across both
 * English and Turkish (ç, ğ, ı, İ, ö, ş, ü), with contextual homonym
 * disambiguation so words like "ay!" (exclamation) or "iki ay" (months)
 * never trigger the Moon icon erroneously.
 */
export function findLineMotifs(words: WordSegment[]): WordMotifMatch[] {
  const matches: WordMotifMatch[] = [];
  const usedMotifs = new Set<SemanticMotifId>();
  const cleanedWords = words.map((w) => cleanToken(w.text));

  words.forEach((word, wordIndex) => {
    if (matches.length >= 2) return;
    const cleaned = cleanedWords[wordIndex];
    if (!cleaned || cleaned.length < 2) return;

    const prevCleaned = wordIndex > 0 ? cleanedWords[wordIndex - 1] : '';
    const nextCleaned = wordIndex + 1 < cleanedWords.length ? cleanedWords[wordIndex + 1] : '';
    const hasExclamation = /[!?,]/.test(word.text) || (wordIndex === 0 && words.length > 1 && /[!]/.test(words[1].text));

    // 1. Check brand & model logos first (e.g., Mercedes, BMW, Ferrari, Rolex, Dior, Nike, PS5)
    let matchedBrand = false;
    for (const brand of COMPILED_BRAND_RULES) {
      if (usedMotifs.has(brand.motif)) continue;
      const isExact = brand.exactSet.has(cleaned);
      const isStem =
        !isExact &&
        cleaned.length >= 4 &&
        brand.stems.some((stem) => stem.length >= 4 && cleaned.startsWith(stem));
      if (isExact || isStem) {
        usedMotifs.add(brand.motif);
        matches.push({ wordIndex, motif: brand.motif, label: brand.label });
        matchedBrand = true;
        break;
      }
    }
    if (matchedBrand) return;

    for (const rule of COMPILED_RULES) {
      if (usedMotifs.has(rule.motif)) continue;

      let matched = rule.exactSet.has(cleaned);

      if (!matched && cleaned.length >= 4) {
        matched = rule.stems.some((stem) => stem.length >= 3 && cleaned.startsWith(stem));
      }

      if (!matched && rule.contextual.length > 0) {
        for (const ctxRule of rule.contextual) {
          if (cleaned !== ctxRule.word) continue;
          if (ctxRule.blockExclamation && hasExclamation) continue;
          if (ctxRule.blockPrev && prevCleaned && ctxRule.blockPrev.has(prevCleaned)) continue;
          if (ctxRule.blockNext && nextCleaned && ctxRule.blockNext.has(nextCleaned)) continue;

          if (ctxRule.requireContext && ctxRule.requireContext.length > 0) {
            const hasContext = cleanedWords.some(
              (other, idx) =>
                idx !== wordIndex &&
                ctxRule.requireContext!.some((ctx) => other === ctx || (other.length >= 4 && other.startsWith(ctx))),
            );
            if (!hasContext) continue;
          }

          matched = true;
          break;
        }
      }

      if (matched) {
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
 * 76 crisp editorial vector SVG silhouettes designed for high-visibility kinetic lyrics.
 */
export const SemanticIcon: React.FC<SemanticIconProps> = ({
  motif,
  size = 42,
  className = '',
  strokeWidth = 1.85,
}) => {
  if (isBrandMotif(motif)) {
    return <BrandLogoSvg id={motif} size={size} className={className} strokeWidth={strokeWidth} />;
  }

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
          <path d="M4 23L6.5 10L12.5 16L16 7L19.5 16L25.5 10L28 23H4Z" fill="currentColor" fillOpacity="0.24" />
          <line x1="5" y1="26.5" x2="27" y2="26.5" />
          <circle cx="16" cy="5.2" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="6.2" cy="8.4" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="25.8" cy="8.4" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'glock':
      return (
        <svg {...common}>
          <path
            d="M4 11H27.5V15.5H20.5L19 18.5H13.5L11.5 25.5H6.5L8.5 17.5L6 16.5V13.5H4V11Z"
            fill="currentColor"
            fillOpacity="0.26"
          />
          <path d="M13.5 15.5V18.5H16.8L17.6 15.5" />
          <line x1="25" y1="9.2" x2="27.2" y2="9.2" />
          <line x1="8" y1="13.2" x2="22" y2="13.2" strokeOpacity="0.6" />
        </svg>
      );

    case 'horns':
      return (
        <svg {...common}>
          <path d="M7 22C4 16 4.5 9 9.5 6C8.5 10.5 10 13.5 12.5 15.5" fill="currentColor" fillOpacity="0.24" />
          <path d="M25 22C28 16 27.5 9 22.5 6C23.5 10.5 22 13.5 19.5 15.5" fill="currentColor" fillOpacity="0.24" />
          <path d="M8.5 21C11 24.5 21 24.5 23.5 21" />
          <path d="M12.5 16L16 18.5L19.5 16" />
          <line x1="16" y1="24" x2="16" y2="28" />
        </svg>
      );

    case 'blade':
      return (
        <svg {...common}>
          <path d="M26 5L14 17L11.5 14.5L22.5 5H26Z" fill="currentColor" fillOpacity="0.26" />
          <line x1="9" y1="13" x2="17" y2="21" />
          <path d="M12 18L6.5 23.5L8.5 25.5L14 20" />
        </svg>
      );

    case 'blood':
      return (
        <svg {...common}>
          <path d="M16 5C16 5 9 14.5 9 19.5C9 23.4 12.1 26.5 16 26.5C19.9 26.5 23 23.4 23 19.5C23 14.5 16 5 16 5Z" fill="currentColor" fillOpacity="0.3" />
          <path d="M13 19.5C13 21.2 14.3 22.5 16 22.5" />
        </svg>
      );

    case 'eye':
      return (
        <svg {...common}>
          <path d="M3 16C7 9.5 25 9.5 29 16C25 22.5 7 22.5 3 16Z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="16" r="4.5" />
          <circle cx="16" cy="16" r="1.8" fill="currentColor" stroke="none" />
          <line x1="16" y1="5" x2="16" y2="8" />
          <line x1="16" y1="24" x2="16" y2="27" />
        </svg>
      );

    case 'clock':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" fill="currentColor" fillOpacity="0.14" />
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
          <path d="M10 5.5V9.5C10 13 16 15.5 16 16C16 15.5 22 13 22 9.5V5.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M10 26.5V22.5C10 19 16 16.5 16 16C16 16.5 22 19 22 22.5V26.5" fill="currentColor" fillOpacity="0.24" />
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
          <path d="M16 26.5C16 26.5 5.5 19.8 5.5 12.2C5.5 8.6 8.3 6 11.6 6C13.7 6 15.2 7.2 16 8.8C16.8 7.2 18.3 6 20.4 6C23.7 6 26.5 8.6 26.5 12.2C26.5 19.8 16 26.5 16 26.5Z" fill="currentColor" fillOpacity="0.26" />
        </svg>
      );

    case 'broken-heart':
      return (
        <svg {...common}>
          <path d="M16 26.5C16 26.5 5.5 19.8 5.5 12.2C5.5 8.6 8.3 6 11.6 6C13.7 6 15.2 7.2 16 8.8C16.8 7.2 18.3 6 20.4 6C23.7 6 26.5 8.6 26.5 12.2C26.5 19.8 16 26.5 16 26.5Z" fill="currentColor" fillOpacity="0.16" />
          <polyline points="16,8.8 13.8,14 18,16.8 15.2,22.5" />
        </svg>
      );

    case 'flame':
      return (
        <svg {...common}>
          <path d="M16.5 4.5C18.5 9.5 24 12.2 24 18.2C24 23 20.5 27 16 27C11.5 27 8 23.2 8 18.5C8 14.5 10.6 12 11.5 9.5C12.2 11.8 13.8 12.8 14.2 12.8C13.6 9.6 14.8 6.5 16.5 4.5Z" fill="currentColor" fillOpacity="0.26" />
          <path d="M16 24.5C14 24.5 12.5 22.8 12.5 20.8C12.5 19.2 14 18 16 16C18 18 19.5 19.2 19.5 20.8C19.5 22.8 18 24.5 16 24.5Z" />
        </svg>
      );

    case 'smoke':
      return (
        <svg {...common}>
          <path d="M10 25C10 21 14 20 14 16C14 13 10.5 12 11 8.5C11.3 6.5 13 5.5 14.5 5" />
          <path d="M17.5 26C17.5 22 21.5 21 21.5 17C21.5 13.5 18 12.5 18.5 9C18.8 7 20.5 6 22 5.5" strokeOpacity="0.75" />
          <path d="M6.5 26H25.5" strokeOpacity="0.45" />
        </svg>
      );

    case 'lightning':
      return (
        <svg {...common}>
          <polygon points="18.5,4 8.5,17.5 15.5,17.5 13.5,28 23.5,14.5 16.5,14.5" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );

    case 'diamond':
      return (
        <svg {...common}>
          <polygon points="9,7 23,7 28,13.5 16,26.5 4,13.5" fill="currentColor" fillOpacity="0.22" />
          <line x1="4" y1="13.5" x2="28" y2="13.5" />
          <polyline points="9,7 12.5,13.5 16,26.5 19.5,13.5 23,7" />
        </svg>
      );

    case 'money':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" fill="currentColor" fillOpacity="0.14" />
          <path d="M19.5 12C19.5 10.3 17.9 9.2 16 9.2C14.1 9.2 12.6 10.2 12.6 11.8C12.6 13.6 14.5 14.4 16.2 14.9C18.1 15.5 19.7 16.3 19.7 18.2C19.7 20 18.1 21.2 16 21.2C13.9 21.2 12.3 20 12.3 18.4" />
          <line x1="16" y1="7" x2="16" y2="23.5" />
        </svg>
      );

    case 'skull':
      return (
        <svg {...common}>
          <path d="M8 16C8 10.8 11.5 7 16 7C20.5 7 24 10.8 24 16C24 18.8 22.6 20.8 20.8 22V25.5H11.2V22C9.4 20.8 8 18.8 8 16Z" fill="currentColor" fillOpacity="0.2" />
          <circle cx="12.8" cy="16" r="1.9" fill="currentColor" stroke="none" />
          <circle cx="19.2" cy="16" r="1.9" fill="currentColor" stroke="none" />
          <line x1="14" y1="22.5" x2="14" y2="25.5" />
          <line x1="18" y1="22.5" x2="18" y2="25.5" />
        </svg>
      );

    case 'ghost':
      return (
        <svg {...common}>
          <path d="M8 25V14.5C8 9.8 11.6 6 16 6C20.4 6 24 9.8 24 14.5V25L21 22.5L18.5 25L16 22.5L13.5 25L11 22.5L8 25Z" fill="currentColor" fillOpacity="0.2" />
          <circle cx="13" cy="14.5" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="19" cy="14.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'halo':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="11" rx="10" ry="3.6" fill="currentColor" fillOpacity="0.22" />
          <path d="M16 17L17.6 21.5L22 23L17.6 24.5L16 29L14.4 24.5L10 23L14.4 21.5L16 17Z" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );

    case 'wings':
      return (
        <svg {...common}>
          <path d="M15 21C11 19 6 14 4 8C8 10 11 12 14.5 16" fill="currentColor" fillOpacity="0.2" />
          <path d="M14.5 22.5C10 22 6.5 19.5 5 15.5" />
          <path d="M17 21C21 19 26 14 28 8C24 10 21 12 17.5 16" fill="currentColor" fillOpacity="0.2" />
          <path d="M17.5 22.5C22 22 25.5 19.5 27 15.5" />
        </svg>
      );

    case 'moon':
      return (
        <svg {...common}>
          <path d="M21.5 22.5C15.8 22.5 11.2 17.9 11.2 12.2C11.2 9.4 12.3 6.9 14.1 5C9.4 5.9 5.8 10 5.8 15C5.8 20.6 10.4 25.2 16 25.2C19.8 25.2 23.1 23.1 24.8 20C23.8 21.6 22.7 22.5 21.5 22.5Z" fill="currentColor" fillOpacity="0.24" />
          <circle cx="22.5" cy="9.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'star':
      return (
        <svg {...common}>
          <path d="M16 4L18.8 13.2L28 16L18.8 18.8L16 28L13.2 18.8L4 16L13.2 13.2L16 4Z" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );

    case 'sun':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="5.5" fill="currentColor" fillOpacity="0.24" />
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
          <rect x="7.5" y="14" width="17" height="12.5" rx="2.5" fill="currentColor" fillOpacity="0.2" />
          <path d="M11 14V10.5C11 7.7 13.2 5.5 16 5.5C18.8 5.5 21 7.7 21 10.5V14" />
          <circle cx="16" cy="19.5" r="1.5" fill="currentColor" stroke="none" />
          <line x1="16" y1="20.8" x2="16" y2="23.2" />
        </svg>
      );

    case 'key':
      return (
        <svg {...common}>
          <circle cx="11" cy="13" r="5" fill="currentColor" fillOpacity="0.2" />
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
          <circle cx="16" cy="12" r="5.5" fill="currentColor" fillOpacity="0.22" />
          <path d="M13.5 12C13.5 10.2 15.5 9.2 17 10.4C18.4 11.6 17.5 14 15.5 14.2" />
          <line x1="16" y1="17.5" x2="16" y2="27.5" />
          <path d="M16 22C13 21.5 11.5 19.8 11.5 19.8" />
          <path d="M16 24C19 23.5 20.5 21.8 20.5 21.8" />
        </svg>
      );

    case 'rain':
      return (
        <svg {...common}>
          <path d="M16 6C16 6 9.5 14.2 9.5 19C9.5 22.6 12.4 25.5 16 25.5C19.6 25.5 22.5 22.6 22.5 19C22.5 14.2 16 6 16 6Z" fill="currentColor" fillOpacity="0.24" />
          <line x1="7" y1="9" x2="5.5" y2="12.5" />
          <line x1="25" y1="9" x2="23.5" y2="12.5" />
        </svg>
      );

    case 'wave':
      return (
        <svg {...common}>
          <path d="M4 15C7 11.5 10 11.5 13 15C16 18.5 19 18.5 22 15C24.5 12.2 26.5 12.2 28 14" />
          <path d="M4 21C7 17.5 10 17.5 13 21C16 24.5 19 24.5 22 21C24.5 18.2 26.5 18.2 28 20" strokeOpacity="0.7" />
        </svg>
      );

    case 'snow':
      return (
        <svg {...common}>
          <line x1="16" y1="5" x2="16" y2="27" />
          <line x1="5" y1="16" x2="27" y2="16" />
          <line x1="8.2" y1="8.2" x2="23.8" y2="23.8" />
          <line x1="23.8" y1="8.2" x2="8.2" y2="23.8" />
          <circle cx="16" cy="16" r="2.8" fill="currentColor" fillOpacity="0.28" />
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
          <rect x="12" y="5.5" width="8" height="12.5" rx="4" fill="currentColor" fillOpacity="0.22" />
          <path d="M8.5 15.5C8.5 19.6 11.8 22.5 16 22.5C20.2 22.5 23.5 19.6 23.5 15.5" />
          <line x1="16" y1="22.5" x2="16" y2="27" />
          <line x1="12" y1="27" x2="20" y2="27" />
        </svg>
      );

    case 'headphones':
      return (
        <svg {...common}>
          <path d="M6.5 18V15.5C6.5 10.2 10.8 6 16 6C21.2 6 25.5 10.2 25.5 15.5V18" />
          <rect x="5" y="17.5" width="4.5" height="8" rx="2" fill="currentColor" fillOpacity="0.24" />
          <rect x="22.5" y="17.5" width="4.5" height="8" rx="2" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'vinyl':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="16" r="6.5" strokeOpacity="0.5" strokeDasharray="4 4" />
          <circle cx="16" cy="16" r="2.6" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );

    case 'guitar':
      return (
        <svg {...common}>
          <path d="M24 6L17 13" />
          <circle cx="12" cy="19" r="6" fill="currentColor" fillOpacity="0.2" />
          <circle cx="16" cy="15" r="3.5" fill="currentColor" fillOpacity="0.2" />
          <line x1="22.5" y1="4.5" x2="26" y2="8" />
        </svg>
      );

    case 'piano':
      return (
        <svg {...common}>
          <rect x="5" y="9" width="22" height="15" rx="2" fill="currentColor" fillOpacity="0.12" />
          <line x1="10.5" y1="9" x2="10.5" y2="24" />
          <line x1="16" y1="9" x2="16" y2="24" />
          <line x1="21.5" y1="9" x2="21.5" y2="24" />
          <rect x="9" y="9" width="3" height="8.5" fill="currentColor" stroke="none" />
          <rect x="14.5" y="9" width="3" height="8.5" fill="currentColor" stroke="none" />
          <rect x="20" y="9" width="3" height="8.5" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'speed':
      return (
        <svg {...common}>
          <path d="M6 22A11 11 0 1 1 26 22" />
          <line x1="16" y1="19" x2="22.5" y2="11.5" />
          <circle cx="16" cy="19" r="2.2" fill="currentColor" stroke="none" />
          <line x1="4" y1="25.5" x2="28" y2="25.5" strokeDasharray="3 3" />
        </svg>
      );

    case 'plane':
      return (
        <svg {...common}>
          <path d="M27 6L18 26L14.5 17.5L6 14L27 6Z" fill="currentColor" fillOpacity="0.24" />
          <line x1="14.5" y1="17.5" x2="27" y2="6" />
        </svg>
      );

    case 'crosshair':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="9.5" />
          <circle cx="16" cy="16" r="2.4" fill="currentColor" stroke="none" />
          <line x1="16" y1="3.5" x2="16" y2="9" />
          <line x1="16" y1="23" x2="16" y2="28.5" />
          <line x1="3.5" y1="16" x2="9" y2="16" />
          <line x1="23" y1="16" x2="28.5" y2="16" />
        </svg>
      );

    case 'bomb':
      return (
        <svg {...common}>
          <circle cx="14.5" cy="18.5" r="8" fill="currentColor" fillOpacity="0.24" />
          <path d="M19.5 12.5L22 10C23.5 8.5 25.5 8.5 27 10" />
          <circle cx="26.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
          <line x1="23.5" y1="5" x2="24.5" y2="6.5" />
        </svg>
      );

    case 'trophy':
      return (
        <svg {...common}>
          <path d="M10 7H22V14C22 17.5 19.3 20 16 20C12.7 20 10 17.5 10 14V7Z" fill="currentColor" fillOpacity="0.24" />
          <path d="M10 9H6.5C6.5 13 8 15 10 15" />
          <path d="M22 9H25.5C25.5 13 24 15 22 15" />
          <line x1="16" y1="20" x2="16" y2="25" />
          <line x1="11" y1="25.5" x2="21" y2="25.5" />
        </svg>
      );

    case 'poison':
      return (
        <svg {...common}>
          <path d="M13 6H19V11L24.5 22C25.2 23.4 24.2 25.5 22.5 25.5H9.5C7.8 25.5 6.8 23.4 7.5 22L13 11V6Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="11.5" y1="6" x2="20.5" y2="6" />
          <circle cx="14.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="18.2" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'wine':
      return (
        <svg {...common}>
          <path d="M10.5 6H21.5L20.5 14C20.2 16.8 18.2 18.5 16 18.5C13.8 18.5 11.8 16.8 11.5 14L10.5 6Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="11.2" y1="12" x2="20.8" y2="12" strokeOpacity="0.65" />
          <line x1="16" y1="18.5" x2="16" y2="26" />
          <line x1="11.5" y1="26" x2="20.5" y2="26" />
        </svg>
      );

    case 'coffee':
      return (
        <svg {...common}>
          <path d="M7 13H21V20C21 23 18.8 25 15.8 25H12.2C9.2 25 7 23 7 20V13Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M21 14.5H23.5C25 14.5 26 15.6 26 17C26 18.4 25 19.5 23.5 19.5H21" />
          <path d="M11 9.5C11 7.5 12.5 7.5 12.5 5.5" />
          <path d="M16 9.5C16 7.5 17.5 7.5 17.5 5.5" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg {...common}>
          <path d="M16 15C13 9 6 7 5.5 12C5 16 10 17.5 14 17.5" fill="currentColor" fillOpacity="0.24" />
          <path d="M16 15C19 9 26 7 26.5 12C27 16 22 17.5 18 17.5" fill="currentColor" fillOpacity="0.24" />
          <path d="M14.5 18.5C10.5 19.5 8 23.5 11 25C13.5 26 15 22.5 16 20" fill="currentColor" fillOpacity="0.18" />
          <path d="M17.5 18.5C21.5 19.5 24 23.5 21 25C18.5 26 17 22.5 16 20" fill="currentColor" fillOpacity="0.18" />
          <line x1="16" y1="11" x2="16" y2="23" />
        </svg>
      );

    case 'snake':
      return (
        <svg {...common}>
          <path d="M22 7C17 6 12 8.5 12 12C12 15.5 21 15.5 21 19.5C21 23 16 25.5 9.5 25" />
          <circle cx="22.5" cy="7.5" r="2.3" fill="currentColor" fillOpacity="0.26" />
          <polyline points="25,6.5 27.5,5.5 26,8" />
        </svg>
      );

    case 'wolf':
      return (
        <svg {...common}>
          <polygon points="7,8 12,13 20,13 25,8 24,20 16,26.5 8,20" fill="currentColor" fillOpacity="0.2" />
          <line x1="11.5" y1="17" x2="13.8" y2="18.2" />
          <line x1="20.5" y1="17" x2="18.2" y2="18.2" />
          <polygon points="14.8,21.5 17.2,21.5 16,23.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'lion':
      return (
        <svg {...common}>
          <polygon points="16,5 22,8 26,14 24,21 16,27 8,21 6,14 10,8" fill="currentColor" fillOpacity="0.18" />
          <polygon points="11,13 21,13 19.5,21 16,23.5 12.5,21" fill="currentColor" fillOpacity="0.22" />
          <circle cx="13.5" cy="16.2" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="18.5" cy="16.2" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'dragon':
      return (
        <svg {...common}>
          <path d="M7 22C9 14 14 9 22 8L26 12L21 15L24 19L17 20C14 21 12 24 10 26" fill="currentColor" fillOpacity="0.22" />
          <path d="M12 12L9 7L15 9" />
          <circle cx="20.5" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'phoenix':
      return (
        <svg {...common}>
          <path d="M16 6L19 13L27 10L21 18L25 25L16 21L7 25L11 18L5 10L13 13L16 6Z" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );

    case 'vampire':
      return (
        <svg {...common}>
          <path d="M6 12C9 10 23 10 26 12" />
          <polygon points="10,12 12,21 14,12" fill="currentColor" fillOpacity="0.32" />
          <polygon points="18,12 20,21 22,12" fill="currentColor" fillOpacity="0.32" />
          <path d="M9 24C12 22 20 22 23 24" strokeOpacity="0.6" />
        </svg>
      );

    case 'spider':
      return (
        <svg {...common}>
          <circle cx="16" cy="13" r="3" fill="currentColor" fillOpacity="0.26" />
          <circle cx="16" cy="20" r="4.5" fill="currentColor" fillOpacity="0.26" />
          <path d="M12.5 13L6 9M12 16L5 16M12.5 19L6 23" />
          <path d="M19.5 13L26 9M20 16L27 16M19.5 19L26 23" />
        </svg>
      );

    case 'mask':
      return (
        <svg {...common}>
          <path d="M6.5 9C6.5 9 11 7 16 7C21 7 25.5 9 25.5 9V16.5C25.5 22 21 26 16 27C11 26 6.5 22 6.5 16.5V9Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M10.5 14.5L14 15.5L10.5 16.5Z" fill="currentColor" stroke="none" />
          <path d="M21.5 14.5L18 15.5L21.5 16.5Z" fill="currentColor" stroke="none" />
          <path d="M13 21.5C14.5 22.8 17.5 22.8 19 21.5" />
        </svg>
      );

    case 'mirror':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="8.5" ry="11.5" fill="currentColor" fillOpacity="0.16" />
          <line x1="11.5" y1="13" x2="17" y2="7.5" strokeOpacity="0.8" />
          <line x1="12.5" y1="18.5" x2="20" y2="11" strokeOpacity="0.6" />
        </svg>
      );

    case 'phone':
      return (
        <svg {...common}>
          <rect x="9.5" y="5" width="13" height="22" rx="2.5" fill="currentColor" fillOpacity="0.18" />
          <line x1="14" y1="8.2" x2="18" y2="8.2" />
          <circle cx="16" cy="23.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'dice':
      return (
        <svg {...common}>
          <rect x="6.5" y="6.5" width="19" height="19" rx="3.5" fill="currentColor" fillOpacity="0.2" />
          <circle cx="11.5" cy="11.5" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="20.5" cy="11.5" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="11.5" cy="20.5" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="20.5" cy="20.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'spade':
      return (
        <svg {...common}>
          <path d="M16 5C16 5 7 12.5 7 18C7 21 9.5 22.8 12.2 22.5C13.8 22.3 15 21.4 16 20C17 21.4 18.2 22.3 19.8 22.5C22.5 22.8 25 21 25 18C25 12.5 16 5 16 5Z" fill="currentColor" fillOpacity="0.26" />
          <path d="M16 20L13 27H19L16 20Z" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );

    case 'chess':
      return (
        <svg {...common}>
          <path d="M10 26H22L20.5 22H11.5L10 26Z" fill="currentColor" fillOpacity="0.24" />
          <path d="M12.5 22L14 14L10.5 11.5L13 7H19L21.5 11.5L18 14L19.5 22" fill="currentColor" fillOpacity="0.2" />
          <line x1="16" y1="4" x2="16" y2="7" />
          <line x1="14.2" y1="5.5" x2="17.8" y2="5.5" />
        </svg>
      );

    case 'shield':
      return (
        <svg {...common}>
          <path d="M16 5L25 8.5V15.5C25 21.5 21 25.5 16 27.5C11 25.5 7 21.5 7 15.5V8.5L16 5Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="16" y1="9.5" x2="16" y2="23" strokeOpacity="0.65" />
          <line x1="11" y1="15" x2="21" y2="15" strokeOpacity="0.65" />
        </svg>
      );

    case 'fist':
      return (
        <svg {...common}>
          <path d="M9 12.5V19C9 22.8 12 25.5 16 25.5C20 25.5 23 22.8 23 19V11.5C23 9.8 21.8 8.5 20 8.5H12C10.2 8.5 9 9.8 9 11.5V12.5Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="12.5" y1="8.5" x2="12.5" y2="14.5" />
          <line x1="16" y1="8.5" x2="16" y2="14.5" />
          <line x1="19.5" y1="8.5" x2="19.5" y2="14.5" />
          <path d="M9 16.5H17.5C18.8 16.5 19.5 17.5 19.5 18.8" />
        </svg>
      );

    case 'city':
      return (
        <svg {...common}>
          <rect x="5.5" y="14" width="6.5" height="12.5" fill="currentColor" fillOpacity="0.18" />
          <rect x="12" y="7" width="8" height="19.5" fill="currentColor" fillOpacity="0.24" />
          <rect x="20" y="12" width="6.5" height="14.5" fill="currentColor" fillOpacity="0.18" />
          <line x1="16" y1="4.5" x2="16" y2="7" />
        </svg>
      );

    case 'castle':
      return (
        <svg {...common}>
          <path d="M6 26V10H10V13H14V8H18V13H22V10H26V26H6Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M13.5 26V20.5C13.5 19 14.6 18 16 18C17.4 18 18.5 19 18.5 20.5V26" />
        </svg>
      );

    case 'mountain':
      return (
        <svg {...common}>
          <polygon points="4,25 13.5,8 23,25" fill="currentColor" fillOpacity="0.22" />
          <polygon points="15.5,25 22,13.5 28.5,25" fill="currentColor" fillOpacity="0.16" />
          <polyline points="10.5,13.5 13.5,15.5 16.5,13.5" />
        </svg>
      );

    case 'volcano':
      return (
        <svg {...common}>
          <polygon points="5,26 12,13 20,13 27,26" fill="currentColor" fillOpacity="0.22" />
          <path d="M13 13C13 9 10 8 10 6" />
          <path d="M16 12V6" />
          <path d="M19 13C19 9 22 8 22 6" />
        </svg>
      );

    case 'tornado':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="8" rx="10" ry="2.6" fill="currentColor" fillOpacity="0.18" />
          <line x1="8.5" y1="13" x2="23.5" y2="13" />
          <line x1="11" y1="17.5" x2="21" y2="17.5" />
          <line x1="13" y1="22" x2="18.5" y2="22" />
          <line x1="15" y1="26" x2="17.5" y2="26" />
        </svg>
      );

    case 'umbrella':
      return (
        <svg {...common}>
          <path d="M5 17C5 10.5 10 6 16 6C22 6 27 10.5 27 17H5Z" fill="currentColor" fillOpacity="0.22" />
          <path d="M16 17V24.5C16 26 17.2 27 18.5 27C19.8 27 21 26 21 24.5" />
        </svg>
      );

    case 'anchor':
      return (
        <svg {...common}>
          <circle cx="16" cy="8.5" r="2.5" />
          <line x1="16" y1="11" x2="16" y2="26" />
          <line x1="11" y1="14.5" x2="21" y2="14.5" />
          <path d="M7.5 19.5C7.5 23.5 11.3 26 16 26C20.7 26 24.5 23.5 24.5 19.5" />
        </svg>
      );

    case 'planet':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="7" fill="currentColor" fillOpacity="0.22" />
          <ellipse cx="16" cy="16" rx="13" ry="4.2" transform="rotate(-24 16 16)" />
        </svg>
      );

    case 'comet':
      return (
        <svg {...common}>
          <circle cx="21" cy="11" r="4.5" fill="currentColor" fillOpacity="0.26" />
          <line x1="16.5" y1="15.5" x2="6" y2="26" />
          <line x1="15" y1="11" x2="7.5" y2="18.5" strokeOpacity="0.65" />
          <line x1="21" y1="17" x2="13.5" y2="24.5" strokeOpacity="0.65" />
        </svg>
      );

    case 'atom':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="11.5" ry="4.6" transform="rotate(30 16 16)" />
          <ellipse cx="16" cy="16" rx="11.5" ry="4.6" transform="rotate(-30 16 16)" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'cyber':
      return (
        <svg {...common}>
          <rect x="8.5" y="8.5" width="15" height="15" rx="2" fill="currentColor" fillOpacity="0.18" />
          <rect x="12.5" y="12.5" width="7" height="7" fill="currentColor" fillOpacity="0.25" />
          <line x1="12" y1="4.5" x2="12" y2="8.5" />
          <line x1="20" y1="4.5" x2="20" y2="8.5" />
          <line x1="12" y1="23.5" x2="12" y2="27.5" />
          <line x1="20" y1="23.5" x2="20" y2="27.5" />
          <line x1="4.5" y1="12" x2="8.5" y2="12" />
          <line x1="4.5" y1="20" x2="8.5" y2="20" />
          <line x1="23.5" y1="12" x2="27.5" y2="12" />
          <line x1="23.5" y1="20" x2="27.5" y2="20" />
        </svg>
      );

    case 'book':
      return (
        <svg {...common}>
          <path d="M5 8C9 7 13 8 16 10C19 8 23 7 27 8V24C23 23 19 24 16 26C13 24 9 23 5 24V8Z" fill="currentColor" fillOpacity="0.18" />
          <line x1="16" y1="10" x2="16" y2="26" />
        </svg>
      );

    case 'feather':
      return (
        <svg {...common}>
          <path d="M25 6C17 7 11 13 9 22L20 19C24 15 26 11 25 6Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="6.5" y1="25.5" x2="22" y2="10" />
        </svg>
      );

    case 'ring':
      return (
        <svg {...common}>
          <circle cx="16" cy="18.5" r="7.5" />
          <polygon points="12.5,8.5 16,5 19.5,8.5 16,11.5" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );

    case 'compass':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="10.5" fill="currentColor" fillOpacity="0.14" />
          <polygon points="20.5,11.5 17.5,17.5 11.5,20.5 14.5,14.5" fill="currentColor" fillOpacity="0.32" />
        </svg>
      );

    case 'camera':
      return (
        <svg {...common}>
          <path d="M5.5 11.5H10L12 8.5H20L22 11.5H26.5V24H5.5V11.5Z" fill="currentColor" fillOpacity="0.2" />
          <circle cx="16" cy="17.5" r="4" />
          <circle cx="16" cy="17.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'drum':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="12" rx="10" ry="4" fill="currentColor" fillOpacity="0.18" />
          <path d="M6 12V21C6 23.2 10.5 25 16 25C21.5 25 26 23.2 26 21V12" />
          <line x1="8" y1="6" x2="15" y2="11.5" />
          <line x1="24" y1="6" x2="17" y2="11.5" />
        </svg>
      );

    case 'lantern':
      return (
        <svg {...common}>
          <path d="M12 8H20L22 14V22L19 25H13L10 22V14L12 8Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M13 8C13 5.8 14.3 4.5 16 4.5C17.7 4.5 19 5.8 19 8" />
          <line x1="16" y1="13" x2="16" y2="20" />
        </svg>
      );

    case 'candle':
      return (
        <svg {...common}>
          <rect x="12" y="14" width="8" height="12.5" rx="1" fill="currentColor" fillOpacity="0.2" />
          <path d="M16 5C17.8 7.5 18.5 9.2 18.5 10.5C18.5 11.9 17.4 13 16 13C14.6 13 13.5 11.9 13.5 10.5C13.5 9.2 14.2 7.5 16 5Z" fill="currentColor" fillOpacity="0.32" />
        </svg>
      );

    case 'train':
      return (
        <svg {...common}>
          <rect x="8.5" y="6" width="15" height="16" rx="3" fill="currentColor" fillOpacity="0.18" />
          <line x1="8.5" y1="14.5" x2="23.5" y2="14.5" />
          <circle cx="12.5" cy="18.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="19.5" cy="18.5" r="1.2" fill="currentColor" stroke="none" />
          <line x1="10.5" y1="22" x2="8" y2="27" />
          <line x1="21.5" y1="22" x2="24" y2="27" />
        </svg>
      );

    case 'blackhole':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="5" fill="currentColor" fillOpacity="0.45" />
          <ellipse cx="16" cy="16" rx="12.5" ry="4.2" transform="rotate(-18 16 16)" />
          <circle cx="16" cy="16" r="9.5" strokeDasharray="3 5" strokeOpacity="0.55" />
        </svg>
      );

    case 'crystal-ball':
      return (
        <svg {...common}>
          <circle cx="16" cy="14" r="8.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M12.5 11.5C13.5 9.5 15.5 8.8 17.5 9.2" strokeOpacity="0.7" />
          <path d="M10 25.5H22L20 22.2H12L10 25.5Z" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'bow':
      return (
        <svg {...common}>
          <path d="M9 7C17 9 20 14 20 16C20 18 17 23 9 25" />
          <line x1="9" y1="7" x2="9" y2="25" strokeOpacity="0.6" />
          <line x1="5" y1="16" x2="27" y2="16" />
          <polyline points="23,12.5 27,16 23,19.5" />
        </svg>
      );

    case 'axe':
      return (
        <svg {...common}>
          <line x1="8" y1="26" x2="22" y2="8" />
          <path d="M16 10C19.5 7 24 8 26 12.5C23 15.5 19.5 16 16.5 14" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'syringe':
      return (
        <svg {...common}>
          <line x1="6" y1="26" x2="11" y2="21" />
          <path d="M10 18L19 9L23 13L14 22L10 18Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="17" y1="7" x2="25" y2="15" />
          <line x1="21" y1="11" x2="25.5" y2="6.5" />
        </svg>
      );

    case 'cigarette':
      return (
        <svg {...common}>
          <rect x="4.5" y="19" width="21" height="4.5" rx="1" fill="currentColor" fillOpacity="0.18" />
          <line x1="10" y1="19" x2="10" y2="23.5" />
          <path d="M23 16C23 13.5 26 12.5 25.5 9.5" />
          <path d="M19.5 16C19.5 14 22 13 21.5 10.5" strokeOpacity="0.65" />
        </svg>
      );

    case 'radio':
      return (
        <svg {...common}>
          <rect x="5" y="12" width="22" height="14" rx="2" fill="currentColor" fillOpacity="0.16" />
          <line x1="9" y1="12" x2="22" y2="6" />
          <circle cx="11.5" cy="19" r="3" />
          <line x1="18" y1="17" x2="23.5" y2="17" />
          <line x1="18" y1="21" x2="23.5" y2="21" />
        </svg>
      );

    case 'tv':
      return (
        <svg {...common}>
          <rect x="5" y="10" width="22" height="16" rx="2.5" fill="currentColor" fillOpacity="0.16" />
          <polyline points="11,5.5 16,10 21,5.5" />
          <rect x="8" y="13" width="12" height="10" rx="1" strokeOpacity="0.65" />
          <circle cx="23.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="23.5" cy="19.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'paw':
      return (
        <svg {...common}>
          <path d="M10.5 21C10.5 17.5 13 15.5 16 15.5C19 15.5 21.5 17.5 21.5 21C21.5 23.5 19.2 25 16 25C12.8 25 10.5 23.5 10.5 21Z" fill="currentColor" fillOpacity="0.24" />
          <circle cx="8.5" cy="14" r="2" fill="currentColor" fillOpacity="0.24" />
          <circle cx="13.5" cy="10.5" r="2" fill="currentColor" fillOpacity="0.24" />
          <circle cx="18.5" cy="10.5" r="2" fill="currentColor" fillOpacity="0.24" />
          <circle cx="23.5" cy="14" r="2" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'raven':
      return (
        <svg {...common}>
          <path d="M5 18C9 11 14 8 20 8L27 11L21 13C20 18 16 23 9 25L12 19L5 18Z" fill="currentColor" fillOpacity="0.24" />
          <circle cx="19.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'owl':
      return (
        <svg {...common}>
          <path d="M9 10L12 12H20L23 10V18C23 22.5 20 26 16 26C12 26 9 22.5 9 18V10Z" fill="currentColor" fillOpacity="0.18" />
          <circle cx="13" cy="16" r="2.2" />
          <circle cx="19" cy="16" r="2.2" />
          <polygon points="15,19 17,19 16,21.5" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'shark':
      return (
        <svg {...common}>
          <path d="M5 24C9 17 13 9 19 6C17.5 13 18.5 18 24 24H5Z" fill="currentColor" fillOpacity="0.24" />
          <path d="M4 26.5C8 24.5 12 24.5 16 26.5C20 28.5 24 28.5 28 26.5" />
        </svg>
      );

    case 'scorpion':
      return (
        <svg {...common}>
          <path d="M16 24V15C16 11 19 8 23 8C25 8 26 10 24.5 11.5" />
          <path d="M12 16C9 15 7 12.5 8 9.5" />
          <path d="M12 20L7 22M12 23L8 26M20 20L25 22" />
          <ellipse cx="14.5" cy="19.5" rx="3" ry="5" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );

    case 'hand':
      return (
        <svg {...common}>
          <path d="M11 15V8.5C11 7.7 12.5 7.7 12.5 8.5V14M14 14V6.5C14 5.7 15.5 5.7 15.5 6.5V14M17 14V7.5C17 6.7 18.5 6.7 18.5 7.5V14M20 15V10C20 9.2 21.5 9.2 21.5 10V18.5C21.5 22.8 18.8 26 15 26C11.5 26 9 23.2 8 19.5L6.5 15.5C6.2 14.5 7.5 13.8 8.3 14.5L11 17" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );

    case 'brain':
      return (
        <svg {...common}>
          <path d="M15.5 8C11.5 8 8.5 10.5 8.5 14C7 15 6.5 17.5 8 19.5C8 22.5 10.8 24.5 14.5 24.5H15.5V8Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M16.5 8C20.5 8 23.5 10.5 23.5 14C25 15 25.5 17.5 24 19.5C24 22.5 21.2 24.5 17.5 24.5H16.5V8Z" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );

    case 'heart-fire':
      return (
        <svg {...common}>
          <path d="M16 26.5C16 26.5 6.5 20.5 6.5 13.8C6.5 10.5 9 8.2 12 8.2C13.8 8.2 15.2 9.2 16 10.6C16.8 9.2 18.2 8.2 20 8.2C23 8.2 25.5 10.5 25.5 13.8C25.5 20.5 16 26.5 16 26.5Z" fill="currentColor" fillOpacity="0.22" />
          <path d="M16 4L18.5 8.5L16 11L13.5 8.5L16 4Z" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );

    case 'thorn-crown':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="10.5" ry="5" />
          <line x1="9" y1="11.5" x2="6.5" y2="8.5" />
          <line x1="16" y1="11" x2="16" y2="7" />
          <line x1="23" y1="11.5" x2="25.5" y2="8.5" />
          <line x1="11" y1="20.5" x2="9" y2="24" />
          <line x1="21" y1="20.5" x2="23" y2="24" />
        </svg>
      );

    case 'scroll':
      return (
        <svg {...common}>
          <path d="M9 7H23C24.5 7 25.5 8 25.5 9.5C25.5 11 24.5 12 23 12H22V23C22 24.5 21 25.5 19.5 25.5H8.5C7 25.5 6 24.5 6 23C6 21.5 7 20.5 8.5 20.5H10V9.5C10 8 9 7 9 7Z" fill="currentColor" fillOpacity="0.16" />
          <line x1="13" y1="14" x2="19" y2="14" />
          <line x1="13" y1="18" x2="19" y2="18" />
        </svg>
      );

    case 'bridge':
      return (
        <svg {...common}>
          <line x1="4" y1="22" x2="28" y2="22" />
          <line x1="9.5" y1="9" x2="9.5" y2="26" />
          <line x1="22.5" y1="9" x2="22.5" y2="26" />
          <path d="M4 18C6.5 16 8.5 13 9.5 10C12 16 20 16 22.5 10C23.5 13 25.5 16 28 18" />
        </svg>
      );

    case 'lighthouse':
      return (
        <svg {...common}>
          <polygon points="12,26 13.5,11 18.5,11 20,26" fill="currentColor" fillOpacity="0.2" />
          <polygon points="13,11 16,6.5 19,11" fill="currentColor" fillOpacity="0.28" />
          <line x1="6" y1="8.5" x2="11" y2="9.5" />
          <line x1="26" y1="8.5" x2="21" y2="9.5" />
          <line x1="9" y1="26" x2="23" y2="26" />
        </svg>
      );

    case 'rocket-boost':
      return (
        <svg {...common}>
          <path d="M16 5C20 9 21 15 20 20H12C11 15 12 9 16 5Z" fill="currentColor" fillOpacity="0.22" />
          <path d="M12 17L8 21V24L12 21" />
          <path d="M20 17L24 21V24L20 21" />
          <path d="M14 23L16 27.5L18 23" />
        </svg>
      );

    case 'flag':
      return (
        <svg {...common}>
          <line x1="8" y1="6" x2="8" y2="27" />
          <path d="M8 7C12 5.5 16 9.5 24 7.5V17.5C16 19.5 12 15.5 8 17" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );

    case 'scythe':
      return (
        <svg {...common}>
          <line x1="9" y1="27" x2="21" y2="7" />
          <path d="M21 7C15 6.5 9.5 9.5 7 14C11.5 12 16 11.5 19.5 12.5" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'trident':
      return (
        <svg {...common}>
          <line x1="16" y1="5" x2="16" y2="27" />
          <path d="M9 8V13C9 16 12 17.5 16 17.5C20 17.5 23 16 23 13V8" />
          <polyline points="14,7.5 16,5 18,7.5" />
          <polyline points="7.5,10 9,7.5 10.5,10" />
          <polyline points="21.5,10 23,7.5 24.5,10" />
        </svg>
      );

    case 'katana':
      return (
        <svg {...common}>
          <path d="M26 5C21 10 15 16 11 20L13 22C17 18 23 12 26 5Z" fill="currentColor" fillOpacity="0.26" />
          <line x1="9.5" y1="18.5" x2="14.5" y2="23.5" />
          <line x1="11.5" y1="21.5" x2="6" y2="27" />
        </svg>
      );

    case 'shuriken':
      return (
        <svg {...common}>
          <polygon points="16,4 19,13 28,16 19,19 16,28 13,19 4,16 13,13" fill="currentColor" fillOpacity="0.22" />
          <circle cx="16" cy="16" r="2.3" />
        </svg>
      );

    case 'prism':
      return (
        <svg {...common}>
          <polygon points="16,6 27,25 5,25" fill="currentColor" fillOpacity="0.18" />
          <line x1="3" y1="17" x2="11" y2="15" />
          <line x1="21" y1="15" x2="29" y2="12" />
          <line x1="22" y1="17.5" x2="29" y2="18.5" />
        </svg>
      );

    case 'keyhole':
      return (
        <svg {...common}>
          <circle cx="16" cy="12" r="4.5" fill="currentColor" fillOpacity="0.24" />
          <path d="M13.5 15.8L11.5 26H20.5L18.5 15.8" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'fingerprint':
      return (
        <svg {...common}>
          <path d="M10 24C8.5 20 8.5 12 16 12C23.5 12 23.5 20 22 24" />
          <path d="M13 25C12 21 12 15.5 16 15.5C20 15.5 20 21 19 25" />
          <path d="M7.5 18C7 11.5 10.5 8 16 8C21.5 8 25 11.5 24.5 18" />
          <line x1="16" y1="19" x2="16" y2="25.5" />
        </svg>
      );

    case 'dna':
      return (
        <svg {...common}>
          <path d="M10 5C10 12 22 12 22 19C22 23 19 26 16 27" />
          <path d="M22 5C22 12 10 12 10 19C10 23 13 26 16 27" />
          <line x1="11.5" y1="9" x2="20.5" y2="9" />
          <line x1="11.5" y1="21" x2="20.5" y2="21" />
        </svg>
      );

    case 'satellite':
      return (
        <svg {...common}>
          <rect x="13" y="13" width="6" height="6" transform="rotate(45 16 16)" fill="currentColor" fillOpacity="0.24" />
          <rect x="5" y="7" width="6" height="4" transform="rotate(45 8 9)" />
          <rect x="21" y="21" width="6" height="4" transform="rotate(45 24 23)" />
          <path d="M21 9C23.5 11.5 23.5 14 23.5 14" />
        </svg>
      );

    case 'telescope':
      return (
        <svg {...common}>
          <path d="M6 16L24 8L26.5 13.5L8.5 20.5L6 16Z" fill="currentColor" fillOpacity="0.2" />
          <line x1="16" y1="17.5" x2="11" y2="27" />
          <line x1="16" y1="17.5" x2="21" y2="27" />
        </svg>
      );

    case 'maze':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="20" height="20" rx="1.5" />
          <polyline points="6,13 13,13 13,10 21,10 21,21 11,21 11,17 17,17" />
        </svg>
      );

    case 'bell':
      return (
        <svg {...common}>
          <path d="M16 6C11.8 6 9 9.2 9 13.5V19L6.5 22H25.5L23 19V13.5C23 9.2 20.2 6 16 6Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M13.5 24.5C14.2 26 17.8 26 18.5 24.5" />
        </svg>
      );

    case 'ticket':
      return (
        <svg {...common}>
          <path d="M5 10H27V14C25.5 14 24.5 14.9 24.5 16C24.5 17.1 25.5 18 27 18V22H5V18C6.5 18 7.5 17.1 7.5 16C7.5 14.9 6.5 14 5 14V10Z" fill="currentColor" fillOpacity="0.18" />
          <line x1="12" y1="10" x2="12" y2="22" strokeDasharray="2 2" />
        </svg>
      );

    case 'cassette':
      return (
        <svg {...common}>
          <rect x="4.5" y="9" width="23" height="15" rx="2" fill="currentColor" fillOpacity="0.16" />
          <circle cx="11.5" cy="16.5" r="2.4" />
          <circle cx="20.5" cy="16.5" r="2.4" />
          <line x1="11.5" y1="14.1" x2="20.5" y2="14.1" />
        </svg>
      );

    case 'polaroid':
      return (
        <svg {...common}>
          <rect x="6.5" y="5.5" width="19" height="21" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <rect x="9" y="8" width="14" height="12" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );

    case 'stormcloud':
      return (
        <svg {...common}>
          <path d="M9 19H23C25.5 19 27 17.3 27 15C27 12.8 25.2 11 23 11C22.4 7.8 19.6 6 16.5 6C13 6 10.5 8.5 10.2 11.5C7.5 11.8 5.5 13.8 5.5 16.2C5.5 18 7 19 9 19Z" fill="currentColor" fillOpacity="0.2" />
          <polyline points="17,19 14,24 17.5,24 15,28" />
        </svg>
      );

    case 'desert':
      return (
        <svg {...common}>
          <circle cx="22.5" cy="9.5" r="3" fill="currentColor" fillOpacity="0.26" />
          <path d="M4 24C9 17 14 17 19 22C22 19 25 19 28 24H4Z" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );

    case 'chalice':
      return (
        <svg {...common}>
          <path d="M9 6H23V11C23 15 20 18 16 18C12 18 9 15 9 11V6Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="16" y1="18" x2="16" y2="25.5" />
          <line x1="11" y1="25.5" x2="21" y2="25.5" />
        </svg>
      );

    case 'aura':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="4" fill="currentColor" fillOpacity="0.32" />
          <circle cx="16" cy="16" r="8" strokeDasharray="3 4" />
          <circle cx="16" cy="16" r="12" strokeOpacity="0.55" />
        </svg>
      );

    case 'helm':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="7.5" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" fillOpacity="0.28" />
          <line x1="16" y1="5" x2="16" y2="27" />
          <line x1="5" y1="16" x2="27" y2="16" />
          <line x1="8.2" y1="8.2" x2="23.8" y2="23.8" />
          <line x1="23.8" y1="8.2" x2="8.2" y2="23.8" />
        </svg>
      );

    case 'lotus':
      return (
        <svg {...common}>
          <path d="M16 7C19 11 19.5 16 16 21C12.5 16 13 11 16 7Z" fill="currentColor" fillOpacity="0.24" />
          <path d="M16 21C11 20 7.5 16.5 7 12.5C10.5 13 13.5 15.5 16 21Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 21C21 20 24.5 16.5 25 12.5C21.5 13 18.5 15.5 16 21Z" fill="currentColor" fillOpacity="0.16" />
          <line x1="7" y1="24" x2="25" y2="24" />
        </svg>
      );

    case 'comet-ring':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="8.5" fill="currentColor" fillOpacity="0.22" />
          <circle cx="19" cy="14" r="6.5" fill="#000000" stroke="none" fillOpacity="0.65" />
          <circle cx="16" cy="16" r="11.5" strokeDasharray="2 5" strokeOpacity="0.6" />
        </svg>
      );

    case 'claw':
      return (
        <svg {...common}>
          <path d="M7 23C10 15 15 10 21 6" />
          <path d="M11 26C14 18 19 13 25 9" />
          <path d="M16 27C19 21 22 17 27 14" />
        </svg>
      );

    case 'portal':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="6" ry="11.5" fill="currentColor" fillOpacity="0.16" />
          <ellipse cx="16" cy="16" rx="10" ry="11.5" strokeDasharray="3 4" strokeOpacity="0.65" />
        </svg>
      );

    case 'nebula':
      return (
        <svg {...common}>
          <circle cx="13" cy="14" r="6" fill="currentColor" fillOpacity="0.16" />
          <circle cx="19" cy="18" r="5.5" fill="currentColor" fillOpacity="0.14" />
          <circle cx="16" cy="16" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="8" cy="9" r="1" fill="currentColor" stroke="none" />
          <circle cx="24" cy="10" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'cathedral':
      return (
        <svg {...common}>
          <path d="M8 26V14C8 9.5 16 5 16 5C16 5 24 9.5 24 14V26H8Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M12.5 26V17.5C12.5 15 16 12.5 16 12.5C16 12.5 19.5 15 19.5 17.5V26" />
          <line x1="16" y1="5" x2="16" y2="26" strokeOpacity="0.55" />
        </svg>
      );

    case 'monolith':
      return (
        <svg {...common}>
          <polygon points="11.5,5 20.5,5 22,27 10,27" fill="currentColor" fillOpacity="0.22" />
          <line x1="16" y1="5" x2="16" y2="27" strokeOpacity="0.45" />
          <line x1="5" y1="27" x2="27" y2="27" />
        </svg>
      );

    case 'eclipse-corona':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="7.5" fill="currentColor" fillOpacity="0.3" />
          <circle cx="16" cy="16" r="11.5" strokeDasharray="4 4" />
          <line x1="3" y1="16" x2="29" y2="16" strokeOpacity="0.55" />
        </svg>
      );

    case 'stained-glass':
      return (
        <svg {...common}>
          <polygon points="16,4 27,16 16,28 5,16" fill="currentColor" fillOpacity="0.16" />
          <line x1="16" y1="4" x2="16" y2="28" />
          <line x1="5" y1="16" x2="27" y2="16" />
          <circle cx="16" cy="16" r="4.5" />
        </svg>
      );

    case 'angel-sword':
      return (
        <svg {...common}>
          <line x1="16" y1="5" x2="16" y2="27" />
          <path d="M9 12C12 10 20 10 23 12" />
          <path d="M6 16C9 14 12 14.5 16 17C20 14.5 23 14 26 16" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );

    case 'skull-rose':
      return (
        <svg {...common}>
          <circle cx="16" cy="14" r="7" fill="currentColor" fillOpacity="0.16" />
          <circle cx="13.5" cy="13.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="18.5" cy="13.5" r="1.4" fill="currentColor" stroke="none" />
          <path d="M12 24C14 21.5 18 21.5 20 24" />
          <circle cx="16" cy="24.5" r="2.2" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'wolf-moon':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="10.5" fill="currentColor" fillOpacity="0.1" />
          <path d="M10 23L13 15L16 17L20 12L22 23" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'lantern-sky':
      return (
        <svg {...common}>
          <path d="M11 8H21L23 18L19 22H13L9 18L11 8Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="14" y1="25" x2="14" y2="27.5" />
          <line x1="18" y1="24" x2="18" y2="27" />
        </svg>
      );

    case 'flame-ring':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="9.5" />
          <path d="M16 9C18 12.5 20.5 14 20.5 17C20.5 19.6 18.5 21.5 16 21.5C13.5 21.5 11.5 19.6 11.5 17C11.5 14 14 12.5 16 9Z" fill="currentColor" fillOpacity="0.26" />
        </svg>
      );

    case 'key-heart':
      return (
        <svg {...common}>
          <path d="M16 15.5C16 15.5 10.5 12 10.5 8.8C10.5 6.8 12.2 5.5 13.8 5.5C14.9 5.5 15.6 6.2 16 7C16.4 6.2 17.1 5.5 18.2 5.5C19.8 5.5 21.5 6.8 21.5 8.8C21.5 12 16 15.5 16 15.5Z" fill="currentColor" fillOpacity="0.22" />
          <line x1="16" y1="15.5" x2="16" y2="27" />
          <line x1="16" y1="22" x2="20" y2="22" />
          <line x1="16" y1="25" x2="19.2" y2="25" />
        </svg>
      );

    case 'clock-melt':
      return (
        <svg {...common}>
          <path d="M7 13C7 8 11 5.5 16 5.5C21 5.5 25 8 25 13C25 18 22 20 21 24C20 27 12 27 11 23C10 19 7 18 7 13Z" fill="currentColor" fillOpacity="0.16" />
          <polyline points="16,9.5 16,15 20,17.5" />
        </svg>
      );

    case 'prism-star':
      return (
        <svg {...common}>
          <polygon points="16,4 19,12.5 28,16 19,19.5 16,28 13,19.5 4,16 13,12.5" fill="currentColor" fillOpacity="0.22" />
          <circle cx="16" cy="16" r="3" />
        </svg>
      );

    case 'ocean-deep':
      return (
        <svg {...common}>
          <path d="M4 11C8 8 12 8 16 11C20 14 24 14 28 11" />
          <path d="M4 17C8 14 12 14 16 17C20 20 24 20 28 17" />
          <path d="M4 23C8 20 12 20 16 23C20 26 24 26 28 23" />
        </svg>
      );

    case 'crystal-shard':
      return (
        <svg {...common}>
          <polygon points="16,4 22,12 19,27 13,27 10,12" fill="currentColor" fillOpacity="0.22" />
          <line x1="16" y1="4" x2="16" y2="27" strokeOpacity="0.55" />
        </svg>
      );

    case 'aurora-crest':
      return (
        <svg {...common}>
          <path d="M4 20C9 10 15 24 20 12C23 7 26 10 28 14" />
          <path d="M4 25C9 15 15 29 20 17C23 12 26 15 28 19" strokeOpacity="0.55" />
        </svg>
      );

    case 'eye-tear':
      return (
        <svg {...common}>
          <path d="M4 13C8 7.5 24 7.5 28 13C24 18.5 8 18.5 4 13Z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="16" cy="13" r="3.2" />
          <path d="M16 19.5C16 19.5 13 23 13 25C13 26.6 14.3 28 16 28C17.7 28 19 26.6 19 25C19 23 16 19.5 16 19.5Z" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );

    case 'crown-glow':
      return (
        <svg {...common}>
          <path d="M6 23L8 12L13 17L16 9L19 17L24 12L26 23H6Z" fill="currentColor" fillOpacity="0.24" />
          <line x1="16" y1="4" x2="16" y2="6.5" />
          <line x1="7" y1="7" x2="9" y2="9" />
          <line x1="25" y1="7" x2="23" y2="9" />
        </svg>
      );

    case 'chess-queen':
      return (
        <svg {...common}>
          <path d="M8 25H24L22 21H10L8 25Z" fill="currentColor" fillOpacity="0.24" />
          <path d="M10 21L7 10L12.5 14L16 7L19.5 14L25 10L22 21" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );

    case 'feather-fall':
      return (
        <svg {...common}>
          <path d="M23 6C16 8 11 14 9 22C15 21 21 16 23 6Z" fill="currentColor" fillOpacity="0.22" />
          <path d="M9 22L6 27" />
        </svg>
      );

    case 'vinyl-wave':
      return (
        <svg {...common}>
          <circle cx="13" cy="16" r="8" fill="currentColor" fillOpacity="0.16" />
          <circle cx="13" cy="16" r="2.2" />
          <path d="M23 11C25.5 13 25.5 19 23 21" />
          <path d="M26 8.5C29.5 12 29.5 20 26 23.5" strokeOpacity="0.6" />
        </svg>
      );

    case 'heartbeat-ecg':
      return (
        <svg {...common}>
          <polyline points="3,17 9,17 12,10 15.5,24 19,13 22,17 29,17" />
        </svg>
      );

    case 'hourglass-wing':
      return (
        <svg {...common}>
          <path d="M12 7H20L16 16L20 25H12L16 16L12 7Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M4 11C7 11 9.5 13 11 15.5" />
          <path d="M28 11C25 11 22.5 13 21 15.5" />
        </svg>
      );

    case 'horizon-sun':
      return (
        <svg {...common}>
          <line x1="4" y1="21" x2="28" y2="21" />
          <path d="M9 21A7 7 0 0 1 23 21" fill="currentColor" fillOpacity="0.24" />
          <line x1="16" y1="7" x2="16" y2="11" />
          <line x1="8" y1="11" x2="10.5" y2="13.5" />
          <line x1="24" y1="11" x2="21.5" y2="13.5" />
        </svg>
      );
  }
};
