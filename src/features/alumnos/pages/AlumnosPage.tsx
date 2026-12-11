import { useEffect, useState } from 'react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Field, FieldLabel } from '../../../components/ui/forms/Field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/forms/Select';
import { ApiError } from '../../../lib/apiError';
import { AlumnosTable } from '../components/AlumnosTable';
import { getAlumnoErrorMessage } from '../components/alumno-errors';
import { useAlumnosNomina } from '../hooks/useAlumnosNomina';

const pageSizes = [10, 25, 50, 100];

export function AlumnosPage() {
  const [nombre, setNombre] = useState('');
  const [activo, setActivo] = useState<'true' | 'false' | ''>('');
  const [conProfesor, setConProfesor] = useState<'true' | 'false' | ''>('');
  const { page, limit, goToPage, changeLimit, resetPagination } =
    usePagination();

  const { data, isPending, isFetching, isPlaceholderData, error, refetch } =
    useAlumnosNomina({
      page,
      limit,
      ...(nombre.trim() ? { nombre: nombre.trim() } : {}),
      ...(activo ? { activo } : {}),
      ...(conProfesor ? { conProfesor } : {}),
    });

  const lastPage = Math.max(1, data?.totalPages ?? 1);
  useEffect(() => {
    if (data && !isPlaceholderData && page > lastPage) goToPage(lastPage);
  }, [data, isPlaceholderData, page, lastPage, goToPage]);

  const hayFiltros = Boolean(nombre.trim() || activo || conProfesor);

  function limpiarFiltros() {
    setNombre('');
    setActivo('');
    setConProfesor('');
    resetPagination();
  }

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Alumnos</h1>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,24rem)_12rem_12rem]">
        <Field>
          <FieldLabel htmlFor="alumnos-nombre">Buscar por nombre</FieldLabel>
          <Input
            id="alumnos-nombre"
            type="search"
            value={nombre}
            onChange={(event) => {
              setNombre(event.currentTarget.value);
              resetPagination();
            }}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="alumnos-activo">Estado</FieldLabel>
          <Select
            value={activo || 'todos'}
            onValueChange={(value) => {
              setActivo(value === 'true' || value === 'false' ? value : '');
              resetPagination();
            }}
          >
            <SelectTrigger id="alumnos-activo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="true">Activos</SelectItem>
              <SelectItem value="false">De baja</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="alumnos-profesor">Profesor</FieldLabel>
          <Select
            value={conProfesor || 'todos'}
            onValueChange={(value) => {
              setConProfesor(
                value === 'true' || value === 'false' ? value : '',
              );
              resetPagination();
            }}
          >
            <SelectTrigger id="alumnos-profesor">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="true">Con profesor</SelectItem>
              <SelectItem value="false">Sin profesor</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>

      {isPending && <LoadingCard message="Cargando alumnos…" />}
      {isFetching && !isPending && (
        <output className="mb-3 block text-sm text-muted" aria-live="polite">
          Actualizando alumnos…
        </output>
      )}
      {error && (
        <QueryFailure
          message={getAlumnoErrorMessage(
            error,
            'No se pudo cargar la nómina de alumnos.',
          )}
          onRetry={
            error instanceof ApiError &&
            (error.status === 401 || error.status === 403)
              ? undefined
              : () => void refetch()
          }
        />
      )}
      {data &&
        !error &&
        (data.items.length ? (
          <>
            <AlumnosTable alumnos={data.items} />
            <div className="mt-5">
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onPageChange={goToPage}
                disabled={isFetching}
                pageSize={{
                  limit,
                  options: pageSizes,
                  onLimitChange: changeLimit,
                }}
              />
            </div>
          </>
        ) : (
          <EmptyState
            title="Sin alumnos"
            description={
              hayFiltros
                ? 'No se encontraron alumnos con los filtros aplicados.'
                : 'Todavía no hay alumnos registrados.'
            }
            action={
              hayFiltros ? (
                <Button variant="outline" onClick={limpiarFiltros}>
                  Limpiar filtros
                </Button>
              ) : undefined
            }
          />
        ))}
    </>
  );
}
