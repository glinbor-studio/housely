// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApkUpdateBanner } from './ApkUpdateBanner'

describe('ApkUpdateBanner', () => {
  it('says a new Android app is out and links the download of its APK', () => {
    render(
      <ApkUpdateBanner
        version="0.5.1"
        apkUrl="https://example.test/app.apk"
        onDismiss={() => {}}
      />,
    )
    expect(screen.getByText(/new version of the android app \(0\.5\.1\)/i)).toBeTruthy()
    const download = screen.getByRole('link', { name: /download/i })
    expect(download.getAttribute('href')).toBe('https://example.test/app.apk')
  })

  it('goes away with "Not now"', async () => {
    const onDismiss = vi.fn()
    render(
      <ApkUpdateBanner
        version="0.5.1"
        apkUrl="https://example.test/app.apk"
        onDismiss={onDismiss}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /not now/i }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
