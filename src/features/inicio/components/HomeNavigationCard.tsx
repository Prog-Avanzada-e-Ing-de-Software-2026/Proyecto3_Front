import { ArrowUpRight, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

interface HomeNavigationCardProps {
  path: string;
  label: string;
  icon: LucideIcon;
  description?: string;
}

export function HomeNavigationCard({
  path,
  label,
  icon: Icon,
  description,
}: HomeNavigationCardProps) {
  return (
    <Link
      to={path}
      className="group grid h-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors duration-200 hover:border-lime-accent hover:bg-[color-mix(in_srgb,var(--color-surface)_95%,var(--color-lime-accent))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent motion-safe:transition-all motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none sm:min-h-[11.25rem] sm:grid-cols-[minmax(0,1fr)_auto] sm:grid-rows-[auto_1fr] sm:items-start sm:gap-x-3 sm:gap-y-4 sm:p-6"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lime-accent/10 text-lime-accent transition-colors duration-200 group-hover:bg-lime-accent group-hover:text-canvas motion-reduce:transition-none sm:size-12">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <div className="min-w-0 sm:col-span-2 sm:row-start-2 sm:self-end">
        <h2 className="text-base leading-snug font-semibold text-cream transition-colors duration-200 group-hover:text-lime-accent sm:text-lg">
          {label}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-muted transition-colors duration-200 group-hover:text-lime-accent sm:hidden"
      />
      <ArrowUpRight
        aria-hidden="true"
        className="hidden size-5 text-muted transition-[color,transform] duration-200 group-hover:text-lime-accent motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 sm:col-start-2 sm:row-start-1 sm:block"
      />
    </Link>
  );
}
