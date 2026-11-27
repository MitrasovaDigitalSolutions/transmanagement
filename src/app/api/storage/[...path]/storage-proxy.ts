import type { NextRequest } from "next/server";
import sharp from "sharp";
import {
  buildSecurityHeaders,
  buildStorageTargetUrl,
  buildUpstreamRequestHeaders,
  copyHeaders,
  HEAD_PASSTHROUGH_HEADERS,
  isValidPathSegments,
  MAX_OPTIMIZE_BYTES,
  META_HEADERS,
  OPTIMIZABLE_MIME_TYPES,
  OPTIMIZED_CACHE_CONTROL,
  parseTransformOptions,
  RAW_CACHE_CONTROL,
  type TransformOptions,
  UPSTREAM_TIMEOUT_MS,
} from "@/app/api/storage/[...path]/storage-helpers";
import { serverEnv } from "@/config/server-env";

async function readUpstreamBuffer(
  upstream: Response
): Promise<Buffer | Response> {
  try {
    const data = await upstream.arrayBuffer();
    return Buffer.from(data);
  } catch {
    return new Response("Media upstream incomplete", { status: 502 });
  }
}

async function buildPassthroughResponse(
  upstream: Response,
  method: "GET" | "HEAD"
): Promise<Response> {
  const rawType =
    upstream.headers.get("content-type") ?? "application/octet-stream";
  if (method === "HEAD") {
    const headers = buildSecurityHeaders(rawType, RAW_CACHE_CONTROL);
    copyHeaders(upstream.headers, headers, HEAD_PASSTHROUGH_HEADERS);
    return new Response(null, { status: upstream.status, headers });
  }

  const inputOrErr = await readUpstreamBuffer(upstream);
  if (inputOrErr instanceof Response) return inputOrErr;

  const headers = buildSecurityHeaders(
    rawType,
    RAW_CACHE_CONTROL,
    inputOrErr.byteLength
  );
  copyHeaders(upstream.headers, headers, META_HEADERS);
  return new Response(new Uint8Array(inputOrErr), {
    status: upstream.status,
    headers,
  });
}

async function optimizeImageResponse(
  upstream: Response,
  transform: TransformOptions
): Promise<Response> {
  const rawType =
    upstream.headers.get("content-type") ?? "application/octet-stream";
  const mimeType = rawType.split(";")[0]?.trim().toLowerCase() ?? "";
  const declaredBytes = Number.parseInt(
    upstream.headers.get("content-length") ?? "0",
    10
  );

  if (
    !OPTIMIZABLE_MIME_TYPES.has(mimeType) ||
    (Number.isFinite(declaredBytes) && declaredBytes > MAX_OPTIMIZE_BYTES)
  ) {
    return buildPassthroughResponse(upstream, "GET");
  }

  const inputOrErr = await readUpstreamBuffer(upstream);
  if (inputOrErr instanceof Response) return inputOrErr;

  try {
    const output = await sharp(inputOrErr)
      .rotate()
      .resize({ width: transform.width, withoutEnlargement: true })
      .webp({
        quality: transform.quality,
        effort: transform.width <= 64 ? 2 : 4,
      })
      .toBuffer();

    return new Response(new Uint8Array(output), {
      status: 200,
      headers: buildSecurityHeaders(
        "image/webp",
        OPTIMIZED_CACHE_CONTROL,
        output.byteLength
      ),
    });
  } catch {
    return new Response(new Uint8Array(inputOrErr), {
      status: upstream.status,
      headers: buildSecurityHeaders(
        rawType,
        RAW_CACHE_CONTROL,
        inputOrErr.byteLength
      ),
    });
  }
}

export async function proxyStorageRequest(
  request: NextRequest,
  segments: string[],
  method: "GET" | "HEAD"
): Promise<Response> {
  if (!isValidPathSegments(segments)) {
    return new Response("Invalid media path", { status: 400 });
  }

  const transform = parseTransformOptions(request.nextUrl.searchParams);
  const targetUrl = buildStorageTargetUrl(
    segments,
    request.nextUrl.searchParams,
    serverEnv.apiOrigin
  );
  if (!targetUrl) {
    return new Response("Invalid media target", { status: 400 });
  }

  const reqHeaders = buildUpstreamRequestHeaders(request, Boolean(transform));

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl.toString(), {
      method,
      headers: reqHeaders,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return new Response("Media upstream unavailable", { status: 502 });
  }

  if (upstream.status === 304) {
    const headers304 = new Headers({ "Cache-Control": RAW_CACHE_CONTROL });
    copyHeaders(upstream.headers, headers304, META_HEADERS);
    return new Response(null, { status: 304, headers: headers304 });
  }

  if (!upstream.ok) return new Response(null, { status: upstream.status });
  if (transform && method === "GET") {
    return optimizeImageResponse(upstream, transform);
  }
  return buildPassthroughResponse(upstream, method);
}
