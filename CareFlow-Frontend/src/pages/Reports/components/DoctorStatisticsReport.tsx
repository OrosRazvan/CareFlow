import { useState } from 'react';
import {
  CalendarMonthOutlined,
  RefreshOutlined,
} from '@mui/icons-material';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Paper,
  TextField,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import {
  useDoctorAppointmentsReport,
  useReportDoctors,
} from '../hooks/useReports';
import { ReportStatCard } from './ReportStatCard';
import type { ReportDoctorOption } from '../types/reportTypes';

export const DoctorStatisticsReport = () => {
  const { t } = useTranslation('reports');

  const [doctor, setDoctor] =
    useState<ReportDoctorOption | null>(null);
  const [search, setSearch] = useState('');

  const doctorsQuery = useReportDoctors(1, search);
  const appointmentsQuery = useDoctorAppointmentsReport(
    doctor?.id ?? '',
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2,
          }}
        >
          <Autocomplete
            options={doctorsQuery.data?.items ?? []}
            value={doctor}
            inputValue={search}
            onInputChange={(_, value) => setSearch(value)}
            onChange={(_, value) => setDoctor(value)}
            isOptionEqualToValue={(option, value) =>
              option.id === value.id
            }
            getOptionLabel={(option) =>
              `${option.firstName} ${option.lastName}`
            }
            loading={doctorsQuery.isFetching}
            sx={{ flex: 1 }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label={t('filters.doctor')}
                placeholder={t('filters.selectDoctor')}
              />
            )}
          />

          <Button
            variant="outlined"
            startIcon={<RefreshOutlined />}
            disabled={!doctor || appointmentsQuery.isFetching}
            onClick={() =>
              void appointmentsQuery.refetch()
            }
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
      ) : appointmentsQuery.isPending ? (
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            py: 8,
          }}
        >
          <CircularProgress />
        </Box>
      ) : appointmentsQuery.isError ? (
        <Alert severity="error">
          {t('errors.doctorStatistics')}
        </Alert>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          <ReportStatCard
            title={t('stats.doctorAppointments')}
            value={appointmentsQuery.data?.appointmentsCount ?? 0}
            icon={<CalendarMonthOutlined />}
            description={t('stats.doctorAppointmentsDescription')}
          />
        </Box>
      )}
    </Box>
  );
};