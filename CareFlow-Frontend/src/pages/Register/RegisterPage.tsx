import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { CareFlowAuthLayout } from '../../components/CareFlowAuthLayout/CareFlowAuthLayout';

const RegisterPage = () => {
  const { t } = useTranslation('auth');

  return (
    <CareFlowAuthLayout
      title={t('register.title')}
      subtitle={t('register.subtitle')}
    >
      <Button component={Link} to="/login" variant="contained" fullWidth>
        {t('register.signIn')}
      </Button>
    </CareFlowAuthLayout>
  );
};

export default RegisterPage;
