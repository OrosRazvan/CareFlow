
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import {
  LanguageRounded,
  LogoutRounded,
  MenuRounded,
  LockOutlined,
} from '@mui/icons-material';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../../../hooks/useAuth';
import { authCookies } from '../../../lib/authCookies';
import { publicApi } from '../../../api/axiosInstance';

interface DashboardHeaderProps {
  onMenuClick: () => void;
}

export const DashboardHeader = ({
  onMenuClick,
}: DashboardHeaderProps) => {
  const { t, i18n } = useTranslation('dashboard');
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const fullName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(' ');

  const initials = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .map((value) => value?.charAt(0).toUpperCase())
    .join('');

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
      sx={{
        height: 72,
        px: { xs: 2, sm: 3.5 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        bgcolor: '#FFFFFF',
        borderBottom: '1px solid #E8EEEC',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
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

        <Box>
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 700,
              color: '#172D35',
            }}
          >
            {t('title')}
          </Typography>

          <Typography
            sx={{
              fontSize: 11.5,
              color: '#91A0A3',
            }}
          >
            {user?.role
              ? t(`roles.${user.role}`)
              : ''}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 1, sm: 2 },
        }}
      >
        <Select
          size="small"
          value={
            i18n.resolvedLanguage === 'ro'
              ? 'ro'
              : 'en'
          }
          onChange={(event) => {
            void i18n.changeLanguage(
              event.target.value,
            );
          }}
          startAdornment={
            <LanguageRounded
              sx={{
                fontSize: 17,
                color: '#829497',
                mr: 0.5,
              }}
            />
          }
          sx={{
            height: 36,
            fontSize: 12,
            borderRadius: '9px',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: '#E2E9E7',
            },
          }}
        >
          <MenuItem value="en">
            English
          </MenuItem>

          <MenuItem value="ro">
            Română
          </MenuItem>
        </Select>

        <Box
          component="button"
          type="button"
          onClick={(event) => {
            setAnchorEl(event.currentTarget);
          }}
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
            '&:hover': {
              bgcolor: '#F4F7F6',
            },
          }}
        >
          <Avatar
            sx={{
              width: 35,
              height: 35,
              bgcolor: '#E3F0ED',
              color: '#176B70',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>

          <Typography
            sx={{
              display: {
                xs: 'none',
                sm: 'block',
              },
              fontSize: 12.5,
              fontWeight: 600,
              color: '#344B52',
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
                borderRadius: '12px',
                boxShadow:
                  '0 12px 36px rgba(20,45,50,0.1)',
              },
            },
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1.2,
            }}
          >
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 700,
                color: '#203A42',
              }}
            >
              {fullName}
            </Typography>

            <Typography
              sx={{
                fontSize: 11,
                color: '#89989C',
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
              color: '#344B52',
            }}
          >
            <LockOutlined fontSize="small" />
            {t('header.changePassword')}
          </MenuItem>

          <MenuItem
            disabled={loggingOut}
            onClick={() => {
              void handleLogout();
            }}
            sx={{
              gap: 1.5,
              fontSize: 12.5,
              color: '#B14C4C',
              '&:hover': {
                bgcolor: '#FFF4F3',
              },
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
