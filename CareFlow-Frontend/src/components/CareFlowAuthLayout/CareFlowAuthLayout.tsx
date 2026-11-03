import type { ReactNode } from 'react';
import {
  Box,
  Container,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { LocalHospitalRounded } from '@mui/icons-material';

interface CareFlowAuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export const CareFlowAuthLayout = ({
  title,
  subtitle,
  children,
}: CareFlowAuthLayoutProps) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: 2,
        py: 5,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 4,
          }}
        >
          <Stack spacing={3}>
            <Stack sx={{ gap: 1, alignItems: "center" }}>
              <Box
                sx={{
                  width: 58,
                  height: 58,
                  borderRadius: 3,
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LocalHospitalRounded fontSize="large" />
              </Box>

              <Typography
                variant="h4"
                sx={{ fontWeight: 800, color: 'primary.main' }}
              >
                CareFlow
              </Typography>
            </Stack>

            <Stack sx={{ gap: 1, textAlign: "center" }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {title}
              </Typography>

              <Typography color="text.secondary">
                {subtitle}
              </Typography>
            </Stack>

            {children}
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};