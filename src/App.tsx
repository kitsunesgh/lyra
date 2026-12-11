import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveLyricContext,
  AspectMode,
  LyricLine,
  LyricStatus,
  PlaybackSource,
  THEMES,
  ThemeId,
  TrackInfo,
  VisualSettings,
} from './types';
import { DEMO_TRACKS } from './lib/demoTracks';
import {
  SearchLyricResult,
  fetchLyricsForTrack,
  findActiveLineIndex,
  parseLrc,
  parsePlainLyrics,
} from './lib/lyrics';
import {
  SpotifyPlaybackSnapshot,
  SpotifyProfile,
  controlSpotifyPlayback,
  fetchSpotifyCurrentlyPlaying,
  fetchSpotifyProfile,
  handleSpotifyCallback,
  isSpotifyAuthenticated,
  resetSpotifyRateLimitForManualRetry,
  subscribeSpotifySync,
} from './lib/spotify';
import { computeAudioDynamics } from './lib/audioPulse';
import { computeTempoProfile } from './lib/tempo';
import { CanvasEffects } from './components/CanvasEffects';
import { AmbientMotifBackdrop } from './components/AmbientMotifBackdrop';
import { CinematicTransition } from './components/CinematicTransition';
import { findLineMotifs } from './lib/semanticIcons';
import { CrtSpatialTheme } from './components/themes/CrtSpatialTheme';
import { GlowOverlayTheme } from './components/themes/GlowOverlayTheme';
import { GhostSerifTheme } from './components/themes/GhostSerifTheme';
import { WhiteStudioTheme } from './components/themes/WhiteStudioTheme';
import { LuminanceRevealTheme } from './components/themes/LuminanceRevealTheme';
import { ObsidianTheme } from './components/themes/ObsidianTheme';
import { KineticMixTheme } from './components/themes/KineticMixTheme';
import { CrimsonNoirTheme } from './components/themes/CrimsonNoirTheme';
import { BlueprintBrutalTheme } from './components/themes/BlueprintBrutalTheme';
import { VelvetTapeTheme } from './components/themes/VelvetTapeTheme';
import { CathedralHorizonTheme } from './components/themes/CathedralHorizonTheme';
import { OrbitalMonolithTheme } from './components/themes/OrbitalMonolithTheme';
import { EclipseGlassTheme } from './components/themes/EclipseGlassTheme';
import { PhantomPulseTheme } from './components/themes/PhantomPulseTheme';
import { SolitudeDriftTheme } from './components/themes/SolitudeDriftTheme';
import { GoldenCadenceTheme } from './components/themes/GoldenCadenceTheme';
import { ControlDock } from './components/ControlDock';
import { SpotifyModal } from './components/SpotifyModal';

const SETTINGS_STORAGE_KEY = 'lyra_visual_settings_v2';

const VALID_THEME_IDS = new Set<ThemeId>(THEMES.map((t) => t.id));

const DEFAULT_SETTINGS: VisualSettings = {
  theme: 'kinetic-mix',
  aspect: 'full',
  cameraLens: 'standard',
  transitionPace: 'balanced',
  fontScale: 1.0,
  scanlines: false,
  grain: true,
  chromatic: true,
  bloom: 1.05,
  motionIntensity: 1.08,
  ambientOpacity: 1.0,
  wordIcons: true,
  ambientMotion: true,
  backingEchoes: true,
  autoCycle: false,
  ambientGlow: false,
  syncOffsetMs: 0,
  cleanMode: false,
};

