import type { RouteObject } from 'react-router';

import { PrivateRoute } from '../../routes/PrivateRoute';
import UsersPage from './UsersPage';

export const usersRoutes: RouteObject[] = [
  {
    path: '/users',
    element: (
      <PrivateRoute allowedRoles={['Admin']}>
        <UsersPage />
      </PrivateRoute>
    ),
  },
];