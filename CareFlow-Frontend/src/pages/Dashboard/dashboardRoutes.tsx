
import type { RouteObject } from 'react-router';

import { PrivateRoute } from '../../routes/PrivateRoute';
import DashboardPage from './DashboardPage';

export const dashboardRoutes: RouteObject[] = [
  {
    path: '/',
    element: (
      <PrivateRoute>
        <DashboardPage />
      </PrivateRoute>
    ),
  },
];
