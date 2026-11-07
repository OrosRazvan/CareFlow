import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';

import { useSpecialization } from '../hooks/useSpecializations';

interface SpecializationDetailsDialogProps {
  id: string | null;
  onClose: () => void;
}

export const SpecializationDetailsDialog = ({
  id,
  onClose,
}: SpecializationDetailsDialogProps) => {
  const { t, i18n } = useTranslation('specializations');
  const { data, isPending, isError } =
    useSpecialization(id);

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(
      i18n.resolvedLanguage === 'ro'
        ? 'ro-RO'
        : 'en-US',
      {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      },
    );

  return (
    <Dialog
      open={Boolean(id)}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: { borderRadius: 3 },
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 750, px: 3, pt: 3 }}>
        {t('details.title')}
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        {isPending && (
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              py: 6,
            }}
          >
            <CircularProgress />
          </Box>
        )}

        {isError && (
          <Typography color="error">
            {t('errors.load')}
          </Typography>
        )}

        {data && (
          <Stack sx={{ display: 'flex', gap: 2.5 }}>
            <Box>
              <Typography
                sx={{
                  fontSize: 23,
                  fontWeight: 750,
                  color: 'text.primary',
                  mb: 1,
                }}
              >
                {data.name}
              </Typography>

              <Chip
                size="small"
                variant="outlined"
                color={data.isActive ? 'success' : 'default'}
                label={t(
                  data.isActive
                    ? 'status.active'
                    : 'status.inactive',
                )}
              />
            </Box>

            <Divider />

            <Box>
              <Typography
                sx={{
                  color: 'text.secondary',
                  fontSize: 12,
                  mb: 0.75,
                }}
              >
                {t('table.description')}
              </Typography>

              <Typography
                sx={{
                  fontSize: 13.5,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {data.description || '—'}
              </Typography>
            </Box>

            <Stack
              sx={{
                display: 'flex',
                flexDirection: {
                  xs: 'column',
                  sm: 'row',
                },
                gap: 3,
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontSize: 12,
                  }}
                >
                  {t('table.doctors')}
                </Typography>
                <Typography sx={{ fontWeight: 700, mt: 0.5 }}>
                  {data.doctorsCount}
                </Typography>
              </Box>

              <Box sx={{ flex: 1 }}>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontSize: 12,
                  }}
                >
                  {t('details.createdAt')}
                </Typography>
                <Typography sx={{ mt: 0.5 }}>
                  {formatDate(data.createdAt)}
                </Typography>
              </Box>
            </Stack>

            {data.updatedAt && (
              <Box>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontSize: 12,
                  }}
                >
                  {t('details.updatedAt')}
                </Typography>
                <Typography sx={{ mt: 0.5 }}>
                  {formatDate(data.updatedAt)}
                </Typography>
              </Box>
            )}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose}>
          {t('actions.close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};