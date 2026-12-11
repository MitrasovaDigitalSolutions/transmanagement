import { NextResponse } from "next/server";
import { serverEnv } from "@/config/server-env";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";

interface RouteContext {
  params: Promise<{ id: string; vehicleId: string }>;
}

interface ScheduleLookupItem {
  id: number;
  booking_id?: number | null;
  vehicle_id: number;
}

interface ScheduleLookupEnvelope {
  data?: ScheduleLookupItem[];
}

export async function GET(
  request: Request,
  context: RouteContext
): Promise<Response> {
  const { id, vehicleId } = await context.params;
  const bookingId = Number(id);
  const numericVehicleId = Number(vehicleId);
  if (
    !Number.isInteger(bookingId) ||
    bookingId <= 0 ||
    !Number.isInteger(numericVehicleId) ||
    numericVehicleId <= 0
  ) {
    return NextResponse.json(
      { success: false, message: "Parameter booking atau armada tidak valid." },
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
      { success: false, message: "Tidak memiliki izin mencetak SPJ." },
      { status: 403 }
    );
  }

  const url = new URL(request.url);
  const dateParam = url.searchParams.get("date") ?? "";
  const query = new URLSearchParams({
    vehicle_id: String(numericVehicleId),
    per_page: "20",
  });
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    query.set("from", dateParam);
    query.set("to", dateParam);
  }

  const schedRes = await fetch(
    `${serverEnv.API_URL}/schedules?${query.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  if (!schedRes.ok) {
    return NextResponse.json(
      { success: false, message: "Gagal mencari jadwal SPJ untuk armada ini." },
      { status: schedRes.status }
    );
  }

  const schedJson = (await schedRes.json()) as ScheduleLookupEnvelope;
  const matched = (schedJson.data ?? []).find(
    (s) => s.booking_id === bookingId && s.vehicle_id === numericVehicleId
  );

  if (!matched) {
    return NextResponse.json(
      {
        success: false,
        message: "Jadwal SPJ untuk booking dan armada ini tidak ditemukan.",
      },
      { status: 404 }
    );
  }

  const upstream = await fetch(
    `${serverEnv.API_URL}/schedules/${matched.id}/spj/pdf`,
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
    return new Response(text || "Gagal mengunduh PDF SPJ.", {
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
    `attachment; filename="spj-${bookingId}-${numericVehicleId}.pdf"`;

  return new Response(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": disposition.replace(/^inline/i, "attachment"),
      "Cache-Control": "no-store",
    },
  });
}
