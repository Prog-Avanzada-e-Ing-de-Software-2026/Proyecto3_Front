import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import type { Evolucion } from '../types';
export function ExtremosResumen({
  evolucion,
  unidad,
}: {
  evolucion: Evolucion;
  unidad: string;
}) {
  const { primera, ultima } = evolucion;
  if (!primera || !ultima) return null;
  return (
    <dl className="grid gap-3 rounded-xl border border-line bg-surface p-4 text-sm sm:grid-cols-2">
      {[
        { label: 'Mejor serie del primer entrenamiento', mejorSerie: primera },
        { label: 'Mejor serie del último entrenamiento', mejorSerie: ultima },
      ].map(({ label, mejorSerie }) => (
        <div key={label}>
          <dt className="text-muted">{label}</dt>
          <dd>
            {formatFechaArgentina(mejorSerie.fecha)} · {mejorSerie.cantidad}{' '}
            {unidad} ·{' '}
            {mejorSerie.peso === null
              ? 'Sin peso registrado'
              : mejorSerie.peso + ' kg'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
