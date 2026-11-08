
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { DescriptionOutlined } from '@mui/icons-material';
import {
  Alert,
  Box,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

import { api } from '../../api/axiosInstance';
import { useAuth } from '../../hooks/useAuth';
import { useMedicalRecords } from './hooks/useMedicalRecords';
import { MedicalRecordsToolbar } from './components/MedicalRecordsToolbar';
import { MedicalRecordsTable } from './components/MedicalRecordsTable';
import { MedicalRecordFormDialog } from './components/MedicalRecordFormDialog';
import { MedicalRecordDetailsDialog } from './components/MedicalRecordDetailsDialog';
import { MedicalRecordDeleteDialog } from './components/MedicalRecordDeleteDialog';

import type { MedicalRecord } from './types/medicalRecordTypes';

const toStartOfDayUtc = (value: string) =>
  new Date(`${value}T00:00:00`).toISOString();

const toEndOfDayUtc = (value: string) =>
  new Date(`${value}T23:59:59.999`).toISOString();

const MedicalRecordsPage = () => {
  const { t } = useTranslation('medicalRecords');
  const { user } = useAuth();
  const theme = useTheme();

  const canCreate = user?.role === 'Doctor';
  const canEdit = user?.role === 'Doctor';
  const canDelete = user?.role === 'Admin';

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] =
    useState('');
  const [doctorId, setDoctorId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] =
    useState<MedicalRecord | null>(null);
  const [detailsId, setDetailsId] =
    useState<string | null>(null);
  const [deleting, setDeleting] =
    useState<MedicalRecord | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  const doctorsQuery = useQuery({
    queryKey: ['medical-records', 'doctor-options'],
    queryFn: async () => {
      const { data } = await api.get<{
        items: {
          id: string;
          firstName: string;
          lastName: string;
        }[];
      }>('/doctors', {
        params: { page: 1, pageSize: 100 },
      });

      return data.items.map((doctor) => ({
        id: doctor.id,
        name: `${doctor.firstName} ${doctor.lastName}`,
      }));
    },
    enabled: user?.role === 'Admin',
  });

  const invalidDateRange = Boolean(from && to && from > to);

  const {
    data,
    isPending,
    isFetching,
    isError,
    refetch,
  } = useMedicalRecords({
    search: debouncedSearch || undefined,
    doctorId: doctorId || undefined,
    from:
      from && !invalidDateRange
        ? toStartOfDayUtc(from)
        : undefined,
    to:
      to && !invalidDateRange
        ? toEndOfDayUtc(to)
        : undefined,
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
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
          }}
        >
          <DescriptionOutlined sx={{ fontSize: 26 }} />
        </Box>

        <Box>
          <Typography
            sx={{
              fontSize: { xs: 25, md: 30 },
              fontWeight: 750,
              letterSpacing: '-0.04em',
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
          mb: 2,
          borderRadius: 3,
          borderColor: 'divider',
        }}
      >
        <MedicalRecordsToolbar
          search={search}
          doctorId={doctorId}
          from={from}
          to={to}
          doctors={doctorsQuery.data ?? []}
          canCreate={canCreate}
          loading={isFetching}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onDoctorChange={(value) => {
            setDoctorId(value);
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

      <MedicalRecordsTable
        items={data?.items ?? []}
        totalCount={data?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        loading={isPending}
        canEdit={canEdit}
        canDelete={canDelete}
        onPageChange={setPage}
        onPageSizeChange={(value) => {
          setPageSize(value);
          setPage(1);
        }}
        onView={(record) => setDetailsId(record.id)}
        onEdit={setEditing}
        onDelete={setDeleting}
      />

      {creating && (
        <MedicalRecordFormDialog
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            setPage(1);
          }}
        />
      )}

      {editing && (
        <MedicalRecordFormDialog
          key={editing.id}
          record={editing}
          onClose={() => setEditing(null)}
          onSaved={() => setEditing(null)}
        />
      )}

      {detailsId && (
        <MedicalRecordDetailsDialog
          id={detailsId}
          onClose={() => setDetailsId(null)}
        />
      )}

      {deleting && (
        <MedicalRecordDeleteDialog
          key={deleting.id}
          record={deleting}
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

export default MedicalRecordsPage;
