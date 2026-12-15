import { X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { ApiError } from '../../../lib/apiError';
import { useProfesores } from '../hooks/useProfesores';
import { getProfesorErrorMessage } from './profesor-errors';

export interface ProfesorSeleccionado {
  id: number;
  nombre: string;
}

interface ProfesorSelectorProps {
  value: ProfesorSeleccionado | null;
  onChange: (profesor: ProfesorSeleccionado | null) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  id?: string;
}

export function ProfesorSelector({
  value,
  onChange,
  label = 'Profesor activo',
  error,
  disabled = false,
  id,
}: ProfesorSelectorProps) {
  const generadoId = useId();
  const baseId = id ?? generadoId;
  const busquedaId = baseId + '-busqueda';
  const ayudaId = baseId + '-ayuda';
  const errorId = baseId + '-error';

  const [nombre, setNombre] = useState('');
  const [nombreAplicado, setNombreAplicado] = useState('');
  const { page, limit, goToPage, resetPagination } = usePagination(10);
  const {
    data,
    isPending,
    isFetching,
    error: queryError,
    refetch,
  } = useProfesores({
    estado: 'activo',
    page,
    limit,
    ...(nombreAplicado ? { nombre: nombreAplicado } : {}),
  });

  const lastPage = Math.max(1, data?.totalPages ?? 1);
  useEffect(() => {
    if (data && page > lastPage) goToPage(lastPage);
  }, [data, page, lastPage, goToPage]);

  const puedeReintentar = !(
    queryError instanceof ApiError &&
    (queryError.status === 401 || queryError.status === 403)
  );
  const hayBusqueda = Boolean(nombreAplicado);
  const sinResultados = !queryError && data?.items.length === 0;

  return (
    <fieldset
      className="grid min-w-0 gap-2"
      disabled={disabled}
      aria-describedby={error ? errorId : undefined}
    >
      <legend className="text-sm font-medium text-cream">{label}</legend>

      {value && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-lime-accent/40 bg-lime-accent/10 px-3 py-2"
          aria-live="polite"
        >
          <span className="text-sm">
            Seleccionado: <strong>{value.nombre}</strong>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={() => onChange(null)}
          >
            <X aria-hidden="true" />
            Quitar selección
          </Button>
        </div>
      )}

      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor={busquedaId}>Buscar profesor por nombre</FieldLabel>
        <Input
          id={busquedaId}
          type="search"
          enterKeyHint="search"
          value={nombre}
          placeholder="Escribí un nombre"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={[ayudaId, error ? errorId : '']
            .filter(Boolean)
            .join(' ')}
          onChange={(event) => setNombre(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
            event.preventDefault();
            setNombreAplicado(event.currentTarget.value.trim());
            resetPagination();
          }}
        />
        <FieldDescription id={ayudaId}>
          Solo se muestran profesores activos.
        </FieldDescription>
        <FieldError id={errorId}>{error}</FieldError>
      </Field>

      {isPending && (
        <output className="text-sm text-muted">Cargando profesores…</output>
      )}
      {isFetching && !isPending && (
        <output className="text-sm text-muted" aria-live="polite">
          Actualizando profesores…
        </output>
      )}
      {queryError && (
        <QueryFailure
          message={getProfesorErrorMessage(
            queryError,
            'No se pudieron cargar los profesores.',
          )}
          onRetry={puedeReintentar ? () => void refetch() : undefined}
        />
      )}

      {!queryError && data && data.items.length > 0 && (
        <>
          <ul
            className="grid max-h-64 gap-1 overflow-y-auto pe-1"
            aria-label="Profesores activos"
          >
            {data.items.map((profesor) => {
              const seleccionado = value?.id === profesor.id;
              return (
                <li key={profesor.id}>
                  <Button
                    type="button"
                    variant={seleccionado ? 'default' : 'outline'}
                    size="sm"
                    className="w-full justify-start"
                    aria-pressed={seleccionado}
                    disabled={disabled}
                    onClick={() =>
                      onChange({ id: profesor.id, nombre: profesor.nombre })
                    }
                  >
                    {profesor.nombre}
                  </Button>
                </li>
              );
            })}
          </ul>
          <Pagination
            page={page}
            totalPages={data.totalPages}
            onPageChange={goToPage}
            disabled={disabled || isFetching}
          />
        </>
      )}

      {sinResultados && (
        <output className="block text-sm text-muted">
          {hayBusqueda
            ? 'No se encontraron profesores activos con ese nombre.'
            : 'No hay profesores activos disponibles.'}
        </output>
      )}
    </fieldset>
  );
}
