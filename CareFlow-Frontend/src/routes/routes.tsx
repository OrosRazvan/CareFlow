
import { createBrowserRouter, type RouteObject } from 'react-router';

import { loginRoutes } from '../pages/Login/loginRoutes';
import { registerRoutes } from '../pages/Register/registerRoutes';
import { forgotPasswordRoutes } from '../pages/ForgotPassword/forgotPasswordRoutes';
import { changePasswordRoutes } from '../pages/ChangePassword/changePasswordRoutes';
import { dashboardRoutes } from '../pages/Dashboard/dashboardRoutes';

export const router = createBrowserRouter([
  ...loginRoutes,
  ...registerRoutes,
  ...forgotPasswordRoutes,
  ...changePasswordRoutes,
  ...dashboardRoutes,
] satisfies RouteObject[]);
