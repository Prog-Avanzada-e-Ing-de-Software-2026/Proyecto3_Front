import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/dialogs/Dialog';
import { cn } from '../../../lib/cn';

const LINE_CLAMP = {
  2: 'line-clamp-2',
  3: 'line-clamp-3',
} as const;

interface AlumnoObservacionesProps {
  observaciones?: string | null;
  variant?: 'inline' | 'dialog';
  lines?: 2 | 3;
  nombreAlumno?: string;
  className?: string;
}

interface ObservacionesContenidoProps {
  texto: string;
  variant: 'inline' | 'dialog';
  lines: 2 | 3;
  sufijo: string;
}

function ObservacionesContenido({
  texto,
  variant,
  lines,
  sufijo,
}: ObservacionesContenidoProps) {
  const contentId = useId();
  const contentRef = useRef<HTMLParagraphElement>(null);
  const [expandida, setExpandida] = useState(false);
  const [dialogAbierto, setDialogAbierto] = useState(false);
  const [desborda, setDesborda] = useState(false);
  const expandidaEnLinea = variant === 'inline' && expandida;

  useEffect(() => {
    if (expandidaEnLinea) return;
    const element = contentRef.current;
    if (!element) return;

    const medir = () => {
      setDesborda(element.scrollHeight > element.clientHeight);
    };

    medir();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(medir);
      observer.observe(element);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [expandidaEnLinea]);

  const etiquetaAccion =
    variant === 'inline'
      ? `${expandida ? 'Ver menos' : 'Ver más'} observaciones${sufijo}`
      : `Ver más observaciones${sufijo}`;

  return (
    <>
      <p
        id={contentId}
        ref={contentRef}
        className={cn(
          'min-w-0 [overflow-wrap:anywhere] break-words whitespace-pre-wrap',
          !expandidaEnLinea && LINE_CLAMP[lines],
        )}
      >
        {texto}
      </p>

      {desborda && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-0.5 min-h-7 px-1.5 py-0 text-xs"
          aria-label={etiquetaAccion}
          aria-expanded={variant === 'inline' ? expandida : undefined}
          aria-controls={variant === 'inline' ? contentId : undefined}
          aria-haspopup={variant === 'dialog' ? 'dialog' : undefined}
          onClick={() => {
            if (variant === 'dialog') {
              setDialogAbierto(true);
            } else {
              setExpandida((valor) => !valor);
            }
          }}
        >
          {expandida ? 'Ver menos' : 'Ver más'}
        </Button>
      )}

      {variant === 'dialog' && dialogAbierto && (
        <Dialog
          title={`Observaciones${sufijo}`}
          onClose={() => setDialogAbierto(false)}
        >
          <p className="max-h-[60vh] overflow-y-auto text-sm [overflow-wrap:anywhere] break-words whitespace-pre-wrap text-cream">
            {texto}
          </p>
        </Dialog>
      )}
    </>
  );
}

export function AlumnoObservaciones({
  observaciones,
  variant = 'inline',
  lines = 2,
  nombreAlumno,
  className,
}: AlumnoObservacionesProps) {
  const texto = observaciones?.trim() ?? '';
  if (!texto) return null;

  const sufijo = nombreAlumno ? ` de ${nombreAlumno}` : '';

  return (
    <div className={cn('min-w-0', className)}>
      <ObservacionesContenido
        key={texto}
        texto={texto}
        variant={variant}
        lines={lines}
        sufijo={sufijo}
      />
    </div>
  );
}
