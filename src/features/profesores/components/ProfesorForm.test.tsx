import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { ProfesorForm } from './ProfesorForm';

function renderForm() {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <ProfesorForm
        onClose={vi.fn<() => void>()}
        onSaved={vi.fn<(mensaje: string) => void>()}
      />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

beforeAll(mockNativeDialog);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ProfesorForm', () => {
  it('rechaza un teléfono con formato inválido sin invocar al servidor', async () => {
    const post = vi.spyOn(api, 'post');
    const user = renderForm();
    await user.type(screen.getByLabelText('Nombre'), 'Ana Pérez');
    await user.type(screen.getByLabelText('Número de documento'), '00123456');
    await user.type(screen.getByLabelText('Número de teléfono'), '1234');
    fireEvent.change(screen.getByLabelText('Fecha de nacimiento'), {
      target: { value: '1994-03-01' },
    });
    await user.type(screen.getByLabelText('Email'), 'ana@example.test');
    await user.click(screen.getByRole('button', { name: 'Dar de alta' }));

    expect(
      await screen.findByText(
        'Ingresá un teléfono de 7 a 15 dígitos con un formato válido.',
      ),
    ).toBeVisible();
    expect(screen.getByLabelText('Número de teléfono')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(post).not.toHaveBeenCalled();
  });
});
