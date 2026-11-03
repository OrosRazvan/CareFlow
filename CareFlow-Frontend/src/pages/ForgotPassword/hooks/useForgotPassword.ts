import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { enqueueSnackbar } from 'notistack';

import { forgotPasswordApi } from '../api/forgotPasswordApi';

export const useForgotPassword = () => {
  const { t } = useTranslation('auth');

  return useMutation({
    mutationFn: forgotPasswordApi,

    onError: () => {
      enqueueSnackbar(t('forgotPassword.error'), {
        variant: 'error',
      });
    },
  });
};
