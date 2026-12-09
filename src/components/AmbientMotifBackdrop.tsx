import React, { useEffect, useRef } from 'react';
import { SemanticMotifId } from '../lib/semanticIcons';
import { TempoProfile } from '../types';

type LoopKind =
  | 'embers'
  | 'rain'
  | 'snow'
  | 'lightning'
  | 'cosmos'
  | 'waves'
  | 'smoke'
  | 'warp'
  | 'cyber'
  | 'heartbeat'
  | 'glint'
  | 'radar'
  | 'sonic'
  | 'petals'
  | 'none';

function motifToLoop(motif: SemanticMotifId | undefined): LoopKind {
  if (!motif) return 'none';
  switch (motif) {
    case 'flame':
    case 'volcano':
    case 'phoenix':
    case 'dragon':
    case 'heart-fire':
    case 'candle':
    case 'lantern':
      return 'embers';
    case 'rain':
    case 'broken-heart':
    case 'umbrella':
      return 'rain';
    case 'snow':
      return 'snow';
    case 'lightning':
    case 'tornado':
    case 'bomb':
      return 'lightning';
    case 'star':
    case 'moon':
    case 'planet':
    case 'comet':
    case 'blackhole':
    case 'infinity':
    case 'sun':
      return 'cosmos';
    case 'wave':
    case 'anchor':
    case 'shark':
    case 'bridge':
    case 'lighthouse':
      return 'waves';
    case 'smoke':
    case 'ghost':
    case 'cigarette':
    case 'skull':
    case 'vampire':
    case 'spider':
    case 'mask':
      return 'smoke';
    case 'speed':
    case 'plane':
    case 'rocket-boost':
    case 'train':
      return 'warp';
    case 'cyber':
    case 'atom':
    case 'phone':
    case 'tv':
    case 'radio':
    case 'camera':
      return 'cyber';
    case 'heart':
    case 'blood':
    case 'syringe':
    case 'brain':
      return 'heartbeat';
    case 'crown':
    case 'diamond':
    case 'money':
    case 'ring':
    case 'trophy':
    case 'castle':
    case 'crystal-ball':
      return 'glint';
    case 'glock':
    case 'crosshair':
    case 'blade':
    case 'shield':
    case 'axe':
    case 'bow':
    case 'horns':
    case 'wolf':
    case 'lion':
    case 'snake':
    case 'scorpion':
      return 'radar';
    case 'music':
    case 'mic':
    case 'headphones':
    case 'vinyl':
    case 'guitar':
    case 'piano':
    case 'drum':
      return 'sonic';
    case 'wings':
    case 'butterfly':
    case 'rose':
    case 'feather':
    case 'raven':
    case 'owl':
    case 'halo':
      return 'petals';
    default:
      return 'cosmos';
  }
}

interface AmbientMotifBackdropProps {
  motif?: SemanticMotifId;
  tempo: TempoProfile;
  beatEnergy: number;
  isLightTheme: boolean;
  enabled: boolean;
}

/**
 * Minimal, tasteful, screen-blended animated motion-GIF-style loops passing softly
 * behind lyrics (embers, rain, snow, lightning arcs, ocean waves, warp speed,
 * ECG heartbeat, radar sweep, sonic rings, star trails, diamond glints) plus
 * a dynamic Rock-Drop crescendo shockwave ripple when tempo accelerates!
 */
