import { track } from '@vercel/analytics';

/**
 * UTM capture for funnel attribution.
 *
 * On first load (and whenever utm_* params appear in the URL) the values are
 * merged into sessionStorage so they survive in-app navigation. Only the five
 * standard utm_* keys are stored — never any PII.
 */
export const UTM_STORAGE_KEY = 'snowflake_utm_v1';

export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term'
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

function readStoredUtm(): UtmParams {
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: UtmParams = {};
    for (const key of UTM_KEYS) {
      const value = parsed[key];
      if (typeof value === 'string' && value) out[key] = value;
    }
    return out;
  } catch {
    return {};
  }
}

function storeUtm(utm: UtmParams): void {
  try {
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utm));
  } catch {
    // sessionStorage unavailable (private mode, etc.) — attribution is best-effort.
  }
}

/**
 * Read utm_* from the current URL and merge them over any previously stored
 * values (params present in the URL win). Returns the merged set.
 */
export function captureUtmFromUrl(): UtmParams {
  const merged = readStoredUtm();
  try {
    const params = new URLSearchParams(window.location.search);
    for (const key of UTM_KEYS) {
      const value = params.get(key)?.trim();
      if (value) merged[key] = value;
    }
  } catch {
    // ignore malformed URL
  }
  if (Object.keys(merged).length > 0) storeUtm(merged);
  return merged;
}

export function getStoredUtm(): UtmParams {
  return readStoredUtm();
}

/**
 * Append stored utm_* params to a checkout URL. Params already present on the
 * URL are left untouched; empty stored values are never added.
 */
export function withUtm(url: string): string {
  const utm = readStoredUtm();
  if (Object.keys(utm).length === 0) return url;
  try {
    const parsed = new URL(url);
    for (const key of UTM_KEYS) {
      const value = utm[key];
      if (value && !parsed.searchParams.has(key)) {
        parsed.searchParams.set(key, value);
      }
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Fire a `checkout_click` custom event for Vercel Analytics with the product
 * slug and whichever attribution params are known (empty values omitted).
 */
export function trackCheckoutClick(product: string): void {
  try {
    const utm = readStoredUtm();
    const data: Record<string, string> = { product };
    if (utm.utm_source) data.utm_source = utm.utm_source;
    if (utm.utm_medium) data.utm_medium = utm.utm_medium;
    if (utm.utm_campaign) data.utm_campaign = utm.utm_campaign;
    track('checkout_click', data);
  } catch {
    // Analytics must never break checkout.
  }
}
