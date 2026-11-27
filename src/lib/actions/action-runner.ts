import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api-error";
import { getAppSession, getCurrentUser } from "@/lib/auth/auth";
import { can } from "@/lib/auth/permissions";
import type { AuthUser } from "@/types/domain.types";
import type { ActionResult } from "@/types/http.types";

export interface AuthActionContext {
  accessToken: string;
  user: AuthUser;
}

export function toActionError<T = undefined>(error: unknown): ActionResult<T> {
  if (ApiError.isApiError(error)) {
    return {
      success: false,
      message: error.message,
      fieldErrors: error.fieldErrors,
      status: error.status,
    };
  }

  if (error instanceof Error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: false,
    message: "Terjadi kesalahan sistem yang tidak diketahui.",
  };
}

export async function withAuthAction<T>(
  requiredPermission: string | null,
  handler: (ctx: AuthActionContext) => Promise<ActionResult<T>>
): Promise<ActionResult<T>> {
  try {
    const session = await getAppSession();
    if (!session?.accessToken) {
      return {
        success: false,
        message: "Sesi login tidak ditemukan atau telah berakhir.",
        status: 401,
      };
    }

    const user = await getCurrentUser();
    if (!user) {
      return {
        success: false,
        message: "Sesi telah berakhir. Silakan login kembali.",
        status: 401,
      };
    }

    if (requiredPermission && !can(user.permissions, requiredPermission)) {
      return {
        success: false,
        message: "Anda tidak memiliki izin untuk melakukan aksi ini.",
        status: 403,
      };
    }

    return await handler({
      accessToken: session.accessToken,
      user,
    });
  } catch (error) {
    return toActionError<T>(error);
  }
}

export function revalidateAppPaths(paths: readonly string[]): void {
  for (const path of paths) {
    revalidatePath(path);
  }
}
