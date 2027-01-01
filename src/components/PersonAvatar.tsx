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
// (the color of a person, the date of a cleaning).
export const CornerIcon = ({ icon, children }: { icon: ReactElement; children: ReactNode }) => (
  <Box sx={{ position: 'relative', display: 'inline-flex' }}>
    {children}
    <Box
      data-corner
      aria-hidden="true"
      sx={{
        position: 'absolute',
        right: -4,
        bottom: -4,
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
