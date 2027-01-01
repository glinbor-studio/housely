import { Box, ButtonBase, Paper, Stack, Typography, type SxProps, type Theme } from '@mui/material'
import type { ReactNode } from 'react'
import type { Mood } from '../domain/mood'
import { MIN_TOUCH_TARGET, RADIUS, SIZE, SURFACE_SHADOW } from '../theme'
import { Mascot } from './Mascot'

// How far the sheet climbs over the band, in spacing units: its rounded top sits on the band
const OVERLAP = 3

// The band at the top of a section: the name of the flat, what matters most there and what the mascot
// says. Its color reaches the edges and the top of the screen (a shadow of the same color, cut at its
// bottom, so the page never grows wider than the screen).
export const PageBand = ({ children, sx }: { children: ReactNode; sx?: SxProps<Theme> }) => (
  <Box
    data-page-band=""
    sx={[
      {
        position: 'relative',
        color: 'band.contrastText',
        pt: 0.5,
        pb: OVERLAP + 2,
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          bgcolor: 'band.main',
          // box-shadow takes the color of the text: the one of the band, set just here
          color: 'band.main',
          boxShadow: '0 0 0 100vmax',
          clipPath: 'inset(-100vmax -100vmax 0 -100vmax)',
        },
        // From a tablet up the sheet is narrower than the screen: the band stops where the sheet starts,
        // or its color would show beside the rounded corners
      },
      (theme) => ({
        [theme.breakpoints.up('sm')]: {
          '&::before': { clipPath: `inset(-100vmax -100vmax ${theme.spacing(OVERLAP)} -100vmax)` },
        },
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    <Stack spacing={2} sx={{ position: 'relative' }}>
      {children}
    </Stack>
  </Box>
)

// The sheet under the band, with its rounded top over it: the lists of the section live here
export const PageSheet = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      position: 'relative',
      mt: -OVERLAP,
      mx: { xs: -2, sm: -3 },
      px: { xs: 2, sm: 3 },
      pt: 2.5,
      bgcolor: 'background.default',
      borderRadius: `${RADIUS.large * 2}px ${RADIUS.large * 2}px 0 0`,
    }}
  >
    <Stack spacing={1.5}>{children}</Stack>
  </Box>
)

// The name of a block of the sheet, small and in capitals: a second-level heading under the flat
export const SectionLabel = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <Stack
    direction="row"
    sx={{ alignItems: 'center', justifyContent: 'space-between', pt: 1, px: 0.5, minHeight: 28 }}
  >
    <Typography
      variant="overline"
      component="h2"
      color="text.secondary"
      sx={{ fontWeight: 700, letterSpacing: '0.1em', lineHeight: 1.6 }}
    >
      {children}
    </Typography>
    {action ?? null}
  </Stack>
)

// Rows that belong together, on one surface with a thin line between them
export const Group = ({
  children,
  sx,
  ...props
}: {
  children: ReactNode
  sx?: SxProps<Theme>
  'aria-label'?: string
}) => (
  <Paper
    component="ul"
    elevation={0}
    {...props}
    sx={[
      {
        listStyle: 'none',
        m: 0,
        p: 0,
        overflow: 'hidden',
        borderRadius: `${RADIUS.large}px`,
        boxShadow: SURFACE_SHADOW,
        '& > li + li': { borderTop: 1, borderColor: 'divider' },
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Paper>
)

export const GroupItem = ({ children, sx }: { children: ReactNode; sx?: SxProps<Theme> }) => (
  <Box
    component="li"
    sx={[
      { display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.25, minHeight: 56 },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Box>
)

// The bubble of the mascot: the surface of the band, with its tail towards the mascot on the right
// As wide as its words: stretched across a wide band it left a blank tail after the text
const bubbleSx = {
  flexGrow: 0,
  flexShrink: 1,
  minWidth: 0,
  minHeight: MIN_TOUCH_TARGET,
  display: 'block',
  textAlign: 'left',
  bgcolor: 'band.surface',
  color: 'text.primary',
  borderRadius: '18px 18px 6px 18px',
  px: 1.75,
  py: 1.25,
  mb: 2,
  boxShadow: SURFACE_SHADOW,
} as const

// The mascot at the bottom right of the band, with what it says in a bubble beside it. When the line
// leads somewhere (cleanings to settle, a payment), the bubble is a button named by the line.
export const MascotSays = ({
  mood,
  text,
  onPress,
}: {
  mood: Mood
  // Without a line the mascot is there alone, at the same place
  text?: string
  onPress?: () => void
}) => {
  const line = (
    <Typography variant="body2" component="span" data-testid="mascot-line" sx={{ fontWeight: 600 }}>
      {text}
    </Typography>
  )
  return (
    <Stack
      direction="row"
      spacing={1.25}
      sx={{ alignItems: 'flex-end', justifyContent: 'flex-end', mb: -OVERLAP - 2 }}
    >
      {text === undefined || text === '' ? (
        <Box sx={{ flexGrow: 1 }} />
      ) : onPress ? (
        <ButtonBase onClick={onPress} sx={bubbleSx}>
          {line}
          {/* The arrow says it can be pressed; it is not part of what the mascot says */}
          <Typography
            variant="body2"
            component="span"
            aria-hidden="true"
            sx={{ fontWeight: 800, pl: 0.5 }}
          >
            ›
          </Typography>
        </ButtonBase>
      ) : (
        <Box sx={bubbleSx}>{line}</Box>
      )}
      <Box sx={{ flexShrink: 0, lineHeight: 0, mb: OVERLAP }}>
        <Mascot mood={mood} size={SIZE.mascot} />
      </Box>
    </Stack>
  )
}
