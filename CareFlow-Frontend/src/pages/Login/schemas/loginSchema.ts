
import { z } from 'zod';
import i18n from '../../../config/i18n';

export const getLoginSchema = () =>
  z.object({
    email: z
      .string()
      .trim()
      .min(1, i18n.t('validation.emailRequired', { ns: 'auth' }))
      .pipe(
        z.email(
          i18n.t('validation.emailInvalid', { ns: 'auth' }),
        ),
      ),
    password: z
      .string()
      .min(
        1,
        i18n.t('validation.passwordRequired', { ns: 'auth' }),
      ),
  });

export type LoginFormValues = z.infer<
  ReturnType<typeof getLoginSchema>
>;
