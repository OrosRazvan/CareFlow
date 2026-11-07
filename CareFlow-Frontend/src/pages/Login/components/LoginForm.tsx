
import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Box,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowForwardRounded,
  MailOutlineRounded,
} from '@mui/icons-material';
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
      <Box sx={{ display: 'grid', gap: 2 }}>
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <Box>
              <Typography sx={fieldLabelSx}>
                {t('login.email')}
              </Typography>

              <TextField
                {...field}
                size="small"
                placeholder="name@clinic.com"
                type="email"
                autoComplete="email"
                fullWidth
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailOutlineRounded
                          sx={{
                            fontSize: 18,
                            color: '#91A0A3',
                          }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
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
                {t('login.password')}
              </Typography>

              <CareFlowPasswordField
                {...field}
                placeholder="••••••••"
                autoComplete="current-password"
                fullWidth
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
              />
            </Box>
          )}
        />

        <Box sx={{ textAlign: 'right', mt: -0.5 }}>
          <Box
            component={RouterLink}
            to="/forgot-password"
            sx={linkSx}
          >
            {t('login.forgotPassword')}
          </Box>
        </Box>

        <CareFlowButton
          type="submit"
          fullWidth
          loading={isPending || isSubmitting}
          endIcon={<ArrowForwardRounded />}
        >
          {t('login.submit')}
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
            {t('login.noAccount')}
          </Typography>

          <Box
            component={RouterLink}
            to="/register"
            sx={linkSx}
          >
            {t('login.createAccount')}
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
