import type { LucideIcon } from 'lucide-react';
import { Button, type ButtonProps } from './Button';

type IconButtonProps = Omit<
  ButtonProps,
  'asChild' | 'children' | 'aria-label' | 'title'
> & {
  icon: LucideIcon;
  /** Nombre accesible obligatorio; describe la acción y, si hace falta, la entidad. */
  label: string;
  /** Ayuda breve de escritorio. No reemplaza el nombre accesible. */
  tooltip?: string;
};

/**
 * Botón exclusivamente icónico basado en `Button`. Usa `ghost` y `size="icon"`
 * por defecto para acciones secundarias compactas, y conserva el foco visible
 * y el área interactiva de 44 × 44 px.
 *
 * @example <IconButton icon={Pencil} label="Modificar a Ana Pérez"
 *   tooltip="Modificar" onClick={() => editar(alumno)} />
 */
export function IconButton({
  icon: Icon,
  label,
  tooltip,
  variant = 'ghost',
  size = 'icon',
  ...props
}: IconButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      aria-label={label}
      title={tooltip}
      {...props}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}
