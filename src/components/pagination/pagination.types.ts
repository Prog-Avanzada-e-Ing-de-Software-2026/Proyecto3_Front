/** Parámetros de consulta de un listado paginado. La primera página es 1. */
export interface PaginationParams {
  readonly page: number;
  readonly limit: number;
}

/** Respuesta paginada de la API. Cada service define el tipo de sus filas. */
export interface Page<T> {
  readonly items: T[];
  readonly totalPages: number;
  readonly page: number;
  readonly limit: number;
}
