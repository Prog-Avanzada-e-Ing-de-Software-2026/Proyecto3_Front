import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { ConfirmationDialog } from '../../../components/ui/dialogs/ConfirmationDialog';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { useDeletePlan } from '../hooks/useDeletePlan';
import { usePlanById } from '../hooks/usePlanById';
import { PlanDetalle } from './PlanDetalle';
import type { PlanDetalle as PlanDetalleModel } from '../types';

interface PlanDetalleSectionProps {
  planId: number;
  onVolver?: () => void;
  onModificar?: (plan: PlanDetalleModel) => void;
  onEliminado?: () => void;
  mensajeExito?: string;
}

function getDeleteErrorMessage(fallo: unknown, errorMessage: string): string {
  if (!(fallo instanceof ApiError)) return errorMessage;

  if (fallo.code === 'PLAN_CON_ENTRENAMIENTOS') {
    return 'No se pudo eliminar. El plan tiene entrenamientos asociados.';
  }
  if (fallo.status === 403) {
    return 'No tenés permiso para eliminar este plan.';
  }
  if (fallo.status === 404) {
    return 'El plan ya no existe o fue eliminado. Volvé al historial para ver la lista actualizada.';
  }
  if (fallo.kind === 'timeout') {
    return 'No pudimos confirmar si el plan se eliminó. Volvé al historial para verificarlo o reintentá.';
  }
  if (fallo.kind === 'network') {
    return 'No se pudo conectar con el servidor. Revisá tu conexión y reintentá.';
  }

  return errorMessage;
}

export function PlanDetalleSection({
  planId,
  onVolver,
  onModificar,
  onEliminado,
  mensajeExito,
}: PlanDetalleSectionProps) {
  const { data, isLoading, isError, error, refetch } = usePlanById(planId);
  // El detalle compartido sólo reacciona a que el contenedor le pase el
  // handler; la ficha del profesor decide permisos y estado del alumno antes
  // de ofrecer "Modificar" o "Eliminar".
  const puedeEliminar = onEliminado !== undefined;
  const eliminar = useDeletePlan();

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
  const hayAcciones = mostrarModificar || puedeEliminar;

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
            <div className="flex flex-wrap gap-2">
              {mostrarModificar && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onModificar(data)}
                >
                  <Pencil aria-hidden="true" />
                  Modificar
                </Button>
              )}
              {puedeEliminar && (
                <ConfirmationDialog
                  trigger={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-red-300 hover:border-red-400/40 hover:text-red-200"
                    >
                      <Trash2 aria-hidden="true" />
                      Eliminar
                    </Button>
                  }
                  title="Eliminar plan"
                  description="¿Eliminar el plan seleccionado? Si tiene entrenamientos asociados, el sistema impedirá la eliminación."
                  confirmLabel="Confirmar eliminación"
                  cancelLabel="Volver"
                  pendingLabel="Eliminando…"
                  errorMessage="No se pudo eliminar el plan."
                  getErrorMessage={(fallo) =>
                    getDeleteErrorMessage(fallo, 'No se pudo eliminar el plan.')
                  }
                  onConfirm={async () => {
                    await eliminar.mutateAsync(planId);
                    onEliminado?.();
                  }}
                />
              )}
            </div>
          )}
        </div>
      )}
      <PlanDetalle plan={data} />
    </section>
  );
}
