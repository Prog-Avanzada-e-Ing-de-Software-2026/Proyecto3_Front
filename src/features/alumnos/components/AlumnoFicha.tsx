import { useState } from 'react';
import { Alert, AlertDescription } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import type { AlumnoAsignado } from '../types';
import { useCan } from '../../auth';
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
  const [tab, setTab] = useState<Tab>('plan');
  const [vista, setVista] = useState<VistaPlan>('historial');
  const [planId, setPlanId] = useState<number | undefined>();
  const [mensaje, setMensaje] = useState<string | null>(null);
  // Alcance del MVP: los selectores de la ficha cargan sólo la primera página
  // (100 registros), así que los alumnos u objetivos posteriores no son
  // seleccionables. Deuda técnica: migrar a selectores con búsqueda/paginación
  // y diferir las consultas hasta abrir el constructor.
  const alumnosQuery = useAlumnosAsignados({ page: 1, limit: 100 });
  const planesQuery = usePlanes({ page: 1, limit: 100 });
  const alumnos = alumnosQuery.data?.items ?? [alumno];
  const planes = planesQuery.data?.items ?? [];
  // La ficha del alumno decide si ofrece acciones de escritura sobre sus planes.
  // El detalle compartido sólo reacciona a que se le pase el handler.
  const puedeEliminar = useCan('plan:eliminar');

  function volverAlHistorial() {
    setPlanId(undefined);
    setVista('historial');
  }

  function abrirPlan(id: number) {
    setMensaje(null);
    setPlanId(id);
    setVista('detalle');
  }

  function crearPlan() {
    setMensaje(null);
    setVista('crear');
  }

  function eliminarPlan() {
    volverAlHistorial();
    setMensaje('El plan fue eliminado correctamente');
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
          // La ficha de un alumno inactivo es de solo lectura (HU 1 / RN-10 /
          // RN-35), así que no se ofrece eliminar su plan (HU 7). Además la
          // acción requiere el permiso plan:eliminar.
          <PlanDetalleSection
            planId={planId}
            onVolver={volverAlHistorial}
            onEliminado={
              alumno.activo && puedeEliminar ? eliminarPlan : undefined
            }
          />
        ) : (
          <>
            {mensaje && (
              <Alert>
                <AlertDescription>{mensaje}</AlertDescription>
              </Alert>
            )}
            <PlanVigenteSection alumnoId={alumno.id} />
            {/* La ficha de un alumno inactivo es de solo lectura (HU 1 /
                RN-10 / RN-35; HU 7): no se ofrece crear un plan nuevo. */}
            <PlanHistorialSection
              alumnoId={alumno.id}
              onVerPlan={abrirPlan}
              onCrear={alumno.activo ? crearPlan : undefined}
            />
          </>
        ))}

      {tab === 'entrenamientos' && (
        <HistorialEntrenamientosTable alumnoId={alumno.id} />
      )}

      {tab === 'seguimiento' && (
        <EmptyState
          title="Seguimiento"
          description="El seguimiento del alumno todavía no está implementado."
        />
      )}
    </section>
  );
}
