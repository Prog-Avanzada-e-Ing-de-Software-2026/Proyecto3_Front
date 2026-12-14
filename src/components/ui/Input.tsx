import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

/**
 * Campo de texto que acepta las props de un input HTML.
 * Asociá un label con id/htmlFor y, si hay un error, enlazalo con aria-describedby.
 *
 * @example
 * <label htmlFor="email">Correo</label>
 * <Input id="email" type="email" autoComplete="email" {...register('email')} />
 */
export function Input({ className, type, ...props }: ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'min-h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 py-2 text-base text-cream transition-colors selection:bg-lime-accent selection:text-canvas placeholder:text-muted disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        'focus-visible:border-lime-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent aria-invalid:border-red-400',
        className,
      )}
      {...props}
    />
  );
}
