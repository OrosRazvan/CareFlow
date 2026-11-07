
import {
  Button,
  CircularProgress,
  type ButtonProps,
} from '@mui/material';

interface CareFlowButtonProps extends ButtonProps {
  loading?: boolean;
}

export const CareFlowButton = ({
  children,
  loading = false,
  disabled,
  sx,
  ...props
}: CareFlowButtonProps) => {
  return (
    <Button
      {...props}
      variant={props.variant ?? 'contained'}
      disableElevation
      disabled={disabled || loading}
      sx={{
        minHeight: 44,
        borderRadius: '10px',
        fontSize: 13.5,
        fontWeight: 650,
        textTransform: 'none',
        bgcolor: '#153E46',
        color: '#FFFFFF',
        '&:hover': {
          bgcolor: '#245761',
        },
        '&.Mui-disabled': {
          bgcolor: '#DDE5E3',
          color: '#8B9B9D',
        },
        ...sx,
      }}
    >
      {loading ? (
        <CircularProgress size={18} color="inherit" />
      ) : (
        children
      )}
    </Button>
  );
};
