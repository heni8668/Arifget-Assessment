import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { authService } from '../services/auth.service';

// No test talks to a real server: by default there is no session to restore.
beforeEach(() => {
  vi.spyOn(authService, 'refresh').mockRejectedValue(new Error('no session'));
});

afterEach(() => cleanup());

// jsdom lacks these browser APIs used by the UI.
window.scrollTo = () => {};
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
