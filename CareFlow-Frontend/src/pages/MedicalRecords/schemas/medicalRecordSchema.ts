
import { z } from 'zod';

import type {
  CreateMedicalRecordPayload,
  UpdateMedicalRecordPayload,
} from '../types/medicalRecordTypes';

export const medicalRecordSchema = z.object({
  patientId: z.string().min(1, 'required'),
  appointmentId: z.string(),
  consultationDate: z.string().min(1, 'required'),
  symptoms: z.string().trim().min(3).max(2000),
  diagnosis: z.string().trim().min(3).max(2000),
  treatment: z.string().trim().max(3000),
  notes: z.string().trim().max(3000),
  recommendations: z.string().trim().max(3000),
});

export type MedicalRecordFormValues = z.infer<
  typeof medicalRecordSchema
>;

export const getMedicalRecordDefaultValues =
  (): MedicalRecordFormValues => ({
    patientId: '',
    appointmentId: '',
    consultationDate: '',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    notes: '',
    recommendations: '',
  });

const optionalText = (value: string) =>
  value.trim() || null;

export const toCreateMedicalRecordPayload = (
  values: MedicalRecordFormValues,
): CreateMedicalRecordPayload => ({
  patientId: values.patientId,
  appointmentId: values.appointmentId || null,
  consultationDate: new Date(
    values.consultationDate,
  ).toISOString(),
  symptoms: values.symptoms.trim(),
  diagnosis: values.diagnosis.trim(),
  treatment: optionalText(values.treatment),
  notes: optionalText(values.notes),
  recommendations: optionalText(values.recommendations),
});

export const toUpdateMedicalRecordPayload = (
  values: MedicalRecordFormValues,
): UpdateMedicalRecordPayload => ({
  consultationDate: new Date(
    values.consultationDate,
  ).toISOString(),
  symptoms: values.symptoms.trim(),
  diagnosis: values.diagnosis.trim(),
  treatment: optionalText(values.treatment),
  notes: optionalText(values.notes),
  recommendations: optionalText(values.recommendations),
});
