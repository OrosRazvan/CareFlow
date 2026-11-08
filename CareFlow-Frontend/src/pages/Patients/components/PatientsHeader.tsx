
import { useTranslation } from 'react-i18next';
import { AddRounded, PeopleOutlined } from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';
import { Box, Button, Typography } from '@mui/material';

interface PatientsHeaderProps {
  canManage: boolean;
  onAdd: () => void;
}

export const PatientsHeader = ({
  canManage,
  onAdd,
}: PatientsHeaderProps) => {
  const { t } = useTranslation('patients');
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
        mb: 3.5,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            width: 52,
            height: 52,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
          }}
        >
          <PeopleOutlined sx={{ fontSize: 26 }} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: { xs: 25, md: 30 },
              fontWeight: 750,
              letterSpacing: '-0.04em',
              color: 'text.primary',
            }}
          >
            {t('title')}
          </Typography>

          <Typography
            sx={{
              mt: 0.5,
              fontSize: 13,
              color: 'text.secondary',
            }}
          >
            {t('subtitle')}
          </Typography>
        </Box>
      </Box>

      {canManage && (
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={onAdd}
          sx={{
            minHeight: 40,
            px: 2,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 650,
            boxShadow: 'none',
          }}
        >
          {t('actions.add')}
        </Button>
      )}
    </Box>
  );
};
