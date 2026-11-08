import { z } from 'zod';

export const userSchema = z.object({
  firstName: z.string().trim().min(2).max(100),
  lastName: z.string().trim().min(2).max(100),
  email: z.email().max(255),
});

export type UserFormValues = z.infer<typeof userSchema>;

export const createUserSchema = userSchema
  .extend({
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(1),
    role: z.union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
    ]),
    isActive: z.boolean(),
  })
  .refine(
    (values) => values.password === values.confirmPassword,
    {
      path: ['confirmPassword'],
      message: 'passwordMismatch',
    },
  );

export type CreateUserFormValues = z.infer<
  typeof createUserSchema
>;
