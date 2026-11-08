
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

import { useDeletePrescription } from '../hooks/usePrescriptions';
import type { Prescription } from '../types/prescriptionTypes';

interface PrescriptionDeleteDialogProps {
  prescription: Prescription;
  onClose: () => void;
  onDeleted: () => void;
}

export const PrescriptionDeleteDialog = ({
  prescription,
  onClose,
  onDeleted,
}: PrescriptionDeleteDialogProps) => {
  const { t } = useTranslation('prescriptions');
  const mutation = useDeletePrescription();

  const errorMessage =
    mutation.error instanceof AxiosError
      ? (
          mutation.error.response?.data as
            | { message?: string }
            | undefined
        )?.message
      : undefined;

  const handleDelete = async () => {
    try {
      await mutation.mutateAsync(prescription.id);
      onDeleted();
    } catch {
      return;
    }
  };

  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: { borderRadius: 3 },
        },
      }}
    >
      <DialogTitle
        sx={{
          px: 3,
          pt: 3,
          fontWeight: 750,
        }}
      >
        {t('delete.title')}
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        <Typography
          sx={{
            fontSize: 13,
            color: 'text.secondary',
            lineHeight: 1.7,
          }}
        >
          {t('delete.subtitle', {
            medication: prescription.medicationName,
            patient: prescription.patientName,
          })}
        </Typography>

        {mutation.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errorMessage ?? t('errors.delete')}
          </Alert>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 3,
          gap: 1,
        }}
      >
        <Button
          onClick={onClose}
          disabled={mutation.isPending}
          sx={{ textTransform: 'none' }}
        >
          {t('actions.cancel')}
        </Button>

        <Button
          color="error"
          variant="contained"
          disabled={mutation.isPending}
          onClick={() => void handleDelete()}
          startIcon={
            mutation.isPending ? (
              <CircularProgress
                size={16}
                color="inherit"
              />
            ) : undefined
          }
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            boxShadow: 'none',
          }}
        >
          {t('actions.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
