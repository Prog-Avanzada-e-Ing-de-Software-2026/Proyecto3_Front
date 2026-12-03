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
          <Button
            key={dia.id}
            type="button"
            size="sm"
            variant={indice === indiceActivo ? 'default' : 'outline'}
            aria-pressed={indice === indiceActivo}
            onClick={() => onActivar(indice)}
          >
            Día {indice + 1}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onAgregarDia}
          disabled={dias.length >= MAXIMO_DIAS}
        >
          + Día
        </Button>
      </div>
      <FieldError>{errorGeneral}</FieldError>

      {diaActivo && (
        <BloqueEjercicios
          idPrefix={`dia-${indiceActivo}`}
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
