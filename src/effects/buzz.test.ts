// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { buzz } from './buzz'

describe('buzz', () => {
  it('vibrates briefly where the device supports it', () => {
    const vibrate = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
    buzz()
    expect(vibrate).toHaveBeenCalledWith(15)
  })

  it('does nothing where it is not supported (iOS Safari)', () => {
    Object.defineProperty(navigator, 'vibrate', { value: undefined, configurable: true })
    expect(() => buzz()).not.toThrow()
  })
})
