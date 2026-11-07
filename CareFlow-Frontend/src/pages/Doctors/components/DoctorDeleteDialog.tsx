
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
import { useTranslation } from 'react-i18next';
import axios from 'axios';

import { useDeleteDoctor } from '../hooks/useDoctors';
import type { Doctor } from '../types/doctorTypes';

interface DoctorDeleteDialogProps {
  doctor: Doctor | null;
  onClose: () => void;
  onDeleted: () => void;
}

export const DoctorDeleteDialog = ({
  doctor,
  onClose,
  onDeleted,
}: DoctorDeleteDialogProps) => {
  const { t } = useTranslation('doctors');
  const mutation = useDeleteDoctor();

  const handleDelete = async () => {
    if (!doctor) return;

    try {
      await mutation.mutateAsync(doctor.id);
      onDeleted();
    } catch {
      return;
    }
  };

  const message = axios.isAxiosError(mutation.error)
    ? mutation.error.response?.data?.message || t('deleteError')
    : t('deleteError');

  return (
    <Dialog
      open={Boolean(doctor)}
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: { borderRadius: 3 },
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 750 }}>
        {t('deleteDoctor')}
      </DialogTitle>

      <DialogContent>
        <Typography sx={{ fontSize: 14 }}>
          {t('deleteConfirmation', {
            name: doctor
              ? `${doctor.firstName} ${doctor.lastName}`
              : '',
          })}
        </Typography>

        {doctor &&
          (doctor.appointmentsCount > 0 ||
            doctor.medicalRecordsCount > 0) && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              {t('cannotDelete')}
            </Alert>
          )}

        {mutation.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {message}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button
          onClick={onClose}
          color="inherit"
          disabled={mutation.isPending}
        >
          {t('cancel')}
        </Button>

        <Button
          variant="contained"
          color="error"
          disabled={
            mutation.isPending ||
            !doctor ||
            doctor.appointmentsCount > 0 ||
            doctor.medicalRecordsCount > 0
          }
          onClick={() => void handleDelete()}
          startIcon={
            mutation.isPending ? (
              <CircularProgress size={16} color="inherit" />
            ) : undefined
          }
        >
          {t('delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
