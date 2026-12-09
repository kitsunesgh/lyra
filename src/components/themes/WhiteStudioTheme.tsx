import React from 'react';
import { ActiveLyricContext } from '../../types';

/**
 * Inspired by @sir.erok ("MONTAGEM URANIUM (SLOWED)"):
 * Stark #FFFFFF studio canvas, crisp charcoal-black mixed-case humanist sans
 * with slight upward tilt on the left, balanced by a monochrome halftone/chrome
 * CD jewel-case graphic + spinning disc on the right and an animated vertical-bar
 * audio waveform visualizer along the bottom-right.
 */
export const WhiteStudioTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, nextLine, track, lineProgress, isPlaying, spectrum, beatEnergy } = ctx;
  const words = currentLine?.words ?? [];

  return (
    <div className="theme-stage theme-white-studio">
      {/* Subtle architectural registration marks */}
      <div className="studio-reg studio-reg-tl" aria-hidden="true">+</div>
      <div className="studio-reg studio-reg-tr" aria-hidden="true">+</div>
      <div className="studio-reg studio-reg-bl" aria-hidden="true">01 // MONO</div>

      <div className="studio-grid">
        {/* Left column: tilted crisp charcoal kinetic phrase */}
        <div className="studio-lyric-col">
          <div key={currentLine?.id ?? 'idle'} className="studio-phrase">
            {words.map((w, idx) => {
              const t = Math.max(0, Math.min(1, (lineProgress - w.startRatio * 0.72) / 0.16));
              const eased = 1 - Math.pow(1 - t, 3);
              return (
                <span
                  key={`${currentLine?.id}-${idx}`}
                  className="studio-word"
                  style={{
                    opacity: 0.14 + eased * 0.86,
                    transform: `translateY(${((1 - eased) * 14).toFixed(1)}px)`,
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>

          {nextLine && <div className="studio-next-hint">{nextLine.text}</div>}
        </div>

        {/* Right column: curved serif tag + halftone CD jewel case + spinning disc */}
        <div className="studio-media-col">
          <div className="studio-artist-tag">
            @{track.artist.split(',')[0].trim().toLowerCase().replace(/\s+/g, '.')}
          </div>

          <div
            className="studio-cd-rig"
            style={{
              transform: `scale(${(1 + beatEnergy * 0.024).toFixed(3)})`,
            }}
          >
            {/* Spinning metallic silver CD peeking out right */}
            <div className={`studio-disc ${isPlaying ? 'is-spinning' : ''}`}>
              <div className="studio-disc-sheen" />
              <div className="studio-disc-ring" />
              <div className="studio-disc-hub" />
            </div>

            {/* Jewel case sleeve with live monochrome/halftone Spotify album art */}
            <div className="studio-jewel-case">
              <div className="studio-jewel-spine">
                <span>STEREO</span>
              </div>
              <div className="studio-jewel-art">
                {track.albumArt ? (
                  <img src={track.albumArt} alt={track.album} className="studio-cover-img" />
                ) : (
                  <div className="studio-cover-fallback">{track.name.slice(0, 2).toUpperCase()}</div>
                )}
                <div className="studio-halftone-overlay" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="studio-track-caption">
            <span className="studio-track-name">{track.name}</span>
            <span className="studio-track-album">{track.album}</span>
          </div>

          {/* Animated vertical-bar audio spectrum along bottom-right */}
          <div className="studio-spectrum" aria-hidden="true">
            {spectrum.map((level, idx) => (
              <span
                key={idx}
                className="studio-bar"
                style={{
                  height: `${Math.round(10 + level * 90)}%`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
