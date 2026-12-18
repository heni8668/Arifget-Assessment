import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { MainLayout } from '../components/layout/MainLayout';
import { PageSpinner } from '../components/ui/Spinner';

// Every page is code-split: guests never download dashboard or admin code.
const HomePage = lazy(() => import('../pages/HomePage'));
const FreelancersPage = lazy(() => import('../pages/FreelancersPage'));
const FreelancerProfilePage = lazy(() => import('../pages/FreelancerProfilePage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

const page = (element: ReactNode) => <Suspense fallback={<PageSpinner />}>{element}</Suspense>;

export const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    children: [
      { index: true, element: page(<HomePage />) },
      { path: 'freelancers', element: page(<FreelancersPage />) },
      { path: 'freelancers/:slug', element: page(<FreelancerProfilePage />) },
      { path: '*', element: page(<NotFoundPage />) },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
