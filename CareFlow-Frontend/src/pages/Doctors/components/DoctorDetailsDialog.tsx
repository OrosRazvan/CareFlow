
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import type { Doctor } from '../types/doctorTypes';

interface DoctorDetailsDialogProps {
  doctor: Doctor | null;
  onClose: () => void;
}

export const DoctorDetailsDialog = ({
  doctor,
  onClose,
}: DoctorDetailsDialogProps) => {
  const { t } = useTranslation('doctors');
  const theme = useTheme();

  if (!doctor) return null;

  const details = [
    [t('fields.email'), doctor.email],
    [t('fields.phoneNumber'), doctor.phoneNumber],
    [t('fields.licenseNumber'), doctor.licenseNumber],
    [t('fields.specialization'), doctor.specializationName],
    [t('fields.userId'), doctor.userId],
    [t('appointments'), doctor.appointmentsCount],
    [t('records'), doctor.medicalRecordsCount],
  ] as const;

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: { borderRadius: 3 },
        },
      }}
    >
      <DialogContent sx={{ p: 3 }}>
        <Stack
          sx={{
            alignItems: 'center',
            gap: 1,
            py: 2,
          }}
        >
          <Avatar
            sx={{
              width: 76,
              height: 76,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main',
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {doctor.firstName.charAt(0)}
            {doctor.lastName.charAt(0)}
          </Avatar>

          <Typography
            sx={{
              fontSize: 22,
              fontWeight: 750,
              textAlign: 'center',
            }}
          >
            {doctor.firstName} {doctor.lastName}
          </Typography>

          <Typography sx={{ color: 'text.secondary' }}>
            {doctor.specializationName}
          </Typography>

          <Chip
            label={t(doctor.isActive ? 'active' : 'inactive')}
            size="small"
            color={doctor.isActive ? 'success' : 'default'}
          />
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Stack sx={{ gap: 2 }}>
          {details.map(([label, value]) => (
            <Stack
              key={label}
              sx={{
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                gap: 0.5,
              }}
            >
              <Typography
                sx={{
                  fontSize: 12.5,
                  color: 'text.secondary',
                }}
              >
                {label}
              </Typography>

              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  overflowWrap: 'anywhere',
                }}
              >
                {value ?? '—'}
              </Typography>
            </Stack>
          ))}

          {doctor.biography && (
            <Box>
              <Divider sx={{ my: 1 }} />
              <Typography
                sx={{
                  fontSize: 12.5,
                  color: 'text.secondary',
                  mb: 1,
                }}
              >
                {t('fields.biography')}
              </Typography>

              <Typography
                sx={{
                  fontSize: 13,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {doctor.biography}
              </Typography>
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose}>{t('close')}</Button>
      </DialogActions>
    </Dialog>
  );
};
