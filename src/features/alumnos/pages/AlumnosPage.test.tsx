import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import type { AlumnoNomina } from '../types';
import { AlumnosPage } from './AlumnosPage';

const alumno: AlumnoNomina = {
  id: 4,
  nombre: 'Sofía Pérez',
  numeroDocumento: '12345678',
  numeroTelefono: '+54 9 11 1234 5678',
  fechaNacimiento: '2000-01-15',
  fechaIngreso: '2026-11-07T13:00:00Z',
  observaciones: null,
  email: 'sofia@example.test',
  activo: true,
  profesorAsignado: null,
};

const nomina = { items: [alumno], page: 1, limit: 10, totalPages: 2 };

function renderNomina() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AlumnosPage />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

beforeAll(mockNativeDialog);
afterEach(() => vi.restoreAllMocks());

describe('Búsquedas por nombre en Alumnos', () => {
  it('aplica el nombre con Enter, conserva otros filtros y permite limpiar', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue(nomina);
    const user = renderNomina();
    const checkRequest = (params: Record<string, string | number>) =>
      waitFor(() =>
        expect(get).toHaveBeenLastCalledWith(
          '/alumnos/nomina',
          expect.objectContaining({ params }),
        ),
      );
    await screen.findByRole('cell', { name: alumno.nombre });
    await user.click(screen.getByRole('combobox', { name: 'Estado' }));
    await user.click(screen.getByRole('option', { name: 'Activos' }));
    await user.selectOptions(screen.getByLabelText('Filas por página'), '25');
    await checkRequest({ activo: 'true', page: 1, limit: 25 });
    const siguiente = screen.getByRole('button', { name: 'Siguiente' });
    await waitFor(() => expect(siguiente).toBeEnabled());
    await user.click(siguiente);
    await checkRequest({ activo: 'true', page: 2, limit: 25 });

    const nombre = screen.getByRole('searchbox', { name: 'Buscar por nombre' });
    const consultas = get.mock.calls.length;
    await user.type(nombre, ' so ');
    expect(get).toHaveBeenCalledTimes(consultas);
    expect(screen.getByRole('cell', { name: alumno.nombre })).toBeVisible();
    await user.keyboard('{Enter}');
    await checkRequest({ nombre: 'so', activo: 'true', page: 1, limit: 25 });
    await user.clear(nombre);
    await user.keyboard('{Enter}');
    await checkRequest({ activo: 'true', page: 1, limit: 25 });

    get.mockResolvedValueOnce({ ...nomina, items: [], totalPages: 0 });
    await user.type(nombre, 'inexistente{Enter}');
    const limpiar = await screen.findByRole('button', {
      name: 'Limpiar filtros',
    });
    await user.type(nombre, ' pendiente');
    await user.click(limpiar);
    await checkRequest({ page: 1, limit: 25 });
    expect(nombre).toHaveValue('');
    expect(screen.getByRole('combobox', { name: 'Estado' })).toHaveTextContent(
      'Todos',
    );
  });

  it.each([
    { boton: 'Nuevo alumno', titulo: 'Nuevo alumno' },
    { boton: 'Asignar profesor a Sofía Pérez', titulo: 'Asignar profesor' },
  ])(
    'busca un profesor activo sin enviar $titulo',
    async ({ boton, titulo }) => {
      const profesores = {
        items: [{ id: 5, nombre: 'Ana Pérez' }],
        page: 1,
        limit: 10,
        totalPages: 2,
      };
      const get = vi
        .spyOn(api, 'get')
        .mockResolvedValueOnce(nomina)
        .mockResolvedValue(profesores);
      const post = vi.spyOn(api, 'post');
      const put = vi.spyOn(api, 'put');
      const user = renderNomina();
      await user.click(await screen.findByRole('button', { name: boton }));
      const dialogo = within(screen.getByRole('dialog', { name: titulo }));
      if (titulo === 'Nuevo alumno') {
        await user.type(
          dialogo.getByRole('textbox', { name: 'Nombre' }),
          'Alumno nuevo',
        );
      }
      await user.click(
        await dialogo.findByRole('button', { name: 'Ana Pérez' }),
      );
      await user.click(dialogo.getByRole('button', { name: 'Siguiente' }));
      await waitFor(() =>
        expect(get).toHaveBeenLastCalledWith(
          '/profesores',
          expect.objectContaining({
            params: { estado: 'activo', page: 2, limit: 10 },
          }),
        ),
      );

      const buscador = dialogo.getByRole('searchbox', {
        name: 'Buscar profesor por nombre',
      });
      const consultas = get.mock.calls.length;
      await user.type(buscador, '  ana  ');
      expect(get).toHaveBeenCalledTimes(consultas);
      await user.keyboard('{Enter}');
      await waitFor(() =>
        expect(get).toHaveBeenLastCalledWith(
          '/profesores',
          expect.objectContaining({
            params: { nombre: 'ana', estado: 'activo', page: 1, limit: 10 },
          }),
        ),
      );
      expect(dialogo.getByRole('heading', { name: titulo })).toBeVisible();
      expect(
        await dialogo.findByRole('button', {
          name: 'Ana Pérez',
          pressed: true,
        }),
      ).toBeVisible();
      const nombreAlumno = dialogo.queryByRole<HTMLInputElement>('textbox', {
        name: 'Nombre',
      });
      const documento = dialogo.queryByLabelText('Número de documento');
      expect(nombreAlumno?.value).toBe(
        titulo === 'Nuevo alumno' ? 'Alumno nuevo' : undefined,
      );
      expect(documento?.getAttribute('aria-invalid')).toBe(
        titulo === 'Nuevo alumno' ? 'false' : undefined,
      );
      expect(post).not.toHaveBeenCalled();
      expect(put).not.toHaveBeenCalled();
    },
  );
});
