import { Link, useLocation, useParams } from 'react-router';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { PlanDetalle } from '../components/PlanDetalle';
import { usePlanById } from '../hooks/usePlanById';

export function PlanDetallePage() {
  const { planId } = useParams();
  const location = useLocation();
  const volverA =
    (location.state as { from?: string } | null)?.from ?? '/planes';
  const id = Number(planId);
  const valido = Number.isInteger(id) && id > 0;
  const { data, isLoading, isError, error, refetch } = usePlanById(id);

  if (!valido) {
    return (
      <EmptyState
        title="Plan no disponible"
        description="La dirección no corresponde a un plan válido."
        action={
          <Button asChild variant="outline">
            <Link to={volverA}>Volver</Link>
          </Button>
        }
      />
    );
  }

  if (isLoading) {
    return <output className="block">Cargando plan…</output>;
  }

  if (isError) {
    const noDisponible =
      error instanceof ApiError &&
      (error.status === 403 || error.status === 404);

    if (noDisponible) {
      return (
        <EmptyState
          title="Plan no disponible"
          description="El plan no existe o no tenés acceso para verlo."
          action={
            <Button asChild variant="outline">
              <Link to={volverA}>Volver</Link>
            </Button>
          }
        />
      );
    }

    return (
      <Alert variant="destructive">
        <AlertTitle>No se pudo cargar el plan</AlertTitle>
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

  if (!data) return null;

  return (
    <>
      <div className="mb-5">
        <Button asChild variant="ghost" size="sm">
          <Link to={volverA}>Volver</Link>
        </Button>
      </div>
      <PlanDetalle plan={data} />
    </>
  );
}
