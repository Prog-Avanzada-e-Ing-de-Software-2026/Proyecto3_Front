import { StickyNote } from 'lucide-react';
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
  variant?: 'inline' | 'dialog' | 'button-dialog';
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

interface ObservacionesDialogProps {
  texto: string;
  sufijo: string;
  onClose: () => void;
}

function ObservacionesDialog({
  texto,
  sufijo,
  onClose,
}: ObservacionesDialogProps) {
  return (
    <Dialog title={`Observaciones${sufijo}`} onClose={onClose}>
      <p className="max-h-[60vh] overflow-y-auto text-sm [overflow-wrap:anywhere] break-words whitespace-pre-wrap text-cream">
        {texto}
      </p>
    </Dialog>
  );
}

interface ObservacionBotonDialogProps {
  texto: string;
  sufijo: string;
  className?: string;
}

function ObservacionBotonDialog({
  texto,
  sufijo,
  className,
}: ObservacionBotonDialogProps) {
  const [dialogAbierto, setDialogAbierto] = useState(false);

  return (
    <div className={cn('inline-flex', className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="min-h-7 rounded-full px-2.5 py-0.5 text-xs font-medium text-muted hover:text-cream [&_svg]:size-3.5"
        aria-label={`Ver observación${sufijo}`}
        aria-haspopup="dialog"
        onClick={() => setDialogAbierto(true)}
      >
        <StickyNote aria-hidden="true" />
        Ver observación
      </Button>

      {dialogAbierto && (
        <ObservacionesDialog
          texto={texto}
          sufijo={sufijo}
          onClose={() => setDialogAbierto(false)}
        />
      )}
    </div>
  );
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
        <ObservacionesDialog
          texto={texto}
          sufijo={sufijo}
          onClose={() => setDialogAbierto(false)}
        />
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

  if (variant === 'button-dialog') {
    return (
      <ObservacionBotonDialog
        texto={texto}
        sufijo={sufijo}
        className={className}
      />
    );
  }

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
