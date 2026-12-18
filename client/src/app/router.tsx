import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { GuestOnly } from '../auth/GuestOnly';
import { RequireAuth } from '../auth/RequireAuth';
import { MainLayout } from '../components/layout/MainLayout';
import { PageSpinner } from '../components/ui/Spinner';

// Every page is code-split: guests never download dashboard or admin code.
const HomePage = lazy(() => import('../pages/HomePage'));
const FreelancersPage = lazy(() => import('../pages/FreelancersPage'));
const FreelancerProfilePage = lazy(() => import('../pages/FreelancerProfilePage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const ForbiddenPage = lazy(() => import('../pages/ForbiddenPage'));
const SavedPage = lazy(() => import('../pages/SavedPage'));
const DashboardProfilePage = lazy(() => import('../pages/DashboardProfilePage'));
const AdminPage = lazy(() => import('../pages/AdminPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

const page = (element: ReactNode) => <Suspense fallback={<PageSpinner />}>{element}</Suspense>;

export const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    children: [
      { index: true, element: page(<HomePage />) },
      { path: 'freelancers', element: page(<FreelancersPage />) },
      { path: 'freelancers/:slug', element: page(<FreelancerProfilePage />) },
      { path: 'login', element: page(<GuestOnly><LoginPage /></GuestOnly>) },
      { path: 'register', element: page(<GuestOnly><RegisterPage /></GuestOnly>) },
      { path: 'saved', element: page(<RequireAuth permission="saved:read"><SavedPage /></RequireAuth>) },
      {
        path: 'dashboard/profile',
        element: page(<RequireAuth permission="profile:update:own"><DashboardProfilePage /></RequireAuth>),
      },
      { path: 'admin', element: page(<RequireAuth permission="category:manage"><AdminPage /></RequireAuth>) },
      { path: '403', element: page(<ForbiddenPage />) },
      { path: '*', element: page(<NotFoundPage />) },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
