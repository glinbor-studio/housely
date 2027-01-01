import { SvgIcon, type SvgIconProps } from '@mui/material'
import type { ReactNode } from 'react'

// The icons of the sections, the zones and the kinds of expense are drawn with a line, like the mascot's
// outline: one stroke in the color of the text. Each says its name in data-icon, so a test can tell them
// apart without comparing paths.
const LineIcon = ({
  name,
  children,
  ...props
}: SvgIconProps & { name: string; children: ReactNode }) => (
  <SvgIcon data-icon={name} {...props}>
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </g>
  </SvgIcon>
)

// A calendar with a tick: the week and what there is to do in it
export const WeekIcon = (props: SvgIconProps) => (
  <LineIcon name="week" {...props}>
    <rect x="3" y="5" width="18" height="16" rx="2.5" />
    <path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4" />
  </LineIcon>
)

// A clock that turns back: what already happened
export const HistoryIcon = (props: SvgIconProps) => (
  <LineIcon name="history" {...props}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5M12 7v5l3 2" />
  </LineIcon>
)

// Two people: the people of the flat
export const PeopleIcon = (props: SvgIconProps) => (
  <LineIcon name="people" {...props}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2 20a7 7 0 0 1 14 0" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M17 14a5 5 0 0 1 5 5" />
  </LineIcon>
)

// A wallet: the money of the flat
export const WalletIcon = (props: SvgIconProps) => (
  <LineIcon name="wallet" {...props}>
    <path d="M5 7V6a2 2 0 0 1 2-2h10v3" />
    <rect x="3" y="7" width="18" height="13" rx="2.5" />
    <path d="M16 13.5h2" />
  </LineIcon>
)

// Three sliders: the settings. Clearer than a cog at the size of the bar.
export const SettingsIcon = (props: SvgIconProps) => (
  <LineIcon name="sliders" {...props}>
    <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
    <circle cx="15" cy="6" r="2" />
    <circle cx="9" cy="12" r="2" />
    <circle cx="17" cy="18" r="2" />
  </LineIcon>
)

// Three lines with a dot each: a list
export const ListIcon = (props: SvgIconProps) => (
  <LineIcon name="list" {...props}>
    <path d="M8 6h13M8 12h13M8 18h13" />
    <circle cx="4" cy="6" r="1" />
    <circle cx="4" cy="12" r="1" />
    <circle cx="4" cy="18" r="1" />
  </LineIcon>
)

// A bathtub: the bathroom
export const BathIcon = (props: SvgIconProps) => (
  <LineIcon name="bath" {...props}>
    <path d="M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" />
    <path d="M6 12V5a2 2 0 0 1 4 0M7 20l-1 2M17 20l1 2" />
  </LineIcon>
)

// A pot with its lid: the kitchen
export const KitchenIcon = (props: SvgIconProps) => (
  <LineIcon name="pot" {...props}>
    <path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" />
    <path d="M2 10h20M9 6h6M12 6V4" />
  </LineIcon>
)

// A sofa: the living room
export const SofaIcon = (props: SvgIconProps) => (
  <LineIcon name="sofa" {...props}>
    <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" />
    <path d="M3 11a2 2 0 0 1 2 2v2h14v-2a2 2 0 1 1 4 0v4H1v-4a2 2 0 0 1 2-2z" />
    <path d="M5 19v1M19 19v1" />
  </LineIcon>
)

// A plant: the terrace or the balcony
export const PlantIcon = (props: SvgIconProps) => (
  <LineIcon name="plant" {...props}>
    <path d="M12 21v-9M7 21h10" />
    <path d="M12 12c0-4 3-7 8-7 0 4-3 7-8 7z" />
    <path d="M12 15c0-3-2.5-5-7-5 0 3 2.5 5 7 5z" />
  </LineIcon>
)

// A door: the hall or the entrance
export const DoorIcon = (props: SvgIconProps) => (
  <LineIcon name="door" {...props}>
    <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18" />
    <circle cx="14.5" cy="12" r="1" />
  </LineIcon>
)

// A washing machine: the laundry
export const WasherIcon = (props: SvgIconProps) => (
  <LineIcon name="washer" {...props}>
    <rect x="4" y="3" width="16" height="18" rx="2.5" />
    <circle cx="12" cy="13" r="4.5" />
    <path d="M7.5 6.5h2M14 6.5h.01" />
  </LineIcon>
)

// A broom: any other zone to clean
export const BroomIcon = (props: SvgIconProps) => (
  <LineIcon name="broom" {...props}>
    <path d="M15 3l-3.5 8" />
    <path d="M7 11h9l2 10H5z" />
    <path d="M9.5 15v6M13.5 15v6" />
  </LineIcon>
)

