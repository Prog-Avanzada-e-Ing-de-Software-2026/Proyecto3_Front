import { Input } from '../../../components/ui/Input';
import { Field, FieldLabel } from '../../../components/ui/forms/Field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/forms/Select';

export type FiltroEstadoAlumno = 'true' | 'false' | '';

interface AlumnosFiltersProps {
  nombre: string;
  activo: FiltroEstadoAlumno;
  conProfesor: FiltroEstadoAlumno;
  onNombreChange: (nombre: string) => void;
  onNombreSubmit: (nombre: string) => void;
  onActivoChange: (activo: FiltroEstadoAlumno) => void;
  onConProfesorChange: (conProfesor: FiltroEstadoAlumno) => void;
}

export function AlumnosFilters({
  nombre,
  activo,
  conProfesor,
  onNombreChange,
  onNombreSubmit,
  onActivoChange,
  onConProfesorChange,
}: AlumnosFiltersProps) {
  return (
    <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,24rem)_12rem_12rem]">
      <Field>
        <FieldLabel htmlFor="alumnos-nombre">Buscar por nombre</FieldLabel>
        <Input
          id="alumnos-nombre"
          type="search"
          enterKeyHint="search"
          value={nombre}
          onChange={(event) => onNombreChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
            event.preventDefault();
            onNombreSubmit(event.currentTarget.value.trim());
          }}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="alumnos-activo">Estado</FieldLabel>
        <Select
          value={activo || 'todos'}
          onValueChange={(value) => {
            onActivoChange(value === 'true' || value === 'false' ? value : '');
          }}
        >
          <SelectTrigger id="alumnos-activo">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="true">Activos</SelectItem>
            <SelectItem value="false">De baja</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel htmlFor="alumnos-profesor">Profesor</FieldLabel>
        <Select
          value={conProfesor || 'todos'}
          onValueChange={(value) => {
            onConProfesorChange(
              value === 'true' || value === 'false' ? value : '',
            );
          }}
        >
          <SelectTrigger id="alumnos-profesor">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="true">Con profesor</SelectItem>
            <SelectItem value="false">Sin profesor</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
