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

import { useUpdateUserStatus } from '../hooks/useUsers';
import type { ManagedUser } from '../types/userTypes';

interface UserStatusDialogProps {
  user: ManagedUser | null;
  currentUserId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export const UserStatusDialog = ({
  user,
  currentUserId,
  onClose,
  onSaved,
}: UserStatusDialogProps) => {
  const { t } = useTranslation('users');
  const mutation = useUpdateUserStatus();

  const isSelf = user?.id === currentUserId;

  const handleConfirm = async () => {
    if (!user || isSelf) return;

    try {
      await mutation.mutateAsync({
        id: user.id,
        payload: {
          isActive: !user.isActive,
        },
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
      open={Boolean(user)}
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: { sx: { borderRadius: 3 } },
      }}
    >
      <DialogTitle sx={{ px: 3, pt: 3, fontWeight: 750 }}>
        {t(
          user?.isActive
            ? 'statusDialog.deactivateTitle'
            : 'statusDialog.activateTitle',
        )}
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        <Typography sx={{ fontSize: 13.5 }}>
          {t(
            user?.isActive
              ? 'statusDialog.deactivateConfirm'
              : 'statusDialog.activateConfirm',
            {
              name: `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim(),
            },
          )}
        </Typography>

        {user?.isActive && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {t('statusDialog.deactivateWarning')}
          </Alert>
        )}

        {isSelf && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {t('errors.ownStatus')}
          </Alert>
        )}

        {mutation.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errorMessage ?? t('errors.status')}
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
          color={user?.isActive ? 'error' : 'success'}
          disabled={mutation.isPending || isSelf}
          onClick={() => void handleConfirm()}
        >
          {t(
            user?.isActive
              ? 'actions.deactivate'
              : 'actions.activate',
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};