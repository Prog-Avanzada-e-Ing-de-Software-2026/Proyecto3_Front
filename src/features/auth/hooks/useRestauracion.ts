import { useMutation } from '@tanstack/react-query';
import {
  confirmRestauracion,
  requestRestauracion,
} from '../api/restauracion.service';

export function useRequestRestauracion() {
  return useMutation({
    mutationFn: requestRestauracion,
    networkMode: 'always',
    retry: false,
  });
}

export function useConfirmRestauracion() {
  return useMutation({
    mutationFn: confirmRestauracion,
    gcTime: 0,
    networkMode: 'always',
    retry: false,
  });
}
