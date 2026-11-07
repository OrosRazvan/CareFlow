
import type { UserRole } from '../../types/authTypes';

export interface DashboardNavigationItem {
  key: string;
  path: string;
  roles: UserRole[];
}

export const dashboardNavigation: DashboardNavigationItem[] = [
  {
    key: 'dashboard',
    path: '/dashboard',
    roles: ['Admin', 'Doctor', 'Receptionist'],
  },
  {
    key: 'patients',
    path: '/patients',
    roles: ['Admin', 'Doctor', 'Receptionist'],
  },
  {
    key: 'appointments',
    path: '/appointments',
    roles: ['Admin', 'Doctor', 'Receptionist'],
  },
  {
    key: 'medicalRecords',
    path: '/medical-records',
    roles: ['Admin', 'Doctor'],
  },
  {
    key: 'prescriptions',
    path: '/prescriptions',
    roles: ['Admin', 'Doctor'],
  },
  {
    key: 'doctors',
    path: '/doctors',
    roles: ['Admin', 'Doctor', 'Receptionist'],
  },
  {
    key: 'specializations',
    path: '/specializations',
    roles: ['Admin', 'Doctor', 'Receptionist'],
  },
  {
    key: 'users',
    path: '/users',
    roles: ['Admin'],
  },
  {
    key: 'reports',
    path: '/reports',
    roles: ['Admin', 'Doctor'],
  },
];

export const getDashboardNavigation = (role: UserRole) =>
  dashboardNavigation.filter((item) =>
    item.roles.includes(role),
  );
