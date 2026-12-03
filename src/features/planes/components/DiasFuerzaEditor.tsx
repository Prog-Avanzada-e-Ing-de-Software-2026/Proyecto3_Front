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
  movilidad: readonly Ejercicio[];
  core: readonly Ejercicio[];
  onAgregarDia: () => void;
  onQuitarDia: (indice: number) => void;
  onAgregarEjercicio: (indice: number, ejercicio: Ejercicio) => void;
  onQuitarEjercicio: (indiceDia: number, indiceEjercicio: number) => void;
  errorGeneral?: string;
  erroresPorDia?: readonly (string | undefined)[];
}

const MAXIMO_DIAS = 5;

export function DiasFuerzaEditor({
  dias,
  movilidad,
  core,
  onAgregarDia,
  onQuitarDia,
  onAgregarEjercicio,
  onQuitarEjercicio,
  errorGeneral,
  erroresPorDia = [],
}: DiasFuerzaEditorProps) {
  const idsBase = [
    ...movilidad.map((ejercicio) => ejercicio.id),
    ...core.map((ejercicio) => ejercicio.id),
  ];

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Días de fuerza</h2>
        <Button
          type="button"
          variant="outline"
          onClick={onAgregarDia}
          disabled={dias.length >= MAXIMO_DIAS}
        >
          Agregar día
        </Button>
      </div>
      <p className="text-sm text-muted">
        Entre 1 y {MAXIMO_DIAS} días. Cada día necesita al menos un ejercicio de
        fuerza.
      </p>
      <FieldError>{errorGeneral}</FieldError>

      {dias.map((dia, indice) => (
        <div key={dia.id} className="grid gap-2">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onQuitarDia(indice)}
              disabled={dias.length === 1}
            >
              Quitar día {indice + 1}
            </Button>
          </div>
          <BloqueEjercicios
            idPrefix={`dia-${indice}`}
            titulo={`Día ${indice + 1}`}
            ejercicios={dia.fuerza}
            excluidos={[
              ...idsBase,
              ...dia.fuerza.map((ejercicio) => ejercicio.id),
            ]}
            onAgregar={(ejercicio) => onAgregarEjercicio(indice, ejercicio)}
            onQuitar={(indiceEjercicio) =>
              onQuitarEjercicio(indice, indiceEjercicio)
            }
            error={erroresPorDia[indice]}
          />
        </div>
      ))}
    </section>
  );
}
