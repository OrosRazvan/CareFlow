
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Divider,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import {
  CalendarMonthOutlined,
  HealthAndSafetyOutlined,
  LanguageRounded,
  MonitorHeartOutlined,
} from '@mui/icons-material';

import { CareFlowLogo } from '../CareFlowLogo/CareFlowLogo';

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
  const { t, i18n } = useTranslation('auth');

  const features = [
    {
      icon: <CalendarMonthOutlined fontSize="small" />,
      title: t('layout.appointments'),
      description: t('layout.appointmentsDescription'),
    },
    {
      icon: <HealthAndSafetyOutlined fontSize="small" />,
      title: t('layout.patientRecords'),
      description: t('layout.patientRecordsDescription'),
    },
    {
      icon: <MonitorHeartOutlined fontSize="small" />,
      title: t('layout.clinicOverview'),
      description: t('layout.clinicOverviewDescription'),
    },
  ];

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: '44% 56%',
        },
        bgcolor: '#FFFFFF',
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          minWidth: 0,
          bgcolor: '#153E46',
          color: '#FFFFFF',
          px: { md: 5, lg: 8 },
          py: { md: 4, lg: 5 },
        }}
      >
        <CareFlowLogo light size="medium" />

        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            maxWidth: 440,
            width: '100%',
            mx: 'auto',
            py: 3,
          }}
        >
          <Typography
            component="h2"
            sx={{
              fontSize: 'clamp(28px, 2.5vw, 42px)',
              fontWeight: 750,
              letterSpacing: '-0.05em',
              lineHeight: 1.15,
            }}
          >
            {t('layout.headline')}
          </Typography>

          <Typography
            sx={{
              mt: 2,
              fontSize: 14,
              lineHeight: 1.7,
              color: 'rgba(255,255,255,0.68)',
            }}
          >
            {t('layout.description')}
          </Typography>

          <Box sx={{ mt: { md: 3, lg: 5 } }}>
            {features.map((feature, index) => (
              <Box key={feature.title}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    py: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      flexShrink: 0,
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.09)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#9CE6DA',
                    }}
                  >
                    {feature.icon}
                  </Box>

                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 650,
                      }}
                    >
                      {feature.title}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 12,
                        lineHeight: 1.5,
                        color: 'rgba(255,255,255,0.58)',
                      }}
                    >
                      {feature.description}
                    </Typography>
                  </Box>
                </Box>

                {index < features.length - 1 && (
                  <Divider
                    sx={{
                      borderColor: 'rgba(255,255,255,0.1)',
                    }}
                  />
                )}
              </Box>
            ))}
          </Box>
        </Box>

        <Typography
          sx={{
            fontSize: 11,
            color: 'rgba(255,255,255,0.48)',
          }}
        >
          {t('layout.footer')}
        </Typography>
      </Box>

      <Box
        sx={{
          minWidth: 0,
          minHeight: '100dvh',
          display: 'grid',
          gridTemplateRows: 'auto minmax(0, 1fr) auto',
          px: { xs: 3, sm: 5, md: 6 },
          py: { xs: 2.5, md: 3 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 42,
          }}
        >
          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <CareFlowLogo size="small" />
          </Box>

          <Select
            size="small"
            value={i18n.resolvedLanguage === 'ro' ? 'ro' : 'en'}
            onChange={(event) => {
              void i18n.changeLanguage(event.target.value);
            }}
            startAdornment={
              <LanguageRounded
                sx={{
                  fontSize: 17,
                  mr: 0.8,
                  color: '#71878B',
                }}
              />
            }
            sx={{
              ml: 'auto',
              height: 38,
              fontSize: 12.5,
              borderRadius: 2,
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: '#DCE5E4',
              },
            }}
          >
            <MenuItem value="en">English</MenuItem>
            <MenuItem value="ro">Română</MenuItem>
          </Select>
        </Box>

        <Box
          sx={{
            width: '100%',
            maxWidth: 410,
            mx: 'auto',
            alignSelf: 'center',
            py: { xs: 4, md: 2 },
          }}
        >
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 29, md: 32 },
              fontWeight: 750,
              letterSpacing: '-0.045em',
              color: '#172D35',
              lineHeight: 1.2,
            }}
          >
            {title}
          </Typography>

          <Typography
            sx={{
              mt: 1,
              mb: 3,
              fontSize: 13.5,
              lineHeight: 1.6,
              color: '#7B8B8E',
            }}
          >
            {subtitle}
          </Typography>

          {children}
        </Box>

        <Typography
          sx={{
            textAlign: 'center',
            fontSize: 11,
            color: '#A0ADAF',
            pt: 2,
          }}
        >
          {t('layout.copyright')}
        </Typography>
      </Box>
    </Box>
  );
};
