import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface DataChartProps {
  kind: 'bar' | 'line'; // Elige entre barras y línea.
  title: string;
  unit: string; // Nombre de la serie que aparece en el tooltip.
  data: { label: string; value: number | null; tooltipLabel?: string }[]; // null indica un valor faltante.
}

export default function DataChart({ kind, title, unit, data }: DataChartProps) {
  return (
    <figure
      aria-label={title}
      className="min-w-0 rounded-xl border border-line bg-surface px-2 py-4"
    >
      <figcaption className="mb-3 px-2 font-semibold">{title}</figcaption>
      <section
        aria-label="Desplazá horizontalmente para recorrer todos los intervalos"
        className="min-w-0 overflow-x-auto"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- El foco permite desplazar el gráfico con el teclado.
        tabIndex={0}
      >
        {/* 40 px del eje Y, 16 de margen derecho y 32 por punto para seleccionarlo. */}
        <div style={{ minWidth: 40 + 16 + data.length * 32 }}>
          <ComposedChart
            responsive
            style={{ width: '100%', height: 260 }}
            title={title}
            data={data}
            margin={{ top: 8, right: 16, bottom: 8, left: 0 }}
          >
            {/* Las guías horizontales ayudan a leer los valores del eje Y. */}
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            {/* El eje X usa label y deja espacio entre etiquetas para evitar que se superpongan. */}
            <XAxis
              dataKey="label"
              stroke="var(--color-muted)"
              tick={{ fontSize: 9 }}
              interval="preserveStartEnd"
            />
            {/* El eje Y permite marcas decimales solo para los gráficos de línea. */}
            <YAxis
              stroke="var(--color-muted)"
              tick={{ fontSize: 11 }}
              width={40}
              allowDecimals={kind !== 'bar'}
            />
            {/* Muestra el dato bajo el cursor y resalta su posición en el gráfico. */}
            <Tooltip
              labelFormatter={(label, entries) => {
                const intervalo = entries[0]?.payload?.tooltipLabel;
                return intervalo ? `${label} · ${intervalo}` : label;
              }}
              cursor={{
                stroke: 'var(--color-line)',
                fill: 'var(--color-line)',
              }}
              contentStyle={{
                backgroundColor: 'var(--color-canvas)',
                borderColor: 'var(--color-line)',
                borderRadius: 8,
                maxWidth: 'min(16rem, calc(100vw - 4rem))',
                whiteSpace: 'normal',
              }}
            />
            {/* Ambas series leen value. Las barras tienen un ancho máximo y la línea marca cada punto. */}
            {kind === 'bar' ? (
              <Bar
                name={unit}
                dataKey="value"
                fill="var(--color-lime-accent)"
                maxBarSize={56}
                minPointSize={3}
              />
            ) : (
              <Line
                name={unit}
                dataKey="value"
                stroke="var(--color-lime-accent)"
                strokeWidth={2}
                dot={{ r: 4, fill: 'var(--color-lime-accent)' }}
              />
            )}
          </ComposedChart>
        </div>
      </section>
    </figure>
  );
}
