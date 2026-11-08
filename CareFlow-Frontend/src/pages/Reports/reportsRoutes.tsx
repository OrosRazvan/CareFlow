import type { RouteObject } from 'react-router';

import { PrivateRoute } from '../../routes/PrivateRoute';
import ReportsPage from './ReportsPage';

export const reportsRoutes: RouteObject[] = [
  {
    path: '/reports',
    element: (
      <PrivateRoute
        allowedRoles={['Admin', 'Doctor', 'Receptionist']}
      >
        <ReportsPage />
      </PrivateRoute>
    ),
  },
];