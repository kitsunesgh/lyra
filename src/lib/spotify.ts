import { TrackInfo } from '../types';

const STORAGE_KEYS = {
  clientId: 'lyra_spotify_client_id',
  accessToken: 'lyra_spotify_access_token',
  refreshToken: 'lyra_spotify_refresh_token',
  expiresAt: 'lyra_spotify_expires_at',
  verifier: 'lyra_spotify_pkce_verifier',
  cooldownUntil: 'lyra_spotify_cooldown_until',
  consecutive429: 'lyra_spotify_consecutive_429',
  profileCache: 'lyra_spotify_profile_cache',
  snapshotCache: 'lyra_spotify_snapshot_cache',
  lastRequestAt: 'lyra_spotify_last_req_at',
};

const SYNC_CHANNEL_NAME = 'lyra_spotify_sync_v1';
const PROFILE_CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours — zero /v1/me spam on refresh
const SHARED_SNAPSHOT_FRESH_MS = 4500; // Cross-tab & reload dedupe window
const AUTO_POLL_PAUSE_THRESHOLD_SEC = 180; // >= 3 min ban pauses auto-polling completely

interface CachedProfile {
  profile: SpotifyProfile;
  savedAt: number;
}

interface CachedSnapshot {
  snapshot: SpotifyPlaybackSnapshot;
  savedAtWall: number;
}

function getSyncChannel(): BroadcastChannel | null {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      return new BroadcastChannel(SYNC_CHANNEL_NAME);
    }
  } catch {
    // BroadcastChannel unavailable
  }
  return null;
}

function broadcastSnapshot(snapshot: SpotifyPlaybackSnapshot): void {
  const ch = getSyncChannel();
  if (!ch) return;
  try {
    ch.postMessage({ type: 'snapshot', snapshot, sentAtWall: Date.now() });
  } catch {
    // Ignore broadcast errors
  } finally {
    ch.close();
  }
}

export function subscribeSpotifySync(
  onSnapshot: (snapshot: SpotifyPlaybackSnapshot) => void,
): () => void {
  const ch = getSyncChannel();
  if (!ch) return () => {};

  const handler = (ev: MessageEvent) => {
    const payload = ev.data as {
      type?: string;
      snapshot?: SpotifyPlaybackSnapshot;
      sentAtWall?: number;
    };
    if (payload?.type !== 'snapshot' || !payload.snapshot) return;
    const elapsed = Math.max(0, Date.now() - (payload.sentAtWall ?? Date.now()));
    const snap = payload.snapshot;
    const extrapolatedProgress = snap.track && snap.isPlaying
      ? Math.min(snap.track.durationMs, snap.progressMs + elapsed)
      : snap.progressMs;
    onSnapshot({
      ...snap,
      progressMs: extrapolatedProgress,
      fetchedAt: performance.now(),
      fromCache: true,
    });
  };

  ch.addEventListener('message', handler);
  return () => {
    ch.removeEventListener('message', handler);
    ch.close();
  };
}

export function formatCooldownTurkish(ms: number): string {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  if (totalSec < 60) return `${totalSec} sn`;
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) {
    return mins > 0 ? `${hours} sa ${mins} dk` : `${hours} sa`;
  }
  return secs > 0 ? `${mins} dk ${secs} sn` : `${mins} dk`;
}

