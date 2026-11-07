import { useState } from 'react';
import { AxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import {
  VisibilityOffOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';

import { useCreateUser } from '../hooks/useUsers';
import {
  createUserSchema,
  type CreateUserFormValues,
} from '../schemas/userSchema';
import type { UserRoleValue } from '../types/userTypes';

interface UserCreateDialogProps {
  onClose: () => void;
  onSaved: () => void;
}

export const UserCreateDialog = ({
  onClose,
  onSaved,
}: UserCreateDialogProps) => {
  const { t } = useTranslation('users');
  const mutation = useCreateUser();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 2,
      isActive: true,
    },
  });

  const handleClose = () => {
    if (mutation.isPending) return;
    onClose();
  };

  const handleSave = async (values: CreateUserFormValues) => {
    try {
      await mutation.mutateAsync({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        role: values.role,
        isActive: values.isActive,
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
          sx: { borderRadius: 3 },
        },
      }}
    >
      <Box
        component="form"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(handleSave)(event);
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
          {t('create.title')}
        </DialogTitle>

        <DialogContent sx={{ px: 3 }}>
          <Typography
            sx={{
              fontSize: 13,
              color: 'text.secondary',
              mb: 3,
            }}
          >
            {t('create.subtitle')}
          </Typography>

          {mutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage ?? t('errors.create')}
            </Alert>
          )}

          <Stack sx={{ display: 'flex', gap: 2.25, pt: 0.5 }}>
            <Stack
              sx={{
                display: 'flex',
                flexDirection: {
                  xs: 'column',
                  sm: 'row',
                },
                gap: 2,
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
            </Stack>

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

            <TextField
              fullWidth
              size="small"
              type={showPassword ? 'text' : 'password'}
              label={t('form.password')}
              autoComplete="new-password"
              {...register('password')}
              error={Boolean(errors.password)}
              helperText={
                errors.password
                  ? t('validation.password')
                  : undefined
              }
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        onClick={() =>
                          setShowPassword((value) => !value)
                        }
                      >
                        {showPassword ? (
                          <VisibilityOffOutlined />
                        ) : (
                          <VisibilityOutlined />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              fullWidth
              size="small"
              type={showPassword ? 'text' : 'password'}
              label={t('form.confirmPassword')}
              autoComplete="new-password"
              {...register('confirmPassword')}
              error={Boolean(errors.confirmPassword)}
              helperText={
                errors.confirmPassword
                  ? t('validation.confirmPassword')
                  : undefined
              }
            />

            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  fullWidth
                  size="small"
                  label={t('form.role')}
                  value={field.value}
                  onChange={(event) =>
                    field.onChange(
                      Number(event.target.value) as UserRoleValue,
                    )
                  }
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
              )}
            />

            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(_, checked) =>
                        field.onChange(checked)
                      }
                    />
                  }
                  label={t('form.isActive')}
                  sx={{
                    ml: 0,
                    '& .MuiFormControlLabel-label': {
                      fontSize: 13,
                    },
                  }}
                />
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={handleClose}
            disabled={mutation.isPending}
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
            {t('actions.create')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};