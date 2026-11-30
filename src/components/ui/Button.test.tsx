import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('rechaza disabled en las props de Button cuando se usa asChild', () => {
    expectTypeOf<{ asChild: true; disabled: true }>().not.toExtend<
      ComponentProps<typeof Button>
    >();
  });

  it('Acción deshabilitada: omite el botón al pulsar Tab y no ejecuta el clic', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn<() => void>();
    render(
      <>
        <Button disabled onClick={onSave}>
          Guardar
        </Button>
        <Button>Cancelar</Button>
      </>,
    );

    const saveButton = screen.getByRole('button', { name: 'Guardar' });
    expect(saveButton).toBeDisabled();
    await user.click(saveButton);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('permite activar con Enter un enlace compuesto con asChild', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Routes>
          <Route
            path="/"
            element={
              <Button asChild>
                <Link to="/planes">Ver planes</Link>
              </Button>
            }
          />
          <Route path="/planes" element={<h1>Planes</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.tab();
    expect(screen.getByRole('link', { name: 'Ver planes' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(
      await screen.findByRole('heading', { name: 'Planes' }),
    ).toBeVisible();
  });
});
