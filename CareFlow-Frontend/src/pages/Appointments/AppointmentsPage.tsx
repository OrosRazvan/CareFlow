
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarMonthOutlined } from '@mui/icons-material';
import {
  Alert,
  Box,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

import { useAuth } from '../../hooks/useAuth';
import { useAppointments } from './hooks/useAppointments';
import { AppointmentsToolbar } from './components/AppointmentsToolbar';
import { AppointmentsTable } from './components/AppointmentsTable';
import { AppointmentFormDialog } from './components/AppointmentFormDialog';
import { AppointmentDetailsDialog } from './components/AppointmentDetailsDialog';
import { AppointmentStatusDialog } from './components/AppointmentStatusDialog';
import { AppointmentDeleteDialog } from './components/AppointmentDeleteDialog';

import type {
  Appointment,
  AppointmentStatus,
} from './types/appointmentTypes';

const toStartOfDayUtc = (value: string) =>
  new Date(`${value}T00:00:00`).toISOString();

const toEndOfDayUtc = (value: string) =>
  new Date(`${value}T23:59:59.999`).toISOString();

const AppointmentsPage = () => {
  const { t } = useTranslation('appointments');
  const { user } = useAuth();
  const theme = useTheme();

  const canManage =
    user?.role === 'Admin' ||
    user?.role === 'Receptionist';

  const canDelete = user?.role === 'Admin';

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] =
    useState('');
  const [status, setStatus] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] =
    useState<Appointment | null>(null);
  const [detailsId, setDetailsId] =
    useState<string | null>(null);
  const [changingStatus, setChangingStatus] =
    useState<Appointment | null>(null);
  const [deleting, setDeleting] =
    useState<Appointment | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  const invalidDateRange =
    Boolean(from && to && from > to);

  const {
    data,
    isPending,
    isFetching,
    isError,
    refetch,
  } = useAppointments({
    search: debouncedSearch || undefined,
    status:
      status === 'all'
        ? undefined
        : (Number(status) as AppointmentStatus),
    from: from ? toStartOfDayUtc(from) : undefined,
    to: to ? toEndOfDayUtc(to) : undefined,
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
          <CalendarMonthOutlined
            sx={{ fontSize: 26 }}
          />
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
        <AppointmentsToolbar
          search={search}
          status={status}
          from={from}
          to={to}
          loading={isFetching}
          canManage={canManage}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          onFromChange={(value) => {
            setFrom(value);
            setPage(1);
          }}
          onToChange={(value) => {
            setTo(value);
            setPage(1);
          }}
          onRefresh={() => void refetch()}
          onAdd={() => setCreating(true)}
        />
      </Paper>

      {invalidDateRange && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t('validation.dateRange')}
        </Alert>
      )}

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t('errors.load')}
        </Alert>
      )}

      <AppointmentsTable
        items={data?.items ?? []}
        totalCount={data?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        loading={isPending}
        canManage={canManage}
        canDelete={canDelete}
        onPageChange={setPage}
        onPageSizeChange={(value) => {
          setPageSize(value);
          setPage(1);
        }}
        onView={(item) => setDetailsId(item.id)}
        onEdit={setEditing}
        onStatus={setChangingStatus}
        onDelete={setDeleting}
      />

      {creating && (
        <AppointmentFormDialog
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            setPage(1);
          }}
        />
      )}

      {editing && (
        <AppointmentFormDialog
          key={editing.id}
          appointment={editing}
          onClose={() => setEditing(null)}
          onSaved={() => setEditing(null)}
        />
      )}

      {detailsId && (
        <AppointmentDetailsDialog
          id={detailsId}
          onClose={() => setDetailsId(null)}
        />
      )}

      {changingStatus && (
        <AppointmentStatusDialog
          key={changingStatus.id}
          appointment={changingStatus}
          onClose={() => setChangingStatus(null)}
          onSaved={() => setChangingStatus(null)}
        />
      )}

      {deleting && (
        <AppointmentDeleteDialog
          key={deleting.id}
          appointment={deleting}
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

export default AppointmentsPage;
