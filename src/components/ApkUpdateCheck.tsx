import { Box, Button, Typography } from '@mui/material'
import { useTranslation } from '../i18n/useTranslation'
import { Group, GroupItem } from './Page'

export type ApkCheckStatus =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'upToDate' }
  | { kind: 'newer'; latest: { version: string; apkUrl: string } }
  | { kind: 'failed' }

interface ApkUpdateCheckProps {
  installed: string
  status: ApkCheckStatus
  onCheck: () => void
}

// A fixed place in the settings of the Android app to see its version and look for a newer one, also
// after saying "Not now" to the notice
export const ApkUpdateCheck = ({ installed, status, onCheck }: ApkUpdateCheckProps) => {
  const { t } = useTranslation()
  return (
    <Group aria-label={t('apkUpdate.section')}>
      <GroupItem sx={{ flexWrap: 'wrap', rowGap: 1 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography>{t('apkUpdate.installed', { version: installed })}</Typography>
          {/* Said when it changes: the answer comes a moment after the button is pressed */}
          <Typography variant="body2" color="text.secondary" role="status">
            {status.kind === 'upToDate'
              ? t('apkUpdate.upToDate')
              : status.kind === 'newer'
                ? t('apkUpdate.available', { version: status.latest.version })
                : status.kind === 'failed'
                  ? t('apkUpdate.failed')
                  : ''}
          </Typography>
        </Box>
        {status.kind === 'newer' ? (
          <Button variant="contained" href={status.latest.apkUrl}>
            {t('apkUpdate.downloadVersion', { version: status.latest.version })}
          </Button>
        ) : (
          <Button variant="outlined" disabled={status.kind === 'checking'} onClick={onCheck}>
            {status.kind === 'checking' ? t('apkUpdate.checking') : t('apkUpdate.checkNow')}
          </Button>
        )}
      </GroupItem>
    </Group>
  )
}
