import { render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AlumnoFormFields } from '../schemas/alumno-form.schema';
import { AlumnoDatosFields } from './AlumnoDatosFields';

function Formulario() {
  const {
    register,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<AlumnoFormFields>();
  return (
    <form>
      <AlumnoDatosFields
        register={register}
        getValues={getValues}
        setValue={setValue}
        errors={errors}
        disabled={false}
      />
    </form>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe('AlumnoDatosFields', () => {
  it('limita nacimiento al día local e ingreso al minuto local actual', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 14, 9, 5, 0));

    render(<Formulario />);

    expect(screen.getByLabelText('Fecha de nacimiento')).toHaveAttribute(
      'max',
      '2026-12-14',
    );
    expect(screen.getByLabelText('Fecha de ingreso')).toHaveAttribute(
      'max',
      '2026-12-14T09:05',
    );
    expect(screen.getByLabelText('Email')).not.toHaveAttribute('max');
  });
});
