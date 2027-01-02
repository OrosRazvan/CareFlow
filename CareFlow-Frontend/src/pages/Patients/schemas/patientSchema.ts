
import { z } from 'zod';
import { patientGenders } from '../types/patientTypes';
import type { PatientPayload } from '../types/patientTypes';

const optionalText = (max: number) =>
  z.string().trim().max(max);

const optionalPhone = z
  .string()
  .trim()
  .max(30)
  .refine(
    (value) =>
      !value ||
      /^\+?[0-9()\s.-]{6,30}$/.test(value),
    'invalidPhone',
  );

const optionalEmail = z
  .string()
  .trim()
  .max(255)
  .refine(
    (value) =>
      !value ||
      z.email().safeParse(value).success,
    'invalidEmail',
  );

export const patientSchema = z.object({
  firstName: z.string().trim().min(2).max(100),
  lastName: z.string().trim().min(2).max(100),
  dateOfBirth: z
    .string()
    .min(1, 'required')
    .refine(
      (value) =>
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
        new Date(`${value}T00:00:00Z`)
          .toISOString()
          .slice(0, 10) === value,
      'invalidDate',
    )
    .refine(
      (value) => value <= new Date().toISOString().slice(0, 10),
      'futureDate',
    ),
  gender: z.number().refine((value) =>
    patientGenders.some((gender) => gender.value === value),
  ),
  phoneNumber: optionalPhone,
  email: optionalEmail,
  address: optionalText(500),
  emergencyContactName: optionalText(200),
  emergencyContactPhone: optionalPhone,
  allergies: optionalText(2000),
  chronicConditions: optionalText(2000),
  isActive: z.boolean(),
});

export type PatientFormValues = z.infer<typeof patientSchema>;

export const defaultPatientValues: PatientFormValues = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: patientGenders[0].value,
  phoneNumber: '',
  email: '',
  address: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  allergies: '',
  chronicConditions: '',
  isActive: true,
};

export const toPatientPayload = (
  values: PatientFormValues,
): PatientPayload => {
  const nullable = (value: string) => value.trim() || null;

  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    dateOfBirth: values.dateOfBirth,
    gender: values.gender,
    phoneNumber: nullable(values.phoneNumber),
    email: nullable(values.email)?.toLowerCase() ?? null,
    address: nullable(values.address),
    emergencyContactName: nullable(values.emergencyContactName),
    emergencyContactPhone: nullable(values.emergencyContactPhone),
    allergies: nullable(values.allergies),
    chronicConditions: nullable(values.chronicConditions),
    isActive: values.isActive,
  };
};
