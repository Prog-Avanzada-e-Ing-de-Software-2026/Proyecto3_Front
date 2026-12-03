import { Link } from 'react-router';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useCan } from '../../auth/hooks/useCan';
import { PlanCard } from '../components/PlanCard';
import { usePlanes } from '../hooks/usePlanes';

const FILTROS = [
  { etiqueta: 'Todos', disponible: true },
  { etiqueta: 'Personalizados', disponible: false },
  { etiqueta: 'Copias', disponible: false },
] as const;

export function PlanesPage() {
  const { page, limit, goToPage, changeLimit } = usePagination(10);
  const puedeCopiar = useCan('plan:crear');
  const { data, isLoading, isError, error, refetch } = usePlanes({
    page,
    limit,
  });

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Planes de entrenamiento</h1>
        <Button asChild>
          <Link to="/mis-alumnos">Crear plan</Link>
        </Button>
      </div>

      <div className="mb-5 flex flex-wrap gap-2" aria-label="Filtros de planes">
        {FILTROS.map(({ etiqueta, disponible }) => (
          <Button
            key={etiqueta}
            size="sm"
            variant={disponible ? 'default' : 'outline'}
            disabled={!disponible}
            aria-pressed={disponible}
            title={
              disponible
                ? undefined
                : 'Requiere distinguir si el plan es personalizado o una copia.'
            }
          >
            {etiqueta}
          </Button>
        ))}
      </div>

      {isLoading && <output className="block">Cargando planes…</output>}

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>No se pudieron cargar los planes</AlertTitle>
          <AlertDescription className="grid gap-2">
            <span>
              {error instanceof Error
                ? error.message
                : 'Volvé a intentar en unos segundos.'}
            </span>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && data && data.items.length === 0 && (
        <EmptyState
          title="Sin planes"
          description="Todavía no hay planes registrados para tus alumnos."
          action={
            <Button asChild>
              <Link to="/mis-alumnos">Crear plan</Link>
            </Button>
          }
        />
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((plan) => (
              <PlanCard key={plan.id} plan={plan} puedeCopiar={puedeCopiar} />
            ))}
          </div>
          <div className="mt-5">
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onPageChange={goToPage}
              pageSize={{
                limit,
                options: [10, 20, 50],
                onLimitChange: changeLimit,
              }}
            />
          </div>
        </>
      )}
    </>
  );
}
