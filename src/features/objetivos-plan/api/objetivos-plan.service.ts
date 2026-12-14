import { api } from '../../../lib/api';
import type { ListObjetivosPlanParams, ObjetivosPlanPage } from '../types';

export function getObjetivosPlan(
  params: ListObjetivosPlanParams,
  signal?: AbortSignal,
): Promise<ObjetivosPlanPage> {
  return api.get<ObjetivosPlanPage>('/objetivos-plan', { params, signal });
}
