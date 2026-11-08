import { AxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import {
  userSchema,
  type UserFormValues,
} from '../schemas/userSchema';
import { useUpdateUser } from '../hooks/useUsers';
import type { ManagedUser } from '../types/userTypes';

interface UserEditDialogProps {
  user: ManagedUser;
  onClose: () => void;
  onSaved: () => void;
}

export const UserEditDialog = ({
  user,
  onClose,
  onSaved,
}: UserEditDialogProps) => {
  const { t } = useTranslation('users');
  const mutation = useUpdateUser();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  });

  const handleClose = () => {
    if (mutation.isPending) return;

    onClose();
  };

  const onSubmit = async (values: UserFormValues) => {
    if (mutation.isPending) return;

    try {
      await mutation.mutateAsync({
        id: user.id,
        payload: {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim().toLowerCase(),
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
      open
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
    >
      <Stack
        component="form"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
        sx={{
          display: 'flex',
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
          {t('edit.title')}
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
            {t('edit.subtitle')}
          </Typography>

          {mutation.isError && (
            <Alert
              severity="error"
              sx={{
                mb: 2,
              }}
            >
              {errorMessage ?? t('errors.save')}
            </Alert>
          )}

          <Stack
            sx={{
              display: 'flex',
              gap: 2.5,
              pt: 0.5,
            }}
          >
            <TextField
              fullWidth
              size="small"
              label={t('form.firstName')}
              {...register('firstName')}
              error={Boolean(errors.firstName)}
              helperText={
                errors.firstName
                  ? t('validation.name')
                  : undefined
              }
            />

            <TextField
              fullWidth
              size="small"
              label={t('form.lastName')}
              {...register('lastName')}
              error={Boolean(errors.lastName)}
              helperText={
                errors.lastName
                  ? t('validation.name')
                  : undefined
              }
            />

            <TextField
              fullWidth
              size="small"
              label={t('form.email')}
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={
                errors.email
                  ? t('validation.email')
                  : undefined
              }
            />
          </Stack>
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
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
            startIcon={
              mutation.isPending ? (
                <CircularProgress
                  size={16}
                  color="inherit"
                />
              ) : undefined
            }
          >
            {t('actions.save')}
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  );
};
