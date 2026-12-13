const argentinaLongDate = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Argentina/Buenos_Aires',
});

const argentinaFicha = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
  timeZone: 'America/Argentina/Buenos_Aires',
});

const utcLongDate = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const utcFicha = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
  timeZone: 'UTC',
});

const utcMonthLong = new Intl.DateTimeFormat('es-AR', {
  month: 'long',
  timeZone: 'UTC',
});

const utcMonthShort = new Intl.DateTimeFormat('es-AR', {
  month: 'short',
  timeZone: 'UTC',
});

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Interpreta un día ISO de calendario como medianoche UTC, sin conversión horaria. */
function calendarDate(fecha: string) {
  const [year, month, day] = fecha.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatFechaAsistencia(fecha: string) {
  const isCalendarDay = ISO_DAY.test(fecha);
  const date = isCalendarDay ? calendarDate(fecha) : new Date(fecha);
  const longDate = isCalendarDay ? utcLongDate : argentinaLongDate;
  const ficha = isCalendarDay ? utcFicha : argentinaFicha;
  const parts = ficha.formatToParts(date);
  const dia = parts.find(({ type }) => type === 'day')?.value ?? '';
  const mes = (parts.find(({ type }) => type === 'month')?.value ?? '')
    .replace('.', '')
    .toUpperCase();

  return { completa: capitalize(longDate.format(date)), dia, mes };
}

export function formatMesCalendario(fecha: string) {
  const date = calendarDate(fecha);
  return {
    nombre: capitalize(utcMonthLong.format(date)),
    abreviatura: utcMonthShort.format(date).replace('.', '').toUpperCase(),
    anio: fecha.slice(0, 4),
  };
}
