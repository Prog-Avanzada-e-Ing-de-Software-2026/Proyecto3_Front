import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import type { PerfilAlumno } from '../types';
import { getAlumnosAsignados, getPerfilAlumno } from './alumnos.service';

afterEach(() => vi.restoreAllMocks());

it('returns the full alumno profile for callers to consume', async () => {
  const perfil: PerfilAlumno = {
    id: 42,
    nombre: 'Ana Pérez',
    fechaNacimiento: '2000-01-15',
    numeroDocumento: '12345678',
    numeroTelefono: '5551234',
    fechaIngreso: '2026-01-10T12:00:00.000Z',
    observaciones: null,
    profesorAsignado: { id: 12, nombre: 'Juan Ruiz' },
  };
  const signal = new AbortController().signal;
  const get = vi.spyOn(api, 'get').mockResolvedValue(perfil);

  await expect(getPerfilAlumno(signal)).resolves.toEqual(perfil);
  expect(get).toHaveBeenCalledWith('/alumnos/me', { signal });
});

it('consulta los alumnos asignados con búsqueda y paginación', async () => {
  const pagina = {
    items: [{ id: 2, nombre: 'Sofía', activo: true }],
    page: 1,
    limit: 10,
    totalPages: 1,
  };
  const get = vi.spyOn(api, 'get').mockResolvedValue(pagina);

  await expect(
    getAlumnosAsignados({ nombre: 'so', page: 1, limit: 10 }),
  ).resolves.toBe(pagina);
  expect(get).toHaveBeenCalledWith('/alumnos/asignados', {
    params: { nombre: 'so', page: 1, limit: 10 },
    signal: undefined,
  });
});
