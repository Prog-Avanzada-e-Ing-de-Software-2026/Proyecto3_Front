import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import type { AlumnoNomina } from '../types';
import { AlumnoForm } from './AlumnoForm';

const alumno: AlumnoNomina = {
  id: 3,
  nombre: 'Sofía Pérez',
  numeroDocumento: '12345678',
  numeroTelefono: '+54 9 11 1234 5678',
  fechaNacimiento: '2000-01-15',
  fechaIngreso: '2026-12-07T13:00:00.000Z',
  observaciones: null,
  email: 'sofia@example.test',
  activo: true,
  profesorAsignado: null,
};

function renderForm() {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AlumnoForm
        alumno={alumno}
        onClose={vi.fn<() => void>()}
        onSaved={vi.fn<(mensaje: string) => void>()}
      />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

function marcarFechaIngresoIncompleta(input: HTMLElement, badInput: boolean) {
  Object.defineProperty(input, 'validity', {
    configurable: true,
    value: { badInput },
  });
}

beforeAll(mockNativeDialog);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AlumnoForm', () => {
  it('rechaza una fecha de ingreso incompleta y permite completarla', async () => {
    const put = vi.spyOn(api, 'put').mockResolvedValue({
      id: alumno.id,
      mensaje: 'El alumno se modificó correctamente.',
    });
    const user = renderForm();
    expect(screen.getByLabelText('Fecha de nacimiento')).toHaveValue(
      '15/01/2000',
    );
    const fechaIngreso = screen.getByLabelText('Fecha de ingreso');
    marcarFechaIngresoIncompleta(fechaIngreso, true);
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(
      await screen.findByText(
        'Completá la fecha y la hora de ingreso o dejá el campo vacío.',
      ),
    ).toBeVisible();
    expect(put).not.toHaveBeenCalled();

    marcarFechaIngresoIncompleta(fechaIngreso, false);
    fireEvent.change(fechaIngreso, {
      target: { value: '2026-12-08T10:30' },
    });
    expect(
      screen.queryByText(
        'Completá la fecha y la hora de ingreso o dejá el campo vacío.',
      ),
    ).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() =>
      expect(put).toHaveBeenCalledWith('/alumnos/' + alumno.id, {
        nombre: alumno.nombre,
        numeroDocumento: alumno.numeroDocumento,
        numeroTelefono: alumno.numeroTelefono,
        fechaNacimiento: alumno.fechaNacimiento,
        email: alumno.email,
        fechaIngreso: new Date('2026-12-08T10:30').toISOString(),
        observaciones: null,
      }),
    );
  });
});
