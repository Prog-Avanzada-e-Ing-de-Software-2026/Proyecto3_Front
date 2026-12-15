import { ArrowLeft, CircleCheck, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useBlocker } from 'react-router';
import { Alert, AlertDescription } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { SeguimientoAlumno } from '../../seguimiento';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import type { AlumnoAsignado } from '../types';
import { useCan } from '../../auth';
import { HistorialEntrenamientosTable } from '../../entrenamientos';
import { AlumnoObservaciones } from './AlumnoObservaciones';
import type { PlanDetalle } from '../../planes';
import {
  AvisoSalidaPlan,
  PlanBuilderForm,
  PlanDetalleSection,
  PlanHistorialSection,
  PlanVigenteSection,
  usePlanes,
} from '../../planes';

type Tab = 'plan' | 'entrenamientos' | 'seguimiento';
type VistaPlan = 'historial' | 'detalle' | 'crear' | 'editar';
type OrigenEdicion = 'detalle' | 'vigente';

const TABS: { id: Tab; label: string }[] = [
  { id: 'plan', label: 'Plan' },
  { id: 'entrenamientos', label: 'Entrenamientos' },
  { id: 'seguimiento', label: 'Seguimiento' },
];

interface AlumnoFichaProps {
  alumno: AlumnoAsignado;
  onVolver: () => void;
  onPlanRegistrado?: (plan: PlanDetalle) => void;
}

