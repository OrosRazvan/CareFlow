
import type { RouteObject } from 'react-router';

import { PublicRoute } from '../../routes/PublicRoute';
import ForgotPasswordPage from './ForgotPasswordPage';

export const forgotPasswordRoutes: RouteObject[] = [
  {
    path: '/forgot-password',
    element: (
      <PublicRoute>
        <ForgotPasswordPage />
      </PublicRoute>
    ),
  },
];
