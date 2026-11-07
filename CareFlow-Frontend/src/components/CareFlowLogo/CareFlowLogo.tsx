
import { Box, Typography } from '@mui/material';

interface CareFlowLogoProps {
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
  light?: boolean;
}

export const CareFlowLogo = ({
  size = 'medium',
  showName = true,
  light = false,
}: CareFlowLogoProps) => {
  const dimensions = {
    small: 36,
    medium: 44,
    large: 56,
  };

  const dimension = dimensions[size];

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          width: dimension,
          height: dimension,
          borderRadius: '28%',
          bgcolor: light ? 'rgba(255,255,255,0.12)' : '#153E46',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Box
          component="svg"
          viewBox="0 0 48 48"
          sx={{
            width: '68%',
            height: '68%',
            overflow: 'visible',
          }}
        >
          <Box
            component="path"
            d="M24 7V41M7 24H41"
            stroke="#FFFFFF"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <Box
            component="path"
            d="M9 25H17L21 17L26 32L30 24H39"
            stroke="#75E3D0"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Box>
      </Box>

      {showName && (
        <Typography
          sx={{
            fontSize:
              size === 'large'
                ? 29
                : size === 'small'
                  ? 21
                  : 24,
            fontWeight: 750,
            letterSpacing: '-0.065em',
            color: light ? '#FFFFFF' : '#172D35',
            lineHeight: 1,
          }}
        >
          Care
          <Box
            component="span"
            sx={{
              color: light ? '#8BE9DC' : '#158A88',
            }}
          >
            Flow
          </Box>
        </Typography>
      )}
    </Box>
  );
};
