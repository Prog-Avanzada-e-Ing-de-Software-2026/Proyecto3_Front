import { Button } from '../../../components/ui/Button';
import type { Ejercicio } from '../types';
import { EjercicioPicker } from './EjercicioPicker';

interface BloqueEjerciciosProps {
  idPrefix: string;
  titulo: string;
  descripcion?: string;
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
  ejercicios,
  excluidos,
  onAgregar,
  onQuitar,
  error,
}: BloqueEjerciciosProps) {
  return (
    <fieldset className="grid gap-3 rounded-2xl border border-line p-4">
      <legend className="px-1 font-semibold">{titulo}</legend>
      {descripcion && <p className="text-sm text-muted">{descripcion}</p>}

      {ejercicios.length === 0 ? (
        <p className="text-sm text-muted">Todavía no agregaste ejercicios.</p>
      ) : (
        <ol className="grid gap-2">
          {ejercicios.map((ejercicio, indice) => (
            <li
              key={ejercicio.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2"
            >
              <span className="flex items-center gap-2">
                <span className="text-xs text-muted">{indice + 1}.</span>
                {ejercicio.foto && (
                  <img
                    src={ejercicio.foto}
                    alt=""
                    className="size-8 rounded-lg object-cover"
                  />
                )}
                <span className="text-sm">{ejercicio.nombre}</span>
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onQuitar(indice)}
              >
                Quitar {ejercicio.nombre}
              </Button>
            </li>
          ))}
        </ol>
      )}

      <EjercicioPicker
        idPrefix={idPrefix}
        etiqueta={`Agregar a ${titulo.toLowerCase()}`}
        excluidos={excluidos}
        onAgregar={onAgregar}
        error={error}
      />
    </fieldset>
  );
}
