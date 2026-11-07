import { AxiosError } from 'axios';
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

import { useDeleteUser } from '../hooks/useUsers';
import type { ManagedUser } from '../types/userTypes';

interface UserDeleteDialogProps {
  user: ManagedUser;
  currentUserId?: string;
  onClose: () => void;
  onDeleted: () => void;
}

export const UserDeleteDialog = ({
  user,
  currentUserId,
  onClose,
  onDeleted,
}: UserDeleteDialogProps) => {
  const { t } = useTranslation('users');
  const mutation = useDeleteUser();

  const isSelf = user.id === currentUserId;

  const handleClose = () => {
    if (mutation.isPending) return;
    onClose();
  };

  const handleDelete = async () => {
    if (isSelf || mutation.isPending) return;

    try {
      await mutation.mutateAsync(user.id);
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
      onClose={handleClose}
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
        <Typography sx={{ fontSize: 13.5 }}>
          {t('delete.confirm', {
            name: `${user.firstName} ${user.lastName}`,
          })}
        </Typography>

        <Alert severity="warning" sx={{ mt: 2 }}>
          {t('delete.warning')}
        </Alert>

        {isSelf && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {t('errors.ownDelete')}
          </Alert>
        )}

        {mutation.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errorMessage ?? t('errors.delete')}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={handleClose}
          disabled={mutation.isPending}
        >
          {t('actions.cancel')}
        </Button>

        <Button
          variant="contained"
          color="error"
          disabled={isSelf || mutation.isPending}
          onClick={() => {
            void handleDelete();
          }}
        >
          {t('actions.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};