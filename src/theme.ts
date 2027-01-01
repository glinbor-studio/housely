import { createTheme, type ThemeOptions } from '@mui/material'

// Apple and Google recommend targets of at least 44px for comfortable use with a finger.
export const MIN_TOUCH_TARGET = 44

// Height of buttons: a little more than the touch target, like the other apps of the studio
const BUTTON_HEIGHT = 48

// The floating bar of the sections (see BottomTabs): its height, and its distance from the bottom of the screen
export const TAB_BAR_HEIGHT = 64
export const TAB_BAR_OFFSET = 12

// Room at the end of a page, so its last element can scroll clear of the floating bar
export const PAGE_END_PADDING = `calc(${TAB_BAR_HEIGHT}px + max(${TAB_BAR_OFFSET}px, env(safe-area-inset-bottom, 0px)) + 16px)`

// Corner radii, from the smallest element to the largest:
// small for marks and badges, medium for buttons, cards, inputs and rows, large for what floats
// (the tab bar, dialogs and menus). A number in sx multiplies medium, so write these values instead.
export const RADIUS = { small: 6, medium: 8, large: 14 } as const

// The sizes of the round marks (dots, badges, avatars) that repeat across the screens, in px
export const SIZE = {
  dot: 14,
  mark: 18,
  badge: 22,
  avatarSm: 32,
  avatarMd: 40,
  avatarLg: 48,
  hero: 56,
} as const

// Calm look shared with the other apps of the studio: neutral greys, so the color comes from the people
// and the zones; the main button filled with the color of the text; the blue of the mascot only as an
// accent (links, progress, what is selected); soft corners and Archivo, served from our own origin.
export const themeOptions: ThemeOptions = {
  // Light and dark follow the setting of the device
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#111113', contrastText: '#ffffff' },
        secondary: { main: '#0a66c2', contrastText: '#ffffff' },
        // Deep enough for white text on it (5.4:1) and for it as text on the page (5:1)
        success: { main: '#167a46' },
        // White on this orange only reaches 3:1; black reaches 6.8:1, which the chips of missed zones need
        warning: { main: '#ed6c02', contrastText: '#000000' },
        background: { default: '#f5f5f6', paper: '#ffffff' },
        text: { primary: '#111113', secondary: '#5c5c66' },
        divider: 'rgba(17, 17, 19, 0.12)',
      },
    },
    dark: {
      palette: {
        primary: { main: '#f7f7f8', contrastText: '#0a0a0b' },
        secondary: { main: '#3daeff', contrastText: '#0a0a0b' },
        success: { main: '#4fd99a' },
        background: { default: '#0a0a0b', paper: '#1c1c1f' },
        text: { primary: '#f7f7f8', secondary: '#b4b4bb' },
        divider: 'rgba(247, 247, 248, 0.12)',
      },
    },
  },
  shape: { borderRadius: RADIUS.medium },
  typography: {
    fontFamily: '"Archivo Variable", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h3: { fontWeight: 800 },
    h4: { fontWeight: 800, fontVariantNumeric: 'tabular-nums' },
    h5: { fontWeight: 800, fontVariantNumeric: 'tabular-nums' },
    h6: { fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        // The bar floats over the page: what is scrolled to or focused must stop above it, not behind it
        html: { scrollPaddingBottom: PAGE_END_PADDING },
      },
    },
    // Surfaces are flat: no overlay that tints the paper in dark mode, no shadow
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: BUTTON_HEIGHT, borderRadius: RADIUS.medium, textTransform: 'none' },
        sizeSmall: { minHeight: MIN_TOUCH_TARGET },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: RADIUS.medium } } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          minHeight: MIN_TOUCH_TARGET,
          minWidth: MIN_TOUCH_TARGET,
          textTransform: 'none',
          // The default grey of an unselected button does not reach the 4.5:1 contrast of WCAG AA
          color: 'inherit',
        },
      },
    },
    // A card is the paper with a thin line around it, on the grey of the page
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: RADIUS.small } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: RADIUS.medium } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: RADIUS.large } } },
    MuiMenu: { defaultProps: { slotProps: { paper: { variant: 'outlined' } } } },
    MuiPopover: { styleOverrides: { paper: { borderRadius: RADIUS.medium } } },
    MuiLinearProgress: { styleOverrides: { root: { borderRadius: RADIUS.small } } },
    MuiRadio: { styleOverrides: { root: { padding: 12 } } },
  },
}

export const theme = createTheme(themeOptions)
