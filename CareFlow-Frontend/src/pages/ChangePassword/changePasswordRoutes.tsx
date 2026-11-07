
import type { RouteObject } from 'react-router';

import { PrivateRoute } from '../../routes/PrivateRoute';
import ChangePasswordPage from './ChangePasswordPage';

export const changePasswordRoutes: RouteObject[] = [
  {
    path: '/change-password',
    element: (
      <PrivateRoute>
        <ChangePasswordPage />
      </PrivateRoute>
    ),
  },
];
