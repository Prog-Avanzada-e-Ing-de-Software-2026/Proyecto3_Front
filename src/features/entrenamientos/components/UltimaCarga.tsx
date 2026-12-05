import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { ApiError } from '../../../lib/apiError';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import { useUltimaCarga } from '../hooks/useUltimaCarga';
import { SeriesRealizadasTable } from './SeriesRealizadasTable';

interface UltimaCargaProps {
  ejercicioId: number;
  nombreEjercicio: string;
}

export function UltimaCarga({
  ejercicioId,
  nombreEjercicio,
}: UltimaCargaProps) {
  const carga = useUltimaCarga(ejercicioId);
  if (carga.isError) {
    const status =
      carga.error instanceof ApiError ? carga.error.status : undefined;
    if (status === 403)
      return <QueryFailure message="No tenés acceso a esta consulta." />;
    if (status === 404)
      return <QueryFailure message="Este ejercicio ya no está disponible." />;
    return (
      <QueryFailure
        message="No se pudo consultar la última carga."
        onRetry={() => void carga.refetch()}
      />
    );
  }
  if (carga.isPending)
    return <LoadingCard message="Consultando la última carga…" />;
  if (!carga.data.ultimaCarga)
    return (
      <p className="text-sm text-muted">
        Todavía no realizaste este ejercicio.
      </p>
    );

  const { fecha, series } = carga.data.ultimaCarga;
  return (
    <>
      <p className="text-sm text-muted">{formatFechaArgentina(fecha)}</p>
      <SeriesRealizadasTable
        series={series}
        caption={`Última carga de ${nombreEjercicio}`}
      />
    </>
  );
}
