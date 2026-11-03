import { useTranslation } from 'react-i18next';

import { CareFlowAuthLayout } from '../../components/CareFlowAuthLayout/CareFlowAuthLayout';
import { RegisterForm } from './components/RegisterForm';

const RegisterPage = () => {
  const { t } = useTranslation('auth');

  return (
    <CareFlowAuthLayout
      title={t('register.title')}
      subtitle={t('register.subtitle')}
    >
      <RegisterForm />
    </CareFlowAuthLayout>
  );
};

export default RegisterPage;