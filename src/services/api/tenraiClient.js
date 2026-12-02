const DEFAULT_BASE_URL = 'https://api.tenrai.org/v1';

// Public tier limit: 4 req/s & 120 req/min. Space dispatches >= 275ms apart.
const MIN_REQUEST_INTERVAL_MS = 275;
const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_RETRIES_ON_429 = 2;

export class TenraiApiError extends Error {
  /**
   * @param {object} details
   * @param {number} details.status
   * @param {string} details.type
   * @param {string} details.message
   * @param {string} [details.error]
   * @param {string} [details.path]
   */
  constructor({ status, type, message, error = '', path = '' }) {
    super(message || 'Tenrai API request failed');
    this.name = 'TenraiApiError';
    this.status = status;
    this.type = type || 'ApiError';
    this.error = error;
    this.path = path;
  }
}

export function getTenraiBaseUrl() {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_TENRAI_BASE_URL
      ? import.meta.env.VITE_TENRAI_BASE_URL
      : DEFAULT_BASE_URL;
  return envUrl.replace(/\/+$/, '');
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('The operation was aborted.', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException('The operation was aborted.', 'AbortError'));
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  for (const [key, rawValue] of Object.entries(params)) {
    if (rawValue === undefined || rawValue === null || rawValue === '') continue;
    if (Array.isArray(rawValue)) {
      const cleaned = rawValue.filter((v) => v !== undefined && v !== null && v !== '');
      if (cleaned.length > 0) searchParams.set(key, cleaned.join(','));
      continue;
    }
    if (typeof rawValue === 'boolean') {
      searchParams.set(key, rawValue ? 'true' : 'false');
      continue;
    }
    searchParams.set(key, String(rawValue));
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

class TenraiClient {
  constructor() {
    this._queue = Promise.resolve();
    this._lastDispatchTime = 0;
    this._cache = new Map();
    this._inFlight = new Map();
  }

  /**
   * Serializes rate-limit slot acquisition so we stay safely under 4 RPS.
   */
  _enqueueSlot(signal) {
    const runSlot = async () => {
      if (signal?.aborted) {
        throw new DOMException('The operation was aborted.', 'AbortError');
      }
      const now = Date.now();
      const elapsed = now - this._lastDispatchTime;
      const waitMs = Math.max(0, MIN_REQUEST_INTERVAL_MS - elapsed);
      if (waitMs > 0) {
        await sleep(waitMs, signal);
      }
      this._lastDispatchTime = Date.now();
    };

    const ticket = this._queue.then(runSlot, runSlot);
    this._queue = ticket.catch(() => {});
    return ticket;
  }

  /**
   * Executes a GET request against the Tenrai v1 API.
   * Handles throttling, 429 Retry-After backoff, TTL caching, and error parsing.
   */
  async get(path, params = {}, options = {}) {
    const {
      signal,
      cacheTtlMs = DEFAULT_CACHE_TTL_MS,
      skipCache = false,
    } = options;

    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const url = `${getTenraiBaseUrl()}${cleanPath}${buildQueryString(params)}`;

    if (!skipCache && cacheTtlMs > 0) {
      const cached = this._cache.get(url);
      if (cached && cached.expiresAt > Date.now()) {
        return cached.payload;
      }
      this._cache.delete(url);
    }

    // Deduplicate identical concurrent GET requests when no custom abort signal isolates them
    if (!signal && this._inFlight.has(url)) {
      return this._inFlight.get(url);
    }

    const requestPromise = this._executeWithRetry(url, cleanPath, signal, MAX_RETRIES_ON_429)
      .then((payload) => {
        if (!skipCache && cacheTtlMs > 0) {
          this._cache.set(url, {
            payload,
            expiresAt: Date.now() + cacheTtlMs,
          });
        }
        return payload;
      })
      .finally(() => {
        this._inFlight.delete(url);
      });

    if (!signal) {
      this._inFlight.set(url, requestPromise);
    }
    return requestPromise;
  }

  async _executeWithRetry(url, cleanPath, signal, retriesRemaining) {
    await this._enqueueSlot(signal);

    let response;
    try {
      response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      });
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      throw new TenraiApiError({
        status: 0,
        type: 'NetworkError',
        message: 'Unable to reach the Tenrai API. Please check your internet connection.',
        error: err?.message || 'Network failure',
        path: cleanPath,
      });
    }

    if (response.status === 429 && retriesRemaining > 0) {
      const retryHeader = Number.parseFloat(response.headers.get('Retry-After') || '1');
      const retryMs = (Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : 1) * 1000 + 150;
      await sleep(retryMs, signal);
      return this._executeWithRetry(url, cleanPath, signal, retriesRemaining - 1);
    }

    let body = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    if (!response.ok) {
      throw new TenraiApiError({
        status: body?.status ?? response.status,
        type: body?.type ?? 'HttpError',
        message: body?.message ?? `Request failed with status ${response.status}`,
        error: body?.error ?? response.statusText ?? '',
        path: body?.path ?? cleanPath,
      });
    }

    return body;
  }

  clearCache() {
    this._cache.clear();
  }
}

export const tenraiClient = new TenraiClient();

/**
 * Helper to attach SFW query parameter based on user preference.
 * @param {'sfw'|'sfw-strict'|'off'} sfwMode
 */
export function buildSfwParams(sfwMode = 'sfw') {
  if (sfwMode === 'sfw-strict') return { 'sfw-strict': true };
  if (sfwMode === 'sfw') return { sfw: true };
  return {};
}
