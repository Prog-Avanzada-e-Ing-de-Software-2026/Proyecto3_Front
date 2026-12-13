import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { Table } from '../../../components/ui/Table';
import { EmptyState } from '../../../components/ui/EmptyState';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import { useAsistencias } from '../hooks/useAsistencias';
import { PeriodoForm, getPeriodoSeguimientoInicial } from './PeriodoForm';
import { SeguimientoError } from './SeguimientoError';
import { ListaGrafico } from './ListaGrafico';

function fechasList(fechas: string[]) {
  return (
    <ul
      aria-label="Fechas de asistencia"
      className="divide-y divide-line rounded-xl border border-line px-4"
    >
      {fechas.map((fecha, i) => (
        <li key={i} className="py-2">
          <time dateTime={fecha}>{formatFechaArgentina(fecha)}</time>
        </li>
      ))}
    </ul>
  );
}
function formatDia(dia: string) {
  return dia.split('-').reverse().join('/');
}

function formatIntervalo(desde: string, hasta: string) {
  return `${formatDia(desde).slice(0, 5)} – ${formatDia(hasta).slice(0, 5)}`;
}

export function AsistenciasSection({ alumnoId }: { alumnoId: number }) {
  const [periodo, setPeriodo] = useState(() => getPeriodoSeguimientoInicial(1));
  const consulta = useAsistencias(alumnoId, periodo);
  const { data, isSuccess } = consulta;
  const intervalos =
    periodo.agruparPor === 'ninguno' ? undefined : data?.agrupacion;
  return (
    <section
      className="grid min-w-0 gap-4"
      aria-label="Historial de asistencias"
    >
      <h2 className="text-xl font-semibold">Historial de asistencias</h2>
      <PeriodoForm periodo={periodo} onChange={setPeriodo} />
      {consulta.isPending && <LoadingCard message="Cargando asistencias…" />}
      {consulta.isError && (
        <SeguimientoError
          error={consulta.error}
          onRetry={() => void consulta.refetch()}
        />
      )}
      {isSuccess && (
        <>
          {!data.fechas.length && (
            <EmptyState
              icon={CalendarDays}
              title="Sin entrenamientos en el período"
            />
          )}
          {intervalos && (
            <ListaGrafico
              chart={{
                kind: 'bar',
                title: 'Entrenamientos por ' + periodo.agruparPor,
                unit: 'Entrenamientos',
                data: intervalos.map((i) => ({
                  label: formatIntervalo(i.desde, i.hasta),
                  value: i.cantidad,
                  tooltipLabel: `Del ${formatDia(i.desde)} al ${formatDia(i.hasta)}`,
                })),
              }}
            >
              <Table
                caption="Entrenamientos por intervalo"
                headers={['Desde', 'Hasta', 'Entrenamientos']}
                rows={intervalos.map((i) => ({
                  id: i.desde,
                  cells: [formatDia(i.desde), formatDia(i.hasta), i.cantidad],
                }))}
              />
            </ListaGrafico>
          )}
          {data.fechas.length > 0 &&
            (intervalos ? (
              <details>
                <summary className="cursor-pointer py-2 font-medium">
                  Ver fechas de asistencia
                </summary>
                {fechasList(data.fechas)}
              </details>
            ) : (
              fechasList(data.fechas)
            ))}
        </>
      )}
    </section>
  );
}
