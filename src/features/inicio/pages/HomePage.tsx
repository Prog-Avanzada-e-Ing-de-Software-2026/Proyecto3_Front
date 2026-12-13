import type { LucideIcon } from 'lucide-react';
import { HomeNavigationCard } from '../components/HomeNavigationCard';

interface HomePageProps {
  destinations: readonly {
    path: string;
    label: string;
    icon: LucideIcon;
    description?: string;
  }[];
}

export function HomePage({ destinations }: HomePageProps) {
  return (
    <>
      <header className="mb-6 space-y-1">
        <h1 className="text-2xl font-bold">Inicio</h1>
        <p className="text-sm text-muted">¿Qué querés hacer hoy?</p>
      </header>
      {destinations.length === 0 ? (
        <p className="text-muted">No hay secciones disponibles.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          {destinations.map((destination) => (
            <li key={destination.path} className="min-w-0">
              <HomeNavigationCard {...destination} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
