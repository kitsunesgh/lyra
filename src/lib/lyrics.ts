import { LyricBundle, LyricLine, TrackInfo, WordSegment } from '../types';

const CONNECTOR_WORDS = new Set([
  'the',
  'a',
  'an',
  'in',
  'on',
  'of',
  'to',
  'at',
  'by',
  'for',
  'is',
  'am',
  'be',
  'so',
  'my',
  'or',
  'no',
  'if',
  'it',
  'we',
  'me',
  've',
  'da',
  'de',
  'ki',
  'mi',
  'bu',
]);

const lyricCache = new Map<string, LyricBundle>();

export function buildWordSegments(text: string): WordSegment[] {
  const rawWords = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (rawWords.length === 0) return [];

  // Track parentheses state across words so "(keep breathing)" marks every inner token as backing vocal
  let parenDepth = 0;
  const backingFlags = rawWords.map((word) => {
    const opens = (word.match(/\(/g) ?? []).length;
    const closes = (word.match(/\)/g) ?? []).length;
    const isInside = parenDepth > 0 || opens > 0;
    parenDepth = Math.max(0, parenDepth + opens - closes);
    return isInside;
  });

  // Weight each word slightly by length + minimum pause weight so cadence feels natural
  const weights = rawWords.map((w) => Math.max(2, w.replace(/[^a-zA-Z0-9\u00C0-\u024FçğıöşüÇĞİÖŞÜ]/g, '').length) + 1.2);
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  let cursor = 0;
  return rawWords.map((word, idx) => {
    const startRatio = cursor / totalWeight;
    cursor += weights[idx];
    const endRatio = cursor / totalWeight;
    const normalized = word.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü]/g, '');
    return {
      text: word,
      startRatio,
      endRatio,
      isConnector: CONNECTOR_WORDS.has(normalized) && word.length <= 3,
      isBacking: backingFlags[idx],
    };
  });
}

