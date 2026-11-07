
import { useState } from 'react';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';

import { useUpdateUserRole } from '../hooks/useUsers';
import type {
  ManagedUser,
  UserRoleValue,
} from '../types/userTypes';
import { userRoleValues } from '../types/userTypes';

interface UserRoleDialogProps {
  user: ManagedUser;
  currentUserId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export const UserRoleDialog = ({
  user,
  currentUserId,
  onClose,
  onSaved,
}: UserRoleDialogProps) => {
  const { t } = useTranslation('users');
  const mutation = useUpdateUserRole();

  const [role, setRole] = useState<UserRoleValue>(
    () => userRoleValues[user.role],
  );

  const isSelf = user.id === currentUserId;
  const isUnchanged = role === userRoleValues[user.role];

  const handleClose = () => {
    if (mutation.isPending) return;

    mutation.reset();
    onClose();
  };

  const handleSave = async () => {
    if (isSelf || isUnchanged || mutation.isPending) return;

    try {
      await mutation.mutateAsync({
        id: user.id,
        payload: { role },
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
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          px: 3,
          pt: 3,
          pb: 1,
          fontWeight: 750,
        }}
      >
        {t('roleDialog.title')}
      </DialogTitle>

      <DialogContent
        sx={{
          px: 3,
          pt: 2,
        }}
      >
        <Typography
          sx={{
            fontSize: 13,
            color: 'text.secondary',
            mb: 3,
          }}
        >
          {t('roleDialog.subtitle', {
            name: `${user.firstName} ${user.lastName}`.trim(),
          })}
        </Typography>

        {mutation.isError && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
            }}
          >
            {errorMessage ?? t('errors.role')}
          </Alert>
        )}

        {isSelf && (
          <Alert
            severity="warning"
            sx={{
              mb: 2,
            }}
          >
            {t('errors.ownRole')}
          </Alert>
        )}

        <TextField
          select
          fullWidth
          size="small"
          label={t('form.role')}
          value={role}
          onChange={(event) => {
            setRole(
              Number(event.target.value) as UserRoleValue,
            );
          }}
          disabled={isSelf || mutation.isPending}
          sx={{
            mt: 0.5,
          }}
        >
          <MenuItem value={1}>
            {t('roles.Admin')}
          </MenuItem>

          <MenuItem value={2}>
            {t('roles.Doctor')}
          </MenuItem>

          <MenuItem value={3}>
            {t('roles.Receptionist')}
          </MenuItem>
        </TextField>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 3,
          gap: 1,
        }}
      >
        <Button
          onClick={handleClose}
          disabled={mutation.isPending}
          sx={{
            color: 'text.secondary',
          }}
        >
          {t('actions.cancel')}
        </Button>

        <Button
          variant="contained"
          disabled={
            mutation.isPending ||
            isSelf ||
            isUnchanged
          }
          onClick={() => {
            void handleSave();
          }}
          sx={{
            minWidth: 110,
          }}
        >
          {t('actions.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
