const MEDIA_PROTOCOL = 'melody-media';
const MEDIA_HOST = 'library';
const MEDIA_PATHNAME = '/track';

const encodePathToBase64Url = (value: string): string =>
  Buffer.from(value, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

const decodePathFromBase64Url = (value: string): string | null => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = normalized.length % 4 === 0 ? 0 : 4 - (normalized.length % 4);
  const padded = `${normalized}${'='.repeat(padLength)}`;

  try {
    return Buffer.from(padded, 'base64').toString('utf-8');
  } catch {
    return null;
  }
};

export const createTrackSourceUrl = (filePath: string): string =>
  `${MEDIA_PROTOCOL}://${MEDIA_HOST}${MEDIA_PATHNAME}?b64=${encodePathToBase64Url(filePath)}`;

export const parseTrackSourcePath = (requestUrl: string): string | null => {
  const url = new URL(requestUrl);

  const rawPath = url.searchParams.get('path');
  if (rawPath) {
    try {
      const decoded = decodeURIComponent(rawPath);
      return decoded || null;
    } catch {
      // Backward compatibility for older unencoded path query values.
      return rawPath;
    }
  }

  const b64Path = url.searchParams.get('b64');
  if (b64Path) {
    return decodePathFromBase64Url(b64Path) || null;
  }
  return null;
};

export const isMediaProtocolUrl = (url: string): boolean => url.startsWith(`${MEDIA_PROTOCOL}://`);

export { MEDIA_PROTOCOL };
