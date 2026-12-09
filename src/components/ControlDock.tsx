import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Maximize2,
  Minus,
  Music2,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AspectMode,
  CameraLens,
  LyricStatus,
  PlaybackSource,
  THEMES,
  TempoProfile,
  ThemeId,
  TrackInfo,
  TransitionPace,
  VisualSettings,
} from '../types';
import { DEMO_TRACKS } from '../lib/demoTracks';
import { SearchLyricResult, searchLyricsCatalog } from '../lib/lyrics';

interface ControlDockProps {
  visible: boolean;
  isLightTheme: boolean;
  source: PlaybackSource;
  spotifyConnected: boolean;
  track: TrackInfo;
  progressMs: number;
  isPlaying: boolean;
  lyricStatus: LyricStatus;
  tempo: TempoProfile;
  settings: VisualSettings;
  activeDemoIndex: number;
  statusNote: string | null;
  onSelectTheme: (theme: ThemeId) => void;
  onUpdateSettings: (patch: Partial<VisualSettings>) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (ms: number) => void;
  onSelectDemo: (index: number) => void;
  onLoadSearchTrack: (result: SearchLyricResult) => void;
  onOpenSpotifyModal: () => void;
  onSwitchToSpotify: () => void;
  onToggleFullscreen: () => void;
}

