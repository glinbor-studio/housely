import { useState } from 'react'
import { ApkUpdateCheck, type ApkCheckStatus } from '../components/ApkUpdateCheck'
import { checkLatestApkNow, compareVersions, installedApkVersion } from '../pwa/apkUpdate'
import { getBrowserStorage } from '../storage/session'

// The check for a newer Android app, in the settings. Outside the Android app there is nothing to show.
export const ApkUpdateSettings = () => {
  const [installed] = useState(() =>
    installedApkVersion(window.location.search, document.referrer, getBrowserStorage()),
  )
  const [status, setStatus] = useState<ApkCheckStatus>({ kind: 'idle' })
  return installed === null ? null : (
    <ApkUpdateCheck
      installed={installed}
      status={status}
      onCheck={async () => {
        setStatus({ kind: 'checking' })
        const latest = await checkLatestApkNow(fetch, getBrowserStorage(), Date.now())
        setStatus(
          latest === 'failed'
            ? { kind: 'failed' }
            : latest !== null && compareVersions(latest.version, installed) > 0
              ? { kind: 'newer', latest }
              : { kind: 'upToDate' },
        )
      }}
    />
  )
}
