import { Table } from '../../../components/ui/Table';
import type { SerieRealizada } from '../types';

export function SeriesRealizadasTable({
  series,
  caption,
}: {
  series: SerieRealizada[];
  caption: string;
}) {
  return (
    <Table
      caption={caption}
      headers={['Serie', 'Cantidad', 'Peso']}
      rows={series.map(({ cantidad, peso }, index) => ({
        id: index + 1,
        cells: [index + 1, cantidad, peso === null ? '—' : `${peso} kg`],
      }))}
      empty="No hay series registradas."
    />
  );
}
