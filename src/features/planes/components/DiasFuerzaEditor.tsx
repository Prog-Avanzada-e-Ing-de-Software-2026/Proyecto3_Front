import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { FieldError } from '../../../components/ui/forms/Field';
import type { Ejercicio } from '../types';
import { BloqueEjercicios } from './BloqueEjercicios';

export interface DiaFuerzaForm {
  id: string;
  fuerza: Ejercicio[];
}

interface DiasFuerzaEditorProps {
  dias: readonly DiaFuerzaForm[];
  indiceActivo: number;
  onActivar: (indice: number) => void;
  onAgregarDia: () => void;
  onMoverDia: (desde: number, hasta: number) => void;
  movilidad: readonly Ejercicio[];
  core: readonly Ejercicio[];
  onAgregarEjercicio: (indice: number, ejercicio: Ejercicio) => void;
  onQuitarEjercicio: (indiceDia: number, indiceEjercicio: number) => void;
  onMoverEjercicio: (indiceDia: number, desde: number, hasta: number) => void;
  errorGeneral?: string;
  erroresPorDia?: readonly (string | undefined)[];
}

const MAXIMO_DIAS = 5;

export function DiasFuerzaEditor({
  dias,
  indiceActivo,
  onActivar,
  onAgregarDia,
  onMoverDia,
  movilidad,
  core,
  onAgregarEjercicio,
  onQuitarEjercicio,
  onMoverEjercicio,
  errorGeneral,
  erroresPorDia = [],
}: DiasFuerzaEditorProps) {
  const diaActivo = dias[indiceActivo] ?? dias[0];
  const idsBase = [
    ...movilidad.map((ejercicio) => ejercicio.id),
    ...core.map((ejercicio) => ejercicio.id),
  ];

  return (
    <section className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {dias.map((dia, indice) => (
          <div key={dia.id} className="flex items-center gap-0.5">
            <Button
              type="button"
              size="sm"
              variant={indice === indiceActivo ? 'default' : 'outline'}
              aria-pressed={indice === indiceActivo}
              aria-label={`Día ${indice + 1}${indice === indiceActivo ? ' (actual)' : ''}`}
              onClick={() => onActivar(indice)}
            >
              Día {indice + 1}
            </Button>
            {/* Reordena los días de fuerza: el orden del array es el que se
                envía al backend. */}
            <span className="flex flex-col">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-3.5 w-3.5"
                disabled={indice === 0}
                aria-label={`Mover día ${indice + 1} hacia arriba`}
                onClick={() => onMoverDia(indice, indice - 1)}
              >
                <ChevronUp aria-hidden="true" className="size-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-3.5 w-3.5"
                disabled={indice === dias.length - 1}
                aria-label={`Mover día ${indice + 1} hacia abajo`}
                onClick={() => onMoverDia(indice, indice + 1)}
              >
                <ChevronDown aria-hidden="true" className="size-3" />
              </Button>
            </span>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onAgregarDia}
          disabled={dias.length >= MAXIMO_DIAS}
        >
          <Plus aria-hidden="true" />
          Día
        </Button>
      </div>
      <FieldError>{errorGeneral}</FieldError>

      {diaActivo && (
        <BloqueEjercicios
          titulo={`Fuerza · Día ${indiceActivo + 1}`}
          badge="Solo este día"
          ejercicios={diaActivo.fuerza}
          excluidos={[
            ...idsBase,
            ...diaActivo.fuerza.map((ejercicio) => ejercicio.id),
          ]}
          onAgregar={(ejercicio) => onAgregarEjercicio(indiceActivo, ejercicio)}
          onQuitar={(indiceEjercicio) =>
            onQuitarEjercicio(indiceActivo, indiceEjercicio)
          }
          onMover={(desde, hasta) =>
            onMoverEjercicio(indiceActivo, desde, hasta)
          }
          error={erroresPorDia[indiceActivo]}
        />
      )}
    </section>
  );
}
