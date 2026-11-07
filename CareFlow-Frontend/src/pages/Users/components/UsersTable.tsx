import { useTranslation } from 'react-i18next';
import {
  AdminPanelSettingsOutlined,
  DeleteOutlineRounded,
  EditOutlined,
  ManageAccountsOutlined,
  PersonOffOutlined,
  PersonOutlineRounded,
  PersonAddAltOutlined,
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

import type { ManagedUser } from '../types/userTypes';

interface UsersTableProps {
  items: ManagedUser[];
  totalCount: number;
  page: number;
  pageSize: number;
  loading: boolean;
  currentUserId?: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (user: ManagedUser) => void;
  onEdit: (user: ManagedUser) => void;
  onRole: (user: ManagedUser) => void;
  onStatus: (user: ManagedUser) => void;
  onDelete: (user: ManagedUser) => void;
}

export const UsersTable = ({
  items,
  totalCount,
  page,
  pageSize,
  loading,
  currentUserId,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onRole,
  onStatus,
  onDelete,
}: UsersTableProps) => {
  const { t } = useTranslation('users');
  const theme = useTheme();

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
                'table.user',
                'table.email',
                'table.role',
                'table.status',
                'table.actions',
              ].map((key) => (
                <TableCell
                  key={key}
                  sx={{
                    py: 2,
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'text.secondary',
                  }}
                >
                  {t(key)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading &&
              Array.from({ length: pageSize }, (_, index) => (
                <TableRow key={index}>
                  {Array.from({ length: 5 }, (_, cell) => (
                    <TableCell key={cell}>
                      <Skeleton height={34} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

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
              items.map((user) => {
                const isSelf = user.id === currentUserId;

                return (
                  <TableRow
                    key={user.id}
                    hover
                    sx={{
                      '&:last-child td': {
                        borderBottom: 0,
                      },
                    }}
                  >
                    <TableCell sx={{ py: 1.75 }}>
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
                            width: 39,
                            height: 39,
                            bgcolor: alpha(
                              theme.palette.primary.main,
                              0.1,
                            ),
                            color: 'primary.main',
                            fontSize: 13,
                            fontWeight: 700,
                          }}
                        >
                          {user.firstName.charAt(0)}
                          {user.lastName.charAt(0)}
                        </Avatar>

                        <Box>
                          <Typography
                            sx={{
                              fontSize: 13.5,
                              fontWeight: 650,
                            }}
                          >
                            {user.firstName} {user.lastName}
                          </Typography>

                          {isSelf && (
                            <Typography
                              sx={{
                                fontSize: 11,
                                color: 'primary.main',
                              }}
                            >
                              {t('you')}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell
                      sx={{
                        fontSize: 13,
                        color: 'text.secondary',
                      }}
                    >
                      {user.email}
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        icon={
                          user.role === 'Admin' ? (
                            <AdminPanelSettingsOutlined />
                          ) : (
                            <PersonOutlineRounded />
                          )
                        }
                        label={t(`roles.${user.role}`)}
                        color={
                          user.role === 'Admin'
                            ? 'primary'
                            : 'default'
                        }
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={t(
                          user.isActive
                            ? 'status.active'
                            : 'status.inactive',
                        )}
                        color={
                          user.isActive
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
                          gap: 0.25,
                        }}
                      >
                        <Tooltip title={t('actions.view')}>
                          <IconButton
                            size="small"
                            onClick={() => onView(user)}
                          >
                            <VisibilityOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title={t('actions.edit')}>
                          <IconButton
                            size="small"
                            onClick={() => onEdit(user)}
                          >
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip
                          title={
                            isSelf
                              ? t('errors.ownRole')
                              : t('actions.changeRole')
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              disabled={isSelf}
                              onClick={() => onRole(user)}
                            >
                              <ManageAccountsOutlined fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>

                        <Tooltip
                          title={
                            isSelf
                              ? t('errors.ownStatus')
                              : user.isActive
                                ? t('actions.deactivate')
                                : t('actions.activate')
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              disabled={isSelf}
                              color={
                                user.isActive
                                  ? 'error'
                                  : 'success'
                              }
                              onClick={() => onStatus(user)}
                            >
                              {user.isActive ? (
                                <PersonOffOutlined fontSize="small" />
                              ) : (
                                <PersonAddAltOutlined fontSize="small" />
                              )}
                            </IconButton>
                          </span>
                        </Tooltip>

                        <Tooltip
                          title={
                            isSelf
                              ? t('errors.ownDelete')
                              : t('actions.delete')
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              color="error"
                              disabled={isSelf}
                              onClick={() => onDelete(user)}
                            >
                              <DeleteOutlineRounded fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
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