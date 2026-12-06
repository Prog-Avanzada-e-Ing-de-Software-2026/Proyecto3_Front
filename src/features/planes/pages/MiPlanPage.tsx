import { useState } from 'react';
import { usePerfilAlumno } from '../../alumnos';
import { useAuth } from '../../auth/hooks/useAuth';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { PlanDetalle } from '../components/PlanDetalle';
import { PlanDetalleSection } from '../components/PlanDetalleSection';
import { PlanHistorialSection } from '../components/PlanHistorialSection';
import { usePlanVigente } from '../hooks/usePlanVigente';

type Tab = 'vigente' | 'historial';

function PlanVigenteSection() {
  const { user } = useAuth();
  const perfil = usePerfilAlumno(user?.id);
  const vigente = usePlanVigente(perfil.data?.id);

  if (perfil.isError) {
    return (
      <QueryFailure
        message="No se pudo cargar tu perfil."
        onRetry={() => void perfil.refetch()}
      />
    );
  }

  if (perfil.isPending || vigente.isPending) {
    return <LoadingCard message="Cargando plan…" />;
  }

  const sinPlan =
    vigente.isError &&
    vigente.error instanceof ApiError &&
    vigente.error.status === 404;

  if (sinPlan) {
    return (
      <EmptyState
        title="No hay un plan vigente"
        description="Cuando tu profesor registre un plan vigente, lo vas a ver acá."
      />
    );
  }

  if (vigente.isError) {
    return (
      <QueryFailure
        message="No se pudo cargar tu plan."
        onRetry={() => void vigente.refetch()}
      />
    );
  }

  if (!vigente.data) {
    return (
      <EmptyState
        title="No hay un plan vigente"
        description="Cuando tu profesor registre un plan vigente, lo vas a ver acá."
      />
    );
  }

  return (
    <section className="grid gap-4" aria-label="Detalle del plan">
      <PlanDetalle plan={vigente.data} />
    </section>
  );
}

export function MiPlanPage() {
  const [tab, setTab] = useState<Tab>('vigente');
  const [planSeleccionado, setPlanSeleccionado] = useState<
    number | undefined
  >();

  if (planSeleccionado !== undefined) {
    return (
      <section className="grid gap-4">
        <h1 className="text-2xl font-bold">Mi plan</h1>
        <PlanDetalleSection
          planId={planSeleccionado}
          onVolver={() => setPlanSeleccionado(undefined)}
        />
      </section>
    );
  }

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-bold">Mi plan</h1>

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Secciones de mi plan"
      >
        <Button
          type="button"
          size="sm"
          variant={tab === 'vigente' ? 'default' : 'outline'}
          role="tab"
          aria-selected={tab === 'vigente'}
          onClick={() => setTab('vigente')}
        >
          Vigente
        </Button>
        <Button
          type="button"
          size="sm"
          variant={tab === 'historial' ? 'default' : 'outline'}
          role="tab"
          aria-selected={tab === 'historial'}
          onClick={() => setTab('historial')}
        >
          Historial de planes
        </Button>
      </div>

      {tab === 'vigente' && <PlanVigenteSection />}

      {tab === 'historial' && (
        <PlanHistorialSection onVerPlan={setPlanSeleccionado} />
      )}
    </section>
  );
}
