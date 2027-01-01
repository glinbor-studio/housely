import { createTheme, type ThemeOptions } from '@mui/material'

// The band at the top of each section: a soft blue behind the title, the totals and what the mascot says
interface BandPalette {
  main: string
  // Text on the band, and the quieter text beside it
  contrastText: string
  secondary: string
  // A lighter surface that sits on the band: the bubble of the mascot, the invite code, the totals
  surface: string
}

declare module '@mui/material/styles' {
  interface Palette {
    band: BandPalette
  }
  interface PaletteOptions {
    band?: BandPalette
  }
}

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

// The soft shadow under a group of rows on the page, and under what floats on the band
export const SURFACE_SHADOW = '0 1px 2px rgba(21, 32, 59, 0.06), 0 4px 14px rgba(21, 32, 59, 0.05)'

// The sizes of the round marks (dots, badges, avatars) that repeat across the screens, in px
export const SIZE = {
  dot: 14,
  mark: 18,
  badge: 22,
  avatarSm: 32,
  avatarMd: 40,
  avatarLg: 48,
  hero: 56,
  // The mascot where it speaks, at the bottom of the band
  mascot: 84,
} as const

// A calm, friendly look for a shared home: the shapes and the type of the other apps of the studio, but the
// blue of the mascot for what you act on, the navy of the mascot for the text, a warm white page by day and a
// soft blue-grey by night (never black: the app is used at any hour, and it is a home, not a cinema).
export const themeOptions: ThemeOptions = {
  // Light and dark follow the setting of the device
  colorSchemes: {
    light: {
      palette: {
        // White on it reaches 5.6:1, and it reads as text on the page (5.2:1)
        primary: { main: '#2a64c5', contrastText: '#ffffff' },
        secondary: { main: '#2a64c5', contrastText: '#ffffff' },
        // Deep enough for white text on it (5.4:1) and for it as text on the page (4.9:1)
        success: { main: '#167a46' },
        // White on this orange only reaches 3:1; black reaches 6.8:1, which the chips of missed zones need
        warning: { main: '#ed6c02', contrastText: '#000000' },
        background: { default: '#f7f5f1', paper: '#ffffff' },
        text: { primary: '#15203b', secondary: '#5a6275' },
        divider: 'rgba(21, 32, 59, 0.12)',
        band: {
          main: '#dfe9fb',
          contrastText: '#15203b',
          secondary: '#46526b',
          surface: '#ffffff',
        },
      },
    },
    dark: {
      palette: {
        primary: { main: '#7db4ff', contrastText: '#0e1626' },
        secondary: { main: '#7db4ff', contrastText: '#0e1626' },
        success: { main: '#4fd99a' },
        background: { default: '#141820', paper: '#1e232d' },
        text: { primary: '#eef1f6', secondary: '#aab1c0' },
        divider: 'rgba(238, 241, 246, 0.12)',
        band: {
          main: '#1f2b42',
          contrastText: '#eef1f6',
          secondary: '#b4bccb',
          surface: '#2a3550',
        },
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
