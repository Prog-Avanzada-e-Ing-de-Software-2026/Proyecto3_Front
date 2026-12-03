import { GripVertical, MoreVertical } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
  onMover: (desde: number, hasta: number) => void;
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
  onMover,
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
            /* oxlint-disable jsx-a11y/no-noninteractive-element-interactions -- el arrastre es una mejora de puntero; el menú ofrece mover arriba/abajo como alternativa accesible. */
            <li
              key={ejercicio.id}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', String(indice));
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const desde = Number(event.dataTransfer.getData('text/plain'));
                if (Number.isInteger(desde) && desde !== indice) {
                  onMover(desde, indice);
                }
              }}
              className="flex cursor-grab items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2"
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
              <div className="flex items-center gap-1">
                <GripVertical
                  aria-hidden="true"
                  className="size-4 text-muted"
                />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Acciones de ${ejercicio.nombre}`}
                    >
                      <MoreVertical aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      disabled={indice === 0}
                      onSelect={() => onMover(indice, indice - 1)}
                    >
                      Mover arriba
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={indice === ejercicios.length - 1}
                      onSelect={() => onMover(indice, indice + 1)}
                    >
                      Mover abajo
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => onQuitar(indice)}
                    >
                      Quitar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </li>
            /* oxlint-enable jsx-a11y/no-noninteractive-element-interactions */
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
