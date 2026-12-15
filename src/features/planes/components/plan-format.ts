const MESES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

export function formatearFecha(fecha: string): string {
  const [, mes, dia] = fecha.split('-');
  const numeroMes = Number(mes);
  return `${Number(dia)} ${MESES[numeroMes - 1] ?? ''}`.trim();
}

export function formatearPeriodo(desde: string, hasta: string): string {
  return `${formatearFecha(desde)} – ${formatearFecha(hasta)}`;
}

/** Calcula la fecha de fin inclusiva con la misma aritmética UTC del backend. */
export function calcularFechaHasta(
  fechaDesde: string,
  cantidadSemanas: number,
): string | null {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaDesde);
  if (
    coincidencia === null ||
    !Number.isInteger(cantidadSemanas) ||
    cantidadSemanas <= 0
  ) {
    return null;
  }

  const fecha = new Date(
    Date.UTC(
      Number(coincidencia[1]),
      Number(coincidencia[2]) - 1,
      Number(coincidencia[3]),
    ),
  );
  fecha.setUTCDate(fecha.getUTCDate() + cantidadSemanas * 7 - 1);
  return fecha.toISOString().slice(0, 10);
}

export function formatearFechaRegistro(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date(iso));
}
