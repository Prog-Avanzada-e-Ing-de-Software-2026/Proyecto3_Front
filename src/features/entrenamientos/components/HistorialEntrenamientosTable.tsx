import { Eye } from 'lucide-react';
import { useState } from 'react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { RangoFechasForm } from '../../../components/forms/RangoFechasForm';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Table } from '../../../components/ui/Table';
import { ApiError } from '../../../lib/apiError';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import { useHistorialEntrenamientos } from '../hooks/useHistorialEntrenamientos';
import type { RangoFechas } from '../../../lib/rango-fechas.schema';
import { EntrenamientoDetalleDialog } from './EntrenamientoDetalleDialog';

export function HistorialEntrenamientosTable({
  alumnoId,
}: {
  alumnoId: number;
}) {
  // Un cambio de titular reinicia filtros, paginación y detalle.
  return <HistorialEntrenamientos key={alumnoId} alumnoId={alumnoId} />;
}

function HistorialEntrenamientos({ alumnoId }: { alumnoId: number }) {
  const [rango, setRango] = useState<RangoFechas>({});
  const [entrenamientoId, setEntrenamientoId] = useState<number | null>(null);
  const { page, limit, goToPage, changeLimit, resetPagination } =
    usePagination();
  const historial = useHistorialEntrenamientos(alumnoId, {
    page,
    limit,
    ...rango,
  });
  const isForbidden =
    historial.error instanceof ApiError && historial.error.status === 403;
  const data = historial.isError ? undefined : historial.data;

  return (
    <Card className="min-w-0 gap-4 p-3 sm:p-5">
      <h2 className="text-lg font-semibold">Entrenamientos</h2>
      <RangoFechasForm
        onApply={(nextRango) => {
          setRango(nextRango);
          resetPagination();
        }}
      />
      {historial.isPending && (
        <LoadingCard message="Cargando entrenamientos…" />
      )}
      {historial.isError && (
        <QueryFailure
          message={
            isForbidden
              ? 'No tenés acceso a este historial.'
              : 'No se pudieron cargar los entrenamientos.'
          }
          onRetry={isForbidden ? undefined : () => void historial.refetch()}
        />
      )}
      {data && (
        <>
          <Table
            caption="Historial de entrenamientos"
            headers={['Fecha', 'Plan', 'Acción']}
            className="[&_td]:px-2 sm:[&_td]:px-4 [&_th]:px-2 sm:[&_th]:px-4"
            empty={
              rango.fechaDesde || rango.fechaHasta
                ? 'No hay entrenamientos en ese rango.'
                : 'Todavía no hay entrenamientos registrados.'
            }
            rows={data.items.map(({ id, fecha, plan }) => ({
              id,
              cells: [
                formatFechaArgentina(fecha),
                `Plan ${plan.numeroPlan}`,
                <Button
                  key="detalle"
                  size="sm"
                  variant="outline"
                  onClick={() => setEntrenamientoId(id)}
                >
                  <Eye aria-hidden="true" />
                  Ver detalle
                </Button>,
              ],
            }))}
          />
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={goToPage}
            disabled={historial.isFetching}
            pageSize={{ limit, onLimitChange: changeLimit }}
          />
        </>
      )}
      {entrenamientoId !== null && !historial.isError && (
        <EntrenamientoDetalleDialog
          entrenamientoId={entrenamientoId}
          onClose={() => setEntrenamientoId(null)}
        />
      )}
    </Card>
  );
}
