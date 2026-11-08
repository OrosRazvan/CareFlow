
import { createBrowserRouter, type RouteObject } from 'react-router';

import { loginRoutes } from '../pages/Login/loginRoutes';
import { registerRoutes } from '../pages/Register/registerRoutes';
import { forgotPasswordRoutes } from '../pages/ForgotPassword/forgotPasswordRoutes';
import { changePasswordRoutes } from '../pages/ChangePassword/changePasswordRoutes';
import { dashboardRoutes } from '../pages/Dashboard/dashboardRoutes';
import { patientsRoutes } from '../pages/Patients/patientsRoutes';

import { PrivateRoute } from './PrivateRoute';
import { AppLayout } from '../components/Layout/AppLayout';
import { doctorsRoutes } from '../pages/Doctors/doctorsRoutes';
import { specializationsRoutes } from '../pages/Specializations/specializationsRoutes';
import { usersRoutes } from '../pages/Users/usersRoutes';
import { appointmentsRoutes } from '../pages/Appointments/appointmentsRoutes';
import { medicalRecordsRoutes } from '../pages/MedicalRecords/medicalRecordsRoutes';
import { prescriptionsRoutes } from '../pages/Prescriptions/prescriptionsRoutes';
import { reportsRoutes } from '../pages/Reports/reportsRoutes';

export const router = createBrowserRouter([
  ...loginRoutes,
  ...registerRoutes,
  ...forgotPasswordRoutes,
  {
    element: (
      <PrivateRoute>
        <AppLayout />
      </PrivateRoute>
    ),
    children: [
      ...dashboardRoutes,
      ...patientsRoutes,
      ...changePasswordRoutes,
      ...doctorsRoutes,
      ...specializationsRoutes,
      ...usersRoutes,
      ...appointmentsRoutes,
      ...medicalRecordsRoutes,
      ...prescriptionsRoutes,
      ...reportsRoutes,
    ],
  },
] satisfies RouteObject[]);
