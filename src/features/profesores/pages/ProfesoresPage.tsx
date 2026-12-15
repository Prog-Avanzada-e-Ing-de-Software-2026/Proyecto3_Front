import { CircleAlert, CircleCheck, GraduationCap, Plus } from 'lucide-react';
import { useState } from 'react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Field, FieldLabel } from '../../../components/ui/forms/Field';
import { ApiError } from '../../../lib/apiError';
import { ProfesorForm } from '../components/ProfesorForm';
import { ProfesoresTable } from '../components/ProfesoresTable';
import { useProfesores } from '../hooks/useProfesores';
import { getProfesorErrorMessage } from '../components/profesor-errors';
import type { EstadoProfesor, Profesor } from '../types';

const pageSizes = [10, 25, 50, 100];

export function ProfesoresPage() {
  const [nombre, setNombre] = useState('');
  const [nombreAplicado, setNombreAplicado] = useState('');
  const [estado, setEstado] = useState<EstadoProfesor | ''>('');
  const [form, setForm] = useState<{ profesor?: Profesor } | null>(null);
  const [notice, setNotice] = useState<{
    message: string;
    error?: boolean;
  } | null>(null);

  const { page, limit, goToPage, changeLimit, resetPagination } =
    usePagination();
  const { data, isPending, error, refetch } = useProfesores({
    page,
    limit,
    ...(nombreAplicado ? { nombre: nombreAplicado } : {}),
    ...(estado ? { estado } : {}),
  });
  const lastPage = Math.max(1, data?.totalPages ?? page);
  if (!error && page > lastPage) goToPage(lastPage);

  function onSuccess(message: string) {
    setNotice({ message });
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Profesores</h1>
        <Button onClick={() => setForm({})}>
          <Plus aria-hidden="true" />
          Nuevo profesor
        </Button>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,24rem)_12rem]">
        <Field>
          <FieldLabel htmlFor="profesores-nombre">Buscar por nombre</FieldLabel>
          <Input
            id="profesores-nombre"
            type="search"
            enterKeyHint="search"
            value={nombre}
            onChange={(event) => setNombre(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing)
                return;
              event.preventDefault();
              setNombreAplicado(event.currentTarget.value.trim());
              resetPagination();
            }}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="profesores-estado">Estado</FieldLabel>
          <select
            id="profesores-estado"
            value={estado}
            className="min-h-11 rounded-xl border border-line bg-surface px-3 text-base text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent"
            onChange={(event) => {
              const value = event.currentTarget.value;
              setEstado(value === 'activo' || value === 'baja' ? value : '');
              resetPagination();
            }}
          >
            <option value="">Todos</option>
            <option value="activo">Activos</option>
            <option value="baja">De baja</option>
          </select>
        </Field>
      </div>

      {notice && (
        <Alert
          className="mb-4"
          role={notice.error ? 'alert' : 'status'}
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
      {isPending && <LoadingCard message="Cargando profesores…" />}
      {error && (
        <QueryFailure
          message={getProfesorErrorMessage(
            error,
            'No se pudo cargar la nómina de profesores.',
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
            <ProfesoresTable
              profesores={data.items}

              onEdit={(profesor) => setForm({ profesor })}
              onSuccess={onSuccess}
              onStateError={(message) => setNotice({ message, error: true })}
            />
            <div className="mt-5">
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                onPageChange={goToPage}
                pageSize={{
                  limit: data.limit,
                  options: pageSizes,
                  onLimitChange: changeLimit,
                }}
              />
            </div>
          </>
        ) : (
          <EmptyState
            icon={GraduationCap}
            title="Sin profesores"
            description="No se encontraron profesores."
          />
        ))}
      {form && (
        <ProfesorForm
          profesor={form.profesor}
          onClose={() => setForm(null)}
          onSaved={(message) => {
            onSuccess(message);
            setForm(null);
          }}
        />
      )}
    </>
  );
}
