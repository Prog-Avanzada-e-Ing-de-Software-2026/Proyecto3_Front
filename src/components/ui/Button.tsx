import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-lime-accent text-canvas hover:bg-lime-accent/90',
        outline: 'border border-line bg-surface text-cream hover:border-muted',
        ghost: 'text-muted hover:bg-surface hover:text-cream',
      },
      size: {
        default: 'min-h-11 px-4 py-2',
        sm: 'min-h-9 px-3 py-1.5',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export type ButtonProps = Omit<ComponentProps<'button'>, 'disabled'> &
  VariantProps<typeof buttonVariants> &
  (
    | { asChild?: false; disabled?: boolean }
    | { asChild?: boolean; disabled?: never }
  );

/**
 * Botón de acción con los estilos de HercFit. Usa `type="button"` por defecto.
 * Elegí `outline` para acciones secundarias y `ghost` para acciones discretas.
 *
 * Usá `disabled` en el botón nativo. Con `asChild`, el hijo recibe los estilos
 * y define su comportamiento. Un `Link` conserva la navegación, mientras que
 * un hijo que renderiza un botón puede recibir su propio `disabled`.
 *
 * @example <Button type="submit" disabled={isSaving}>Guardar</Button>
 * @example <Button variant="outline" onClick={onCancel}>Cancelar</Button>
 * @example <Button asChild variant="ghost"><Link to="/">Volver</Link></Button>
 */
export function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  type,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : 'button';

  return (
    <Component
      type={asChild ? type : (type ?? 'button')}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
