import { LyricLine, ThemeId, TrackInfo } from '../types';
import { parseLrc } from './lyrics';

export interface DemoTrack {
  track: TrackInfo;
  recommendedTheme: ThemeId;
  lrc: string;
  lines: LyricLine[];
}

function makeVinylArt(bgA: string, bgB: string, accent: string, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs>
      <radialGradient id="g" cx="50%" cy="42%" r="65%">
        <stop offset="0%" stop-color="${bgA}"/>
        <stop offset="100%" stop-color="${bgB}"/>
      </radialGradient>
    </defs>
    <rect width="400" height="400" fill="url(#g)"/>
    <circle cx="200" cy="200" r="158" fill="none" stroke="${accent}" stroke-opacity="0.22" stroke-width="1"/>
    <circle cx="200" cy="200" r="126" fill="none" stroke="${accent}" stroke-opacity="0.18" stroke-width="1"/>
    <circle cx="200" cy="200" r="94" fill="none" stroke="${accent}" stroke-opacity="0.3" stroke-width="1.2"/>
    <circle cx="200" cy="200" r="44" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-width="1.5"/>
    <circle cx="200" cy="200" r="9" fill="${bgB}"/>
    <line x1="28" y1="200" x2="372" y2="200" stroke="${accent}" stroke-opacity="0.16"/>
    <line x1="200" y1="28" x2="200" y2="372" stroke="${accent}" stroke-opacity="0.16"/>
    <text x="200" y="356" text-anchor="middle" fill="${accent}" fill-opacity="0.7" font-family="monospace" font-size="15" letter-spacing="6">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const RAW_DEMOS: Array<{
  track: TrackInfo;
  recommendedTheme: ThemeId;
  lrc: string;
}> = [
  {
    recommendedTheme: 'crt-spatial',
    track: {
      id: 'demo-sometimes',
      name: 'lost in the noise',
      artist: 'wi1hs.tape',
      album: 'Static Nocturne',
      albumArt: makeVinylArt('#1d2430', '#050608', '#a5f3fc', 'STATIC // 01'),
      durationMs: 42_000,
      bpm: 88,
    },
    lrc: `[00:00.20]all in the noise we fade away
[00:03.60]signals flicker through the dark
[00:07.10]can you hear the static bloom
[00:10.50]shadows drift across the glass
[00:14.00]hold the frequency in silence
[00:17.80]every memory turns to light
[00:21.40]spinning slower in the void
[00:25.10]waiting for the midnight pulse
[00:28.90]echoes folding into space
[00:32.70]stay right here until it clears
[00:36.60]all in the noise we breathe again`,
  },
  {
    recommendedTheme: 'amber-hud',
    track: {
      id: 'demo-headlock',
      name: 'HEADLOCK',
      artist: 'Aurelia 21',
      album: 'Chronograph',
      albumArt: makeVinylArt('#33200a', '#060402', '#ffb84d', 'CHRONO // XII'),
      durationMs: 40_000,
      bpm: 124,
    },
    lrc: `[00:00.20]YOU KNOW YOU BETTER WATCH OUT
[00:03.20]CAN'T MAKE IT OUT OF THE MAZE
[00:06.40]CLOCKWORK TURNING IN THE DARK
[00:09.60]EVERY SECOND DRAWS US IN
[00:12.80]GOLD HORIZON BREAKING FAST
[00:16.00]NO WAY BACK FROM WHAT WE SAW
[00:19.40]CAUGHT INSIDE THE AFTERGLOW
[00:22.80]HEAR THE PENDULUM COLLIDE
[00:26.20]STILL WE CHASE THE BURNING LINE
[00:29.80]YOU KNOW WE NEVER STAND STILL
[00:33.50]FROZEN IN THE AMBER LIGHT`,
  },
  {
    recommendedTheme: 'white-studio',
    track: {
      id: 'demo-uranium',
      name: 'MONTAGEM URANIUM (SLOWED)',
      artist: 'sir.erok',
      album: 'Chrome Disc 04',
      albumArt: makeVinylArt('#e4e4e7', '#a1a1aa', '#18181b', 'DISC // 04'),
      durationMs: 38_000,
      bpm: 98,
    },
    lrc: `[00:00.20]I'ma kick it into overdrive
[00:03.40]chrome reflection on the disc
[00:06.80]bassline cutting through the room
[00:10.10]slow the tempo feel the weight
[00:13.50]midnight silver on the floor
[00:16.90]every frame is razor sharp
[00:20.40]no distortion pure kinetic
[00:23.80]watch the waveform climb again
[00:27.40]spin the record till it glows
[00:31.20]static clean monochrome sound`,
  },
  {
    recommendedTheme: 'luminance-reveal',
    track: {
      id: 'demo-exit',
      name: 'Exit Music (Nocturne)',
      artist: 'Velvet Choir',
      album: 'Glass Cinema',
      albumArt: makeVinylArt('#1c1c22', '#040405', '#f4f4f5', 'ACT // V'),
      durationMs: 42_000,
      bpm: 72,
    },
    lrc: `[00:00.30]WISDOM
[00:03.50]WAKE FROM YOUR SLEEP
[00:07.20]THE DRYING OF YOUR TEARS
[00:11.40]TODAY WE ESCAPE
[00:15.20]PACK AND GET DRESSED
[00:19.00]BEFORE THE MORNING BREAKS
[00:23.10]BREATHE KEEP BREATHING
[00:27.20]DON'T LOSE YOUR NERVE
[00:31.00]WE HOPE THAT YOU CHOKE
[00:35.20]NOW WE ARE ONE IN EVERLASTING PEACE`,
  },
];

export const DEMO_TRACKS: DemoTrack[] = RAW_DEMOS.map((item) => ({
  ...item,
  lines: parseLrc(item.lrc, item.track.durationMs),
}));
