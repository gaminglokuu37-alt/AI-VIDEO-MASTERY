const BASE_PATH = process.env.NODE_ENV === 'production' ? '/AI-VIDEO-MASTERY' : '';

export function assetPath(path: string): string {
  if (!path || !path.startsWith('/')) return path;
  if (BASE_PATH && path.startsWith(BASE_PATH)) return path;
  return `${BASE_PATH}${path}`;
}
