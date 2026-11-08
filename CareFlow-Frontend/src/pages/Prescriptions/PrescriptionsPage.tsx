
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MedicationOutlined } from '@mui/icons-material';
import {
  Alert,
  Box,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

import { useAuth } from '../../hooks/useAuth';
import { usePrescriptions } from './hooks/usePrescriptions';
import { PrescriptionsToolbar } from './components/PrescriptionsToolbar';
import { PrescriptionsTable } from './components/PrescriptionsTable';
import { PrescriptionFormDialog } from './components/PrescriptionFormDialog';
import { PrescriptionDetailsDialog } from './components/PrescriptionDetailsDialog';
import { PrescriptionDeleteDialog } from './components/PrescriptionDeleteDialog';

import type { Prescription } from './types/prescriptionTypes';

const PrescriptionsPage = () => {
  const { t } = useTranslation('prescriptions');
  const { user } = useAuth();
  const theme = useTheme();

  const canManage = user?.role === 'Doctor';

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] =
    useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] =
    useState<Prescription | null>(null);
  const [detailsId, setDetailsId] =
    useState<string | null>(null);
  const [deleting, setDeleting] =
    useState<Prescription | null>(null);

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
  } = usePrescriptions({
    search: debouncedSearch || undefined,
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
          <MedicationOutlined sx={{ fontSize: 26 }} />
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
              fontSize: 13,
              color: 'text.secondary',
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
        <PrescriptionsToolbar
          search={search}
          loading={isFetching}
          canCreate={canManage}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onRefresh={() => {
            void refetch();
          }}
          onAdd={() => setCreating(true)}
        />
      </Paper>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t('errors.load')}
        </Alert>
      )}

      <PrescriptionsTable
        items={data?.items ?? []}
        totalCount={data?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        loading={isPending}
        canManage={canManage}
        onPageChange={setPage}
        onPageSizeChange={(value) => {
          setPageSize(value);
          setPage(1);
        }}
        onView={(prescription) =>
          setDetailsId(prescription.id)
        }
        onEdit={setEditing}
        onDelete={setDeleting}
      />

      {creating && (
        <PrescriptionFormDialog
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            setPage(1);
          }}
        />
      )}

      {editing && (
        <PrescriptionFormDialog
          key={editing.id}
          prescription={editing}
          onClose={() => setEditing(null)}
          onSaved={() => setEditing(null)}
        />
      )}

      <PrescriptionDetailsDialog
        id={detailsId}
        onClose={() => setDetailsId(null)}
      />

      {deleting && (
        <PrescriptionDeleteDialog
          key={deleting.id}
          prescription={deleting}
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

export default PrescriptionsPage;
