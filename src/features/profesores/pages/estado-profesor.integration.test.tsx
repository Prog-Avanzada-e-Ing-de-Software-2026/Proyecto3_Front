import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import type { Profesor } from '../types';
import { ProfesoresPage } from './ProfesoresPage';

const activo: Profesor = {
  id: 5,
  nombre: 'Ana Pérez',
  numeroDocumento: '00123456',
  numeroTelefono: '+54 9 11 1234 5678',
  fechaNacimiento: '1994-03-01',
  fechaIngreso: '2026-12-07T13:00:00.000Z',
  email: 'ana@example.test',
  cantidadAlumnos: 3,
  estado: 'activo',
};
const baja: Profesor = {
  ...activo,
  id: 6,
  nombre: 'Juan Pérez',
  estado: 'baja',
  cantidadAlumnos: 0,
};

function renderCatalogo() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <ProfesoresPage />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Baja y reactivación de profesores', () => {
  it('HU 21 — usa el conteo de alumnos activos asignados, permite cancelar y deja abierto el diálogo tras un error', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      items: [activo],
      page: 1,
      limit: 10,
      totalPages: 1,
    });
    const eliminar = vi
      .spyOn(api, 'delete')
      .mockRejectedValueOnce(new ApiError('Error del servidor', 500))
      .mockResolvedValueOnce(undefined);
    const user = renderCatalogo();
    const boton = await screen.findByRole('button', { name: /Dar de baja/ });
    await user.click(boton);
    let dialog = within(screen.getByRole('alertdialog'));
    expect(
      dialog.getByText(/3 alumnos activos quedarán sin profesor/),
    ).toBeVisible();
    await user.keyboard('{Escape}');
    expect(eliminar).not.toHaveBeenCalled();
    expect(boton).toHaveFocus();
    await user.click(boton);
    dialog = within(screen.getByRole('alertdialog'));
    await user.click(dialog.getByRole('button', { name: 'Dar de baja' }));
    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'Error del servidor',
    );
    await user.click(dialog.getByRole('button', { name: 'Dar de baja' }));
    expect(
      await screen.findByText('El profesor fue dado de baja correctamente.'),
    ).toBeVisible();
    expect(eliminar).toHaveBeenCalledWith('/profesores/5');
  });

  it('HU 31 — reactiva sin cuerpo y consulta la última página válida', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockResolvedValueOnce({
        items: [activo],
        page: 1,
        limit: 10,
        totalPages: 2,
      })
      .mockResolvedValueOnce({
        items: [baja],
        page: 2,
        limit: 10,
        totalPages: 2,
      })
      .mockResolvedValueOnce({ items: [], page: 2, limit: 10, totalPages: 1 })
      .mockResolvedValue({
        items: [activo],
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    const post = vi.spyOn(api, 'post').mockResolvedValue({
      id: 6,
      mensaje: 'El profesor fue reactivado correctamente.',
    });
    const user = renderCatalogo();
    await user.click(await screen.findByRole('button', { name: 'Siguiente' }));
    await user.click(await screen.findByRole('button', { name: /Reactivar/ }));
    const dialog = within(screen.getByRole('alertdialog'));
    expect(dialog.getByText(/alumnos seguirán desasignados/)).toBeVisible();
    await user.click(dialog.getByRole('button', { name: 'Reactivar' }));
    expect(
      await screen.findByText('El profesor fue reactivado correctamente.'),
    ).toBeVisible();
    expect(post).toHaveBeenCalledWith('/profesores/6/reactivar');
    await waitFor(() =>
      expect(get).toHaveBeenLastCalledWith(
        '/profesores',
        expect.objectContaining({
          params: expect.objectContaining({ page: 1 }),
        }),
      ),
    );
  });
});
