import * as SelectPrimitive from '@radix-ui/react-select';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '../../../lib/cn';

/**
 * `Select` reexporta `Root` de Radix. Comparte la opción elegida y el estado de
 * apertura con el botón y la lista. Radix maneja el foco y la navegación por
 * teclado. Sin `value`, guarda la selección internamente.
 *
 * @example
 * <Select>
 *   <SelectTrigger aria-label="Unidad">
 *     <SelectValue placeholder="Elegí una unidad" />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectItem value="kg">Kilogramos</SelectItem>
 *     <SelectItem value="lb">Libras</SelectItem>
 *   </SelectContent>
 * </Select>
 *
 * @example
 * // Dentro de render={({ field }) => ...} de Controller (React Hook Form).
 * // Select recibe el valor y avisa cuando cambia. El botón recibe ref y onBlur.
 * <Select name={field.name} value={field.value} onValueChange={field.onChange}>
 *   <SelectTrigger aria-label="Unidad" ref={field.ref} onBlur={field.onBlur}>
 *     <SelectValue placeholder="Elegí una unidad" />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectItem value="kg">Kilogramos</SelectItem>
 *     <SelectItem value="lb">Libras</SelectItem>
 *   </SelectContent>
 * </Select>
 */
export const Select = SelectPrimitive.Root;

/** Muestra el texto de la opción elegida o el `placeholder` si todavía no hay valor. */
export const SelectValue = SelectPrimitive.Value;

/** Agrupa opciones dentro de SelectContent. Puede llevar un SelectLabel. */
export const SelectGroup = SelectPrimitive.Group;

/**
 * Botón que abre la lista. Recibe el foco y el `id` que lo vincula a FieldLabel.
 * `SelectValue` va como hijo del botón. Este componente agrega la flecha.
 */
export function SelectTrigger({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        'flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-start text-base text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-400 data-[placeholder]:text-muted md:text-sm',
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

/**
 * Lista desplegable. El portal de Radix la monta fuera del contenedor para
 * evitar recortes por `overflow`. Viewport contiene las opciones y Radix
 * muestra los botones de desplazamiento cuando quedan opciones fuera de vista.
 */
export function SelectContent({
  children,
  className,
  position = 'popper',
  sideOffset = 4,
  container,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content> & {
  /** Contenedor del portal; por defecto Radix usa `document.body`. */
  container?: HTMLElement | null;
}) {
  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        sideOffset={sideOffset}
        className={cn(
          'z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-xl border border-line bg-surface text-cream shadow-lg',
          className,
        )}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton className="flex items-center justify-center py-1 text-muted">
          <ChevronUpIcon aria-hidden="true" className="size-4" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="p-1">
          {children}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="flex items-center justify-center py-1 text-muted">
          <ChevronDownIcon aria-hidden="true" className="size-4" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

/**
 * Opción de la lista. `value` es el dato que recibe `onValueChange` (por ejemplo,
 * `kg`). `ItemText` contiene el texto visible («Kilogramos»), que Radix también
 * muestra en SelectValue al elegirla. `ItemIndicator` muestra el tilde solo
 * en la opción seleccionada.
 */
export function SelectItem({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        'relative flex min-h-9 cursor-default items-center rounded-lg px-2 py-1.5 pe-8 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-lime-accent/15 data-[highlighted]:text-cream',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute end-2 text-lime-accent">
        <CheckIcon aria-hidden="true" className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

/** Encabezado de un SelectGroup dentro de la lista. */
export function SelectLabel({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn('px-2 py-1.5 text-xs text-muted', className)}
      {...props}
    />
  );
}

/** Línea visual para separar grupos u opciones dentro de la lista. */
export function SelectSeparator({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn('my-1 h-px bg-line', className)}
      {...props}
    />
  );
}
