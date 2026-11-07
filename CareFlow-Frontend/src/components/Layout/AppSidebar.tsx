
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  CalendarMonthOutlined,
  DashboardOutlined,
  DescriptionOutlined,
  GroupsOutlined,
  LocalHospitalOutlined,
  MedicalServicesOutlined,
  MedicationOutlined,
  PeopleOutlineRounded,
  QueryStatsOutlined,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router';

import { CareFlowLogo } from '../CareFlowLogo/CareFlowLogo';
import type { UserRole } from '../../types/authTypes';
import {
  getAppNavigation,
  type AppSection,
} from './appNavigation';

interface AppSidebarProps {
  role: UserRole;
  onNavigate?: () => void;
}

const navigationIcons: Record<AppSection, ReactNode> = {
  dashboard: <DashboardOutlined />,
  patients: <PeopleOutlineRounded />,
  appointments: <CalendarMonthOutlined />,
  medicalRecords: <DescriptionOutlined />,
  prescriptions: <MedicationOutlined />,
  doctors: <MedicalServicesOutlined />,
  specializations: <LocalHospitalOutlined />,
  users: <GroupsOutlined />,
  reports: <QueryStatsOutlined />,
};

export const AppSidebar = ({
  role,
  onNavigate,
}: AppSidebarProps) => {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const location = useLocation();

  const navigation = getAppNavigation(role);

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
        px: 2,
        py: 3,
      }}
    >
      <Box sx={{ px: 1.5, mb: 4 }}>
        <CareFlowLogo size="small" />
      </Box>

      <Typography
        sx={{
          px: 1.5,
          mb: 1.5,
          color: 'text.secondary',
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
        }}
      >
        {t('navigation.workspace')}
      </Typography>

      <List disablePadding sx={{ display: 'grid', gap: 0.5 }}>
        {navigation.map((item) => {
          const selected =
            location.pathname === item.path ||
            (item.path !== '/' &&
              location.pathname.startsWith(`${item.path}/`));

          return (
            <Tooltip
              key={item.key}
              title={
                item.implemented
                  ? ''
                  : t('navigation.comingSoon')
              }
              placement="right"
            >
              <Box>
                <ListItemButton
                  selected={selected}
                  disabled={!item.implemented}
                  onClick={() => {
                    navigate(item.path);
                    onNavigate?.();
                  }}
                  sx={{
                    minHeight: 44,
                    borderRadius: 2,
                    px: 1.5,
                    transition:
                      'background-color 160ms ease, color 160ms ease',
                    '&.Mui-selected': {
                      bgcolor: 'action.selected',
                      color: 'primary.main',
                    },
                    '&.Mui-selected:hover': {
                      bgcolor: 'action.hover',
                    },
                    '&.Mui-disabled': {
                      opacity: 0.45,
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 36,
                      color: selected
                        ? 'primary.main'
                        : 'text.secondary',
                      '& .MuiSvgIcon-root': {
                        fontSize: 20,
                      },
                    }}
                  >
                    {navigationIcons[item.key]}
                  </ListItemIcon>

                  <ListItemText
                    primary={t(`navigation.${item.key}`)}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: 13,
                          fontWeight: selected ? 700 : 500,
                        },
                      },
                    }}
                  />
                </ListItemButton>
              </Box>
            </Tooltip>
          );
        })}
      </List>

      <Box sx={{ flex: 1 }} />

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ px: 1.5 }}>
        <Typography
          sx={{
            fontSize: 11,
            color: 'text.secondary',
          }}
        >
          {t('sidebar.footer')}
        </Typography>
      </Box>
    </Box>
  );
};
