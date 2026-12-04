import { FieldError } from '../../../components/ui/forms/Field';
import type { Ejercicio } from '../types';
import { BloqueEjercicios } from './BloqueEjercicios';

interface BloquesCompartidosProps {
  movilidad: readonly Ejercicio[];
  core: readonly Ejercicio[];
  dias: readonly { fuerza: readonly Ejercicio[] }[];
  onAgregarMovilidad: (ejercicio: Ejercicio) => void;
  onQuitarMovilidad: (indice: number) => void;
  onMoverMovilidad: (desde: number, hasta: number) => void;
  onAgregarCore: (ejercicio: Ejercicio) => void;
  onQuitarCore: (indice: number) => void;
  onMoverCore: (desde: number, hasta: number) => void;
  duplicado: { clave: string; mensaje: string } | null;
  errorMovilidad?: string;
  errorCore?: string;
}

export function BloquesCompartidos({
  movilidad,
  core,
  dias,
  onAgregarMovilidad,
  onQuitarMovilidad,
  onMoverMovilidad,
  onAgregarCore,
  onQuitarCore,
  onMoverCore,
  duplicado,
  errorMovilidad,
  errorCore,
}: BloquesCompartidosProps) {
  const excluidos = [
    ...movilidad,
    ...core,
    ...dias.flatMap((dia) => dia.fuerza),
  ].map((ejercicio) => ejercicio.id);

  return (
    <div className="grid gap-4">
      <BloqueEjercicios
        idPrefix="movilidad"
        titulo="Movilidad"
        badge="Compartido"
        descripcion="Igual para todos los días."
        ejercicios={movilidad}
        excluidos={excluidos}
        onAgregar={onAgregarMovilidad}
        onQuitar={onQuitarMovilidad}
        onMover={onMoverMovilidad}
        error={duplicado?.clave === 'movilidad' ? duplicado.mensaje : undefined}
      />
      <BloqueEjercicios
        idPrefix="core"
        titulo="Core"
        badge="Compartido"
        descripcion="Igual para todos los días."
        ejercicios={core}
        excluidos={excluidos}
        onAgregar={onAgregarCore}
        onQuitar={onQuitarCore}
        onMover={onMoverCore}
        error={duplicado?.clave === 'core' ? duplicado.mensaje : undefined}
      />
      {errorMovilidad && <FieldError>{errorMovilidad}</FieldError>}
      {errorCore && <FieldError>{errorCore}</FieldError>}
    </div>
  );
}
