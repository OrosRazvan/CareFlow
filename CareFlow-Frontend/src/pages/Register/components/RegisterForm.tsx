import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Box, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';

import { CareFlowButton } from '../../../components/CareFlowButton/CareFlowButton';
import { CareFlowPasswordField } from '../../../components/CareFlowPasswordField/CareFlowPasswordField';
import { useRegister } from '../hooks/useRegister';
import {
  getRegisterSchema,
  type RegisterFormValues,
} from '../schemas/registerSchema';

export const RegisterForm = () => {
  const { t, i18n } = useTranslation('auth');
  const { mutate, isPending } = useRegister();

  const schema = useMemo(
    () => getRegisterSchema(),
    [i18n.resolvedLanguage],
  );

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit((values) => mutate(values))}
    >
      <Stack spacing={2.5}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          <Controller
            name="firstName"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={t('register.firstName')}
                autoComplete="given-name"
                fullWidth
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="lastName"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={t('register.lastName')}
                autoComplete="family-name"
                fullWidth
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Box>

        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label={t('register.email')}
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
              label={t('register.password')}
              autoComplete="new-password"
              fullWidth
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="confirmPassword"
          control={control}
          render={({ field, fieldState }) => (
            <CareFlowPasswordField
              {...field}
              label={t('register.confirmPassword')}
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
        >
          {t('register.submit')}
        </CareFlowButton>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 0.5,
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
          >
            {t('register.alreadyHaveAccount')}
          </Typography>

          <Box
            component={RouterLink}
            to="/login"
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
            {t('register.signIn')}
          </Box>
        </Box>
      </Stack>
    </Box>
  );
};