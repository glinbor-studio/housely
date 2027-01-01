import { useState } from 'react'
import { Button, Card, CardContent, Stack, Typography } from '@mui/material'
import { useTranslation } from '../i18n/useTranslation'
import { CopyIcon } from './icons'
import { ShareButton } from './ShareButton'

interface InviteCodeProps {
  code: string
  // The address of the app, sent together with the code so flatmates can open it
  appUrl: string
}

// The code flatmates type to join: large enough to read aloud or copy by hand, with a button to copy it
// alone and another to send it with the address of the app.
export const InviteCode = ({ code, appUrl }: InviteCodeProps) => {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  return (
    <Card>
      <CardContent sx={{ '&:last-child': { pb: 2 } }}>
        <Stack spacing={1.5}>
          <Stack spacing={0.25}>
            <Typography variant="body2" color="text.secondary">
              {t('invite.label')}
            </Typography>
            <Typography
              variant="h4"
              component="strong"
              sx={{ letterSpacing: '0.08em', overflowWrap: 'anywhere' }}
            >
              {code}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<CopyIcon />}
              onClick={async () => {
                await navigator.clipboard?.writeText(code)
                setCopied(true)
              }}
            >
              {copied ? t('invite.copied') : t('invite.copy')}
            </Button>
            <ShareButton
              message={t('invite.message', { code, url: appUrl })}
              url={appUrl}
              label={t('invite.share')}
              variant="outlined"
            />
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
