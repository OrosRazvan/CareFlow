
import { z } from 'zod';

import type {
  CreatePrescriptionPayload,
  Prescription,
  UpdatePrescriptionPayload,
} from '../types/prescriptionTypes';

export const prescriptionSchema = z.object({
  medicalRecordId: z.string(),
  medicationName: z.string().trim().min(2).max(200),
  dosage: z.string().trim().min(1).max(200),
  frequency: z.string().trim().min(1).max(200),
  durationDays: z.string().refine(
    (value) =>
      value === '' ||
      (/^\d+$/.test(value) &&
        Number(value) >= 1 &&
        Number(value) <= 3650),
    { message: 'invalidDuration' },
  ),
  instructions: z.string().max(2000),
});

export type PrescriptionFormValues = z.infer<
  typeof prescriptionSchema
>;

export const getPrescriptionDefaultValues = (
  prescription?: Prescription,
): PrescriptionFormValues => ({
  medicalRecordId: prescription?.medicalRecordId ?? '',
  medicationName: prescription?.medicationName ?? '',
  dosage: prescription?.dosage ?? '',
  frequency: prescription?.frequency ?? '',
  durationDays:
    prescription?.durationDays?.toString() ?? '',
  instructions: prescription?.instructions ?? '',
});

const getCommonPayload = (
  values: PrescriptionFormValues,
): UpdatePrescriptionPayload => ({
  medicationName: values.medicationName.trim(),
  dosage: values.dosage.trim(),
  frequency: values.frequency.trim(),
  durationDays:
    values.durationDays === ''
      ? null
      : Number(values.durationDays),
  instructions: values.instructions.trim() || null,
});

export const toCreatePrescriptionPayload = (
  values: PrescriptionFormValues,
): CreatePrescriptionPayload => ({
  medicalRecordId: values.medicalRecordId,
  ...getCommonPayload(values),
});

export const toUpdatePrescriptionPayload = (
  values: PrescriptionFormValues,
): UpdatePrescriptionPayload => getCommonPayload(values);
