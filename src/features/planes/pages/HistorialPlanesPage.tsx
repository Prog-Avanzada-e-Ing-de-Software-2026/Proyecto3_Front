import { Link, useLocation, useParams } from 'react-router';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { PlanHistorialCard } from '../components/PlanHistorialCard';
import { usePlanes } from '../hooks/usePlanes';

interface EstadoDeNavegacion {
  alumno?: { id: number; nombre: string };
}

export function HistorialPlanesPage() {
  const { alumnoId } = useParams();
  const location = useLocation();
  const esProfesor = alumnoId !== undefined;
  const id = esProfesor ? Number(alumnoId) : undefined;
  const idValido = id === undefined || (Number.isInteger(id) && id > 0);
  const estado = location.state as EstadoDeNavegacion | null;
  const volver = esProfesor ? '/mis-alumnos' : '/';
  const volverEtiqueta = esProfesor
    ? 'Volver a mis alumnos'
    : 'Volver a Inicio';
  const { page, limit, goToPage, changeLimit } = usePagination(10);
  const { data, isLoading, isError, error, refetch } = usePlanes({
    page,
    limit,
    alumnoId: id,
  });

  const nombreAlumno =
    estado?.alumno?.nombre ?? data?.items[0]?.alumno.nombre ?? undefined;
  const titulo = esProfesor
    ? nombreAlumno
      ? `Historial de ${nombreAlumno}`
      : 'Historial de planes'
    : 'Mi historial';

  if (!idValido) {
    return (
      <EmptyState
        title="Historial no disponible"
        description="La dirección no corresponde a un alumno válido."
        action={
          <Button asChild variant="outline">
            <Link to={volver}>{volverEtiqueta}</Link>
          </Button>
        }
      />
    );
  }

  if (isLoading) {
    return <output className="block">Cargando historial…</output>;
  }

  if (isError) {
    const noDisponible =
      error instanceof ApiError &&
      (error.status === 403 || error.status === 404);

    if (noDisponible) {
      return (
        <EmptyState
          title="Historial no disponible"
          description="El alumno no existe o no tenés acceso a su historial."
          action={
            <Button asChild variant="outline">
              <Link to={volver}>{volverEtiqueta}</Link>
            </Button>
          }
        />
      );
    }

    return (
      <Alert variant="destructive">
        <AlertTitle>No se pudo cargar el historial</AlertTitle>
        <AlertDescription className="grid gap-2">
          <span>
            {error instanceof Error
              ? error.message
              : 'Volvé a intentar en unos segundos.'}
          </span>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Reintentar
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link to={volver}>{volverEtiqueta}</Link>
          </Button>
          <h1 className="text-2xl font-bold">{titulo}</h1>
        </div>
      </div>

      {data && data.items.length === 0 && (
        <EmptyState
          title="Sin planes"
          description={
            esProfesor
              ? 'El alumno todavía no tiene planes registrados.'
              : 'Todavía no tenés planes registrados.'
          }
        />
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((plan) => (
              <PlanHistorialCard
                key={plan.id}
                plan={plan}
                volverA={esProfesor ? `/historial/${id}` : '/historial'}
              />
            ))}
          </div>
          <div className="mt-5">
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onPageChange={goToPage}
              pageSize={{
                limit,
                options: [10, 20, 50],
                onLimitChange: changeLimit,
              }}
            />
          </div>
        </>
      )}
    </>
  );
}
