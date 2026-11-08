import type { ReactNode } from 'react';
import {
  Box,
  Paper,
  Typography,
} from '@mui/material';

interface ReportStatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'error';
  description?: string;
}

export const ReportStatCard = ({
  title,
  value,
  icon,
  color = 'primary',
  description,
}: ReportStatCardProps) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2.5,
      borderRadius: 3,
      borderColor: 'divider',
      height: '100%',
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Box>
        <Typography
          sx={{
            fontSize: 12,
            fontWeight: 600,
            color: 'text.secondary',
            mb: 1,
          }}
        >
          {title}
        </Typography>

        <Typography
          sx={{
            fontSize: { xs: 25, md: 30 },
            fontWeight: 750,
            color: 'text.primary',
            letterSpacing: '-0.04em',
          }}
        >
          {value}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 44,
          height: 44,
          flexShrink: 0,
          borderRadius: 2.5,
          bgcolor: `${color}.main`,
          color: `${color}.contrastText`,
        }}
      >
        {icon}
      </Box>
    </Box>

    {description && (
      <Typography
        sx={{
          fontSize: 11,
          color: 'text.secondary',
          mt: 1.5,
        }}
      >
        {description}
      </Typography>
    )}
  </Paper>
);