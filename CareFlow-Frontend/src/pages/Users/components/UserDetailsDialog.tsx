import { useTranslation } from 'react-i18next';
import {
  Alert,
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

import { useUserDetails } from '../hooks/useUsers';

interface UserDetailsDialogProps {
  id: string | null;
  onClose: () => void;
}

export const UserDetailsDialog = ({
  id,
  onClose,
}: UserDetailsDialogProps) => {
  const { t, i18n } = useTranslation('users');
  const { data, isPending, isError } = useUserDetails(id);

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(
      i18n.resolvedLanguage === 'ro' ? 'ro-RO' : 'en-US',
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
        paper: { sx: { borderRadius: 3 } },
      }}
    >
      <DialogTitle sx={{ px: 3, pt: 3, fontWeight: 750 }}>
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
          <Alert severity="error">{t('errors.load')}</Alert>
        )}

        {data && (
          <Stack sx={{ display: 'flex', gap: 2.5 }}>
            <Box>
              <Typography
                sx={{
                  fontSize: 23,
                  fontWeight: 750,
                  mb: 1,
                }}
              >
                {data.firstName} {data.lastName}
              </Typography>

              <Stack
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  gap: 1,
                }}
              >
                <Chip
                  size="small"
                  label={t(`roles.${data.role}`)}
                  variant="outlined"
                  color={
                    data.role === 'Admin'
                      ? 'primary'
                      : 'default'
                  }
                />
                <Chip
                  size="small"
                  label={t(
                    data.isActive
                      ? 'status.active'
                      : 'status.inactive',
                  )}
                  color={
                    data.isActive
                      ? 'success'
                      : 'default'
                  }
                  variant="outlined"
                />
              </Stack>
            </Box>

            <Divider />

            {[
              [t('form.email'), data.email],
              [t('details.createdAt'), formatDate(data.createdAt)],
              [
                t('details.updatedAt'),
                data.updatedAt
                  ? formatDate(data.updatedAt)
                  : '—',
              ],
            ].map(([label, value]) => (
              <Box key={label}>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontSize: 12,
                    mb: 0.5,
                  }}
                >
                  {label}
                </Typography>
                <Typography sx={{ fontSize: 13.5 }}>
                  {value}
                </Typography>
              </Box>
            ))}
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