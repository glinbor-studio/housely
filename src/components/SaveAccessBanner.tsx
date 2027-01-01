import { Alert, Button, Stack } from '@mui/material'
import { useTranslation } from '../i18n/useTranslation'
import { GoogleIcon } from './icons'

interface SaveAccessBannerProps {
  busy: boolean
  error: string | null
  onSave: () => void
  onDismiss: () => void
}

export const SaveAccessBanner = ({ busy, error, onSave, onDismiss }: SaveAccessBannerProps) => {
  const { t } = useTranslation()
  return (
    <Stack spacing={1}>
      {/* The buttons go under the text: at the side they squeezed it into a thin column on a phone */}
      <Alert severity="info" sx={{ '& .MuiAlert-message': { width: '100%' } }}>
        <span>{t('saveAccess.text')}</span>
        <Stack direction="row" spacing={1} sx={{ mt: 0.5, ml: -1 }}>
          <Button color="inherit" startIcon={<GoogleIcon />} disabled={busy} onClick={onSave}>
            {busy ? t('saveAccess.linking') : t('saveAccess.link')}
          </Button>
          <Button color="inherit" onClick={onDismiss}>
            {t('saveAccess.notNow')}
          </Button>
        </Stack>
      </Alert>
      {error ? <Alert severity="error">{error}</Alert> : null}
    </Stack>
  )
}
