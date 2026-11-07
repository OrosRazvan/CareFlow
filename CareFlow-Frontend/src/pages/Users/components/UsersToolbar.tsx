import { useTranslation } from 'react-i18next';
import {
  AddRounded,
  RefreshRounded,
  SearchRounded,
} from '@mui/icons-material';
import {
  Button,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';

interface UsersToolbarProps {
  search: string;
  role: string;
  status: string;
  loading: boolean;
  onSearchChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onRefresh: () => void;
  onAdd: () => void;
}

export const UsersToolbar = ({
  search,
  role,
  status,
  loading,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onRefresh,
  onAdd,
}: UsersToolbarProps) => {
  const { t } = useTranslation('users');

  return (
    <Stack
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' },
        flexWrap: 'wrap',
        gap: 1.5,
        width: '100%',
      }}
    >
      <TextField
        size="small"
        value={search}
        onChange={(event) =>
          onSearchChange(event.target.value)
        }
        placeholder={t('search')}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          flex: { xs: '1 1 100%', sm: '1 1 240px' },
          minWidth: 0,
        }}
      />

      <TextField
        select
        size="small"
        value={role}
        onChange={(event) =>
          onRoleChange(event.target.value)
        }
        sx={{
          flex: { xs: '1 1 100%', sm: '0 0 150px' },
          minWidth: 0,
        }}
      >
        <MenuItem value="all">
          {t('filters.allRoles')}
        </MenuItem>
        <MenuItem value="1">{t('roles.Admin')}</MenuItem>
        <MenuItem value="2">{t('roles.Doctor')}</MenuItem>
        <MenuItem value="3">{t('roles.Receptionist')}</MenuItem>
      </TextField>

      <TextField
        select
        size="small"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value)
        }
        sx={{
          flex: { xs: '1 1 100%', sm: '0 0 145px' },
          minWidth: 0,
        }}
      >
        <MenuItem value="all">
          {t('filters.allStatuses')}
        </MenuItem>
        <MenuItem value="active">
          {t('status.active')}
        </MenuItem>
        <MenuItem value="inactive">
          {t('status.inactive')}
        </MenuItem>
      </TextField>

      <Button
        variant="outlined"
        startIcon={<RefreshRounded />}
        disabled={loading}
        onClick={onRefresh}
        sx={{
          height: 40,
          minWidth: 115,
          flexShrink: 0,
          whiteSpace: 'nowrap',
        }}
      >
        {t('refresh')}
      </Button>

      <Button
        variant="contained"
        startIcon={<AddRounded />}
        onClick={onAdd}
        sx={{
          height: 40,
          minWidth: 130,
          flexShrink: 0,
          whiteSpace: 'nowrap',
        }}
      >
        {t('actions.add')}
      </Button>
    </Stack>
  );
};