import { type NextRequest, NextResponse } from "next/server";
import { publicSchedulesRepository } from "@/features/public-schedules/repositories/public-schedules.repository";
import { ApiError } from "@/lib/api-error";

const YMD_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function validateQueryParams(searchParams: URLSearchParams): {
  error: string | null;
  date?: string;
  from?: string;
  to?: string;
} {
  const date = searchParams.get("date")?.trim() ?? "";
  const from = searchParams.get("from")?.trim() ?? "";
  const to = searchParams.get("to")?.trim() ?? "";

  if (date && (from || to)) {
    return { error: "Parameter date tidak boleh digabung dengan from/to." };
  }
  if (date && !YMD_PATTERN.test(date)) {
    return { error: "Format parameter date harus YYYY-MM-DD." };
  }
  if ((from && !to) || (!from && to)) {
    return { error: "Parameter from dan to harus dikirim berpasangan." };
  }
  if (from && (!YMD_PATTERN.test(from) || !YMD_PATTERN.test(to))) {
    return { error: "Format parameter from/to harus YYYY-MM-DD." };
  }
  if (from && to && to < from) {
    return { error: "Tanggal akhir (to) tidak boleh lebih awal dari from." };
  }

  return {
    error: null,
    date: date || undefined,
    from: from || undefined,
    to: to || undefined,
  };
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const parsed = validateQueryParams(request.nextUrl.searchParams);
  if (parsed.error) {
    return NextResponse.json(
      { success: false, message: parsed.error },
      { status: 422 }
    );
  }

  try {
    const result = await publicSchedulesRepository.listPublic({
      date: parsed.date,
      from: parsed.from,
      to: parsed.to,
    });
    return NextResponse.json(
      { success: true, data: result.data, meta: result.meta },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (error) {
    if (ApiError.isApiError(error)) {
      const message =
        error.status === 429
          ? "Terlalu banyak permintaan. Silakan coba sesaat lagi."
          : error.message;
      return NextResponse.json(
        { success: false, message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Gagal memuat jadwal publik dari server." },
      { status: 502 }
    );
  }
}
