import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import {
  addSentadilla,
  editor,
  finalize,
  registroPlan,
  renderForm,
  searchCatalog,
} from '../../../test/support/registroEntrenamiento';

const sentadilla = {
  id: 9,
  nombre: 'Sentadilla',
  unidad: 'repeticiones',
  categoria: 'Fuerza',
};

const estocada = {
  ...sentadilla,
  id: 11,
  nombre: 'Estocada',
  foto: '/foto-estocada.png',
};

const page = (items: unknown[]) => ({
  items,
  page: 1,
  limit: 10,
  totalPages: 1,
});

mockNativeDialog();
afterEach(() => vi.restoreAllMocks());

describe('HU 8 · Formulario de registro', () => {
  it('observa los mínimos y registra series válidas con peso cero y ausente', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ ultimaCarga: null });
    const submit = renderForm(registroPlan);
    const user = userEvent.setup();
    await user.click(finalize());
    expect(await screen.findByText(/al menos un ejercicio/)).toBeVisible();

    await addSentadilla(user);
    await user.click(editor().getByRole('button', { name: 'Quitar serie 1' }));
    await user.click(finalize());
    expect(await screen.findByText('Agregá al menos una serie.')).toBeVisible();

    await user.click(editor().getByRole('button', { name: 'Agregar serie' }));
    await user.type(editor().getByLabelText('Cantidad'), '0');
    await user.type(editor().getByLabelText('Peso (opcional)'), '-1');
    await user.click(finalize());
    expect(await screen.findByText(/cantidad entera mayor/)).toBeVisible();
    expect(screen.getByText(/peso mayor o igual/)).toBeVisible();
    expect(submit).not.toHaveBeenCalled();

    await user.clear(editor().getByLabelText('Cantidad'));
    await user.type(editor().getByLabelText('Cantidad'), '8');
    await user.clear(editor().getByLabelText('Peso (opcional)'));
    await user.type(editor().getByLabelText('Peso (opcional)'), '0');
    await user.click(editor().getByRole('button', { name: 'Agregar serie' }));
    const second = within(editor().getByRole('group', { name: 'Serie 2' }));
    await user.type(second.getByLabelText('Cantidad'), '6');
    await user.click(finalize());
    await user.click(await screen.findByRole('button', { name: /Registrar/ }));
    expect(submit).toHaveBeenCalledExactlyOnceWith({
      ejercicios: [
        { ejercicioId: 9, series: [{ cantidad: 8, peso: 0 }, { cantidad: 6 }] },
      ],
    });
  });

  it('agrega fuera del plan, bloquea duplicados, abre la foto y conserva series al quitar otra fila', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockResolvedValueOnce({
        ultimaCarga: {
          fecha: '2026-12-03T12:00:00Z',
          series: [
            { cantidad: 9, peso: 11 },
            { cantidad: 7, peso: null },
          ],
        },
      })
      .mockResolvedValueOnce(page([sentadilla, estocada]))
      .mockRejectedValueOnce(new ApiError('No disponible', 503));
    renderForm(registroPlan);
    const user = userEvent.setup();
    await addSentadilla(user);
    const carga = editor().getByRole('button', { name: 'Ver última carga' });
    expect(carga).toHaveAttribute('aria-expanded', 'false');
    expect(editor().queryByRole('table')).toBeNull();
    await user.click(carga);
    expect(await editor().findByRole('table')).toHaveAccessibleName(
      'Última carga de Sentadilla',
    );
    expect(editor().getByText('3 dic 2026')).toBeVisible();
    expect(editor().getByRole('cell', { name: '11 kg' })).toBeVisible();
    expect(editor().getByRole('cell', { name: '7' })).toBeVisible();
    await user.click(
      editor().getByRole('button', { name: 'Ocultar última carga' }),
    );
    expect(editor().queryByRole('table')).toBeNull();

    const dialog = await searchCatalog(user, 'ta');
    expect(
      await dialog.findByRole('button', { name: 'Ya incluido Sentadilla' }),
    ).toBeDisabled();
    await user.click(
      dialog.getByRole('button', { name: /Seleccionar Estocada/ }),
    );

    const selected = within(screen.getByRole('group', { name: 'Estocada' }));
    const photo = selected.getByText('Ver foto');
    await user.click(photo);
    fireEvent(photo.parentElement!, new Event('toggle'));
    expect(
      await selected.findByRole('img', { name: 'Foto de Estocada' }),
    ).toHaveAttribute('src', '/foto-estocada.png');
    await user.click(
      selected.getByRole('button', { name: 'Ver última carga' }),
    );
    expect(await selected.findByText(/No se pudo consultar/)).toBeVisible();
    await user.type(selected.getByLabelText('Cantidad (repeticiones)'), '12');
    expect(get).toHaveBeenCalledWith(
      '/entrenamientos/ultima-carga/11',
      expect.anything(),
    );

    await user.click(
      editor().getByRole('button', { name: /Quitar Sentadilla/ }),
    );
    expect(screen.queryByRole('group', { name: 'Sentadilla' })).toBeNull();
    expect(selected.getByLabelText('Cantidad (repeticiones)')).toHaveValue(12);
    await user.click(selected.getByRole('button', { name: 'Agregar serie' }));
    expect(selected.getByRole('group', { name: 'Serie 2' })).toBeVisible();
  });

  it('conserva lo cargado durante la búsqueda, el error y el resultado vacío', async () => {
    let failSearch!: (error: Error) => void;
    const catalog = new Promise((_, reject) => {
      failSearch = reject;
    });
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ ultimaCarga: null })
      .mockReturnValueOnce(catalog)
      .mockResolvedValueOnce(page([]));
    renderForm(registroPlan);
    const user = userEvent.setup();
    await addSentadilla(user);
    await user.click(
      editor().getByRole('button', { name: 'Ver última carga' }),
    );
    expect(await editor().findByText(/Todavía no realizaste/)).toBeVisible();
    await user.type(editor().getByLabelText('Cantidad'), '9');
    const dialog = await searchCatalog(user, 'inexistente');
    expect(await dialog.findByText('Buscando ejercicios…')).toBeVisible();
    failSearch(new Error('offline'));
    expect(await dialog.findByText(/No se pudieron buscar/)).toBeVisible();
    await user.click(dialog.getByRole('button', { name: 'Reintentar' }));
    expect(
      await dialog.findByText(/No se encontraron ejercicios/),
    ).toBeVisible();
    await user.click(dialog.getByRole('button', { name: 'Cerrar' }));
    expect(editor().getByLabelText('Cantidad')).toHaveValue(9);
  });

  it('permite editar series mientras se consulta la última carga', async () => {
    const get = vi.spyOn(api, 'get').mockReturnValue(new Promise(() => {}));
    renderForm(registroPlan);
    const user = userEvent.setup();
    await addSentadilla(user);
    expect(get).toHaveBeenCalledWith(
      '/entrenamientos/ultima-carga/9',
      expect.anything(),
    );
    expect(editor().getByText(/Consultando la última carga/)).not.toBeVisible();
    await user.click(
      editor().getByRole('button', { name: 'Ver última carga' }),
    );
    expect(editor().getByText(/Consultando la última carga/)).toBeVisible();
    await user.type(editor().getByLabelText('Cantidad'), '9');
    expect(editor().getByLabelText('Cantidad')).toHaveValue(9);
  });
});
