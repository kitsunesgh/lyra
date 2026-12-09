import React, { useMemo, useRef } from 'react';
import { ActiveLyricContext, LyricLine, TempoProfile, VisualSettings } from '../../types';
import {
  computeLineChoreography,
  computeWordMotion,
  easeOutQuint,
  smartUpper,
} from '../../lib/choreography';
import {
  CinematicTransitionId,
  evaluateCinematicTransition,
  pickCinematicTransition,
} from '../../lib/transitions';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

type MixMotionLanguage =
  | 'whip-slam-overlay'
  | 'double-ghost-surge'
  | 'zoom-tunnel-burst'
  | 'hero-monolith'
  | 'diagonal-laser-slash'
  | 'kinetic-marquee-oppose'
  | 'spotlight-rack-focus'
  | 'horizon-mirror-split'
  | 'whip-pan-carousel'
  | 'impact-strobe-rails'
  | 'luminance-flare'
  | 'rgb-kinetic-split'
  | 'bracket-lock-grid'
  | 'slit-horizon-cut'
  | 'halation-italic-drift'
  | 'cathedral-distant-horizon'
  | 'orbital-wide-float'
  | 'prism-liquid-refract'
  | 'phantom-triple-ripple';

const SLOW_LANGUAGES: MixMotionLanguage[] = [
  'cathedral-distant-horizon',
  'halation-italic-drift',
  'luminance-flare',
  'phantom-triple-ripple',
  'horizon-mirror-split',
  'orbital-wide-float',
  'prism-liquid-refract',
  'spotlight-rack-focus',
];

const GROOVE_LANGUAGES: MixMotionLanguage[] = [
  'bracket-lock-grid',
  'double-ghost-surge',
  'slit-horizon-cut',
  'whip-pan-carousel',
  'kinetic-marquee-oppose',
  'spotlight-rack-focus',
  'prism-liquid-refract',
  'horizon-mirror-split',
  'orbital-wide-float',
  'phantom-triple-ripple',
];

const HYPE_LANGUAGES: MixMotionLanguage[] = [
  'whip-slam-overlay',
  'hero-monolith',
  'zoom-tunnel-burst',
  'diagonal-laser-slash',
  'rgb-kinetic-split',
  'impact-strobe-rails',
  'double-ghost-surge',
  'kinetic-marquee-oppose',
  'slit-horizon-cut',
  'bracket-lock-grid',
];

function hashLine(index: number, text: string): number {
  let h = (index + 7) * 2654435761;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return Math.abs(h >>> 0);
}

function pickMotionLanguage(
  activeIndex: number,
  line: LyricLine | null,
  tempo: TempoProfile,
): MixMotionLanguage {
  const text = line?.text ?? '';
  const wordCount = line?.words.length ?? 0;
  const h = hashLine(activeIndex, text);

  // Coordinate motion language pool directly with song tempo & section phase!
  let pool =
    tempo.phase === 'drop' || tempo.vibe === 'hype'
      ? HYPE_LANGUAGES
      : tempo.phase === 'calm' || tempo.vibe === 'slow'
        ? SLOW_LANGUAGES
        : GROOVE_LANGUAGES;

  if (wordCount <= 2) {
    pool =
      tempo.vibe === 'slow'
        ? ['cathedral-distant-horizon', 'luminance-flare', 'phantom-triple-ripple', 'halation-italic-drift']
        : ['hero-monolith', 'double-ghost-surge', 'zoom-tunnel-burst', 'impact-strobe-rails', 'rgb-kinetic-split'];
  }

  const idx = (h + activeIndex * 5) % pool.length;
  const prevIdx = (hashLine(Math.max(0, activeIndex - 1), 'prev') + Math.max(0, activeIndex - 1) * 5) % pool.length;
  return pool[idx === prevIdx ? (idx + 1) % pool.length : idx];
}

interface OutgoingSnapshot {
  line: LyricLine;
  activeIndex: number;
  language: MixMotionLanguage;
  transition: CinematicTransitionId;
  finalProgress: number;
  startedAt: number;
}

interface LayerProps {
  line: LyricLine;
  activeIndex: number;
  language: MixMotionLanguage;
  transition: CinematicTransitionId;
  lineProgress: number;
  progressMs: number;
  beatEnergy: number;
  tempo: TempoProfile;
  settings: VisualSettings;
  isOutgoing?: boolean;
  /** 0..1 for outgoing dissolve OR 0..1 for incoming arrival */
  transProgress: number;
}

