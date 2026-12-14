import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { EjercicioSelector } from '../../ejercicios';
import type { Ejercicio } from '../types';

const BLOQUE_DATA_KEY = 'application/x-plan-block';

interface BloqueEjerciciosProps {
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
    <fieldset className="grid gap-2 rounded-2xl border border-line bg-surface p-3">
      <legend className="sr-only">{titulo}</legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          {titulo}
          {badge && <Badge variant="secondary">{badge}</Badge>}
        </h3>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setAbierto((valor) => !valor)}
        >
          {abierto ? (
            'Cerrar'
          ) : (
            <>
              <Plus aria-hidden="true" />
              Ejercicio
            </>
          )}
        </Button>
      </div>
      {descripcion && <p className="text-sm text-muted">{descripcion}</p>}

      {ejercicios.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-3 py-2.5 text-sm text-muted">
          Todavía no agregaste ejercicios.
        </p>
      ) : (
        <ol className="grid gap-1.5">
          {ejercicios.map((ejercicio, indice) => (
            /* oxlint-disable jsx-a11y/no-noninteractive-element-interactions -- el arrastre es una mejora de puntero; el menú ofrece mover arriba/abajo como alternativa accesible. */
            <li
              key={ejercicio.id}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'move';
                // El bloque viaja en el payload para que un drop cruzado no
                // reordene el bloque equivocado.
                event.dataTransfer.setData(BLOQUE_DATA_KEY, titulo);
                event.dataTransfer.setData('text/plain', String(indice));
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (event.dataTransfer.getData(BLOQUE_DATA_KEY) !== titulo) {
                  return;
                }
                const desde = Number(event.dataTransfer.getData('text/plain'));
                if (Number.isInteger(desde) && desde !== indice) {
                  onMover(desde, indice);
                }
              }}
              className="flex cursor-grab items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-1.5"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="w-4 text-sm text-muted">{indice + 1}</span>
                {ejercicio.foto && (
                  <img
                    src={ejercicio.foto}
                    alt=""
                    className="size-7 rounded-lg object-cover"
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
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Quitar ${ejercicio.nombre}`}
                  className="size-8 text-red-400 hover:bg-red-400/10 hover:text-red-300"
                  onClick={() => onQuitar(indice)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </li>
            /* oxlint-enable jsx-a11y/no-noninteractive-element-interactions */
          ))}
        </ol>
      )}

      {abierto && (
        <EjercicioSelector
          excluidos={excluidos}
          onSelect={(ejercicio) => {
            onAgregar(ejercicio);
            setAbierto(false);
          }}
          onClose={() => setAbierto(false)}
        />
      )}
      {!abierto && error && <p className="text-sm text-red-300">{error}</p>}
    </fieldset>
  );
}
