
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  CalendarMonthOutlined,
  GroupsOutlined,
  LocalHospitalOutlined,
  MedicalInformationOutlined,
  PeopleOutlineRounded,
  ScheduleOutlined,
} from '@mui/icons-material';

import { useAuth } from '../../../hooks/useAuth';
import {
  useAdminDashboard,
  useDoctorDashboard,
  useReceptionistDashboard,
} from '../hooks/useDashboard';
import { DashboardStatCard } from './DashboardStatCard';
import { DashboardAdminCharts } from './DashboardAdminCharts';

type Accent = 'primary' | 'secondary' | 'success' | 'warning';

interface Stat {
  key: string;
  value: number;
  icon: ReactNode;
  accent?: Accent;
}

interface Detail {
  key: string;
  value: number;
}

const Stats = ({ items }: { items: Stat[] }) => {
  const { t, i18n } = useTranslation('dashboard');
  const locale = i18n.resolvedLanguage === 'ro' ? 'ro-RO' : 'en-US';

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          lg: 'repeat(4, minmax(0, 1fr))',
        },
        gap: 2,
      }}
    >
      {items.map((item) => (
        <DashboardStatCard
          key={item.key}
          title={t(`statistics.${item.key}`)}
          value={item.value}
          icon={item.icon}
          accent={item.accent}
          locale={locale}
        />
      ))}
    </Box>
  );
};

