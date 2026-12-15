import { Dumbbell, Plus } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useFormContext, useFormState } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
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
  const focusCatalogAtCount = useRef<number | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const { control } = useFormContext<RegistroEntrenamientoInput>();
  const { errors } = useFormState({ control, name: 'ejercicios' });
  const isEmpty = ejercicios.length === 0;

  useLayoutEffect(() => {
    if (focusCatalogAtCount.current !== ejercicios.length) return;
    focusCatalogAtCount.current = null;
    catalogButton.current?.focus();
  }, [ejercicios.length]);

  function removeEjercicio(index: number) {
    focusCatalogAtCount.current = ejercicios.length - 1;
    onRemove(index);
  }

  const catalogAction = (
    <Button
      type="button"
      variant="outline"
      ref={catalogButton}
      onClick={() => setCatalogOpen(true)}
    >
      <Plus aria-hidden="true" />
      Agregar del catálogo
    </Button>
  );

  return (
    <section aria-labelledby={titleId} className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id={titleId}
          className="flex items-center gap-2 text-lg font-semibold"
        >
          <Dumbbell
            aria-hidden="true"
            className="size-5 shrink-0 text-lime-accent"
          />
          Ejercicios realizados
        </h2>
        {!isEmpty && catalogAction}
      </div>
      {isEmpty && (
        <EmptyState
          icon={Dumbbell}
          title="Todavía no agregaste ejercicios"
          description="Agregá tu primer ejercicio desde la guía del plan o el catálogo."
          action={catalogAction}
          className="justify-center bg-surface/60"
        />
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
