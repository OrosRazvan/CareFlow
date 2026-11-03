import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#176B8A',
      light: '#E8F4F8',
      dark: '#104C64',
    },
    secondary: {
      main: '#13A89E',
    },
    background: {
      default: '#F5F8FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#172B3A',
      secondary: '#687D8B',
    },
    error: {
      main: '#D64550',
    },
  },
  typography: {
    fontFamily: 'Inter, Arial, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          minHeight: 44,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        fullWidth: true,
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
  },
});