
import {
  AddOutlined,
  RefreshOutlined,
  SearchOutlined,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
} from '@mui/material';

interface PrescriptionsToolbarProps {
  search: string;
  loading: boolean;
  canCreate: boolean;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  onAdd: () => void;
}

export const PrescriptionsToolbar = ({
  search,
  loading,
  canCreate,
  onSearchChange,
  onRefresh,
  onAdd,
}: PrescriptionsToolbarProps) => {
  const { t } = useTranslation('prescriptions');

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: { xs: 'stretch', sm: 'center' },
        flexDirection: { xs: 'column', sm: 'row' },
        gap: 1.5,
      }}
    >
      <TextField
        size="small"
        value={search}
        onChange={(event) =>
          onSearchChange(event.target.value)
        }
        placeholder={t('toolbar.search')}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined
                  sx={{
                    fontSize: 20,
                    color: 'text.secondary',
                  }}
                />
              </InputAdornment>
            ),
          },
          htmlInput: {
            maxLength: 100,
          },
        }}
        sx={{
          flex: 1,
          minWidth: 0,
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
          },
        }}
      />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Tooltip title={t('actions.refresh')}>
          <span>
            <IconButton
              onClick={onRefresh}
              disabled={loading}
              sx={{
                width: 40,
                height: 40,
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
              }}
            >
              <RefreshOutlined
                sx={{
                  fontSize: 20,
                  animation: loading
                    ? 'prescription-spin 1s linear infinite'
                    : 'none',
                  '@keyframes prescription-spin': {
                    from: { transform: 'rotate(0deg)' },
                    to: { transform: 'rotate(360deg)' },
                  },
                }}
              />
            </IconButton>
          </span>
        </Tooltip>

        {canCreate && (
          <Button
            variant="contained"
            startIcon={<AddOutlined />}
            onClick={onAdd}
            sx={{
              minHeight: 40,
              borderRadius: 2,
              px: 2,
              textTransform: 'none',
              fontWeight: 650,
              boxShadow: 'none',
            }}
          >
            {t('actions.add')}
          </Button>
        )}
      </Box>
    </Box>
  );
};
