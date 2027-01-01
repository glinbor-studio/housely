import { describe, expect, it, vi } from 'vitest'
import {
  LATEST_RELEASE_URL,
  compareVersions,
  checkLatestApkNow,
  fetchLatestApk,
  installedApkVersion,
  parseLatestRelease,
  shouldOfferApkUpdate,
} from './apkUpdate'

const memory = (initial: Record<string, string> = {}) => {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  }
}

const release = {
  tag_name: 'v0.5.1',
  draft: false,
  prerelease: false,
  assets: [
    { name: 'housely-web-v0.5.1.zip', browser_download_url: 'https://example.test/web.zip' },
    { name: 'housely-android-v0.5.1.apk', browser_download_url: 'https://example.test/app.apk' },
  ],
}

describe('installedApkVersion', () => {
  it('reads the version the APK opens the website with, and remembers it for the next pages', () => {
    const storage = memory()
    expect(installedApkVersion('?apk=0.5.0', '', storage)).toBe('0.5.0')
    expect(installedApkVersion('', '', storage)).toBe('0.5.0')
  })

  it('counts an APK older than the version in the address as 0.0.0, so it is offered the new one', () => {
    expect(installedApkVersion('', 'android-app://io.github.glinbor10.housely/', memory())).toBe(
      '0.0.0',
    )
  })

  it('is null in a browser or in the installed web app: there is no APK to update', () => {
    expect(installedApkVersion('', 'https://www.google.com/', memory())).toBeNull()
    expect(installedApkVersion('?apk=nonsense', '', memory())).toBeNull()
  })
})

describe('compareVersions', () => {
  it('compares each part as a number', () => {
    expect(compareVersions('0.5.10', '0.5.9')).toBeGreaterThan(0)
    expect(compareVersions('0.5.0', '0.5.0')).toBe(0)
    expect(compareVersions('0.4.4', '1.0.0')).toBeLessThan(0)
  })
})

describe('parseLatestRelease', () => {
  it('takes the version and the APK of a stable release', () => {
    expect(parseLatestRelease(release)).toEqual({
      version: '0.5.1',
      apkUrl: 'https://example.test/app.apk',
    })
  })

  it('ignores drafts, pre-releases and releases without an APK', () => {
    expect(parseLatestRelease({ ...release, draft: true })).toBeNull()
    expect(parseLatestRelease({ ...release, prerelease: true })).toBeNull()
    expect(parseLatestRelease({ ...release, assets: [release.assets[0]] })).toBeNull()
    expect(parseLatestRelease('not json')).toBeNull()
  })
})

describe('shouldOfferApkUpdate', () => {
  const latest = { version: '0.5.1', apkUrl: 'https://example.test/app.apk' }

  it('offers a newer APK', () => {
    expect(
      shouldOfferApkUpdate({ installed: '0.5.0', latest, dismissed: null, otherSuggestion: false }),
    ).toBe(true)
  })

  it('stays quiet when up to date, outside the APK, after "Not now" for that version or while another suggestion shows', () => {
    expect(
      shouldOfferApkUpdate({ installed: '0.5.1', latest, dismissed: null, otherSuggestion: false }),
    ).toBe(false)
    expect(
      shouldOfferApkUpdate({ installed: null, latest, dismissed: null, otherSuggestion: false }),
    ).toBe(false)
    expect(
      shouldOfferApkUpdate({
        installed: '0.5.0',
        latest: null,
        dismissed: null,
        otherSuggestion: false,
      }),
    ).toBe(false)
    expect(
      shouldOfferApkUpdate({
        installed: '0.5.0',
        latest,
        dismissed: '0.5.1',
        otherSuggestion: false,
      }),
    ).toBe(false)
    expect(
      shouldOfferApkUpdate({ installed: '0.5.0', latest, dismissed: null, otherSuggestion: true }),
    ).toBe(false)
  })

  it('offers again when a newer version than the dismissed one comes out', () => {
    expect(
      shouldOfferApkUpdate({
        installed: '0.5.0',
        latest,
        dismissed: '0.5.0',
        otherSuggestion: false,
      }),
    ).toBe(true)
  })
})

describe('fetchLatestApk', () => {
  const ok = () =>
    vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(release) } as Response)

  it('asks the public GitHub API, without any data of the person', async () => {
    const fetcher = ok()
    await fetchLatestApk(fetcher, memory(), 1000)
    expect(fetcher).toHaveBeenCalledWith(LATEST_RELEASE_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    })
  })

  it('asks at most once a day', async () => {
    const storage = memory()
    const fetcher = ok()
    const day = 24 * 60 * 60 * 1000
    expect(await fetchLatestApk(fetcher, storage, 1000)).toEqual({
      version: '0.5.1',
      apkUrl: 'https://example.test/app.apk',
    })
    expect(await fetchLatestApk(fetcher, storage, 1000 + day - 1)).toEqual({
      version: '0.5.1',
      apkUrl: 'https://example.test/app.apk',
    })
    expect(fetcher).toHaveBeenCalledTimes(1)
    await fetchLatestApk(fetcher, storage, 1000 + day)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('is null when GitHub does not answer well: an update notice is never worth an error', async () => {
    const failing = vi.fn().mockResolvedValue({ ok: false } as Response)
    expect(await fetchLatestApk(failing, memory(), 1000)).toBeNull()
    const offline = vi.fn().mockRejectedValue(new TypeError('offline'))
    expect(await fetchLatestApk(offline, memory(), 1000)).toBeNull()
  })
})

describe('checkLatestApkNow', () => {
  const ok = () =>
    vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(release) } as Response)

  it('asks GitHub again when the person asks, even after a check today, and keeps the answer', async () => {
    const storage = memory()
    const fetcher = ok()
    await fetchLatestApk(fetcher, storage, 1000)
    expect(await checkLatestApkNow(fetcher, storage, 2000)).toEqual({
      version: '0.5.1',
      apkUrl: 'https://example.test/app.apk',
    })
    expect(fetcher).toHaveBeenCalledTimes(2)
    // The daily check uses the fresh answer
    await fetchLatestApk(fetcher, storage, 3000)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('says it failed when GitHub does not answer, so the person is not told all is up to date', async () => {
    const failing = vi.fn().mockResolvedValue({ ok: false } as Response)
    expect(await checkLatestApkNow(failing, memory(), 1000)).toBe('failed')
    const offline = vi.fn().mockRejectedValue(new TypeError('offline'))
    expect(await checkLatestApkNow(offline, memory(), 1000)).toBe('failed')
  })
})
