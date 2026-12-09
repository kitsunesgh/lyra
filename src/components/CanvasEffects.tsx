import React, { useEffect, useRef } from 'react';
import { VisualSettings } from '../types';

interface CanvasEffectsProps {
  settings: VisualSettings;
  isLightTheme: boolean;
  albumArt?: string;
  beatEnergy: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  phase: number;
}

export const CanvasEffects: React.FC<CanvasEffectsProps> = ({
  settings,
  isLightTheme,
  albumArt,
  beatEnergy,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<DustParticle[]>([]);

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

    if (particlesRef.current.length === 0) {
      particlesRef.current = Array.from({ length: 46 }, () => ({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.00018,
        vy: -0.00008 - Math.random() * 0.00022,
        r: 0.6 + Math.random() * 1.5,
        a: 0.1 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    let rafId = 0;
    const render = (time: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (!isLightTheme && (settings.grain || settings.theme === 'crt-spatial' || settings.theme === 'ghost-serif')) {
        const isAmber = settings.theme === 'amber-hud';
        const colorBase = isAmber ? '255, 200, 120' : '255, 255, 255';
        for (const p of particlesRef.current) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          const twinkle = 0.55 + 0.45 * Math.sin(time * 0.0016 + p.phase);
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${colorBase}, ${(p.a * twinkle).toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isLightTheme, settings.grain, settings.theme]);

  const showScanlines = settings.scanlines || settings.theme === 'crt-spatial';

  return (
    <>
      {/* Hidden SVG filter definitions used by distressed & chromatic themes */}
      <svg className="lyra-svg-defs" aria-hidden="true">
        <defs>
          <filter id="lyra-distress" x="-8%" y="-15%" width="116%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.035 0.16"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="3.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Optional blurred ambient album art glow */}
      {settings.ambientGlow && !isLightTheme && albumArt && (
        <div
          className="lyra-ambient-art"
          style={{
            backgroundImage: `url(${albumArt})`,
            opacity: 0.14 + beatEnergy * 0.08,
            transform: `scale(${1.22 + beatEnergy * 0.04})`,
          }}
        />
      )}

      {/* Floating dust motes canvas */}
      <canvas ref={canvasRef} className="lyra-dust-canvas" aria-hidden="true" />

      {/* Subtle film grain overlay */}
      {settings.grain && !isLightTheme && <div className="lyra-grain-overlay" aria-hidden="true" />}

      {/* CRT / LCD scanlines + pixel grid */}
      {showScanlines && !isLightTheme && (
        <div
          className={`lyra-scanlines-overlay ${settings.theme === 'crt-spatial' ? 'is-heavy' : ''}`}
          aria-hidden="true"
        />
      )}

      {/* Cinematic dark edge vignette */}
      {!isLightTheme && <div className="lyra-vignette" aria-hidden="true" />}
    </>
  );
};
