
import type { RouteObject } from 'react-router';

import PatientsPage from './PatientsPage';

export const patientsRoutes: RouteObject[] = [
  {
    path: 'patients',
    element: <PatientsPage />,
  },
];
