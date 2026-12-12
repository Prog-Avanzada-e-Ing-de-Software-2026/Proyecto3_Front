import { Table } from '../../../components/ui/Table';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import type { MejorSerie } from '../types';
export function MejoresSeriesTable({
  mejoresSeries,
  unidad,
  titulo,
}: {
  mejoresSeries: MejorSerie[];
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
          formatFechaArgentina(mejorSerie.fecha),
          `${mejorSerie.cantidad} ${unidad}`,
          mejorSerie.peso === null
            ? 'Sin peso registrado'
            : `${mejorSerie.peso} kg`,
        ],
      }))}
    />
  );
}
