
import type { UserRole } from '../../types/authTypes';

export type AppSection =
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'medicalRecords'
  | 'prescriptions'
  | 'doctors'
  | 'specializations'
  | 'users'
  | 'reports';

export interface AppNavigationItem {
  key: AppSection;
  path: string;
  roles: UserRole[];
  implemented: boolean;
}

export const appNavigation: AppNavigationItem[] = [
  {
    key: 'dashboard',
    path: '/',
    roles: ['Admin', 'Doctor', 'Receptionist'],
    implemented: true,
  },
  {
    key: 'patients',
    path: '/patients',
    roles: ['Admin', 'Doctor', 'Receptionist'],
    implemented: true,
  },
  {
    key: 'appointments',
    path: '/appointments',
    roles: ['Admin', 'Doctor', 'Receptionist'],
    implemented: false,
  },
  {
    key: 'medicalRecords',
    path: '/medical-records',
    roles: ['Admin', 'Doctor'],
    implemented: false,
  },
  {
    key: 'prescriptions',
    path: '/prescriptions',
    roles: ['Admin', 'Doctor'],
    implemented: false,
  },
  {
    key: 'doctors',
    path: '/doctors',
    roles: ['Admin', 'Doctor', 'Receptionist'],
    implemented: false,
  },
  {
    key: 'specializations',
    path: '/specializations',
    roles: ['Admin', 'Doctor', 'Receptionist'],
    implemented: false,
  },
  {
    key: 'users',
    path: '/users',
    roles: ['Admin'],
    implemented: false,
  },
  {
    key: 'reports',
    path: '/reports',
    roles: ['Admin'],
    implemented: false,
  },
];

export const getAppNavigation = (role: UserRole) =>
  appNavigation.filter((item) => item.roles.includes(role));
