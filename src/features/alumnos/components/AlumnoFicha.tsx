import { useState } from 'react';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import type { AlumnoAsignado } from '../types';
import { useCan } from '../../auth/hooks/useCan';
import { HistorialEntrenamientosTable } from '../../entrenamientos';
import {
  PlanBuilderForm,
  PlanDetalleSection,
  PlanHistorialSection,
  PlanVigenteSection,
  usePlanes,
} from '../../planes';

type Tab = 'plan' | 'entrenamientos' | 'seguimiento';
type VistaPlan = 'historial' | 'detalle' | 'crear';

const TABS: { id: Tab; label: string }[] = [
  { id: 'plan', label: 'Plan' },
  { id: 'entrenamientos', label: 'Entrenamientos' },
  { id: 'seguimiento', label: 'Seguimiento' },
];

interface AlumnoFichaProps {
  alumno: AlumnoAsignado;
  onVolver: () => void;
}

export function AlumnoFicha({ alumno, onVolver }: AlumnoFichaProps) {
  const canConsultEntrenamientos = useCan('entrenamiento:consultar');
  const [tab, setTab] = useState<Tab>('plan');
  const [vista, setVista] = useState<VistaPlan>('historial');
  const [planId, setPlanId] = useState<number | undefined>();
  // Alcance del MVP: los selectores de la ficha cargan sólo la primera página
  // (100 registros), así que los alumnos u objetivos posteriores no son
  // seleccionables. Deuda técnica: migrar a selectores con búsqueda/paginación
  // y diferir las consultas hasta abrir el constructor.
  const alumnosQuery = useAlumnosAsignados({ page: 1, limit: 100 });
  const planesQuery = usePlanes({ page: 1, limit: 100 });
  const alumnos = alumnosQuery.data?.items ?? [alumno];
  const planes = planesQuery.data?.items ?? [];

  function volverAlHistorial() {
    setPlanId(undefined);
    setVista('historial');
  }

  return (
    <section className="grid gap-5" aria-label={`Ficha de ${alumno.nombre}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onVolver}>
            Volver a mis alumnos
          </Button>
          <h1 className="text-2xl font-bold">{alumno.nombre}</h1>
        </div>
      </div>

      {alumno.observaciones && (
        <p className="text-sm text-muted">{alumno.observaciones}</p>
      )}

      {!alumno.activo && (
        <p className="text-sm text-amber-300">
          Alumno inactivo: la ficha es solo lectura.
        </p>
      )}

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Secciones del alumno"
      >
        {TABS.map(({ id, label }) => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={tab === id ? 'default' : 'outline'}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </Button>
        ))}
      </div>

      {tab === 'plan' &&
        (vista === 'crear' ? (
          <PlanBuilderForm
            alumno={alumno}
            alumnos={alumnos}
            planes={planes}
            onCancel={volverAlHistorial}
          />
        ) : vista === 'detalle' && planId !== undefined ? (
          <PlanDetalleSection planId={planId} onVolver={volverAlHistorial} />
        ) : (
          <>
            <PlanVigenteSection alumnoId={alumno.id} />
            <PlanHistorialSection
              alumnoId={alumno.id}
              onVerPlan={(id) => {
                setPlanId(id);
                setVista('detalle');
              }}
              onCrear={alumno.activo ? () => setVista('crear') : undefined}
            />
          </>
        ))}

      {tab === 'entrenamientos' &&
        (!alumno.activo ? (
          <QueryFailure message="El historial no está disponible mientras el alumno esté dado de baja." />
        ) : !canConsultEntrenamientos ? (
          <QueryFailure message="No tenés permiso para consultar entrenamientos." />
        ) : (
          <HistorialEntrenamientosTable alumnoId={alumno.id} />
        ))}

      {tab === 'seguimiento' && (
        <EmptyState
          title="Seguimiento"
          description="El seguimiento del alumno todavía no está implementado."
        />
      )}
    </section>
  );
}
