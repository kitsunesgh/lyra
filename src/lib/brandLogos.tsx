import React from 'react';

export type BrandLogoId =
  | 'brand-mercedes'
  | 'brand-bmw'
  | 'brand-audi'
  | 'brand-porsche'
  | 'brand-ferrari'
  | 'brand-lambo'
  | 'brand-tesla'
  | 'brand-rolls'
  | 'brand-bentley'
  | 'brand-bugatti'
  | 'brand-mclaren'
  | 'brand-maserati'
  | 'brand-mustang'
  | 'brand-chevy'
  | 'brand-dodge'
  | 'brand-vw'
  | 'brand-toyota'
  | 'brand-honda'
  | 'brand-nike'
  | 'brand-adidas'
  | 'brand-gucci'
  | 'brand-lv'
  | 'brand-chanel'
  | 'brand-dior'
  | 'brand-prada'
  | 'brand-balenciaga'
  | 'brand-versace'
  | 'brand-ysl'
  | 'brand-fendi'
  | 'brand-supreme'
  | 'brand-chrome'
  | 'brand-jordan'
  | 'brand-rolex'
  | 'brand-ap'
  | 'brand-patek'
  | 'brand-cartier'
  | 'brand-omega'
  | 'brand-apple'
  | 'brand-spotify'
  | 'brand-youtube'
  | 'brand-playstation'
  | 'brand-redbull'
  | 'brand-hennessy'
  | 'brand-starbucks'
  | 'brand-crypto'
  | 'brand-nasa'
  | 'brand-f1'
  | 'brand-turkiye';

export interface BrandRule {
  id: BrandLogoId;
  label: string;
  exact: string[];
  stems?: string[];
}

