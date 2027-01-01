// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { InviteCode } from './InviteCode'

const setNavigator = (values: Record<string, unknown>) => {
  Object.entries(values).forEach(([key, value]) =>
    Object.defineProperty(window.navigator, key, { value, configurable: true }),
  )
}

afterEach(() => {
  setNavigator({ share: undefined, clipboard: undefined })
})

describe('InviteCode', () => {
  it('shows the code highlighted', () => {
    render(<InviteCode code="LDKSG9" appUrl="https://housely-prod.web.app" />)
    expect(screen.getByText(/invite code/i)).toBeTruthy()
    expect(screen.getByText('LDKSG9').tagName).toBe('STRONG')
  })

  it('shows the code large on a surface of its own, with its two buttons beside it', () => {
    render(<InviteCode code="LDKSG9" appUrl="https://housely-prod.web.app" />)
    const code = screen.getByText('LDKSG9')
    const surface = code.closest('[data-invite-code]') as HTMLElement
    expect(surface).toBeTruthy()
    expect(code.className).toContain('MuiTypography-h4')
    // Two round buttons with a symbol, named for who cannot see it
    expect(surface.querySelectorAll('button')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Copy code' }).textContent).toBe('')
  })

  it('copies the code alone, and says it was copied', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setNavigator({ clipboard: { writeText } })
    render(<InviteCode code="LDKSG9" appUrl="https://housely-prod.web.app" />)
    await userEvent.click(screen.getByRole('button', { name: /copy code/i }))
    expect(writeText).toHaveBeenCalledWith('LDKSG9')
    expect(await screen.findByRole('button', { name: /copied/i })).toBeTruthy()
  })

  it('opens the share sheet of the phone with a ready to send message', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    setNavigator({ share })
    render(<InviteCode code="LDKSG9" appUrl="https://housely-prod.web.app" />)
    await userEvent.click(screen.getByRole('button', { name: /share code/i }))
    expect(share).toHaveBeenCalledTimes(1)
    const payload = share.mock.calls[0][0]
    expect(payload.text).toContain('LDKSG9')
    expect(payload.url).toBe('https://housely-prod.web.app')
  })
})
