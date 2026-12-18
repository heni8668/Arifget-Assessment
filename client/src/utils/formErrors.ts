import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toApiError } from '../services/apiClient';

/**
 * Puts server validation errors next to the right fields ("body.email" -> email).
 * Anything that does not map to a field becomes a form-level ("root") error.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  conflictField?: Path<T>,
): void {
  const apiError = toApiError(error);
  if (apiError.status === 409 && conflictField) {
    setError(conflictField, { message: apiError.message });
    return;
  }
  let mapped = false;
  for (const [key, messages] of Object.entries(apiError.details ?? {})) {
    const field = key.replace(/^body\./, '') as Path<T>;
    if (fields.includes(field)) {
      setError(field, { message: messages[0] });
      mapped = true;
    }
  }
  if (!mapped) setError('root.server' as Path<T>, { message: apiError.message });
}
