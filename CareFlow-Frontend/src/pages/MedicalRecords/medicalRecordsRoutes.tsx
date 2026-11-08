
import type { RouteObject } from 'react-router';

import { PrivateRoute } from '../../routes/PrivateRoute';
import MedicalRecordsPage from './MedicalRecordsPage';

export const medicalRecordsRoutes: RouteObject[] = [
  {
    path: '/medical-records',
    element: (
      <PrivateRoute allowedRoles={['Admin', 'Doctor']}>
        <MedicalRecordsPage />
      </PrivateRoute>
    ),
  },
];
