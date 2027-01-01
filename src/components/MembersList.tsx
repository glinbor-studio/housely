import { MIN_TOUCH_TARGET, SIZE } from '../theme'
import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material'
import { useTranslation } from '../i18n/useTranslation'
import { ColorPicker } from './ColorPicker'
import { MoreIcon, PaletteIcon } from './icons'
import { Group, GroupItem, SectionLabel } from './Page'
import { CornerIcon, GoogleBadge, PersonAvatar } from './PersonAvatar'

interface Person {
  id: string
  name: string
  // Whether a phone has claimed this person
  claimed: boolean
  color: string
  // The person who created the flat
  isCreator: boolean
  // The identity of the phone that claimed this person, to hand the flat over to them
  uid?: string
  // Whether they have Google linked: only those can be made owner
  hasGoogle: boolean
}

interface MembersListProps {
  members: Person[]
  currentMemberId: string
  // Only the owner of the flat can release people
  canManage: boolean
  busy: boolean
  error: string | null
  colorBusy: boolean
  onRelease: (memberId: string) => void
  handOverBusy: boolean
  handOverError: string | null
  // Gives the flat to the identity of that person
  onHandOver: (uid: string) => void
  // The current person picks their own color
  onChangeColor: (hex: string) => void
}

// The people of the flat. Each one has their color; the creator of the flat is marked and so is the
// current person. Only the current person has a pencil on their avatar, which opens the colors that
// nobody else has.
export const MembersList = ({
  members,
  currentMemberId,
  canManage,
  busy,
  error,
  colorBusy,
  onRelease,
  handOverBusy,
  handOverError,
  onHandOver,
  onChangeColor,
}: MembersListProps) => {
  const { t } = useTranslation()
  const [confirming, setConfirming] = useState<string | null>(null)
  const [pickingColor, setPickingColor] = useState(false)
  // The row whose menu is open, and the person who may become the owner (the dialog asks)
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null)
  const [makingOwner, setMakingOwner] = useState<Person | null>(null)

  return (
    <Stack spacing={1.5}>
      <SectionLabel>{t('people.inFlat')}</SectionLabel>
      <Group aria-label={t('people.inFlat')}>
        {members.map((member) => {
          const isMe = member.id === currentMemberId
          const photo = (
            <PersonAvatar name={member.name} color={member.color} size={SIZE.avatarMd} />
          )
          const avatar =
            member.claimed && member.hasGoogle ? <GoogleBadge>{photo}</GoogleBadge> : photo
          // What the person is in the flat, in one line under the name: who created it, and whether they
          // have Google (only they can be made owner). Who has not joined yet is waited for.
          const facts = member.claimed
            ? [
                ...(member.isCreator ? [t('people.creator')] : []),
                member.hasGoogle ? t('people.withGoogle') : t('people.withoutGoogle'),
              ].join(' · ')
            : t('people.waiting', { name: member.name })
          return (
            <GroupItem key={member.id} sx={{ display: 'block' }}>
              <Stack spacing={1}>
                <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center' }}>
                  {isMe ? (
                    <ButtonBase
                      aria-label={t('people.changeColor')}
                      aria-expanded={pickingColor}
                      onClick={() => setPickingColor(!pickingColor)}
                      sx={{ position: 'relative', borderRadius: '50%', flexShrink: 0 }}
                    >
                      <CornerIcon top icon={<PaletteIcon />}>
                        {avatar}
                      </CornerIcon>
                    </ButtonBase>
                  ) : (
                    avatar
                  )}
                  <Box data-person-text sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
                      {isMe ? t('common.you', { name: member.name }) : member.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {facts}
                    </Typography>
                  </Box>
                  {member.claimed && canManage && !isMe ? (
                    <>
                      <IconButton
                        aria-label={t('people.menuAria', { name: member.name })}
                        aria-haspopup="menu"
                        sx={{ width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET }}
                        onClick={(event) => setMenu({ id: member.id, anchor: event.currentTarget })}
                      >
                        <MoreIcon />
                      </IconButton>
                      <Menu
                        open={menu?.id === member.id}
                        anchorEl={menu?.anchor}
                        onClose={() => setMenu(null)}
                      >
                        <MenuItem
                          onClick={() => {
                            setMenu(null)
                            setMakingOwner(member)
                          }}
                        >
                          {t('people.makeOwner')}
                        </MenuItem>
                        <MenuItem
                          aria-label={t('people.releaseAria', { name: member.name })}
                          onClick={() => {
                            setMenu(null)
                            setConfirming(member.id)
                          }}
                        >
                          {t('people.release')}
                        </MenuItem>
                      </Menu>
                    </>
                  ) : null}
                </Stack>
                {isMe && pickingColor ? (
                  <ColorPicker
                    value={member.color}
                    takenBy={Object.fromEntries(
                      members
                        .filter((other) => other.id !== member.id)
                        .map((other) => [other.color, other.name]),
                    )}
                    busy={colorBusy}
                    onChange={(hex) => {
                      onChangeColor(hex)
                      setPickingColor(false)
                    }}
                  />
                ) : null}
                {confirming === member.id ? (
                  <Alert
                    severity="warning"
                    action={
                      <Stack direction="row" spacing={1}>
                        <Button color="inherit" onClick={() => setConfirming(null)}>
                          {t('common.cancel')}
                        </Button>
                        <Button
                          color="error"
                          disabled={busy}
                          onClick={() => {
                            onRelease(member.id)
                            setConfirming(null)
                          }}
                        >
                          {t('people.confirmYes')}
                        </Button>
                      </Stack>
                    }
                  >
                    {t('people.confirm', { name: member.name })}
                  </Alert>
                ) : null}
              </Stack>
            </GroupItem>
          )
        })}
      </Group>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Dialog open={makingOwner !== null} onClose={() => setMakingOwner(null)} fullWidth>
        <DialogTitle>{t('people.makeOwnerTitle', { name: makingOwner?.name ?? '' })}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {makingOwner?.hasGoogle
              ? t('people.makeOwnerConfirm', { name: makingOwner.name })
              : t('people.needsGoogle', { name: makingOwner?.name ?? '' })}
          </DialogContentText>
          {handOverError ? (
            <Alert severity="error" sx={{ mt: 2 }}>
              {handOverError}
            </Alert>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMakingOwner(null)}>
            {makingOwner?.hasGoogle ? t('common.cancel') : t('common.close')}
          </Button>
          {makingOwner?.hasGoogle && makingOwner.uid ? (
            <Button
              color="warning"
              variant="contained"
              disabled={handOverBusy}
              onClick={() => onHandOver(makingOwner.uid as string)}
            >
              {t('people.makeOwnerYes')}
            </Button>
          ) : null}
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
