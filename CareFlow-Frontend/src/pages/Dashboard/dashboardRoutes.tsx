
import type { RouteObject } from 'react-router';

import DashboardPage from './DashboardPage';
import { PrivateRoute } from '../../routes/PrivateRoute';

export const dashboardRoutes: RouteObject[] = [
  {
    path: '/',
    element: (
      <PrivateRoute
        allowedRoles={['Admin', 'Doctor', 'Receptionist']}
      >
        <DashboardPage />
      </PrivateRoute>
    ),
  },
];
