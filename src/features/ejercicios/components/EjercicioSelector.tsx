import { zodResolver } from '@hookform/resolvers/zod';
import { Search, SearchX } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { QueryFailure } from '../../../components/feedback/QueryFailure';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Dialog } from '../../../components/ui/dialogs/Dialog';
import {
  Field,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { ApiError } from '../../../lib/apiError';
import { useEjercicios } from '../hooks/useEjercicios';
import { busquedaEjercicioSchema } from '../schemas/busqueda-ejercicio.schema';
import type { BusquedaEjercicio } from '../schemas/busqueda-ejercicio.schema';
import type { Ejercicio } from '../types';
import { EjercicioResultRow } from './EjercicioResultRow';

interface EjercicioSelectorProps {
  onSelect: (ejercicio: Ejercicio) => void;
  onClose: () => void;
  excluidos?: readonly number[];
}

export function EjercicioSelector({
  onSelect,
  onClose,
  excluidos = [],
}: EjercicioSelectorProps) {
  const excluidosSet = new Set(excluidos);
  const inputId = useId();
  const [nombre, setNombre] = useState('');
  const { page, limit, resetPagination, goToPage, changeLimit } =
    usePagination();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusquedaEjercicio>({
    resolver: zodResolver(busquedaEjercicioSchema),
    defaultValues: { nombre: '' },
  });
  const ejercicios = useEjercicios({
    page,
    limit,
    nombre: nombre || undefined,
  });

  function search({ nombre: submittedName }: BusquedaEjercicio) {
    // submittedName es el nombre recién enviado y nombre es el de la búsqueda actual.
    // Si coinciden en la página 1, la clave de consulta queda igual. refetch repite la búsqueda.
    if (submittedName === nombre && page === 1) void ejercicios.refetch();
    setNombre(submittedName);
    resetPagination();
  }

  function renderResults() {
    if (!nombre)
      return (
        <p className="text-sm text-muted">
          Escribí un nombre para buscar ejercicios.
        </p>
      );
    if (ejercicios.isError) {
      const forbidden =
        ejercicios.error instanceof ApiError && ejercicios.error.status === 403;
      return (
        <QueryFailure
          message={
            forbidden
              ? 'No tenés permiso para consultar ejercicios.'
              : 'No se pudieron buscar ejercicios.'
          }
          onRetry={forbidden ? undefined : () => void ejercicios.refetch()}
        />
      );
    }
    if (ejercicios.isPending)
      return <LoadingCard message="Buscando ejercicios…" />;
    if (!ejercicios.data.items.length)
      return (
        <EmptyState icon={SearchX} title="No se encontraron ejercicios." />
      );

    return (
      <div className="grid gap-3">
        <ul className="divide-y divide-line">
          {ejercicios.data.items.map((ejercicio) => (
            <EjercicioResultRow
              key={ejercicio.id}
              ejercicio={ejercicio}
              onSelect={onSelect}
              disabled={excluidosSet.has(ejercicio.id)}
            />
          ))}
        </ul>
        <Pagination
          page={ejercicios.data.page}
          totalPages={ejercicios.data.totalPages}
          onPageChange={goToPage}
          disabled={ejercicios.isFetching}
          pageSize={{ limit, onLimitChange: changeLimit }}
        />
      </div>
    );
  }

  return (
    <Dialog title="Elegir ejercicio" onClose={onClose}>
      <div className="grid gap-3">
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
          <Field data-invalid={Boolean(errors.nombre)}>
            <FieldLabel htmlFor={inputId}>Nombre</FieldLabel>
            <Input
              id={inputId}
              type="search"
              aria-invalid={Boolean(errors.nombre)}
              aria-describedby={errors.nombre ? `${inputId}-error` : undefined}
              {...register('nombre')}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                void handleSubmit(search)();
              }}
            />
            <FieldError id={`${inputId}-error`}>
              {errors.nombre?.message}
            </FieldError>
          </Field>
          <Button
            type="button"
            className="justify-self-start sm:mt-7"
            onClick={() => void handleSubmit(search)()}
          >
            <Search aria-hidden="true" />
            Buscar
          </Button>
        </div>
        <p className="text-xs text-muted">
          Filtro por categoría no disponible.
        </p>
        {renderResults()}
      </div>
    </Dialog>
  );
}
