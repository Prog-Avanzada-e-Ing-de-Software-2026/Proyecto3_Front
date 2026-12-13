import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { useFormContext, useFormState } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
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
  const { control } = useFormContext<RegistroEntrenamientoInput>();
  const { errors, submitCount } = useFormState({
    control,
    name: `ejercicios.${index}`,
  });
  const [collapsedAt, setCollapsedAt] = useState<number | null>(null);
  const [isUltimaCargaExpanded, setIsUltimaCargaExpanded] = useState(true);

  // Volvemos a abrir la tarjeta si un intento posterior encontró un error en ella.
  const hasNewError =
    collapsedAt !== null &&
    submitCount > collapsedAt &&
    Boolean(errors.ejercicios?.[index]);
  if (hasNewError) setCollapsedAt(null);
  const isExpanded = collapsedAt === null || hasNewError;
  const ToggleIcon = isExpanded ? ChevronUp : ChevronDown;
  const toggleLabel = `${isExpanded ? 'Contraer' : 'Expandir'} ${ejercicio.nombre}`;

  return (
    <fieldset className="grid min-w-0 gap-3 rounded-xl border border-line bg-surface p-3">
      <legend className="max-w-full px-1 font-semibold wrap-break-word">
        {ejercicio.nombre}
      </legend>
      <Button
        type="button"
        size="icon"
        variant="outline"
        className="justify-self-start"
        aria-expanded={isExpanded}
        aria-controls={bodyId}
        aria-label={toggleLabel}
        title={toggleLabel}
        onClick={() => setCollapsedAt(isExpanded ? submitCount : null)}
      >
        <ToggleIcon aria-hidden="true" />
      </Button>
      <div id={bodyId} hidden={!isExpanded} className="grid min-w-0 gap-3">
        <FotoEjercicio nombre={ejercicio.nombre} foto={ejercicio.foto} />
        <div className="grid gap-1">
          <h3>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="group px-0 text-cream"
              aria-expanded={isUltimaCargaExpanded}
              aria-controls={`${bodyId}-ultima-carga`}
              onClick={() => setIsUltimaCargaExpanded((expanded) => !expanded)}
            >
              <ChevronDown
                aria-hidden="true"
                className="group-aria-expanded:rotate-180"
              />
              Última carga
            </Button>
          </h3>
          <div id={`${bodyId}-ultima-carga`} hidden={!isUltimaCargaExpanded}>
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
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="justify-self-start"
          onClick={onRemove}
        >
          <Trash2 aria-hidden="true" />
          Quitar {ejercicio.nombre}
        </Button>
      </div>
    </fieldset>
  );
}
