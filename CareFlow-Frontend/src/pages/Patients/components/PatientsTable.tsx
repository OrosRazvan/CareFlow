
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  DeleteOutlineRounded,
  EditOutlined,
  PeopleOutlineRounded,
  VisibilityOutlined,
} from '@mui/icons-material';

import type { Patient } from '../types/patientTypes';

interface PatientsTableProps {
  patients: Patient[];
  totalCount: number;
  page: number;
  pageSize: number;
  isPending: boolean;
  canManage: boolean;
  canDelete: boolean;
  locale: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (id: string) => void;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

export const PatientsTable = ({
  patients,
  totalCount,
  page,
  pageSize,
  isPending,
  canManage,
  canDelete,
  locale,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
}: PatientsTableProps) => {
  const { t } = useTranslation('patients');

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${value}T00:00:00Z`));

  return (
    <>
      <TableContainer>
        <Table sx={{ minWidth: 850 }}>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: 'action.hover',
                '& th': {
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'text.secondary',
                  py: 1.75,
                },
              }}
            >
              <TableCell>{t('columns.patient')}</TableCell>
              <TableCell>{t('fields.dateOfBirth')}</TableCell>
              <TableCell>{t('columns.contact')}</TableCell>
              <TableCell>{t('columns.activity')}</TableCell>
              <TableCell>{t('columns.status')}</TableCell>
              <TableCell align="right">
                {t('columns.actions')}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {isPending ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 9 }}>
                  <CircularProgress size={30} />
                </TableCell>
              </TableRow>
            ) : patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 9 }}>
                  <PeopleOutlineRounded
                    sx={{
                      fontSize: 40,
                      color: 'text.disabled',
                      mb: 1,
                    }}
                  />

                  <Typography sx={{ fontWeight: 650 }}>
                    {t('empty.title')}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    {t('empty.description')}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              patients.map((patient) => (
                <TableRow
                  key={patient.id}
                  hover
                  sx={{
                    '& td': {
                      borderColor: 'divider',
                      py: 1.75,
                    },
                  }}
                >
                  <TableCell>
                    <Stack sx={{
                      direction: "row",
                      alignItems: "center",
                      spacing: 1.5,
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 38,
                          height: 38,
                          bgcolor: 'action.selected',
                          color: 'primary.main',
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {patient.firstName.charAt(0)}
                        {patient.lastName.charAt(0)}
                      </Avatar>

                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 650}}
                        >
                          {patient.firstName} {patient.lastName}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {patient.email || '—'}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">
                      {formatDate(patient.dateOfBirth)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">
                      {patient.phoneNumber || '—'}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">
                      {t('list.appointments', {
                        count: patient.appointmentsCount,
                      })}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {t('list.records', {
                        count: patient.medicalRecordsCount,
                      })}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      color={patient.isActive ? 'success' : 'default'}
                      variant="outlined"
                      label={t(
                        patient.isActive
                          ? 'status.active'
                          : 'status.inactive',
                      )}
                    />
                  </TableCell>

                  <TableCell align="right">
                    <Tooltip title={t('actions.view')}>
                      <IconButton
                        size="small"
                        onClick={() => onView(patient.id)}
                      >
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    {canManage && (
                      <Tooltip title={t('actions.edit')}>
                        <IconButton
                          size="small"
                          onClick={() => onEdit(patient)}
                        >
                          <EditOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}

                    {canDelete && (
                      <Tooltip title={t('actions.delete')}>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => onDelete(patient)}
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        rowsPerPage={pageSize}
        onPageChange={(_, nextPage) => onPageChange(nextPage)}
        onRowsPerPageChange={(event) =>
          onPageSizeChange(Number(event.target.value))
        }
        rowsPerPageOptions={[5, 10, 25, 50, 100]}
        labelRowsPerPage={t('pagination.rowsPerPage')}
      />
    </>
  );
};
