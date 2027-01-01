import { UNKNOWN_PERSON_COLOR } from '../domain/palette'
import { MIN_TOUCH_TARGET, RADIUS, SIZE } from '../theme'
import { useState, type ReactNode } from 'react'
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Popover,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { m } from 'motion/react'
import { FADE } from '../motion'
import { findCompletion, type Completion } from '../domain/completions'
import { formatDay } from '../domain/dates'
import { weekEndDate } from '../domain/history'
import { getWeekMood, type Mood } from '../domain/mood'
import type { Assignment } from '../domain/rotation'
import { useTranslation } from '../i18n/useTranslation'
import { CheckIcon, EditIcon, MoonIcon, SwapIcon } from './icons'
import { Group, GroupItem, MascotSays, PageBand, PageSheet, SectionLabel } from './Page'
import { ShareButton } from './ShareButton'
import { UpcomingWeeks, type UpcomingWeek } from './UpcomingWeeks'
import { ZoneIcon } from './ZoneIcon'
import { useLayer, type LayerProps } from './useLayer'
import { ProgressRing } from './ProgressRing'
import { CornerIcon, PersonAvatar } from './PersonAvatar'

// The size of the mascot and of the ring beside it in the header card
const HEADER_MARK = 56

// Up to this many next zones show in the header card; the rest are behind a "+n" that opens them all
const MAX_NEXT_ZONES_SHOWN = 2
const NEXT_ZONES_LAYER = 'next-zones'

export type { UpcomingWeek }

// The ring of the week, when the person rests: a moon in the same size, because there is nothing to fill
const RestBadge = ({ label }: { label: string }) => (
  <Stack
    role="img"
    aria-label={label}
    sx={{
      width: HEADER_MARK,
      height: HEADER_MARK,
      flexShrink: 0,
      borderRadius: '50%',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: 'action.hover',
      color: 'secondary.main',
    }}
  >
    <MoonIcon aria-hidden="true" />
  </Stack>
)

// Whether a zone is done: a green circle with a tick, or an empty ring when it is still to do. Red is not
// used for "to do": it reads as an error or as a destructive action, and the zone is just waiting. The
// label says it to whoever cannot see the shape.
const StatusBadge = ({ done, label }: { done: boolean; label: string }) => (
  <Box
    role="img"
    aria-label={label}
    data-status={done ? 'done' : 'pending'}
    sx={{
      width: MIN_TOUCH_TARGET,
      height: MIN_TOUCH_TARGET,
      boxSizing: 'border-box',
      flexShrink: 0,
      borderRadius: '50%',
      display: 'grid',
      placeItems: 'center',
      ...(done
        ? { bgcolor: 'success.main', color: 'success.contrastText' }
        : { border: 2, borderColor: 'text.secondary' }),
    }}
  >
    {done ? <CheckIcon /> : null}
  </Box>
)

// The symbol of a zone on a tile tinted with the color of the person who has it
const ZoneTile = ({ zone, color }: { zone: string; color: string }) => (
  <Box
    data-zone-tile={color}
    sx={{
      width: SIZE.avatarMd,
      height: SIZE.avatarMd,
      flexShrink: 0,
      borderRadius: `${RADIUS.large - 2}px`,
      display: 'grid',
      placeItems: 'center',
      bgcolor: alpha(color, 0.18),
      color,
    }}
  >
    <ZoneIcon zone={zone} />
  </Box>
)