const MixMotionLayer: React.FC<LayerProps> = ({
  line,
  activeIndex,
  language,
  transition,
  lineProgress,
  progressMs,
  beatEnergy,
  tempo,
  settings,
  isOutgoing = false,
  transProgress,
}) => {
  const bloom = settings.bloom;
  const amp = settings.motionIntensity * tempo.driftScale;
  const words = line.words;

  const motifs = useMemo(() => findLineMotifs(words), [words]);
  const motifByWord = useMemo(() => {
    const map = new Map<number, (typeof motifs)[number]>();
    motifs.forEach((m) => map.set(m.wordIndex, m));
    return map;
  }, [motifs]);

  const primaryMotif = settings.wordIcons ? motifs[0] : undefined;

  const choreo = computeLineChoreography(
    line,
    activeIndex,
    lineProgress,
    progressMs,
    beatEnergy,
    tempo,
    settings.motionIntensity,
    primaryMotif?.wordIndex,
  );

  // Dynamic velocity-boosted RGB chromatic split on kicks & arrivals
  const velocityBoost = isOutgoing ? transProgress * 2.5 : (1 - easeOutQuint(transProgress)) * 3.0;
  const rgbShift = (1.9 + beatEnergy * 2.4 + velocityBoost) * bloom;

  const glowShadow = settings.chromatic
    ? `${(-rgbShift).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(95, 228, 255, 0.56), ${rgbShift.toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(255, 80, 165, 0.5), 0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.94), 0 0 ${(58 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.42)`
    : `0 0 ${(20 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.95), 0 0 ${(54 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.44)`;

  const tr = evaluateCinematicTransition(transition, isOutgoing, transProgress, amp);

  const indexed = words.map((segment, index) => ({ segment, index }));
  const splitRows = () => {
    if (indexed.length <= 2) return [indexed];
    if (indexed.length >= 6) {
      const a = Math.ceil(indexed.length / 3);
      const b = Math.ceil((indexed.length * 2) / 3);
      return [indexed.slice(0, a), indexed.slice(a, b), indexed.slice(b)];
    }
    const mid = Math.ceil(indexed.length / 2);
    return [indexed.slice(0, mid), indexed.slice(mid)];
  };

  // Large atmospheric semantic silhouette behind the active phrase when matched!
  const renderBackdropEmblem = () =>
    primaryMotif && !isOutgoing ? (
      <div
        className="mix-semantic-backdrop"
        style={{
          opacity: (0.14 + beatEnergy * 0.14) * tr.opacity,
          transform: `scale(${(0.92 + beatEnergy * 0.16 + lineProgress * 0.1).toFixed(3)}) rotate(${(Math.sin(progressMs * 0.0022) * 7).toFixed(1)}deg)`,
        }}
        aria-hidden="true"
      >
        <SemanticIcon motif={primaryMotif.motif} size={250} strokeWidth={1.1} />
      </div>
    ) : null;

  // 1. HERO MONOLITH — Small wide-tracked setup above + MASSIVE Impact Hero Word crowned by icon!
  if (language === 'hero-monolith') {
    const heroIdx = choreo.heroWordIndex;
    const heroWord = words[heroIdx];
    const leadWords = indexed.filter((x) => x.index !== heroIdx);
    const heroReveal = easeOutQuint(Math.min(1, lineProgress / 0.24));
    const heroMotif = settings.wordIcons ? motifByWord.get(heroIdx) : undefined;

    return (
      <div
        className="mix-layer mix-lang-monolith"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: tr.transform,
        }}
      >
        {renderBackdropEmblem()}
        {leadWords.length > 0 && (
          <div
            className="mix-monolith-lead"
            style={{
              opacity: 0.72 * heroReveal,
              letterSpacing: `${(0.28 + lineProgress * 0.14).toFixed(3)}em`,
              transform: `translate3d(0, ${((1 - heroReveal) * -18).toFixed(1)}px, 0)`,
            }}
          >
            {leadWords.map((x) => smartUpper(x.segment.text, line.text)).join(' ')}
          </div>
        )}
        {heroWord && (
          <div
            className="mix-monolith-hero"
            style={{
              textShadow: glowShadow,
              transform: `scale(${(1.36 - heroReveal * 0.36 + beatEnergy * 0.08 * amp).toFixed(3)})`,
              filter: (1 - heroReveal) > 0.05 ? `blur(${((1 - heroReveal) * 14).toFixed(1)}px)` : 'none',
            }}
          >
            {heroMotif && (
              <WordMotifBadge
                motif={heroMotif.motif}
                revealProgress={lineProgress / 0.26}
                beatEnergy={beatEnergy}
                progressMs={progressMs}
                tone="white"
                size={46}
              />
            )}
            {smartUpper(heroWord.text, line.text)}
          </div>
        )}
      </div>
    );
  }

  // 2. DOUBLE GHOST SURGE — Dual opposing-parallax giant echo layers behind distressed editorial serif!
  if (language === 'double-ghost-surge') {
    const fullUpper = smartUpper(line.text, line.text);
    const drift = (lineProgress - 0.5) * 90 * amp;
    return (
      <div
        className="mix-layer mix-lang-ghost"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: tr.transform,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className="mix-echo-bg is-far"
          aria-hidden="true"
          style={{
            opacity: 0.07 + beatEnergy * 0.05,
            transform: `translate3d(${(-drift * 1.4).toFixed(1)}px, ${(-14).toFixed(1)}px, -110px) scale(${(1.78 + lineProgress * 0.2).toFixed(3)})`,
          }}
        >
          {fullUpper}
        </div>
        <div
          className="mix-echo-bg is-mid"
          aria-hidden="true"
          style={{
            opacity: 0.12 + beatEnergy * 0.06,
            transform: `translate3d(${(drift * 0.9).toFixed(1)}px, ${(10).toFixed(1)}px, -55px) scale(${(1.38 + beatEnergy * 0.06).toFixed(3)})`,
          }}
        >
          {fullUpper}
        </div>
        <div
          className="mix-word-flow font-serif"
          style={{
            filter: 'url(#lyra-distress)',
            letterSpacing: `${(choreo.trackingBoost * 0.9).toFixed(3)}em`,
          }}
        >
          {words.map((w, idx) => {
            const m = computeWordMotion(idx, words.length, w.startRatio, w.endRatio, w.isConnector, lineProgress, choreo, tempo, settings.motionIntensity);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            const rawReveal = (lineProgress - w.startRatio * 0.65) / 0.16;
            return (
              <span
                key={idx}
                className={`mix-word ${m.isHero ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: m.opacity,
                  textShadow: glowShadow,
                  filter: m.blur > 0.25 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                  transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, ${m.zOffset.toFixed(1)}px) scale(${m.scale.toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawReveal} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={40} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. DIAGONAL LASER SLASH — Dramatic -10deg diagonal cascade sliced by a glowing light beam!
  if (language === 'diagonal-laser-slash') {
    const beamPos = -55 + easeOutQuint(Math.min(1, lineProgress * 1.4)) * 110;
    return (
      <div
        className="mix-layer mix-lang-diagonal"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: `${tr.transform} rotate(-9.5deg)`,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className="mix-laser-beam"
          style={{
            opacity: 0.45 + beatEnergy * 0.45,
            transform: `translate3d(${beamPos.toFixed(1)}%, 0, 0)`,
          }}
          aria-hidden="true"
        />
        <div className="mix-diagonal-stack">
          {splitRows().map((row, rIdx) => {
            const slide = (rIdx % 2 === 0 ? -1 : 1) * (1 - easeOutQuint(Math.min(1, lineProgress / 0.25))) * 150 * amp;
            const drift = (rIdx % 2 === 0 ? 1 : -1) * lineProgress * 38 * amp;
            return (
              <div
                key={rIdx}
                className="overlay-row"
                style={{
                  transform: `translate3d(${(slide + drift + (rIdx - 0.5) * 44).toFixed(1)}px, 0, 0)`,
                }}
              >
                {row.map(({ segment, index }) => {
                  const rawRev = (lineProgress - segment.startRatio * 0.65) / 0.16;
                  const rev = easeOutQuint(rawRev);
                  const motifMatch = settings.wordIcons ? motifByWord.get(index) : undefined;
                  return (
                    <span
                      key={index}
                      className={`mix-word font-sans-bold ${index === choreo.heroWordIndex ? 'is-hero' : ''} ${segment.isBacking ? 'is-backing-vocal' : ''}`}
                      style={{
                        opacity: 0.08 + rev * 0.92,
                        textShadow: glowShadow,
                        filter: (1 - rev) > 0.04 ? `blur(${((1 - rev) * 12).toFixed(1)}px)` : 'none',
                        transform: `scale(${(1.25 - rev * 0.25).toFixed(3)})`,
                      }}
                    >
                      {motifMatch && (
                        <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={38} />
                      )}
                      {smartUpper(segment.text, line.text)}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. ZOOM TUNNEL BURST — Words fly smoothly out of deep Z-space into crisp focus!
  if (language === 'zoom-tunnel-burst') {
    return (
      <div
        className="mix-layer mix-lang-tunnel"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: tr.transform,
        }}
      >
        {renderBackdropEmblem()}
        <div className="mix-word-flow font-sans-bold-flow">
          {words.map((w, idx) => {
            const rawRev = (lineProgress - w.startRatio * 0.72) / 0.22;
            const rev = easeOutQuint(rawRev);
            const zFly = -280 * (1 - rev) + (idx === choreo.heroWordIndex ? 36 : 0) + beatEnergy * 24;
            const sc = 0.5 + rev * 0.52 + (idx === choreo.heroWordIndex ? 0.14 : 0);
            const blur = (1 - rev) * 16;
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={idx}
                className={`mix-word font-sans-bold ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: Math.max(0.04, rev),
                  textShadow: glowShadow,
                  filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : 'none',
                  transform: `translate3d(0, 0, ${zFly.toFixed(1)}px) scale(${sc.toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={40} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 5. HORIZON MIRROR SPLIT — Razor horizon line + live inverted vertical glass reflection!
  if (language === 'horizon-mirror-split') {
    const reveal = easeOutQuint(Math.min(1, lineProgress / 0.22));
    const fullUpper = smartUpper(line.text, line.text);
    return (
      <div
        className="mix-layer mix-lang-horizon"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: tr.transform,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className="mix-word-flow font-serif"
          style={{
            transform: `translate3d(0, ${((1 - reveal) * 28).toFixed(1)}px, 0)`,
            letterSpacing: `${(0.02 + lineProgress * 0.08 * amp).toFixed(3)}em`,
          }}
        >
          {words.map((w, idx) => {
            const rawRev = (lineProgress - w.startRatio * 0.65) / 0.18;
            const rev = easeOutQuint(rawRev);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={idx}
                className={`mix-word ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: 0.1 + rev * 0.9,
                  textShadow: glowShadow,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={40} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
        <div className="mix-horizon-line" style={{ transform: `scaleX(${(0.3 + reveal * 0.7).toFixed(3)})` }} />
        <div
          className="mix-horizon-reflection"
          aria-hidden="true"
          style={{
            opacity: 0.22 * reveal,
            letterSpacing: `${(0.02 + lineProgress * 0.08 * amp).toFixed(3)}em`,
            transform: `scaleY(-0.72) translate3d(0, ${((1 - reveal) * -22).toFixed(1)}px, 0)`,
          }}
        >
          {fullUpper}
        </div>
      </div>
    );
  }

  // 6. SPOTLIGHT RACK FOCUS — Camera magnetically pans to active word, sharpening it while others fall into bokeh!
  if (language === 'spotlight-rack-focus') {
    let activeWordIdx = 0;
    words.forEach((w, idx) => {
      if (lineProgress >= w.startRatio - 0.02) activeWordIdx = idx;
    });
    const normActive = words.length <= 1 ? 0 : (activeWordIdx / (words.length - 1)) * 2 - 1;
    const rackPanX = -normActive * 62 * amp;

    return (
      <div
        className="mix-layer mix-lang-rack"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: `${tr.transform} translate3d(${rackPanX.toFixed(1)}px, 0, 0)`,
        }}
      >
        {renderBackdropEmblem()}
        <div className="mix-word-flow font-sans-bold-flow">
          {words.map((w, idx) => {
            const dist = Math.abs(idx - activeWordIdx);
            const isFocus = dist === 0;
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            const rawRev = (lineProgress - w.startRatio * 0.7) / 0.16;
            return (
              <span
                key={idx}
                className={`mix-word font-sans-bold ${isFocus ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: isFocus ? 1 : dist === 1 ? 0.42 : 0.18,
                  filter: isFocus ? 'none' : `blur(${(dist * 3.8).toFixed(1)}px)`,
                  textShadow: isFocus ? glowShadow : 'none',
                  transform: `translate3d(0, ${(isFocus ? -4 : 4).toFixed(1)}px, ${(isFocus ? 52 : -30 * dist).toFixed(1)}px) scale(${(isFocus ? 1.24 + beatEnergy * 0.06 : 0.86).toFixed(3)})`,
                  transition: 'transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease, filter 0.22s ease',
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={42} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 7. LUMINANCE FLARE — High-contrast Bodoni serif with rapid radiant letter sweep + flare glint!
  if (language === 'luminance-flare') {
    let cursor = 0;
    const wordMeta = words.map((w, idx) => {
      const upper = smartUpper(w.text, line.text);
      const chars = Array.from(upper);
      const startChar = cursor;
      cursor += chars.length + 1;
      return { idx, chars, startChar };
    });
    const totalChars = Math.max(1, cursor - 1);
    const sweepPos = Math.min(1.08, lineProgress * 1.12) * totalChars;

    return (
      <div
        className="mix-layer mix-style-luminance"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: tr.transform,
          letterSpacing: `${(0.02 + choreo.trackingBoost * 0.75).toFixed(3)}em`,
        }}
      >
        {renderBackdropEmblem()}
        {wordMeta.map(({ idx, chars, startChar }) => {
          const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
          const wordSweep = (sweepPos - startChar + 0.5) / Math.max(1, chars.length);

          return (
            <span key={idx} className="luminance-word-wrap">
              {motifMatch && (
                <WordMotifBadge motif={motifMatch.motif} revealProgress={wordSweep} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={40} />
              )}
              {chars.map((char, cIdx) => {
                const lit = Math.max(0, Math.min(1, (sweepPos - (startChar + cIdx) + 0.5) / 1.55));
                return (
                  <span
                    key={cIdx}
                    className="luminance-char"
                    style={{
                      color: lit > 0.15 ? '#ffffff' : 'rgba(255,255,255,0.34)',
                      opacity: 0.22 + lit * 0.78,
                      textShadow:
                        lit > 0.08
                          ? `0 0 ${(16 * bloom * lit).toFixed(1)}px rgba(255,255,255,${(lit * 0.94).toFixed(2)}), 0 0 ${(44 * bloom * lit).toFixed(1)}px rgba(255,255,255,${(lit * 0.46).toFixed(2)})`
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

  // 8. RGB KINETIC SPLIT — Beat-reactive cyan & magenta ghost copies whipping apart on kicks!
  if (language === 'rgb-kinetic-split') {
    const fullUpper = smartUpper(line.text, line.text);
    const kickSplit = (4 + beatEnergy * 18) * amp;
    const rev = easeOutQuint(Math.min(1, lineProgress / 0.18));
    return (
      <div
        className="mix-layer mix-lang-rgb"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: `${tr.transform} scale(${(1.16 - rev * 0.16 + beatEnergy * 0.05).toFixed(3)})`,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className="mix-rgb-echo is-cyan"
          aria-hidden="true"
          style={{
            opacity: 0.32 + beatEnergy * 0.25,
            transform: `translate3d(${(-kickSplit).toFixed(1)}px, ${(-kickSplit * 0.2).toFixed(1)}px, 0)`,
          }}
        >
          {fullUpper}
        </div>
        <div
          className="mix-rgb-echo is-magenta"
          aria-hidden="true"
          style={{
            opacity: 0.28 + beatEnergy * 0.25,
            transform: `translate3d(${kickSplit.toFixed(1)}px, ${(kickSplit * 0.2).toFixed(1)}px, 0)`,
          }}
        >
          {fullUpper}
        </div>
        <div className="mix-word-flow font-impact-flow">
          {words.map((w, idx) => {
            const rawRev = (lineProgress - w.startRatio * 0.6) / 0.15;
            const wRev = easeOutQuint(rawRev);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={idx}
                className={`mix-word font-impact ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: 0.12 + wRev * 0.88,
                  textShadow: glowShadow,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="cyan" size={42} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 8b. BRACKET LOCK GRID (inspired by Blueprint — animated corner brackets + numbered tokens!)
  if (language === 'bracket-lock-grid') {
    const rev = easeOutQuint(Math.min(1, lineProgress / 0.22));
    return (
      <div
        className="mix-layer mix-lang-bracket"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: tr.transform,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className="mix-bracket-box"
          style={{
            transform: `scale(${(0.92 + rev * 0.08 + beatEnergy * 0.025).toFixed(3)})`,
          }}
        >
          <span className="mix-brk tl" aria-hidden="true" />
          <span className="mix-brk tr" aria-hidden="true" />
          <span className="mix-brk bl" aria-hidden="true" />
          <span className="mix-brk br" aria-hidden="true" />
          <div className="mix-word-flow font-sans-bold-flow">
            {words.map((w, idx) => {
              const m = computeWordMotion(idx, words.length, w.startRatio, w.endRatio, w.isConnector, lineProgress, choreo, tempo, settings.motionIntensity);
              const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
              const rawRev = (lineProgress - w.startRatio * 0.68) / 0.16;
              return (
                <span
                  key={idx}
                  className={`mix-word font-sans-bold ${m.isHero ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                  style={{
                    opacity: m.opacity,
                    textShadow: glowShadow,
                    filter: m.blur > 0.25 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                    transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, 0) scale(${m.scale.toFixed(3)})`,
                  }}
                >
                  {motifMatch && (
                    <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={40} />
                  )}
                  <sup className="mix-token-idx">{String(idx + 1).padStart(2, '0')}</sup>
                  {smartUpper(w.text, line.text)}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 8c. SLIT HORIZON CUT (inspired by Crimson Noir — luminous horizontal razor beam slicing editorial serif!)
  if (language === 'slit-horizon-cut') {
    const rev = easeOutQuint(Math.min(1, lineProgress / 0.2));
    return (
      <div
        className="mix-layer mix-lang-slit"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: tr.transform,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className="mix-slit-beam"
          style={{
            opacity: 0.4 + beatEnergy * 0.48,
            transform: `scaleX(${(0.25 + rev * 0.75).toFixed(3)}) scaleY(${(1 + beatEnergy * 2).toFixed(2)})`,
          }}
          aria-hidden="true"
        />
        <div
          className="mix-word-flow font-serif"
          style={{ letterSpacing: `${(0.03 + lineProgress * 0.1 * amp).toFixed(3)}em` }}
        >
          {words.map((w, idx) => {
            const rawRev = (lineProgress - w.startRatio * 0.65) / 0.16;
            const wRev = easeOutQuint(rawRev);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={idx}
                className={`mix-word ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: 0.1 + wRev * 0.9,
                  textShadow: glowShadow,
                  transform: `translate3d(0, ${((1 - wRev) * (idx % 2 === 0 ? -36 : 36)).toFixed(1)}px, 0) scale(${(1.16 - wRev * 0.16).toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={40} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 8d. HALATION ITALIC DRIFT (inspired by Velvet Tape — poetic wide italic cinema serif gliding effortlessly!)
  if (language === 'halation-italic-drift') {
    const rev = easeOutQuint(Math.min(1, lineProgress / 0.26));
    return (
      <div
        className="mix-layer mix-lang-halation"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: `${tr.transform} scale(${(0.95 + lineProgress * 0.1 * amp).toFixed(3)})`,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className="mix-word-flow font-serif is-italic"
          style={{ letterSpacing: `${(0.015 + rev * 0.065 * amp).toFixed(3)}em` }}
        >
          {words.map((w, idx) => {
            const m = computeWordMotion(idx, words.length, w.startRatio, w.endRatio, w.isConnector, lineProgress, choreo, tempo, settings.motionIntensity * 0.85);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            const rawRev = (lineProgress - w.startRatio * 0.7) / 0.2;
            return (
              <span
                key={idx}
                className={`mix-word ${m.isHero ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: m.opacity,
                  textShadow: glowShadow,
                  filter: m.blur > 0.25 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                  transform: `translate3d(${(m.xOffset * 0.7).toFixed(1)}px, ${(m.yOffset * 0.7).toFixed(1)}px, 0) scale(${m.scale.toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={40} />
                )}
                {w.text}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 8e. CATHEDRAL DISTANT HORIZON (ultra-wide far perspective + reflection in unified dark palette!)
  if (language === 'cathedral-distant-horizon') {
    const rev = easeOutQuint(Math.min(1, lineProgress / 0.28));
    const fullUpper = smartUpper(line.text, line.text);
    return (
      <div
        className="mix-layer mix-lang-distant"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: `${tr.transform} scale(${(0.74 + lineProgress * 0.08).toFixed(3)})`,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className="mix-word-flow font-serif"
          style={{ letterSpacing: `${(0.2 + lineProgress * 0.14 * amp).toFixed(3)}em` }}
        >
          {words.map((w, idx) => {
            const rawRev = (lineProgress - w.startRatio * 0.65) / 0.22;
            const wRev = easeOutQuint(rawRev);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={idx}
                className={`mix-word ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: 0.08 + wRev * 0.92,
                  textShadow: glowShadow,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={36} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
        <div className="mix-horizon-line" style={{ transform: `scaleX(${(0.4 + rev * 0.6).toFixed(3)})` }} />
        <div className="mix-horizon-reflection" aria-hidden="true" style={{ opacity: 0.2 * rev, letterSpacing: `${(0.2 + lineProgress * 0.14 * amp).toFixed(3)}em` }}>
          {fullUpper}
        </div>
      </div>
    );
  }

  // 8f. PHANTOM TRIPLE RIPPLE (3 concentric water-like vocal echoes radiating outward!)
  if (language === 'phantom-triple-ripple') {
    const fullUpper = smartUpper(line.text, line.text);
    const sec = progressMs / 1000;
    const p1 = (sec * 0.7 * tempo.motionSpeed) % 1;
    const p2 = (p1 + 0.33) % 1;
    const p3 = (p1 + 0.66) % 1;
    return (
      <div
        className="mix-layer mix-lang-ripple"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: tr.transform,
        }}
      >
        {renderBackdropEmblem()}
        {[p1, p2, p3].map((rp, i) => (
          <div
            key={i}
            className="phantom-ripple-text"
            aria-hidden="true"
            style={{
              opacity: Math.sin(rp * Math.PI) * (0.22 + beatEnergy * 0.1),
              filter: `blur(${(2 + rp * 11).toFixed(1)}px)`,
              transform: `scale(${(1 + rp * 0.42 * amp).toFixed(3)})`,
            }}
          >
            {fullUpper}
          </div>
        ))}
        <div className="mix-word-flow font-serif">
          {words.map((w, idx) => {
            const rawRev = (lineProgress - w.startRatio * 0.62) / 0.18;
            const wRev = easeOutQuint(rawRev);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={idx}
                className={`mix-word ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{ opacity: 0.1 + wRev * 0.9, textShadow: glowShadow }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="white" size={40} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 8g. ORBITAL WIDE FLOAT & PRISM LIQUID REFRACT
  if (language === 'orbital-wide-float' || language === 'prism-liquid-refract') {
    const isOrbital = language === 'orbital-wide-float';
    const skew = isOrbital ? 0 : Math.sin(lineProgress * Math.PI) * 5 * amp;
    return (
      <div
        className="mix-layer mix-lang-wide"
        style={{
          opacity: tr.opacity,
          filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
          transform: `${tr.transform} scale(${(isOrbital ? 0.78 : 1.02).toFixed(3)}) skewX(${skew.toFixed(2)}deg)`,
        }}
      >
        {renderBackdropEmblem()}
        <div
          className={`mix-word-flow ${isOrbital ? 'font-sans' : 'font-serif'}`}
          style={{ letterSpacing: `${(isOrbital ? 0.16 + lineProgress * 0.1 : 0.04 + choreo.trackingBoost).toFixed(3)}em` }}
        >
          {words.map((w, idx) => {
            const m = computeWordMotion(idx, words.length, w.startRatio, w.endRatio, w.isConnector, lineProgress, choreo, tempo, settings.motionIntensity);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            const rawRev = (lineProgress - w.startRatio * 0.68) / 0.18;
            return (
              <span
                key={idx}
                className={`mix-word ${m.isHero ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: m.opacity,
                  textShadow: glowShadow,
                  filter: m.blur > 0.25 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                  transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, ${m.zOffset.toFixed(1)}px) scale(${m.scale.toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge motif={motifMatch.motif} revealProgress={rawRev} beatEnergy={beatEnergy} progressMs={progressMs} tone="cyan" size={40} />
                )}
                {smartUpper(w.text, line.text)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 9..12: WHIP-SLAM OVERLAY, KINETIC MARQUEE OPPOSE, WHIP-PAN CAROUSEL, IMPACT STROBE RAILS
  const isImpact = language === 'impact-strobe-rails';
  const isMarquee = language === 'kinetic-marquee-oppose';
  const isCarousel = language === 'whip-pan-carousel';
  const rows = splitRows();
  const arrival = easeOutQuint(Math.min(1, lineProgress / 0.2));

  return (
    <div
      className={`mix-layer ${isImpact ? 'mix-style-impact' : 'mix-style-overlay'}`}
      style={{
        opacity: tr.opacity,
        filter: tr.blur > 0.25 ? `blur(${tr.blur.toFixed(1)}px)` : 'none',
        transform: `${tr.transform} rotate(${isImpact ? 0 : isCarousel ? -1.4 : -3.2}deg) scaleX(${(isCarousel ? 1 + (1 - arrival) * 0.28 : 1).toFixed(3)})`,
        letterSpacing: `${(isImpact ? 0.03 + lineProgress * 0.1 * amp : choreo.trackingBoost * 0.65).toFixed(3)}em`,
      }}
    >
      {renderBackdropEmblem()}

      {isImpact && <div className="mix-impact-rail is-top" style={{ transform: `scaleX(${(0.2 + arrival * 0.8).toFixed(3)})` }} />}

      {rows.map((row, rIdx) => {
        const dir = rIdx % 2 === 0 ? 1 : -1;
        const marqueeSlide = isMarquee
          ? dir * (-130 * (1 - arrival) + (lineProgress - 0.5) * 44) * amp
          : dir * (lineProgress - 0.5) * 32 * amp;

        return (
          <div
            key={rIdx}
            className="overlay-row"
            style={{ transform: `translate3d(${marqueeSlide.toFixed(1)}px, 0, 0)` }}
          >
            {row.map(({ segment, index }) => {
              const rawRev = (lineProgress - segment.startRatio * 0.68) / 0.16;
              const rev = easeOutQuint(rawRev);
              const popScale =
                language === 'whip-slam-overlay'
                  ? 1.62 - rev * 0.62 + beatEnergy * 0.05
                  : 1.24 - rev * 0.24 + beatEnergy * 0.04;
              const blur = (1 - rev) * 14;
              const motifMatch = settings.wordIcons ? motifByWord.get(index) : undefined;

              return (
                <span
                  key={index}
                  className={`mix-word ${isImpact ? 'font-impact' : 'font-sans-bold'} ${index === choreo.heroWordIndex ? 'is-hero' : ''} ${segment.isBacking ? 'is-backing-vocal' : ''}`}
                  style={{
                    opacity: rawRev <= 0.01 ? 0 : Math.min(1, rev * 1.35),
                    textShadow: glowShadow,
                    filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : 'none',
                    transform: `translate3d(0, ${((1 - rev) * 32).toFixed(1)}px, ${(index === choreo.heroWordIndex ? 30 : 0)}px) scale(${popScale.toFixed(3)})`,
                  }}
                >
                  {motifMatch && (
                    <WordMotifBadge
                      motif={motifMatch.motif}
                      revealProgress={rawRev}
                      beatEnergy={beatEnergy}
                      progressMs={progressMs}
                      tone="white"
                      size={isImpact ? 44 : 40}
                    />
                  )}
                  {smartUpper(segment.text, line.text)}
                </span>
              );
            })}
          </div>
        );
      })}

      {isImpact && <div className="mix-impact-rail is-bottom" style={{ transform: `scaleX(${(0.2 + arrival * 0.8).toFixed(3)})` }} />}
    </div>
  );
};

/**
 * KINETIC MIX (MIX FLOW) — High-Energy, 12-Language Motion-Only Master Mode:
 * Unified dark cinema canvas with 12 distinct After Effects motion choreographies,
 * 6 velocity-driven whip/zoom/roll crossfade transitions, continuously damped Steadicam
 * gimbal camera, beat-coupled chromatic surges, and bold dual-layer semantic icons.
 */
export const KineticMixTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, activeIndex, lineProgress, progressMs, isPlaying, beatEnergy, tempo, settings } = ctx;

  const activeMotif = useMemo(() => {
    if (!settings.wordIcons || !currentLine) return null;
    return findLineMotifs(currentLine.words)[0] ?? null;
  }, [currentLine, settings.wordIcons]);

  const currentLang = useMemo(
    () => pickMotionLanguage(activeIndex, currentLine, tempo),
    [activeIndex, currentLine, tempo],
  );
  const currentTrans = useMemo(
    () => pickCinematicTransition(activeIndex, currentLine?.id ?? '', tempo, activeMotif?.motif),
    [activeIndex, currentLine, tempo, activeMotif],
  );

  const prevStateRef = useRef<{
    line: LyricLine | null;
    activeIndex: number;
    language: MixMotionLanguage;
    transition: CinematicTransitionId;
    progress: number;
    enteredAt: number;
  }>({
    line: currentLine,
    activeIndex,
    language: currentLang,
    transition: currentTrans,
    progress: lineProgress,
    enteredAt: performance.now() - 2500,
  });

  const outgoingRef = useRef<OutgoingSnapshot | null>(null);
  const now = performance.now();

  if (currentLine && prevStateRef.current.line && currentLine.id !== prevStateRef.current.line.id) {
    // Only trigger outgoing crossfade on sequential line advance while playing (not on manual seek/track jump)
    const isSequential = Math.abs(activeIndex - prevStateRef.current.activeIndex) <= 1;
    if (isSequential && isPlaying) {
      outgoingRef.current = {
        line: prevStateRef.current.line,
        activeIndex: prevStateRef.current.activeIndex,
        language: prevStateRef.current.language,
        transition: currentTrans,
        finalProgress: prevStateRef.current.progress,
        startedAt: now,
      };
    } else {
      outgoingRef.current = null;
    }
    prevStateRef.current.enteredAt = now;
  }

  if (!isPlaying) {
    outgoingRef.current = null;
  }

  prevStateRef.current = {
    line: currentLine,
    activeIndex,
    language: currentLang,
    transition: currentTrans,
    progress: lineProgress,
    enteredAt: prevStateRef.current.enteredAt,
  };

  // Tempo-scaled transition speed modulated by user's Transition Pace setting
  const paceMult =
    settings.transitionPace === 'dreamy'
      ? 1.38
      : settings.transitionPace === 'snappy'
        ? 0.72
        : 1.0;
  const crossfadeMs = (tempo.vibe === 'hype' ? 380 : tempo.vibe === 'slow' ? 760 : 540) * paceMult;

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

  const incomingTransProgress = Math.max(
    0,
    Math.min(1, (now - prevStateRef.current.enteredAt) / (crossfadeMs * 1.15)),
  );

  // Continuously damped Steadicam camera (higher agility on fast tracks, zero hard snaps)
  const targetChoreo = computeLineChoreography(
    currentLine,
    activeIndex,
    lineProgress,
    progressMs,
    beatEnergy,
    tempo,
    settings.motionIntensity * (tempo.vibe === 'hype' ? 1.28 : 1.08),
  );

  const camRef = useRef({
    tx: 0,
    ty: 0,
    tz: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    scale: 1,
    lastTs: now,
  });

  const dtSec = Math.min(0.05, Math.max(0.004, (now - camRef.current.lastTs) / 1000));
  camRef.current.lastTs = now;
  const smoothRate = (tempo.vibe === 'hype' ? 8.2 : tempo.vibe === 'slow' ? 4.4 : 6.2);
  const alpha = 1 - Math.exp(-smoothRate * dtSec);

  const tgt = targetChoreo.cameraTransform;
  camRef.current.tx += (tgt.tx - camRef.current.tx) * alpha;
  camRef.current.ty += (tgt.ty - camRef.current.ty) * alpha;
  camRef.current.tz += (tgt.tz - camRef.current.tz) * alpha;
  camRef.current.rx += (tgt.rx * 0.85 - camRef.current.rx) * alpha;
  camRef.current.ry += (tgt.ry * 0.85 - camRef.current.ry) * alpha;
  camRef.current.rz += (tgt.rz * 0.9 - camRef.current.rz) * alpha;
  camRef.current.scale += (tgt.scale - camRef.current.scale) * alpha;

  const cam = camRef.current;

  return (
    <div className="theme-stage theme-kinetic-mix">
      {/* Volumetric cinema halo reacting strongly to kicks */}
      <div
        className="mix-ambient-halo"
        style={{
          opacity: 0.18 * settings.bloom + beatEnergy * 0.18,
          transform: `translate3d(${(cam.tx * 0.35).toFixed(1)}px, ${(cam.ty * 0.35).toFixed(1)}px, 0) scale(${(0.92 + beatEnergy * 0.22).toFixed(3)})`,
        }}
      />

      {/* Dynamic radial crosshair & speed pulse ring */}
      <svg className="mix-hairline-bg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g
          transform={`translate(${(600 + cam.tx * 0.28).toFixed(1)} ${(337 + cam.ty * 0.28).toFixed(1)}) rotate(${((progressMs / 1000) * 5.2 * tempo.motionSpeed).toFixed(2)}) scale(${(1 + beatEnergy * 0.055).toFixed(3)})`}
          stroke="rgba(255, 255, 255, 0.085)"
          fill="none"
          strokeWidth="0.95"
        >
          <circle r="228" strokeDasharray="3 10" />
          <circle r="165" strokeOpacity="0.45" />
          <line x1="-340" y1="0" x2="340" y2="0" strokeOpacity="0.45" />
          <line x1="0" y1="-275" x2="0" y2="275" strokeOpacity="0.45" />
        </g>
      </svg>

      {/* Subtle top-left semantic motif & motion tag */}
      {activeMotif && (
        <div className="mix-motif-pill" aria-hidden="true">
          <SemanticIcon motif={activeMotif.motif} size={15} strokeWidth={1.8} />
          <span>{activeMotif.label}</span>
        </div>
      )}

      {/* Continuously damped 3D Steadicam Stage */}
      <div
        className="mix-camera"
        style={{
          transform: `perspective(960px) translate3d(${cam.tx.toFixed(1)}px, ${cam.ty.toFixed(1)}px, ${cam.tz.toFixed(1)}px) rotateX(${cam.rx.toFixed(2)}deg) rotateY(${cam.ry.toFixed(2)}deg) rotateZ(${cam.rz.toFixed(2)}deg) scale(${cam.scale.toFixed(3)})`,
        }}
      >
        {/* Outgoing line whipping/zooming smoothly out */}
        {activeOutgoing && (
          <MixMotionLayer
            key={`out-${activeOutgoing.snap.line.id}`}
            line={activeOutgoing.snap.line}
            activeIndex={activeOutgoing.snap.activeIndex}
            language={activeOutgoing.snap.language}
            transition={activeOutgoing.snap.transition}
            lineProgress={Math.min(1, activeOutgoing.snap.finalProgress + activeOutgoing.exitProgress * 0.14)}
            progressMs={progressMs}
            beatEnergy={beatEnergy}
            tempo={tempo}
            settings={settings}
            isOutgoing
            transProgress={activeOutgoing.exitProgress}
          />
        )}

        {/* Active incoming line arriving with matched momentum */}
        {currentLine && (
          <MixMotionLayer
            key={`in-${currentLine.id}`}
            line={currentLine}
            activeIndex={activeIndex}
            language={currentLang}
            transition={currentTrans}
            lineProgress={lineProgress}
            progressMs={progressMs}
            beatEnergy={beatEnergy}
            tempo={tempo}
            settings={settings}
            transProgress={Math.max(incomingTransProgress, lineProgress * 2.4)}
          />
        )}
      </div>
    </div>
  );
};
