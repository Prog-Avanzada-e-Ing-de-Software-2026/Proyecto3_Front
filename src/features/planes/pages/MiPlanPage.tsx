import { useState } from 'react';
import { usePerfilAlumno } from '../../alumnos';
import { useAuth } from '../../auth/hooks/useAuth';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Button } from '../../../components/ui/Button';
import { PlanDetalleSection } from '../components/PlanDetalleSection';
import { PlanHistorialSection } from '../components/PlanHistorialSection';
import { PlanVigenteSection } from '../components/PlanVigenteSection';

type Tab = 'vigente' | 'historial';

function PlanVigenteTab() {
  const { user } = useAuth();
  const perfil = usePerfilAlumno(user?.id);

  if (perfil.isError) {
    return (
      <QueryFailure
        message="No se pudo cargar tu perfil."
        onRetry={() => void perfil.refetch()}
      />
    );
  }

  if (perfil.isPending) {
    return <LoadingCard message="Cargando plan…" />;
  }

  return <PlanVigenteSection alumnoId={perfil.data.id} />;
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

      {tab === 'vigente' && <PlanVigenteTab />}

      {tab === 'historial' && (
        <PlanHistorialSection onVerPlan={setPlanSeleccionado} />
      )}
    </section>
  );
}
