import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { Provider } from 'react-redux';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../app/router';
import { makeStore, type AppStore, type RootState } from '../app/store';

interface Options extends Omit<RenderOptions, 'wrapper'> {
  route?: string;
  preloadedState?: Partial<RootState>;
  store?: AppStore;
  queryClient?: QueryClient;
}

export function createTestQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } } });
}

function setup({ preloadedState, store, queryClient }: Options) {
  const appStore = store ?? makeStore(preloadedState);
  const client = queryClient ?? createTestQueryClient();
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={appStore}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </Provider>
  );
  return { store: appStore, queryClient: client, Wrapper };
}

/** Renders a single component inside the app providers and a memory router. */
export function renderWithProviders(ui: ReactElement, options: Options = {}) {
  const { store, queryClient, Wrapper } = setup(options);
  const result = render(<MemoryRouter initialEntries={[options.route ?? '/']}>{ui}</MemoryRouter>, {
    wrapper: Wrapper,
    ...options,
  });
  return { ...result, store, queryClient };
}

/** Renders the real route tree at `path`. */
export function renderRoute(path: string, options: Options = {}) {
  const { store, queryClient, Wrapper } = setup(options);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const result = render(<RouterProvider router={router} />, { wrapper: Wrapper, ...options });
  return { ...result, store, queryClient, router };
}
