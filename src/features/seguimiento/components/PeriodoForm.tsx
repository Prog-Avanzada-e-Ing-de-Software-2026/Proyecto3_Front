import { RangoFechasForm } from '../../../components/forms/RangoFechasForm';
import type { PeriodoSeguimiento } from '../types';

export function PeriodoForm({
  periodo,
  onChange,
}: {
  periodo: PeriodoSeguimiento;
  onChange: (periodo: PeriodoSeguimiento) => void;
}) {
  return (
    <div className="flex flex-wrap items-start gap-4">
      <RangoFechasForm
        initialRequiredRange={{
          fechaDesde: periodo.fechaDesde,
          fechaHasta: periodo.fechaHasta,
        }}
        onApply={(rango) => {
          if (!rango.fechaDesde || !rango.fechaHasta) return;
          onChange({
            ...periodo,
            fechaDesde: rango.fechaDesde,
            fechaHasta: rango.fechaHasta,
          });
        }}
      />
      <label className="grid gap-2 text-sm font-medium">
        Agrupar por
        <select
          className="min-h-11 rounded-xl border border-line bg-surface px-3"
          value={periodo.agruparPor}
          onChange={(e) =>
            onChange({
              ...periodo,
              agruparPor: e.target.value as PeriodoSeguimiento['agruparPor'],
            })
          }
        >
          <option value="ninguno">Sin agrupar</option>
          <option value="semana">Semana</option>
          <option value="mes">Mes</option>
        </select>
      </label>
    </div>
  );
}

export function getPeriodoSeguimientoInicial(
  meses: 1 | 6,
  hoy = new Date(),
): PeriodoSeguimiento {
  const fechaHasta = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(hoy);
  const [year, month, day] = fechaHasta.split('-').map(Number);
  const fechaDesde = new Date(Date.UTC(year, month - meses, 0));
  fechaDesde.setUTCDate(Math.min(day, fechaDesde.getUTCDate()));
  return {
    fechaDesde: fechaDesde.toISOString().slice(0, 10),
    fechaHasta,
    agruparPor: 'ninguno',
  };
}
