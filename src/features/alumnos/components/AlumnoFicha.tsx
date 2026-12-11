import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import type { AlumnoAsignado } from '../types';
import { useCan } from '../../auth';
import { HistorialEntrenamientosTable } from '../../entrenamientos';
import type { PlanDetalle } from '../../planes';
import {
  PlanBuilderForm,
  PlanDetalleSection,
  PlanHistorialSection,
  PlanVigenteSection,
  usePlanes,
} from '../../planes';

type Tab = 'plan' | 'entrenamientos' | 'seguimiento';
type VistaPlan = 'historial' | 'detalle' | 'crear' | 'editar';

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
  const [planAEditar, setPlanAEditar] = useState<PlanDetalle | undefined>();
  const [mensajeExito, setMensajeExito] = useState<string | undefined>();
  const [guardando, setGuardando] = useState(false);
  // Alcance del MVP: los selectores de la ficha cargan sólo la primera página
  // (100 registros), así que los alumnos u objetivos posteriores no son
  // seleccionables. Deuda técnica: migrar a selectores con búsqueda/paginación
  // y diferir las consultas hasta abrir el constructor.
  const alumnosQuery = useAlumnosAsignados({ page: 1, limit: 100 });
  const planesQuery = usePlanes({ page: 1, limit: 100 });
  const alumnos = alumnosQuery.data?.items ?? [alumno];
  const planes = planesQuery.data?.items ?? [];
  // El contenedor decide si ofrece la edición: el detalle compartido sólo
  // reacciona a que se le pase el handler. La ficha de un alumno inactivo es de
  // solo lectura y la acción además requiere el permiso plan:editar.
  const puedeEditar = useCan('plan:editar');

  function volverAlHistorial() {
    setPlanId(undefined);
    setPlanAEditar(undefined);
    setMensajeExito(undefined);
    setVista('historial');
  }

  function cancelarEdicion() {
    setPlanAEditar(undefined);
    setMensajeExito(undefined);
    setVista('detalle');
  }

  function guardarEdicion() {
    setGuardando(false);
    setPlanAEditar(undefined);
    setMensajeExito('Plan modificado correctamente');
    setVista('detalle');
  }

  function abrirEdicion(plan: PlanDetalle) {
    setPlanAEditar(plan);
    setPlanId(plan.id);
    setMensajeExito(undefined);
    setVista('editar');
  }

  return (
    <section className="grid gap-5" aria-label={`Ficha de ${alumno.nombre}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onVolver}
            disabled={guardando}
          >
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
            disabled={guardando}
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
            onSavingChange={setGuardando}
          />
        ) : vista === 'editar' && planAEditar !== undefined ? (
          <PlanBuilderForm
            alumno={alumno}
            alumnos={alumnos}
            planes={planes}
            initialPlan={planAEditar}
            onCancel={cancelarEdicion}
            onGuardado={guardarEdicion}
            onSavingChange={setGuardando}
          />
        ) : vista === 'detalle' && planId !== undefined ? (
          <PlanDetalleSection
            planId={planId}
            onVolver={volverAlHistorial}
            onModificar={
              alumno.activo && puedeEditar ? abrirEdicion : undefined
            }
            mensajeExito={mensajeExito}
          />
        ) : (
          <>
            <PlanVigenteSection alumnoId={alumno.id} />
            <PlanHistorialSection
              alumnoId={alumno.id}
              onVerPlan={(id) => {
                setPlanId(id);
                setMensajeExito(undefined);
                setVista('detalle');
              }}
              onCrear={
                alumno.activo
                  ? () => {
                      setMensajeExito(undefined);
                      setVista('crear');
                    }
                  : undefined
              }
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
