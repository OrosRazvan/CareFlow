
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

import { useDeleteMedicalRecord } from '../hooks/useMedicalRecords';
import type { MedicalRecord } from '../types/medicalRecordTypes';

interface MedicalRecordDeleteDialogProps {
  record: MedicalRecord;
  onClose: () => void;
  onDeleted: () => void;
}

export const MedicalRecordDeleteDialog = ({
  record,
  onClose,
  onDeleted,
}: MedicalRecordDeleteDialogProps) => {
  const { t } = useTranslation('medicalRecords');
  const mutation = useDeleteMedicalRecord();

  const blocked = record.prescriptionsCount > 0;

  const errorMessage =
    mutation.error instanceof AxiosError
      ? (
          mutation.error.response?.data as
            | { message?: string }
            | undefined
        )?.message
      : undefined;

  const handleDelete = async () => {
    if (blocked) return;

    try {
      await mutation.mutateAsync(record.id);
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
        paper: { sx: { borderRadius: 3 } },
      }}
    >
      <DialogTitle sx={{ px: 3, pt: 3, fontWeight: 750 }}>
        {t('delete.title')}
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        <Typography
          sx={{
            fontSize: 13,
            color: 'text.secondary',
            mb: 2,
          }}
        >
          {t('delete.subtitle', {
            patient: record.patientName,
          })}
        </Typography>

        {blocked && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {t('delete.blocked')}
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
          startIcon={
            mutation.isPending ? (
              <CircularProgress size={16} color="inherit" />
            ) : undefined
          }
          onClick={() => void handleDelete()}
        >
          {t('actions.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
