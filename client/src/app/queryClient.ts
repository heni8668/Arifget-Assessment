import { QueryClient } from '@tanstack/react-query';
import { toApiError } from '../services/apiClient';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      // Retry once for network/server errors; a 4xx will not change by asking again.
      retry: (failureCount, error) => {
        const { status } = toApiError(error);
        return failureCount < 1 && (status === 0 || status >= 500);
      },
    },
  },
});
