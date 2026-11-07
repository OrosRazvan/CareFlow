
import { useTranslation } from 'react-i18next';
import {
  Box,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  PeopleOutlineRounded,
  RefreshRounded,
  SearchRounded,
} from '@mui/icons-material';

export type PatientStatusFilter = 'all' | 'active' | 'inactive';

interface PatientsToolbarProps {
  totalCount: number;
  search: string;
  status: PatientStatusFilter;
  isFetching: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: PatientStatusFilter) => void;
  onRefresh: () => void;
}

export const PatientsToolbar = ({
  totalCount,
  search,
  status,
  isFetching,
  onSearchChange,
  onStatusChange,
  onRefresh,
}: PatientsToolbarProps) => {
  const { t } = useTranslation('patients');

  return (
    <Box
      sx={{
        px: { xs: 2, md: 3 },
        py: 2.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        flexWrap: 'wrap',
      }}
    >
      <Stack sx={{ direction: "row", spacing: 1.5, alignItems: "center" }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            bgcolor: 'action.selected',
            color: 'primary.main',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <PeopleOutlineRounded />
        </Box>

        <Box>
          <Typography sx={{ fontWeight: 700 }}>
            {t('list.title')}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            {t('list.count', { count: totalCount })}
          </Typography>
        </Box>
      </Stack>

      <Stack
        sx={{
            flexDirection: { xs: 'column', sm: 'row' },
            spacing: 1.5,
            alignItems: { xs: 'stretch', sm: 'center' },
            width: { xs: '100%', md: 'auto' },
        }}
        >
        <TextField
          size="small"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t('filters.search')}
          sx={{ minWidth: { sm: 250 } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />

        <Select
          size="small"
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value as PatientStatusFilter)
          }
          sx={{ minWidth: 145 }}
        >
          <MenuItem value="all">{t('filters.all')}</MenuItem>
          <MenuItem value="active">{t('status.active')}</MenuItem>
          <MenuItem value="inactive">{t('status.inactive')}</MenuItem>
        </Select>

        <Tooltip title={t('actions.refresh')}>
          <span>
            <IconButton
              disabled={isFetching}
              onClick={onRefresh}
            >
              <RefreshRounded />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
    </Box>
  );
};
