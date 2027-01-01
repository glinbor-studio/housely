// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApkUpdateNotice } from './ApkUpdateNotice'

const latest = {
  tag_name: 'v0.5.1',
  draft: false,
  prerelease: false,
  assets: [
    { name: 'housely-android-v0.5.1.apk', browser_download_url: 'https://example.test/app.apk' },
  ],
}

const answer = vi.fn()

beforeEach(() => {
  window.localStorage.clear()
  answer.mockResolvedValue({ ok: true, json: () => Promise.resolve(latest) })
  vi.stubGlobal('fetch', answer)
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

describe('ApkUpdateNotice', () => {
  it('offers the newer APK inside an older Android app', async () => {
    window.history.replaceState(null, '', '/?apk=0.5.0')
    render(<ApkUpdateNotice otherSuggestion={false} />)
    expect(await screen.findByText(/new version of the android app \(0\.5\.1\)/i)).toBeTruthy()
  })

  it('never asks GitHub in a browser', () => {
    render(<ApkUpdateNotice otherSuggestion={false} />)
    expect(answer).not.toHaveBeenCalled()
  })

  it('"Not now" hides it, also the next time the app opens', async () => {
    window.history.replaceState(null, '', '/?apk=0.5.0')
    const { unmount } = render(<ApkUpdateNotice otherSuggestion={false} />)
    await userEvent.click(await screen.findByRole('button', { name: /not now/i }))
    expect(screen.queryByText(/new version of the android app/i)).toBeNull()
    unmount()
    render(<ApkUpdateNotice otherSuggestion={false} />)
    await Promise.resolve()
    expect(screen.queryByText(/new version of the android app/i)).toBeNull()
  })
})
