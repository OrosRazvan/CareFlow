
import {
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import type { PaletteMode } from '@mui/material';

import { createAppTheme } from '../config/theme';
import { ThemeContext } from '../hooks/useAppTheme';

const getInitialMode = (): PaletteMode => {
  try {
    const savedMode = localStorage.getItem('careflow-theme');

    if (savedMode === 'light' || savedMode === 'dark') {
      return savedMode;
    }
  } catch {
    return 'light';
  }

  return 'light';
};

interface AppThemeProviderProps {
  children: ReactNode;
}

export const AppThemeProvider = ({
  children,
}: AppThemeProviderProps) => {
  const [mode, setMode] = useState<PaletteMode>(getInitialMode);

  const theme = useMemo(() => createAppTheme(mode), [mode]);

  const toggleTheme = () => {
    setMode((current) => {
      const nextMode = current === 'light' ? 'dark' : 'light';

      try {
        localStorage.setItem('careflow-theme', nextMode);
      } catch {
        return nextMode;
      }

      return nextMode;
    });
  };

  const value = useMemo(
    () => ({
      mode,
      toggleTheme,
    }),
    [mode],
  );

  return (
    <ThemeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};