// A shopping cart: the shopping
export const CartIcon = (props: SvgIconProps) => (
  <LineIcon name="cart" {...props}>
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="17" cy="20" r="1.5" />
    <path d="M2 3h3l2.5 12h11l2-8H6.2" />
  </LineIcon>
)

// A bolt: light, water and gas
export const BoltIcon = (props: SvgIconProps) => (
  <LineIcon name="bolt" {...props}>
    <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
  </LineIcon>
)

// The signal of a wifi: the internet
export const WifiIcon = (props: SvgIconProps) => (
  <LineIcon name="wifi" {...props}>
    <path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" />
    <circle cx="12" cy="19.5" r="1" />
  </LineIcon>
)

// A receipt: any other expense
export const ReceiptIcon = (props: SvgIconProps) => (
  <LineIcon name="receipt" {...props}>
    <path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5-2 1.5-2.5-1.5L5 21z" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </LineIcon>
)

// Two arrows, one each way: money that went from one person to another
export const TransferIcon = (props: SvgIconProps) => (
  <LineIcon name="transfer" {...props}>
    <path d="M4 8h14l-3-3M20 16H6l3 3" />
  </LineIcon>
)

// The G of Google in its four colors, as Google asks for its sign-in buttons: the person has a Google
// account. The colors are Google's own, the same in light and dark.
export const GoogleIcon = (props: SvgIconProps) => (
  <SvgIcon data-icon="google" viewBox="0 0 48 48" {...props}>
    <path
      fill="#EA4335"
      d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.5 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"
    />
    <path
      fill="#FBBC05"
      d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.1z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"
    />
  </SvgIcon>
)

// WhatsApp logo: circle outline + phone handset, used on the settlement share button
export const WhatsAppIcon = (props: SvgIconProps) => (
  <SvgIcon {...props} viewBox="0 0 24 24">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.48 2 2 6.48 2 12c0 1.85.5 3.58 1.38 5.06L2 22l5.09-1.35A9.94 9.94 0 0012 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18a7.96 7.96 0 01-4.07-1.12l-.29-.17-3.02.8.82-2.96-.19-.3A7.96 7.96 0 014 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8z"
    />
    <path d="M17.5 14.4c-.3-.15-1.74-.86-2.01-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.95 1.16-.17.2-.35.22-.65.07-1.63-.81-2.7-1.45-3.77-3.28-.29-.5.29-.46.83-1.54.09-.2.05-.37-.03-.52l-.9-2.18c-.24-.58-.48-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.09 3.19 5.07 4.48.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.74-.71 1.99-1.4.24-.69.24-1.28.17-1.4-.07-.12-.27-.2-.57-.34z" />
  </SvgIcon>
)

// A bin: delete
export const TrashIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
  </SvgIcon>
)

// An arrow to the right: money going from one person to another
export const ArrowRightIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" />
  </SvgIcon>
)

// A tick: done
export const CheckIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
  </SvgIcon>
)

// A pencil: edit
export const EditIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 000-1.41l-2.34-2.34a.996.996 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
  </SvgIcon>
)

// A node with two arrows leaving it: share
export const ShareIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z" />
  </SvgIcon>
)

// A paper plane: Telegram
export const TelegramIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
  </SvgIcon>
)

// An envelope: email
export const MailIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
  </SvgIcon>
)

// Two sheets: copy
export const CopyIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
  </SvgIcon>
)

// An artist palette: choose a color
export const PaletteIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M12 3a9 9 0 000 18c1.1 0 2-.9 2-2 0-.52-.2-.98-.52-1.33-.31-.35-.48-.8-.48-1.28 0-1.1.9-2 2-2h2.35c2.1 0 3.65-1.65 3.65-3.7C21 6.62 17.03 3 12 3zM6.5 12a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm3-4a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm5 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm3 4a1.5 1.5 0 110-3 1.5 1.5 0 010 3z" />
  </SvgIcon>
)

// Three dots in a column: more options of an item
export const MoreIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M12 8a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4zm0 6a2 2 0 100 4 2 2 0 000-4z" />
  </SvgIcon>
)

// A suitcase with a handle: away from home
export const SuitcaseIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M9 2h6v2H9V2zM4 6h16a2 2 0 012 2v11a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" />
  </SvgIcon>
)

// Two arrows, one each way: a swap
export const SwapIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z" />
  </SvgIcon>
)

// A small arrow that points down: a menu opens from here
export const ChevronDownIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z" />
  </SvgIcon>
)

// A crescent moon: rest
export const MoonIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M12.43 2.3c-2.38-.59-4.68-.27-6.63.64-.35.16-.41.64-.1.86C8.3 5.6 10 8.6 10 12c0 3.4-1.7 6.4-4.3 8.2-.32.22-.26.7.09.86 1.28.6 2.71.94 4.21.94 6.05 0 10.85-5.38 9.87-11.6-.61-3.92-3.59-7.16-7.44-8.1z" />
  </SvgIcon>
)
