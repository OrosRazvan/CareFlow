
import {
  DeleteOutlineRounded,
  EditOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';
import {
  Avatar,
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

import type { MedicalRecord } from '../types/medicalRecordTypes';

interface MedicalRecordsTableProps {
  items: MedicalRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  loading: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (record: MedicalRecord) => void;
  onEdit: (record: MedicalRecord) => void;
  onDelete: (record: MedicalRecord) => void;
}

export const MedicalRecordsTable = ({
  items,
  totalCount,
  page,
  pageSize,
  loading,
  canEdit,
  canDelete,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
}: MedicalRecordsTableProps) => {
  const { t, i18n } = useTranslation('medicalRecords');

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(
      i18n.language.startsWith('ro') ? 'ro-RO' : 'en-GB',
      {
        dateStyle: 'medium',
        timeStyle: 'short',
      },
    ).format(new Date(value));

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
        <Table sx={{ minWidth: 850 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              {[
                'patient',
                'doctor',
                'date',
                'diagnosis',
                'prescriptions',
                'actions',
              ].map((column) => (
                <TableCell
                  key={column}
                  sx={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'text.secondary',
                    py: 2,
                  }}
                >
                  {t(`table.${column}`)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Box sx={{ py: 6 }}>
                    <CircularProgress size={28} />
                  </Box>
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography
                    sx={{
                      py: 6,
                      fontSize: 14,
                      color: 'text.secondary',
                    }}
                  >
                    {t('table.empty')}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              items.map((record) => (
                <TableRow
                  key={record.id}
                  hover
                  sx={{
                    '&:last-child td': {
                      borderBottom: 0,
                    },
                  }}
                >
                  <TableCell>
                    <Stack
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 1.5,
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 34,
                          height: 34,
                          bgcolor: 'action.selected',
                          color: 'primary.main',
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {record.patientName
                          .split(' ')
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join('')
                          .toUpperCase()}
                      </Avatar>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 650,
                        }}
                      >
                        {record.patientName}
                      </Typography>
                    </Stack>
                  </TableCell>

                  <TableCell sx={{ fontSize: 13 }}>
                    {record.doctorName}
                  </TableCell>

                  <TableCell
                    sx={{
                      fontSize: 12,
                      color: 'text.secondary',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatDate(record.consultationDate)}
                  </TableCell>

                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: 13,
                        maxWidth: 230,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {record.diagnosis}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      variant="outlined"
                      label={record.prescriptionsCount}
                      sx={{ fontWeight: 650 }}
                    />
                  </TableCell>

                  <TableCell>
                    <Stack
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: 0.25,
                      }}
                    >
                      <Tooltip title={t('actions.view')}>
                        <IconButton
                          size="small"
                          onClick={() => onView(record)}
                        >
                          <VisibilityOutlined
                            sx={{ fontSize: 19 }}
                          />
                        </IconButton>
                      </Tooltip>

                      {canEdit && (
                        <Tooltip title={t('actions.edit')}>
                          <IconButton
                            size="small"
                            onClick={() => onEdit(record)}
                          >
                            <EditOutlined
                              sx={{ fontSize: 19 }}
                            />
                          </IconButton>
                        </Tooltip>
                      )}

                      {canDelete && (
                        <Tooltip title={t('actions.delete')}>
                          <span>
                            <IconButton
                              size="small"
                              color="error"
                              disabled={
                                record.prescriptionsCount > 0
                              }
                              onClick={() => onDelete(record)}
                            >
                              <DeleteOutlineRounded
                                sx={{ fontSize: 19 }}
                              />
                            </IconButton>
                          </span>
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
        page={Math.min(
          page - 1,
          Math.max(0, Math.ceil(totalCount / pageSize) - 1),
        )}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[5, 10, 25, 50]}
        onPageChange={(_, nextPage) =>
          onPageChange(nextPage + 1)
        }
        onRowsPerPageChange={(event) =>
          onPageSizeChange(Number(event.target.value))
        }
        sx={{ borderTop: 1, borderColor: 'divider' }}
      />
    </Paper>
  );
};
