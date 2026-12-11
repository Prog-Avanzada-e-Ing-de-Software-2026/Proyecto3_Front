export type Agrupamiento = 'ninguno' | 'semana' | 'mes';
export interface PeriodoSeguimiento {
  fechaDesde: string;
  fechaHasta: string;
  agruparPor: Agrupamiento;
}
export interface Asistencias {
  fechas: string[];
  agrupacion?: { desde: string; hasta: string; cantidad: number }[];
}
export interface Marca {
  fecha: string;
  cantidad: number;
  peso: number | null;
}
export interface Evolucion {
  series: Marca[];
  primera: Marca | null;
  ultima: Marca | null;
  variacion: Pick<Marca, 'cantidad' | 'peso'> | null;
}
