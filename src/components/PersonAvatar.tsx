import { GoogleIcon } from './icons'
import type { ReactElement, ReactNode } from 'react'
import { Avatar, Box } from '@mui/material'
import { readableOn } from '../domain/color'
import { SIZE } from '../theme'

interface PersonAvatarProps {
  name: string
  // The color of the person (src/domain/palette.ts)
  color: string
  // One of the sizes of the theme (SIZE)
  size?: number
}

// A person everywhere in the app: their initial in their color. It is hidden from screen readers, as their
// name is always written next to it. The initial goes through readableOn: white fails 4.5:1 on some colors.
export const PersonAvatar = ({ name, color, size = SIZE.avatarMd }: PersonAvatarProps) => (
  <Avatar
    aria-hidden="true"
    data-person={name}
    sx={{
      width: size,
      height: size,
      fontSize: Math.round(size * 0.42),
      fontWeight: 700,
      bgcolor: color,
      color: readableOn(color),
    }}
  >
    {name.trim().charAt(0).toUpperCase()}
  </Avatar>
)

// A small round icon on the bottom right corner of a round mark, to say that pressing it changes something
// (the color of a person, the date of a cleaning). On top when the bottom corner already says something.
export const CornerIcon = ({
  icon,
  children,
  top = false,
}: {
  icon: ReactElement
  children: ReactNode
  top?: boolean
}) => (
  <Box sx={{ position: 'relative', display: 'inline-flex' }}>
    {children}
    <Box
      data-corner
      aria-hidden="true"
      sx={{
        position: 'absolute',
        right: -4,
        ...(top ? { top: -4 } : { bottom: -4 }),
        width: SIZE.badge,
        height: SIZE.badge,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        color: 'text.primary',
        '& .MuiSvgIcon-root': { fontSize: 14 },
      }}
    >
      {icon}
    </Box>
  </Box>
)

// The G of Google on the bottom right corner of the photo of a person who has a Google account. It sits on
// the photo, apart from the name; the line under the name says it in words.
export const GoogleBadge = ({ children }: { children: ReactNode }) => (
  <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
    {children}
    <Box
      data-google-badge
      aria-hidden="true"
      sx={{
        position: 'absolute',
        right: -3,
        bottom: -3,
        width: SIZE.mark + 2,
        height: SIZE.mark + 2,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'common.white',
        boxShadow: (theme) => `0 0 0 2px ${theme.palette.background.paper}`,
        '& .MuiSvgIcon-root': { fontSize: 13 },
      }}
    >
      <GoogleIcon />
    </Box>
  </Box>
)