function getConsecutive429(): number {
  const n = Number(localStorage.getItem(STORAGE_KEYS.consecutive429) || '0');
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function getSpotifyCooldownMs(): number {
  const until = Number(localStorage.getItem(STORAGE_KEYS.cooldownUntil) || '0');
  return Math.max(0, until - Date.now());
}

export function clearSpotifyCooldown(): void {
  localStorage.removeItem(STORAGE_KEYS.cooldownUntil);
  localStorage.removeItem(STORAGE_KEYS.consecutive429);
}

export function resetSpotifyRateLimitForManualRetry(): void {
  clearSpotifyCooldown();
  localStorage.removeItem(STORAGE_KEYS.snapshotCache);
  localStorage.removeItem(STORAGE_KEYS.lastRequestAt);
}

function shouldPauseAutoPoll(remainingMs: number): boolean {
  return (
    getConsecutive429() >= 2 ||
    remainingMs >= AUTO_POLL_PAUSE_THRESHOLD_SEC * 1000
  );
}

function record429Cooldown(retryAfterHeader: string | null): {
  waitMs: number;
  pauseAutoPoll: boolean;
} {
  const nextCount = Math.min(getConsecutive429() + 1, 4);
  localStorage.setItem(STORAGE_KEYS.consecutive429, String(nextCount));

  const headerSec = retryAfterHeader ? Number(retryAfterHeader) : 0;
  // Safe escalating backoff when browser CORS hides Retry-After: 60s -> 3m -> 10m -> 30m
  const fallbackSec = [60, 180, 600, 1800][nextCount - 1] ?? 600;
  const waitSec =
    Number.isFinite(headerSec) && headerSec > 0
      ? Math.max(Math.ceil(headerSec) + 2, 15)
      : fallbackSec;
  const waitMs = waitSec * 1000;

  localStorage.setItem(STORAGE_KEYS.cooldownUntil, String(Date.now() + waitMs));
  localStorage.removeItem(STORAGE_KEYS.snapshotCache);

  const pauseAutoPoll = nextCount >= 2 || waitSec >= AUTO_POLL_PAUSE_THRESHOLD_SEC;
  return { waitMs, pauseAutoPoll };
}

function readFreshSharedSnapshot(): SpotifyPlaybackSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.snapshotCache);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSnapshot;
    const ageMs = Date.now() - parsed.savedAtWall;
    if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > SHARED_SNAPSHOT_FRESH_MS) {
      return null;
    }
    const snap = parsed.snapshot;
    const extrapolatedProgress =
      snap.track && snap.isPlaying
        ? Math.min(snap.track.durationMs, snap.progressMs + ageMs)
        : snap.progressMs;
    return {
      ...snap,
      progressMs: extrapolatedProgress,
      fetchedAt: performance.now(),
      fromCache: true,
    };
  } catch {
    return null;
  }
}

function writeSharedSnapshot(snapshot: SpotifyPlaybackSnapshot): void {
  try {
    const payload: CachedSnapshot = {
      snapshot,
      savedAtWall: Date.now(),
    };
    localStorage.setItem(STORAGE_KEYS.snapshotCache, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
  broadcastSnapshot(snapshot);
}

const SCOPES = [
  'user-read-currently-playing',
  'user-read-playback-state',
  'user-modify-playback-state',
].join(' ');

export function getRedirectUri(): string {
  const origin = window.location.origin.replace('://localhost:', '://127.0.0.1:');
  return `${origin}/callback`;
}

export function getStoredClientId(): string {
  const envId = (import.meta.env.VITE_SPOTIFY_CLIENT_ID as string | undefined)?.trim();
  const saved = localStorage.getItem(STORAGE_KEYS.clientId)?.trim();
  return saved || envId || '';
}

export function setStoredClientId(clientId: string): void {
  const clean = clientId.trim();
  if (clean) {
    localStorage.setItem(STORAGE_KEYS.clientId, clean);
  } else {
    localStorage.removeItem(STORAGE_KEYS.clientId);
  }
}

export function isSpotifyAuthenticated(): boolean {
  return Boolean(
    localStorage.getItem(STORAGE_KEYS.accessToken) ||
      localStorage.getItem(STORAGE_KEYS.refreshToken),
  );
}

export function disconnectSpotify(): void {
  localStorage.removeItem(STORAGE_KEYS.accessToken);
  localStorage.removeItem(STORAGE_KEYS.refreshToken);
  localStorage.removeItem(STORAGE_KEYS.expiresAt);
  localStorage.removeItem(STORAGE_KEYS.verifier);
  localStorage.removeItem(STORAGE_KEYS.cooldownUntil);
  localStorage.removeItem(STORAGE_KEYS.consecutive429);
  localStorage.removeItem(STORAGE_KEYS.profileCache);
  localStorage.removeItem(STORAGE_KEYS.snapshotCache);
  localStorage.removeItem(STORAGE_KEYS.lastRequestAt);
  sessionStorage.removeItem(STORAGE_KEYS.verifier);
}

function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = new Uint8Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (v) => chars[v % chars.length]).join('');
}

async function generateCodeChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(digest);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function redirectToSpotifyAuth(clientIdInput?: string): Promise<void> {
  const clientId = (clientIdInput ?? getStoredClientId()).trim();
  if (!clientId) {
    throw new Error('Please enter your Spotify Client ID first.');
  }
  disconnectSpotify();
  setStoredClientId(clientId);

  const verifier = generateRandomString(64);
  localStorage.setItem(STORAGE_KEYS.verifier, verifier);
  sessionStorage.setItem(STORAGE_KEYS.verifier, verifier);
  const challenge = await generateCodeChallenge(verifier);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: getRedirectUri(),
    code_challenge_method: 'S256',
    code_challenge: challenge,
    scope: SCOPES,
    show_dialog: 'true',
  });

  window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

