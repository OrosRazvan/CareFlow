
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
import { useTranslation } from 'react-i18next';

import {
  appointmentStatusNames,
} from '../types/appointmentTypes';

interface AppointmentsToolbarProps {
  search: string;
  status: string;
  from: string;
  to: string;
  loading: boolean;
  canManage: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onRefresh: () => void;
  onAdd: () => void;
}

export const AppointmentsToolbar = ({
  search,
  status,
  from,
  to,
  loading,
  canManage,
  onSearchChange,
  onStatusChange,
  onFromChange,
  onToChange,
  onRefresh,
  onAdd,
}: AppointmentsToolbarProps) => {
  const { t } = useTranslation('appointments');

  return (
    <Stack
      sx={{
        display: 'flex',
        flexDirection: {
          xs: 'column',
          lg: 'row',
        },
        alignItems: {
          xs: 'stretch',
          lg: 'center',
        },
        gap: 1.5,
      }}
    >
      <TextField
        size="small"
        placeholder={t('toolbar.search')}
        value={search}
        onChange={(event) =>
          onSearchChange(event.target.value)
        }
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
          flex: 2,
          minWidth: 160,
        }}
      />

      <TextField
        select
        size="small"
        label={t('toolbar.status')}
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value)
        }
        sx={{ flex: 1, minWidth: 145 }}
      >
        <MenuItem value="all">
          {t('toolbar.allStatuses')}
        </MenuItem>

        {([1, 2, 3, 4, 5] as const).map(
          (value) => (
            <MenuItem key={value} value={String(value)}>
              {t(`statuses.${appointmentStatusNames[value]}`)}
            </MenuItem>
          ),
        )}
      </TextField>

      <TextField
        size="small"
        type="date"
        label={t('toolbar.from')}
        value={from}
        onChange={(event) =>
          onFromChange(event.target.value)
        }
        slotProps={{
          inputLabel: { shrink: true },
        }}
        sx={{ flex: 1, minWidth: 145 }}
      />

      <TextField
        size="small"
        type="date"
        label={t('toolbar.to')}
        value={to}
        onChange={(event) =>
          onToChange(event.target.value)
        }
        slotProps={{
          inputLabel: { shrink: true },
        }}
        sx={{ flex: 1, minWidth: 145 }}
      />

      <Button
        variant="outlined"
        startIcon={<RefreshRounded />}
        onClick={onRefresh}
        disabled={loading}
        sx={{
          minHeight: 40,
          flexShrink: 0,
          whiteSpace: 'nowrap',
        }}
      >
        {t('actions.refresh')}
      </Button>

      {canManage && (
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={onAdd}
          sx={{
            minHeight: 40,
            flexShrink: 0,
            whiteSpace: 'nowrap',
          }}
        >
          {t('actions.add')}
        </Button>
      )}
    </Stack>
  );
};
