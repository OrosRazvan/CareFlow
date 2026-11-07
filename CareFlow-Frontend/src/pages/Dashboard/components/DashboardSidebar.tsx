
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

import { CareFlowLogo } from '../../../components/CareFlowLogo/CareFlowLogo';
import {
  dashboardNavigation,
  type DashboardRole,
  type DashboardSection,
} from '../types/dashboardTypes';

interface DashboardSidebarProps {
  role: DashboardRole;
  onNavigate?: () => void;
}

const navigationIcons: Record<DashboardSection, React.ReactNode> = {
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

export const DashboardSidebar = ({
  role,
  onNavigate,
}: DashboardSidebarProps) => {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const location = useLocation();

  const navigation = dashboardNavigation.filter((item) =>
    item.roles.includes(role),
  );

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#FFFFFF',
        borderRight: '1px solid #E8EEEC',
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
          color: '#96A3A6',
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
          const selected = location.pathname === item.path;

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
                    minHeight: 43,
                    borderRadius: '10px',
                    px: 1.5,
                    '&.Mui-selected': {
                      bgcolor: '#EAF4F1',
                      color: '#153E46',
                    },
                    '&.Mui-selected:hover': {
                      bgcolor: '#E1EFEB',
                    },
                    '&.Mui-disabled': {
                      opacity: 0.48,
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 36,
                      color: selected ? '#167C80' : '#849397',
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
                          fontWeight: selected ? 650 : 500,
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
            color: '#9AA7A9',
          }}
        >
          {t('sidebar.footer')}
        </Typography>
      </Box>
    </Box>
  );
};
