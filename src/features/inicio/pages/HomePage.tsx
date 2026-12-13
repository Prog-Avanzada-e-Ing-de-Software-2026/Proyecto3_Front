import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

export function HomePage({
  destinations,
}: {
  destinations: readonly { path: string; label: string; icon: LucideIcon }[];
}) {
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Inicio</h1>
      {destinations.length === 0 ? (
        <p className="text-muted">No hay secciones disponibles.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {destinations.map(({ path, label, icon: Icon }) => (
            <li key={path}>
              <Link
                className="flex items-center gap-3 rounded-[18px] border border-line bg-surface p-4 hover:text-lime-accent"
                to={path}
              >
                <Icon
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted"
                />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
