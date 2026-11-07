
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
  Divider,
  FormControlLabel,
  MenuItem,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { CloseRounded, SaveOutlined } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import axios from 'axios';

import type { Patient } from '../types/patientTypes';
import { patientGenders } from '../types/patientTypes';
import {
  defaultPatientValues,
  patientSchema,
  toPatientPayload,
  type PatientFormValues,
} from '../schemas/patientSchema';
import {
  useCreatePatient,
  useUpdatePatient,
} from '../hooks/usePatients';

interface PatientFormDialogProps {
  open: boolean;
  patient: Patient | null;
  onClose: () => void;
  onSaved: () => void;
}

type PatientTextField =
  | 'firstName'
  | 'lastName'
  | 'phoneNumber'
  | 'email'
  | 'address'
  | 'emergencyContactName'
  | 'emergencyContactPhone'
  | 'allergies'
  | 'chronicConditions';

export const PatientFormDialog = ({
  open,
  patient,
  onClose,
  onSaved,
}: PatientFormDialogProps) => {
  const { t } = useTranslation('patients');
  const createMutation = useCreatePatient();
  const updateMutation = useUpdatePatient();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: defaultPatientValues,
  });

  useEffect(() => {
    if (!open) return;

    reset(
      patient
        ? {
            firstName: patient.firstName,
            lastName: patient.lastName,
            dateOfBirth: patient.dateOfBirth,
            gender: patient.gender,
            phoneNumber: patient.phoneNumber ?? '',
            email: patient.email ?? '',
            address: patient.address ?? '',
            emergencyContactName:
              patient.emergencyContactName ?? '',
            emergencyContactPhone:
              patient.emergencyContactPhone ?? '',
            allergies: patient.allergies ?? '',
            chronicConditions: patient.chronicConditions ?? '',
            isActive: patient.isActive,
          }
        : defaultPatientValues,
    );

    createMutation.reset();
    updateMutation.reset();
  }, [open, patient, reset]);

  const mutation = patient ? updateMutation : createMutation;
  const busy = createMutation.isPending || updateMutation.isPending;
  const error = createMutation.error ?? updateMutation.error;

  const errorMessage = axios.isAxiosError(error)
    ? error.response?.data?.message
    : null;

  const submit = async (values: PatientFormValues) => {
    const payload = toPatientPayload(values);

    try {
      if (patient) {
        await updateMutation.mutateAsync({
          id: patient.id,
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

  const renderField = (
    name: PatientTextField,
    multiline = false,
    ) => (
    <Controller
        key={name}
        name={name}
        control={control}
        render={({ field }) => (
        <TextField
            {...field}
            label={t(`fields.${name}`)}
            size="small"
            fullWidth
            multiline={multiline}
            minRows={multiline ? 3 : undefined}
            error={Boolean(errors[name])}
            helperText={
            errors[name]
                ? t(`validation.${errors[name]?.message}`, {
                    defaultValue: t('validation.invalid'),
                })
                : undefined
            }
        />
        )}
    />
    );

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="md"
      scroll="paper"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          px: 3,
          py: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography variant="h6">
            {t(patient ? 'actions.edit' : 'actions.add')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('form.subtitle')}
          </Typography>
        </Box>
        <IconButton onClick={onClose} disabled={busy}>
          <CloseRounded />
        </IconButton>
      </DialogTitle>

      <Divider />

      <Box component="form" onSubmit={handleSubmit(submit)} noValidate>
        <DialogContent
          sx={{
            px: 3,
            py: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          {mutation.isError && (
            <Alert severity="error">
              {errorMessage || t('errors.save')}
            </Alert>
          )}

          <Box>
            <Typography sx={{ mb: 2, fontWeight: 700 }}>
              {t('form.personal')}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                },
                gap: 2,
              }}
            >
              {renderField('firstName')}
              {renderField('lastName')}

              <Controller
                name="dateOfBirth"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="date"
                    size="small"
                    label={t('fields.dateOfBirth')}
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: {
                        max: new Date().toISOString().slice(0, 10),
                      },
                    }}
                    error={Boolean(errors.dateOfBirth)}
                    helperText={
                      errors.dateOfBirth
                        ? t(
                            `validation.${errors.dateOfBirth.message}`,
                            { defaultValue: t('validation.invalid') },
                          )
                        : undefined
                    }
                  />
                )}
              />

              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    label={t('fields.gender')}
                    size="small"
                    value={field.value}
                    onChange={(event) =>
                      field.onChange(Number(event.target.value))
                    }
                  >
                    {patientGenders.map((gender) => (
                      <MenuItem
                        key={gender.value}
                        value={gender.value}
                      >
                        {t(`gender.${gender.label}`)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Box>
          </Box>

          <Divider />

          <Box>
            <Typography sx={{ mb: 2, fontWeight: 700 }}>
              {t('form.contact')}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                },
                gap: 2,
              }}
            >
              {renderField('phoneNumber')}
              {renderField('email')}
              <Box sx={{ gridColumn: '1 / -1' }}>
                {renderField('address')}
              </Box>
            </Box>
          </Box>

          <Divider />

          <Box>
            <Typography sx={{ mb: 2, fontWeight: 700 }}>
              {t('form.emergency')}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                },
                gap: 2,
              }}
            >
              {renderField('emergencyContactName')}
              {renderField('emergencyContactPhone')}
            </Box>
          </Box>

          <Divider />

          <Box>
            <Typography sx={{ mb: 2, fontWeight: 700 }}>
              {t('form.medical')}
            </Typography>
            <Box sx={{ display: 'grid', gap: 2 }}>
              {renderField('allergies', true)}
              {renderField('chronicConditions', true)}
            </Box>
          </Box>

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
                label={t('fields.isActive')}
              />
            )}
          />
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2.5, gap: 1 }}>
          <Button
            variant="outlined"
            color="inherit"
            onClick={onClose}
            disabled={busy}
          >
            {t('actions.cancel')}
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={
              busy ? (
                <CircularProgress size={17} color="inherit" />
              ) : (
                <SaveOutlined />
              )
            }
            disabled={busy}
          >
            {t('actions.save')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
