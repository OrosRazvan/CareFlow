
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IconButton,
  InputAdornment,
  TextField,
  type TextFieldProps,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';

type CareFlowPasswordFieldProps = Omit<
  TextFieldProps,
  'type'
>;

export const CareFlowPasswordField = (
  props: CareFlowPasswordFieldProps,
) => {
  const [visible, setVisible] = useState(false);
  const { t } = useTranslation('common');

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      slotProps={{
        ...props.slotProps,
        input: {
          ...props.slotProps?.input,
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                aria-label={
                  visible
                    ? t('hidePassword')
                    : t('showPassword')
                }
                onClick={() => setVisible((previous) => !previous)}
              >
                {visible ? (
                  <VisibilityOff />
                ) : (
                  <Visibility />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
};
