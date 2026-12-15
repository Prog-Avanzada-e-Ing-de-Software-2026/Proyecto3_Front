import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { ConfirmationDialog } from '../../../components/ui/dialogs/ConfirmationDialog';
import { ApiError } from '../../../lib/apiError';
import { useDeletePlan } from '../hooks/useDeletePlan';
import type { PlanDetalle } from '../types';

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

interface PlanAccionesProps {
  plan: PlanDetalle;
  onModificar?: (plan: PlanDetalle) => void;
  onEliminado?: () => void;
}

export function PlanAcciones({
  plan,
  onModificar,
  onEliminado,
}: PlanAccionesProps) {
  const eliminar = useDeletePlan();
  const mostrarModificar =
    onModificar !== undefined && plan.situacion !== 'finalizado';
  const puedeEliminar = onEliminado !== undefined;

  if (!mostrarModificar && !puedeEliminar) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {mostrarModificar && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onModificar(plan)}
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
          destructive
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
            await eliminar.mutateAsync(plan.id);
            onEliminado?.();
          }}
        />
      )}
    </div>
  );
}
