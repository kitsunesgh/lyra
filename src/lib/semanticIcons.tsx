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
  | 'lightning'
  | 'diamond'
  | 'skull'
  | 'halo'
  | 'wings'
  | 'moon'
  | 'star'
  | 'sun'
  | 'lock'
  | 'rose'
  | 'rain'
  | 'wave'
  | 'money'
  | 'music'
  | 'speed'
  | 'crosshair'
  | 'trophy'
  | 'poison';

export interface WordMotifMatch {
  wordIndex: number;
  motif: SemanticMotifId;
  label: string;
}

interface MotifRule {
  motif: SemanticMotifId;
  label: string;
  patterns: RegExp[];
}

/**
 * Rich bilingual (English + Turkish) semantic lexicon mapping lyrics
 * to bespoke editorial vector icons (crowns, glocks, horns, eyes, flames, etc.).
 */
const MOTIF_RULES: MotifRule[] = [
  {
    motif: 'crown',
    label: 'ROYAL',
    patterns: [
      /^(king|kings|queen|queens|crown|crowned|throne|royal|royalty|emperor|prince|princess|boss|lord|reign|kral|kraliçe|taç|taht|padişah|sultan)$/,
    ],
  },
  {
    motif: 'glock',
    label: 'ARMED',
    patterns: [
      /^(glock|glocks|gun|guns|pistol|trigger|bullet|bullets|shoot|shooting|shot|shots|choppa|draco|uzi|rifle|ammo|revolver|bang|silah|tabanca|kurşun|tetik|mermi)$/,
    ],
  },
  {
    motif: 'horns',
    label: 'REBEL',
    patterns: [
      /^(bitch|bitches|b\*tch|devil|demon|demons|satan|hell|savage|wicked|evil|sin|sins|sinner|villain|monster|beast|psycho|toxic|şeytan|cehennem|iblis|kötü|vahşi|asi)$/,
    ],
  },
  {
    motif: 'blade',
    label: 'BLADE',
    patterns: [
      /^(knife|knives|blade|blades|dagger|sword|cut|cuts|slash|scar|scars|bleed|bleeding|blood|bıçak|kılıç|hançer|yara|kan|kes)$/,
    ],
  },
  {
    motif: 'eye',
    label: 'VISION',
    patterns: [
      /^(eye|eyes|watch|watching|look|looking|see|seen|saw|stare|vision|blind|sight|gaze|göz|gözler|gözlerin|bak|bakış|gör)$/,
    ],
  },
  {
    motif: 'clock',
    label: 'CHRONO',
    patterns: [
      /^(time|clock|clocks|hour|hours|minute|second|seconds|midnight|forever|wait|waiting|pendulum|tick|tock|zaman|saat|dakika|gece|yarısı|sonsuz)$/,
    ],
  },
  {
    motif: 'broken-heart',
    label: 'SHATTER',
    patterns: [
      /^(heartbreak|heartbroken|broken|shatter|shattered|tear|tears|cry|crying|wept|pain|ache|hurt|alone|lonely|kırık|gözyaşı|ağla|acı|yalnız|ayrılık)$/,
    ],
  },
  {
    motif: 'heart',
    label: 'HEART',
    patterns: [
      /^(love|lover|loved|loving|heart|hearts|kiss|kisses|baby|darling|desire|soul|feel|feeling|aşk|aşkım|kalp|kalbim|sevgi|sevda|seviyorum|öp)$/,
    ],
  },
  {
    motif: 'flame',
    label: 'IGNITE',
    patterns: [
      /^(fire|flame|flames|burn|burning|burnt|blaze|inferno|hot|heat|smoke|smoking|ash|ashes|ignite|spark|ateş|alev|yan|yanıyor|yangın|duman|kül)$/,
    ],
  },
  {
    motif: 'lightning',
    label: 'SURGE',
    patterns: [
      /^(lightning|thunder|electric|electricity|shock|voltage|static|spark|surge|energy|power|storm|şimşek|yıldırım|elektrik|enerji|güç|fırtına)$/,
    ],
  },
  {
    motif: 'diamond',
    label: 'ICE',
    patterns: [
      /^(diamond|diamonds|ice|icy|iced|crystal|jewel|gem|vvs|chain|chains|bling|shine|shining|elmas|pırlanta|mücevher|parla|kristal)$/,
    ],
  },
  {
    motif: 'money',
    label: 'GOLD',
    patterns: [
      /^(money|cash|rich|wealth|dollar|dollars|band|bands|rack|racks|million|billion|gold|golden|paid|bank|para|altın|zengin|milyon)$/,
    ],
  },
  {
    motif: 'skull',
    label: 'VOID',
    patterns: [
      /^(die|dead|death|dying|kill|killer|killed|skull|grave|ghost|ghosts|drown|drowning|funeral|void|öl|ölüm|ölmek|mezar|hayalet|boğul|karanlık)$/,
    ],
  },
  {
    motif: 'halo',
    label: 'DIVINE',
    patterns: [
      /^(angel|angels|halo|heaven|heavenly|god|holy|saint|pray|prayer|bless|blessed|peace|melek|cennet|dua|huzur|kutsal)$/,
    ],
  },
  {
    motif: 'wings',
    label: 'FLIGHT',
    patterns: [
      /^(wing|wings|fly|flying|flight|soar|sky|clouds|escape|free|freedom|bird|kanat|kanatlar|uç|uçmak|gökyüzü|bulut|özgür)$/,
    ],
  },
  {
    motif: 'moon',
    label: 'NOCTURNE',
    patterns: [
      /^(moon|moonlight|lunar|night|nights|dark|darkness|shadow|shadows|eclipse|dream|dreams|sleep|ay|ayışığı|geceler|gölge|rüya|uyku)$/,
    ],
  },
  {
    motif: 'star',
    label: 'STELLAR',
    patterns: [
      /^(star|stars|galaxy|cosmic|cosmos|universe|constellation|glow|glowing|afterglow|yıldız|yıldızlar|evren|galaksi)$/,
    ],
  },
  {
    motif: 'sun',
    label: 'SOLAR',
    patterns: [
      /^(sun|sunlight|sunrise|sunset|morning|dawn|light|lights|bright|horizon|day|güneş|sabah|şafak|ışık|ufuk)$/,
    ],
  },
  {
    motif: 'lock',
    label: 'LOCKED',
    patterns: [
      /^(lock|locked|headlock|trap|trapped|cage|caged|prison|maze|secret|secrets|bound|kilit|kilitli|tuzak|kafes|labirent|sır)$/,
    ],
  },
  {
    motif: 'rose',
    label: 'BLOOM',
    patterns: [
      /^(rose|roses|flower|flowers|petal|petals|bloom|thorn|thorns|garden|gül|çiçek|diken|bahçe)$/,
    ],
  },
  {
    motif: 'rain',
    label: 'RAIN',
    patterns: [
      /^(rain|raining|rainy|drop|drops|pour|pouring|drizzle|wet|yağmur|damla|ıslak)$/,
    ],
  },
  {
    motif: 'wave',
    label: 'TIDE',
    patterns: [
      /^(wave|waves|ocean|sea|water|tide|river|flow|flowing|drift|drifting|sink|swim|dalga|okyanus|deniz|su|akış)$/,
    ],
  },
  {
    motif: 'music',
    label: 'SONIC',
    patterns: [
      /^(music|song|sound|sounds|noise|bass|bassline|beat|beats|rhythm|tempo|melody|sing|singing|voice|echo|echoes|frequency|pulse|record|disc|müzik|şarkı|ses|ritim|yankı)$/,
    ],
  },
  {
    motif: 'speed',
    label: 'DRIVE',
    patterns: [
      /^(car|cars|drive|driving|fast|speed|overdrive|race|racing|ride|riding|highway|road|wheel|engine|turbo|araba|hız|yol|sür)$/,
    ],
  },
  {
    motif: 'crosshair',
    label: 'TARGET',
    patterns: [
      /^(target|aim|aiming|focus|hunter|hunt|strike|hit|kick|fight|war|battle|hedef|savaş|vuruş)$/,
    ],
  },
  {
    motif: 'trophy',
    label: 'VICTORY',
    patterns: [
      /^(win|winning|winner|won|victory|champion|champ|first|number|goat|legend|kazan|zafer|şampiyon|efsane)$/,
    ],
  },
  {
    motif: 'poison',
    label: 'VENOM',
    patterns: [
      /^(poison|venom|drug|drugs|pill|pills|potion|drunk|wine|bottle|high|uranium|radioactive|zehir|ilaç|şarap|sarhoş)$/,
    ],
  },
];

