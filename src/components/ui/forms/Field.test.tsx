import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Controller, useForm } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { Checkbox } from './Checkbox';
import { Field, FieldDescription, FieldError, FieldLabel } from './Field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './Select';
import { Textarea } from './Textarea';

describe('shared form controls', () => {
  const scrollIntoView = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'scrollIntoView',
  );
  beforeEach(() => {
    // jsdom no mide ni desplaza elementos. Radix usa estas APIs al abrir el selector.
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value: vi.fn<() => void>(),
    });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (scrollIntoView) {
      Object.defineProperty(
        Element.prototype,
        'scrollIntoView',
        scrollIntoView,
      );
    } else {
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    }
  });
  it('associates a registered textarea with its label and Zod validation message', async () => {
    const message = 'La nota es demasiado corta.';
    const schema = z.object({ comentario: z.string().min(16, message) });

    function Form() {
      const {
        register,
        handleSubmit,
        formState: { errors },
      } = useForm({
        defaultValues: { comentario: 'Plan semanal' },
        resolver: zodResolver(schema),
      });

      return (
        <form onSubmit={handleSubmit(() => {})}>
          <Field data-invalid={Boolean(errors.comentario)}>
            <FieldLabel htmlFor="comentario">Comentario</FieldLabel>
            <Textarea
              id="comentario"
              {...register('comentario')}
              aria-invalid={Boolean(errors.comentario)}
              aria-describedby={errors.comentario ? 'ayuda error' : 'ayuda'}
            />
            <FieldDescription id="ayuda">Escribí una nota.</FieldDescription>
            <FieldError id="error">{errors.comentario?.message}</FieldError>
          </Field>
          <button type="submit">Guardar</button>
        </form>
      );
    }

    render(<Form />);
    const control = screen.getByRole('textbox', { name: 'Comentario' });
    expect(control).toHaveValue('Plan semanal');
    expect(control).toBeValid();

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(control).toBeInvalid();
    expect(control).toHaveAccessibleDescription(`Escribí una nota. ${message}`);
  });

  it('changes a controlled select and checkbox with the keyboard and submits their values', async () => {
    const onSubmit =
      vi.fn<(values: { unidad: string; vigente: boolean }) => void>();
    function Form() {
      const { control, handleSubmit } = useForm({
        defaultValues: { unidad: 'kg', vigente: false },
      });
      return (
        <form onSubmit={handleSubmit((values) => onSubmit(values))}>
          <Controller
            control={control}
            name="unidad"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="unidad">Unidad</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger id="unidad" ref={field.ref}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">Kilogramos</SelectItem>
                    <SelectItem value="lb">Libras</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <Controller
            control={control}
            name="vigente"
            render={({ field }) => (
              <Field orientation="horizontal">
                <Checkbox
                  id="vigente"
                  ref={field.ref}
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                />
                <FieldLabel htmlFor="vigente">Vigente</FieldLabel>
              </Field>
            )}
          />
          <button type="submit">Guardar</button>
        </form>
      );
    }

    render(<Form />);
    const user = userEvent.setup();
    await user.tab();
    expect(screen.getByRole('combobox', { name: 'Unidad' })).toHaveFocus();
    await user.keyboard('{Enter}');
    const option = await screen.findByRole('option', { name: 'Libras' });
    await user.keyboard('{End}');
    expect(option).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('combobox')).toHaveTextContent('Libras');
    await user.tab();
    const checkbox = screen.getByRole('checkbox', { name: 'Vigente' });
    expect(checkbox).toHaveFocus();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledWith({ unidad: 'lb', vigente: true });
  });
});
