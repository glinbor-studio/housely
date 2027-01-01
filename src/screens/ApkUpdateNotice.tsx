import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription'
import {
  dismissApkUpdate,
  dismissedApkUpdate,
  fetchLatestApk,
  installedApkVersion,
  shouldOfferApkUpdate,
  type LatestApk,
} from '../pwa/apkUpdate'
import { getBrowserStorage } from '../storage/session'
import { ApkUpdateBanner } from '../components/ApkUpdateBanner'

interface ApkUpdateNoticeProps {
  // Another suggestion is on screen: this one waits
  otherSuggestion: boolean
}

// Inside the Android app, offers the newer APK when one is out. Outside it, it never asks GitHub.
export const ApkUpdateNotice = ({ otherSuggestion }: ApkUpdateNoticeProps) => {
  const [installed] = useState(() =>
    installedApkVersion(window.location.search, document.referrer, getBrowserStorage()),
  )
  const [dismissed, setDismissed] = useState(() => dismissedApkUpdate(getBrowserStorage()))
  const { value: latest } = useSubscription<LatestApk | null>(
    `apk-update-${installed ?? 'none'}`,
    (onValue) => {
      let open = true
      if (installed !== null) {
        void fetchLatestApk(fetch, getBrowserStorage(), Date.now()).then((found) =>
          open ? onValue(found) : undefined,
        )
      }
      return () => {
        open = false
      }
    },
    null,
  )
  return latest !== null &&
    shouldOfferApkUpdate({ installed, latest, dismissed, otherSuggestion }) ? (
    <ApkUpdateBanner
      version={latest.version}
      apkUrl={latest.apkUrl}
      onDismiss={() => {
        dismissApkUpdate(getBrowserStorage(), latest.version)
        setDismissed(latest.version)
      }}
    />
  ) : null
}
