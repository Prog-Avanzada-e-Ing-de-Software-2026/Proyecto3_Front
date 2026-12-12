import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { ApiError } from '../../../lib/apiError';

export function SeguimientoError({
  error,
  onRetry,
  ejercicio = false,
}: {
  error: Error;
  onRetry: () => void;
  ejercicio?: boolean;
}) {
  if (error instanceof ApiError) {
    if (error.status === 401)
      return <QueryFailure message="La sesión venció." />;
    if (error.status === 403)
      return <QueryFailure message="No tenés acceso a este seguimiento." />;
    if (error.status === 404 && ejercicio)
      return <QueryFailure message="El ejercicio ya no está disponible." />;
    if (error.status === 400) return <QueryFailure message={error.message} />;
  }
  return (
    <QueryFailure
      message="No se pudo cargar el seguimiento."
      onRetry={onRetry}
    />
  );
}