export const AmbientMotifBackdrop: React.FC<AmbientMotifBackdropProps> = ({
  motif,
  tempo,
  beatEnergy,
  isLightTheme,
  enabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    motif,
    tempo,
    beatEnergy,
    isLightTheme,
    enabled,
    shockwave: 0,
    prevPhase: tempo.phase,
  });

  // Trigger shockwave ripple whenever song transitions into a high-tempo rock drop!
  if (tempo.phase === 'drop' && stateRef.current.prevPhase !== 'drop') {
    stateRef.current.shockwave = 1;
  }
  stateRef.current.prevPhase = tempo.phase;
  stateRef.current.motif = motif;
  stateRef.current.tempo = tempo;
  stateRef.current.beatEnergy = beatEnergy;
  stateRef.current.isLightTheme = isLightTheme;
  stateRef.current.enabled = enabled;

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

    // Pre-seeded reusable particle array for zero GC jank
    const seeds = Array.from({ length: 42 }, (_, i) => ({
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
      const rgb = st.isLightTheme ? '22, 22, 24' : '240, 244, 255';

      // 1. Rock Drop / Crescendo Shockwave Ripple (fires even if ambient loop is off!)
      if (st.shockwave > 0.01) {
        const prog = 1 - st.shockwave;
        const maxR = Math.hypot(w, h) * 0.56;
        ctx.save();
        ctx.strokeStyle = `rgba(${rgb}, ${(st.shockwave * 0.42).toFixed(3)})`;
        ctx.lineWidth = 2.5 * st.shockwave + 0.6;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, prog * maxR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${rgb}, ${(st.shockwave * 0.18).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, Math.max(0, prog * maxR - 42), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        st.shockwave *= 0.945;
      }

      if (!st.enabled) {
        rafId = requestAnimationFrame(render);
        return;
      }

      // During a rock DROP without a specific icon, automatically run warp/embers energy!
      let kind = motifToLoop(st.motif);
      if (kind === 'none' && st.tempo.phase === 'drop') {
        kind = 'warp';
      }

      ctx.save();

      if (kind === 'embers') {
        // Soft rising fire ember sparks drifting upward behind the lyric
        for (const s of seeds) {
          const y = (1 - ((s.y + sec * 0.14 * s.s * speed) % 1)) * h;
          const x = (s.x + Math.sin(sec * 1.4 + s.p) * 0.04) * w;
          const a = (0.14 + beat * 0.18) * (1 - Math.abs(y / h - 0.5) * 1.1);
          if (a <= 0.02) continue;
          ctx.fillStyle = st.isLightTheme
            ? `rgba(22, 22, 24, ${a.toFixed(3)})`
            : `rgba(255, 195, 130, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.3 + s.s * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'rain') {
        // Silky diagonal rain streaks
        ctx.strokeStyle = `rgba(${rgb}, ${(0.14 + beat * 0.08).toFixed(3)})`;
        ctx.lineWidth = 1;
        for (const s of seeds) {
          const y = ((s.y + sec * 0.55 * s.s * speed) % 1.15 - 0.08) * h;
          const x = ((s.x - sec * 0.12 * s.s + 10) % 1) * w;
          const len = 18 + s.s * 26;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - len * 0.25, y + len);
          ctx.stroke();
        }
      } else if (kind === 'snow') {
        // Gentle drifting frost crystals
        for (const s of seeds) {
          const y = ((s.y + sec * 0.08 * s.s * speed) % 1) * h;
          const x = ((s.x + Math.sin(sec * 0.8 + s.p) * 0.05 + 1) % 1) * w;
          ctx.fillStyle = `rgba(${rgb}, ${(0.12 + s.s * 0.14).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.2 + s.s * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'lightning') {
        // Crisp minimalist forked lightning arc illuminating briefly on strong beats
        if (beat > 0.52) {
          const alpha = (beat - 0.5) * 0.55;
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          const startX = w * (0.25 + ((Math.floor(sec * 4) * 0.37) % 0.5));
          let cx = startX;
          let cy = 0;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          for (let step = 1; step <= 7; step++) {
            cx += Math.sin(sec * 17 + step * 3.1) * 38;
            cy = (step / 7) * h * 0.85;
            ctx.lineTo(cx, cy);
          }
          ctx.stroke();
        }
      } else if (kind === 'waves') {
        // Fluid sine-wave ocean ribbons
        for (let row = 0; row < 3; row++) {
          ctx.strokeStyle = `rgba(${rgb}, ${(0.11 + row * 0.035 + beat * 0.05).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          const baseY = h * (0.58 + row * 0.09);
          for (let x = 0; x <= w; x += 22) {
            const y =
              baseY +
              Math.sin(x * 0.008 + sec * (1.8 + row * 0.4) * speed + row) * (16 + beat * 12);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (kind === 'warp') {
        // Radial hyperspace light streaks rushing outward (great for speed & rock drops!)
        const cx = w / 2;
        const cy = h / 2;
        const maxD = Math.hypot(cx, cy);
        ctx.strokeStyle = `rgba(${rgb}, ${(0.12 + beat * 0.12 + st.tempo.surge * 0.1).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 28; i++) {
          const angle = (i / 28) * Math.PI * 2 + Math.sin(i) * 0.1;
          const phase = (sec * (0.48 + (i % 4) * 0.12) * speed + i * 0.17) % 1;
          const r1 = phase * maxD;
          const r2 = Math.min(maxD, r1 + 26 + phase * 68);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
          ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
          ctx.stroke();
        }
      } else if (kind === 'heartbeat') {
        // Minimal glowing ECG pulse tracing across center horizon
        ctx.strokeStyle = `rgba(${rgb}, ${(0.16 + beat * 0.14).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        const midY = h * 0.54;
        for (let x = 0; x <= w; x += 8) {
          const phase = ((x / w) * 3 - sec * 0.65 * speed + 10) % 1;
          let spike = 0;
          if (phase > 0.42 && phase < 0.46) spike = -14;
          else if (phase >= 0.46 && phase < 0.5) spike = -52 * (0.65 + beat * 0.6);
          else if (phase >= 0.5 && phase < 0.54) spike = 24;
          const y = midY + spike;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (kind === 'radar') {
        // Sweeping minimal tactical radar ring
        const cx = w / 2;
        const cy = h / 2;
        const r = Math.min(w, h) * 0.36;
        const angle = sec * 1.4 * speed;
        ctx.strokeStyle = `rgba(${rgb}, ${(0.14 + beat * 0.08).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
        ctx.stroke();
      } else if (kind === 'sonic') {
        // Concentric expanding sonic rings
        const cx = w / 2;
        const cy = h / 2;
        const maxR = Math.min(w, h) * 0.45;
        for (let i = 0; i < 4; i++) {
          const phase = (sec * 0.42 * speed + i * 0.25) % 1;
          ctx.strokeStyle = `rgba(${rgb}, ${((1 - phase) * (0.16 + beat * 0.1)).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, phase * maxR, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (kind === 'glint') {
        // Specular 4-point diamond stars flashing smoothly
        ctx.strokeStyle = `rgba(${rgb}, ${(0.18 + beat * 0.16).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 12; i++) {
          const s = seeds[i];
          const tw = Math.max(0, Math.sin(sec * 2.2 * speed + s.p));
          if (tw < 0.2) continue;
          const x = s.x * w;
          const y = s.y * h;
          const sz = (6 + s.s * 12) * tw;
          ctx.beginPath();
          ctx.moveTo(x - sz, y);
          ctx.lineTo(x + sz, y);
          ctx.moveTo(x, y - sz);
          ctx.lineTo(x, y + sz);
          ctx.stroke();
        }
      } else if (kind === 'cyber') {
        // Minimal vertical telemetry scan bars
        ctx.fillStyle = `rgba(${rgb}, ${(0.08 + beat * 0.06).toFixed(3)})`;
        for (let i = 0; i < 16; i++) {
          const s = seeds[i];
          const x = (i / 16 + 0.03) * w;
          const y = ((s.y + sec * 0.25 * s.s * speed) % 1.2 - 0.1) * h;
          ctx.fillRect(x, y, 1.5, 22 + s.s * 34);
        }
      } else if (kind === 'smoke') {
        // Ethereal slow-drifting circular mist puffs
        for (let i = 0; i < 7; i++) {
          const s = seeds[i];
          const x = ((s.x + sec * 0.025 * speed) % 1.3 - 0.15) * w;
          const y = (0.25 + s.y * 0.5) * h;
          const r = 90 + s.s * 120;
          const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
          grad.addColorStop(0, `rgba(${rgb}, ${(0.055 + beat * 0.025).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'petals') {
        // Graceful floating wing/petal arcs drifting upward
        ctx.strokeStyle = `rgba(${rgb}, ${(0.14 + beat * 0.09).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 16; i++) {
          const s = seeds[i];
          const y = (1 - ((s.y + sec * 0.09 * s.s * speed) % 1)) * h;
          const x = (s.x + Math.sin(sec * 1.1 + s.p) * 0.06) * w;
          const rot = Math.sin(sec + s.p) * 0.6;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, 7 * s.s, 2.5 * s.s, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (kind === 'cosmos') {
        // Twinkling constellation + occasional diagonal shooting star
        const shootPhase = (sec * 0.28 * speed) % 1;
        if (shootPhase < 0.25) {
          const p = shootPhase / 0.25;
          const sx = w * (0.78 - p * 0.48);
          const sy = h * (0.14 + p * 0.28);
          ctx.strokeStyle = `rgba(${rgb}, ${(Math.sin(p * Math.PI) * 0.34).toFixed(3)})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 58, sy - 32);
          ctx.stroke();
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
