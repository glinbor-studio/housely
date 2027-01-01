import { useState, type ReactNode } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useColorScheme } from '@mui/material/styles'
import { useTranslation } from '../i18n/useTranslation'
import { RADIUS, SIZE, SURFACE_SHADOW } from '../theme'
import { GoogleIcon } from './icons'
import { LanguageSwitch } from './LanguageSwitch'
import { Group, GroupItem, PageBand, PageSheet, SectionLabel } from './Page'
import { GoogleBadge, PersonAvatar } from './PersonAvatar'

interface SettingsViewProps {
  // The name of the flat and its menus, at the top of the band
  header?: ReactNode
  // Who is using the app in this flat, shown with the account
  person?: { name: string; color: string }
  // The version of the Android app and the check for a newer one; nothing in a browser
  updates?: ReactNode
  isGoogle: boolean
  accountEmail: string | null
  linkBusy: boolean
  linkError: string | null
  version: string
  logOutBusy: boolean
  logOutError: string | null
  onLinkGoogle: () => void
  onLogOut: () => void
  onChangeFlat: () => void
  // Only the owner can delete the home; the name is what they type to confirm
  isOwner: boolean
  flatName: string
  // Deleting reads everything from the server: it cannot be done without a connection
  online: boolean
  onDeleteFlat: () => void
}

type Mode = 'light' | 'dark' | 'system'

// A row of a block that is a button in full: its name on the left and an arrow on the right
const rowButton = {
  justifyContent: 'space-between',
  px: 2,
  minHeight: 56,
  borderRadius: 0,
  fontWeight: 500,
  typography: 'body1',
} as const
const MODES: Mode[] = ['light', 'dark', 'system']

