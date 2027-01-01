import { describe, expect, it } from 'vitest'
import { contrastRatio } from './domain/color'
import { MIN_TOUCH_TARGET, RADIUS, TAB_BAR_HEIGHT, theme, themeOptions } from './theme'

type Mode = 'light' | 'dark'

const paletteOf = (mode: Mode) => {
  const scheme = themeOptions.colorSchemes?.[mode]
  return typeof scheme === 'object' ? scheme.palette : undefined
}

// The main color of a palette entry, or of a nested key like background.default
const colorOf = (mode: Mode, path: string): string => {
  let value: unknown = paletteOf(mode)
  for (const key of path.split('.')) value = (value as Record<string, unknown> | undefined)?.[key]
  return String(value)
}

const hueOf = (hex: string): number => {
  const [red, green, blue] = [1, 3, 5].map(
    (index) => Number.parseInt(hex.slice(index, index + 2), 16) / 255,
  )
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const delta = max - min
  if (delta === 0) return 0
  const hue =
    max === red
      ? ((green - blue) / delta) % 6
      : max === green
        ? (blue - red) / delta + 2
        : (red - green) / delta + 4
  return (hue * 60 + 360) % 360
}

// How far apart the red, green and blue of a color are: 0 is a pure grey
const tintOf = (hex: string): number => {
  const channels = [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16))
  return Math.max(...channels) - Math.min(...channels)
}

describe('theme', () => {
  it('keeps touch targets at least 44px, the minimum for comfortable use on phones', () => {
    expect(MIN_TOUCH_TARGET).toBeGreaterThanOrEqual(44)
  })

  it('keeps what is scrolled to or focused clear of the floating tab bar, so it is never hidden behind it', () => {
    // WCAG 2.2 (2.4.11, focus not obscured): the bar floats over the page, so the page reserves its room
    const styles = theme.components?.MuiCssBaseline?.styleOverrides as {
      html?: { scrollPaddingBottom?: string }
    }
    expect(styles.html?.scrollPaddingBottom).toContain(`${TAB_BAR_HEIGHT}px`)
    expect(styles.html?.scrollPaddingBottom).toContain('safe-area-inset-bottom')
  })

  it('applies the touch target to buttons', () => {
    const root = theme.components?.MuiButton?.styleOverrides?.root as { minHeight?: number }
    expect(root.minHeight).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET)
  })

  it('applies the touch target to toggle buttons, like the language switch', () => {
    const root = theme.components?.MuiToggleButton?.styleOverrides?.root as {
      minHeight?: number
      minWidth?: number
    }
    expect(root.minHeight).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET)
    expect(root.minWidth).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET)
  })

  it('follows the dark mode of the device', () => {
    expect(themeOptions.colorSchemes?.dark).toBeTruthy()
    expect(themeOptions.colorSchemes?.light).toBeTruthy()
  })

  it('has three corner radii, from the smallest element to the floating containers', () => {
    expect(RADIUS).toEqual({ small: 6, medium: 8, large: 14 })
    // A number in sx multiplies the base radius: 1 is the radius of a button or a card
    expect(theme.shape.borderRadius).toBe(RADIUS.medium)
  })

  it('draws buttons as soft rectangles, not pills, with sentence case text', () => {
    const root = theme.components?.MuiButton?.styleOverrides?.root as {
      borderRadius?: number | string
      textTransform?: string
    }
    expect(root.borderRadius).toBe(RADIUS.medium)
    expect(root.textTransform).toBe('none')
  })

  it('uses Archivo from our own origin', () => {
    expect(theme.typography.fontFamily).toMatch(/^"Archivo Variable"/)
    // Never a remote font: the Content-Security-Policy only allows our own
    expect(theme.typography.fontFamily).not.toMatch(/googleapis|http/)
  })

  it.each(['light', 'dark'] as const)(
    'paints the page and the cards %s grey, without a tint, so the color comes from the content',
    (mode) => {
      expect(tintOf(colorOf(mode, 'background.default'))).toBeLessThanOrEqual(6)
      expect(tintOf(colorOf(mode, 'background.paper'))).toBeLessThanOrEqual(6)
    },
  )

  it.each(['light', 'dark'] as const)(
    'fills the main button with the color of the text in %s mode, readable on it',
    (mode) => {
      const main = colorOf(mode, 'primary.main')
      expect(main).toBe(colorOf(mode, 'text.primary'))
      expect(contrastRatio(main, colorOf(mode, 'primary.contrastText'))).toBeGreaterThanOrEqual(7)
    },
  )

  it.each(['light', 'dark'] as const)(
    'keeps the blue of the brand as the %s accent, readable as text on the cards',
    (mode) => {
      const accent = colorOf(mode, 'secondary.main')
      expect(hueOf(accent)).toBeGreaterThan(190)
      expect(hueOf(accent)).toBeLessThan(230)
      expect(contrastRatio(accent, colorOf(mode, 'background.paper'))).toBeGreaterThanOrEqual(4.5)
    },
  )

  it.each(['light', 'dark'] as const)('has readable secondary text in %s mode', (mode) => {
    const muted = colorOf(mode, 'text.secondary')
    expect(contrastRatio(muted, colorOf(mode, 'background.default'))).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(muted, colorOf(mode, 'background.paper'))).toBeGreaterThanOrEqual(4.5)
  })

  it('has readable text on the warning color, which the chips of the missed zones use', () => {
    const warning = paletteOf('light')?.warning
    expect(warning && 'main' in warning && 'contrastText' in warning).toBe(true)
    if (warning && 'main' in warning && 'contrastText' in warning) {
      expect(
        contrastRatio(String(warning.main), String(warning.contrastText)),
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
})
