import { Button, CircularProgress, type ButtonProps } from '@mui/material';

interface CareFlowButtonProps extends ButtonProps {
  loading?: boolean;
}

export const CareFlowButton = ({
  loading = false,
  disabled,
  children,
  ...props
}: CareFlowButtonProps) => {
  return (
    <Button
      variant="contained"
      fullWidth
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <CircularProgress size={22} color="inherit" />
      ) : (
        children
      )}
    </Button>
  );
};