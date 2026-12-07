import type { PlanDetalle } from '../../planes';

export const sentadilla = {
  id: 9,
  nombre: 'Sentadilla',
  unidad: 'repeticiones',
  categoria: 'Fuerza',
};

export const ejercicio = {
  ejercicioId: 9,
  nombre: 'Sentadilla',
  orden: 1,
  foto: null,
};

export const plan: PlanDetalle = {
  id: 1,
  numeroPlan: 2,
  fechaDesde: '2026-12-01',
  fechaHasta: '2026-12-28',
  fechaRegistro: '2026-11-30T12:00:00Z',
  comentario: null,
  alumno: { id: 42, nombre: 'Alumno de prueba' },
  profesorId: 1,
  objetivo: { id: 1, nombre: 'Fuerza' },
  movilidad: [],
  core: [],
  dias: [{ id: 101, orden: 1, ejercicios: [ejercicio] }],
  prescripcionesSemanales: [],
  situacion: 'vigente',
};

export const estocada = {
  ...sentadilla,
  id: 11,
  nombre: 'Estocada',
  foto: '/foto-estocada.png',
};

export const page = (items: unknown[]) => ({
  items,
  page: 1,
  limit: 10,
  totalPages: 1,
});
