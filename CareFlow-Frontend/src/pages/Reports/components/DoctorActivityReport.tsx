import { useMemo, useState } from 'react';
import {
  AssignmentTurnedInOutlined,
  CalendarMonthOutlined,
  CancelOutlined,
  DescriptionOutlined,
  RefreshOutlined,
} from '@mui/icons-material';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  useDoctorActivityReport,
  useReportDoctors,
} from '../hooks/useReports';
import { ReportStatCard } from './ReportStatCard';
import type { ReportDoctorOption } from '../types/reportTypes';

export const DoctorActivityReport = () => {
  const { t, i18n } = useTranslation('reports');
  const theme = useTheme();

  const [doctor, setDoctor] =
    useState<ReportDoctorOption | null>(null);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [year, setYear] = useState(
    new Date().getFullYear(),
  );

  const doctorsQuery = useReportDoctors(1, doctorSearch);

  const activityQuery = useDoctorActivityReport(
    doctor?.id ?? '',
    year,
  );

  const data = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, index) => ({
      monthNumber: index + 1,
      month: new Intl.DateTimeFormat(
        i18n.language.startsWith('ro') ? 'ro-RO' : 'en-US',
        { month: 'short' },
      ).format(new Date(2026, index, 1)),
      totalAppointments: 0,
      completedAppointments: 0,
      cancelledAppointments: 0,
      medicalRecordsCount: 0,
    }));

    for (const item of activityQuery.data ?? []) {
      const month = months[item.reportMonth - 1];

      if (month) {
        month.totalAppointments = item.totalAppointments;
        month.completedAppointments =
          item.completedAppointments;
        month.cancelledAppointments =
          item.cancelledAppointments;
        month.medicalRecordsCount =
          item.medicalRecordsCount;
      }
    }

    return months;
  }, [activityQuery.data, i18n.language]);

  const totals = useMemo(
    () =>
      data.reduce(
        (accumulator, month) => ({
          total:
            accumulator.total + month.totalAppointments,
          completed:
            accumulator.completed +
            month.completedAppointments,
          cancelled:
            accumulator.cancelled +
            month.cancelledAppointments,
          records:
            accumulator.records +
            month.medicalRecordsCount,
        }),
        {
          total: 0,
          completed: 0,
          cancelled: 0,
          records: 0,
        },
      ),
    [data],
  );

  return (
    <Stack sx={{ gap: 3 }}>
      <Paper
        variant="outlined"
        sx={{
          p: 2.5,
          borderRadius: 3,
          borderColor: 'divider',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(0, 1fr) 150px auto',
            },
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Autocomplete
            options={doctorsQuery.data?.items ?? []}
            value={doctor}
            inputValue={doctorSearch}
            onInputChange={(_, value) =>
              setDoctorSearch(value)
            }
            onChange={(_, value) => setDoctor(value)}
            isOptionEqualToValue={(option, value) =>
              option.id === value.id
            }
            getOptionLabel={(option) =>
              `${option.firstName} ${option.lastName}`
            }
            loading={doctorsQuery.isFetching}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label={t('filters.doctor')}
                placeholder={t('filters.selectDoctor')}
              />
            )}
          />

          <TextField
            size="small"
            type="number"
            label={t('filters.year')}
            value={year}
            onChange={(event) =>
              setYear(Number(event.target.value))
            }
            error={year < 2000 || year > 2100}
            slotProps={{
              htmlInput: {
                min: 2000,
                max: 2100,
                step: 1,
              },
            }}
          />

          <Button
            variant="outlined"
            startIcon={<RefreshOutlined />}
            disabled={
              !doctor ||
              activityQuery.isFetching ||
              year < 2000 ||
              year > 2100
            }
            onClick={() => void activityQuery.refetch()}
            sx={{
              minHeight: 40,
              borderRadius: 2,
              textTransform: 'none',
            }}
          >
            {t('actions.refresh')}
          </Button>
        </Box>
      </Paper>

      {!doctor ? (
        <Alert severity="info">
          {t('messages.selectDoctor')}
        </Alert>
      ) : year < 2000 || year > 2100 ? (
        <Alert severity="warning">
          {t('messages.invalidYear')}
        </Alert>
      ) : activityQuery.isPending ? (
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            py: 8,
          }}
        >
          <CircularProgress />
        </Box>
      ) : activityQuery.isError ? (
        <Alert severity="error">
          {t('errors.doctorActivity')}
        </Alert>
      ) : (
        <>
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
            <ReportStatCard
              title={t('stats.totalAppointments')}
              value={totals.total}
              icon={<CalendarMonthOutlined />}
            />

            <ReportStatCard
              title={t('stats.completedAppointments')}
              value={totals.completed}
              icon={<AssignmentTurnedInOutlined />}
              color="success"
            />

            <ReportStatCard
              title={t('stats.cancelledAppointments')}
              value={totals.cancelled}
              icon={<CancelOutlined />}
              color="error"
            />

            <ReportStatCard
              title={t('stats.medicalRecords')}
              value={totals.records}
              icon={<DescriptionOutlined />}
              color="warning"
            />
          </Box>

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: 3,
              borderColor: 'divider',
            }}
          >
            <Typography
              sx={{
                fontSize: 17,
                fontWeight: 750,
                mb: 0.5,
              }}
            >
              {t('charts.monthlyActivity')}
            </Typography>

            <Typography
              sx={{
                fontSize: 12,
                color: 'text.secondary',
                mb: 3,
              }}
            >
              {t('charts.monthlyActivityDescription', {
                year,
              })}
            </Typography>

            <Box sx={{ width: '100%', height: 330 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{
                    top: 8,
                    right: 8,
                    left: -18,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={theme.palette.divider}
                  />

                  <XAxis
                    dataKey="month"
                    tick={{
                      fill: theme.palette.text.secondary,
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fill: theme.palette.text.secondary,
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor:
                        theme.palette.background.paper,
                      borderColor: theme.palette.divider,
                      color: theme.palette.text.primary,
                      borderRadius: 10,
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="totalAppointments"
                    name={t('stats.totalAppointments')}
                    fill={theme.palette.primary.main}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                  />

                  <Bar
                    dataKey="completedAppointments"
                    name={t('stats.completedAppointments')}
                    fill={theme.palette.success.main}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                  />

                  <Bar
                    dataKey="cancelledAppointments"
                    name={t('stats.cancelledAppointments')}
                    fill={theme.palette.error.main}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: 3,
              borderColor: 'divider',
            }}
          >
            <Typography
              sx={{
                fontSize: 16,
                fontWeight: 750,
                mb: 2,
              }}
            >
              {t('charts.monthlyBreakdown')}
            </Typography>

            <Box sx={{ overflowX: 'auto' }}>
              <Box sx={{ minWidth: 620 }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '1.3fr repeat(4, 1fr)',
                    gap: 1,
                    p: 1.5,
                    bgcolor: 'action.hover',
                    borderRadius: 2,
                  }}
                >
                  {[
                    'month',
                    'totalAppointments',
                    'completedAppointments',
                    'cancelledAppointments',
                    'medicalRecords',
                  ].map((key) => (
                    <Typography
                      key={key}
                      sx={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'text.secondary',
                      }}
                    >
                      {t(`stats.${key}`)}
                    </Typography>
                  ))}
                </Box>

                {data.map((month) => (
                  <Box
                    key={month.monthNumber}
                    sx={{
                      display: 'grid',
                      gridTemplateColumns:
                        '1.3fr repeat(4, 1fr)',
                      gap: 1,
                      p: 1.5,
                      borderBottom: 1,
                      borderColor: 'divider',
                    }}
                  >
                    {[
                      month.month,
                      month.totalAppointments,
                      month.completedAppointments,
                      month.cancelledAppointments,
                      month.medicalRecordsCount,
                    ].map((value, index) => (
                      <Typography
                        key={index}
                        sx={{
                          fontSize: 12,
                          fontWeight: index === 0 ? 700 : 500,
                        }}
                      >
                        {value}
                      </Typography>
                    ))}
                  </Box>
                ))}
              </Box>
            </Box>
          </Paper>
        </>
      )}
    </Stack>
  );
};