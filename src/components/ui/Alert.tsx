import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

const alertVariants = cva(
  'relative grid w-full gap-1 rounded-xl border p-3 text-sm has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 [&>svg]:row-span-2 [&>svg]:mt-0.5 [&>svg]:size-4',
  {
    variants: {
      variant: {
        default: 'border-line bg-surface text-cream',
        destructive: 'border-red-400/40 bg-red-400/10 text-red-300',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

/**
 * Aviso de shadcn/ui. Se anuncia como alerta por defecto. Pasá role="status"
 * para un mensaje informativo que puede esperar su turno de lectura.
 *
 * @example
 * <Alert variant="destructive">
 *   <AlertTitle>No se pudo guardar</AlertTitle>
 *   <AlertDescription>Volvé a intentar en unos segundos.</AlertDescription>
 * </Alert>
 */
export function Alert({
  className,
  variant,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn('font-semibold', className)}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn('leading-relaxed', className)}
      {...props}
    />
  );
}
