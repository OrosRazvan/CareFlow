import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Stack,
  Typography,
} from '@mui/material';
import {
  ArrowBackRounded,
  LockResetRounded,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router';

import { CareFlowButton } from '../../../components/CareFlowButton/CareFlowButton';
import { CareFlowPasswordField } from '../../../components/CareFlowPasswordField/CareFlowPasswordField';
import { useChangePassword } from '../hooks/useChangePassword';
import {
  getChangePasswordSchema,
  type ChangePasswordFormValues,
} from '../schemas/changePasswordSchema';

export const ChangePasswordForm = () => {
  const { t, i18n } = useTranslation('auth');
  const { mutate, isPending, isSuccess } = useChangePassword();

  const schema = useMemo(
    () => getChangePasswordSchema(),
    [i18n.resolvedLanguage],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const onSubmit = (values: ChangePasswordFormValues) => {
    mutate(values, {
      onSuccess: () => reset(),
    });
  };

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <Stack spacing={3}>
        {isSuccess && (
          <Alert severity="success">
            {t('changePassword.success')}
          </Alert>
        )}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            p: 2,
            borderRadius: 2,
            bgcolor: 'primary.light',
          }}
        >
          <LockResetRounded color="primary" />

          <Typography
            variant="body2"
            color="primary.dark"
          >
            {t('changePassword.securityNote')}
          </Typography>
        </Box>

        <Controller
          name="currentPassword"
          control={control}
          render={({ field, fieldState }) => (
            <CareFlowPasswordField
              {...field}
              label={t('changePassword.currentPassword')}
              autoComplete="current-password"
              fullWidth
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="newPassword"
          control={control}
          render={({ field, fieldState }) => (
            <CareFlowPasswordField
              {...field}
              label={t('changePassword.newPassword')}
              autoComplete="new-password"
              fullWidth
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="confirmNewPassword"
          control={control}
          render={({ field, fieldState }) => (
            <CareFlowPasswordField
              {...field}
              label={t('changePassword.confirmNewPassword')}
              autoComplete="new-password"
              fullWidth
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <CareFlowButton
          type="submit"
          size="large"
          loading={isPending || isSubmitting}
          startIcon={<LockResetRounded />}
        >
          {t('changePassword.submit')}
        </CareFlowButton>

        <Box sx={{ textAlign: 'center' }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              color: 'primary.main',
              fontSize: 14,
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            <ArrowBackRounded fontSize="small" />
            {t('changePassword.backToDashboard')}
          </Box>
        </Box>
      </Stack>
    </Box>
  );
};
