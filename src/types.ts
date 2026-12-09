export type ThemeId =
  | 'kinetic-mix'
  | 'crt-spatial'
  | 'glow-overlay'
  | 'ghost-serif'
  | 'white-studio'
  | 'luminance-reveal'
  | 'obsidian-eclipse';

export type AspectMode = 'full' | '16:9' | '4:3';

export type PlaybackSource = 'demo' | 'spotify' | 'search';

export interface WordSegment {
  text: string;
  startRatio: number; // 0..1 within active line
  endRatio: number;   // 0..1 within active line
  isConnector: boolean;
}

export interface LyricLine {
  id: string;
  timeMs: number;
  endTimeMs: number;
  text: string;
  words: WordSegment[];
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

export interface TempoProfile {
  bpm: number;
  vibe: 'slow' | 'groove' | 'hype';
  energy: number;       // 0.15 .. 1
  wordsPerSec: number;
  motionSpeed: number;  // 0.68 .. 1.32
  driftScale: number;   // 0.72 .. 1.3
  attackWindow: number; // 0.12 .. 0.28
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
    tagline: 'Seamless motion-only blend of all modes with Steadicam & crossfade',
    defaultAspect: '16:9',
    accent: '#e2e8f0',
  },
  {
    id: 'crt-spatial',
    name: 'CRT Spatial',
    shortName: 'CRT 3D',
    hotkey: '2',
    tagline: '3D spatial word cluster, CRT scanlines & RGB fringing',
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
