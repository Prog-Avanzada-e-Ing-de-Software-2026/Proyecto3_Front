import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

  it('muestra error si la fecha de ingreso quedó incompleta y permite completarla', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({
      id: 9,
      mensaje: 'El profesor fue registrado correctamente.',
    });
    const user = renderForm();
    await user.type(screen.getByLabelText('Nombre'), 'Ana Pérez');
    await user.type(screen.getByLabelText('Número de documento'), '00123456');
    await user.type(screen.getByLabelText('Número de teléfono'), '12345678');
    fireEvent.change(screen.getByLabelText('Fecha de nacimiento'), {
      target: { value: '1994-03-01' },
    });
    await user.type(screen.getByLabelText('Email'), 'ana@example.test');

    const fechaIngreso = screen.getByLabelText('Fecha de ingreso');
    Object.defineProperty(fechaIngreso, 'validity', {
      configurable: true,
      value: { badInput: true },
    });
    fireEvent.blur(fechaIngreso);
    expect(
      await screen.findByText(
        'Completá la fecha y la hora de ingreso o dejá el campo vacío.',
      ),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Dar de alta' }));
    expect(post).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        'Completá la fecha y la hora de ingreso o dejá el campo vacío.',
      ),
    ).toBeVisible();

    Object.defineProperty(fechaIngreso, 'validity', {
      configurable: true,
      value: { badInput: false },
    });
    fireEvent.change(fechaIngreso, {
      target: { value: '2026-12-07T10:00' },
    });
    expect(
      screen.queryByText(
        'Completá la fecha y la hora de ingreso o dejá el campo vacío.',
      ),
    ).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Dar de alta' }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/profesores', {
        nombre: 'Ana Pérez',
        numeroDocumento: '00123456',
        numeroTelefono: '12345678',
        email: 'ana@example.test',
        fechaNacimiento: '1994-03-01',
        fechaIngreso: new Date('2026-12-07T10:00').toISOString(),
      }),
    );
  });
});
