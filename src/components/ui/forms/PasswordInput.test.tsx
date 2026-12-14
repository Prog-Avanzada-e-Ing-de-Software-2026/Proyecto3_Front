import type { FormEvent } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { PasswordInput } from './PasswordInput';

it('toggles only the associated field without losing focus, changing its value or submitting', async () => {
  const keyboard = userEvent.setup();
  const submit = vi.fn<(event: FormEvent<HTMLFormElement>) => void>((event) =>
    event.preventDefault(),
  );
  render(
    <form onSubmit={submit}>
      <label htmlFor="first">Contraseña</label>
      <p id="hint">Usá al menos 8 caracteres.</p>
      <PasswordInput
        id="first"
        fieldName="contraseña"
        aria-describedby="hint"
      />
      <label htmlFor="second">Confirmación</label>
      <PasswordInput id="second" fieldName="confirmación" />
      <button type="submit">Enviar</button>
    </form>,
  );

  const first = screen.getByLabelText('Contraseña');
  const second = screen.getByLabelText('Confirmación');
  const toggle = screen.getByRole('button', { name: 'Mostrar contraseña' });
  expect(first).toHaveAccessibleDescription('Usá al menos 8 caracteres.');
  expect(first).toHaveAttribute('type', 'password');
  expect(second).toHaveAttribute('type', 'password');
  expect(toggle).toHaveAttribute('aria-controls', 'first');
  expect(
    screen.getByRole('button', { name: 'Mostrar confirmación' }),
  ).toHaveAttribute('aria-controls', 'second');

  await keyboard.type(first, 'clave de prueba');
  await keyboard.tab();
  expect(toggle).toHaveFocus();
  await keyboard.keyboard('{Enter}');

  expect(
    screen.getByRole('button', { name: 'Ocultar contraseña' }),
  ).toHaveFocus();
  expect(first).toHaveAttribute('type', 'text');
  expect(first).toHaveValue('clave de prueba');
  expect(second).toHaveAttribute('type', 'password');

  await keyboard.keyboard(' ');
  expect(toggle).toHaveAccessibleName('Mostrar contraseña');
  expect(toggle).toHaveFocus();
  expect(first).toHaveAttribute('type', 'password');
  expect(first).toHaveValue('clave de prueba');
  expect(submit).not.toHaveBeenCalled();
});

it('disables the visibility control when the input is disabled', () => {
  render(
    <>
      <label htmlFor="password">Contraseña</label>
      <PasswordInput id="password" fieldName="contraseña" disabled />
    </>,
  );
  expect(screen.getByLabelText('Contraseña')).toBeDisabled();
  expect(
    screen.getByRole('button', { name: 'Mostrar contraseña' }),
  ).toBeDisabled();
});
