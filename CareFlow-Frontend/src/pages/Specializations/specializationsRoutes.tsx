import type { RouteObject } from 'react-router';

import SpecializationsPage from './SpecializationsPage';
import { PrivateRoute } from '../../routes/PrivateRoute';

export const specializationsRoutes: RouteObject[] = [
  {
    path: '/specializations',
    element: (
      <PrivateRoute
        allowedRoles={['Admin', 'Doctor', 'Receptionist']}
      >
        <SpecializationsPage />
      </PrivateRoute>
    ),
  },
];