export function parseLrc(lrcText: string, durationMs: number): LyricLine[] {
  const timestampRegex = /\[(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?\]/g;
  const rawEntries: Array<{ timeMs: number; text: string }> = [];

  for (const rawLine of lrcText.split(/\r?\n/)) {
    const matches = [...rawLine.matchAll(timestampRegex)];
    if (matches.length === 0) continue;

    const text = rawLine.replace(timestampRegex, '').trim();
    for (const m of matches) {
      const minutes = Number(m[1]);
      const seconds = Number(m[2]);
      const fracRaw = m[3] ?? '0';
      const millis =
        fracRaw.length === 3
          ? Number(fracRaw)
          : fracRaw.length === 2
            ? Number(fracRaw) * 10
            : Number(fracRaw) * 100;
      const timeMs = minutes * 60_000 + seconds * 1000 + millis;
      rawEntries.push({ timeMs, text });
    }
  }

  rawEntries.sort((a, b) => a.timeMs - b.timeMs);

  // Filter empty instrumental markers cleanly while preserving spacing end times
  const result: LyricLine[] = [];
  for (let i = 0; i < rawEntries.length; i++) {
    const current = rawEntries[i];
    if (!current.text) continue;

    const next = rawEntries[i + 1];
    const maxLineSpan = 7500;
    const endTimeMs = next
      ? Math.min(next.timeMs, current.timeMs + maxLineSpan)
      : Math.min(durationMs || current.timeMs + 4500, current.timeMs + 5000);

    const words = buildWordSegments(current.text);
    const isPureBacking =
      /^\(.*\)$/.test(current.text.trim()) ||
      (words.length > 0 && words.every((w) => w.isBacking));

    result.push({
      id: `${current.timeMs}-${i}`,
      timeMs: current.timeMs,
      endTimeMs: Math.max(current.timeMs + 600, endTimeMs),
      text: current.text,
      words,
      isPureBacking,
    });
  }

  return result;
}

export function parsePlainLyrics(plainText: string, durationMs: number): LyricLine[] {
  const rows = plainText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (rows.length === 0) return [];

  const usableDuration = Math.max(durationMs || rows.length * 3200, 30_000);
  const leadIn = Math.min(8000, usableDuration * 0.08);
  const span = Math.max(usableDuration - leadIn * 1.5, rows.length * 1500);
  const step = span / rows.length;

  return rows.map((text, idx) => {
    const timeMs = Math.round(leadIn + idx * step);
    const endTimeMs = Math.round(timeMs + step * 0.92);
    const words = buildWordSegments(text);
    const isPureBacking =
      /^\(.*\)$/.test(text.trim()) || (words.length > 0 && words.every((w) => w.isBacking));
    return {
      id: `plain-${idx}`,
      timeMs,
      endTimeMs,
      text,
      words,
      isPureBacking,
    };
  });
}

function sanitizeTrackName(name: string): string {
  return name
    .replace(/\s*[\(\[](?:feat\.?|ft\.?|remaster(?:ed)?|live|version|edit|slowed|reverb|mono|stereo|deluxe|bonus|radio).*?[\)\]]/gi, '')
    .replace(/\s*-\s*(?:remaster(?:ed)?|live|single|radio edit|slowed|reverb|acoustic|deluxe).*$/i, '')
    .trim();
}

function primaryArtist(artist: string): string {
  return artist.split(/,|&|feat\.|ft\./i)[0].trim();
}

interface LrcLibRecord {
  id: number;
  trackName: string;
  artistName: string;
  albumName?: string;
  duration?: number;
  instrumental?: boolean;
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
}

export async function fetchLyricsForTrack(track: TrackInfo): Promise<LyricBundle> {
  const cacheKey = `${track.artist.toLowerCase()}::${track.name.toLowerCase()}::${Math.round(track.durationMs / 1000)}`;
  const cached = lyricCache.get(cacheKey);
  if (cached) return cached;

  const durationSec = Math.round(track.durationMs / 1000);
  const cleanTrack = sanitizeTrackName(track.name);
  const mainArtist = primaryArtist(track.artist);

  // 1. Exact LRCLIB lookup
  try {
    const params = new URLSearchParams({
      track_name: track.name,
      artist_name: mainArtist,
    });
    if (track.album) params.set('album_name', track.album);
    if (durationSec > 0) params.set('duration', String(durationSec));

    const res = await fetch(`https://lrclib.net/api/get?${params.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as LrcLibRecord;
      const bundle = recordToBundle(data, track.durationMs);
      if (bundle.status === 'synced' || bundle.status === 'instrumental') {
        lyricCache.set(cacheKey, bundle);
        return bundle;
      }
    }
  } catch {
    // Fall through to search endpoint
  }

  // 2. Fuzzy search fallback with sanitized title
  try {
    const query = `${cleanTrack} ${mainArtist}`.trim();
    const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const results = (await res.json()) as LrcLibRecord[];
      if (Array.isArray(results) && results.length > 0) {
        const best = pickBestRecord(results, durationSec);
        if (best) {
          const bundle = recordToBundle(best, track.durationMs);
          lyricCache.set(cacheKey, bundle);
          return bundle;
        }
      }
    }
  } catch {
    // Ignore network error
  }

  const fallback: LyricBundle = {
    status: 'not-found',
    lines: [],
    provider: 'LRCLIB',
  };
  lyricCache.set(cacheKey, fallback);
  return fallback;
}

export interface SearchLyricResult {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  durationMs: number;
  hasSynced: boolean;
  syncedLyrics: string | null;
  plainLyrics: string | null;
}

export async function searchLyricsCatalog(query: string): Promise<SearchLyricResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(trimmed)}`);
  if (!res.ok) return [];

  const raw = (await res.json()) as LrcLibRecord[];
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item) => item.syncedLyrics || item.plainLyrics)
    .sort((a, b) => Number(Boolean(b.syncedLyrics)) - Number(Boolean(a.syncedLyrics)))
    .slice(0, 12)
    .map((item) => ({
      id: item.id,
      trackName: item.trackName,
      artistName: item.artistName,
      albumName: item.albumName || 'Single',
      durationMs: Math.round((item.duration || 180) * 1000),
      hasSynced: Boolean(item.syncedLyrics),
      syncedLyrics: item.syncedLyrics ?? null,
      plainLyrics: item.plainLyrics ?? null,
    }));
}

function pickBestRecord(records: LrcLibRecord[], targetDurationSec: number): LrcLibRecord | null {
  const scored = records
    .filter((r) => r.syncedLyrics || r.plainLyrics || r.instrumental)
    .map((r) => {
      let score = 0;
      if (r.syncedLyrics) score += 100;
      else if (r.plainLyrics) score += 30;
      if (r.duration && targetDurationSec > 0) {
        const diff = Math.abs(r.duration - targetDurationSec);
        score -= Math.min(diff, 60);
      }
      return { r, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.r ?? null;
}

function recordToBundle(record: LrcLibRecord, durationMs: number): LyricBundle {
  const effectiveDuration = durationMs || Math.round((record.duration ?? 200) * 1000);
  if (record.syncedLyrics) {
    const lines = parseLrc(record.syncedLyrics, effectiveDuration);
    if (lines.length > 0) {
      return { status: 'synced', lines, provider: 'LRCLIB' };
    }
  }
  if (record.instrumental) {
    return { status: 'instrumental', lines: [], provider: 'LRCLIB' };
  }
  if (record.plainLyrics) {
    const lines = parsePlainLyrics(record.plainLyrics, effectiveDuration);
    if (lines.length > 0) {
      return { status: 'plain', lines, provider: 'LRCLIB (estimated)' };
    }
  }
  return { status: 'not-found', lines: [], provider: 'LRCLIB' };
}

export function findActiveLineIndex(lines: LyricLine[], timeMs: number): number {
  if (lines.length === 0) return -1;
  let lo = 0;
  let hi = lines.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].timeMs <= timeMs) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}
