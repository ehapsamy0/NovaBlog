const DEFAULT_MEDIA_BASE =
  import.meta.env.VITE_MEDIA_BASE_URL ??
  import.meta.env.VITE_BACKEND_BASE_URL ??
  "http://localhost:8000";

export const resolveMediaUrl = (path?: string | null): string | null => {
  if (!path) {
    return null;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const base = DEFAULT_MEDIA_BASE.replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
};
