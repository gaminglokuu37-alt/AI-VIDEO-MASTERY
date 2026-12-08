const RAW_API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  if (!path.startsWith('/')) return path;
  return RAW_API_BASE ? `${RAW_API_BASE}${path}` : path;
}
