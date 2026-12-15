function pad(value: number) {
  return String(value).padStart(2, '0');
}

/** Convierte un día ISO (YYYY-MM-DD) al formato visible dd/mm/yyyy. */
export function formatDateDisplay(iso: string) {
  const [year, month, day] = iso.split('-');
  return year && month && day ? `${day}/${month}/${year}` : '';
}

/** Convierte un día visible dd/mm/yyyy a ISO (YYYY-MM-DD); vacío si no coincide. */
export function parseDateDisplay(display: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(display);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : '';
}

/** Devuelve el día local actual con el formato YYYY-MM-DD de un input date. */
export function getLocalDateValue(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Devuelve la fecha y hora locales con el formato YYYY-MM-DDTHH:mm de datetime-local. */
export function getLocalDateTimeValue(date = new Date()) {
  return (
    `${getLocalDateValue(date)}T` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/** Indica si el día ISO de calendario no es posterior al día local actual. */
export function isLocalDateNotAfterToday(fecha: string) {
  return fecha <= getLocalDateValue();
}

/**
 * Indica si una fecha y hora ISO representan un instante válido que no supera
 * el momento actual. Los valores sin zona se interpretan en la zona local.
 */
export function isDateTimeNotAfterNow(fecha: string) {
  const date = new Date(fecha);
  return !Number.isNaN(date.getTime()) && date.getTime() <= Date.now();
}
