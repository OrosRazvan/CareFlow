
import type { RouteObject } from 'react-router';

import { PrivateRoute } from '../../routes/PrivateRoute';
import PrescriptionsPage from './PrescriptionsPage';

export const prescriptionsRoutes: RouteObject[] = [
  {
    path: '/prescriptions',
    element: (
      <PrivateRoute allowedRoles={['Admin', 'Doctor']}>
        <PrescriptionsPage />
      </PrivateRoute>
    ),
  },
];
