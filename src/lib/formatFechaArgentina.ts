const argentinaDate = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'medium',
  timeZone: 'America/Argentina/Buenos_Aires',
});

/** Formatea una fecha y hora ISO con zona para mostrar el día en Buenos Aires. */
export function formatFechaArgentina(fecha: string) {
  return argentinaDate.format(new Date(fecha));
}
