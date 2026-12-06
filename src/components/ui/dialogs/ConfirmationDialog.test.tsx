import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button';
import { ConfirmationDialog } from './ConfirmationDialog';

function renderConfirmation(onConfirm: () => void | Promise<void>) {
  const user = userEvent.setup();
  render(
    <ConfirmationDialog
      trigger={<Button>Eliminar</Button>}
      title="Eliminar plan"
      description="Se eliminará el plan seleccionado."
      confirmLabel="Confirmar"
      onConfirm={onConfirm}
    />,
  );
  return user;
}

describe('ConfirmationDialog', () => {
  it('focuses cancel first and cancels without running the operation', async () => {
    const onConfirm = vi.fn<() => void>();
    const user = renderConfirmation(onConfirm);
    const trigger = screen.getByRole('button', { name: 'Eliminar' });
    await user.click(trigger);
    const cancel = screen.getByRole('button', { name: 'Cancelar' });
    expect(cancel).toHaveFocus();
    await user.click(cancel);
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('keeps the dialog open during a single confirmation and closes on success', async () => {
    let finishOperation!: () => void;
    const operation = new Promise<void>((resolve) => {
      finishOperation = resolve;
    });
    const onConfirm = vi.fn<() => Promise<void>>(() => operation);
    const user = renderConfirmation(onConfirm);
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await user.dblClick(screen.getByRole('button', { name: 'Confirmar' }));
    await user.keyboard('{Escape}');
    expect(
      screen.getByRole('alertdialog', { name: 'Eliminar plan' }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Procesando…' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(onConfirm).toHaveBeenCalledTimes(1);
    finishOperation();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });

  it('shows a failure and allows the user to retry', async () => {
    const onConfirm = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('server error'))
      .mockResolvedValueOnce(undefined);
    const user = renderConfirmation(onConfirm);
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo completar la acción.',
    );
    expect(screen.getByRole('alertdialog')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it('deriva el mensaje de error con getErrorMessage', async () => {
    const onConfirm = vi
      .fn<() => Promise<void>>()
      .mockRejectedValue(new Error('409'));
    const getErrorMessage = vi.fn<(error: unknown) => string>(
      () => 'El plan tiene entrenamientos.',
    );
    const user = userEvent.setup();
    render(
      <ConfirmationDialog
        trigger={<Button>Eliminar</Button>}
        title="Eliminar plan"
        description="Se eliminará el plan seleccionado."
        confirmLabel="Confirmar"
        onConfirm={onConfirm}
        getErrorMessage={getErrorMessage}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El plan tiene entrenamientos.',
    );
    expect(getErrorMessage).toHaveBeenCalledTimes(1);
  });
});