export const BRAND_RULES: BrandRule[] = [
  // Automotive & Supercars (18)
  { id: 'brand-mercedes', label: 'MERCEDES-BENZ', exact: ['mercedes', 'benz', 'amg', 'maybach', 'gwagon', 'g-wagon', 'merso', 'cls', 'sclass', 'brabus'], stems: ['mercedes', 'maybach', 'brabus'] },
  { id: 'brand-bmw', label: 'BMW', exact: ['bmw', 'bimmer', 'beemer', 'm3', 'm4', 'm5', 'm8', 'e30', 'e36', 'e46', 'f30'], stems: ['bimmer'] },
  { id: 'brand-audi', label: 'AUDI', exact: ['audi', 'rs6', 'rs7', 'r8', 'quattro', 'rs3', 'sline'], stems: ['quattro'] },
  { id: 'brand-porsche', label: 'PORSCHE', exact: ['porsche', '911', 'gt3', 'gt2', 'taycan', 'cayenne', 'panamera', 'carrera', 'boxster'], stems: ['porsche', 'carrera'] },
  { id: 'brand-ferrari', label: 'FERRARI', exact: ['ferrari', 'rari', 'scuderia', 'laferrari', 'enzo', '488', 'sf90', 'f40'], stems: ['ferrari'] },
  { id: 'brand-lambo', label: 'LAMBORGHINI', exact: ['lamborghini', 'lambo', 'aventador', 'huracan', 'urus', 'gallardo', 'murcielago'], stems: ['lamborghini', 'aventador', 'huracan'] },
  { id: 'brand-tesla', label: 'TESLA', exact: ['tesla', 'cybertruck', 'autopilot'], stems: ['tesla', 'cybertruck'] },
  { id: 'brand-rolls', label: 'ROLLS-ROYCE', exact: ['rolls', 'royce', 'cullinan', 'wraith', 'rolls-royce'], stems: ['cullinan'] },
  { id: 'brand-bentley', label: 'BENTLEY', exact: ['bentley', 'bentayga', 'mulsanne'], stems: ['bentley'] },
  { id: 'brand-bugatti', label: 'BUGATTI', exact: ['bugatti', 'chiron', 'veyron', 'bolide'], stems: ['bugatti', 'chiron'] },
  { id: 'brand-mclaren', label: 'MCLAREN', exact: ['mclaren', '720s', 'senna', 'p1'], stems: ['mclaren'] },
  { id: 'brand-maserati', label: 'MASERATI', exact: ['maserati', 'ghibli', 'mc20', 'levante'], stems: ['maserati'] },
  { id: 'brand-mustang', label: 'MUSTANG', exact: ['mustang', 'shelby', 'gt500', 'ford'], stems: ['mustang', 'shelby'] },
  { id: 'brand-chevy', label: 'CHEVROLET', exact: ['corvette', 'camaro', 'chevy', 'chevrolet', 'impala', 'cadillac', 'escalade'], stems: ['corvette', 'camaro', 'cadillac', 'escalade'] },
  { id: 'brand-dodge', label: 'DODGE SRT', exact: ['hellcat', 'challenger', 'charger', 'dodge', 'srt', 'viper'], stems: ['hellcat', 'challenger'] },
  { id: 'brand-vw', label: 'VOLKSWAGEN', exact: ['volkswagen', 'passat', 'vw', 'gti', 'scirocco'], stems: ['volkswagen', 'passat'] },
  { id: 'brand-toyota', label: 'JDM / SUPRA', exact: ['toyota', 'supra', 'gtr', 'skyline', 'nissan', 'lexus', 'subaru', 'jdm'], stems: ['supra', 'skyline', 'lexus'] },
  { id: 'brand-honda', label: 'HONDA / MOTO', exact: ['honda', 'civic', 'nsx', 'ducati', 'kawasaki', 'yamaha', 'harley'], stems: ['ducati', 'kawasaki', 'yamaha', 'harley'] },

  // Luxury Fashion & Streetwear (14)
  { id: 'brand-nike', label: 'NIKE', exact: ['nike', 'airforce', 'airmax', 'swoosh', 'dunks', 'tn'], stems: ['nike', 'airforce'] },
  { id: 'brand-adidas', label: 'ADIDAS', exact: ['adidas', 'yeezy', 'yeezys', 'superstar', 'samba'], stems: ['adidas', 'yeezy'] },
  { id: 'brand-gucci', label: 'GUCCI', exact: ['gucci'], stems: ['gucci'] },
  { id: 'brand-lv', label: 'LOUIS VUITTON', exact: ['louis', 'vuitton', 'lv'], stems: ['vuitton'] },
  { id: 'brand-chanel', label: 'CHANEL', exact: ['chanel'], stems: ['chanel'] },
  { id: 'brand-dior', label: 'DIOR', exact: ['dior', 'sauvage'], stems: ['dior'] },
  { id: 'brand-prada', label: 'PRADA', exact: ['prada'], stems: ['prada'] },
  { id: 'brand-balenciaga', label: 'BALENCIAGA', exact: ['balenciaga', 'balenci'], stems: ['balenci'] },
  { id: 'brand-versace', label: 'VERSACE', exact: ['versace', 'medusa'], stems: ['versace'] },
  { id: 'brand-ysl', label: 'SAINT LAURENT', exact: ['ysl', 'laurent'], stems: ['laurent'] },
  { id: 'brand-fendi', label: 'FENDI', exact: ['fendi'], stems: ['fendi'] },
  { id: 'brand-supreme', label: 'STREETWEAR', exact: ['supreme', 'bape', 'offwhite', 'off-white', 'stussy', 'palace', 'burberry', 'moncler', 'amiri'], stems: ['supreme', 'burberry', 'moncler', 'amiri'] },
  { id: 'brand-chrome', label: 'CHROME HEARTS', exact: ['chromehearts', 'rickowens', 'vetements', 'alyx', 'givenchy', 'valentino', 'hermes', 'birkin'], stems: ['givenchy', 'valentino', 'hermes', 'birkin'] },
  { id: 'brand-jordan', label: 'JORDAN', exact: ['jordan', 'jordans', 'jumpman', 'kobe', 'nba'], stems: ['jordan'] },

  // Luxury Watches & Jewelry (5)
  { id: 'brand-rolex', label: 'ROLEX', exact: ['rolex', 'rollie', 'datejust', 'daytona', 'submariner'], stems: ['rolex', 'rollie', 'daytona'] },
  { id: 'brand-ap', label: 'AUDEMARS PIGUET', exact: ['audemars', 'piguet', 'ap', 'royaloak'], stems: ['audemars', 'piguet'] },
  { id: 'brand-patek', label: 'PATEK PHILIPPE', exact: ['patek', 'philippe', 'nautilus', 'richardmille'], stems: ['patek'] },
  { id: 'brand-cartier', label: 'CARTIER', exact: ['cartier', 'tiffany', 'bvlgari', 'bulgari', 'vancleef'], stems: ['cartier', 'tiffany', 'bulgari'] },
  { id: 'brand-omega', label: 'OMEGA / HUB', exact: ['omega', 'hublot', 'casio', 'gshock', 'tagheuer'], stems: ['hublot', 'casio'] },

  // Tech, Culture, Drinks & Icons (11)
  { id: 'brand-apple', label: 'APPLE', exact: ['iphone', 'macbook', 'airpods', 'apple', 'facetime', 'icloud', 'ipad'], stems: ['iphone', 'macbook', 'airpods', 'facetime'] },
  { id: 'brand-spotify', label: 'SPOTIFY', exact: ['spotify'], stems: ['spotify'] },
  { id: 'brand-youtube', label: 'STREAM', exact: ['youtube', 'netflix', 'twitch', 'tiktok', 'instagram', 'insta'], stems: ['youtube', 'netflix', 'tiktok', 'instagram'] },
  { id: 'brand-playstation', label: 'PLAYSTATION', exact: ['playstation', 'ps5', 'ps4', 'xbox', 'nintendo', 'gta', 'fifa'], stems: ['playstation', 'nintendo'] },
  { id: 'brand-redbull', label: 'RED BULL', exact: ['redbull'], stems: ['redbull'] },
  { id: 'brand-hennessy', label: 'RESERVE', exact: ['hennessy', 'henny', 'patron', 'moet', 'absolut', 'chivas', 'belvedere', 'domperignon', 'bacardi', 'tequila'], stems: ['hennessy', 'chivas', 'tequila'] },
  { id: 'brand-starbucks', label: 'COFFEE HOUSE', exact: ['starbucks', 'nespresso'], stems: ['starbucks'] },
  { id: 'brand-crypto', label: 'FINANCE', exact: ['visa', 'mastercard', 'amex', 'bitcoin', 'btc', 'ethereum', 'crypto', 'kripto'], stems: ['bitcoin', 'kripto', 'mastercard'] },
  { id: 'brand-nasa', label: 'NASA', exact: ['nasa', 'spacex', 'apollo'], stems: ['spacex'] },
  { id: 'brand-f1', label: 'FORMULA 1', exact: ['f1', 'formula', 'grandprix', 'verstappen', 'hamilton'], stems: ['formula'] },
  { id: 'brand-turkiye', label: 'TÜRKİYE', exact: ['türkiye', 'turkiye', 'vatan', 'ayyıldız', 'anadolu'], stems: ['türkiye', 'vatan', 'ayyıldız', 'anadolu'] },
];

