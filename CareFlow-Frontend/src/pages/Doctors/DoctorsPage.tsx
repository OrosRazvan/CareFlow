
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import { MedicalServicesOutlined } from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import { useAuth } from '../../hooks/useAuth';
import { DoctorsToolbar } from './components/DoctorsToolbar';
import { DoctorsTable } from './components/DoctorsTable';
import { DoctorFormDialog } from './components/DoctorFormDialog';
import { DoctorDetailsDialog } from './components/DoctorDetailsDialog';
import { DoctorDeleteDialog } from './components/DoctorDeleteDialog';
import {
  useDoctors,
  useSpecializations,
} from './hooks/useDoctors';
import type { Doctor } from './types/doctorTypes';

const DoctorsPage = () => {
  const { t } = useTranslation('doctors');
  const { user } = useAuth();
  const theme = useTheme();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [specializationId, setSpecializationId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] =
    useState<Doctor | null>(null);
  const [viewingDoctor, setViewingDoctor] =
    useState<Doctor | null>(null);
  const [deletingDoctor, setDeletingDoctor] =
    useState<Doctor | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  const canManage = user?.role === 'Admin';

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useDoctors({
    search: debouncedSearch || undefined,
    specializationId: specializationId || undefined,
    isActive:
      status === 'active'
        ? true
        : status === 'inactive'
          ? false
          : undefined,
    page,
    pageSize,
  });

  const { data: specializations = [] } = useSpecializations();

  const openCreate = () => {
    setEditingDoctor(null);
    setFormOpen(true);
  };

  const openEdit = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormOpen(true);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Stack sx={{ gap: 3 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            mb: 0.5,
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
            <MedicalServicesOutlined sx={{ fontSize: 26 }} />
          </Box>

          <Box sx={{ minWidth: 0 }}>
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
              {t('description')}
            </Typography>
          </Box>
        </Box>

        <DoctorsToolbar
          search={search}
          onSearchChange={setSearch}
          specializationId={specializationId}
          onSpecializationChange={(value) => {
            setSpecializationId(value);
            setPage(1);
          }}
          status={status}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          specializations={specializations}
          canManage={canManage}
          onAdd={openCreate}
          onRefresh={() => void refetch()}
        />

        {isError && (
          <Alert
            severity="error"
            action={
              <Typography
                component="button"
                onClick={() => void refetch()}
                sx={{
                  border: 0,
                  bgcolor: 'transparent',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                {t('retry')}
              </Typography>
            }
          >
            {t('loadError')}
          </Alert>
        )}

        {isLoading ? (
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              minHeight: 280,
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <>
            {isFetching && (
              <Typography
                sx={{
                  fontSize: 12,
                  color: 'text.secondary',
                }}
              >
                {t('updating')}
              </Typography>
            )}

            <DoctorsTable
              doctors={data?.items ?? []}
              totalCount={data?.totalCount ?? 0}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(value) => {
                setPageSize(value);
                setPage(1);
              }}
              canManage={canManage}
              onView={setViewingDoctor}
              onEdit={openEdit}
              onDelete={setDeletingDoctor}
            />
          </>
        )}
      </Stack>

      {canManage && (
        <>
          <DoctorFormDialog
            open={formOpen}
            doctor={editingDoctor}
            specializations={specializations}
            onClose={() => setFormOpen(false)}
            onSaved={() => setFormOpen(false)}
          />

          <DoctorDeleteDialog
            doctor={deletingDoctor}
            onClose={() => setDeletingDoctor(null)}
            onDeleted={() => {
              setDeletingDoctor(null);
              setPage(1);
            }}
          />
        </>
      )}

      <DoctorDetailsDialog
        doctor={viewingDoctor}
        onClose={() => setViewingDoctor(null)}
      />
    </Box>
  );
};

export default DoctorsPage;
