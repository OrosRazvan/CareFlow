
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, Link as RouterLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import {
  AdminPanelSettingsRounded,
  DashboardRounded,
  EmailRounded,
  LockOutlined,
  LogoutRounded,
  PersonRounded,
} from '@mui/icons-material';

import { useAuth } from '../../hooks/useAuth';
import { publicApi } from '../../api/axiosInstance';
import { authCookies } from '../../lib/authCookies';

const DashboardPage = () => {
  const { t } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate: logout, isPending } = useMutation({
    mutationFn: async () => {
      const refreshToken = authCookies.getRefreshToken();

      if (refreshToken) {
        await publicApi.post('/auth/logout', {
          refreshToken,
        });
      }
    },
    onSettled: () => {
      authCookies.clearSession();
      queryClient.clear();
      navigate('/login', { replace: true });
    },
  });

  const fullName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(' ');

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        px: { xs: 2, sm: 4 },
        py: { xs: 4, md: 6 },
      }}
    >
      <Box sx={{ maxWidth: 1050, mx: 'auto' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
            mb: 4,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <Avatar
              sx={{
                bgcolor: 'primary.main',
                width: 48,
                height: 48,
                borderRadius: 2,
              }}
            >
              <DashboardRounded />
            </Avatar>

            <Box>
              <Typography variant="h5" fontWeight={800}>
                CareFlow
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                {t('title')}
              </Typography>
            </Box>
          </Box>

          <Button
            variant="outlined"
            color="error"
            startIcon={<LogoutRounded />}
            onClick={() => logout()}
            disabled={isPending}
          >
            {tCommon('logout')}
          </Button>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 4,
            border: 1,
            borderColor: 'divider',
            mb: 3,
            background:
              'linear-gradient(135deg, rgba(13,148,136,0.08), rgba(59,130,246,0.05))',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
            }}
          >
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{ letterSpacing: '-0.5px' }}
            >
              {t('welcome')}, {user?.firstName}!
            </Typography>

            <Typography color="text.secondary">
              {t('authenticated')}
            </Typography>

            <Box sx={{ pt: 1 }}>
              <Chip
                icon={<AdminPanelSettingsRounded />}
                label={user?.role}
                color="primary"
                variant="outlined"
              />
            </Box>
          </Box>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 4,
            border: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            {t('profile')}
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 3,
            }}
          >
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 1,
                }}
              >
                <PersonRounded
                  sx={{
                    fontSize: 19,
                    color: 'text.secondary',
                  }}
                />

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {t('name')}
                </Typography>
              </Box>

              <Typography fontWeight={600}>
                {fullName}
              </Typography>
            </Box>

            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 1,
                }}
              >
                <EmailRounded
                  sx={{
                    fontSize: 19,
                    color: 'text.secondary',
                  }}
                />

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {t('email')}
                </Typography>
              </Box>

              <Typography fontWeight={600}>
                {user?.email}
              </Typography>
            </Box>

            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 1,
                }}
              >
                <AdminPanelSettingsRounded
                  sx={{
                    fontSize: 19,
                    color: 'text.secondary',
                  }}
                />

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {t('role')}
                </Typography>
              </Box>

              <Typography fontWeight={600}>
                {user?.role}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box
            component={RouterLink}
            to="/change-password"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1.2,
              border: 1,
              borderColor: 'primary.main',
              borderRadius: 2,
              color: 'primary.main',
              fontSize: 14,
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          >
            <LockOutlined fontSize="small" />
            {t('changePassword')}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default DashboardPage;
