
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';

import { useDeleteAppointment } from '../hooks/useAppointments';
import type { Appointment } from '../types/appointmentTypes';

interface AppointmentDeleteDialogProps {
  appointment: Appointment;
  onClose: () => void;
  onDeleted: () => void;
}

export const AppointmentDeleteDialog = ({
  appointment,
  onClose,
  onDeleted,
}: AppointmentDeleteDialogProps) => {
  const { t } = useTranslation('appointments');
  const mutation = useDeleteAppointment();

  const blocked =
    appointment.hasMedicalRecord ||
    appointment.status === 3;

  const handleDelete = async () => {
    if (blocked) return;

    try {
      await mutation.mutateAsync(appointment.id);
      onDeleted();
    } catch {
      return;
    }
  };

  const errorMessage =
    mutation.error instanceof AxiosError
      ? (
          mutation.error.response?.data as
            | { message?: string }
            | undefined
        )?.message
      : undefined;

  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: { sx: { borderRadius: 3 } },
      }}
    >
      <DialogTitle sx={{ px: 3, pt: 3, fontWeight: 750 }}>
        {t('deleteDialog.title')}
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        <Typography sx={{ fontSize: 13, mb: 2 }}>
          {t('deleteDialog.subtitle', {
            patient: appointment.patientName,
          })}
        </Typography>

        {blocked && (
          <Alert severity="warning">
            {t('deleteDialog.blocked')}
          </Alert>
        )}

        {mutation.isError && (
          <Alert severity="error">
            {errorMessage ?? t('errors.delete')}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={mutation.isPending}
        >
          {t('actions.cancel')}
        </Button>

        <Button
          variant="contained"
          color="error"
          disabled={blocked || mutation.isPending}
          onClick={() => void handleDelete()}
          startIcon={
            mutation.isPending ? (
              <CircularProgress size={16} color="inherit" />
            ) : undefined
          }
        >
          {t('actions.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
