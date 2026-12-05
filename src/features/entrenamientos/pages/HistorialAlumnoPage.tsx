import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { ApiError } from '../../../lib/apiError';
import { usePerfilAlumno } from '../../alumnos';
import { useAuth } from '../../auth/hooks/useAuth';
import { HistorialEntrenamientosTable } from '../components/HistorialEntrenamientosTable';
import { UltimaCargaSection } from '../components/UltimaCargaSection';

export function HistorialAlumnoPage() {
  const { user } = useAuth();
  const perfil = usePerfilAlumno(user?.id);
  const isForbidden =
    perfil.error instanceof ApiError && perfil.error.status === 403;

  return (
    <div className="mx-auto grid max-w-4xl gap-5">
      <h1 className="text-2xl font-bold">Historial</h1>
      <UltimaCargaSection />
      {perfil.isPending && <LoadingCard message="Cargando perfil…" />}
      {perfil.isError && (
        <QueryFailure
          message={
            isForbidden
              ? 'No tenés acceso a este historial.'
              : 'No se pudo cargar tu perfil.'
          }
          onRetry={isForbidden ? undefined : () => void perfil.refetch()}
        />
      )}
      {perfil.isSuccess && (
        <HistorialEntrenamientosTable alumnoId={perfil.data.id} />
      )}
    </div>
  );
}
