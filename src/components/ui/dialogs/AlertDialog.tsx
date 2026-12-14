import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import type { ComponentProps } from 'react';
import { cn } from '../../../lib/cn';
import { Button } from '../Button';

/**
 * Diálogo base del proyecto, construido con Radix. Usá AlertDialogAction
 * para decisiones inmediatas, como descartar un borrador local. Si hay que
 * esperar el resultado antes de cerrar, usá ConfirmationDialog.
 *
 * @example
 * <AlertDialog>
 *   <AlertDialogTrigger asChild><Button>Descartar borrador</Button></AlertDialogTrigger>
 *   <AlertDialogContent>
 *     <AlertDialogHeader>
 *       <AlertDialogTitle>¿Descartar el borrador?</AlertDialogTitle>
 *       <AlertDialogDescription>Se perderán los cambios sin guardar.</AlertDialogDescription>
 *     </AlertDialogHeader>
 *     <AlertDialogFooter>
 *       <AlertDialogCancel>Volver</AlertDialogCancel>
 *       <AlertDialogAction onClick={discardDraft}>Descartar</AlertDialogAction>
 *     </AlertDialogFooter>
 *   </AlertDialogContent>
 * </AlertDialog>
 */
// Estas constantes reexportan los componentes de Radix con los nombres del proyecto.
// Root comparte el estado de apertura con Trigger, Content, Cancel y Action.
// Si se pasa `open`, el padre controla el estado y recibe los cambios en `onOpenChange`.
export const AlertDialog = AlertDialogPrimitive.Root;

// Trigger abre el diálogo al hacer clic. Con `asChild`, Radix le pasa el
// manejador del clic al Button del ejemplo, de modo que queda un solo botón.
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

// Portal coloca el diálogo y su fondo en el body. `props` lleva los hijos
// (encabezado, descripción y acciones) a Content. `data-slot` identifica
// cada parte en el HTML y se puede usar como selector CSS.
export function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay
        data-slot="alert-dialog-overlay"
        className="fixed inset-0 z-50 bg-black/65"
      />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(
          'fixed start-1/2 top-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto rounded-2xl border border-line bg-surface p-5 text-cream shadow-xl sm:p-6 rtl:translate-x-1/2',
          className,
        )}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
}

export function AlertDialogHeader({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn('grid gap-2', className)}
      {...props}
    />
  );
}

export function AlertDialogFooter({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        'flex flex-col gap-2 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  );
}

export function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn('text-lg font-semibold', className)}
      {...props}
    />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn('text-sm text-muted', className)}
      {...props}
    />
  );
}

// Action ejecuta el `onClick` que le pasa la pantalla y Radix pide el cierre
// en el mismo clic, sin esperar una promesa. `Button asChild` aplica el estilo
// al botón que renderiza Action.
export function AlertDialogAction(
  props: Omit<ComponentProps<typeof AlertDialogPrimitive.Action>, 'asChild'>,
) {
  return (
    <Button asChild>
      <AlertDialogPrimitive.Action data-slot="alert-dialog-action" {...props} />
    </Button>
  );
}

// Radix ya conecta Cancel con el cierre del diálogo. El texto «Volver» llega
// como `children` en `props`. `Button asChild` le aplica el estilo `outline`
// al botón de Radix y ambos quedan representados por un solo botón en el HTML.
export function AlertDialogCancel(
  props: Omit<ComponentProps<typeof AlertDialogPrimitive.Cancel>, 'asChild'>,
) {
  return (
    <Button asChild variant="outline">
      <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" {...props} />
    </Button>
  );
}
