import { Box, Chip, Typography } from '@mui/material'
import { useTranslation } from '../i18n/useTranslation'
import { MIN_TOUCH_TARGET, RADIUS, SIZE } from '../theme'
import { ChevronDownIcon } from './icons'

interface FlatRowProps {
  name: string
  // The home that is open now: it is marked instead of showing the arrow
  current?: boolean
  disabled?: boolean
  onOpen: () => void
}

// One home in a list, the same on the start screen and in the homes of the account: its initial, its
// name and an arrow. It goes inside a list (it is an item of one).
export const FlatRow = ({ name, current = false, disabled = false, onOpen }: FlatRowProps) => {
  const { t } = useTranslation()
  return (
    <li>
      <Box
        component="button"
        type="button"
        data-flat-row=""
        aria-label={t('flats.open', { name })}
        aria-current={current ? 'true' : undefined}
        disabled={disabled}
        onClick={onOpen}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          width: '100%',
          minHeight: MIN_TOUCH_TARGET,
          p: 1.5,
          border: 1,
          borderRadius: `${RADIUS.medium}px`,
          borderColor: current ? 'text.primary' : 'divider',
          bgcolor: current ? 'action.selected' : 'background.paper',
          color: 'text.primary',
          font: 'inherit',
          textAlign: 'left',
          cursor: 'pointer',
          transition: 'border-color 0.15s, background-color 0.15s',
          '&:hover': { bgcolor: 'action.hover' },
          '&:disabled': { cursor: 'default', opacity: 0.6 },
        }}
      >
        {/* The initial of the home, in a round badge */}
        <Box
          aria-hidden="true"
          sx={{
            width: SIZE.avatarMd,
            height: SIZE.avatarMd,
            flexShrink: 0,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 700,
            bgcolor: 'action.selected',
            color: 'text.primary',
          }}
        >
          {(name.trim().charAt(0) || '?').toUpperCase()}
        </Box>
        <Typography sx={{ fontWeight: 600, flexGrow: 1, overflowWrap: 'anywhere' }}>
          {name || t('flats.unnamed')}
        </Typography>
        {current ? (
          <Chip size="small" label={t('flats.current')} aria-hidden="true" />
        ) : (
          <ChevronDownIcon
            aria-hidden="true"
            sx={{ transform: 'rotate(-90deg)', color: 'text.secondary' }}
          />
        )}
      </Box>
    </li>
  )
}
