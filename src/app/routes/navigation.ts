import {
  ChartNoAxesCombined,
  ClipboardList,
  ClockAlert,
  Dumbbell,
  GraduationCap,
  History,
  House,
  LibraryBig,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { NombreRol, SesionOtorgada } from '../../features/auth/auth.types';
import { hasPermission } from '../../permissions/hasPermission';
import type { Permission } from '../../permissions/permissions';

interface Destination {
  path: string;
  label: string;
  icon: LucideIcon;
  permission?: Permission;
}

const home: Destination = { path: '/', label: 'Inicio', icon: House };

export const navigationByRole: readonly {
  role: NombreRol;
  destinations: readonly Destination[];
}[] = [
  {
    role: 'Alumno',
    destinations: [
      {
        path: '/entrenar',
        label: 'Entrenar',
        icon: Dumbbell,
        permission: 'entrenamiento:crear',
      },
      { path: '/mi-plan', label: 'Mi plan', icon: ClipboardList },
      { path: '/historial', label: 'Historial', icon: History },
      { path: '/seguimiento', label: 'Seguimiento', icon: ChartNoAxesCombined },
    ],
  },
  {
    role: 'Profesor',
    destinations: [
      { path: '/mis-alumnos', label: 'Mis alumnos', icon: Users },
      {
        path: '/alumnos-sin-plan-o-por-vencer',
        label: 'Alumnos sin plan o por vencer',
        icon: ClockAlert,
        permission: 'plan:consultar',
      },
    ],
  },
  {
    role: 'Administrador',
    destinations: [
      { path: '/alumnos', label: 'Alumnos', icon: Users },
      { path: '/profesores', label: 'Profesores', icon: GraduationCap },
      { path: '/catalogo', label: 'Catálogo', icon: LibraryBig },
    ],
  },
];

export function getVisibleDestinations(
  user: SesionOtorgada | null,
): Destination[] {
  if (!user) return [];

  const navigation = navigationByRole.find(({ role }) => role === user.rol);
  const destinations: readonly Destination[] = navigation?.destinations ?? [];
  return [
    home,
    ...destinations.filter(
      ({ permission }) => !permission || hasPermission(user, permission),
    ),
  ];
}
