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

interface SpecializationsToolbarProps {
  search: string;
  status: string;
  canManage: boolean;
  loading: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onRefresh: () => void;
  onAdd: () => void;
}

export const SpecializationsToolbar = ({
  search,
  status,
  canManage,
  loading,
  onSearchChange,
  onStatusChange,
  onRefresh,
  onAdd,
}: SpecializationsToolbarProps) => {
  const { t } = useTranslation('specializations');

  return (
    <Stack
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        gap: 1.5,
        alignItems: { xs: 'stretch', sm: 'center' },
        flexWrap: 'wrap',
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
          flex: { xs: '1 1 100%', sm: '1 1 260px' },
          maxWidth: { sm: 360 },
        }}
      />

      <TextField
        select
        size="small"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value)
        }
        sx={{
          width: { xs: '100%', sm: 165 },
        }}
      >
        <MenuItem value="all">
          {t('filters.all')}
        </MenuItem>
        <MenuItem value="active">
          {t('filters.active')}
        </MenuItem>
        <MenuItem value="inactive">
          {t('filters.inactive')}
        </MenuItem>
      </TextField>

      <Button
        variant="outlined"
        disabled={loading}
        onClick={onRefresh}
        startIcon={<RefreshRounded />}
        sx={{
          minHeight: 40,
        }}
      >
        {t('refresh')}
      </Button>

      {canManage && (
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={onAdd}
          sx={{
            minHeight: 40,
            ml: { sm: 'auto' },
          }}
        >
          {t('add')}
        </Button>
      )}
    </Stack>
  );
};