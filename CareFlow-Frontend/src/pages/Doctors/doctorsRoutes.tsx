
import type { RouteObject } from 'react-router';

import DoctorsPage from './DoctorsPage';
import { PrivateRoute } from '../../routes/PrivateRoute';

export const doctorsRoutes: RouteObject[] = [
  {
    path: '/doctors',
    element: (
      <PrivateRoute
        allowedRoles={['Admin', 'Doctor', 'Receptionist']}
      >
        <DoctorsPage />
      </PrivateRoute>
    ),
  },
];
