import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { CheckIcon, MinusIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '../../../lib/cn';

/**
 * Root, de Radix, maneja la interacción con clic y teclado y comunica el estado
 * a lectores de pantalla. Sin `checked`, Radix guarda el estado. Si le pasás
 * `checked`, vos guardás el valor y `onCheckedChange` te entrega el valor propuesto.
 *
 * `Field` y `FieldLabel` vienen de `./Field`. `Field` agrupa la casilla y el
 * texto. `htmlFor` coincide con `id` para que el texto también se pueda pulsar.
 *
 * @example
 * <Field orientation="horizontal">
 *   <Checkbox id="vigente" />
 *   <FieldLabel htmlFor="vigente">Vigente</FieldLabel>
 * </Field>
 *
 * @example
 * // Dentro de render={({ field }) => ...} de Controller (React Hook Form).
 * // checked === true guarda false si Radix devuelve 'indeterminate'.
 * <Field orientation="horizontal">
 *   <Checkbox id="vigente" name={field.name} ref={field.ref}
 *     checked={field.value} onBlur={field.onBlur}
 *     onCheckedChange={(checked) => field.onChange(checked === true)} />
 *   <FieldLabel htmlFor="vigente">Vigente</FieldLabel>
 * </Field>
 */
export function Checkbox({
  className,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  // Radix pone `data-state` según el estado actual. Tailwind lo usa para
  // cambiar el fondo. `data-slot` solo identifica el elemento en el HTML.
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'inline-flex size-5 shrink-0 items-center justify-center rounded border border-muted bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-400 data-[state=checked]:border-lime-accent data-[state=checked]:bg-lime-accent data-[state=indeterminate]:border-lime-accent data-[state=indeterminate]:bg-lime-accent',
        className,
      )}
      {...props}
    >
      {/* Radix monta Indicator solo en los estados marcado o indeterminado.
          Tailwind lee su data-state y muestra el ícono que corresponde. */}
      <CheckboxPrimitive.Indicator className="group/indicator flex items-center justify-center text-canvas">
        <CheckIcon
          aria-hidden="true"
          className="hidden size-4 group-data-[state=checked]/indicator:block"
        />
        <MinusIcon
          aria-hidden="true"
          className="hidden size-4 group-data-[state=indeterminate]/indicator:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
