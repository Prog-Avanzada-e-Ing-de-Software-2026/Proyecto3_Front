import type { ComponentProps, Key, ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface TableRow {
  id: Key;
  cells: readonly ReactNode[];
}

interface TableProps extends Omit<ComponentProps<'table'>, 'children'> {
  headers: readonly ReactNode[];
  rows: readonly TableRow[];
  caption?: string;
  empty?: ReactNode;
  footer?: ReactNode;
}

/**
 * Tabla semántica de shadcn/ui con encabezados y filas por props.
 * Ordená las celdas como los encabezados y usá un ID estable para cada fila.
 * El caption le da un nombre accesible a la tabla.
 * Pasá filas <tr> en footer. Usá colSpan si una etiqueta ocupa varias columnas.
 *
 * @example
 * <Table caption="Alumnos" headers={['Nombre', 'Estado', 'Acciones']}
 *   rows={alumnos.map((alumno) => ({
 *     id: alumno.id,
 *     cells: [alumno.nombre, <Badge key="estado">{alumno.estado}</Badge>,
 *       <Button key="editar" variant="ghost" onClick={() => editAlumno(alumno.id)}>Editar</Button>],
 *   }))}
 *   empty={<EmptyState title="Sin alumnos" />}
 * />
 *
 * @example
 * <Table caption="Compras" headers={['Producto', 'Cantidad', 'Importe']}
 *   rows={filas}
 *   footer={
 *     <tr>
 *       <th scope="row" colSpan={2}>Total</th>
 *       <td>{total}</td>
 *     </tr>
 *   }
 * />
 */
export function Table({
  headers,
  rows,
  caption,
  empty = 'No hay resultados.',
  footer,
  className,
  ...props
}: TableProps) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto rounded-xl border border-line"
    >
      <table
        data-slot="table"
        className={cn(
          'w-full border-collapse text-start text-sm text-cream',
          className,
        )}
        {...props}
      >
        {caption && (
          <caption data-slot="table-caption" className="sr-only">
            {caption}
          </caption>
        )}
        <thead
          data-slot="table-header"
          className="border-b border-line bg-surface"
        >
          <tr>
            {headers.map((header, column) => (
              <th
                key={column}
                scope="col"
                data-slot="table-head"
                className="px-4 py-3 text-start font-semibold"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody data-slot="table-body" className="divide-y divide-line">
          {rows.map(({ id, cells }) => (
            <tr
              key={id}
              data-slot="table-row"
              className="transition-colors focus-within:bg-surface/70 hover:bg-surface/70"
            >
              {/* Cada encabezado define una columna, incluso si la celda está vacía. */}
              {headers.map((_, column) => (
                <td
                  key={column}
                  data-slot="table-cell"
                  className="px-4 py-3 align-middle"
                >
                  {cells[column]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr data-slot="table-row">
              <td
                data-slot="table-cell"
                colSpan={Math.max(headers.length, 1)}
                className="px-4 py-6 text-center text-muted"
              >
                {empty}
              </td>
            </tr>
          )}
        </tbody>
        {footer ? (
          <tfoot
            data-slot="table-footer"
            className="border-t border-line bg-surface font-medium [&_:is(th,td)]:px-4 [&_:is(th,td)]:py-3 [&_th]:text-start"
          >
            {footer}
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
