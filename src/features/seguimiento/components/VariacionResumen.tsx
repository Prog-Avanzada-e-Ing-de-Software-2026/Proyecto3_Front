import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import type { Evolucion } from '../types';
const diferencia = new Intl.NumberFormat('es-AR', {
  signDisplay: 'exceptZero',
  maximumFractionDigits: 2,
});
export function VariacionResumen({
  evolucion,
  unidad,
}: {
  evolucion: Evolucion;
  unidad: string;
}) {
  const { primera, ultima, variacion } = evolucion;
  return (
    <section className="grid gap-3 rounded-xl border border-line bg-surface p-4">
      <h3 className="font-semibold">Variación en el período</h3>
      {variacion && primera && ultima ? (
        <>
          <div className="flex flex-wrap gap-x-5 gap-y-2 font-semibold">
            <span>
              {diferencia.format(variacion.cantidad)} {unidad}
            </span>
            <span>
              {variacion.peso === null
                ? 'Sin variación de peso disponible'
                : diferencia.format(variacion.peso) + ' kg'}
            </span>
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[
              { label: 'Primer entrenamiento', marca: primera },
              { label: 'Último entrenamiento', marca: ultima },
            ].map(({ label, marca }) => (
              <div key={label}>
                <dt className="text-muted">{label}</dt>
                <dd>
                  {formatFechaArgentina(marca.fecha)} · {marca.cantidad}{' '}
                  {unidad} ·{' '}
                  {marca.peso === null
                    ? 'Sin peso registrado'
                    : marca.peso + ' kg'}
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p>Se necesitan dos entrenamientos para comparar.</p>
      )}
    </section>
  );
}
