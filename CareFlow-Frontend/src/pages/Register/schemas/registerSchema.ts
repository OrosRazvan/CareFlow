import { z } from 'zod';
import i18n from '../../../config/i18n';

export const getRegisterSchema = () =>
  z
    .object({
      firstName: z
        .string()
        .trim()
        .min(
          2,
          i18n.t('validation.firstNameRequired', { ns: 'auth' }),
        ),

      lastName: z
        .string()
        .trim()
        .min(
          2,
          i18n.t('validation.lastNameRequired', { ns: 'auth' }),
        ),

      email: z
        .string()
        .trim()
        .min(
          1,
          i18n.t('validation.emailRequired', { ns: 'auth' }),
        )
        .pipe(
          z.email(
            i18n.t('validation.emailInvalid', { ns: 'auth' }),
          ),
        ),

      password: z
        .string()
        .min(
          8,
          i18n.t('validation.passwordMinLength', { ns: 'auth' }),
        )
        .regex(
          /[A-Z]/,
          i18n.t('validation.passwordUppercase', { ns: 'auth' }),
        )
        .regex(
          /[a-z]/,
          i18n.t('validation.passwordLowercase', { ns: 'auth' }),
        )
        .regex(
          /[0-9]/,
          i18n.t('validation.passwordNumber', { ns: 'auth' }),
        ),

      confirmPassword: z
        .string()
        .min(
          1,
          i18n.t('validation.confirmPasswordRequired', {
            ns: 'auth',
          }),
        ),
    })
    .refine(
      (values) => values.password === values.confirmPassword,
      {
        message: i18n.t('validation.passwordMismatch', {
          ns: 'auth',
        }),
        path: ['confirmPassword'],
      },
    );

export type RegisterFormValues = z.infer<
  ReturnType<typeof getRegisterSchema>
>;