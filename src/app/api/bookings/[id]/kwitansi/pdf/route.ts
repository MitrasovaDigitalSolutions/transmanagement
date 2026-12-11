import { NextResponse } from "next/server";
import { serverEnv } from "@/config/server-env";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  context: RouteContext
): Promise<Response> {
  const { id } = await context.params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return NextResponse.json(
      { success: false, message: "ID booking tidak valid." },
      { status: 400 }
    );
  }

  const [session, user] = await Promise.all([
    getAppSession(),
    getCurrentUser(),
  ]);
  if (!session?.accessToken || !user) {
    return NextResponse.json(
      { success: false, message: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }
  if (!can(user.permissions, "bookings.view")) {
    return NextResponse.json(
      { success: false, message: "Tidak memiliki izin mencetak kwitansi." },
      { status: 403 }
    );
  }

  const upstream = await fetch(
    `${serverEnv.API_URL}/bookings/${bookingId}/kwitansi/pdf`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        Accept: "application/pdf, application/json",
      },
      cache: "no-store",
    }
  );

  if (!upstream.ok) {
    const text = await upstream.text().catch(() => "");
    return new Response(text || "Gagal mengunduh PDF kwitansi.", {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  }

  const pdfBuffer = await upstream.arrayBuffer();
  const disposition =
    upstream.headers.get("content-disposition") ??
    `attachment; filename="kwitansi-${bookingId}.pdf"`;

  return new Response(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": disposition.replace(/^inline/i, "attachment"),
      "Cache-Control": "no-store",
    },
  });
}
