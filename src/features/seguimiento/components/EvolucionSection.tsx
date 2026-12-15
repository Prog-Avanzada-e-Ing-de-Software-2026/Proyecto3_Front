import { ChartNoAxesCombined } from 'lucide-react';
import { useState } from 'react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { EmptyState } from '../../../components/ui/EmptyState';
import type { Ejercicio } from '../../ejercicios';
import { useEvolucion } from '../hooks/useEvolucion';
import {
  formatDiaCalendarioArgentina,
  formatFechaArgentina,
} from '../../../lib/formatFechaArgentina';
import { PeriodoForm, getPeriodoSeguimientoInicial } from './PeriodoForm';
import { SeguimientoError } from './SeguimientoError';
import { ListaGrafico } from './ListaGrafico';
import { MejoresSeriesTable } from './MejoresSeriesTable';
import { ExtremosResumen } from './ExtremosResumen';

export function EvolucionSection({
  alumnoId,
  ejercicio,
}: {
  alumnoId: number;
  ejercicio: Ejercicio;
}) {
  const [periodo, setPeriodo] = useState(() => getPeriodoSeguimientoInicial(6));
  const [medidaElegida, setMedida] = useState<'cantidad' | 'peso'>();
  const consulta = useEvolucion(alumnoId, ejercicio.id, periodo);
  const { data, isSuccess } = consulta;
  const medida =
    medidaElegida ??
    (data?.series.some(({ peso }) => peso !== null && peso > 0)
      ? 'peso'
      : 'cantidad');
  const unidad = medida === 'peso' ? 'kg' : ejercicio.unidad;
  return (
    <section
      className="grid min-w-0 gap-4"
      aria-label="Evolución por ejercicio"
    >
      <PeriodoForm periodo={periodo} onChange={setPeriodo} />
      {consulta.isPending && <LoadingCard message="Cargando evolución…" />}
      {consulta.isError && (
        <SeguimientoError
          ejercicio
          error={consulta.error}
          onRetry={() => void consulta.refetch()}
        />
      )}
      {isSuccess &&
        (data.series.length === 0 ? (
          <EmptyState
            icon={ChartNoAxesCombined}
            title="Sin registros en el período"
          />
        ) : (
          <>
            <ExtremosResumen evolucion={data} unidad={ejercicio.unidad} />
            <ListaGrafico
              chart={{
                kind: 'line',
                title: `Evolución de ${medida} (${unidad})`,
                unit: unidad,
                data: data.series.map((mejorSerie) => ({
                  label: formatFechaArgentina(mejorSerie.fecha),
                  value: mejorSerie[medida],
                  tooltipLabel:
                    mejorSerie.intervalo &&
                    `${formatFechaArgentina(mejorSerie.fecha)} · Del ${formatDiaCalendarioArgentina(mejorSerie.intervalo.desde)} al ${formatDiaCalendarioArgentina(mejorSerie.intervalo.hasta)}`,
                })),
              }}
              controles={
                <label className="flex flex-wrap items-center gap-2 text-sm">
                  Medida
                  <select
                    className="min-h-11 rounded-xl border border-line bg-surface px-3"
                    value={medida}
                    onChange={(e) => setMedida(e.target.value as typeof medida)}
                  >
                    <option value="cantidad">
                      Cantidad ({ejercicio.unidad})
                    </option>
                    <option value="peso">Peso (kg)</option>
                  </select>
                </label>
              }
            >
              <MejoresSeriesTable
                agruparPor={periodo.agruparPor}
                titulo="Mejores series del período"
                mejoresSeries={data.series}
                unidad={ejercicio.unidad}
              />
            </ListaGrafico>
          </>
        ))}
    </section>
  );
}
