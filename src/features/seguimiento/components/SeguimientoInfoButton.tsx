import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/dialogs/Dialog';

export function SeguimientoInfoButton({
  consulta,
}: {
  consulta: 'Récord' | 'Evolución';
}) {
  const [isOpen, setIsOpen] = useState(false);
  const title = `Información sobre ${consulta.toLowerCase()}`;
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        aria-label={title}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        <span
          aria-hidden="true"
          className="flex size-5 items-center justify-center rounded-full border border-current font-serif font-bold"
        >
          i
        </span>
      </Button>
      {isOpen && (
        <Dialog title={title} onClose={() => setIsOpen(false)}>
          <div className="grid gap-4 text-sm leading-relaxed">
            <p>
              {consulta === 'Récord'
                ? 'El récord es la mejor serie del ejercicio en todo el historial de entrenamientos finalizados del alumno.'
                : 'La evolución muestra la mejor serie de cada entrenamiento finalizado dentro del período elegido. Al agrupar por semana o mes, se muestra la mejor serie de cada intervalo.'}
            </p>
            <h3 className="font-semibold">¿Cómo se elige la mejor serie?</h3>
            <p>
              Se prioriza el mayor peso y, si hay empate, la mayor cantidad. Si
              ninguna serie tiene peso mayor que cero, se prioriza la cantidad.
              Ante un empate total, se conserva la más antigua.
            </p>
            <p>
              La cantidad se expresa en repeticiones, segundos o metros, según
              el ejercicio.
            </p>
            {consulta === 'Evolución' && (
              <p>
                Cambiar entre peso y cantidad modifica lo que muestra el
                gráfico; se mantienen las mismas mejores series.
              </p>
            )}
          </div>
        </Dialog>
      )}
    </>
  );
}
