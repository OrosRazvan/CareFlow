
import { useState } from 'react';
import { Box, Drawer } from '@mui/material';

import { useAuth } from '../../hooks/useAuth';
import { DashboardHeader } from './components/DashboardHeader';
import { DashboardSidebar } from './components/DashboardSidebar';
import { DashboardOverview } from './components/DashboardOverview';
import type { DashboardRole } from './types/dashboardTypes';

const sidebarWidth = 252;

const DashboardPage = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const role: DashboardRole = user.role;

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100dvh',
        bgcolor: 'background.default',
      }}
    >
      <Box
        component="aside"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: sidebarWidth,
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          height: '100dvh',
        }}
      >
        <DashboardSidebar role={role} />
      </Box>

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: 'block', md: 'none' },
        }}
        slotProps={{
          paper: {
            sx: {
              width: sidebarWidth,
            },
          },
        }}
      >
        <DashboardSidebar
          role={role}
          onNavigate={() => setMobileOpen(false)}
        />
      </Drawer>

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <DashboardHeader
          onMenuClick={() => setMobileOpen(true)}
        />

        <Box
          component="main"
          sx={{
            width: '100%',
            maxWidth: 1440,
            mx: 'auto',
            px: { xs: 2, sm: 3, lg: 5 },
            py: { xs: 3, md: 4 },
          }}
        >
          <DashboardOverview />
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardPage;
