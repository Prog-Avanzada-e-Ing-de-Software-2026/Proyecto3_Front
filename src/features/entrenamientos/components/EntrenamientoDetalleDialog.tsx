import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Dialog } from '../../../components/ui/dialogs/Dialog';
import { ApiError } from '../../../lib/apiError';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import { FotoEjercicio } from '../../ejercicios';
import { useEntrenamiento } from '../hooks/useEntrenamiento';
import { SeriesRealizadasTable } from './SeriesRealizadasTable';

export function EntrenamientoDetalleDialog({
  entrenamientoId,
  onClose,
}: {
  entrenamientoId: number;
  onClose: () => void;
}) {
  const detalle = useEntrenamiento(entrenamientoId);

  function renderDetalle() {
    if (detalle.isError) {
      const status =
        detalle.error instanceof ApiError ? detalle.error.status : undefined;
      if (status === 403)
        return <QueryFailure message="No tenés acceso a este entrenamiento." />;
      if (status === 404)
        return (
          <QueryFailure message="Este entrenamiento ya no está disponible." />
        );
      return (
        <QueryFailure
          message="No se pudo cargar el entrenamiento."
          onRetry={() => void detalle.refetch()}
        />
      );
    }
    if (!detalle.data || detalle.isFetching) {
      return <LoadingCard message="Cargando el entrenamiento…" />;
    }

    const { fecha, plan, ejercicios, comentario } = detalle.data;
    return (
      <div className="grid gap-4">
        <p className="text-sm text-muted">
          {formatFechaArgentina(fecha)} · Plan {plan.numeroPlan}
        </p>
        {ejercicios.map((ejercicio, index) => (
          <section key={index} className="grid gap-2">
            <h3 className="font-semibold">{ejercicio.nombre}</h3>
            <p className="text-sm text-muted">{ejercicio.categoria}</p>
            <FotoEjercicio foto={ejercicio.foto} nombre={ejercicio.nombre} />
            <SeriesRealizadasTable
              series={ejercicio.series}
              caption={`Series de ${ejercicio.nombre}`}
            />
          </section>
        ))}
        <section>
          <h3 className="font-semibold">Comentario</h3>
          <p className="break-words whitespace-pre-wrap text-muted">
            {comentario || 'Sin comentario.'}
          </p>
        </section>
      </div>
    );
  }

  return (
    <Dialog title="Detalle del entrenamiento" onClose={onClose}>
      {renderDetalle()}
    </Dialog>
  );
}
