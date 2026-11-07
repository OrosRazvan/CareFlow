
import { useTranslation } from 'react-i18next';
import { AddRounded } from '@mui/icons-material';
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

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
        mb: 3,
      }}
    >
      <Box>
        <Typography
          sx={{
            fontSize: { xs: 27, md: 32 },
            fontWeight: 750,
            letterSpacing: '-0.04em',
            color: 'text.primary',
          }}
        >
          {t('title')}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.75 }}
        >
          {t('subtitle')}
        </Typography>
      </Box>

      {canManage && (
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={onAdd}
        >
          {t('actions.add')}
        </Button>
      )}
    </Box>
  );
};
