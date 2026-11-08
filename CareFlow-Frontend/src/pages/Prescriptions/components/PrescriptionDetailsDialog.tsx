
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';

import { usePrescriptionDetails } from '../hooks/usePrescriptions';

interface PrescriptionDetailsDialogProps {
  id: string | null;
  onClose: () => void;
}

export const PrescriptionDetailsDialog = ({
  id,
  onClose,
}: PrescriptionDetailsDialogProps) => {
  const { t, i18n } = useTranslation('prescriptions');
  const { data, isPending, isError } =
    usePrescriptionDetails(id);

  const formatDate = (value: string) =>
    new Date(value).toLocaleString(
      i18n.language.startsWith('ro') ? 'ro-RO' : 'en-US',
      {
        dateStyle: 'medium',
        timeStyle: 'short',
      },
    );

  const fields = data
    ? [
        {
          label: t('details.patient'),
          value: data.patientName,
        },
        {
          label: t('details.doctor'),
          value: data.doctorName,
        },
        {
          label: t('details.consultationDate'),
          value: formatDate(data.consultationDate),
        },
        {
          label: t('details.diagnosis'),
          value: data.diagnosis,
        },
        {
          label: t('form.medicationName'),
          value: data.medicationName,
        },
        {
          label: t('form.dosage'),
          value: data.dosage,
        },
        {
          label: t('form.frequency'),
          value: data.frequency,
        },
        {
          label: t('form.durationDays'),
          value:
            data.durationDays === null
              ? t('table.notSpecified')
              : t('table.days', {
                  count: data.durationDays,
                }),
        },
        {
          label: t('form.instructions'),
          value:
            data.instructions ||
            t('table.notSpecified'),
        },
        {
          label: t('details.createdAt'),
          value: formatDate(data.createdAt),
        },
      ]
    : [];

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
      <DialogTitle
        sx={{
          px: 3,
          pt: 3,
          fontWeight: 750,
        }}
      >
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
            <CircularProgress size={30} />
          </Box>
        )}

        {isError && (
          <Alert severity="error">
            {t('errors.details')}
          </Alert>
        )}

        {data && (
          <Stack sx={{ display: 'flex' }}>
            {fields.map((field, index) => (
              <Box key={field.label}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: '145px minmax(0, 1fr)',
                    },
                    gap: 1,
                    py: 1.75,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 650,
                      color: 'text.secondary',
                    }}
                  >
                    {field.label}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 500,
                      overflowWrap: 'anywhere',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {field.value}
                  </Typography>
                </Box>

                {index < fields.length - 1 && (
                  <Divider />
                )}
              </Box>
            ))}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            textTransform: 'none',
            borderRadius: 2,
          }}
        >
          {t('actions.close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
