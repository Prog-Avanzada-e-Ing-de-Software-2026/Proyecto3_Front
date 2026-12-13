import { createElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { vi } from 'vitest';
import { RegistroEntrenamientoForm } from '../../features/entrenamientos/components/RegistroEntrenamientoForm';
import type { CrearEntrenamientoRequest } from '../../features/entrenamientos/types';
import type { PlanDetalle } from '../../features/planes';

export function renderForm(plan: PlanDetalle) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const onFinalize = vi
    .fn<(request: CrearEntrenamientoRequest) => Promise<void>>()
    .mockResolvedValue(undefined);
  const element = createElement(RegistroEntrenamientoForm, {
    plan,
    canFinalize: true,
    onFinalize,
  });
  const router = createMemoryRouter([{ path: '/', element }]);
  render(
    createElement(
      QueryClientProvider,
      { client },
      createElement(RouterProvider, { router }),
    ),
  );
  return onFinalize;
}

export const finalize = () =>
  screen.getByRole('button', { name: 'Finalizar entrenamiento' });
export const editor = () =>
  within(screen.getByRole('group', { name: 'Sentadilla' }));
export const addSentadilla = (user: UserEvent) =>
  user.click(screen.getByRole('button', { name: 'Agregar Sentadilla' }));

export async function searchCatalog(user: UserEvent, query: string) {
  const catalog = screen.getByRole('button', { name: 'Agregar del catálogo' });
  await user.click(catalog);
  const dialog = within(screen.getByRole('dialog'));
  const search = dialog.getByRole('searchbox', { name: 'Nombre' });
  await user.type(search, query + '{Enter}');
  return dialog;
}
