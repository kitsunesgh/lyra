import React, { useEffect, useRef } from 'react';
import { SemanticMotifId } from '../lib/semanticIcons';
import { isBrandMotif } from '../lib/brandLogos';
import { TempoProfile } from '../types';

type LoopKind =
  | 'embers'
  | 'rain'
  | 'teardrops'
  | 'snow'
  | 'lightning'
  | 'cosmos'
  | 'lunar-crescent'
  | 'solar-rays'
  | 'waves'
  | 'smoke'
  | 'warp'
  | 'cyber'
  | 'heartbeat'
  | 'glint'
  | 'radar'
  | 'sonic'
  | 'petals'
  | 'clockwork'
  | 'aurora'
  | 'vortex'
  | 'shatter'
  | 'equalizer'
  | 'horizon-grid'
  | 'chains'
  | 'orbit-saturn'
  | 'flicker-candle'
  | 'ink-bloom'
  | 'checkmate-grid'
  | 'predator-slash'
  | 'film-frame'
  | 'dna-helix'
  | 'prism-beams'
  | 'pendulum-wave'
  | 'hex-pulse'
  | 'constellation-mesh'
  | 'vhs-tracking-lines'
  | 'blueprint-crosshairs'
  | 'crimson-pulse-slit'
  | 'god-rays'
  | 'caustic-prism'
  | 'rippling-water'
  | 'floating-lanterns'
  | 'cathedral-arches'
  | 'orbital-rings-3d'
  | 'biolum-spores'
  | 'magnetic-field'
  | 'silk-ribbons'
  | 'eclipse-corona';

const FALLBACK_CALM_LOOPS: LoopKind[] = [
  'aurora',
  'silk-ribbons',
  'cosmos',
  'constellation-mesh',
  'biolum-spores',
  'ink-bloom',
  'god-rays',
  'sonic',
  'pendulum-wave',
  'horizon-grid',
  'caustic-prism',
  'smoke',
  'hex-pulse',
];

