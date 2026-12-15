import {
  CircleAlert,
  CircleCheck,
  ListFilter,
  Plus,
  SearchX,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ApiError } from '../../../lib/apiError';
import { AlumnosFilters } from '../components/AlumnosFilters';
import { AlumnosTable } from '../components/AlumnosTable';
import { AlumnoForm } from '../components/AlumnoForm';
import { AssignProfesorDialog } from '../components/AssignProfesorDialog';
import { getAlumnoErrorMessage } from '../components/alumno-errors';
import { useAlumnosNomina } from '../hooks/useAlumnosNomina';
import type { AlumnoNomina } from '../types';

const pageSizes = [10, 25, 50, 100];

export function AlumnosPage() {
  const [nombre, setNombre] = useState('');
  const [nombreAplicado, setNombreAplicado] = useState('');
  const [activo, setActivo] = useState<'true' | 'false' | ''>('');
  const [conProfesor, setConProfesor] = useState<'true' | 'false' | ''>('');
  const [form, setForm] = useState<{ alumno?: AlumnoNomina } | null>(null);
  const [assign, setAssign] = useState<{ alumno: AlumnoNomina } | null>(null);
  const [notice, setNotice] = useState<{
    message: string;
    error?: boolean;
  } | null>(null);
  const { page, limit, goToPage, changeLimit, resetPagination } =
    usePagination();

  const { data, isPending, isFetching, isPlaceholderData, error, refetch } =
    useAlumnosNomina({
      page,
      limit,
      ...(nombreAplicado ? { nombre: nombreAplicado } : {}),
      ...(activo ? { activo } : {}),
      ...(conProfesor ? { conProfesor } : {}),
    });

  const lastPage = Math.max(1, data?.totalPages ?? 1);
  useEffect(() => {
    if (data && !isPlaceholderData && page > lastPage) goToPage(lastPage);
  }, [data, isPlaceholderData, page, lastPage, goToPage]);

  const hayFiltros = Boolean(nombreAplicado || activo || conProfesor);

  function limpiarFiltros() {
    setNombre('');
    setNombreAplicado('');
    setActivo('');
    setConProfesor('');
    resetPagination();
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Alumnos</h1>
        <Button
          onClick={() => {
            setNotice(null);
            setForm({});
          }}
        >
          <Plus aria-hidden="true" />
          Nuevo alumno
        </Button>
      </div>
      <AlumnosFilters
        nombre={nombre}
        activo={activo}
        conProfesor={conProfesor}
        onNombreChange={setNombre}
        onNombreSubmit={(value) => {
          setNombreAplicado(value);
          resetPagination();
        }}
        onActivoChange={(value) => {
          setActivo(value);
          resetPagination();
        }}
        onConProfesorChange={(value) => {
          setConProfesor(value);
          resetPagination();
        }}
      />

      {notice && (
        <Alert
          className="mb-4"
          variant={notice.error ? 'destructive' : 'default'}
        >
          {notice.error ? (
            <CircleAlert aria-hidden="true" className="text-red-300" />
          ) : (
            <CircleCheck aria-hidden="true" className="text-lime-accent" />
          )}
          <span>{notice.message}</span>
        </Alert>
      )}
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
            <AlumnosTable
              alumnos={data.items}
              onEdit={(alumno) => {
                setNotice(null);
                setForm({ alumno });
              }}
              onAssign={(alumno) => {
                setNotice(null);
                setAssign({ alumno });
              }}
              onStateSuccess={(mensaje) => setNotice({ message: mensaje })}
              onStateError={(mensaje) =>
                setNotice({ message: mensaje, error: true })
              }
            />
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
            icon={hayFiltros ? SearchX : Users}
            title="Sin alumnos"
            description={
              hayFiltros
                ? 'No se encontraron alumnos con los filtros aplicados.'
                : 'Todavía no hay alumnos registrados.'
            }
            action={
              hayFiltros ? (
                <Button variant="outline" onClick={limpiarFiltros}>
                  <ListFilter aria-hidden="true" />
                  Limpiar filtros
                </Button>
              ) : undefined
            }
          />
        ))}
      {form && (
        <AlumnoForm
          alumno={form.alumno}
          onClose={() => setForm(null)}
          onSaved={(mensaje) => {
            setNotice({ message: mensaje });
            setForm(null);
          }}
        />
      )}
      {assign && (
        <AssignProfesorDialog
          alumno={assign.alumno}
          onClose={() => setAssign(null)}
          onSaved={(mensaje) => {
            setNotice({ message: mensaje });
            setAssign(null);
          }}
        />
      )}
    </>
  );
}
