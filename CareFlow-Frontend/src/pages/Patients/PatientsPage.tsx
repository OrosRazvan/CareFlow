
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Paper } from '@mui/material';

import { useAuth } from '../../hooks/useAuth';
import { usePatients } from './hooks/usePatients';
import type { Patient } from './types/patientTypes';

import { PatientsHeader } from './components/PatientsHeader';
import {
  PatientsToolbar,
  type PatientStatusFilter,
} from './components/PatientsToolbar';
import { PatientsTable } from './components/PatientsTable';
import { PatientFormDialog } from './components/PatientFormDialog';
import { PatientDetailsDialog } from './components/PatientDetailsDialog';
import { PatientDeleteDialog } from './components/PatientDeleteDialog';

const PatientsPage = () => {
  const { t, i18n } = useTranslation('patients');
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState<PatientStatusFilter>('all');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);

  const canManage =
    user?.role === 'Admin' || user?.role === 'Receptionist';

  const canDelete = user?.role === 'Admin';

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(0);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  const query = usePatients({
    search: debouncedSearch || undefined,
    isActive:
      status === 'all' ? undefined : status === 'active',
    page: page + 1,
    pageSize,
  });

  const patients = query.data?.items ?? [];
  const totalCount = query.data?.totalCount ?? 0;

  const locale =
    i18n.resolvedLanguage === 'ro' ? 'ro-RO' : 'en-US';

  const openCreate = () => {
    setEditingPatient(null);
    setFormOpen(true);
  };

  const openEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingPatient(null);
  };

  const changeStatus = (value: PatientStatusFilter) => {
    setStatus(value);
    setPage(0);
  };

  const changePageSize = (value: number) => {
    setPageSize(value);
    setPage(0);
  };

  return (
    <>
      <PatientsHeader
        canManage={canManage}
        onAdd={openCreate}
      />

      <Paper
        variant="outlined"
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <PatientsToolbar
          totalCount={totalCount}
          search={search}
          status={status}
          isFetching={query.isFetching}
          onSearchChange={setSearch}
          onStatusChange={changeStatus}
          onRefresh={() => void query.refetch()}
        />

        {query.isError && (
          <Alert severity="error" sx={{ mx: 2, mb: 2 }}>
            {t('errors.load')}
          </Alert>
        )}

        <PatientsTable
          patients={patients}
          totalCount={totalCount}
          page={page}
          pageSize={pageSize}
          isPending={query.isPending}
          canManage={canManage}
          canDelete={canDelete}
          locale={locale}
          onPageChange={setPage}
          onPageSizeChange={changePageSize}
          onView={setDetailsId}
          onEdit={openEdit}
          onDelete={setDeletingPatient}
        />
      </Paper>

      {canManage && (
        <PatientFormDialog
          open={formOpen}
          patient={editingPatient}
          onClose={closeForm}
          onSaved={closeForm}
        />
      )}

      <PatientDetailsDialog
        patientId={detailsId}
        onClose={() => setDetailsId(null)}
      />

      {canDelete && (
        <PatientDeleteDialog
          patient={deletingPatient}
          onClose={() => setDeletingPatient(null)}
          onDeleted={() => {
            setDeletingPatient(null);
            setPage(0);
          }}
        />
      )}
    </>
  );
};

export default PatientsPage;
