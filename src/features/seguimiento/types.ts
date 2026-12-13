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
export interface MejorSerie {
  fecha: string;
  cantidad: number;
  peso: number | null;
}
export interface Evolucion {
  series: (MejorSerie & { intervalo?: { desde: string; hasta: string } })[];
  primera: MejorSerie | null;
  ultima: MejorSerie | null;
}
