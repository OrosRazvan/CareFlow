import { useState } from 'react';
import {
  MedicationOutlined,
  RefreshOutlined,
} from '@mui/icons-material';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import {
  usePatientPrescriptionsReport,
  useReportPatients,
} from '../hooks/useReports';
import type { ReportPatientOption } from '../types/reportTypes';

export const PatientPrescriptionsReport = () => {
  const { t, i18n } = useTranslation('reports');

  const [patient, setPatient] =
    useState<ReportPatientOption | null>(null);
  const [search, setSearch] = useState('');

  const patientsQuery = useReportPatients(1, search);
  const prescriptionsQuery = usePatientPrescriptionsReport(
    patient?.id ?? '',
  );

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(
      i18n.language.startsWith('ro') ? 'ro-RO' : 'en-US',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      },
    );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Paper
        variant="outlined"
        sx={{
          p: 2.5,
          borderRadius: 3,
          borderColor: 'divider',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2,
          }}
        >
          <Autocomplete
            options={patientsQuery.data?.items ?? []}
            value={patient}
            inputValue={search}
            onInputChange={(_, value) => setSearch(value)}
            onChange={(_, value) => setPatient(value)}
            isOptionEqualToValue={(option, value) =>
              option.id === value.id
            }
            getOptionLabel={(option) =>
              `${option.firstName} ${option.lastName}`
            }
            loading={patientsQuery.isFetching}
            sx={{ flex: 1 }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label={t('filters.patient')}
                placeholder={t('filters.selectPatient')}
              />
            )}
          />

          <Button
            variant="outlined"
            startIcon={<RefreshOutlined />}
            disabled={!patient || prescriptionsQuery.isFetching}
            onClick={() =>
              void prescriptionsQuery.refetch()
            }
            sx={{
              minHeight: 40,
              borderRadius: 2,
              textTransform: 'none',
            }}
          >
            {t('actions.refresh')}
          </Button>
        </Box>
      </Paper>

      {!patient ? (
        <Alert severity="info">
          {t('messages.selectPatient')}
        </Alert>
      ) : prescriptionsQuery.isPending ? (
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            py: 8,
          }}
        >
          <CircularProgress />
        </Box>
      ) : prescriptionsQuery.isError ? (
        <Alert severity="error">
          {t('errors.patientPrescriptions')}
        </Alert>
      ) : (
        <Paper
          variant="outlined"
          sx={{
            overflow: 'hidden',
            borderRadius: 3,
            borderColor: 'divider',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              p: 2.5,
            }}
          >
            <MedicationOutlined color="primary" />

            <Box>
              <Typography
                sx={{
                  fontSize: 16,
                  fontWeight: 750,
                }}
              >
                {t('prescriptions.title')}
              </Typography>

              <Typography
                sx={{
                  fontSize: 12,
                  color: 'text.secondary',
                }}
              >
                {t('prescriptions.count', {
                  count: prescriptionsQuery.data?.length ?? 0,
                })}
              </Typography>
            </Box>
          </Box>

          <TableContainer>
            <Table sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  {[
                    'medication',
                    'dosage',
                    'frequency',
                    'duration',
                    'doctor',
                    'consultationDate',
                    'instructions',
                  ].map((key) => (
                    <TableCell
                      key={key}
                      sx={{
                        fontSize: 11,
                        fontWeight: 750,
                        color: 'text.secondary',
                      }}
                    >
                      {t(`prescriptions.${key}`)}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {prescriptionsQuery.data?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography
                        sx={{
                          py: 5,
                          fontSize: 13,
                          color: 'text.secondary',
                        }}
                      >
                        {t('prescriptions.empty')}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  prescriptionsQuery.data?.map((item) => (
                    <TableRow key={item.prescriptionId} hover>
                      <TableCell
                        sx={{
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        {item.medicationName}
                      </TableCell>

                      <TableCell sx={{ fontSize: 12 }}>
                        {item.dosage}
                      </TableCell>

                      <TableCell sx={{ fontSize: 12 }}>
                        {item.frequency}
                      </TableCell>

                      <TableCell sx={{ fontSize: 12 }}>
                        {item.durationDays === null
                          ? t('common.notSpecified')
                          : t('common.days', {
                              count: item.durationDays,
                            })}
                      </TableCell>

                      <TableCell sx={{ fontSize: 12 }}>
                        {item.doctorName}
                      </TableCell>

                      <TableCell sx={{ fontSize: 12 }}>
                        {formatDate(item.consultationDate)}
                      </TableCell>

                      <TableCell
                        sx={{
                          fontSize: 12,
                          maxWidth: 240,
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {item.instructions ||
                          t('common.notSpecified')}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Box>
  );
};