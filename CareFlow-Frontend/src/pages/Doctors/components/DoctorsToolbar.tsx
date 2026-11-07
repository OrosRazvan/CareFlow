
import {
  AddRounded,
  RefreshRounded,
  SearchRounded,
} from '@mui/icons-material';
import {
  Box,
  Button,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import type { SpecializationOption } from '../types/doctorTypes';

interface DoctorsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  specializationId: string;
  onSpecializationChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  specializations: SpecializationOption[];
  canManage: boolean;
  onAdd: () => void;
  onRefresh: () => void;
}

export const DoctorsToolbar = ({
  search,
  onSearchChange,
  specializationId,
  onSpecializationChange,
  status,
  onStatusChange,
  specializations,
  canManage,
  onAdd,
  onRefresh,
}: DoctorsToolbarProps) => {
  const { t } = useTranslation('doctors');

  return (
    <Stack
      sx={{
        flexDirection: { xs: 'column', lg: 'row' },
        alignItems: { xs: 'stretch', lg: 'center' },
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Stack
        sx={{
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 1.5,
          flex: 1,
        }}
      >
        <TextField
          size="small"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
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
          sx={{ maxWidth: { lg: 330 } }}
        />

        <TextField
          select
          size="small"
          value={specializationId}
          onChange={(event) =>
            onSpecializationChange(event.target.value)
          }
          sx={{ minWidth: 190 }}
        >
          <MenuItem value="">{t('allSpecializations')}</MenuItem>
          {specializations.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value)
          }
          sx={{ minWidth: 135 }}
        >
          <MenuItem value="">{t('allStatuses')}</MenuItem>
          <MenuItem value="active">{t('active')}</MenuItem>
          <MenuItem value="inactive">{t('inactive')}</MenuItem>
        </TextField>
      </Stack>

      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          variant="outlined"
          onClick={onRefresh}
          startIcon={<RefreshRounded />}
        >
          {t('refresh')}
        </Button>

        {canManage && (
          <Button
            variant="contained"
            onClick={onAdd}
            startIcon={<AddRounded />}
          >
            {t('addDoctor')}
          </Button>
        )}
      </Box>
    </Stack>
  );
};
