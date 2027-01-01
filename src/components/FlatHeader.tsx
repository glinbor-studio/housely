import { useState, type ReactNode } from 'react'
import {
  Alert,
  Box,
  Button,
  Divider,
  IconButton,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { MIN_TOUCH_TARGET } from '../theme'
import { validateFlatName } from '../domain/flat'
import { useTranslation } from '../i18n/useTranslation'
import { CheckIcon, ChevronDownIcon, EditIcon } from './icons'
import { describeDraftError } from './draftMessages'

interface FlatHeaderProps {
  flatId: string
  name: string
  // A line under the name, such as the dates of the week
  subtitle?: ReactNode
  isOwner: boolean
  savedFlats: Array<{ flatId: string; name: string }>
  renameBusy: boolean
  renameError: string | null
  // Resolves to whether the name was saved
  onRename: (name: string) => Promise<boolean>
  onSwitchFlat: (flatId: string) => void
  onChangeFlat: (mode: 'create' | 'join') => void
  onOpenSwitcher: () => void
}

// The name of the home, the menu to switch to another one and, for the owner, renaming it in place.
export const FlatHeader = ({
  flatId,
  name,
  subtitle,
  isOwner,
  savedFlats,
  renameBusy,
  renameError,
  onRename,
  onSwitchFlat,
  onChangeFlat,
  onOpenSwitcher,
}: FlatHeaderProps) => {
  const { t } = useTranslation()
  const [renaming, setRenaming] = useState(false)
  const [draftName, setDraftName] = useState(name)
  const [problems, setProblems] = useState<string[]>([])
  // Where the menu to switch home opens from (null = closed)
  const [switcher, setSwitcher] = useState<HTMLElement | null>(null)

  const submit = async () => {
    const found = validateFlatName(draftName)
    setProblems(found)
    if (found.length === 0 && (await onRename(draftName))) setRenaming(false)
  }

  return (
    <Box>
      {isOwner && renaming ? (
        <Stack spacing={1}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <TextField
              size="small"
              label={t('create.flatName')}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              autoFocus
              sx={{ flexGrow: 1 }}
            />
            <Button onClick={() => setRenaming(false)}>{t('common.cancel')}</Button>
            <Button variant="contained" disabled={renameBusy} onClick={submit}>
              {renameBusy ? t('common.saving') : t('common.save')}
            </Button>
          </Stack>
          {problems.length > 0 ? (
            <Alert severity="error">
              {problems.map((code) => (
                <div key={code}>{describeDraftError(code)}</div>
              ))}
            </Alert>
          ) : null}
          {renameError ? <Alert severity="error">{renameError}</Alert> : null}
        </Stack>
      ) : (
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
          {/* A long name wraps instead of pushing the buttons beside it out of the screen */}
          <Typography variant="h5" component="h1" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            {name}
          </Typography>
          {/* The name opens the menu to switch home, create another or join one */}
          <IconButton
            size="small"
            aria-label={t('flats.myHomes')}
            aria-haspopup="menu"
            aria-expanded={switcher !== null}
            sx={{ width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET }}
            onClick={(event) => {
              setSwitcher(event.currentTarget)
              onOpenSwitcher()
            }}
          >
            <ChevronDownIcon />
          </IconButton>
          <Menu open={switcher !== null} anchorEl={switcher} onClose={() => setSwitcher(null)}>
            {savedFlats.map((saved) => (
              <MenuItem
                key={saved.flatId}
                selected={saved.flatId === flatId}
                aria-current={saved.flatId === flatId ? 'true' : undefined}
                onClick={() => {
                  setSwitcher(null)
                  if (saved.flatId !== flatId) onSwitchFlat(saved.flatId)
                }}
              >
                <ListItemText>{saved.name || t('flats.unnamed')}</ListItemText>
                {saved.flatId === flatId ? <CheckIcon fontSize="small" sx={{ ml: 2 }} /> : null}
              </MenuItem>
            ))}
            <Divider />
            <MenuItem
              onClick={() => {
                setSwitcher(null)
                onChangeFlat('create')
              }}
            >
              {t('welcome.create')}
            </MenuItem>
            <MenuItem
              onClick={() => {
                setSwitcher(null)
                onChangeFlat('join')
              }}
            >
              {t('welcome.join')}
            </MenuItem>
          </Menu>
          {isOwner ? (
            <IconButton
              size="small"
              aria-label={t('flatSettings.rename')}
              sx={{ width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET }}
              onClick={() => {
                setDraftName(name)
                setProblems([])
                setRenaming(true)
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          ) : null}
        </Stack>
      )}
      {subtitle ? <Typography color="text.secondary">{subtitle}</Typography> : null}
    </Box>
  )
}
