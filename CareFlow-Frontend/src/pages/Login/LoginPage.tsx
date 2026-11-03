
import { useTranslation } from 'react-i18next';

import { CareFlowAuthLayout } from '../../components/CareFlowAuthLayout/CareFlowAuthLayout';
import { LoginForm } from './components/LoginForm';

const LoginPage = () => {
  const { t } = useTranslation('auth');

  return (
    <CareFlowAuthLayout
      title={t('login.title')}
      subtitle={t('login.subtitle')}
    >
      <LoginForm />
    </CareFlowAuthLayout>
  );
};

export default LoginPage;
