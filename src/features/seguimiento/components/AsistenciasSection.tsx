import { CalendarDays, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useAsistencias } from '../hooks/useAsistencias';
import { AsistenciasAgrupadasList } from './AsistenciasAgrupadasList';
import { AsistenciasList } from './AsistenciasList';
import { AsistenciasResumen } from './AsistenciasResumen';
import { PeriodoForm, getPeriodoSeguimientoInicial } from './PeriodoForm';
import { SeguimientoError } from './SeguimientoError';
import { ListaGrafico } from './ListaGrafico';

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
  const agrupamiento =
    periodo.agruparPor === 'ninguno' ? undefined : periodo.agruparPor;
  const intervalos = agrupamiento ? data?.agrupacion : undefined;

  return (
    <section
      className="grid min-w-0 gap-4"
      aria-label="Historial de asistencias"
    >
      <h2 className="text-xl font-semibold">Historial de asistencias</h2>
      <div className="rounded-xl border border-line bg-surface p-3 sm:p-4">
        <PeriodoForm periodo={periodo} onChange={setPeriodo} />
      </div>
      {consulta.isPending && <LoadingCard message="Cargando asistencias…" />}
      {consulta.isError && (
        <SeguimientoError
          error={consulta.error}
          onRetry={() => void consulta.refetch()}
        />
      )}
      {isSuccess && (
        <>
          <AsistenciasResumen periodo={periodo} total={data.fechas.length} />
          {!data.fechas.length && (
            <EmptyState
              icon={CalendarDays}
              title="Sin entrenamientos en el período"
            />
          )}
          {agrupamiento && intervalos && (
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
              <AsistenciasAgrupadasList
                agrupamiento={agrupamiento}
                intervalos={intervalos}
              />
            </ListaGrafico>
          )}
          {data.fechas.length > 0 &&
            (agrupamiento && intervalos ? (
              <details className="group rounded-xl border border-line bg-surface">
                <summary className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent sm:px-4">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-5 shrink-0 text-lime-accent"
                  />
                  Ver fechas de asistencia ({data.fechas.length})
                  <ChevronDown
                    aria-hidden="true"
                    className="ml-auto size-5 shrink-0 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  />
                </summary>
                <div className="border-t border-line">
                  <AsistenciasList fechas={data.fechas} />
                </div>
              </details>
            ) : (
              <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <AsistenciasList fechas={data.fechas} />
              </div>
            ))}
        </>
      )}
    </section>
  );
}
