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

export function formatearFechaRegistro(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date(iso));
}
