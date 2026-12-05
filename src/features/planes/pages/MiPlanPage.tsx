import { useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PlanDetalleSection } from '../components/PlanDetalleSection';
import { PlanHistorialSection } from '../components/PlanHistorialSection';
import { usePlanes } from '../hooks/usePlanes';

type Tab = 'vigente' | 'historial';

export function MiPlanPage() {
  const [tab, setTab] = useState<Tab>('vigente');
  const [planSeleccionado, setPlanSeleccionado] = useState<
    number | undefined
  >();
  const { data, isLoading, isError, error, refetch } = usePlanes({
    page: 1,
    limit: 10,
    alumnoId: undefined,
  });
  const vigente = data?.items.find((plan) => plan.situacion === 'vigente');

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

      {tab === 'vigente' &&
        (isLoading ? (
          <output className="block">Cargando plan…</output>
        ) : isError ? (
          <Alert variant="destructive">
            <AlertTitle>No se pudo cargar tu plan</AlertTitle>
            <AlertDescription className="grid gap-2">
              <span>
                {error instanceof Error
                  ? error.message
                  : 'Volvé a intentar en unos segundos.'}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
              >
                Reintentar
              </Button>
            </AlertDescription>
          </Alert>
        ) : vigente ? (
          <PlanDetalleSection planId={vigente.id} />
        ) : (
          <EmptyState
            title="No hay un plan vigente"
            description="Cuando tu profesor registre un plan vigente, lo vas a ver acá."
          />
        ))}

      {tab === 'historial' && (
        <PlanHistorialSection onVerPlan={setPlanSeleccionado} />
      )}
    </section>
  );
}
