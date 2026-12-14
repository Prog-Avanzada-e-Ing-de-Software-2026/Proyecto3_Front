import { ClipboardList } from 'lucide-react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { usePlanVigente } from '../hooks/usePlanVigente';
import { PlanDetalle } from './PlanDetalle';

interface PlanVigenteSectionProps {
  alumnoId: number;
}

export function PlanVigenteSection({ alumnoId }: PlanVigenteSectionProps) {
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

  return (
    <section className="grid gap-4" aria-label="Detalle del plan">
      <PlanDetalle plan={vigente.data} />
    </section>
  );
}