// Everything about the app and the account, away from the day to day of the flat.
export const SettingsView = ({
  header,
  updates,
  person,
  isGoogle,
  accountEmail,
  linkBusy,
  linkError,
  version,
  logOutBusy,
  logOutError,
  onLinkGoogle,
  onLogOut,
  onChangeFlat,
  isOwner,
  flatName,
  online,
  onDeleteFlat,
}: SettingsViewProps) => {
  const { t } = useTranslation()
  // MUI remembers the choice itself; until it is known the device decides
  const { mode, setMode } = useColorScheme()
  const [confirmingLogOut, setConfirmingLogOut] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [typedName, setTypedName] = useState('')
  const closeDelete = () => {
    setConfirmingDelete(false)
    setTypedName('')
  }

  return (
    <>
      <PageBand>
        {header}
        <Stack
          component="section"
          aria-label={t('settings.account')}
          spacing={1.5}
          sx={{
            bgcolor: 'band.surface',
            color: 'text.primary',
            borderRadius: `${RADIUS.large + 2}px`,
            px: 2,
            py: 1.5,
          }}
        >
          <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center' }}>
            {person ? (
              isGoogle ? (
                <GoogleBadge>
                  <PersonAvatar name={person.name} color={person.color} size={SIZE.avatarLg} />
                </GoogleBadge>
              ) : (
                <PersonAvatar name={person.name} color={person.color} size={SIZE.avatarLg} />
              )
            ) : null}
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              {person ? <Typography sx={{ fontWeight: 700 }}>{person.name}</Typography> : null}
              <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                {isGoogle
                  ? accountEmail
                    ? t('settings.linkedAs', { email: accountEmail })
                    : t('settings.linked')
                  : t('settings.notLinked')}
              </Typography>
            </Box>
          </Stack>
          {isGoogle ? null : (
            <Button
              variant="outlined"
              startIcon={<GoogleIcon />}
              disabled={linkBusy}
              onClick={onLinkGoogle}
            >
              {linkBusy ? t('saveAccess.linking') : t('saveAccess.link')}
            </Button>
          )}
          {linkError ? <Alert severity="error">{linkError}</Alert> : null}
        </Stack>
      </PageBand>
      <PageSheet>
        <Stack component="section" aria-label={t('settings.preferences')} spacing={1.5}>
          <SectionLabel>{t('settings.preferences')}</SectionLabel>
          <Group>
            <GroupItem sx={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Typography>{t('common.language')}</Typography>
              <LanguageSwitch />
            </GroupItem>
            <GroupItem sx={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Typography>{t('settings.appearance')}</Typography>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={mode ?? 'system'}
                aria-label={t('settings.appearance')}
                // Pressing the active option would deselect it: that is ignored
                onChange={(_, next: Mode | null) => (next === null ? undefined : setMode(next))}
              >
                {MODES.map((option) => (
                  <ToggleButton key={option} value={option} sx={{ px: 2 }}>
                    {t(`settings.theme.${option}`)}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </GroupItem>
          </Group>
        </Stack>

        {updates ? (
          <Stack component="section" aria-label={t('apkUpdate.section')} spacing={1.5}>
            <SectionLabel>{t('apkUpdate.section')}</SectionLabel>
            {updates}
          </Stack>
        ) : null}

        <Stack component="section" aria-label={t('settings.flat')} spacing={1.5}>
          <SectionLabel>{t('settings.flat')}</SectionLabel>
          <Group>
            <GroupItem sx={{ p: 0 }}>
              <Button fullWidth color="inherit" onClick={onChangeFlat} sx={rowButton}>
                {t('flats.change')}
                <Box component="span" aria-hidden="true" sx={{ color: 'text.secondary' }}>
                  ›
                </Box>
              </Button>
            </GroupItem>
            {isOwner ? (
              <GroupItem sx={{ p: 0 }}>
                <Button
                  fullWidth
                  color="error"
                  disabled={!online}
                  onClick={() => setConfirmingDelete(true)}
                  sx={rowButton}
                >
                  {t('settings.deleteFlat')}
                  <Box component="span" aria-hidden="true">
                    ›
                  </Box>
                </Button>
              </GroupItem>
            ) : null}
          </Group>
          {isOwner ? (
            <>
              {online ? null : (
                <Typography variant="caption" color="text.secondary">
                  {t('settings.deleteFlatOffline')}
                </Typography>
              )}
              <Dialog open={confirmingDelete} onClose={closeDelete} fullWidth>
                <DialogTitle>{t('settings.deleteFlat')}</DialogTitle>
                <DialogContent>
                  <DialogContentText>
                    {t('settings.deleteFlatWarning', { name: flatName })}
                  </DialogContentText>
                  <TextField
                    autoFocus
                    fullWidth
                    margin="dense"
                    label={t('settings.deleteFlatType')}
                    value={typedName}
                    onChange={(event) => setTypedName(event.target.value)}
                    autoComplete="off"
                  />
                </DialogContent>
                <DialogActions>
                  <Button onClick={closeDelete}>{t('common.cancel')}</Button>
                  <Button
                    color="error"
                    disabled={typedName.trim() !== flatName || !online}
                    onClick={onDeleteFlat}
                  >
                    {t('settings.deleteFlatConfirm')}
                  </Button>
                </DialogActions>
              </Dialog>
            </>
          ) : null}
        </Stack>

        <Button
          color="error"
          fullWidth
          onClick={() => setConfirmingLogOut(true)}
          sx={{ bgcolor: 'background.paper', boxShadow: SURFACE_SHADOW }}
        >
          {t('settings.logOut')}
        </Button>
        <Dialog open={confirmingLogOut} onClose={() => setConfirmingLogOut(false)} fullWidth>
          <DialogTitle>{t('settings.logOut')}</DialogTitle>
          <DialogContent>
            <DialogContentText>
              {isGoogle ? t('settings.logOutGoogle') : t('settings.logOutAnonymous')}
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmingLogOut(false)}>{t('common.cancel')}</Button>
            <Button color="error" disabled={logOutBusy} onClick={onLogOut}>
              {logOutBusy ? t('settings.loggingOut') : t('settings.logOutConfirm')}
            </Button>
          </DialogActions>
        </Dialog>
        {logOutError ? <Alert severity="error">{logOutError}</Alert> : null}

        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
          {t('settings.version', { version })}
        </Typography>
      </PageSheet>
    </>
  )
}
