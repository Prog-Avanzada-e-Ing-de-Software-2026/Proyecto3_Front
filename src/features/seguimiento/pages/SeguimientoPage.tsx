import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { usePerfilAlumno } from '../../alumnos';
import { useAuth } from '../../auth/hooks/useAuth';
import { SeguimientoAlumno } from '../components/SeguimientoAlumno';
import { SeguimientoError } from '../components/SeguimientoError';

export function SeguimientoPage() {
  const { user } = useAuth();
  const perfil = usePerfilAlumno(user?.id);
  return (
    <div className="mx-auto grid w-full max-w-4xl min-w-0 gap-5">
      <h1 className="text-2xl font-bold">Seguimiento</h1>
      {perfil.isPending && <LoadingCard message="Cargando perfil…" />}
      {perfil.isError && (
        <SeguimientoError
          error={perfil.error}
          onRetry={() => void perfil.refetch()}
        />
      )}
      {perfil.isSuccess && (
        <SeguimientoAlumno key={perfil.data.id} alumnoId={perfil.data.id} />
      )}
    </div>
  );
}
