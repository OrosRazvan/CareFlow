
import {
  DeleteOutlineRounded,
  EditOutlined,
  MedicationOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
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

import type { Prescription } from '../types/prescriptionTypes';

interface PrescriptionsTableProps {
  items: Prescription[];
  totalCount: number;
  page: number;
  pageSize: number;
  loading: boolean;
  canManage: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (prescription: Prescription) => void;
  onEdit: (prescription: Prescription) => void;
  onDelete: (prescription: Prescription) => void;
}

export const PrescriptionsTable = ({
  items,
  totalCount,
  page,
  pageSize,
  loading,
  canManage,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
}: PrescriptionsTableProps) => {
  const { t, i18n } = useTranslation('prescriptions');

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
    <Paper
      variant="outlined"
      sx={{
        overflow: 'hidden',
        borderRadius: 3,
        borderColor: 'divider',
      }}
    >
      <TableContainer sx={{ width: '100%' }}>
        <Table sx={{ minWidth: 850 }}>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: 'action.hover',
                '& .MuiTableCell-root': {
                  fontSize: 11,
                  fontWeight: 750,
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                },
              }}
            >
              <TableCell>{t('table.medication')}</TableCell>
              <TableCell>{t('table.patient')}</TableCell>
              <TableCell>{t('table.doctor')}</TableCell>
              <TableCell>{t('table.dosage')}</TableCell>
              <TableCell>{t('table.duration')}</TableCell>
              <TableCell>{t('table.createdAt')}</TableCell>
              <TableCell align="right">
                {t('table.actions')}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Box
                    sx={{
                      display: 'grid',
                      placeItems: 'center',
                      py: 8,
                    }}
                  >
                    <CircularProgress size={30} />
                  </Box>
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 1,
                      py: 8,
                      color: 'text.secondary',
                    }}
                  >
                    <MedicationOutlined sx={{ fontSize: 38 }} />
                    <Typography sx={{ fontSize: 14 }}>
                      {t('table.empty')}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              items.map((prescription) => (
                <TableRow
                  key={prescription.id}
                  hover
                  sx={{
                    '&:last-child td': {
                      borderBottom: 0,
                    },
                  }}
                >
                  <TableCell>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                      }}
                    >
                      <Avatar
                        variant="rounded"
                        sx={{
                          width: 38,
                          height: 38,
                          bgcolor: 'action.selected',
                          color: 'primary.main',
                          borderRadius: 2,
                        }}
                      >
                        <MedicationOutlined
                          sx={{ fontSize: 20 }}
                        />
                      </Avatar>

                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 700,
                          }}
                        >
                          {prescription.medicationName}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 11,
                            color: 'text.secondary',
                          }}
                        >
                          {prescription.frequency}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell sx={{ fontSize: 13 }}>
                    {prescription.patientName}
                  </TableCell>

                  <TableCell sx={{ fontSize: 13 }}>
                    {prescription.doctorName}
                  </TableCell>

                  <TableCell sx={{ fontSize: 13 }}>
                    {prescription.dosage}
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      variant="outlined"
                      label={
                        prescription.durationDays
                          ? t('table.days', {
                              count: prescription.durationDays,
                            })
                          : t('table.notSpecified')
                      }
                      sx={{
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    />
                  </TableCell>

                  <TableCell
                    sx={{
                      fontSize: 12,
                      color: 'text.secondary',
                    }}
                  >
                    {formatDate(prescription.createdAt)}
                  </TableCell>

                  <TableCell align="right">
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: 0.5,
                      }}
                    >
                      <Tooltip title={t('actions.view')}>
                        <IconButton
                          size="small"
                          onClick={() => onView(prescription)}
                        >
                          <VisibilityOutlined
                            sx={{ fontSize: 19 }}
                          />
                        </IconButton>
                      </Tooltip>

                      {canManage && (
                        <>
                          <Tooltip title={t('actions.edit')}>
                            <IconButton
                              size="small"
                              onClick={() => onEdit(prescription)}
                            >
                              <EditOutlined
                                sx={{ fontSize: 19 }}
                              />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title={t('actions.delete')}>
                            <IconButton
                              size="small"
                              onClick={() =>
                                onDelete(prescription)
                              }
                              sx={{
                                color: 'error.main',
                              }}
                            >
                              <DeleteOutlineRounded
                                sx={{ fontSize: 19 }}
                              />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Box>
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
        rowsPerPageOptions={[5, 10, 25, 50]}
        onPageChange={(_, nextPage) =>
          onPageChange(nextPage + 1)
        }
        onRowsPerPageChange={(event) =>
          onPageSizeChange(Number(event.target.value))
        }
        sx={{
          borderTop: 1,
          borderColor: 'divider',
          '& .MuiTablePagination-toolbar': {
            flexWrap: 'wrap',
            gap: 1,
          },
        }}
      />
    </Paper>
  );
};
