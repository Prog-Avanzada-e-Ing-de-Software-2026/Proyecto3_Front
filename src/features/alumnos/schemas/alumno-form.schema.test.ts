import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  alumnoCreateSchema,
  alumnoDatosSchema,
  alumnoEditSchema,
} from './alumno-form.schema';

const datosValidos = {
  nombre: 'Sofía Pérez',
  numeroDocumento: '12345678',
  numeroTelefono: '+54 9 11 1234 5678',
  fechaNacimiento: '15/01/2000',
  email: 'sofia@example.test',
  fechaIngreso: '',
  observaciones: 'Sin lesiones',
};

afterEach(() => {
  vi.useRealTimers();
});

function conFechaActual() {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 14, 12, 30, 0));
}

describe('alumno-form.schema', () => {
  it('acepta nacimiento hoy e ingreso en el minuto actual', () => {
    conFechaActual();

    const resultado = alumnoDatosSchema.safeParse({
      ...datosValidos,
      fechaNacimiento: '14/12/2026',
      fechaIngreso: '2026-12-14T12:30',
    });

    expect(resultado.success).toBe(true);
    expect(resultado.success ? resultado.data.fechaNacimiento : null).toBe(
      '2026-12-14',
    );
  });

  it('rechaza nacimiento posterior a hoy y conserva el error de formato', () => {
    conFechaActual();

    const futura = alumnoEditSchema.safeParse({
      ...datosValidos,
      fechaNacimiento: '15/12/2026',
    });
    expect(futura.success).toBe(false);
    expect(futura.success ? [] : futura.error.issues).toEqual([
      expect.objectContaining({
        path: ['fechaNacimiento'],
        message: 'La fecha de nacimiento no puede ser posterior a hoy.',
      }),
    ]);

    const invalida = alumnoDatosSchema.safeParse({
      ...datosValidos,
      fechaNacimiento: '2026-12-15',
    });
    expect(invalida.success).toBe(false);
    expect(invalida.success ? [] : invalida.error.issues).toEqual([
      expect.objectContaining({
        path: ['fechaNacimiento'],
        message: 'Ingresá una fecha de nacimiento válida.',
      }),
    ]);
  });

  it('rechaza ingreso posterior al momento actual aunque sea del mismo día', () => {
    conFechaActual();

    const resultado = alumnoEditSchema.safeParse({
      ...datosValidos,
      fechaIngreso: '2026-12-14T12:31',
    });

    expect(resultado.success).toBe(false);
    expect(resultado.success ? [] : resultado.error.issues).toEqual([
      expect.objectContaining({
        path: ['fechaIngreso'],
        message:
          'La fecha de ingreso no puede ser posterior al momento actual.',
      }),
    ]);
  });

  it('mantiene la exigencia de profesor en el alta y la opcionalidad de ingreso', () => {
    conFechaActual();

    const sinProfesor = alumnoCreateSchema.safeParse(datosValidos);
    expect(sinProfesor.success).toBe(false);
    expect(sinProfesor.success ? [] : sinProfesor.error.issues).toEqual([
      expect.objectContaining({
        path: ['profesorId'],
        message: 'Seleccioná un profesor activo.',
      }),
    ]);

    expect(
      alumnoCreateSchema.safeParse({ ...datosValidos, profesorId: 3 }).success,
    ).toBe(true);
  });

  it('compara fechas UTC explícitas como instantes', () => {
    conFechaActual();

    const instantePasado = new Date(Date.now() - 60_000);
    const haceUnMinuto = instantePasado.toISOString().slice(0, 16) + 'Z';
    const instanteFuturo = new Date(Date.now() + 60_000);
    const dentroDeUnMinuto = instanteFuturo.toISOString().slice(0, 16) + 'Z';

    expect(
      alumnoDatosSchema.safeParse({
        ...datosValidos,
        fechaIngreso: haceUnMinuto,
      }).success,
    ).toBe(true);
    expect(
      alumnoDatosSchema.safeParse({
        ...datosValidos,
        fechaIngreso: dentroDeUnMinuto,
      }).success,
    ).toBe(false);
  });
});
