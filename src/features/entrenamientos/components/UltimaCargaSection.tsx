import { Dumbbell } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EjercicioSelector, FotoEjercicio } from '../../ejercicios';
import type { Ejercicio } from '../../ejercicios';
import { UltimaCarga } from './UltimaCarga';

export function UltimaCargaSection() {
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [ejercicio, setEjercicio] = useState<Ejercicio | null>(null);

  return (
    <Card className="min-w-0 gap-4 p-3 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Última carga</h2>
        <Button
          variant={ejercicio ? 'outline' : 'default'}
          onClick={() => setIsSelectorOpen(true)}
        >
          <Dumbbell aria-hidden="true" />
          {ejercicio ? 'Cambiar ejercicio' : 'Elegir ejercicio'}
        </Button>
      </div>
      {ejercicio ? (
        <div key={ejercicio.id} className="grid gap-2">
          <h3 className="font-semibold wrap-anywhere">{ejercicio.nombre}</h3>
          <p className="text-sm text-muted">Unidad: {ejercicio.unidad}</p>
          <FotoEjercicio foto={ejercicio.foto} nombre={ejercicio.nombre} />
          <UltimaCarga
            ejercicioId={ejercicio.id}
            nombreEjercicio={ejercicio.nombre}
          />
        </div>
      ) : (
        <p className="text-sm text-muted">
          Elegí un ejercicio para consultar su última carga.
        </p>
      )}
      {isSelectorOpen && (
        <EjercicioSelector
          onClose={() => setIsSelectorOpen(false)}
          onSelect={(selected) => {
            setEjercicio(selected);
            setIsSelectorOpen(false);
          }}
        />
      )}
    </Card>
  );
}
