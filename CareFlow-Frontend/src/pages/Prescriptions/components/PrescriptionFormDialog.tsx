
import { useState } from 'react';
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
  Typography,
} from '@mui/material';

import { api } from '../../../api/axiosInstance';
import {
  useCreatePrescription,
  useUpdatePrescription,
} from '../hooks/usePrescriptions';
import {
  getPrescriptionDefaultValues,
  prescriptionSchema,
  toCreatePrescriptionPayload,
  toUpdatePrescriptionPayload,
  type PrescriptionFormValues,
} from '../schemas/prescriptionSchema';
import type {
  Prescription,
  PrescriptionMedicalRecordOption,
} from '../types/prescriptionTypes';

interface PrescriptionFormDialogProps {
  prescription?: Prescription;
  onClose: () => void;
  onSaved: () => void;
}

export const PrescriptionFormDialog = ({
  prescription,
  onClose,
  onSaved,
}: PrescriptionFormDialogProps) => {
  const { t, i18n } = useTranslation('prescriptions');
  const [recordError, setRecordError] = useState(false);

  const createMutation = useCreatePrescription();
  const updateMutation = useUpdatePrescription();
  const mutation = prescription
    ? updateMutation
    : createMutation;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PrescriptionFormValues>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: getPrescriptionDefaultValues(prescription),
  });

  const recordsQuery = useQuery({
    queryKey: ['prescriptions', 'medical-record-options'],
    queryFn: async () => {
      const { data } = await api.get<{
        items: PrescriptionMedicalRecordOption[];
      }>('/medical-records', {
        params: {
          page: 1,
          pageSize: 100,
        },
      });

      return data.items;
    },
    enabled: !prescription,
  });

  const errorMessage =
    mutation.error instanceof AxiosError
      ? (
          mutation.error.response?.data as
            | { message?: string }
            | undefined
        )?.message
      : undefined;

  const onSubmit = async (values: PrescriptionFormValues) => {
    if (!prescription && !values.medicalRecordId) {
      setRecordError(true);
      return;
    }

    setRecordError(false);

    try {
      if (prescription) {
        await updateMutation.mutateAsync({
          id: prescription.id,
          payload: toUpdatePrescriptionPayload(values),
        });
      } else {
        await createMutation.mutateAsync(
          toCreatePrescriptionPayload(values),
        );
      }

      onSaved();
    } catch {
      return;
    }
  };

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(
      i18n.language.startsWith('ro') ? 'ro-RO' : 'en-US',
    );

  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: { borderRadius: 3 },
        },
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
          {t(
            prescription
              ? 'form.editTitle'
              : 'form.createTitle',
          )}
        </DialogTitle>

        <DialogContent sx={{ px: 3 }}>
          <Typography
            sx={{
              mb: 3,
              fontSize: 13,
              color: 'text.secondary',
            }}
          >
            {t('form.subtitle')}
          </Typography>

          {mutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage ?? t('errors.save')}
            </Alert>
          )}

          {!prescription && recordsQuery.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {t('errors.records')}
            </Alert>
          )}

          <Stack sx={{ display: 'flex', gap: 2.5, pt: 0.5 }}>
            {prescription ? (
              <TextField
                label={t('form.medicalRecord')}
                value={`${prescription.patientName} - ${prescription.diagnosis}`}
                disabled
              />
            ) : (
              <Controller
                name="medicalRecordId"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    label={t('form.medicalRecord')}
                    value={field.value}
                    onChange={(event) => {
                      field.onChange(event.target.value);
                      setRecordError(false);
                    }}
                    disabled={recordsQuery.isPending}
                    error={recordError}
                    helperText={
                      recordError
                        ? t('validation.required')
                        : t('form.medicalRecordHint')
                    }
                  >
                    <MenuItem value="">
                      {t('form.selectRecord')}
                    </MenuItem>

                    {recordsQuery.data?.map((record) => (
                      <MenuItem
                        key={record.id}
                        value={record.id}
                      >
                        {record.patientName} -{' '}
                        {formatDate(record.consultationDate)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            )}

            <TextField
              label={t('form.medicationName')}
              {...register('medicationName')}
              error={Boolean(errors.medicationName)}
              helperText={
                errors.medicationName
                  ? t('validation.medication')
                  : undefined
              }
            />

            <TextField
              label={t('form.dosage')}
              {...register('dosage')}
              error={Boolean(errors.dosage)}
              helperText={
                errors.dosage
                  ? t('validation.required')
                  : undefined
              }
            />

            <TextField
              label={t('form.frequency')}
              {...register('frequency')}
              error={Boolean(errors.frequency)}
              helperText={
                errors.frequency
                  ? t('validation.required')
                  : undefined
              }
            />

            <TextField
              type="number"
              label={t('form.durationDays')}
              {...register('durationDays')}
              error={Boolean(errors.durationDays)}
              helperText={
                errors.durationDays
                  ? t('validation.duration')
                  : t('form.durationHint')
              }
              slotProps={{
                htmlInput: {
                  min: 1,
                  max: 3650,
                  step: 1,
                },
              }}
            />

            <TextField
              multiline
              minRows={3}
              label={t('form.instructions')}
              {...register('instructions')}
              error={Boolean(errors.instructions)}
              helperText={
                errors.instructions
                  ? t('validation.instructions')
                  : undefined
              }
            />
          </Stack>
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            pb: 3,
            gap: 1,
          }}
        >
          <Button
            onClick={onClose}
            disabled={mutation.isPending}
            sx={{
              textTransform: 'none',
            }}
          >
            {t('actions.cancel')}
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={
              mutation.isPending ||
              (!prescription &&
                (recordsQuery.isPending ||
                  recordsQuery.isError))
            }
            startIcon={
              mutation.isPending ? (
                <CircularProgress
                  size={16}
                  color="inherit"
                />
              ) : undefined
            }
            sx={{
              textTransform: 'none',
              borderRadius: 2,
            }}
          >
            {t(
              prescription
                ? 'actions.save'
                : 'actions.create',
            )}
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  );
};
