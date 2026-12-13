import { Check, Plus } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { Ejercicio } from '../types';
import { FotoEjercicio } from './FotoEjercicio';

interface EjercicioResultRowProps {
  ejercicio: Ejercicio;
  onSelect: (ejercicio: Ejercicio) => void;
  disabled?: boolean;
}

export function EjercicioResultRow({
  ejercicio,
  onSelect,
  disabled = false,
}: EjercicioResultRowProps) {
  const { id, nombre, categoria, unidad, material, descripcion, foto } =
    ejercicio;

  return (
    <li className="grid gap-2 py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 wrap-anywhere">
          <h3 className="font-semibold">{nombre}</h3>
          <p className="text-sm text-muted">
            #{id} · {categoria} · {unidad}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label={
            disabled ? `Ya incluido ${nombre}` : `Seleccionar ${nombre}`
          }
          onClick={() => onSelect(ejercicio)}
        >
          {disabled ? (
            <Check aria-hidden="true" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          {disabled ? 'Ya incluido' : 'Seleccionar'}
        </Button>
      </div>
      {(material || descripcion || foto) && (
        <details className="grid gap-2">
          <summary className="cursor-pointer text-sm text-lime-accent">
            Ficha del ejercicio
          </summary>
          {material && (
            <p className="mt-2 text-sm text-muted">
              Material: <span>{material}</span>
            </p>
          )}
          {descripcion && (
            <p className="mt-2 text-sm text-muted">{descripcion}</p>
          )}
          <FotoEjercicio foto={foto} nombre={nombre} />
        </details>
      )}
    </li>
  );
}
