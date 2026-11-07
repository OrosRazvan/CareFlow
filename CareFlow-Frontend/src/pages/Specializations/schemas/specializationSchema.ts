import { z } from 'zod';

export const specializationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500),
  isActive: z.boolean(),
});

export type SpecializationFormValues = z.infer<
  typeof specializationSchema
>;