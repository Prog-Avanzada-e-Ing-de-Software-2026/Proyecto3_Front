import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { usePlanById } from '../hooks/usePlanById';
import { PlanDetalle } from './PlanDetalle';
import type { PlanDetalle as PlanDetalleModel } from '../types';

interface PlanDetalleSectionProps {
  planId: number;
  onVolver?: () => void;
  onModificar?: (plan: PlanDetalleModel) => void;
  mensajeExito?: string;
}

export function PlanDetalleSection({
  planId,
  onVolver,
  onModificar,
  mensajeExito,
}: PlanDetalleSectionProps) {
  const { data, isLoading, isError, error, refetch } = usePlanById(planId);

  if (isLoading) {
    return <output className="block">Cargando plan…</output>;
  }

  if (isError) {
    const noDisponible =
      error instanceof ApiError &&
      (error.status === 403 || error.status === 404);

    if (noDisponible) {
      return (
        <EmptyState
          title="Plan no disponible"
          description="El plan no existe o no tenés acceso para verlo."
          action={
            onVolver ? (
              <Button type="button" variant="outline" onClick={onVolver}>
                Volver al historial
              </Button>
            ) : undefined
          }
        />
      );
    }

    return (
      <Alert variant="destructive">
        <AlertTitle>No se pudo cargar el plan</AlertTitle>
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
    );
  }

  if (!data) return null;

  // El detalle compartido sólo reacciona a que el contenedor le pase el
  // handler; la ficha decide permisos y estado del alumno antes de ofrecer
  // "Modificar".
  const mostrarModificar =
    onModificar !== undefined && data.situacion !== 'finalizado';

  return (
    <section className="grid gap-4" aria-label="Detalle del plan">
      {mensajeExito && (
        <Alert>
          <AlertTitle>{mensajeExito}</AlertTitle>
        </Alert>
      )}
      {onVolver && (
        <div>
          <Button type="button" variant="ghost" size="sm" onClick={onVolver}>
            Volver al historial
          </Button>
        </div>
      )}
      <PlanDetalle plan={data} />
      {mostrarModificar && (
        <div>
          <Button
            type="button"
            variant="outline"
            onClick={() => onModificar(data)}
          >
            Modificar
          </Button>
        </div>
      )}
    </section>
  );
}
