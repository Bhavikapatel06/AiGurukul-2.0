import { DeviceCategory } from '@ai-gurukul/types';

export function detectDeviceType(userAgent?: string): DeviceCategory {
  if (!userAgent) return 'unknown';
  const ua = userAgent.toLowerCase();
  if (/(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk)/i.test(ua)) {
    return 'tablet';
  }
  if (/(mobi|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini|opera mobi)/i.test(ua)) {
    return 'mobile';
  }
  if (/(mozilla|chrome|safari|firefox|edg|opr|msie|trident|node|curl)/i.test(ua)) {
    return 'desktop';
  }
  return 'unknown';
}

const SENSITIVE_META_KEYS = new Set([
  'password',
  'passwordhash',
  'token',
  'accesstoken',
  'refreshtoken',
  'secret',
  'cookie',
  'authorization',
  'apikey',
]);

export function sanitizeActivityMetadata(
  input?: Record<string, unknown>
): Record<string, unknown> {
  if (!input || typeof input !== 'object') return {};
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(input)) {
    if (key.startsWith('$') || key.includes('.')) continue;
    if (SENSITIVE_META_KEYS.has(key.toLowerCase())) continue;
    if (typeof val === 'string') {
      clean[key] = val.slice(0, 500);
    } else if (typeof val === 'number' || typeof val === 'boolean') {
      clean[key] = val;
    } else if (Array.isArray(val)) {
      clean[key] = val.slice(0, 20).map((v) => (typeof v === 'string' ? v.slice(0, 120) : v));
    }
  }
  return clean;
}
