import { ClipboardList, Plus } from 'lucide-react';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { usePlanes } from '../hooks/usePlanes';
import { PlanHistorialCard } from './PlanHistorialCard';

interface PlanHistorialSectionProps {
  alumnoId?: number;
  onVerPlan: (planId: number) => void;
  onCrear?: () => void;
}

export function PlanHistorialSection({
  alumnoId,
  onVerPlan,
  onCrear,
}: PlanHistorialSectionProps) {
  const { page, limit, goToPage, changeLimit } = usePagination(10);
  const { data, isLoading, isError, error, refetch } = usePlanes({
    page,
    limit,
    alumnoId,
  });

  return (
    <section aria-labelledby="historial-planes-titulo" className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="historial-planes-titulo" className="text-xl font-semibold">
          Historial de planes
        </h2>
        {onCrear && (
          <Button type="button" onClick={onCrear}>
            <Plus aria-hidden="true" />
            Registrar plan
          </Button>
        )}
      </div>

      {isLoading && <output className="block">Cargando historial…</output>}

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>No se pudo cargar el historial</AlertTitle>
          <AlertDescription className="grid gap-2">
            <span>
              {error instanceof ApiError && error.status === 403
                ? 'No tenés acceso al historial de este alumno.'
                : error instanceof Error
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
          icon={ClipboardList}
          title="Sin planes"
          description={
            alumnoId === undefined
              ? 'Todavía no tenés planes registrados.'
              : 'El alumno todavía no tiene planes registrados.'
          }
        />
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((plan) => (
              <PlanHistorialCard
                key={plan.id}
                plan={plan}
                onVerPlan={onVerPlan}
              />
            ))}
          </div>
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
        </>
      )}
    </section>
  );
}
