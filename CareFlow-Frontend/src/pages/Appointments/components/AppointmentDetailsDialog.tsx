
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
  Button,
} from '@mui/material';

import { useAppointmentDetails } from '../hooks/useAppointments';
import { appointmentStatusNames } from '../types/appointmentTypes';

interface AppointmentDetailsDialogProps {
  id: string;
  onClose: () => void;
}

export const AppointmentDetailsDialog = ({
  id,
  onClose,
}: AppointmentDetailsDialogProps) => {
  const { t, i18n } = useTranslation('appointments');
  const { data, isPending, isError } =
    useAppointmentDetails(id);

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date(value));

  const detail = (label: string, value: string) => (
    <Box>
      <Typography
        sx={{
          fontSize: 11,
          color: 'text.secondary',
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: 13,
          fontWeight: 600,
          overflowWrap: 'anywhere',
        }}
      >
        {value}
      </Typography>
    </Box>
  );

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: { sx: { borderRadius: 3 } },
      }}
    >
      <DialogTitle sx={{ px: 3, pt: 3, fontWeight: 750 }}>
        {t('details.title')}
      </DialogTitle>

      <DialogContent sx={{ px: 3, pb: 3 }}>
        {isPending && (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 5 }}>
            <CircularProgress size={30} />
          </Box>
        )}

        {isError && (
          <Alert severity="error">
            {t('errors.details')}
          </Alert>
        )}

        {data && (
          <Stack sx={{ gap: 2.5, pt: 1 }}>
            <Chip
              variant="outlined"
              label={t(
                `statuses.${appointmentStatusNames[data.status]}`,
              )}
              sx={{ alignSelf: 'flex-start', fontWeight: 650 }}
            />

            <Stack
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: '1fr 1fr',
                },
                gap: 2.5,
              }}
            >
              {detail(t('table.patient'), data.patientName)}
              {detail(t('table.doctor'), data.doctorName)}
              {detail(
                t('details.specialization'),
                data.specializationName,
              )}
              {detail(
                t('form.startTime'),
                formatDate(data.startTime),
              )}
              {detail(
                t('form.endTime'),
                formatDate(data.endTime),
              )}
              {detail(
                t('details.medicalRecord'),
                data.hasMedicalRecord
                  ? t('common.yes')
                  : t('common.no'),
              )}
            </Stack>

            <Divider />

            {detail(t('form.reason'), data.reason)}
            {detail(t('form.notes'), data.notes || '—')}

            <Divider />

            {detail(
              t('details.createdAt'),
              formatDate(data.createdAt),
            )}

            {data.updatedAt &&
              detail(
                t('details.updatedAt'),
                formatDate(data.updatedAt),
              )}
          </Stack>
        )}

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            mt: 3,
          }}
        >
          <Button onClick={onClose}>
            {t('actions.close')}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};
