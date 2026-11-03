import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowBackRounded,
  MarkEmailReadOutlined,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router';

import { CareFlowButton } from '../../../components/CareFlowButton/CareFlowButton';
import { useForgotPassword } from '../hooks/useForgotPassword';
import {
  getForgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../schemas/forgotPasswordSchema';

export const ForgotPasswordForm = () => {
  const { t, i18n } = useTranslation('auth');
  const { mutate, isPending } = useForgotPassword();
  const [submitted, setSubmitted] = useState(false);

  const schema = useMemo(
    () => getForgotPasswordSchema(),
    [i18n.resolvedLanguage],
  );

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    mutate(values, {
      onSuccess: () => setSubmitted(true),
    });
  };

  if (submitted) {
    return (
      <Stack sx={{ gap: 3, alignItems: 'center' }}>
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            bgcolor: 'success.light',
            color: 'success.dark',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MarkEmailReadOutlined sx={{ fontSize: 38 }} />
        </Box>

        <Typography
          variant="h6"
          sx={{ textAlign: 'center', fontWeight: 700 }}
        >
          {t('forgotPassword.successTitle')}
        </Typography>

        <Alert severity="success" sx={{ width: '100%' }}>
          {t('forgotPassword.successMessage')}
        </Alert>

        <Box
        component={RouterLink}
        to="/login"
        sx={{
            width: '100%',
            minHeight: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            borderRadius: 2,
            fontWeight: 600,
            textDecoration: 'none',
            '&:hover': {
            bgcolor: 'primary.dark',
            },
        }}
        >
        <ArrowBackRounded fontSize="small" />
        {t('forgotPassword.backToLogin')}
        </Box>
      </Stack>
    );
  }

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <Stack spacing={3}>
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label={t('forgotPassword.email')}
              type="email"
              autoComplete="email"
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
        >
          {t('forgotPassword.submit')}
        </CareFlowButton>

        <Box sx={{ textAlign: 'center' }}>
          <Box
            component={RouterLink}
            to="/login"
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
            {t('forgotPassword.backToLogin')}
          </Box>
        </Box>
      </Stack>
    </Box>
  );
};
