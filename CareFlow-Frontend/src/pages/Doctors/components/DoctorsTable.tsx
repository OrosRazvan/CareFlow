
import {
  DeleteOutlineRounded,
  EditOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';
import {
  Avatar,
  Box,
  Chip,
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
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import type { Doctor } from '../types/doctorTypes';

interface DoctorsTableProps {
  doctors: Doctor[];
  totalCount: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  canManage: boolean;
  onView: (doctor: Doctor) => void;
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

export const DoctorsTable = ({
  doctors,
  totalCount,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  canManage,
  onView,
  onEdit,
  onDelete,
}: DoctorsTableProps) => {
  const { t } = useTranslation('doctors');
  const theme = useTheme();

  return (
    <Paper
      variant="outlined"
      sx={{
        overflow: 'hidden',
        borderRadius: 3,
        borderColor: 'divider',
      }}
    >
      <TableContainer>
        <Table sx={{ minWidth: 850 }}>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.035),
              }}
            >
              {[
                'doctor',
                'specialization',
                'contact',
                'activity',
                'status',
                'actions',
              ].map((key) => (
                <TableCell key={key}>
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: 'text.secondary',
                    }}
                  >
                    {t(`columns.${key}`)}
                  </Typography>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {doctors.map((doctor) => (
              <TableRow
                key={doctor.id}
                hover
                sx={{
                  '&:last-child td': { borderBottom: 0 },
                }}
              >
                <TableCell>
                  <Stack
                    sx={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 1.5,
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: alpha(
                          theme.palette.primary.main,
                          0.1,
                        ),
                        color: 'primary.main',
                        width: 42,
                        height: 42,
                        fontWeight: 700,
                        fontSize: 13,
                      }}
                    >
                      {doctor.firstName.charAt(0)}
                      {doctor.lastName.charAt(0)}
                    </Avatar>

                    <Box>
                      <Typography
                        sx={{
                          fontSize: 13.5,
                          fontWeight: 700,
                        }}
                      >
                        {doctor.firstName} {doctor.lastName}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 11.5,
                          color: 'text.secondary',
                        }}
                      >
                        {doctor.licenseNumber || '—'}
                      </Typography>
                    </Box>
                  </Stack>
                </TableCell>

                <TableCell>
                  <Chip
                    label={doctor.specializationName}
                    size="small"
                    sx={{
                      bgcolor: alpha(
                        theme.palette.primary.main,
                        0.08,
                      ),
                      color: 'primary.main',
                      fontWeight: 600,
                    }}
                  />
                </TableCell>

                <TableCell>
                  <Typography sx={{ fontSize: 12.5 }}>
                    {doctor.email}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 11.5,
                      color: 'text.secondary',
                    }}
                  >
                    {doctor.phoneNumber || '—'}
                  </Typography>
                </TableCell>

                <TableCell>
                  <Typography sx={{ fontSize: 12.5 }}>
                    {doctor.appointmentsCount} {t('appointments')}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 11.5,
                      color: 'text.secondary',
                    }}
                  >
                    {doctor.medicalRecordsCount} {t('records')}
                  </Typography>
                </TableCell>

                <TableCell>
                  <Chip
                    label={t(doctor.isActive ? 'active' : 'inactive')}
                    color={doctor.isActive ? 'success' : 'default'}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>

                <TableCell>
                  <Stack sx={{ flexDirection: 'row', gap: 0.25 }}>
                    <Tooltip title={t('view')}>
                      <IconButton
                        size="small"
                        onClick={() => onView(doctor)}
                      >
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    {canManage && (
                      <>
                        <Tooltip title={t('edit')}>
                          <IconButton
                            size="small"
                            onClick={() => onEdit(doctor)}
                          >
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title={t('delete')}>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onDelete(doctor)}
                          >
                            <DeleteOutlineRounded fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}

            {doctors.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <Typography
                    sx={{
                      py: 6,
                      textAlign: 'center',
                      color: 'text.secondary',
                    }}
                  >
                    {t('empty')}
                  </Typography>
                </TableCell>
              </TableRow>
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
      />
    </Paper>
  );
};
