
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
import { useTranslation } from 'react-i18next';

import { useMedicalRecord } from '../hooks/useMedicalRecords';

interface MedicalRecordDetailsDialogProps {
  id: string;
  onClose: () => void;
}

export const MedicalRecordDetailsDialog = ({
  id,
  onClose,
}: MedicalRecordDetailsDialogProps) => {
  const { t, i18n } = useTranslation('medicalRecords');
  const { data, isPending, isError } = useMedicalRecord(id);

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(
      i18n.language.startsWith('ro') ? 'ro-RO' : 'en-GB',
      {
        dateStyle: 'medium',
        timeStyle: 'short',
      },
    ).format(new Date(value));

  const sections = data
    ? [
        { key: 'symptoms', value: data.symptoms },
        { key: 'diagnosis', value: data.diagnosis },
        { key: 'treatment', value: data.treatment },
        { key: 'recommendations', value: data.recommendations },
        { key: 'notes', value: data.notes },
      ]
    : [];

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        paper: { sx: { borderRadius: 3 } },
      }}
    >
      <DialogTitle sx={{ px: 3, pt: 3, fontWeight: 750 }}>
        {t('details.title')}
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        {isPending ? (
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              py: 8,
            }}
          >
            <CircularProgress />
          </Box>
        ) : isError || !data ? (
          <Alert severity="error">
            {t('errors.details')}
          </Alert>
        ) : (
          <Stack sx={{ display: 'flex', gap: 2.5, pt: 1 }}>
            <Box
              sx={{
                p: 2.5,
                bgcolor: 'action.hover',
                borderRadius: 2,
              }}
            >
              <Stack
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                  },
                  gap: 2,
                }}
              >
                {[
                  ['patient', data.patientName],
                  ['doctor', data.doctorName],
                  ['date', formatDate(data.consultationDate)],
                  [
                    'prescriptions',
                    String(data.prescriptionsCount),
                  ],
                ].map(([key, value]) => (
                  <Box key={key}>
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: 'text.secondary',
                        mb: 0.5,
                      }}
                    >
                      {t(`details.${key}`)}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 650,
                      }}
                    >
                      {value}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            {sections.map(({ key, value }) => (
              <Box key={key}>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 750,
                    mb: 1,
                  }}
                >
                  {t(`form.${key}`)}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 13,
                    color: 'text.secondary',
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {value || '—'}
                </Typography>

                <Divider sx={{ mt: 2.5 }} />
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
