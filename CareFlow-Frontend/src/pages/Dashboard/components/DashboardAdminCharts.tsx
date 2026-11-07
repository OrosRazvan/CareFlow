
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  CircularProgress,
  MenuItem,
  Paper,
  Select,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  CalendarMonthOutlined,
  DonutLargeOutlined,
  MedicalServicesOutlined,
} from '@mui/icons-material';
import {
  useAppointmentsChart,
  useAppointmentStatuses,
  useSpecializationStatistics,
} from '../hooks/useDashboard';

const currentYear = () =>
  Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Bucharest',
      year: 'numeric',
    }).format(new Date()),
  );

const Panel = ({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <Paper
    variant="outlined"
    sx={{
      p: { xs: 2.5, md: 3 },
      borderRadius: 3,
      minWidth: 0,
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        mb: 3,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Box sx={{ color: 'primary.main', display: 'flex' }}>
          {icon}
        </Box>
        <Typography variant="subtitle1" sx={{fontWeight: 700}}>
          {title}
        </Typography>
      </Box>
      {action}
    </Box>
    {children}
  </Paper>
);

const ChartState = ({
  loading,
  error,
  children,
}: {
  loading: boolean;
  error: boolean;
  children: React.ReactNode;
}) => {
  const { t } = useTranslation('dashboard');

  if (loading) {
    return (
      <Box sx={{ minHeight: 230, display: 'grid', placeItems: 'center' }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{t('overview.error')}</Alert>;
  }

  return <>{children}</>;
};

export const DashboardAdminCharts = () => {
  const { t, i18n } = useTranslation('dashboard');
  const theme = useTheme();
  const [year, setYear] = useState(currentYear);

  const monthly = useAppointmentsChart(year);
  const statuses = useAppointmentStatuses();
  const specializations = useSpecializationStatistics();

  const locale = i18n.resolvedLanguage === 'ro' ? 'ro-RO' : 'en-US';
  const chartColor = theme.palette.secondary.main;
  const mutedColor = theme.palette.text.secondary;

  const maxMonthly = Math.max(
    1,
    ...(monthly.data ?? []).map((x) => x.totalAppointments),
  );

  const statusColors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.error.main,
    theme.palette.warning.main,
  ];

  const statusData = statuses.data ?? [];
  const totalStatusCount = statusData.reduce(
    (sum, item) => sum + item.count,
    0,
  );
  
    const segments = statusData.reduce<
    Array<
        (typeof statusData)[number] & {
        color: string;
        start: number;
        end: number;
        }
    >
    >((acc, item, index) => {
    const start = acc.length > 0 ? acc[acc.length - 1].end : 0;
    const end = start + item.percentage;

    return [
        ...acc,
        {
        ...item,
        color: statusColors[index % statusColors.length],
        start,
        end,
        },
    ];
    }, []);

  const donutGradient =
    totalStatusCount === 0
      ? `conic-gradient(${alpha(mutedColor, 0.12)} 0% 100%)`
      : `conic-gradient(${segments
          .map(
            (item) =>
              `${item.color} ${item.start}% ${item.end}%`,
          )
          .join(', ')})`;

  const maxDoctors = Math.max(
    1,
    ...(specializations.data ?? []).map((x) => x.doctorsCount),
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          lg: 'minmax(0, 1.6fr) minmax(0, 1fr)',
        },
        gap: 2,
      }}
    >
      <Panel
        title={t('charts.appointments')}
        icon={<CalendarMonthOutlined />}
        action={
          <Select
            size="small"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            sx={{ height: 35, minWidth: 95, fontSize: 12 }}
          >
            {Array.from({ length: 5 }, (_, i) => currentYear() - i)
              .filter((value) => value >= 2000 && value <= 2100)
              .map((value) => (
                <MenuItem key={value} value={value}>
                  {value}
                </MenuItem>
              ))}
          </Select>
        }
      >
        <ChartState loading={monthly.isPending} error={monthly.isError}>
          <Box
            sx={{
              height: 255,
              display: 'flex',
              gap: 1.25,
              alignItems: 'stretch',
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                inset: '0 0 25px 0',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                pointerEvents: 'none',
              }}
            >
              {[0, 1, 2, 3, 4].map((line) => (
                <Box
                  key={line}
                  sx={{
                    borderTop: '1px dashed',
                    borderColor: 'divider',
                    width: '100%',
                  }}
                />
              ))}
            </Box>

            {(monthly.data ?? []).map((item) => (
              <Box
                key={item.month}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  zIndex: 1,
                }}
              >
                <Box
                  sx={{
                    flex: 1,
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                  }}
                >
                  <Box
                    title={`${item.monthName}: ${item.totalAppointments}`}
                    sx={{
                      width: '65%',
                      maxWidth: 36,
                      height: `${
                        (item.totalAppointments / maxMonthly) * 100
                      }%`,
                      minHeight: item.totalAppointments > 0 ? 4 : 0,
                      bgcolor: chartColor,
                      borderRadius: '5px 5px 0 0',
                      opacity: 0.85,
                      transition: 'opacity 150ms ease',
                      '&:hover': { opacity: 1 },
                    }}
                  />
                </Box>
                <Typography
                  sx={{
                    mt: 1.5,
                    fontSize: 10,
                    color: 'text.secondary',
                  }}
                >
                  {new Intl.DateTimeFormat(locale, {
                    month: 'short',
                  }).format(new Date(2024, item.month - 1, 1))}
                </Typography>
              </Box>
            ))}
          </Box>

          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', mt: 2, display: 'block' }}
          >
            {t('charts.totalYear', {
              count: (monthly.data ?? []).reduce(
                (sum, item) => sum + item.totalAppointments,
                0,
              ),
            })}
          </Typography>
        </ChartState>
      </Panel>

      <Panel
        title={t('charts.statuses')}
        icon={<DonutLargeOutlined />}
      >
        <ChartState loading={statuses.isPending} error={statuses.isError}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              flexWrap: 'wrap',
              minHeight: 255,
            }}
          >
            <Box
              role="img"
              aria-label={t('charts.statuses')}
              sx={{
                width: 168,
                height: 168,
                flexShrink: 0,
                borderRadius: '50%',
                background: donutGradient,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Box
                sx={{
                  width: 125,
                  height: 125,
                  borderRadius: '50%',
                  bgcolor: 'background.paper',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                }}
              >
                <Typography variant="h4" sx={{fontWeight: 750}}>
                  {totalStatusCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t('charts.total')}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ flex: 1, minWidth: 150 }}>
              {segments.map((item) => (
                <Box
                  key={item.status}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    py: 0.8,
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: item.color,
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{ flex: 1, color: 'text.secondary' }}
                  >
                    {t(`appointmentStatuses.${item.statusName}`, {
                      defaultValue: item.statusName,
                    })}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
                  >
                    {item.count}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </ChartState>
      </Panel>

      <Box sx={{ gridColumn: '1 / -1' }}>
        <Panel
          title={t('charts.specializations')}
          icon={<MedicalServicesOutlined />}
        >
          <ChartState
            loading={specializations.isPending}
            error={specializations.isError}
          >
            {specializations.data?.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                {t('overview.empty')}
              </Typography>
            ) : (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: 'repeat(2, minmax(0, 1fr))',
                  },
                  gap: 2,
                }}
              >
                {specializations.data?.map((item) => (
                  <Box
                    key={item.specializationId}
                    sx={{
                      p: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 2,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 2,
                        mb: 1.5,
                      }}
                    >
                      <Typography variant="body2" sx={{fontWeight: 600}}>
                        {item.specializationName}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {t('charts.doctorsCount', {
                          count: item.doctorsCount,
                        })}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        height: 6,
                        bgcolor: alpha(chartColor, 0.1),
                        borderRadius: 10,
                        overflow: 'hidden',
                      }}
                    >
                      <Box
                        sx={{
                          height: '100%',
                          width: `${
                            (item.doctorsCount / maxDoctors) * 100
                          }%`,
                          bgcolor: chartColor,
                          borderRadius: 10,
                        }}
                      />
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </ChartState>
        </Panel>
      </Box>
    </Box>
  );
};
