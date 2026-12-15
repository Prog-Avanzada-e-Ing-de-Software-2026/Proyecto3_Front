import { Check, ChevronDown, Eye, Trash2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useFormContext, useFormState } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../lib/cn';
import { FotoEjercicio } from '../../ejercicios';
import type {
  EjercicioParaRegistrar,
  RegistroEntrenamientoInput,
} from '../schemas/registro-entrenamiento.schema';
import { SeriesEntrenamientoFields } from './SeriesEntrenamientoFields';
import { UltimaCarga } from './UltimaCarga';

interface EjercicioEntrenamientoCardProps {
  ejercicio: EjercicioParaRegistrar;
  index: number;
  onRemove: () => void;
}

export function EjercicioEntrenamientoCard({
  ejercicio,
  index,
  onRemove,
}: EjercicioEntrenamientoCardProps) {
  const bodyId = useId();
  const titleId = `${bodyId}-title`;
  const ultimaCargaId = `${bodyId}-ultima-carga`;
  const toggleButton = useRef<HTMLButtonElement>(null);
  const exercisePath = `ejercicios.${index}` as const;
  const { control, trigger } = useFormContext<RegistroEntrenamientoInput>();
  const { errors, submitCount } = useFormState({
    control,
    name: exercisePath,
  });
  const [collapsedAt, setCollapsedAt] = useState<number | null>(null);
  const [isUltimaCargaExpanded, setIsUltimaCargaExpanded] = useState(false);

  // Volvemos a abrir la tarjeta si un intento posterior encontró un error en ella.
  const hasNewError =
    collapsedAt !== null &&
    submitCount > collapsedAt &&
    Boolean(errors.ejercicios?.[index]);
  if (hasNewError) setCollapsedAt(null);
  const isExpanded = collapsedAt === null || hasNewError;
  const toggleLabel = `${isExpanded ? 'Contraer' : 'Expandir'} ${ejercicio.nombre}`;

  function toggleExercise() {
    setCollapsedAt(isExpanded ? submitCount : null);
  }

  async function completeExercise() {
    if (!(await trigger(exercisePath, { shouldFocus: true }))) return;

    toggleButton.current?.focus();
    toggleExercise();
  }

  return (
    <fieldset
      aria-labelledby={titleId}
      className="min-w-0 rounded-xl border border-line bg-surface"
    >
      <div className="flex min-w-0 items-center justify-between gap-2 px-4 py-2">
        <h3 id={titleId} className="min-w-0 font-semibold wrap-break-word">
          {ejercicio.nombre}
        </h3>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          ref={toggleButton}
          className="group hover:bg-canvas"
          aria-expanded={isExpanded}
          aria-controls={bodyId}
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={toggleExercise}
        >
          <ChevronDown
            aria-hidden="true"
            className="group-aria-expanded:rotate-180"
          />
        </Button>
      </div>
      <div
        id={bodyId}
        hidden={!isExpanded}
        className={cn(
          'min-w-0 border-t border-line p-4',
          isExpanded && 'grid gap-4',
        )}
      >
        <FotoEjercicio nombre={ejercicio.nombre} foto={ejercicio.foto} />
        <div className="grid">
          <Button
            type="button"
            variant="outline"
            className="group justify-self-start bg-canvas/50"
            aria-expanded={isUltimaCargaExpanded}
            aria-controls={ultimaCargaId}
            onClick={() => setIsUltimaCargaExpanded((expanded) => !expanded)}
          >
            <Eye aria-hidden="true" className="text-muted" />
            {isUltimaCargaExpanded
              ? 'Ocultar última carga'
              : 'Ver última carga'}
            <ChevronDown
              aria-hidden="true"
              className="text-muted group-aria-expanded:rotate-180"
            />
          </Button>
          <div
            id={ultimaCargaId}
            hidden={!isUltimaCargaExpanded}
            className="mt-2 rounded-lg border border-line bg-canvas/50 p-3"
          >
            <UltimaCarga
              ejercicioId={ejercicio.ejercicioId}
              nombreEjercicio={ejercicio.nombre}
            />
          </div>
        </div>
        {/* Si se borra el primer ejercicio, el segundo pasa de ejercicios.1.series
          a ejercicios.0.series. Al cambiar key, React vuelve a montar el editor
          de series para que useFieldArray se conecte a la nueva ruta. */}
        <SeriesEntrenamientoFields
          key={index}
          index={index}
          unidad={ejercicio.unidad}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
          <Button
            type="button"
            variant="ghost"
            className="min-w-0 whitespace-normal"
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" />
            <span className="min-w-0 wrap-break-word">
              Quitar {ejercicio.nombre}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="ml-auto border-lime-accent/30 bg-lime-accent/10 text-lime-accent hover:border-lime-accent/70 hover:bg-lime-accent/15"
            onClick={() => void completeExercise()}
          >
            <Check aria-hidden="true" />
            Completado
          </Button>
        </div>
      </div>
    </fieldset>
  );
}
