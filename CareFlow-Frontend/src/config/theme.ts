
import { createTheme, alpha } from '@mui/material/styles';
import type { PaletteMode } from '@mui/material';

export const createAppTheme = (mode: PaletteMode) => {
  const dark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: dark ? '#69B7D3' : '#176B8A',
        light: dark ? '#163B4A' : '#E8F4F8',
        dark: dark ? '#9BD3E6' : '#104C64',
      },
      secondary: {
        main: dark ? '#3DD6C5' : '#13A89E',
      },
      background: {
        default: dark ? '#0C141C' : '#F5F8FA',
        paper: dark ? '#141F2A' : '#FFFFFF',
      },
      text: {
        primary: dark ? '#EAF2F7' : '#172B3A',
        secondary: dark ? '#91A6B5' : '#687D8B',
      },
      divider: dark ? '#283846' : '#E4EBF0',
      error: {
        main: dark ? '#F07983' : '#D64550',
      },
      success: {
        main: dark ? '#50C6A0' : '#16866C',
      },
    },
    typography: {
      fontFamily: 'Inter, Arial, sans-serif',
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
      h4: {
        fontWeight: 750,
        letterSpacing: '-0.045em',
      },
      h6: {
        fontWeight: 700,
        letterSpacing: '-0.025em',
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            fontFamily: 'Inter, Arial, sans-serif',
          },
        },
      },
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
            borderColor: dark ? '#283846' : '#E4EBF0',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${
              dark ? '#283846' : '#E4EBF0'
            }`,
            boxShadow: 'none',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            fontSize: 12,
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            '&:hover': {
              backgroundColor: alpha(
                dark ? '#69B7D3' : '#176B8A',
                0.08,
              ),
            },
          },
        },
      },
    },
  });
};

export const theme = createAppTheme('light');
