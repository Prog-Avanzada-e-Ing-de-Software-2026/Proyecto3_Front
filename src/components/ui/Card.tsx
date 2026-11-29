import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

/**
 * Tarjeta de shadcn/ui para contenido agrupado. Header, Content y Footer
 * se pueden combinar según lo que necesite la pantalla.
 *
 * @example
 * <Card>
 *   <CardHeader>
 *     <CardTitle>Plan actual</CardTitle>
 *     <CardDescription>Semana 3 de 6</CardDescription>
 *     <CardAction><Badge>Vigente</Badge></CardAction>
 *   </CardHeader>
 *   <CardContent>Entrenamiento de fuerza</CardContent>
 *   <CardFooter><Button variant="outline">Ver plan</Button></CardFooter>
 * </Card>
 */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn(
        'flex flex-col gap-4 rounded-2xl border border-line bg-surface py-5 text-cream',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        'grid items-start gap-1 px-5 has-[>[data-slot=card-action]]:grid-cols-[1fr_auto] has-[>[data-slot=card-action]]:gap-x-4',
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({
  children,
  className,
  ...props
}: ComponentProps<'h2'>) {
  return (
    <h2
      data-slot="card-title"
      className={cn('col-start-1 font-semibold', className)}
      {...props}
    >
      {children}
    </h2>
  );
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="card-description"
      className={cn('col-start-1 text-sm text-muted', className)}
      {...props}
    />
  );
}

export function CardAction({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        'col-start-2 row-span-2 row-start-1 justify-self-end',
        className,
      )}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-content"
      className={cn('px-5', className)}
      {...props}
    />
  );
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'flex flex-wrap items-center gap-2 border-t border-line px-5 pt-4',
        className,
      )}
      {...props}
    />
  );
}