export function isBrandMotif(id: string): id is BrandLogoId {
  return id.startsWith('brand-');
}

interface BrandLogoSvgProps {
  id: BrandLogoId;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

/**
 * 48 crisp, minimal monochrome vector brand & model emblems designed to sit cleanly
 * inside dark/light kinetic typography without clashing colors or messy bitmaps.
 */
export const BrandLogoSvg: React.FC<BrandLogoSvgProps> = ({
  id,
  size = 42,
  className = '',
  strokeWidth = 1.85,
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
    className: `lyra-motif-svg is-brand-logo ${className}`,
    'aria-hidden': true,
  };

  switch (id) {
    case 'brand-mercedes':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11.5" />
          <line x1="16" y1="4.8" x2="16" y2="16" />
          <line x1="16" y1="16" x2="6.3" y2="21.6" />
          <line x1="16" y1="16" x2="25.7" y2="21.6" />
          <circle cx="16" cy="16" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'brand-bmw':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11.5" />
          <circle cx="16" cy="16" r="7.5" />
          <line x1="16" y1="8.5" x2="16" y2="23.5" />
          <line x1="8.5" y1="16" x2="23.5" y2="16" />
          <path d="M16 16V8.5A7.5 7.5 0 0 1 23.5 16H16Z" fill="currentColor" fillOpacity="0.35" stroke="none" />
          <path d="M16 16V23.5A7.5 7.5 0 0 1 8.5 16H16Z" fill="currentColor" fillOpacity="0.35" stroke="none" />
        </svg>
      );

    case 'brand-audi':
      return (
        <svg {...common}>
          <circle cx="7.5" cy="16" r="4.2" />
          <circle cx="13.2" cy="16" r="4.2" />
          <circle cx="18.8" cy="16" r="4.2" />
          <circle cx="24.5" cy="16" r="4.2" />
        </svg>
      );

    case 'brand-porsche':
      return (
        <svg {...common}>
          <path d="M8 6H24V16C24 21.5 20.5 25.5 16 27.5C11.5 25.5 8 21.5 8 16V6Z" fill="currentColor" fillOpacity="0.16" />
          <line x1="8" y1="10.5" x2="24" y2="10.5" />
          <line x1="16" y1="10.5" x2="16" y2="27" />
          <line x1="8.5" y1="17.5" x2="23.5" y2="17.5" />
        </svg>
      );

    case 'brand-ferrari':
      return (
        <svg {...common}>
          <path d="M9 5.5H23V16.5C23 21.8 19.8 25.5 16 27.5C12.2 25.5 9 21.8 9 16.5V5.5Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M14 22L15 16L13 13.5L16.5 10.5L19 13L17.5 16.5L19.5 21.5" />
          <line x1="9.5" y1="8.5" x2="22.5" y2="8.5" />
        </svg>
      );

    case 'brand-lambo':
      return (
        <svg {...common}>
          <polygon points="8,6 24,6 25,18 16,27.5 7,18" fill="currentColor" fillOpacity="0.18" />
          <path d="M11 15L14 13L18 14L21 12M13 18.5L16 16.5L19.5 19" />
          <path d="M10.5 12C11.5 10.5 13 10.5 14 11.5" />
        </svg>
      );

    case 'brand-tesla':
      return (
        <svg {...common}>
          <path d="M5.5 9.5C10.5 7.5 21.5 7.5 26.5 9.5" />
          <path d="M7 12.5C11 11 14 11 16 13.5C18 11 21 11 25 12.5" />
          <path d="M13 12.5L16 26.5L19 12.5" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );

    case 'brand-rolls':
      return (
        <svg {...common}>
          <rect x="7" y="5.5" width="18" height="21" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M11 21V11H15.5C17 11 17.5 12 17.5 13.2C17.5 14.4 16.8 15.2 15.5 15.4L17.8 21" />
          <path d="M15.5 21V11H20C21.5 11 22 12 22 13.2C22 14.4 21.2 15.2 20 15.4L22.2 21" strokeOpacity="0.7" />
        </svg>
      );

    case 'brand-bentley':
      return (
        <svg {...common}>
          <path d="M3.5 13L11.5 13M4.5 16L11.5 16M6.5 19L12 19" />
          <path d="M28.5 13L20.5 13M27.5 16L20.5 16M25.5 19L20 19" />
          <ellipse cx="16" cy="16" rx="4.5" ry="5.5" fill="currentColor" fillOpacity="0.2" />
          <text x="16" y="18.8" textAnchor="middle" fill="currentColor" stroke="none" fontSize="8" fontWeight="700" fontFamily="serif">B</text>
        </svg>
      );

    case 'brand-bugatti':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="12" ry="7.5" fill="currentColor" fillOpacity="0.18" />
          <text x="16" y="19" textAnchor="middle" fill="currentColor" stroke="none" fontSize="8.5" fontWeight="700" letterSpacing="1" fontFamily="serif">EB</text>
        </svg>
      );

