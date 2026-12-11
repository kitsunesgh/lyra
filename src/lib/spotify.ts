import { TrackInfo } from '../types';

const STORAGE_KEYS = {
  clientId: 'lyra_spotify_client_id',
  accessToken: 'lyra_spotify_access_token',
  refreshToken: 'lyra_spotify_refresh_token',
  expiresAt: 'lyra_spotify_expires_at',
  verifier: 'lyra_spotify_pkce_verifier',
  cooldownUntil: 'lyra_spotify_cooldown_until',
};

let consecutive429 = 0;

export function getSpotifyCooldownMs(): number {
  const until = Number(localStorage.getItem(STORAGE_KEYS.cooldownUntil) || '0');
  return Math.max(0, until - Date.now());
}

export function clearSpotifyCooldown(): void {
  consecutive429 = 0;
  localStorage.removeItem(STORAGE_KEYS.cooldownUntil);
}

function record429Cooldown(retryAfterHeader: string | null): number {
  consecutive429 = Math.min(consecutive429 + 1, 4);
  const headerSec = retryAfterHeader ? Number(retryAfterHeader) : 0;
  const backoffSec = [15, 30, 60, 120][consecutive429 - 1] ?? 60;
  const waitSec = Math.max(Number.isFinite(headerSec) && headerSec > 0 ? headerSec : 0, backoffSec);
  const waitMs = waitSec * 1000;
  localStorage.setItem(STORAGE_KEYS.cooldownUntil, String(Date.now() + waitMs));
  return waitMs;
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
  sessionStorage.removeItem(STORAGE_KEYS.verifier);
  consecutive429 = 0;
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

// Singleton promise prevents React 19 StrictMode double-effect from wiping ?code or losing auth state!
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
  const token = await getValidAccessToken();
  if (!token) return null;
  try {
    const res = await fetch('https://api.spotify.com/v1/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      id?: string;
      display_name?: string;
      email?: string;
      product?: string;
    };
    return {
      id: data.id || 'unknown',
      displayName: data.display_name || data.id || 'Spotify User',
      email: data.email,
      product: data.product,
    };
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
  const safeArtists = Array.isArray(item.artists) && item.artists.length > 0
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

export async function fetchSpotifyCurrentlyPlaying(retried = false): Promise<SpotifyPlaybackSnapshot> {
  const remainingCooldown = getSpotifyCooldownMs();
  if (remainingCooldown > 0) {
    const sec = Math.ceil(remainingCooldown / 1000);
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: performance.now(),
      retryAfterMs: remainingCooldown,
      status: 'error',
      httpStatus: 429,
      errorMessage: `Spotify hız limiti (HTTP 429) — ${sec} sn sonra otomatik tekrar denenecek (diğer açık Lyra sekmeleri varsa kapat).`,
    };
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
    return fetchSpotifyCurrentlyPlaying(true);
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
    const waitMs = record429Cooldown(res.headers.get('Retry-After'));
    const waitSec = Math.ceil(waitMs / 1000);
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: performance.now(),
      retryAfterMs: waitMs,
      status: 'error',
      httpStatus: 429,
      errorMessage: `Spotify hız limiti (HTTP 429) — ${waitSec} sn sonra otomatik tekrar denenecek (başka açık Lyra sekmesi varsa kapat).`,
    };
  }

  // Successful non-429 response clears backoff
  clearSpotifyCooldown();

  if (res.status === 204) {
    return {
      track: null,
      progressMs: 0,
      isPlaying: false,
      fetchedAt: performance.now(),
      status: 'idle',
      httpStatus: 204,
      errorMessage:
        'Spotify API HTTP 204 (Boş) döndürdü — 1) Gizli Oturum (Private Session) kapalı mı? 2) Tarayıcıdaki Spotify hesabın ile müzik çaldığın cihazdaki hesap aynı mı? 3) Şarkıyı 1 saniye duraklatıp tekrar başlat.',
    };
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
  return parsePlaybackResponse(data, startedAt, performance.now());
}

export async function controlSpotifyPlayback(
  action: 'play' | 'pause' | 'next' | 'previous',
): Promise<{ ok: boolean; error?: string }> {
  const token = await getValidAccessToken();
  if (!token) return { ok: false, error: 'Not authenticated' };

  const method = action === 'play' || action === 'pause' ? 'PUT' : 'POST';
  const res = await fetch(`https://api.spotify.com/v1/me/player/${action}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 403) {
    return { ok: false, error: 'Playback control requires Spotify Premium' };
  }
  if (!res.ok && res.status !== 204) {
    return { ok: false, error: `Spotify returned ${res.status}` };
  }
  return { ok: true };
}

const bpmCache = new Map<string, number | null>();

/**
 * Optionally fetches Spotify track BPM via Audio Features (gracefully returns null
 * on restricted apps so local lyric-cadence tempo detection seamlessly takes over).
 */
export async function fetchSpotifyTrackBpm(trackId: string): Promise<number | null> {
  if (bpmCache.has(trackId)) return bpmCache.get(trackId) ?? null;

  const token = await getValidAccessToken();
  if (!token) return null;

  try {
    const res = await fetch(`https://api.spotify.com/v1/audio-features/${encodeURIComponent(trackId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      bpmCache.set(trackId, null);
      return null;
    }
    const data = (await res.json()) as { tempo?: number };
    const bpm = typeof data.tempo === 'number' && data.tempo > 40 ? Math.round(data.tempo) : null;
    bpmCache.set(trackId, bpm);
    return bpm;
  } catch {
    bpmCache.set(trackId, null);
    return null;
  }
}
