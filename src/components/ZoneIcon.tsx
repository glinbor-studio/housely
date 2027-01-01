import type { SvgIconProps } from '@mui/material'
import { zoneKind } from '../domain/zones'
import {
  BathIcon,
  BroomIcon,
  DoorIcon,
  KitchenIcon,
  PlantIcon,
  SofaIcon,
  WasherIcon,
} from './icons'

interface ZoneIconProps extends SvgIconProps {
  zone: string
}

const ICONS = {
  bathroom: BathIcon,
  kitchen: KitchenIcon,
  living: SofaIcon,
  outdoor: PlantIcon,
  hall: DoorIcon,
  laundry: WasherIcon,
  other: BroomIcon,
} as const

// The symbol of a zone, next to its name: the zones most flats have get their own, and any other gets a
// broom. It is decoration: the name next to it already says it.
export const ZoneIcon = ({ zone, ...props }: ZoneIconProps) => {
  const kind = zoneKind(zone)
  const Icon = ICONS[kind]
  return <Icon aria-hidden="true" data-zone-kind={kind} {...props} />
}