function motifToLoop(motif: SemanticMotifId | undefined, activeIndex: number, phase: TempoProfile['phase']): LoopKind {
  if (!motif) {
    if (phase === 'drop') return 'warp';
    return FALLBACK_CALM_LOOPS[Math.abs(activeIndex) % FALLBACK_CALM_LOOPS.length];
  }

  if (isBrandMotif(motif)) {
    if (
      motif === 'brand-mercedes' ||
      motif === 'brand-bmw' ||
      motif === 'brand-audi' ||
      motif === 'brand-porsche' ||
      motif === 'brand-ferrari' ||
      motif === 'brand-lambo' ||
      motif === 'brand-bugatti' ||
      motif === 'brand-mclaren' ||
      motif === 'brand-mustang' ||
      motif === 'brand-dodge' ||
      motif === 'brand-f1'
    ) {
      return 'warp';
    }
    if (motif === 'brand-nasa' || motif === 'brand-tesla') return 'orbit-saturn';
    if (motif === 'brand-spotify' || motif === 'brand-youtube' || motif === 'brand-apple' || motif === 'brand-playstation') {
      return 'sonic';
    }
    return 'glint';
  }

  switch (motif) {
    case 'flame':
    case 'volcano':
    case 'phoenix':
    case 'dragon':
    case 'heart-fire':
      return 'embers';
    case 'candle':
    case 'lantern':
    case 'lighthouse':
      return 'flicker-candle';
    case 'rain':
    case 'umbrella':
      return 'rain';
    case 'broken-heart':
    case 'thorn-crown':
      return 'teardrops';
    case 'snow':
      return 'snow';
    case 'lightning':
    case 'bomb':
      return 'lightning';
    case 'tornado':
    case 'blackhole':
      return 'vortex';
    case 'star':
      return 'cosmos';
    case 'moon':
      return 'lunar-crescent';
    case 'sun':
      return 'solar-rays';
    case 'planet':
    case 'comet':
    case 'plane':
    case 'rocket-boost':
      return 'orbit-saturn';
    case 'halo':
    case 'infinity':
      return 'aurora';
    case 'wave':
    case 'anchor':
      return 'waves';
    case 'smoke':
    case 'cigarette':
      return 'smoke';
    case 'ghost':
    case 'skull':
    case 'vampire':
    case 'spider':
    case 'mask':
    case 'poison':
      return 'ink-bloom';
    case 'speed':
      return 'warp';
    case 'city':
    case 'bridge':
    case 'train':
    case 'mountain':
      return 'horizon-grid';
    case 'cyber':
    case 'atom':
    case 'phone':
    case 'tv':
      return 'cyber';
    case 'heart':
    case 'blood':
    case 'syringe':
    case 'brain':
    case 'hand':
      return 'heartbeat';
    case 'crown':
    case 'diamond':
    case 'money':
    case 'ring':
    case 'trophy':
    case 'wine':
    case 'coffee':
      return 'glint';
    case 'glock':
    case 'crosshair':
    case 'axe':
    case 'bow':
    case 'fist':
      return 'radar';
    case 'mirror':
    case 'blade':
    case 'crystal-ball':
      return 'shatter';
    case 'lock':
    case 'key':
    case 'chain':
      return 'chains';
    case 'clock':
    case 'hourglass':
    case 'eye':
      return 'clockwork';
    case 'music':
    case 'mic':
    case 'headphones':
    case 'drum':
      return 'sonic';
    case 'vinyl':
    case 'guitar':
    case 'piano':
    case 'radio':
      return 'equalizer';
    case 'wings':
    case 'butterfly':
    case 'rose':
    case 'feather':
    case 'raven':
    case 'owl':
      return 'petals';
    case 'chess':
    case 'dice':
    case 'spade':
    case 'castle':
    case 'shield':
    case 'flag':
      return 'checkmate-grid';
    case 'wolf':
    case 'lion':
    case 'snake':
    case 'shark':
    case 'scorpion':
    case 'horns':
    case 'paw':
      return 'predator-slash';
    case 'camera':
    case 'book':
    case 'scroll':
    case 'compass':
    case 'polaroid':
    case 'ticket':
      return 'film-frame';
    case 'dna':
    case 'fingerprint':
      return 'dna-helix';
    case 'prism':
    case 'aura':
    case 'lotus':
      return 'prism-beams';
    case 'bell':
    case 'helm':
      return 'pendulum-wave';
    case 'portal':
    case 'maze':
    case 'keyhole':
      return 'hex-pulse';
    case 'satellite':
    case 'telescope':
    case 'comet-ring':
      return 'constellation-mesh';
    case 'cassette':
      return 'vhs-tracking-lines';
    case 'katana':
    case 'shuriken':
    case 'scythe':
    case 'trident':
    case 'claw':
      return 'crimson-pulse-slit';
    case 'stormcloud':
      return 'rain';
    case 'desert':
      return 'solar-rays';
    case 'chalice':
      return 'glint';
    case 'cathedral':
    case 'angel-sword':
    case 'monolith':
      return 'cathedral-arches';
    case 'horizon-sun':
    case 'crown-glow':
      return 'god-rays';
    case 'stained-glass':
    case 'prism-star':
    case 'crystal-shard':
      return 'caustic-prism';
    case 'ocean-deep':
    case 'eye-tear':
      return 'rippling-water';
    case 'lantern-sky':
      return 'floating-lanterns';
    case 'nebula':
    case 'wolf-moon':
      return 'orbital-rings-3d';
    case 'aurora-crest':
    case 'feather-fall':
      return 'silk-ribbons';
    case 'eclipse-corona':
    case 'flame-ring':
      return 'eclipse-corona';
    case 'heartbeat-ecg':
    case 'key-heart':
      return 'heartbeat';
    case 'clock-melt':
    case 'hourglass-wing':
      return 'clockwork';
    case 'skull-rose':
    case 'chess-queen':
      return 'biolum-spores';
    case 'vinyl-wave':
      return 'magnetic-field';
    default:
      return 'aurora';
  }
}

interface AmbientMotifBackdropProps {
  motif?: SemanticMotifId;
  activeIndex: number;
  tempo: TempoProfile;
  beatEnergy: number;
  isLightTheme: boolean;
  enabled: boolean;
  opacityScale?: number;
}

/**
 * 48 eye-friendly, low-contrast, screen-blended animated motion-GIF-style
 * atmospheric loops drifting softly behind lyrics — carefully tuned never
 * to fight legibility or strain the eyes — plus automatic Rock-Drop shockwaves.
 */
