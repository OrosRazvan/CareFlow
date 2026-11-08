import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GroupsOutlined } from '@mui/icons-material';
import {
  Alert,
  Box,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

import { useAuth } from '../../hooks/useAuth';
import { useUsers } from './hooks/useUsers';
import { UsersToolbar } from './components/UsersToolbar';
import { UsersTable } from './components/UsersTable';
import { UserDetailsDialog } from './components/UserDetailsDialog';
import { UserCreateDialog } from './components/UserCreateDialog';
import { UserEditDialog } from './components/UserEditDialog';
import { UserRoleDialog } from './components/UserRoleDialog';
import { UserStatusDialog } from './components/UserStatusDialog';
import { UserDeleteDialog } from './components/UserDeleteDialog';

import type {
  ManagedUser,
  UserRoleValue,
} from './types/userTypes';

const UsersPage = () => {
  const { t } = useTranslation('users');
  const { user } = useAuth();
  const theme = useTheme();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [creating, setCreating] = useState(false);
  const [detailsId, setDetailsId] =
    useState<string | null>(null);
  const [editing, setEditing] =
    useState<ManagedUser | null>(null);
  const [changingRole, setChangingRole] =
    useState<ManagedUser | null>(null);
  const [changingStatus, setChangingStatus] =
    useState<ManagedUser | null>(null);
  const [deleting, setDeleting] =
    useState<ManagedUser | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  const {
    data,
    isPending,
    isFetching,
    isError,
    refetch,
  } = useUsers({
    search: debouncedSearch || undefined,
    role:
      role === 'all'
        ? undefined
        : (Number(role) as UserRoleValue),
    isActive:
      status === 'all'
        ? undefined
        : status === 'active',
    page,
    pageSize,
  });

  return (
    <Box sx={{ width: '100%' }}>
      <Stack
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 2,
          mb: 3.5,
        }}
      >
        <Box
          sx={{
            width: 52,
            height: 52,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 3,
            bgcolor: alpha(
              theme.palette.primary.main,
              0.1,
            ),
            color: 'primary.main',
          }}
        >
          <GroupsOutlined sx={{ fontSize: 26 }} />
        </Box>

        <Box>
          <Typography
            sx={{
              fontSize: { xs: 25, md: 30 },
              fontWeight: 750,
              letterSpacing: '-0.04em',
              color: 'text.primary',
            }}
          >
            {t('title')}
          </Typography>

          <Typography
            sx={{
              mt: 0.5,
              color: 'text.secondary',
              fontSize: 13,
            }}
          >
            {t('subtitle')}
          </Typography>
        </Box>
      </Stack>

      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2, md: 2.5 },
          borderRadius: 3,
          borderColor: 'divider',
          mb: 2,
        }}
      >
        <UsersToolbar
          search={search}
          role={role}
          status={status}
          loading={isFetching}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onRoleChange={(value) => {
            setRole(value);
            setPage(1);
          }}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          onRefresh={() => {
            void refetch();
          }}
          onAdd={() => {
            setCreating(true);
          }}
        />
      </Paper>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t('errors.load')}
        </Alert>
      )}

      <UsersTable
        items={data?.items ?? []}
        totalCount={data?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        loading={isPending}
        currentUserId={user?.id}
        onPageChange={setPage}
        onPageSizeChange={(value) => {
          setPageSize(value);
          setPage(1);
        }}
        onView={(item) => setDetailsId(item.id)}
        onEdit={setEditing}
        onRole={setChangingRole}
        onStatus={setChangingStatus}
        onDelete={setDeleting}
      />

      {creating && (
        <UserCreateDialog
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            setPage(1);
          }}
        />
      )}

      {detailsId && (
        <UserDetailsDialog
          id={detailsId}
          onClose={() => setDetailsId(null)}
        />
      )}

      {editing && (
        <UserEditDialog
          key={editing.id}
          user={editing}
          onClose={() => setEditing(null)}
          onSaved={() => setEditing(null)}
        />
      )}

      {changingRole && (
        <UserRoleDialog
          key={changingRole.id}
          user={changingRole}
          currentUserId={user?.id}
          onClose={() => setChangingRole(null)}
          onSaved={() => setChangingRole(null)}
        />
      )}

      <UserStatusDialog
        user={changingStatus}
        currentUserId={user?.id}
        onClose={() => setChangingStatus(null)}
        onSaved={() => setChangingStatus(null)}
      />

      {deleting && (
        <UserDeleteDialog
          key={deleting.id}
          user={deleting}
          currentUserId={user?.id}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setDeleting(null);
            setPage(1);
          }}
        />
      )}
    </Box>
  );
};

export default UsersPage;