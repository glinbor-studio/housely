// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setLocale } from '../i18n/i18n'
import { ApkUpdateCheck } from './ApkUpdateCheck'

afterEach(() => setLocale('en'))

const latest = { version: '0.6.0', apkUrl: 'https://example.test/app.apk' }

describe('ApkUpdateCheck', () => {
  it('says which version of the Android app is installed and lets the person check now', async () => {
    const onCheck = vi.fn()
    render(<ApkUpdateCheck installed="0.5.0" status={{ kind: 'idle' }} onCheck={onCheck} />)
    expect(screen.getByText('Android app 0.5.0')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Check now' }))
    expect(onCheck).toHaveBeenCalled()
  })

  it('says it is checking and does not let the person ask twice at once', () => {
    render(<ApkUpdateCheck installed="0.5.0" status={{ kind: 'checking' }} onCheck={vi.fn()} />)
    expect((screen.getByRole('button', { name: 'Checking…' }) as HTMLButtonElement).disabled).toBe(
      true,
    )
  })

  it('says when the app is up to date', () => {
    render(<ApkUpdateCheck installed="0.6.0" status={{ kind: 'upToDate' }} onCheck={vi.fn()} />)
    expect(screen.getByRole('status').textContent).toBe('You have the latest version.')
  })

  it('offers to download the newer version, as the one main action', () => {
    render(
      <ApkUpdateCheck installed="0.5.0" status={{ kind: 'newer', latest }} onCheck={vi.fn()} />,
    )
    expect(screen.getByRole('status').textContent).toBe('A new version is out: 0.6.0.')
    const download = screen.getByRole('link', { name: 'Download 0.6.0' })
    expect(download.getAttribute('href')).toBe('https://example.test/app.apk')
    expect(download.className).toContain('MuiButton-contained')
    expect(screen.queryByRole('button', { name: 'Check now' })).toBeNull()
  })

  it('says when it could not check, without blaming the person', () => {
    render(<ApkUpdateCheck installed="0.5.0" status={{ kind: 'failed' }} onCheck={vi.fn()} />)
    expect(screen.getByRole('status').textContent).toBe('Could not check. Try again later.')
    expect(screen.getByRole('button', { name: 'Check now' })).toBeTruthy()
  })

  it('speaks Spanish', () => {
    setLocale('es')
    render(<ApkUpdateCheck installed="0.5.0" status={{ kind: 'idle' }} onCheck={vi.fn()} />)
    expect(screen.getByText('App de Android 0.5.0')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Buscar ahora' })).toBeTruthy()
  })
})
