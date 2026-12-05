import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import type { PerfilAlumno } from '../types';
import { getPerfilAlumno } from './alumnos.service';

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
