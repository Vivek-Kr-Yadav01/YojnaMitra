import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export const USER_AGENT =
  'YojanaMitraBot/1.0 (+https://github.com/Vivek-Kr-Yadav01/YojnaMitra; static-civic-job-aggregator)';

const CACHE_DIR = path.resolve(process.cwd(), 'scripts', 'ingest', '.cache');
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const domainLastRequest = new Map();
const robotsCache = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cacheKeyForUrl(url) {
  return crypto.createHash('sha256').update(url).digest('hex');
}

async function readDiskCache(url) {
  try {
    const file = path.join(CACHE_DIR, `${cacheKeyForUrl(url)}.json`);
    const raw = await fs.readFile(file, 'utf8');
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS) {
      return parsed;
    }
  } catch {
    // cache miss
  }
  return null;
}

async function writeDiskCache(url, entry) {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    const file = path.join(CACHE_DIR, `${cacheKeyForUrl(url)}.json`);
    await fs.writeFile(file, JSON.stringify({ ...entry, fetchedAt: Date.now() }), 'utf8');
  } catch {
    // ignore cache write failure
  }
}

async function enforceRateLimit(hostname, minDelayMs = 1500) {
  const prev = domainLastRequest.get(hostname) ?? 0;
  const elapsed = Date.now() - prev;
  if (elapsed < minDelayMs) {
    await sleep(minDelayMs - elapsed);
  }
  domainLastRequest.set(hostname, Date.now());
}

/**
 * Fetches and parses robots.txt once per origin per run. Fails closed only on explicit Disallow.
 */
export async function checkRobotsTxt(targetUrl) {
  const parsed = new URL(targetUrl);
  const origin = parsed.origin;
  if (robotsCache.has(origin)) {
    const rules = robotsCache.get(origin);
    const blocked = rules.disallows.some((prefix) => prefix && parsed.pathname.startsWith(prefix));
    return { allowed: !blocked, crawlDelayMs: rules.crawlDelayMs };
  }

  const rules = { disallows: [], crawlDelayMs: 1500 };
  try {
    await enforceRateLimit(parsed.hostname, 600);
    const resp = await fetch(`${origin}/robots.txt`, {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(8000)
    });
    if (resp.ok) {
      const body = await resp.text();
      let inStarSection = false;
      for (const rawLine of body.split(/\r?\n/)) {
        const line = rawLine.split('#')[0].trim();
        if (!line) continue;
        const [rawKey, ...rest] = line.split(':');
        const key = rawKey.trim().toLowerCase();
        const val = rest.join(':').trim();
        if (key === 'user-agent') {
          inStarSection = val === '*' || val.toLowerCase().includes('yojanamitra');
        } else if (inStarSection && key === 'disallow') {
          if (val === '/') {
            rules.disallows.push('/');
          } else if (val) {
            rules.disallows.push(val);
          }
        } else if (inStarSection && key === 'crawl-delay') {
          const secs = Number(val);
          if (!Number.isNaN(secs) && secs > 0) {
            rules.crawlDelayMs = Math.min(10000, Math.max(1500, secs * 1000));
          }
        }
      }
    }
  } catch {
    // Missing or unreachable robots.txt -> proceed politely with default 1500ms delay
  }
  robotsCache.set(origin, rules);
  const blocked = rules.disallows.some((prefix) => prefix && parsed.pathname.startsWith(prefix));
  return { allowed: !blocked, crawlDelayMs: rules.crawlDelayMs };
}

/**
 * Polite HTTP GET with robots.txt check, disk caching, rate limit, and exponential backoff retries.
 */
export async function fetchPolite(url, { timeoutMs = 15000, maxRetries = 2, useCache = true } = {}) {
  const parsed = new URL(url);
  if (useCache) {
    const cached = await readDiskCache(url);
    if (cached) {
      return { ok: true, status: cached.status, body: cached.body, fromCache: true, blockedByRobots: false };
    }
  }

  const robots = await checkRobotsTxt(url);
  if (!robots.allowed) {
    return {
      ok: false,
      status: 451,
      body: '',
      error: `Disallowed by robots.txt on ${parsed.hostname}`,
      blockedByRobots: true
    };
  }

  let lastErr = '';
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await enforceRateLimit(parsed.hostname, robots.crawlDelayMs);
      const resp = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8'
        },
        signal: AbortSignal.timeout(timeoutMs)
      });

      if (resp.status === 403 || resp.status === 401) {
        return {
          ok: false,
          status: resp.status,
          body: '',
          error: `HTTP ${resp.status} access restricted (needs manual entry)`,
          blockedByRobots: false
        };
      }

      if (resp.status === 429 || resp.status >= 500) {
        lastErr = `HTTP ${resp.status}`;
        if (attempt < maxRetries) {
          await sleep(1500 * 2 ** attempt);
          continue;
        }
        return { ok: false, status: resp.status, body: '', error: lastErr, blockedByRobots: false };
      }

      const body = await resp.text();
      if (resp.ok && useCache) {
        await writeDiskCache(url, { status: resp.status, body });
      }
      return { ok: resp.ok, status: resp.status, body, fromCache: false, blockedByRobots: false };
    } catch (err) {
      lastErr = err instanceof Error ? err.message : String(err);
      if (attempt < maxRetries) {
        await sleep(1200 * 2 ** attempt);
      }
    }
  }
  return { ok: false, status: 0, body: '', error: lastErr || 'Network error', blockedByRobots: false };
}

/**
 * Strips HTML tags and decodes basic entities into clean single-line text.
 */
export function cleanHtmlText(raw) {
  return String(raw ?? '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&ndash;|&mdash;/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts anchor links and visible text from HTML chunks without heavy external parser deps.
 */
export function extractLinks(html, baseUrl) {
  const results = [];
  const regex = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const hrefRaw = match[1].trim();
    const label = cleanHtmlText(match[2]);
    if (!hrefRaw || !label || label.length < 4) continue;
    try {
      const resolved = new URL(hrefRaw, baseUrl).toString();
      results.push({ url: resolved, text: label });
    } catch {
      // ignore invalid href
    }
  }
  return results;
}
