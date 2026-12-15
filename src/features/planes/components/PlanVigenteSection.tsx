import { ClipboardList } from 'lucide-react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { usePlanVigente } from '../hooks/usePlanVigente';
import { PlanAcciones } from './PlanAcciones';
import { PlanDetalle } from './PlanDetalle';
import type { PlanDetalle as PlanDetalleModel } from '../types';

interface PlanVigenteSectionProps {
  alumnoId: number;
  onModificar?: (plan: PlanDetalleModel) => void;
  onEliminado?: () => void;
}

export function PlanVigenteSection({
  alumnoId,
  onModificar,
  onEliminado,
}: PlanVigenteSectionProps) {
  const vigente = usePlanVigente(alumnoId);

  if (vigente.isPending) {
    return <LoadingCard message="Cargando plan…" />;
  }

  const sinPlan =
    vigente.isError &&
    vigente.error instanceof ApiError &&
    vigente.error.status === 404;

  if (sinPlan) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No hay un plan vigente"
        description="Cuando se registre un plan vigente, se va a ver acá."
      />
    );
  }

  if (vigente.isError) {
    return (
      <QueryFailure
        message="No se pudo cargar el plan."
        onRetry={() => void vigente.refetch()}
      />
    );
  }

  if (!vigente.data) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No hay un plan vigente"
        description="Cuando se registre un plan vigente, se va a ver acá."
      />
    );
  }

  const hayAcciones =
    (onModificar !== undefined && vigente.data.situacion !== 'finalizado') ||
    onEliminado !== undefined;

  return (
    <section className="grid gap-4" aria-label="Detalle del plan">
      {hayAcciones && (
        <div className="flex justify-end">
          <PlanAcciones
            plan={vigente.data}
            onModificar={onModificar}
            onEliminado={onEliminado}
          />
        </div>
      )}
      <PlanDetalle plan={vigente.data} />
    </section>
  );
}
