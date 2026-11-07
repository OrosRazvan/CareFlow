
import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Box, TextField, Typography } from '@mui/material';
import { ArrowForwardRounded } from '@mui/icons-material';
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
      <Box sx={{ display: 'grid', gap: 1.8 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
            },
            gap: 1.5,
          }}
        >
          <Controller
            name="firstName"
            control={control}
            render={({ field, fieldState }) => (
              <Box>
                <Typography sx={fieldLabelSx}>
                  {t('register.firstName')}
                </Typography>

                <TextField
                  {...field}
                  size="small"
                  fullWidth
                  autoComplete="given-name"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  sx={fieldSx}
                />
              </Box>
            )}
          />

          <Controller
            name="lastName"
            control={control}
            render={({ field, fieldState }) => (
              <Box>
                <Typography sx={fieldLabelSx}>
                  {t('register.lastName')}
                </Typography>

                <TextField
                  {...field}
                  size="small"
                  fullWidth
                  autoComplete="family-name"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  sx={fieldSx}
                />
              </Box>
            )}
          />
        </Box>

        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <Box>
              <Typography sx={fieldLabelSx}>
                {t('register.email')}
              </Typography>

              <TextField
                {...field}
                size="small"
                type="email"
                autoComplete="email"
                fullWidth
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                sx={fieldSx}
              />
            </Box>
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field, fieldState }) => (
            <Box>
              <Typography sx={fieldLabelSx}>
                {t('register.password')}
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
          name="confirmPassword"
          control={control}
          render={({ field, fieldState }) => (
            <Box>
              <Typography sx={fieldLabelSx}>
                {t('register.confirmPassword')}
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

        <CareFlowButton
          type="submit"
          fullWidth
          loading={isPending || isSubmitting}
          endIcon={<ArrowForwardRounded />}
          sx={{ mt: 0.5 }}
        >
          {t('register.submit')}
        </CareFlowButton>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 0.7,
            mt: 0.5,
          }}
        >
          <Typography
            sx={{
              fontSize: 12.5,
              color: '#839195',
            }}
          >
            {t('register.alreadyHaveAccount')}
          </Typography>

          <Box
            component={RouterLink}
            to="/login"
            sx={linkSx}
          >
            {t('register.signIn')}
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

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    minHeight: 44,
    borderRadius: '10px',
    '& fieldset': {
      borderColor: '#E2E9E7',
    },
    '&:hover fieldset': {
      borderColor: '#A7BAB7',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#187C80',
    },
  },
};

const linkSx = {
  color: '#167C80',
  fontSize: 12.5,
  fontWeight: 650,
  textDecoration: 'none',
  '&:hover': {
    textDecoration: 'underline',
  },
};
