
import { useState } from 'react';
import { AssessmentOutlined } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import { useAuth } from '../../hooks/useAuth';
import { ReportTypeSelector } from './components/ReportTypeSelector';
import { DoctorActivityReport } from './components/DoctorActivityReport';
import { PatientPrescriptionsReport } from './components/PatientPrescriptionsReport';
import { PatientStatisticsReport } from './components/PatientStatisticsReport';
import { DoctorStatisticsReport } from './components/DoctorStatisticsReport';

import type { ReportType } from './types/reportTypes';

const ReportsPage = () => {
  const { t } = useTranslation('reports');
  const { user } = useAuth();
  const theme = useTheme();

  const role = user?.role ?? '';

  const [selectedReport, setSelectedReport] = useState<ReportType>(
    role === 'Receptionist'
      ? 'patientStatistics'
      : 'doctorActivity',
  );

  const allowedReports: ReportType[] =
    role === 'Admin'
      ? [
          'doctorActivity',
          'patientPrescriptions',
          'patientStatistics',
          'doctorStatistics',
        ]
      : role === 'Doctor'
        ? [
            'doctorActivity',
            'patientStatistics',
            'doctorStatistics',
          ]
        : ['patientStatistics'];

  const activeReport = allowedReports.includes(selectedReport)
    ? selectedReport
    : allowedReports[0];

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 2,
          mb: 3.5,
          width: '100%',
          textAlign: 'left',
        }}
      >
        <Box
          sx={{
            width: 52,
            height: 52,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 3,
            bgcolor: alpha(
              theme.palette.primary.main,
              0.1,
            ),
            color: 'primary.main',
          }}
        >
          <AssessmentOutlined sx={{ fontSize: 26 }} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: { xs: 25, md: 30 },
              fontWeight: 750,
              letterSpacing: '-0.04em',
              color: 'text.primary',
              textAlign: 'left',
            }}
          >
            {t('title')}
          </Typography>

          <Typography
            sx={{
              mt: 0.5,
              fontSize: 13,
              color: 'text.secondary',
              textAlign: 'left',
            }}
          >
            {t('subtitle')}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ mb: 3 }}>
        <ReportTypeSelector
          value={activeReport}
          role={role}
          onChange={setSelectedReport}
        />
      </Box>

      {activeReport === 'doctorActivity' && (
        <DoctorActivityReport />
      )}

      {activeReport === 'patientPrescriptions' && (
        <PatientPrescriptionsReport />
      )}

      {activeReport === 'patientStatistics' && (
        <PatientStatisticsReport />
      )}

      {activeReport === 'doctorStatistics' && (
        <DoctorStatisticsReport />
      )}
    </Box>
  );
};

export default ReportsPage;
