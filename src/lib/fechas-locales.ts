function pad(value: number) {
  return String(value).padStart(2, '0');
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
