import { Link } from 'react-router';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { ApiError } from '../../../lib/apiError';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import { usePerfilAlumno } from '../../alumnos';
import { useAuth } from '../../auth/hooks/useAuth';
import { useCan } from '../../auth/hooks/useCan';
import { usePlanVigente } from '../../planes';
import { RegistroEntrenamientoForm } from '../components/RegistroEntrenamientoForm';
import { useCreateEntrenamiento } from '../hooks/useCreateEntrenamiento';
import type { CrearEntrenamientoRequest } from '../types';

function isAccessError(error: unknown) {
  return (
    error instanceof ApiError && (error.status === 401 || error.status === 403)
  );
}

// Cuando aparece la confirmación, movemos el foco hasta ella para que se pueda
// encontrar por teclado y quede visible aunque el usuario estuviera al pie.
function focusConfirmation(output: HTMLOutputElement | null) {
  output?.focus();
}

function RegistroConPlan({ alumnoId }: { alumnoId: number }) {
  const vigente = usePlanVigente(alumnoId);
  const creation = useCreateEntrenamiento(alumnoId);
  const planError = vigente.error;
  const noPlan =
    planError instanceof ApiError &&
    planError.status === 404 &&
    planError.code === 'PLAN_VIGENTE_NO_ENCONTRADO';

  async function finalize(request: CrearEntrenamientoRequest) {
    try {
      return await creation.mutateAsync(request);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 409 &&
        error.code === 'PLAN_VIGENTE_NO_ENCONTRADO'
      ) {
        await vigente.refetch();
      }
      throw error;
    }
  }

  if (vigente.isPending) return <LoadingCard message="Cargando tu plan…" />;
  const accessDenied = isAccessError(planError);
  const saveDenied = creation.isError && isAccessError(creation.error);
  const plan = vigente.data;

  return (
    <>
      {vigente.isError && (
        <QueryFailure
          message={
            noPlan
              ? 'Necesitás un plan vigente para registrar un entrenamiento.'
              : accessDenied
                ? 'No tenés acceso al registro de entrenamientos.'
                : 'No se pudo cargar tu plan.'
          }
          onRetry={accessDenied ? undefined : () => void vigente.refetch()}
        />
      )}
      {creation.isSuccess && (
        <div className="grid gap-1 rounded-xl border border-line bg-surface p-4">
          <output ref={focusConfirmation} tabIndex={-1} className="grid gap-1">
            <span className="font-semibold">Entrenamiento registrado.</span>
            <span>
              {formatFechaArgentina(creation.data.fecha)} · Plan{' '}
              {creation.data.plan.numeroPlan}
            </span>
          </output>
          <Link className="w-fit text-lime-accent underline" to="/historial">
            Ver historial
          </Link>
        </div>
      )}
      {plan && (
        <RegistroEntrenamientoForm
          plan={plan}
          canFinalize={!vigente.isError && !saveDenied}
          onFinalize={finalize}
        />
      )}
    </>
  );
}

export function RegistrarEntrenamientoPage() {
  const { user } = useAuth();
  const canRegister = useCan('entrenamiento:crear');
  const perfil = usePerfilAlumno(canRegister ? user?.id : undefined);

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-bold">Entrenar</h1>
      {!canRegister ? (
        <QueryFailure message="No tenés permiso para registrar entrenamientos." />
      ) : perfil.isError ? (
        <QueryFailure
          message={
            isAccessError(perfil.error)
              ? 'No tenés acceso al registro de entrenamientos.'
              : 'No se pudo cargar tu perfil.'
          }
          onRetry={
            isAccessError(perfil.error)
              ? undefined
              : () => void perfil.refetch()
          }
        />
      ) : perfil.isPending ? (
        <LoadingCard message="Cargando tu perfil…" />
      ) : (
        <RegistroConPlan alumnoId={perfil.data.id} />
      )}
    </section>
  );
}
