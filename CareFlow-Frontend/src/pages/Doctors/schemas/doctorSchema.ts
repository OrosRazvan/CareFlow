
import { z } from 'zod';

const optionalText = (maxLength: number) =>
  z.string().trim().max(maxLength);

export const doctorSchema = z.object({
  userId: z.string(),
  specializationId: z.string().uuid(),
  firstName: z.string().trim().min(2).max(100),
  lastName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phoneNumber: optionalText(30),
  licenseNumber: optionalText(100),
  biography: optionalText(2000),
  isActive: z.boolean(),
});

export type DoctorFormValues = z.infer<typeof doctorSchema>;

export const doctorDefaultValues: DoctorFormValues = {
  userId: '',
  specializationId: '',
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  licenseNumber: '',
  biography: '',
  isActive: true,
};

export const toDoctorPayload = (values: DoctorFormValues) => ({
  userId: values.userId.trim() || null,
  specializationId: values.specializationId,
  firstName: values.firstName.trim(),
  lastName: values.lastName.trim(),
  email: values.email.trim(),
  phoneNumber: values.phoneNumber.trim() || null,
  licenseNumber: values.licenseNumber.trim() || null,
  biography: values.biography.trim() || null,
  isActive: values.isActive,
});
