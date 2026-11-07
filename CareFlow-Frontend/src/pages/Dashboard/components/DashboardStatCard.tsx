
import type { ReactNode } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

interface DashboardStatCardProps {
  title: string;
  value: number;
  icon: ReactNode;
  locale?: string;
  accent?: 'primary' | 'secondary' | 'success' | 'warning';
  description?: string;
}

export const DashboardStatCard = ({
  title,
  value,
  icon,
  locale = 'en-US',
  accent = 'primary',
  description,
}: DashboardStatCardProps) => {
  const theme = useTheme();

  const color =
    accent === 'warning'
      ? theme.palette.warning.main
      : theme.palette[accent].main;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.25, md: 2.75 },
        borderRadius: 3,
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color 180ms ease',
        '&:hover': {
          borderColor: alpha(color, 0.45),
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          mb: 3,
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontWeight: 500,
          }}
        >
          {title}
        </Typography>

        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2,
            bgcolor: alpha(color, 0.1),
            color,
            display: 'grid',
            placeItems: 'center',
            '& svg': {
              fontSize: 20,
            },
          }}
        >
          {icon}
        </Box>
      </Box>

      <Typography
        sx={{
          fontSize: { xs: 30, md: 35 },
          fontWeight: 750,
          lineHeight: 1,
          letterSpacing: '-0.05em',
          fontVariantNumeric: 'tabular-nums',
          color: 'text.primary',
        }}
      >
        {value.toLocaleString(locale)}
      </Typography>

      {description && (
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            display: 'block',
            mt: 1.5,
          }}
        >
          {description}
        </Typography>
      )}
    </Paper>
  );
};
