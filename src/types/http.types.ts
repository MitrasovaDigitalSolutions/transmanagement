export interface ApiResponse<T, TMeta = undefined> {
  success: boolean;
  message?: string;
  data: T;
  meta?: TMeta;
  warnings?: string[];
  errors?: Record<string, string[]>;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiMetaResult<T, TMeta> {
  data: T;
  meta: TMeta;
  message?: string;
}

export type FieldErrors = Record<string, string[]>;

export type ActionResult<T = undefined> =
  | {
      success: true;
      message?: string;
      warnings?: string[];
      data: T;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: FieldErrors;
      status?: number;
    };
