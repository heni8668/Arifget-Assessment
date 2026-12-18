import { useEffect, useState } from 'react';
import { SLOW_REQUEST_MS } from '../utils/constants';

/** True once `isLoading` has lasted longer than `ms` (e.g. a sleeping free-tier server waking up). */
export function useSlowLoading(isLoading: boolean, ms = SLOW_REQUEST_MS): boolean {
  const [slow, setSlow] = useState(false);
  const [wasLoading, setWasLoading] = useState(isLoading);

  // Reset as soon as loading finishes (state adjusted during render, not in an effect).
  if (isLoading !== wasLoading) {
    setWasLoading(isLoading);
    if (!isLoading) setSlow(false);
  }

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setSlow(true), ms);
    return () => clearTimeout(timer);
  }, [isLoading, ms]);

  return isLoading && slow;
}
