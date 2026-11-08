import type { RouteObject } from 'react-router';

import { PrivateRoute } from '../../routes/PrivateRoute';
import AppointmentsPage from './AppointmentsPage';

export const appointmentsRoutes: RouteObject[] = [
  {
    path: '/appointments',
    element: (
      <PrivateRoute
        allowedRoles={['Admin', 'Doctor', 'Receptionist']}
      >
        <AppointmentsPage />
      </PrivateRoute>
    ),
  },
];
