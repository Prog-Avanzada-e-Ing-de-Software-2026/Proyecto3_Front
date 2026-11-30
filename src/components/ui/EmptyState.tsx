import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface EmptyStateProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'title'
> {
  title: string;
  description?: string;
  action?: ReactNode;
}

/**
 * Adaptación del componente Empty de shadcn/ui para listados sin resultados.
 *
 * @example
 * <EmptyState title="Sin alumnos"
 *   description="No encontramos alumnos con estos filtros."
 *   action={<Button variant="outline" onClick={clearFilters}>Limpiar filtros</Button>} />
 */
export function EmptyState({
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty"
      className={cn(
        'flex flex-col items-center gap-4 rounded-xl border border-dashed border-line p-6 text-center sm:p-8',
        className,
      )}
      {...props}
    >
      <div data-slot="empty-header" className="grid max-w-sm gap-1">
        <h2 data-slot="empty-title" className="font-semibold text-cream">
          {title}
        </h2>
        {description && (
          <p data-slot="empty-description" className="text-sm text-muted">
            {description}
          </p>
        )}
      </div>
      {action && <div data-slot="empty-content">{action}</div>}
    </div>
  );
}
