
import { useTranslation } from 'react-i18next';

import { CareFlowAuthLayout } from '../../components/CareFlowAuthLayout/CareFlowAuthLayout';
import { ChangePasswordForm } from './components/ChangePasswordForm';

const ChangePasswordPage = () => {
  const { t } = useTranslation('auth');

  return (
    <CareFlowAuthLayout
      title={t('changePassword.title')}
      subtitle={t('changePassword.subtitle')}
    >
      <ChangePasswordForm />
    </CareFlowAuthLayout>
  );
};

export default ChangePasswordPage;
