import type { RouteObject } from 'react-router';

import { PublicRoute } from '../../routes/PublicRoute';
import RegisterPage from './RegisterPage';

export const registerRoutes: RouteObject[] = [
  {
    path: '/register',
    element: (
      <PublicRoute>
        <RegisterPage />
      </PublicRoute>
    ),
  },
];