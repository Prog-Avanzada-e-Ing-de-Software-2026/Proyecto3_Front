import { Calendar, CalendarRange } from 'lucide-react';
import { cn } from '../../../lib/cn';
import { formatDiaCalendarioArgentina } from '../../../lib/formatFechaArgentina';
import type { Agrupamiento } from '../types';
import { formatMesCalendario } from './asistencias-format';

interface Intervalo {
  desde: string;
  hasta: string;
  cantidad: number;
}

export function AsistenciasAgrupadasList({
  agrupamiento,
  intervalos,
}: {
  agrupamiento: Exclude<Agrupamiento, 'ninguno'>;
  intervalos: readonly Intervalo[];
}) {
  return (
    <ul
      aria-label={
        agrupamiento === 'semana'
          ? 'Entrenamientos por semana'
          : 'Entrenamientos por mes'
      }
      className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface"
    >
      {intervalos.map((intervalo) => {
        const mes = formatMesCalendario(intervalo.desde);
        const cantidad =
          intervalo.cantidad === 1 ? 'Entrenamiento' : 'Entrenamientos';

        return (
          <li
            key={intervalo.desde + '-' + intervalo.hasta}
            className="flex items-center gap-3 px-3 py-3 sm:px-4"
          >
            {agrupamiento === 'semana' ? (
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-canvas/50 text-lime-accent"
              >
                <CalendarRange className="size-6" />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-canvas/50 text-lime-accent"
              >
                <Calendar className="size-4" />
                <span className="text-[11px] font-medium">
                  {mes.abreviatura}
                </span>
              </span>
            )}
            <div className="min-w-0 flex-1">
              {agrupamiento === 'semana' ? (
                <p className="text-sm leading-snug font-medium text-cream sm:text-base">
                  Semana del {formatDiaCalendarioArgentina(intervalo.desde)} al{' '}
                  {formatDiaCalendarioArgentina(intervalo.hasta)}
                </p>
              ) : (
                <>
                  <p className="text-sm font-medium text-cream sm:text-base">
                    {mes.nombre} de {mes.anio}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDiaCalendarioArgentina(intervalo.desde)} –{' '}
                    {formatDiaCalendarioArgentina(intervalo.hasta)}
                  </p>
                </>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-end text-right">
              <span
                className={cn(
                  'text-2xl font-semibold tabular-nums',
                  intervalo.cantidad > 0 ? 'text-lime-accent' : 'text-muted',
                )}
              >
                {intervalo.cantidad}
              </span>
              <span className="text-xs text-muted">{cantidad}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
