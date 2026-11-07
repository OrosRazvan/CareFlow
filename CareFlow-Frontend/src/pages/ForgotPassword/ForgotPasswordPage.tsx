
import { useTranslation } from 'react-i18next';

import { CareFlowAuthLayout } from '../../components/CareFlowAuthLayout/CareFlowAuthLayout';
import { ForgotPasswordForm } from './components/ForgotPasswordForm';

const ForgotPasswordPage = () => {
  const { t } = useTranslation('auth');

  return (
    <CareFlowAuthLayout
      title={t('forgotPassword.title')}
      subtitle={t('forgotPassword.subtitle')}
    >
      <ForgotPasswordForm />
    </CareFlowAuthLayout>
  );
};

export default ForgotPasswordPage;
