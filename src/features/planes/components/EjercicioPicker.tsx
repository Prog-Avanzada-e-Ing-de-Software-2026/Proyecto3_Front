import { useDeferredValue, useState } from 'react';
import { Alert, AlertDescription } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import {
  Field,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { useEjercicios } from '../../ejercicios/hooks/useEjercicios';
import type { Ejercicio } from '../types';

interface EjercicioPickerProps {
  idPrefix: string;
  etiqueta: string;
  excluidos: readonly number[];
  onAgregar: (ejercicio: Ejercicio) => void;
  error?: string;
}

export function EjercicioPicker({
  idPrefix,
  etiqueta,
  excluidos,
  onAgregar,
  error,
}: EjercicioPickerProps) {
  const [nombre, setNombre] = useState('');
  const busqueda = useDeferredValue(nombre);
  const { data, isLoading, isError, refetch } = useEjercicios({
    nombre: busqueda,
    page: 1,
    limit: 8,
  });
  const excluidosSet = new Set(excluidos);

  return (
    <div className="grid gap-3">
      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor={`${idPrefix}-buscar`}>{etiqueta}</FieldLabel>
        <Input
          id={`${idPrefix}-buscar`}
          type="search"
          value={nombre}
          onChange={(event) => setNombre(event.target.value)}
          placeholder="Buscar ejercicio por nombre"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${idPrefix}-error` : undefined}
        />
        <FieldError id={`${idPrefix}-error`}>{error}</FieldError>
      </Field>

      {isLoading && (
        <output className="text-sm text-muted">Buscando ejercicios…</output>
      )}

      {isError && (
        <Alert variant="destructive">
          <AlertDescription className="grid gap-2">
            <span>No se pudo buscar en el catálogo de ejercicios.</span>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && data && data.items.length === 0 && (
        <p className="text-sm text-muted">Sin resultados para esa búsqueda.</p>
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <ul className="grid gap-2">
          {data.items.map((ejercicio) => {
            const yaIncluido = excluidosSet.has(ejercicio.id);
            return (
              <li
                key={ejercicio.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface p-2"
              >
                <span className="flex min-w-0 items-center gap-2">
                  {ejercicio.foto && (
                    <img
                      src={ejercicio.foto}
                      alt=""
                      className="size-8 rounded-lg object-cover"
                    />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm">
                      {ejercicio.nombre}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {ejercicio.categoria} · {ejercicio.unidad}
                    </span>
                  </span>
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={yaIncluido}
                  onClick={() => onAgregar(ejercicio)}
                >
                  {yaIncluido ? 'Ya incluido' : 'Agregar'}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
