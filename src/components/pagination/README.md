# Paginación compartida

`usePagination.ts` maneja los parámetros de consulta. `Pagination.tsx` muestra los controles. `pagination.types.ts` define `PaginationParams` para la solicitud y `Page<T>` para la respuesta, donde `T` es el tipo de cada fila.

## Uso desde una pantalla

Este ejemplo parte de `src/features/alumnos/pages/`. `useAlumnos` representa el hook de la feature que entrega el resultado paginado.

```tsx
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import { useAlumnos } from '../hooks/useAlumnos';

function AlumnosPage() {
  const { page, limit, goToPage, changeLimit } = usePagination();
  const { data, isPending, isError, isFetching } = useAlumnos({ page, limit });

  if (isPending) return <p>Cargando alumnos…</p>;
  if (isError) return <p>No se pudieron cargar los alumnos.</p>;
  if (!data.items.length) return <p>No hay alumnos para mostrar.</p>;

  return (
    <>
      <ul>
        {data.items.map((alumno) => (
          <li key={alumno.id}>{alumno.nombre}</li>
        ))}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onPageChange={goToPage}
        disabled={isFetching}
        pageSize={{
          limit: data.limit,
          options: [10, 25, 50, 100],
          onLimitChange: changeLimit,
        }}
      />
    </>
  );
}
```

El hook de la feature incluye `page`, `limit` y sus filtros en la clave de TanStack Query y envía esos valores al service. Desde `src/features/alumnos/api/`, el service puede importar `Page<T>` y `PaginationParams` con `import type { Page, PaginationParams } from '../../../components/pagination/pagination.types'`.

El estado arranca en página 1 con 10 filas. `usePagination(25)` permite elegir otro límite inicial. `goToPage` cambia la página. `changeLimit` vuelve a la primera cuando cambia el tamaño. Al aplicar un filtro nuevo, llamá a `resetPagination()` para volver a la primera conservando el límite. Incluí el límite que mostrás entre las opciones si habilitás `pageSize`. La pantalla controla los estados de carga, error y vacío.