// Singleton promise prevents React 19 StrictMode double-effect from wiping ?code or losing auth state
let inflightCallback: Promise<{ connected: boolean; error?: string }> | null = null;

export function handleSpotifyCallback(): Promise<{ connected: boolean; error?: string }> {
  if (inflightCallback) return inflightCallback;

  inflightCallback = (async () => {
    const url = new URL(window.location.href);
    const error = url.searchParams.get('error');
    const code = url.searchParams.get('code');

    if (error) {
      window.history.replaceState({}, document.title, '/');
      return { connected: false, error: `Spotify auth declined: ${error}` };
    }

    if (!code) {
      return { connected: isSpotifyAuthenticated() };
    }

    const clientId = getStoredClientId();
    const verifier =
      localStorage.getItem(STORAGE_KEYS.verifier) ||
      sessionStorage.getItem(STORAGE_KEYS.verifier);

    window.history.replaceState({}, document.title, '/');

    if (!clientId || !verifier) {
      return {
        connected: false,
        error: 'PKCE oturum bilgisi eksik (127.0.0.1 üzerinden tekrar Connect Spotify yap).',
      };
    }

    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: getRedirectUri(),
      code_verifier: verifier,
    });

    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return {
        connected: false,
        error: `Spotify token hatası (${res.status}). Dashboard Redirect URI: ${getRedirectUri()} kontrol et. ${errText.slice(0, 140)}`,
      };
    }

    const data = (await res.json()) as {
      access_token: string;
      refresh_token?: string;
      expires_in: number;
    };

    storeTokens(data.access_token, data.refresh_token, data.expires_in);
    localStorage.removeItem(STORAGE_KEYS.verifier);
    sessionStorage.removeItem(STORAGE_KEYS.verifier);
    return { connected: true };
  })();

  return inflightCallback;
}

function storeTokens(accessToken: string, refreshToken: string | undefined, expiresIn: number): void {
  localStorage.setItem(STORAGE_KEYS.accessToken, accessToken);
  if (refreshToken) {
    localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken);
  }
  const expiresAt = Date.now() + Math.max(expiresIn - 60, 60) * 1000;
  localStorage.setItem(STORAGE_KEYS.expiresAt, String(expiresAt));
}

async function refreshAccessToken(): Promise<string | null> {
  const clientId = getStoredClientId();
  const refreshToken = localStorage.getItem(STORAGE_KEYS.refreshToken);
  if (!clientId || !refreshToken) return null;

  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    disconnectSpotify();
    return null;
  }

  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  };

  storeTokens(data.access_token, data.refresh_token, data.expires_in);
  return data.access_token;
}

async function getValidAccessToken(): Promise<string | null> {
  const token = localStorage.getItem(STORAGE_KEYS.accessToken);
  const expiresAt = Number(localStorage.getItem(STORAGE_KEYS.expiresAt) || '0');

  if (token && Date.now() < expiresAt) {
    return token;
  }
  return refreshAccessToken();
}

export interface SpotifyProfile {
  id: string;
  displayName: string;
  email?: string;
  product?: string;
}

export async function fetchSpotifyProfile(): Promise<SpotifyProfile | null> {
  // 1. Return cached profile first so reloads cost 0 Spotify API requests
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profileCache);
    if (raw) {
      const parsed = JSON.parse(raw) as CachedProfile;
      if (parsed?.profile && Date.now() - parsed.savedAt < PROFILE_CACHE_TTL_MS) {
        return parsed.profile;
      }
    }
  } catch {
    // Ignore malformed cache
  }

  // 2. Never hit /v1/me while a 429 cooldown is active
  if (getSpotifyCooldownMs() > 0) return null;

  const token = await getValidAccessToken();
  if (!token) return null;
  try {
    const res = await fetch('https://api.spotify.com/v1/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 429) {
      record429Cooldown(res.headers.get('Retry-After'));
      return null;
    }
    if (!res.ok) return null;
    const data = (await res.json()) as {
      id?: string;
      display_name?: string;
      email?: string;
      product?: string;
    };
    const profile: SpotifyProfile = {
      id: data.id || 'unknown',
      displayName: data.display_name || data.id || 'Spotify User',
      email: data.email,
      product: data.product,
    };
    try {
      const cacheEntry: CachedProfile = { profile, savedAt: Date.now() };
      localStorage.setItem(STORAGE_KEYS.profileCache, JSON.stringify(cacheEntry));
    } catch {
      // Ignore storage errors
    }
    return profile;
  } catch {
    return null;
  }
}