function loadInitialSettings(): VisualSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<VisualSettings>;
    const safeTheme =
      parsed.theme && VALID_THEME_IDS.has(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme;
    return { ...DEFAULT_SETTINGS, ...parsed, theme: safeTheme, cleanMode: false };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const App: React.FC = () => {
  const [settings, setSettings] = useState<VisualSettings>(loadInitialSettings);
  const [source, setSource] = useState<PlaybackSource>(() =>
    isSpotifyAuthenticated() ? 'spotify' : 'demo',
  );
  const [spotifyConnected, setSpotifyConnected] = useState<boolean>(isSpotifyAuthenticated);
  const [spotifyProfile, setSpotifyProfile] = useState<SpotifyProfile | null>(null);
  const [spotifyStatus, setSpotifyStatus] = useState<'active' | 'idle' | 'ad' | 'forbidden' | 'error'>('idle');
  const [spotifyErrorMsg, setSpotifyErrorMsg] = useState<string | null>(null);
  const [spotifyRateLimitPaused, setSpotifyRateLimitPaused] = useState(false);
  const [spotifyModalOpen, setSpotifyModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const [demoIndex, setDemoIndex] = useState(0);
  const [track, setTrack] = useState<TrackInfo>(DEMO_TRACKS[0].track);
  const [lines, setLines] = useState<LyricLine[]>(DEMO_TRACKS[0].lines);
  const [lyricStatus, setLyricStatus] = useState<LyricStatus>('synced');
  const [isPlaying, setIsPlaying] = useState(true);
  const [progressMs, setProgressMs] = useState(400);
  const [hudVisible, setHudVisible] = useState(true);

  // High-precision playback anchor for buttery 60fps local interpolation
  const anchorRef = useRef({
    progressMs: 400,
    capturedAt: performance.now(),
    isPlaying: true,
    durationMs: DEMO_TRACKS[0].track.durationMs,
  });

  const lastTrackIdRef = useRef<string>(DEMO_TRACKS[0].track.id);
  const hideTimerRef = useRef<number | null>(null);
  const triggerSpotifySyncRef = useRef<((force?: boolean, delayMs?: number) => void) | null>(null);

  const updateSettings = useCallback((patch: Partial<VisualSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const flashNote = useCallback((msg: string) => {
    setStatusNote(msg);
    window.setTimeout(() => {
      setStatusNote((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  // Handle Spotify OAuth PKCE callback on page load (StrictMode-safe via singleton promise)
  useEffect(() => {
    handleSpotifyCallback().then((res) => {
      if (res.connected) {
        setSpotifyConnected(true);
        setSource('spotify');
        setAuthError(null);
        setSpotifyErrorMsg(null);
        flashNote('Spotify bağlandı');
      } else if (res.error) {
        setAuthError(res.error);
        setSpotifyModalOpen(true);
      }
    });
  }, [flashNote]);

  // Fetch signed-in Spotify profile so user can confirm which account is authorized
  useEffect(() => {
    if (!spotifyConnected) {
      setSpotifyProfile(null);
      return;
    }
    fetchSpotifyProfile().then((profile) => {
      if (profile) setSpotifyProfile(profile);
    });
  }, [spotifyConnected]);

  // Spotify smart quota-safe polling loop:
  // - 60 FPS smoothness comes from local requestAnimationFrame interpolation (no fast polling needed)
  // - 10s mid-song heartbeat + precision track-end snipe (~450ms after song ends)
  // - 0 requests while tab is hidden/minimized + BroadcastChannel sync across tabs
  // - Automatic 429 circuit breaker pauses polling so penalties never escalate
  useEffect(() => {
    if (source !== 'spotify' || !spotifyConnected) {
      triggerSpotifySyncRef.current = null;
      return;
    }

    let cancelled = false;
    let timeoutId: number | undefined;
    let idleStreak = 0;
    let pausedByRateLimit = false;
    let lastSyncWall = 0;

    const clearTimer = () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
        timeoutId = undefined;
      }
    };

    const scheduleNext = (delayMs: number, force = false) => {
      clearTimer();
      if (cancelled || pausedByRateLimit || document.hidden) return;
      timeoutId = window.setTimeout(() => {
        void poll(force);
      }, Math.max(250, delayMs));
    };

    const applySnapshot = (snap: SpotifyPlaybackSnapshot): number | null => {
      if (snap.authExpired) {
        setSpotifyConnected(false);
        setSource('demo');
        setAuthError('Spotify oturumu sona erdi. Lütfen tekrar bağlan.');
        setSpotifyModalOpen(true);
        return null;
      }

      setSpotifyStatus(snap.status);
      setSpotifyErrorMsg(snap.errorMessage ?? null);

      if (snap.retryAfterMs) {
        if (snap.pauseAutoPoll) {
          pausedByRateLimit = true;
          setSpotifyRateLimitPaused(true);
          return null; // Hard stop — never poke Spotify during a long 429 ban
        }
        setSpotifyRateLimitPaused(false);
        return snap.retryAfterMs;
      }

      pausedByRateLimit = false;
      setSpotifyRateLimitPaused(false);

      if (snap.track) {
        idleStreak = 0;
        const isNewTrack = snap.track.id !== lastTrackIdRef.current;
        if (isNewTrack) {
          lastTrackIdRef.current = snap.track.id;
          setTrack(snap.track);
          setLines([]);
          setLyricStatus('loading');
          fetchLyricsForTrack(snap.track).then((bundle) => {
            if (cancelled || lastTrackIdRef.current !== snap.track?.id) return;
            setLines(bundle.lines);
            setLyricStatus(bundle.status);
          });
        }

        // Smoothly update anchor only if drift > 350ms, track changed, or play state changed
        const predicted =
          anchorRef.current.progressMs +
          (anchorRef.current.isPlaying ? snap.fetchedAt - anchorRef.current.capturedAt : 0);
        const drift = Math.abs(predicted - snap.progressMs);

        if (isNewTrack || drift > 350 || anchorRef.current.isPlaying !== snap.isPlaying) {
          anchorRef.current = {
            progressMs: snap.progressMs,
            capturedAt: snap.fetchedAt,
            isPlaying: snap.isPlaying,
            durationMs: snap.track.durationMs,
          };
          setProgressMs(snap.progressMs);
        }

        setIsPlaying(snap.isPlaying);

        if (!snap.isPlaying) {
          return 15_000; // Paused: light 15s check
        }

        // Playing: 10s mid-song heartbeat, or precision snipe ~450ms after track finishes
        const remainingMs = snap.track.durationMs - snap.progressMs;
        if (remainingMs > 0 && remainingMs < 11_000) {
          return Math.max(1200, remainingMs + 450);
        }
        return 10_000;
      }

      // Idle / ad / empty
      setIsPlaying(false);
      anchorRef.current.isPlaying = false;
      idleStreak = Math.min(idleStreak + 1, 3);
      return [10_000, 15_000, 20_000][idleStreak - 1] ?? 20_000;
    };

    const poll = async (force = false) => {
      if (cancelled) return;
      if (document.hidden && !force) return;

      try {
        lastSyncWall = Date.now();
        const snap = await fetchSpotifyCurrentlyPlaying({ force });
        if (cancelled) return;

        // Ignore transient sibling-tab mid-flight placeholder and wait cleanly
        if (snap.fromCache && !snap.track && snap.status === 'idle' && !snap.errorMessage) {
          scheduleNext(3500);
          return;
        }

        const nextDelay = applySnapshot(snap);
        if (nextDelay !== null) {
          scheduleNext(nextDelay);
        }
      } catch (err) {
        if (cancelled) return;
        setSpotifyStatus('error');
        setSpotifyErrorMsg(
          `Bağlantı hatası: ${err instanceof Error ? err.message : String(err)}`,
        );
        scheduleNext(12_000);
      }
    };

    triggerSpotifySyncRef.current = (force = true, delayMs = 0) => {
      pausedByRateLimit = false;
      setSpotifyRateLimitPaused(false);
      if (delayMs > 0) {
        scheduleNext(delayMs, force);
      } else {
        clearTimer();
        void poll(force);
      }
    };

    // Share snapshots across open Lyra tabs with zero extra Spotify requests
    const unsubscribeSync = subscribeSpotifySync((sharedSnap) => {
      if (cancelled) return;
      lastSyncWall = Date.now();
      const nextDelay = applySnapshot(sharedSnap);
      if (nextDelay !== null) {
        scheduleNext(nextDelay);
      } else {
        clearTimer();
      }
    });

    // Pause polling completely when tab is hidden; catch up smoothly when returning
    const handleVisibility = () => {
      if (cancelled) return;
      if (document.hidden) {
        clearTimer();
      } else if (!pausedByRateLimit) {
        const sinceLast = Date.now() - lastSyncWall;
        scheduleNext(sinceLast >= 3500 ? 300 : 3500 - sinceLast);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    if (!document.hidden) {
      void poll(false);
    }

    return () => {
      cancelled = true;
      clearTimer();
      triggerSpotifySyncRef.current = null;
      unsubscribeSync();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [source, spotifyConnected]);

  // 60 FPS animation frame clock for fluid per-letter luminance & beat dynamics
  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      const anchor = anchorRef.current;
      if (anchor.isPlaying) {
        const elapsed = now - anchor.capturedAt;
        let nextMs = anchor.progressMs + elapsed;

        if (anchor.durationMs > 0 && nextMs >= anchor.durationMs) {
          if (source !== 'spotify') {
            // Loop smoothly in demo / LRCLIB preview mode
            nextMs = nextMs % anchor.durationMs;
            anchor.progressMs = nextMs;
            anchor.capturedAt = now;
          } else {
            nextMs = anchor.durationMs;
          }
        }
        setProgressMs(nextMs);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [source]);

  // Auto-hide HUD controls after 3.2s of pointer inactivity
  useEffect(() => {
    const wakeHud = () => {
      setHudVisible(true);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        setHudVisible(false);
      }, 3200);
    };

    wakeHud();
    window.addEventListener('pointermove', wakeHud, { passive: true });
    window.addEventListener('keydown', wakeHud);
    return () => {
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
      window.removeEventListener('pointermove', wakeHud);
      window.removeEventListener('keydown', wakeHud);
    };
  }, []);

  const loadDemoTrack = useCallback((idx: number, autoTheme = false) => {
    const safeIdx = ((idx % DEMO_TRACKS.length) + DEMO_TRACKS.length) % DEMO_TRACKS.length;
    const demo = DEMO_TRACKS[safeIdx];
    setSource('demo');
    setDemoIndex(safeIdx);
    lastTrackIdRef.current = demo.track.id;
    setTrack(demo.track);
    setLines(demo.lines);
    setLyricStatus('synced');
    setIsPlaying(true);
    setProgressMs(250);
    anchorRef.current = {
      progressMs: 250,
      capturedAt: performance.now(),
      isPlaying: true,
      durationMs: demo.track.durationMs,
    };
    if (autoTheme) {
      updateSettings({ theme: demo.recommendedTheme });
    }
  }, [updateSettings]);

  const handleLoadSearchTrack = useCallback((result: SearchLyricResult) => {
    const parsed = result.syncedLyrics
      ? parseLrc(result.syncedLyrics, result.durationMs)
      : result.plainLyrics
        ? parsePlainLyrics(result.plainLyrics, result.durationMs)
        : [];

    const firstMs = parsed[0]?.timeMs ? Math.max(0, parsed[0].timeMs - 500) : 0;

    const previewTrack: TrackInfo = {
      id: `lrclib-${result.id}`,
      name: result.trackName,
      artist: result.artistName,
      album: result.albumName,
      albumArt: DEMO_TRACKS[0].track.albumArt,
      durationMs: result.durationMs,
      bpm: 102,
    };

    setSource('search');
    lastTrackIdRef.current = previewTrack.id;
    setTrack(previewTrack);
    setLines(parsed);
    setLyricStatus(result.hasSynced ? 'synced' : 'plain');
    setIsPlaying(true);
    setProgressMs(firstMs);
    anchorRef.current = {
      progressMs: firstMs,
      capturedAt: performance.now(),
      isPlaying: true,
      durationMs: previewTrack.durationMs,
    };
  }, []);

  const handleTogglePlay = useCallback(async () => {
    if (source === 'spotify') {
      const action = isPlaying ? 'pause' : 'play';
      const res = await controlSpotifyPlayback(action);
      if (!res.ok && res.error) {
        flashNote(res.error);
        return;
      }
      const now = performance.now();
      anchorRef.current.progressMs = progressMs;
      anchorRef.current.capturedAt = now;
      anchorRef.current.isPlaying = !isPlaying;
      setIsPlaying(!isPlaying);
      return;
    }

    const now = performance.now();
    anchorRef.current.progressMs = progressMs;
    anchorRef.current.capturedAt = now;
    anchorRef.current.isPlaying = !isPlaying;
    setIsPlaying(!isPlaying);
  }, [source, isPlaying, progressMs, flashNote]);

  const handlePrev = useCallback(async () => {
    if (source === 'spotify') {
      const res = await controlSpotifyPlayback('previous');
      if (!res.ok && res.error) {
        flashNote(res.error);
      } else {
        triggerSpotifySyncRef.current?.(true, 650);
      }
      return;
    }
    loadDemoTrack(demoIndex - 1);
  }, [source, demoIndex, loadDemoTrack, flashNote]);

  const handleNext = useCallback(async () => {
    if (source === 'spotify') {
      const res = await controlSpotifyPlayback('next');
      if (!res.ok && res.error) {
        flashNote(res.error);
      } else {
        triggerSpotifySyncRef.current?.(true, 650);
      }
      return;
    }
    loadDemoTrack(demoIndex + 1);
  }, [source, demoIndex, loadDemoTrack, flashNote]);

  const handleManualSpotifyRetry = useCallback(() => {
    resetSpotifyRateLimitForManualRetry();
    setSpotifyRateLimitPaused(false);
    setSpotifyErrorMsg(null);
    triggerSpotifySyncRef.current?.(true, 0);
  }, []);

  const handleSeek = useCallback((ms: number) => {
    anchorRef.current.progressMs = ms;
    anchorRef.current.capturedAt = performance.now();
    setProgressMs(ms);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Global keyboard shortcuts (1-6 themes, Space play/pause, H clean mode, [ ] offset, A aspect, F fullscreen)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const upperKey = e.key.toUpperCase();
      const hotkeyMatch = THEMES.find((t) => t.hotkey === upperKey);
      if (hotkeyMatch) {
        updateSettings({ theme: hotkeyMatch.id });
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'h' || e.key === 'H') {
        updateSettings({ cleanMode: !settings.cleanMode });
      } else if (e.key === 'f' || e.key === 'F') {
        handleToggleFullscreen();
      } else if (e.key === '[') {
        updateSettings({ syncOffsetMs: Math.max(-3000, settings.syncOffsetMs - 100) });
      } else if (e.key === ']') {
        updateSettings({ syncOffsetMs: Math.min(3000, settings.syncOffsetMs + 100) });
      } else if (e.key === 'a' || e.key === 'A') {
        const order: AspectMode[] = ['full', '16:9', '4:3'];
        const nextAspect = order[(order.indexOf(settings.aspect) + 1) % order.length];
        updateSettings({ aspect: nextAspect });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    settings.cleanMode,
    settings.syncOffsetMs,
    settings.aspect,
    updateSettings,
    handleTogglePlay,
    handleToggleFullscreen,
  ]);

  const effectiveMs = Math.max(0, progressMs + settings.syncOffsetMs);
  const activeIndex = useMemo(() => findActiveLineIndex(lines, effectiveMs), [lines, effectiveMs]);

  // Optional Auto-Cycle Modes: smoothly rotates themes every 4 lyric lines when enabled!
  const lastCycleBucketRef = useRef(-1);
  useEffect(() => {
    if (!settings.autoCycle || activeIndex < 0) return;
    const bucket = Math.floor(activeIndex / 4);
    if (bucket !== lastCycleBucketRef.current && lastCycleBucketRef.current !== -1) {
      const darkThemes = THEMES.filter((t) => !t.isLight);
      const nextTheme = darkThemes[bucket % darkThemes.length];
      if (nextTheme && nextTheme.id !== settings.theme) {
        updateSettings({ theme: nextTheme.id });
      }
    }
    lastCycleBucketRef.current = bucket;
  }, [activeIndex, settings.autoCycle, settings.theme, updateSettings]);

  const currentLine = activeIndex >= 0 ? lines[activeIndex] : lines[0] ?? null;
  const prevLine = activeIndex > 0 ? lines[activeIndex - 1] : null;
  const nextLine = activeIndex >= 0 && activeIndex + 1 < lines.length ? lines[activeIndex + 1] : null;

  const lineProgress = useMemo(() => {
    if (!currentLine) return 0;
    if (activeIndex < 0) return 0.15;
    const span = Math.max(400, currentLine.endTimeMs - currentLine.timeMs);
    return Math.max(0, Math.min(1, (effectiveMs - currentLine.timeMs) / span));
  }, [currentLine, activeIndex, effectiveMs]);

  const tempo = useMemo(
    () => computeTempoProfile(lines, activeIndex, track.bpm),
    [lines, activeIndex, track.bpm],
  );

  const { beatEnergy, spectrum } = useMemo(
    () => computeAudioDynamics(progressMs, isPlaying, tempo.bpm),
    [progressMs, isPlaying, tempo.bpm],
  );

  const activeThemeMeta = THEMES.find((t) => t.id === settings.theme) ?? THEMES[0];
  const isLightTheme = Boolean(activeThemeMeta.isLight);

  const primaryLineMotif = useMemo(() => {
    if (!currentLine) return undefined;
    return findLineMotifs(currentLine.words)[0]?.motif;
  }, [currentLine]);

  const lyricCtx: ActiveLyricContext = {
    track,
    lines,
    activeIndex,
    currentLine,
    prevLine,
    nextLine,
    lineProgress,
    progressMs: effectiveMs,
    isPlaying,
    beatEnergy,
    spectrum,
    tempo,
    settings,
  };

  const renderTheme = (themeId: ThemeId) => {
    if (source === 'spotify' && spotifyStatus !== 'active') {
      return (
        <div className={`theme-stage theme-empty ${isLightTheme ? 'is-light' : ''}`}>
          <div className="empty-title">
            {spotifyStatus === 'forbidden'
              ? 'SPOTIFY 403 YETKİ HATASI'
              : spotifyStatus === 'error'
                ? 'SPOTIFY BAĞLANTI / API HATASI'
                : spotifyStatus === 'ad'
                  ? 'SPOTIFY REKLAM'
                  : 'SPOTIFY BAĞLI — ŞARKI BEKLENİYOR'}
          </div>
          {spotifyProfile && (
            <div className="empty-sub" style={{ opacity: 0.78, marginTop: '0.2rem' }}>
              HESAP: {spotifyProfile.displayName.toUpperCase()} ({spotifyProfile.id})
            </div>
          )}
          <div className="empty-sub" style={{ maxWidth: '640px', textAlign: 'center', lineHeight: 1.7 }}>
            {spotifyErrorMsg ||
              (spotifyStatus === 'ad'
                ? 'ŞARKI BAŞLADIĞINDA SÖZLER OTOMATİK SENKRONLANACAK'
                : "SPOTIFY'DA HERHANGİ BİR ŞARKI BAŞLAT")}
          </div>
          {(spotifyRateLimitPaused || spotifyStatus === 'error') && (
            <div className="empty-actions">
              <button type="button" className="empty-action-btn is-primary" onClick={handleManualSpotifyRetry}>
                Şimdi Tekrar Dene
              </button>
              <button type="button" className="empty-action-btn" onClick={() => loadDemoTrack(demoIndex)}>
                Demo Moduna Geç
              </button>
            </div>
          )}
        </div>
      );
    }

    if (lyricStatus === 'loading' && lines.length === 0) {
      return (
        <div className={`theme-stage theme-empty ${isLightTheme ? 'is-light' : ''}`}>
          <div className="empty-title">{track.name.toUpperCase()}</div>
          <div className="empty-sub">ŞARKI SÖZLERİ SENKRONLANIYOR…</div>
        </div>
      );
    }

    if (lyricStatus === 'instrumental' || (lyricStatus === 'not-found' && lines.length === 0)) {
      return (
        <div className={`theme-stage theme-empty ${isLightTheme ? 'is-light' : ''}`}>
          <div className="empty-title">{track.name.toUpperCase()}</div>
          <div className="empty-sub">
            {lyricStatus === 'instrumental'
              ? 'INSTRUMENTAL TRACK'
              : 'NO SYNCED LYRICS FOUND ON LRCLIB'}
          </div>
        </div>
      );
    }

    switch (themeId) {
      case 'kinetic-mix':
        return <KineticMixTheme ctx={lyricCtx} />;
      case 'crt-spatial':
        return <CrtSpatialTheme ctx={lyricCtx} />;
      case 'glow-overlay':
        return <GlowOverlayTheme ctx={lyricCtx} />;
      case 'ghost-serif':
        return <GhostSerifTheme ctx={lyricCtx} />;
      case 'white-studio':
        return <WhiteStudioTheme ctx={lyricCtx} />;
      case 'luminance-reveal':
        return <LuminanceRevealTheme ctx={lyricCtx} />;
      case 'obsidian-eclipse':
        return <ObsidianTheme ctx={lyricCtx} />;
      case 'crimson-noir':
        return <CrimsonNoirTheme ctx={lyricCtx} />;
      case 'blueprint-brutal':
        return <BlueprintBrutalTheme ctx={lyricCtx} />;
      case 'velvet-tape':
        return <VelvetTapeTheme ctx={lyricCtx} />;
      case 'cathedral-horizon':
        return <CathedralHorizonTheme ctx={lyricCtx} />;
      case 'orbital-monolith':
        return <OrbitalMonolithTheme ctx={lyricCtx} />;
      case 'eclipse-glass':
        return <EclipseGlassTheme ctx={lyricCtx} />;
      case 'phantom-pulse':
        return <PhantomPulseTheme ctx={lyricCtx} />;
      case 'solitude-drift':
        return <SolitudeDriftTheme ctx={lyricCtx} />;
      case 'golden-cadence':
        return <GoldenCadenceTheme ctx={lyricCtx} />;
    }
  };

  const aspectClass =
    settings.aspect === '16:9'
      ? 'frame-16-9'
      : settings.aspect === '4:3'
        ? 'frame-4-3'
        : 'frame-full';

  return (
    <main className={`lyra-shell ${isLightTheme ? 'is-light-bg' : 'is-dark-bg'}`}>
      <div className={`lyra-viewport ${aspectClass} ${isLightTheme ? 'is-light-stage' : ''} ${tempo.phase === 'drop' ? 'is-drop-surge' : ''}`}>
        <AmbientMotifBackdrop
          motif={primaryLineMotif}
          activeIndex={activeIndex}
          tempo={tempo}
          beatEnergy={beatEnergy}
          isLightTheme={isLightTheme}
          enabled={settings.ambientMotion}
          opacityScale={settings.ambientOpacity}
        />
        <CinematicTransition
          themeId={settings.theme}
          currentLine={currentLine}
          activeIndex={activeIndex}
          lineProgress={lineProgress}
          tempo={tempo}
          motif={primaryLineMotif}
          settings={settings}
          isLightTheme={isLightTheme}
        >
          {renderTheme(settings.theme)}
        </CinematicTransition>
        <CanvasEffects
          settings={settings}
          isLightTheme={isLightTheme}
          albumArt={track.albumArt}
          beatEnergy={beatEnergy}
        />
      </div>

      <ControlDock
        visible={hudVisible}
        isLightTheme={isLightTheme}
        source={source}
        spotifyConnected={spotifyConnected}
        track={track}
        progressMs={progressMs}
        isPlaying={isPlaying}
        lyricStatus={lyricStatus}
        tempo={tempo}
        settings={settings}
        activeDemoIndex={demoIndex}
        statusNote={statusNote}
        onSelectTheme={(theme) => updateSettings({ theme })}
        onUpdateSettings={updateSettings}
        onTogglePlay={handleTogglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={handleSeek}
        onSelectDemo={(idx) => loadDemoTrack(idx, true)}
        onLoadSearchTrack={handleLoadSearchTrack}
        onOpenSpotifyModal={() => setSpotifyModalOpen(true)}
        onSwitchToSpotify={() => setSource('spotify')}
        onToggleFullscreen={handleToggleFullscreen}
      />

      <SpotifyModal
        open={spotifyModalOpen}
        isConnected={spotifyConnected}
        errorMessage={authError}
        onClose={() => setSpotifyModalOpen(false)}
        onDisconnected={() => {
          setSpotifyConnected(false);
          loadDemoTrack(0);
        }}
      />
    </main>
  );
};

export default App;
