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
  | 'velvet-tape'
  | 'cathedral-horizon'
  | 'orbital-monolith'
  | 'eclipse-glass'
  | 'phantom-pulse'
  | 'solitude-drift'
  | 'golden-cadence';

export type AspectMode = 'full' | '16:9' | '4:3';

export type CameraLens = 'close' | 'standard' | 'wide' | 'distant';

export type TransitionPace = 'dreamy' | 'balanced' | 'snappy';

export type PlaybackSource = 'demo' | 'spotify' | 'search';

export interface WordSegment {
  text: string;
  startRatio: number;
  endRatio: number;
  isConnector: boolean;
  isBacking?: boolean;
}

export interface LyricLine {
  id: string;
  timeMs: number;
  endTimeMs: number;
  text: string;
  words: WordSegment[];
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
  energy: number;
  wordsPerSec: number;
  motionSpeed: number;
  driftScale: number;
  attackWindow: number;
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
  cameraLens: CameraLens;
  transitionPace: TransitionPace;
  fontScale: number;        // 0.7 .. 1.3
  scanlines: boolean;
  grain: boolean;
  chromatic: boolean;
  bloom: number;            // 0.3 .. 1.7
  motionIntensity: number;  // 0.3 .. 1.6
  ambientOpacity: number;   // 0.2 .. 1.5
  wordIcons: boolean;
  ambientMotion: boolean;
  backingEchoes: boolean;
  autoCycle: boolean;
  ambientGlow: boolean;
  syncOffsetMs: number;     // -3000 .. 3000
  cleanMode: boolean;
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
    tagline: '19 high-energy motion languages blended seamlessly with Steadicam & crossfades',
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
  {
    id: 'cathedral-horizon',
    name: 'Cathedral',
    shortName: 'Cathedral',
    hotkey: 'Q',
    tagline: 'Distant ultra-wide horizon perspective, god-rays & monumental reflection',
    defaultAspect: '16:9',
    accent: '#e0e7ff',
  },
  {
    id: 'orbital-monolith',
    name: 'Monolith',
    shortName: 'Monolith',
    hotkey: 'W',
    tagline: 'Far deep-space wide-angle monolith, orbital arcs & vast negative space',
    defaultAspect: '16:9',
    accent: '#94a3b8',
  },
  {
    id: 'eclipse-glass',
    name: 'Eclipse Glass',
    shortName: 'Prism',
    hotkey: 'E',
    tagline: 'Liquid refractive prism lens, spectral caustics & gossamer silk blur',
    defaultAspect: '16:9',
    accent: '#c084fc',
  },
  {
    id: 'phantom-pulse',
    name: 'Phantom Pulse',
    shortName: 'Phantom',
    hotkey: 'R',
    tagline: 'Concentric water-ripple vocal echoes & bioluminescent horizon pulse',
    defaultAspect: '16:9',
    accent: '#5eead4',
  },
  {
    id: 'solitude-drift',
    name: 'Solitude',
    shortName: 'Solitude',
    hotkey: 'T',
    tagline: 'Dedicated slow-ballad moonlight drift with fading memory trace',
    defaultAspect: '16:9',
    accent: '#c4b5fd',
  },
  {
    id: 'golden-cadence',
    name: 'Golden Cadence',
    shortName: 'Cadence',
    hotkey: 'Y',
    tagline: 'Mid-tempo champagne dusk groove with live vocal cadence needle',
    defaultAspect: '16:9',
    accent: '#eab36c',
  },
];

export interface ActiveLyricContext {
  track: TrackInfo;
  lines: LyricLine[];
  activeIndex: number;
  currentLine: LyricLine | null;
  prevLine: LyricLine | null;
  nextLine: LyricLine | null;
  lineProgress: number;
  progressMs: number;
  isPlaying: boolean;
  beatEnergy: number;
  spectrum: number[];
  tempo: TempoProfile;
  settings: VisualSettings;
}