interface ThisWeekProps extends LayerProps {
  // The name of the flat and its menus, at the top of the band
  header?: ReactNode
  // What has to be read before the zones (an error, a notice), at the top of the sheet
  notices?: ReactNode
  weekIndex: number
  // First day of the current rotation week, YYYY-MM-DD
  startsOn: string
  assignments: Assignment[]
  completions: Completion[]
  currentMember: string
  today: string
  // Color of each person by name; people without one get the brand color
  colors?: Record<string, string>
  // How the mascot feels; without it the progress of the week decides
  mood?: Mood
  // A short line the mascot says, shown in a bubble above it
  mascotBubble?: string
  // When the bubble can be pressed (it tells of cleanings to settle), where it takes to
  onMascotBubble?: () => void
  // The zones that were taken from a flatmate, by zone: who had it and the week it settles
  takenFrom?: Record<string, { name: string; startsOn: string }>
  // The zones the current person has next week (one or more), to show a heads-up in the header card
  nextZones?: string[]
  // The person has no zone this week while others do: they rest
  resting?: boolean
  // The next weeks of the person: what they have each one, to know when their turn is
  upcoming?: UpcomingWeek[]
  onMarkDone: (entry: Completion) => void
  // Takes a cleaning back: the zone is pending again
  onUndoDone: (weekIndex: number, zone: string) => void
}

