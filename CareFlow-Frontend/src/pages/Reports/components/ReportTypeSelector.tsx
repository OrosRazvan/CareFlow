import {
  AssessmentOutlined,
  MedicationOutlined,
  PeopleOutlined,
  PersonOutlined,
} from '@mui/icons-material';
import {
  Box,
  Paper,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import type { ReportType } from '../types/reportTypes';

interface ReportTypeSelectorProps {
  value: ReportType;
  role: string;
  onChange: (value: ReportType) => void;
}

export const ReportTypeSelector = ({
  value,
  role,
  onChange,
}: ReportTypeSelectorProps) => {
  const { t } = useTranslation('reports');

  const options = [
    {
      key: 'doctorActivity' as const,
      icon: <AssessmentOutlined />,
      roles: ['Admin', 'Doctor'],
    },
    {
      key: 'patientPrescriptions' as const,
      icon: <MedicationOutlined />,
      roles: ['Admin'],
    },
    {
      key: 'patientStatistics' as const,
      icon: <PeopleOutlined />,
      roles: ['Admin', 'Doctor', 'Receptionist'],
    },
    {
      key: 'doctorStatistics' as const,
      icon: <PersonOutlined />,
      roles: ['Admin', 'Doctor'],
    },
  ].filter((option) => option.roles.includes(role));

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, minmax(0, 1fr))',
          lg: 'repeat(4, minmax(0, 1fr))',
        },
        gap: 1.5,
      }}
    >
      {options.map((option) => {
        const selected = value === option.key;

        return (
          <Paper
            key={option.key}
            component="button"
            type="button"
            onClick={() => onChange(option.key)}
            variant="outlined"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              width: '100%',
              minHeight: 82,
              p: 2,
              textAlign: 'left',
              cursor: 'pointer',
              borderRadius: 3,
              borderColor: selected
                ? 'primary.main'
                : 'divider',
              bgcolor: selected
                ? 'action.selected'
                : 'background.paper',
              color: selected
                ? 'primary.main'
                : 'text.primary',
              transition: 'all 0.2s',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'action.hover',
              },
            }}
          >
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              {option.icon}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {t(`types.${option.key}.title`)}
              </Typography>

              <Typography
                sx={{
                  mt: 0.5,
                  fontSize: 11,
                  color: 'text.secondary',
                }}
              >
                {t(`types.${option.key}.description`)}
              </Typography>
            </Box>
          </Paper>
        );
      })}
    </Box>
  );
};