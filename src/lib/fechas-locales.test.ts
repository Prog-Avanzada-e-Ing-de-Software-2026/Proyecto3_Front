import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getLocalDateValue,
  getLocalDateTimeValue,
  isDateTimeNotAfterNow,
  isLocalDateNotAfterToday,
} from './fechas-locales';

afterEach(() => {
  vi.useRealTimers();
});

describe('fechas locales', () => {
  it('formatea día y fecha hora locales con ceros a la izquierda', () => {
    const fecha = new Date(2026, 0, 5, 7, 3);

    expect(getLocalDateValue(fecha)).toBe('2026-01-05');
    expect(getLocalDateTimeValue(fecha)).toBe('2026-01-05T07:03');
  });

  it('compara días de calendario y momentos locales contra el ahora', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 14, 12, 30, 0));

    expect(isLocalDateNotAfterToday('2026-12-14')).toBe(true);
    expect(isLocalDateNotAfterToday('2026-12-15')).toBe(false);
    expect(isDateTimeNotAfterNow('2026-12-14T12:30')).toBe(true);
    expect(isDateTimeNotAfterNow('2026-12-14T12:31')).toBe(false);
    expect(isDateTimeNotAfterNow('fecha inválida')).toBe(false);
  });
});
