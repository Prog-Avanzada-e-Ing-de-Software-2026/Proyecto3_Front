import { afterEach, describe, expect, it, vi } from 'vitest';
import { profesorFormSchema } from './profesor-form.schema';

const datosValidos = {
  nombre: 'Ana Pérez',
  numeroDocumento: '12345678',
  numeroTelefono: '+54 9 11 1234 5678',
  fechaNacimiento: '01/03/1994',
  email: 'ana@example.test',
  fechaIngreso: '',
};

afterEach(() => {
  vi.useRealTimers();
});

function conFechaActual() {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 14, 12, 30, 0));
}

describe('profesor-form.schema', () => {
  it('acepta fechas límite válidas y transforma el ingreso a ISO', () => {
    conFechaActual();

    const resultado = profesorFormSchema.safeParse({
      ...datosValidos,
      fechaNacimiento: '14/12/2026',
      fechaIngreso: '2026-12-14T12:30',
    });

    expect(resultado.success).toBe(true);
    expect(resultado.success ? resultado.data.fechaNacimiento : null).toBe(
      '2026-12-14',
    );
    expect(resultado.success ? resultado.data.fechaIngreso : null).toBe(
      new Date('2026-12-14T12:30').toISOString(),
    );
  });

  it('deja vacío el ingreso opcional como undefined', () => {
    conFechaActual();

    const resultado = profesorFormSchema.safeParse(datosValidos);

    expect(resultado.success).toBe(true);
    expect(
      resultado.success ? resultado.data.fechaIngreso : null,
    ).toBeUndefined();
  });

  it('rechaza un teléfono con formato inválido y acepta el formato admitido', () => {
    const invalido = profesorFormSchema.safeParse({
      ...datosValidos,
      numeroTelefono: '1234',
    });
    expect(invalido.success).toBe(false);
    expect(invalido.success ? [] : invalido.error.issues).toEqual([
      expect.objectContaining({
        path: ['numeroTelefono'],
        message: 'Ingresá un teléfono de 7 a 15 dígitos con un formato válido.',
      }),
    ]);

    expect(
      profesorFormSchema.safeParse({
        ...datosValidos,
        numeroTelefono: '+54 9 11 1234 5678',
      }).success,
    ).toBe(true);
  });

  it('rechaza nacimiento posterior a hoy e ingreso futuro sin transformarlos', () => {
    conFechaActual();

    const nacimiento = profesorFormSchema.safeParse({
      ...datosValidos,
      fechaNacimiento: '15/12/2026',
    });
    expect(nacimiento.success).toBe(false);
    expect(nacimiento.success ? [] : nacimiento.error.issues).toEqual([
      expect.objectContaining({
        path: ['fechaNacimiento'],
        message: 'La fecha de nacimiento no puede ser posterior a hoy.',
      }),
    ]);

    const ingreso = profesorFormSchema.safeParse({
      ...datosValidos,
      fechaIngreso: '2026-12-14T12:31',
    });
    expect(ingreso.success).toBe(false);
    expect(ingreso.success ? [] : ingreso.error.issues).toEqual([
      expect.objectContaining({
        path: ['fechaIngreso'],
        message:
          'La fecha de ingreso no puede ser posterior al momento actual.',
      }),
    ]);
  });
});
