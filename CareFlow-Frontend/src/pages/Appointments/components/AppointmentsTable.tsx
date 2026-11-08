
import {
  DeleteOutlineRounded,
  EditOutlined,
  EventNoteOutlined,
  MoreHorizRounded,
  VisibilityOutlined,
} from '@mui/icons-material';
import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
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
import { useTranslation } from 'react-i18next';

import type { Appointment } from '../types/appointmentTypes';
import {
  appointmentStatusNames,
  getAllowedAppointmentStatuses,
} from '../types/appointmentTypes';

interface AppointmentsTableProps {
  items: Appointment[];
  totalCount: number;
  page: number;
  pageSize: number;
  loading: boolean;
  canManage: boolean;
  canDelete: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onView: (item: Appointment) => void;
  onEdit: (item: Appointment) => void;
  onStatus: (item: Appointment) => void;
  onDelete: (item: Appointment) => void;
}

const statusColors = {
  1: 'default',
  2: 'info',
  3: 'success',
  4: 'error',
  5: 'warning',
} as const;

export const AppointmentsTable = ({
  items,
  totalCount,
  page,
  pageSize,
  loading,
  canManage,
  canDelete,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onStatus,
  onDelete,
}: AppointmentsTableProps) => {
  const { t, i18n } = useTranslation('appointments');

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        borderColor: 'divider',
      }}
    >
      <TableContainer>
        <Table sx={{ minWidth: 920 }}>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: 'action.hover',
                '& th': {
                  fontWeight: 700,
                  fontSize: 12,
                  color: 'text.secondary',
                },
              }}
            >
              <TableCell>{t('table.patient')}</TableCell>
              <TableCell>{t('table.doctor')}</TableCell>
              <TableCell>{t('table.date')}</TableCell>
              <TableCell>{t('table.reason')}</TableCell>
              <TableCell>{t('table.status')}</TableCell>
              <TableCell align="right">
                {t('table.actions')}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <Box
                    sx={{
                      display: 'grid',
                      placeItems: 'center',
                      py: 7,
                    }}
                  >
                    <CircularProgress size={30} />
                  </Box>
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <Stack
                    sx={{
                      alignItems: 'center',
                      py: 7,
                      gap: 1,
                      color: 'text.secondary',
                    }}
                  >
                    <EventNoteOutlined
                      sx={{ fontSize: 42, opacity: 0.5 }}
                    />
                    <Typography sx={{ fontWeight: 600 }}>
                      {t('table.empty')}
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow
                  key={item.id}
                  hover
                  sx={{
                    '& td': {
                      borderColor: 'divider',
                    },
                  }}
                >
                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 650,
                      }}
                    >
                      {item.patientName}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 13 }}>
                      {item.doctorName}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: 'text.secondary',
                      }}
                    >
                      {item.specializationName}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 12 }}>
                      {formatDate(item.startTime)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: 12,
                        maxWidth: 200,
                      }}
                      noWrap
                    >
                      {item.reason}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      variant="outlined"
                      color={statusColors[item.status]}
                      label={t(
                        `statuses.${appointmentStatusNames[item.status]}`,
                      )}
                      sx={{
                        fontWeight: 650,
                        fontSize: 11,
                      }}
                    />
                  </TableCell>

                  <TableCell align="right">
                    <Stack
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'flex-end',
                        gap: 0.25,
                      }}
                    >
                      <Tooltip title={t('actions.view')}>
                        <IconButton
                          size="small"
                          onClick={() => onView(item)}
                        >
                          <VisibilityOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      {canManage &&
                        (item.status === 1 ||
                          item.status === 2) && (
                          <Tooltip title={t('actions.edit')}>
                            <IconButton
                              size="small"
                              onClick={() => onEdit(item)}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}

                      {getAllowedAppointmentStatuses(
                        item.status,
                      ).length > 0 && (
                        <Tooltip title={t('actions.status')}>
                          <IconButton
                            size="small"
                            onClick={() => onStatus(item)}
                          >
                            <MoreHorizRounded fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {canDelete &&
                        item.status !== 3 &&
                        !item.hasMedicalRecord && (
                          <Tooltip title={t('actions.delete')}>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => onDelete(item)}
                            >
                              <DeleteOutlineRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                    </Stack>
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
        page={page - 1}
        rowsPerPage={pageSize}
        onPageChange={(_, nextPage) =>
          onPageChange(nextPage + 1)
        }
        onRowsPerPageChange={(event) =>
          onPageSizeChange(Number(event.target.value))
        }
        rowsPerPageOptions={[5, 10, 25, 50]}
        sx={{
          borderTop: 1,
          borderColor: 'divider',
        }}
      />
    </Paper>
  );
};
