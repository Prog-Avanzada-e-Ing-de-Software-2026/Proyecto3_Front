import { useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Field, FieldLabel } from '../../../components/ui/forms/Field';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import { AlumnoFicha } from '../components/AlumnoFicha';
import { AlumnoRows } from '../components/AlumnoRows';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import type { AlumnoAsignado } from '../types';

export function MisAlumnosPage() {
  const [nombre, setNombre] = useState('');
  const [incluirInactivos, setIncluirInactivos] = useState(false);
  const [alumnoSeleccionado, setAlumnoSeleccionado] =
    useState<AlumnoAsignado | null>(null);
  const { page, limit, goToPage, changeLimit } = usePagination(10);
  const { data, isLoading, isError, error, refetch } = useAlumnosAsignados({
    nombre,
    incluirInactivos,
    page,
    limit,
  });

  function buscar(valor: string) {
    setNombre(valor);
    goToPage(1);
  }

  function cambiarInactivos(valor: boolean) {
    setIncluirInactivos(valor);
    goToPage(1);
  }

  if (alumnoSeleccionado) {
    return (
      <AlumnoFicha
        alumno={alumnoSeleccionado}
        onVolver={() => setAlumnoSeleccionado(null)}
      />
    );
  }

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Mis alumnos</h1>
      <Field className="mb-5 max-w-md">
        <FieldLabel htmlFor="alumnos-busqueda">Buscar por nombre</FieldLabel>
        <Input
          id="alumnos-busqueda"
          type="search"
          value={nombre}
          onChange={(event) => buscar(event.target.value)}
          placeholder="Escribí un nombre"
        />
      </Field>

      <Field className="mb-5 flex items-center gap-2">
        <input
          id="alumnos-inactivos"
          type="checkbox"
          className="size-4 accent-lime-accent"
          checked={incluirInactivos}
          onChange={(event) => cambiarInactivos(event.target.checked)}
        />
        <FieldLabel htmlFor="alumnos-inactivos" className="mb-0">
          Mostrar inactivos
        </FieldLabel>
      </Field>

      {isLoading && <output className="block">Buscando alumnos…</output>}

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>No se pudieron cargar los alumnos</AlertTitle>
          <AlertDescription className="grid gap-2">
            <span>
              {error instanceof Error
                ? error.message
                : 'Volvé a intentar en unos segundos.'}
            </span>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && data && data.items.length === 0 && (
        <EmptyState
          title="Sin alumnos"
          description={
            nombre.trim()
              ? 'No encontramos alumnos con ese nombre.'
              : 'Todavía no tenés alumnos asignados.'
          }
          action={
            nombre.trim() ? (
              <Button variant="outline" onClick={() => buscar('')}>
                Limpiar búsqueda
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <>
          <AlumnoRows alumnos={data.items} onAbrir={setAlumnoSeleccionado} />
          <div className="mt-5">
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onPageChange={goToPage}
              pageSize={{
                limit,
                options: [10, 20, 50],
                onLimitChange: changeLimit,
              }}
            />
          </div>
        </>
      )}
    </>
  );
}
