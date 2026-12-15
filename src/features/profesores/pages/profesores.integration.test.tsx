import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../../../App';
import type { NombreRol } from '../../auth/auth.types';
import { AuthContext } from '../../auth/context/AuthContext';
import type { Profesor } from '../types';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
const activo: Profesor = {
  id: 5,
  nombre: 'Ana Pérez',
  numeroDocumento: '00123456',
  numeroTelefono: '+54 9 11 1234 5678',
  fechaNacimiento: '1994-03-01',
  fechaIngreso: '2026-12-08T01:00:00.000Z',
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
function renderCatalogo(rol: NombreRol = 'Administrador') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AuthContext
        value={{
          user: {
            id: 1,
            email: 'admin@example.test',
            rol,
            permisos: [],
          },
          isLoading: false,
          error: null,
          logout: vi.fn<() => Promise<void>>(),
          updateSession: vi.fn<() => void>(),
        }}
      >
        <MemoryRouter initialEntries={['/profesores']}>
          <App />
        </MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

beforeAll(mockNativeDialog);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Gestión de profesores', () => {
  it.each(['Alumno', 'Profesor'] as const)(
    'HU 30 — bloquea el acceso directo del rol %s',
    async (rol) => {
      const get = vi.spyOn(api, 'get');
      renderCatalogo(rol);
      expect(
        await screen.findByRole('heading', { name: 'Inicio' }),
      ).toBeVisible();
      expect(screen.queryByRole('link', { name: 'Profesores' })).toBeNull();
      expect(get).not.toHaveBeenCalled();
    },
  );

  it('HU 30 — muestra las acciones al Administrador y filtra en el servidor', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({
      items: [activo],
      page: 1,
      limit: 10,
      totalPages: 2,
    });
    const user = renderCatalogo();
    await screen.findByRole('cell', { name: '7 dic 2026' });
    expect(
      screen.getByRole('button', { name: 'Nuevo profesor' }),
    ).toBeEnabled();
    expect(screen.getByRole('button', { name: /Modificar a/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Dar de baja a/ })).toBeEnabled();
    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar por nombre' }),
      'perez{Enter}',
    );
    await user.selectOptions(screen.getByLabelText('Estado'), 'baja');
    await user.selectOptions(
      await screen.findByLabelText('Filas por página'),
      '25',
    );
    await waitFor(() =>
      expect(get).toHaveBeenLastCalledWith(
        '/profesores',
        expect.objectContaining({
          params: { nombre: 'perez', estado: 'baja', page: 1, limit: 25 },
        }),
      ),
    );
  });

  it('HU 19 — permite editar a un profesor dado de baja, conserva el DNI y mantiene abierto el formulario ante un email duplicado', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      items: [activo, baja],
      page: 1,
      limit: 10,
      totalPages: 1,
    });
    const put = vi.spyOn(api, 'put').mockRejectedValue(
      new ApiError('El email ya pertenece a otro usuario.', 409, {
        code: 'USUARIO_DUPLICADO',
      }),
    );
    const user = renderCatalogo();
    const tabla = await screen.findByRole('table');
    expect(
      within(tabla).getByRole('columnheader', {
        name: 'Alumnos activos asignados',
      }),
    ).toBeVisible();
    expect(
      within(tabla).getByRole('button', { name: 'Modificar a Ana Pérez' }),
    ).toBeEnabled();
    await user.click(
      within(tabla).getByRole('button', { name: 'Modificar a Juan Pérez' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Modificar profesor' });
    expect(within(dialog).getByLabelText('Número de documento')).toHaveValue(
      '00123456',
    );
    expect(within(dialog).getByLabelText('Fecha de ingreso')).toHaveValue('');
    await user.click(
      within(dialog).getByRole('button', { name: 'Guardar cambios' }),
    );
    const {
      id,
      cantidadAlumnos: _cantidadAlumnos,
      estado: _estado,
      fechaIngreso: _fechaIngreso,
      ...datos
    } = baja;
    expect(put).toHaveBeenCalledWith('/profesores/' + id, datos);
    expect(
      await within(dialog).findByText('El email ya pertenece a otro usuario.'),
    ).toBeVisible();
    expect(within(dialog).getByLabelText('Email')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('HU 17 — envía la fecha de ingreso explícita con zona y anuncia el alta', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      items: [],
      page: 1,
      limit: 10,
      totalPages: 0,
    });
    const post = vi.spyOn(api, 'post').mockResolvedValue({
      id: 9,
      mensaje: 'El profesor fue registrado correctamente.',
    });
    const user = renderCatalogo();
    await user.click(screen.getByRole('button', { name: 'Nuevo profesor' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.type(dialog.getByLabelText('Nombre'), 'Ana Pérez');
    await user.type(dialog.getByLabelText('Número de documento'), '00123456');
    await user.type(dialog.getByLabelText('Número de teléfono'), '12345678');
    fireEvent.change(dialog.getByLabelText('Fecha de nacimiento'), {
      target: { value: '01/03/1994' },
    });
    fireEvent.change(dialog.getByLabelText('Fecha de ingreso'), {
      target: { value: '2026-12-07T10:00' },
    });
    await user.type(dialog.getByLabelText('Email'), 'ana@example.test');
    await user.click(dialog.getByRole('button', { name: 'Dar de alta' }));
    expect(
      await screen.findByText('El profesor fue registrado correctamente.'),
    ).toBeVisible();
    expect(post).toHaveBeenCalledWith('/profesores', {
      nombre: 'Ana Pérez',
      numeroDocumento: '00123456',
      numeroTelefono: '12345678',
      email: 'ana@example.test',
      fechaNacimiento: '1994-03-01',
      fechaIngreso: new Date('2026-12-07T10:00').toISOString(),
    });
  });
});
