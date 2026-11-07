import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { enqueueSnackbar } from 'notistack';

import { registerApi } from '../api/registerApi';
import type { RegisterFormValues } from '../schemas/registerSchema';

export const useRegister = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('auth');

  return useMutation({
    mutationFn: (values: RegisterFormValues) =>
      registerApi({
        ...values,
        role: 3,
      }),

    onSuccess: () => {
      enqueueSnackbar(t('register.success'), {
        variant: 'success',
      });

      navigate('/login', { replace: true });
    },

    onError: () => {
      enqueueSnackbar(t('register.error'), {
        variant: 'error',
      });
    },
  });
};