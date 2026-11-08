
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

interface MedicalRecordsToolbarProps {
  search: string;
  doctorId: string;
  from: string;
  to: string;
  doctors: { id: string; name: string }[];
  canCreate: boolean;
  loading: boolean;
  onSearchChange: (value: string) => void;
  onDoctorChange: (value: string) => void;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onRefresh: () => void;
  onAdd: () => void;
}

export const MedicalRecordsToolbar = ({
  search,
  doctorId,
  from,
  to,
  doctors,
  canCreate,
  loading,
  onSearchChange,
  onDoctorChange,
  onFromChange,
  onToChange,
  onRefresh,
  onAdd,
}: MedicalRecordsToolbarProps) => {
  const { t } = useTranslation('medicalRecords');

  return (
    <Stack
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', lg: 'row' },
        alignItems: { xs: 'stretch', lg: 'center' },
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
                <SearchRounded sx={{ fontSize: 19 }} />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          minWidth: { lg: 220 },
          flex: 2,
        }}
      />

      {doctors.length > 0 && (
        <TextField
          select
          size="small"
          label={t('toolbar.doctor')}
          value={doctorId}
          onChange={(event) =>
            onDoctorChange(event.target.value)
          }
          sx={{ minWidth: 170, flex: 1 }}
        >
          <MenuItem value="">
            {t('toolbar.allDoctors')}
          </MenuItem>
          {doctors.map((doctor) => (
            <MenuItem key={doctor.id} value={doctor.id}>
              {doctor.name}
            </MenuItem>
          ))}
        </TextField>
      )}

      <TextField
        type="date"
        size="small"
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
        type="date"
        size="small"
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
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        {t('actions.refresh')}
      </Button>

      {canCreate && (
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={onAdd}
          sx={{
            minHeight: 40,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {t('actions.add')}
        </Button>
      )}
    </Stack>
  );
};
