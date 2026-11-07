
import { useMemo, useState } from 'react';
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
  ArrowBackRounded,
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  MailOutlineRounded,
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
      <Box sx={{ display: 'grid', gap: 2.5 }}>
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: '#E8F5F1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CheckCircleOutlineRounded
            sx={{
              fontSize: 29,
              color: '#168477',
            }}
          />
        </Box>

        <Box>
          <Typography
            sx={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '-0.035em',
              color: '#172D35',
            }}
          >
            {t('forgotPassword.successTitle')}
          </Typography>

          <Typography
            sx={{
              mt: 1,
              fontSize: 13.5,
              lineHeight: 1.8,
              color: '#71858A',
            }}
          >
            {t('forgotPassword.successMessage')}
          </Typography>
        </Box>

        <Box
          component={RouterLink}
          to="/login"
          sx={{
            minHeight: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            bgcolor: '#153E46',
            color: '#FFFFFF',
            borderRadius: '10px',
            fontSize: 13.5,
            fontWeight: 650,
            textDecoration: 'none',
            '&:hover': {
              bgcolor: '#245761',
            },
          }}
        >
          <ArrowBackRounded fontSize="small" />
          {t('forgotPassword.backToLogin')}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <Box sx={{ display: 'grid', gap: 2.2 }}>
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <Box>
              <Typography sx={fieldLabelSx}>
                {t('forgotPassword.email')}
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

        <CareFlowButton
          type="submit"
          fullWidth
          loading={isPending || isSubmitting}
          endIcon={<ArrowForwardRounded />}
        >
          {t('forgotPassword.submit')}
        </CareFlowButton>

        <Box sx={{ textAlign: 'center', mt: 0.5 }}>
          <Box
            component={RouterLink}
            to="/login"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.8,
              ...linkSx,
            }}
          >
            <ArrowBackRounded sx={{ fontSize: 17 }} />
            {t('forgotPassword.backToLogin')}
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
