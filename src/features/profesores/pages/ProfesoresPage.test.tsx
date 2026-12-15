import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { ProfesoresPage } from './ProfesoresPage';

afterEach(() => vi.restoreAllMocks());

it('HU 30 · aplica el nombre solo con Enter y conserva los otros filtros', async () => {
  const profesor = {
    id: 5,
    nombre: 'Ana Pérez',
    numeroDocumento: '00123456',
    numeroTelefono: '+54 9 11 1234 5678',
    fechaNacimiento: '1994-03-01',
    fechaIngreso: '2026-12-08T01:00:00Z',
    email: 'ana@example.test',
    cantidadAlumnos: 3,
    estado: 'activo',
  };
  const get = vi.spyOn(api, 'get').mockResolvedValue({
    items: [profesor],
    page: 1,
    limit: 10,
    totalPages: 2,
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <ProfesoresPage />
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  await screen.findByRole('cell', { name: profesor.nombre });

  const nombre = screen.getByRole('searchbox', { name: 'Buscar por nombre' });
  const consultas = get.mock.calls.length;
  await user.type(nombre, ' perez ');
  expect(get).toHaveBeenCalledTimes(consultas);
  await user.selectOptions(screen.getByLabelText('Estado'), 'baja');
  await user.selectOptions(
    await screen.findByLabelText('Filas por página'),
    '25',
  );
  await waitFor(() =>
    expect(get).toHaveBeenLastCalledWith(
      '/profesores',
      expect.objectContaining({
        params: { estado: 'baja', page: 1, limit: 25 },
      }),
    ),
  );

  get.mockResolvedValueOnce({ items: [], page: 1, limit: 25, totalPages: 0 });
  await user.click(nombre);
  await user.keyboard('{Enter}');
  expect(
    await screen.findByText('No se encontraron profesores.'),
  ).toBeVisible();
  expect(get).toHaveBeenLastCalledWith(
    '/profesores',
    expect.objectContaining({
      params: { nombre: 'perez', estado: 'baja', page: 1, limit: 25 },
    }),
  );
});
