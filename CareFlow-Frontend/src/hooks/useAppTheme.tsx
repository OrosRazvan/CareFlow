import type { PaletteMode } from "@mui/material";
import { createContext, useContext } from "react";

export interface ThemeContextValue {
  mode: PaletteMode;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<
  ThemeContextValue | undefined
>(undefined);

export const useAppTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useAppTheme must be used within AppThemeProvider',
    );
  }

  return context;
};