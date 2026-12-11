const argentinaDate = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'medium',
  timeZone: 'America/Argentina/Buenos_Aires',
});

/** Formatea una fecha y hora ISO con zona para mostrar el día en Buenos Aires. */
export function formatFechaArgentina(fecha: string) {
  return argentinaDate.format(new Date(fecha));
}

/** Convierte un día ISO de calendario al formato visible dd/mm/aaaa. */
export function formatDiaCalendarioArgentina(fecha: string) {
  const [year, month, day] = fecha.split('-');
  return `${day}/${month}/${year}`;
}
