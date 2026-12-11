import { Table } from '../../../components/ui/Table';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import type { Marca } from '../types';
export function MarcasTable({
  marcas,
  unidad,
  titulo,
}: {
  marcas: Marca[];
  unidad: string;
  titulo: string;
}) {
  return (
    <Table
      caption={titulo}
      headers={['Fecha', 'Cantidad', 'Peso']}
      rows={marcas.map((marca, i) => ({
        id: i,
        cells: [
          formatFechaArgentina(marca.fecha),
          `${marca.cantidad} ${unidad}`,
          marca.peso === null ? 'Sin peso registrado' : `${marca.peso} kg`,
        ],
      }))}
    />
  );
}
