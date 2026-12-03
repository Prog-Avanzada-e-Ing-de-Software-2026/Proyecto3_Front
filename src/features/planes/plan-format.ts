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
