import { z } from 'zod';
import i18n from '../../../config/i18n';

export const getForgotPasswordSchema = () =>
  z.object({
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
  });

export type ForgotPasswordFormValues = z.infer<
  ReturnType<typeof getForgotPasswordSchema>
>;
