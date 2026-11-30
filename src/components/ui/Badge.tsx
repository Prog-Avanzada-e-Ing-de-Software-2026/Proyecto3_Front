import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-transparent px-2 py-0.5 text-xs font-medium [&_svg]:size-3',
  {
    variants: {
      variant: {
        default: 'bg-lime-accent/15 text-lime-accent',
        secondary: 'bg-surface text-muted',
        outline: 'border-line text-cream',
        destructive: 'bg-red-400/15 text-red-300',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

/**
 * Etiqueta breve de shadcn/ui para describir un estado.
 *
 * `asChild` es una prop booleana de Badge. Escribir `<Badge asChild>` equivale
 * a pasar `asChild={true}`. Con ese valor, Badge usa un único elemento hijo
 * como base. Por defecto, Badge renderiza su propio `<span>`.
 *
 * @example <Badge variant="secondary">Sin profesor</Badge>
 * @example <Badge asChild><a href="/alumnos">Ver alumnos</a></Badge>
 */
export function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  // Slot es un componente de Radix que pasa las clases y los atributos de
  // Badge al hijo. En el ejemplo queda un solo enlace en el HTML.
  const Component = asChild ? Slot : 'span';
  return (
    <Component
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}
