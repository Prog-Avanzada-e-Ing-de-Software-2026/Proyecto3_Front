import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import type { PlanDetalle } from '../../planes';
import type { CrearEntrenamientoRequest } from '../types';
import { RegistroEntrenamientoForm } from './RegistroEntrenamientoForm';

const ejercicio = {
  ejercicioId: 9,
  nombre: 'Sentadilla',
  orden: 1,
  foto: null,
};
const plan: PlanDetalle = {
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
function renderForm() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const onFinalize = vi
    .fn<(request: CrearEntrenamientoRequest) => Promise<void>>()
    .mockResolvedValue(undefined);
  const element = (
    <RegistroEntrenamientoForm
      plan={plan}
      canFinalize
      onFinalize={onFinalize}
    />
  );
  const router = createMemoryRouter([{ path: '/', element }]);
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return onFinalize;
}

const editor = () => within(screen.getByRole('group', { name: 'Sentadilla' }));

mockNativeDialog();
afterEach(() => vi.restoreAllMocks());

it('reabre una tarjeta contraída cuando el servidor rechaza un campo, incluso al reintentar', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ ultimaCarga: null });
  const submit = renderForm().mockRejectedValue(
    new ApiError('Error semántico', 400, {
      code: 'PESO_SERIE_INVALIDO',
      details: [
        {
          campo: 'ejercicios[0].series[0].peso',
          mensaje: 'Corregí el peso de esta serie.',
        },
      ],
    }),
  );
  const user = userEvent.setup();
  await user.click(
    await screen.findByRole('button', { name: 'Agregar Sentadilla' }),
  );
  await user.type(editor().getByLabelText('Cantidad'), '8');
  await user.type(editor().getByLabelText('Peso (opcional)'), '20');

  for (const attempt of [1, 2]) {
    await user.click(
      editor().getByRole('button', {
        name: 'Contraer Sentadilla',
      }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Finalizar entrenamiento' }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'Registrar entrenamiento' }),
    );
    expect(
      await editor().findByText('Corregí el peso de esta serie.'),
    ).toBeVisible();
    expect(editor().getByLabelText('Peso (opcional)')).toHaveValue(20);
    expect(submit).toHaveBeenCalledTimes(attempt);
  }
});
