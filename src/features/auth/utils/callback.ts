import { ValidationError } from '../../../api/errors.ts';

export function normalizeIncomingPath(path: string): string {
  try {
    if (path.startsWith('/')) return path;
    const url = new URL(path);
    if (url.protocol !== 'flenta-mobile:' || url.hostname !== 'app' || url.username || url.password || url.port) return '/';
    if (!['/auth/confirm-email', '/auth/reset-password'].includes(url.pathname)) return '/';
    return `${url.pathname}${url.search}`;
  } catch { return '/'; }
}

export function readCallbackCode(params: { code?: string | string[]; error?: string | string[]; error_description?: string | string[] }) {
  if (params.error || params.error_description) {
    throw new ValidationError('callback.invalid', 'The link is invalid or has expired. Request a new email.');
  }
  if (typeof params.code !== 'string' || !params.code.trim() || params.code.length > 4096) {
    throw new ValidationError('callback.missing_code', 'The link does not contain a valid confirmation code.');
  }
  return params.code;
}
