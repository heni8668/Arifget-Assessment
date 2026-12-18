import { useCallback } from 'react';
import { useAppDispatch } from '../app/store';
import { pushToast, type ToastKind } from '../store/slices/uiSlice';

export function useToast() {
  const dispatch = useAppDispatch();
  return useCallback((kind: ToastKind, message: string) => dispatch(pushToast({ kind, message })), [dispatch]);
}
