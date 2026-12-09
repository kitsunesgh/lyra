import React, { useMemo, useRef } from 'react';
import { ActiveLyricContext, LyricLine, TempoProfile, VisualSettings } from '../../types';
import {
  computeLineChoreography,
  computeWordMotion,
  easeInOutSine,
  easeOutQuint,
  smartLower,
  smartUpper,
} from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

type MotionStyle =
  | 'spatial-orbit'
  | 'luminance-sweep'
  | 'overlay-pop'
  | 'parallax-echo'
  | 'studio-glide'
  | 'impact-surge';

const MOTION_STYLES: MotionStyle[] = [
  'luminance-sweep',
  'overlay-pop',
  'spatial-orbit',
  'parallax-echo',
  'studio-glide',
  'impact-surge',
];

function pickMotionStyle(activeIndex: number, line: LyricLine | null): MotionStyle {
  const words = line?.words.length ?? 0;
  let hash = Math.abs(activeIndex * 31 + words * 13);
  const text = line?.text ?? '';
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 33 + text.charCodeAt(i)) >>> 0;
  }
  const idx = (hash + activeIndex) % MOTION_STYLES.length;
  const prevIdx = ((hash + Math.max(0, activeIndex - 1)) % MOTION_STYLES.length);
  return MOTION_STYLES[idx === prevIdx ? (idx + 1) % MOTION_STYLES.length : idx];
}

interface OutgoingSnapshot {
  line: LyricLine;
  activeIndex: number;
  style: MotionStyle;
  finalProgress: number;
  startedAt: number;
}

interface LayerProps {
  line: LyricLine;
  activeIndex: number;
  style: MotionStyle;
  lineProgress: number;
  progressMs: number;
  beatEnergy: number;
  spectrum: number[];
  tempo: TempoProfile;
  settings: VisualSettings;
  isOutgoing?: boolean;
  fadeOpacity: number;
  exitProgress?: number; // 0..1 while dissolving out
}

