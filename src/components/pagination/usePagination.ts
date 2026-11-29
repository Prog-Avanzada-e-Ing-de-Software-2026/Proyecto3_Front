import { useState } from 'react';
import type { PaginationParams } from './pagination.types';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function isValidLimit(limit: number): boolean {
  return Number.isInteger(limit) && limit >= 1 && limit <= MAX_LIMIT;
}

/** Maneja los parámetros del listado. La consulta y sus resultados pertenecen a la feature. */
export function usePagination(initialLimit = DEFAULT_LIMIT) {
  const [{ page, limit }, setPagination] = useState<PaginationParams>(() => ({
    page: 1,
    limit: isValidLimit(initialLimit) ? initialLimit : DEFAULT_LIMIT,
  }));

  function goToPage(nextPage: number) {
    if (!Number.isSafeInteger(nextPage) || nextPage < 1) return;

    setPagination(
      (current) =>
        current.page === nextPage ? current : { ...current, page: nextPage }, //copia el estado y reemplaza solo page
    );
  }

  function changeLimit(nextLimit: number) {
    if (!isValidLimit(nextLimit)) return;

    setPagination((current) =>
      current.limit === nextLimit ? current : { page: 1, limit: nextLimit },
    );
  }

  function resetPagination() {
    goToPage(1);
  }

  return { page, limit, goToPage, changeLimit, resetPagination };
}