const DetailsStrip = ({ items }: { items: Detail[] }) => {
  const { t, i18n } = useTranslation('dashboard');
  const locale = i18n.resolvedLanguage === 'ro' ? 'ro-RO' : 'en-US';

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 3,
        px: { xs: 2, md: 3 },
        py: 2.5,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            sm: 'repeat(3, minmax(0, 1fr))',
            lg: `repeat(${Math.min(items.length, 6)}, minmax(0, 1fr))`,
          },
          gap: 2,
        }}
      >
        {items.map((item) => (
          <Box key={item.key} sx={{ minWidth: 0 }}>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary' }}
            >
              {t(`statistics.${item.key}`)}
            </Typography>
            <Typography
              sx={{
                fontSize: 20,
                fontWeight: 700,
                mt: 0.5,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {item.value.toLocaleString(locale)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
};

const QueryState = ({
  loading,
  error,
  retry,
  children,
}: {
  loading: boolean;
  error: boolean;
  retry: () => void;
  children: ReactNode;
}) => {
  const { t } = useTranslation('dashboard');

  if (loading) {
    return (
      <Box sx={{ minHeight: 280, display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={retry}>
            {t('overview.retry')}
          </Button>
        }
      >
        {t('overview.error')}
      </Alert>
    );
  }

  return <>{children}</>;
};

const AdminOverview = () => {
  const query = useAdminDashboard();

  return (
    <QueryState
      loading={query.isPending}
      error={query.isError}
      retry={() => void query.refetch()}
    >
      {query.data && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Stats
            items={[
              {
                key: 'totalPatients',
                value: query.data.totalPatients,
                icon: <GroupsOutlined />,
                accent: 'primary',
              },
              {
                key: 'totalDoctors',
                value: query.data.totalDoctors,
                icon: <LocalHospitalOutlined />,
                accent: 'secondary',
              },
              {
                key: 'todayAppointments',
                value: query.data.todayAppointments,
                icon: <CalendarMonthOutlined />,
                accent: 'success',
              },
              {
                key: 'upcomingAppointments',
                value: query.data.upcomingAppointments,
                icon: <ScheduleOutlined />,
                accent: 'warning',
              },
            ]}
          />

          <DashboardAdminCharts />

          <DetailsStrip
            items={[
              {
                key: 'activePatients',
                value: query.data.activePatients,
              },
              {
                key: 'activeDoctors',
                value: query.data.activeDoctors,
              },
              {
                key: 'totalUsers',
                value: query.data.totalUsers,
              },
              {
                key: 'completedAppointments',
                value: query.data.completedAppointments,
              },
              {
                key: 'totalMedicalRecords',
                value: query.data.totalMedicalRecords,
              },
              {
                key: 'totalPrescriptions',
                value: query.data.totalPrescriptions,
              },
            ]}
          />
        </Box>
      )}
    </QueryState>
  );
};

const DoctorOverview = () => {
  const query = useDoctorDashboard();

  return (
    <QueryState
      loading={query.isPending}
      error={query.isError}
      retry={() => void query.refetch()}
    >
      {query.data && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Stats
            items={[
              {
                key: 'todayAppointments',
                value: query.data.todayAppointments,
                icon: <CalendarMonthOutlined />,
              },
              {
                key: 'upcomingAppointments',
                value: query.data.upcomingAppointments,
                icon: <ScheduleOutlined />,
                accent: 'secondary',
              },
              {
                key: 'totalPatients',
                value: query.data.totalPatients,
                icon: <PeopleOutlineRounded />,
                accent: 'success',
              },
              {
                key: 'totalMedicalRecords',
                value: query.data.totalMedicalRecords,
                icon: <MedicalInformationOutlined />,
              },
            ]}
          />
          <DetailsStrip
            items={[
              {
                key: 'confirmedAppointments',
                value: query.data.confirmedAppointments,
              },
              {
                key: 'completedAppointments',
                value: query.data.completedAppointments,
              },
              {
                key: 'totalPrescriptions',
                value: query.data.totalPrescriptions,
              },
            ]}
          />
        </Box>
      )}
    </QueryState>
  );
};

const ReceptionistOverview = () => {
  const query = useReceptionistDashboard();

  return (
    <QueryState
      loading={query.isPending}
      error={query.isError}
      retry={() => void query.refetch()}
    >
      {query.data && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Stats
            items={[
              {
                key: 'todayAppointments',
                value: query.data.todayAppointments,
                icon: <CalendarMonthOutlined />,
              },
              {
                key: 'upcomingAppointments',
                value: query.data.upcomingAppointments,
                icon: <ScheduleOutlined />,
                accent: 'secondary',
              },
              {
                key: 'activePatients',
                value: query.data.activePatients,
                icon: <GroupsOutlined />,
                accent: 'success',
              },
              {
                key: 'activeDoctors',
                value: query.data.activeDoctors,
                icon: <LocalHospitalOutlined />,
              },
            ]}
          />
          <DetailsStrip
            items={[
              {
                key: 'scheduledAppointments',
                value: query.data.scheduledAppointments,
              },
              {
                key: 'confirmedAppointments',
                value: query.data.confirmedAppointments,
              },
              {
                key: 'completedAppointments',
                value: query.data.completedAppointments,
              },
              {
                key: 'cancelledAppointments',
                value: query.data.cancelledAppointments,
              },
            ]}
          />
        </Box>
      )}
    </QueryState>
  );
};

export const DashboardOverview = () => {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const theme = useTheme();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          p: { xs: 3, md: 4 },
          borderRadius: 3,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: -100,
            right: -70,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(
              theme.palette.secondary.main,
              0.12,
            )} 0%, transparent 70%)`,
            pointerEvents: 'none',
          }}
        />

        <Typography
          variant="overline"
          sx={{
            color: 'secondary.main',
            fontWeight: 700,
            letterSpacing: '0.12em',
          }}
        >
          {t('overview.workspace')}
        </Typography>

        <Typography
          variant="h4"
          sx={{
            mt: 1,
            fontSize: { xs: 25, md: 33 },
            position: 'relative',
          }}
        >
          {t('welcome', {
            name: user?.firstName ?? '',
          })}
        </Typography>

        {user?.role && (
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              mt: 1,
              position: 'relative',
            }}
          >
            {t(`descriptions.${user.role}`)}
          </Typography>
        )}
      </Box>

      {user?.role === 'Admin' && <AdminOverview />}
      {user?.role === 'Doctor' && <DoctorOverview />}
      {user?.role === 'Receptionist' && <ReceptionistOverview />}
    </Box>
  );
};
