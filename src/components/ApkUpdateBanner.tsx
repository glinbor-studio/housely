import { Alert, Button, Stack } from '@mui/material'
import { useTranslation } from '../i18n/useTranslation'

interface ApkUpdateBannerProps {
  version: string
  apkUrl: string
  onDismiss: () => void
}

// Shown only inside the Android app when a newer APK is out (see pwa/apkUpdate)
export const ApkUpdateBanner = ({ version, apkUrl, onDismiss }: ApkUpdateBannerProps) => {
  const { t } = useTranslation()
  return (
    <Alert severity="info" sx={{ '& .MuiAlert-message': { width: '100%' } }}>
      <span>{t('apkUpdate.text', { version })}</span>
      <Stack direction="row" spacing={1} sx={{ mt: 0.5, ml: -1 }}>
        <Button color="inherit" href={apkUrl}>
          {t('apkUpdate.download')}
        </Button>
        <Button color="inherit" onClick={onDismiss}>
          {t('apkUpdate.notNow')}
        </Button>
      </Stack>
    </Alert>
  )
}
