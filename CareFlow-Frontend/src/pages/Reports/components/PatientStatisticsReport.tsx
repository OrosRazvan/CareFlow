import { useState } from 'react';
import {
  CakeOutlined,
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
  usePatientAgeReport,
  usePatientAppointmentsReport,
  useReportPatients,
} from '../hooks/useReports';
import { ReportStatCard } from './ReportStatCard';
import type { ReportPatientOption } from '../types/reportTypes';

export const PatientStatisticsReport = () => {
  const { t } = useTranslation('reports');

  const [patient, setPatient] =
    useState<ReportPatientOption | null>(null);
  const [search, setSearch] = useState('');

  const patientsQuery = useReportPatients(1, search);

  const ageQuery = usePatientAgeReport(patient?.id ?? '');
  const appointmentsQuery = usePatientAppointmentsReport(
    patient?.id ?? '',
  );

  const loading =
    ageQuery.isPending || appointmentsQuery.isPending;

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
            options={patientsQuery.data?.items ?? []}
            value={patient}
            inputValue={search}
            onInputChange={(_, value) => setSearch(value)}
            onChange={(_, value) => setPatient(value)}
            isOptionEqualToValue={(option, value) =>
              option.id === value.id
            }
            getOptionLabel={(option) =>
              `${option.firstName} ${option.lastName}`
            }
            loading={patientsQuery.isFetching}
            sx={{ flex: 1 }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label={t('filters.patient')}
                placeholder={t('filters.selectPatient')}
              />
            )}
          />

          <Button
            variant="outlined"
            startIcon={<RefreshOutlined />}
            disabled={
              !patient ||
              ageQuery.isFetching ||
              appointmentsQuery.isFetching
            }
            onClick={() => {
              void ageQuery.refetch();
              void appointmentsQuery.refetch();
            }}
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

      {!patient ? (
        <Alert severity="info">
          {t('messages.selectPatient')}
        </Alert>
      ) : loading ? (
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            py: 8,
          }}
        >
          <CircularProgress />
        </Box>
      ) : ageQuery.isError || appointmentsQuery.isError ? (
        <Alert severity="error">
          {t('errors.patientStatistics')}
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
            title={t('stats.patientAge')}
            value={
              ageQuery.data?.age === null ||
              ageQuery.data?.age === undefined
                ? t('common.notSpecified')
                : ageQuery.data.age
            }
            icon={<CakeOutlined />}
            description={t('stats.patientAgeDescription')}
          />

          <ReportStatCard
            title={t('stats.patientAppointments')}
            value={appointmentsQuery.data?.appointmentsCount ?? 0}
            icon={<CalendarMonthOutlined />}
            color="success"
            description={t('stats.patientAppointmentsDescription')}
          />
        </Box>
      )}
    </Box>
  );
};