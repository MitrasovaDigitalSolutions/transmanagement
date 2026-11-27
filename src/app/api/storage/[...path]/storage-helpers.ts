import type { NextRequest } from "next/server";

export const UPSTREAM_TIMEOUT_MS = 15_000;
export const MAX_OPTIMIZE_BYTES = 20 * 1024 * 1024;
export const RAW_CACHE_CONTROL =
  "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
export const OPTIMIZED_CACHE_CONTROL =
  "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000";

const ALLOWED_WIDTHS = [32, 256, 384, 640, 828, 1080, 1280, 1600, 1920] as const;
const SAFE_RASTER_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);
export const OPTIMIZABLE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);
export const HEAD_PASSTHROUGH_HEADERS = [
  "content-length",
  "etag",
  "last-modified",
  "accept-ranges",
] as const;
export const META_HEADERS = ["etag", "last-modified"] as const;

export interface TransformOptions {
  width: number;
  quality: number;
}

export function isValidPathSegments(
  segments: string[] | undefined
): segments is string[] {
  if (!Array.isArray(segments) || segments.length === 0) {
    return false;
  }
  return segments.every(
    (s) =>
      s.length > 0 &&
      s !== "." &&
      s !== ".." &&
      !s.includes("/") &&
      !s.includes("\\") &&
      !s.includes("\0")
  );
}

export function parseTransformOptions(
  searchParams: URLSearchParams
): TransformOptions | null {
  const rawW = searchParams.get("w");
  if (!rawW) return null;
  const parsedW = Number.parseInt(rawW, 10);
  if (!Number.isFinite(parsedW) || parsedW <= 0) return null;

  const width = ALLOWED_WIDTHS.find((w) => parsedW <= w) ?? 1920;
  const defaultQuality = width <= 64 ? 25 : 80;
  const rawQ = searchParams.get("q");
  const parsedQ = rawQ ? Number.parseInt(rawQ, 10) : defaultQuality;
  const quality = Number.isFinite(parsedQ)
    ? Math.min(85, Math.max(20, parsedQ))
    : defaultQuality;
  return { width, quality };
}

export function buildStorageTargetUrl(
  segments: string[],
  searchParams: URLSearchParams,
  apiOrigin: string
): URL | null {
  const cleanSearch = new URLSearchParams(searchParams);
  cleanSearch.delete("w");
  cleanSearch.delete("q");
  const qs = cleanSearch.toString();
  const encodedPath = segments.map((s) => encodeURIComponent(s)).join("/");
  try {
    const targetUrl = new URL(`/storage/${encodedPath}`, apiOrigin);
    if (qs) targetUrl.search = `?${qs}`;
    if (
      targetUrl.origin !== apiOrigin ||
      !targetUrl.pathname.startsWith("/storage/")
    ) {
      return null;
    }
    return targetUrl;
  } catch {
    return null;
  }
}

export function buildSecurityHeaders(
  contentType: string,
  cacheControl: string,
  contentLength?: number
): Headers {
  const mimeType = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  const headers = new Headers({
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
  });
  if (!SAFE_RASTER_MIME_TYPES.has(mimeType)) {
    headers.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'none'; sandbox;"
    );
  }
  if (contentLength !== undefined) {
    headers.set("Content-Length", String(contentLength));
  }
  return headers;
}

export function copyHeaders(
  source: Headers,
  target: Headers,
  names: readonly string[]
): void {
  for (const name of names) {
    const val = source.get(name);
    if (val) target.set(name, val);
  }
}

export function buildUpstreamRequestHeaders(
  request: NextRequest,
  hasTransform: boolean
): Headers {
  const reqHeaders = new Headers({
    Accept: request.headers.get("accept") ?? "*/*",
  });
  if (!hasTransform) {
    copyHeaders(request.headers, reqHeaders, [
      "if-none-match",
      "if-modified-since",
    ]);
  }
  return reqHeaders;
}
