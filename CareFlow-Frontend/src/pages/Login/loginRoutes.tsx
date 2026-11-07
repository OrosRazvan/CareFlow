
import type { RouteObject } from 'react-router';

import LoginPage from './LoginPage';
import { PublicRoute } from '../../routes/PublicRoute';

export const loginRoutes: RouteObject[] = [
  {
    path: '/login',
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
];