    case 'brand-mclaren':
      return (
        <svg {...common}>
          <path d="M6 21C11 13 21 9 27 11C22 15 17 17.5 12.5 21.5C15 17 19 14.5 23 13C17 13.5 11 16.5 6 21Z" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );

    case 'brand-maserati':
      return (
        <svg {...common}>
          <line x1="16" y1="5.5" x2="16" y2="26.5" />
          <path d="M9.5 9V14C9.5 17 12.5 18.5 16 18.5C19.5 18.5 22.5 17 22.5 14V9" />
          <line x1="11.5" y1="22.5" x2="20.5" y2="22.5" />
        </svg>
      );

    case 'brand-mustang':
      return (
        <svg {...common}>
          <path d="M5 19L11 14L17 14L23 11L27 13L23 16L25 22L20 18L13 19L9 23L10 18L5 19Z" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'brand-chevy':
      return (
        <svg {...common}>
          <polygon points="4,13 12,13 12,10.5 20,10.5 20,13 28,13 26.5,19 20,19 20,21.5 12,21.5 12,19 5.5,19" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );

    case 'brand-dodge':
      return (
        <svg {...common}>
          <polygon points="7,24 14,8 18,8 11,24" fill="currentColor" fillOpacity="0.28" />
          <polygon points="15,24 22,8 26,8 19,24" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );

    case 'brand-vw':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <polyline points="11.5,8.5 16,16.5 20.5,8.5" />
          <polyline points="8.5,12.5 13,23 16,17.5 19,23 23.5,12.5" />
        </svg>
      );