const MixMotionLayer: React.FC<LayerProps> = ({
  line,
  activeIndex,
  style,
  lineProgress,
  progressMs,
  beatEnergy,
  spectrum,
  tempo,
  settings,
  isOutgoing = false,
  fadeOpacity,
  exitProgress = 0,
}) => {
  const bloom = settings.bloom;
  const words = line.words;
  const motifs = useMemo(() => findLineMotifs(words), [words]);
  const motifByWord = useMemo(() => {
    const map = new Map<number, (typeof motifs)[number]>();
    motifs.forEach((m) => map.set(m.wordIndex, m));
    return map;
  }, [motifs]);

  const choreo = computeLineChoreography(
    line,
    activeIndex,
    lineProgress,
    progressMs,
    beatEnergy,
    tempo,
    settings.motionIntensity,
    motifs[0]?.wordIndex,
  );

  const glowShadow = settings.chromatic
    ? `${(-2.1 * bloom).toFixed(1)}px 0 ${(7 * bloom).toFixed(1)}px rgba(130, 225, 255, 0.45), ${(2.1 * bloom).toFixed(1)}px 0 ${(7 * bloom).toFixed(1)}px rgba(255, 130, 195, 0.4), 0 0 ${(20 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.88), 0 0 ${(52 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.34)`
    : `0 0 ${(18 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.9), 0 0 ${(48 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.38)`;

  // Outgoing lines softly recede in depth + Gaussian blur; incoming lines glide forward into focus
  const exitEase = easeInOutSine(exitProgress);
  const exitBlur = isOutgoing ? exitEase * 13 : 0;
  const exitZ = isOutgoing ? -exitEase * 110 : 0;
  const exitY = isOutgoing ? -exitEase * 24 : 0;
  const exitScale = isOutgoing ? 1 - exitEase * 0.08 : 1;

  const layerTransform = `translate3d(0, ${exitY.toFixed(1)}px, ${exitZ.toFixed(1)}px) scale(${exitScale.toFixed(3)})`;

  // 1. LUMINANCE SWEEP MOTION (per-letter light wave across editorial serif)
  if (style === 'luminance-sweep') {
    let cursor = 0;
    const wordMeta = words.map((w, idx) => {
      const upper = smartUpper(w.text, line.text);
      const chars = Array.from(upper);
      const startChar = cursor;
      cursor += chars.length + 1;
      return { idx, chars, startChar };
    });
    const totalChars = Math.max(1, cursor - 1);
    const sweepPos = Math.min(1.08, lineProgress * 1.1) * totalChars;

    return (
      <div
        className="mix-layer mix-style-luminance"
        style={{
          opacity: fadeOpacity,
          filter: exitBlur > 0.2 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
          transform: layerTransform,
          letterSpacing: `${(0.015 + choreo.trackingBoost * 0.6).toFixed(3)}em`,
        }}
      >
        {wordMeta.map(({ idx, chars, startChar }) => {
          const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
          const wordSweep = (sweepPos - startChar + 0.5) / Math.max(1, chars.length);

          return (
            <span key={idx} className="luminance-word-wrap">
              {motifMatch && (
                <WordMotifBadge
                  motif={motifMatch.motif}
                  revealProgress={wordSweep}
                  beatEnergy={beatEnergy}
                  progressMs={progressMs}
                  tone="white"
                  size={28}
                />
              )}
              {chars.map((char, cIdx) => {
                const lit = Math.max(0, Math.min(1, (sweepPos - (startChar + cIdx) + 0.5) / 1.7));
                return (
                  <span
                    key={cIdx}
                    className="luminance-char"
                    style={{
                      color: lit > 0.15 ? '#ffffff' : 'rgba(255,255,255,0.38)',
                      opacity: 0.24 + lit * 0.76,
                      textShadow:
                        lit > 0.08
                          ? `0 0 ${(14 * bloom * lit).toFixed(1)}px rgba(255,255,255,${(lit * 0.9).toFixed(2)}), 0 0 ${(38 * bloom * lit).toFixed(1)}px rgba(255,255,255,${(lit * 0.42).toFixed(2)})`
                          : 'none',
                    }}
                  >
                    {char}
                  </span>
                );
              })}
              {idx < wordMeta.length - 1 && <span className="luminance-space"> </span>}
            </span>
          );
        })}
      </div>
    );
  }

  // 2. SPATIAL ORBIT MOTION (3D scattered cluster with vertical connectors)
  if (style === 'spatial-orbit') {
    const count = words.length;
    return (
      <div
        className="mix-layer mix-style-spatial"
        style={{
          opacity: fadeOpacity,
          filter: exitBlur > 0.2 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
          transform: layerTransform,
        }}
      >
        <div className="mix-spatial-box">
          {words.map((w, i) => {
            const norm = count <= 1 ? 0 : (i / (count - 1)) * 2 - 1;
            const wave = Math.sin(choreo.seed * 0.17 + i * 2.1);
            const wave2 = Math.cos(choreo.seed * 0.11 + i * 1.8);
            const isVert = w.isConnector && count > 2 && (i + choreo.seed) % 2 === 0;
            const isHero = i === choreo.heroWordIndex;
            const rawReveal = (lineProgress - w.startRatio * 0.65) / 0.22;
            const rev = easeOutQuint(rawReveal);
            const motifMatch = settings.wordIcons ? motifByWord.get(i) : undefined;

            const xPct = 50 + norm * 30 + wave * 4;
            const yPct = 50 + (isVert ? -14 : wave2 * 16 + norm * 8);
            const zPx = isHero ? 56 : wave * 28;
            const sc = isVert ? 0.56 : isHero ? 1.28 : 0.9;
            const rot = isVert ? -90 : wave * 4;
            const blur = (1 - rev) * 8;

            return (
              <span
                key={i}
                className={`mix-spatial-word ${isVert ? 'is-connector' : ''}`}
                style={{
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  opacity: 0.12 + rev * 0.88,
                  textShadow: glowShadow,
                  filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
                  transform: `translate(-50%, -50%) translate3d(${(wave * 14 * lineProgress).toFixed(1)}px, ${((1 - rev) * 24 + wave2 * 10 * lineProgress).toFixed(1)}px, ${zPx.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${(sc * (0.85 + rev * 0.15)).toFixed(3)})`,
                }}
              >
                {motifMatch && !isVert && (
                  <WordMotifBadge
                    motif={motifMatch.motif}
                    revealProgress={rawReveal}
                    beatEnergy={beatEnergy}
                    progressMs={progressMs}
                    tone="white"
                    size={26}
                  />
                )}
                {smartLower(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. PARALLAX ECHO MOTION (opposing giant echo behind serif kinetic words)
  if (style === 'parallax-echo') {
    const echoScale = 1.44 + lineProgress * 0.22 * settings.motionIntensity + beatEnergy * 0.03;
    const echoDriftX = (0.5 - lineProgress) * 48 * settings.motionIntensity;

    return (
      <div
        className="mix-layer mix-style-echo"
        style={{
          opacity: fadeOpacity,
          filter: exitBlur > 0.2 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
          transform: layerTransform,
        }}
      >
        <div
          className="mix-echo-bg"
          aria-hidden="true"
          style={{
            opacity: 0.09 + beatEnergy * 0.04,
            transform: `translate3d(${echoDriftX.toFixed(1)}px, 0, -60px) scale(${echoScale.toFixed(3)})`,
          }}
        >
          {smartUpper(line.text, line.text)}
        </div>
        <div
          className={`mix-word-flow font-serif ${choreo.italicStyle ? 'is-italic' : ''}`}
          style={{ letterSpacing: `${choreo.trackingBoost.toFixed(3)}em` }}
        >
          {words.map((w, idx) => {
            const m = computeWordMotion(
              idx,
              words.length,
              w.startRatio,
              w.endRatio,
              w.isConnector,
              lineProgress,
              choreo,
              tempo,
              settings.motionIntensity,
            );
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            const rawReveal = (lineProgress - w.startRatio * 0.72) / 0.2;
            return (
              <span
                key={idx}
                className={`mix-word ${m.isHero ? 'is-hero' : ''}`}
                style={{
                  opacity: m.opacity,
                  textShadow: glowShadow,
                  filter: m.blur > 0.2 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                  transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, ${m.zOffset.toFixed(1)}px) rotate(${m.rotate.toFixed(1)}deg) scale(${m.scale.toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge
                    motif={motifMatch.motif}
                    revealProgress={rawReveal}
                    beatEnergy={beatEnergy}
                    progressMs={progressMs}
                    tone="white"
                    size={28}
                  />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. STUDIO GLIDE MOTION (asymmetric tilted kinetic cadence + minimal live pulse bar)
  if (style === 'studio-glide') {
    return (
      <div
        className="mix-layer mix-style-studio"
        style={{
          opacity: fadeOpacity,
          filter: exitBlur > 0.2 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
          transform: `${layerTransform} rotate(-2.6deg)`,
        }}
      >
        <div className="mix-studio-stack">
          <div className="mix-word-flow font-sans align-left">
            {words.map((w, idx) => {
              const m = computeWordMotion(
                idx,
                words.length,
                w.startRatio,
                w.endRatio,
                w.isConnector,
                lineProgress,
                choreo,
                tempo,
                settings.motionIntensity * 0.85,
              );
              const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
              const rawReveal = (lineProgress - w.startRatio * 0.72) / 0.18;
              return (
                <span
                  key={idx}
                  className={`mix-word ${m.isHero ? 'is-hero' : ''}`}
                  style={{
                    opacity: m.opacity,
                    textShadow: glowShadow,
                    filter: m.blur > 0.25 ? `blur(${(m.blur * 0.75).toFixed(1)}px)` : 'none',
                    transform: `translate3d(${(m.xOffset * 0.65).toFixed(1)}px, ${(m.yOffset * 0.7).toFixed(1)}px, 0) scale(${m.scale.toFixed(3)})`,
                  }}
                >
                  {motifMatch && (
                    <WordMotifBadge
                      motif={motifMatch.motif}
                      revealProgress={rawReveal}
                      beatEnergy={beatEnergy}
                      progressMs={progressMs}
                      tone="white"
                      size={26}
                    />
                  )}
                  {w.text}
                </span>
              );
            })}
          </div>
          <div className="mix-mini-spectrum" aria-hidden="true">
            {spectrum.slice(0, 18).map((lvl, i) => (
              <span key={i} style={{ height: `${Math.round(14 + lvl * 86)}%` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 5. OVERLAY POP & 6. IMPACT SURGE MOTIONS (stacked opposing rows / condensed impact bloom)
  const isImpact = style === 'impact-surge';
  const indexed = words.map((segment, index) => ({ segment, index }));
  const rows =
    indexed.length <= 2
      ? [indexed]
      : indexed.length >= 6
        ? [
            indexed.slice(0, Math.ceil(indexed.length / 3)),
            indexed.slice(Math.ceil(indexed.length / 3), Math.ceil((indexed.length * 2) / 3)),
            indexed.slice(Math.ceil((indexed.length * 2) / 3)),
          ]
        : [indexed.slice(0, Math.ceil(indexed.length / 2)), indexed.slice(Math.ceil(indexed.length / 2))];

  return (
    <div
      className={`mix-layer ${isImpact ? 'mix-style-impact' : 'mix-style-overlay'}`}
      style={{
        opacity: fadeOpacity,
        filter: exitBlur > 0.2 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
        transform: `${layerTransform} rotate(${isImpact ? 0 : -2.2}deg)`,
        letterSpacing: `${(isImpact ? 0.03 + choreo.trackingBoost : choreo.trackingBoost * 0.6).toFixed(3)}em`,
      }}
    >
      {rows.map((row, rIdx) => {
        const rowShift = (rIdx % 2 === 0 ? 1 : -1) * (lineProgress - 0.5) * 26 * settings.motionIntensity;
        return (
          <div
            key={rIdx}
            className="overlay-row"
            style={{ transform: `translate3d(${rowShift.toFixed(1)}px, 0, 0)` }}
          >
            {row.map(({ segment, index }) => {
              const m = computeWordMotion(
                index,
                words.length,
                segment.startRatio,
                segment.endRatio,
                segment.isConnector,
                lineProgress,
                choreo,
                tempo,
                settings.motionIntensity,
              );
              const motifMatch = settings.wordIcons ? motifByWord.get(index) : undefined;
              const rawReveal = (lineProgress - segment.startRatio * 0.72) / 0.18;

              return (
                <span
                  key={index}
                  className={`mix-word ${isImpact ? 'font-impact' : 'font-sans-bold'} ${m.isHero ? 'is-hero' : ''}`}
                  style={{
                    opacity: m.opacity,
                    textShadow: glowShadow,
                    filter: m.blur > 0.2 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                    transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, ${m.zOffset.toFixed(1)}px) rotate(${m.rotate.toFixed(1)}deg) scale(${m.scale.toFixed(3)})`,
                  }}
                >
                  {motifMatch && (
                    <WordMotifBadge
                      motif={motifMatch.motif}
                      revealProgress={rawReveal}
                      beatEnergy={beatEnergy}
                      progressMs={progressMs}
                      tone="white"
                      size={isImpact ? 32 : 28}
                    />
                  )}
                  {smartUpper(segment.text, line.text)}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/**
 * KINETIC MIX — Master Seamless Motion-Only Mode:
 * Keeps a single unified dark editorial canvas (zero abrupt theme/color flashes)
 * while blending all 6 motion-animation languages seamlessly using:
 *  1) A continuously damped Steadicam camera that NEVER snaps across line boundaries
 *  2) A dual-layer overlapping crossfade buffer so the previous line glides out
 *     into soft depth-of-field blur as the next line flows into sharp focus.
 */
export const KineticMixTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, activeIndex, lineProgress, progressMs, beatEnergy, spectrum, tempo, settings } = ctx;

  // Track line transitions synchronously during render so outgoing crossfade starts on the exact frame
  const prevStateRef = useRef<{
    line: LyricLine | null;
    activeIndex: number;
    style: MotionStyle;
    progress: number;
  }>({
    line: currentLine,
    activeIndex,
    style: pickMotionStyle(activeIndex, currentLine),
    progress: lineProgress,
  });

  const outgoingRef = useRef<OutgoingSnapshot | null>(null);
  const currentStyle = useMemo(() => pickMotionStyle(activeIndex, currentLine), [activeIndex, currentLine]);

  if (currentLine && prevStateRef.current.line && currentLine.id !== prevStateRef.current.line.id) {
    outgoingRef.current = {
      line: prevStateRef.current.line,
      activeIndex: prevStateRef.current.activeIndex,
      style: prevStateRef.current.style,
      finalProgress: prevStateRef.current.progress,
      startedAt: performance.now(),
    };
  }
  prevStateRef.current = {
    line: currentLine,
    activeIndex,
    style: currentStyle,
    progress: lineProgress,
  };

  // Tempo-scaled crossfade window (520ms on hype, 720ms groove, 920ms slow)
  const crossfadeMs = tempo.vibe === 'hype' ? 520 : tempo.vibe === 'slow' ? 920 : 720;
  const now = performance.now();
  let activeOutgoing: { snap: OutgoingSnapshot; exitProgress: number } | null = null;
  if (outgoingRef.current) {
    const elapsed = now - outgoingRef.current.startedAt;
    if (elapsed < crossfadeMs) {
      activeOutgoing = {
        snap: outgoingRef.current,
        exitProgress: Math.max(0, Math.min(1, elapsed / crossfadeMs)),
      };
    } else {
      outgoingRef.current = null;
    }
  }

  // Compute target camera trajectory & continuously damp it like a Steadicam gimbal!
  const targetChoreo = computeLineChoreography(
    currentLine,
    activeIndex,
    lineProgress,
    progressMs,
    beatEnergy,
    tempo,
    settings.motionIntensity,
  );

  const camRef = useRef({
    tx: 0,
    ty: 0,
    tz: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    scale: 1,
    lastTs: performance.now(),
  });

  const dtSec = Math.min(0.05, Math.max(0.004, (now - camRef.current.lastTs) / 1000));
  camRef.current.lastTs = now;
  // Exponential frame-rate-independent smoothing factor (silky & responsive to tempo)
  const smoothRate = 5.2 * tempo.motionSpeed;
  const alpha = 1 - Math.exp(-smoothRate * dtSec);

  const tgt = targetChoreo.cameraTransform;
  camRef.current.tx += (tgt.tx - camRef.current.tx) * alpha;
  camRef.current.ty += (tgt.ty - camRef.current.ty) * alpha;
  camRef.current.tz += (tgt.tz - camRef.current.tz) * alpha;
  camRef.current.rx += (tgt.rx * 0.72 - camRef.current.rx) * alpha;
  camRef.current.ry += (tgt.ry * 0.72 - camRef.current.ry) * alpha;
  camRef.current.rz += (tgt.rz * 0.78 - camRef.current.rz) * alpha;
  camRef.current.scale += (tgt.scale - camRef.current.scale) * alpha;

  const cam = camRef.current;
  const enterFade = easeOutQuint(Math.min(1, lineProgress / Math.max(0.11, tempo.attackWindow * 0.75)));

  return (
    <div className="theme-stage theme-kinetic-mix">
      {/* Unified serene volumetric halo (constant dark canvas, never flashes) */}
      <div
        className="mix-ambient-halo"
        style={{
          opacity: 0.16 * settings.bloom + beatEnergy * 0.12,
          transform: `translate3d(${(cam.tx * 0.35).toFixed(1)}px, ${(cam.ty * 0.35).toFixed(1)}px, 0) scale(${(0.92 + beatEnergy * 0.15).toFixed(3)})`,
        }}
      />

      {/* Ultra-subtle orbiting minimal guide crosshair that breathes gently with the song */}
      <svg className="mix-hairline-bg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g
          transform={`translate(${(600 + cam.tx * 0.25).toFixed(1)} ${(337 + cam.ty * 0.25).toFixed(1)}) rotate(${((progressMs / 1000) * 3.2 * tempo.motionSpeed).toFixed(2)}) scale(${(1 + beatEnergy * 0.03).toFixed(3)})`}
          stroke="rgba(255, 255, 255, 0.07)"
          fill="none"
          strokeWidth="0.9"
        >
          <circle r="215" strokeDasharray="3 10" />
          <line x1="-320" y1="0" x2="320" y2="0" strokeOpacity="0.45" />
          <line x1="0" y1="-260" x2="0" y2="260" strokeOpacity="0.45" />
        </g>
      </svg>

      {/* Continuously damped 3D Steadicam Stage */}
      <div
        className="mix-camera"
        style={{
          transform: `perspective(1000px) translate3d(${cam.tx.toFixed(1)}px, ${cam.ty.toFixed(1)}px, ${cam.tz.toFixed(1)}px) rotateX(${cam.rx.toFixed(2)}deg) rotateY(${cam.ry.toFixed(2)}deg) rotateZ(${cam.rz.toFixed(2)}deg) scale(${cam.scale.toFixed(3)})`,
        }}
      >
        {/* Outgoing line dissolving smoothly into soft depth blur */}
        {activeOutgoing && (
          <MixMotionLayer
            key={`out-${activeOutgoing.snap.line.id}`}
            line={activeOutgoing.snap.line}
            activeIndex={activeOutgoing.snap.activeIndex}
            style={activeOutgoing.snap.style}
            lineProgress={Math.min(1, activeOutgoing.snap.finalProgress + activeOutgoing.exitProgress * 0.12)}
            progressMs={progressMs}
            beatEnergy={beatEnergy}
            spectrum={spectrum}
            tempo={tempo}
            settings={settings}
            isOutgoing
            fadeOpacity={1 - easeInOutSine(activeOutgoing.exitProgress)}
            exitProgress={activeOutgoing.exitProgress}
          />
        )}

        {/* Active incoming line flowing seamlessly into focus */}
        {currentLine && (
          <MixMotionLayer
            key={`in-${currentLine.id}`}
            line={currentLine}
            activeIndex={activeIndex}
            style={currentStyle}
            lineProgress={lineProgress}
            progressMs={progressMs}
            beatEnergy={beatEnergy}
            spectrum={spectrum}
            tempo={tempo}
            settings={settings}
            fadeOpacity={Math.max(0.15, enterFade)}
          />
        )}
      </div>
    </div>
  );
};
