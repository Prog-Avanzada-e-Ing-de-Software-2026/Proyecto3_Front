import { formatDiaCalendarioArgentina } from '../../../lib/formatFechaArgentina';
import type { PeriodoSeguimiento } from '../types';

export function AsistenciasResumen({
  periodo,
  total,
}: {
  periodo: PeriodoSeguimiento;
  total: number;
}) {
  const cantidad = total === 1 ? 'Entrenamiento' : 'Entrenamientos';

  return (
    <div className="grid gap-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-sm font-medium text-cream">
          Registro de actividad
        </h3>
        <span className="text-3xl font-bold text-lime-accent tabular-nums">
          {total}
        </span>
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-xs text-muted">
          {formatDiaCalendarioArgentina(periodo.fechaDesde)} —{' '}
          {formatDiaCalendarioArgentina(periodo.fechaHasta)}
        </p>
        <span className="text-xs text-muted">{cantidad}</span>
      </div>
    </div>
  );
}