    case 'brand-toyota':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="12" ry="8" />
          <ellipse cx="16" cy="16" rx="3.4" ry="7.8" />
          <ellipse cx="16" cy="12" rx="7.6" ry="2.8" />
        </svg>
      );

    case 'brand-honda':
      return (
        <svg {...common}>
          <rect x="6.5" y="7" width="19" height="18" rx="4" fill="currentColor" fillOpacity="0.14" />
          <path d="M11 10.5L12 21.5M21 10.5L20 21.5M11.5 16.5H20.5" />
        </svg>
      );

    case 'brand-nike':
      return (
        <svg {...common}>
          <path d="M8.5 12C5 16.5 5 21 9.5 22C13 22.8 18 20.2 27.5 12.5C19 16.2 13.5 17.5 11.2 16.8C9.2 16.2 8.8 14.2 8.5 12Z" fill="currentColor" fillOpacity="0.32" />
        </svg>
      );

    case 'brand-adidas':
      return (
        <svg {...common}>
          <polygon points="6,23 9.5,23 12.5,18 9,18" fill="currentColor" fillOpacity="0.28" />
          <polygon points="12.5,23 16,23 20.5,14 17,14" fill="currentColor" fillOpacity="0.28" />
          <polygon points="19,23 22.5,23 28.5,10 25,10" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );

    case 'brand-gucci':
      return (
        <svg {...common}>
          <path d="M16.5 11.5A5.5 5.5 0 1 0 16.5 20.5H13.5" />
          <path d="M15.5 20.5A5.5 5.5 0 1 0 15.5 11.5H18.5" />
        </svg>
      );

    case 'brand-lv':
      return (
        <svg {...common}>
          <polyline points="9,8.5 9,23.5 18.5,23.5" />
          <polyline points="14,8.5 19.5,23.5 25,8.5" />
        </svg>
      );

    case 'brand-chanel':
      return (
        <svg {...common}>
          <path d="M17.5 10.5A6.2 6.2 0 1 0 17.5 21.5" />
          <path d="M14.5 21.5A6.2 6.2 0 1 0 14.5 10.5" />
        </svg>
      );

    case 'brand-dior':
      return (
        <svg {...common}>
          <rect x="4" y="10" width="24" height="12" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <text x="16" y="18.8" textAnchor="middle" fill="currentColor" stroke="none" fontSize="8" fontWeight="700" letterSpacing="1.6" fontFamily="serif">DIOR</text>
        </svg>
      );

    case 'brand-prada':
      return (
        <svg {...common}>
          <polygon points="4.5,9 27.5,9 16,25.5" fill="currentColor" fillOpacity="0.18" />
          <line x1="9.5" y1="12.5" x2="22.5" y2="12.5" strokeOpacity="0.6" />
        </svg>
      );

    case 'brand-balenciaga':
      return (
        <svg {...common}>
          <path d="M15 9H10.5V23H15C17.2 23 18.2 21.6 18.2 19.8C18.2 18 17 16.5 15 16C17 15.5 18 14.2 18 12.5C18 10.5 16.8 9 15 9Z" />
          <path d="M17 9H21.5V23H17C14.8 23 13.8 21.6 13.8 19.8C13.8 18 15 16.5 17 16C15 15.5 14 14.2 14 12.5C14 10.5 15.2 9 17 9Z" strokeOpacity="0.7" />
        </svg>
      );

    case 'brand-versace':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <circle cx="16" cy="16" r="6.5" strokeDasharray="3 3" />
          <circle cx="16" cy="16" r="2.6" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );

    case 'brand-ysl':
      return (
        <svg {...common}>
          <polyline points="11.5,6.5 16,12 20.5,6.5" />
          <line x1="16" y1="12" x2="16" y2="17" />
          <path d="M19 15.5C19 14 13 14 13 16.5C13 19 19 18.5 19 21C19 23 13 23 13 21.5" />
          <polyline points="13.5,20 13.5,26.5 20.5,26.5" />
        </svg>
      );

    case 'brand-fendi':
      return (
        <svg {...common}>
          <polyline points="9,24 9,8 19,8" />
          <line x1="9" y1="15" x2="16" y2="15" />
          <polyline points="23,8 23,24 13,24" />
          <line x1="23" y1="17" x2="16" y2="17" />
        </svg>
      );

    case 'brand-supreme':
      return (
        <svg {...common}>
          <rect x="4" y="10.5" width="24" height="11" rx="1" fill="currentColor" fillOpacity="0.22" />
          <line x1="8" y1="16" x2="24" y2="16" strokeDasharray="4 3" />
        </svg>
      );

    case 'brand-chrome':
      return (
        <svg {...common}>
          <path d="M16 4L18.5 13.5L28 16L18.5 18.5L16 28L13.5 18.5L4 16L13.5 13.5L16 4Z" fill="currentColor" fillOpacity="0.2" />
          <circle cx="16" cy="16" r="3" />
        </svg>
      );

    case 'brand-jordan':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="10.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M9 11C13 14 13 18 9 21" />
          <path d="M23 11C19 14 19 18 23 21" />
          <line x1="16" y1="5.5" x2="16" y2="26.5" />
          <line x1="5.5" y1="16" x2="26.5" y2="16" />
        </svg>
      );

    case 'brand-rolex':
      return (
        <svg {...common}>
          <path d="M6.5 23L5.5 12L10.5 17.5L12.5 9.5L16 17L19.5 9.5L21.5 17.5L26.5 12L25.5 23H6.5Z" fill="currentColor" fillOpacity="0.22" />
          <ellipse cx="16" cy="24.5" rx="9.5" ry="2" />
          <circle cx="5.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="12.5" cy="8" r="1" fill="currentColor" stroke="none" />
          <circle cx="16" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="19.5" cy="8" r="1" fill="currentColor" stroke="none" />
          <circle cx="26.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'brand-ap':
      return (
        <svg {...common}>
          <polygon points="11,5.5 21,5.5 26.5,11 26.5,21 21,26.5 11,26.5 5.5,21 5.5,11" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="16" r="5.5" />
          <polyline points="16,12.5 16,16 19,17.5" />
        </svg>
      );

    case 'brand-patek':
      return (
        <svg {...common}>
          <path d="M16 5V27M5 16H27" />
          <circle cx="16" cy="7.5" r="2.2" fill="currentColor" fillOpacity="0.24" />
          <circle cx="16" cy="24.5" r="2.2" fill="currentColor" fillOpacity="0.24" />
          <circle cx="7.5" cy="16" r="2.2" fill="currentColor" fillOpacity="0.24" />
          <circle cx="24.5" cy="16" r="2.2" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );

    case 'brand-cartier':
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="11" ry="7.5" />
          <circle cx="10.5" cy="16" r="2.2" />
          <circle cx="21.5" cy="16" r="2.2" />
          <line x1="9" y1="16" x2="12" y2="16" />
          <line x1="20" y1="16" x2="23" y2="16" />
        </svg>
      );

    case 'brand-omega':
      return (
        <svg {...common}>
          <path d="M7 24H12.5L11.5 21C8.8 19.5 7.5 16.8 7.5 14C7.5 9.6 11.3 6.5 16 6.5C20.7 6.5 24.5 9.6 24.5 14C24.5 16.8 23.2 19.5 20.5 21L19.5 24H25" />
        </svg>
      );

    case 'brand-apple':
      return (
        <svg {...common}>
          <path d="M19.5 10.5C17.8 10.5 16.8 11.5 16 11.5C15.2 11.5 14 10.5 12.2 10.5C9.2 10.5 7 13.5 7 17.5C7 22 10 26.5 12.8 26.5C14.2 26.5 15 25.6 16 25.6C17 25.6 17.8 26.5 19.2 26.5C21.5 26.5 23.8 23.5 24.5 20.5C22 19.5 21.2 16 23.8 14.2C22.8 11.8 21.2 10.5 19.5 10.5Z" fill="currentColor" fillOpacity="0.22" />
          <path d="M16 9.5C16 7 17.8 5.2 20 5C20 7.2 18.2 9.2 16 9.5Z" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );

    case 'brand-spotify':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" fill="currentColor" fillOpacity="0.14" />
          <path d="M9.5 12.5C14 11 19 11.5 22.8 13.5" />
          <path d="M10.5 16.2C14.2 15 18.2 15.4 21.5 17.2" />
          <path d="M11.8 19.8C14.6 19 17.6 19.3 20 20.6" />
        </svg>
      );

    case 'brand-youtube':
      return (
        <svg {...common}>
          <rect x="4.5" y="8.5" width="23" height="15" rx="4" fill="currentColor" fillOpacity="0.16" />
          <polygon points="13.5,12.5 21,16 13.5,19.5" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );

    case 'brand-playstation':
      return (
        <svg {...common}>
          <polygon points="10.5,7 14,13 7,13" />
          <circle cx="21.5" cy="10" r="3" />
          <line x1="7.5" y1="19" x2="13.5" y2="25" />
          <line x1="13.5" y1="19" x2="7.5" y2="25" />
          <rect x="18.5" y="19" width="6" height="6" />
        </svg>
      );

    case 'brand-redbull':
      return (
        <svg {...common}>
          <circle cx="16" cy="13.5" r="5" fill="currentColor" fillOpacity="0.22" />
          <path d="M5 20L11 16L14 19L10 22" />
          <path d="M27 20L21 16L18 19L22 22" />
        </svg>
      );

    case 'brand-hennessy':
      return (
        <svg {...common}>
          <path d="M13 6H19V11L23 15.5V26H9V15.5L13 11V6Z" fill="currentColor" fillOpacity="0.18" />
          <line x1="9" y1="18" x2="23" y2="18" />
          <line x1="12" y1="6" x2="20" y2="6" />
        </svg>
      );

    case 'brand-starbucks':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" fill="currentColor" fillOpacity="0.14" />
          <path d="M16 9L18 14L23 14.5L19 18L20.5 23L16 20L11.5 23L13 18L9 14.5L14 14L16 9Z" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );

    case 'brand-crypto':
      return (
        <svg {...common}>
          <polygon points="16,4.5 25,16 16,27.5 7,16" fill="currentColor" fillOpacity="0.18" />
          <polyline points="7,16 16,20 25,16" />
          <line x1="16" y1="4.5" x2="16" y2="27.5" strokeOpacity="0.5" />
        </svg>
      );

    case 'brand-nasa':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="10" fill="currentColor" fillOpacity="0.14" />
          <path d="M7 22L16 8L21 20" />
          <path d="M6 19C12 16 21 13 27 11" />
        </svg>
      );

    case 'brand-f1':
      return (
        <svg {...common}>
          <path d="M4 21L13 11H26" />
          <path d="M10 21L16 15H24" />
          <line x1="21" y1="21" x2="27" y2="15" />
        </svg>
      );

    case 'brand-turkiye':
      return (
        <svg {...common}>
          <path d="M18 22.5A7.5 7.5 0 1 1 18 9.5A5.8 5.8 0 1 0 18 22.5Z" fill="currentColor" fillOpacity="0.28" />
          <polygon points="22.5,12.5 23.6,15 26.2,15 24.1,16.5 24.9,19 22.5,17.5 20.1,19 20.9,16.5 18.8,15 21.4,15" fill="currentColor" stroke="none" />
        </svg>
      );
  }
};
