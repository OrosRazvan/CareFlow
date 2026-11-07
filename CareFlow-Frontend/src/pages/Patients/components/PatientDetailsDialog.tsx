
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Avatar,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography,
} from '@mui/material';
import { CloseRounded } from '@mui/icons-material';
import { usePatient } from '../hooks/usePatients';
import { patientGenders } from '../types/patientTypes';

interface PatientDetailsDialogProps {
  patientId: string | null;
  onClose: () => void;
}

export const PatientDetailsDialog = ({
  patientId,
  onClose,
}: PatientDetailsDialogProps) => {
  const { t, i18n } = useTranslation('patients');
  const query = usePatient(patientId);

  const patient = query.data;
  const locale = i18n.resolvedLanguage === 'ro' ? 'ro-RO' : 'en-US';

  const date = (value: string) =>
    new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${value}T00:00:00Z`));

  const info = (label: string, value?: string | number | null) => (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ mt: 0.5, overflowWrap: 'anywhere', fontWeight: 550 }}
      >
        {value === null || value === undefined || value === ''
          ? '—'
          : value}
      </Typography>
    </Box>
  );

  return (
    <Dialog
      open={Boolean(patientId)}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {t('details.title')}
        <IconButton onClick={onClose}>
          <CloseRounded />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ p: 3 }}>
        {query.isPending ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <CircularProgress />
          </Box>
        ) : query.isError || !patient ? (
          <Alert severity="error">{t('errors.load')}</Alert>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                sx={{
                  width: 56,
                  height: 56,
                  bgcolor: 'action.selected',
                  color: 'primary.main',
                  fontWeight: 700,
                }}
              >
                {patient.firstName.charAt(0)}
                {patient.lastName.charAt(0)}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="h6">
                  {patient.firstName} {patient.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {date(patient.dateOfBirth)}
                </Typography>
              </Box>
              <Chip
                size="small"
                color={patient.isActive ? 'success' : 'default'}
                label={t(
                  patient.isActive ? 'status.active' : 'status.inactive',
                )}
              />
            </Box>

            <Divider />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 2.5,
              }}
            >
              {info(
                t('fields.gender'),
                t(
                  `gender.${
                    patientGenders.find(
                      (gender) => gender.value === patient.gender,
                    )?.label ?? 'unknown'
                  }`,
                ),
              )}
              {info(t('fields.phoneNumber'), patient.phoneNumber)}
              {info(t('fields.email'), patient.email)}
              {info(t('fields.address'), patient.address)}
              {info(
                t('fields.emergencyContactName'),
                patient.emergencyContactName,
              )}
              {info(
                t('fields.emergencyContactPhone'),
                patient.emergencyContactPhone,
              )}
              {info(
                t('fields.appointmentsCount'),
                patient.appointmentsCount,
              )}
              {info(
                t('fields.medicalRecordsCount'),
                patient.medicalRecordsCount,
              )}
            </Box>

            <Divider />

            {info(t('fields.allergies'), patient.allergies)}
            {info(
              t('fields.chronicConditions'),
              patient.chronicConditions,
            )}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};
