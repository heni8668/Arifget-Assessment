import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { useSessionRestore } from '../../auth/useSessionRestore';
import { Toaster } from '../ui/Toaster';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

/** Scrolls to #anchors (e.g. /#how-it-works) after navigation. */
function useHashScroll() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView?.({ behavior: 'smooth' });
  }, [hash, pathname]);
}

export function MainLayout() {
  useHashScroll();
  // Restores the session in the background: public pages render immediately, guards wait.
  useSessionRestore();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      <ScrollRestoration />
    </div>
  );
}
