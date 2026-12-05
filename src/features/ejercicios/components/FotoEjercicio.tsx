import { useState } from 'react';

export function FotoEjercicio({
  foto,
  nombre,
}: {
  foto: string | null;
  nombre: string;
}) {
  const [open, setOpen] = useState(false);
  const [failedFoto, setFailedFoto] = useState<string | null>(null);

  if (!foto) return null;

  // El navegador abre y cierra <details> al activar <summary>.
  // onToggle copia ese estado a React para montar la imagen solo al abrir.
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="w-fit cursor-pointer rounded-sm text-sm font-medium text-lime-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent">
        Ver foto
      </summary>
      {/* Montar al abrir evita descargar todas las fotos de un listado. */}
      {open &&
        (failedFoto === foto ? (
          <p className="mt-2 text-sm text-muted">La foto no está disponible.</p>
        ) : (
          <img
            src={foto}
            alt={`Foto de ${nombre}`}
            onError={() => setFailedFoto(foto)}
            className="mt-2 max-h-56 max-w-full rounded-xl object-contain"
          />
        ))}
    </details>
  );
}
