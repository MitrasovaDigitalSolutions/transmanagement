import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/config/server-env";
import { getAppSession } from "@/lib/auth/auth";

interface UploadRouteContext {
  params: Promise<{ path: string[] }>;
}

const ALLOWED_PATTERNS = [
  /^vehicles\/\d+\/attachments$/,
  /^crews\/\d+\/attachments$/,
  /^media\/\d+\/replace$/,
] as const;

function resolveAllowedPath(segments: string[] | undefined): string | null {
  if (!Array.isArray(segments) || segments.length === 0) {
    return null;
  }
  const hasInvalid = segments.some(
    (s) =>
      !s ||
      s === "." ||
      s === ".." ||
      s.includes("/") ||
      s.includes("\\") ||
      s.includes("\0")
  );
  if (hasInvalid) {
    return null;
  }

  const joined = segments.join("/");
  const isAllowed = ALLOWED_PATTERNS.some((pattern) => pattern.test(joined));
  return isAllowed ? joined : null;
}

export async function POST(
  request: NextRequest,
  context: UploadRouteContext
): Promise<Response> {
  const session = await getAppSession();
  if (!session?.accessToken) {
    return NextResponse.json(
      { success: false, message: "Sesi tidak ditemukan. Silakan login kembali." },
      { status: 401 }
    );
  }

  const { path } = await context.params;
  const targetPath = resolveAllowedPath(path);
  if (!targetPath) {
    return NextResponse.json(
      { success: false, message: "Endpoint upload tidak diizinkan." },
      { status: 400 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, message: "Payload upload tidak valid." },
      { status: 400 }
    );
  }

  try {
    const upstream = await fetch(`${serverEnv.API_URL}/${targetPath}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: formData,
      cache: "no-store",
    });

    const rawText = await upstream.text();
    let payload: unknown;
    try {
      payload = rawText ? (JSON.parse(rawText) as unknown) : {};
    } catch {
      payload = { success: upstream.ok, message: rawText };
    }

    if (
      upstream.ok &&
      (targetPath.startsWith("vehicles/") || targetPath.startsWith("media/"))
    ) {
      revalidateTag("public-schedules", { expire: 0 });
      revalidatePath("/jadwal");
      revalidatePath("/embed/jadwal");
    }

    return NextResponse.json(payload, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal mengunggah file ke server backend." },
      { status: 502 }
    );
  }
}
