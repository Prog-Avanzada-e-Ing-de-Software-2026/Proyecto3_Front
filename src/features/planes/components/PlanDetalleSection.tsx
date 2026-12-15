import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  ClipboardList,
} from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { usePlanById } from '../hooks/usePlanById';
import { PlanAcciones } from './PlanAcciones';
import { PlanDetalle } from './PlanDetalle';
import type { PlanDetalle as PlanDetalleModel } from '../types';

interface PlanDetalleSectionProps {
  planId: number;
  onVolver?: () => void;
  onModificar?: (plan: PlanDetalleModel) => void;
  onEliminado?: () => void;
  mensajeExito?: string;
}

export function PlanDetalleSection({
  planId,
  onVolver,
  onModificar,
  onEliminado,
  mensajeExito,
}: PlanDetalleSectionProps) {
  const { data, isLoading, isError, error, refetch } = usePlanById(planId);
  // El detalle compartido sólo reacciona a que el contenedor le pase los
  // handlers; la ficha del profesor decide permisos y estado del alumno antes
  // de ofrecer "Modificar" o "Eliminar".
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
          icon={ClipboardList}
          title="Plan no disponible"
          description="El plan no existe o no tenés acceso para verlo."
          action={
            onVolver ? (
              <Button type="button" variant="outline" onClick={onVolver}>
                <ArrowLeft aria-hidden="true" />
                Volver al historial
              </Button>
            ) : undefined
          }
        />
      );
    }

    return (
      <Alert variant="destructive">
        <CircleAlert aria-hidden="true" className="text-red-300" />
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

  const mostrarModificar =
    onModificar !== undefined && data.situacion !== 'finalizado';
  const hayAcciones = mostrarModificar || onEliminado !== undefined;

  return (
    <section className="grid gap-4" aria-label="Detalle del plan">
      {mensajeExito && (
        <Alert>
          <CircleCheck aria-hidden="true" className="text-lime-accent" />
          <AlertTitle>{mensajeExito}</AlertTitle>
        </Alert>
      )}
      {(onVolver || hayAcciones) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {onVolver ? (
            <Button type="button" variant="ghost" size="sm" onClick={onVolver}>
              <ArrowLeft aria-hidden="true" />
              Volver al historial
            </Button>
          ) : (
            <span />
          )}
          {hayAcciones && (
            <PlanAcciones
              plan={data}
              onModificar={onModificar}
              onEliminado={onEliminado}
            />
          )}
        </div>
      )}
      <PlanDetalle plan={data} />
    </section>
  );
}