export const AmbientMotifBackdrop: React.FC<AmbientMotifBackdropProps> = ({
  motif,
  activeIndex,
  tempo,
  beatEnergy,
  isLightTheme,
  enabled,
  opacityScale = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    motif,
    activeIndex,
    tempo,
    beatEnergy,
    isLightTheme,
    enabled,
    opacityScale,
    shockwave: 0,
    prevPhase: tempo.phase,
    smoothAlpha: 0,
    currentKind: motifToLoop(motif, activeIndex, tempo.phase),
  });

  if (tempo.phase === 'drop' && stateRef.current.prevPhase !== 'drop') {
    stateRef.current.shockwave = 1;
  }
  const nextKind = motifToLoop(motif, activeIndex, tempo.phase);
  if (nextKind !== stateRef.current.currentKind) {
    stateRef.current.currentKind = nextKind;
    stateRef.current.smoothAlpha = 0.25;
  }

  stateRef.current.prevPhase = tempo.phase;
  stateRef.current.motif = motif;
  stateRef.current.activeIndex = activeIndex;
  stateRef.current.tempo = tempo;
  stateRef.current.beatEnergy = beatEnergy;
  stateRef.current.isLightTheme = isLightTheme;
  stateRef.current.enabled = enabled;
  stateRef.current.opacityScale = opacityScale;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const seeds = Array.from({ length: 44 }, (_, i) => ({
      x: (i * 0.6180339887) % 1,
      y: ((i * 0.3819660113) + 0.13) % 1,
      s: 0.4 + ((i * 19) % 10) / 10,
      p: (i * 1.7) % (Math.PI * 2),
    }));

    let rafId = 0;
    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const st = stateRef.current;
      const sec = now / 1000;
      const speed = st.tempo.motionSpeed;
      const beat = st.beatEnergy;
      const rgb = st.isLightTheme ? '22, 22, 24' : '238, 242, 255';

      st.smoothAlpha += (1 - st.smoothAlpha) * 0.05;
      const fade = Math.min(1.5, st.smoothAlpha * (st.motif ? 1 : 0.72) * st.opacityScale);

      // 1. Rock Drop / Crescendo Shockwave Ripple
      if (st.shockwave > 0.01) {
        const prog = 1 - st.shockwave;
        const maxR = Math.hypot(w, h) * 0.56;
        ctx.save();
        ctx.strokeStyle = `rgba(${rgb}, ${(st.shockwave * 0.36).toFixed(3)})`;
        ctx.lineWidth = 2.2 * st.shockwave + 0.6;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, prog * maxR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${rgb}, ${(st.shockwave * 0.15).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, Math.max(0, prog * maxR - 44), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        st.shockwave *= 0.945;
      }

      if (!st.enabled) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const kind = st.currentKind;
      ctx.save();
      ctx.globalAlpha = fade;

      switch (kind) {
        case 'embers': {
          for (const s of seeds) {
            const y = (1 - ((s.y + sec * 0.13 * s.s * speed) % 1)) * h;
            const x = (s.x + Math.sin(sec * 1.3 + s.p) * 0.04) * w;
            const a = (0.11 + beat * 0.13) * (1 - Math.abs(y / h - 0.5) * 1.15);
            if (a <= 0.015) continue;
            ctx.fillStyle = st.isLightTheme
              ? `rgba(22, 22, 24, ${a.toFixed(3)})`
              : `rgba(255, 198, 138, ${a.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.1 + s.s * 2.0, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'rain': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.11 + beat * 0.06).toFixed(3)})`;
          ctx.lineWidth = 1;
          for (const s of seeds) {
            const y = ((s.y + sec * 0.52 * s.s * speed) % 1.15 - 0.08) * h;
            const x = ((s.x - sec * 0.11 * s.s + 10) % 1) * w;
            const len = 16 + s.s * 24;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - len * 0.24, y + len);
            ctx.stroke();
          }
          break;
        }

        case 'teardrops': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.12 + beat * 0.06).toFixed(3)})`;
          ctx.lineWidth = 1;
          for (let i = 0; i < 12; i++) {
            const s = seeds[i];
            const cycle = (sec * 0.24 * s.s * speed + s.y) % 1;
            const x = (0.1 + s.x * 0.8) * w;
            if (cycle < 0.72) {
              const y = (cycle / 0.72) * h * 0.82;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x, y + 12);
              ctx.stroke();
            } else {
              const rip = (cycle - 0.72) / 0.28;
              ctx.strokeStyle = `rgba(${rgb}, ${((1 - rip) * 0.16).toFixed(3)})`;
              ctx.beginPath();
              ctx.ellipse(x, h * 0.82, 4 + rip * 28, 1.5 + rip * 7, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          break;
        }

        case 'snow': {
          for (const s of seeds) {
            const y = ((s.y + sec * 0.075 * s.s * speed) % 1) * h;
            const x = ((s.x + Math.sin(sec * 0.75 + s.p) * 0.045 + 1) % 1) * w;
            ctx.fillStyle = `rgba(${rgb}, ${(0.09 + s.s * 0.11).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.0 + s.s * 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'lightning': {
          if (beat > 0.56) {
            const alpha = (beat - 0.54) * 0.42;
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.4;
            let cx = w * (0.24 + ((Math.floor(sec * 3.5) * 0.37) % 0.52));
            let cy = 0;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            for (let step = 1; step <= 7; step++) {
              cx += Math.sin(sec * 15 + step * 3.1) * 34;
              cy = (step / 7) * h * 0.84;
              ctx.lineTo(cx, cy);
            }
            ctx.stroke();
          }
          break;
        }

        case 'cosmos': {
          for (let i = 0; i < 24; i++) {
            const s = seeds[i];
            const tw = 0.35 + 0.65 * Math.sin(sec * 1.4 + s.p);
            ctx.fillStyle = `rgba(${rgb}, ${(0.08 * tw).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(s.x * w, s.y * h, 0.8 + s.s * 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
          const shootPhase = (sec * 0.25 * speed) % 1;
          if (shootPhase < 0.24) {
            const p = shootPhase / 0.24;
            const sx = w * (0.8 - p * 0.5);
            const sy = h * (0.14 + p * 0.28);
            ctx.strokeStyle = `rgba(${rgb}, ${(Math.sin(p * Math.PI) * 0.28).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + 54, sy - 30);
            ctx.stroke();
          }
          break;
        }

        case 'lunar-crescent': {
          const cx = w * 0.5;
          const cy = h * 0.48;
          const r = Math.min(w, h) * 0.27;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.11 + beat * 0.05).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(cx, cy, r, -Math.PI * 0.35, Math.PI * 0.85);
          ctx.stroke();
          ctx.setLineDash([3, 9]);
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.18, sec * 0.15, sec * 0.15 + Math.PI * 1.4);
          ctx.stroke();
          ctx.setLineDash([]);
          break;
        }

        case 'solar-rays': {
          const cx = w * 0.5;
          const cy = -h * 0.12;
          const maxLen = h * 1.25;
          for (let i = 0; i < 9; i++) {
            const baseA = Math.PI * 0.28 + (i / 8) * Math.PI * 0.44 + Math.sin(sec * 0.4 + i) * 0.03;
            const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(baseA) * maxLen, cy + Math.sin(baseA) * maxLen);
            grad.addColorStop(0, `rgba(${rgb}, ${(0.075 + beat * 0.03).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 18;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(baseA) * maxLen, cy + Math.sin(baseA) * maxLen);
            ctx.stroke();
          }
          break;
        }

        case 'waves': {
          for (let row = 0; row < 3; row++) {
            ctx.strokeStyle = `rgba(${rgb}, ${(0.09 + row * 0.03 + beat * 0.04).toFixed(3)})`;
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            const baseY = h * (0.58 + row * 0.09);
            for (let x = 0; x <= w; x += 22) {
              const y = baseY + Math.sin(x * 0.008 + sec * (1.6 + row * 0.35) * speed + row) * (14 + beat * 10);
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          break;
        }

        case 'smoke': {
          for (let i = 0; i < 7; i++) {
            const s = seeds[i];
            const x = ((s.x + sec * 0.022 * speed) % 1.3 - 0.15) * w;
            const y = (0.24 + s.y * 0.52) * h;
            const r = 95 + s.s * 125;
            const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
            grad.addColorStop(0, `rgba(${rgb}, ${(0.048 + beat * 0.022).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'warp': {
          const cx = w / 2;
          const cy = h / 2;
          const maxD = Math.hypot(cx, cy);
          ctx.strokeStyle = `rgba(${rgb}, ${(0.1 + beat * 0.1 + st.tempo.surge * 0.08).toFixed(3)})`;
          ctx.lineWidth = 1.05;
          for (let i = 0; i < 26; i++) {
            const angle = (i / 26) * Math.PI * 2 + Math.sin(i) * 0.08;
            const phase = (sec * (0.45 + (i % 4) * 0.11) * speed + i * 0.17) % 1;
            const r1 = phase * maxD;
            const r2 = Math.min(maxD, r1 + 24 + phase * 62);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
            ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
            ctx.stroke();
          }
          break;
        }

        case 'cyber': {
          ctx.fillStyle = `rgba(${rgb}, ${(0.075 + beat * 0.05).toFixed(3)})`;
          for (let i = 0; i < 16; i++) {
            const s = seeds[i];
            const x = (i / 16 + 0.03) * w;
            const y = ((s.y + sec * 0.22 * s.s * speed) % 1.2 - 0.1) * h;
            ctx.fillRect(x, y, 1.4, 20 + s.s * 30);
          }
          break;
        }

        case 'heartbeat': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.13 + beat * 0.11).toFixed(3)})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          const midY = h * 0.54;
          for (let x = 0; x <= w; x += 8) {
            const phase = ((x / w) * 3 - sec * 0.6 * speed + 10) % 1;
            let spike = 0;
            if (phase > 0.42 && phase < 0.46) spike = -12;
            else if (phase >= 0.46 && phase < 0.5) spike = -46 * (0.6 + beat * 0.55);
            else if (phase >= 0.5 && phase < 0.54) spike = 20;
            const y = midY + spike;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;
        }

        case 'glint': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.14 + beat * 0.13).toFixed(3)})`;
          ctx.lineWidth = 1.05;
          for (let i = 0; i < 12; i++) {
            const s = seeds[i];
            const tw = Math.max(0, Math.sin(sec * 2.0 * speed + s.p));
            if (tw < 0.22) continue;
            const x = s.x * w;
            const y = s.y * h;
            const sz = (5 + s.s * 11) * tw;
            ctx.beginPath();
            ctx.moveTo(x - sz, y);
            ctx.lineTo(x + sz, y);
            ctx.moveTo(x, y - sz);
            ctx.lineTo(x, y + sz);
            ctx.stroke();
          }
          break;
        }

        case 'radar': {
          const cx = w / 2;
          const cy = h / 2;
          const r = Math.min(w, h) * 0.35;
          const angle = sec * 1.25 * speed;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.11 + beat * 0.06).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
          ctx.stroke();
          break;
        }

        case 'sonic': {
          const cx = w / 2;
          const cy = h / 2;
          const maxR = Math.min(w, h) * 0.44;
          for (let i = 0; i < 4; i++) {
            const phase = (sec * 0.38 * speed + i * 0.25) % 1;
            ctx.strokeStyle = `rgba(${rgb}, ${((1 - phase) * (0.13 + beat * 0.08)).toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(cx, cy, phase * maxR, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }

        case 'petals': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.12 + beat * 0.07).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          for (let i = 0; i < 16; i++) {
            const s = seeds[i];
            const y = (1 - ((s.y + sec * 0.085 * s.s * speed) % 1)) * h;
            const x = (s.x + Math.sin(sec * 1.05 + s.p) * 0.055) * w;
            const rot = Math.sin(sec + s.p) * 0.6;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.ellipse(0, 0, 7 * s.s, 2.3 * s.s, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          break;
        }

        case 'clockwork': {
          const cx = w / 2;
          const cy = h / 2;
          const r = Math.min(w, h) * 0.36;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.1 + beat * 0.05).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          const a1 = sec * 0.45 * speed;
          const a2 = sec * 0.09 * speed;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a1) * r * 0.88, cy + Math.sin(a1) * r * 0.88);
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a2) * r * 0.56, cy + Math.sin(a2) * r * 0.56);
          ctx.stroke();
          break;
        }

        case 'aurora': {
          for (let b = 0; b < 3; b++) {
            const yBase = h * (0.3 + b * 0.2);
            const grad = ctx.createLinearGradient(0, yBase - 40, 0, yBase + 40);
            grad.addColorStop(0, `rgba(${rgb}, 0)`);
            grad.addColorStop(0.5, `rgba(${rgb}, ${(0.042 + beat * 0.02).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, yBase + 40);
            for (let x = 0; x <= w; x += 36) {
              const y = yBase + Math.sin(x * 0.005 + sec * 0.55 * speed + b * 1.9) * 28;
              ctx.lineTo(x, y);
            }
            ctx.lineTo(w, yBase + 55);
            ctx.lineTo(0, yBase + 55);
            ctx.closePath();
            ctx.fill();
          }
          break;
        }

        case 'vortex': {
          const cx = w / 2;
          const cy = h / 2;
          const maxR = Math.min(w, h) * 0.42;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.1 + beat * 0.06).toFixed(3)})`;
          ctx.lineWidth = 1;
          for (let arm = 0; arm < 3; arm++) {
            ctx.beginPath();
            for (let t = 0; t < 44; t++) {
              const frac = t / 44;
              const angle = frac * Math.PI * 3.2 - sec * 0.9 * speed + (arm * Math.PI * 2) / 3;
              const r = frac * maxR;
              const x = cx + Math.cos(angle) * r;
              const y = cy + Math.sin(angle) * r;
              if (t === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          break;
        }

        case 'shatter': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.11 + beat * 0.06).toFixed(3)})`;
          ctx.lineWidth = 1;
          for (let i = 0; i < 14; i++) {
            const s = seeds[i];
            const x = ((s.x + Math.sin(sec * 0.25 + s.p) * 0.05 + 1) % 1) * w;
            const y = ((s.y + sec * 0.04 * s.s * speed) % 1) * h;
            const sz = 10 + s.s * 16;
            const rot = sec * 0.3 * (i % 2 === 0 ? 1 : -1) + s.p;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.moveTo(0, -sz);
            ctx.lineTo(sz * 0.65, sz * 0.4);
            ctx.lineTo(-sz * 0.5, sz * 0.7);
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
          }
          break;
        }

        case 'equalizer': {
          const bars = 32;
          const barW = w / bars;
          ctx.fillStyle = `rgba(${rgb}, ${(0.08 + beat * 0.06).toFixed(3)})`;
          for (let i = 0; i < bars; i++) {
            const amp = 0.2 + 0.8 * Math.abs(Math.sin(sec * (2.4 + (i % 5) * 0.5) * speed + i * 0.6));
            const bh = (18 + amp * 74) * (0.7 + beat * 0.5);
            ctx.fillRect(i * barW + barW * 0.35, h - bh - 12, Math.max(1.5, barW * 0.25), bh);
          }
          break;
        }

        case 'horizon-grid': {
          const horizonY = h * 0.6;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.085 + beat * 0.04).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          // Perspective horizontal lines scrolling smoothly toward viewer
          for (let i = 0; i < 8; i++) {
            const p = ((i / 8) + (sec * 0.22 * speed) % (1 / 8));
            const y = horizonY + Math.pow(p, 2.2) * (h - horizonY);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          // Converging rails
          for (let j = -5; j <= 5; j++) {
            ctx.beginPath();
            ctx.moveTo(w / 2 + j * 28, horizonY);
            ctx.lineTo(w / 2 + j * 190, h);
            ctx.stroke();
          }
          break;
        }

        case 'chains': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.1 + beat * 0.05).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          const count = 10;
          for (let i = 0; i < count; i++) {
            const t = ((i / count) + (sec * 0.06 * speed) % 1) % 1;
            const x = t * w * 1.1 - w * 0.05;
            const y = h * 0.78 - t * h * 0.56;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.48);
            ctx.beginPath();
            ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          break;
        }

        case 'orbit-saturn': {
          const cx = w / 2;
          const cy = h / 2;
          const rx = Math.min(w, h) * 0.42;
          const ry = rx * 0.28;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.34);
          ctx.strokeStyle = `rgba(${rgb}, ${(0.12 + beat * 0.05).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          const ma = sec * 0.75 * speed;
          ctx.fillStyle = `rgba(${rgb}, ${(0.35 + beat * 0.2).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(Math.cos(ma) * rx, Math.sin(ma) * ry, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          break;
        }

        case 'flicker-candle': {
          const cx = w / 2;
          const cy = h * 0.52;
          const flicker = 0.88 + 0.12 * Math.sin(sec * 7.2) + beat * 0.12;
          const r = Math.min(w, h) * 0.34 * flicker;
          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
          grad.addColorStop(0, st.isLightTheme ? 'rgba(22,22,24,0.06)' : 'rgba(255,214,160,0.09)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          break;
        }

        case 'ink-bloom': {
          for (let i = 0; i < 4; i++) {
            const s = seeds[i];
            const phase = (sec * 0.14 * speed + i * 0.25) % 1;
            const x = (0.25 + s.x * 0.5) * w;
            const y = (0.28 + s.y * 0.44) * h;
            const r = 30 + phase * 180;
            const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
            grad.addColorStop(0, `rgba(${rgb}, ${((1 - phase) * 0.065).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'checkmate-grid': {
          const cx = w / 2;
          const cy = h / 2;
          const size = Math.min(w, h) * 0.11;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(sec * 0.08 * speed);
          ctx.strokeStyle = `rgba(${rgb}, ${(0.075 + beat * 0.035).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          for (let x = -3; x <= 3; x++) {
            ctx.beginPath();
            ctx.moveTo(x * size, -3 * size);
            ctx.lineTo(x * size, 3 * size);
            ctx.stroke();
          }
          for (let y = -3; y <= 3; y++) {
            ctx.beginPath();
            ctx.moveTo(-3 * size, y * size);
            ctx.lineTo(3 * size, y * size);
            ctx.stroke();
          }
          ctx.restore();
          break;
        }

        case 'predator-slash': {
          const phase = (sec * 0.55 * speed) % 1;
          if (phase < 0.45) {
            const p = phase / 0.45;
            const a = Math.sin(p * Math.PI) * (0.14 + beat * 0.12);
            ctx.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
            ctx.lineWidth = 1.4;
            for (let k = -1; k <= 1; k++) {
              const offset = k * 24;
              ctx.beginPath();
              ctx.moveTo(w * 0.28 + offset, h * 0.72 + offset * 0.4);
              ctx.lineTo(w * (0.28 + p * 0.44) + offset, h * (0.72 - p * 0.44) + offset * 0.4);
              ctx.stroke();
            }
          }
          break;
        }

        case 'film-frame': {
          const margin = 24;
          const drift = (sec * 38 * speed) % 28;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.09 + beat * 0.04).toFixed(3)})`;
          ctx.lineWidth = 1;
          for (let y = -28; y < h + 28; y += 28) {
            ctx.strokeRect(margin, y + drift, 8, 14);
            ctx.strokeRect(w - margin - 8, y + drift, 8, 14);
          }
          break;
        }

        case 'dna-helix': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.11 + beat * 0.06).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          const midX = w * 0.5;
          for (let y = 0; y <= h; y += 22) {
            const ph = y * 0.018 - sec * 1.4 * speed;
            const x1 = midX + Math.sin(ph) * 90;
            const x2 = midX - Math.sin(ph) * 90;
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
            ctx.stroke();
            ctx.fillStyle = `rgba(${rgb}, ${(0.22 + beat * 0.1).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x1, y, 2, 0, Math.PI * 2);
            ctx.arc(x2, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'prism-beams': {
          const cx = w * 0.5;
          const cy = h * 0.5;
          const len = Math.max(w, h) * 0.7;
          for (let i = 0; i < 6; i++) {
            const a = sec * 0.18 * speed + (i * Math.PI) / 3;
            const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
            grad.addColorStop(0, `rgba(${rgb}, ${(0.09 + beat * 0.06).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 12;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
            ctx.stroke();
          }
          break;
        }

        case 'pendulum-wave': {
          const n = 14;
          const cy = h * 0.5;
          ctx.fillStyle = `rgba(${rgb}, ${(0.18 + beat * 0.1).toFixed(3)})`;
          for (let i = 0; i < n; i++) {
            const x = w * (0.14 + (i / (n - 1)) * 0.72);
            const y = cy + Math.sin(sec * (1.2 + i * 0.09) * speed) * (h * 0.22);
            ctx.beginPath();
            ctx.arc(x, y, 2.5 + beat * 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'hex-pulse': {
          const cx = w * 0.5;
          const cy = h * 0.5;
          for (let ring = 0; ring < 3; ring++) {
            const phase = (sec * 0.28 * speed + ring * 0.33) % 1;
            const r = 40 + phase * Math.min(w, h) * 0.42;
            ctx.strokeStyle = `rgba(${rgb}, ${((1 - phase) * (0.14 + beat * 0.08)).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let k = 0; k <= 6; k++) {
              const a = (k * Math.PI) / 3 + sec * 0.12;
              const px = cx + Math.cos(a) * r;
              const py = cy + Math.sin(a) * r;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          break;
        }

        case 'constellation-mesh': {
          const pts = seeds.slice(0, 14).map((s) => ({
            x: ((s.x + Math.sin(sec * 0.15 + s.p) * 0.04 + 1) % 1) * w,
            y: ((s.y + Math.cos(sec * 0.12 + s.p) * 0.04 + 1) % 1) * h,
          }));
          ctx.strokeStyle = `rgba(${rgb}, ${(0.075 + beat * 0.035).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
              const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
              if (d < 210) {
                ctx.beginPath();
                ctx.moveTo(pts[i].x, pts[i].y);
                ctx.lineTo(pts[j].x, pts[j].y);
                ctx.stroke();
              }
            }
          }
          break;
        }

        case 'vhs-tracking-lines': {
          const bandY = ((sec * 0.16 * speed) % 1.2 - 0.1) * h;
          ctx.fillStyle = `rgba(${rgb}, ${(0.045 + beat * 0.03).toFixed(3)})`;
          ctx.fillRect(0, bandY, w, 2);
          ctx.fillRect(0, bandY + 6, w, 1);
          ctx.fillRect(0, h - bandY, w, 1.5);
          break;
        }

        case 'blueprint-crosshairs': {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.08 + beat * 0.04).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          const ox = w * 0.5 + Math.sin(sec * 0.4) * 40;
          const oy = h * 0.5 + Math.cos(sec * 0.35) * 28;
          ctx.beginPath();
          ctx.moveTo(0, oy);
          ctx.lineTo(w, oy);
          ctx.moveTo(ox, 0);
          ctx.lineTo(ox, h);
          ctx.stroke();
          break;
        }

        case 'crimson-pulse-slit': {
          const slitY = h * 0.5;
          const slitH = 2 + beat * 16;
          const grad = ctx.createLinearGradient(0, slitY - slitH, 0, slitY + slitH);
          grad.addColorStop(0, 'rgba(255, 45, 75, 0)');
          grad.addColorStop(0.5, `rgba(255, 55, 85, ${(0.14 + beat * 0.14).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255, 45, 75, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, slitY - slitH, w, slitH * 2);
          break;
        }

        case 'god-rays': {
          for (let i = 0; i < 6; i++) {
            const xTop = w * (0.12 + i * 0.16) + Math.sin(sec * 0.25 + i) * 35;
            const xBot = xTop + w * 0.14;
            const grad = ctx.createLinearGradient(xTop, 0, xBot, h);
            grad.addColorStop(0, `rgba(${rgb}, ${(0.075 + beat * 0.035).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(xTop - 16, 0);
            ctx.lineTo(xTop + 22, 0);
            ctx.lineTo(xBot + 56, h);
            ctx.lineTo(xBot - 32, h);
            ctx.closePath();
            ctx.fill();
          }
          break;
        }

        case 'caustic-prism': {
          const cx = w * (0.5 + Math.sin(sec * 0.35 * speed) * 0.18);
          const cy = h * (0.48 + Math.cos(sec * 0.28 * speed) * 0.12);
          const r = Math.min(w, h) * (0.3 + beat * 0.08);
          const colors = st.isLightTheme
            ? ['rgba(22,22,24,0.04)', 'rgba(80,80,90,0.03)']
            : ['rgba(180, 140, 255, 0.09)', 'rgba(110, 230, 255, 0.08)', 'rgba(255, 200, 160, 0.06)'];
          colors.forEach((col, i) => {
            const ox = Math.cos(sec * 0.6 + i * 2.1) * 45;
            const oy = Math.sin(sec * 0.5 + i * 2.1) * 30;
            const grad = ctx.createRadialGradient(cx + ox, cy + oy, 6, cx + ox, cy + oy, r);
            grad.addColorStop(0, col);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }

        case 'rippling-water': {
          const cx = w * 0.5;
          const cy = h * 0.58;
          for (let i = 0; i < 5; i++) {
            const ph = (sec * 0.26 * speed + i * 0.2) % 1;
            const rx = ph * w * 0.52;
            const ry = rx * 0.26;
            ctx.strokeStyle = `rgba(${rgb}, ${((1 - ph) * (0.14 + beat * 0.06)).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }

        case 'floating-lanterns': {
          for (let i = 0; i < 16; i++) {
            const s = seeds[i];
            const y = (1 - ((s.y + sec * 0.065 * s.s * speed) % 1.15) + 0.06) * h;
            const x = (s.x + Math.sin(sec * 0.6 + s.p) * 0.03) * w;
            const sz = 4 + s.s * 7;
            ctx.fillStyle = st.isLightTheme
              ? `rgba(22,22,24,${(0.08 + beat * 0.04).toFixed(3)})`
              : `rgba(255, 220, 175, ${(0.1 + beat * 0.08).toFixed(3)})`;
            ctx.fillRect(x - sz * 0.4, y - sz * 0.6, sz * 0.8, sz * 1.2);
          }
          break;
        }

        case 'cathedral-arches': {
          const cx = w * 0.5;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.085 + beat * 0.04).toFixed(3)})`;
          ctx.lineWidth = 1;
          for (let i = 1; i <= 4; i++) {
            const ph = (i * 0.25 + (sec * 0.08 * speed) % 0.25);
            const aw = ph * w * 0.72;
            const ah = ph * h * 0.85;
            ctx.beginPath();
            ctx.moveTo(cx - aw / 2, h);
            ctx.lineTo(cx - aw / 2, h - ah * 0.55);
            ctx.quadraticCurveTo(cx, h - ah * 1.12, cx + aw / 2, h - ah * 0.55);
            ctx.lineTo(cx + aw / 2, h);
            ctx.stroke();
          }
          break;
        }

        case 'orbital-rings-3d': {
          const cx = w * 0.5;
          const cy = h * 0.5;
          const baseR = Math.min(w, h) * 0.36;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.1 + beat * 0.05).toFixed(3)})`;
          ctx.lineWidth = 0.95;
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(sec * (0.14 + i * 0.07) * (i % 2 === 0 ? 1 : -1) * speed + i);
            ctx.beginPath();
            ctx.ellipse(0, 0, baseR * (0.75 + i * 0.2), baseR * (0.22 + i * 0.08), 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          break;
        }

        case 'biolum-spores': {
          for (let i = 0; i < 24; i++) {
            const s = seeds[i];
            const x = ((s.x + Math.sin(sec * 0.5 + s.p) * 0.06 + 1) % 1) * w;
            const y = ((s.y + Math.cos(sec * 0.4 + s.p) * 0.06 + 1) % 1) * h;
            const pulse = 0.4 + 0.6 * Math.sin(sec * 1.8 + s.p);
            const r = (2 + s.s * 4) * (0.8 + beat * 0.3);
            ctx.fillStyle = st.isLightTheme
              ? `rgba(22,22,24,${(0.08 * pulse).toFixed(3)})`
              : `rgba(120, 245, 225, ${(0.14 * pulse).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'magnetic-field': {
          const cx = w * 0.5;
          const cy = h * 0.5;
          ctx.strokeStyle = `rgba(${rgb}, ${(0.08 + beat * 0.045).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          for (let i = 1; i <= 4; i++) {
            const rx = i * Math.min(w, h) * 0.11;
            const ry = i * Math.min(w, h) * 0.15 * (0.95 + Math.sin(sec * 0.8 + i) * 0.08);
            ctx.beginPath();
            ctx.ellipse(cx - rx * 0.65, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx + rx * 0.65, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }

        case 'silk-ribbons': {
          for (let r = 0; r < 3; r++) {
            ctx.strokeStyle = `rgba(${rgb}, ${(0.085 + beat * 0.045).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 28) {
              const y =
                h * (0.34 + r * 0.16) +
                Math.sin(x * 0.0045 + sec * (0.7 + r * 0.2) * speed + r) * 38 +
                Math.cos(x * 0.009 - sec * 0.5 * speed) * 14;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          break;
        }

        case 'eclipse-corona': {
          const cx = w * 0.5;
          const cy = h * 0.5;
          const r = Math.min(w, h) * (0.24 + beat * 0.03);
          const grad = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.65);
          grad.addColorStop(0, `rgba(${rgb}, ${(0.18 + beat * 0.12).toFixed(3)})`);
          grad.addColorStop(0.35, `rgba(${rgb}, ${(0.06 + beat * 0.04).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.65, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="lyra-ambient-motif-canvas" aria-hidden="true" />;
};
