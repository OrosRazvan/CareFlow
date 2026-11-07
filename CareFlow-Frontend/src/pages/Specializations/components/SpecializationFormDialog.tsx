import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { AxiosError } from 'axios';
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
  Switch,
  TextField,
  Typography,
} from '@mui/material';

import {
  specializationSchema,
  type SpecializationFormValues,
} from '../schemas/specializationSchema';
import {
  useCreateSpecialization,
  useUpdateSpecialization,
} from '../hooks/useSpecializations';
import type {
  Specialization,
  SpecializationPayload,
} from '../types/specializationTypes';

interface SpecializationFormDialogProps {
  open: boolean;
  specialization: Specialization | null;
  onClose: () => void;
  onSaved: () => void;
}

export const SpecializationFormDialog = ({
  open,
  specialization,
  onClose,
  onSaved,
}: SpecializationFormDialogProps) => {
  const { t } = useTranslation('specializations');

  const createMutation = useCreateSpecialization();
  const updateMutation = useUpdateSpecialization();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SpecializationFormValues>({
    resolver: zodResolver(specializationSchema),
    defaultValues: {
      name: '',
      description: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;

    reset({
      name: specialization?.name ?? '',
      description: specialization?.description ?? '',
      isActive: specialization?.isActive ?? true,
    });

    createMutation.reset();
    updateMutation.reset();
  }, [open, specialization, reset]);

  const busy =
    createMutation.isPending ||
    updateMutation.isPending;

  const error =
    createMutation.error ?? updateMutation.error;

  const getErrorMessage = () => {
    if (!error) return null;

    if (error instanceof AxiosError) {
      const message = (
        error.response?.data as
          | { message?: string }
          | undefined
      )?.message;

      return message ?? t('errors.save');
    }

    return t('errors.save');
  };

  const onSubmit = async (
    values: SpecializationFormValues,
  ) => {
    const payload: SpecializationPayload = {
      name: values.name.trim(),
      description: values.description.trim() || null,
      isActive: values.isActive,
    };

    try {
      if (specialization) {
        await updateMutation.mutateAsync({
          id: specialization.id,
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
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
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
            px: 3,
            pt: 3,
            pb: 1,
            fontWeight: 750,
          }}
        >
          {t(
            specialization
              ? 'form.editTitle'
              : 'form.createTitle',
          )}
        </DialogTitle>

        <DialogContent sx={{ px: 3, pt: 2 }}>
          <Typography
            sx={{
              mb: 3,
              fontSize: 13,
              color: 'text.secondary',
            }}
          >
            {t('form.subtitle')}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {getErrorMessage()}
            </Alert>
          )}

          <TextField
            label={t('form.name')}
            {...register('name')}
            error={Boolean(errors.name)}
            helperText={
              errors.name
                ? t('validation.name')
                : undefined
            }
            sx={{ mb: 2.5 }}
          />

          <TextField
            label={t('form.description')}
            multiline
            minRows={4}
            {...register('description')}
            error={Boolean(errors.description)}
            helperText={
              errors.description
                ? t('validation.description')
                : t('form.descriptionHint')
            }
            sx={{ mb: 2 }}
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
                label={t('form.isActive')}
                sx={{
                  ml: 0,
                  '& .MuiFormControlLabel-label': {
                    fontSize: 13,
                  },
                }}
              />
            )}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={onClose}
            disabled={busy}
            sx={{ color: 'text.secondary' }}
          >
            {t('actions.cancel')}
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={busy}
            startIcon={
              busy ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t(
              specialization
                ? 'actions.save'
                : 'actions.create',
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};