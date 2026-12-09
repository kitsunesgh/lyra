# lyra

Real-time **kinetic lyric visualizer** for Spotify — inspired by dark-mode editorial typography, CRT overlays, and After Effects lyric edits.

`lyra` connects directly to your **Spotify Web API** playback via client-side **OAuth 2.0 PKCE** (no backend or client secret required), fetches millisecond-synced lyrics automatically from **LRCLIB**, and renders them at **60 FPS** with drift-compensated time interpolation across **6 handcrafted visual themes**.

---

## Visual Themes

Switch themes instantly using keys `1`–`9` and `0`, or via the auto-hiding floating dock:

| Key | Theme | Aesthetic |
| --- | --- | --- |
| `1` | **Kinetic Mix** | Seamless **motion-only blend** with **15 high-energy AE motion languages** (whip-slam overlay, double-ghost surge, hero monolith, bracket-lock grid, slit-horizon cut, halation drift, 3D zoom tunnel, diagonal laser slash, spotlight rack-focus, horizon glass reflection, RGB kinetic split, etc.) & **14 silky transitions**. |
| `2` | **CRT Spatial** | Collision-free 3D spatial grid, 90° rotated vertical connector words, depth-of-field echoes, RGB chromatic aberration, diamond wireframe & CRT pixel-grid scanlines. |
| `3` | **Glow Overlay** | Pure `#000000` blend-ready canvas, bold uppercase geometric sans-serif, subtle counterclockwise tilt, luminous white outer halo & staggered motion-blur scale pop-in. |
| `4` | **Ghost Serif** | Pitch-black dusty editorial stage, distressed high-contrast condensed display serif (`feTurbulence` edge texture) layered over a massive low-opacity scaled ghost echo. |
| `5` | **White Studio** | Polarity-inverted `#FFFFFF` studio layout, left-aligned tilted charcoal-black lyrics paired with a monochrome halftone CD jewel case, spinning disc using live Spotify album art & animated vertical spectrum bars. |
| `6` | **Luminance Reveal** | Somber cinematic darkroom with strictly centered editorial serif (`Bodoni Moda`) and smooth per-letter karaoke luminance sweep + expanding radial light halo. |
| `7` | **Obsidian** | Sleek dark-platinum lunar astrolabe HUD with rotating degree rings, beat-alternating serif & impact typography, and giant morphing semantic centerpiece emblems. |
| `8` | **Crimson Noir** | Velvet blood-red laser horizon slit, white-hot editorial serif & impact drops with intense crimson outer bloom & tactical noir corner telemetry. |
| `9` | **Blueprint** | Swiss architectural dark cobalt grid, live coordinate HUD, animated corner crop brackets (`┌ ┐ └ ┘`), and monospace-indexed kinetic typography. |
| `0` | **Velvet Tape** | 35mm Cinestill analog cinema letterbox bars, live `REC ● 24FPS` timecode, warm tungsten-ivory italic serif with halation glow. |

---

## Features

- **Live Spotify Integration (OAuth 2.0 PKCE)** — Polls `currently-playing` with automatic token refresh, optional Spotify track BPM lookup, rate-limit handling, network latency compensation, and Premium playback controls (`Play/Pause`, `Next`, `Previous`).
- **Real-Time Tempo & Rock Drop Crescendo Engine** — Compares immediate vocal cadence against prior sections (`CALM` → `BUILDING` → `DROP`) so ballads that explode into high-tempo rock choruses automatically trigger radial shockwave ripples, accelerated camera sweeps, and kinetic warp energy.
- **Parenthetical `(Backing Vocal)` Choreography** — Inline parenthetical lyrics float softly as delicate italic whispers alongside the lead line, while pure parenthetical lines render with stereo left/right panned echo layers.
- **Universal Cinematic Transitions & 18 Camera Trajectories** — Every single one of the 7 themes features **14 silky cinematic transitions** (`whip-left/right`, `zoom-through/pull`, `crane-lift/drop`, `roll-cw/ccw`, `diagonal-slash-tr/br`, `tilt-3d-flip-x`, `tilt-3d-swing-y`, `anamorphic-stretch`, `bokeh-bloom-dissolve`) powered by **16 procedural kinetic layouts** and **18 continuous 3D camera trajectories**.
- **126 Semantic Lyric Vector Icons + 38 Eye-Friendly Animated Backdrops (EN + TR)** — Context-aware English & Turkish (`ç, ğ, ı, İ, ö, ş, ü` + suffix stems + homonym disambiguation) icon matching paired with **38 subtle screen-blended background motion loops** (embers, rain, teardrop ripples, snow, lightning arcs, aurora, lunar eclipse, solar rays, ocean waves, warp speed, ECG heartbeat, radar sweep, diamond glints, sonic rings, clockwork, vortex, shattered glass, perspective horizon grid, Saturn orbit, candlelight, ink bloom, checkmate lattice, DNA helix, prism beams, pendulum wave, hex pulse, constellation mesh, VHS tracking lines, crimson slit, 35mm cinema sprockets, and more).
- **Real-Time Synced Lyrics (LRCLIB)** — Automatic exact-match + fuzzy fallback lookup with track title normalization, LRC timestamp parsing, per-word/per-letter cadence estimation, and plain-lyric timing fallback.
- **60 FPS Smooth Clock + Sync Offset** — Local `requestAnimationFrame` clock synced to Spotify with drift correction plus live `-3000ms` to `+3000ms` manual offset adjustment (`[` / `]`).
- **Live Song Preview & Demo Showcase** — Try all 6 themes immediately out of the box with curated showcase tracks or search any real song directly via **LRCLIB** without needing a Spotify Client ID first.
- **Cinema Aspect Framing & OBS Clean Mode** — Switch between `Full`, `16:9`, and `4:3` frames (`A`), tune Motion Intensity, Bloom, Word Icons, CRT Scanlines, Film Grain, RGB Aberration, and Album Ambient Glow, or press `H` to hide all HUD chrome for clean screen/OBS capture.

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/kitsunesgh/lyra.git
cd lyra
npm install
npm run dev
```

Open `http://127.0.0.1:5173` in your browser. Demo showcase playback starts immediately.

### 2. Connect Spotify (Free & Local)

1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and click **Create app**.
2. Check **Web API** and add this exact **Redirect URI**:
   ```text
   http://127.0.0.1:5173/callback
   ```
3. Copy your **Client ID**.
4. Either click **Connect Spotify** inside `lyra` and paste your Client ID, or add it to a `.env` file:
   ```bash
   cp .env.example .env
   # Set VITE_SPOTIFY_CLIENT_ID=your_client_id
   ```
5. Play any song on Spotify and watch `lyra` sync in real time.

> **Note:** Spotify requires `127.0.0.1` instead of `localhost` for local loopback Redirect URIs. `vite.config.ts` is preconfigured to bind to `127.0.0.1:5173`.

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `1` – `9`, `0` | Switch between all 10 kinetic lyric themes |
| `Space` | Play / Pause |
| `H` | Toggle Clean / OBS Overlay Mode (hide all controls) |
| `A` | Cycle aspect ratio (`Full` → `16:9` → `4:3`) |
| `[` / `]` | Shift lyric sync offset `-100ms` / `+100ms` |
| `F` | Toggle Fullscreen |

---

## Tech Stack

- **React 19 + TypeScript + Vite 6**
- **Spotify Web API** (Authorization Code Flow with PKCE)
- **LRCLIB API** (Open synced LRC lyric database)
- **CSS3 3D Transforms, SVG Filters & HTML5 Canvas** (Zero heavy runtime dependencies)

---

## License

MIT — see [LICENSE](./LICENSE).
