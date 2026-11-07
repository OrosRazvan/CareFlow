
import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Typography,
} from '@mui/material';
import {
  ArrowBackRounded,
  ArrowForwardRounded,
  InfoOutlined,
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
      <Box sx={{ display: 'grid', gap: 1.9 }}>
        {isSuccess && (
          <Alert
            severity="success"
            sx={{
              borderRadius: '10px',
              fontSize: 12.5,
              '& .MuiAlert-message': {
                py: 0.2,
              },
            }}
          >
            {t('changePassword.success')}
          </Alert>
        )}

        <Controller
          name="currentPassword"
          control={control}
          render={({ field, fieldState }) => (
            <Box>
              <Typography sx={fieldLabelSx}>
                {t('changePassword.currentPassword')}
              </Typography>

              <CareFlowPasswordField
                {...field}
                fullWidth
                autoComplete="current-password"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
              />
            </Box>
          )}
        />

        <Controller
          name="newPassword"
          control={control}
          render={({ field, fieldState }) => (
            <Box>
              <Typography sx={fieldLabelSx}>
                {t('changePassword.newPassword')}
              </Typography>

              <CareFlowPasswordField
                {...field}
                fullWidth
                autoComplete="new-password"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
              />
            </Box>
          )}
        />

        <Controller
          name="confirmNewPassword"
          control={control}
          render={({ field, fieldState }) => (
            <Box>
              <Typography sx={fieldLabelSx}>
                {t('changePassword.confirmNewPassword')}
              </Typography>

              <CareFlowPasswordField
                {...field}
                fullWidth
                autoComplete="new-password"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
              />
            </Box>
          )}
        />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1,
            py: 0.5,
          }}
        >
          <InfoOutlined
            sx={{
              fontSize: 17,
              color: '#8CA0A2',
              mt: 0.1,
              flexShrink: 0,
            }}
          />

          <Typography
            sx={{
              fontSize: 12,
              lineHeight: 1.6,
              color: '#839396',
            }}
          >
            {t('changePassword.securityNote')}
          </Typography>
        </Box>

        <CareFlowButton
          type="submit"
          fullWidth
          loading={isPending || isSubmitting}
          endIcon={<ArrowForwardRounded />}
        >
          {t('changePassword.submit')}
        </CareFlowButton>

        <Box sx={{ textAlign: 'center', mt: 0.5 }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.8,
              color: '#167C80',
              fontSize: 12.5,
              fontWeight: 650,
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            <ArrowBackRounded sx={{ fontSize: 17 }} />
            {t('changePassword.backToDashboard')}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

const fieldLabelSx = {
  fontSize: 12.5,
  fontWeight: 600,
  color: '#344B52',
  mb: 0.7,
};
