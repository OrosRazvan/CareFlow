
import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router';

import { CareFlowButton } from '../../../components/CareFlowButton/CareFlowButton';
import { CareFlowPasswordField } from '../../../components/CareFlowPasswordField/CareFlowPasswordField';
import { useLogin } from '../hooks/useLogin';
import {
  getLoginSchema,
  type LoginFormValues,
} from '../schemas/loginSchema';

export const LoginForm = () => {
  const { t, i18n } = useTranslation('auth');
  const { mutate, isPending } = useLogin();

  const schema = useMemo(
    () => getLoginSchema(),
    [i18n.resolvedLanguage],
  );

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit((values) => mutate(values))}
    >
      <Stack spacing={2.5}>
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label={t('login.email')}
              type="email"
              autoComplete="email"
              fullWidth
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field, fieldState }) => (
            <CareFlowPasswordField
              {...field}
              label={t('login.password')}
              autoComplete="current-password"
              fullWidth
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Box sx={{ textAlign: 'right' }}>
          <Box
            component={RouterLink}
            to="/forgot-password"
            sx={{
              color: 'primary.main',
              fontSize: 14,
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            {t('login.forgotPassword')}
          </Box>
        </Box>

        <CareFlowButton
          type="submit"
          size="large"
          loading={isPending || isSubmitting}
        >
          {t('login.submit')}
        </CareFlowButton>

        <Stack
          sx={{ display: 'flex', flexDirection: 'row', gap: 0.5, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
          >
            {t('login.noAccount')}
          </Typography>

          <Box
            component={RouterLink}
            to="/register"
            sx={{
              color: 'primary.main',
              fontSize: 14,
              fontWeight: 700,
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            {t('login.createAccount')}
          </Box>
        </Stack>
      </Stack>
    </Box>
  );
};
