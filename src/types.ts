export type ThemeId =
  | 'kinetic-mix'
  | 'crt-spatial'
  | 'glow-overlay'
  | 'ghost-serif'
  | 'white-studio'
  | 'luminance-reveal'
  | 'obsidian-eclipse'
  | 'crimson-noir'
  | 'blueprint-brutal'
  | 'velvet-tape';

export type AspectMode = 'full' | '16:9' | '4:3';

export type PlaybackSource = 'demo' | 'spotify' | 'search';

export interface WordSegment {
  text: string;
  startRatio: number; // 0..1 within active line
  endRatio: number;   // 0..1 within active line
  isConnector: boolean;
  /** True when this word sits inside parentheses like "(keep breathing)" or "(yeah)" */
  isBacking?: boolean;
}

export interface LyricLine {
  id: string;
  timeMs: number;
  endTimeMs: number;
  text: string;
  words: WordSegment[];
  /** True when the entire line is wrapped in parentheses as a backing vocal / whisper */
  isPureBacking?: boolean;
}

export interface TrackInfo {
  id: string;
  name: string;
  artist: string;
  album: string;
  albumArt: string;
  durationMs: number;
  bpm?: number;
  externalUrl?: string;
}

export type TempoPhase = 'calm' | 'building' | 'drop' | 'steady';

export interface TempoProfile {
  bpm: number;
  vibe: 'slow' | 'groove' | 'hype';
  energy: number;       // 0.15 .. 1
  wordsPerSec: number;
  motionSpeed: number;  // 0.65 .. 1.45
  driftScale: number;   // 0.72 .. 1.4
  attackWindow: number; // 0.1 .. 0.28
  /** Detects slow-to-fast rock/chorus crescendos: 0 = steady, 0.3..1 = surging/dropping */
  surge: number;
  phase: TempoPhase;
}

export type LyricStatus = 'idle' | 'loading' | 'synced' | 'plain' | 'instrumental' | 'not-found';

export interface LyricBundle {
  status: LyricStatus;
  lines: LyricLine[];
  provider: string;
}

export interface VisualSettings {
  theme: ThemeId;
  aspect: AspectMode;
  scanlines: boolean;
  grain: boolean;
  chromatic: boolean;
  bloom: number;           // 0.3 .. 1.7
  motionIntensity: number; // 0.3 .. 1.6
  wordIcons: boolean;      // semantic floating icons above words
  ambientMotion: boolean;  // subtle animated thematic backdrops behind lyrics
  ambientGlow: boolean;
  syncOffsetMs: number;    // -3000 .. 3000
  cleanMode: boolean;      // hide all HUD for OBS/screen capture
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  shortName: string;
  hotkey: string;
  tagline: string;
  defaultAspect: AspectMode;
  accent: string;
  isLight?: boolean;
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'kinetic-mix',
    name: 'Kinetic Mix',
    shortName: 'Mix Flow',
    hotkey: '1',
    tagline: '12 high-energy motion languages blended seamlessly with Steadicam & crossfades',
    defaultAspect: '16:9',
    accent: '#e2e8f0',
  },
  {
    id: 'crt-spatial',
    name: 'CRT Spatial',
    shortName: 'CRT 3D',
    hotkey: '2',
    tagline: 'Collision-free 3D spatial grid, CRT scanlines & RGB fringing',
    defaultAspect: '16:9',
    accent: '#9ee8ff',
  },
  {
    id: 'glow-overlay',
    name: 'Glow Overlay',
    shortName: 'Overlay',
    hotkey: '3',
    tagline: 'Pure black screen-blend geometric sans with bloom pop-in',
    defaultAspect: '16:9',
    accent: '#ffffff',
  },
  {
    id: 'ghost-serif',
    name: 'Ghost Serif',
    shortName: 'Ghost',
    hotkey: '4',
    tagline: 'Distressed condensed serif over massive scaled echo',
    defaultAspect: '4:3',
    accent: '#a1a1aa',
  },
  {
    id: 'white-studio',
    name: 'White Studio',
    shortName: 'CD Studio',
    hotkey: '5',
    tagline: 'Inverted white canvas, spinning CD artwork & spectrum',
    defaultAspect: '4:3',
    accent: '#18181b',
    isLight: true,
  },
  {
    id: 'luminance-reveal',
    name: 'Luminance',
    shortName: 'Reveal',
    hotkey: '6',
    tagline: 'Editorial serif with per-letter radiant cadence sweep',
    defaultAspect: '16:9',
    accent: '#f4f4f5',
  },
  {
    id: 'obsidian-eclipse',
    name: 'Obsidian',
    shortName: 'Obsidian',
    hotkey: '7',
    tagline: 'Dark platinum astrolabe HUD, beat font swaps & semantic emblems',
    defaultAspect: '4:3',
    accent: '#cbd5e1',
  },
  {
    id: 'crimson-noir',
    name: 'Crimson Noir',
    shortName: 'Crimson',
    hotkey: '8',
    tagline: 'Velvet blood-red laser horizon, white-hot serif & crimson bloom',
    defaultAspect: '16:9',
    accent: '#ff2e43',
  },
  {
    id: 'blueprint-brutal',
    name: 'Blueprint',
    shortName: 'Blueprint',
    hotkey: '9',
    tagline: 'Swiss schematic grid, animated crop brackets & live coordinates',
    defaultAspect: '16:9',
    accent: '#38bdf8',
  },
  {
    id: 'velvet-tape',
    name: 'Velvet Tape',
    shortName: '35mm Tape',
    hotkey: '0',
    tagline: '35mm analog cinema letterbox, 24fps timecode & warm halation serif',
    defaultAspect: '16:9',
    accent: '#fb923c',
  },
];

export interface ActiveLyricContext {
  track: TrackInfo;
  lines: LyricLine[];
  activeIndex: number;
  currentLine: LyricLine | null;
  prevLine: LyricLine | null;
  nextLine: LyricLine | null;
  lineProgress: number; // 0..1 within current line
  progressMs: number;
  isPlaying: boolean;
  beatEnergy: number;   // 0..1 rhythmic pulse
  spectrum: number[];   // 24 frequency-like bars 0..1
  tempo: TempoProfile;
  settings: VisualSettings;
}
