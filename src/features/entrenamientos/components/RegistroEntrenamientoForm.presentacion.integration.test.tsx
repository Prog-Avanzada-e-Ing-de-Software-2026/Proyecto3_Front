import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import {
  addSentadilla,
  editor,
  registroPlan,
  renderForm,
  searchCatalog,
} from '../../../test/support/registroEntrenamiento';

const estocada = {
  id: 11,
  nombre: 'Estocada',
  unidad: 'repeticiones',
  foto: null,
};

mockNativeDialog();
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('HU 8 · Presentación del registro', () => {
  it('valida el ejercicio antes de plegarlo con Completado', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ ultimaCarga: null });
    const onFinalize = renderForm(registroPlan);
    const user = userEvent.setup();
    await addSentadilla(user);
    const tarjeta = editor();
    const completar = tarjeta.getByRole('button', { name: 'Completado' });

    await user.click(tarjeta.getByRole('button', { name: 'Quitar serie 1' }));
    await user.click(completar);
    expect(
      await tarjeta.findByText('Agregá al menos una serie.'),
    ).toBeVisible();

    await user.click(tarjeta.getByRole('button', { name: 'Agregar serie' }));
    const cantidad = tarjeta.getByLabelText('Cantidad');
    const peso = tarjeta.getByLabelText('Peso (opcional)');
    await user.type(peso, '12.345');
    await user.click(completar);
    expect(await tarjeta.findByText(/cantidad entera mayor/)).toBeVisible();
    expect(
      tarjeta.getByText('El peso admite hasta dos decimales.'),
    ).toBeVisible();
    expect(cantidad).toHaveFocus();

    await user.type(cantidad, '8');
    await user.clear(peso);
    await user.click(completar);
    expect(
      await tarjeta.findByRole('button', { name: 'Expandir Sentadilla' }),
    ).toHaveFocus();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(onFinalize).not.toHaveBeenCalled();
  });

  it('orienta al empezar sin ejercicios y devuelve el foco al catálogo al quitar el último', async () => {
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ ultimaCarga: null })
      .mockResolvedValueOnce({
        items: [estocada],
        page: 1,
        limit: 10,
        totalPages: 1,
      })
      .mockResolvedValue({ ultimaCarga: null });
    renderForm(registroPlan);
    const user = userEvent.setup();
    const realizados = within(
      screen.getByRole('region', { name: 'Ejercicios realizados' }),
    );
    const empty = () =>
      realizados.queryByRole('heading', {
        name: 'Todavía no agregaste ejercicios',
      });
    expect(empty()).toBeVisible();
    expect(
      realizados.getByText(/desde la guía del plan o el catálogo/),
    ).toBeVisible();

    await addSentadilla(user);
    expect(empty()).toBeNull();
    await user.click(
      editor().getByRole('button', { name: 'Quitar Sentadilla' }),
    );
    expect(empty()).toBeVisible();
    expect(
      realizados.getByRole('button', { name: 'Agregar del catálogo' }),
    ).toHaveFocus();

    const dialog = await searchCatalog(user, 'Estocada');
    await user.click(
      await dialog.findByRole('button', { name: /Seleccionar Estocada/ }),
    );
    expect(realizados.getByRole('group', { name: 'Estocada' })).toBeVisible();
    expect(empty()).toBeNull();
  });

  it.each([
    { viewport: 'móvil', desktop: false },
    { viewport: 'escritorio', desktop: true },
  ])(
    'ajusta el pliegue inicial de la guía en $viewport',
    async ({ desktop }) => {
      vi.stubGlobal('matchMedia', () => ({ matches: desktop }));
      renderForm(registroPlan);
      const guia = within(
        screen.getByRole('region', { name: 'Guía del plan 2' }),
      );
      const toggle = guia.getByRole('button', {
        name: desktop ? 'Contraer guía del plan' : 'Expandir guía del plan',
      });
      expect(toggle).toHaveAttribute('aria-expanded', String(desktop));
      expect(
        Boolean(guia.queryByRole('combobox', { name: 'Día de guía' })),
      ).toBe(desktop);

      await userEvent.setup().click(toggle);
      expect(toggle).toHaveAttribute('aria-expanded', String(!desktop));
      expect(
        Boolean(guia.queryByRole('combobox', { name: 'Día de guía' })),
      ).toBe(!desktop);
    },
  );
});
