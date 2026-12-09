import React, { useRef } from 'react';
import { LyricLine, TempoProfile, ThemeId, VisualSettings } from '../types';
import { easeOutQuint } from '../lib/choreography';
import { SemanticMotifId } from '../lib/semanticIcons';
import {
  CinematicTransitionId,
  evaluateCinematicTransition,
  pickCinematicTransition,
} from '../lib/transitions';

interface CinematicTransitionProps {
  themeId: ThemeId;
  currentLine: LyricLine | null;
  activeIndex: number;
  lineProgress: number;
  tempo: TempoProfile;
  motif?: SemanticMotifId;
  settings: VisualSettings;
  isLightTheme: boolean;
  children: React.ReactNode;
}

/**
 * Universal seamless cinematic transition wrapper for all modes:
 *  - Renders stereo-panned whispers for pure parenthetical "(backing vocal)" lines.
 *  - Drives all 14 silky whip/zoom/crane/roll/diagonal/3D-tilt/anamorphic/bokeh
 *    transitions directly on the real styled theme layer (zero unstyled duplicate
 *    text flash, zero doubled HUD/CD chrome, zero GPU snap).
 */
export const CinematicTransition: React.FC<CinematicTransitionProps> = ({
  themeId,
  currentLine,
  activeIndex,
  lineProgress,
  tempo,
  motif,
  settings,
  isLightTheme,
  children,
}) => {
  const now = performance.now();
  // Start enteredAt well in the past on initial mount so the very first line renders crisp with zero initial blink
  const prevRef = useRef<{ lineId: string | null; enteredAt: number; vector: CinematicTransitionId }>({
    lineId: currentLine?.id ?? null,
    enteredAt: now - 3000,
    vector: 'silk-breath-dissolve',
  });

  if (currentLine && currentLine.id !== prevRef.current.lineId) {
    const vector = pickCinematicTransition(activeIndex, currentLine.id, tempo, motif);
    prevRef.current = { lineId: currentLine.id, enteredAt: now, vector };
  }

  // Special stereo whisper rendering for pure parenthetical "(backing vocal)" lines across ALL modes
  const isPureBacking = Boolean(currentLine?.isPureBacking && settings.backingEchoes);
  if (isPureBacking && currentLine) {
    const enter = easeOutQuint(Math.min(1, lineProgress / 0.28));
    const spread = 24 + lineProgress * 36 * settings.motionIntensity;
    const cleanText = currentLine.text.replace(/^\(|\)$/g, '').trim();

    return (
      <div className={`lyra-backing-stage ${isLightTheme ? 'is-light' : ''}`}>
        <div
          className="lyra-backing-echo is-left"
          aria-hidden="true"
          style={{
            opacity: 0.24 * enter,
            transform: `translate3d(${(-spread).toFixed(1)}px, -6px, 0) scale(0.94)`,
          }}
        >
          ({cleanText})
        </div>
        <div
          className="lyra-backing-echo is-right"
          aria-hidden="true"
          style={{
            opacity: 0.24 * enter,
            transform: `translate3d(${spread.toFixed(1)}px, 6px, 0) scale(0.94)`,
          }}
        >
          ({cleanText})
        </div>
        <div
          className="lyra-backing-main"
          style={{
            opacity: 0.15 + enter * 0.78,
            filter: enter < 0.9 ? `blur(${((1 - enter) * 9).toFixed(1)}px)` : 'none',
            letterSpacing: `${(0.06 + lineProgress * 0.08).toFixed(3)}em`,
            transform: `scale(${(0.92 + enter * 0.08).toFixed(3)})`,
          }}
        >
          <span className="lyra-backing-paren">(</span>
          {cleanText}
          <span className="lyra-backing-paren">)</span>
        </div>
      </div>
    );
  }

  const lensScale =
    settings.cameraLens === 'distant'
      ? 0.72
      : settings.cameraLens === 'wide'
        ? 0.86
        : settings.cameraLens === 'close'
          ? 1.15
          : 1;
  const combinedScale = lensScale * settings.fontScale;

  // KineticMix handles its own dual-layer crossfade & damped Steadicam natively
  if (themeId === 'kinetic-mix') {
    return (
      <div
        className="lyra-cine-wrapper"
        style={{
          transform: Math.abs(combinedScale - 1) > 0.005 ? `scale(${combinedScale.toFixed(3)})` : 'none',
          transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </div>
    );
  }

  const paceMultiplier =
    settings.transitionPace === 'dreamy'
      ? 1.38
      : settings.transitionPace === 'snappy'
        ? 0.72
        : 1.0;

  const enterDurationMs =
    (tempo.phase === 'drop'
      ? 340
      : tempo.vibe === 'hype'
        ? 420
        : tempo.vibe === 'slow'
          ? 700
          : 520) * paceMultiplier;

  const inProgress = Math.max(0, Math.min(1, (now - prevRef.current.enteredAt) / enterDurationMs));

  // Keep amplitude refined on White Studio so the CD jewel case glides gracefully without clipping
  const baseAmp = themeId === 'white-studio' ? 0.36 : 0.64;
  const amp = Math.min(1.0, settings.motionIntensity * baseAmp);

  // Smooth arrival on entry (inProgress 0 -> 1) + graceful anticipation exit during final 11% of line
  const exitThreshold = 0.89;
  const isExiting = lineProgress > exitThreshold && inProgress >= 0.85;
  const exitProgress = isExiting
    ? Math.max(0, Math.min(1, (lineProgress - exitThreshold) / (1 - exitThreshold)))
    : 0;

  const nextVector = pickCinematicTransition(activeIndex + 1, `${currentLine?.id ?? ''}-next`, tempo, motif);

  let transform = 'translate3d(0, 0, 0)';
  let blur = 0;
  let opacity = 1;

  if (inProgress < 0.995) {
    const inFrame = evaluateCinematicTransition(prevRef.current.vector, false, inProgress, amp);
    transform = inFrame.transform;
    blur = inFrame.blur * 0.6;
    opacity = Math.max(0.08, inFrame.opacity);
  } else if (isExiting) {
    const outFrame = evaluateCinematicTransition(nextVector, true, exitProgress * 0.72, amp * 0.75);
    transform = outFrame.transform;
    blur = outFrame.blur * 0.55;
    opacity = Math.max(0.12, outFrame.opacity);
  }

  return (
    <div
      className="lyra-cine-wrapper"
      style={{
        transform: Math.abs(combinedScale - 1) > 0.005 ? `scale(${combinedScale.toFixed(3)})` : 'none',
        transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        className="lyra-cine-incoming"
        style={{
          opacity,
          filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : 'none',
          transform,
        }}
      >
        {children}
      </div>
    </div>
  );
};
