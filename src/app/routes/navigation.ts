import {
  CalendarClock,
  ChartNoAxesCombined,
  ClipboardList,
  Dumbbell,
  GraduationCap,
  History,
  House,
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
  /** Texto breve para el acceso de Inicio. `/` no necesita descripción. */
  description?: string;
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
        description: 'Registrá tus ejercicios, series y cargas.',
      },
      {
        path: '/mi-plan',
        label: 'Mi plan',
        icon: ClipboardList,
        description: 'Consultá tu rutina de entrenamiento.',
      },
      {
        path: '/historial',
        label: 'Historial',
        icon: History,
        description: 'Revisá tus entrenamientos anteriores.',
      },
      {
        path: '/seguimiento',
        label: 'Seguimiento',
        icon: ChartNoAxesCombined,
        description: 'Visualizá tu evolución y tus récords.',
      },
    ],
  },
  {
    role: 'Profesor',
    destinations: [
      {
        path: '/mis-alumnos',
        label: 'Mis alumnos',
        icon: Users,
        description: 'Consultá los planes y entrenamientos de tus alumnos.',
      },
      {
        path: '/alumnos-sin-plan-o-por-vencer',
        label: 'Alumnos sin plan o por vencer',
        icon: CalendarClock,
        description: 'Identificá quiénes necesitan un nuevo plan.',
      },
    ],
  },
  {
    role: 'Administrador',
    destinations: [
      {
        path: '/alumnos',
        label: 'Alumnos',
        icon: Users,
        description: 'Administrá la nómina de alumnos del gimnasio.',
      },
      {
        path: '/profesores',
        label: 'Profesores',
        icon: GraduationCap,
        description: 'Gestioná los profesores del gimnasio.',
      },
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
