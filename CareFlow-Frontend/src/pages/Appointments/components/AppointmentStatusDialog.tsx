
import { useState } from 'react';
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
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { useUpdateAppointmentStatus } from '../hooks/useAppointments';
import type {
  Appointment,
  AppointmentStatus,
} from '../types/appointmentTypes';
import {
  appointmentStatusNames,
  getAllowedAppointmentStatuses,
} from '../types/appointmentTypes';

interface AppointmentStatusDialogProps {
  appointment: Appointment;
  onClose: () => void;
  onSaved: () => void;
}

export const AppointmentStatusDialog = ({
  appointment,
  onClose,
  onSaved,
}: AppointmentStatusDialogProps) => {
  const { t } = useTranslation('appointments');
  const mutation = useUpdateAppointmentStatus();

  const [currentTime] = useState(() => Date.now());

  const futureAppointment = new Date(appointment.startTime).getTime() > currentTime;

  const allowed = getAllowedAppointmentStatuses(
   appointment.status,
   ).filter(
    (value) =>
        !futureAppointment || (value !== 3 && value !== 5),
  );

  const [status, setStatus] = useState<AppointmentStatus>(
    allowed[0] ?? appointment.status,
  );

  const handleSave = async () => {
    if (!allowed.includes(status)) return;

    try {
      await mutation.mutateAsync({
        id: appointment.id,
        payload: { status },
      });

      onSaved();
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
        {t('statusDialog.title')}
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        <Stack sx={{ gap: 2, pt: 1 }}>
          <Typography
            sx={{ fontSize: 13, color: 'text.secondary' }}
          >
            {t('statusDialog.subtitle', {
              patient: appointment.patientName,
            })}
          </Typography>

          {mutation.isError && (
            <Alert severity="error">
              {errorMessage ?? t('errors.status')}
            </Alert>
          )}

          <TextField
            select
            fullWidth
            size="small"
            label={t('toolbar.status')}
            value={status}
            onChange={(event) =>
              setStatus(
                Number(event.target.value) as AppointmentStatus,
              )
            }
          >
            {allowed
              .filter(
                (value) =>
                  !futureAppointment ||
                  (value !== 3 && value !== 5),
              )
              .map((value) => (
                <MenuItem key={value} value={value}>
                  {t(
                    `statuses.${appointmentStatusNames[value]}`,
                  )}
                </MenuItem>
              ))}
          </TextField>
        </Stack>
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
          disabled={
            mutation.isPending ||
            !allowed.includes(status) ||
            (futureAppointment &&
              (status === 3 || status === 5))
          }
          onClick={() => void handleSave()}
          startIcon={
            mutation.isPending ? (
              <CircularProgress size={16} color="inherit" />
            ) : undefined
          }
        >
          {t('actions.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
