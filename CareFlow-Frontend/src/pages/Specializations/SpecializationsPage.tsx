import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  LocalHospitalOutlined,
} from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';

import { useAuth } from '../../hooks/useAuth';
import { useSpecializations } from './hooks/useSpecializations';
import { SpecializationsToolbar } from './components/SpecializationsToolbar';
import { SpecializationsTable } from './components/SpecializationsTable';
import { SpecializationFormDialog } from './components/SpecializationFormDialog';
import { SpecializationDetailsDialog } from './components/SpecializationDetailsDialog';
import { SpecializationDeleteDialog } from './components/SpecializationDeleteDialog';
import type {
  Specialization,
} from './types/specializationTypes';

const SpecializationsPage = () => {
  const { t } = useTranslation('specializations');
  const { user } = useAuth();
  const theme = useTheme();

  const canManage = user?.role === 'Admin';

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] =
    useState<Specialization | null>(null);
  const [detailsId, setDetailsId] =
    useState<string | null>(null);
  const [deleting, setDeleting] =
    useState<Specialization | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  const { data, isPending, isFetching, isError, refetch } =
    useSpecializations({
      search: debouncedSearch || undefined,
      isActive:
        status === 'all'
          ? undefined
          : status === 'active',
      page,
      pageSize,
    });

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (item: Specialization) => {
    setEditing(item);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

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
          <LocalHospitalOutlined sx={{ fontSize: 26 }} />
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
        <SpecializationsToolbar
          search={search}
          status={status}
          canManage={canManage}
          loading={isFetching}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          onRefresh={() => {
            void refetch();
          }}
          onAdd={openCreate}
        />
      </Paper>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t('errors.load')}
        </Alert>
      )}

      <SpecializationsTable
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
        onView={(item) => setDetailsId(item.id)}
        onEdit={openEdit}
        onDelete={setDeleting}
      />

      {canManage && (
        <>
          <SpecializationFormDialog
            open={formOpen}
            specialization={editing}
            onClose={closeForm}
            onSaved={() => {
              closeForm();
              setPage(1);
            }}
          />

          <SpecializationDeleteDialog
            specialization={deleting}
            onClose={() => setDeleting(null)}
            onDeleted={() => {
              setDeleting(null);
              setPage(1);
            }}
          />
        </>
      )}

      <SpecializationDetailsDialog
        id={detailsId}
        onClose={() => setDetailsId(null)}
      />
    </Box>
  );
};

export default SpecializationsPage;