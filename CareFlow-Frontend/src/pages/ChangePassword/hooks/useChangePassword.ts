import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { enqueueSnackbar } from 'notistack';

import { changePasswordApi } from '../api/changePasswordApi';

export const useChangePassword = () => {
  const { t } = useTranslation('auth');

  return useMutation({
    mutationFn: changePasswordApi,

    onSuccess: () => {
      enqueueSnackbar(t('changePassword.success'), {
        variant: 'success',
      });
    },

    onError: () => {
      enqueueSnackbar(t('changePassword.error'), {
        variant: 'error',
      });
    },
  });
};