function formatTime(ms: number): string {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  visible,
  isLightTheme,
  source,
  spotifyConnected,
  track,
  progressMs,
  isPlaying,
  lyricStatus,
  tempo,
  settings,
  activeDemoIndex,
  statusNote,
  onSelectTheme,
  onUpdateSettings,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onSelectDemo,
  onLoadSearchTrack,
  onOpenSpotifyModal,
  onSwitchToSpotify,
  onToggleFullscreen,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<SearchLyricResult[]>([]);
  const [searchedOnce, setSearchedOnce] = useState(false);
  const themeStripRef = useRef<HTMLDivElement | null>(null);

  // Smoothly keep the active mode pill centered inside the dock rail when switched via hotkeys or Auto-Cycle
  useEffect(() => {
    const strip = themeStripRef.current;
    if (!strip) return;
    const activeBtn = strip.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    activeBtn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [settings.theme]);

  const scrollThemes = (delta: number) => {
    themeStripRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleThemeWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!themeStripRef.current || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    themeStripRef.current.scrollLeft += e.deltaY;
  };

  const progressPct = track.durationMs > 0 ? Math.min(100, (progressMs / track.durationMs) * 100) : 0;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchedOnce(true);
    try {
      const items = await searchLyricsCatalog(query);
      setResults(items);
    } finally {
      setSearching(false);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (source === 'spotify') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(Math.round(ratio * track.durationMs));
  };

  const uiTone = isLightTheme ? 'is-light' : 'is-dark';
  const showChrome = (visible || drawerOpen || searchOpen) && !settings.cleanMode;

  return (
    <>
      {/* Subtle restore button when Clean / OBS mode is active */}
      {settings.cleanMode && visible && (
        <button
          className={`lyra-clean-restore ${uiTone}`}
          onClick={() => onUpdateSettings({ cleanMode: false })}
          title="Exit Clean Mode (H)"
        >
          Show Controls (H)
        </button>
      )}

      {/* Top minimal bar */}
      <header className={`lyra-topbar ${uiTone} ${showChrome ? 'is-visible' : 'is-hidden'}`}>
        <div className="lyra-brand-group">
          <span className="lyra-logo">lyra</span>
          <span className={`lyra-pill ${source === 'spotify' ? 'is-live' : ''}`}>
            <Radio size={11} />
            <span>
              {source === 'spotify'
                ? 'SPOTIFY LIVE'
                : source === 'search'
                  ? 'LRCLIB PREVIEW'
                  : 'DEMO SHOWCASE'}
            </span>
          </span>
          <span className="lyra-pill is-subtle">
            {lyricStatus === 'loading'
              ? 'SYNCING…'
              : lyricStatus === 'synced'
                ? 'LRC SYNCED'
                : lyricStatus === 'plain'
                  ? 'ESTIMATED'
                  : lyricStatus === 'instrumental'
                    ? 'INSTRUMENTAL'
                    : 'NO LYRICS'}
          </span>
          <span
            className={`lyra-pill ${tempo.phase === 'drop' ? 'is-drop' : 'is-subtle'}`}
            title="Detected live tempo, rock crescendo phase & motion pacing"
          >
            {tempo.bpm} BPM · {tempo.phase === 'drop' ? 'DROP SURGE' : tempo.phase === 'building' ? 'BUILDING' : tempo.vibe.toUpperCase()}
          </span>
          {statusNote && <span className="lyra-status-note">{statusNote}</span>}
        </div>

        <div className="lyra-top-actions">
          <button
            className={`lyra-chip-btn ${searchOpen ? 'is-active' : ''}`}
            onClick={() => {
              setSearchOpen((v) => !v);
              setDrawerOpen(false);
            }}
            title="Preview any real song from LRCLIB"
          >
            <Search size={14} />
            <span>Search Song</span>
          </button>

          <button
            className={`lyra-chip-btn ${drawerOpen ? 'is-active' : ''}`}
            onClick={() => {
              setDrawerOpen((v) => !v);
              setSearchOpen(false);
            }}
            title="Visual FX & Sync Settings"
          >
            <SlidersHorizontal size={14} />
            <span>FX &amp; Sync</span>
          </button>

          <button
            className="lyra-chip-btn"
            onClick={() => onUpdateSettings({ cleanMode: true })}
            title="Clean / OBS Overlay Mode (H)"
          >
            <EyeOff size={14} />
          </button>

          <button className="lyra-chip-btn" onClick={onToggleFullscreen} title="Fullscreen (F)">
            <Maximize2 size={14} />
          </button>

          {spotifyConnected && source !== 'spotify' ? (
            <button className="lyra-chip-btn is-spotify" onClick={onSwitchToSpotify}>
              <Music2 size={14} />
              <span>Resume Spotify</span>
            </button>
          ) : (
            <button className="lyra-chip-btn is-spotify" onClick={onOpenSpotifyModal}>
              <Music2 size={14} />
              <span>{spotifyConnected ? 'Spotify Connected' : 'Connect Spotify'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Live LRCLIB Song Search Popover */}
      {searchOpen && !settings.cleanMode && (
        <aside className={`lyra-side-panel ${uiTone}`}>
          <div className="lyra-panel-head">
            <h3>Preview Any Song</h3>
            <button className="lyra-icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close">
              <X size={16} />
            </button>
          </div>
          <p className="lyra-panel-desc">
            Search synced LRC lyrics directly via LRCLIB and preview them across all 6 themes.
          </p>
          <form onSubmit={handleSearch} className="lyra-search-form">
            <input
              type="text"
              placeholder="e.g. Exit Music Radiohead, Headlock..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button type="submit" disabled={searching}>
              {searching ? '…' : 'Go'}
            </button>
          </form>

          <div className="lyra-search-results">
            {results.map((item) => (
              <button
                key={item.id}
                className="lyra-search-item"
                onClick={() => {
                  onLoadSearchTrack(item);
                  setSearchOpen(false);
                }}
              >
                <div className="lyra-search-item-main">
                  <strong>{item.trackName}</strong>
                  <span>{item.artistName}</span>
                </div>
                <span className={`lyra-badge ${item.hasSynced ? 'is-synced' : ''}`}>
                  {item.hasSynced ? 'SYNCED' : 'PLAIN'}
                </span>
              </button>
            ))}
            {searchedOnce && !searching && results.length === 0 && (
              <div className="lyra-empty-note">No synced lyrics found for that query.</div>
            )}
          </div>
        </aside>
      )}

      {/* FX, Aspect Ratio, Sync Offset & Demo Track Drawer */}
      {drawerOpen && !settings.cleanMode && (
        <aside className={`lyra-side-panel ${uiTone}`}>
          <div className="lyra-panel-head">
            <h3>
              <Sparkles size={15} /> Visual Studio
            </h3>
            <button className="lyra-icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Close">
              <X size={16} />
            </button>
          </div>

          <div className="lyra-control-block">
            <label>Aspect Ratio (A)</label>
            <div className="lyra-segmented">
              {(['full', '16:9', '4:3'] as AspectMode[]).map((mode) => (
                <button
                  key={mode}
                  className={settings.aspect === mode ? 'is-active' : ''}
                  onClick={() => onUpdateSettings({ aspect: mode })}
                >
                  {mode === 'full' ? 'Full' : mode}
                </button>
              ))}
            </div>
          </div>

          <div className="lyra-control-block">
            <label>Camera Lens / Distance</label>
            <div className="lyra-segmented is-4">
              {([
                { id: 'close', label: 'Close' },
                { id: 'standard', label: '50mm' },
                { id: 'wide', label: 'Wide' },
                { id: 'distant', label: 'Distant' },
              ] as Array<{ id: CameraLens; label: string }>).map((lens) => (
                <button
                  key={lens.id}
                  className={settings.cameraLens === lens.id ? 'is-active' : ''}
                  onClick={() => onUpdateSettings({ cameraLens: lens.id })}
                >
                  {lens.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lyra-control-block">
            <label>Transition Pace</label>
            <div className="lyra-segmented">
              {([
                { id: 'dreamy', label: 'Dreamy' },
                { id: 'balanced', label: 'Balanced' },
                { id: 'snappy', label: 'Snappy' },
              ] as Array<{ id: TransitionPace; label: string }>).map((pace) => (
                <button
                  key={pace.id}
                  className={settings.transitionPace === pace.id ? 'is-active' : ''}
                  onClick={() => onUpdateSettings({ transitionPace: pace.id })}
                >
                  {pace.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lyra-control-block">
            <div className="lyra-label-row">
              <label>Lyric Sync Offset ([ / ])</label>
              <span className="lyra-mono">
                {settings.syncOffsetMs > 0 ? `+${settings.syncOffsetMs}` : settings.syncOffsetMs} ms
              </span>
            </div>
            <div className="lyra-stepper">
              <button
                onClick={() =>
                  onUpdateSettings({ syncOffsetMs: Math.max(-3000, settings.syncOffsetMs - 100) })
                }
              >
                <Minus size={14} /> 100ms
              </button>
              <button onClick={() => onUpdateSettings({ syncOffsetMs: 0 })}>Reset</button>
              <button
                onClick={() =>
                  onUpdateSettings({ syncOffsetMs: Math.min(3000, settings.syncOffsetMs + 100) })
                }
              >
                <Plus size={14} /> 100ms
              </button>
            </div>
          </div>

          <div className="lyra-control-block">
            <div className="lyra-label-row">
              <label>Motion Intensity</label>
              <span className="lyra-mono">{Math.round(settings.motionIntensity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="1.6"
              step="0.05"
              value={settings.motionIntensity}
              onChange={(e) => onUpdateSettings({ motionIntensity: Number(e.target.value) })}
              className="lyra-range"
            />
          </div>

          <div className="lyra-control-block">
            <div className="lyra-label-row">
              <label>Text Scale</label>
              <span className="lyra-mono">{Math.round(settings.fontScale * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.3"
              step="0.05"
              value={settings.fontScale}
              onChange={(e) => onUpdateSettings({ fontScale: Number(e.target.value) })}
              className="lyra-range"
            />
          </div>

          <div className="lyra-control-block">
            <div className="lyra-label-row">
              <label>Bloom Intensity</label>
              <span className="lyra-mono">{Math.round(settings.bloom * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="1.7"
              step="0.05"
              value={settings.bloom}
              onChange={(e) => onUpdateSettings({ bloom: Number(e.target.value) })}
              className="lyra-range"
            />
          </div>

          <div className="lyra-control-block">
            <div className="lyra-label-row">
              <label>Ambient FX Strength</label>
              <span className="lyra-mono">{Math.round(settings.ambientOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.5"
              step="0.05"
              value={settings.ambientOpacity}
              onChange={(e) => onUpdateSettings({ ambientOpacity: Number(e.target.value) })}
              className="lyra-range"
            />
          </div>

          <div className="lyra-control-block">
            <label>Post-Processing &amp; Mode FX</label>
            <div className="lyra-toggle-grid">
              <button
                className={`lyra-toggle-chip ${settings.wordIcons ? 'is-active' : ''}`}
                onClick={() => onUpdateSettings({ wordIcons: !settings.wordIcons })}
              >
                Word Icons
              </button>
              <button
                className={`lyra-toggle-chip ${settings.ambientMotion ? 'is-active' : ''}`}
                onClick={() => onUpdateSettings({ ambientMotion: !settings.ambientMotion })}
              >
                Ambient FX
              </button>
              <button
                className={`lyra-toggle-chip ${settings.backingEchoes ? 'is-active' : ''}`}
                onClick={() => onUpdateSettings({ backingEchoes: !settings.backingEchoes })}
              >
                Backing Echoes
              </button>
              <button
                className={`lyra-toggle-chip ${settings.autoCycle ? 'is-active' : ''}`}
                onClick={() => onUpdateSettings({ autoCycle: !settings.autoCycle })}
              >
                Auto-Cycle Modes
              </button>
              <button
                className={`lyra-toggle-chip ${settings.chromatic ? 'is-active' : ''}`}
                onClick={() => onUpdateSettings({ chromatic: !settings.chromatic })}
              >
                RGB Aberration
              </button>
              <button
                className={`lyra-toggle-chip ${settings.scanlines ? 'is-active' : ''}`}
                onClick={() => onUpdateSettings({ scanlines: !settings.scanlines })}
              >
                CRT Scanlines
              </button>
              <button
                className={`lyra-toggle-chip ${settings.grain ? 'is-active' : ''}`}
                onClick={() => onUpdateSettings({ grain: !settings.grain })}
              >
                Film Grain &amp; Dust
              </button>
              <button
                className={`lyra-toggle-chip ${settings.ambientGlow ? 'is-active' : ''}`}
                onClick={() => onUpdateSettings({ ambientGlow: !settings.ambientGlow })}
              >
                Album Ambient
              </button>
            </div>
          </div>

          <div className="lyra-control-block">
            <label>Demo Showcase Tracks</label>
            <div className="lyra-demo-list">
              {DEMO_TRACKS.map((demo, idx) => (
                <button
                  key={demo.track.id}
                  className={`lyra-demo-item ${source === 'demo' && activeDemoIndex === idx ? 'is-active' : ''}`}
                  onClick={() => onSelectDemo(idx)}
                >
                  <img src={demo.track.albumArt} alt="" />
                  <div>
                    <strong>{demo.track.name}</strong>
                    <span>{demo.track.artist}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      )}

      {/* Bottom floating dock: track info + transport + contained scrollable 14-mode rail */}
      <footer className={`lyra-dock ${uiTone} ${showChrome ? 'is-visible' : 'is-hidden'}`}>
        <div className="lyra-dock-top">
          <div className="lyra-track-mini">
            {track.albumArt ? (
              <img src={track.albumArt} alt={track.album} className="lyra-mini-art" />
            ) : (
              <div className="lyra-mini-art is-placeholder">
                <Music2 size={16} />
              </div>
            )}
            <div className="lyra-mini-meta">
              <strong title={track.name}>{track.name}</strong>
              <span title={track.artist}>{track.artist}</span>
            </div>
          </div>

          <div className="lyra-transport">
            <button className="lyra-icon-btn" onClick={onPrev} aria-label="Previous">
              <SkipBack size={16} />
            </button>
            <button className="lyra-play-btn" onClick={onTogglePlay} aria-label="Play or Pause">
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button className="lyra-icon-btn" onClick={onNext} aria-label="Next">
              <SkipForward size={16} />
            </button>
          </div>

          <div className="lyra-dock-mode-hint">
            <span>{THEMES.find((t) => t.id === settings.theme)?.name ?? 'Mix Flow'}</span>
            <small>{THEMES.length} modes</small>
          </div>
        </div>

        <div className="lyra-theme-rail">
          <button
            type="button"
            className="lyra-rail-nav"
            onClick={() => scrollThemes(-220)}
            aria-label="Scroll modes left"
          >
            <ChevronLeft size={14} />
          </button>

          <div
            ref={themeStripRef}
            className="lyra-theme-pills"
            role="tablist"
            aria-label="Kinetic Lyric Themes"
            onWheel={handleThemeWheel}
          >
            {THEMES.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={settings.theme === t.id}
                className={`lyra-theme-pill ${settings.theme === t.id ? 'is-active' : ''}`}
                onClick={() => onSelectTheme(t.id)}
                title={`${t.name} (${t.hotkey}) — ${t.tagline}`}
              >
                <span className="lyra-swatch" style={{ backgroundColor: t.accent }} />
                <span>{t.shortName}</span>
                <kbd>{t.hotkey}</kbd>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="lyra-rail-nav"
            onClick={() => scrollThemes(220)}
            aria-label="Scroll modes right"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Sleek playback progress bar */}
        <div className="lyra-progress-row">
          <span className="lyra-time">{formatTime(progressMs)}</span>
          <div
            className={`lyra-progress-track ${source !== 'spotify' ? 'is-seekable' : ''}`}
            onClick={handleProgressClick}
          >
            <div className="lyra-progress-fill" style={{ width: `${progressPct.toFixed(2)}%` }} />
          </div>
          <span className="lyra-time">{formatTime(track.durationMs)}</span>
        </div>
      </footer>
    </>
  );
};
