import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utilidad de shadcn/ui que Button e Input usan para combinar sus estilos
// propios con el className que recibe cada componente.
// clsx junta las clases, incluidas las condicionales. twMerge permite que
// las clases pasadas al final sobrescriban las que entran en conflicto.
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
