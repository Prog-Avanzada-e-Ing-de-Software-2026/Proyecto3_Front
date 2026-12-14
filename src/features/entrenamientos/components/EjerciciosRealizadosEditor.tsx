import { Plus } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useFormContext, useFormState } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { FieldError } from '../../../components/ui/forms/Field';
import { EjercicioSelector } from '../../ejercicios';
import type {
  EjercicioParaRegistrar,
  RegistroEntrenamientoInput,
} from '../schemas/registro-entrenamiento.schema';
import { EjercicioEntrenamientoCard } from './EjercicioEntrenamientoCard';

interface EjerciciosRealizadosEditorProps {
  ejercicios: readonly (EjercicioParaRegistrar & { id: string })[];
  onAdd: (ejercicio: EjercicioParaRegistrar) => void;
  onRemove: (index: number) => void;
}

export function EjerciciosRealizadosEditor({
  ejercicios,
  onAdd,
  onRemove,
}: EjerciciosRealizadosEditorProps) {
  const titleId = useId();
  const catalogButton = useRef<HTMLButtonElement>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const { control } = useFormContext<RegistroEntrenamientoInput>();
  const { errors } = useFormState({ control, name: 'ejercicios' });

  function removeEjercicio(index: number) {
    catalogButton.current?.focus();
    onRemove(index);
  }

  return (
    <section aria-labelledby={titleId} className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titleId} className="text-lg font-semibold">
          Ejercicios realizados
        </h2>
        <Button
          type="button"
          variant="outline"
          ref={catalogButton}
          onClick={() => setCatalogOpen(true)}
        >
          <Plus aria-hidden="true" />
          Agregar del catálogo
        </Button>
      </div>
      {ejercicios.length === 0 && (
        <p className="text-sm text-muted">
          Agregá ejercicios desde la guía o el catálogo.
        </p>
      )}
      <FieldError tabIndex={-1}>
        {errors.ejercicios?.root?.message ?? errors.ejercicios?.message}
      </FieldError>
      {ejercicios.map((ejercicio, index) => (
        <EjercicioEntrenamientoCard
          key={ejercicio.id}
          ejercicio={ejercicio}
          index={index}
          onRemove={() => removeEjercicio(index)}
        />
      ))}
      {catalogOpen && (
        <EjercicioSelector
          excluidos={ejercicios.map(({ ejercicioId }) => ejercicioId)}
          onClose={() => setCatalogOpen(false)}
          onSelect={({ id, nombre, foto, unidad }) => {
            setCatalogOpen(false);
            onAdd({ ejercicioId: id, nombre, foto, unidad });
          }}
        />
      )}
    </section>
  );
}
