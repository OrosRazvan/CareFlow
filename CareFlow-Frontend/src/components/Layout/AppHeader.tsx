
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Select,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  DarkModeOutlined,
  LanguageRounded,
  LightModeOutlined,
  LogoutRounded,
  MenuRounded,
  LockOutlined,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../../hooks/useAuth';
import { authCookies } from '../../lib/authCookies';
import { publicApi } from '../../api/axiosInstance';
import { appNavigation } from './appNavigation';
import { useAppTheme } from '../../hooks/useAppTheme';

interface AppHeaderProps {
  onMenuClick: () => void;
}

export const AppHeader = ({ onMenuClick }: AppHeaderProps) => {
  const { t, i18n } = useTranslation('dashboard');
  const { user } = useAuth();
  const { mode, toggleTheme } = useAppTheme();

  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(
    null,
  );
  const [loggingOut, setLoggingOut] = useState(false);

  const fullName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(' ');

  const initials = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .map((value) => value?.charAt(0).toUpperCase())
    .join('');

  const currentSection = appNavigation.find(
    (item) =>
      location.pathname === item.path ||
      (item.path !== '/' &&
        location.pathname.startsWith(`${item.path}/`)),
  );

  const pageTitle = currentSection
    ? t(`navigation.${currentSection.key}`)
    : t('title');

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setAnchorEl(null);

    const refreshToken = authCookies.getRefreshToken();

    authCookies.clearSession();
    queryClient.clear();

    navigate('/login', { replace: true });

    if (refreshToken) {
      try {
        await publicApi.post('/auth/logout', {
          refreshToken,
        });
      } catch {
        return;
      }
    }
  };

  return (
    <Box
      component="header"
      sx={{
        height: 72,
        flexShrink: 0,
        px: { xs: 2, sm: 3.5 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          minWidth: 0,
        }}
      >
        <IconButton
          onClick={onMenuClick}
          sx={{
            display: { xs: 'flex', md: 'none' },
          }}
          aria-label={t('header.openMenu')}
        >
          <MenuRounded />
        </IconButton>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 700,
              color: 'text.primary',
            }}
          >
            {pageTitle}
          </Typography>

          <Typography
            sx={{
              fontSize: 11.5,
              color: 'text.secondary',
            }}
          >
            {user?.role ? t(`roles.${user.role}`) : ''}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 0.75, sm: 1.5 },
          flexShrink: 0,
        }}
      >
        <Select
          size="small"
          value={
            i18n.resolvedLanguage === 'ro' ? 'ro' : 'en'
          }
          onChange={(event) => {
            void i18n.changeLanguage(event.target.value);
          }}
          startAdornment={
            <LanguageRounded
              sx={{
                fontSize: 17,
                color: 'text.secondary',
                mr: 0.5,
              }}
            />
          }
          sx={{
            height: 36,
            fontSize: 12,
            borderRadius: 2,
            '& .MuiSelect-select': {
              py: 0.75,
            },
          }}
        >
          <MenuItem value="en">English</MenuItem>
          <MenuItem value="ro">Română</MenuItem>
        </Select>

        <Tooltip
          title={
            mode === 'light'
              ? 'Switch to dark mode'
              : 'Switch to light mode'
          }
          arrow
        >
          <IconButton
            onClick={toggleTheme}
            aria-label={
              mode === 'light'
                ? 'Switch to dark mode'
                : 'Switch to light mode'
            }
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              border: 1,
              borderColor: 'divider',
              color: 'text.secondary',
              bgcolor: 'background.paper',
              transition:
                'background-color 180ms ease, color 180ms ease',
              '&:hover': {
                bgcolor: 'action.hover',
                color: 'primary.main',
              },
            }}
          >
            {mode === 'light' ? (
              <DarkModeOutlined sx={{ fontSize: 20 }} />
            ) : (
              <LightModeOutlined sx={{ fontSize: 20 }} />
            )}
          </IconButton>
        </Tooltip>

        <Box
          component="button"
          type="button"
          onClick={(event) =>
            setAnchorEl(event.currentTarget)
          }
          aria-label={fullName}
          aria-haspopup="menu"
          aria-expanded={Boolean(anchorEl)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.2,
            cursor: 'pointer',
            borderRadius: 2,
            p: 0.5,
            border: 0,
            bgcolor: 'transparent',
            fontFamily: 'inherit',
            color: 'text.primary',
            '&:hover': {
              bgcolor: 'action.hover',
            },
          }}
        >
          <Avatar
            sx={{
              width: 35,
              height: 35,
              bgcolor: 'action.selected',
              color: 'primary.main',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>

          <Typography
            sx={{
              display: { xs: 'none', sm: 'block' },
              fontSize: 12.5,
              fontWeight: 600,
              color: 'text.primary',
            }}
          >
            {fullName}
          </Typography>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          slotProps={{
            paper: {
              sx: {
                minWidth: 210,
                mt: 1,
                borderRadius: 3,
              },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.2 }}>
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              {fullName}
            </Typography>

            <Typography
              sx={{
                fontSize: 11,
                color: 'text.secondary',
                overflowWrap: 'anywhere',
              }}
            >
              {user?.email}
            </Typography>
          </Box>

          <MenuItem
            onClick={() => {
              setAnchorEl(null);
              navigate('/change-password');
            }}
            sx={{
              gap: 1.5,
              fontSize: 12.5,
            }}
          >
            <LockOutlined fontSize="small" />
            {t('header.changePassword')}
          </MenuItem>

          <MenuItem
            disabled={loggingOut}
            onClick={() => void handleLogout()}
            sx={{
              gap: 1.5,
              fontSize: 12.5,
              color: 'error.main',
            }}
          >
            <LogoutRounded fontSize="small" />
            {t('header.logout')}
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};
