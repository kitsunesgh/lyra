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
    recommendedTheme: 'kinetic-mix',
    track: {
      id: 'demo-rock-crescendo',
      name: 'QUIET BEFORE THE STORM',
      artist: 'Nocturne Riot',
      album: 'Crescendo Act I',
      albumArt: makeVinylArt('#262834', '#050507', '#f1f5f9', 'RIOT // 01'),
      durationMs: 42_000,
    },
    lrc: `[00:00.20]cold rain falls on empty glass
[00:04.40](keep breathing in the dark)
[00:08.60]broken clock inside my chest
[00:12.80]waiting for the spark to burn (burn slow)
[00:16.80]hear the thunder waking up now
[00:19.40]LIGHTNING CRACKS THE SKY OPEN!
[00:21.50]FIRE IN MY VEINS NO FEAR NOW!
[00:23.60]HEAVY IS THE KING WITH THE CROWN!
[00:25.70](watch the throne) GLOCK & THUNDER!
[00:27.80]DRAGON WINGS ABOVE THE STORM!
[00:29.90]SHATTER EVERY CHAIN AND RISE!
[00:32.10]HEARTBEAT RACING INTO OVERDRIVE!
[00:34.60](we never fall back down)
[00:37.60]SILENCE RETURNS UNDER THE STARS`,
  },
  {
    recommendedTheme: 'kinetic-mix',
    track: {
      id: 'demo-headlock',
      name: 'CROWN & ECLIPSE',
      artist: 'Aurelia 21',
      album: 'Obsidian XII',
      albumArt: makeVinylArt('#272b36', '#050608', '#e2e8f0', 'ECLIPSE // XII'),
      durationMs: 36_000,
      bpm: 132,
    },
    lrc: `[00:00.20]HEAVY IS THE KING WITH THE CROWN
[00:03.00]WATCH MY EYES IN THE DARK
[00:05.80]GLOCK ON MY SIDE NO FEAR
[00:08.60]BAD BITCH DANCING IN THE FIRE
[00:11.40]CLOCK NEVER STOPS AT MIDNIGHT
[00:14.20]DIAMOND ICE COLD ON THE CHAIN
[00:17.10]CAUGHT IN A HEADLOCK OF GOLD
[00:20.00]LIGHTNING STRIKES WHEN WE WIN
[00:22.80]BROKEN HEART TURNS INTO FLAME
[00:25.80]WOLF IN THE SHADOW STILL REIGNS
[00:28.90]SPREAD YOUR WINGS ABOVE THE STORM
[00:32.20]CHECKMATE FOREVER IN THE NIGHT`,
  },
  {
    recommendedTheme: 'kinetic-mix',
    track: {
      id: 'demo-turkce-gece',
      name: 'GECE VE KRAL',
      artist: 'Kuzey 24',
      album: 'Siyah Ayna',
      albumArt: makeVinylArt('#1f232c', '#040507', '#cbd5e1', 'AYNA // 24'),
      durationMs: 38_000,
      bpm: 124,
    },
    lrc: `[00:00.20]Başında taçla yürür bu kralım
[00:03.20]Gözlerin parlar gecelerin içinde
[00:06.30]Belinde silahım sokaklar sessiz
[00:09.40]Şeytan fısıldar alevlerin ortasında
[00:12.60]Kırık kalbimi sarar soğuk yağmur
[00:15.80]Elmas gibi parlar gökyüzünde yıldızlar
[00:19.00]Kurt gibi yalnız yürürüm bu şehirde
[00:22.20]Maskeler düşer aynada gerçek yüzler
[00:25.40]Kanatlarım açılır fırtınanın üstünde
[00:28.60]Satranç biter zafer bizimle kalır
[00:31.80]Zaman durur sonsuzluk başlar yine`,
  },
  {
    recommendedTheme: 'crt-spatial',
    track: {
      id: 'demo-sometimes',
      name: 'lost in the noise',
      artist: 'wi1hs.tape',
      album: 'Static Nocturne',
      albumArt: makeVinylArt('#1d2430', '#050608', '#a5f3fc', 'STATIC // 01'),
      durationMs: 40_000,
      bpm: 84,
    },
    lrc: `[00:00.20]all in the noise we fade away
[00:03.80]moonlight echoes through the rain
[00:07.60]can you see the static bloom
[00:11.40]ghost of my heart in the dark
[00:15.20]hold the starlight till it burns
[00:19.10]broken clock inside my room
[00:23.00]wings unfold across the night
[00:26.90]shadows drifting on the wave
[00:30.80]tears dissolve into the light
[00:34.80]all in the noise we breathe again`,
  },
  {
    recommendedTheme: 'white-studio',
    track: {
      id: 'demo-uranium',
      name: 'MONTAGEM URANIUM (SLOWED)',
      artist: 'sir.erok',
      album: 'Chrome Disc 04',
      albumArt: makeVinylArt('#e4e4e7', '#a1a1aa', '#18181b', 'DISC // 04'),
      durationMs: 34_000,
      bpm: 112,
    },
    lrc: `[00:00.20]I'ma kick it into overdrive
[00:03.10]glock chrome flashing in the dark
[00:06.10]bassline cutting like a blade
[00:09.00]king of the speed on the road
[00:12.00]uranium glow on the disc
[00:15.10]every shot hits the target clean
[00:18.20]diamond shine through the smoke
[00:21.30]watch the thunder climb again
[00:24.50]spin the money on the floor
[00:27.90]savage rhythm never stops`,
  },
  {
    recommendedTheme: 'golden-cadence',
    track: {
      id: 'demo-brands-groove',
      name: 'GECE MERCEDES',
      artist: 'Mert & K',
      album: 'Siyah Plaka',
      albumArt: makeVinylArt('#2d251b', '#070504', '#eab36c', 'PLAKA // 34'),
      durationMs: 36_000,
      bpm: 104,
    },
    lrc: `[00:00.20]Siyah Mercedes parlar gece yollarında
[00:03.60]Kolunda Rolex zaman durur bu anda
[00:07.10]Porsche geçer yanımdan rüzgar gibi
[00:10.60]Dior kokusu kalır (gece boyu)
[00:14.10]BMW sokakta ses getirir yine
[00:17.60]Ferrari kırmızısı yanar gözlerimde
[00:21.10]Ayağında Nike adımlar keskin
[00:24.60]Audi ışıkları böler karanlığı
[00:28.20](sadece biz kaldık)
[00:31.50]Türkiye semasında yıldızlar bizim`,
  },
  {
    recommendedTheme: 'solitude-drift',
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
[00:03.60]WAKE FROM YOUR SLEEP
[00:07.40]THE DRYING OF YOUR TEARS
[00:11.50]TODAY WE ESCAPE THE CAGE
[00:15.50]ANGEL WINGS BEFORE THE DAWN
[00:19.50]WATCH THE FIRE BURN SLOW
[00:23.60]HOLD MY HEART IN SILENCE
[00:27.80]STARS FALL INTO THE OCEAN
[00:32.00]CROWN OF ASHES IN THE NIGHT
[00:36.20]NOW WE ARE ONE IN EVERLASTING PEACE`,
  },
];

export const DEMO_TRACKS: DemoTrack[] = RAW_DEMOS.map((item) => ({
  ...item,
  lines: parseLrc(item.lrc, item.track.durationMs),
}));
