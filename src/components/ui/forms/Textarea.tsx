import type { ComponentProps } from 'react';
import { cn } from '../../../lib/cn';

/**
 * Textarea de shadcn/ui con props nativas y ref compatible con register.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="notas">Notas del plan</FieldLabel>
 *   <Textarea id="notas" rows={4} {...register('notas')} />
 * </Field>
 */
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'min-h-24 w-full min-w-0 resize-y rounded-xl border border-line bg-surface px-3 py-2 text-base text-cream transition-colors selection:bg-lime-accent selection:text-canvas placeholder:text-muted focus-visible:border-lime-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-400 md:text-sm',
        className,
      )}
      {...props}
    />
  );
}