export function AlumnoFicha({
  alumno,
  onVolver,
  onPlanRegistrado,
}: AlumnoFichaProps) {
  const [tab, setTab] = useState<Tab>('plan');
  const [vista, setVista] = useState<VistaPlan>('historial');
  const [planId, setPlanId] = useState<number | undefined>();
  const [planAEditar, setPlanAEditar] = useState<PlanDetalle | undefined>();
  const [origenEdicion, setOrigenEdicion] = useState<OrigenEdicion>('detalle');
  const [mensajeExito, setMensajeExito] = useState<string | undefined>();
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [hayCambiosPlan, setHayCambiosPlan] = useState(false);
  const [alumnoDestinoId, setAlumnoDestinoId] = useState<number | undefined>();
  const [salidaPendiente, setSalidaPendiente] = useState<(() => void) | null>(
    null,
  );
  // Alcance del MVP: los selectores de la ficha cargan sólo la primera página
  // (100 registros), así que los alumnos u objetivos posteriores no son
  // seleccionables. Deuda técnica: migrar a selectores con búsqueda/paginación
  // y diferir las consultas hasta abrir el constructor.
  const alumnosQuery = useAlumnosAsignados({ page: 1, limit: 100 });
  const planesQuery = usePlanes({ page: 1, limit: 100 });
  const alumnos = alumnosQuery.data?.items ?? [alumno];
  const planes = planesQuery.data?.items ?? [];
  const alumnoMostrado =
    tab === 'plan' && vista === 'crear' && alumnoDestinoId !== undefined
      ? (alumnos.find((item) => item.id === alumnoDestinoId) ?? alumno)
      : alumno;
  // El contenedor decide si ofrece la edición: el detalle compartido sólo
  // reacciona a que se le pase el handler. La acción requiere el permiso
  // plan:editar.
  const puedeEditar = useCan('plan:editar');
  // Solo bloqueamos la navegación si hay cambios en el constructor; /login
  // queda libre para la redirección cuando vence la sesión.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hayCambiosPlan &&
      currentLocation.pathname !== nextLocation.pathname &&
      nextLocation.pathname !== '/login',
  );

  function solicitarSalida(accion: () => void) {
    if (hayCambiosPlan) {
      setSalidaPendiente(() => accion);
      return;
    }
    accion();
  }

  function volverAlHistorial() {
    setPlanId(undefined);
    setPlanAEditar(undefined);
    setMensajeExito(undefined);
    setVista('historial');
  }

  function cancelarEdicion() {
    setPlanAEditar(undefined);
    setMensajeExito(undefined);
    setVista(origenEdicion === 'vigente' ? 'historial' : 'detalle');
  }

  function guardarEdicion() {
    setGuardando(false);
    setPlanAEditar(undefined);
    if (origenEdicion === 'vigente') {
      setMensajeExito(undefined);
      setMensaje('Plan modificado correctamente');
      setVista('historial');
      return;
    }
    setMensajeExito('Plan modificado correctamente');
    setVista('detalle');
  }

  function abrirEdicion(plan: PlanDetalle, origen: OrigenEdicion = 'detalle') {
    setPlanAEditar(plan);
    setPlanId(plan.id);
    setMensaje(null);
    setMensajeExito(undefined);
    setOrigenEdicion(origen);
    setVista('editar');
  }

  function abrirPlan(id: number) {
    setMensaje(null);
    setMensajeExito(undefined);
    setPlanId(id);
    setVista('detalle');
  }

  function crearPlan() {
    setMensaje(null);
    setMensajeExito(undefined);
    setAlumnoDestinoId(undefined);
    setVista('crear');
  }

  function eliminarPlan() {
    volverAlHistorial();
    setMensaje('El plan fue eliminado correctamente');
  }

  return (
    <section
      className="grid gap-5"
      aria-label={`Ficha de ${alumnoMostrado.nombre}`}
    >
      {blocker.state === 'blocked' ? (
        <AvisoSalidaPlan
          onSeguirEditando={() => blocker.reset()}
          onSalir={() => blocker.proceed()}
        />
      ) : salidaPendiente ? (
        <AvisoSalidaPlan
          onSeguirEditando={() => setSalidaPendiente(null)}
          onSalir={() => {
            const accion = salidaPendiente;
            setSalidaPendiente(null);
            accion();
          }}
        />
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => solicitarSalida(onVolver)}
            disabled={guardando}
          >
            <ArrowLeft aria-hidden="true" />
            Volver a mis alumnos
          </Button>
          <h1 className="text-2xl font-bold">{alumnoMostrado.nombre}</h1>
        </div>
      </div>

      {alumnoMostrado.observaciones?.trim() && (
        <div className="grid min-w-0 gap-1">
          <h2 className="text-xs font-semibold tracking-wide text-muted uppercase">
            Observaciones
          </h2>
          <AlumnoObservaciones
            key={alumnoMostrado.id}
            observaciones={alumnoMostrado.observaciones}
            variant="inline"
            lines={3}
            nombreAlumno={alumnoMostrado.nombre}
            className="text-sm text-muted"
          />
        </div>
      )}

      {!alumnoMostrado.activo && (
        <p className="flex items-center gap-2 text-sm text-amber-300">
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          Alumno inactivo: no se puede crear un plan nuevo.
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
            onClick={() => {
              if (id === tab) return;
              if (id !== 'plan') setAlumnoDestinoId(undefined);
              solicitarSalida(() => setTab(id));
            }}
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
            onGuardado={onPlanRegistrado}
            onSavingChange={setGuardando}
            onUnsavedChange={setHayCambiosPlan}
            onAlumnoSeleccionadoChange={setAlumnoDestinoId}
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
            onUnsavedChange={setHayCambiosPlan}
          />
        ) : vista === 'detalle' && planId !== undefined ? (
          <PlanDetalleSection
            planId={planId}
            onVolver={volverAlHistorial}
            onModificar={
              puedeEditar ? (plan) => abrirEdicion(plan, 'detalle') : undefined
            }
            onEliminado={eliminarPlan}
            mensajeExito={mensajeExito}
          />
        ) : (
          <>
            {mensaje && (
              <Alert>
                <CircleCheck aria-hidden="true" className="text-lime-accent" />
                <AlertDescription>{mensaje}</AlertDescription>
              </Alert>
            )}
            <PlanVigenteSection
              alumnoId={alumno.id}
              onModificar={
                puedeEditar
                  ? (plan) => abrirEdicion(plan, 'vigente')
                  : undefined
              }
              onEliminado={eliminarPlan}
            />
            {/* RN-10 prohíbe crear un plan nuevo para un alumno inactivo. */}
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
        <SeguimientoAlumno key={alumno.id} alumnoId={alumno.id} />
      )}
    </section>
  );
}
