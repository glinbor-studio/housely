import { Badge, Box, ButtonBase, Paper } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useTranslation } from '../i18n/useTranslation'
import { RADIUS, TAB_BAR_HEIGHT, TAB_BAR_OFFSET } from '../theme'
import { HistoryIcon, PeopleIcon, SettingsIcon, WalletIcon, WeekIcon } from './icons'

export type Tab = 'week' | 'history' | 'members' | 'expenses' | 'settings'

const TABS: Array<{ value: Tab; icon: React.ReactElement }> = [
  { value: 'week', icon: <WeekIcon /> },
  { value: 'history', icon: <HistoryIcon /> },
  { value: 'members', icon: <PeopleIcon /> },
  { value: 'expenses', icon: <WalletIcon /> },
  { value: 'settings', icon: <SettingsIcon /> },
]

// Space between the edge of the bar and the pill
const INSET = 6

interface BottomTabsProps {
  value: Tab
  onChange: (value: Tab) => void
  // How many zones of past weeks the current person has not settled: it shows as a number on History
  historyCount?: number
}

// Navigation within reach of the thumb: a floating bar where every section has its icon and its name in an
// equal slot, and a filled pill slides under the current one. The current section is exposed with
// aria-current.
export const BottomTabs = ({ value, onChange, historyCount = 0 }: BottomTabsProps) => {
  const { t } = useTranslation()
  const current = Math.max(
    0,
    TABS.findIndex((tab) => tab.value === value),
  )
  return (
    <Paper
      elevation={0}
      component="nav"
      aria-label={t('tab.sections')}
      sx={(theme) => ({
        position: 'fixed',
        // As wide as the column of the page (552 px), centered, so on a wide screen the bar does not spread
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 24px)',
        maxWidth: 552,
        // On the smallest phones every pixel goes to the names of the sections
        [theme.breakpoints.down(360)]: { width: 'calc(100% - 12px)' },
        bottom: `max(${TAB_BAR_OFFSET}px, env(safe-area-inset-bottom, 0px))`,
        zIndex: 10,
        p: `${INSET}px`,
        borderRadius: `${RADIUS.large}px`,
        // Glass: the page shows through, blurred
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        backgroundColor: alpha(theme.palette.background.paper, 0.78),
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12)',
        ...theme.applyStyles('dark', { boxShadow: '0 14px 34px rgba(0, 0, 0, 0.5)' }),
      })}
    >
      <Box sx={{ position: 'relative', display: 'flex', height: TAB_BAR_HEIGHT - INSET * 2 }}>
        <Box
          data-pill
          aria-hidden="true"
          style={{ transform: `translateX(${current * 100}%)` }}
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: `${100 / TABS.length}%`,
            borderRadius: `${RADIUS.medium}px`,
            bgcolor: 'primary.main',
            transition: 'transform 280ms cubic-bezier(0.2, 0, 0, 1)',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          }}
        />
        {TABS.map((tab) => {
          const selected = tab.value === value
          return (
            <ButtonBase
              key={tab.value}
              // The number is said too: the section and how many cleanings wait in it
              aria-label={
                tab.value === 'history' && historyCount > 0
                  ? t('tab.historyPending', { n: historyCount })
                  : undefined
              }
              aria-current={selected ? 'page' : undefined}
              onClick={() => onChange(tab.value)}
              sx={{
                position: 'relative',
                flex: 1,
                // The five sections share the bar: each one fits in 360 px with its name
                minWidth: 0,
                flexDirection: 'column',
                gap: 0.25,
                borderRadius: `${RADIUS.medium}px`,
                color: selected ? 'primary.contrastText' : 'text.secondary',
                transition: 'color 200ms',
                typography: 'caption',
                fontWeight: selected ? 700 : 500,
                '& .MuiSvgIcon-root': { fontSize: 22 },
                '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'secondary.main' },
              }}
            >
              {tab.value === 'history' ? (
                <Badge
                  badgeContent={historyCount}
                  max={9}
                  color="error"
                  invisible={historyCount === 0}
                >
                  <HistoryIcon />
                </Badge>
              ) : (
                tab.icon
              )}
              {/* The name of each section is always there: with icons alone, people have to guess */}
              <Box
                component="span"
                sx={{
                  maxWidth: '100%',
                  px: { xs: 0, sm: 0.5 },
                  '@media (max-width: 359.95px)': { letterSpacing: '-0.02em' },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {t(`tab.${tab.value}`)}
              </Box>
            </ButtonBase>
          )
        })}
      </Box>
    </Paper>
  )
}
