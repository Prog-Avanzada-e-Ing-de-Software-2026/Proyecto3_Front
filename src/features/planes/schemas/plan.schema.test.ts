import { describe, expect, it } from 'vitest';
import {
  formatDateDisplay,
  getLocalDateValue,
} from '../../../lib/fechas-locales';
import {
  crearPlanFormSchemaParaEdicion,
  planFormSchema,
  prescripcionPorDefecto,
} from './plan.schema';

function fechaRelativa(dias: number) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  return formatDateDisplay(getLocalDateValue(fecha));
}

const ejercicio = {
  id: 1,
  nombre: 'Sentadilla',
  categoria: 'Fuerza',
  material: null,
  unidad: 'Repeticiones',
  descripcion: null,
  foto: null,
};

function valores(overrides: Record<string, unknown> = {}) {
  return {
    fechaDesde: '05/01/2099',
    cantidadSemanas: 4,
    alumnoId: 20,
    objetivoId: 3,
    comentario: '',
    movilidad: [ejercicio],
    core: [{ ...ejercicio, id: 2 }],
    dias: [{ fuerza: [{ ...ejercicio, id: 3 }] }],
    prescripcionesSemanales: [1, 2, 3, 4].map(() => ({
      ...prescripcionPorDefecto,
    })),
    ...overrides,
  };
}

function mensajes(
  resultado: ReturnType<typeof planFormSchema.safeParse>,
): string[] {
  if (resultado.success) return [];
  return resultado.error.issues.map((issue) => issue.message);
}

describe('planFormSchema', () => {
  it('acepta un plan completo dentro de los límites', () => {
    const resultado = planFormSchema.safeParse(valores());
    expect(resultado.success).toBe(true);
    expect(resultado.success ? resultado.data.fechaDesde : null).toBe(
      '2099-01-05',
    );
  });

  it('exige formato de fecha y entre 4 y 12 semanas', () => {
    expect(
      mensajes(planFormSchema.safeParse(valores({ fechaDesde: '2099-01-05' }))),
    ).toContain('Usá el formato dd/mm/aaaa.');
    expect(
      mensajes(planFormSchema.safeParse(valores({ cantidadSemanas: 3 }))),
    ).toContain('La cantidad de semanas debe ser mayor o igual a 4.');
    expect(
      mensajes(planFormSchema.safeParse(valores({ cantidadSemanas: 13 }))),
    ).toContain('La cantidad de semanas debe ser menor o igual a 12.');
  });

  it('rechaza una fecha de inicio anterior a hoy y acepta hoy o futura', () => {
    expect(
      mensajes(
        planFormSchema.safeParse(valores({ fechaDesde: fechaRelativa(-1) })),
      ),
    ).toContain('La fecha de inicio no puede ser anterior a hoy.');
    expect(
      planFormSchema.safeParse(valores({ fechaDesde: fechaRelativa(0) }))
        .success,
    ).toBe(true);
    expect(
      planFormSchema.safeParse(valores({ fechaDesde: fechaRelativa(1) }))
        .success,
    ).toBe(true);
  });

  it('permite conservar la fecha original al modificar un plan', () => {
    const schema = crearPlanFormSchemaParaEdicion('2020-01-01');
    const conservada = schema.safeParse(valores({ fechaDesde: '01/01/2020' }));
    expect(conservada.success).toBe(true);
    expect(conservada.success ? conservada.data.fechaDesde : null).toBe(
      '2020-01-01',
    );
    expect(
      mensajes(schema.safeParse(valores({ fechaDesde: '02/01/2020' }))),
    ).toContain('La fecha de inicio no puede ser anterior a hoy.');
  });

  it('exige movilidad, core y al menos un día con fuerza', () => {
    expect(
      mensajes(planFormSchema.safeParse(valores({ movilidad: [] }))),
    ).toContain('Agregá al menos un ejercicio de movilidad.');
    expect(mensajes(planFormSchema.safeParse(valores({ core: [] })))).toContain(
      'Agregá al menos un ejercicio de core.',
    );
    expect(
      mensajes(planFormSchema.safeParse(valores({ dias: [{ fuerza: [] }] }))),
    ).toContain('Cada día necesita al menos un ejercicio de fuerza.');
    expect(mensajes(planFormSchema.safeParse(valores({ dias: [] })))).toContain(
      'Agregá al menos un día de fuerza.',
    );
  });

  it('rechaza más de 5 días y más de 1000 caracteres de comentario', () => {
    const seisDias = Array.from({ length: 6 }, () => ({ fuerza: [ejercicio] }));
    expect(
      mensajes(planFormSchema.safeParse(valores({ dias: seisDias }))),
    ).toContain('El plan admite hasta 5 días de fuerza.');
    expect(
      mensajes(
        planFormSchema.safeParse(valores({ comentario: 'a'.repeat(1001) })),
      ),
    ).toContain('El comentario debe tener 1000 caracteres como máximo.');
  });

  it('exige exactamente una prescripción por semana y sus cuatro datos', () => {
    expect(
      mensajes(
        planFormSchema.safeParse(
          valores({ prescripcionesSemanales: [prescripcionPorDefecto] }),
        ),
      ),
    ).toContain('Debe haber exactamente una prescripción por semana.');

    expect(
      mensajes(
        planFormSchema.safeParse(
          valores({
            prescripcionesSemanales: [
              { ...prescripcionPorDefecto, series: 0 },
              prescripcionPorDefecto,
              prescripcionPorDefecto,
              prescripcionPorDefecto,
            ],
          }),
        ),
      ),
    ).toContain('Las series deben ser mayores o iguales a 1.');
  });
});
