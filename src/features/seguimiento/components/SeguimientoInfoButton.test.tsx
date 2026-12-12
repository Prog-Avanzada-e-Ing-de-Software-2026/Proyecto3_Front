import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { SeguimientoInfoButton } from './SeguimientoInfoButton';

mockNativeDialog();

it.each(['Récord', 'Evolución'] as const)(
  'RN-41 y RN-42 · explica %s y devuelve el foco al cerrar',
  async (consulta) => {
    const user = userEvent.setup();
    render(<SeguimientoInfoButton consulta={consulta} />);
    const trigger = screen.getByRole('button', {
      name: `Información sobre ${consulta.toLowerCase()}`,
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(trigger);
    const dialog = screen.getByRole('dialog', {
      name: `Información sobre ${consulta.toLowerCase()}`,
    });
    expect(within(dialog).getByText(/mayor peso/)).toHaveTextContent(
      /mayor cantidad/,
    );
    expect(within(dialog).getByText(/más antigua/)).toBeVisible();
    expect(
      within(dialog).getByText(/repeticiones, segundos o metros/),
    ).toBeVisible();
    const explicacion =
      consulta === 'Récord'
        ? /todo el historial/
        : /cada entrenamiento finalizado/;
    expect(within(dialog).getByText(explicacion)).toBeVisible();
    await user.click(within(dialog).getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    const reopened = screen.getByRole('dialog');
    // El navegador traduce Escape al evento cancel del diálogo nativo.
    fireEvent(reopened, new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  },
);

it('RN-42 · aclara la agrupación y que cambiar la medida conserva las mejores series', async () => {
  render(<SeguimientoInfoButton consulta="Evolución" />);
  await userEvent.click(
    screen.getByRole('button', { name: 'Información sobre evolución' }),
  );
  const dialog = screen.getByRole('dialog');
  expect(
    within(dialog).getByText(/cada entrenamiento finalizado/),
  ).toHaveTextContent(/semana o mes/);
  expect(
    within(dialog).getByText(/Cambiar entre peso y cantidad/),
  ).toHaveTextContent(/se mantienen las mismas mejores series/);
});
