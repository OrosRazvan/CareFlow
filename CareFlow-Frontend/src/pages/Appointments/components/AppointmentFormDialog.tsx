
import { AxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';

import { api } from '../../../api/axiosInstance';
import {
  useCreateAppointment,
  useUpdateAppointment,
} from '../hooks/useAppointments';
import {
  appointmentSchema,
  toAppointmentPayload,
  toDateTimeLocal,
  type AppointmentFormValues,
} from '../schemas/appointmentSchema';
import type { Appointment } from '../types/appointmentTypes';

interface AppointmentFormDialogProps {
  appointment?: Appointment;
  onClose: () => void;
  onSaved: () => void;
}

interface PatientOption {
  id: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
}

interface DoctorOption {
  id: string;
  firstName: string;
  lastName: string;
  specializationName: string;
  isActive: boolean;
}

interface PagedOptions<T> {
  items: T[];
}

export const AppointmentFormDialog = ({
  appointment,
  onClose,
  onSaved,
}: AppointmentFormDialogProps) => {
  const { t } = useTranslation('appointments');
  const createMutation = useCreateAppointment();
  const updateMutation = useUpdateAppointment();

  const isEditing = Boolean(appointment);
  const isPending =
    createMutation.isPending || updateMutation.isPending;

  const patientsQuery = useQuery({
    queryKey: ['patients', 'appointment-options'],
    queryFn: async () => {
      const { data } = await api.get<
        PagedOptions<PatientOption>
      >('/patients', {
        params: { page: 1, pageSize: 100, isActive: true },
      });

      return data.items;
    },
  });

  const doctorsQuery = useQuery({
    queryKey: ['doctors', 'appointment-options'],
    queryFn: async () => {
      const { data } = await api.get<
        PagedOptions<DoctorOption>
      >('/doctors', {
        params: { page: 1, pageSize: 100, isActive: true },
      });

      return data.items;
    },
  });

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      patientId: appointment?.patientId ?? '',
      doctorId: appointment?.doctorId ?? '',
      startTime: appointment
        ? toDateTimeLocal(appointment.startTime)
        : '',
      endTime: appointment
        ? toDateTimeLocal(appointment.endTime)
        : '',
      reason: appointment?.reason ?? '',
      notes: appointment?.notes ?? '',
    },
  });

  const mutationError =
    createMutation.error ?? updateMutation.error;

  const errorMessage =
    mutationError instanceof AxiosError
      ? (
          mutationError.response?.data as
            | { message?: string }
            | undefined
        )?.message
      : undefined;

  const onSubmit = async (
    values: AppointmentFormValues,
  ) => {
    try {
      const payload = toAppointmentPayload(values);

      if (appointment) {
        await updateMutation.mutateAsync({
          id: appointment.id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      onSaved();
    } catch {
      return;
    }
  };

  return (
    <Dialog
      open
      onClose={isPending ? undefined : onClose}
      fullWidth
      maxWidth="sm"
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
        <DialogTitle
          sx={{
            px: 3,
            pt: 3,
            fontWeight: 750,
          }}
        >
          {t(isEditing ? 'form.editTitle' : 'form.createTitle')}
        </DialogTitle>

        <DialogContent sx={{ px: 3 }}>
          {mutationError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage ?? t('errors.save')}
            </Alert>
          )}

          {(patientsQuery.isError || doctorsQuery.isError) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {t('errors.options')}
            </Alert>
          )}

          <Stack sx={{ gap: 2.5, pt: 1 }}>
            <Controller
              name="patientId"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  size="small"
                  label={t('form.patient')}
                  error={Boolean(errors.patientId)}
                  helperText={
                    errors.patientId
                      ? t('validation.required')
                      : undefined
                  }
                >
                  {(patientsQuery.data ?? []).map(
                    (patient) => (
                      <MenuItem
                        key={patient.id}
                        value={patient.id}
                      >
                        {patient.firstName} {patient.lastName}
                      </MenuItem>
                    ),
                  )}
                  {appointment &&
                    !(patientsQuery.data ?? []).some(
                      (patient) =>
                        patient.id === appointment.patientId,
                    ) && (
                      <MenuItem value={appointment.patientId}>
                        {appointment.patientName}
                      </MenuItem>
                    )}
                </TextField>
              )}
            />

            <Controller
              name="doctorId"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  size="small"
                  label={t('form.doctor')}
                  error={Boolean(errors.doctorId)}
                  helperText={
                    errors.doctorId
                      ? t('validation.required')
                      : undefined
                  }
                >
                  {(doctorsQuery.data ?? []).map((doctor) => (
                    <MenuItem
                      key={doctor.id}
                      value={doctor.id}
                    >
                      {doctor.firstName} {doctor.lastName}
                      {' — '}
                      {doctor.specializationName}
                    </MenuItem>
                  ))}
                  {appointment &&
                    !(doctorsQuery.data ?? []).some(
                      (doctor) =>
                        doctor.id === appointment.doctorId,
                    ) && (
                      <MenuItem value={appointment.doctorId}>
                        {appointment.doctorName}
                      </MenuItem>
                    )}
                </TextField>
              )}
            />

            <Stack
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: '1fr 1fr',
                },
                gap: 2,
              }}
            >
              <TextField
                fullWidth
                size="small"
                type="datetime-local"
                label={t('form.startTime')}
                {...register('startTime')}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
                error={Boolean(errors.startTime)}
                helperText={
                  errors.startTime
                    ? t(
                        `validation.${errors.startTime.message}`,
                        {
                          defaultValue: t('validation.invalidDate'),
                        },
                      )
                    : undefined
                }
              />

              <TextField
                fullWidth
                size="small"
                type="datetime-local"
                label={t('form.endTime')}
                {...register('endTime')}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
                error={Boolean(errors.endTime)}
                helperText={
                  errors.endTime
                    ? t(
                        `validation.${errors.endTime.message}`,
                        {
                          defaultValue: t('validation.endAfterStart'),
                        },
                      )
                    : undefined
                }
              />
            </Stack>

            <TextField
              fullWidth
              size="small"
              label={t('form.reason')}
              {...register('reason')}
              error={Boolean(errors.reason)}
              helperText={
                errors.reason
                  ? t('validation.reason')
                  : undefined
              }
            />

            <TextField
              fullWidth
              multiline
              minRows={3}
              size="small"
              label={t('form.notes')}
              {...register('notes')}
              error={Boolean(errors.notes)}
              helperText={
                errors.notes
                  ? t('validation.notes')
                  : undefined
              }
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={onClose}
            disabled={isPending}
          >
            {t('actions.cancel')}
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={
              isPending ||
              patientsQuery.isPending ||
              doctorsQuery.isPending ||
              patientsQuery.isError ||
              doctorsQuery.isError
            }
            startIcon={
              isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t(isEditing ? 'actions.save' : 'actions.create')}
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  );
};
