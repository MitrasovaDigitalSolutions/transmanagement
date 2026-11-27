import type { NextRequest } from "next/server";
import { proxyStorageRequest } from "@/app/api/storage/[...path]/storage-proxy";

interface StorageRouteContext {
  params: Promise<{ path: string[] }>;
}

export async function GET(
  request: NextRequest,
  context: StorageRouteContext
): Promise<Response> {
  const { path } = await context.params;
  return proxyStorageRequest(request, path, "GET");
}

export async function HEAD(
  request: NextRequest,
  context: StorageRouteContext
): Promise<Response> {
  const { path } = await context.params;
  return proxyStorageRequest(request, path, "HEAD");
}
