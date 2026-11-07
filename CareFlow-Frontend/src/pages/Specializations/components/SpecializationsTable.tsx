import { useTranslation } from 'react-i18next';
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
  Skeleton,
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

import type {
  Specialization,
} from '../types/specializationTypes';

interface SpecializationsTableProps {
  items: Specialization[];
  totalCount: number;
  page: number;
  pageSize: number;
  loading: boolean;
  canManage: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (item: Specialization) => void;
  onEdit: (item: Specialization) => void;
  onDelete: (item: Specialization) => void;
}

export const SpecializationsTable = ({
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
}: SpecializationsTableProps) => {
  const { t } = useTranslation('specializations');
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
        <Table sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: alpha(
                  theme.palette.primary.main,
                  0.035,
                ),
              }}
            >
              {[
                'table.name',
                'table.description',
                'table.doctors',
                'table.status',
                'table.actions',
              ].map((key) => (
                <TableCell
                  key={key}
                  sx={{
                    py: 2,
                    color: 'text.secondary',
                    fontSize: 12,
                    fontWeight: 700,
                    borderColor: 'divider',
                  }}
                >
                  {t(key)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading &&
              Array.from({ length: pageSize }).map(
                (_, index) => (
                  <TableRow key={index}>
                    {Array.from({ length: 5 }).map(
                      (_, cell) => (
                        <TableCell key={cell}>
                          <Skeleton height={34} />
                        </TableCell>
                      ),
                    )}
                  </TableRow>
                ),
              )}

            {!loading && items.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  sx={{
                    py: 8,
                    textAlign: 'center',
                    color: 'text.secondary',
                  }}
                >
                  {t('empty')}
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              items.map((item) => (
                <TableRow
                  key={item.id}
                  hover
                  sx={{
                    '&:last-child td': {
                      borderBottom: 0,
                    },
                  }}
                >
                  <TableCell sx={{ py: 2 }}>
                    <Stack
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 1.5,
                      }}
                    >
                      <Avatar
                        variant="rounded"
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: alpha(
                            theme.palette.primary.main,
                            0.1,
                          ),
                          color: 'primary.main',
                          fontSize: 15,
                          fontWeight: 700,
                        }}
                      >
                        {item.name.charAt(0).toUpperCase()}
                      </Avatar>

                      <Typography
                        sx={{
                          fontSize: 13.5,
                          fontWeight: 650,
                          color: 'text.primary',
                        }}
                      >
                        {item.name}
                      </Typography>
                    </Stack>
                  </TableCell>

                  <TableCell
                    sx={{
                      maxWidth: 330,
                      color: 'text.secondary',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 12.5,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.description || '—'}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={item.doctorsCount}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        bgcolor: 'action.hover',
                      }}
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={t(
                        item.isActive
                          ? 'status.active'
                          : 'status.inactive',
                      )}
                      size="small"
                      color={
                        item.isActive
                          ? 'success'
                          : 'default'
                      }
                      variant="outlined"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>

                  <TableCell>
                    <Stack
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: 0.5,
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

                      {canManage && (
                        <>
                          <Tooltip title={t('actions.edit')}>
                            <IconButton
                              size="small"
                              onClick={() => onEdit(item)}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip
                            title={
                              item.doctorsCount > 0
                                ? t('delete.assigned')
                                : t('actions.delete')
                            }
                          >
                            <span>
                              <IconButton
                                size="small"
                                color="error"
                                disabled={item.doctorsCount > 0}
                                onClick={() => onDelete(item)}
                              >
                                <DeleteOutlineRounded fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ borderTop: 1, borderColor: 'divider' }}>
        <TablePagination
          component="div"
          count={totalCount}
          page={page - 1}
          rowsPerPage={pageSize}
          rowsPerPageOptions={[5, 10, 20, 50]}
          onPageChange={(_, nextPage) =>
            onPageChange(nextPage + 1)
          }
          onRowsPerPageChange={(event) =>
            onPageSizeChange(Number(event.target.value))
          }
          labelRowsPerPage={t('pagination.rowsPerPage')}
        />
      </Box>
    </Paper>
  );
};