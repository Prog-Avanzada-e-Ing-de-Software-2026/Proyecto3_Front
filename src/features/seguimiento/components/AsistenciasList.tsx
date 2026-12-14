import { formatFechaAsistencia } from './asistencias-format';

export function AsistenciasList({ fechas }: { fechas: readonly string[] }) {
  return (
    <ul aria-label="Fechas de asistencia" className="divide-y divide-line">
      {fechas.map((fecha, index) => {
        const { completa, dia, mes } = formatFechaAsistencia(fecha);
        return (
          <li
            key={fecha + '-' + index}
            className="flex items-center gap-3 px-3 py-3 sm:px-4"
          >
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-canvas/50"
            >
              <span className="text-[11px] font-medium text-lime-accent">
                {mes}
              </span>
              <span className="text-xl font-semibold text-cream tabular-nums">
                {dia}
              </span>
            </span>
            <time
              dateTime={fecha}
              className="min-w-0 text-sm font-medium text-cream sm:text-base"
            >
              {completa}
            </time>
          </li>
        );
      })}
    </ul>
  );
}