export interface SpotifyPlaybackSnapshot {
  track: TrackInfo | null;
  progressMs: number;
  isPlaying: boolean;
  fetchedAt: number;
  retryAfterMs?: number;
  pauseAutoPoll?: boolean;
  fromCache?: boolean;
  authExpired?: boolean;
  status: 'active' | 'idle' | 'ad' | 'forbidden' | 'error';
  httpStatus?: number;
  errorMessage?: string;
  deviceName?: string;
  isPrivateSession?: boolean;
}

interface SpotifyApiTrackItem {
  id: string;
  name: string;
  duration_ms: number;
  artists: Array<{ name: string }>;
  album: {
    name: string;
    images: Array<{ url: string; width: number }>;
  };
  external_urls?: { spotify?: string };
}

interface SpotifyCurrentlyPlayingResponse {
  is_playing: boolean;
  progress_ms: number | null;
  currently_playing_type?: string;
  item: SpotifyApiTrackItem | null;
  device?: {
    name?: string;
    is_private_session?: boolean;
  };
}

function parsePlaybackResponse(
  data: SpotifyCurrentlyPlayingResponse,
  startedAt: number,
  finishedAt: number,
): SpotifyPlaybackSnapshot {
  const halfLatency = (finishedAt - startedAt) / 2;

  if (data.currently_playing_type === 'ad') {
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: finishedAt,
      status: 'ad',
      httpStatus: 200,
    };
  }

  if (!data.item) {
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: finishedAt,
      status: 'idle',
      httpStatus: 200,
      deviceName: data.device?.name,
      isPrivateSession: data.device?.is_private_session,
      errorMessage: data.device?.is_private_session
        ? 'Spotify Gizli Oturum (Private Session) açık — kapatırsan şarkı anında gelir.'
        : `HTTP 200 geldi ama aktif parça boş (tip: ${data.currently_playing_type ?? 'yok'}).`,
    };
  }

  const item = data.item;
  const images = item.album?.images ?? [];
  const albumArt = images[0]?.url ?? '';
  const safeArtists =
    Array.isArray(item.artists) && item.artists.length > 0
      ? item.artists.map((a) => a.name).join(', ')
      : 'Unknown Artist';

  const track: TrackInfo = {
    id: item.id || `local-${item.name}-${item.duration_ms}`,
    name: item.name || 'Untitled Track',
    artist: safeArtists,
    album: item.album?.name ?? '',
    albumArt,
    durationMs: item.duration_ms || 180_000,
    externalUrl: item.external_urls?.spotify,
  };

  return {
    track,
    progressMs: Math.max(0, (data.progress_ms ?? 0) + (data.is_playing ? halfLatency : 0)),
    isPlaying: Boolean(data.is_playing),
    fetchedAt: finishedAt,
    status: 'active',
    httpStatus: 200,
    deviceName: data.device?.name,
    isPrivateSession: data.device?.is_private_session,
  };
}

function buildRateLimitSnapshot(waitMs: number, pauseAutoPoll: boolean): SpotifyPlaybackSnapshot {
  const humanWait = formatCooldownTurkish(waitMs);
  return {
    track: null,
    progressMs: 0,
    isPlaying: false,
    fetchedAt: performance.now(),
    retryAfterMs: waitMs,
    pauseAutoPoll,
    status: 'error',
    httpStatus: 429,
    errorMessage: pauseAutoPoll
      ? `Spotify hız limiti (HTTP 429) — ceza süresinin uzamaması için otomatik istekler durduruldu (~${humanWait} bekle veya süre dolunca "Şimdi Tekrar Dene"ye bas).`
      : `Spotify hız limiti (HTTP 429) — ${humanWait} sonra otomatik tekrar denenecek.`,
  };
}

export interface FetchPlaybackOptions {
  force?: boolean;
  retried?: boolean;
}

