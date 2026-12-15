import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { AlumnoObservaciones } from './AlumnoObservaciones';

beforeAll(mockNativeDialog);

afterEach(() => {
  vi.restoreAllMocks();
});

function simularMedidas(scrollHeight: number, clientHeight: number) {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(
    scrollHeight,
  );
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(
    clientHeight,
  );
}

describe('AlumnoObservaciones', () => {
  it('omite el contenido cuando las observaciones están vacías o solo tienen espacios', () => {
    const { container } = render(<AlumnoObservaciones observaciones="   " />);

    expect(container).toBeEmptyDOMElement();
  });

  it('no muestra Ver más cuando el texto entra en la vista previa', () => {
    simularMedidas(20, 40);

    render(<AlumnoObservaciones observaciones="Lesión de rodilla" />);

    expect(screen.getByText('Lesión de rodilla')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('expande y contrae en línea manteniendo el texto completo y el estado accesible', async () => {
    simularMedidas(120, 40);
    const user = userEvent.setup();
    const observacion = 'Lesión de rodilla\nRehabilitación en curso';

    const { rerender } = render(
      <AlumnoObservaciones
        observaciones={observacion}
        nombreAlumno="Sofía Pérez"
      />,
    );

    const texto = screen.getByText(/Lesión de rodilla/);
    const verMas = screen.getByRole('button', {
      name: 'Ver más observaciones de Sofía Pérez',
    });
    expect(verMas).toHaveAttribute('aria-expanded', 'false');
    expect(verMas).toHaveAttribute('aria-controls', texto.id);

    await user.click(verMas);
    const verMenos = screen.getByRole('button', {
      name: 'Ver menos observaciones de Sofía Pérez',
    });
    expect(verMenos).toHaveAttribute('aria-expanded', 'true');
    expect(texto).toHaveTextContent(
      'Lesión de rodilla Rehabilitación en curso',
    );

    await user.click(verMenos);
    expect(
      screen.getByRole('button', {
        name: 'Ver más observaciones de Sofía Pérez',
      }),
    ).toHaveAttribute('aria-expanded', 'false');

    await user.click(
      screen.getByRole('button', {
        name: 'Ver más observaciones de Sofía Pérez',
      }),
    );
    rerender(
      <AlumnoObservaciones
        observaciones="Otra observación extensa"
        nombreAlumno="Martín Gómez"
      />,
    );
    expect(
      screen.getByRole('button', {
        name: 'Ver más observaciones de Martín Gómez',
      }),
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('no muestra el botón de observación cuando no hay texto', () => {
    render(<AlumnoObservaciones observaciones="   " variant="button-dialog" />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('abre el diálogo compartido con el texto completo solo al pulsar el botón', async () => {
    const user = userEvent.setup();
    const observacion = 'Lesión de rodilla\nRehabilitación en curso';

    render(
      <AlumnoObservaciones
        observaciones={observacion}
        variant="button-dialog"
        nombreAlumno="Sofía Pérez"
      />,
    );

    expect(screen.queryByText(/Lesión de rodilla/)).not.toBeInTheDocument();
    const boton = screen.getByRole('button', {
      name: 'Ver observación de Sofía Pérez',
    });
    expect(boton).toHaveTextContent('Ver observación');
    expect(boton).toHaveAttribute('aria-haspopup', 'dialog');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(boton);

    const dialogo = screen.getByRole('dialog', {
      name: 'Observaciones de Sofía Pérez',
    });
    expect(dialogo).toHaveTextContent(
      'Lesión de rodilla Rehabilitación en curso',
    );

    await user.click(within(dialogo).getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(boton);
    expect(
      screen.getByRole('dialog', { name: 'Observaciones de Sofía Pérez' }),
    ).toBeInTheDocument();
  });

  it('abre las observaciones completas en un diálogo y lo cierra', async () => {
    simularMedidas(120, 40);
    const user = userEvent.setup();
    const observacion = 'Texto completo de las observaciones del alumno';

    render(
      <AlumnoObservaciones
        observaciones={observacion}
        variant="dialog"
        nombreAlumno="Sofía Pérez"
      />,
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Ver más observaciones de Sofía Pérez',
      }),
    );

    const dialogo = screen.getByRole('dialog', {
      name: 'Observaciones de Sofía Pérez',
    });
    expect(within(dialogo).getByText(observacion)).toBeVisible();

    await user.click(within(dialogo).getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
