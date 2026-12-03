import { Link, useLocation, useParams } from 'react-router';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useCan } from '../../auth/hooks/useCan';
import { PlanBuilderForm } from '../components/PlanBuilderForm';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import type { AlumnoAsignado } from '../types';

interface EstadoDeNavegacion {
  alumno?: AlumnoAsignado;
}

export function PlanBuilderPage() {
  const { alumnoId } = useParams();
  const location = useLocation();
  const puedeCrear = useCan('plan:crear');
  const id = Number(alumnoId);
  const idValido = Number.isInteger(id) && id > 0;
  const estado = location.state as EstadoDeNavegacion | null;
  const alumnoDelEstado = estado?.alumno?.id === id ? estado.alumno : undefined;
  const lista = useAlumnosAsignados(
    { page: 1, limit: 100 },
    { enabled: idValido && alumnoDelEstado === undefined },
  );

  if (!puedeCrear) {
    return (
      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-6">
        <h1 className="text-xl font-bold">Acceso no disponible</h1>
        <p className="text-muted">
          Tu sesión no tiene el permiso necesario para registrar planes.
        </p>
        <Link className="text-lime-accent underline" to="/">
          Volver a Inicio
        </Link>
      </div>
    );
  }

  if (!idValido) {
    return (
      <EmptyState
        title="Alumno no disponible"
        description="La dirección no corresponde a un alumno válido."
        action={
          <Button asChild variant="outline">
            <Link to="/mis-alumnos">Volver a mis alumnos</Link>
          </Button>
        }
      />
    );
  }

  if (!alumnoDelEstado && lista.isLoading) {
    return <output className="block">Buscando el alumno…</output>;
  }

  if (!alumnoDelEstado && lista.isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>No se pudo comprobar el alumno</AlertTitle>
        <AlertDescription className="grid gap-2">
          <span>Volvé a intentar en unos segundos.</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void lista.refetch()}
          >
            Reintentar
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const alumno =
    alumnoDelEstado ?? lista.data?.items.find((item) => item.id === id);

  if (!alumno) {
    return (
      <EmptyState
        title="Alumno no disponible"
        description="Ese alumno no está asignado a tu perfil. Elegilo desde el listado."
        action={
          <Button asChild variant="outline">
            <Link to="/mis-alumnos">Volver a mis alumnos</Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">Nuevo plan</h1>
      <p className="mb-6 text-muted">
        Alumno: <span className="text-cream">{alumno.nombre}</span>
      </p>
      <PlanBuilderForm alumno={alumno} />
    </>
  );
}
