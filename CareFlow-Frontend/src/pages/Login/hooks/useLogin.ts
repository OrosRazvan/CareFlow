
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { enqueueSnackbar } from 'notistack';

import { authCookies } from '../../../lib/authCookies';
import { loginApi } from '../api/loginApi';

export const useLogin = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('auth');

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (response) => {
      authCookies.saveSession(response);

      enqueueSnackbar(t('login.success'), {
        variant: 'success',
      });

      navigate('/', { replace: true });
    },
    onError: () => {
      enqueueSnackbar(t('login.error'), {
        variant: 'error',
      });
    },
  });
};
