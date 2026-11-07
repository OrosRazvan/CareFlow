
import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

import {
  useCreateDoctor,
  useUpdateDoctor,
} from '../hooks/useDoctors';
import {
  doctorDefaultValues,
  doctorSchema,
  toDoctorPayload,
  type DoctorFormValues,
} from '../schemas/doctorSchema';
import type {
  Doctor,
  SpecializationOption,
} from '../types/doctorTypes';

interface DoctorFormDialogProps {
  open: boolean;
  doctor: Doctor | null;
  specializations: SpecializationOption[];
  onClose: () => void;
  onSaved: () => void;
}

export const DoctorFormDialog = ({
  open,
  doctor,
  specializations,
  onClose,
  onSaved,
}: DoctorFormDialogProps) => {
  const { t } = useTranslation('doctors');
  const createDoctor = useCreateDoctor();
  const updateDoctor = useUpdateDoctor();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: doctorDefaultValues,
  });

  useEffect(() => {
    if (!open) return;

    reset(
      doctor
        ? {
            userId: doctor.userId ?? '',
            specializationId: doctor.specializationId,
            firstName: doctor.firstName,
            lastName: doctor.lastName,
            email: doctor.email,
            phoneNumber: doctor.phoneNumber ?? '',
            licenseNumber: doctor.licenseNumber ?? '',
            biography: doctor.biography ?? '',
            isActive: doctor.isActive,
          }
        : doctorDefaultValues,
    );

    createDoctor.reset();
    updateDoctor.reset();
  }, [open, doctor, reset]);

  const isPending =
    createDoctor.isPending || updateDoctor.isPending;

  const error = createDoctor.error || updateDoctor.error;

  const errorMessage = axios.isAxiosError(error)
    ? error.response?.data?.message || t('saveError')
    : t('saveError');

  const onSubmit = async (values: DoctorFormValues) => {
    const payload = toDoctorPayload(values);

    try {
      if (doctor) {
        await updateDoctor.mutateAsync({
          id: doctor.id,
          payload,
        });
      } else {
        await createDoctor.mutateAsync(payload);
      }

      onSaved();
    } catch {
      return;
    }
  };

  const fields = [
    { name: 'firstName', label: t('fields.firstName') },
    { name: 'lastName', label: t('fields.lastName') },
    { name: 'email', label: t('fields.email') },
    { name: 'phoneNumber', label: t('fields.phoneNumber') },
    { name: 'licenseNumber', label: t('fields.licenseNumber') },
    { name: 'userId', label: t('fields.userId') },
  ] as const;

  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: { borderRadius: 3 },
        },
      }}
    >
      <Box
        component="form"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
      >
        <DialogTitle
          sx={{
            fontSize: 21,
            fontWeight: 750,
            px: 3,
            pt: 3,
          }}
        >
          {t(doctor ? 'editDoctor' : 'addDoctor')}
        </DialogTitle>

        <DialogContent sx={{ px: 3, pt: '16px !important' }}>
          <Stack sx={{ gap: 2.25 }}>
            {error && (
              <Alert severity="error">{errorMessage}</Alert>
            )}

            <Stack
              sx={{
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 2,
              }}
            >
              {fields.slice(0, 2).map((field) => (
                <Controller
                  key={field.name}
                  name={field.name}
                  control={control}
                  render={({ field: input }) => (
                    <TextField
                      {...input}
                      label={field.label}
                      size="small"
                      required
                      error={Boolean(errors[field.name])}
                      helperText={errors[field.name]?.message}
                    />
                  )}
                />
              ))}
            </Stack>

            <Controller
              name="specializationId"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  size="small"
                  label={t('fields.specialization')}
                  required
                  error={Boolean(errors.specializationId)}
                  helperText={errors.specializationId?.message}
                >
                  {specializations
                    .filter(
                      (item) =>
                        item.isActive ||
                        item.id === doctor?.specializationId,
                    )
                    .map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                </TextField>
              )}
            />

            {fields.slice(2).map((field) => (
              <Controller
                key={field.name}
                name={field.name}
                control={control}
                render={({ field: input }) => (
                  <TextField
                    {...input}
                    label={field.label}
                    size="small"
                    error={Boolean(errors[field.name])}
                    helperText={
                      errors[field.name]?.message ||
                      (field.name === 'userId'
                        ? t('userIdHint')
                        : undefined)
                    }
                    required={field.name === 'email'}
                  />
                )}
              />
            ))}

            <Controller
              name="biography"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t('fields.biography')}
                  multiline
                  minRows={3}
                  error={Boolean(errors.biography)}
                  helperText={errors.biography?.message}
                />
              )}
            />

            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(_, checked) =>
                        field.onChange(checked)
                      }
                    />
                  }
                  label={t('activeDoctor')}
                />
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
          <Button
            onClick={onClose}
            disabled={isPending}
            color="inherit"
          >
            {t('cancel')}
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={isPending}
            startIcon={
              isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t('save')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
