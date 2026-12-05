import { formatearFechaRegistro, formatearPeriodo } from '../lib/plan-format';
import type {
  EjercicioDelPlanDetalle,
  PlanDetalle as PlanDetalleModel,
} from '../types';

function Ejercicios({ items }: { items: readonly EjercicioDelPlanDetalle[] }) {
  const ordenados = items.slice().sort((a, b) => a.orden - b.orden);

  if (ordenados.length === 0) {
    return <p className="text-sm text-muted">Sin ejercicios.</p>;
  }

  return (
    <ol className="grid gap-2">
      {ordenados.map((ejercicio) => (
        <li
          key={`${ejercicio.orden}-${ejercicio.ejercicioId}`}
          className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2"
        >
          <span className="w-4 text-sm text-muted">{ejercicio.orden}</span>
          {ejercicio.foto && (
            <img
              src={ejercicio.foto}
              alt=""
              className="size-8 rounded-lg object-cover"
            />
          )}
          <span className="text-sm">{ejercicio.nombre}</span>
        </li>
      ))}
    </ol>
  );
}

export function PlanDetalle({ plan }: { plan: PlanDetalleModel }) {
  const dias = plan.dias.slice().sort((a, b) => a.orden - b.orden);
  const prescripciones = plan.prescripcionesSemanales
    .slice()
    .sort((a, b) => a.nroSemana - b.nroSemana);

  return (
    <article className="grid gap-6">
      <header className="grid gap-1">
        <h1 className="text-2xl font-bold">
          Plan #{plan.numeroPlan} · {plan.objetivo.nombre}
        </h1>
        <p className="text-sm text-muted">
          Alumno: <span className="text-cream">{plan.alumno.nombre}</span>
        </p>
        <p className="text-sm text-muted">
          {formatearPeriodo(plan.fechaDesde, plan.fechaHasta)}
        </p>
        <p className="text-sm text-muted">
          Registrado:{' '}
          <time dateTime={plan.fechaRegistro} className="text-cream">
            {formatearFechaRegistro(plan.fechaRegistro)}
          </time>
        </p>
        <p className="text-sm text-muted">
          {prescripciones.length} semanas · {dias.length}{' '}
          {dias.length === 1 ? 'día' : 'días'}
        </p>
        {plan.comentario && (
          <p className="text-sm text-muted">Comentario: {plan.comentario}</p>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="grid gap-3 rounded-2xl border border-line p-4">
          <h2 className="text-lg font-semibold">Movilidad</h2>
          <Ejercicios items={plan.movilidad} />
        </section>
        <section className="grid gap-3 rounded-2xl border border-line p-4">
          <h2 className="text-lg font-semibold">Core</h2>
          <Ejercicios items={plan.core} />
        </section>
      </div>

      <section className="grid gap-4">
        <h2 className="text-lg font-semibold">Días de fuerza</h2>
        {dias.map((dia) => (
          <section
            key={dia.orden}
            className="grid gap-3 rounded-2xl border border-line p-4"
          >
            <h3 className="font-semibold">Día {dia.orden}</h3>
            <Ejercicios items={dia.ejercicios} />
          </section>
        ))}
      </section>

      <section className="grid gap-3 rounded-2xl border border-line p-4">
        <h2 className="text-lg font-semibold">Prescripción semanal</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="text-xs text-muted uppercase">
                <th scope="col" className="px-2 py-2 text-start font-medium">
                  Sem
                </th>
                <th scope="col" className="px-2 py-2 text-start font-medium">
                  Series
                </th>
                <th scope="col" className="px-2 py-2 text-start font-medium">
                  Cant.
                </th>
                <th scope="col" className="px-2 py-2 text-start font-medium">
                  RIR
                </th>
                <th scope="col" className="px-2 py-2 text-start font-medium">
                  Descanso
                </th>
              </tr>
            </thead>
            <tbody>
              {prescripciones.map((prescripcion) => (
                <tr key={prescripcion.nroSemana}>
                  <th scope="row" className="px-2 py-2 text-start font-medium">
                    Sem {prescripcion.nroSemana}
                  </th>
                  <td className="px-2 py-2">{prescripcion.series}</td>
                  <td className="px-2 py-2">{prescripcion.cantidadObjetivo}</td>
                  <td className="px-2 py-2">{prescripcion.rir ?? '—'}</td>
                  <td className="px-2 py-2">
                    {prescripcion.segundosDeDescanso ?? '—'} s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
