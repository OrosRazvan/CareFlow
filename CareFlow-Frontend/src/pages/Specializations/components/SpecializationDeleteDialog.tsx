import { useTranslation } from 'react-i18next';
import { AxiosError } from 'axios';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';

import { useDeleteSpecialization } from '../hooks/useSpecializations';
import type { Specialization } from '../types/specializationTypes';

interface SpecializationDeleteDialogProps {
  specialization: Specialization | null;
  onClose: () => void;
  onDeleted: () => void;
}

export const SpecializationDeleteDialog = ({
  specialization,
  onClose,
  onDeleted,
}: SpecializationDeleteDialogProps) => {
  const { t } = useTranslation('specializations');
  const mutation = useDeleteSpecialization();

  const handleDelete = async () => {
    if (!specialization) return;

    try {
      await mutation.mutateAsync(specialization.id);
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
      open={Boolean(specialization)}
      onClose={
        mutation.isPending ? undefined : onClose
      }
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: { borderRadius: 3 },
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 750, px: 3, pt: 3 }}>
        {t('delete.title')}
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        <Typography sx={{ fontSize: 13.5 }}>
          {t('delete.confirm', {
            name: specialization?.name,
          })}
        </Typography>

        {mutation.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errorMessage ?? t('errors.delete')}
          </Alert>
        )}

        {Boolean(specialization?.doctorsCount) && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {t('delete.assigned')}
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
          color="error"
          variant="contained"
          onClick={() => void handleDelete()}
          disabled={
            mutation.isPending ||
            Boolean(specialization?.doctorsCount)
          }
        >
          {t('actions.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};