export const ThisWeek = ({
  header,
  notices,
  weekIndex,
  startsOn,
  assignments,
  completions,
  currentMember,
  today,
  colors = {},
  mood,
  mascotBubble,
  onMascotBubble,
  takenFrom = {},
  nextZones = [],
  resting = false,
  upcoming = [],
  onMarkDone,
  onUndoDone,
  layer,
  onOpenLayer,
  onCloseLayer,
}: ThisWeekProps) => {
  const { t, locale } = useTranslation()
  // The dialog of the date and the undo of a zone (from the pencil) is a layer: the back button closes it.
  // The date that is being typed there is kept here.
  const layers = useLayer({ layer, onOpenLayer, onCloseLayer })
  const dateLayer = (zone: string) => `date:${zone}`
  const [dates, setDates] = useState<Record<string, string>>({})
  // The zone whose undo is waiting for a confirmation
  const [undoing, setUndoing] = useState<string | null>(null)
  // The zone shown in the "marked as done · undo" snackbar (null = hidden)
  const [snackZone, setSnackZone] = useState<string | null>(null)
  // The "+n" of the next zones: the bubble with all of them opens from there, and it is a layer too
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null)
  const hiddenNextZones = Math.max(0, nextZones.length - MAX_NEXT_ZONES_SHOWN)
  const shownNextZones = hiddenNextZones > 0 ? nextZones.slice(0, MAX_NEXT_ZONES_SHOWN) : nextZones
  const done = assignments.filter(({ zone }) => findCompletion(completions, weekIndex, zone)).length

  const shareMessage =
    assignments.length > 0
      ? [
          t('whatsapp.week.header', {
            start: formatDay(startsOn, locale),
            end: formatDay(weekEndDate(startsOn, 0), locale),
          }),
          '',
          ...assignments.map(({ zone, member }) => t('whatsapp.week.row', { zone, name: member })),
        ].join('\n')
      : ''

  const row = ({ zone, member }: Assignment) => {
    const completion = findCompletion(completions, weekIndex, zone)
    const isMine = member === currentMember
    const color = colors[member] ?? UNKNOWN_PERSON_COLOR
    return (
      <GroupItem
        key={zone}
        sx={isMine ? { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06) } : undefined}
      >
        <ZoneTile zone={zone} color={color} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            component="h3"
            sx={{
              fontWeight: 700,
              lineHeight: 1.3,
              overflowWrap: 'anywhere',
              textDecoration: completion ? 'line-through' : 'none',
            }}
          >
            {zone}
          </Typography>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <PersonAvatar name={member} color={color} size={SIZE.mark} />
            <Typography
              variant="body2"
              color={isMine ? 'primary' : 'text.secondary'}
              sx={{ fontWeight: isMine ? 700 : 400 }}
            >
              {isMine ? t('common.you', { name: member }) : member}
            </Typography>
          </Stack>
          {takenFrom[zone] ? (
            <Stack spacing={0.25} sx={{ alignItems: 'flex-start', pt: 0.5 }}>
              <Chip
                size="small"
                variant="outlined"
                icon={<SwapIcon />}
                label={t('takeover.takenFrom', { name: takenFrom[zone].name })}
              />
              <Typography variant="caption" color="text.secondary">
                {t('takeover.makesUp', {
                  from: formatDay(takenFrom[zone].startsOn, locale),
                  to: formatDay(weekEndDate(takenFrom[zone].startsOn, 0), locale),
                })}
              </Typography>
            </Stack>
          ) : null}
        </Box>
        {isMine && completion ? (
          <ButtonBase
            aria-label={t('week.editAria', { zone })}
            aria-expanded={layers.current === dateLayer(zone)}
            onClick={() => {
              if (layers.current === dateLayer(zone)) layers.close(dateLayer(zone))
              else layers.open(dateLayer(zone))
              setUndoing(null)
            }}
            sx={{ position: 'relative', borderRadius: '50%', flexShrink: 0 }}
          >
            <CornerIcon icon={<EditIcon />}>
              <StatusBadge
                done
                label={t('week.done', { date: formatDay(completion.doneAt, locale) })}
              />
            </CornerIcon>
          </ButtonBase>
        ) : isMine ? (
          // One tap: the empty ring of the zone is the button that marks it as done
          <ButtonBase
            aria-label={t('week.markDoneAria', { zone })}
            onClick={() => {
              onMarkDone({ weekIndex, zone, member, doneAt: today })
              setSnackZone(zone)
            }}
            sx={{
              width: MIN_TOUCH_TARGET,
              height: MIN_TOUCH_TARGET,
              flexShrink: 0,
              borderRadius: '50%',
              border: 2.5,
              borderColor: 'primary.main',
              '&:hover': { bgcolor: 'action.hover' },
              '&.Mui-focusVisible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: 2,
              },
            }}
          />
        ) : (
          <StatusBadge
            done={completion !== undefined}
            label={
              completion
                ? t('week.done', { date: formatDay(completion.doneAt, locale) })
                : t('week.pending')
            }
          />
        )}
        {isMine && completion ? (
          <Dialog
            open={layers.current === dateLayer(zone)}
            onClose={() => {
              layers.close(dateLayer(zone))
              setUndoing(null)
            }}
            fullWidth
            maxWidth="xs"
          >
            <DialogTitle>{zone}</DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ pt: 1 }}>
                <TextField
                  type="date"
                  size="small"
                  slotProps={{ htmlInput: { 'aria-label': t('week.doneDate', { zone }) } }}
                  value={dates[zone] ?? completion.doneAt}
                  onChange={(event) => setDates({ ...dates, [zone]: event.target.value })}
                />
                {undoing === zone ? (
                  <Alert severity="warning">{t('week.undoText', { zone })}</Alert>
                ) : null}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'space-between' }}>
              <Button
                onClick={() => {
                  // Giving up the confirmation returns to the dialog, so the date can still be
                  // changed or the undo tried again
                  if (undoing === zone) {
                    setUndoing(null)
                    return
                  }
                  layers.close(dateLayer(zone))
                }}
              >
                {t('common.cancel')}
              </Button>
              {undoing === zone ? (
                <Button
                  color="error"
                  variant="contained"
                  onClick={() => {
                    onUndoDone(weekIndex, zone)
                    setUndoing(null)
                    layers.close(dateLayer(zone))
                  }}
                >
                  {t('week.undoConfirm')}
                </Button>
              ) : (
                <Stack direction="row" spacing={1}>
                  <Button
                    color="error"
                    aria-label={t('week.undoAria', { zone })}
                    onClick={() => setUndoing(zone)}
                  >
                    {t('week.undo')}
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => {
                      onMarkDone({
                        weekIndex,
                        zone,
                        member,
                        doneAt: dates[zone] ?? completion.doneAt,
                      })
                      layers.close(dateLayer(zone))
                    }}
                  >
                    {t('week.updateDate')}
                  </Button>
                </Stack>
              )}
            </DialogActions>
          </Dialog>
        ) : null}
      </GroupItem>
    )
  }
  const mine = assignments.filter(({ member }) => member === currentMember)
  const others = assignments.filter(({ member }) => member !== currentMember)

  return (
    <>
      <PageBand>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>{header}</Box>
          {resting ? (
            <RestBadge label={t('week.restBadge')} />
          ) : (
            <ProgressRing done={done} total={assignments.length} size={HEADER_MARK} />
          )}
        </Stack>
        {nextZones.length > 0 ? (
          <Stack
            direction="row"
            useFlexGap
            spacing={1.5}
            sx={{
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <Typography variant="body2" sx={{ color: 'band.secondary' }}>
              {t(nextZones.length === 1 ? 'week.nextZoneLabel' : 'week.nextZonesLabel')}
            </Typography>
            {shownNextZones.map((zone) => (
              <Stack key={zone} direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <ZoneIcon zone={zone} sx={{ fontSize: 16, color: 'band.secondary' }} />
                <Typography variant="body2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
                  {zone}
                </Typography>
              </Stack>
            ))}
            {hiddenNextZones > 0 ? (
              <>
                <ButtonBase
                  aria-label={t('week.nextZonesAll')}
                  aria-haspopup="dialog"
                  ref={setMoreAnchor}
                  aria-expanded={layers.current === NEXT_ZONES_LAYER}
                  onClick={() => layers.open(NEXT_ZONES_LAYER)}
                  sx={{
                    // The pill is small, the area to tap is not
                    minHeight: MIN_TOUCH_TARGET,
                    my: -1.25,
                    justifyContent: 'flex-start',
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      px: 1,
                      borderRadius: `${RADIUS.small}px`,
                      typography: 'caption',
                      fontWeight: 700,
                      bgcolor: 'action.selected',
                      color: 'text.primary',
                    }}
                  >
                    {t('week.nextZonesMore', { n: hiddenNextZones })}
                  </Box>
                </ButtonBase>
                <Popover
                  open={layers.current === NEXT_ZONES_LAYER}
                  anchorEl={moreAnchor}
                  onClose={() => layers.close(NEXT_ZONES_LAYER)}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                >
                  <Stack spacing={1} sx={{ p: 2, maxHeight: '60dvh', overflowY: 'auto' }}>
                    <Typography variant="subtitle2">{t('week.nextZonesLabel')}</Typography>
                    {nextZones.map((zone) => (
                      <Stack key={zone} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <ZoneIcon zone={zone} color="primary" fontSize="small" />
                        <Typography>{zone}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Popover>
              </>
            ) : null}
          </Stack>
        ) : null}
        <MascotSays
          mood={mood ?? getWeekMood(done, assignments.length)}
          text={mascotBubble}
          onPress={onMascotBubble}
        />
      </PageBand>
      <PageSheet>
        {notices}
        {mine.length > 0 ? (
          <m.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={FADE}>
            <Stack spacing={1.5}>
              <SectionLabel>{t(mine.length === 1 ? 'week.mine' : 'week.mineMany')}</SectionLabel>
              <Group>{mine.map(row)}</Group>
            </Stack>
          </m.section>
        ) : null}
        {others.length > 0 ? (
          <m.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={FADE}>
            <Stack spacing={1.5}>
              <SectionLabel>{t('week.others')}</SectionLabel>
              <Group>{others.map(row)}</Group>
            </Stack>
          </m.section>
        ) : null}
        <UpcomingWeeks weeks={upcoming} />
        {assignments.length > 0 ? (
          <Box sx={{ alignSelf: 'flex-start' }}>
            <ShareButton message={shareMessage} label={t('whatsapp.week.share')} />
          </Box>
        ) : null}
        <Snackbar
          open={snackZone !== null}
          autoHideDuration={4000}
          onClose={() => setSnackZone(null)}
          message={snackZone ? t('week.markedDone', { zone: snackZone }) : undefined}
          sx={{ bottom: { xs: 84 } }}
          action={
            snackZone ? (
              <Button
                color="inherit"
                size="small"
                onClick={() => {
                  void onUndoDone(weekIndex, snackZone)
                  setSnackZone(null)
                }}
              >
                {t('week.undo')}
              </Button>
            ) : undefined
          }
        />
      </PageSheet>
    </>
  )
}
