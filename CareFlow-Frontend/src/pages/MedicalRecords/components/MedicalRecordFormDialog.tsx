
import { useMemo, useState } from 'react';
import { AxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { api } from '../../../api/axiosInstance';
import {
  useCreateMedicalRecord,
  useUpdateMedicalRecord,
} from '../hooks/useMedicalRecords';
import {
  getMedicalRecordDefaultValues,
  medicalRecordSchema,
  toCreateMedicalRecordPayload,
  toUpdateMedicalRecordPayload,
  type MedicalRecordFormValues,
} from '../schemas/medicalRecordSchema';
import type {
  MedicalRecord,
  MedicalRecordAppointmentOption,
  MedicalRecordPatientOption,
} from '../types/medicalRecordTypes';

interface MedicalRecordFormDialogProps {
  record?: MedicalRecord;
  onClose: () => void;
  onSaved: () => void;
}

const toLocalDateTime = (value: string) => {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

export const MedicalRecordFormDialog = ({
  record,
  onClose,
  onSaved,
}: MedicalRecordFormDialogProps) => {
  const { t } = useTranslation('medicalRecords');
  const [dateError, setDateError] = useState(false);

  const createMutation = useCreateMedicalRecord();
  const updateMutation = useUpdateMedicalRecord();
  const mutation = record ? updateMutation : createMutation;

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<MedicalRecordFormValues>({
    resolver: zodResolver(medicalRecordSchema),
    defaultValues: record
      ? {
          patientId: record.patientId,
          appointmentId: record.appointmentId ?? '',
          consultationDate: toLocalDateTime(
            record.consultationDate,
          ),
          symptoms: record.symptoms,
          diagnosis: record.diagnosis,
          treatment: record.treatment ?? '',
          notes: record.notes ?? '',
          recommendations: record.recommendations ?? '',
        }
      : getMedicalRecordDefaultValues(),
  });

  const patientId = watch('patientId');

  const patientsQuery = useQuery({
    queryKey: ['medical-records', 'patient-options'],
    queryFn: async () => {
      const { data } = await api.get<{
        items: MedicalRecordPatientOption[];
      }>('/patients', {
        params: {
          isActive: true,
          page: 1,
          pageSize: 100,
        },
      });

      return data.items;
    },
    enabled: !record,
  });

  const appointmentsQuery = useQuery({
    queryKey: [
      'medical-records',
      'completed-appointments',
      patientId,
    ],
    queryFn: async () => {
      const { data } = await api.get<{
        items: MedicalRecordAppointmentOption[];
      }>('/appointments', {
        params: {
          patientId,
          status: 3,
          page: 1,
          pageSize: 100,
        },
      });

      return data.items;
    },
    enabled: !record && Boolean(patientId),
  });

  const appointments = useMemo(
    () =>
      (appointmentsQuery.data ?? []).filter(
        (appointment) =>
          appointment.patientId === patientId &&
          appointment.status === 3 &&
          !appointment.hasMedicalRecord,
      ),
    [appointmentsQuery.data, patientId],
  );

  const errorMessage =
    mutation.error instanceof AxiosError
      ? (
          mutation.error.response?.data as
            | { message?: string }
            | undefined
        )?.message
      : undefined;

  const onSubmit = async (values: MedicalRecordFormValues) => {
    const consultationTime = new Date(
      values.consultationDate,
    ).getTime();

    if (
      !Number.isFinite(consultationTime) ||
      consultationTime > Date.now()
    ) {
      setDateError(true);
      return;
    }

    setDateError(false);

    if (
      !record &&
      values.appointmentId &&
      !appointments.some(
        (appointment) => appointment.id === values.appointmentId,
      )
    ) {
      return;
    }

    try {
      if (record) {
        await updateMutation.mutateAsync({
          id: record.id,
          payload: toUpdateMedicalRecordPayload(values),
        });
      } else {
        await createMutation.mutateAsync(
          toCreateMedicalRecordPayload(values),
        );
      }

      onSaved();
    } catch {
      return;
    }
  };

  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        paper: { sx: { borderRadius: 3 } },
      }}
    >
      <Stack
        component="form"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
        sx={{ display: 'flex' }}
      >
        <DialogTitle sx={{ px: 3, pt: 3, fontWeight: 750 }}>
          {t(record ? 'form.editTitle' : 'form.createTitle')}
        </DialogTitle>

        <DialogContent sx={{ px: 3 }}>
          <Typography
            sx={{
              fontSize: 13,
              color: 'text.secondary',
              mb: 3,
            }}
          >
            {t('form.subtitle')}
          </Typography>

          {mutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage ?? t('errors.save')}
            </Alert>
          )}

          {!record &&
            (patientsQuery.isError ||
              appointmentsQuery.isError) && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {t('errors.options')}
              </Alert>
            )}

          <Stack sx={{ display: 'flex', gap: 2.5, pt: 0.5 }}>
            {record ? (
              <TextField
                label={t('form.patient')}
                value={record.patientName}
                disabled
              />
            ) : (
              <Controller
                name="patientId"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    label={t('form.patient')}
                    value={field.value}
                    onChange={(event) => {
                      field.onChange(event.target.value);
                      setValue('appointmentId', '');
                    }}
                    error={Boolean(errors.patientId)}
                    helperText={
                      errors.patientId
                        ? t('validation.required')
                        : undefined
                    }
                    disabled={patientsQuery.isPending}
                  >
                    {patientsQuery.data?.map((patient) => (
                      <MenuItem
                        key={patient.id}
                        value={patient.id}
                      >
                        {patient.firstName} {patient.lastName}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            )}

            {!record && (
              <Controller
                name="appointmentId"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    label={t('form.appointment')}
                    value={
                      appointments.some(
                        (item) => item.id === field.value,
                      )
                        ? field.value
                        : ''
                    }
                    onChange={field.onChange}
                    disabled={
                      !patientId ||
                      appointmentsQuery.isPending
                    }
                    helperText={t('form.appointmentHint')}
                  >
                    <MenuItem value="">
                      {t('form.noAppointment')}
                    </MenuItem>

                    {appointments.map((appointment) => (
                      <MenuItem
                        key={appointment.id}
                        value={appointment.id}
                      >
                        {new Date(
                          appointment.startTime,
                        ).toLocaleString()}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            )}

            <TextField
              type="datetime-local"
              label={t('form.consultationDate')}
              {...register('consultationDate', {
                onChange: () => setDateError(false),
              })}
              error={
                Boolean(errors.consultationDate) || dateError
              }
              helperText={
                dateError
                  ? t('validation.futureDate')
                  : errors.consultationDate
                    ? t('validation.required')
                    : undefined
              }
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  md: 'repeat(2, minmax(0, 1fr))',
                },
                gap: 2.5,
              }}
            >
              <TextField
                multiline
                minRows={4}
                label={t('form.symptoms')}
                {...register('symptoms')}
                error={Boolean(errors.symptoms)}
                helperText={
                  errors.symptoms
                    ? t('validation.requiredText')
                    : undefined
                }
              />

              <TextField
                multiline
                minRows={4}
                label={t('form.diagnosis')}
                {...register('diagnosis')}
                error={Boolean(errors.diagnosis)}
                helperText={
                  errors.diagnosis
                    ? t('validation.requiredText')
                    : undefined
                }
              />
            </Box>

            <TextField
              multiline
              minRows={3}
              label={t('form.treatment')}
              {...register('treatment')}
              error={Boolean(errors.treatment)}
              helperText={
                errors.treatment
                  ? t('validation.maxLength')
                  : undefined
              }
            />

            <TextField
              multiline
              minRows={3}
              label={t('form.recommendations')}
              {...register('recommendations')}
              error={Boolean(errors.recommendations)}
              helperText={
                errors.recommendations
                  ? t('validation.maxLength')
                  : undefined
              }
            />

            <TextField
              multiline
              minRows={3}
              label={t('form.notes')}
              {...register('notes')}
              error={Boolean(errors.notes)}
              helperText={
                errors.notes
                  ? t('validation.maxLength')
                  : undefined
              }
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={onClose}
            disabled={mutation.isPending}
          >
            {t('actions.cancel')}
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={
              mutation.isPending ||
              (!record && patientsQuery.isPending)
            }
            startIcon={
              mutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t(record ? 'actions.save' : 'actions.create')}
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  );
};
