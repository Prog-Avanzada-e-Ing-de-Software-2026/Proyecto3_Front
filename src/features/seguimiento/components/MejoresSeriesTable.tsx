import { Table } from '../../../components/ui/Table';
import {
  formatDiaCalendarioArgentina,
  formatFechaArgentina,
} from '../../../lib/formatFechaArgentina';
import type { Agrupamiento, Evolucion } from '../types';

const rotulosIntervalo = { semana: 'Semana', mes: 'Mes' };

export function MejoresSeriesTable({
  agruparPor = 'ninguno',
  mejoresSeries,
  unidad,
  titulo,
}: {
  agruparPor?: Agrupamiento;
  mejoresSeries: Evolucion['series'];
  unidad: string;
  titulo: string;
}) {
  return (
    <Table
      caption={titulo}
      headers={['Fecha', 'Cantidad', 'Peso']}
      rows={mejoresSeries.map((mejorSerie, i) => ({
        id: i,
        cells: [
          <>
            <span>{formatFechaArgentina(mejorSerie.fecha)}</span>
            {agruparPor !== 'ninguno' && mejorSerie.intervalo && (
              <span className="mt-1 block text-xs leading-relaxed text-muted">
                {rotulosIntervalo[agruparPor]} ·{' '}
                {formatDiaCalendarioArgentina(mejorSerie.intervalo.desde)} al{' '}
                {formatDiaCalendarioArgentina(mejorSerie.intervalo.hasta)}
              </span>
            )}
          </>,
          `${mejorSerie.cantidad} ${unidad}`,
          mejorSerie.peso === null
            ? 'Sin peso registrado'
            : `${mejorSerie.peso} kg`,
        ],
      }))}
    />
  );
}
