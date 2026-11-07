
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import axios from 'axios';
import type { Patient } from '../types/patientTypes';
import { useDeletePatient } from '../hooks/usePatients';

interface PatientDeleteDialogProps {
  patient: Patient | null;
  onClose: () => void;
  onDeleted: () => void;
}

export const PatientDeleteDialog = ({
  patient,
  onClose,
  onDeleted,
}: PatientDeleteDialogProps) => {
  const { t } = useTranslation('patients');
  const mutation = useDeletePatient();

  const remove = async () => {
    if (!patient) return;

    try {
      await mutation.mutateAsync(patient.id);
      onDeleted();
    } catch {
      return;
    }
  };

  const errorMessage = axios.isAxiosError(mutation.error)
    ? mutation.error.response?.data?.message
    : null;

  return (
    <Dialog
      open={Boolean(patient)}
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>{t('delete.title')}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {t('delete.message', {
            name: patient
              ? `${patient.firstName} ${patient.lastName}`
              : '',
          })}
        </Typography>

        {mutation.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errorMessage || t('errors.delete')}
          </Alert>
        )}

        {patient &&
          (patient.appointmentsCount > 0 ||
            patient.medicalRecordsCount > 0) && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              {t('delete.hasHistory')}
            </Alert>
          )}
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button
          color="inherit"
          variant="outlined"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          {t('actions.cancel')}
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={() => void remove()}
          disabled={
            mutation.isPending ||
            Boolean(
              patient &&
                (patient.appointmentsCount > 0 ||
                  patient.medicalRecordsCount > 0),
            )
          }
        >
          {t('actions.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
