import { Dumbbell } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { EjercicioSelector, type Ejercicio } from '../../ejercicios';
import { AsistenciasSection } from './AsistenciasSection';
import { RecordSection } from './RecordSection';
import { EvolucionSection } from './EvolucionSection';
import { SeguimientoInfoButton } from './SeguimientoInfoButton';

const secciones = ['Asistencias', 'Récord', 'Evolución'] as const;

export function SeguimientoAlumno({ alumnoId }: { alumnoId: number }) {
  const [seccion, setSeccion] =
    useState<(typeof secciones)[number]>('Asistencias');
  const [ejercicio, setEjercicio] = useState<Ejercicio | null>(null);
  const [selector, setSelector] = useState(false);
  return (
    <section
      aria-label="Consultas de seguimiento"
      className="grid min-w-0 gap-5"
    >
      <fieldset aria-label="Consulta" className="flex flex-wrap gap-2">
        {secciones.map((item) => (
          <div key={item} className="flex items-center">
            <Button
              variant={item === seccion ? 'default' : 'outline'}
              aria-pressed={item === seccion}
              onClick={() => {
                setSeccion(item);
                if (item !== 'Asistencias' && !ejercicio) setSelector(true);
              }}
            >
              {item}
            </Button>
            {item === seccion && item !== 'Asistencias' && (
              <SeguimientoInfoButton consulta={item} />
            )}
          </div>
        ))}
      </fieldset>
      {seccion === 'Asistencias' ? (
        <AsistenciasSection alumnoId={alumnoId} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            {ejercicio && (
              <h2 className="text-xl font-semibold">{ejercicio.nombre}</h2>
            )}
            {ejercicio && (
              <Button variant="outline" onClick={() => setSelector(true)}>
                <Dumbbell aria-hidden="true" />
                Cambiar ejercicio
              </Button>
            )}
          </div>
          {selector && (
            <EjercicioSelector
              onClose={() => setSelector(false)}
              onSelect={(item) => {
                setEjercicio(item);
                setSelector(false);
              }}
            />
          )}
          {ejercicio &&
            (seccion === 'Récord' ? (
              <RecordSection alumnoId={alumnoId} ejercicio={ejercicio} />
            ) : (
              <EvolucionSection
                key={ejercicio.id}
                alumnoId={alumnoId}
                ejercicio={ejercicio}
              />
            ))}
          {!ejercicio && (
            <EmptyState
              icon={Dumbbell}
              title={
                seccion === 'Récord'
                  ? 'Seleccioná un ejercicio para ver el récord'
                  : 'Seleccioná un ejercicio para ver la evolución'
              }
              action={
                <Button variant="outline" onClick={() => setSelector(true)}>
                  <Dumbbell aria-hidden="true" />
                  Elegir ejercicio
                </Button>
              }
            />
          )}
        </>
      )}
    </section>
  );
}
