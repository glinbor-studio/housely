import type { SessionStorage } from '../storage/session'

// The Android app is a TWA shell around the website (docs/android.md): the website updates by itself,
// but the shell only changes when a person installs a newer APK. The shell opens the website with its
// version (?apk=0.5.0), and the website compares it with the latest release of the public repository.

export const LATEST_RELEASE_URL =
  'https://api.github.com/repos/glinbor-studio/housely/releases/latest'

// What Chrome reports as the referrer when the Android app opens the website
const APK_REFERRER = 'android-app://io.github.glinbor10.housely'
const INSTALLED_KEY = 'housely:apk-version'
const LATEST_KEY = 'housely:apk-latest'
const DISMISSED_KEY = 'housely:apk-update-dismissed'
const DAY = 24 * 60 * 60 * 1000
const VERSION = /^\d+\.\d+\.\d+$/

export interface LatestApk {
  version: string
  apkUrl: string
}

const read = (storage: SessionStorage, key: string): string | null => {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

const write = (storage: SessionStorage, key: string, value: string): void => {
  try {
    storage.setItem(key, value)
  } catch {
    // Without storage the check simply runs again next time
  }
}

// The version of the APK this website runs in, or null outside the APK. The version only comes with the
// first page, so it is remembered. An APK from before this check opens the website without it: it is
// told apart by the referrer and counts as 0.0.0, so it is offered the new one.
export const installedApkVersion = (
  search: string,
  referrer: string,
  storage: SessionStorage,
): string | null => {
  const fromAddress = new URLSearchParams(search).get('apk')
  if (fromAddress !== null && VERSION.test(fromAddress)) {
    write(storage, INSTALLED_KEY, fromAddress)
    return fromAddress
  }
  const remembered = read(storage, INSTALLED_KEY)
  if (remembered !== null && VERSION.test(remembered)) return remembered
  return referrer.startsWith(APK_REFERRER) ? '0.0.0' : null
}

export const compareVersions = (a: string, b: string): number => {
  const left = a.split('.').map(Number)
  const right = b.split('.').map(Number)
  for (let index = 0; index < 3; index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)
    if (difference !== 0) return difference
  }
  return 0
}

// The version and the APK of the latest stable release, from the answer of the GitHub API
export const parseLatestRelease = (data: unknown): LatestApk | null => {
  if (typeof data !== 'object' || data === null) return null
  const release = data as {
    tag_name?: unknown
    draft?: unknown
    prerelease?: unknown
    assets?: unknown
  }
  if (release.draft === true || release.prerelease === true) return null
  const version = typeof release.tag_name === 'string' ? release.tag_name.replace(/^v/, '') : ''
  if (!VERSION.test(version)) return null
  const assets = Array.isArray(release.assets) ? release.assets : []
  const apk = assets.find(
    (asset: { name?: unknown }) => typeof asset?.name === 'string' && asset.name.endsWith('.apk'),
  ) as { browser_download_url?: unknown } | undefined
  const apkUrl = apk?.browser_download_url
  return typeof apkUrl === 'string' && apkUrl.startsWith('https://') ? { version, apkUrl } : null
}

export const shouldOfferApkUpdate = ({
  installed,
  latest,
  dismissed,
  otherSuggestion,
}: {
  installed: string | null
  latest: LatestApk | null
  // The version the person said "Not now" to
  dismissed: string | null
  // One suggestion at a time: the banner to save the access goes first
  otherSuggestion: boolean
}): boolean =>
  installed !== null &&
  latest !== null &&
  !otherSuggestion &&
  compareVersions(latest.version, installed) > 0 &&
  (dismissed === null || compareVersions(latest.version, dismissed) > 0)

// Asks GitHub now, when the person asks from the settings, and keeps the answer for the daily check.
// A failure is told apart from "no newer version", so the person is never told all is up to date by mistake.
export const checkLatestApkNow = async (
  fetcher: typeof fetch,
  storage: SessionStorage,
  now: number,
): Promise<LatestApk | null | 'failed'> => {
  try {
    const response = await fetcher(LATEST_RELEASE_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!response.ok) return 'failed'
    const latest = parseLatestRelease(await response.json())
    write(storage, LATEST_KEY, JSON.stringify({ at: now, latest }))
    return latest
  } catch {
    return 'failed'
  }
}

// Asks GitHub at most once a day. Any failure is null: an update notice is never worth an error.
export const fetchLatestApk = async (
  fetcher: typeof fetch,
  storage: SessionStorage,
  now: number,
): Promise<LatestApk | null> => {
  try {
    const cached = JSON.parse(read(storage, LATEST_KEY) ?? 'null') as {
      at: number
      latest: LatestApk | null
    } | null
    if (cached !== null && now - cached.at < DAY) return cached.latest
  } catch {
    // A broken cache is asked again
  }
  const latest = await checkLatestApkNow(fetcher, storage, now)
  return latest === 'failed' ? null : latest
}

export const dismissedApkUpdate = (storage: SessionStorage): string | null =>
  read(storage, DISMISSED_KEY)

export const dismissApkUpdate = (storage: SessionStorage, version: string): void =>
  write(storage, DISMISSED_KEY, version)