function cleanWord(word: string): string {
  return word
    .toLowerCase()
    .replace(/^[^a-z0-9\u00C0-\u024F*]+|[^a-z0-9\u00C0-\u024F*]+$/g, '');
}

/**
 * Finds all semantic icon matches inside a lyric line's words (capped to 2 cleanest
 * distinct motifs per line so typography stays crisp and editorial, never cluttered).
 */
export function findLineMotifs(words: WordSegment[]): WordMotifMatch[] {
  const matches: WordMotifMatch[] = [];
  const usedMotifs = new Set<SemanticMotifId>();

  words.forEach((word, wordIndex) => {
    if (matches.length >= 2) return;
    const cleaned = cleanWord(word.text);
    if (!cleaned || cleaned.length < 2) return;

    for (const rule of MOTIF_RULES) {
      if (usedMotifs.has(rule.motif)) continue;
      if (rule.patterns.some((re) => re.test(cleaned))) {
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
 * Handcrafted high-contrast editorial SVG icons designed specifically for
 * dark/light kinetic lyric edits (crisp strokes, razor silhouettes, glow-ready).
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

    case 'lightning':
      return (
        <svg {...common}>
          <polygon
            points="18.5,4 8.5,17.5 15.5,17.5 13.5,28 23.5,14.5 16.5,14.5"
            fill="currentColor"
            fillOpacity="0.22"
          />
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
          <path
            d="M8 16C8 10.8 11.5 7 16 7C20.5 7 24 10.8 24 16C24 18.8 22.6 20.8 20.8 22V25.5H11.2V22C9.4 20.8 8 18.8 8 16Z"
            fill="currentColor"
            fillOpacity="0.12"
          />
          <circle cx="12.8" cy="16" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="19.2" cy="16" r="1.8" fill="currentColor" stroke="none" />
          <line x1="14" y1="22.5" x2="14" y2="25.5" />
          <line x1="18" y1="22.5" x2="18" y2="25.5" />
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
          <path
            d="M21.5 22.5C15.8 22.5 11.2 17.9 11.2 12.2C11.2 9.4 12.3 6.9 14.1 5C9.4 5.9 5.8 10 5.8 15C5.8 20.6 10.4 25.2 16 25.2C19.8 25.2 23.1 23.1 24.8 20C23.8 21.6 22.7 22.5 21.5 22.5Z"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <circle cx="22.5" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'star':
      return (
        <svg {...common}>
          <path
            d="M16 4L18.8 13.2L28 16L18.8 18.8L16 28L13.2 18.8L4 16L13.2 13.2L16 4Z"
            fill="currentColor"
            fillOpacity="0.2"
          />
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

    case 'speed':
      return (
        <svg {...common}>
          <path d="M6 22A11 11 0 1 1 26 22" />
          <line x1="16" y1="19" x2="22.5" y2="11.5" />
          <circle cx="16" cy="19" r="2" fill="currentColor" stroke="none" />
          <line x1="4" y1="25.5" x2="28" y2="25.5" strokeDasharray="3 3" />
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
  }
};
