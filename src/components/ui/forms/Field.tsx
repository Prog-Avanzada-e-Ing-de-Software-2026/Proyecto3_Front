import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../../../lib/cn';

const fieldVariants = cva(
  'group/field flex min-w-0 gap-2 data-[disabled=true]:opacity-50',
  {
    variants: {
      orientation: {
        vertical: 'flex-col',
        horizontal: 'items-start',
      },
    },
    defaultVariants: { orientation: 'vertical' },
  },
);

/**
 * Agrupa sus hijos en un div. `orientation` los acomoda en columna por
 * defecto o en fila con `horizontal`. El formulario calcula el error y le
 * pasa `data-invalid` al contenedor para que la etiqueta cambie de color.
 * `aria-invalid` va en el control para comunicar que su valor es inválido.
 *
 * @example
 * <Field data-invalid={Boolean(errors.email)}>
 *   <FieldLabel htmlFor="email">Correo</FieldLabel>
 *   <Input id="email" {...register('email')} aria-invalid={Boolean(errors.email)}
 *     aria-describedby={errors.email ? 'email-ayuda email-error' : 'email-ayuda'} />
 *   <FieldDescription id="email-ayuda">Usá tu correo institucional.</FieldDescription>
 *   <FieldError id="email-error">{errors.email?.message}</FieldError>
 * </Field>
 */
export function Field({
  className,
  orientation,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      data-slot="field"
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  );
}

/**
 * Etiqueta del control. `htmlFor` debe coincidir con su `id` para darle un
 * nombre accesible y permitir que un clic en el texto active el control.
 */
export function FieldLabel({
  className,
  htmlFor,
  ...props
}: ComponentProps<'label'> & { htmlFor: string }) {
  return (
    <label
      htmlFor={htmlFor}
      data-slot="field-label"
      className={cn(
        'text-sm font-medium text-cream group-data-[invalid=true]/field:text-red-300',
        className,
      )}
      {...props}
    />
  );
}

/** Texto de ayuda. Incluí su `id` en `aria-describedby` del control. */
export function FieldDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="field-description"
      className={cn('text-sm text-muted', className)}
      {...props}
    />
  );
}

/**
 * Muestra el mensaje recibido como `children`. Sin mensaje, no renderiza nada.
 * Cuando aparece, `role="alert"` permite que el lector de pantalla lo anuncie.
 * Sumá su `id` a `aria-describedby` del control mientras haya un error. Si hay
 * texto de ayuda, separá los dos IDs con un espacio, como en el ejemplo de Field.
 */
export function FieldError({
  children,
  className,
  ...props
}: ComponentProps<'div'>) {
  if (children == null || children === false || children === '') return null;

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn('text-sm text-red-300', className)}
      {...props}
    >
      {children}
    </div>
  );
}
