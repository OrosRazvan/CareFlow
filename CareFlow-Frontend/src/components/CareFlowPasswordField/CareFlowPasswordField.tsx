
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IconButton,
  InputAdornment,
  TextField,
  type TextFieldProps,
} from '@mui/material';
import {
  VisibilityOutlined,
  VisibilityOffOutlined,
} from '@mui/icons-material';

type CareFlowPasswordFieldProps = Omit<TextFieldProps, 'type'>;

export const CareFlowPasswordField = ({
  slotProps,
  sx,
  ...props
}: CareFlowPasswordFieldProps) => {
  const [visible, setVisible] = useState(false);
  const { t } = useTranslation('common');

  return (
    <TextField
      {...props}
      size="small"
      type={visible ? 'text' : 'password'}
      sx={{
        '& .MuiOutlinedInput-root': {
          minHeight: 44,
          borderRadius: '10px',
          bgcolor: '#FFFFFF',
          '& fieldset': {
            borderColor: '#E2E9E7',
          },
          '&:hover fieldset': {
            borderColor: '#A7BAB7',
          },
          '&.Mui-focused fieldset': {
            borderColor: '#187C80',
            borderWidth: '1.5px',
          },
        },
        ...sx,
      }}
      slotProps={{
        ...slotProps,
        input: {
          ...slotProps?.input,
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
                sx={{ color: '#8B9A9D' }}
              >
                {visible ? (
                  <VisibilityOffOutlined fontSize="small" />
                ) : (
                  <VisibilityOutlined fontSize="small" />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
};
