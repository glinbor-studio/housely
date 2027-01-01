// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApkUpdateSettings } from './ApkUpdateSettings'

const release = (tag: string) => ({
  tag_name: tag,
  draft: false,
  prerelease: false,
  assets: [
    { name: `housely-android-${tag}.apk`, browser_download_url: 'https://example.test/app.apk' },
  ],
})

const answer = vi.fn()

beforeEach(() => {
  window.localStorage.clear()
  vi.stubGlobal('fetch', answer)
})

afterEach(() => {
  vi.unstubAllGlobals()
  answer.mockReset()
  window.history.replaceState(null, '', '/')
})

describe('ApkUpdateSettings', () => {
  it('is not there in a browser: only the Android app has a version to update', () => {
    const { container } = render(<ApkUpdateSettings />)
    expect(container.textContent).toBe('')
  })

  it('asks GitHub when the person presses the button, even if the app checked today', async () => {
    window.history.replaceState(null, '', '/?apk=0.5.0')
    // The daily check already ran and remembered 0.5.0 as the latest
    window.localStorage.setItem(
      'housely:apk-latest',
      JSON.stringify({ at: Date.now(), latest: { version: '0.5.0', apkUrl: 'https://old.test' } }),
    )
    answer.mockResolvedValue({ ok: true, json: () => Promise.resolve(release('v0.6.0')) })
    render(<ApkUpdateSettings />)
    await userEvent.click(screen.getByRole('button', { name: 'Check now' }))
    expect(answer).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('link', { name: 'Download 0.6.0' })).toBeTruthy()
  })

  it('says the app is up to date when GitHub has nothing newer', async () => {
    window.history.replaceState(null, '', '/?apk=0.6.0')
    answer.mockResolvedValue({ ok: true, json: () => Promise.resolve(release('v0.6.0')) })
    render(<ApkUpdateSettings />)
    await userEvent.click(screen.getByRole('button', { name: 'Check now' }))
    expect(await screen.findByText('You have the latest version.')).toBeTruthy()
  })

  it('says it could not check when there is no connection', async () => {
    window.history.replaceState(null, '', '/?apk=0.5.0')
    answer.mockRejectedValue(new TypeError('offline'))
    render(<ApkUpdateSettings />)
    await userEvent.click(screen.getByRole('button', { name: 'Check now' }))
    expect(await screen.findByText('Could not check. Try again later.')).toBeTruthy()
  })
})
