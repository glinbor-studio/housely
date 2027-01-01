import { useState } from 'react'
import { Box, IconButton, Stack, Typography } from '@mui/material'
import { useTranslation } from '../i18n/useTranslation'
import { MIN_TOUCH_TARGET, RADIUS } from '../theme'
import { CheckIcon, CopyIcon } from './icons'
import { ShareButton } from './ShareButton'

interface InviteCodeProps {
  code: string
  // The address of the app, sent together with the code so flatmates can open it
  appUrl: string
}

const squareButton = {
  width: MIN_TOUCH_TARGET,
  height: MIN_TOUCH_TARGET,
  borderRadius: `${RADIUS.large - 2}px`,
}

// The code flatmates type to join, on its own surface in the band: large enough to read aloud or copy by
// hand, with a button to copy it alone and another to send it with the address of the app.
export const InviteCode = ({ code, appUrl }: InviteCodeProps) => {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  return (
    <Stack
      data-invite-code
      direction="row"
      spacing={1.5}
      sx={{
        alignItems: 'center',
        bgcolor: 'band.surface',
        color: 'text.primary',
        borderRadius: `${RADIUS.large + 2}px`,
        px: 2,
        py: 1.5,
      }}
    >
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="body2" color="text.secondary">
          {t('invite.label')}
        </Typography>
        <Typography
          variant="h4"
          component="strong"
          sx={{ display: 'block', letterSpacing: '0.1em', overflowWrap: 'anywhere' }}
        >
          {code}
        </Typography>
      </Box>
      <IconButton
        aria-label={copied ? t('invite.copied') : t('invite.copy')}
        onClick={async () => {
          await navigator.clipboard?.writeText(code)
          setCopied(true)
        }}
        sx={{ ...squareButton, border: 1.5, borderColor: 'text.primary', color: 'text.primary' }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </IconButton>
      <ShareButton
        iconOnly
        message={t('invite.message', { code, url: appUrl })}
        url={appUrl}
        label={t('invite.share')}
        sx={{
          ...squareButton,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          '&:hover': { bgcolor: 'primary.dark' },
        }}
      />
    </Stack>
  )
}
