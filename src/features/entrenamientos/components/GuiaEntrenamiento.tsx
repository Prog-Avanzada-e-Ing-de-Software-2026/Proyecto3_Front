import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../lib/cn';
import { FotoEjercicio } from '../../ejercicios';
import type { PlanDetalle } from '../../planes';
import type { EjercicioParaRegistrar } from '../schemas/registro-entrenamiento.schema';

interface GuiaEntrenamientoProps {
  plan: PlanDetalle;
  excluidos: ReadonlySet<number>;
  isExpanded: boolean;
  onToggle: () => void;
  onAgregar: (ejercicio: EjercicioParaRegistrar) => void;
}

const selectClassName =
  'min-h-11 rounded-xl border border-line bg-surface px-3 text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent';

export function GuiaEntrenamiento({
  plan,
  excluidos,
  isExpanded,
  onToggle,
  onAgregar,
}: GuiaEntrenamientoProps) {
  const id = useId();
  const DesktopIcon = isExpanded ? PanelLeftClose : PanelLeftOpen;
  const MobileIcon = isExpanded ? ChevronUp : ChevronDown;
  const toggleLabel = isExpanded
    ? 'Contraer guía del plan'
    : 'Expandir guía del plan';
  const [diaSeleccionado, setDia] = useState<number>();
  const [semanaSeleccionada, setSemana] = useState<number>();
  const dia =
    plan.dias.find(({ orden }) => orden === diaSeleccionado) ?? plan.dias[0];
  const semana =
    plan.prescripcionesSemanales.find(
      ({ nroSemana }) => nroSemana === semanaSeleccionada,
    ) ?? plan.prescripcionesSemanales[0];
  const bloques = [
    { nombre: 'Movilidad', ejercicios: plan.movilidad },
    { nombre: 'Core', ejercicios: plan.core },
    { nombre: 'Fuerza', ejercicios: dia?.ejercicios ?? [] },
  ];

  return (
    <section
      className={cn(
        'grid min-w-0 rounded-xl border border-line bg-surface',
        isExpanded ? 'gap-4 p-4' : 'px-3 py-2 xl:px-2',
      )}
      aria-labelledby={id}
    >
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-2',
          !isExpanded && 'xl:flex-col xl:gap-1',
        )}
      >
        <h2
          id={id}
          className="flex min-w-0 items-center gap-2 text-lg font-semibold"
        >
          <ClipboardList
            aria-hidden="true"
            className="size-5 shrink-0 text-lime-accent"
          />
          <span className={cn(!isExpanded && 'xl:sr-only')}>
            Guía del plan {plan.numeroPlan}
          </span>
        </h2>
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-expanded={isExpanded}
          aria-controls={`${id}-contenido`}
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={onToggle}
        >
          <DesktopIcon aria-hidden="true" className="hidden xl:block" />
          <MobileIcon aria-hidden="true" className="xl:hidden" />
        </Button>
      </div>
      <div
        id={`${id}-contenido`}
        hidden={!isExpanded}
        className={cn(isExpanded && 'grid gap-4')}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label htmlFor={`${id}-dia`} className="grid min-w-0 gap-1 text-sm">
            Día de guía
            <select
              id={`${id}-dia`}
              className={selectClassName}
              value={dia?.orden ?? ''}
              onChange={(event) => setDia(Number(event.target.value))}
            >
              {plan.dias.map(({ orden }) => (
                <option key={orden} value={orden}>
                  Día {orden}
                </option>
              ))}
            </select>
          </label>
          <label
            htmlFor={`${id}-semana`}
            className="grid min-w-0 gap-1 text-sm"
          >
            Semana de guía
            <select
              id={`${id}-semana`}
              className={selectClassName}
              value={semana?.nroSemana ?? ''}
              onChange={(event) => setSemana(Number(event.target.value))}
            >
              {plan.prescripcionesSemanales.map(({ nroSemana }) => (
                <option key={nroSemana} value={nroSemana}>
                  Semana {nroSemana}
                </option>
              ))}
            </select>
          </label>
        </div>
        {semana && (
          <p className="bg-raised rounded-lg p-3 text-sm">
            {semana.series} series de {semana.cantidadObjetivo}
            {semana.rir === null ? '' : ` · RIR ${semana.rir}`}
            {semana.segundosDeDescanso === null
              ? ''
              : ` · Descanso: ${semana.segundosDeDescanso} s`}
          </p>
        )}
        {bloques.map(({ nombre, ejercicios }) => (
          <div key={nombre}>
            <h3 className="font-medium">{nombre}</h3>
            {ejercicios.length === 0 ? (
              <p className="mt-1 text-sm text-muted">
                Sin ejercicios en este bloque.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {ejercicios.map((ejercicio) => (
                  <li
                    key={ejercicio.ejercicioId}
                    className="flex flex-wrap items-start justify-between gap-2 py-2"
                  >
                    <div className="min-w-0 wrap-break-word">
                      <span>{ejercicio.nombre}</span>
                      <FotoEjercicio
                        nombre={ejercicio.nombre}
                        foto={ejercicio.foto}
                      />
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Agregar ${ejercicio.nombre}`}
                      disabled={excluidos.has(ejercicio.ejercicioId)}
                      onClick={() => onAgregar(ejercicio)}
                    >
                      {excluidos.has(ejercicio.ejercicioId) ? (
                        <>
                          <Check aria-hidden="true" />
                          Agregado
                        </>
                      ) : (
                        <>
                          <Plus aria-hidden="true" />
                          Agregar
                        </>
                      )}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