export async function fetchSpotifyCurrentlyPlaying(
  options: FetchPlaybackOptions = {},
): Promise<SpotifyPlaybackSnapshot> {
  const { force = false, retried = false } = options;

  // 1. Respect active 429 circuit breaker before touching Spotify
  const remainingCooldown = getSpotifyCooldownMs();
  if (remainingCooldown > 0) {
    return buildRateLimitSnapshot(remainingCooldown, shouldPauseAutoPoll(remainingCooldown));
  }

  // 2. Cross-tab & reload deduplication: reuse recent snapshot if another tab just synced
  if (!force) {
    const cached = readFreshSharedSnapshot();
    if (cached) return cached;

    const lastReqAt = Number(localStorage.getItem(STORAGE_KEYS.lastRequestAt) || '0');
    const sinceLast = Date.now() - lastReqAt;
    if (sinceLast >= 0 && sinceLast < 2500) {
      // Another tab is mid-flight; wait briefly without firing a duplicate request
      return {
        track: null,
        progressMs: 0,
        isPlaying: false,
        fetchedAt: performance.now(),
        fromCache: true,
        status: 'idle',
        httpStatus: 200,
      };
    }
  }

  const token = await getValidAccessToken();
  if (!token) {
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: performance.now(),
      authExpired: true,
      status: 'error',
      errorMessage: 'Geçerli erişim tokenı yok.',
    };
  }

  localStorage.setItem(STORAGE_KEYS.lastRequestAt, String(Date.now()));
  const startedAt = performance.now();
  let res: Response;
  try {
    res = await fetch(
      'https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode',
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (err) {
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: performance.now(),
      status: 'error',
      errorMessage: `Ağ/Bağlantı hatası (VPN/Proxy/Firewall kontrol et): ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  if (res.status === 401 && !retried) {
    const refreshed = await refreshAccessToken();
    if (!refreshed) {
      return {
        track: null,
        progressMs: 0,
        isPlaying: false,
        fetchedAt: performance.now(),
        authExpired: true,
        status: 'error',
        httpStatus: 401,
      };
    }
    return fetchSpotifyCurrentlyPlaying({ force: true, retried: true });
  }

  if (res.status === 403) {
    const body = await res.text().catch(() => '');
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: performance.now(),
      status: 'forbidden',
      httpStatus: 403,
      errorMessage: `Spotify HTTP 403: ${body.slice(0, 140) || 'Developer Dashboard > Settings > User Management bölümüne Spotify e-postanı ekle.'}`,
    };
  }

  if (res.status === 429) {
    const { waitMs, pauseAutoPoll } = record429Cooldown(res.headers.get('Retry-After'));
    const snap = buildRateLimitSnapshot(waitMs, pauseAutoPoll);
    broadcastSnapshot(snap);
    return snap;
  }

  // Successful non-429 response resets the circuit breaker
  clearSpotifyCooldown();

  if (res.status === 204) {
    const idleSnap: SpotifyPlaybackSnapshot = {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: performance.now(),
      status: 'idle',
      httpStatus: 204,
      errorMessage:
        'Spotify API HTTP 204 (Boş) döndürdü — 1) Gizli Oturum (Private Session) kapalı mı? 2) Spotify hesabın aktif müzik çalan cihazla aynı mı? 3) Şarkıyı duraklatıp tekrar başlat.',
    };
    writeSharedSnapshot(idleSnap);
    return idleSnap;
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: performance.now(),
      status: 'error',
      httpStatus: res.status,
      errorMessage: `Spotify HTTP ${res.status}: ${body.slice(0, 140)}`,
    };
  }

  const data = (await res.json()) as SpotifyCurrentlyPlayingResponse;
  const parsed = parsePlaybackResponse(data, startedAt, performance.now());
  writeSharedSnapshot(parsed);
  return parsed;
}

export async function controlSpotifyPlayback(
  action: 'play' | 'pause' | 'next' | 'previous',
): Promise<{ ok: boolean; error?: string }> {
  const remainingCooldown = getSpotifyCooldownMs();
  if (remainingCooldown > 0) {
    return {
      ok: false,
      error: `Spotify hız limiti aktif (${formatCooldownTurkish(remainingCooldown)}) — istek engellendi.`,
    };
  }

  const token = await getValidAccessToken();
  if (!token) return { ok: false, error: 'Not authenticated' };

  const method = action === 'play' || action === 'pause' ? 'PUT' : 'POST';
  const res = await fetch(`https://api.spotify.com/v1/me/player/${action}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 429) {
    const { waitMs, pauseAutoPoll } = record429Cooldown(res.headers.get('Retry-After'));
    broadcastSnapshot(buildRateLimitSnapshot(waitMs, pauseAutoPoll));
    return {
      ok: false,
      error: `Spotify 429 hız limiti — ${formatCooldownTurkish(waitMs)} bekle.`,
    };
  }

  if (res.status === 403) {
    return { ok: false, error: 'Playback control requires Spotify Premium' };
  }
  if (!res.ok && res.status !== 204) {
    return { ok: false, error: `Spotify returned ${res.status}` };
  }
  return { ok: true };
}
