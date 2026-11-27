import type { NextRequest } from "next/server";
import { serverEnv } from "@/config/server-env";
import { getAppSession } from "@/lib/auth/auth";

const ATTACHMENT_PATH_RE = /^\/api\/v1\/attachments\/\d+\/file$/;

function parseSignedTarget(rawUrl: string | null): URL | null {
  if (!rawUrl) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.origin !== serverEnv.apiOrigin) {
      return null;
    }
    if (!ATTACHMENT_PATH_RE.test(parsed.pathname)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest): Promise<Response> {
  const session = await getAppSession();
  if (!session?.accessToken) {
    return new Response("Sesi tidak ditemukan.", { status: 401 });
  }

  const targetUrl = parseSignedTarget(request.nextUrl.searchParams.get("u"));
  if (!targetUrl) {
    return new Response("URL dokumen tidak valid.", { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl.toString(), {
      method: "GET",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return new Response("Gagal terhubung ke server dokumen.", { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    return new Response(
      upstream.status === 403
        ? "Tautan dokumen kedaluwarsa."
        : "Dokumen tidak dapat diakses.",
      { status: upstream.status || 502 }
    );
  }

  const contentType =
    upstream.headers.get("content-type") ?? "application/octet-stream";
  const headers = new Headers({
    "Content-Type": contentType,
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
  });

  const contentLength = upstream.headers.get("content-length");
  if (contentLength) {
    headers.set("Content-Length", contentLength);
  }

  return new Response(upstream.body, {
    status: 200,
    headers,
  });
}
