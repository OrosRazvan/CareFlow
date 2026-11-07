
import type { UserRole } from '../../../types/authTypes';

export type DashboardRole = UserRole;

export type DashboardSection =
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'medicalRecords'
  | 'prescriptions'
  | 'doctors'
  | 'specializations'
  | 'users'
  | 'reports';

export interface DashboardNavigationItem {
  key: DashboardSection;
  path: string;
  roles: DashboardRole[];
  implemented: boolean;
}

export const dashboardNavigation: DashboardNavigationItem[] = [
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
    implemented: false,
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
