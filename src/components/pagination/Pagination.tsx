import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';

const defaultPageSizeOptions = [5, 10, 25, 50];

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  pageSize?: {
    limit: number;
    options?: readonly number[];
    onLimitChange: (limit: number) => void; //avisar que el usuario eligió otra cantidad de filas por página
  };
}

/** Controles de un listado paginado. Usa la página y el total del resultado mostrado. */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
  pageSize,
}: PaginationProps) {
  if (totalPages < 1 || page < 1 || page > totalPages) return null;

  return (
    <nav aria-label="Paginación" className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Anterior"
          disabled={disabled || page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ArrowLeft aria-hidden="true" />
        </Button>
        <span
          aria-live="polite"
          aria-atomic="true"
          className="text-sm text-muted"
        >
          Página {page} de {totalPages}
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label="Siguiente"
          disabled={disabled || page === totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
      {pageSize && (
        <label className="flex items-center gap-2 text-sm text-muted">
          Filas por página
          <select
            className="min-h-11 rounded-xl border border-line bg-surface px-3 text-base text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent disabled:opacity-50"
            disabled={disabled}
            value={pageSize.limit}
            onChange={(event) =>
              pageSize.onLimitChange(Number(event.target.value))
            }
          >
            {(pageSize.options ?? defaultPageSizeOptions).map((limit) => (
              <option key={limit} value={limit}>
                {limit}
              </option>
            ))}
          </select>
        </label>
      )}
    </nav>
  );
}
