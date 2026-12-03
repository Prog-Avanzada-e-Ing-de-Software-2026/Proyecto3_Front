import { GripVertical } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../components/ui/DropdownMenu';
import type { Ejercicio } from '../types';
import { EjercicioPicker } from './EjercicioPicker';

interface BloqueEjerciciosProps {
  idPrefix: string;
  titulo: string;
  descripcion?: string;
  badge?: string;
  ejercicios: readonly Ejercicio[];
  excluidos: readonly number[];
  onAgregar: (ejercicio: Ejercicio) => void;
  onQuitar: (indice: number) => void;
  error?: string;
}

export function BloqueEjercicios({
  idPrefix,
  titulo,
  descripcion,
  badge,
  ejercicios,
  excluidos,
  onAgregar,
  onQuitar,
  error,
}: BloqueEjerciciosProps) {
  const [abierto, setAbierto] = useState(false);

  return (
    <fieldset className="grid gap-3 rounded-2xl border border-line bg-surface p-4">
      <legend className="sr-only">{titulo}</legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          {titulo}
          {badge && <Badge variant="secondary">{badge}</Badge>}
        </h3>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setAbierto((valor) => !valor)}
        >
          {abierto ? 'Cerrar' : '+ Ejercicio'}
        </Button>
      </div>
      {descripcion && <p className="text-sm text-muted">{descripcion}</p>}

      {ejercicios.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-3 py-4 text-sm text-muted">
          Todavía no agregaste ejercicios.
        </p>
      ) : (
        <ol className="grid gap-2">
          {ejercicios.map((ejercicio, indice) => (
            <li
              key={ejercicio.id}
              className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="w-4 text-sm text-muted">{indice + 1}</span>
                {ejercicio.foto && (
                  <img
                    src={ejercicio.foto}
                    alt=""
                    className="size-8 rounded-lg object-cover"
                  />
                )}
                <span className="truncate text-sm font-medium">
                  {ejercicio.nombre}
                </span>
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Acciones de ${ejercicio.nombre}`}
                  >
                    <GripVertical aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => onQuitar(indice)}
                  >
                    Quitar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ol>
      )}

      {abierto && (
        <EjercicioPicker
          idPrefix={idPrefix}
          etiqueta="Buscar ejercicio"
          excluidos={excluidos}
          onAgregar={(ejercicio) => {
            onAgregar(ejercicio);
            setAbierto(false);
          }}
          error={error}
        />
      )}
      {!abierto && error && <p className="text-sm text-red-300">{error}</p>}
    </fieldset>
  );
}
