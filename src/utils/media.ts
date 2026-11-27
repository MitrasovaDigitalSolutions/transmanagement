export function toStorageProxyUrl(
  rawUrl: string | null | undefined
): string | null {
  if (!rawUrl) {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("/api/storage/")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const storagePrefix = "/storage/";
    if (parsed.pathname.startsWith(storagePrefix)) {
      const rest = parsed.pathname.slice(storagePrefix.length);
      return `/api/storage/${rest}`;
    }
  } catch {
    if (trimmed.startsWith("/storage/")) {
      return `/api/storage/${trimmed.slice("/storage/".length)}`;
    }
    if (!trimmed.startsWith("/") && !trimmed.startsWith("http")) {
      return `/api/storage/${trimmed}`;
    }
  }

  return trimmed;
}

export function toDocumentProxyUrl(
  signedUrl: string | null | undefined
): string | null {
  if (!signedUrl) {
    return null;
  }
  const trimmed = signedUrl.trim();
  if (!trimmed) {
    return null;
  }
  return `/api/files?u=${encodeURIComponent(trimmed)}`;
}

export function resolveMediaUrl(
  url: string | null | undefined,
  fallbackPath?: string | null
): string | null {
  return toStorageProxyUrl(url) ?? toStorageProxyUrl(fallbackPath);
}

export function isOptimizableProxyMedia(src: string): boolean {
  if (!src.startsWith("/api/storage/")) {
    return false;
  }
  const [basePath = ""] = src.toLowerCase().split("?");
  return !basePath.endsWith(".svg");
}

export function buildMediaVariantUrl(
  src: string,
  width: number,
  quality = 80
): string {
  if (!isOptimizableProxyMedia(src)) {
    return src;
  }
  const separator = src.includes("?") ? "&" : "?";
  return `${src}${separator}w=${width}&q=${quality}`;
}
