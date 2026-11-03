import { z } from 'zod';
import i18n from '../../../config/i18n';

export const getChangePasswordSchema = () =>
  z
    .object({
      currentPassword: z
        .string()
        .min(
          1,
          i18n.t('validation.currentPasswordRequired', {
            ns: 'auth',
          }),
        ),

      newPassword: z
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

      confirmNewPassword: z
        .string()
        .min(
          1,
          i18n.t('validation.confirmPasswordRequired', {
            ns: 'auth',
          }),
        ),
    })
    .refine(
      (values) =>
        values.newPassword === values.confirmNewPassword,
      {
        message: i18n.t('validation.passwordMismatch', {
          ns: 'auth',
        }),
        path: ['confirmNewPassword'],
      },
    )
    .refine(
      (values) =>
        values.currentPassword !== values.newPassword,
      {
        message: i18n.t('validation.passwordMustDiffer', {
          ns: 'auth',
        }),
        path: ['newPassword'],
      },
    );

export type ChangePasswordFormValues = z.infer<
  ReturnType<typeof getChangePasswordSchema>
>;
