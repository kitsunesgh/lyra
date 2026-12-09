# lyra

Real-time **kinetic lyric visualizer** for Spotify — inspired by dark-mode editorial typography, CRT overlays, and After Effects lyric edits.

`lyra` connects directly to your **Spotify Web API** playback via client-side **OAuth 2.0 PKCE** (no backend or client secret required), fetches millisecond-synced lyrics automatically from **LRCLIB**, and renders them at **60 FPS** with drift-compensated time interpolation across **6 handcrafted visual themes**.

---

## Visual Themes

Switch themes instantly using keys `1`–`6` or the auto-hiding floating dock:

| Key | Theme | Aesthetic |
| --- | --- | --- |
| `1` | **CRT Spatial** | 3D perspective camera tilt, scattered spatial word cluster with 90° rotated vertical connector words, depth-of-field blurred echoes, RGB chromatic aberration, diamond wireframe & CRT pixel-grid scanlines. |
| `2` | **Glow Overlay** | Pure `#000000` blend-ready canvas, bold uppercase geometric sans-serif, subtle counterclockwise tilt, luminous white outer halo & staggered motion-blur scale pop-in. |
| `3` | **Ghost Serif** | Pitch-black dusty editorial stage, distressed high-contrast condensed display serif (`feTurbulence` edge texture) layered over a massive low-opacity scaled ghost echo. |
| `4` | **White Studio** | Polarity-inverted `#FFFFFF` studio layout, left-aligned tilted charcoal-black lyrics paired with a monochrome halftone CD jewel case, spinning disc using live Spotify album art & animated vertical spectrum bars. |
| `5` | **Luminance Reveal** | Somber cinematic darkroom with strictly centered editorial serif (`Bodoni Moda`) and smooth per-letter karaoke luminance sweep + expanding radial light halo. |
| `6` | **Amber HUD** | Warm amber-gold volumetric bloom, beat-alternating serif & impact typography, rotating Roman-numeral clockwork & radial guide rays, vertical HUD edge ticks & pinned wide-tracked track headers. |

---

## Features

- **Live Spotify Integration (OAuth 2.0 PKCE)** — Polls `currently-playing` with automatic token refresh, rate-limit handling, network latency compensation, and Premium playback controls (`Play/Pause`, `Next`, `Previous`).
- **Real-Time Synced Lyrics (LRCLIB)** — Automatic exact-match + fuzzy fallback lookup with track title normalization, LRC timestamp parsing, per-word/per-letter cadence estimation, and plain-lyric timing fallback.
- **60 FPS Smooth Clock + Sync Offset** — Local `requestAnimationFrame` clock synced to Spotify with drift correction plus live `-3000ms` to `+3000ms` manual offset adjustment (`[` / `]`).
- **Live Song Preview & Demo Showcase** — Try all 6 themes immediately out of the box with curated showcase tracks or search any real song directly via **LRCLIB** without needing a Spotify Client ID first.
- **Cinema Aspect Framing & OBS Clean Mode** — Switch between `Full`, `16:9`, and `4:3` frames (`A`), toggle CRT Scanlines, Film Grain, RGB Aberration, Bloom intensity, and Album Ambient Glow, or press `H` to hide all HUD chrome for clean screen/OBS capture.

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
| `1` – `6` | Switch between the 6 kinetic lyric themes |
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
